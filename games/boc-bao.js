/* Module 1: Bốc bao thử thách */
(function () {
  'use strict';
  var h = LX.h, ID = 'boc-bao';
  var DEFAULT_CHALLENGES = [
    'Hát một đoạn bài hát về mùa xuân',
    'Chúc Tết cả nhà bằng hai câu thơ lục bát tự nghĩ',
    'Kể một chuyện xấu hổ nhất năm vừa rồi',
    'Nói “Chúc mừng năm mới” bằng ba thứ tiếng',
    'Bắt chước dáng đi của một người trong phòng, cả nhà đoán là ai',
    'Khen người ngồi bên trái ba câu, không được trùng ý',
    'Nhảy một điệu bất kỳ trong 15 giây',
    'Kể tên 8 loại bánh, mứt ngày Tết trong 20 giây',
    'Nói một điều ước thật lòng cho năm mới',
    'Đọc nhanh ba lần: “Nồi đồng nấu ốc, nồi đất nấu ếch”',
    'Kể tên đủ 12 con giáp theo thứ tự',
    'Giữ mặt nghiêm 30 giây trong khi cả nhà chọc cười',
    'Tạo dáng chụp ảnh Tết cùng người lớn tuổi nhất phòng',
    'Kể lại một kỷ niệm Tết hồi nhỏ',
    'Đọc một câu ca dao hoặc tục ngữ về Tết, mùa xuân',
    'Ôm người ngồi bên phải và nói một lời cảm ơn',
    'Làm động tác con dê trong 10 giây để đón năm Đinh Mùi',
    'Dạy cả nhà một từ mới bạn học được trong năm qua',
    'Đoán giá một món đồ trong nhà, sai không quá 20%',
    'Chúc Tết ông bà bằng một câu có đủ chữ “an”, “khang”, “lộc”'
  ];

  function cfg() {
    var c = LX.cfg.mod[ID] || {};
    return { challenges: c.challenges && c.challenges.length ? c.challenges : DEFAULT_CHALLENGES, extra: c.extra != null ? c.extra : 2 };
  }

  function init() {
    var c = cfg();
    var n = LX.players().length + c.extra;
    var chs = LX.shuffle(c.challenges);
    var envs = [];
    for (var i = 0; i < n; i++) envs.push({ id: i, amount: LX.drawAmount(), challenge: chs[i % chs.length], open: false, owner: null, shown: 0 });
    return { envs: envs, turn: 0, swapped: {}, order: LX.shuffle(LX.players().map(function (_, i) { return i; })) };
  }

  function render(el, s, redraw) {
    var P = LX.players();
    var finished = s.turn >= P.length;
    var cur = finished ? null : s.order[s.turn];

    el.append(
      h('div', { class: 'thanh-luot' },
        finished ? h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, 'Cả nhà đã bốc xong'))
                 : LX.turnBar(cur, 'Đến lượt bốc'),
        h('span', { class: 'nho' }, finished ? 'Bấm “Chơi ván mới” để chia bao mới.' : 'Đã mở ' + s.turn + '/' + P.length + ' bao · Bao dư: ' + (s.envs.length - P.length))),
      h('div', { class: 'luoi-bao' }, s.envs.map(function (e) {
        if (e.open) {
          return h('div', { class: 'bao mo' },
            h('span', { class: 'bao-tien' }, LX.fmt(e.shown)),
            h('span', { class: 'bao-chu-nho' }, LX.name(e.owner)));
        }
        return h('button', { class: 'bao', disabled: finished, 'aria-label': 'Bao lì xì chưa mở', onclick: function () { pick(e); } },
          h('span', { class: 'bao-chu' }, 'Lộc'));
      })));

    function pick(e) {
      var p = cur;
      var canSwap = !s.swapped[p];
      LX.modal({
        title: 'Thử thách cho ' + LX.name(p),
        body: h('div', { class: 'the-thu-thach' },
          h('p', { class: 'thu-thach' }, e.challenge),
          h('p', { class: 'nho' }, 'Làm xong thử thách mới được mở bao. ' + (canSwap ? 'Mỗi người được đổi bao một lần.' : 'Đã dùng lượt đổi bao.'))),
        actions: [
          { label: 'Huỷ' },
          canSwap ? { label: 'Đổi bao khác', onClick: function (m) {
            s.swapped[p] = true; LX.save(); m.close();
            LX.toast(LX.name(p) + ' đổi bao, chọn một bao khác');
          } } : null,
          { label: 'Đã làm xong, mở bao', kind: 'primary', onClick: function (m) {
            m.close();
            var amt = LX.withFloor(p, e.amount);
            e.open = true; e.owner = p; e.shown = amt; s.turn++;
            LX.award(p, amt, ID, e.challenge);
            LX.save(); redraw();
            LX.reveal({ player: p, amount: amt, text: amt > e.amount ? 'Đã nâng lên mức sàn cho trẻ em.' : null });
          } }
        ]
      });
    }
  }

  function settings(apply) {
    var c = cfg();
    var ta = h('textarea', { id: 'bb-thu-thach', rows: '8', value: c.challenges.join('\n') });
    var ex = h('input', { id: 'bb-du', type: 'number', min: '0', max: '20', value: String(c.extra) });
    return h('div', { class: 'form' },
      h('label', { for: 'bb-thu-thach' }, 'Danh sách thử thách, mỗi dòng một thử thách'), ta,
      h('label', { for: 'bb-du' }, 'Số bao dư ngoài số người chơi'), ex,
      h('div', { class: 'hang-nut' },
        h('button', { class: 'btn primary', onclick: function () {
          LX.cfg.mod[ID] = {
            challenges: ta.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean),
            extra: Math.max(0, Math.min(20, parseInt(ex.value, 10) || 0))
          };
          LX.save(); apply(); LX.toast('Đã áp dụng và chia bao mới');
        } }, 'Áp dụng và chia bao mới'),
        h('button', { class: 'btn ghost', onclick: function () { ta.value = DEFAULT_CHALLENGES.join('\n'); } }, 'Dùng danh sách gốc')));
  }

  LX.register({
    id: ID, name: 'Bốc bao thử thách', minPlayers: 1,
    short: 'Mỗi bao kèm một thử thách. Làm xong thử thách mới được mở xem trong bao có bao nhiêu.',
    tags: ['Cả nhà', 'Mọi lứa tuổi'],
    rules: [
      'Thứ tự bốc được xếp ngẫu nhiên, mỗi người bốc một bao.',
      'Bấm vào bao để xem thử thách. Làm xong thì bấm “Đã làm xong, mở bao”.',
      'Không làm được thì được đổi sang bao khác một lần.',
      'Số tiền trong bao rút theo tỉ lệ ở Cài đặt; trẻ em được nâng lên mức sàn.'
    ],
    init: init, render: render, settings: settings
  });
})();
