/* Module: Vòng quay trí tuệ. Bánh xe 3 vòng quay lần lượt: người chơi → thử thách → (trả lời đúng mới được quay) lì xì. */
(function () {
  'use strict';
  var h = LX.h, ID = 'tri-tue', TAU = Math.PI * 2, GIAY = 20;

  var THU_THACH = [
    { k: 'thuong', label: 'Bình thường', note: 'Trả lời bình thường, được dùng gợi ý.' },
    { k: 'nhanh', label: 'Hỏi nhanh', note: 'Chỉ có ' + GIAY + ' giây để trả lời.' },
    { k: 'kgy', label: 'Không gợi ý', note: 'Không được dùng gợi ý.' },
    { k: 'x2', label: 'Nhân đôi', note: 'Trả lời đúng thì lì xì nhân đôi.' },
    { k: 'tro-giup', label: 'Trợ giúp', note: 'Được hỏi ý một người khác trước khi chọn.' },
    { k: '5050', label: '50:50', note: 'Bỏ bớt hai đáp án sai.' }
  ];

  // [lĩnh vực, câu hỏi, [đáp án đúng, sai, sai, sai], gợi ý]; đáp án được xáo khi hỏi
  var BANK = [
    ['Vật lý', 'Ở áp suất thường, nước sôi ở bao nhiêu độ C?', ['100 °C', '90 °C', '120 °C', '80 °C'], 'Một con số tròn trăm.'],
    ['Vật lý', 'Vì sao ta thấy tia chớp trước khi nghe tiếng sấm?', ['Ánh sáng đi nhanh hơn âm thanh', 'Mắt nhạy hơn tai', 'Sấm phát ra sau chớp vài giây', 'Gió thổi âm thanh đi chậm lại'], 'So sánh tốc độ của hai thứ truyền tới mắt và tai.'],
    ['Vật lý', 'Đơn vị đo lực là gì?', ['Newton', 'Watt', 'Joule', 'Pascal'], 'Tên nhà khoa học gắn với chuyện quả táo rơi.'],
    ['Vật lý', 'Cầu vồng thường được kể là có mấy màu?', ['7', '5', '6', '9'], 'Bằng số ngày trong một tuần.'],
    ['Hoá học', 'Ký hiệu hoá học của vàng là gì?', ['Au', 'Ag', 'Fe', 'Go'], 'Lấy từ chữ Latin “aurum”.'],
    ['Hoá học', 'Cây xanh hấp thụ khí nào khi quang hợp?', ['CO₂', 'O₂', 'N₂', 'H₂'], 'Chính là khí con người thở ra.'],
    ['Hoá học', 'Công thức hoá học của nước là gì?', ['H₂O', 'CO₂', 'NaCl', 'O₃'], 'Hai nguyên tử hydro, một nguyên tử oxy.'],
    ['Sinh học', 'Cơ quan nào bơm máu đi khắp cơ thể?', ['Tim', 'Phổi', 'Gan', 'Thận'], 'Hình dáng hay được vẽ trên thiệp tình yêu.'],
    ['Sinh học', 'Con vật nào sau đây là động vật có vú?', ['Cá voi', 'Cá mập', 'Rùa biển', 'Chim cánh cụt'], 'Con vật lớn nhất thế giới, sống dưới biển, nuôi con bằng sữa.'],
    ['Sinh học', 'Con vật nào có thể đổi màu da để ngụy trang?', ['Tắc kè hoa', 'Rắn', 'Ếch', 'Cá sấu'], 'Tên của nó có chữ “hoa”.'],
    ['Sinh học', 'Cây hút nước chủ yếu qua bộ phận nào?', ['Rễ', 'Lá', 'Hoa', 'Quả'], 'Bộ phận nằm dưới đất.'],
    ['Y học', 'Người trưởng thành có khoảng bao nhiêu chiếc xương?', ['206', '300', '186', '250'], 'Hơn 200 một chút.'],
    ['Y học', 'Nhóm máu nào được gọi là “người cho phổ thông”?', ['O', 'A', 'B', 'AB'], 'Trông giống số 0.'],
    ['Y học', 'Tắm nắng buổi sáng giúp cơ thể tạo ra vitamin nào?', ['Vitamin D', 'Vitamin C', 'Vitamin A', 'Vitamin B12'], 'Vitamin giúp xương chắc khoẻ, chữ cái thứ tư.'],
    ['Y học', 'Nên rửa tay bằng xà phòng ít nhất bao nhiêu giây?', ['20 giây', '3 giây', '5 giây', '2 phút'], 'Bằng thời gian hát hai lần bài “Happy Birthday”.'],
    ['Thiên văn', 'Hành tinh nào gần Mặt Trời nhất?', ['Sao Thuỷ', 'Sao Kim', 'Trái Đất', 'Sao Hoả'], 'Chữ đầu có nghĩa là “nước”.'],
    ['Thiên văn', 'Hành tinh lớn nhất Hệ Mặt Trời là?', ['Sao Mộc', 'Sao Thổ', 'Sao Hải Vương', 'Trái Đất'], 'Tên có chữ nghĩa là “gỗ”.'],
    ['Thiên văn', 'Mặt Trăng quay hết một vòng quanh Trái Đất mất khoảng bao lâu?', ['Khoảng 1 tháng', '1 ngày', '1 tuần', '1 năm'], 'Lịch âm tính theo chu kỳ này.'],
    ['Thiên văn', 'Ai là người đầu tiên đặt chân lên Mặt Trăng?', ['Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'Phạm Tuân'], 'Năm 1969, tàu Apollo 11, người Mỹ.'],
    ['Toán', '7 × 8 bằng bao nhiêu?', ['56', '54', '64', '48'], 'Đọc liền: 5, 6 = 7 × 8.'],
    ['Toán', 'Tổng ba góc trong một tam giác là bao nhiêu độ?', ['180°', '360°', '90°', '270°'], 'Bằng một nửa vòng tròn.'],
    ['Toán', 'Số nguyên tố nhỏ nhất là số nào?', ['2', '1', '3', '0'], 'Nó là số chẵn duy nhất là số nguyên tố.'],
    ['Toán', '15% của 200 là bao nhiêu?', ['30', '15', '20', '35'], '10% của 200 là 20, 5% là 10.'],
    ['Toán', 'Số tiếp theo của dãy 2, 4, 8, 16, … là?', ['32', '24', '20', '18'], 'Mỗi số gấp đôi số trước.'],
    ['Logic', '2 con mèo bắt 2 con chuột trong 2 phút. Vậy 100 con mèo bắt 100 con chuột mất bao lâu?', ['2 phút', '100 phút', '50 phút', '1 phút'], 'Mỗi con mèo bắt một con chuột trong bao lâu?'],
    ['Logic', 'Bố của Nam có 3 người con: Tý, Sửu và ai?', ['Nam', 'Dần', 'Mão', 'Không biết được'], 'Đọc lại câu hỏi thật chậm.'],
    ['Địa lý', 'Đỉnh núi cao nhất Việt Nam là?', ['Fansipan', 'Pu Ta Leng', 'Bạch Mã', 'Lang Biang'], 'Được gọi là “nóc nhà Đông Dương”.'],
    ['Địa lý', 'Thủ đô của Nhật Bản là?', ['Tokyo', 'Osaka', 'Kyoto', 'Seoul'], 'Nơi tổ chức Olympic 2020 (diễn ra năm 2021).'],
    ['Địa lý', 'Đại dương lớn nhất thế giới là?', ['Thái Bình Dương', 'Đại Tây Dương', 'Ấn Độ Dương', 'Bắc Băng Dương'], 'Tên có nghĩa là “yên bình”.'],
    ['Địa lý', 'Sa mạc nóng lớn nhất thế giới là?', ['Sahara', 'Gobi', 'Kalahari', 'Atacama'], 'Nằm ở châu Phi.'],
    ['Địa lý', 'Vịnh Hạ Long thuộc tỉnh nào?', ['Quảng Ninh', 'Hải Phòng', 'Thanh Hoá', 'Ninh Bình'], 'Tỉnh có cửa khẩu Móng Cái.'],
    ['Địa lý', 'Quốc gia đông dân nhất thế giới hiện nay là?', ['Ấn Độ', 'Trung Quốc', 'Mỹ', 'Indonesia'], 'Vượt nước láng giềng từ năm 2023, có sông Hằng.'],
    ['Lịch sử', 'Chiến thắng Điện Biên Phủ diễn ra năm nào?', ['1954', '1945', '1975', '1968'], 'Chín năm sau Cách mạng tháng Tám.'],
    ['Lịch sử', 'Ai ban Chiếu dời đô về Thăng Long năm 1010?', ['Lý Công Uẩn', 'Lê Lợi', 'Trần Hưng Đạo', 'Quang Trung'], 'Vị vua mở đầu nhà Lý.'],
    ['Lịch sử', 'Hai Bà Trưng khởi nghĩa chống quân xâm lược nào?', ['Nhà Hán', 'Nhà Minh', 'Nhà Thanh', 'Nhà Nguyên'], 'Triều đại có tên giống “Hán tự”.'],
    ['Lịch sử', 'Văn Miếu – Quốc Tử Giám được xem là gì?', ['Trường đại học đầu tiên của Việt Nam', 'Ngôi chùa lớn nhất', 'Cung điện của vua', 'Bảo tàng quân đội'], 'Nơi có bia tiến sĩ đặt trên lưng rùa.'],
    ['Công nghệ', '“AI” là viết tắt của cụm từ nào?', ['Artificial Intelligence – trí tuệ nhân tạo', 'Advanced Internet – Internet nâng cao', 'Auto Install – tự cài đặt', 'Apple Inside – chip Apple'], 'Chính là thứ đang trả lời chat với bạn.'],
    ['Công nghệ', 'Ai là đồng sáng lập Microsoft?', ['Bill Gates', 'Steve Jobs', 'Mark Zuckerberg', 'Elon Musk'], 'Từng nhiều năm là người giàu nhất thế giới, làm từ thiện rất nhiều.'],
    ['Công nghệ', 'Theo quy ước nhị phân, 1 KB bằng bao nhiêu byte?', ['1024', '1000', '512', '2048'], 'Là 2 mũ 10.'],
    ['Công nghệ', 'HTML dùng để làm gì?', ['Tạo cấu trúc trang web', 'Diệt virus', 'Nén file', 'Quản lý pin điện thoại'], 'Trang bạn đang xem cũng viết bằng nó.'],
    ['Công nghệ', 'Phím tắt Ctrl + Z thường dùng để làm gì?', ['Hoàn tác thao tác vừa làm', 'Sao chép', 'Dán', 'Lưu file'], 'Cứu tinh khi lỡ tay xoá nhầm.'],
    ['Công nghệ', '“www” trong địa chỉ trang web là viết tắt của?', ['World Wide Web', 'World Web Wifi', 'Wide Wireless Web', 'Web Window Work'], 'Mạng lưới toàn cầu, chữ đầu là “thế giới”.'],
    ['Kinh tế', 'Đồng tiền chung của nhiều nước châu Âu tên là gì?', ['Euro', 'Đô la', 'Bảng Anh', 'Yên'], 'Tên gần giống chữ “châu Âu” trong tiếng Anh.'],
    ['Kinh tế', 'Lạm phát nghĩa là gì?', ['Giá cả chung tăng, tiền mất giá', 'Giá cả giảm mạnh', 'Lương tăng gấp đôi', 'Ngân hàng đóng cửa'], 'Cùng một tờ tiền nhưng mua được ít đồ hơn.'],
    ['Kinh tế', '“Lãi kép” là gì?', ['Lãi tính trên cả tiền gốc và tiền lãi cũ', 'Lãi trả hai lần mỗi năm', 'Lãi của hai ngân hàng cộng lại', 'Lãi không phải đóng thuế'], 'Lãi mẹ đẻ lãi con.'],
    ['Tài chính', 'Gửi tiết kiệm 10 triệu với lãi suất 6%/năm, sau 1 năm được bao nhiêu tiền lãi?', ['600.000 đ', '60.000 đ', '6.000.000 đ', '1.000.000 đ'], '1% của 10 triệu là 100.000 đ.'],
    ['Ngôn ngữ', '“Cảm ơn” trong tiếng Nhật nói thế nào?', ['Arigatou', 'Kamsahamnida', 'Xièxie', 'Merci'], 'Câu hay nghe trong phim hoạt hình Nhật.'],
    ['Ngôn ngữ', 'Từ nào viết đúng chính tả?', ['Sắp xếp', 'Sắp sếp', 'Xắp xếp', 'Xắp sếp'], 'Chữ đầu “s”, chữ sau “x”.'],
    ['Ngôn ngữ', 'Bảng chữ cái tiếng Việt có bao nhiêu chữ cái?', ['29', '26', '24', '33'], 'Nhiều hơn tiếng Anh 3 chữ.'],
    ['Văn học', 'Ai là tác giả “Truyện Kiều”?', ['Nguyễn Du', 'Nguyễn Trãi', 'Hồ Xuân Hương', 'Nguyễn Đình Chiểu'], 'Đại thi hào, quê Hà Tĩnh.'],
    ['Văn học', '“Dế Mèn phiêu lưu ký” là tác phẩm của ai?', ['Tô Hoài', 'Nam Cao', 'Kim Lân', 'Nguyễn Nhật Ánh'], 'Tên tác giả có chữ “Hoài”.'],
    ['Văn học', 'Harry Potter học ở trường phù thuỷ nào?', ['Hogwarts', 'Narnia', 'Oxford', 'Durmstrang'], 'Có bốn nhà: Gryffindor, Slytherin, …'],
    ['Nghệ thuật', 'Ai vẽ bức tranh Mona Lisa?', ['Leonardo da Vinci', 'Pablo Picasso', 'Vincent van Gogh', 'Michelangelo'], 'Danh hoạ người Ý, cũng là nhà phát minh.'],
    ['Âm nhạc', 'Đàn piano tiêu chuẩn có bao nhiêu phím?', ['88', '52', '100', '64'], 'Hai số giống nhau.'],
    ['Âm nhạc', 'Ai là tác giả bài “Tiến quân ca”?', ['Văn Cao', 'Trịnh Công Sơn', 'Phạm Tuyên', 'Hoàng Vân'], 'Nhạc sĩ cũng là hoạ sĩ, nhà thơ; tên có chữ “Cao”.'],
    ['Thể thao', 'Mỗi đội bóng đá có bao nhiêu cầu thủ trên sân?', ['11', '10', '9', '12'], 'Hai chữ số giống nhau.'],
    ['Thể thao', 'Thế vận hội Olympic mùa hè tổ chức mấy năm một lần?', ['4 năm', '2 năm', '3 năm', '5 năm'], 'Giống chu kỳ World Cup.'],
    ['Thể thao', 'Ai giành huy chương vàng Olympic đầu tiên cho Việt Nam?', ['Hoàng Xuân Vinh', 'Trần Hiếu Ngân', 'Nguyễn Thị Ánh Viên', 'Thạch Kim Tuấn'], 'Môn bắn súng, Olympic Rio 2016.'],
    ['Ẩm thực', 'Sushi là món ăn nổi tiếng của nước nào?', ['Nhật Bản', 'Hàn Quốc', 'Thái Lan', 'Trung Quốc'], 'Đất nước mặt trời mọc.'],
    ['Môi trường', 'Loại rác nào phân huỷ lâu nhất?', ['Chai thuỷ tinh', 'Vỏ chuối', 'Giấy báo', 'Lõi táo'], 'Làm từ cát nung chảy, gần như không phân huỷ.'],
    ['Pháp luật', 'Ở Việt Nam, đủ bao nhiêu tuổi mới được thi bằng lái xe máy hạng A1?', ['18 tuổi', '16 tuổi', '20 tuổi', '15 tuổi'], 'Cũng là tuổi được đi bầu cử.']
  ];

  function shortMoney(n) {
    if (n >= 1000000) return (n / 1000000).toLocaleString('vi-VN') + ' tr';
    if (n >= 1000) return (n / 1000).toLocaleString('vi-VN') + 'k';
    return String(n);
  }

  function init() {
    var t = LX.tiers(), tw = t.reduce(function (s, x) { return s + x.weight; }, 0), money = [];
    t.forEach(function (x) { for (var i = Math.max(1, Math.round(x.weight / tw * 10)); i > 0; i--) money.push(x.amount); });
    if (!money.length) money.push(0);
    return {
      money: LX.shuffle(money), rot: [0, 0, 0], stage: 0,
      qs: LX.shuffle(BANK.map(function (_, i) { return i; })), pos: 0, last: null
    };
  }

  // Bánh xe: vòng 0 tên người chơi (trong), vòng 1 thử thách, vòng 2 lì xì (ngoài). Vòng không đến lượt quay bị làm tối.
  function drawWheel(cv, rings, rot, active) {
    var size = cv.clientWidth; if (!size) return;
    var dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(size * dpr)) { cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr); }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var R = size / 2, e = [R * 0.17, R * 0.45, R * 0.71, R - 14];
    ctx.clearRect(0, 0, size, size);
    ctx.save(); ctx.translate(R, R);
    ctx.beginPath(); ctx.arc(0, 0, R - 2, 0, TAU); ctx.fillStyle = '#f3c24f'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R - 12, 0, TAU); ctx.fillStyle = '#5c0a0e'; ctx.fill();
    rings.forEach(function (segs, k) {
      var n = segs.length, a = TAU / n, r0 = e[k], r1 = e[k + 1];
      ctx.save(); ctx.rotate(rot[k]);
      segs.forEach(function (sg, i) {
        var st = -Math.PI / 2 + i * a - a / 2;
        ctx.beginPath(); ctx.arc(0, 0, r1, st, st + a); ctx.arc(0, 0, r0, st + a, st, true); ctx.closePath();
        ctx.fillStyle = sg.fill[i % 2]; ctx.fill();
        ctx.strokeStyle = '#f3c24f'; ctx.lineWidth = 1.5; ctx.stroke();
        // Ô rộng theo chiều vòng tròn thì viết chữ dọc theo vòng, ô hẹp thì viết theo bán kính
        var mid = (r0 + r1) / 2, arc = mid * a, tang = arc > r1 - r0;
        var maxW = tang ? arc * 0.86 : r1 - r0 - 12, fs = Math.min(18, tang ? (r1 - r0) * 0.3 : arc * 0.5), txt = sg.label;
        ctx.save(); ctx.rotate(-Math.PI / 2 + i * a);
        if (tang) { ctx.translate(mid, 0); ctx.rotate(Math.PI / 2); }
        ctx.font = '800 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
        while (ctx.measureText(txt).width > maxW && fs > 10) { fs--; ctx.font = '800 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif'; }
        while (ctx.measureText(txt).width > maxW && txt.length > 2) txt = txt.slice(0, -2) + '…';
        ctx.fillStyle = sg.ink; ctx.textAlign = tang ? 'center' : 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, tang ? 0 : r1 - 6, 0);
        ctx.restore();
      });
      ctx.restore();
      if (active !== k) { ctx.beginPath(); ctx.arc(0, 0, r1, 0, TAU); ctx.arc(0, 0, r0, TAU, 0, true); ctx.fillStyle = 'rgba(20,0,3,.42)'; ctx.fill(); }
    });
    ctx.beginPath(); ctx.arc(0, 0, e[0], 0, TAU); ctx.fillStyle = '#f3c24f'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#8c1217'; ctx.stroke();
    ctx.fillStyle = '#8c1217'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = (R * 0.1) + 'px Pattaya, cursive';
    ctx.fillText('Trí', 0, 1);
    ctx.restore();
  }

  function render(el, s, redraw) {
    var P = LX.players(), raf = 0, timer = null, spinning = false;
    var maxAmt = LX.maxTier();
    var rings = [
      P.map(function (p, i) { return { label: p.name, fill: ['#2f7a4a', '#24603a'], ink: '#ffe3a1', i: i }; }),
      THU_THACH.map(function (c) { return { label: c.label, fill: ['#fff4dc', '#f1ddb0'], ink: '#3b0b0d' }; }),
      s.money.map(function (m) { return m === maxAmt ? { label: shortMoney(m), fill: ['#ffe3a1', '#ffe3a1'], ink: '#8c1217' } : { label: shortMoney(m), fill: ['#c41f28', '#8c1217'], ink: '#ffe3a1' }; })
    ];
    var ACTIVE = [0, 1, null, 2, 0], NHAN = ['Quay vòng 1: chọn người chơi', 'Quay vòng 2: chọn thử thách', 'Trả lời câu hỏi bên cạnh', 'Quay vòng 3: nhận lì xì', 'Lượt mới: quay vòng 1'];
    var ch = s.ch != null ? THU_THACH[s.ch] : null;
    var cv = h('canvas', { class: 'banh-xe', role: 'img', 'aria-label': 'Bánh xe ba vòng: người chơi, thử thách, lì xì' });
    var btn = h('button', { class: 'btn primary lon', disabled: s.stage === 2, onclick: spin }, NHAN[s.stage]);

    el.append(
      h('div', { class: 'thanh-luot' },
        s.p != null && s.stage < 4 ? LX.turnBar(s.p, 'Người chơi') : h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, 'Vòng quay trí tuệ')),
        h('span', { class: 'nho' }, s.last || 'Quay lần lượt từng vòng, từ trong ra ngoài.')),
      h('div', { class: 'tri-tue' },
        h('div', { class: 'tri-tue-vong' }, h('div', { class: 'vong' }, h('div', { class: 'kim', 'aria-hidden': 'true' }), cv), btn),
        panel()));

    var paint = function () { drawWheel(cv, rings, s.rot, ACTIVE[s.stage]); };
    raf = requestAnimationFrame(paint);
    var onResize = function () { cv.width = 0; paint(); };
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!spinning) paint(); });

    function panel() {
      if (s.stage < 2) {
        return h('div', { class: 'cau-hoi' },
          h('p', { class: 'cau-so' }, s.stage === 0 ? 'Bước 1/3' : 'Bước 2/3'),
          h('p', { class: 'cau-text' }, s.stage === 0 ? 'Quay vòng trong cùng để chọn người trả lời.' : LX.name(s.p) + ' trả lời. Quay vòng giữa để chọn thử thách.'),
          h('ul', { class: 'tt-luat' }, THU_THACH.map(function (c) { return h('li', null, h('b', null, c.label), ': ' + c.note); })));
      }
      var q = BANK[s.q], done = s.chosen != null;
      var hint = h('p', { class: 'goi-y', hidden: !s.hint }, 'Gợi ý: ' + q[3]);
      var hintBtn = !done && ch.k !== 'kgy' && !s.hint ? h('button', { class: 'btn ghost', onclick: function () { s.hint = true; LX.save(); hint.hidden = false; hintBtn.remove(); } }, 'Bí quá, xem gợi ý') : null;
      var clock = ch.k === 'nhanh' && !done ? h('div', { class: 'dong-ho', 'aria-label': 'Đồng hồ đếm ngược' }, String(GIAY)) : null;
      if (clock) startTimer(clock);
      return h('div', { class: 'cau-hoi' },
        h('div', { class: 'hang-cau' },
          h('div', { class: 'tt-the' }, h('span', null, q[0]), h('span', null, ch.label), s.amt ? h('span', null, LX.fmt(s.amt)) : null),
          clock),
        h('p', { class: 'cau-text' }, q[1]),
        h('div', { class: 'dap-an-ds' }, s.opts.map(function (o, j) {
          var cls = s.removed.indexOf(j) >= 0 ? 'bo' : done && o === 0 ? 'dung' : done && j === s.chosen ? 'sai' : '';
          return h('button', { class: cls, disabled: done || cls === 'bo', onclick: function () { answer(j); } }, 'ABCD'[j] + '. ' + q[2][o]);
        })),
        hint, hintBtn ? h('div', { class: 'hang-nut' }, hintBtn) : null,
        !done ? (ch.k === 'tro-giup' ? h('p', { class: 'nho' }, 'Được hỏi ý một người khác trước khi chọn.') : null)
              : h('p', { class: 'tt-ketqua ' + (s.ok ? 'ok' : 'fail') }, s.ok ? (s.stage === 3 ? 'Chính xác! Quay vòng 3 để nhận lì xì.' : 'Chính xác!') : 'Tiếc quá! Đáp án đúng: ' + q[2][0]));
    }

    function startTimer(clock) {
      var left = GIAY;
      timer = setInterval(function () {
        left--; clock.textContent = Math.max(0, left);
        clock.style.setProperty('--p', Math.max(0, left) / GIAY);
        if (left <= 0) { clearInterval(timer); LX.toast('Hết giờ'); answer(-1); }
      }, 1000);
    }

    function answer(j) {
      if (s.chosen != null) return;
      clearInterval(timer);
      s.chosen = j; s.ok = j >= 0 && s.opts[j] === 0;
      s.stage = s.ok ? 3 : 4;
      s.last = LX.name(s.p) + (s.ok ? ' trả lời đúng, được quay lì xì.' : j < 0 ? ' hết giờ, mất lượt.' : ' trả lời sai, mất lượt.');
      LX.save(); redraw();
    }

    function spin() {
      if (spinning || s.stage === 2) return;
      if (s.stage === 4) { s.stage = 0; s.p = s.ch = s.q = s.amt = null; s.chosen = null; }
      var k = ACTIVE[s.stage], n = rings[k].length, a = TAU / n, i = LX.rint(n);
      if (k === 2) {
        var fx = LX.fixedMoney(s.p), hit = [];
        s.money.forEach(function (m, x) { if (m === fx) hit.push(x); });
        if (fx && hit.length) i = hit[LX.rint(hit.length)];
      }
      spinning = true; btn.disabled = true;
      var dir = k === 1 ? -1 : 1, from = s.rot[k], base = from + dir * 5 * TAU;
      var target = -i * a + (Math.random() - 0.5) * a * 0.6;
      var to = base + dir * ((((target - base) * dir) % TAU) + TAU) % TAU;
      var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { /* bỏ qua */ }
      var dur = reduce ? 400 : 3600, t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - p, 4);
        s.rot[k] = from + (to - from) * ease;
        drawWheel(cv, rings, s.rot, k);
        if (p < 1) { raf = requestAnimationFrame(step); return; }
        s.rot[k] = to % TAU; spinning = false;
        land(k, i);
      })(t0);
    }

    function land(k, i) {
      if (k === 0) { s.p = i; s.stage = 1; s.last = 'Vòng 1 chọn ' + LX.name(i) + '.'; }
      else if (k === 1) {
        s.ch = i; s.stage = 2; s.hint = false; s.chosen = null; s.amt = null;
        s.q = s.qs[s.pos++ % s.qs.length];
        s.opts = LX.shuffle([0, 1, 2, 3]);
        s.removed = THU_THACH[i].k === '5050' ? LX.shuffle([0, 1, 2, 3].filter(function (j) { return s.opts[j] !== 0; })).slice(0, 2) : [];
        s.last = 'Thử thách: ' + THU_THACH[i].label + '. ' + THU_THACH[i].note;
      } else {
        var x2 = THU_THACH[s.ch].k === 'x2';
        var amt = LX.withFloor(s.p, s.money[i] * (x2 ? 2 : 1));
        s.amt = amt; s.stage = 4;
        s.last = LX.name(s.p) + ' nhận ' + LX.fmt(amt) + (x2 ? ' (nhân đôi).' : '.');
        LX.award(s.p, amt, ID, BANK[s.q][0] + (x2 ? ', nhân đôi' : ''));
        LX.save(); redraw();
        LX.reveal({ player: s.p, amount: amt, title: x2 ? 'Trả lời đúng, lì xì nhân đôi' : 'Trả lời đúng' });
        return;
      }
      LX.save(); redraw();
    }

    return function () { cancelAnimationFrame(raf); clearInterval(timer); window.removeEventListener('resize', onResize); };
  }

  LX.register({
    id: ID, seal: 'Trí', cat: 'tri-tue', name: 'Vòng quay trí tuệ', minPlayers: 1,
    short: 'Bánh xe ba vòng: quay chọn người, quay chọn thử thách, trả lời đúng câu hỏi mới được quay vòng lì xì.',
    tags: ['Chiếu lên TV', 'Kiến thức'],
    rules: [
      'Vòng 1 (trong cùng) chọn ngẫu nhiên người trả lời.',
      'Vòng 2 (giữa) chọn thử thách: hỏi nhanh, không gợi ý, nhân đôi, trợ giúp, 50:50 hoặc bình thường.',
      'Câu hỏi trắc nghiệm hiện bên phải, thuộc nhiều lĩnh vực; bí thì bấm xem gợi ý (trừ thử thách “Không gợi ý”).',
      'Trả lời đúng mới được quay vòng 3 (ngoài cùng) để nhận lì xì; sai hoặc hết giờ thì mất lượt.',
      'Số ô mỗi mệnh giá theo tỉ lệ ở Cài đặt; trẻ em được nâng lên mức sàn.'
    ],
    init: init, render: render
  });
})();
