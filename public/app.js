'use strict';

const REGIONS = [
  'Toshkent shahri', 'Toshkent viloyati', 'Andijon', 'Buxoro', "Farg'ona", 'Jizzax', 'Xorazm',
  'Namangan', 'Navoiy', 'Qashqadaryo', "Qoraqalpog'iston", 'Samarqand', 'Sirdaryo', 'Surxondaryo',
];
const CATEGORIES = [
  ['Kiyim', '👕'], ['Poyabzal', '👟'], ['Bolalar uchun', '🧸'], ["Uy-ro'zg'or", '🍳'],
  ['Mebel', '🛋️'], ['Elektronika', '📱'], ['Kitoblar', '📚'], ['Boshqa', '📦'],
];
const CAT_EMOJI = Object.fromEntries(CATEGORIES);
const MAX_PHOTOS = 6;

// Feather uslubidagi ikonlar
const P = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  left: '<polyline points="15 18 9 12 15 6"/>',
  right: '<polyline points="9 18 15 12 9 6"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
};
const icon = (n, cls = 'i') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const tabbar = document.getElementById('tabbar');
let me = null;
let unread = 0;
let currentChat = null;
let afterLogin = '#/';
const socket = io({ autoConnect: false });

// ---------- Utils ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (f) => (f ? `/uploads/${encodeURIComponent(f)}` : '');
const initial = (name) => esc(String(name || '?').trim().charAt(0).toUpperCase());
const regionOptions = (selected, placeholder) =>
  `<option value="">${placeholder}</option>` +
  REGIONS.map((v) => `<option ${v === selected ? 'selected' : ''}>${esc(v)}</option>`).join('');

async function api(url, opts = {}) {
  const o = { ...opts, headers: { ...(opts.headers || {}) } };
  if (o.body && !(o.body instanceof FormData)) {
    o.headers['Content-Type'] = 'application/json';
    o.body = JSON.stringify(o.body);
  }
  const r = await fetch(url, o);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && me) { me = null; renderNav(); }
  if (!r.ok) throw new Error(data.error || 'Xatolik yuz berdi');
  return data;
}

