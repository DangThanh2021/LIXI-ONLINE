/* Module: Phong bao may mắn. 18 phong bao úp, 30% là lì xì, 70% là nhiệm vụ; mọi người lần lượt bốc đến hết. */
(function () {
  'use strict';
  var h = LX.h, ID = 'phong-bao', SO_BAO = 18, TI_LE_LI_XI = 0.3;
  var NHIEM_VU = [
    'Đưa điện thoại cho người bên trái đọc to tin nhắn gần nhất của bạn',
    'Mở thư viện ảnh, cả nhà chọn một tấm, bạn phải kể bối cảnh tấm đó',
    'Khai thật: năm qua bạn nói dối bố mẹ chuyện gì?',
    'Gọi điện cho người yêu cũ (hoặc crush) chúc Tết, bật loa ngoài',
    'Để người bên phải đăng một dòng trạng thái bất kỳ lên Facebook của bạn',
    'Roast người ngồi đối diện 30 giây, người đó không được cãi',
    'Chỉ ra người keo nhất phòng và nói lý do trước mặt họ',
    'Khai thật số tiền lì xì năm ngoái bạn đã “nộp lại” cho mẹ bao nhiêu',
    'Nhái giọng một người trong phòng nói câu cửa miệng của họ',
    'Đọc to lịch sử tìm kiếm Google gần nhất của bạn',
    'Nhảy sexy 15 giây theo nhạc cả nhà chọn',
    'Kể chuyện quê độ nhất năm của bạn, không được bỏ chi tiết',
    'Nói thật lương (hoặc điểm thi) năm nay, không được nói “cũng tạm”',
    'Gửi tin “Anh/em nhớ người ta quá” cho người thứ 5 trong danh bạ',
    'Để cả nhà vẽ lên mặt bằng son hoặc bút, giữ đến hết ván',
    'Khen bản thân 30 giây liên tục, không được cười',
    'Bị hỏi một câu bất kỳ và phải trả lời thật lòng',
    'Đổi ảnh đại diện thành ảnh xấu nhất cả nhà chọn, giữ 1 ngày',
    'Chọn một người trong phòng và tỏ tình cực sến trước mặt cả nhà',
    'Uống một ly nước pha nước mắm, chanh và đường do người bên trái pha'
  ];

  function init() {
    var soLiXi = Math.round(SO_BAO * TI_LE_LI_XI), tasks = LX.shuffle(NHIEM_VU), envs = [];
    for (var i = 0; i < SO_BAO; i++) {
      envs.push(i < soLiXi ? { tien: true, amount: LX.drawAmount() } : { tien: false, task: tasks[i % tasks.length] });
    }
    envs = LX.shuffle(envs);
    envs.forEach(function (e) { e.open = false; e.owner = null; e.shown = 0; });
    return { envs: envs, turn: 0, order: LX.seatOrder() };
  }

  function render(el, s, redraw) {
    var left = s.envs.filter(function (e) { return !e.open; }).length;
    var tienLeft = s.envs.filter(function (e) { return !e.open && e.tien; }).length;
    var cur = left ? s.order[s.turn % s.order.length] : null;

    el.append(
      h('div', { class: 'thanh-luot' },
        left ? LX.turnBar(cur, 'Đến lượt bốc') : h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, 'Đã mở hết phong bao')),
        h('span', { class: 'nho' }, left ? 'Còn ' + left + '/' + SO_BAO + ' bao · trong đó ' + tienLeft + ' bao lì xì' : 'Bấm “Chơi ván mới” để chia bao mới.')),
      h('div', { class: 'luoi-bao' }, s.envs.map(function (e) {
        if (e.open) {
          return h('div', { class: 'bao mo' },
            e.tien ? h('span', { class: 'bao-tien' }, LX.fmt(e.shown)) : h('span', { class: 'bao-nhan' }, 'Nhiệm vụ'),
            h('span', { class: 'bao-chu-nho' }, LX.name(e.owner)));
        }
        return h('button', { class: 'bao', 'aria-label': 'Phong bao chưa mở', onclick: function () { pick(e); } }, h('span', { class: 'bao-chu' }, 'Lộc'));
      })));

    function pick(e) {
      var p = cur;
      e.open = true; e.owner = p; s.turn++;
      if (e.tien) {
        e.shown = LX.withFloor(p, e.amount);
        LX.award(p, e.shown, ID, 'Phong bao may mắn');
        LX.save(); redraw();
        LX.reveal({ player: p, amount: e.shown, title: 'Trúng lì xì!' });
        return;
      }
      LX.save(); redraw();
      LX.modal({
        title: 'Nhiệm vụ cho ' + LX.name(p),
        body: h('div', { class: 'the-thu-thach' }, h('p', { class: 'thu-thach' }, e.task)),
        actions: [{ label: 'Đã làm xong', kind: 'primary' }]
      });
    }
  }

  LX.register({
    id: ID, seal: 'Bao', cat: 'li-xi', name: 'Phong bao may mắn', minPlayers: 1,
    short: '18 phong bao úp, bao thì có lì xì, bao thì là nhiệm vụ. Bốc trúng gì làm nấy.',
    tags: ['Cả nhà', 'May rủi'],
    rules: [
      'Có 18 phong bao: khoảng 30% là lì xì, 70% là nhiệm vụ, xáo ngẫu nhiên.',
      'Mọi người lần lượt bốc theo thứ tự ở Cài đặt, vòng đi vòng lại đến khi hết bao.',
      'Trúng lì xì thì nhận tiền rút theo tỉ lệ ở Cài đặt; trẻ em được nâng lên mức sàn.',
      'Trúng nhiệm vụ thì làm ngay cho cả nhà xem.'
    ],
    init: init, render: render
  });
})();
