const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const http = require('http');
const express = require('express');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const { Server } = require('socket.io');
const { db, transaction, init: initDb, DATA_DIR, UPLOAD_DIR } = require('./db');
const { translator } = require('./messages');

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

// Express 4 async xatolarni o'zi ushlamaydi — ularni xatolik handleriga uzatamiz
for (const method of ['get', 'post', 'put', 'patch', 'delete', 'use']) {
  const orig = app[method].bind(app);
  app[method] = (...args) => orig(...args.map((fn) =>
    typeof fn === 'function' && fn.length < 4
      ? (req, res, next) => { try { const r = fn(req, res, next); if (r && r.catch) r.catch(next); } catch (e) { next(e); } }
      : fn
  ));
}

app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
// HTML/CSS/JS har safar serverdan tekshiriladi (ETag), shunda telefon brauzerlari eski versiyani ko'rsatmaydi
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, file) => {
    if (/\.(html|css|js)$/.test(file)) res.setHeader('Cache-Control', 'no-cache');
  },
}));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true }));

// ---------- Queries ----------
const q = {
  userById: 'SELECT id, name, phone, created_at FROM users WHERE id = ?',
  userByPhone: 'SELECT * FROM users WHERE phone = ?',
  insertUser: 'INSERT INTO users (name, phone, password_hash, created_at) VALUES (?, ?, ?, ?) RETURNING id',
  userByToken:
    'SELECT u.id, u.name, u.phone FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?',
  insertSession: 'INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)',
  deleteSession: 'DELETE FROM sessions WHERE token = ?',

  insertItem:
    `INSERT INTO items (user_id, title, description, category, region, address, phone, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
  updateItem:
    `UPDATE items SET title = ?, description = ?, category = ?, region = ?, address = ?, phone = ? WHERE id = ?`,
  deleteImages: 'DELETE FROM item_images WHERE item_id = ?',
  insertImage: 'INSERT INTO item_images (item_id, filename, position) VALUES (?, ?, ?)',
  itemById:
    `SELECT i.*, u.name AS owner_name FROM items i JOIN users u ON u.id = i.user_id WHERE i.id = ?`,
  imagesByItem: 'SELECT filename FROM item_images WHERE item_id = ? ORDER BY position',
  myItems:
    `SELECT i.*, (SELECT filename FROM item_images WHERE item_id = i.id ORDER BY position LIMIT 1) AS cover
     FROM items i WHERE i.user_id = ? ORDER BY i.id DESC`,
  setStatus: 'UPDATE items SET status = ? WHERE id = ?',
  deleteItem: 'DELETE FROM items WHERE id = ?',

  convByItemBuyer: 'SELECT * FROM conversations WHERE item_id = ? AND buyer_id = ?',
  convById: 'SELECT * FROM conversations WHERE id = ?',
  insertConv:
    `INSERT INTO conversations (item_id, owner_id, buyer_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (item_id, buyer_id) DO NOTHING RETURNING id`,
  touchConv: 'UPDATE conversations SET updated_at = ? WHERE id = ?',
  chats:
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
     ORDER BY c.updated_at DESC`,
  messages: 'SELECT * FROM messages WHERE conversation_id = ? ORDER BY id',
  insertMessage:
    'INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?) RETURNING *',
  markRead:
    'UPDATE messages SET read_at = ? WHERE conversation_id = ? AND sender_id <> ? AND read_at IS NULL',
  unreadCount:
    `SELECT COUNT(*) AS n FROM messages m JOIN conversations c ON c.id = m.conversation_id
     WHERE (c.owner_id = ?1 OR c.buyer_id = ?1) AND m.sender_id <> ?1 AND m.read_at IS NULL`,
};

// ---------- Helpers ----------
// Xato xabari foydalanuvchi tanlagan tilda (X-Lang: uz | ru | en)
const tr = translator(MAX_PHOTOS);
const bad = (res, error, code = 400) => res.status(code).json({ error: tr(error, res.req.get('x-lang')) });
const str = (v, max) => String(v ?? '').trim().slice(0, max);
// URL'dagi id: faqat musbat butun son (PostgreSQL INTEGER chegarasida), aks holda 0
const toId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : 0; };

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

async function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.run(q.insertSession, token, userId, Date.now());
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