function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'hozirgina';
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} kun oldin`;
  return new Date(ts).toLocaleDateString('uz-UZ');
}
const clock = (ts) => new Date(ts).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

function formatPhone(p) {
  const m = String(p).match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}

function requireLogin() {
  if (me) return true;
  afterLogin = location.hash;
  location.hash = '#/login';
  return false;
}

async function compressImage(file) {
  try {
    const bmp = await createImageBitmap(file);
    const max = 1280;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
    return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

// ---------- Nav ----------
function renderNav() {
  const h = location.hash || '#/';
  const act = (re) => (re.test(h) ? 'active' : '');
  const badge = unread ? `<span class="badge">${unread > 99 ? '99+' : unread}</span>` : '';

  nav.innerHTML = me ? `
      <a href="#/" class="${act(/^#\/?$/)}">${icon('home')} Bosh sahifa</a>
      <a href="#/chats" class="${act(/^#\/chat/)}">${icon('chat')}${badge} Xabarlar</a>
      <a href="#/my" class="${act(/^#\/my/)}">${icon('user')} Profil</a>
      <a href="#/new" class="btn">${icon('plus')} Narsa berish</a>` : `
      <a href="#/" class="${act(/^#\/?$/)}">${icon('home')} Bosh sahifa</a>
      <a href="#/login" class="${act(/^#\/(login|register)/)}">${icon('user')} Kirish</a>
      <a href="#/new" class="btn">${icon('plus')} Narsa berish</a>`;

  tabbar.innerHTML = `
    <a href="#/" class="${act(/^#\/?$/)}">${icon('home')}Asosiy</a>
    <a href="#/chats" class="${act(/^#\/chat/)}">${icon('chat')}${badge}Xabarlar</a>
    <a href="#/new" class="plus"><span class="circle">${icon('plus')}</span></a>
    <a href="#/my" class="${act(/^#\/my$/)}">${icon('box')}E'lonlarim</a>
    <a href="${me ? '#/my' : '#/login'}" class="${act(/^#\/(login|register)/)}">${icon('user')}${me ? 'Profil' : 'Kirish'}</a>`;
}

async function refreshUnread() {
  if (!me) { unread = 0; return renderNav(); }
  try { unread = (await api('/api/unread')).count; } catch { /* ignore */ }
  renderNav();
}

function connectSocket() {
  socket.disconnect();
  if (me) socket.connect();
}

socket.on('message', (m) => {
  if (currentChat === m.conversation_id) {
    appendMessage(m);
    if (m.sender_id !== me.id) api(`/api/chats/${m.conversation_id}/read`, { method: 'POST' }).catch(() => {});
  } else if (m.sender_id !== me?.id) {
    toast('💬 Yangi xabar keldi');
    refreshUnread();
    if (location.hash === '#/chats') viewChats();
  }
});
socket.on('connect', () => {
  if (currentChat) reloadChatMessages();
  refreshUnread();
});

// ---------- Home ----------
const filters = { q: '', region: '', category: '' };

async function viewHome() {
  const filtered = filters.q || filters.region || filters.category;
  app.innerHTML = `
    ${filtered ? '' : `
    <section class="hero">
      <div class="hero-content">
        <div class="pill">♻️ 100% bepul platforma</div>
        <h1>Keraksizini ber,<br><span>keraklisini ol.</span></h1>
        <p>Uyingizdagi ortiqcha narsalar kimgadir juda kerak. Bepul joylang — kerakli odam o'zi qo'ng'iroq qiladi yoki yozadi.</p>
        <form class="hero-search" id="heroSearch">
          <input name="q" placeholder="Masalan: kurtka, beshik, kitob..." autocomplete="off">
          <button class="btn">${icon('search')}<span class="lbl-t">Qidirish</span></button>
        </form>
        <div class="hero-steps">
          <div><b>1</b> Rasmga oling</div>
          <div><b>2</b> E'lon joylang</div>
          <div><b>3</b> Egasiga yetkazing</div>
        </div>
      </div>
    </section>`}

    ${filtered ? `
    <form class="hero-search" id="heroSearch" style="max-width:none;margin-bottom:16px;border:1px solid var(--line)">
      <input name="q" placeholder="Nima qidiryapsiz?" value="${esc(filters.q)}" autocomplete="off">
      <button class="btn">${icon('search')}<span class="lbl-t">Qidirish</span></button>
    </form>` : ''}

    <div class="chips" id="chips">
      <button class="chip ${filters.category ? '' : 'active'}" data-c=""><span class="e">✨</span> Hammasi</button>
      ${CATEGORIES.map(([c, e]) =>
        `<button class="chip ${filters.category === c ? 'active' : ''}" data-c="${esc(c)}"><span class="e">${e}</span> ${esc(c)}</button>`).join('')}
    </div>

    <div class="toolbar">
      <h2>${filters.q ? `«${esc(filters.q)}» bo'yicha natijalar` : "So'nggi e'lonlar"}</h2>
      <select id="region">${regionOptions(filters.region, "📍 Butun O'zbekiston")}</select>
    </div>
    ${filtered ? `<div class="search-info"><button class="clear" id="clear">✕ Filtrlarni tozalash</button></div>` : ''}

    <div class="grid" id="grid">${'<div class="tile card sk"><div class="media"></div><div class="info"><div class="skeleton" style="height:14px;width:40%"></div><div class="skeleton" style="height:16px"></div><div class="skeleton" style="height:12px;width:60%"></div></div></div>'.repeat(8)}</div>
    <div class="center" style="margin-top:22px"><button class="btn ghost" id="more" hidden>Yana ko'rsatish</button></div>`;

  let page = 0;
  const grid = document.getElementById('grid');
  const more = document.getElementById('more');

  async function load(reset) {
    const params = new URLSearchParams({ ...filters, page });
    const { items, hasMore } = await api(`/api/items?${params}`);
    if (reset) grid.innerHTML = '';
    grid.insertAdjacentHTML('beforeend', items.map(tile).join(''));
    if (reset && !items.length) {
      grid.outerHTML = filtered
        ? `<div class="empty card"><div class="big">🔍</div><h2>Hech narsa topilmadi</h2>Boshqa so'z yoki hududni sinab ko'ring.</div>`
        : `<div class="empty card"><div class="big">🎁</div><h2>Hozircha e'lonlar yo'q</h2>Birinchi bo'lib keraksiz narsangizni bering!<br><a href="#/new" class="btn">${icon('plus')} Narsa berish</a></div>`;
    }
    more.hidden = !hasMore;
    page++;
  }

  document.getElementById('heroSearch').onsubmit = (e) => {
    e.preventDefault();
    filters.q = new FormData(e.target).get('q').trim();
    viewHome();
  };
  document.querySelectorAll('#chips .chip').forEach((b) => (b.onclick = () => {
    filters.category = b.dataset.c;
    viewHome();
  }));
  document.getElementById('region').onchange = (e) => { filters.region = e.target.value; viewHome(); };
  const clear = document.getElementById('clear');
  if (clear) clear.onclick = () => { filters.q = filters.region = filters.category = ''; viewHome(); };
  more.onclick = () => load(false);
  await load(true);
}

