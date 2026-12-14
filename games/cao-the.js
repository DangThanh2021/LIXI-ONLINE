/* Module 7: Cào thẻ lì xì — thẻ 9 ô, tìm 3 ô giống nhau để nhận số tiền đó */
(function () {
  'use strict';
  var h = LX.h, ID = 'cao-the';
  var FILLERS = ['Phúc', 'Lộc', 'Thọ', 'Xuân'];

  function cfg() { var c = LX.cfg.mod[ID] || {}; return { perPlayer: c.perPlayer || 1 }; }
  function shortMoney(n) {
    if (typeof n !== 'number') return n;
    if (n >= 1000000) return (n / 1000000).toLocaleString('vi-VN') + 'tr';
    if (n >= 1000) return (n / 1000).toLocaleString('vi-VN') + 'k';
    return String(n);
  }

  function makeCard(no, p) {
    var win = LX.fixedMoney(p) || LX.drawAmount();
    var pool = [];
    LX.tiers().forEach(function (t) { if (t.amount !== win) pool.push(t.amount, t.amount); });
    pool = LX.shuffle(pool);
    var fill = LX.shuffle(FILLERS.concat(FILLERS));
    var cells = [win, win, win];
    while (cells.length < 9) cells.push(pool.length ? pool.pop() : fill.pop());
    return { cells: LX.shuffle(cells), win: win, no: no, done: false, paid: 0 };
  }

  function init() {
    var P = LX.players(), c = cfg(), order = [];
    var seat = LX.seatOrder();
    for (var r = 0; r < c.perPlayer; r++) order = order.concat(seat);
    return { order: order, pos: 0, card: null, results: [], serial: 1 + LX.rint(900) };
  }

  function paintFoil(cv) {
    var rect = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(rect.width * dpr); cv.height = Math.round(rect.height * dpr);
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#d9a63a'); g.addColorStop(0.35, '#ffe39a'); g.addColorStop(0.55, '#e2b04a'); g.addColorStop(1, '#b9842a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // vân lấp lánh
    for (var i = 0; i < 260; i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.35).toFixed(2) + ')';
      ctx.fillRect(Math.random() * W, Math.random() * H, 2 * dpr, 2 * dpr);
    }
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(-0.35);
    ctx.fillStyle = 'rgba(140,18,23,.22)';
    ctx.font = '700 ' + Math.round(14 * dpr) + 'px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (var y = -H; y < H; y += 34 * dpr) for (var x = -W; x < W; x += 92 * dpr) ctx.fillText('CÀO • LỘC', x + ((y / (34 * dpr)) % 2) * 46 * dpr, y);
    ctx.restore();
    ctx.fillStyle = '#8c1217'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = Math.round(Math.min(W, H) * 0.13) + 'px Pattaya, cursive';
    ctx.fillText('Cào ở đây', W / 2, H / 2);
    return ctx;
  }

  function render(el, s, redraw) {
    var P = LX.players();
    var resultList = h('aside', { class: 'ben' },
      h('h3', null, 'Đã cào ' + s.results.length + '/' + s.order.length + ' thẻ'),
      s.results.length
        ? h('ul', { class: 'ds-nguoi' }, s.results.slice().reverse().map(function (r) { return h('li', null, h('span', null, LX.name(r.p)), h('span', { class: 'so' }, LX.fmt(r.amount))); }))
        : h('p', { class: 'nho' }, 'Chưa ai cào thẻ.'));

    if (s.pos >= s.order.length) {
      el.append(h('div', { class: 'hai-cot' },
        h('div', { class: 'cau-hoi' }, h('p', { class: 'cau-so' }, 'Hết thẻ'), h('p', { class: 'cau-text' }, 'Cả nhà đã cào xong. Bấm “Chơi ván mới” để phát thẻ mới.')),
        resultList));
      return;
    }
    var cur = s.order[s.pos];
    var head = h('div', { class: 'thanh-luot' }, LX.turnBar(cur, 'Đến lượt cào'), h('span', { class: 'nho' }, 'Thẻ ' + (s.pos + 1) + '/' + s.order.length));

    if (!s.card) {
      el.append(head, h('div', { class: 'hai-cot' },
        h('div', { class: 'phat-the' },
          h('div', { class: 'the-up', 'aria-hidden': 'true' }, h('span', null, 'Thẻ cào'), h('b', null, 'Lì xì')),
          h('button', { class: 'btn primary lon', onclick: function () { s.card = makeCard(s.serial + s.pos, cur); LX.save(); redraw(); } }, 'Phát thẻ cho ' + LX.name(cur))),
        resultList));
      return;
    }

    var card = s.card, scratching = true;
    var cells = h('div', { class: 'o-luoi' }, card.cells.map(function (v) {
      var hit = card.done && v === card.win;
      return h('div', { class: 'o-cao' + (typeof v === 'number' ? '' : ' o-chu') + (hit ? ' trung' : '') }, shortMoney(v));
    }));
    var cv = card.done ? null : h('canvas', { class: 'lop-cao', 'aria-label': 'Lớp phủ thẻ cào, kéo ngón tay hoặc chuột để cào' });
    var area = h('div', { class: 'vung-cao' }, cells, cv);
    var actBtn = card.done
      ? h('button', { class: 'btn primary', onclick: function () { s.card = null; s.pos++; LX.save(); redraw(); } }, s.pos + 1 < s.order.length ? 'Phát thẻ cho người tiếp theo' : 'Xem kết quả')
      : h('button', { class: 'btn ghost', onclick: function () { finish(); } }, 'Cào hết');

    el.append(head, h('div', { class: 'hai-cot' },
      h('div', { class: 'khung-the' },
        h('div', { class: 'the-cao' },
          h('div', { class: 'the-cao-dau' }, h('b', null, 'Thẻ cào lì xì'), h('span', null, 'Tìm 3 ô giống nhau')),
          area,
          h('div', { class: 'the-cao-chan' }, h('span', null, 'Số thẻ ĐM27-' + String(card.no).padStart(4, '0')), h('span', null, card.done ? 'Trúng ' + LX.fmt(card.paid) : 'Chủ thẻ: ' + LX.name(cur)))),
        h('div', { class: 'hang-nut' }, actBtn)),
      resultList));

    if (!cv) return;
    var ctx = null, moves = 0, last = null, raf = requestAnimationFrame(function () { ctx = paintFoil(cv); });
    var radius = function () { return Math.max(18, cv.width * 0.075); };
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    function scratch(p) {
      if (!ctx) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = radius() * 2;
      ctx.beginPath(); ctx.moveTo((last || p)[0], (last || p)[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      last = p;
      if (++moves % 14 === 0) check();
    }
    function check() {
      if (!ctx || !scratching) return;
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data, clear = 0, total = 0;
      for (var i = 3; i < d.length; i += 64) { total++; if (d[i] === 0) clear++; }
      if (clear / total > 0.62) finish();
    }
    cv.addEventListener('pointerdown', function (e) { if (!scratching) return; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ } last = null; scratch(pos(e)); });
    cv.addEventListener('pointermove', function (e) { if (scratching && e.buttons) scratch(pos(e)); });
    cv.addEventListener('pointerup', function () { last = null; check(); });

    function finish() {
      if (!scratching) return;
      scratching = false;
      var amt = LX.withFloor(cur, card.win);
      card.done = true; card.paid = amt;
      s.results.push({ p: cur, amount: amt });
      LX.award(cur, amt, ID, 'Thẻ ĐM27-' + String(card.no).padStart(4, '0'));
      LX.save();
      cv.classList.add('tan');
      setTimeout(function () {
        redraw();
        LX.reveal({ player: cur, amount: amt, title: 'Trúng 3 ô ' + shortMoney(card.win), text: amt > card.win ? 'Đã nâng lên mức sàn cho trẻ em.' : null });
      }, 450);
    }
    return function () { cancelAnimationFrame(raf); };
  }

  function settings(apply) {
    var c = cfg();
    var n = h('select', { id: 'ct-so-the', value: String(c.perPlayer) }, [1, 2, 3].map(function (k) { return h('option', { value: String(k) }, k + ' thẻ mỗi người'); }));
    return h('div', { class: 'form' },
      h('label', { for: 'ct-so-the' }, 'Số thẻ mỗi người trong một ván'), n,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        LX.cfg.mod[ID] = { perPlayer: parseInt(n.value, 10) || 1 }; LX.save(); apply(); LX.toast('Đã phát bộ thẻ mới');
      } }, 'Áp dụng và phát thẻ mới')));
  }

  LX.register({
    id: ID, seal: 'Cào', cat: 'li-xi', name: 'Cào thẻ lì xì', minPlayers: 1,
    short: 'Mỗi người một thẻ cào 9 ô. Cào lớp nhũ vàng, tìm 3 ô giống nhau để nhận đúng số tiền đó.',
    tags: ['Điện thoại', 'Hồi hộp'],
    rules: [
      'Đến lượt, bấm “Phát thẻ” rồi đưa máy cho người đó tự cào bằng ngón tay hoặc chuột.',
      'Thẻ luôn có đúng 3 ô giống nhau, đó là số tiền trúng. Các ô khác chỉ để đánh lừa.',
      'Cào được khoảng 60% thẻ thì thẻ tự mở. Bấm “Cào hết” nếu muốn mở ngay.',
      'Số tiền trúng rút theo tỉ lệ ở Cài đặt; trẻ em được nâng lên mức sàn.'
    ],
    init: init, render: render, settings: settings
  });
})();
