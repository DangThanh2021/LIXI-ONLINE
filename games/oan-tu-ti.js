/* Module: Oẳn tù tì. Đấu với máy hoặc hai người chơi chọn bí mật theo lượt; thể thức BO1/BO3/BO5, có thống kê số trận thắng. */
(function () {
  'use strict';
  var h = LX.h, ID = 'oan-tu-ti', BAN = -1, MAY = -2;
  var CHIEU = ['keo', 'bua', 'bao'], TEN = { keo: 'Kéo', bua: 'Búa', bao: 'Bao' };
  var THANG = { keo: 'bao', bua: 'keo', bao: 'bua' }; // chiêu bên trái thắng chiêu bên phải
  var VE = {
    bua: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#ffd9b0" stroke="#5c2a12" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><rect x="15" y="18" width="36" height="32" rx="12"/><path d="M15 29h36M24 18v11M33 18v11M42 18v11" fill="none"/><path d="M15 36c-5 0-7-7-2-10 3-2 7 0 9 3"/></g></svg>',
    bao: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#ffd9b0" stroke="#5c2a12" stroke-width="2.5" stroke-linejoin="round"><rect x="17" y="6" width="7" height="30" rx="3.5"/><rect x="25" y="3" width="7" height="33" rx="3.5"/><rect x="33" y="4" width="7" height="32" rx="3.5"/><rect x="41" y="8" width="7" height="28" rx="3.5"/><rect x="16" y="26" width="33" height="30" rx="11"/><path d="M17 40c-6-2-10-8-7-11 3-2 6 1 8 4"/></g></svg>',
    keo: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#ffd9b0" stroke="#5c2a12" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><rect x="20" y="4" width="8" height="32" rx="4" transform="rotate(-14 24 34)"/><rect x="34" y="4" width="8" height="32" rx="4" transform="rotate(14 38 34)"/><rect x="16" y="28" width="34" height="26" rx="11"/><path d="M16 38h34M27 28v10" fill="none"/></g></svg>'
  };

  function ketQua(a, b) { return a === b ? 0 : THANG[a] === b ? 1 : 2; } // 0 hoà, 1 bên A thắng, 2 bên B thắng
  function init() { return { mode: 'may', bo: 3, a: null, b: null, diem: [0, 0], hoa: 0, van: [], chon: {}, xong: false, tk: {} }; }
  function ten(x) { return x === BAN ? 'Bạn' : x === MAY ? 'Máy' : LX.name(x); }
  function canThang(bo) { return Math.ceil(bo / 2); }

  function render(el, s, redraw) {
    var P = LX.players(), hen = [];
    if (s.a == null) return caiDat();
    if (!hopLe(s.a) || !hopLe(s.b)) { s.a = null; LX.save(); return caiDat(); }

    var luotB = s.mode === 'doi' && s.chon.a && !s.chon.b;
    var ai = luotB ? s.b : s.a;
    var tay = [canh('a'), canh('b')];
    var dong = h('div', { class: 'ott-dong', 'aria-live': 'polite' }, s.van.length ? dongKq(s.van[s.van.length - 1]) : 'Chọn chiêu để ra tay.');
    var nut = h('div', { class: 'ott-nut', role: 'group', 'aria-label': 'Chọn chiêu' }, CHIEU.map(function (k) {
      return h('button', { class: 'ott-chieu', type: 'button', disabled: s.xong, 'aria-label': TEN[k], onclick: function () { ra(k); } },
        h('span', { html: VE[k] }), h('b', null, TEN[k]));
    }));

    el.append(
      h('div', { class: 'thanh-luot' },
        s.xong ? h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Thắng trận'), h('strong', { class: 'luot-ten' }, ten(s.diem[0] > s.diem[1] ? s.a : s.b)))
               : h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'BO' + s.bo + ' · Đến lượt'), h('strong', { class: 'luot-ten' }, ten(ai))),
        h('span', { class: 'nho' }, 'Thắng ' + canThang(s.bo) + ' ván trước là thắng trận')),
      h('div', { class: 'ott' },
        h('div', { class: 'ott-san' },
          h('div', { class: 'ott-ben' }, h('b', null, ten(s.a)), h('span', { class: 'ott-diem' }, s.diem[0]), tay[0]),
          h('span', { class: 'ott-vs', 'aria-hidden': 'true' }, 'VS'),
          h('div', { class: 'ott-ben' }, h('b', null, ten(s.b)), h('span', { class: 'ott-diem' }, s.diem[1]), tay[1])),
        dong,
        s.xong ? null : h('p', { class: 'ott-goi-y' }, s.mode === 'doi' ? (luotB ? ten(s.b) + ' chọn (' + ten(s.a) + ' đã chọn, quay mặt đi nhé)' : ten(s.a) + ' chọn bí mật, ' + ten(s.b) + ' quay mặt đi') : ten(s.a) + ' ra chiêu'),
        nut,
        h('div', { class: 'hang-nut ott-duoi' },
          h('button', { class: 'btn ' + (s.xong ? 'primary' : 'ghost'), type: 'button', onclick: tranMoi }, 'Trận mới'),
          h('button', { class: 'btn ghost', type: 'button', onclick: function () { s.a = null; tranMoi(); } }, 'Đổi người, đổi thể thức')),
        bangTk()));
    return function () { hen.forEach(clearTimeout); };

    function hopLe(x) { return x === BAN || x === MAY || (x >= 0 && x < P.length); }
    function canh(ben) {
      var v = s.van[s.van.length - 1];
      return h('div', { class: 'ott-tay' + (ben === 'b' ? ' phai' : ''), html: v ? VE[v[ben]] : VE.bua });
    }
    function dongKq(v) {
      var k = ketQua(v.a, v.b);
      return k === 0 ? 'Hoà! Cùng ra ' + TEN[v.a] + '.' : TEN[k === 1 ? v.a : v.b] + ' thắng ' + TEN[k === 1 ? v.b : v.a] + ' · ' + ten(k === 1 ? s.a : s.b) + ' ghi điểm';
    }
    function ra(k) {
      if (s.xong || el.classList.contains('ott-dang')) return;
      if (s.mode === 'doi' && !s.chon.a) { s.chon.a = k; LX.save(); redraw(); return; }
      var v = s.mode === 'doi' ? { a: s.chon.a, b: k } : { a: k, b: CHIEU[LX.rint(3)] };
      s.chon = {};
      // Hai tay lắc "oẳn tù tì" rồi mới lật chiêu
      el.classList.add('ott-dang');
      tay.forEach(function (t) { t.innerHTML = VE.bua; });
      nut.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      hen.push(setTimeout(function () {
        el.classList.remove('ott-dang');
        var kq = ketQua(v.a, v.b);
        s.van.push(v); if (kq) s.diem[kq - 1]++; else s.hoa++;
        if (s.diem[0] >= canThang(s.bo) || s.diem[1] >= canThang(s.bo)) {
          s.xong = true;
          var nguoi = ten(s.diem[0] > s.diem[1] ? s.a : s.b);
          s.tk[nguoi] = (s.tk[nguoi] || 0) + 1;
          LX.save(); redraw(); LX.confetti();
          LX.modal({ title: nguoi + ' thắng trận!', body: h('div', { class: 'popup-kq' }, h('div', { class: 'popup-kq-chu' }, s.diem[0] + ' – ' + s.diem[1]), h('p', null, 'BO' + s.bo + ' · ' + s.van.length + ' ván, ' + s.hoa + ' ván hoà')),
            actions: [{ label: 'Đóng' }, { label: 'Đấu trận mới', kind: 'primary', onClick: function (m) { m.close(); tranMoi(); } }] });
        } else { LX.save(); redraw(); }
      }, LX.lowFx() ? 150 : 950));
    }
    function tranMoi() { s.diem = [0, 0]; s.hoa = 0; s.van = []; s.chon = {}; s.xong = false; LX.save(); redraw(); }
    function bangTk() {
      var ds = Object.keys(s.tk).sort(function (x, y) { return s.tk[y] - s.tk[x]; });
      return h('div', { class: 'khoi-phu' }, h('h3', null, 'Số trận thắng'),
        ds.length ? h('ol', { class: 'ds-diem' }, ds.map(function (k) { return h('li', null, h('span', null, k), h('b', null, s.tk[k])); }))
                  : h('p', { class: 'nho' }, 'Chưa có trận nào kết thúc.'));
    }

    function caiDat() {
      var mode = P.length >= 2 ? s.mode : 'may', bo = s.bo, a = P.length ? 0 : BAN, b = P.length > 1 ? 1 : 0;
      var khung = h('div', { class: 'khung-cai' });
      function ve() {
        khung.replaceChildren.apply(khung, [ // replaceChildren không bỏ qua null như LX.h
          h('h2', { class: 'h-muc' }, 'Chuẩn bị trận đấu'),
          LX.segmented('Chế độ', [['may', 'Đấu với máy'], ['doi', 'Hai người chơi']], mode, function (v) {
            if (v === 'doi' && P.length < 2) { LX.toast('Cần ít nhất 2 người trong danh sách để đấu tay đôi'); return; }
            mode = v; ve();
          }),
          LX.segmented('Thể thức', [[1, 'BO1'], [3, 'BO3'], [5, 'BO5']], bo, function (v) { bo = v; ve(); }),
          P.length ? h('div', { class: 'nhom-chon' }, h('span', { class: 'nho' }, mode === 'doi' ? 'Người thứ nhất' : 'Ai đấu với máy?'),
            LX.playerChips(function (i) { a = i; if (b === a) b = P.length > 1 ? (a + 1) % P.length : 0; ve(); }, { selected: a })) : h('p', { class: 'nho' }, 'Chưa có danh sách người chơi: bạn sẽ đấu với máy.'),
          mode === 'doi' ? h('div', { class: 'nhom-chon' }, h('span', { class: 'nho' }, 'Người thứ hai'), LX.playerChips(function (i) { b = i; ve(); }, { selected: b, exclude: [a] })) : null,
          h('button', { class: 'btn primary lon', type: 'button', onclick: function () {
            s.mode = mode; s.bo = bo; s.a = a; s.b = mode === 'doi' ? b : MAY; s.diem = [0, 0]; s.hoa = 0; s.van = []; s.chon = {}; s.xong = false;
            LX.save(); redraw();
          } }, 'Vào trận')].filter(Boolean));
      }
      ve();
      el.append(khung, bangTk());
    }
  }

  LX.register({
    id: ID, seal: 'Tì', cat: 'doi-khang', featured: true, name: 'Oẳn tù tì', minPlayers: 0,
    short: 'Kéo, Búa, Bao. Đấu với máy hoặc tay đôi giữa hai người chơi, thể thức BO1, BO3, BO5.',
    tags: ['Đối kháng', '1–2 người'],
    rules: [
      'Búa thắng Kéo, Kéo thắng Bao, Bao thắng Búa; cùng chiêu là hoà.',
      'Đấu với máy: máy ra chiêu ngẫu nhiên, không nhìn chiêu của bạn.',
      'Hai người chơi: người thứ nhất chọn bí mật trên máy, rồi đưa người thứ hai chọn; hai chiêu lật cùng lúc.',
      'Thắng đủ số ván của thể thức (BO3 là 2 ván, BO5 là 3 ván) thì thắng trận; ván hoà không tính.',
      'Bảng “Số trận thắng” cộng dồn đến khi bấm “Chơi ván mới”.'
    ],
    init: init, render: render
  });

  console.assert(ketQua('bua', 'keo') === 1 && ketQua('keo', 'bao') === 1 && ketQua('bao', 'bua') === 1 && ketQua('keo', 'bua') === 2 && ketQua('bao', 'bao') === 0, 'oan-tu-ti: sai luật');
})();
