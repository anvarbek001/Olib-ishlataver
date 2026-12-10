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
Node.js 22.13+ · Express · Socket.io · SQLite (Node'ning o'zidagi `node:sqlite`) · Multer

## Ishga tushirish
```bash
npm install
npm start          # http://localhost:3000
npm run dev        # o'zgarishda avtomatik qayta ishga tushadi
```

## Sozlamalar (environment)
| O'zgaruvchi | Ma'nosi | Standart |
|---|---|---|
| `PORT` | Server porti | `3000` |
| `DATA_DIR` | Baza (`app.db`) va rasmlar (`uploads/`) saqlanadigan papka | `./data` |
| `ADMIN_LOGIN` | Admin panel logini | `admin` |
| `ADMIN_PASSWORD` | Admin panel paroli | berilmasa tasodifiy yaratilib `DATA_DIR/admin-password.txt` ga yoziladi |

Barcha ma'lumot `DATA_DIR` ichida turadi. Zaxira nusxa olish uchun shu papkani nusxalash kifoya.

## Serverga joylash (Ubuntu VPS)
Ilovaga **doimiy disk** kerak (baza va rasmlar diskda), shuning uchun VPS eng qulay variant.

**Birinchi marta** (serverda, `ssh root@SERVER_IP`):
```bash
apt-get update && apt-get install -y git
git clone https://github.com/anvarbek001/Olib-ishlataver.git /root/olib
bash /root/olib/deploy/setup.sh              # domen yo'q -> http://SERVER_IP
bash /root/olib/deploy/setup.sh misol.uz     # domen bor -> https://misol.uz
```
Skript Node 22, Nginx, systemd xizmati va (domen bo'lsa) HTTPS'ni sozlaydi.

**Yangilash** (kompyuterda `git push` qilgandan keyin, serverda):
```bash
cd /root/olib && git pull && bash deploy/setup.sh misol.uz
```
Baza va rasmlar `/var/lib/olib-ishlataver` da turadi — yangilashda o'chmaydi.

**Admin panel:** `https://misol.uz/admin` — login `admin`, parolni ko'rish: `cat /var/lib/olib-ishlataver/admin-password.txt`
(Parolni o'zgartirish uchun shu faylga yangi parol yozing va `systemctl restart olib-ishlataver` qiling.)

**Foydali buyruqlar:**
- Loglar: `journalctl -u olib-ishlataver -f`
- Qayta ishga tushirish: `systemctl restart olib-ishlataver`
- Zaxira: `tar -czf zaxira.tgz /var/lib/olib-ishlataver`
