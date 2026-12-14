/* Lõi dùng chung cho các module trò chơi: cấu hình, rút tiền theo tỉ lệ, bảng lộc, hộp thoại, pháo giấy. */
(function () {
  'use strict';
  var KEY = 'lixi-tet-v1';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  var DEFAULT_TIERS = [
    { amount: 10000, weight: 30 }, { amount: 20000, weight: 30 }, { amount: 50000, weight: 24 },
    { amount: 100000, weight: 10 }, { amount: 200000, weight: 5 }, { amount: 500000, weight: 1 }
  ];

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }

  var LX = window.LX = {
    games: [],
    cfg: saved.cfg || { players: [], tiers: clone(DEFAULT_TIERS), kidFloor: 20000, mod: {} },
    ledger: saved.ledger || [],
    states: saved.states || {},
    DEFAULT_TIERS: DEFAULT_TIERS,
    clone: clone
  };
  if (!LX.cfg.mod) LX.cfg.mod = {};
  // Bản cũ tạo sẵn 8 người chơi mẫu; ai chưa từng sửa danh sách đó thì xoá đi để tự nhập.
  if (LX.cfg.sample) { LX.cfg.players = []; LX.states = {}; }
  delete LX.cfg.sample;

  LX.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify({ cfg: LX.cfg, ledger: LX.ledger, states: LX.states })); } catch (e) { /* bộ nhớ trình duyệt bị chặn: vẫn chơi bình thường */ }
  };
  LX.register = function (g) { LX.games.push(g); };
  /* Danh mục trò chơi cho bộ lọc ở trang chủ; trò nào không khai báo cat thì vào "Khác" */
  LX.CATS = { 'li-xi': 'Phát lì xì', 'tri-tue': 'Trí tuệ', 'doi-khang': 'Đối kháng & phản xạ', 'tiec': 'Tiệc & thử thách', 'xu-ao': 'Xu ảo' };

  /* Chế độ hiệu ứng nhẹ: người dùng bật trong Cài đặt hoặc hệ điều hành yêu cầu giảm chuyển động */
  LX.lowFx = function () {
    if (LX.cfg.lowFx) return true;
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };
  LX.applyFx = function () { document.documentElement.classList.toggle('it-hieu-ung', !!LX.cfg.lowFx); };
  LX.applyFx();
  LX.players = function () { return LX.cfg.players; };
  LX.name = function (i) { var p = LX.cfg.players[i]; return p ? p.name : '?'; };
  LX.fmt = function (n) { return Number(n || 0).toLocaleString('vi-VN') + ' ₫'; };
  LX.rint = function (n) { return Math.floor(Math.random() * n); };
  LX.shuffle = function (a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = LX.rint(i + 1); var t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  };

  /* Mệnh giá và tỉ lệ */
  LX.tiers = function () {
    return LX.cfg.tiers.filter(function (t) { return t.amount > 0 && t.weight > 0; })
      .sort(function (a, b) { return a.amount - b.amount; });
  };
  LX.drawAmount = function () {
    var t = LX.tiers(); if (!t.length) return 0;
    var total = t.reduce(function (s, x) { return s + x.weight; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < t.length; i++) { r -= t[i].weight; if (r < 0) return t[i].amount; }
    return t[t.length - 1].amount;
  };
  LX.minTier = function () { var t = LX.tiers(); return t.length ? t[0].amount : 0; };
  LX.maxTier = function () { var t = LX.tiers(); return t.length ? t[t.length - 1].amount : 0; };
  LX.secondTier = function () { var t = LX.tiers(); return t.length > 1 ? t[t.length - 2].amount : LX.maxTier(); };
  /* Cài đặt nâng cao: tiền cố định mỗi lần nhận, số chén cố định mỗi lần uống (0 = theo trò chơi) */
  LX.fixedMoney = function (p) { var pl = LX.cfg.players[p]; return pl && pl.fixMoney > 0 ? Number(pl.fixMoney) : 0; };
  LX.fixedDrink = function (p) { var pl = LX.cfg.players[p]; return pl && pl.fixDrink > 0 ? Number(pl.fixDrink) : 0; };
  LX.withFloor = function (p, amount) {
    var fixed = LX.fixedMoney(p);
    if (fixed) return fixed;
    var pl = LX.cfg.players[p];
    return pl && pl.kid ? Math.max(amount, Number(LX.cfg.kidFloor) || 0) : amount;
  };

  /* Thứ tự lượt: theo chỗ ngồi (thứ tự danh sách trong Cài đặt) hoặc ngẫu nhiên.
     list: các chỉ số người chơi cần xếp (mặc định tất cả), giữ nguyên thứ tự chỗ ngồi. */
  LX.ORDER_MODES = {
    'cho-ngoi': 'Theo chỗ ngồi, bắt đầu từ người đầu danh sách',
    'cho-ngoi-ngau-nhien': 'Theo chỗ ngồi, người bắt đầu ngẫu nhiên',
    'ngau-nhien': 'Ngẫu nhiên hoàn toàn'
  };
  LX.seatOrder = function (list) {
    var idx = (list || LX.players().map(function (_, i) { return i; })).slice().sort(function (a, b) { return a - b; });
    var mode = LX.cfg.turnOrder || 'cho-ngoi';
    if (mode === 'ngau-nhien') return LX.shuffle(idx);
    var start = mode === 'cho-ngoi-ngau-nhien' && idx.length ? LX.rint(idx.length) : 0;
    return idx.slice(start).concat(idx.slice(0, start));
  };

  /* Bảng lộc: lưu theo tên để không lệch khi sửa danh sách */
  LX.award = function (p, amount, gameId, note) {
    LX.ledger.push({ name: LX.name(p), amount: amount, game: gameId, note: note || '', at: Date.now() });
    LX.save();
  };

  /* Trạng thái từng ván: tự làm lại khi danh sách người chơi đổi */
  LX.rosterSig = function () { return LX.cfg.players.map(function (p) { return p.name; }).join('|'); };
  LX.state = function (id, init) {
    var s = LX.states[id];
    if (!s || s.sig !== LX.rosterSig()) { s = init(); s.sig = LX.rosterSig(); LX.states[id] = s; LX.save(); }
    return s;
  };
  LX.reset = function (id, init) { var s = init(); s.sig = LX.rosterSig(); LX.states[id] = s; LX.save(); return s; };

  /* Tạo phần tử */
  LX.h = function (tag, props) {
    var el = document.createElement(tag), value;
    if (props) for (var k in props) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'value') value = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (typeof v === 'boolean') { el[k] = v; if (v && k !== 'checked') el.setAttribute(k, ''); }
      else el.setAttribute(k, v);
    }
    var kids = Array.prototype.slice.call(arguments, 2);
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) add(c); else el.append(c.nodeType ? c : String(c));
      });
    })(kids);
    if (value != null) el.value = value;
    return el;
  };
  var h = LX.h;

  LX.toast = function (msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(LX._tt); LX._tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  LX.modal = function (o) {
    var acts = h('div', { class: 'modal-acts' });
    var card = h('div', { class: 'modal' + (o.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title || 'Hộp thoại' },
      o.title ? h('h2', { class: 'modal-title' }, o.title) : null,
      h('div', { class: 'modal-body' }, o.body),
      acts);
    var ov = h('div', { class: 'overlay', onclick: function (e) { if (e.target === ov && o.dismiss !== false) api.close(); } }, card);
    var closed = false;
    var onKey = function (e) { if (e.key === 'Escape' && o.dismiss !== false) api.close(); };
    var api = {
      card: card,
      close: function () {
        if (closed) return; closed = true;
        ov.remove(); document.removeEventListener('keydown', onKey);
        if (o.onClose) o.onClose();
      },
      setActions: function (list) {
        acts.replaceChildren.apply(acts, (list || []).filter(Boolean).map(function (a) {
          return h('button', { class: 'btn ' + (a.kind || 'ghost'), onclick: function () { if (a.onClick) a.onClick(api); else api.close(); } }, a.label);
        }));
      }
    };
    api.setActions(o.actions || [{ label: 'Đóng' }]);
    document.body.append(ov);
    document.addEventListener('keydown', onKey);
    setTimeout(function () { var f = card.querySelector('.btn.primary') || card.querySelector('button, select, textarea, input'); if (f) f.focus(); }, 30);
    return api;
  };

  /* Mở bao: phong bao lắc rồi hiện số tiền */
  LX.reveal = function (o) {
    var body = h('div', { class: 'reveal' },
      o.player != null ? h('p', { class: 'reveal-ai' }, LX.name(o.player)) : null,
      h('div', { class: 'bao bao-lon', 'aria-hidden': 'true' }, h('span', { class: 'bao-chu' }, 'Lộc')),
      h('div', { class: 'tien-lon' }, LX.fmt(o.amount)),
      o.text ? h('p', { class: 'reveal-text' }, o.text) : null);
    LX.confetti(1150);
    try { if (navigator.vibrate) navigator.vibrate([30, 60, 30, 60, 120]); } catch (e) { /* bỏ qua */ }
    return LX.modal({ title: o.title || 'Mở bao lì xì', body: body, actions: [{ label: o.button || 'Nhận lộc', kind: 'primary' }], onClose: o.onClose });
  };

  /* Giữ màn hình sáng trong lúc chơi (điện thoại, TV); trình duyệt từ chối thì bỏ qua */
  function keepAwake() {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    if (LX._wl && !LX._wl.released) return;
    navigator.wakeLock.request('screen').then(function (l) { LX._wl = l; }).catch(function () { /* bỏ qua */ });
  }
  document.addEventListener('pointerdown', keepAwake, { passive: true });
  document.addEventListener('visibilitychange', keepAwake);

  LX.confirmBtn = function (label, confirmLabel, onConfirm, cls) {
    var armed = false, t;
    var b = h('button', { class: 'btn ' + (cls || 'ghost'), onclick: function () {
      if (!armed) {
        armed = true; b.textContent = confirmLabel; b.classList.add('armed');
        t = setTimeout(function () { armed = false; b.textContent = label; b.classList.remove('armed'); }, 4000);
      } else { clearTimeout(t); armed = false; b.textContent = label; b.classList.remove('armed'); onConfirm(); }
    } }, label);
    return b;
  };

  LX.turnBar = function (p, label) {
    return h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, label || 'Đến lượt'), h('strong', { class: 'luot-ten' }, LX.name(p)));
  };

  /* Chọn người chơi bằng chip */
  LX.playerChips = function (onPick, opt) {
    opt = opt || {};
    return h('div', { class: 'chips' }, LX.players().map(function (p, i) {
      if (opt.exclude != null && opt.exclude.indexOf(i) >= 0) return null;
      return h('button', { class: 'chip' + (opt.selected === i ? ' on' : ''), onclick: function () { onPick(i); } }, p.name);
    }));
  };

  /* Nhóm nút chọn một giá trị (segmented). opts: [[giá trị, nhãn], ...] */
  LX.segmented = function (label, opts, cur, onPick) {
    return h('div', { class: 'nhom-chon' }, h('span', { class: 'nho' }, label),
      h('div', { class: 'chips', role: 'group', 'aria-label': label }, opts.map(function (o) {
        return h('button', { class: 'chip' + (o[0] === cur ? ' on' : ''), type: 'button', 'aria-pressed': String(o[0] === cur), onclick: function () { onPick(o[0]); } }, o[1]);
      })));
  };

  /* Pháo giấy */
  LX.confetti = function (delay) {
    if (LX.lowFx()) return;
    var c = document.getElementById('confetti'); if (!c) return;
    setTimeout(function () {
      var dpr = window.devicePixelRatio || 1;
      var W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
      var ctx = c.getContext('2d');
      var colors = ['#f3c24f', '#ffe3a1', '#e8323a', '#fff4dc', '#2f7a4a'];
      var ps = [];
      for (var i = 0; i < 150; i++) ps.push({
        x: W * Math.random(), y: -H * 0.35 * Math.random(),
        vx: (Math.random() - 0.5) * 4 * dpr, vy: (2 + Math.random() * 4) * dpr,
        r: (5 + Math.random() * 6) * dpr, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
        col: colors[LX.rint(colors.length)]
      });
      var start = performance.now();
      cancelAnimationFrame(LX._cf);
      (function step(t) {
        ctx.clearRect(0, 0, W, H);
        ps.forEach(function (p) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.05 * dpr; p.a += p.va;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col;
          ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
        });
        if (t - start < 3200) LX._cf = requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
      })(start);
    }, delay || 0);
  };

  /* Ô chọn tự vẽ thay cho <select> mặc định của trình duyệt.
     Giữ <select> gốc (ẩn) để giá trị và sự kiện change chạy như cũ. */
  var openChon = null;
  LX.upgradeSelect = function (sel) {
    if (sel._chon || !sel.parentNode) return;
    sel._chon = true;
    var wrap = h('div', { class: 'chon' });
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.classList.add('chon-goc');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    var text = h('span', { class: 'chon-chu' });
    var btn = h('button', { type: 'button', class: 'chon-nut', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' },
      text, h('span', { class: 'chon-mui', 'aria-hidden': 'true' }));
    var list = h('ul', { class: 'chon-ds', role: 'listbox', hidden: true });
    wrap.append(btn, list);
    if (sel.id) {
      btn.id = sel.id + '-chon';
      list.id = sel.id + '-ds';
      btn.setAttribute('aria-controls', list.id);
      var lb = document.querySelector('label[for="' + sel.id + '"]');
      if (lb) { lb.htmlFor = btn.id; if (!lb.id) lb.id = sel.id + '-nhan'; list.setAttribute('aria-labelledby', lb.id); }
    }
    if (sel.getAttribute('aria-label')) { btn.setAttribute('aria-label', sel.getAttribute('aria-label')); list.setAttribute('aria-label', sel.getAttribute('aria-label')); }

    var active = 0;
    function sync() {
      var o = sel.options[sel.selectedIndex];
      text.textContent = o ? o.textContent : '';
      btn.disabled = sel.disabled;
      wrap.classList.toggle('tat', sel.disabled);
      wrap.classList.toggle('trong', !sel.value);
    }
    function build() {
      list.replaceChildren.apply(list, Array.prototype.map.call(sel.options, function (o, k) {
        var on = k === sel.selectedIndex;
        return h('li', { role: 'option', id: (list.id || 'chon') + '-' + k, 'aria-selected': String(on), class: on ? 'on' : '',
          onpointerdown: function (e) { e.preventDefault(); },
          onclick: function () { pick(k); } }, h('span', null, o.textContent));
      }));
    }
    function mark() {
      Array.prototype.forEach.call(list.children, function (li, k) { li.classList.toggle('active', k === active); });
      var li = list.children[active];
      if (li) { li.scrollIntoView({ block: 'nearest' }); btn.setAttribute('aria-activedescendant', li.id); }
    }
    function place() {
      var r = btn.getBoundingClientRect();
      var need = Math.min(280, list.scrollHeight + 12);
      var below = window.innerHeight - r.bottom - 80;
      wrap.classList.toggle('len', below < need && r.top > below);
    }
    function open() {
      if (sel.disabled) return;
      if (openChon && openChon !== close) openChon();
      build(); list.hidden = false; wrap.classList.add('mo');
      btn.setAttribute('aria-expanded', 'true');
      active = Math.max(0, sel.selectedIndex); place(); mark();
      document.addEventListener('pointerdown', outside, true);
      openChon = close;
    }
    function close() {
      if (list.hidden) return;
      list.hidden = true; wrap.classList.remove('mo', 'len');
      btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-activedescendant');
      document.removeEventListener('pointerdown', outside, true);
      if (openChon === close) openChon = null;
    }
    function outside(e) { if (!wrap.contains(e.target)) close(); }
    function pick(k) {
      if (k !== sel.selectedIndex) { sel.selectedIndex = k; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      sync(); close(); btn.focus();
    }
    btn.addEventListener('click', function () { if (list.hidden) open(); else close(); });
    btn.addEventListener('keydown', function (e) {
      var n = sel.options.length;
      if (list.hidden) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); open(); }
        return;
      }
      if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(n - 1, active + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); mark(); }
      else if (e.key === 'Home') { e.preventDefault(); active = 0; mark(); }
      else if (e.key === 'End') { e.preventDefault(); active = n - 1; mark(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') close();
    });
    sel.addEventListener('change', sync);
    sync();
  };

  /* Tự nâng cấp mọi <select> có sẵn và được thêm sau này */
  function upgradeIn(node) {
    if (node.nodeType !== 1) return;
    if (node.tagName === 'SELECT') LX.upgradeSelect(node);
    else if (node.querySelectorAll) Array.prototype.forEach.call(node.querySelectorAll('select'), LX.upgradeSelect);
  }
  upgradeIn(document.body);
  new MutationObserver(function (muts) {
    muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, upgradeIn); });
  }).observe(document.body, { childList: true, subtree: true });
})();
