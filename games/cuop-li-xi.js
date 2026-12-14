/* Module 2: Cướp lì xì */
(function () {
  'use strict';
  var h = LX.h, ID = 'cuop-li-xi', MAX_STEAL = 2;

  function init() {
    var P = LX.players();
    var order = LX.seatOrder();
    var envs = P.map(function (_, i) { return { id: i, amount: LX.drawAmount(), open: false, holder: null, steals: 0 }; });
    return { envs: envs, order: order, pos: 1, cur: order[0], noBack: null, done: false, awarded: false, log: [], hist: [] };
  }

  function snapshot(s) {
    var copy = {}; Object.keys(s).forEach(function (k) { if (k !== 'hist') copy[k] = s[k]; });
    s.hist.push(JSON.stringify(copy));
    if (s.hist.length > 40) s.hist.shift();
  }
  function undo(s) {
    var last = s.hist.pop(); if (!last) return;
    var o = JSON.parse(last); Object.keys(o).forEach(function (k) { s[k] = o[k]; });
  }

  function render(el, s, redraw) {
    var heldBy = function (i) { return s.envs.filter(function (e) { return e.holder === i; })[0]; };

    var head = s.done
      ? h('div', { class: 'thanh-luot' }, h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, 'Ai cũng đã có bao')),
          h('span', { class: 'nho' }, s.awarded ? 'Đã ghi vào Bảng lộc.' : 'Bấm “Chốt và trao lộc” để ghi vào Bảng lộc.'))
      : h('div', { class: 'thanh-luot' }, LX.turnBar(s.cur, 'Đến lượt'),
          h('span', { class: 'nho' }, 'Bốc một bao kín, hoặc cướp một bao đã mở chưa bị khoá.'));

    var grid = h('div', { class: 'luoi-bao' }, s.envs.map(function (e) {
      if (!e.open) {
        return h('button', { class: 'bao', disabled: s.done, onclick: function () { boc(e); } },
          h('span', { class: 'bao-chu' }, 'Lộc'), h('span', { class: 'bao-nhan' }, 'Bốc'));
      }
      var locked = e.steals >= MAX_STEAL, mine = e.holder === s.cur, back = e.id === s.noBack;
      var can = !s.done && !locked && !mine && !back;
      var tag = s.done ? null : locked ? 'Đã khoá' : back ? 'Không cướp lại ngay' : mine ? null : 'Cướp';
      return h(can ? 'button' : 'div', { class: 'bao mo' + (locked ? ' khoa' : '') + (can ? ' cuop-duoc' : ''), onclick: can ? function () { cuop(e); } : null },
        h('span', { class: 'bao-tien' }, LX.fmt(e.amount)),
        h('span', { class: 'bao-chu-nho' }, LX.name(e.holder)),
        h('span', { class: 'dau-cuop', title: 'Bị cướp ' + e.steals + '/' + MAX_STEAL + ' lần' }, '●'.repeat(e.steals) + '○'.repeat(MAX_STEAL - e.steals)),
        tag ? h('span', { class: 'bao-nhan' }, tag) : null);
    }));

    var side = h('aside', { class: 'ben' },
      h('h3', null, 'Người chơi'),
      h('ul', { class: 'ds-nguoi' }, s.order.map(function (i) {
        var e = heldBy(i);
        var label = !s.done && i === s.cur ? 'Đang chọn' : e ? LX.fmt(e.amount) : 'Chờ lượt';
        return h('li', { class: !s.done && i === s.cur ? 'dang' : '' }, h('span', null, LX.name(i)), h('span', { class: 'so' }, label));
      })),
      s.log.length ? h('h3', null, 'Diễn biến') : null,
      s.log.length ? h('ul', { class: 'nhat-ky' }, s.log.slice(-6).reverse().map(function (t) { return h('li', null, t); })) : null,
      h('div', { class: 'hang-nut' },
        s.hist.length && !s.awarded ? h('button', { class: 'btn ghost nho-btn', onclick: function () { undo(s); LX.save(); redraw(); } }, 'Hoàn tác') : null,
        s.done && !s.awarded ? h('button', { class: 'btn primary', onclick: function () {
          s.envs.forEach(function (e) { LX.award(e.holder, e.amount, ID, 'Bị cướp ' + e.steals + ' lần'); });
          s.awarded = true; LX.save(); LX.confetti(); redraw();
        } }, 'Chốt và trao lộc') : null));

    el.append(head, h('div', { class: 'hai-cot' }, grid, side));

    function boc(e) {
      snapshot(s);
      var p = s.cur;
      if (LX.fixedMoney(p)) e.amount = LX.fixedMoney(p);
      e.open = true; e.holder = p;
      s.log.push(LX.name(p) + ' bốc được ' + LX.fmt(e.amount));
      s.noBack = null;
      if (s.pos < s.order.length) s.cur = s.order[s.pos++];
      else { s.done = true; s.cur = null; }
      LX.save(); redraw();
      LX.reveal({ player: p, amount: e.amount, title: 'Bao vừa bốc', button: 'Tiếp tục', text: s.done ? 'Đây là bao cuối cùng.' : null });
    }

    function cuop(e) {
      snapshot(s);
      var thief = s.cur, victim = e.holder;
      e.holder = thief; e.steals++;
      s.noBack = e.id; s.cur = victim;
      var msg = LX.name(thief) + ' cướp bao ' + LX.fmt(e.amount) + ' của ' + LX.name(victim);
      s.log.push(msg + (e.steals >= MAX_STEAL ? ' (bao đã khoá)' : ''));
      LX.save(); redraw();
      LX.toast(msg + '. Đến lượt ' + LX.name(victim));
    }
  }

  LX.register({
    id: ID, seal: 'Cướp', cat: 'li-xi', name: 'Cướp lì xì', minPlayers: 3,
    short: 'Bốc bao kín hoặc cướp bao đã mở của người khác. Bao bị cướp hai lần thì khoá lại.',
    tags: ['Nhóm 6 người trở lên', 'Đấu trí'],
    rules: [
      'Số bao bằng số người chơi; thứ tự lượt xếp ngẫu nhiên.',
      'Đến lượt, chọn một trong hai: bốc một bao kín (mở ra cho cả nhà xem), hoặc cướp một bao đã mở của người khác.',
      'Người bị cướp chơi ngay lượt tiếp theo, nhưng không được cướp lại đúng bao vừa mất.',
      'Mỗi bao bị cướp tối đa 2 lần, sau đó bao bị khoá và thuộc về người đang giữ.',
      'Khi ai cũng có bao, bấm “Chốt và trao lộc”. Bấm nhầm thì dùng “Hoàn tác”.'
    ],
    init: init, render: render
  });
})();
