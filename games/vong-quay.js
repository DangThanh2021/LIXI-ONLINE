/* Module 3: Vòng quay lì xì */
(function () {
  'use strict';
  var h = LX.h, ID = 'vong-quay', TAU = Math.PI * 2;
  var SPECIALS = [
    { key: 'x2', label: 'x2', note: 'Ô tiền kế tiếp được nhân đôi, quay tiếp.' },
    { key: 'lai', label: 'Quay lại', note: 'Được quay thêm một lần.' },
    { key: 'mat', label: 'Mất lượt', note: 'Chuyển sang người tiếp theo.' },
    { key: 'nhuong', label: 'Nhường', note: 'Chọn một người quay thay và nhận lộc.' },
    { key: 'chuc', label: 'Chúc Tết', note: 'Chúc cả nhà ba câu rồi quay lại.' }
  ];
  var specialOf = function (k) { return SPECIALS.filter(function (x) { return x.key === k; })[0]; };

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { specials: c.specials || SPECIALS.map(function (x) { return x.key; }) };
  }
  function shortMoney(n) {
    if (n >= 1000000) return (n / 1000000).toLocaleString('vi-VN') + ' tr';
    if (n >= 1000) return (n / 1000).toLocaleString('vi-VN') + 'k';
    return String(n);
  }

  function buildSegments() {
    var t = LX.tiers(), tw = t.reduce(function (s, x) { return s + x.weight; }, 0);
    var segs = [];
    t.forEach(function (x) {
      var n = Math.max(1, Math.round(x.weight / tw * 12));
      for (var i = 0; i < n; i++) segs.push({ type: 'tien', amount: x.amount, label: shortMoney(x.amount) });
    });
    cfg().specials.forEach(function (k) { var sp = specialOf(k); if (sp) segs.push({ type: k, label: sp.label }); });
    var best = segs;
    for (var k = 0; k < 80; k++) {
      var c = LX.shuffle(segs); best = c;
      if (c.every(function (x, i) { return x.label !== c[(i + 1) % c.length].label; })) break;
    }
    return best;
  }

  function init() { return { segs: buildSegments(), order: LX.seatOrder(), rot: 0, turn: 0, double: false, sub: null, last: null }; }

  function drawWheel(cv, segs, rot) {
    var size = cv.clientWidth; if (!size) return;
    var dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(size * dpr)) { cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr); }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var r = size / 2, n = segs.length, a = TAU / n, inner = r - 14;
    var maxAmt = LX.maxTier();
    ctx.clearRect(0, 0, size, size);
    ctx.save(); ctx.translate(r, r);
    // viền vàng có bóng đèn
    ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, TAU); ctx.fillStyle = '#f3c24f'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, inner + 2, 0, TAU); ctx.fillStyle = '#5c0a0e'; ctx.fill();
    for (var b = 0; b < 24; b++) {
      var ba = b / 24 * TAU + rot / 3;
      ctx.beginPath(); ctx.arc(Math.cos(ba) * (r - 8), Math.sin(ba) * (r - 8), 3, 0, TAU);
      ctx.fillStyle = b % 2 ? '#fff4dc' : '#c41f28'; ctx.fill();
    }
    ctx.rotate(rot);
    segs.forEach(function (s, i) {
      var st = -Math.PI / 2 + i * a - a / 2;
      var fill, ink;
      if (s.type === 'tien') {
        if (s.amount === maxAmt) { fill = '#ffe3a1'; ink = '#8c1217'; }
        else { fill = i % 2 ? '#8c1217' : '#c41f28'; ink = '#ffe3a1'; }
      } else { fill = '#fff4dc'; ink = '#3b0b0d'; }
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, inner, st, st + a); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = '#f3c24f'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save();
      ctx.rotate(-Math.PI / 2 + i * a);
      ctx.fillStyle = ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var fs = Math.max(11, Math.min(20, inner * a * 0.42));
      ctx.font = '800 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(s.label, inner - 12, 0);
      ctx.restore();
    });
    ctx.restore();
    // trục giữa
    ctx.save(); ctx.translate(r, r);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.15, 0, TAU); ctx.fillStyle = '#f3c24f'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#8c1217'; ctx.stroke();
    ctx.fillStyle = '#8c1217'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = (r * 0.11) + 'px Pattaya, cursive';
    ctx.fillText('Lộc', 0, 1);
    ctx.restore();
  }

  function render(el, s, redraw) {
    var P = LX.players(), raf = null, spinning = false;
    if (!s.order || s.order.length !== P.length) s.order = LX.seatOrder();
    var spinner = s.sub != null ? s.sub : s.order[s.turn % P.length];
    var cv = h('canvas', { class: 'banh-xe', role: 'img', 'aria-label': 'Vòng quay lì xì có ' + s.segs.length + ' ô' });
    var btn = h('button', { class: 'btn primary lon', onclick: spin }, 'Quay');
    var counts = {};
    s.segs.forEach(function (x) { if (x.type === 'tien') counts[x.amount] = (counts[x.amount] || 0) + 1; });

    el.append(
      h('div', { class: 'thanh-luot' },
        LX.turnBar(spinner, s.sub != null ? 'Quay thay' : 'Đến lượt quay'),
        h('span', { class: 'nho' }, 'Vòng ' + (Math.floor(s.turn / P.length) + 1) + (s.double ? ' · Ô tiền kế tiếp nhân đôi' : ''))),
      h('div', { class: 'vong-wrap' },
        h('div', { class: 'vong' }, h('div', { class: 'kim', 'aria-hidden': 'true' }), cv),
        h('div', { class: 'vong-ben' },
          btn,
          h('div', { class: 'ket-qua', 'aria-live': 'polite' }, s.last || 'Bấm Quay để bắt đầu.'),
          h('div', { class: 'chu-giai' },
            h('strong', null, 'Các ô trên vòng'),
            Object.keys(counts).map(Number).sort(function (a, b) { return a - b; }).map(function (k) {
              return h('span', null, LX.fmt(k) + ' × ' + counts[k] + ' ô');
            }),
            cfg().specials.map(function (k) { var sp = specialOf(k); return sp ? h('span', null, sp.label + ': ' + sp.note) : null; })))));

    var paint = function (rot) { drawWheel(cv, s.segs, rot); };
    raf = requestAnimationFrame(function () { paint(s.rot); });
    var onResize = function () { cv.width = 0; paint(s.rot); };
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!spinning) paint(s.rot); });

    function spin() {
      if (spinning) return;
      spinning = true; btn.disabled = true;
      var n = s.segs.length, a = TAU / n, i = LX.rint(n);
      var fx = LX.fixedMoney(spinner);
      if (fx) {
        var money = [], exact = [];
        s.segs.forEach(function (g, k) { if (g.type === 'tien') { money.push(k); if (g.amount === fx) exact.push(k); } });
        var pool = exact.length ? exact : money;
        if (pool.length) i = pool[LX.rint(pool.length)];
      }
      var from = s.rot, base = from + 6 * TAU;
      var target = -i * a + (Math.random() - 0.5) * a * 0.6;
      var to = base + (((target - base) % TAU) + TAU) % TAU;
      var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* bỏ qua */ }
      var dur = reduce ? 400 : 4800, t0 = performance.now();
      var step = function (t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        paint(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
        else { s.rot = to % TAU; spinning = false; land(i); }
      };
      raf = requestAnimationFrame(step);
    }

    function land(i) {
      var seg = s.segs[i], p = spinner, name = LX.name(p);
      var next = function () { s.sub = null; s.turn++; };
      if (seg.type === 'tien') {
        var dbl = s.double;
        var amt = LX.withFloor(p, seg.amount * (dbl ? 2 : 1));
        s.double = false;
        LX.award(p, amt, ID, dbl ? 'Trúng ô ' + seg.label + ', nhân đôi' : 'Trúng ô ' + seg.label);
        s.last = name + ' nhận ' + LX.fmt(amt) + '.';
        next(); LX.save(); redraw();
        LX.reveal({ player: p, amount: amt, title: dbl ? 'Trúng ô tiền, nhân đôi' : 'Trúng ô tiền' });
        return;
      }
      if (seg.type === 'x2') s.last = name + ' trúng x2. Quay tiếp, ô tiền kế tiếp được nhân đôi.';
      else if (seg.type === 'lai') s.last = name + ' được quay lại.';
      else if (seg.type === 'chuc') s.last = name + ' chúc Tết cả nhà ba câu rồi quay lại.';
      else if (seg.type === 'mat') { s.double = false; s.last = name + ' mất lượt.'; next(); }
      else if (seg.type === 'nhuong') {
        var picked = false;
        var m = LX.modal({
          title: name + ' nhường lượt',
          body: h('div', { class: 'the-thu-thach' }, h('p', null, 'Chọn người quay thay. Người đó nhận lộc của lượt này.'),
            LX.playerChips(function (q) {
              picked = true; s.sub = q; s.last = name + ' nhường lượt cho ' + LX.name(q) + '.';
              LX.save(); m.close(); redraw();
            }, { exclude: [p] })),
          actions: [{ label: 'Bỏ qua' }],
          onClose: function () { if (!picked) { s.last = name + ' không nhường, chuyển lượt.'; next(); LX.save(); redraw(); } }
        });
        return;
      }
      LX.save(); redraw();
    }

    return function () { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }

  function settings(apply) {
    var c = cfg();
    var boxes = SPECIALS.map(function (sp) {
      return h('label', { class: 'chk' }, h('input', { id: 'vq-' + sp.key, type: 'checkbox', 'data-key': sp.key, checked: c.specials.indexOf(sp.key) >= 0 }), sp.label + ' · ' + sp.note);
    });
    return h('div', { class: 'form' },
      h('p', { class: 'nho' }, 'Số ô tiền chia theo tỉ lệ mệnh giá ở Cài đặt. Chọn các ô đặc biệt:'),
      boxes,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        LX.cfg.mod[ID] = { specials: boxes.map(function (b) { return b.querySelector('input'); }).filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-key'); }) };
        LX.save(); apply(); LX.toast('Đã tạo vòng quay mới');
      } }, 'Áp dụng và tạo vòng mới')));
  }

  LX.register({
    id: ID, seal: 'Quay', cat: 'li-xi', featured: true, name: 'Vòng quay lì xì', minPlayers: 1,
    short: 'Mỗi người lần lượt quay. Ô tiền, ô nhân đôi, ô mất lượt, ô nhường lượt và ô chúc Tết.',
    tags: ['Chiếu lên TV', 'May rủi'],
    rules: [
      'Lần lượt từng người bấm Quay, kim ở trên cùng chỉ ô trúng.',
      'Ô tiền: nhận ngay số tiền đó. Ô x2: quay tiếp, ô tiền kế tiếp được nhân đôi.',
      'Quay lại, Chúc Tết: người đó quay thêm. Mất lượt: chuyển người.',
      'Nhường lượt: chọn người khác quay thay và nhận lộc của lượt này.',
      'Ô mệnh giá cao nhất tô vàng. Số ô mỗi mệnh giá theo tỉ lệ ở Cài đặt.'
    ],
    init: init, render: render, settings: settings
  });
})();
