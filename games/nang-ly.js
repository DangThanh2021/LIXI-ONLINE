/* Module 8: Nâng ly đầu xuân — trò rút lá cho bàn người lớn, có giới hạn số chén mỗi người */
(function () {
  'use strict';
  var h = LX.h, ID = 'nang-ly';

  /* t: loại lá. who: ai uống (A = người rút, B = một người khác, M = người uống ít nhất).
     amt: số chén. {A} {B} {M} {ly} được thay khi rút. */
  var DECK = [
    { t: 'uong', who: ['A'], amt: 1, x: '{A} mở hàng đầu năm: uống một {ly}.' },
    { t: 'uong', who: ['A', 'B'], amt: 1, x: '{A} mời {B} một {ly} chúc sức khoẻ. Cả hai cùng uống.' },
    { t: 'uong', who: ['B'], amt: 1, x: '{A} chúc Tết {B}. {B} uống một {ly} để nhận lời chúc.' },
    { t: 'uong', who: ['A'], amt: 0.5, x: 'Bao lì xì rỗng: {A} uống nửa {ly} cho đỡ buồn.' },
    { t: 'uong', who: ['M'], amt: 1, x: 'Chia đều cho vui: người uống ít nhất bàn là {M}, uống một {ly}.' },
    { t: 'uong', who: ['A', 'B'], amt: 1, x: '{A} và {B} cụng ly, chúc nhau năm mới phát tài.' },
    { t: 'uong', who: ['A'], amt: 0.5, x: 'Năm Đinh Mùi: {A} kêu “be be” ba tiếng rồi uống nửa {ly}.' },
    { t: 'uong', who: ['B'], amt: 0.5, x: '{B} vừa được {A} khen trẻ ra. {B} uống nửa {ly} cảm ơn.' },
    { t: 'ca-ban', amt: 1, x: 'Cả bàn nâng ly: “Một, hai, ba, dzô!”' },
    { t: 'ca-ban', amt: 0.5, x: 'Chúc mừng năm mới: cả bàn cùng uống nửa {ly}.' },
    { t: 'ca-ban', amt: 0.5, x: 'Mừng gia đình sum họp: cả bàn uống nửa {ly}.' },
    { t: 'nhom', amt: 1, x: 'Ai đã lập gia đình thì uống một {ly}.' },
    { t: 'nhom', amt: 1, x: 'Ai còn độc thân thì uống một {ly} để năm nay có đôi.' },
    { t: 'nhom', amt: 1, x: 'Ai tuổi Mùi thì uống một {ly} mừng năm tuổi.' },
    { t: 'nhom', amt: 1, x: 'Ai năm qua được tăng lương thì uống một {ly}.' },
    { t: 'nhom', amt: 0.5, x: 'Ai đang mặc áo màu đỏ thì uống nửa {ly}.' },
    { t: 'nhom', amt: 1, x: 'Ai chưa lì xì cho trẻ con trong nhà thì uống một {ly}.' },
    { t: 'chon', amt: 1, withA: true, x: '{A} chọn một người uống cùng mình.' },
    { t: 'chon', amt: 1, x: '{A} chỉ định một người uống một {ly}.' },
    { t: 'chon', amt: 1, x: '{A} chỉ ra người đến muộn nhất hôm nay. Người đó uống một {ly}.' },
    { t: 'chon', amt: 0.5, x: '{A} chọn người hay cười nhất bàn. Người đó uống nửa {ly}.' },
    { t: 'thu', x: '{A} nói một câu chúc Tết bốn chữ chưa ai nói hôm nay. Không nói được thì uống một {ly}.' },
    { t: 'thu', x: '{A} kể tên 5 món trên mâm cỗ Tết trong 10 giây. Không kịp thì uống một {ly}.' },
    { t: 'thu', x: '{A} hát một câu có chữ “xuân”. Không hát được thì uống một {ly}.' },
    { t: 'thu', x: '{A} đoán tuổi của {B}. Sai quá 2 tuổi thì uống một {ly}.' },
    { t: 'thu', x: '{A} kể một chuyện vui năm cũ. Cả bàn không ai cười thì {A} uống một {ly}.' },
    { t: 'thu', x: '{A} gọi đúng họ tên đầy đủ của {B}. Sai thì uống một {ly}.' },
    { t: 'doi', x: 'Đối đáp: {A} và {B} thay nhau kể tên một loài hoa ngày Tết. Ai bí trước thì uống một {ly}.' },
    { t: 'doi', x: 'Đối đáp: {A} và {B} thay nhau đọc một câu ca dao, tục ngữ. Ai bí trước thì uống một {ly}.' },
    { t: 'luat', x: 'Luật mới: ai gọi tên người khác phải uống nửa {ly}, đến khi có luật mới.' },
    { t: 'luat', x: 'Luật mới: trước khi uống phải nói “Chúc mừng năm mới”. Ai quên thì uống thêm nửa {ly}.' },
    { t: 'luat', x: 'Luật mới: {A} làm ông Táo. Ai hỏi chuyện {A} phải uống nửa {ly}.' },
    { t: 'luat', x: 'Luật mới: chỉ được cầm ly bằng tay trái. Ai cầm tay phải uống nửa {ly}.' },
    { t: 'loc', x: 'Lộc đầu xuân: {A} nhận một bao lì xì và được miễn uống lượt này.' },
    { t: 'loc', x: 'Lộc rượu: {A} rút trúng bao lì xì của bàn.' },
    { t: 'nghi', x: 'Nghỉ giải lao: cả bàn ăn một miếng mứt và uống một ngụm nước lọc.' },
    { t: 'nghi', x: 'Ly nước lọc: {A} uống một ly nước lọc. Rượu để lượt sau.' }
  ];
  var LABEL = { uong: 'Uống', 'ca-ban': 'Cả bàn', nhom: 'Ai có phần', chon: 'Chỉ định', thu: 'Thử thách', doi: 'Đối đáp', luat: 'Luật mới', loc: 'Lộc', nghi: 'Nghỉ' };

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { mode: c.mode || 'ruou', cap: c.cap != null ? c.cap : 6 };
  }
  function cup() { return cfg().mode === 'ruou' ? 'chén' : 'ly nước ngọt'; }
  function numVi(n) { return Number(n).toLocaleString('vi-VN'); }
  /* Người được tham gia: chế độ rượu thì không tính trẻ em */
  function players() {
    var c = cfg();
    return LX.players().map(function (p, i) { return { p: p, i: i }; })
      .filter(function (x) { return c.mode !== 'ruou' || !x.p.kid; })
      .map(function (x) { return x.i; });
  }

  function init() {
    return { deck: LX.shuffle(DECK.map(function (_, i) { return i; })), pos: 0, turn: 0, order: LX.shuffle(players()), chen: {}, rule: null, cur: null, log: [] };
  }

  function render(el, s, redraw) {
    var c = cfg();
    var allowed = players();
    var order = s.order.filter(function (i) { return allowed.indexOf(i) >= 0; });
    if (order.length < 2) {
      el.append(h('div', { class: 'cau-hoi' },
        h('p', { class: 'cau-so' }, 'Chưa đủ người'),
        h('p', null, 'Trò này cần ít nhất 2 người lớn. Trẻ em không được tính khi chơi bằng rượu; có thể chuyển sang chế độ nước ngọt ở mục Tuỳ chỉnh để cả nhà cùng chơi.')));
      return;
    }
    var chen = function (i) { return s.chen[i] || 0; };
    var full = function (i) { return c.cap > 0 && chen(i) >= c.cap; };
    var ok = function (i) { return !full(i); };
    var A = order[s.turn % order.length];

    var side = h('aside', { class: 'ben' },
      h('h3', null, 'Số ' + (c.mode === 'ruou' ? 'chén' : 'ly') + (c.cap > 0 ? ' · tối đa ' + c.cap : '')),
      h('ul', { class: 'ds-nguoi ds-chen' }, order.slice().sort(function (a, b) { return chen(b) - chen(a); }).map(function (i) {
        return h('li', { class: i === A && !s.cur ? 'dang' : '' },
          h('span', null, LX.name(i)),
          h('span', { class: 'so' }, full(i) ? 'Đã đủ' : numVi(chen(i))),
          c.cap > 0 ? h('span', { class: 'vach-chen', 'aria-hidden': 'true' }, h('i', { style: { width: Math.min(100, chen(i) / c.cap * 100) + '%' } })) : null);
      })),
      c.cap > 0 ? h('p', { class: 'nho' }, 'Ai đủ ' + c.cap + ' ' + (c.mode === 'ruou' ? 'chén' : 'ly') + ' thì chuyển sang nước lọc và không bị gọi uống nữa.') : null,
      c.mode === 'ruou' ? h('p', { class: 'canh-bao' }, 'Đã uống rượu bia thì không lái xe.') : null);

    var main = h('div', { class: 'khung-the' });
    if (s.rule) main.append(h('div', { class: 'luat-dang' }, h('b', null, 'Luật đang áp dụng'), h('span', null, s.rule)));

    if (!s.cur) {
      el.append(h('div', { class: 'thanh-luot' }, LX.turnBar(A, 'Đến lượt rút'), h('span', { class: 'nho' }, 'Lá ' + (s.pos % DECK.length + 1) + '/' + DECK.length)));
      main.append(
        h('div', { class: 'the-up the-ruou', 'aria-hidden': 'true' }, h('span', null, 'Bộ bài'), h('b', null, 'Nâng ly')),
        h('button', { class: 'btn primary lon', onclick: draw }, LX.name(A) + ' rút lá'));
      el.append(h('div', { class: 'hai-cot' }, main, side));
      return;
    }

    var cur = s.cur;
    el.append(h('div', { class: 'thanh-luot' }, LX.turnBar(cur.A, 'Lá của'), h('span', { class: 'nho' }, LABEL[cur.t])));
    main.append(h('div', { class: 'la-bai la-' + cur.t },
      h('span', { class: 'la-goc' }, LABEL[cur.t]),
      h('p', { class: 'la-text' }, cur.text),
      h('span', { class: 'la-goc duoi' }, LABEL[cur.t])));

    var picked = (cur.pre || []).slice();
    var chipBox = h('div', { class: 'chips' });
    var confirm = h('button', { class: 'btn primary', onclick: function () { drink(picked, cur.amt); } }, 'Đã uống, lá tiếp theo');
    function chips(list, single) {
      chipBox.replaceChildren.apply(chipBox, list.map(function (i) {
        return h('button', { class: 'chip' + (picked.indexOf(i) >= 0 ? ' on' : ''), 'aria-pressed': String(picked.indexOf(i) >= 0), onclick: function () {
          var k = picked.indexOf(i);
          if (single) picked = k >= 0 ? [] : [i];
          else if (k >= 0) picked.splice(k, 1); else picked.push(i);
          chips(list, single); syncBtn();
        } }, LX.name(i) + (full(i) ? ' (đã đủ)' : ''));
      }));
    }
    function syncBtn() { confirm.disabled = !picked.length && cur.t !== 'uong' && cur.t !== 'ca-ban'; }
    var panel = h('div', { class: 'the-thu-thach' });
    var hint = function (t) { return h('p', { class: 'nho' }, t); };

    if (cur.t === 'uong' || cur.t === 'ca-ban') {
      var skipped = cur.who.filter(function (i) { return !ok(i); });
      chips(cur.who.filter(ok), false);
      panel.append(hint('Người uống ' + (cur.amt === 1 ? 'một' : 'nửa') + ' ' + cup() + '. Bấm tên để bỏ chọn ai không uống.'), chipBox,
        skipped.length ? hint(skipped.map(LX.name).join(', ') + ' đã đủ, uống nước lọc thay.') : '',
        h('div', { class: 'hang-nut' }, confirm, h('button', { class: 'btn ghost', onclick: next }, 'Bỏ qua')));
    } else if (cur.t === 'nhom' || cur.t === 'chon' || cur.t === 'doi') {
      var list = cur.t === 'doi' ? [cur.A, cur.B].filter(ok) : order.filter(function (i) { return ok(i) && (cur.t !== 'chon' || i !== cur.A); });
      chips(list, cur.t !== 'nhom');
      panel.append(hint(cur.t === 'nhom' ? 'Chọn những người thuộc nhóm này.' : cur.t === 'doi' ? 'Chọn người bí trước.' : 'Chọn người được chỉ định.'), chipBox,
        h('div', { class: 'hang-nut' }, confirm, h('button', { class: 'btn ghost', onclick: next }, cur.t === 'nhom' ? 'Không ai, lá tiếp' : 'Bỏ qua')));
      syncBtn();
    } else if (cur.t === 'thu') {
      panel.append(h('div', { class: 'hang-nut' },
        h('button', { class: 'btn primary', onclick: next }, 'Làm được, lá tiếp'),
        ok(cur.A) ? h('button', { class: 'btn ghost', onclick: function () { drink([cur.A], 1); } }, 'Không làm được, uống') : h('button', { class: 'btn ghost', onclick: next }, 'Không làm được, uống nước lọc')));
    } else if (cur.t === 'luat') {
      panel.append(h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () { var r = cur.text.replace(/^Luật mới: /, ''); s.rule = r.charAt(0).toUpperCase() + r.slice(1); next(); } }, 'Áp dụng luật, lá tiếp')));
    } else if (cur.t === 'loc') {
      panel.append(h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        var amt = LX.withFloor(cur.A, LX.drawAmount());
        LX.award(cur.A, amt, ID, 'Lá lộc');
        var who = cur.A; next();
        LX.reveal({ player: who, amount: amt, title: 'Lá lộc đầu xuân' });
      } }, 'Mở bao lì xì')));
    } else {
      panel.append(h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: next }, 'Lá tiếp theo')));
    }
    main.append(panel);
    el.append(h('div', { class: 'hai-cot' }, main, side));

    function draw() {
      if (s.pos >= s.deck.length) { s.deck = LX.shuffle(DECK.map(function (_, i) { return i; })); s.pos = 0; }
      var card = DECK[s.deck[s.pos++]];
      var others = order.filter(function (i) { return i !== A; });
      var pool = others.filter(ok); if (!pool.length) pool = others;
      var B = pool[LX.rint(pool.length)];
      var live = order.filter(ok);
      var least = live.length ? Math.min.apply(null, live.map(chen)) : 0;
      var mins = live.filter(function (i) { return chen(i) === least; });
      var M = mins.length ? mins[LX.rint(mins.length)] : A;
      var who = card.t === 'ca-ban' ? order.slice() : (card.who || []).map(function (k) { return k === 'A' ? A : k === 'B' ? B : M; });
      who = who.filter(function (v, k) { return who.indexOf(v) === k; });
      var text = card.x.replace(/\{A\}/g, LX.name(A)).replace(/\{B\}/g, LX.name(B)).replace(/\{M\}/g, LX.name(M)).replace(/\{ly\}/g, cup());
      text = text.charAt(0).toUpperCase() + text.slice(1);
      s.cur = { t: card.t, text: text, A: A, B: B, amt: card.amt || 1, who: who, pre: card.t === 'chon' && card.withA ? [] : who.filter(ok), withA: !!card.withA };
      LX.save(); redraw();
    }
    function drink(list, amt) {
      if (s.cur && s.cur.withA && ok(s.cur.A) && list.indexOf(s.cur.A) < 0) list = list.concat([s.cur.A]);
      list.forEach(function (i) {
        if (!ok(i)) return;
        var v = Math.round((chen(i) + amt) * 2) / 2;
        s.chen[i] = c.cap > 0 ? Math.min(c.cap, v) : v;
      });
      var capped = list.filter(full);
      next();
      if (capped.length && c.cap > 0) LX.toast(capped.map(LX.name).join(', ') + ' đã đủ ' + c.cap + ', chuyển sang nước lọc');
    }
    function next() { s.cur = null; s.turn++; LX.save(); redraw(); }
  }

  function settings(apply) {
    var c = cfg();
    var mode = h('select', { id: 'nl-che-do', value: c.mode },
      h('option', { value: 'ruou' }, 'Rượu, bia (chỉ người lớn)'),
      h('option', { value: 'nuoc' }, 'Nước ngọt (cả nhà cùng chơi)'));
    var cap = h('input', { id: 'nl-toi-da', type: 'number', min: '0', max: '20', value: String(c.cap) });
    return h('div', { class: 'form' },
      h('label', { for: 'nl-che-do' }, 'Chơi bằng'), mode,
      h('label', { for: 'nl-toi-da' }, 'Tối đa mỗi người (0 là không giới hạn)'), cap,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        LX.cfg.mod[ID] = { mode: mode.value, cap: Math.max(0, Math.min(20, parseInt(cap.value, 10) || 0)) };
        LX.save(); apply(); LX.toast('Đã áp dụng, bắt đầu ván mới');
      } }, 'Áp dụng và chơi ván mới')));
  }

  LX.register({
    id: ID, name: 'Nâng ly đầu xuân', minPlayers: 2,
    short: 'Trò rút lá cho bàn người lớn: mời rượu, cả bàn nâng ly, thử thách, luật mới và lá lộc lì xì. Có giới hạn số chén mỗi người.',
    tags: ['Người lớn', 'Bàn tiệc'],
    rules: [
      'Lần lượt từng người rút một lá và làm theo lá đó. Nhà cái bấm tên người đã uống để ghi số chén.',
      'Lá thử thách: làm được thì thôi, không làm được thì uống. Lá luật mới có hiệu lực đến khi rút được luật khác.',
      'Lá lộc: người rút nhận một bao lì xì, ghi vào Bảng lộc.',
      'Ai đủ số chén tối đa thì chuyển sang nước lọc và không bị gọi uống nữa. Trẻ em không tham gia khi chơi bằng rượu.',
      'Muốn cả nhà cùng chơi thì chuyển sang chế độ nước ngọt ở mục Tuỳ chỉnh. Đã uống rượu bia thì không lái xe.'
    ],
    init: init, render: render, settings: settings
  });
})();
