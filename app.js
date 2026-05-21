'use strict';

// ─── UTILS ────────────────────────────────────────────
function uid() { return crypto.randomUUID(); }
function now() { return new Date().toISOString(); }
function fmt(n) { return Math.round(n).toLocaleString('ru-RU') + ' ₽'; }
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── STORAGE ──────────────────────────────────────────
function loadProjects() {
  try { return JSON.parse(localStorage.getItem('smeta_v1') || '[]'); } catch(e) { return []; }
}
function saveProjects() {
  localStorage.setItem('smeta_v1', JSON.stringify(projects));
}
let projects = loadProjects();

// ─── TEMPLATES ────────────────────────────────────────
const TEMPLATES = {
  cosmetic: {
    name: 'Косметический ремонт',
    rooms: [
      { name: 'Гостиная',
        works:     [{ name:'Шпаклёвка стен',unit:'м²',qty:40,price:350},{ name:'Покраска стен',unit:'м²',qty:40,price:250},{ name:'Укладка ламината',unit:'м²',qty:20,price:400}],
        materials: [{ name:'Шпаклёвка финишная',unit:'кг',qty:20,price:180},{ name:'Краска интерьерная',unit:'л',qty:10,price:350},{ name:'Ламинат 32 класс',unit:'м²',qty:22,price:900}] },
      { name: 'Кухня',
        works:     [{ name:'Покраска стен',unit:'м²',qty:24,price:250},{ name:'Укладка плитки фартук',unit:'м²',qty:6,price:800}],
        materials: [{ name:'Краска влагостойкая',unit:'л',qty:8,price:420},{ name:'Плитка кухонная',unit:'м²',qty:7,price:1200}] },
      { name: 'Коридор',
        works:     [{ name:'Поклейка обоев',unit:'м²',qty:18,price:300}],
        materials: [{ name:'Обои флизелиновые',unit:'рул',qty:6,price:800},{ name:'Клей для обоев',unit:'шт',qty:2,price:250}] }
    ]
  },
  capital: {
    name: 'Капитальный ремонт',
    rooms: [
      { name: 'Гостиная',
        works:     [{ name:'Демонтаж покрытий',unit:'м²',qty:20,price:200},{ name:'Штукатурка стен',unit:'м²',qty:40,price:500},{ name:'Шпаклёвка стен',unit:'м²',qty:40,price:350},{ name:'Покраска стен',unit:'м²',qty:40,price:250},{ name:'Укладка ламината',unit:'м²',qty:20,price:400}],
        materials: [{ name:'Штукатурка Ротбанд',unit:'кг',qty:80,price:45},{ name:'Шпаклёвка финишная',unit:'кг',qty:30,price:180},{ name:'Краска интерьерная',unit:'л',qty:12,price:350},{ name:'Ламинат 33 класс',unit:'м²',qty:22,price:1200}] },
      { name: 'Ванная',
        works:     [{ name:'Демонтаж плитки',unit:'м²',qty:12,price:300},{ name:'Гидроизоляция пола',unit:'м²',qty:5,price:600},{ name:'Укладка плитки',unit:'м²',qty:12,price:1200},{ name:'Установка сантехники',unit:'шт',qty:3,price:3000}],
        materials: [{ name:'Плитка настенная',unit:'м²',qty:14,price:1500},{ name:'Плитка напольная',unit:'м²',qty:6,price:1800},{ name:'Гидроизоляция',unit:'кг',qty:10,price:350}] },
      { name: 'Кухня',
        works:     [{ name:'Демонтаж',unit:'м²',qty:15,price:200},{ name:'Стяжка пола',unit:'м²',qty:10,price:700},{ name:'Укладка плитки',unit:'м²',qty:10,price:1200},{ name:'Покраска стен',unit:'м²',qty:20,price:250}],
        materials: [{ name:'Плитка напольная',unit:'м²',qty:11,price:2000},{ name:'Краска влагостойкая',unit:'л',qty:8,price:420},{ name:'Сухая смесь для стяжки',unit:'кг',qty:200,price:18}] },
      { name: 'Коридор',
        works:     [{ name:'Штукатурка стен',unit:'м²',qty:20,price:500},{ name:'Шпаклёвка стен',unit:'м²',qty:20,price:350},{ name:'Поклейка обоев',unit:'м²',qty:18,price:300}],
        materials: [{ name:'Штукатурка Ротбанд',unit:'кг',qty:40,price:45},{ name:'Обои флизелиновые',unit:'рул',qty:6,price:1100},{ name:'Клей для обоев',unit:'шт',qty:2,price:250}] }
    ]
  }
};

// ─── PROJECT CRUD ─────────────────────────────────────
function createProject(tplKey) {
  const id = uid();
  const p = { id, name: 'Новая смета', address: '', createdAt: now(), updatedAt: now(), rooms: [] };
  if (tplKey && TEMPLATES[tplKey]) {
    const tpl = TEMPLATES[tplKey];
    p.name  = tpl.name;
    p.rooms = tpl.rooms.map(r => ({
      id: uid(), name: r.name,
      works:     r.works.map(i => ({ id: uid(), ...i })),
      materials: r.materials.map(i => ({ id: uid(), ...i }))
    }));
  }
  projects.unshift(p);
  saveProjects();
  return id;
}

