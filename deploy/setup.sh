#!/usr/bin/env bash
# Zarurat — Ubuntu serverga o'rnatish / yangilash skripti.
#
# Ishlatish (kod papkasi ichida, root sifatida):
#   bash deploy/setup.sh                 # domen yo'q, sayt http://SERVER_IP da ochiladi
#   bash deploy/setup.sh misol.uz        # domen bilan, HTTPS sertifikati avtomatik olinadi
#
# Baza — PostgreSQL:
#   * Hech narsa bermasangiz, PostgreSQL shu serverning o'ziga o'rnatiladi va baza yaratiladi.
#   * Tayyor (masalan UzCloud'dagi boshqariladigan) bazadan foydalanish uchun:
#       DATABASE_URL='postgres://user:parol@host:5432/baza' bash deploy/setup.sh misol.uz
#     SSL talab qilinsa:  DATABASE_SSL=true DATABASE_URL='...' bash deploy/setup.sh misol.uz
#   Sozlamalar /etc/olib-ishlataver.env da saqlanadi — keyingi yangilashlarda qayta berish shart emas.
#
# Qayta ishga tushirsangiz — kodni yangilaydi. Baza va rasmlarga tegmaydi.
set -euo pipefail

DOMAIN="${1:-}"
APP=olib-ishlataver
APP_DB=olib_ishlataver
APP_DIR=/opt/$APP
DATA_DIR=/var/lib/$APP
ENV_FILE=/etc/$APP.env
SRC_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ "$(id -u)" -ne 0 ]; then echo "Root sifatida ishga tushiring: sudo bash deploy/setup.sh"; exit 1; fi
[ -f "$SRC_DIR/server.js" ] || { echo "server.js topilmadi: $SRC_DIR"; exit 1; }

