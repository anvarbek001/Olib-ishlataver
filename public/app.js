'use strict';

const REGIONS = [
  'Toshkent shahri', 'Toshkent viloyati', 'Andijon', 'Buxoro', "Farg'ona", 'Jizzax', 'Xorazm',
  'Namangan', 'Navoiy', 'Qashqadaryo', "Qoraqalpog'iston", 'Samarqand', 'Sirdaryo', 'Surxondaryo',
];
const CATEGORIES = [
  ['Kiyim', 'shirt'], ['Poyabzal', 'shoe'], ['Bolalar uchun', 'baby'], ["Uy-ro'zg'or", 'pot'],
  ['Mebel', 'sofa'], ['Elektronika', 'smartphone'], ['Kitoblar', 'book'], ['Boshqa', 'box'],
];
const CAT_ICON = Object.fromEntries(CATEGORIES);
const catIcon = (c) => (CAT_ICON[c] ? icon(CAT_ICON[c]) : '');
const MAX_PHOTOS = 6;

// Chiziqli (Lucide/Feather uslubidagi) ikonlar
const P = {
  shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  shoe: '<path d="M3 18V7a1 1 0 0 1 1-1h3.5l1 3.5 4 2.5h3c3 0 5.5 1.5 5.5 4v2z"/><path d="M3 18h18v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M10.5 12.5 12 10"/><path d="M13.5 13.5 15 11"/>',
  baby: '<path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>',
  pot: '<path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/>',
  sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>',
  smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  recycle: '<path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 7.196 9.5 3.1 10.598"/><path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/><path d="m13.378 9.633 4.096 1.098 1.097-4.096"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
  feedback: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="13" y2="12"/>',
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
  REGIONS.map((v) => `<option value="${esc(v)}" ${v === selected ? 'selected' : ''}>${esc(t(v))}</option>`).join('');

async function api(url, opts = {}) {
  const o = { ...opts, headers: { 'X-Lang': lang, ...(opts.headers || {}) } };
  if (o.body && !(o.body instanceof FormData)) {
    o.headers['Content-Type'] = 'application/json';
    o.body = JSON.stringify(o.body);
  }
  const r = await fetch(url, o);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && me) { me = null; renderNav(); }
  if (!r.ok) throw new Error(data.error || t('Xatolik yuz berdi'));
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
  if (s < 60) return t('hozirgina');
  if (s < 3600) return t('{n} daqiqa oldin', { n: Math.floor(s / 60) });
  if (s < 86400) return t('{n} soat oldin', { n: Math.floor(s / 3600) });
  if (s < 86400 * 7) return t('{n} kun oldin', { n: Math.floor(s / 86400) });
  return new Date(ts).toLocaleDateString(LOCALE[lang]);
}
const clock = (ts) => new Date(ts).toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit' });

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
      <a href="#/" class="${act(/^#\/?$/)}">${icon('home')} ${t("Bosh sahifa")}</a>
      <a href="#/chats" class="${act(/^#\/chat/)}">${icon('chat')}${badge} ${t("Xabarlar")}</a>
      <a href="#/my" class="${act(/^#\/my/)}">${icon('user')} ${t("Profil")}</a>
      <a href="#/feedback" class="${act(/^#\/feedback/)}" title="${t("Takliflar va kamchiliklar")}">${icon('feedback')} ${t("Taklif")}</a>
      <a href="#/new" class="btn">${icon('plus')} ${t("Narsa berish")}</a>` : `
      <a href="#/" class="${act(/^#\/?$/)}">${icon('home')} ${t("Bosh sahifa")}</a>
      <a href="#/feedback" class="${act(/^#\/feedback/)}" title="${t("Takliflar va kamchiliklar")}">${icon('feedback')} ${t("Taklif")}</a>
      <a href="#/login" class="${act(/^#\/(login|register)/)}">${icon('user')} ${t("Kirish")}</a>
      <a href="#/new" class="btn">${icon('plus')} ${t("Narsa berish")}</a>`;

  tabbar.innerHTML = `
    <a href="#/" class="${act(/^#\/?$/)}">${icon('home')}<span class="tl">${t("Asosiy")}</span></a>
    <a href="#/chats" class="${act(/^#\/chat/)}">${icon('chat')}${badge}<span class="tl">${t("Xabarlar")}</span></a>
    <a href="#/new" class="plus" aria-label="${t("Narsa berish")}"><span class="circle">${icon('plus')}</span></a>
    <a href="#/my" class="${act(/^#\/my$/)}">${icon('box')}<span class="tl">${t("E'lonlarim")}</span></a>
    <a href="${me ? '#/my' : '#/login'}" class="${act(/^#\/(login|register)/)}">${icon('user')}<span class="tl">${me ? t('Profil') : t('Kirish')}</span></a>`;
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
    toast(t('Yangi xabar keldi'));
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
        <div class="pill">${icon('recycle')} ${t("100% bepul platforma")}</div>
        <h1>${t("Keraksizini ber,")}<br><span>${t("keraklisini ol.")}</span></h1>
        <p>${t("Uyingizdagi ortiqcha narsalar kimgadir juda kerak. Bepul joylang — kerakli odam o'zi qo'ng'iroq qiladi yoki yozadi.")}</p>
        <form class="hero-search" id="heroSearch">
          <input name="q" placeholder="${t("Masalan: kurtka, beshik, kitob...")}" autocomplete="off">
          <button class="btn">${icon('search')}<span class="lbl-t">${t("Qidirish")}</span></button>
        </form>
        <div class="hero-steps">
          <div><b>1</b> ${t("Rasmga oling")}</div>
          <div><b>2</b> ${t("E'lon joylang")}</div>
          <div><b>3</b> ${t("Egasiga yetkazing")}</div>
        </div>
      </div>
    </section>`}

    ${filtered ? `
    <form class="hero-search" id="heroSearch" style="max-width:none;margin-bottom:16px;border:1px solid var(--line)">
      <input name="q" placeholder="${t("Nima qidiryapsiz?")}" value="${esc(filters.q)}" autocomplete="off">
      <button class="btn">${icon('search')}<span class="lbl-t">${t("Qidirish")}</span></button>
    </form>` : ''}

    <div class="chips" id="chips">
      <button class="chip ${filters.category ? '' : 'active'}" data-c="">${icon('grid')} ${t("Hammasi")}</button>
      ${CATEGORIES.map(([c, e]) =>
        `<button class="chip ${filters.category === c ? 'active' : ''}" data-c="${esc(c)}">${icon(e)} ${esc(t(c))}</button>`).join('')}
    </div>

    <div class="toolbar">
      <h2>${filters.q ? t("«{q}» bo'yicha natijalar", { q: esc(filters.q) }) : t("So'nggi e'lonlar")}</h2>
      <select id="region">${regionOptions(filters.region, t("Butun O'zbekiston"))}</select>
    </div>
    ${filtered ? `<div class="search-info"><button class="clear" id="clear">${icon('x')} ${t("Filtrlarni tozalash")}</button></div>` : ''}

    <div class="grid" id="grid">${'<div class="tile card sk"><div class="media"></div><div class="info"><div class="skeleton" style="height:14px;width:40%"></div><div class="skeleton" style="height:16px"></div><div class="skeleton" style="height:12px;width:60%"></div></div></div>'.repeat(8)}</div>
    <div class="center" style="margin-top:22px"><button class="btn ghost" id="more" hidden>${t("Yana ko'rsatish")}</button></div>
    <a class="fb-cta card" href="#/feedback">
      <span class="ic">${icon('feedback')}</span>
      <span class="grow"><b>${t("Taklif yoki kamchilik bormi?")}</b><span class="small muted">${t("Saytni yaxshilashga yordam bering — fikringizni yozing.")}</span></span>
      ${icon('right')}
    </a>`;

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
        ? `<div class="empty card"><div class="big">${icon('search')}</div><h2>${t("Hech narsa topilmadi")}</h2>${t("Boshqa so'z yoki hududni sinab ko'ring.")}</div>`
        : `<div class="empty card"><div class="big">${icon('gift')}</div><h2>${t("Hozircha e'lonlar yo'q")}</h2>${t("Birinchi bo'lib keraksiz narsangizni bering!")}<br><a href="#/new" class="btn">${icon('plus')} ${t("Narsa berish")}</a></div>`;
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
        <span class="free-badge">${t("BEPUL")}</span>
      </div>
      <div class="info">
        ${it.category ? `<div class="cat">${catIcon(it.category)} ${esc(t(it.category))}</div>` : ''}
        <div class="title">${esc(it.title)}</div>
        <div class="meta">${icon('pin')}<span>${esc(it.region ? t(it.region) : it.address)} · ${timeAgo(it.created_at)}</span></div>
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
    <a class="back" href="javascript:history.length>1?history.back():location.hash='#/'">${icon('left')} ${t("Orqaga")}</a>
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
          ${item.category ? `<span class="tag">${catIcon(item.category)} ${esc(t(item.category))}</span>` : ''}
          ${given ? `<span class="tag gray">${icon('check')} ${t("Berib bo'lingan")}</span>` : ''}
        </div>
        <h1>${esc(item.title)}</h1>
        <div class="price">${given ? `<span class="muted">${t('Berildi')}</span>` : t('Bepul')}</div>
        ${item.description ? `<div class="desc">${esc(item.description)}</div>` : ''}

        <div class="facts">
          <div class="fact"><div class="ic">${icon('map')}</div><div><div class="k">${t("Hudud")}</div><div class="v">${esc(item.region ? t(item.region) : '—')}</div></div></div>
          <div class="fact"><div class="ic">${icon('pin')}</div><div><div class="k">${t("Aniq manzil")}</div><div class="v">${esc(item.address)}</div></div></div>
          <div class="fact"><div class="ic">${icon('phone')}</div><div><div class="k">${t("Telefon")}</div><div class="v"><a href="tel:${esc(item.phone)}">${esc(formatPhone(item.phone))}</a></div></div></div>
          <div class="fact"><div class="ic">${icon('clock')}</div><div><div class="k">${t("Joylangan")}</div><div class="v">${timeAgo(item.created_at)}</div></div></div>
        </div>

        <div class="owner">
          <div class="avatar">${initial(item.owner_name)}</div>
          <div><div class="k small muted">${t("Beruvchi")}</div><b>${esc(item.owner_name)}</b></div>
        </div>

        <div class="actions ${item.is_mine ? '' : 'contact'}">
          ${item.is_mine ? `
            <button class="btn lg ${given ? '' : 'secondary'}" id="toggle">${icon(given ? 'tag' : 'check')} ${given ? t('Qayta faollashtirish') : t('Berildi deb belgilash')}</button>
            <a class="btn ghost lg" href="#/edit/${item.id}">${icon('edit')} ${t("Tahrirlash")}</a>
            <div class="two">
              <button class="btn ghost" id="share">${icon('share')} ${t("Ulashish")}</button>
              <button class="btn danger" id="del">${icon('trash')} ${t("O'chirish")}</button>
            </div>
          ` : `
            <a class="btn lg" href="tel:${esc(item.phone)}">${icon('phone')} <span class="bt-full">${t("Qo'ng'iroq qilish")}</span><span class="bt-short">${t("Qo'ng'iroq")}</span></a>
            <div class="two">
              <button class="btn secondary lg" id="write">${icon('chat')} <span class="bt-full">${t("Sayt orqali yozish")}</span><span class="bt-short">${t("Yozish")}</span></button>
              <button class="btn ghost icon" id="share" title="${t("Ulashish")}">${icon('share')}</button>
            </div>
          `}
        </div>
        ${item.is_mine ? '' : `<div class="notice">${icon('alert')}<span>${t("Bu narsa bepul. Oldindan pul yoki karta ma'lumotini so'rashsa, ehtiyot bo'ling.")}</span></div>`}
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
    // Telefonda rasmni barmoq bilan surish
    const mainImg = document.getElementById('mainImg');
    let sx = 0, sy = 0;
    mainImg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    mainImg.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  document.getElementById('share').onclick = async () => {
    const url = location.href;
    if (navigator.share) {
      navigator.share({ title: item.title, text: `${t('Bepul')}: ${item.title}`, url }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(url);
      toast(t('Havola nusxalandi'));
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
    toast(given ? t("E'lon qayta faollashtirildi") : t('Rahmat! Yaxshilik qildingiz'));
    viewItem(item.id);
  };
  const del = document.getElementById('del');
  if (del) del.onclick = async () => {
    if (!confirm(t("E'lonni o'chirasizmi?"))) return;
    await api(`/api/items/${item.id}`, { method: 'DELETE' });
    toast(t("E'lon o'chirildi"));
    location.hash = '#/my';
  };
}

// ---------- Auth ----------
const authSide = () => `
  <div class="auth-side">
    <h2>${t("Keraksizini ber,")}<br>${t("keraklisini ol.")}</h2>
    <ul>
      <li><span>${icon('gift')}</span> ${t("Hammasi butunlay bepul")}</li>
      <li><span>${icon('zap')}</span> ${t("10 soniyada ro'yxatdan o'tish")}</li>
      <li><span>${icon('chat')}</span> ${t("Jonli chat va qo'ng'iroq")}</li>
      <li><span>${icon('lock')}</span> ${t("Bir marta kirasiz — doim tizimdasiz")}</li>
    </ul>
    <div class="small" style="opacity:.8">${t("Zarurat — yaxshilik ulashish platformasi")}</div>
  </div>`;

function viewLogin() {
  if (me) { location.hash = '#/'; return; }
  app.innerHTML = `
    <div class="auth card">
      ${authSide()}
      <form class="auth-form" id="f">
        <h1>${t("Xush kelibsiz")}</h1>
        <p class="muted" style="margin:0 0 8px">${t("Telefon raqamingiz va parolingiz bilan kiring")}</p>
        <label class="lbl">${t("Telefon raqam")}</label>
        <input name="phone" type="tel" inputmode="tel" placeholder="+998 90 123 45 67" required autocomplete="tel">
        <label class="lbl">${t("Parol")}</label>
        <input name="password" type="password" required autocomplete="current-password">
        <p class="error" id="err"></p>
        <button class="btn lg block">${t("Kirish")}</button>
        <p class="alt">${t("Hisobingiz yo'qmi?")} <a href="#/register">${t("Ro'yxatdan o'ting")}</a></p>
      </form>
    </div>`;
  authForm('/api/login');
}

function viewRegister() {
  if (me) { location.hash = '#/'; return; }
  app.innerHTML = `
    <div class="auth card">
      ${authSide()}
      <form class="auth-form" id="f">
        <h1>${t("Ro'yxatdan o'tish")}</h1>
        <p class="muted" style="margin:0 0 8px">${t("Atigi 3 ta maydon — 10 soniyada tayyor")}</p>
        <label class="lbl">${t("Ismingiz")}</label>
        <input name="name" required maxlength="60" autocomplete="name" placeholder="${t("Masalan: Anvar")}">
        <label class="lbl">${t("Telefon raqam")}</label>
        <input name="phone" type="tel" inputmode="tel" placeholder="+998 90 123 45 67" required autocomplete="tel">
        <label class="lbl">${t("Parol")} <span class="opt">${t("(kamida 4 ta belgi)")}</span></label>
        <input name="password" type="password" minlength="4" required autocomplete="new-password">
        <p class="error" id="err"></p>
        <button class="btn lg block">${t("Ro'yxatdan o'tish")}</button>
        <p class="alt">${t("Hisobingiz bormi?")} <a href="#/login">${t("Kirish")}</a></p>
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
  if (!item.is_mine) throw new Error(t("Bu sizning e'loningiz emas"));
  itemForm(item);
}