function tile(it) {
  return `
    <a class="tile card" href="#/item/${it.id}">
      <div class="media">
        <img src="${img(it.cover)}" alt="" loading="lazy">
        <span class="free-badge">BEPUL</span>
      </div>
      <div class="info">
        ${it.category ? `<div class="cat">${CAT_EMOJI[it.category] || ''} ${esc(it.category)}</div>` : ''}
        <div class="title">${esc(it.title)}</div>
        <div class="meta">${icon('pin')}<span>${esc(it.region || it.address)} · ${timeAgo(it.created_at)}</span></div>
      </div>
    </a>`;
}

// ---------- Item ----------
async function viewItem(id) {
  const { item } = await api(`/api/items/${id}`);
  const given = item.status === 'given';
  const imgs = item.images;
  let idx = 0;

  app.innerHTML = `
    <a class="back" href="javascript:history.length>1?history.back():location.hash='#/'">${icon('left')} Orqaga</a>
    <div class="item-page">
      <div class="gallery">
        <img class="main" id="mainImg" src="${img(imgs[0])}" alt="">
        ${imgs.length > 1 ? `
          <span class="count" id="cnt">1 / ${imgs.length}</span>
          <button class="nav-btn prev" id="prev">${icon('left')}</button>
          <button class="nav-btn next" id="next">${icon('right')}</button>
          <div class="thumbs">${imgs.map((f, i) =>
            `<img src="${img(f)}" data-i="${i}" class="${i === 0 ? 'active' : ''}" alt="">`).join('')}</div>` : ''}
      </div>

      <div class="details card">
        <div class="tags">
          ${item.category ? `<span class="tag">${CAT_EMOJI[item.category] || ''} ${esc(item.category)}</span>` : ''}
          ${given ? `<span class="tag gray">${icon('check')} Berib bo'lingan</span>` : ''}
        </div>
        <h1>${esc(item.title)}</h1>
        <div class="price">${given ? '<span class="muted">Berildi</span>' : 'Bepul'}</div>
        ${item.description ? `<div class="desc">${esc(item.description)}</div>` : ''}

        <div class="facts">
          <div class="fact"><div class="ic">${icon('map')}</div><div><div class="k">Hudud</div><div class="v">${esc(item.region || '—')}</div></div></div>
          <div class="fact"><div class="ic">${icon('pin')}</div><div><div class="k">Aniq manzil</div><div class="v">${esc(item.address)}</div></div></div>
          <div class="fact"><div class="ic">${icon('phone')}</div><div><div class="k">Telefon</div><div class="v"><a href="tel:${esc(item.phone)}">${esc(formatPhone(item.phone))}</a></div></div></div>
          <div class="fact"><div class="ic">${icon('clock')}</div><div><div class="k">Joylangan</div><div class="v">${timeAgo(item.created_at)}</div></div></div>
        </div>

        <div class="owner">
          <div class="avatar">${initial(item.owner_name)}</div>
          <div><div class="k small muted">Beruvchi</div><b>${esc(item.owner_name)}</b></div>
        </div>

        <div class="actions">
          ${item.is_mine ? `
            <button class="btn lg ${given ? '' : 'secondary'}" id="toggle">${icon(given ? 'tag' : 'check')} ${given ? 'Qayta faollashtirish' : 'Berildi deb belgilash'}</button>
            <a class="btn ghost lg" href="#/edit/${item.id}">${icon('edit')} Tahrirlash</a>
            <div class="two">
              <button class="btn ghost" id="share">${icon('share')} Ulashish</button>
              <button class="btn danger" id="del">${icon('trash')} O'chirish</button>
            </div>
          ` : `
            <a class="btn lg" href="tel:${esc(item.phone)}">${icon('phone')} Qo'ng'iroq qilish</a>
            <div class="two">
              <button class="btn secondary lg" id="write">${icon('chat')} Sayt orqali yozish</button>
              <button class="btn ghost icon" id="share" title="Ulashish">${icon('share')}</button>
            </div>
          `}
        </div>
        ${item.is_mine ? '' : `<div class="notice">⚠️ Bu narsa bepul. Oldindan pul yoki karta ma'lumotini so'rashsa, ehtiyot bo'ling.</div>`}
      </div>
    </div>`;

  const show = (i) => {
    idx = (i + imgs.length) % imgs.length;
    document.getElementById('mainImg').src = img(imgs[idx]);
    const cnt = document.getElementById('cnt');
    if (cnt) cnt.textContent = `${idx + 1} / ${imgs.length}`;
    app.querySelectorAll('.thumbs img').forEach((x) => x.classList.toggle('active', +x.dataset.i === idx));
  };
  app.querySelectorAll('.thumbs img').forEach((t) => (t.onclick = () => show(+t.dataset.i)));
  const prev = document.getElementById('prev');
  if (prev) {
    prev.onclick = () => show(idx - 1);
    document.getElementById('next').onclick = () => show(idx + 1);
  }

  document.getElementById('share').onclick = async () => {
    const url = location.href;
    if (navigator.share) {
      navigator.share({ title: item.title, text: `Bepul: ${item.title}`, url }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(url);
      toast('Havola nusxalandi');
    }
  };
  const write = document.getElementById('write');
  if (write) write.onclick = async () => {
    if (!requireLogin()) return;
    try {
      const { id: chatId } = await api(`/api/items/${item.id}/chat`, { method: 'POST' });
      location.hash = `#/chat/${chatId}`;
    } catch (e) { toast(e.message); }
  };
  const toggle = document.getElementById('toggle');
  if (toggle) toggle.onclick = async () => {
    await api(`/api/items/${item.id}/status`, { method: 'PATCH', body: { status: given ? 'active' : 'given' } });
    toast(given ? "E'lon qayta faollashtirildi" : 'Rahmat! Yaxshilik qildingiz 💚');
    viewItem(item.id);
  };
  const del = document.getElementById('del');
  if (del) del.onclick = async () => {
    if (!confirm("E'lonni o'chirasizmi?")) return;
    await api(`/api/items/${item.id}`, { method: 'DELETE' });
    toast("E'lon o'chirildi");
    location.hash = '#/my';
  };
}