app.use(async (req, res, next) => {
  const token = req.cookies[COOKIE];
  req.user = token ? (await db.get(q.userByToken, token)) || null : null;
  next();
});

function auth(req, res, next) {
  if (!req.user) return bad(res, 'Avval tizimga kiring', 401);
  next();
}

function removeFiles(names) {
  for (const n of names) fs.unlink(path.join(UPLOAD_DIR, n), () => {});
}

const imagesOf = async (itemId) => (await db.all(q.imagesByItem, itemId)).map((r) => r.filename);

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
  const exists = () => bad(res, "Bu raqam ro'yxatdan o'tgan. \"Kirish\" orqali kiring");
  if (await db.get(q.userByPhone, phone)) return exists();

  const hash = await bcrypt.hash(password, 10);
  let id;
  try {
    ({ id } = await db.get(q.insertUser, name, phone, hash, Date.now()));
  } catch (e) {
    if (e.code === '23505') return exists(); // bir vaqtda ikki marta yuborilgan bo'lsa
    throw e;
  }
  await startSession(res, id);
  res.json({ user: await db.get(q.userById, id) });
});

app.post('/api/login', async (req, res) => {
  if (tooManyFails(req.ip)) {
    return bad(res, "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring", 429);
  }
  const phone = normPhone(req.body.phone);
  const user = phone && (await db.get(q.userByPhone, phone));
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password_hash))) {
    recordFail(req.ip);
    return bad(res, "Telefon raqam yoki parol noto'g'ri");
  }
  await startSession(res, user.id);
  res.json({ user: await db.get(q.userById, user.id) });
});

app.post('/api/logout', async (req, res) => {
  const token = req.cookies[COOKIE];
  if (token) await db.run(q.deleteSession, token);
  res.clearCookie(COOKIE);
  res.json({ ok: true });
});

app.get('/api/me', (req, res) => {
  if (req.user) setSessionCookie(res, req.cookies[COOKIE]); // muddatni uzaytirish
  res.json({ user: req.user });
});

