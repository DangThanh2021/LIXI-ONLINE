/* Module 6: Ai viết điều ước này? */
(function () {
  'use strict';
  var h = LX.h, ID = 'doan-uoc';

  function init() { return { phase: 'viet', wishes: [], order: [], cur: 0, guesses: {}, revealed: {}, awarded: false }; }

  function authorOf(s, w) { return s.wishes[w].author; }
  function score(s, i) {
    var n = 0;
    Object.keys(s.revealed).forEach(function (w) {
      var g = (s.guesses[w] || {})[i];
      if (authorOf(s, w) !== i && g === authorOf(s, w)) n++;
    });
    return n;
  }
  function fooled(s, w) {
    var a = authorOf(s, w), g = s.guesses[w] || {}, n = 0;
    LX.players().forEach(function (_, i) { if (i !== a && g[i] === a) n++; });
    return n;
  }

  function render(el, s, redraw) {
    if (s.phase === 'viet') return renderWrite(el, s, redraw);
    if (s.phase === 'doan') return renderGuess(el, s, redraw);
    return renderResult(el, s, redraw);
  }

  function renderWrite(el, s, redraw) {
    var P = LX.players();
    var done = s.wishes.map(function (w) { return w.author; });
    var waiting = P.map(function (_, i) { return i; }).filter(function (i) { return done.indexOf(i) < 0; });
    var who = h('select', { id: 'du-ai', 'aria-label': 'Người viết' },
      h('option', { value: '' }, 'Chọn tên của bạn'),
      waiting.map(function (i) { return h('option', { value: String(i) }, LX.name(i)); }));
    var ta = h('textarea', { id: 'du-uoc', rows: '4', maxlength: '200', placeholder: 'Điều ước năm mới của bạn. Viết sao cho người khác khó đoán ra là bạn.' });
    var cover = h('div', { class: 'che', hidden: true });

    var form = h('form', { class: 'cau-hoi', onsubmit: function (e) {
      e.preventDefault();
      var a = parseInt(who.value, 10), t = ta.value.trim();
      if (isNaN(a)) { LX.toast('Chọn tên người viết'); return; }
      if (t.length < 3) { LX.toast('Điều ước cần ít nhất 3 ký tự'); return; }
      s.wishes.push({ author: a, text: t }); LX.save();
      form.hidden = true; cover.hidden = false;
      cover.replaceChildren(
        h('p', { style: { fontSize: '22px', fontWeight: '800' } }, 'Đã cất điều ước của ' + LX.name(a)),
        h('p', null, 'Chuyển máy cho người tiếp theo.'),
        h('div', null, h('button', { class: 'btn primary', type: 'button', onclick: redraw }, 'Người tiếp theo viết')));
    } },
      h('p', { class: 'cau-so' }, 'Vòng 1 · Viết điều ước bí mật'),
      h('p', null, 'Lần lượt từng người cầm máy, chọn tên, viết điều ước rồi bấm Cất điều ước. Màn hình sẽ che lại ngay.'),
      who, ta,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', type: 'submit', style: { background: 'var(--son)', color: 'var(--vang-nhat)', borderColor: 'var(--son)' } }, 'Cất điều ước')));

    var side = h('aside', { class: 'ben' },
      h('h3', null, 'Đã viết ' + s.wishes.length + '/' + P.length),
      h('ul', { class: 'ds-nguoi' }, P.map(function (p, i) {
        return h('li', null, h('span', null, p.name), h('span', { class: 'so' }, done.indexOf(i) >= 0 ? 'Đã viết' : 'Chưa viết'));
      })),
      h('button', { class: 'btn primary', disabled: s.wishes.length < 3, onclick: function () {
        s.phase = 'doan'; s.order = LX.shuffle(s.wishes.map(function (_, i) { return i; })); s.cur = 0; LX.save(); redraw();
      } }, 'Bắt đầu đoán'),
      s.wishes.length < 3 ? h('p', { class: 'nho' }, 'Cần ít nhất 3 điều ước.') : null);

    el.append(h('div', { class: 'hai-cot' }, waiting.length ? h('div', null, form, cover) : h('div', { class: 'che' }, h('p', { style: { fontSize: '22px', fontWeight: '800' } }, 'Cả nhà đã viết xong'), h('p', null, 'Bấm “Bắt đầu đoán”.')), side));
  }

  function renderGuess(el, s, redraw) {
    var P = LX.players();
    var w = s.order[s.cur], wish = s.wishes[w], shown = !!s.revealed[w];
    var g = s.guesses[w] || (s.guesses[w] = {});
    var a = wish.author;

    var rows = h('div', { class: 'bang-doan' }, P.map(function (p, i) {
      var mark = null;
      if (shown && i !== a) mark = g[i] === a ? h('span', { class: 'dung', 'aria-label': 'Đúng' }, '✓') : h('span', { class: 'sai', 'aria-label': 'Sai' }, '✗');
      var sel = h('select', { id: 'du-doan-' + i, 'aria-label': p.name + ' đoán', disabled: shown, value: g[i] != null ? String(g[i]) : '', onchange: function (e) {
        var v = e.target.value; if (v === '') delete g[i]; else g[i] = parseInt(v, 10); LX.save();
      } }, h('option', { value: '' }, 'Chưa đoán'), P.map(function (q, j) { return h('option', { value: String(j) }, q.name); }));
      return h('div', { class: 'dong-doan' }, h('span', { style: { fontWeight: '700' } }, p.name), sel, mark || h('span'));
    }));

    var card = h('div', { class: 'cau-hoi' },
      h('p', { class: 'cau-so' }, 'Vòng 2 · Điều ước ' + (s.cur + 1) + '/' + s.order.length),
      h('p', { class: 'uoc' }, '“' + wish.text + '”'),
      shown ? h('p', { class: 'dap-an' }, 'Người viết: ' + LX.name(a) + ' · ' + fooled(s, w) + ' người đoán đúng') : h('p', { class: 'nho' }, 'Mỗi người nói to mình đoán ai, nhà cái chọn vào bảng. Người viết cũng chọn để không lộ.'),
      rows,
      h('div', { class: 'hang-nut' }, shown
        ? h('button', { class: 'btn primary', style: { background: 'var(--son)', color: 'var(--vang-nhat)', borderColor: 'var(--son)' }, onclick: function () {
            if (s.cur + 1 < s.order.length) s.cur++; else s.phase = 'ketqua';
            LX.save(); redraw();
          } }, s.cur + 1 < s.order.length ? 'Điều ước tiếp theo' : 'Xem kết quả')
        : h('button', { class: 'btn primary', style: { background: 'var(--son)', color: 'var(--vang-nhat)', borderColor: 'var(--son)' }, onclick: function () {
            s.revealed[w] = true; LX.save(); redraw();
          } }, 'Công bố người viết')));

    el.append(h('div', { class: 'hai-cot' }, card, scoreBoard(s)));
  }

  function scoreBoard(s) {
    var P = LX.players();
    return h('aside', { class: 'ben' }, h('h3', null, 'Điểm đoán đúng'),
      h('ul', { class: 'ds-nguoi' }, P.map(function (_, i) { return i; })
        .sort(function (x, y) { return score(s, y) - score(s, x); })
        .map(function (i) { return h('li', null, h('span', null, LX.name(i)), h('span', { class: 'so' }, score(s, i) + ' điểm')); })));
  }

  function renderResult(el, s, redraw) {
    var P = LX.players();
    var best = Math.max.apply(null, P.map(function (_, i) { return score(s, i); }));
    var winners = best > 0 ? P.map(function (_, i) { return i; }).filter(function (i) { return score(s, i) === best; }) : [];
    var ws = s.wishes.map(function (_, w) { return w; });
    var least = Math.min.apply(null, ws.map(function (w) { return fooled(s, w); }));
    var hiders = ws.filter(function (w) { return fooled(s, w) === least; }).map(function (w) { return authorOf(s, w); });

    var card = h('div', { class: 'cau-hoi' },
      h('p', { class: 'cau-so' }, 'Kết quả'),
      h('p', { class: 'cau-text' }, winners.length ? 'Đoán giỏi nhất: ' + winners.map(LX.name).join(', ') + ' (' + best + ' điểm)' : 'Không ai đoán đúng điều ước nào'),
      winners.length ? h('p', null, 'Nhận bao độc đắc ' + LX.fmt(LX.maxTier()) + ' mỗi người.') : null,
      h('p', { class: 'cau-text', style: { fontSize: '22px' } }, 'Giấu giỏi nhất: ' + hiders.map(LX.name).join(', ') + ' (' + least + ' người đoán ra)'),
      h('p', null, 'Nhận bao ' + LX.fmt(LX.secondTier()) + ' mỗi người.'),
      h('div', { class: 'hang-nut' }, s.awarded
        ? h('p', { class: 'dap-an' }, 'Đã trao lộc và ghi vào Bảng lộc.')
        : h('button', { class: 'btn primary', style: { background: 'var(--son)', color: 'var(--vang-nhat)', borderColor: 'var(--son)' }, onclick: function () {
            winners.forEach(function (i) { LX.award(i, LX.withFloor(i, LX.maxTier()), ID, 'Đoán giỏi nhất'); });
            hiders.forEach(function (i) { LX.award(i, LX.withFloor(i, LX.secondTier()), ID, 'Giấu giỏi nhất'); });
            s.awarded = true; LX.save(); LX.confetti(); redraw();
          } }, 'Trao lộc')));
    el.append(h('div', { class: 'hai-cot' }, card, scoreBoard(s)));
  }

  LX.register({
    id: ID, seal: 'Đoán', cat: 'tiec', name: 'Ai viết điều ước này?', minPlayers: 3,
    short: 'Mỗi người viết bí mật một điều ước năm mới, cả nhà đoán ai viết. Đoán giỏi nhất nhận bao độc đắc.',
    tags: ['Kết buổi', 'Nhẹ nhàng'],
    rules: [
      'Vòng 1: chuyền máy, mỗi người chọn tên và viết bí mật một điều ước. Cần ít nhất 3 điều ước.',
      'Vòng 2: từng điều ước hiện lên theo thứ tự ngẫu nhiên. Mỗi người nói to mình đoán ai, nhà cái chọn vào bảng rồi bấm “Công bố người viết”.',
      'Đoán đúng người viết được 1 điểm (đoán chính mình không tính).',
      'Điểm cao nhất nhận bao độc đắc. Người có điều ước ít người đoán ra nhất nhận bao mệnh giá cao thứ hai.'
    ],
    init: init, render: render
  });
})();