// ---------- Auth ----------
const authSide = `
  <div class="auth-side">
    <h2>Keraksizini ber,<br>keraklisini ol.</h2>
    <ul>
      <li><span>🎁</span> Hammasi butunlay bepul</li>
      <li><span>⚡</span> 10 soniyada ro'yxatdan o'tish</li>
      <li><span>💬</span> Jonli chat va qo'ng'iroq</li>
      <li><span>🔒</span> Bir marta kirasiz — doim tizimdasiz</li>
    </ul>
    <div class="small" style="opacity:.8">Olib ishlataver — yaxshilik ulashish platformasi</div>
  </div>`;

function viewLogin() {
  if (me) { location.hash = '#/'; return; }
  app.innerHTML = `
    <div class="auth card">
      ${authSide}
      <form class="auth-form" id="f">
        <h1>Xush kelibsiz 👋</h1>
        <p class="muted" style="margin:0 0 8px">Telefon raqamingiz va parolingiz bilan kiring</p>
        <label class="lbl">Telefon raqam</label>
        <input name="phone" type="tel" inputmode="tel" placeholder="+998 90 123 45 67" required autocomplete="tel">
        <label class="lbl">Parol</label>
        <input name="password" type="password" required autocomplete="current-password">
        <p class="error" id="err"></p>
        <button class="btn lg block">Kirish</button>
        <p class="alt">Hisobingiz yo'qmi? <a href="#/register">Ro'yxatdan o'ting</a></p>
      </form>
    </div>`;
  authForm('/api/login');
}