// ---------- Items API ----------
app.get('/api/items', async (req, res) => {
  const where = ["i.status = 'active'"];
  const params = [];
  const search = str(req.query.q, 100);
  if (search) {
    where.push('(i.title ILIKE ? OR i.description ILIKE ? OR i.address ILIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (req.query.region) { where.push('i.region = ?'); params.push(str(req.query.region, 60)); }
  if (req.query.category) { where.push('i.category = ?'); params.push(str(req.query.category, 60)); }
  const page = Math.min(10000, Math.max(0, parseInt(req.query.page, 10) || 0));

  const rows = await db.all(
    `SELECT i.id, i.title, i.category, i.region, i.address, i.created_at,
       (SELECT filename FROM item_images WHERE item_id = i.id ORDER BY position LIMIT 1) AS cover
     FROM items i WHERE ${where.join(' AND ')}
     ORDER BY i.id DESC LIMIT ${PAGE_SIZE + 1} OFFSET ${page * PAGE_SIZE}`,
    ...params
  );

  res.json({ items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE });
});

app.get('/api/items/:id', async (req, res) => {
  const item = await db.get(q.itemById, toId(req.params.id));
  if (!item) return bad(res, "E'lon topilmadi", 404);
  item.images = await imagesOf(item.id);
  item.is_mine = req.user?.id === item.user_id;
  res.json({ item });
});

app.post('/api/items', auth, upload.array('photos', MAX_PHOTOS), async (req, res) => {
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

  let id;
  try {
    id = await transaction(async (tx) => {
      const { id: itemId } = await tx.get(
        q.insertItem, req.user.id, title, description, category, region, address, phone, Date.now()
      );
      for (const [i, f] of files.entries()) await tx.run(q.insertImage, itemId, f.filename, i);
      return itemId;
    });
  } catch (e) {
    removeFiles(files.map((f) => f.filename));
    throw e;
  }
  res.json({ id });
});

app.put('/api/items/:id', auth, upload.array('photos', MAX_PHOTOS), async (req, res) => {
  const files = req.files || [];
  const fail = (msg, code) => { removeFiles(files.map((f) => f.filename)); bad(res, msg, code); };

  const item = await db.get(q.itemById, toId(req.params.id));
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
  const oldImages = await imagesOf(item.id);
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

  try {
    await transaction(async (tx) => {
      await tx.run(q.updateItem, title, description, category, region, address, phone, item.id);
      await tx.run(q.deleteImages, item.id);
      for (const [i, f] of finalImages.entries()) await tx.run(q.insertImage, item.id, f, i);
    });
  } catch (e) {
    removeFiles(files.map((f) => f.filename));
    throw e;
  }
  removeFiles(oldImages.filter((f) => !finalImages.includes(f)));
  res.json({ id: item.id });
});

app.get('/api/my/items', auth, async (req, res) => {
  res.json({ items: await db.all(q.myItems, req.user.id) });
});

async function ownItem(req, res) {
  const item = await db.get(q.itemById, toId(req.params.id));
  if (!item) { bad(res, "E'lon topilmadi", 404); return null; }
  if (item.user_id !== req.user.id) { bad(res, "Bu sizning e'loningiz emas", 403); return null; }
  return item;
}

app.patch('/api/items/:id/status', auth, async (req, res) => {
  const item = await ownItem(req, res);
  if (!item) return;
  const status = req.body.status === 'given' ? 'given' : 'active';
  await db.run(q.setStatus, status, item.id);
  res.json({ ok: true, status });
});

app.delete('/api/items/:id', auth, async (req, res) => {
  const item = await ownItem(req, res);
  if (!item) return;
  const files = await imagesOf(item.id);
  await db.run(q.deleteItem, item.id);
  removeFiles(files);
  res.json({ ok: true });
});

// ---------- Chat API ----------
app.post('/api/items/:id/chat', auth, async (req, res) => {
  const item = await db.get(q.itemById, toId(req.params.id));
  if (!item) return bad(res, "E'lon topilmadi", 404);
  if (item.user_id === req.user.id) return bad(res, "O'z e'loningizga yoza olmaysiz");
  let conv = await db.get(q.convByItemBuyer, item.id, req.user.id);
  if (!conv) {
    const now = Date.now();
    conv = (await db.get(q.insertConv, item.id, item.user_id, req.user.id, now, now))
      || (await db.get(q.convByItemBuyer, item.id, req.user.id));
  }
  res.json({ id: conv.id });
});

async function myConv(req, res) {
  const conv = await db.get(q.convById, toId(req.params.id));
  if (!conv || (conv.owner_id !== req.user.id && conv.buyer_id !== req.user.id)) {
    bad(res, 'Suhbat topilmadi', 404);
    return null;
  }
  return conv;
}

app.get('/api/chats', auth, async (req, res) => {
  res.json({ chats: await db.all(q.chats, req.user.id) });
});

app.get('/api/chats/:id', auth, async (req, res) => {
  const conv = await myConv(req, res);
  if (!conv) return;
  await db.run(q.markRead, Date.now(), conv.id, req.user.id);
  const item = await db.get(q.itemById, conv.item_id);
  const otherId = conv.owner_id === req.user.id ? conv.buyer_id : conv.owner_id;
  const other = await db.get(q.userById, otherId);
  const cover = await db.get(q.imagesByItem, item.id);
  res.json({
    chat: {
      id: conv.id,
      item: { id: item.id, title: item.title, status: item.status, cover: cover?.filename },
      other: { name: other.name },
      // Telefon raqamni faqat e'lon egasi beruvchi tomon ko'rsatadi
      other_phone: otherId === item.user_id ? item.phone : null,
    },
    messages: await db.all(q.messages, conv.id),
  });
});

app.post('/api/chats/:id/read', auth, async (req, res) => {
  const conv = await myConv(req, res);
  if (!conv) return;
  await db.run(q.markRead, Date.now(), conv.id, req.user.id);
  res.json({ ok: true });
});

app.post('/api/chats/:id/messages', auth, async (req, res) => {
  const conv = await myConv(req, res);
  if (!conv) return;
  const body = str(req.body.body, 2000);
  if (!body) return bad(res, "Xabar bo'sh");
  const now = Date.now();
  const message = await db.get(q.insertMessage, conv.id, req.user.id, body, now);
  await db.run(q.touchConv, now, conv.id);
  io.to(`user:${conv.owner_id}`).to(`user:${conv.buyer_id}`).emit('message', message);
  res.json({ message });
});

app.get('/api/unread', auth, async (req, res) => {
  res.json({ count: (await db.get(q.unreadCount, req.user.id)).n });
});

// ---------- Takliflar va kamchiliklar ----------
const FEEDBACK_TYPES = ['suggestion', 'bug'];
const FEEDBACK_STATUSES = ['new', 'progress', 'done'];
// Spamga qarshi: bitta IP'dan 10 daqiqada ko'pi bilan 5 ta murojaat
const FEEDBACK_WINDOW = 10 * 60 * 1000;
const feedbackHits = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [ip, rec] of feedbackHits) if (now - rec.start > FEEDBACK_WINDOW) feedbackHits.delete(ip);
}, FEEDBACK_WINDOW).unref();

