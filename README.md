# ♻️ Olib ishlataver — keraksizini ber, keraklisini ol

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
| `NODE_ENV` | `production` bo'lsa cookie faqat HTTPS orqali yuboriladi | — |

Barcha ma'lumot `DATA_DIR` ichida turadi. Zaxira nusxa olish uchun shu papkani nusxalash kifoya.

## Serverga joylash
Ilovaga **doimiy disk** kerak, chunki baza va rasmlar diskda saqlanadi.

- **VPS** (Oracle Cloud Always Free, yoki oyiga ~$4–5 lik VPS): `git clone`, `npm install`,
  keyin `NODE_ENV=production pm2 start npm -- start`. Oldiga Nginx va HTTPS (Let's Encrypt) qo'yiladi.
- **Render / Railway / Fly.io**: Persistent Disk ulab, `DATA_DIR` ni shu diskka yo'naltiring.
  Render'ning bepul tarifida disk yo'q, u yerda ma'lumotlar qayta ishga tushganda o'chib ketadi.
