const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const http = require('http');
const express = require('express');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const { Server } = require('socket.io');
const { db, transaction, UPLOAD_DIR } = require('./db');

const PORT = process.env.PORT || 3000;
const COOKIE = 'sid';
// Brauzerlar cookie muddatini ~400 kun bilan cheklaydi; har safar sayt ochilganda yangilanadi,
// shuning uchun foydalanuvchi o'zi "Chiqish"ni bosmaguncha tizimda qoladi.
const COOKIE_MAX_AGE = 400 * 24 * 60 * 60 * 1000;
const MAX_PHOTOS = 6;
const PAGE_SIZE = 24;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true }));

// ---------- Queries ----------
const q = {
  userById: db.prepare('SELECT id, name, phone, created_at FROM users WHERE id = ?'),
  userByPhone: db.prepare('SELECT * FROM users WHERE phone = ?'),
  insertUser: db.prepare('INSERT INTO users (name, phone, password_hash, created_at) VALUES (?, ?, ?, ?)'),
  userByToken: db.prepare(
    'SELECT u.id, u.name, u.phone FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?'
  ),
  insertSession: db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token = ?'),

  insertItem: db.prepare(
    `INSERT INTO items (user_id, title, description, category, region, address, phone, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ),
  updateItem: db.prepare(
    `UPDATE items SET title = ?, description = ?, category = ?, region = ?, address = ?, phone = ? WHERE id = ?`
  ),
  deleteImages: db.prepare('DELETE FROM item_images WHERE item_id = ?'),
  insertImage: db.prepare('INSERT INTO item_images (item_id, filename, position) VALUES (?, ?, ?)'),
  itemById: db.prepare(
    `SELECT i.*, u.name AS owner_name FROM items i JOIN users u ON u.id = i.user_id WHERE i.id = ?`
  ),
  imagesByItem: db.prepare('SELECT filename FROM item_images WHERE item_id = ? ORDER BY position'),
  myItems: db.prepare(
    `SELECT i.*, (SELECT filename FROM item_images WHERE item_id = i.id ORDER BY position LIMIT 1) AS cover
     FROM items i WHERE i.user_id = ? ORDER BY i.id DESC`
  ),
  setStatus: db.prepare('UPDATE items SET status = ? WHERE id = ?'),
  deleteItem: db.prepare('DELETE FROM items WHERE id = ?'),

  convByItemBuyer: db.prepare('SELECT * FROM conversations WHERE item_id = ? AND buyer_id = ?'),
  convById: db.prepare('SELECT * FROM conversations WHERE id = ?'),
  insertConv: db.prepare(
    'INSERT INTO conversations (item_id, owner_id, buyer_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ),
  touchConv: db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?'),
  chats: db.prepare(
    `SELECT c.id, c.item_id, c.updated_at, i.title AS item_title,
       (SELECT filename FROM item_images WHERE item_id = c.item_id ORDER BY position LIMIT 1) AS cover,
       CASE WHEN c.owner_id = ?1 THEN b.name ELSE o.name END AS other_name,
       (SELECT body FROM messages WHERE conversation_id = c.id ORDER BY id DESC LIMIT 1) AS last_body,
       (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id <> ?1 AND read_at IS NULL) AS unread
     FROM conversations c
     JOIN items i ON i.id = c.item_id
     JOIN users o ON o.id = c.owner_id
     JOIN users b ON b.id = c.buyer_id
     WHERE (c.owner_id = ?1 AND EXISTS (SELECT 1 FROM messages WHERE conversation_id = c.id))
        OR c.buyer_id = ?1
     ORDER BY c.updated_at DESC`
  ),
  messages: db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY id'),
  insertMessage: db.prepare(
    'INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?)'
  ),
  messageById: db.prepare('SELECT * FROM messages WHERE id = ?'),
  markRead: db.prepare(
    'UPDATE messages SET read_at = ? WHERE conversation_id = ? AND sender_id <> ? AND read_at IS NULL'
  ),
  unreadCount: db.prepare(
    `SELECT COUNT(*) AS n FROM messages m JOIN conversations c ON c.id = m.conversation_id
     WHERE (c.owner_id = ?1 OR c.buyer_id = ?1) AND m.sender_id <> ?1 AND m.read_at IS NULL`
  ),
};

// ---------- Helpers ----------
const bad = (res, error, code = 400) => res.status(code).json({ error });
const str = (v, max) => String(v ?? '').trim().slice(0, max);

function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 9) d = '998' + d; // O'zbekiston raqami kod siz kiritilgan bo'lsa
  if (d.length < 9 || d.length > 15) return null;
  return '+' + d;
}

function setSessionCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: res.req.secure, // HTTPS bo'lsa avtomatik "secure" bo'ladi (Nginx orqasida ham)
    maxAge: COOKIE_MAX_AGE,
  });
}

// Parolni taxmin qilishga qarshi: bitta IP'dan 15 daqiqada ko'pi bilan 10 ta muvaffaqiyatsiz urinish
const LOGIN_WINDOW = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;
const loginFails = new Map();
function tooManyFails(ip) {
  const rec = loginFails.get(ip);
  if (!rec || Date.now() - rec.start > LOGIN_WINDOW) return false;
  return rec.count >= LOGIN_MAX_FAILS;
}
function recordFail(ip) {
  const rec = loginFails.get(ip);
  if (!rec || Date.now() - rec.start > LOGIN_WINDOW) loginFails.set(ip, { start: Date.now(), count: 1 });
  else rec.count++;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, rec] of loginFails) if (now - rec.start > LOGIN_WINDOW) loginFails.delete(ip);
}, LOGIN_WINDOW).unref();

function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  q.insertSession.run(token, userId, Date.now());
  setSessionCookie(res, token);
}

function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

app.use((req, res, next) => {
  const token = req.cookies[COOKIE];
  req.user = token ? q.userByToken.get(token) || null : null;
  next();
});

function auth(req, res, next) {
  if (!req.user) return bad(res, 'Avval tizimga kiring', 401);
  next();
}

function removeFiles(names) {
  for (const n of names) fs.unlink(path.join(UPLOAD_DIR, n), () => {});
}

// ---------- Uploads ----------
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXT[file.mimetype]),
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: MAX_PHOTOS },
  fileFilter: (req, file, cb) => cb(null, Boolean(EXT[file.mimetype])),
});

// ---------- Auth API ----------
app.post('/api/register', async (req, res) => {
  const name = str(req.body.name, 60);
  const phone = normPhone(req.body.phone);
  const password = String(req.body.password || '');
  if (name.length < 2) return bad(res, 'Ismingizni kiriting');
  if (!phone) return bad(res, "Telefon raqam noto'g'ri");
  if (password.length < 4) return bad(res, "Parol kamida 4 ta belgidan iborat bo'lsin");
  if (q.userByPhone.get(phone)) return bad(res, "Bu raqam ro'yxatdan o'tgan. \"Kirish\" orqali kiring");

  const hash = await bcrypt.hash(password, 10);
  const { lastInsertRowid } = q.insertUser.run(name, phone, hash, Date.now());
  const id = Number(lastInsertRowid);
  startSession(res, id);
  res.json({ user: q.userById.get(id) });
});

app.post('/api/login', async (req, res) => {
  if (tooManyFails(req.ip)) {
    return bad(res, "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring", 429);
  }
  const phone = normPhone(req.body.phone);
  const user = phone && q.userByPhone.get(phone);
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password_hash))) {
    recordFail(req.ip);
    return bad(res, "Telefon raqam yoki parol noto'g'ri");
  }
  startSession(res, user.id);
  res.json({ user: q.userById.get(user.id) });
});

app.post('/api/logout', (req, res) => {
  const token = req.cookies[COOKIE];
  if (token) q.deleteSession.run(token);
  res.clearCookie(COOKIE);
  res.json({ ok: true });
});

app.get('/api/me', (req, res) => {
  if (req.user) setSessionCookie(res, req.cookies[COOKIE]); // muddatni uzaytirish
  res.json({ user: req.user });
});

// ---------- Items API ----------
app.get('/api/items', (req, res) => {
  const where = ["i.status = 'active'"];
  const params = [];
  const search = str(req.query.q, 100);
  if (search) {
    where.push('(i.title LIKE ? OR i.description LIKE ? OR i.address LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (req.query.region) { where.push('i.region = ?'); params.push(str(req.query.region, 60)); }
  if (req.query.category) { where.push('i.category = ?'); params.push(str(req.query.category, 60)); }
  const page = Math.max(0, parseInt(req.query.page, 10) || 0);

  const rows = db.prepare(
    `SELECT i.id, i.title, i.category, i.region, i.address, i.created_at,
       (SELECT filename FROM item_images WHERE item_id = i.id ORDER BY position LIMIT 1) AS cover
     FROM items i WHERE ${where.join(' AND ')}
     ORDER BY i.id DESC LIMIT ${PAGE_SIZE + 1} OFFSET ${page * PAGE_SIZE}`
  ).all(...params);

  res.json({ items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE });
});

app.get('/api/items/:id', (req, res) => {
  const item = q.itemById.get(Number(req.params.id));
  if (!item) return bad(res, "E'lon topilmadi", 404);
  item.images = q.imagesByItem.all(item.id).map((r) => r.filename);
  item.is_mine = req.user?.id === item.user_id;
  res.json({ item });
});

app.post('/api/items', auth, upload.array('photos', MAX_PHOTOS), (req, res) => {
  const files = req.files || [];
  const fail = (msg) => { removeFiles(files.map((f) => f.filename)); bad(res, msg); };

  const title = str(req.body.title, 100);
  const description = str(req.body.description, 2000);
  const category = str(req.body.category, 60);
  const region = str(req.body.region, 60);
  const address = str(req.body.address, 300);
  const phone = normPhone(req.body.phone);
  if (title.length < 2) return fail('Narsa nomini kiriting');
  if (!address) return fail('Aniq manzilni kiriting');
  if (!phone) return fail("Telefon raqam noto'g'ri");
  if (!files.length) return fail('Kamida bitta rasm yuklang');

  const id = transaction(() => {
    const { lastInsertRowid } = q.insertItem.run(
      req.user.id, title, description, category, region, address, phone, Date.now()
    );
    const itemId = Number(lastInsertRowid);
    files.forEach((f, i) => q.insertImage.run(itemId, f.filename, i));
    return itemId;
  });
  res.json({ id });
});

app.put('/api/items/:id', auth, upload.array('photos', MAX_PHOTOS), (req, res) => {
  const files = req.files || [];
  const fail = (msg, code) => { removeFiles(files.map((f) => f.filename)); bad(res, msg, code); };

  const item = q.itemById.get(Number(req.params.id));
  if (!item) return fail("E'lon topilmadi", 404);
  if (item.user_id !== req.user.id) return fail("Bu sizning e'loningiz emas", 403);

  const title = str(req.body.title, 100);
  const description = str(req.body.description, 2000);
  const category = str(req.body.category, 60);
  const region = str(req.body.region, 60);
  const address = str(req.body.address, 300);
  const phone = normPhone(req.body.phone);
  if (title.length < 2) return fail('Narsa nomini kiriting');
  if (!address) return fail('Aniq manzilni kiriting');
  if (!phone) return fail("Telefon raqam noto'g'ri");

  // Rasm tartibi: "e:<fayl>" — saqlanadigan eski rasm, "n" — navbatdagi yangi rasm
  let order;
  try { order = JSON.parse(req.body.order || '[]'); } catch { order = []; }
  if (!Array.isArray(order)) order = [];
  const oldImages = q.imagesByItem.all(item.id).map((r) => r.filename);
  const finalImages = [];
  let n = 0;
  for (const tok of order) {
    if (tok === 'n' && n < files.length) finalImages.push(files[n++].filename);
    else if (typeof tok === 'string' && tok.startsWith('e:')) {
      const name = tok.slice(2);
      if (oldImages.includes(name) && !finalImages.includes(name)) finalImages.push(name);
    }
  }
  while (n < files.length) finalImages.push(files[n++].filename);
  if (!finalImages.length) return fail('Kamida bitta rasm qoldiring');
  if (finalImages.length > MAX_PHOTOS) return fail(`Ko'pi bilan ${MAX_PHOTOS} ta rasm`);

  transaction(() => {
    q.updateItem.run(title, description, category, region, address, phone, item.id);
    q.deleteImages.run(item.id);
    finalImages.forEach((f, i) => q.insertImage.run(item.id, f, i));
  });
  removeFiles(oldImages.filter((f) => !finalImages.includes(f)));
  res.json({ id: item.id });
});