app.post('/api/feedback', async (req, res) => {
  const type = FEEDBACK_TYPES.includes(req.body.type) ? req.body.type : 'suggestion';
  const body = str(req.body.body, 2000);
  const name = str(req.body.name, 60) || req.user?.name || '';
  const contact = str(req.body.contact, 100) || req.user?.phone || '';
  if (body.length < 5) return bad(res, 'Fikringizni batafsilroq yozing');

  const rec = feedbackHits.get(req.ip);
  if (rec && Date.now() - rec.start < FEEDBACK_WINDOW) {
    if (rec.count >= 5) return bad(res, "Juda ko'p murojaat. Birozdan keyin qayta urinib ko'ring", 429);
    rec.count++;
  } else feedbackHits.set(req.ip, { start: Date.now(), count: 1 });

  await db.run(
    'INSERT INTO feedback (user_id, type, name, contact, body, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    req.user?.id ?? null, type, name, contact, body, Date.now()
  );
  res.json({ ok: true });
});

app.get('/api/my/feedback', auth, async (req, res) => {
  res.json({
    feedback: await db.all(
      'SELECT id, type, body, status, admin_note, created_at FROM feedback WHERE user_id = ? ORDER BY id DESC LIMIT 50',
      req.user.id
    ),
  });
});

// ---------- Admin ----------
// Login: ADMIN_LOGIN (standart "admin"). Parol: ADMIN_PASSWORD; berilmagan bo'lsa birinchi ishga
// tushganda tasodifiy parol yaratilib DATA_DIR/admin-password.txt ga yoziladi va logga chiqariladi.
const ADMIN_COOKIE = 'aid';
const ADMIN_SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_LOGIN = process.env.ADMIN_LOGIN || 'admin';
const ADMIN_PASSWORD = (() => {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  const file = path.join(DATA_DIR, 'admin-password.txt');
  let pass = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : '';
  if (!pass) {
    pass = crypto.randomBytes(9).toString('base64url');
    fs.writeFileSync(file, pass + '\n', { mode: 0o600 });
  }
  console.log(`Admin panel: /admin  login: ${ADMIN_LOGIN}  parol: ${file} faylida`);
  return pass;
})();

