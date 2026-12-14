/* Module: Đoán số may mắn. Máy giữ một số bí mật, người chơi lần lượt đoán, có gợi ý lớn hơn / nhỏ hơn, giới hạn lượt và tính điểm. */
(function () {
  'use strict';
  var h = LX.h, ID = 'doan-so';
  var CAP = {
    de: { ten: 'Dễ', lo: 1, hi: 50, max: 7, he: 1 },
    vua: { ten: 'Vừa', lo: 1, hi: 100, max: 7, he: 2 },
    kho: { ten: 'Khó', lo: 1, hi: 500, max: 9, he: 3 }
  };

  // Cấp tuỳ chỉnh: kiểm tra cấu hình, sai thì quay về mức Vừa
  function tuy() {
    var c = (LX.cfg.mod[ID] || {}).tuy || {}, lo = parseInt(c.lo, 10), hi = parseInt(c.hi, 10), max = parseInt(c.max, 10);
    if (!(lo >= 0 && hi <= 1000000 && hi - lo >= 9 && max >= 1 && max <= 30)) return null;
    return { ten: 'Tuỳ chỉnh', lo: lo, hi: hi, max: max, he: 2 };
  }
  function capOf(k) { return k === 'tuy' ? tuy() || CAP.vua : CAP[k] || CAP.vua; }
  function diem(cap, dung) { return (cap.max - dung + 1) * 10 * cap.he; }

  function vanMoi(s) {
    var c = capOf(s.cap);
    s.lo = c.lo; s.hi = c.hi; s.max = c.max; s.so = c.lo + LX.rint(c.hi - c.lo + 1);
    s.khoang = [c.lo, c.hi]; s.dung = 0; s.lich = []; s.xong = false; s.thang = null;
    s.order = LX.players().length ? LX.seatOrder() : [-1]; s.luot = 0;
  }
  function init() { var s = { cap: (LX.cfg.mod[ID] || {}).cap || 'vua', diem: {} }; vanMoi(s); return s; }
  function ten(i) { return i === -1 ? 'Bạn' : LX.name(i); }

  function render(el, s, redraw) {
    if (!s.order || s.order.some(function (i) { return i !== -1 && !LX.players()[i]; })) { vanMoi(s); LX.save(); }
    var ai = s.order[s.luot % s.order.length];
    var c = capOf(s.cap);
    var o = h('input', { type: 'number', id: 'ds-doan', inputmode: 'numeric', min: String(s.lo), max: String(s.hi), placeholder: s.lo + '–' + s.hi, 'aria-label': 'Số dự đoán', disabled: s.xong });
    var cuoi = s.lich[s.lich.length - 1];
    var w = s.hi - s.lo || 1;

    el.append(
      h('div', { class: 'thanh-luot' },
        s.xong ? h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, s.thang != null ? 'Đoán trúng' : 'Hết lượt'), h('strong', { class: 'luot-ten' }, s.thang != null ? ten(s.thang) : 'Số là ' + s.so))
               : h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Đến lượt đoán'), h('strong', { class: 'luot-ten' }, ten(ai))),
        h('span', { class: 'nho' }, c.ten + ' · ' + s.lo + '–' + s.hi + ' · còn ' + (s.max - s.dung) + '/' + s.max + ' lượt')),
      LX.segmented('Cấp độ', [['de', 'Dễ 1–50'], ['vua', 'Vừa 1–100'], ['kho', 'Khó 1–500']].concat(tuy() ? [['tuy', 'Tuỳ chỉnh ' + tuy().lo + '–' + tuy().hi]] : []), s.cap, function (k) {
        if (s.dung && !s.xong) { LX.toast('Đang giữa ván: đổi cấp độ sẽ bắt đầu ván mới'); }
        s.cap = k; var m = LX.cfg.mod[ID] = LX.cfg.mod[ID] || {}; m.cap = k; vanMoi(s); LX.save(); redraw();
      }),
      h('div', { class: 'ds' },
        h('div', { class: 'ds-chinh' },
          h('div', { class: 'ds-so' + (s.xong && s.thang != null ? ' trung' : '') }, s.xong ? String(s.so) : '?'),
          h('p', { class: 'ds-goi-y', 'aria-live': 'polite' },
            s.xong ? (s.thang != null ? ten(s.thang) + ' đoán trúng sau ' + s.dung + ' lượt, được ' + diem(c, s.dung) + ' điểm!' : 'Hết ' + s.max + ' lượt. Số bí mật là ' + s.so + '.')
                   : cuoi ? (cuoi.g < s.so ? '▲ Lớn hơn ' + cuoi.g : '▼ Nhỏ hơn ' + cuoi.g) : 'Máy đã nghĩ xong một số từ ' + s.lo + ' đến ' + s.hi + '.'),
          h('div', { class: 'ds-khoang', 'aria-label': 'Khoảng còn lại ' + s.khoang[0] + ' đến ' + s.khoang[1] },
            h('i', { style: { left: ((s.khoang[0] - s.lo) / w * 100) + '%', right: ((s.hi - s.khoang[1]) / w * 100) + '%' } }),
            h('span', null, s.khoang[0]), h('span', null, s.khoang[1])),
          s.xong ? h('button', { class: 'btn primary lon', type: 'button', onclick: function () { vanMoi(s); LX.save(); redraw(); } }, 'Ván mới')
                 : h('form', { class: 'ds-form', onsubmit: function (e) { e.preventDefault(); doan(o.value); } }, o, h('button', { class: 'btn primary', type: 'submit' }, 'Đoán'))),
        h('div', { class: 'ds-phu' },
          s.lich.length ? h('div', { class: 'khoi-phu' }, h('h3', null, 'Các lượt đoán'),
            h('ol', { class: 'ds-lich' }, s.lich.map(function (x) {
              return h('li', { class: x.g === s.so ? 'dung' : '' }, h('span', null, ten(x.p)), h('b', null, x.g), h('em', null, x.g === s.so ? 'Trúng' : x.g < s.so ? 'Lớn hơn' : 'Nhỏ hơn'));
            }))) : null,
          bangDiem())));
    if (!s.xong) setTimeout(function () { if (o.isConnected && !document.querySelector('.overlay')) o.focus(); }, 0);

    function doan(v) {
      if (s.xong) return;
      var g = Number(v);
      if (!/^\s*-?\d+\s*$/.test(String(v)) || g < s.lo || g > s.hi) { LX.toast('Nhập một số nguyên từ ' + s.lo + ' đến ' + s.hi); o.focus(); return; }
      if (s.lich.some(function (x) { return x.g === g; })) { LX.toast('Số ' + g + ' đã đoán rồi, không tính lượt'); o.select(); return; }
      s.dung++; s.lich.push({ p: ai, g: g });
      if (g === s.so) {
        s.xong = true; s.thang = ai;
        var t = ten(ai); s.diem[t] = (s.diem[t] || 0) + diem(c, s.dung);
        LX.save(); redraw(); LX.confetti();
        return;
      }
      if (g < s.so) s.khoang[0] = Math.max(s.khoang[0], g + 1); else s.khoang[1] = Math.min(s.khoang[1], g - 1);
      if (s.dung >= s.max) s.xong = true; else s.luot++;
      LX.save(); redraw();
    }
    function bangDiem() {
      var ds = Object.keys(s.diem).sort(function (a, b) { return s.diem[b] - s.diem[a]; });
      return h('div', { class: 'khoi-phu' }, h('h3', null, 'Bảng điểm'),
        ds.length ? h('ol', { class: 'ds-diem' }, ds.map(function (k) { return h('li', null, h('span', null, k), h('b', null, s.diem[k])); }))
                  : h('p', { class: 'nho' }, 'Đoán trúng càng sớm càng nhiều điểm: (số lượt tối đa − lượt đã dùng + 1) × 10 × hệ số cấp độ.'));
    }
  }

  function settings(newRound) {
    var t = (LX.cfg.mod[ID] || {}).tuy || {};
    var lo = h('input', { id: 'ds-lo', type: 'number', min: '0', value: String(t.lo != null ? t.lo : 1) });
    var hi = h('input', { id: 'ds-hi', type: 'number', min: '10', value: String(t.hi != null ? t.hi : 1000) });
    var mx = h('input', { id: 'ds-max', type: 'number', min: '1', max: '30', value: String(t.max != null ? t.max : 10) });
    return h('div', { class: 'form' },
      h('p', { class: 'nho' }, 'Cấp tuỳ chỉnh (hệ số điểm ×2): khoảng số cách nhau ít nhất 10, tối đa 1.000.000; 1–30 lượt.'),
      h('label', { for: 'ds-lo' }, 'Từ số'), lo, h('label', { for: 'ds-hi' }, 'Đến số'), hi, h('label', { for: 'ds-max' }, 'Số lượt đoán'), mx,
      h('div', { class: 'hang-nut' }, h('button', { class: 'btn primary', type: 'button', onclick: function () {
        var v = { lo: parseInt(lo.value, 10), hi: parseInt(hi.value, 10), max: parseInt(mx.value, 10) };
        if (!(v.lo >= 0 && v.hi <= 1000000 && v.hi - v.lo >= 9 && v.max >= 1 && v.max <= 30)) { LX.toast('Cấu hình chưa hợp lệ, xem lại khoảng số và số lượt'); return; }
        var m = LX.cfg.mod[ID] = LX.cfg.mod[ID] || {}; m.tuy = v; m.cap = 'tuy'; LX.save(); newRound(); LX.toast('Đã lưu cấp tuỳ chỉnh ' + v.lo + '–' + v.hi);
      } }, 'Lưu và chơi cấp tuỳ chỉnh')));
  }

  LX.register({
    id: ID, seal: 'Số', cat: 'tri-tue', name: 'Đoán số may mắn', minPlayers: 0,
    short: 'Máy nghĩ một số bí mật, cả nhà lần lượt đoán với gợi ý lớn hơn, nhỏ hơn. Đoán trúng càng sớm càng nhiều điểm.',
    tags: ['Suy luận', '3 cấp độ'],
    rules: [
      'Máy chọn ngẫu nhiên một số nguyên trong khoảng của cấp độ: Dễ 1–50 (7 lượt), Vừa 1–100 (7 lượt), Khó 1–500 (9 lượt).',
      'Người chơi đoán lần lượt theo thứ tự ở Cài đặt; mỗi lần đoán sai máy báo số bí mật lớn hơn hay nhỏ hơn.',
      'Đoán lại số đã đoán không tính lượt. Hết lượt mà chưa ai trúng thì máy lộ số.',
      'Người đoán trúng được (số lượt tối đa − lượt đã dùng + 1) × 10 × hệ số (Dễ 1, Vừa 2, Khó 3, Tuỳ chỉnh 2) điểm.',
      'Điểm cộng dồn qua các ván đến khi bấm “Chơi ván mới”. Không dính tiền thật.'
    ],
    init: init, render: render, settings: settings
  });

  console.assert(diem(CAP.vua, 1) === 140 && diem(CAP.de, 7) === 10 && diem(CAP.kho, 3) === 210, 'doan-so: sai cách tính điểm');
})();
