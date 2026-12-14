/* Module: Tài xỉu. Chơi vui bằng xu ảo, không ghi vào Bảng lộc, không quy đổi tiền thật. */
(function () {
  'use strict';
  var h = LX.h, ID = 'tai-xiu', XU_DAU = 1000, MUC = [50, 100, 200, 500];
  var CHAM = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

  function init() {
    var xu = {}; LX.players().forEach(function (_, i) { xu[i] = XU_DAU; });
    return { xu: xu, cuoc: {}, lich: [], last: null, van: 0 };
  }
  function xx(n) {
    return h('div', { class: n === 1 || n === 4 ? 'xx do' : 'xx', 'aria-label': n ? 'Mặt ' + n : 'Đang lắc' },
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return h('i', { class: n && CHAM[n].indexOf(k) >= 0 ? 'on' : null }); }));
  }
  function ketQua(d) {
    var tong = d[0] + d[1] + d[2];
    return { tong: tong, kq: d[0] === d[1] && d[1] === d[2] ? 'bao' : tong >= 11 ? 'tai' : 'xiu' };
  }
  var TEN = { tai: 'Tài', xiu: 'Xỉu', bao: 'Bão' };

  function render(el, s, redraw) {
    var P = LX.players(), lacTimer = null, dangLac = false;
    var dice = h('div', { class: 'tx-xx' }, (s.last ? s.last.d : [0, 0, 0]).map(xx));
    var nutLac = h('button', { class: 'btn primary lon', onclick: lac }, 'Lắc!');
    var soNguoi = Object.keys(s.cuoc).length;

    el.append(
      h('div', { class: 'thanh-luot' },
        h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Ván'), h('strong', { class: 'luot-ten' }, String(s.van + 1))),
        h('span', { class: 'nho' }, soNguoi ? soNguoi + ' người đã đặt cược' : 'Chọn Tài hoặc Xỉu và mức xu cho từng người rồi bấm Lắc.')),
      h('div', { class: 'tx' },
        h('div', { class: 'tx-trai' },
          h('div', { class: 'tx-dia' }, dice),
          s.last ? h('div', { class: 'tx-kq ' + s.last.kq }, h('b', null, TEN[s.last.kq]), ' ' + s.last.tong,
            s.last.kq === 'bao' ? h('span', null, 'Ba con giống nhau, nhà cái ăn hết!') : null) : h('div', { class: 'tx-kq' }, 'Mời đặt cửa'),
          nutLac,
          s.last && s.last.ds.length ? h('ul', { class: 'tx-ds' }, s.last.ds.map(function (x) {
            return h('li', { class: x.an ? 'an' : 'thua' }, LX.name(x.p) + (x.an ? ' +' : ' −') + x.tien.toLocaleString('vi-VN') + ' xu');
          })) : null,
          h('div', { class: 'tx-cau' }, h('span', { class: 'nho' }, 'Soi cầu (' + s.lich.length + ' ván)'),
            h('div', null, s.lich.slice(-24).map(function (k) { return h('i', { class: k, title: TEN[k] }, TEN[k][0]); })))),
        h('div', { class: 'tx-phai' },
          P.map(function (p, i) { return hang(i); }),
          h('p', { class: 'nho tx-luu-y' }, 'Chơi bằng xu ảo cho vui, không ghi vào Bảng lộc, không quy đổi ra tiền thật.'))));

    function hang(i) {
      var c = s.cuoc[i], xu = s.xu[i] || 0;
      function dat(chon, tien) {
        if (dangLac) return;
        var cu = s.cuoc[i] || {};
        var moi = { chon: chon || cu.chon, tien: Math.min(xu, tien != null ? tien : cu.tien || Math.min(100, xu)) };
        if (!moi.chon) { LX.toast('Chọn cửa Tài hoặc Xỉu trước'); return; }
        if (moi.tien <= 0) return;
        if (cu.chon === moi.chon && tien == null) delete s.cuoc[i]; // bấm lại cửa đang chọn thì huỷ cược
        else s.cuoc[i] = moi;
        LX.save(); redraw();
      }
      if (xu <= 0) {
        return h('div', { class: 'tx-hang chay' },
          h('div', { class: 'tx-ten' }, h('b', null, P[i].name), h('span', null, 'Cháy túi 🔥')),
          h('button', { class: 'btn ghost', onclick: function () { s.xu[i] = 500; LX.save(); redraw(); LX.toast(P[i].name + ' được lì xì thêm 500 xu, lần này chơi khéo nhé'); } }, 'Xin lì xì 500 xu'));
      }
      return h('div', { class: 'tx-hang' + (c ? ' da-dat' : '') },
        h('div', { class: 'tx-ten' }, h('b', null, P[i].name), h('span', null, xu.toLocaleString('vi-VN') + ' xu')),
        h('div', { class: 'tx-cua' },
          h('button', { class: 'tai' + (c && c.chon === 'tai' ? ' on' : ''), onclick: function () { dat('tai'); } }, 'Tài'),
          h('button', { class: 'xiu' + (c && c.chon === 'xiu' ? ' on' : ''), onclick: function () { dat('xiu'); } }, 'Xỉu')),
        h('div', { class: 'tx-muc' },
          MUC.filter(function (m) { return m < xu; }).map(function (m) {
            return h('button', { class: c && c.tien === m ? 'on' : null, onclick: function () { dat(null, m); } }, m >= 1000 ? m / 1000 + 'k' : String(m));
          }),
          h('button', { class: 'tat-tay' + (c && c.tien === xu ? ' on' : ''), onclick: function () { dat(null, xu); } }, 'Tất tay')),
        c ? h('span', { class: 'tx-dang' }, TEN[c.chon] + ' · ' + c.tien.toLocaleString('vi-VN')) : null);
    }

    function lac() {
      if (dangLac) return;
      if (!Object.keys(s.cuoc).length) { LX.toast('Chưa ai đặt cược. Chọn Tài hoặc Xỉu cho ít nhất một người'); return; }
      dangLac = true; nutLac.disabled = true;
      dice.classList.add('dang-lac');
      try { if (navigator.vibrate) navigator.vibrate([40, 40, 40, 40, 40, 40, 40]); } catch (e) { /* bỏ qua */ }
      lacTimer = setInterval(function () {
        dice.replaceChildren(xx(1 + LX.rint(6)), xx(1 + LX.rint(6)), xx(1 + LX.rint(6)));
      }, 90);
      setTimeout(function () {
        clearInterval(lacTimer);
        var d = [1 + LX.rint(6), 1 + LX.rint(6), 1 + LX.rint(6)], r = ketQua(d), ds = [];
        Object.keys(s.cuoc).forEach(function (k) {
          var c = s.cuoc[k], an = c.chon === r.kq;
          s.xu[k] = (s.xu[k] || 0) + (an ? c.tien : -c.tien);
          ds.push({ p: Number(k), an: an, tien: c.tien });
        });
        s.last = { d: d, tong: r.tong, kq: r.kq, ds: ds };
        s.lich.push(r.kq); if (s.lich.length > 60) s.lich.shift();
        s.cuoc = {}; s.van++;
        LX.save(); redraw();
        if (ds.some(function (x) { return x.an; })) LX.confetti();
      }, 1600);
    }

    return function () { clearInterval(lacTimer); };
  }

  LX.register({
    id: ID, seal: 'Xỉu', cat: 'xu-ao', name: 'Tài xỉu', minPlayers: 1,
    short: 'Đặt cửa Tài hay Xỉu bằng xu ảo, lắc ba hột xúc xắc. Chơi cho vui, không dính tiền thật.',
    tags: ['Người lớn', 'Xu ảo'],
    rules: [
      'Mỗi người có ' + XU_DAU.toLocaleString('vi-VN') + ' xu ảo. Xu không ghi vào Bảng lộc và không quy đổi ra tiền.',
      'Chọn cửa Tài hoặc Xỉu và mức cược cho từng người; bấm lại cửa đang chọn để huỷ.',
      'Tổng ba hột 11–17 là Tài, 4–10 là Xỉu. Thắng ăn 1 ăn 1.',
      'Ba hột giống nhau là “Bão”: nhà cái ăn hết mọi cửa.',
      'Cháy túi thì được xin lì xì thêm 500 xu. “Chơi ván mới” đưa mọi người về ' + XU_DAU.toLocaleString('vi-VN') + ' xu.'
    ],
    init: init, render: render
  });

  // Tự kiểm tra cách tính cửa
  console.assert(ketQua([1, 2, 3]).kq === 'xiu' && ketQua([4, 4, 3]).kq === 'tai' && ketQua([5, 5, 5]).kq === 'bao' && ketQua([2, 4, 4]).kq === 'xiu', 'tai-xiu: sai cách tính cửa');
})();
