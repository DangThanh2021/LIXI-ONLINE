/* Module 8: Nâng ly đầu xuân — trò rút lá cho bàn người lớn, chọn bộ bài theo đối tượng chơi,
   có giới hạn số chén mỗi người. Bộ bài nằm ở games/nang-ly-bo-bai.js. */
(function () {
  'use strict';
  var h = LX.h, ID = 'nang-ly';
  var BO = window.LX_BO_BAI;
  var LABEL = { uong: 'Uống', 'ca-ban': 'Cả bàn', nhom: 'Ai có phần', chon: 'Chỉ định', thu: 'Thử thách', doi: 'Đối đáp', luat: 'Luật mới', loc: 'Lộc', nghi: 'Nghỉ' };

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { mode: c.mode || 'ruou', cap: c.cap != null ? c.cap : 6, aud: BO.bo[c.aud] ? c.aud : 'ban-be' };
  }
  function saveCfg(patch) { LX.cfg.mod[ID] = Object.assign(cfg(), patch); LX.save(); }
  function deckOf(s) { return BO.bo[s.aud].cards; }
  function unit(s) { return cfg().mode === 'ruou' ? BO.bo[s.aud].ly : 'ly'; }
  function cup(s) { return cfg().mode === 'ruou' ? BO.bo[s.aud].ly : 'ly nước ngọt'; }
  function numVi(n) { return Number(n).toLocaleString('vi-VN'); }
  function shuffled(aud) { return LX.shuffle(BO.bo[aud].cards.map(function (_, i) { return i; })); }
  /* Người được tham gia: chế độ rượu thì không tính trẻ em */
  function players() {
    var c = cfg();
    return LX.players().map(function (p, i) { return { p: p, i: i }; })
      .filter(function (x) { return c.mode !== 'ruou' || !x.p.kid; })
      .map(function (x) { return x.i; });
  }

  function init() {
    var aud = cfg().aud;
    return { aud: aud, deck: shuffled(aud), pos: 0, turn: 0, order: LX.seatOrder(players()), chen: {}, rule: null, cur: null };
  }

  function render(el, s, redraw) {
    if (!s.aud || !BO.bo[s.aud]) { Object.assign(s, init()); LX.save(); }
    var c = cfg();
    var allowed = players();
    var order = s.order.filter(function (i) { return allowed.indexOf(i) >= 0; });
    allowed.forEach(function (i) { if (order.indexOf(i) < 0) order.push(i); });
    var bo = BO.bo[s.aud];

    var audBar = h('div', { class: 'chon-doi-tuong' },
      h('span', { class: 'luot-nhan' }, 'Đối tượng chơi'),
      h('div', { class: 'chips' }, BO.thuTu.map(function (k) {
        return h('button', { class: 'chip' + (k === s.aud ? ' on' : ''), 'aria-pressed': String(k === s.aud), onclick: function () {
          if (k === s.aud) return;
          s.aud = k; s.deck = shuffled(k); s.pos = 0; s.rule = null; s.cur = null;
          saveCfg({ aud: k }); LX.save(); redraw();
          LX.toast('Đã đổi sang bộ ' + BO.bo[k].ten + ', ' + BO.bo[k].cards.length + ' lá');
        } }, BO.bo[k].ten);
      })),
      h('p', { class: 'nho' }, bo.ghi + (s.aud === 'nguoi-yeu' && order.length > 2 ? ' Đang có ' + order.length + ' người chơi, bộ này hợp nhất khi chỉ có 2 người.' : '')));
    el.append(audBar);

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
      h('h3', null, 'Số ' + unit(s) + (c.cap > 0 ? ' · tối đa ' + c.cap : '')),
      h('ul', { class: 'ds-nguoi ds-chen' }, order.slice().sort(function (a, b) { return chen(b) - chen(a); }).map(function (i) {
        return h('li', { class: i === A && !s.cur ? 'dang' : '' },
          h('span', null, LX.name(i)),
          h('span', { class: 'so' }, full(i) ? 'Đã đủ' : numVi(chen(i))),
          c.cap > 0 ? h('span', { class: 'vach-chen', 'aria-hidden': 'true' }, h('i', { style: { width: Math.min(100, chen(i) / c.cap * 100) + '%' } })) : null);
      })),
      c.cap > 0 ? h('p', { class: 'nho' }, 'Ai đủ ' + c.cap + ' ' + unit(s) + ' thì chuyển sang nước lọc và không bị gọi uống nữa.') : null,
      c.mode === 'ruou' ? h('p', { class: 'canh-bao' }, 'Đã uống rượu bia thì không lái xe.') : null);

    var main = h('div', { class: 'khung-the' });
    if (s.rule) main.append(h('div', { class: 'luat-dang' }, h('b', null, 'Luật đang áp dụng'), h('span', null, s.rule)));

    if (!s.cur) {
      el.append(h('div', { class: 'thanh-luot' }, LX.turnBar(A, 'Đến lượt rút'), h('span', { class: 'nho' }, 'Bộ ' + bo.ten + ' · lá ' + (s.pos % deckOf(s).length + 1) + '/' + deckOf(s).length)));
      main.append(
        h('div', { class: 'the-up the-ruou', 'aria-hidden': 'true' }, h('span', null, 'Bộ ' + bo.ten), h('b', null, 'Nâng ly')),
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
        } }, LX.name(i) + (LX.fixedDrink(i) ? ' · ' + numVi(LX.fixedDrink(i)) + ' ' + unit(s) : ''));
      }));
    }
    function syncBtn() { confirm.disabled = !picked.length && cur.t !== 'uong' && cur.t !== 'ca-ban'; }
    var panel = h('div', { class: 'the-thu-thach' });
    var hint = function (t) { return h('p', { class: 'nho' }, t); };
    var amtText = (cur.amt === 1 ? 'một ' : 'nửa ') + cup(s);

    if (cur.t === 'uong' || cur.t === 'ca-ban') {
      var skipped = cur.who.filter(function (i) { return !ok(i); });
      chips(cur.who.filter(ok), false);
      panel.append(hint('Người uống ' + amtText + '. Bấm tên để bỏ chọn ai không uống.'), chipBox,
        skipped.length ? hint(skipped.map(LX.name).join(', ') + ' đã đủ, uống nước lọc thay.') : '',
        h('div', { class: 'hang-nut' }, confirm, h('button', { class: 'btn ghost', onclick: next }, 'Bỏ qua')));
    } else if (cur.t === 'nhom' || cur.t === 'chon' || cur.t === 'doi') {
      var list = cur.t === 'doi' ? [cur.A, cur.B].filter(ok) : order.filter(function (i) { return ok(i) && (cur.t !== 'chon' || i !== cur.A); });
      chips(list, cur.t !== 'nhom');
      panel.append(hint(cur.t === 'nhom' ? 'Chọn những người thuộc nhóm này (' + amtText + ').' : cur.t === 'doi' ? 'Chọn người bí trước (' + amtText + ').' : 'Chọn người được chỉ định (' + amtText + ').'), chipBox,
        h('div', { class: 'hang-nut' }, confirm, h('button', { class: 'btn ghost', onclick: next }, cur.t === 'nhom' ? 'Không ai, lá tiếp' : 'Bỏ qua')));
      syncBtn();
    } else if (cur.t === 'thu') {
      panel.append(h('div', { class: 'hang-nut' },
        h('button', { class: 'btn primary', onclick: next }, 'Làm được, lá tiếp'),
        ok(cur.A) ? h('button', { class: 'btn ghost', onclick: function () { drink([cur.A], cur.amt); } }, 'Không làm được, uống ' + amtText) : h('button', { class: 'btn ghost', onclick: next }, 'Không làm được, uống nước lọc')));
    } else if (cur.t === 'luat') {
      panel.append(h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        var r = cur.text.replace(/^Luật mới: /, ''); s.rule = r.charAt(0).toUpperCase() + r.slice(1); next();
      } }, 'Áp dụng luật, lá tiếp')));
    } else if (cur.t === 'loc') {
      panel.append(h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        var amt = LX.withFloor(cur.A, LX.drawAmount());
        LX.award(cur.A, amt, ID, 'Lá lộc · bộ ' + bo.ten);
        var who = cur.A; next();
        LX.reveal({ player: who, amount: amt, title: 'Lá lộc đầu xuân' });
      } }, 'Mở bao lì xì')));
    } else {
      panel.append(h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: next }, 'Lá tiếp theo')));
    }
    main.append(panel);
    el.append(h('div', { class: 'hai-cot' }, main, side));

    function draw() {
      if (s.pos >= s.deck.length) { s.deck = shuffled(s.aud); s.pos = 0; }
      var card = deckOf(s)[s.deck[s.pos++]];
      var others = order.filter(function (i) { return i !== A; });
      var pool = others.filter(ok); if (!pool.length) pool = others;
      var B = pool[LX.rint(pool.length)];
      var live = order.filter(ok);
      var least = live.length ? Math.min.apply(null, live.map(chen)) : 0;
      var mins = live.filter(function (i) { return chen(i) === least; });
      var M = mins.length ? mins[LX.rint(mins.length)] : A;
      var who = card.t === 'ca-ban' ? order.slice() : (card.who || []).map(function (k) { return k === 'A' ? A : k === 'B' ? B : M; });
      who = who.filter(function (v, k) { return who.indexOf(v) === k; });
      var text = card.x.replace(/\{A\}/g, LX.name(A)).replace(/\{B\}/g, LX.name(B)).replace(/\{M\}/g, LX.name(M)).replace(/\{ly\}/g, cup(s));
      text = text.charAt(0).toUpperCase() + text.slice(1);
      s.cur = { t: card.t, text: text, A: A, B: B, amt: card.amt || 1, who: who, pre: card.t === 'chon' ? [] : who.filter(ok), withA: !!card.withA };
      LX.save(); redraw();
    }
    function drink(list, amt) {
      if (s.cur && s.cur.withA && ok(s.cur.A) && list.indexOf(s.cur.A) < 0) list = list.concat([s.cur.A]);
      list.forEach(function (i) {
        if (!ok(i)) return;
        var v = Math.round((chen(i) + (LX.fixedDrink(i) || amt)) * 2) / 2;
        s.chen[i] = c.cap > 0 ? Math.min(c.cap, v) : v;
      });
      var capped = list.filter(full);
      next();
      if (capped.length && c.cap > 0) LX.toast(capped.map(LX.name).join(', ') + ' đã đủ ' + c.cap + ' ' + unit(s) + ', chuyển sang nước lọc');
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
        saveCfg({ mode: mode.value, cap: Math.max(0, Math.min(20, parseInt(cap.value, 10) || 0)) });
        apply(); LX.toast('Đã áp dụng, bắt đầu ván mới');
      } }, 'Áp dụng và chơi ván mới')));
  }

  var total = BO.thuTu.reduce(function (n, k) { return n + BO.bo[k].cards.length; }, 0);
  LX.register({
    id: ID, seal: 'Nâng', cat: 'tiec', name: 'Nâng ly đầu xuân', minPlayers: 2,
    short: 'Trò rút lá cho bàn tiệc, chọn bộ bài theo đối tượng: người yêu, người thân, bạn bè, bạn nhậu, đồng nghiệp. Có giới hạn số chén mỗi người.',
    tags: ['Người lớn', total + ' lá bài'],
    rules: [
      'Chọn đối tượng chơi ở đầu màn hình. Mỗi bộ có từ 50 lá trở lên, câu chữ hợp với từng đối tượng.',
      'Lần lượt từng người rút một lá và làm theo lá đó. Nhà cái bấm tên người đã uống để ghi số chén.',
      'Lá thử thách: làm được thì thôi, không làm được thì uống. Lá luật mới có hiệu lực đến khi rút được luật khác.',
      'Lá lộc: người rút nhận một bao lì xì, ghi vào Bảng lộc.',
      'Ai đủ số chén tối đa thì chuyển sang nước lọc và không bị gọi uống nữa. Trẻ em không tham gia khi chơi bằng rượu.',
      'Muốn cả nhà cùng chơi thì chuyển sang chế độ nước ngọt ở mục Tuỳ chỉnh. Đã uống rượu bia thì không lái xe.'
    ],
    init: init, render: render, settings: settings
  });
})();