function viewRegister() {
  if (me) { location.hash = '#/'; return; }
  app.innerHTML = `
    <div class="auth card">
      ${authSide}
      <form class="auth-form" id="f">
        <h1>Ro'yxatdan o'tish</h1>
        <p class="muted" style="margin:0 0 8px">Atigi 3 ta maydon — 10 soniyada tayyor</p>
        <label class="lbl">Ismingiz</label>
        <input name="name" required maxlength="60" autocomplete="name" placeholder="Masalan: Anvar">
        <label class="lbl">Telefon raqam</label>
        <input name="phone" type="tel" inputmode="tel" placeholder="+998 90 123 45 67" required autocomplete="tel">
        <label class="lbl">Parol <span class="opt">(kamida 4 ta belgi)</span></label>
        <input name="password" type="password" minlength="4" required autocomplete="new-password">
        <p class="error" id="err"></p>
        <button class="btn lg block">Ro'yxatdan o'tish</button>
        <p class="alt">Hisobingiz bormi? <a href="#/login">Kirish</a></p>
      </form>
    </div>`;
  authForm('/api/register');
}

function authForm(url) {
  const f = document.getElementById('f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const btn = f.querySelector('button');
    btn.disabled = true;
    try {
      const { user } = await api(url, { method: 'POST', body: Object.fromEntries(new FormData(f)) });
      me = user;
      connectSocket();
      await refreshUnread();
      const next = afterLogin;
      afterLogin = '#/';
      location.hash = next;
    } catch (err) {
      document.getElementById('err').textContent = err.message;
      btn.disabled = false;
    }
  };
}

// ---------- New / edit item ----------
function viewNew() {
  if (!requireLogin()) return;
  itemForm(null);
}

async function viewEdit(id) {
  if (!requireLogin()) return;
  const { item } = await api(`/api/items/${id}`);
  if (!item.is_mine) throw new Error("Bu sizning e'loningiz emas");
  itemForm(item);
}