function itemForm(item) {
  const editing = Boolean(item);
  const v = item || { title: '', description: '', category: CATEGORIES[0][0], region: '', address: '', phone: me.phone };
  // Rasm: { name } — serverdagi mavjud rasm, { file } — yangi tanlangan rasm
  const photos = editing ? item.images.map((name) => ({ name, url: img(name) })) : [];
  const submitLabel = editing ? t("O'zgarishlarni saqlash") : t("E'lonni joylash");

  app.innerHTML = `
    <form class="form-page" id="f">
      ${editing ? `<a class="back" href="#/item/${item.id}">${icon('left')} ${t("E'longa qaytish")}</a>` : ''}
      <h1>${editing ? t("E'lonni tahrirlash") : t('Narsa berish')}</h1>
      <section class="form-section card">
        <h2><span class="n">1</span> ${t("Rasmlar")}</h2>
        <p class="hint">${t("{n} tagacha rasm. Birinchi rasm asosiy bo'ladi — boshqasini asosiy qilish uchun ustiga bosing.", { n: MAX_PHOTOS })}</p>
        <div class="photos" id="photos"></div>
      </section>

      <section class="form-section card">
        <h2><span class="n">2</span> ${t("Narsa haqida")}</h2>
        <label class="lbl">${t("Nomi")}</label>
        <input name="title" required maxlength="100" placeholder="${t("Masalan: Bolalar kurtkasi, 5–6 yosh")}" value="${esc(v.title)}">
        <label class="lbl">${t("Turi")}</label>
        <div class="cat-pick">
          ${CATEGORIES.map(([c, e]) =>
            `<label><input type="radio" name="category" value="${esc(c)}" ${c === v.category ? 'checked' : ''}>${icon(e)}${esc(t(c))}</label>`).join('')}
        </div>
        <label class="lbl">${t("Tavsif")} <span class="opt">${t("(ixtiyoriy)")}</span></label>
        <textarea name="description" maxlength="2000" placeholder="${t("Holati, o'lchami, rangi va h.k.")}">${esc(v.description)}</textarea>
      </section>

      <section class="form-section card">
        <h2><span class="n">3</span> ${t("Manzil va aloqa")}</h2>
        <div class="row2">
          <div>
            <label class="lbl">${t("Hudud")}</label>
            <select name="region" required>${regionOptions(v.region, t('Tanlang'))}</select>
          </div>
          <div>
            <label class="lbl">${t("Telefon raqam")}</label>
            <input name="phone" type="tel" required value="${esc(v.phone)}">
          </div>
        </div>
        <label class="lbl">${t("Aniq manzil")}</label>
        <input name="address" required maxlength="300" placeholder="${t("Tuman, ko'cha, uy raqami yoki mo'ljal")}" value="${esc(v.address)}">
      </section>

      <p class="error" id="err"></p>
      <button class="btn lg block" id="submit">${icon('check')} ${submitLabel}</button>
    </form>`;

  const box = document.getElementById('photos');
  function drawPhotos() {
    box.innerHTML = photos.map((p, i) =>
      `<div class="ph"><img src="${p.url}" alt="" data-main="${i}" style="${i ? 'cursor:pointer' : ''}">${i === 0 ? `<span class="main-tag">${t('Asosiy|rasm')}</span>` : ''}<button type="button" data-i="${i}">×</button></div>`).join('') +
      (photos.length < MAX_PHOTOS
        ? `<label class="add">${icon('camera')}${t("Rasm qo'shish")}<input type="file" accept="image/*" multiple hidden id="pick"></label>` : '');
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
    if (!photos.length) { err.textContent = t("Kamida bitta rasm qo'shing"); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const btn = document.getElementById('submit');
    btn.disabled = true;
    btn.textContent = t('Yuklanmoqda...');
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
      toast(editing ? t('Saqlandi') : t("E'lon joylandi!"));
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
        <button class="btn ghost" id="logout">${icon('logout')}<span class="lbl-t">${t("Chiqish")}</span></button>
      </div>
      <div class="stats">
        <div class="stat card"><b>${items.length}</b><span>${t("Jami e'lon")}</span></div>
        <div class="stat card"><b>${active}</b><span>${t("Faol")}</span></div>
        <div class="stat card"><b>${items.length - active}</b><span>${t("Berildi")}</span></div>
      </div>
      <a class="fb-cta card" href="#/feedback" style="margin:0 0 18px">
        <span class="ic">${icon('feedback')}</span>
        <span class="grow"><b>${t("Takliflar va kamchiliklar")}</b><span class="small muted">${t("Fikringizni yuboring va javoblarni kuzating")}</span></span>
        ${icon('right')}
      </a>
      <div class="toolbar"><h2>${t("Mening e'lonlarim")}</h2><a href="#/new" class="btn">${icon('plus')} ${t("Yangi")}</a></div>
      <div class="list">
        ${items.length ? items.map((it) => `
          <a class="row-item card" href="#/item/${it.id}">
            <img src="${img(it.cover)}" alt="">
            <div class="grow">
              <div class="ttl">${esc(it.title)}</div>
              <div class="small muted">${esc(it.region)} · ${timeAgo(it.created_at)}</div>
            </div>
            ${it.status === 'given' ? `<span class="tag gray">${icon('check')} ${t('Berildi')}</span>` : `<span class="tag">${t('Faol')}</span>`}
          </a>`).join('') : `<div class="empty card"><div class="big">${icon('box')}</div><h2>${t("Hali e'lon bermagansiz")}</h2>${t("Uyingizdagi keraksiz narsalarni boshqalarga bering.")}<br><a href="#/new" class="btn">${icon('plus')} ${t("Narsa berish")}</a></div>`}
      </div>
    </div>`;
  document.getElementById('logout').onclick = async () => {
    if (!confirm(t('Hisobdan chiqasizmi?'))) return;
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
      <h1>${t("Xabarlar")}</h1>
      <div class="list">
        ${chats.length ? chats.map((c) => `
          <a class="row-item card ${c.unread ? 'unread' : ''}" href="#/chat/${c.id}">
            <img src="${img(c.cover)}" alt="">
            <div class="grow">
              <div><span class="ttl">${esc(c.other_name)}</span> <span class="muted small">· ${esc(c.item_title)}</span></div>
              <div class="small muted last">${esc(c.last_body || t("Hali xabar yo'q"))}</div>
            </div>
            <div style="text-align:right">
              <div class="small muted">${timeAgo(c.updated_at)}</div>
              ${c.unread ? `<span class="badge" style="margin-top:4px">${c.unread}</span>` : ''}
            </div>
          </a>`).join('') : `<div class="empty card"><div class="big">${icon('chat')}</div><h2>${t("Hozircha xabarlar yo'q")}</h2>${t("Biror e'longa yozsangiz, suhbat shu yerda ko'rinadi.")}<br><a href="#/" class="btn secondary">${t("E'lonlarni ko'rish")}</a></div>`}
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
        ${chat.other_phone ? `<a class="btn secondary icon" href="tel:${esc(chat.other_phone)}" title="${t("Qo'ng'iroq")}">${icon('phone')}</a>` : ''}
      </div>
      <div class="msgs" id="msgs"></div>
      <form class="chat-form" id="cf">
        <textarea name="body" placeholder="${t("Xabar yozing...")}" required maxlength="2000" rows="1"></textarea>
        <button class="btn" title="${t("Yuborish")}">${icon('send')}</button>
      </form>
    </div>`;
  messages.forEach(appendMessage);
  if (!messages.length) {
    document.getElementById('msgs').innerHTML =
      `<div class="empty small" id="hint"><div class="big">${icon('chat')}</div>${t("Salom bering va narsa haqida so'rang")}</div>`;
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

// ---------- Takliflar va kamchiliklar ----------
const FB_TYPES = { suggestion: ['Taklif', 'bulb'], bug: ['Kamchilik', 'bug'] };
const FB_STATUS = {
  new: ['Yangi', 'gray'],
  progress: ["Ko'rib chiqilmoqda", 'orange'],
  done: ['Hal qilindi', ''],
};

async function viewFeedback() {
  app.innerHTML = `
    <div class="narrow">
      <form class="form-page" id="f" style="max-width:none">
        <h1>${t("Takliflar va kamchiliklar")}</h1>
        <p class="muted" style="margin:-4px 0 16px">${t("Saytni yaxshilash bo'yicha g'oyangiz bormi yoki biror narsa ishlamayaptimi? Yozing — har bir murojaatni admin ko'rib chiqadi.")}</p>
        <section class="form-section card">
          <label class="lbl" style="margin-top:0">${t("Murojaat turi")}</label>
          <div class="cat-pick fb-type">
            ${Object.entries(FB_TYPES).map(([k, [label, ic]], i) =>
              `<label><input type="radio" name="type" value="${k}" ${i ? '' : 'checked'}>${icon(ic)}${t(label)}</label>`).join('')}
          </div>
          <label class="lbl">${t("Xabar")}</label>
          <textarea name="body" required minlength="5" maxlength="2000" placeholder="${t("Masalan: qidiruvda tuman bo'yicha filtr bo'lsa yaxshi bo'lardi...")}"></textarea>
          ${me ? '' : `
          <div class="row2">
            <div>
              <label class="lbl">${t("Ismingiz")} <span class="opt">${t("(ixtiyoriy)")}</span></label>
              <input name="name" maxlength="60">
            </div>
            <div>
              <label class="lbl">${t("Telefon yoki Telegram")} <span class="opt">${t("(ixtiyoriy)")}</span></label>
              <input name="contact" maxlength="100" placeholder="${t("Javob olish uchun")}">
            </div>
          </div>`}
          <p class="error" id="err"></p>
          <button class="btn lg block" id="submit" style="margin-top:14px">${icon('send')} ${t("Yuborish")}</button>
        </section>
      </form>
      ${me ? `<div class="toolbar"><h2>${t("Mening murojaatlarim")}</h2></div><div class="list" id="mine"></div>` : ''}
    </div>`;

  const f = document.getElementById('f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit');
    btn.disabled = true;
    try {
      await api('/api/feedback', { method: 'POST', body: Object.fromEntries(new FormData(f)) });
      toast(t('Rahmat! Murojaatingiz yuborildi'));
      f.body.value = '';
      document.getElementById('err').textContent = '';
      loadMine();
    } catch (ex) {
      document.getElementById('err').textContent = ex.message;
    }
    btn.disabled = false;
  };

  async function loadMine() {
    const box = document.getElementById('mine');
    if (!box) return;
    const { feedback } = await api('/api/my/feedback');
    box.innerHTML = feedback.length ? feedback.map((x) => {
      const [label, ic] = FB_TYPES[x.type] || FB_TYPES.suggestion;
      const [st, cls] = FB_STATUS[x.status] || FB_STATUS.new;
      return `
        <div class="card fb-item">
          <div class="fb-head">
            <span class="tag gray">${icon(ic)} ${t(label)}</span>
            <span class="tag ${cls}">${t(st)}</span>
            <span class="small muted" style="margin-left:auto">${timeAgo(x.created_at)}</span>
          </div>
          <div class="fb-body">${esc(x.body)}</div>
          ${x.admin_note ? `<div class="fb-reply"><b>${t("Admin javobi:")}</b> ${esc(x.admin_note)}</div>` : ''}
        </div>`;
    }).join('') : `<div class="muted small">${t("Hali murojaat yubormagansiz.")}</div>`;
  }
  loadMine().catch(() => {});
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
  [/^#\/feedback$/, viewFeedback],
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
      app.innerHTML = `<div class="empty card"><div class="big">${icon('info')}</div><h2>${esc(e.message)}</h2><a href="#/" class="btn secondary">${t("Bosh sahifaga")}</a></div>`;
    }
    return;
  }
  location.hash = '#/';
}

window.addEventListener('hashchange', router);

// ---------- Til tanlash (kompyuterda — ochiladigan menyu, telefonda — pastdan chiqadigan oyna) ----------
const langBtn = document.getElementById('langBtn');
const langMenu = document.getElementById('langMenu');
const langBackdrop = document.getElementById('langBackdrop');
const isPhone = () => matchMedia('(max-width: 760px)').matches;

document.getElementById('langList').innerHTML = Object.entries(LANGS).map(([k, name]) => `
  <button type="button" role="menuitemradio" data-lang="${k}">
    <span class="lang-badge">${k.toUpperCase()}</span>
    <span class="lang-name">${name}</span>
    <span class="lang-check">${icon('check')}</span>
  </button>`).join('');

function placeLangMenu() {
  if (isPhone()) { langMenu.style.top = langMenu.style.right = ''; return; }
  const r = langBtn.getBoundingClientRect();
  langMenu.style.top = `${r.bottom + 8}px`;
  langMenu.style.right = `${Math.max(12, innerWidth - r.right)}px`;
}
function openLangMenu(open) {
  if (open) placeLangMenu();
  document.body.classList.toggle('lang-open', open);
  document.body.classList.toggle('no-scroll', open && isPhone());
  langBtn.setAttribute('aria-expanded', open);
}
langBtn.onclick = (e) => {
  e.stopPropagation();
  openLangMenu(!document.body.classList.contains('lang-open'));
};
langBackdrop.onclick = () => openLangMenu(false);
document.addEventListener('click', (e) => {
  if (document.body.classList.contains('lang-open') && !langMenu.contains(e.target)) openLangMenu(false);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openLangMenu(false); });
addEventListener('resize', () => { if (document.body.classList.contains('lang-open')) placeLangMenu(); });
langMenu.onclick = (e) => {
  const b = e.target.closest('[data-lang]');
  if (!b) return;
  openLangMenu(false);
  if (b.dataset.lang !== lang) { setLang(b.dataset.lang); router(); }
};
applyStaticLang();

(async function init() {
  try { me = (await api('/api/me')).user; } catch { me = null; }
  connectSocket();
  router();
})();