echo "==> Kerakli dasturlar"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl nginx rsync ca-certificates openssl sudo
NODE_MAJOR=$(command -v node >/dev/null && node -p 'process.versions.node.split(".")[0]' || echo 0)
if [ "$NODE_MAJOR" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
echo "Node: $(node -v)"

echo "==> Foydalanuvchi va papkalar"
id -u $APP >/dev/null 2>&1 || useradd --system --home "$APP_DIR" --shell /usr/sbin/nologin $APP
mkdir -p "$APP_DIR" "$DATA_DIR/uploads"

echo "==> Kodni nusxalash"
rsync -a --delete --exclude node_modules --exclude data --exclude .git "$SRC_DIR/" "$APP_DIR/"
cd "$APP_DIR"
npm ci --omit=dev --no-audit --no-fund
chown -R $APP:$APP "$APP_DIR" "$DATA_DIR"

echo "==> PostgreSQL"
# Avvalgi sozlamalarni o'qish (yangilashda DATABASE_URL qayta berilmasa ham bo'ladi)
OLD_URL=""; OLD_SSL=""
if [ -f "$ENV_FILE" ]; then
  OLD_URL=$(sed -n 's/^DATABASE_URL=//p' "$ENV_FILE")
  OLD_SSL=$(sed -n 's/^DATABASE_SSL=//p' "$ENV_FILE")
fi
DB_URL="${DATABASE_URL:-$OLD_URL}"
DB_SSL="${DATABASE_SSL:-$OLD_SSL}"
if [ -z "$DB_URL" ]; then
  # Tashqi baza berilmagan — PostgreSQL'ni shu serverning o'ziga o'rnatamiz
  apt-get install -y postgresql
  systemctl enable --now postgresql
  DB_PASS=$(openssl rand -hex 16)
  if sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='$APP_DB'" | grep -q 1; then
    sudo -u postgres psql -qc "ALTER ROLE $APP_DB WITH LOGIN PASSWORD '$DB_PASS'"
  else
    sudo -u postgres psql -qc "CREATE ROLE $APP_DB WITH LOGIN PASSWORD '$DB_PASS'"
  fi
  if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='$APP_DB'" | grep -q 1; then
    sudo -u postgres psql -qc "CREATE DATABASE $APP_DB OWNER $APP_DB ENCODING 'UTF8' TEMPLATE template0"
  fi
  DB_URL="postgres://$APP_DB:$DB_PASS@127.0.0.1:5432/$APP_DB"
  DB_SSL=""
fi
( umask 077; printf '%s\n' \
  "NODE_ENV=production" \
  "PORT=3000" \
  "DATA_DIR=$DATA_DIR" \
  "DATABASE_URL=$DB_URL" \
  "DATABASE_SSL=$DB_SSL" > "$ENV_FILE" )
chown root:$APP "$ENV_FILE"; chmod 640 "$ENV_FILE"

# Eski SQLite bazasi bo'lsa — ma'lumotlarni PostgreSQL'ga bir marta ko'chiramiz
if [ -f "$DATA_DIR/app.db" ]; then
  echo "==> Eski SQLite ma'lumotlarini PostgreSQL'ga ko'chirish"
  ( set -a; . "$ENV_FILE"; set +a
    node --disable-warning=ExperimentalWarning scripts/sqlite-to-pg.js "$DATA_DIR/app.db" )
  mv "$DATA_DIR/app.db" "$DATA_DIR/app.db.migrated"
  rm -f "$DATA_DIR/app.db-wal" "$DATA_DIR/app.db-shm"
fi

echo "==> systemd xizmati"
cat > /etc/systemd/system/$APP.service <<EOF
[Unit]
Description=Zarurat
After=network.target postgresql.service

[Service]
User=$APP
WorkingDirectory=$APP_DIR
ExecStart=$(command -v node) --disable-warning=ExperimentalWarning server.js
EnvironmentFile=$ENV_FILE
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable $APP >/dev/null
systemctl restart $APP

echo "==> Nginx"
SERVER_NAME="${DOMAIN:-_}"
[ -n "$DOMAIN" ] && SERVER_NAME="$DOMAIN www.$DOMAIN"
cat > /etc/nginx/sites-available/$APP <<EOF
server {
    listen 80;
    server_name $SERVER_NAME;
    client_max_body_size 60m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 1h;
    }
}
EOF
# certbot avval qo'shgan HTTPS sozlamasini yangilashda o'chirib yubormaslik uchun
if [ -n "$DOMAIN" ] && grep -q "managed by Certbot" /etc/nginx/sites-available/$APP.bak 2>/dev/null; then
  cp /etc/nginx/sites-available/$APP.bak /etc/nginx/sites-available/$APP
fi
ln -sf /etc/nginx/sites-available/$APP /etc/nginx/sites-enabled/$APP
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 'Nginx Full' >/dev/null
fi

if [ -n "$DOMAIN" ]; then
  echo "==> HTTPS sertifikati (Let's Encrypt)"
  apt-get install -y certbot python3-certbot-nginx
  certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos \
    --register-unsafely-without-email --redirect || \
    echo "!! Sertifikat olinmadi. Domen DNS'i shu serverga yo'naltirilganini tekshiring va skriptni qayta ishga tushiring."
  cp /etc/nginx/sites-available/$APP /etc/nginx/sites-available/$APP.bak
fi

sleep 1
if systemctl is-active --quiet $APP; then
  echo
  echo "✅ Tayyor!"
  if [ -n "$DOMAIN" ]; then echo "   Sayt: https://$DOMAIN"; else echo "   Sayt: http://$(curl -s4 ifconfig.me || hostname -I | awk '{print $1}')"; fi
  echo "   Baza: PostgreSQL (ulanish sozlamasi: $ENV_FILE)"
  echo "   Rasmlar: $DATA_DIR/uploads"
  echo "   Admin panel: /admin  (login: admin, parol: cat $DATA_DIR/admin-password.txt)"
  echo "   Loglar: journalctl -u $APP -f"
else
  echo "❌ Server ishga tushmadi. Sababini ko'rish: journalctl -u $APP -n 50"
  exit 1
fi