app.get('/api/my/items', auth, (req, res) => {
  res.json({ items: q.myItems.all(req.user.id) });
});

function ownItem(req, res) {
  const item = q.itemById.get(Number(req.params.id));
  if (!item) { bad(res, "E'lon topilmadi", 404); return null; }
  if (item.user_id !== req.user.id) { bad(res, "Bu sizning e'loningiz emas", 403); return null; }
  return item;
}

app.patch('/api/items/:id/status', auth, (req, res) => {
  const item = ownItem(req, res);
  if (!item) return;
  const status = req.body.status === 'given' ? 'given' : 'active';
  q.setStatus.run(status, item.id);
  res.json({ ok: true, status });
});

app.delete('/api/items/:id', auth, (req, res) => {
  const item = ownItem(req, res);
  if (!item) return;
  const files = q.imagesByItem.all(item.id).map((r) => r.filename);
  q.deleteItem.run(item.id);
  removeFiles(files);
  res.json({ ok: true });
});

// ---------- Chat API ----------
app.post('/api/items/:id/chat', auth, (req, res) => {
  const item = q.itemById.get(Number(req.params.id));
  if (!item) return bad(res, "E'lon topilmadi", 404);
  if (item.user_id === req.user.id) return bad(res, "O'z e'loningizga yoza olmaysiz");
  let conv = q.convByItemBuyer.get(item.id, req.user.id);
  if (!conv) {
    const now = Date.now();
    const { lastInsertRowid } = q.insertConv.run(item.id, item.user_id, req.user.id, now, now);
    conv = { id: Number(lastInsertRowid) };
  }
  res.json({ id: conv.id });
});

