'use strict';

const app = document.getElementById('app');
const nav = document.getElementById('nav');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (f) => (f ? `/uploads/${encodeURIComponent(f)}` : '');
const fmt = (n) => Number(n || 0).toLocaleString('uz-UZ');
const date = (ts) => (ts ? new Date(ts).toLocaleDateString('uz-UZ') : '—');
const dateTime = (ts) => (ts ? new Date(ts).toLocaleString('uz-UZ', { dateStyle: 'short', timeStyle: 'short' }) : '—');
function formatPhone(p) {
  const m = String(p).match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}

async function api(url, opts = {}) {
  const o = { ...opts, headers: { ...(opts.headers || {}) } };
  if (o.body) {
    o.headers['Content-Type'] = 'application/json';
    o.body = JSON.stringify(o.body);
  }
  const r = await fetch(url, o);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && !url.endsWith('/login')) { viewLogin(); throw new Error(data.error); }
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

// ---------- Login ----------
function viewLogin() {
  nav.innerHTML = '<a href="/">Saytga qaytish</a>';
  app.innerHTML = `
    <form class="card adm-login" id="f">
      <h1>Admin panel</h1>
      <div class="muted small">Davom etish uchun login va parolni kiriting</div>
      <label class="lbl">Login</label>
      <input name="login" autocomplete="username" required autofocus>
      <label class="lbl">Parol</label>
      <input name="password" type="password" autocomplete="current-password" required>
      <button class="btn block lg" style="margin-top:20px">Kirish</button>
      <p class="error" id="err"></p>
    </form>`;
  const f = document.getElementById('f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const btn = f.querySelector('button');
    btn.disabled = true;
    try {
      await api('/api/admin/login', { method: 'POST', body: { login: f.login.value, password: f.password.value } });
      viewDashboard();
    } catch (err) {
      document.getElementById('err').textContent = err.message;
      btn.disabled = false;
    }
  };
}

// ---------- Dashboard ----------
let stats = null;
let tab = 'overview';
const usersSort = { key: 'items', dir: -1 };
let usersQuery = '';
const itemsFilter = { q: '', status: '', user: '', userName: '', page: 0 };
const fbFilter = { status: '', type: '', page: 0 };

function renderNav() {
  nav.innerHTML = `
    <a href="/" target="_blank">Saytni ochish</a>
    <button class="btn ghost sm" id="logout">Chiqish</button>`;
  document.getElementById('logout').onclick = async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    viewLogin();
  };
}

async function viewDashboard() {
  renderNav();
  app.innerHTML = '<div class="muted">Yuklanmoqda...</div>';
  try {
    stats = await api(`/api/admin/stats?tz=${-new Date().getTimezoneOffset()}`);
  } catch (e) {
    if (e.message) app.innerHTML = `<p class="error">${esc(e.message)}</p>`;
    return;
  }
  renderTab();
}

function renderTab() {
  const fbNew = stats.totals.feedbackNew;
  const tabs = [['overview', 'Umumiy statistika'], ['users', 'Foydalanuvchilar'], ['items', "E'lonlar"],
    ['feedback', `Takliflar va kamchiliklar${fbNew ? ` <span class="badge" style="position:static;margin-left:4px">${fbNew}</span>` : ''}`]];
  app.innerHTML = `
    <div class="toolbar">
      <h1 style="margin:0">Admin panel</h1>
      <button class="btn ghost sm" id="refresh">Yangilash</button>
    </div>
    <div class="tabs">${tabs.map(([k, t]) =>
      `<button data-t="${k}" class="${tab === k ? 'active' : ''}">${t}</button>`).join('')}</div>
    <div id="tabBody"></div>`;
  app.querySelectorAll('.tabs button').forEach((b) => {
    b.onclick = () => { tab = b.dataset.t; renderTab(); };
  });
  document.getElementById('refresh').onclick = viewDashboard;
  const body = document.getElementById('tabBody');
  if (tab === 'overview') renderOverview(body);
  else if (tab === 'users') renderUsers(body);
  else if (tab === 'feedback') renderFeedback(body);
  else renderItems(body);
}