function deleteProject(id) {
  projects = projects.filter(p => p.id !== id);
  saveProjects();
}

function getProject(id)  { return projects.find(p => p.id === id); }

function patchProject(id, changes) {
  const p = getProject(id);
  if (p) { Object.assign(p, changes, { updatedAt: now() }); saveProjects(); }
}

// ─── ROOM CRUD ────────────────────────────────────────
function addRoom(pid, name) {
  const p = getProject(pid);
  if (!p) return null;
  const room = { id: uid(), name, works: [], materials: [] };
  p.rooms.push(room);
  patchProject(pid, {});
  return room.id;
}

function deleteRoom(pid, rid) {
  const p = getProject(pid);
  if (!p) return;
  p.rooms = p.rooms.filter(r => r.id !== rid);
  patchProject(pid, {});
}

function getRoom(pid, rid) {
  const p = getProject(pid);
  return p ? p.rooms.find(r => r.id === rid) : null;
}

function renameRoom(pid, rid, name) {
  const r = getRoom(pid, rid);
  if (r) { r.name = name; patchProject(pid, {}); }
}

// ─── ITEM CRUD ────────────────────────────────────────
function addItem(pid, rid, sec) {
  const r = getRoom(pid, rid);
  if (!r) return null;
  const item = { id: uid(), name: 'Новая позиция', unit: 'шт', qty: 1, price: 0 };
  r[sec].push(item);
  patchProject(pid, {});
  return item.id;
}

function deleteItem(pid, rid, sec, iid) {
  const r = getRoom(pid, rid);
  if (!r) return;
  r[sec] = r[sec].filter(i => i.id !== iid);
  patchProject(pid, {});
}

function updateItem(pid, rid, sec, iid, field, value) {
  const r = getRoom(pid, rid);
  if (!r) return;
  const item = r[sec].find(i => i.id === iid);
  if (item) { item[field] = value; patchProject(pid, {}); }
}

// ─── TOTALS ───────────────────────────────────────────
function itemTotal(i)    { return (Number(i.qty) || 0) * (Number(i.price) || 0); }
function secTotal(items) { return items.reduce((s, i) => s + itemTotal(i), 0); }
function roomTotal(r)    { return secTotal(r.works) + secTotal(r.materials); }
function projTotal(p)    { return p.rooms.reduce((s, r) => s + roomTotal(r), 0); }

// ─── ROUTER ───────────────────────────────────────────
let currentPid = null;
let currentRid = null;

function getRoute() {
  const h = location.hash.slice(1) || '/';
  if (h === '/') return { page: 'dashboard' };
  const m2 = h.match(/^\/project\/([^/]+)$/);
  if (m2) return { page: 'editor', pid: m2[1] };
  const m3 = h.match(/^\/share\/(.+)$/);
  if (m3) return { page: 'share', data: m3[1] };
  return { page: 'dashboard' };
}

function navigate(hash) { location.hash = hash; }

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById('view-' + name);
  if (el) el.classList.add('active');
}

function render() {
  const route = getRoute();
  showView(route.page);
  if (route.page === 'dashboard') renderDashboard();
  else if (route.page === 'editor') renderEditor(route.pid);
  else if (route.page === 'share')  renderShare(route.data);
}

window.addEventListener('hashchange', render);
window.addEventListener('load', render);

