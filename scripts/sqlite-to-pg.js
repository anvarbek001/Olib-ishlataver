// Eski SQLite bazasidagi (app.db) ma'lumotlarni PostgreSQL'ga ko'chirish. Bir marta ishlatiladi.
//
//   DATABASE_URL=postgres://... node scripts/sqlite-to-pg.js /var/lib/olib-ishlataver/app.db
//
// PostgreSQL'dagi jadvallar bo'sh bo'lishi kerak (aks holda skript hech narsa qilmaydi).
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const { pool, init, transaction } = require('../db');

const TABLES = {
  users: ['id', 'name', 'phone', 'password_hash', 'created_at'],
  sessions: ['token', 'user_id', 'created_at'],
  items: ['id', 'user_id', 'title', 'description', 'category', 'region', 'address', 'phone', 'status', 'created_at'],
  item_images: ['id', 'item_id', 'filename', 'position'],
  conversations: ['id', 'item_id', 'owner_id', 'buyer_id', 'created_at', 'updated_at'],
  messages: ['id', 'conversation_id', 'sender_id', 'body', 'created_at', 'read_at'],
  admin_sessions: ['token', 'created_at'],
};

(async () => {
  const file = process.argv[2] || path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'app.db');
  if (!fs.existsSync(file)) {
    console.log(`SQLite bazasi topilmadi: ${file} — ko'chiradigan narsa yo'q.`);
    return;
  }
  await init();
  const { rows } = await pool.query('SELECT COUNT(*) AS n FROM users');
  if (rows[0].n > 0) {
    console.log("PostgreSQL bazasida allaqachon foydalanuvchilar bor — ko'chirish o'tkazib yuborildi.");
    return;
  }

  const lite = new DatabaseSync(file, { readOnly: true });
  await transaction(async (tx) => {
    for (const [table, cols] of Object.entries(TABLES)) {
      const data = lite.prepare(`SELECT ${cols.join(', ')} FROM ${table}`).all();
      const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
      for (const row of data) await tx.run(sql, ...cols.map((c) => row[c]));
      if (cols[0] === 'id') {
        await tx.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 0) + 1, false)`);
      }
      console.log(`${table}: ${data.length} ta qator`);
    }
  });
  lite.close();
  console.log("✅ Ko'chirish tugadi.");
})()
  .catch((e) => { console.error('Xatolik:', e.message); process.exitCode = 1; })
  .finally(() => pool.end());