function myConv(req, res) {
  const conv = q.convById.get(Number(req.params.id));
  if (!conv || (conv.owner_id !== req.user.id && conv.buyer_id !== req.user.id)) {
    bad(res, 'Suhbat topilmadi', 404);
    return null;
  }
  return conv;
}

app.get('/api/chats', auth, (req, res) => {
  res.json({ chats: q.chats.all(req.user.id) });
});

app.get('/api/chats/:id', auth, (req, res) => {
  const conv = myConv(req, res);
  if (!conv) return;
  q.markRead.run(Date.now(), conv.id, req.user.id);
  const item = q.itemById.get(conv.item_id);
  const otherId = conv.owner_id === req.user.id ? conv.buyer_id : conv.owner_id;
  const other = q.userById.get(otherId);
  res.json({
    chat: {
      id: conv.id,
      item: { id: item.id, title: item.title, status: item.status, cover: q.imagesByItem.get(item.id)?.filename },
      other: { name: other.name },
      // Telefon raqamni faqat e'lon egasi beruvchi tomon ko'rsatadi
      other_phone: otherId === item.user_id ? item.phone : null,
    },
    messages: q.messages.all(conv.id),
  });
});

app.post('/api/chats/:id/read', auth, (req, res) => {
  const conv = myConv(req, res);
  if (!conv) return;
  q.markRead.run(Date.now(), conv.id, req.user.id);
  res.json({ ok: true });
});