// ─── DASHBOARD ────────────────────────────────────────
function renderDashboard() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  const countEl = document.getElementById('projects-count');
  if (countEl) countEl.textContent = projects.length ? `(${projects.length})` : '';
  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <h2>Пока нет ни одной сметы</h2>
        <p>Создайте пустую смету или выберите шаблон для быстрого старта</p>
        <button class="btn btn-primary" onclick="handleCreate()">Создать первую смету</button>
      </div>`;
    return;
  }
  grid.innerHTML = projects.map(p => {
    const total = projTotal(p);
    const date  = new Date(p.updatedAt).toLocaleDateString('ru-RU', { day:'2-digit', month:'short', year:'numeric' });
    const rooms = p.rooms.length;
    return `
      <div class="project-card" onclick="navigate('#/project/${p.id}')">
        <div class="project-card-top">
          <div class="project-card-name">${escHtml(p.name)}</div>
          <button class="btn-icon" title="Удалить смету"
            onclick="event.stopPropagation(); confirmDeleteProject('${p.id}', '${escHtml(p.name)}')"
            style="color:var(--muted)">✕</button>
        </div>
        ${p.address ? `<div class="project-address">${escHtml(p.address)}</div>` : ''}
        <div class="project-meta">
          <span>${rooms} ${rooms===1?'комната':rooms<5?'комнаты':'комнат'}</span>
          <span>·</span>
          <span>${date}</span>
        </div>
        <div class="project-total">${fmt(total)}</div>
      </div>`;
  }).join('');
}

function handleCreate(tplKey) {
  const id = createProject(tplKey);
  navigate('#/project/' + id);
}

// dropdown toggle
document.addEventListener('click', function(e) {
  const toggle = e.target.closest('[data-dropdown]');
  const menu   = document.querySelector('.dropdown-menu');
  if (!menu) return;
  if (toggle) {
    menu.classList.toggle('open');
  } else if (!e.target.closest('.dropdown-menu')) {
    menu.classList.remove('open');
  }
});

// ─── EDITOR ───────────────────────────────────────────
function renderEditor(pid) {
  projects = loadProjects(); // refresh
  currentPid = pid;
  const p = getProject(pid);
  if (!p) { navigate('#/'); return; }

  // Header
  const nameInput = document.getElementById('proj-name');
  const addrInput = document.getElementById('proj-addr');
  if (nameInput) { nameInput.value = p.name; nameInput.onchange = () => patchProject(pid, { name: nameInput.value }); }
  if (addrInput) { addrInput.value = p.address || ''; addrInput.onchange = () => patchProject(pid, { address: addrInput.value }); }

  // If no currentRid or room no longer exists, pick first
  if (!currentRid || !getRoom(pid, currentRid)) {
    currentRid = p.rooms[0]?.id || null;
  }

  renderRooms(pid);
  renderRoomContent(pid, currentRid);
  updateTotalBar(pid);
}

function renderRooms(pid) {
  const p = getProject(pid);
  const list = document.getElementById('rooms-list');
  if (!list || !p) return;

  list.innerHTML = p.rooms.map(r => `
    <div class="room-tab ${r.id === currentRid ? 'active' : ''}" onclick="selectRoom('${r.id}')">
      <span class="room-tab-name">${escHtml(r.name)}</span>
      <span class="room-tab-total">${fmt(roomTotal(r))}</span>
      <button class="btn-icon" onclick="event.stopPropagation(); handleDeleteRoom('${r.id}')" title="Удалить комнату">✕</button>
    </div>`).join('');
}

function selectRoom(rid) {
  currentRid = rid;
  renderRooms(currentPid);
  renderRoomContent(currentPid, rid);
}

function renderRoomContent(pid, rid) {
  const main = document.getElementById('room-content');
  if (!main) return;
  if (!rid) {
    main.innerHTML = `<div class="editor-empty"><p>Добавьте первую комнату в список слева</p></div>`;
    return;
  }
  const r = getRoom(pid, rid);
  if (!r) { main.innerHTML = ''; return; }

  main.innerHTML = `
    <div class="room-title">${escHtml(r.name)}</div>
    ${renderSection(pid, rid, 'works', 'Работы', r.works)}
    ${renderSection(pid, rid, 'materials', 'Материалы', r.materials)}
  `;
  attachCellListeners(pid, rid);
}

function renderSection(pid, rid, sec, label, items) {
  const total = secTotal(items);
  const rows  = items.map((item, idx) => `
    <tr class="row-new">
      <td class="row-num">${idx + 1}</td>
      <td><input class="cell-edit" data-sec="${sec}" data-iid="${item.id}" data-field="name" value="${escHtml(item.name)}"></td>
      <td><input class="cell-edit" data-sec="${sec}" data-iid="${item.id}" data-field="unit" value="${escHtml(item.unit)}"></td>
      <td><input class="cell-edit num" data-sec="${sec}" data-iid="${item.id}" data-field="qty" type="number" min="0" step="any" value="${item.qty}"></td>
      <td><input class="cell-edit num" data-sec="${sec}" data-iid="${item.id}" data-field="price" type="number" min="0" step="any" value="${item.price}"></td>
      <td class="row-total ${itemTotal(item) > 0 ? 'nonzero' : ''}" id="itotal-${item.id}">${fmt(itemTotal(item))}</td>
      <td><button class="btn-icon" onclick="handleDeleteItem('${sec}','${item.id}')" title="Удалить строку">✕</button></td>
    </tr>`).join('');

  return `
    <div class="section-block">
      <div class="section-header">
        <span class="section-label">${label}</span>
        <span class="section-subtotal" id="stotal-${sec}-${rid}">${fmt(total)}</span>
      </div>
      <table class="items-table">
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th class="col-name">Наименование</th>
            <th class="col-unit">Ед.</th>
            <th class="col-qty">Кол-во</th>
            <th class="col-price">Цена</th>
            <th class="col-total">Сумма</th>
            <th class="col-del"></th>
          </tr>
        </thead>
        <tbody id="tbody-${sec}-${rid}">${rows}</tbody>
      </table>
      <button class="add-row-btn" onclick="handleAddItem('${sec}')">+ Добавить позицию</button>
    </div>`;
}

function attachCellListeners(pid, rid) {
  const content = document.getElementById('room-content');
  if (!content) return;
  content.querySelectorAll('.cell-edit').forEach(input => {
    input.addEventListener('change', function() {
      const sec   = this.dataset.sec;
      const iid   = this.dataset.iid;
      const field = this.dataset.field;
      let val = this.value;
      if (field === 'qty' || field === 'price') val = parseFloat(val) || 0;
      updateItem(pid, rid, sec, iid, field, val);
      // live-update row total
      const r    = getRoom(pid, rid);
      const item = r && r[sec].find(i => i.id === iid);
      if (item) {
        const totalCell = document.getElementById('itotal-' + iid);
        if (totalCell) {
          totalCell.textContent = fmt(itemTotal(item));
          totalCell.classList.toggle('nonzero', itemTotal(item) > 0);
        }
        // update section subtotal
        const stotal = document.getElementById(`stotal-${sec}-${rid}`);
        if (stotal) stotal.textContent = fmt(secTotal(r[sec]));
        // update total bar
        updateTotalBar(pid);
        // update room tab
        renderRooms(pid);
      }
    });
  });
}

function handleAddItem(sec) {
  addItem(currentPid, currentRid, sec);
  renderRoomContent(currentPid, currentRid);
  // focus last added input
  const tbody = document.getElementById(`tbody-${sec}-${currentRid}`);
  if (tbody) {
    const lastRow = tbody.lastElementChild;
    if (lastRow) { const inp = lastRow.querySelector('input'); if (inp) { inp.select(); } }
  }
  updateTotalBar(currentPid);
}

function handleDeleteItem(sec, iid) {
  deleteItem(currentPid, currentRid, sec, iid);
  renderRoomContent(currentPid, currentRid);
  renderRooms(currentPid);
  updateTotalBar(currentPid);
}

function handleDeleteRoom(rid) {
  showConfirm('Удалить комнату?', 'Все данные комнаты будут удалены.', () => {
    deleteRoom(currentPid, rid);
    if (currentRid === rid) {
      const p = getProject(currentPid);
      currentRid = p?.rooms[0]?.id || null;
    }
    renderRooms(currentPid);
    renderRoomContent(currentPid, currentRid);
    updateTotalBar(currentPid);
  });
}

function updateTotalBar(pid) {
  const p = getProject(pid);
  const el = document.getElementById('grand-total');
  if (el && p) el.textContent = fmt(projTotal(p));
}

// ─── ROOM CATALOG ─────────────────────────────────────
const ROOM_CATALOG = {
  'Гостиная':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="13" rx="2"/><path d="M2 10h20M6 7V4M18 7V4"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:40,price:350},{name:'Покраска стен',unit:'м²',qty:40,price:250},{name:'Укладка ламината',unit:'м²',qty:20,price:400},{name:'Монтаж плинтусов',unit:'п.м.',qty:24,price:150},{name:'Натяжной потолок',unit:'м²',qty:20,price:650}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:25,price:180},{name:'Грунтовка',unit:'л',qty:5,price:220},{name:'Краска интерьерная',unit:'л',qty:10,price:350},{name:'Ламинат 32кл',unit:'м²',qty:22,price:900},{name:'Плинтус напольный',unit:'п.м.',qty:26,price:180}]
  },
  'Спальня':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 20v-3a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v3"/><path d="M2 12V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:36,price:350},{name:'Покраска стен',unit:'м²',qty:36,price:250},{name:'Укладка ламината',unit:'м²',qty:16,price:400},{name:'Монтаж плинтусов',unit:'п.м.',qty:20,price:150}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:20,price:180},{name:'Краска интерьерная',unit:'л',qty:8,price:350},{name:'Ламинат 32кл',unit:'м²',qty:18,price:900},{name:'Плинтус напольный',unit:'п.м.',qty:22,price:180}]
  },
  'Кухня':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    works:     [{name:'Покраска стен',unit:'м²',qty:24,price:250},{name:'Укладка плитки (фартук)',unit:'м²',qty:6,price:900},{name:'Укладка плитки (пол)',unit:'м²',qty:10,price:900},{name:'Натяжной потолок',unit:'м²',qty:10,price:650}],
    materials: [{name:'Краска влагостойкая',unit:'л',qty:8,price:420},{name:'Плитка кухонная',unit:'м²',qty:7,price:1200},{name:'Плитка напольная',unit:'м²',qty:11,price:1500},{name:'Затирка',unit:'кг',qty:5,price:280},{name:'Клей для плитки',unit:'кг',qty:30,price:45}]
  },
  'Ванная':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><line x1="10" x2="8" y1="5" y2="7"/><path d="M22 8H2"/></svg>',
    works:     [{name:'Демонтаж плитки',unit:'м²',qty:16,price:300},{name:'Выравнивание стен',unit:'м²',qty:16,price:400},{name:'Гидроизоляция пола',unit:'м²',qty:5,price:700},{name:'Укладка плитки (стены)',unit:'м²',qty:16,price:1200},{name:'Укладка плитки (пол)',unit:'м²',qty:5,price:1200},{name:'Установка сантехники',unit:'шт',qty:3,price:3500}],
    materials: [{name:'Плитка настенная',unit:'м²',qty:18,price:1500},{name:'Плитка напольная',unit:'м²',qty:6,price:1800},{name:'Гидроизоляция обмазочная',unit:'кг',qty:10,price:350},{name:'Затирка',unit:'кг',qty:6,price:280},{name:'Клей для плитки',unit:'кг',qty:40,price:45}]
  },
  'Туалет':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 20h12M6 16h12M8 20v-4M16 20v-4"/><path d="M4 4h16v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V4z"/></svg>',
    works:     [{name:'Укладка плитки (стены)',unit:'м²',qty:8,price:1200},{name:'Укладка плитки (пол)',unit:'м²',qty:2,price:1200},{name:'Установка унитаза',unit:'шт',qty:1,price:4500}],
    materials: [{name:'Плитка настенная',unit:'м²',qty:9,price:1200},{name:'Плитка напольная',unit:'м²',qty:3,price:1500},{name:'Затирка',unit:'кг',qty:3,price:280},{name:'Клей для плитки',unit:'кг',qty:15,price:45}]
  },
  'Коридор':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h18v18H3z"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:20,price:350},{name:'Поклейка обоев',unit:'м²',qty:18,price:300},{name:'Укладка плитки (пол)',unit:'м²',qty:6,price:900}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:12,price:180},{name:'Обои флизелиновые',unit:'рул',qty:6,price:900},{name:'Клей обойный',unit:'шт',qty:2,price:250},{name:'Плитка напольная',unit:'м²',qty:7,price:1400}]
  },
  'Детская':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="3"/><path d="M6 22v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/><path d="M6 14H4a2 2 0 0 0-2 2v6h4M18 14h2a2 2 0 0 1 2 2v6h-4"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:36,price:350},{name:'Покраска (детская краска)',unit:'м²',qty:36,price:300},{name:'Укладка ламината',unit:'м²',qty:14,price:400},{name:'Монтаж плинтусов',unit:'п.м.',qty:18,price:150}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:20,price:180},{name:'Краска детская безопасная',unit:'л',qty:8,price:550},{name:'Ламинат 33кл',unit:'м²',qty:16,price:1100},{name:'Плинтус',unit:'п.м.',qty:20,price:180}]
  },
  'Кабинет':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:28,price:350},{name:'Покраска стен',unit:'м²',qty:28,price:250},{name:'Укладка ламината',unit:'м²',qty:12,price:400}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:15,price:180},{name:'Краска интерьерная',unit:'л',qty:6,price:350},{name:'Ламинат 32кл',unit:'м²',qty:14,price:900}]
  },
  'Балкон':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4a3 3 0 0 1 6 0v4"/></svg>',
    works:     [{name:'Утепление стен и пола',unit:'м²',qty:10,price:900},{name:'Монтаж вагонки',unit:'м²',qty:8,price:600},{name:'Укладка ламината',unit:'м²',qty:4,price:400}],
    materials: [{name:'Утеплитель (минвата)',unit:'м²',qty:10,price:350},{name:'Вагонка ПВХ',unit:'м²',qty:9,price:500},{name:'Ламинат',unit:'м²',qty:5,price:800}]
  },
  'Гардеробная': {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h18v18H3z"/><path d="M12 3v18M3 12h18"/><circle cx="7" cy="8" r="1.5"/><circle cx="17" cy="8" r="1.5"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:18,price:350},{name:'Покраска стен',unit:'м²',qty:18,price:250},{name:'Укладка ламината',unit:'м²',qty:4,price:400}],
    materials: [{name:'Шпаклёвка',unit:'кг',qty:10,price:180},{name:'Краска',unit:'л',qty:4,price:350},{name:'Ламинат',unit:'м²',qty:5,price:900}]
  },
  'Гостевая':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:32,price:350},{name:'Поклейка обоев',unit:'м²',qty:28,price:300},{name:'Укладка ламината',unit:'м²',qty:14,price:400}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:18,price:180},{name:'Обои флизелиновые',unit:'рул',qty:8,price:900},{name:'Клей обойный',unit:'шт',qty:2,price:250},{name:'Ламинат 32кл',unit:'м²',qty:16,price:900}]
  },
  'Прихожая':    {
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    works:     [{name:'Шпаклёвка стен',unit:'м²',qty:22,price:350},{name:'Поклейка обоев',unit:'м²',qty:18,price:300},{name:'Укладка плитки (пол)',unit:'м²',qty:5,price:900}],
    materials: [{name:'Шпаклёвка финишная',unit:'кг',qty:12,price:180},{name:'Обои',unit:'рул',qty:5,price:800},{name:'Клей обойный',unit:'шт',qty:2,price:250},{name:'Плитка',unit:'м²',qty:6,price:1200}]
  }
};

// ─── ROOM PICKER ──────────────────────────────────────
let _pickerSelectedRoom = null;

function showRoomPicker() {
  _pickerSelectedRoom = null;
  // Build room type grid
  const grid = document.getElementById('room-type-grid');
  if (grid) {
    grid.innerHTML = Object.entries(ROOM_CATALOG).map(([name, data]) => {
      const wc = data.works.length + data.materials.length;
      return `<button class="room-type-btn" onclick="selectRoomType('${escHtml(name)}', this)">
        <div class="room-type-icon">${data.icon}</div>
        <div class="room-type-name">${name}</div>
        <div class="room-type-meta">${wc} позиций</div>
      </button>`;
    }).join('');
  }
  // Reset to step 1
  const s1 = document.getElementById('picker-step-types');
  const s2 = document.getElementById('picker-step-suggest');
  if (s1) s1.style.display = '';
  if (s2) s2.style.display = 'none';
  const inp = document.getElementById('custom-room-name');
  if (inp) { inp.value = ''; }
  document.getElementById('room-picker-modal').classList.add('open');
  if (inp) inp.focus();
}

function closeRoomPicker() {
  document.getElementById('room-picker-modal').classList.remove('open');
  _pickerSelectedRoom = null;
}

function selectRoomType(name, btn) {
  _pickerSelectedRoom = name;
  const catalog = ROOM_CATALOG[name];
  if (!catalog) { addRoomByName(name); closeRoomPicker(); return; }

  // Highlight selection
  document.querySelectorAll('.room-type-btn').forEach(b => b.classList.remove('selected'));
  if (btn) btn.classList.add('selected');

  // Show step 2
  document.getElementById('picker-step-types').style.display = 'none';
  document.getElementById('picker-step-suggest').style.display = '';
  document.getElementById('suggest-room-label').textContent = name;

  const lists = document.getElementById('suggest-lists');
  const renderItems = (items, sec) => items.map((it, i) => `
    <label class="suggest-item">
      <input type="checkbox" data-sec="${sec}" data-idx="${i}" checked>
      <div class="suggest-item-info">
        <div class="suggest-item-name">${escHtml(it.name)}</div>
        <div class="suggest-item-sub">${it.unit} · ${it.qty} × ${it.price.toLocaleString('ru-RU')} ₽ = ${fmt(it.qty * it.price)}</div>
      </div>
    </label>`).join('');

  lists.innerHTML =
    `<div class="suggest-section-label">Работы (${catalog.works.length})</div>${renderItems(catalog.works, 'works')}` +
    `<div class="suggest-section-label">Материалы (${catalog.materials.length})</div>${renderItems(catalog.materials, 'materials')}`;
}

function confirmSuggest(addItems) {
  const name = _pickerSelectedRoom;
  if (!name) { closeRoomPicker(); return; }

  const rid = addRoomByName(name);

  if (addItems) {
    const catalog = ROOM_CATALOG[name];
    const checkboxes = document.querySelectorAll('#suggest-lists input[type="checkbox"]');
    checkboxes.forEach(cb => {
      if (!cb.checked) return;
      const sec = cb.dataset.sec;
      const idx = parseInt(cb.dataset.idx, 10);
      const template = sec === 'works' ? catalog.works[idx] : catalog.materials[idx];
      if (template) {
        const r = getRoom(currentPid, rid);
        if (r) {
          r[sec].push({ id: uid(), ...template });
        }
      }
    });
    patchProject(currentPid, {});
  }

  currentRid = rid;
  renderRooms(currentPid);
  renderRoomContent(currentPid, rid);
  updateTotalBar(currentPid);
  closeRoomPicker();
  const added = addItems ? ', типовые позиции добавлены' : '';
  toast(`Комната «${name}» добавлена${added}`, 'success');
}

function addCustomRoom() {
  const inp = document.getElementById('custom-room-name');
  const name = inp?.value.trim();
  if (!name) { inp?.focus(); return; }
  addRoomByName(name);
  closeRoomPicker();
  toast(`Комната «${name}» добавлена`, 'success');
}

function addRoomByName(name) {
  const rid = addRoom(currentPid, name);
  currentRid = rid;
  renderRooms(currentPid);
  renderRoomContent(currentPid, rid);
  updateTotalBar(currentPid);
  return rid;
}

// legacy: keep backward compat for old form buttons still in HTML
function showNewRoomForm() { showRoomPicker(); }
function hideNewRoomForm() { closeRoomPicker(); }
function submitNewRoom()   { addCustomRoom(); }

// ─── SHARE ────────────────────────────────────────────
function getShareUrl(pid) {
  const p = getProject(pid);
  if (!p) return '';
  const encoded = btoa(encodeURIComponent(JSON.stringify(p)));
  return location.origin + location.pathname + '#/share/' + encoded;
}

function handleShare() {
  const url = getShareUrl(currentPid);
  if (!url) return;
  navigator.clipboard.writeText(url).then(() => {
    toast('Ссылка скопирована в буфер обмена', 'success');
  }).catch(() => {
    // fallback
    prompt('Скопируйте ссылку:', url);
  });
}

function renderShare(data) {
  let p;
  try {
    p = JSON.parse(decodeURIComponent(atob(data)));
  } catch(e) {
    document.getElementById('share-content').innerHTML = '<p style="color:var(--red);padding:24px">Ошибка: не удалось загрузить смету из ссылки.</p>';
    return;
  }

  const el = document.getElementById('share-meta');
  if (el) {
    el.innerHTML = `
      <div class="share-badge">👁 Только просмотр</div>
      <div class="share-project-name">${escHtml(p.name)}</div>
      ${p.address ? `<div class="share-project-addr">${escHtml(p.address)}</div>` : ''}`;
  }

  const content = document.getElementById('share-content');
  if (!content) return;

  const rooms = p.rooms.map(r => {
    const worksRows    = tableRows(r.works);
    const materialsRows= tableRows(r.materials);
    return `
      <div class="share-section">
        <div class="share-room-title">${escHtml(r.name)} — ${fmt(roomTotal(r))}</div>
        ${r.works.length ? `<div class="share-section-label">Работы</div>${shareTable(r.works)}` : ''}
        ${r.materials.length ? `<div class="share-section-label">Материалы</div>${shareTable(r.materials)}` : ''}
      </div>`;
  }).join('');

  content.innerHTML = rooms + `
    <div class="share-total-row">
      <span>Итого по смете</span>
      <span>${fmt(projTotal(p))}</span>
    </div>`;

  // "Copy to my projects" button
  const copyBtn = document.getElementById('share-copy-btn');
  if (copyBtn) {
    copyBtn.onclick = () => {
      const clone = JSON.parse(JSON.stringify(p));
      clone.id = uid();
      clone.createdAt = clone.updatedAt = now();
      clone.name = clone.name + ' (копия)';
      projects.unshift(clone);
      saveProjects();
      toast('Смета сохранена в ваши проекты', 'success');
      setTimeout(() => navigate('#/'), 1000);
    };
  }
}

function tableRows(items) { return items.map(i => `<tr><td>${escHtml(i.name)}</td><td>${escHtml(i.unit)}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${i.price.toLocaleString('ru-RU')}</td><td style="text-align:right;color:var(--amber);font-weight:600">${fmt(itemTotal(i))}</td></tr>`).join(''); }

function shareTable(items) {
  return `<table class="items-table" style="margin-bottom:8px">
    <thead><tr><th class="col-name">Наименование</th><th class="col-unit">Ед.</th><th class="col-qty" style="text-align:right">Кол-во</th><th class="col-price" style="text-align:right">Цена</th><th class="col-total">Сумма</th></tr></thead>
    <tbody>${tableRows(items)}</tbody>
  </table>`;
}

// ─── PDF EXPORT (browser print — supports Cyrillic) ───
function exportPdf() {
  const p = getProject(currentPid);
  if (!p) return;

  const dateStr = new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
  const grand   = fmt(projTotal(p));

  const roomsHtml = p.rooms.map(room => {
    const secHtml = ['works', 'materials'].map(sec => {
      const items = room[sec];
      if (!items.length) return '';
      const label = sec === 'works' ? 'Работы' : 'Материалы';
      const rows  = items.map((it, idx) => `
        <tr>
          <td class="cn">${idx + 1}</td>
          <td>${escHtml(it.name)}</td>
          <td>${escHtml(it.unit)}</td>
          <td class="cr">${it.qty}</td>
          <td class="cr">${Number(it.price).toLocaleString('ru-RU')}</td>
          <td class="cr total-cell">${Math.round(itemTotal(it)).toLocaleString('ru-RU')}</td>
        </tr>`).join('');
      const st = Math.round(secTotal(items)).toLocaleString('ru-RU');
      return `
        <div class="sec-label">${label}</div>
        <table>
          <thead><tr>
            <th class="cn">#</th><th>Наименование</th><th>Ед.</th>
            <th class="cr">Кол-во</th><th class="cr">Цена, ₽</th><th class="cr">Сумма, ₽</th>
          </tr></thead>
          <tbody>${rows}</tbody>
          <tfoot><tr>
            <td colspan="5" class="cr foot-label">Итого по разделу:</td>
            <td class="cr foot-total">${st} ₽</td>
          </tr></tfoot>
        </table>`;
    }).join('');
    return `
      <div class="room-block">
        <div class="room-title">
          <span>${escHtml(room.name)}</span>
          <span class="room-title-total">${fmt(roomTotal(room))}</span>
        </div>
        ${secHtml}
      </div>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>${escHtml(p.name)}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', Arial, sans-serif; color: #1a1a2e; font-size: 11pt; background: #fff; }
  .doc-header {
    background: #0d1117; color: #fff; padding: 18px 24px 14px;
    display: flex; justify-content: space-between; align-items: flex-start;
    margin-bottom: 20px;
  }
  .doc-logo { font-size: 18pt; font-weight: 800; color: #f0a500; letter-spacing: -.5px; }
  .doc-logo span { color: #fff; }
  .doc-proj-name { font-size: 14pt; font-weight: 800; color: #fff; margin-top: 4px; }
  .doc-proj-addr { font-size: 9pt; color: #8b949e; margin-top: 2px; }
  .doc-meta-right { text-align: right; font-size: 9pt; color: #8b949e; line-height: 1.6; }
  .doc-meta-right strong { color: #f0a500; font-size: 13pt; display: block; }
  .doc-body { padding: 0 24px 24px; }
  .room-block { margin-bottom: 28px; page-break-inside: avoid; }
  .room-title {
    display: flex; justify-content: space-between; align-items: center;
    background: #eef2ff; border-left: 4px solid #f0a500;
    padding: 7px 12px; margin-bottom: 8px; font-weight: 700; font-size: 11pt;
  }
  .room-title-total { color: #c47f00; }
  .sec-label {
    font-size: 8pt; font-weight: 700; text-transform: uppercase;
    letter-spacing: .06em; color: #666; margin: 10px 0 4px;
  }
  table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
  th {
    font-size: 8pt; font-weight: 700; text-transform: uppercase;
    color: #555; padding: 5px 8px; border-bottom: 2px solid #ddd; text-align: left;
  }
  td { padding: 5px 8px; border-bottom: 1px solid #f0f0f0; font-size: 10pt; }
  tr:nth-child(even) td { background: #fafafa; }
  .cn { text-align: center; width: 30px; }
  .cr { text-align: right; }
  .total-cell { font-weight: 600; color: #c47f00; }
  tfoot td { border-top: 2px solid #ddd; border-bottom: none; background: #fffbf0 !important; }
  .foot-label { font-size: 9pt; color: #555; font-style: italic; }
  .foot-total { font-weight: 800; color: #c47f00; font-size: 11pt; }
  .grand-block {
    margin-top: 24px; padding: 14px 18px;
    background: #0d1117; color: #fff; border-radius: 8px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .grand-label { font-size: 12pt; font-weight: 700; }
  .grand-amount { font-size: 18pt; font-weight: 800; color: #f0a500; }
  .doc-footer { text-align: center; font-size: 8pt; color: #aaa; margin-top: 16px; }
  @media print {
    @page { margin: 12mm 14mm; }
    .no-print { display: none; }
  }
</style>
</head>
<body>
<div class="doc-header">
  <div>
    <div class="doc-logo">Смета<span>Про</span></div>
    <div class="doc-proj-name">${escHtml(p.name)}</div>
    ${p.address ? `<div class="doc-proj-addr">${escHtml(p.address)}</div>` : ''}
  </div>
  <div class="doc-meta-right">
    <div>${dateStr}</div>
    <div>Комнат: ${p.rooms.length}</div>
    <strong>${grand}</strong>
  </div>
</div>
<div class="doc-body">
  ${roomsHtml}
  <div class="grand-block">
    <span class="grand-label">Итого по смете</span>
    <span class="grand-amount">${grand}</span>
  </div>
  <div class="doc-footer">Сформировано в СметаПро &bull; ${dateStr}</div>
</div>
<script>window.onload = function(){ window.print(); }<\/script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) { toast('Разрешите всплывающие окна для экспорта PDF', 'error'); return; }
  win.document.write(html);
  win.document.close();
}

// ─── MODAL / CONFIRM ──────────────────────────────────
let _confirmCb = null;

function showConfirm(title, text, cb) {
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-text').textContent  = text;
  _confirmCb = cb;
  document.getElementById('confirm-modal').classList.add('open');
}

function confirmDeleteProject(id, name) {
  showConfirm('Удалить смету?', `Смета «${name}» будет удалена без возможности восстановления.`, () => {
    deleteProject(id);
    renderDashboard();
  });
}

document.addEventListener('DOMContentLoaded', function() {
  // confirm modal
  const ok  = document.getElementById('confirm-ok');
  const no  = document.getElementById('confirm-no');
  const ov  = document.getElementById('confirm-modal');
  if (ok) ok.onclick = () => { ov.classList.remove('open'); if (_confirmCb) { _confirmCb(); _confirmCb = null; } };
  if (no) no.onclick = () => { ov.classList.remove('open'); _confirmCb = null; };
  ov?.addEventListener('click', e => { if (e.target === ov) { ov.classList.remove('open'); _confirmCb = null; } });

  // room picker modal — close on backdrop click
  const rp = document.getElementById('room-picker-modal');
  rp?.addEventListener('click', e => { if (e.target === rp) closeRoomPicker(); });

  // room picker custom name — Enter to add, Escape to close
  const customInp = document.getElementById('custom-room-name');
  if (customInp) {
    customInp.addEventListener('keydown', e => {
      if (e.key === 'Enter') addCustomRoom();
      if (e.key === 'Escape') closeRoomPicker();
    });
  }

  // global Escape closes any open modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (document.getElementById('room-picker-modal').classList.contains('open')) closeRoomPicker();
      if (document.getElementById('confirm-modal').classList.contains('open')) {
        document.getElementById('confirm-modal').classList.remove('open');
        _confirmCb = null;
      }
    }
  });
});

// ─── TOAST ────────────────────────────────────────────
function toast(msg, type) {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.innerHTML = (type === 'success' ? '✓ ' : type === 'error' ? '✕ ' : '') + escHtml(msg);
  c.appendChild(el);
  setTimeout(() => { el.style.animation = 'toastOut .25s ease forwards'; setTimeout(() => el.remove(), 250); }, 2800);
}
