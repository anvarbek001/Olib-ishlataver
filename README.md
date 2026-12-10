# ♻️ Zarurat — keraksizini ber, keraklisini ol

Odamlar o'zidagi keraksiz narsalarni rasm, nom, telefon va aniq manzil bilan joylaydi.
Kerakli odam telefon qiladi yoki sayt ichidagi chat orqali yozib, narsani oladi.

## Imkoniyatlar
- Oson ro'yxatdan o'tish: ism, telefon, parol
- "Chiqish"ni bosmaguncha tizimdan chiqmaydi (cookie har kirishda yangilanadi)
- E'lon: 6 tagacha rasm (brauzerning o'zida siqiladi), nom, tur, tavsif, hudud, aniq manzil, telefon
- Qidiruv va hudud/tur bo'yicha filtr
- 📞 Bir bosishda qo'ng'iroq qilish
- 💬 Real vaqt chat (Socket.io), o'qilmagan xabarlar soni ko'rinadi
- E'lonni "Berildi" deb belgilash yoki o'chirish
- 🛡️ Admin panel (`/admin`): jami e'lonlar, foydalanuvchilar, kim qancha e'lon joylagani, 30 kunlik grafik, tur/hudud bo'yicha statistika, e'lonlarni o'chirish

## Texnologiyalar
Node.js 22.13+ · Express · Socket.io · PostgreSQL (`pg`) · Multer

## Ishga tushirish
Kompyuterda PostgreSQL bo'lishi kerak (bo'sh baza yarating, jadvallar avtomatik yaratiladi).
```bash
npm install
# PowerShell:  $env:DATABASE_URL="postgres://postgres:parol@localhost:5432/zarurat"
export DATABASE_URL=postgres://postgres:parol@localhost:5432/zarurat
npm start          # http://localhost:3000
npm run dev        # o'zgarishda avtomatik qayta ishga tushadi
```

## Sozlamalar (environment)
| O'zgaruvchi | Ma'nosi | Standart |
|---|---|---|
| `PORT` | Server porti | `3000` |
| `DATABASE_URL` | PostgreSQL ulanishi: `postgres://user:parol@host:5432/baza` | — (yoki `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`) |
| `DATABASE_SSL` | Bulutdagi baza SSL talab qilsa `true` | o'chiq |
| `DATA_DIR` | Rasmlar (`uploads/`) va admin parol fayli saqlanadigan papka | `./data` |
| `ADMIN_LOGIN` | Admin panel logini | `admin` |
| `ADMIN_PASSWORD` | Admin panel paroli | berilmasa tasodifiy yaratilib `DATA_DIR/admin-password.txt` ga yoziladi |

Ma'lumotlar PostgreSQL'da, rasmlar esa `DATA_DIR/uploads` papkasida turadi — zaxira uchun ikkalasini ham saqlang.

Eski SQLite bazasidan (`app.db`) ko'chirish: `node scripts/sqlite-to-pg.js yo'l/app.db`
(`deploy/setup.sh` buni serverda avtomatik qiladi).

## Serverga joylash (UzCloud yoki boshqa Ubuntu VPS)
Rasmlar diskda saqlanadi, shuning uchun ilovaga **doimiy disk** kerak — VPS eng qulay variant.

**Birinchi marta** (serverda, `ssh root@SERVER_IP`):
```bash
apt-get update && apt-get install -y git
git clone https://github.com/anvarbek001/Olib-ishlataver.git /root/olib
bash /root/olib/deploy/setup.sh              # domen yo'q -> http://SERVER_IP
bash /root/olib/deploy/setup.sh misol.uz     # domen bor -> https://misol.uz
```
Skript Node 22, PostgreSQL, Nginx, systemd xizmati va (domen bo'lsa) HTTPS'ni sozlaydi.

**UzCloud'dagi tayyor (boshqariladigan) PostgreSQL bazasidan foydalanmoqchi bo'lsangiz**, ulanish ma'lumotini bering —
shunda PostgreSQL serverga o'rnatilmaydi:
```bash
DATABASE_URL='postgres://user:parol@HOST:5432/baza' bash /root/olib/deploy/setup.sh misol.uz
# baza SSL talab qilsa oldiga DATABASE_SSL=true qo'shing
```
Ulanish sozlamasi `/etc/olib-ishlataver.env` da saqlanadi, keyingi yangilashlarda qayta berish shart emas.

**Yangilash** (kompyuterda `git push` qilgandan keyin, serverda):
```bash
cd /root/olib && git pull && bash deploy/setup.sh misol.uz
```
Baza PostgreSQL'da, rasmlar `/var/lib/olib-ishlataver/uploads` da turadi — yangilashda o'chmaydi.

**Admin panel:** `https://misol.uz/admin` — login `admin`, parolni ko'rish: `cat /var/lib/olib-ishlataver/admin-password.txt`
(Parolni o'zgartirish uchun shu faylga yangi parol yozing va `systemctl restart olib-ishlataver` qiling.)

**Foydali buyruqlar:**
- Loglar: `journalctl -u olib-ishlataver -f`
- Qayta ishga tushirish: `systemctl restart olib-ishlataver`
- Baza zaxirasi (serverdagi PostgreSQL): `sudo -u postgres pg_dump olib_ishlataver > zaxira.sql`
- Rasmlar zaxirasi: `tar -czf rasmlar.tgz /var/lib/olib-ishlataver/uploads`