app.post('/api/chats/:id/messages', auth, (req, res) => {
  const conv = myConv(req, res);
  if (!conv) return;
  const body = str(req.body.body, 2000);
  if (!body) return bad(res, "Xabar bo'sh");
  const now = Date.now();
  const { lastInsertRowid } = q.insertMessage.run(conv.id, req.user.id, body, now);
  q.touchConv.run(now, conv.id);
  const message = q.messageById.get(Number(lastInsertRowid));
  io.to(`user:${conv.owner_id}`).to(`user:${conv.buyer_id}`).emit('message', message);
  res.json({ message });
});

app.get('/api/unread', auth, (req, res) => {
  res.json({ count: q.unreadCount.get(req.user.id).n });
});

// ---------- Errors ----------
app.use('/api', (req, res) => bad(res, 'Topilmadi', 404));
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Rasm hajmi juda katta (maks. 8 MB)'
      : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE' ? `Ko'pi bilan ${MAX_PHOTOS} ta rasm`
      : 'Rasm yuklashda xatolik';
    return bad(res, msg);
  }
  console.error(err);
  bad(res, 'Serverda xatolik', 500);
});

// ---------- Real-time ----------
io.use((socket, next) => {
  const token = parseCookies(socket.handshake.headers.cookie)[COOKIE];
  socket.user = token ? q.userByToken.get(token) : null;
  next();
});
io.on('connection', (socket) => {
  if (socket.user) socket.join(`user:${socket.user.id}`);
});

server.listen(PORT, () => console.log(`Server ishga tushdi: http://localhost:${PORT}`));