const sha = (v) => crypto.createHash('sha256').update(String(v)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

const aq = {
  insertSession: 'INSERT INTO admin_sessions (token, created_at) VALUES (?, ?)',
  session: 'SELECT created_at FROM admin_sessions WHERE token = ?',
  deleteSession: 'DELETE FROM admin_sessions WHERE token = ?',
  purgeSessions: 'DELETE FROM admin_sessions WHERE created_at < ?',
};

async function isAdmin(req) {
  const token = req.cookies[ADMIN_COOKIE];
  const s = token && (await db.get(aq.session, token));
  return Boolean(s && Date.now() - s.created_at < ADMIN_SESSION_MS);
}
async function adminAuth(req, res, next) {
  if (!(await isAdmin(req))) return bad(res, 'Admin sifatida kiring', 401);
  next();
}

app.post('/api/admin/login', async (req, res) => {
  if (tooManyFails(req.ip)) {
    return bad(res, "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring", 429);
  }
  const okLogin = safeEqual(req.body.login ?? '', ADMIN_LOGIN);
  const okPass = safeEqual(req.body.password ?? '', ADMIN_PASSWORD);
  if (!okLogin || !okPass) {
    recordFail(req.ip);
    return bad(res, "Login yoki parol noto'g'ri");
  }
  await db.run(aq.purgeSessions, Date.now() - ADMIN_SESSION_MS);
  const token = crypto.randomBytes(32).toString('hex');
  await db.run(aq.insertSession, token, Date.now());
  res.cookie(ADMIN_COOKIE, token, {
    httpOnly: true, sameSite: 'strict', secure: req.secure, maxAge: ADMIN_SESSION_MS,
  });
  res.json({ ok: true });
});

app.post('/api/admin/logout', async (req, res) => {
  const token = req.cookies[ADMIN_COOKIE];
  if (token) await db.run(aq.deleteSession, token);
  res.clearCookie(ADMIN_COOKIE);
  res.json({ ok: true });
});

app.get('/api/admin/me', async (req, res) => res.json({ admin: await isAdmin(req) }));

app.get('/api/admin/stats', adminAuth, async (req, res) => {
  // tz — brauzerning UTC'dan farqi (daqiqada), kunlarni foydalanuvchi vaqti bo'yicha sanash uchun
  const tz = Math.max(-840, Math.min(840, parseInt(req.query.tz, 10) || 0)) * 60000;
  const DAY = 86400000;
  const now = Date.now();
  const todayStart = Math.floor((now + tz) / DAY) * DAY - tz;
  const count = async (sql, ...p) => (await db.get(sql, ...p)).n;

  const totals = {
    users: await count('SELECT COUNT(*) AS n FROM users'),
    items: await count('SELECT COUNT(*) AS n FROM items'),
    active: await count("SELECT COUNT(*) AS n FROM items WHERE status = 'active'"),
    given: await count("SELECT COUNT(*) AS n FROM items WHERE status = 'given'"),
    images: await count('SELECT COUNT(*) AS n FROM item_images'),
    chats: await count('SELECT COUNT(*) AS n FROM conversations WHERE EXISTS (SELECT 1 FROM messages WHERE conversation_id = conversations.id)'),
    messages: await count('SELECT COUNT(*) AS n FROM messages'),
    posters: await count('SELECT COUNT(DISTINCT user_id) AS n FROM items'),
    feedback: await count('SELECT COUNT(*) AS n FROM feedback'),
    feedbackNew: await count("SELECT COUNT(*) AS n FROM feedback WHERE status = 'new'"),
  };
  const since = (table, from) => count(`SELECT COUNT(*) AS n FROM ${table} WHERE created_at >= ?`, from);
  const periods = { today: todayStart, week: todayStart - 6 * DAY, month: todayStart - 29 * DAY };
  const recent = {};
  for (const [k, from] of Object.entries(periods)) {
    recent[k] = {
      items: await since('items', from),
      users: await since('users', from),
      messages: await since('messages', from),
    };
  }

  const dayOf = `FLOOR((created_at + (${tz}))::numeric / ${DAY})::bigint`;
  const daily = async (table) => Object.fromEntries(
    (await db.all(`SELECT ${dayOf} AS d, COUNT(*) AS n FROM ${table} WHERE created_at >= ? GROUP BY 1`, periods.month))
      .map((r) => [r.d, r.n])
  );
  const itemsDaily = await daily('items');
  const usersDaily = await daily('users');
  const firstDay = Math.floor((periods.month + tz) / DAY);
  const days = Array.from({ length: 30 }, (_, i) => ({
    date: (firstDay + i) * DAY - tz,
    items: itemsDaily[firstDay + i] || 0,
    users: usersDaily[firstDay + i] || 0,
  }));

  const group = (col) => db.all(
    `SELECT ${col} AS name, COUNT(*) AS n, COUNT(*) FILTER (WHERE status = 'given') AS given
     FROM items GROUP BY ${col} ORDER BY n DESC`
  );

  const users = await db.all(
    `SELECT u.id, u.name, u.phone, u.created_at,
       COUNT(i.id) AS items,
       COUNT(i.id) FILTER (WHERE i.status = 'active') AS active,
       COUNT(i.id) FILTER (WHERE i.status = 'given') AS given,
       MAX(i.created_at) AS last_item_at,
       (SELECT COUNT(*) FROM messages m WHERE m.sender_id = u.id) AS messages
     FROM users u LEFT JOIN items i ON i.user_id = u.id
     GROUP BY u.id ORDER BY items DESC, u.id DESC`
  );

  res.json({
    totals, recent, days,
    categories: await group('category'),
    regions: await group('region'),
    users,
  });
});

app.get('/api/admin/items', adminAuth, async (req, res) => {
  const where = [];
  const params = [];
  const search = str(req.query.q, 100);
  if (search) {
    where.push('(i.title ILIKE ? OR i.description ILIKE ? OR i.address ILIKE ? OR u.name ILIKE ? OR i.phone ILIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }
  if (req.query.user) { where.push('i.user_id = ?'); params.push(toId(req.query.user)); }
  if (['active', 'given'].includes(req.query.status)) { where.push('i.status = ?'); params.push(req.query.status); }
  const page = Math.min(10000, Math.max(0, parseInt(req.query.page, 10) || 0));
  const size = 30;
  const rows = await db.all(
    `SELECT i.id, i.title, i.category, i.region, i.status, i.phone, i.created_at, i.user_id,
       u.name AS owner_name,
       (SELECT filename FROM item_images WHERE item_id = i.id ORDER BY position LIMIT 1) AS cover
     FROM items i JOIN users u ON u.id = i.user_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY i.id DESC LIMIT ${size + 1} OFFSET ${page * size}`,
    ...params
  );
  res.json({ items: rows.slice(0, size), hasMore: rows.length > size });
});

app.delete('/api/admin/items/:id', adminAuth, async (req, res) => {
  const item = await db.get(q.itemById, toId(req.params.id));
  if (!item) return bad(res, "E'lon topilmadi", 404);
  const files = await imagesOf(item.id);
  await db.run(q.deleteItem, item.id);
  removeFiles(files);
  res.json({ ok: true });
});

app.get('/api/admin/feedback', adminAuth, async (req, res) => {
  const where = [];
  const params = [];
  if (FEEDBACK_STATUSES.includes(req.query.status)) { where.push('f.status = ?'); params.push(req.query.status); }
  if (FEEDBACK_TYPES.includes(req.query.type)) { where.push('f.type = ?'); params.push(req.query.type); }
  const page = Math.min(10000, Math.max(0, parseInt(req.query.page, 10) || 0));
  const size = 30;
  const rows = await db.all(
    `SELECT f.*, u.name AS user_name, u.phone AS user_phone
     FROM feedback f LEFT JOIN users u ON u.id = f.user_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY f.id DESC LIMIT ${size + 1} OFFSET ${page * size}`,
    ...params
  );
  const counts = Object.fromEntries(
    (await db.all('SELECT status, COUNT(*) AS n FROM feedback GROUP BY status')).map((r) => [r.status, r.n])
  );
  res.json({ feedback: rows.slice(0, size), hasMore: rows.length > size, counts });
});

app.patch('/api/admin/feedback/:id', adminAuth, async (req, res) => {
  const id = toId(req.params.id);
  const fb = await db.get('SELECT id, status, admin_note FROM feedback WHERE id = ?', id);
  if (!fb) return bad(res, 'Murojaat topilmadi', 404);
  const status = FEEDBACK_STATUSES.includes(req.body.status) ? req.body.status : fb.status;
  const note = req.body.admin_note === undefined ? fb.admin_note : str(req.body.admin_note, 1000);
  await db.run('UPDATE feedback SET status = ?, admin_note = ? WHERE id = ?', status, note, id);
  res.json({ ok: true, status, admin_note: note });
});

app.delete('/api/admin/feedback/:id', adminAuth, async (req, res) => {
  await db.run('DELETE FROM feedback WHERE id = ?', toId(req.params.id));
  res.json({ ok: true });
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
io.use(async (socket, next) => {
  try {
    const token = parseCookies(socket.handshake.headers.cookie)[COOKIE];
    socket.user = token ? await db.get(q.userByToken, token) : null;
    next();
  } catch (e) {
    next(e);
  }
});
io.on('connection', (socket) => {
  if (socket.user) socket.join(`user:${socket.user.id}`);
});

initDb()
  .then(() => server.listen(PORT, () => console.log(`Server ishga tushdi: http://localhost:${PORT}`)))
  .catch((e) => {
    console.error("PostgreSQL'ga ulanib bo'lmadi:", e.message);
    console.error('DATABASE_URL to\'g\'ri berilganini tekshiring (masalan postgres://user:parol@host:5432/baza)');
    process.exit(1);
  });
