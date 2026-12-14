/* Module: Đua ngựa năm mới. Mỗi người chơi một con ngựa, ngựa về nhất được một bao lì xì rút theo tỉ lệ ở Cài đặt. */
(function () {
  'use strict';
  var h = LX.h, ID = 'dua-ngua';

  function init() { return { done: false, winner: null, amount: 0, pos: [] }; }

  function render(el, s, redraw) {
    var P = LX.players(), raf = 0;
    var pos = P.map(function (_, i) { return s.done ? s.pos[i] || 0 : 0; });
    var horses = P.map(function (p, i) {
      return h('span', { class: 'ngua' + (s.done && s.winner === i ? ' ve-nhat' : ''), 'aria-hidden': 'true' }, h('i', null, '🐎'), h('b', null, i + 1));
    });
    var btn = h('button', { class: 'btn primary lon', disabled: s.done, onclick: start }, 'Xuất phát');

    el.append(
      h('div', { class: 'thanh-luot' },
        s.done ? h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Về nhất'), h('strong', { class: 'luot-ten' }, LX.name(s.winner)))
               : h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, P.length + ' ngựa sẵn sàng')),
        h('span', { class: 'nho' }, s.done ? 'Nhận ' + LX.fmt(s.amount) + '. Bấm “Chơi ván mới” để đua lại.' : 'Ngựa về đích đầu tiên được một bao lì xì.')),
      h('div', { class: 'duong-dua' }, P.map(function (p, i) {
        return h('div', { class: 'lan' }, h('span', { class: 'lan-ten' }, p.name), h('div', { class: 'lan-chay' }, horses[i]));
      })),
      h('div', { class: 'hang-nut dua-nut' }, btn));
    place();

    function place() { horses.forEach(function (el, i) { el.style.setProperty('--x', Math.min(1, pos[i])); }); }

    function start() {
      btn.disabled = true;
      el.classList.add('dang-dua');
      var speed = P.map(roll), last = performance.now();
      // Tốc độ mỗi con đổi ngẫu nhiên liên tục, trung bình ~7 giây về đích
      function roll() { return 0.09 + Math.random() * 0.1; }
      (function step(t) {
        var dt = Math.min(0.05, (t - last) / 1000); last = t;
        var lead = -1;
        pos.forEach(function (x, i) {
          if (Math.random() < dt * 2.5) speed[i] = roll();
          pos[i] = x + speed[i] * dt;
          if (pos[i] >= 1 && (lead < 0 || pos[i] > pos[lead])) lead = i;
        });
        place();
        if (lead < 0) { raf = requestAnimationFrame(step); return; }
        el.classList.remove('dang-dua');
        var amt = LX.withFloor(lead, LX.drawAmount());
        s.done = true; s.winner = lead; s.amount = amt; s.pos = pos;
        LX.award(lead, amt, ID, 'Ngựa về nhất');
        LX.save();
        LX.reveal({ player: lead, amount: amt, title: 'Ngựa số ' + (lead + 1) + ' về nhất!', onClose: redraw });
      })(last);
    }

    return function () { cancelAnimationFrame(raf); };
  }

  LX.register({
    id: ID, seal: 'Đua', cat: 'li-xi', featured: true, name: 'Đua ngựa năm mới', minPlayers: 2,
    short: 'Mỗi người một con ngựa. Bấm xuất phát, ngựa nào về đích trước thì chủ được lì xì.',
    tags: ['Cả nhà', 'Hồi hộp'],
    rules: [
      'Mỗi người chơi được một con ngựa, số ngựa bằng số người chơi.',
      'Bấm “Xuất phát”, ngựa chạy với tốc độ thay đổi ngẫu nhiên, ai cũng có cơ hội như nhau.',
      'Ngựa về đích đầu tiên thắng, chủ ngựa nhận một bao lì xì rút theo tỉ lệ ở Cài đặt.',
      'Trẻ em được nâng lên mức sàn; người có tiền cố định nhận đúng số đã đặt.'
    ],
    init: init, render: render
  });
})();