function itemForm(item) {
  const editing = Boolean(item);
  const v = item || { title: '', description: '', category: CATEGORIES[0][0], region: '', address: '', phone: me.phone };
  // Rasm: { name } — serverdagi mavjud rasm, { file } — yangi tanlangan rasm
  const photos = editing ? item.images.map((name) => ({ name, url: img(name) })) : [];
  const submitLabel = editing ? "O'zgarishlarni saqlash" : "E'lonni joylash";

  app.innerHTML = `
    <form class="form-page" id="f">
      ${editing ? `<a class="back" href="#/item/${item.id}">${icon('left')} E'longa qaytish</a>` : ''}
      <h1>${editing ? "E'lonni tahrirlash ✏️" : 'Narsa berish 🎁'}</h1>
      <section class="form-section card">
        <h2><span class="n">1</span> Rasmlar</h2>
        <p class="hint">${MAX_PHOTOS} tagacha rasm. Birinchi rasm asosiy bo'ladi — boshqasini asosiy qilish uchun ustiga bosing.</p>
        <div class="photos" id="photos"></div>
      </section>

      <section class="form-section card">
        <h2><span class="n">2</span> Narsa haqida</h2>
        <label class="lbl">Nomi</label>
        <input name="title" required maxlength="100" placeholder="Masalan: Bolalar kurtkasi, 5–6 yosh" value="${esc(v.title)}">
        <label class="lbl">Turi</label>
        <div class="cat-pick">
          ${CATEGORIES.map(([c, e]) =>
            `<label><input type="radio" name="category" value="${esc(c)}" ${c === v.category ? 'checked' : ''}><span class="e">${e}</span>${esc(c)}</label>`).join('')}
        </div>
        <label class="lbl">Tavsif <span class="opt">(ixtiyoriy)</span></label>
        <textarea name="description" maxlength="2000" placeholder="Holati, o'lchami, rangi va h.k.">${esc(v.description)}</textarea>
      </section>

      <section class="form-section card">
        <h2><span class="n">3</span> Manzil va aloqa</h2>
        <div class="row2">
          <div>
            <label class="lbl">Hudud</label>
            <select name="region" required>${regionOptions(v.region, 'Tanlang')}</select>
          </div>
          <div>
            <label class="lbl">Telefon raqam</label>
            <input name="phone" type="tel" required value="${esc(v.phone)}">
          </div>
        </div>
        <label class="lbl">Aniq manzil</label>
        <input name="address" required maxlength="300" placeholder="Tuman, ko'cha, uy raqami yoki mo'ljal" value="${esc(v.address)}">
      </section>

      <p class="error" id="err"></p>
      <button class="btn lg block" id="submit">${icon('check')} ${submitLabel}</button>
    </form>`;

  const box = document.getElementById('photos');
  function drawPhotos() {
    box.innerHTML = photos.map((p, i) =>
      `<div class="ph"><img src="${p.url}" alt="" data-main="${i}" style="${i ? 'cursor:pointer' : ''}">${i === 0 ? '<span class="main-tag">Asosiy</span>' : ''}<button type="button" data-i="${i}">×</button></div>`).join('') +
      (photos.length < MAX_PHOTOS
        ? `<label class="add">${icon('camera')}Rasm qo'shish<input type="file" accept="image/*" multiple hidden id="pick"></label>` : '');
    box.querySelectorAll('button[data-i]').forEach((b) => (b.onclick = () => {
      const [removed] = photos.splice(b.dataset.i, 1);
      if (removed.file) URL.revokeObjectURL(removed.url);
      drawPhotos();
    }));
    box.querySelectorAll('img[data-main]').forEach((im) => (im.onclick = () => {
      const i = +im.dataset.main;
      if (!i) return;
      photos.unshift(...photos.splice(i, 1));
      drawPhotos();
    }));
    const pick = document.getElementById('pick');
    if (pick) pick.onchange = async () => {
      for (const file of [...pick.files].slice(0, MAX_PHOTOS - photos.length)) {
        const small = await compressImage(file);
        photos.push({ file: small, url: URL.createObjectURL(small) });
      }
      drawPhotos();
    };
  }
  drawPhotos();

  const f = document.getElementById('f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const err = document.getElementById('err');
    if (!photos.length) { err.textContent = "Kamida bitta rasm qo'shing"; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const btn = document.getElementById('submit');
    btn.disabled = true;
    btn.textContent = 'Yuklanmoqda...';
    const fd = new FormData(f);
    fd.delete('pick');
    // Tartib: "e:<fayl>" — mavjud rasm, "n" — navbatdagi yangi rasm
    const order = [];
    photos.forEach((p) => {
      if (p.file) { fd.append('photos', p.file); order.push('n'); } else order.push(`e:${p.name}`);
    });
    fd.append('order', JSON.stringify(order));
    try {
      const { id } = editing
        ? await api(`/api/items/${item.id}`, { method: 'PUT', body: fd })
        : await api('/api/items', { method: 'POST', body: fd });
      toast(editing ? 'Saqlandi ✅' : "E'lon joylandi! 🎉");
      location.hash = `#/item/${id}`;
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false;
      btn.innerHTML = `${icon('check')} ${submitLabel}`;
    }
  };
}

