/* Module 4: Hái lộc đầu xuân */
(function () {
  'use strict';
  var h = LX.h, ID = 'hai-loc', NS = 'http://www.w3.org/2000/svg';
  var WISHES = [
    'An khang thịnh vượng', 'Vạn sự như ý', 'Sức khoẻ dồi dào', 'Tấn tài tấn lộc', 'Phúc lộc đầy nhà',
    'Tiền vào như nước', 'Học hành tấn tới', 'Công việc hanh thông', 'Gia đình hạnh phúc', 'Năm mới bình an',
    'Cung hỉ phát tài', 'Xuân sang phú quý', 'Vui như Tết quanh năm', 'Đắc lộc đầu xuân', 'Cát tường như ý',
    'Lộc đầy cành', 'Hay ăn chóng lớn', 'Năm Mùi an vui'
  ];
  var TASKS = [
    'Hát một câu có chữ “xuân”', 'Chúc Tết người lớn tuổi nhất phòng', 'Kể tên 5 loài hoa ngày Tết',
    'Làm động tác con dê trong 10 giây', 'Đọc một câu đối Tết', 'Kể tên 3 món ăn ngày Tết của nhà mình'
  ];
  /* Toạ độ cành trong khung 100 × 72, gốc ở chậu dưới cùng */
  var TRUNK = [[50.5, 66], [50, 48], [47, 38]];
  var BRANCHES = [
    [[49, 50], [35, 42], [22, 30], [12, 25]],
    [[50, 46], [62, 38], [75, 28], [88, 23]],
    [[47, 38], [40, 26], [32, 13]],
    [[47, 38], [52, 24], [58, 9]],
    [[35, 42], [28, 49], [16, 51]],
    [[62, 38], [71, 45], [85, 47]],
    [[22, 30], [19, 16]],
    [[75, 28], [79, 13]]
  ];

  function along(step, offset) {
    var pts = [];
    BRANCHES.forEach(function (br) {
      var carry = offset;
      for (var i = 0; i < br.length - 1; i++) {
        var a = br[i], b = br[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        var d = carry;
        while (d <= len) { pts.push([a[0] + dx * d / len, a[1] + dy * d / len]); d += step; }
        carry = d - len;
      }
    });
    return pts;
  }
  function positions(n) {
    var cand = along(5.5, 5);
    var out = [];
    for (var k = 0; k < n; k++) out.push(cand[Math.floor(k * cand.length / n)]);
    return out;
  }

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { count: c.count || Math.min(24, Math.max(10, LX.players().length * 2)), jackpot: c.jackpot != null ? c.jackpot : 1, tree: c.tree || 'mai' };
  }

  function init() {
    var c = cfg(), n = Math.min(30, c.count), pts = positions(n);
    var nTask = Math.round(n * 0.25), kinds = [];
    for (var i = 0; i < n; i++) kinds.push(i < c.jackpot ? 'docdac' : i < c.jackpot + nTask ? 'thuthach' : 'tien');
    kinds = LX.shuffle(kinds);
    var ws = LX.shuffle(WISHES);
    return {
      turn: 0, order: LX.seatOrder(),
      locs: pts.map(function (p, i) {
        var k = kinds[i];
        return {
          no: i + 1, x: p[0], y: p[1], kind: k, picked: false, by: null,
          amount: k === 'docdac' ? LX.maxTier() : k === 'thuthach' ? LX.minTier() : LX.drawAmount(),
          wish: ws[i % ws.length], task: k === 'thuthach' ? TASKS[LX.rint(TASKS.length)] : null
        };
      })
    };
  }

  function svgEl(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function drawTree(tree) {
    var svg = svgEl('svg', { viewBox: '0 0 100 72', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid meet' });
    var bark = '#9a6440';
    svg.append(svgEl('polyline', { points: TRUNK.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: bark, 'stroke-width': '3.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    BRANCHES.forEach(function (br, i) {
      svg.append(svgEl('polyline', { points: br.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: bark, 'stroke-width': i < 2 ? '1.8' : '1.1', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    });
    var petal = tree === 'dao' ? ['#f7a8c4', '#f48fb1', '#fde2ec'] : ['#ffd54a', '#f3c24f', '#fff1b0'];
    var seed = 7;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    along(2.2, 1.5).forEach(function (p) {
      var x = p[0] + (rnd() - 0.5) * 4, y = p[1] + (rnd() - 0.5) * 4, r = 0.9 + rnd() * 0.8;
      svg.append(svgEl('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: r.toFixed(2), fill: petal[Math.floor(rnd() * 3)], opacity: '0.95' }));
      if (rnd() > 0.6) svg.append(svgEl('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: '0.3', fill: '#8c1217' }));
    });
    // chậu
    svg.append(svgEl('polygon', { points: '40,62 61,62 58.5,71.5 42.5,71.5', fill: '#f3c24f', stroke: '#8c1217', 'stroke-width': '0.6' }));
    svg.append(svgEl('rect', { x: '38.5', y: '60.5', width: '24', height: '2.6', rx: '0.8', fill: '#ffe3a1', stroke: '#8c1217', 'stroke-width': '0.5' }));
    return svg;
  }

  function render(el, s, redraw) {
    var P = LX.players();
    if (!s.order || s.order.length !== P.length) s.order = LX.seatOrder();
    var curP = s.order[s.turn % P.length];
    var left = s.locs.filter(function (l) { return !l.picked; });
    var jackpotLeft = left.some(function (l) { return l.kind === 'docdac'; });
    var c = cfg();
    var code = h('input', { id: 'hl-so', type: 'number', min: '1', max: String(s.locs.length), placeholder: 'Số lộc', 'aria-label': 'Số ghi trên bao' });

    el.append(
      h('div', { class: 'thanh-luot' },
        left.length ? LX.turnBar(curP, 'Đến lượt hái') : h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, 'Cây đã hết lộc')),
        h('span', { class: 'nho' }, 'Còn ' + left.length + '/' + s.locs.length + ' bao trên cây · ' + (jackpotLeft ? 'Độc đắc vẫn còn trên cây' : 'Độc đắc đã có người hái'))),
      h('div', { class: 'cay-cuon' }, h('div', { class: 'cay' }, drawTree(c.tree), s.locs.map(function (l) {
        return h('button', {
          class: 'loc' + (l.picked ? ' da-hai' : ''), disabled: l.picked,
          style: { left: l.x + '%', top: ((l.y + 1.2) / 72 * 100) + '%', animationDelay: (-(l.no * 0.37) % 3.2) + 's' },
          'aria-label': 'Lộc số ' + l.no + (l.picked ? ', đã hái' : ''),
          onclick: function () { open(l); }
        }, String(l.no));
      }))),
      h('p', { class: 'goi-y-cuon' }, 'Vuốt ngang để xem hết cây'),
      h('div', { class: 'nhap-ma' },
        h('span', { class: 'nho' }, 'Treo bao thật lên cây? Ghi số lên bao, hái xong nhập số để mở:'),
        code,
        h('button', { class: 'btn ghost nho-btn', onclick: function () {
          var l = s.locs[(parseInt(code.value, 10) || 0) - 1];
          if (!l) LX.toast('Không có lộc số này');
          else if (l.picked) LX.toast('Lộc số ' + l.no + ' đã được ' + LX.name(l.by) + ' hái');
          else open(l);
        } }, 'Mở lộc')));

    var cuon = el.querySelector('.cay-cuon');
    var raf = requestAnimationFrame(function () { if (cuon) cuon.scrollLeft = (cuon.scrollWidth - cuon.clientWidth) / 2; });

    function open(l) {
      var m = LX.modal({
        title: 'Lộc số ' + l.no,
        body: h('div', { class: 'the-thu-thach' }, h('p', null, 'Ai hái lộc này?'),
          LX.playerChips(function (p) { m.close(); afterPick(l, p); }, { selected: curP })),
        actions: [{ label: 'Huỷ' }]
      });
    }

    function afterPick(l, p) {
      var finish = function () {
        var amt = LX.withFloor(p, l.amount);
        l.picked = true; l.by = p; s.turn++;
        LX.award(p, amt, ID, (l.kind === 'docdac' ? 'Độc đắc · ' : '') + l.wish);
        LX.save(); redraw();
        LX.reveal({ player: p, amount: amt, title: l.kind === 'docdac' ? 'Trúng lộc độc đắc' : 'Lộc số ' + l.no, text: l.wish });
      };
      if (l.kind !== 'thuthach') { finish(); return; }
      LX.modal({
        title: 'Lộc kèm thử thách',
        body: h('div', { class: 'the-thu-thach' }, h('p', { class: 'nho' }, LX.name(p) + ' làm xong thử thách để nhận lộc:'), h('p', { class: 'thu-thach' }, l.task)),
        actions: [{ label: 'Huỷ' }, { label: 'Đã làm xong, nhận lộc', kind: 'primary', onClick: function (m) { m.close(); finish(); } }]
      });
    }
    return function () { cancelAnimationFrame(raf); };
  }

  function settings(apply) {
    var c = cfg();
    var count = h('input', { id: 'hl-so-loc', type: 'number', min: '4', max: '30', value: String(c.count) });
    var jp = h('input', { id: 'hl-doc-dac', type: 'number', min: '0', max: '5', value: String(c.jackpot) });
    var tree = h('select', { id: 'hl-cay', value: c.tree }, h('option', { value: 'mai' }, 'Cây mai vàng'), h('option', { value: 'dao' }, 'Cây đào hồng'));
    return h('div', { class: 'form' },
      h('label', { for: 'hl-cay' }, 'Loại cây'), tree,
      h('label', { for: 'hl-so-loc' }, 'Số bao lộc trên cây (4 đến 30)'), count,
      h('label', { for: 'hl-doc-dac' }, 'Số bao độc đắc (mệnh giá cao nhất)'), jp,
      h('p', { class: 'nho' }, 'Khoảng một phần tư số bao kèm thử thách nhỏ và mệnh giá thấp nhất.'),
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        LX.cfg.mod[ID] = {
          count: Math.max(4, Math.min(30, parseInt(count.value, 10) || 12)),
          jackpot: Math.max(0, Math.min(5, parseInt(jp.value, 10) || 0)),
          tree: tree.value
        };
        LX.save(); apply(); LX.toast('Đã treo lộc mới lên cây');
      } }, 'Áp dụng và treo lộc mới')));
  }

  LX.register({
    id: ID, seal: 'Hái', cat: 'li-xi', name: 'Hái lộc đầu xuân', minPlayers: 1,
    short: 'Bao lì xì treo trên cây mai. Hái một bao để nhận câu chúc và lộc, có bao độc đắc và bao kèm thử thách.',
    tags: ['Trẻ em thích', 'Treo bao thật được'],
    rules: [
      'Lần lượt từng người chọn một bao trên cây, hoặc hái bao thật rồi nhập số ghi trên bao.',
      'Mỗi bao có một câu chúc đầu năm và một khoản lộc.',
      'Có bao độc đắc (mệnh giá cao nhất) và khoảng một phần tư số bao kèm thử thách nhỏ.',
      'Đổi cây mai sang cây đào, số bao và số bao độc đắc ở mục Tuỳ chỉnh.'
    ],
    init: init, render: render, settings: settings
  });
})();
