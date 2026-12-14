/* Module: Vòng quay may mắn. Vòng quay tự đặt nội dung từng ô: phần thưởng, thử thách hoặc tên người chơi.
   Ô trúng được chọn trước (đều nhau), vòng quay chỉ tính góc dừng để kim chỉ đúng ô đó. */
(function () {
  'use strict';
  var h = LX.h, ID = 'quay-may-man', TAU = Math.PI * 2, MIN = 2, MAX = 24;
  var MAC_DINH = ['Hát một bài Tết', 'Chúc Tết 3 câu', 'Được miễn 1 lượt', 'Kể chuyện vui', 'Nhảy 10 giây', 'Ôm người bên trái', 'Khen người đối diện', 'Uống nước 1 hơi'];
  var MAU = [['#c41f28', '#ffe3a1'], ['#f3c24f', '#5c0a0e'], ['#8c1217', '#ffe3a1'], ['#2f7a6a', '#fff6e2'], ['#fff4dc', '#8c1217'], ['#9a5320', '#ffe3a1']];

  // Danh sách ô: cấu hình riêng nếu hợp lệ, không thì dùng mặc định
  function items() {
    var c = LX.cfg.mod[ID] || {};
    var list = Array.isArray(c.items) ? c.items.map(function (x) { return String(x).trim().slice(0, 30); }).filter(Boolean) : [];
    return list.length >= MIN ? list.slice(0, MAX) : MAC_DINH.slice();
  }
  function init() { return { segs: items(), rot: 0, last: null, lich: [], boOTrung: !!(LX.cfg.mod[ID] || {}).boOTrung }; }

  // Kim ở đỉnh. Ô i (theo chiều kim đồng hồ từ đỉnh) nằm dưới kim khi góc quay thuộc khoảng của nó.
  function oDuoiKim(rot, n) {
    var a = TAU / n, g = ((-rot) % TAU + TAU) % TAU;
    return Math.floor(g / a) % n;
  }
  // Góc dừng: quay thêm ít nhất 5 vòng, dừng lệch tâm ô ngẫu nhiên nhưng không chạm vạch
  function gocDung(rot, i, n, lech) {
    var a = TAU / n, dich = (((-(i + 0.5 + lech) * a) % TAU) + TAU) % TAU;
    var goc = rot - (((rot % TAU) + TAU) % TAU) + dich;
    while (goc < rot + 5 * TAU) goc += TAU;
    return goc;
  }

  function ve(cv, segs, rot) {
    var size = cv.clientWidth; if (!size) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(size * dpr)) { cv.width = cv.height = Math.round(size * dpr); }
    var ctx = cv.getContext('2d'), r = size / 2, n = segs.length, a = TAU / n, rin = r - 12;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.save(); ctx.translate(r, r);
    ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.fillStyle = '#d4af37'; ctx.fill();
    ctx.rotate(rot);
    segs.forEach(function (txt, i) {
      var st = -Math.PI / 2 + i * a, m = MAU[i === n - 1 && i % MAU.length === 0 ? 3 : i % MAU.length]; // ô cuối không trùng màu ô đầu
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rin, st, st + a); ctx.closePath();
      ctx.fillStyle = m[0]; ctx.fill(); ctx.strokeStyle = 'rgba(255,227,161,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); ctx.rotate(st + a / 2);
      ctx.fillStyle = m[1]; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var fs = Math.max(10, Math.min(17, rin * a * 0.36)), max = rin * 0.7, t = txt;
      ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      while (fs > 11 && ctx.measureText(t).width > max) { fs--; ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif'; } // thu nhỏ chữ trước, hết cỡ mới cắt
      while (t.length > 3 && ctx.measureText(t).width > max) t = t.slice(0, -2);
      ctx.fillText(t === txt ? t : t + '…', rin - 10, 0);
      ctx.restore();
    });
    ctx.restore();
    ctx.beginPath(); ctx.arc(r, r, r * 0.13, 0, TAU); ctx.fillStyle = '#f3c24f'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#8c1217'; ctx.stroke();
  }

  function render(el, s, redraw) {
    if (!Array.isArray(s.segs) || s.segs.length < MIN) { s.segs = items(); LX.save(); }
    var raf = 0, dangQuay = false, n = s.segs.length;
    var cv = h('canvas', { class: 'qmm-banh', role: 'img', 'aria-label': 'Vòng quay ' + n + ' ô' });
    var nut = h('button', { class: 'btn primary lon', type: 'button', onclick: quay }, 'Quay');
    var kq = h('div', { class: 'qmm-kq', 'aria-live': 'polite' }, s.last ? ['Vừa trúng: ', h('b', null, s.last)] : 'Bấm Quay hoặc chạm vào vòng.');
    var boChk = h('input', { type: 'checkbox', id: 'qmm-bo', checked: s.boOTrung, onchange: function (e) { s.boOTrung = e.target.checked; var c = LX.cfg.mod[ID] = LX.cfg.mod[ID] || {}; c.boOTrung = s.boOTrung; LX.save(); } });

    el.append(h('div', { class: 'qmm' },
      h('div', { class: 'qmm-vong' }, h('div', { class: 'qmm-kim', 'aria-hidden': 'true' }), cv),
      h('div', { class: 'qmm-ben' },
        nut, kq,
        h('label', { class: 'chk' }, boChk, 'Bỏ ô vừa trúng khỏi vòng (chọn lần lượt không trùng)'),
        s.lich.length ? h('div', { class: 'khoi-phu' }, h('h3', null, 'Đã trúng'),
          h('ol', { class: 'ds-lich' }, s.lich.slice(-10).reverse().map(function (x) { return h('li', null, x); }))) : null,
        h('p', { class: 'nho' }, 'Sửa nội dung các ô ở mục “Tuỳ chỉnh” phía trên.'))));

    cv.addEventListener('click', quay);
    var paint = function () { ve(cv, s.segs, s.rot); };
    raf = requestAnimationFrame(paint);
    var onResize = function () { cv.width = 0; paint(); };
    addEventListener('resize', onResize);

    function quay() {
      if (dangQuay) return;
      if (s.segs.length < MIN) { LX.toast('Vòng cần ít nhất ' + MIN + ' ô. Bấm “Chơi ván mới” để nạp lại.'); return; }
      dangQuay = true; nut.disabled = true;
      var i = LX.rint(n), tu = s.rot, den = gocDung(tu, i, n, (Math.random() - 0.5) * 0.7);
      var dai = LX.lowFx() ? 900 : 4200, t0 = performance.now();
      (function buoc(t) {
        var k = Math.min(1, (t - t0) / dai), e = 1 - Math.pow(1 - k, 4);
        s.rot = tu + (den - tu) * e; paint();
        if (k < 1) { raf = requestAnimationFrame(buoc); return; }
        s.rot = den % TAU; // giữ số nhỏ, cùng vị trí
        xong(s.segs[i]);
      })(t0);
    }
    function xong(txt) {
      s.last = txt; s.lich.push(txt); if (s.lich.length > 50) s.lich.shift();
      if (s.boOTrung && s.segs.length > MIN) s.segs.splice(s.segs.indexOf(txt), 1);
      LX.save();
      var p = LX.players().map(function (x) { return x.name; }).indexOf(txt);
      LX.confetti();
      LX.modal({
        title: 'Kim chỉ vào…',
        body: h('div', { class: 'popup-kq' }, h('div', { class: 'popup-kq-chu' }, txt),
          p >= 0 ? h('p', { class: 'nho' }, txt + ' là người chơi: có thể mở một bao lì xì theo tỉ lệ ở Cài đặt.') : null),
        actions: [
          p >= 0 && LX.tiers().length ? { label: 'Mở bao cho ' + txt, kind: 'primary', onClick: function (m) {
            m.close();
            var tien = LX.withFloor(p, LX.drawAmount());
            LX.award(p, tien, ID, 'Vòng quay may mắn');
            LX.reveal({ player: p, amount: tien, onClose: redraw });
          } } : null,
          { label: 'Đóng', kind: p >= 0 ? 'ghost' : 'primary' }
        ],
        onClose: function () { if (!document.querySelector('.overlay')) redraw(); }
      });
    }
    return function () { cancelAnimationFrame(raf); removeEventListener('resize', onResize); };
  }

  function settings(newRound) {
    var ta = h('textarea', { id: 'qmm-o', rows: '8', value: items().join('\n') });
    return h('div', { class: 'form' },
      h('label', { for: 'qmm-o' }, 'Nội dung các ô, mỗi dòng một ô (' + MIN + '–' + MAX + ' ô, tối đa 30 ký tự)'),
      ta,
      h('div', { class: 'hang-nut' },
        h('button', { class: 'btn primary', type: 'button', onclick: function () {
          var list = ta.value.split('\n').map(function (x) { return x.trim().slice(0, 30); }).filter(Boolean);
          if (list.length < MIN) { LX.toast('Cần ít nhất ' + MIN + ' ô'); return; }
          if (list.length > MAX) LX.toast('Chỉ lấy ' + MAX + ' ô đầu');
          var c = LX.cfg.mod[ID] = LX.cfg.mod[ID] || {}; c.items = list.slice(0, MAX); LX.save(); newRound(); LX.toast('Đã lưu vòng quay ' + Math.min(MAX, list.length) + ' ô');
        } }, 'Lưu và làm mới vòng'),
        h('button', { class: 'btn ghost', type: 'button', onclick: function () {
          if (!LX.players().length) { LX.toast('Chưa có người chơi trong danh sách'); return; }
          ta.value = LX.players().map(function (p) { return p.name; }).join('\n');
        } }, 'Lấy tên người chơi'),
        h('button', { class: 'btn ghost', type: 'button', onclick: function () { ta.value = MAC_DINH.join('\n'); } }, 'Mẫu thử thách')));
  }

  LX.register({
    id: ID, seal: 'May', cat: 'tiec', featured: true, name: 'Vòng quay may mắn', minPlayers: 0,
    short: 'Vòng quay tự đặt nội dung: phần thưởng, thử thách hay tên người chơi. Quay trúng người nào có thể mở bao lì xì cho người đó.',
    tags: ['Tự tuỳ chỉnh', 'Chiếu lên TV'],
    rules: [
      'Mỗi ô có cơ hội trúng như nhau; kết quả được chọn trước rồi vòng quay dừng đúng ô đó.',
      'Sửa nội dung, số ô (' + MIN + '–' + MAX + ') ở mục Tuỳ chỉnh. Bấm “Lấy tên người chơi” để quay chọn người.',
      'Bật “Bỏ ô vừa trúng” để chọn lần lượt không trùng, ví dụ chia thứ tự nhận lì xì.',
      'Trúng tên một người chơi thì có thể mở bao theo mệnh giá và tỉ lệ ở Cài đặt; tiền ghi vào Bảng lộc.'
    ],
    init: init, render: render, settings: settings
  });

  // Tự kiểm tra: góc dừng luôn đưa đúng ô vào dưới kim
  (function () {
    for (var n = 2; n <= 24; n += 5) for (var i = 0; i < n; i++) for (var l = -0.35; l <= 0.35; l += 0.35) {
      var g = gocDung(Math.random() * 40, i, n, l);
      console.assert(oDuoiKim(g, n) === i, 'quay-may-man: sai ô dưới kim', n, i, l);
    }
  })();
})();