// ---------- Profile / my items ----------
async function viewMy() {
  if (!requireLogin()) return;
  const { items } = await api('/api/my/items');
  const active = items.filter((i) => i.status !== 'given').length;
  app.innerHTML = `
    <div class="narrow">
      <div class="profile card">
        <div class="avatar">${initial(me.name)}</div>
        <div class="grow">
          <h2>${esc(me.name)}</h2>
          <div class="muted small">${esc(formatPhone(me.phone))}</div>
        </div>
        <button class="btn ghost" id="logout">${icon('logout')}<span class="lbl-t">Chiqish</span></button>
      </div>
      <div class="stats">
        <div class="stat card"><b>${items.length}</b><span>Jami e'lon</span></div>
        <div class="stat card"><b>${active}</b><span>Faol</span></div>
        <div class="stat card"><b>${items.length - active}</b><span>Berildi 💚</span></div>
      </div>
      <div class="toolbar"><h2>Mening e'lonlarim</h2><a href="#/new" class="btn">${icon('plus')} Yangi</a></div>
      <div class="list">
        ${items.length ? items.map((it) => `
          <a class="row-item card" href="#/item/${it.id}">
            <img src="${img(it.cover)}" alt="">
            <div class="grow">
              <div class="ttl">${esc(it.title)}</div>
              <div class="small muted">${esc(it.region)} · ${timeAgo(it.created_at)}</div>
            </div>
            ${it.status === 'given' ? `<span class="tag gray">${icon('check')} Berildi</span>` : `<span class="tag">Faol</span>`}
          </a>`).join('') : `<div class="empty card"><div class="big">📦</div><h2>Hali e'lon bermagansiz</h2>Uyingizdagi keraksiz narsalarni boshqalarga bering.<br><a href="#/new" class="btn">${icon('plus')} Narsa berish</a></div>`}
      </div>
    </div>`;
  document.getElementById('logout').onclick = async () => {
    if (!confirm('Hisobdan chiqasizmi?')) return;
    await api('/api/logout', { method: 'POST' });
    me = null;
    connectSocket();
    renderNav();
    location.hash = '#/';
  };
}

// ---------- Chats ----------
async function viewChats() {
  if (!requireLogin()) return;
  const { chats } = await api('/api/chats');
  app.innerHTML = `
    <div class="narrow">
      <h1>Xabarlar</h1>
      <div class="list">
        ${chats.length ? chats.map((c) => `
          <a class="row-item card ${c.unread ? 'unread' : ''}" href="#/chat/${c.id}">
            <img src="${img(c.cover)}" alt="">
            <div class="grow">
              <div><span class="ttl">${esc(c.other_name)}</span> <span class="muted small">· ${esc(c.item_title)}</span></div>
              <div class="small muted last">${esc(c.last_body || "Hali xabar yo'q")}</div>
            </div>
            <div style="text-align:right">
              <div class="small muted">${timeAgo(c.updated_at)}</div>
              ${c.unread ? `<span class="badge" style="margin-top:4px">${c.unread}</span>` : ''}
            </div>
          </a>`).join('') : `<div class="empty card"><div class="big">💬</div><h2>Hozircha xabarlar yo'q</h2>Biror e'longa yozsangiz, suhbat shu yerda ko'rinadi.<br><a href="#/" class="btn secondary">E'lonlarni ko'rish</a></div>`}
      </div>
    </div>`;
}

function messageHtml(m) {
  return `<div data-id="${m.id}" class="msg ${m.sender_id === me.id ? 'mine' : ''}">${esc(m.body)}<div class="t">${clock(m.created_at)}</div></div>`;
}
function appendMessage(m) {
  const box = document.getElementById('msgs');
  if (!box || box.querySelector(`[data-id="${m.id}"]`)) return;
  document.getElementById('hint')?.remove();
  box.insertAdjacentHTML('beforeend', messageHtml(m));
  box.scrollTop = box.scrollHeight;
}
async function reloadChatMessages() {
  const { messages } = await api(`/api/chats/${currentChat}`);
  messages.forEach(appendMessage);
  refreshUnread();
}

async function viewChat(id) {
  if (!requireLogin()) return;
  const { chat, messages } = await api(`/api/chats/${id}`);
  currentChat = chat.id;
  app.innerHTML = `
    <div class="chat card">
      <div class="chat-head">
        <a href="#/chats" class="back-ic">${icon('left')}</a>
        <a href="#/item/${chat.item.id}"><img src="${img(chat.item.cover)}" alt=""></a>
        <div class="grow">
          <div><b>${esc(chat.other.name)}</b></div>
          <div class="small"><a href="#/item/${chat.item.id}">${esc(chat.item.title)}</a></div>
        </div>
        ${chat.other_phone ? `<a class="btn secondary icon" href="tel:${esc(chat.other_phone)}" title="Qo'ng'iroq">${icon('phone')}</a>` : ''}
      </div>
      <div class="msgs" id="msgs"></div>
      <form class="chat-form" id="cf">
        <textarea name="body" placeholder="Xabar yozing..." required maxlength="2000" rows="1"></textarea>
        <button class="btn" title="Yuborish">${icon('send')}</button>
      </form>
    </div>`;
  messages.forEach(appendMessage);
  if (!messages.length) {
    document.getElementById('msgs').innerHTML =
      `<div class="empty small" id="hint"><div class="big">👋</div>Salom bering va narsa haqida so'rang</div>`;
  }
  refreshUnread();

  const f = document.getElementById('cf');
  const ta = f.querySelector('textarea');
  if (matchMedia('(min-width: 761px)').matches) ta.focus();
  ta.oninput = () => { ta.style.height = '48px'; ta.style.height = Math.min(ta.scrollHeight + 3, 130) + 'px'; };
  ta.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); }
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const body = ta.value.trim();
    if (!body) return;
    ta.value = '';
    ta.style.height = '48px';
    try {
      const { message } = await api(`/api/chats/${chat.id}/messages`, { method: 'POST', body: { body } });
      appendMessage(message);
    } catch (ex) {
      ta.value = body;
      toast(ex.message);
    }
  };
}

// ---------- Router ----------
const routes = [
  [/^#?\/?$/, viewHome],
  [/^#\/item\/(\d+)$/, viewItem],
  [/^#\/new$/, viewNew],
  [/^#\/edit\/(\d+)$/, viewEdit],
  [/^#\/login$/, viewLogin],
  [/^#\/register$/, viewRegister],
  [/^#\/my$/, viewMy],
  [/^#\/chats$/, viewChats],
  [/^#\/chat\/(\d+)$/, viewChat],
];

async function router() {
  currentChat = null;
  const hash = location.hash || '#/';
  renderNav();
  for (const [re, view] of routes) {
    const m = hash.match(re);
    if (!m) continue;
    window.scrollTo(0, 0);
    try {
      await view(...m.slice(1));
    } catch (e) {
      app.innerHTML = `<div class="empty card"><div class="big">😕</div><h2>${esc(e.message)}</h2><a href="#/" class="btn secondary">Bosh sahifaga</a></div>`;
    }
    return;
  }
  location.hash = '#/';
}

window.addEventListener('hashchange', router);

(async function init() {
  try { me = (await api('/api/me')).user; } catch { me = null; }
  connectSocket();
  router();
})();
