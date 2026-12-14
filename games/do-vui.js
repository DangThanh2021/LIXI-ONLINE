/* Module 5: Đố vui lì xì */
(function () {
  'use strict';
  var h = LX.h, ID = 'do-vui';
  var BANK = [
    ['Tết năm 2027 là năm gì theo âm lịch?', 'Năm Đinh Mùi, con dê'],
    ['Ông Công ông Táo về trời vào ngày nào?', 'Ngày 23 tháng Chạp'],
    ['Ông Táo cưỡi con gì để về trời?', 'Cá chép'],
    ['Bánh chưng gắn với truyền thuyết về hoàng tử nào?', 'Lang Liêu'],
    ['Theo truyền thuyết, bánh chưng hình vuông tượng trưng cho gì?', 'Đất'],
    ['Lá gì thường dùng để gói bánh chưng?', 'Lá dong'],
    ['“Thịt mỡ, dưa hành, câu đối đỏ”, câu tiếp theo là gì?', 'Cây nêu, tràng pháo, bánh chưng xanh'],
    ['“Mùng một Tết cha, mùng hai Tết mẹ, mùng ba Tết…” ai?', 'Thầy'],
    ['Người đầu tiên bước vào nhà sau giao thừa gọi là gì?', 'Người xông đất (xông nhà)'],
    ['Hoa đặc trưng ngày Tết ở miền Bắc và miền Nam là gì?', 'Hoa đào ở miền Bắc, hoa mai ở miền Nam'],
    ['Mâm ngũ quả miền Nam theo câu “Cầu sung vừa đủ xài” gồm những quả nào?', 'Mãng cầu, sung, dừa, đu đủ, xoài'],
    ['Ngày vía Thần Tài là ngày nào?', 'Mùng 10 tháng Giêng'],
    ['Trong 12 con giáp, con nào đứng đầu?', 'Con chuột (Tý)'],
    ['Con giáp nào của Việt Nam khác với Trung Quốc?', 'Con mèo (Trung Quốc là con thỏ)'],
    ['Cây gì được dựng trước nhà ngày Tết để xua đuổi tà ma?', 'Cây nêu'],
    ['Đố mẹo: Con gì đầu dê mình ốc?', 'Con dốc'],
    ['Đố mẹo: Con gì càng to càng nhỏ?', 'Con cua'],
    ['Đố mẹo: Cái gì của bạn nhưng người khác dùng nhiều hơn bạn?', 'Cái tên'],
    ['Đố mẹo: Tháng nào có 28 ngày?', 'Tháng nào cũng có'],
    ['Đố mẹo: Cái gì đen khi mua, đỏ khi dùng và xám khi bỏ đi?', 'Than'],
    ['Đố mẹo: Sở thú bị cháy, con gì chạy ra đầu tiên?', 'Con người'],
    ['Đố mẹo: Cái gì luôn tăng lên mà không bao giờ giảm?', 'Tuổi'],
    ['Đố mẹo: Một đàn chim đậu trên cành, thợ săn bắn một phát. Còn lại mấy con?', 'Không còn con nào, đàn chim bay hết'],
    ['Kể tên 3 loại mứt Tết.', 'Ví dụ: mứt gừng, mứt dừa, mứt bí, mứt sen, mứt me (nhà cái chấm)'],
    ['Tục lì xì đầu năm mang ý nghĩa gì?', 'Chúc may mắn, bình an, mừng thêm tuổi mới']
  ];

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { custom: c.custom || '', source: c.source || 'tron', seconds: c.seconds || 20 };
  }
  function parseCustom(text) {
    return text.split('\n').map(function (l) { return l.split('|'); })
      .filter(function (p) { return p.length >= 2 && p[0].trim() && p[1].trim(); })
      .map(function (p) { return [p[0].trim(), p.slice(1).join('|').trim()]; });
  }

  function init() {
    var c = cfg(), mine = parseCustom(c.custom);
    var qs = c.source === 'nha' && mine.length ? mine : c.source === 'chung' || !mine.length ? BANK : BANK.concat(mine);
    return { qs: LX.shuffle(qs), pos: 0, shown: false, right: {}, money: {} };
  }

  function render(el, s, redraw) {
    var c = cfg(), timer = null;
    var P = LX.players();

    var side = h('aside', { class: 'ben' }, h('h3', null, 'Trả lời đúng'),
      h('ul', { class: 'ds-nguoi' }, P.map(function (_, i) { return i; })
        .sort(function (a, b) { return (s.right[b] || 0) - (s.right[a] || 0); })
        .map(function (i) { return h('li', null, h('span', null, LX.name(i)), h('span', { class: 'so' }, (s.right[i] || 0) + ' câu · ' + LX.fmt(s.money[i] || 0))); })));

    if (s.pos >= s.qs.length) {
      el.append(h('div', { class: 'hai-cot' },
        h('div', { class: 'cau-hoi' }, h('p', { class: 'cau-so' }, 'Hết câu hỏi'), h('p', { class: 'cau-text' }, 'Đã đi hết ' + s.qs.length + ' câu. Bấm “Chơi ván mới” để xáo lại.')),
        side));
      return;
    }
    var q = s.qs[s.pos];
    var clock = h('div', { class: 'dong-ho', 'aria-label': 'Đồng hồ đếm ngược' }, String(c.seconds));
    var startBtn = h('button', { class: 'btn ghost', onclick: startTimer }, 'Đếm ' + c.seconds + ' giây');

    var card = h('div', { class: 'cau-hoi' },
      h('div', { class: 'hang-cau' }, h('p', { class: 'cau-so' }, 'Câu ' + (s.pos + 1) + '/' + s.qs.length), clock),
      h('p', { class: 'cau-text' }, q[0]),
      s.shown ? h('p', { class: 'dap-an' }, 'Đáp án: ' + q[1]) : null,
      s.shown
        ? h('div', { class: 'the-thu-thach' },
            h('p', { style: { fontWeight: '700' } }, 'Ai trả lời đúng trước? Bấm tên để mở bao.'),
            h('div', { class: 'modal-chips' }, LX.playerChips(function (p) { award(p); })),
            h('div', { class: 'hang-nut' }, h('button', { class: 'btn ghost', style: { borderColor: 'var(--son)' }, onclick: next }, 'Không ai đúng, câu tiếp')))
        : h('div', { class: 'hang-nut' },
            h('button', { class: 'btn primary', style: { background: 'var(--son)', color: 'var(--vang-nhat)', borderColor: 'var(--son)' }, onclick: function () { s.shown = true; LX.save(); redraw(); } }, 'Hiện đáp án'),
            startBtn,
            h('button', { class: 'btn ghost', style: { borderColor: 'var(--son)' }, onclick: next }, 'Bỏ qua câu này')));
    card.querySelectorAll('.chip').forEach(function (b) { b.style.color = 'var(--son)'; });

    el.append(h('div', { class: 'hai-cot' }, card, side));

    function startTimer() {
      clearInterval(timer);
      var left = c.seconds; startBtn.disabled = true;
      clock.style.setProperty('--p', 1); clock.textContent = left;
      timer = setInterval(function () {
        left--; clock.textContent = Math.max(0, left);
        clock.style.setProperty('--p', Math.max(0, left) / c.seconds);
        if (left <= 0) { clearInterval(timer); startBtn.disabled = false; LX.toast('Hết giờ'); }
      }, 1000);
    }
    function next() { s.pos++; s.shown = false; LX.save(); redraw(); }
    function award(p) {
      var amt = LX.withFloor(p, LX.drawAmount());
      s.right[p] = (s.right[p] || 0) + 1;
      s.money[p] = (s.money[p] || 0) + amt;
      LX.award(p, amt, ID, q[0]);
      next();
      LX.reveal({ player: p, amount: amt, title: 'Trả lời đúng' });
    }
    return function () { clearInterval(timer); };
  }

  function settings(apply) {
    var c = cfg();
    var ta = h('textarea', { id: 'dv-cau-nha', rows: '6', value: c.custom, placeholder: 'Ông bà cưới nhau năm nào? | 1975\nAi trong nhà hay ngủ nướng nhất? | Anh Tú' });
    var src = h('select', { id: 'dv-nguon', value: c.source },
      h('option', { value: 'tron' }, 'Trộn câu có sẵn và câu của nhà mình'),
      h('option', { value: 'chung' }, 'Chỉ câu có sẵn về Tết và đố mẹo'),
      h('option', { value: 'nha' }, 'Chỉ câu của nhà mình'));
    var sec = h('input', { id: 'dv-giay', type: 'number', min: '5', max: '120', value: String(c.seconds) });
    return h('div', { class: 'form' },
      h('label', { for: 'dv-cau-nha' }, 'Câu hỏi về gia đình, mỗi dòng một câu, dạng: Câu hỏi | Đáp án'), ta,
      h('label', { for: 'dv-nguon' }, 'Nguồn câu hỏi'), src,
      h('label', { for: 'dv-giay' }, 'Số giây đếm ngược'), sec,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', onclick: function () {
        LX.cfg.mod[ID] = { custom: ta.value, source: src.value, seconds: Math.max(5, Math.min(120, parseInt(sec.value, 10) || 20)) };
        LX.save(); apply();
        LX.toast('Đã áp dụng, có ' + parseCustom(ta.value).length + ' câu của nhà mình');
      } }, 'Áp dụng và xáo câu hỏi')));
  }

  LX.register({
    id: ID, seal: 'Đố', cat: 'tri-tue', name: 'Đố vui lì xì', minPlayers: 1,
    short: 'Câu hỏi về phong tục Tết, đố mẹo và câu hỏi riêng về gia đình. Ai trả lời đúng trước được mở bao.',
    tags: ['Khởi động', 'Chia đội được'],
    rules: [
      'Nhà cái đọc câu hỏi, có thể bấm đếm ngược.',
      'Ai trả lời đúng trước thì nhà cái bấm “Hiện đáp án” rồi bấm tên người đó để mở bao.',
      'Muốn chơi theo đội: đặt tên người chơi là “Đội trẻ”, “Đội lớn” ở Cài đặt.',
      'Thêm câu hỏi riêng của nhà mình ở mục Tuỳ chỉnh, dạng “Câu hỏi | Đáp án”.'
    ],
    init: init, render: render, settings: settings
  });
})();
