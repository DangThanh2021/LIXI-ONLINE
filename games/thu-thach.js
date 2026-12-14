/* Module: Thử thách may mắn. Rút ngẫu nhiên thử thách theo nhóm, không lặp đến khi hết bộ; tự thêm, sửa, xoá thử thách. */
(function () {
  'use strict';
  var h = LX.h, ID = 'thu-thach';
  var NHOM = { 'hai-huoc': 'Hài hước', 'van-dong': 'Vận động', 'dong-doi': 'Đồng đội', 'ngay-tet': 'Ngày Tết' };
  var MAC_DINH = {
    'hai-huoc': ['Nói giọng miền khác trong 1 phút', 'Kể một chuyện xấu hổ hồi nhỏ', 'Bắt chước một người trong phòng, cả nhà đoán là ai', 'Hát một câu bằng giọng ông già', 'Làm mặt xấu nhất có thể và chụp ảnh', 'Nói “Chúc mừng năm mới” bằng 3 kiểu giọng', 'Diễn tả con vật năm nay (con dê) không dùng lời'],
    'van-dong': ['Hít đất 10 cái', 'Nhảy lò cò một vòng quanh phòng', 'Đứng một chân 30 giây', 'Nhảy một đoạn nhạc Tết 15 giây', 'Squat 15 cái', 'Đi như vịt từ cửa đến bàn', 'Vỗ tay theo nhịp người bên cạnh 20 giây'],
    'dong-doi': ['Cùng người bên phải xếp chữ TẾT bằng tay', 'Cả bàn hát chung một bài Tết', 'Chọn một người cùng diễn cảnh đi chúc Tết', 'Ba người đứng gần nhất tạo dáng chụp ảnh tập thể', 'Cùng người đối diện nói một câu chúc, mỗi người một chữ', 'Cả nhóm đếm từ 1 đến 20, ai trùng số phải làm lại từ đầu'],
    'ngay-tet': ['Kể tên 5 món ăn ngày Tết trong 10 giây', 'Đọc một câu đối Tết', 'Chúc Tết người lớn tuổi nhất phòng', 'Kể kỷ niệm Tết đáng nhớ nhất', 'Nói ước nguyện năm mới thật lòng', 'Kể tên 4 loại hoa ngày Tết', 'Hướng dẫn cách gói bánh chưng bằng lời trong 30 giây']
  };
  var MAX_DS = 200;

  function macDinh() { var ds = []; Object.keys(MAC_DINH).forEach(function (g) { MAC_DINH[g].forEach(function (t) { ds.push({ g: g, t: t }); }); }); return ds; }
  // Danh sách đang dùng: đã sửa thì lấy bản sửa (lọc mục hỏng), chưa sửa thì mặc định
  function ds() {
    var c = LX.cfg.mod[ID] || {};
    if (!Array.isArray(c.list)) return macDinh();
    return c.list.filter(function (x) { return x && NHOM[x.g] && typeof x.t === 'string' && x.t.trim(); });
  }
  function luu(list) { var c = LX.cfg.mod[ID] = LX.cfg.mod[ID] || {}; c.list = list.slice(0, MAX_DS); LX.save(); }
  function init() { return { nhom: 'tat-ca', bo: null, hien: null, xong: {}, luot: 0, order: LX.seatOrder() }; }

  function render(el, s, redraw) {
    var list = ds(), P = LX.players();
    var loc = list.filter(function (x) { return s.nhom === 'tat-ca' || x.g === s.nhom; });
    if (!s.order || s.order.length !== P.length) s.order = LX.seatOrder();
    if (!Array.isArray(s.bo) || s.bo.some(function (t) { return !loc.some(function (x) { return x.t === t; }); })) s.bo = LX.shuffle(loc.map(function (x) { return x.t; }));
    var ai = P.length ? s.order[s.luot % P.length] : null;

    var the = h('div', { class: 'tt-the' + (s.hien ? ' lat' : ''), 'aria-live': 'polite' },
      s.hien ? [h('span', { class: 'tt-nhom' }, NHOM[s.hien.g]), h('p', null, s.hien.t)] : [h('span', { class: 'tt-nhom' }, 'Thử thách may mắn'), h('p', null, loc.length ? 'Bấm rút để nhận thử thách' : 'Nhóm này chưa có thử thách nào')]);

    el.append(
      h('div', { class: 'thanh-luot' },
        ai != null ? h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Thử thách cho'), h('strong', { class: 'luot-ten' }, LX.name(ai)))
                   : h('div', { class: 'luot' }, h('strong', { class: 'luot-ten' }, list.length + ' thử thách')),
        h('span', { class: 'nho' }, 'Còn ' + s.bo.length + '/' + loc.length + ' lá chưa rút')),
      LX.segmented('Nhóm', [['tat-ca', 'Tất cả']].concat(Object.keys(NHOM).map(function (k) { return [k, NHOM[k]]; })), s.nhom, function (k) { s.nhom = k; s.bo = null; s.hien = null; LX.save(); redraw(); }),
      h('div', { class: 'tt' },
        h('div', { class: 'tt-chinh' }, the,
          h('div', { class: 'hang-nut tt-nut' },
            s.hien && ai != null ? h('button', { class: 'btn primary lon', type: 'button', onclick: function () { var n = LX.name(ai); s.xong[n] = (s.xong[n] || 0) + 1; rut(true); } }, 'Hoàn thành, lượt sau') : null,
            h('button', { class: 'btn ' + (s.hien && ai != null ? 'ghost' : 'primary lon'), type: 'button', disabled: !loc.length, onclick: function () { rut(!!s.hien); } }, s.hien ? 'Thử thách tiếp theo' : 'Rút thử thách'))),
        h('div', { class: 'tt-phu' }, bangXong(), quanLy())));

    function rut(qua) {
      if (!loc.length) return;
      if (!s.bo.length) { s.bo = LX.shuffle(loc.map(function (x) { return x.t; })); LX.toast('Đã rút hết bộ, xào lại từ đầu'); }
      var t = s.bo.pop();
      s.hien = loc.filter(function (x) { return x.t === t; })[0];
      if (qua && P.length) s.luot++;
      LX.save(); redraw();
    }
    function bangXong() {
      var k = Object.keys(s.xong).sort(function (a, b) { return s.xong[b] - s.xong[a]; });
      return k.length ? h('div', { class: 'khoi-phu' }, h('h3', null, 'Đã hoàn thành'),
        h('ol', { class: 'ds-diem' }, k.map(function (n) { return h('li', null, h('span', null, n), h('b', null, s.xong[n])); }))) : null;
    }
    function quanLy() {
      var moi = h('input', { type: 'text', maxlength: '120', placeholder: 'Thử thách mới', 'aria-label': 'Nội dung thử thách mới' });
      var nhomMoi = h('select', { 'aria-label': 'Nhóm của thử thách mới', value: s.nhom !== 'tat-ca' ? s.nhom : 'hai-huoc' }, Object.keys(NHOM).map(function (k) { return h('option', { value: k }, NHOM[k]); }));
      return h('details', { class: 'tt-ql' },
        h('summary', null, 'Quản lý thử thách (' + list.length + ')'),
        h('form', { class: 'hang-sua', onsubmit: function (e) {
          e.preventDefault();
          var t = moi.value.trim().slice(0, 120);
          if (!t) { LX.toast('Nhập nội dung thử thách'); return; }
          if (list.some(function (x) { return x.t === t; })) { LX.toast('Thử thách này đã có'); return; }
          if (list.length >= MAX_DS) { LX.toast('Tối đa ' + MAX_DS + ' thử thách'); return; }
          list.push({ g: nhomMoi.value, t: t }); luu(list); s.bo = null; LX.save(); redraw();
          LX.toast('Đã thêm thử thách');
        } }, moi, nhomMoi, h('button', { class: 'btn primary', type: 'submit' }, 'Thêm')),
        h('ul', { class: 'tt-ds' }, list.map(function (x, i) {
          return h('li', { class: 'hang-sua' },
            h('input', { type: 'text', maxlength: '120', value: x.t, 'aria-label': 'Sửa thử thách ' + (i + 1), onchange: function (e) {
              var v = e.target.value.trim().slice(0, 120);
              if (!v || list.some(function (y, j) { return j !== i && y.t === v; })) { LX.toast(v ? 'Trùng với thử thách khác' : 'Không được để trống'); e.target.value = x.t; return; }
              if (s.hien && s.hien.t === x.t) s.hien = { g: x.g, t: v };
              x.t = v; luu(list); s.bo = null; LX.save();
            } }),
            h('select', { 'aria-label': 'Nhóm của thử thách ' + (i + 1), value: x.g, onchange: function (e) { x.g = e.target.value; luu(list); s.bo = null; LX.save(); redraw(); } },
              Object.keys(NHOM).map(function (k) { return h('option', { value: k }, NHOM[k]); })),
            h('button', { class: 'nut-icon nho xoa', type: 'button', 'aria-label': 'Xoá thử thách ' + (i + 1), onclick: function () {
              list.splice(i, 1); luu(list); if (s.hien && s.hien.t === x.t) s.hien = null; s.bo = null; LX.save(); redraw();
            } }, '✕'));
        })),
        h('div', { class: 'hang-nut' }, LX.confirmBtn('Khôi phục danh sách mặc định', 'Bấm lần nữa để khôi phục', function () {
          var c = LX.cfg.mod[ID]; if (c) delete c.list; s.bo = null; s.hien = null; LX.save(); redraw(); LX.toast('Đã khôi phục ' + macDinh().length + ' thử thách mặc định');
        })));
    }
  }

  LX.register({
    id: ID, seal: 'Thách', cat: 'tiec', name: 'Thử thách may mắn', minPlayers: 0,
    short: 'Rút ngẫu nhiên thử thách hài hước, vận động, đồng đội và ngày Tết. Tự thêm, sửa, xoá thử thách cho hợp nhóm mình.',
    tags: ['Tiệc', 'Tự tuỳ chỉnh'],
    rules: [
      'Chọn nhóm thử thách hoặc “Tất cả”, bấm rút. Lá đã rút không lặp lại đến khi hết bộ.',
      'Có danh sách người chơi thì thử thách lần lượt theo thứ tự ở Cài đặt; bấm “Hoàn thành” để ghi điểm và chuyển lượt.',
      'Mở “Quản lý thử thách” để thêm, sửa nội dung, đổi nhóm hoặc xoá; danh sách lưu trên trình duyệt này.',
      'Chỉ chọn thử thách an toàn, ai không muốn làm thì được bỏ qua.'
    ],
    init: init, render: render
  });

  console.assert(macDinh().length === 27 && macDinh().every(function (x) { return NHOM[x.g]; }), 'thu-thach: bộ mặc định lỗi');
})();
