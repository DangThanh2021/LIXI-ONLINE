/* Module: Đố vui ngày Tết (trắc nghiệm). Câu hỏi 3–4 lựa chọn, đồng hồ đếm ngược, giải thích đáp án, bảng kết quả cuối trò. */
(function () {
  'use strict';
  var h = LX.h, ID = 'do-vui-tn';
  // [câu hỏi, đáp án đúng, [đáp án sai], giải thích]
  var BANK = [
    ['Tết Nguyên Đán năm 2027 là năm con gì?', 'Con dê', ['Con ngựa', 'Con khỉ', 'Con rắn'], '2027 là năm Đinh Mùi, con giáp thứ tám là Mùi (dê).'],
    ['Ông Công ông Táo về trời vào ngày nào?', '23 tháng Chạp', ['30 tháng Chạp', 'Mùng 1 tháng Giêng', 'Rằm tháng Giêng'], 'Ngày 23 tháng Chạp, các gia đình cúng tiễn ông Táo về trời báo cáo việc nhà với Ngọc Hoàng.'],
    ['Theo tục lệ, ông Táo cưỡi con gì để về trời?', 'Cá chép', ['Ngựa', 'Hạc', 'Rồng'], 'Người ta thả cá chép sau lễ cúng; tích “cá chép hoá rồng” chở ông Táo lên trời.'],
    ['Sự tích bánh chưng, bánh giầy gắn với nhân vật nào?', 'Lang Liêu', ['Thánh Gióng', 'Sơn Tinh', 'Mai An Tiêm'], 'Lang Liêu, con vua Hùng, làm bánh chưng tượng trưng cho đất và bánh giầy tượng trưng cho trời để dâng vua cha.'],
    ['Lá nào thường dùng để gói bánh chưng?', 'Lá dong', ['Lá sen', 'Lá bàng', 'Lá lốt'], 'Lá dong cho bánh màu xanh đặc trưng và giữ được mùi thơm khi luộc lâu.'],
    ['“Mùng một Tết cha, mùng hai Tết mẹ, mùng ba Tết…” ai?', 'Thầy', ['Bạn', 'Ông bà', 'Hàng xóm'], 'Câu tục ngữ nhắc thứ tự đi chúc Tết: cha, mẹ rồi thầy dạy học, thể hiện đạo lý “tôn sư trọng đạo”.'],
    ['Hoa đặc trưng ngày Tết ở miền Nam là hoa gì?', 'Hoa mai vàng', ['Hoa đào', 'Hoa sen', 'Hoa ban'], 'Miền Nam chuộng mai vàng, miền Bắc chuộng đào hồng.'],
    ['Trong 12 con giáp của Việt Nam, con nào khác với lịch Trung Quốc?', 'Con mèo', ['Con trâu', 'Con dê', 'Con lợn'], 'Việt Nam có năm Mão là con mèo, Trung Quốc là con thỏ.'],
    ['Ngày vía Thần Tài là ngày nào?', 'Mùng 10 tháng Giêng', ['Mùng 3 tháng Giêng', 'Rằm tháng Giêng', '23 tháng Chạp'], 'Mùng 10 tháng Giêng âm lịch, nhiều người cúng Thần Tài và mua vàng lấy may.'],
    ['Người đầu tiên bước vào nhà sau giao thừa được gọi là gì?', 'Người xông đất', ['Người hái lộc', 'Người khai bút', 'Người mở hàng'], 'Tục xông đất: người hợp tuổi gia chủ bước vào nhà đầu tiên sẽ mang may mắn cả năm.'],
    ['Mâm ngũ quả miền Nam “cầu sung vừa đủ xài” KHÔNG có quả nào?', 'Cam', ['Mãng cầu', 'Dừa', 'Xoài'], 'Mãng cầu, sung, dừa, đu đủ, xoài đọc gần âm “cầu sung vừa đủ xài”.'],
    ['Cây nêu dựng trước nhà ngày Tết với ý nghĩa gì?', 'Xua đuổi tà ma', ['Báo hiệu nhà có tiệc', 'Treo đèn cho sáng', 'Đánh dấu ranh giới ruộng'], 'Theo tín ngưỡng dân gian, cây nêu đánh dấu đất của người, giúp xua đuổi ma quỷ trong dịp Tết.'],
    ['Bánh tét có hình dạng thế nào?', 'Hình trụ dài', ['Hình vuông', 'Hình tam giác', 'Hình tròn dẹt'], 'Bánh tét gói hình trụ, phổ biến ở miền Trung và miền Nam; khi ăn thì “tét” ra từng khoanh.'],
    ['Rằm tháng Giêng còn được gọi là Tết gì?', 'Tết Nguyên Tiêu', ['Tết Đoan Ngọ', 'Tết Hàn Thực', 'Tết Trung Thu'], 'Rằm tháng Giêng là Tết Nguyên Tiêu, đêm trăng tròn đầu tiên của năm mới.'],
    ['Câu tiếp theo của “Thịt mỡ, dưa hành, câu đối đỏ” là gì?', 'Cây nêu, tràng pháo, bánh chưng xanh', ['Mai vàng, đào thắm, rượu ngon say', 'Áo mới, lì xì, pháo hoa bay', 'Ông bà, cha mẹ, cháu con sum vầy'], 'Câu đối quen thuộc tả không khí Tết xưa ở miền Bắc.'],
    ['Đố mẹo: Tháng nào có 28 ngày?', 'Tháng nào cũng có', ['Tháng Hai', 'Tháng Chạp', 'Không tháng nào'], 'Tháng nào cũng có ít nhất 28 ngày; chỉ tháng Hai là có tối đa 28 hoặc 29 ngày.'],
    ['Đố mẹo: Con gì “càng to càng nhỏ”?', 'Con cua', ['Con kiến', 'Con voi', 'Con cá'], 'Chơi chữ: “càng” là cái càng cua. Cua càng to mà thân vẫn nhỏ.'],
    ['Tục khai bút đầu năm thường dành cho ai?', 'Người học hành, làm chữ nghĩa', ['Người đi biển', 'Người buôn bán', 'Người làm ruộng'], 'Khai bút là viết những chữ đầu tiên của năm mới, cầu học hành tấn tới, công việc hanh thông.']
  ];

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { custom: c.custom || '', source: c.source || 'tron', seconds: Math.min(60, Math.max(5, parseInt(c.seconds, 10) || 15)), n: Math.max(3, parseInt(c.n, 10) || 10) };
  }
  // Câu riêng: Câu hỏi | Đáp án đúng | Sai 1 | Sai 2 | Sai 3 | Giải thích. Cần ít nhất 2 đáp án sai; giải thích tuỳ chọn.
  function parseCustom(text) {
    return String(text || '').split('\n').map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); })
      .filter(function (p) { return p.length >= 4 && p[0] && p[1] && p[2] && p[3]; })
      .map(function (p) {
        var sai = p.slice(2, 5).filter(Boolean), giai = p.length > 5 ? p.slice(5).join(' | ') : '';
        return [p[0].slice(0, 200), p[1].slice(0, 80), sai.map(function (x) { return x.slice(0, 80); }), giai.slice(0, 300)];
      });
  }
  function boCau() {
    var c = cfg(), mine = parseCustom(c.custom);
    var qs = c.source === 'nha' && mine.length ? mine : c.source === 'chung' || !mine.length ? BANK : BANK.concat(mine);
    return LX.shuffle(qs).slice(0, Math.min(c.n, qs.length)).map(function (q) {
      var opts = LX.shuffle([q[1]].concat(q[2]));
      return { q: q[0], opts: opts, dung: opts.indexOf(q[1]), giai: q[3] };
    });
  }
  function init() { return { qs: boCau(), pos: 0, chon: null, con: 0, diem: {}, dung: {}, order: LX.players().length ? LX.seatOrder() : [-1] }; }
  function ten(i) { return i === -1 ? 'Bạn' : LX.name(i); }
  function diemCau(con) { return 100 + con * 10; }

  function render(el, s, redraw) {
    var c = cfg(), hen = [], tick = 0;
    if (!s.order || s.order.some(function (i) { return i !== -1 && !LX.players()[i]; })) { s.order = LX.players().length ? LX.seatOrder() : [-1]; }
    if (!s.qs.length) { el.append(h('p', null, 'Chưa có câu hỏi hợp lệ. Kiểm tra mục Tuỳ chỉnh.')); return; }
    if (s.pos >= s.qs.length) return ketThuc();

    var q = s.qs[s.pos], ai = s.order[s.pos % s.order.length], daTra = s.chon != null;
    var so = h('b', { class: 'tn-giay' }, daTra ? String(s.con) : String(c.seconds));
    var vach = h('div', { class: 'tn-vach' + (daTra ? ' dung' : ''), style: { animationDuration: c.seconds + 's' } });

    el.append(
      h('div', { class: 'thanh-luot' },
        h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Người trả lời'), h('strong', { class: 'luot-ten' }, ten(ai))),
        h('span', { class: 'nho' }, 'Câu ' + (s.pos + 1) + '/' + s.qs.length)),
      h('div', { class: 'tn' },
        h('div', { class: 'tn-chinh' },
          h('div', { class: 'tn-dong-ho', 'aria-label': 'Thời gian còn lại' }, so, vach),
          h('p', { class: 'tn-cau' }, q.q),
          h('div', { class: 'tn-dap', role: 'group', 'aria-label': 'Các đáp án' }, q.opts.map(function (o, k) {
            var cls = 'tn-o' + (daTra ? (k === q.dung ? ' dung' : k === s.chon ? ' sai' : ' mo') : '');
            return h('button', { class: cls, type: 'button', disabled: daTra, onclick: function () { tra(k); } }, h('span', { class: 'tn-chu' }, 'ABCD'[k]), h('span', null, o));
          })),
          daTra ? h('div', { class: 'tn-giai', 'aria-live': 'polite' },
            h('b', null, s.chon === q.dung ? 'Chính xác! +' + diemCau(s.con) + ' điểm' : s.chon === -1 ? 'Hết giờ! Đáp án: ' + q.opts[q.dung] : 'Chưa đúng. Đáp án: ' + q.opts[q.dung]),
            q.giai ? h('p', null, q.giai) : null,
            h('button', { class: 'btn primary', type: 'button', onclick: tiep }, s.pos + 1 < s.qs.length ? 'Câu tiếp theo' : 'Xem kết quả')) : null),
        h('div', { class: 'tn-phu' }, bang(false))));

    if (!daTra) {
      var het = Date.now() + c.seconds * 1000;
      tick = setInterval(function () {
        var con = Math.max(0, Math.ceil((het - Date.now()) / 1000));
        so.textContent = String(con);
        if (con <= 0) tra(-1);
      }, 250);
    }

    function tra(k) {
      if (s.chon != null) return;
      clearInterval(tick);
      s.con = k === -1 ? 0 : Math.max(0, Math.ceil((het - Date.now()) / 1000));
      s.chon = k;
      var t = ten(ai);
      if (s.diem[t] == null) { s.diem[t] = 0; s.dung[t] = 0; }
      if (k === q.dung) { s.diem[t] += diemCau(s.con); s.dung[t]++; }
      LX.save(); redraw();
    }
    function tiep() { s.pos++; s.chon = null; s.con = 0; LX.save(); redraw(); }
    function bang(cuoi) {
      var ds = Object.keys(s.diem).sort(function (a, b) { return s.diem[b] - s.diem[a] || s.dung[b] - s.dung[a]; });
      return h('div', { class: 'khoi-phu' }, h('h3', null, cuoi ? 'Bảng kết quả' : 'Điểm hiện tại'),
        ds.length ? h('table', { class: 'bang bang-gon' },
          h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, 'Người chơi'), h('th', { class: 'so' }, 'Đúng'), h('th', { class: 'so' }, 'Điểm'))),
          h('tbody', null, ds.map(function (k, i) { return h('tr', { class: i === 0 ? 'dau' : '' }, h('td', null, i + 1), h('td', null, k), h('td', { class: 'so' }, s.dung[k]), h('td', { class: 'so' }, s.diem[k])); })))
          : h('p', { class: 'nho' }, 'Trả lời đúng được 100 điểm, cộng 10 điểm cho mỗi giây còn dư.'));
    }
    function ketThuc() {
      var ds = Object.keys(s.diem).sort(function (a, b) { return s.diem[b] - s.diem[a]; });
      el.append(h('div', { class: 'tn-ket' },
        h('p', { class: 'eyebrow' }, 'Hết ' + s.qs.length + ' câu'),
        h('h2', { class: 'tn-vo-dich' }, ds.length && s.diem[ds[0]] > 0 ? ds[0] + ' dẫn đầu!' : 'Chưa ai ghi điểm'),
        bang(true),
        h('button', { class: 'btn primary lon', type: 'button', onclick: function () { var m = init(); Object.keys(m).forEach(function (k) { s[k] = m[k]; }); LX.save(); redraw(); } }, 'Chơi bộ câu mới')));
      if (ds.length && s.diem[ds[0]] > 0 && !s.daChuc) { s.daChuc = true; LX.save(); LX.confetti(); }
    }
    return function () { clearInterval(tick); hen.forEach(clearTimeout); };
  }

  function settings(newRound) {
    var c = cfg();
    var ta = h('textarea', { id: 'tn-cau-nha', rows: '5', value: c.custom, placeholder: 'Ông bà cưới năm nào? | 1975 | 1980 | 1972 | 1985 | Ông kể năm đó…' });
    var src = h('select', { id: 'tn-nguon', value: c.source }, h('option', { value: 'tron' }, 'Trộn câu chung và câu riêng'), h('option', { value: 'chung' }, 'Chỉ câu hỏi chung'), h('option', { value: 'nha' }, 'Chỉ câu riêng'));
    var sec = h('input', { id: 'tn-giay', type: 'number', min: '5', max: '60', value: String(c.seconds) });
    var n = h('input', { id: 'tn-so-cau', type: 'number', min: '3', max: '50', value: String(c.n) });
    return h('div', { class: 'form' },
      h('label', { for: 'tn-cau-nha' }, 'Câu hỏi riêng, mỗi dòng: Câu hỏi | Đáp án đúng | Sai 1 | Sai 2 | Sai 3 | Giải thích (cần ít nhất 2 đáp án sai; giải thích đặt ở cột thứ 6, sau đủ 3 ô sai)'), ta,
      h('label', { for: 'tn-nguon' }, 'Nguồn câu hỏi'), src,
      h('label', { for: 'tn-giay' }, 'Số giây mỗi câu (5–60)'), sec,
      h('label', { for: 'tn-so-cau' }, 'Số câu mỗi lượt chơi'), n,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', type: 'button', onclick: function () {
        var mine = parseCustom(ta.value), dong = ta.value.split('\n').filter(function (l) { return l.trim(); }).length;
        if (src.value === 'nha' && !mine.length) { LX.toast('Chưa có câu riêng hợp lệ, cần dạng: Câu | Đúng | Sai | Sai'); return; }
        LX.cfg.mod[ID] = { custom: ta.value, source: src.value, seconds: Math.min(60, Math.max(5, parseInt(sec.value, 10) || 15)), n: Math.min(50, Math.max(3, parseInt(n.value, 10) || 10)) };
        LX.save(); newRound();
        LX.toast(dong > mine.length ? 'Đã lưu. Bỏ qua ' + (dong - mine.length) + ' dòng sai định dạng' : 'Đã lưu, bắt đầu lượt chơi mới');
      } }, 'Lưu và chơi lại')));
  }

  LX.register({
    id: ID, seal: 'Hỏi', cat: 'tri-tue', featured: true, name: 'Đố vui ngày Tết', minPlayers: 0,
    short: 'Câu hỏi trắc nghiệm về phong tục Tết, văn hoá Việt và đố mẹo, có đồng hồ đếm ngược, giải thích và bảng kết quả.',
    tags: ['Trắc nghiệm', 'Kiến thức'],
    rules: [
      'Mỗi câu có 3–4 đáp án và đồng hồ đếm ngược (mặc định 15 giây). Có danh sách người chơi thì trả lời lần lượt theo thứ tự ở Cài đặt.',
      'Trả lời đúng được 100 điểm, cộng 10 điểm cho mỗi giây còn dư. Sai hoặc hết giờ không được điểm.',
      'Sau mỗi câu hiện đáp án đúng và lời giải thích.',
      'Thêm câu hỏi riêng của nhà mình ở mục Tuỳ chỉnh. Trò này không phát lì xì; muốn có lì xì hãy chơi “Đố vui lì xì”.'
    ],
    init: init, render: render, settings: settings
  });

  console.assert(BANK.every(function (q) { return q[2].indexOf(q[1]) < 0 && q[2].length >= 2; }) &&
    parseCustom('A | B | C | D\nhỏng | x').length === 1 && parseCustom('A | B | C | D | E | F | G')[0][3] === 'F | G' && diemCau(5) === 150, 'do-vui-tn: dữ liệu lỗi');
})();