function renderOverview(body) {
  const t = stats.totals;
  const r = stats.recent;
  const card = (k, v, s = '', hl = false) =>
    `<div class="card stat ${hl ? 'hl' : ''}"><div class="k">${k}</div><div class="v">${fmt(v)}</div><div class="s">${s}</div></div>`;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  const max = Math.max(1, ...stats.days.map((d) => d.items));
  const chart = stats.days.map((d) => `
    <div class="col" title="${date(d.date)}: ${d.items} ta e'lon, ${d.users} ta yangi foydalanuvchi">
      ${d.items ? `<span class="n">${d.items}</span>` : ''}
      <div class="bar ${d.items ? '' : 'zero'}" style="height:${(d.items / max) * 100}%"></div>
    </div>`).join('');
  const xLabels = stats.days.map((d, i) =>
    `<span>${i % 5 === 0 || i === 29 ? new Date(d.date).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit' }) : ''}</span>`).join('');

  const hbars = (rows, empty) => {
    if (!rows.length) return "<div class='muted'>Hozircha ma'lumot yo'q</div>";
    const m = Math.max(...rows.map((x) => x.n));
    return rows.map((x) => `
      <div class="hbar">
        <span class="name" title="${esc(x.name || empty)}">${esc(x.name || empty)}</span>
        <div class="track"><div class="fill" style="width:${(x.n / m) * 100}%"></div></div>
        <span class="num">${fmt(x.n)}</span>
      </div>`).join('');
  };

  body.innerHTML = `
    <div class="stats">
      ${card("Jami e'lonlar", t.items, `${fmt(t.images)} ta rasm`, true)}
      ${card('Faol', t.active, `${pct(t.active, t.items)}% e'lonlar`)}
      ${card('Berildi', t.given, `${pct(t.given, t.items)}% e'lonlar`)}
      ${card('Foydalanuvchilar', t.users, `${fmt(t.posters)} tasi e'lon joylagan`, true)}
      ${card('Suhbatlar', t.chats, 'xabar yozilgan')}
      ${card('Xabarlar', t.messages)}
      ${card('Takliflar va kamchiliklar', t.feedback, `${fmt(t.feedbackNew)} tasi yangi`, t.feedbackNew > 0)}
    </div>

    <div class="panels">
      <div class="card panel wide">
        <h2>Oxirgi 30 kunda joylangan e'lonlar</h2>
        <div class="chart">${chart}</div>
        <div class="chart-x">${xLabels}</div>
      </div>
      <div class="card panel">
        <h2>Davrlar bo'yicha</h2>
        <table class="period">
          <tr><th></th><th>Bugun</th><th>7 kun</th><th>30 kun</th></tr>
          <tr><td>Yangi e'lonlar</td><td>${fmt(r.today.items)}</td><td>${fmt(r.week.items)}</td><td>${fmt(r.month.items)}</td></tr>
          <tr><td>Yangi foydalanuvchilar</td><td>${fmt(r.today.users)}</td><td>${fmt(r.week.users)}</td><td>${fmt(r.month.users)}</td></tr>
          <tr><td>Xabarlar</td><td>${fmt(r.today.messages)}</td><td>${fmt(r.week.messages)}</td><td>${fmt(r.month.messages)}</td></tr>
        </table>
      </div>
      <div class="card panel">
        <h2>Eng faol foydalanuvchilar</h2>
        ${hbars(stats.users.filter((u) => u.items).slice(0, 8).map((u) => ({ name: u.name, n: u.items })), '')}
      </div>
      <div class="card panel">
        <h2>Turlar bo'yicha</h2>
        ${hbars(stats.categories, 'Turi tanlanmagan')}
      </div>
      <div class="card panel">
        <h2>Hududlar bo'yicha</h2>
        ${hbars(stats.regions, "Hudud ko'rsatilmagan")}
      </div>
    </div>`;
}

function renderUsers(body) {
  const cols = [
    ['name', 'Ism'], ['phone', 'Telefon'], ['created_at', "Ro'yxatdan o'tgan"],
    ['items', "E'lonlar", true], ['active', 'Faol', true], ['given', 'Berildi', true],
    ['messages', 'Xabarlar', true], ['last_item_at', "Oxirgi e'lon"],
  ];
  body.innerHTML = `
    <div class="filters">
      <input id="uq" placeholder="Ism yoki telefon bo'yicha qidirish" value="${esc(usersQuery)}">
    </div>
    <div class="card tbl-wrap">
      <table class="tbl">
        <thead><tr>${cols.map(([k, t, num]) =>
          `<th data-k="${k}" class="${num ? 'num' : ''} ${usersSort.key === k ? 'sorted' : ''}">${t}${usersSort.key === k ? (usersSort.dir < 0 ? ' ↓' : ' ↑') : ''}</th>`).join('')}<th></th></tr></thead>
        <tbody id="urows"></tbody>
      </table>
    </div>
    <p class="muted small" id="ucount"></p>`;

  const draw = () => {
    const q = usersQuery.toLowerCase().replace(/\s/g, '');
    const { key, dir } = usersSort;
    const rows = stats.users
      .filter((u) => !q || u.name.toLowerCase().replace(/\s/g, '').includes(q) || u.phone.includes(q))
      .sort((a, b) => {
        const x = a[key] ?? 0;
        const y = b[key] ?? 0;
        return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir;
      });
    document.getElementById('urows').innerHTML = rows.map((u) => `
      <tr>
        <td><b>${esc(u.name)}</b></td>
        <td><a href="tel:${esc(u.phone)}">${esc(formatPhone(u.phone))}</a></td>
        <td>${date(u.created_at)}</td>
        <td class="num"><b>${fmt(u.items)}</b></td>
        <td class="num">${fmt(u.active)}</td>
        <td class="num">${fmt(u.given)}</td>
        <td class="num">${fmt(u.messages)}</td>
        <td>${date(u.last_item_at)}</td>
        <td>${u.items ? `<button class="linkbtn" data-u="${u.id}" data-n="${esc(u.name)}">E'lonlarini ko'rish</button>` : ''}</td>
      </tr>`).join('') || '<tr><td colspan="9" class="muted">Topilmadi</td></tr>';
    document.getElementById('ucount').textContent = `${rows.length} ta foydalanuvchi`;
    body.querySelectorAll('[data-u]').forEach((b) => {
      b.onclick = () => {
        Object.assign(itemsFilter, { user: b.dataset.u, userName: b.dataset.n, q: '', status: '', page: 0 });
        tab = 'items';
        renderTab();
      };
    });
  };

  const input = document.getElementById('uq');
  input.oninput = () => { usersQuery = input.value; draw(); };
  body.querySelectorAll('th[data-k]').forEach((th) => {
    th.onclick = () => {
      const k = th.dataset.k;
      usersSort.dir = usersSort.key === k ? -usersSort.dir : (['name', 'phone'].includes(k) ? 1 : -1);
      usersSort.key = k;
      renderUsers(body);
    };
  });
  draw();
}

async function renderItems(body) {
  const f = itemsFilter;
  body.innerHTML = `
    <form class="filters" id="if">
      <input name="q" placeholder="Nomi, manzil, egasi yoki telefon" value="${esc(f.q)}">
      <select name="status">
        <option value="">Barcha holatlar</option>
        <option value="active" ${f.status === 'active' ? 'selected' : ''}>Faol</option>
        <option value="given" ${f.status === 'given' ? 'selected' : ''}>Berildi</option>
      </select>
      <button class="btn">Qidirish</button>
    </form>
    ${f.user ? `<div class="search-info"><span>Foydalanuvchi: <b>${esc(f.userName)}</b></span>
      <button class="linkbtn" id="clearUser" style="color:var(--red)">✕ Filtrni olib tashlash</button></div>` : ''}
    <div class="card tbl-wrap">
      <table class="tbl">
        <thead><tr><th></th><th>Nomi</th><th>Egasi</th><th>Tur</th><th>Hudud</th><th>Holat</th><th>Joylangan</th><th></th></tr></thead>
        <tbody id="irows"><tr><td colspan="8" class="muted">Yuklanmoqda...</td></tr></tbody>
      </table>
    </div>
    <div class="toolbar" style="margin-top:14px">
      <button class="btn ghost sm" id="prev" ${f.page ? '' : 'disabled'}>← Oldingi</button>
      <span class="muted small">${f.page + 1}-sahifa</span>
      <button class="btn ghost sm" id="next" disabled>Keyingi →</button>
    </div>`;

  const form = document.getElementById('if');
  form.onsubmit = (e) => {
    e.preventDefault();
    Object.assign(f, { q: form.q.value.trim(), status: form.status.value, page: 0 });
    renderItems(body);
  };
  const clearUser = document.getElementById('clearUser');
  if (clearUser) clearUser.onclick = () => { Object.assign(f, { user: '', userName: '', page: 0 }); renderItems(body); };
  document.getElementById('prev').onclick = () => { f.page--; renderItems(body); };
  document.getElementById('next').onclick = () => { f.page++; renderItems(body); };

  const params = new URLSearchParams({ q: f.q, status: f.status, user: f.user, page: f.page });
  let data;
  try {
    data = await api(`/api/admin/items?${params}`);
  } catch (e) {
    document.getElementById('irows').innerHTML = `<tr><td colspan="8" class="error">${esc(e.message)}</td></tr>`;
    return;
  }
  document.getElementById('next').disabled = !data.hasMore;
  document.getElementById('irows').innerHTML = data.items.map((i) => `
    <tr>
      <td>${i.cover ? `<img class="thumb" src="${img(i.cover)}" alt="" loading="lazy">` : '<div class="thumb"></div>'}</td>
      <td class="title"><a href="/#/item/${i.id}" target="_blank" title="${esc(i.title)}">${esc(i.title)}</a></td>
      <td>${esc(i.owner_name)}<div class="muted small">${esc(formatPhone(i.phone))}</div></td>
      <td>${esc(i.category || '—')}</td>
      <td>${esc(i.region || '—')}</td>
      <td>${i.status === 'given' ? '<span class="tag gray">Berildi</span>' : '<span class="tag">Faol</span>'}</td>
      <td>${dateTime(i.created_at)}</td>
      <td><button class="btn danger sm" data-del="${i.id}">O'chirish</button></td>
    </tr>`).join('') || '<tr><td colspan="8" class="muted">E\'lon topilmadi</td></tr>';

  body.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = async () => {
      if (b.dataset.confirm !== '1') {
        b.dataset.confirm = '1';
        b.textContent = 'Rostdan?';
        setTimeout(() => { b.dataset.confirm = ''; b.textContent = "O'chirish"; }, 3000);
        return;
      }
      b.disabled = true;
      try {
        await api(`/api/admin/items/${b.dataset.del}`, { method: 'DELETE' });
        toast("E'lon o'chirildi");
        b.closest('tr').remove();
        stats = await api(`/api/admin/stats?tz=${-new Date().getTimezoneOffset()}`).catch(() => stats);
      } catch (e) {
        toast(e.message);
        b.disabled = false;
      }
    };
  });
}

// ---------- Takliflar va kamchiliklar ----------
const FB_TYPES = { suggestion: 'Taklif', bug: 'Kamchilik' };
const FB_STATUS = { new: 'Yangi', progress: "Ko'rib chiqilmoqda", done: 'Hal qilindi' };
const FB_TAG = { new: 'orange', progress: 'gray', done: '' };

async function renderFeedback(body) {
  const f = fbFilter;
  const opts = (map, sel, all) => `<option value="">${all}</option>` +
    Object.entries(map).map(([k, t]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${t}</option>`).join('');
  body.innerHTML = `
    <form class="filters" id="ff">
      <select name="status">${opts(FB_STATUS, f.status, 'Barcha holatlar')}</select>
      <select name="type">${opts(FB_TYPES, f.type, 'Barcha turlar')}</select>
    </form>
    <div id="fbCounts" class="muted small" style="margin-bottom:12px"></div>
    <div class="list" id="fbList"><div class="muted">Yuklanmoqda...</div></div>
    <div class="toolbar" style="margin-top:14px">
      <button class="btn ghost sm" id="prev" ${f.page ? '' : 'disabled'}>← Oldingi</button>
      <span class="muted small">${f.page + 1}-sahifa</span>
      <button class="btn ghost sm" id="next" disabled>Keyingi →</button>
    </div>`;

  const form = document.getElementById('ff');
  form.onchange = () => { Object.assign(f, { status: form.status.value, type: form.type.value, page: 0 }); renderFeedback(body); };
  document.getElementById('prev').onclick = () => { f.page--; renderFeedback(body); };
  document.getElementById('next').onclick = () => { f.page++; renderFeedback(body); };

  let data;
  try {
    data = await api(`/api/admin/feedback?${new URLSearchParams({ status: f.status, type: f.type, page: f.page })}`);
  } catch (e) {
    document.getElementById('fbList').innerHTML = `<p class="error">${esc(e.message)}</p>`;
    return;
  }
  const c = data.counts;
  document.getElementById('fbCounts').textContent =
    `Yangi: ${fmt(c.new)} · Ko'rib chiqilmoqda: ${fmt(c.progress)} · Hal qilindi: ${fmt(c.done)}`;
  document.getElementById('next').disabled = !data.hasMore;

  const list = document.getElementById('fbList');
  list.innerHTML = data.feedback.map((x) => {
    const who = x.user_id
      ? `<b>${esc(x.user_name || x.name)}</b> <span class="muted">· ${esc(formatPhone(x.user_phone || x.contact))}</span>`
      : `<b>${esc(x.name || 'Mehmon')}</b>${x.contact ? ` <span class="muted">· ${esc(x.contact)}</span>` : ''} <span class="tag gray">ro'yxatdan o'tmagan</span>`;
    return `
      <div class="card fb-adm" data-id="${x.id}">
        <div class="fb-head">
          <span class="tag ${x.type === 'bug' ? 'orange' : ''}">${FB_TYPES[x.type] || x.type}</span>
          <span class="tag ${FB_TAG[x.status] ?? ''}" data-st>${FB_STATUS[x.status] || x.status}</span>
          <span class="small">${who}</span>
          <span class="small muted" style="margin-left:auto">${dateTime(x.created_at)}</span>
        </div>
        <div class="fb-body">${esc(x.body)}</div>
        <div class="fb-ctrl">
          <select data-status>${Object.entries(FB_STATUS).map(([k, t]) =>
            `<option value="${k}" ${x.status === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <input data-note maxlength="1000" placeholder="Javob / izoh (foydalanuvchiga ko'rinadi)" value="${esc(x.admin_note)}">
          <button class="btn sm" data-save>Saqlash</button>
          <button class="btn danger sm" data-del>O'chirish</button>
        </div>
      </div>`;
  }).join('') || '<div class="card empty">Murojaatlar yo\'q</div>';

  list.querySelectorAll('.fb-adm').forEach((el) => {
    const id = el.dataset.id;
    el.querySelector('[data-save]').onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      try {
        const r = await api(`/api/admin/feedback/${id}`, {
          method: 'PATCH',
          body: { status: el.querySelector('[data-status]').value, admin_note: el.querySelector('[data-note]').value },
        });
        const st = el.querySelector('[data-st]');
        st.textContent = FB_STATUS[r.status];
        st.className = `tag ${FB_TAG[r.status]}`;
        toast('Saqlandi');
        refreshFbBadge();
      } catch (ex) { toast(ex.message); }
      b.disabled = false;
    };
    const del = el.querySelector('[data-del]');
    del.onclick = async () => {
      if (del.dataset.confirm !== '1') {
        del.dataset.confirm = '1';
        del.textContent = 'Rostdan?';
        setTimeout(() => { del.dataset.confirm = ''; del.textContent = "O'chirish"; }, 3000);
        return;
      }
      del.disabled = true;
      try {
        await api(`/api/admin/feedback/${id}`, { method: 'DELETE' });
        el.remove();
        toast("O'chirildi");
        refreshFbBadge();
      } catch (ex) { toast(ex.message); del.disabled = false; }
    };
  });
}

async function refreshFbBadge() {
  stats = await api(`/api/admin/stats?tz=${-new Date().getTimezoneOffset()}`).catch(() => stats);
  const btn = app.querySelector('.tabs button[data-t="feedback"]');
  const n = stats.totals.feedbackNew;
  if (btn) btn.innerHTML = `Takliflar va kamchiliklar${n ? ` <span class="badge" style="position:static;margin-left:4px">${n}</span>` : ''}`;
}

// ---------- Start ----------
api('/api/admin/me')
  .then(({ admin }) => (admin ? viewDashboard() : viewLogin()))
  .catch(() => viewLogin());
