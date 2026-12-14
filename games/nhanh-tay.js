/* Module: Ai nhanh tay hơn. Đo phản xạ: đếm ngược, chờ tín hiệu ngẫu nhiên, chạm thật nhanh. Bảng xếp hạng theo thành tích tốt nhất. */
(function () {
  'use strict';
  var h = LX.h, ID = 'nhanh-tay', KHACH = -1, NHANH_NHAT = 100; // dưới 100 ms là đoán trước, không phải phản xạ

  function init() { return { ai: null, ket: {} }; }
  function tom(ket) { // bảng xếp hạng: ai có thành tích thì xếp theo ms tốt nhất
    return Object.keys(ket).filter(function (k) { return ket[k].best; })
      .sort(function (a, b) { return ket[a].best - ket[b].best; });
  }
  function tb(ds) { return ds.length ? Math.round(ds.reduce(function (s, x) { return s + x; }, 0) / ds.length) : 0; }

  function render(el, s, redraw) {
    var P = LX.players(), hen = [], raf = 0, pha = 'cho', t0 = 0;
    if (s.ai == null || (s.ai !== KHACH && !P[s.ai])) s.ai = P.length ? 0 : KHACH;
    var ten = function () { return s.ai === KHACH ? 'Khách' : LX.name(s.ai); };
    var chu = h('b', null), phu = h('span', null);
    var pad = h('button', { class: 'nt-pad cho', type: 'button', 'aria-live': 'assertive' }, chu, phu);
    var bang = h('div', { class: 'khoi-phu' });

    el.append(
      h('div', { class: 'thanh-luot' }, h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Người bấm'), h('strong', { class: 'luot-ten' }, ten())),
        P.length > 1 ? h('button', { class: 'btn ghost nho-btn', type: 'button', onclick: function () { s.ai = (s.ai + 1) % P.length; LX.save(); redraw(); } }, 'Người tiếp theo →') : null),
      P.length ? h('div', { class: 'nhom-chon' }, LX.playerChips(function (i) { if (pha !== 'cho' && pha !== 'kq' && pha !== 'som') return; s.ai = i; LX.save(); redraw(); }, { selected: s.ai })) : '', // append() in chữ "null" nếu truyền null
      h('div', { class: 'nt' }, pad, bang));
    dat('cho', 'Chạm để bắt đầu', 'Hoặc nhấn phím cách. Chờ màu xanh rồi mới bấm.');
    veBang();

    pad.addEventListener('pointerdown', function (e) { e.preventDefault(); bam(); });
    pad.addEventListener('click', function (e) { if (e.detail === 0) bam(); }); // Enter/Space khi đang focus nút
    function phim(e) {
      if (e.code !== 'Space' || e.repeat || document.querySelector('.overlay') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
      if (document.activeElement === pad) return; // nút tự xử lý qua click
      e.preventDefault(); bam();
    }
    function an() { if (document.hidden && (pha === 'dem' || pha === 'doi' || pha === 'bam')) { huy(); dat('cho', 'Đã tạm dừng', 'Chạm để bắt đầu lại.'); } }
    addEventListener('keydown', phim);
    document.addEventListener('visibilitychange', an);

    function dat(p, a, b) { pha = p; pad.className = 'nt-pad ' + p; chu.textContent = a; phu.textContent = b || ''; }
    function huy() { hen.forEach(clearTimeout); hen = []; cancelAnimationFrame(raf); }
    function bam() {
      if (pha === 'cho' || pha === 'kq' || pha === 'som') return batDau();
      if (pha === 'dem' || pha === 'doi') { huy(); ghi(null); return dat('som', 'Sớm quá!', 'Chưa có tín hiệu. Chạm để thử lại.'); }
      if (pha === 'bam') {
        var ms = Math.round(performance.now() - t0);
        huy();
        if (ms < NHANH_NHAT) { ghi(null); return dat('som', 'Đoán trước rồi!', ms + ' ms là nhanh hơn phản xạ của người. Chạm để thử lại.'); }
        var k = ghi(ms);
        dat('kq', ms + ' ms', (k.moi ? 'Kỷ lục mới của ' + ten() + '! ' : 'Tốt nhất: ' + k.best + ' ms. ') + 'Chạm để thử lại.');
        if (k.dauBang) LX.confetti();
      }
    }
    function batDau() {
      huy();
      var n = 3;
      dat('dem', String(n), 'Chuẩn bị…');
      (function dem() {
        hen.push(setTimeout(function () {
          n--;
          if (n > 0) { chu.textContent = String(n); dem(); return; }
          dat('doi', 'Chờ…', 'Đừng bấm khi còn màu đỏ');
          hen.push(setTimeout(function () {
            dat('bam', 'BẤM!', '');
            t0 = performance.now();
            raf = requestAnimationFrame(function () { t0 = performance.now(); }); // tính từ lúc màu xanh thực sự hiện lên
          }, 1200 + Math.random() * 3300));
        }, 650));
      })();
    }
    function ghi(ms) {
      var r = s.ket[ten()] = s.ket[ten()] || { best: 0, lan: [], som: 0 };
      if (ms == null) { r.som++; LX.save(); veBang(); return r; }
      var dauCu = tom(s.ket)[0];
      var moi = !r.best || ms < r.best;
      if (moi) r.best = ms;
      r.lan.push(ms); if (r.lan.length > 5) r.lan.shift();
      LX.save(); veBang();
      return { best: r.best, moi: moi, dauBang: moi && tom(s.ket)[0] === ten() && (dauCu !== ten() || Object.keys(s.ket).length === 1) };
    }
    function veBang() {
      var ds = tom(s.ket);
      bang.replaceChildren(h('h3', null, 'Bảng xếp hạng phản xạ'),
        ds.length ? h('table', { class: 'bang bang-gon' },
          h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, 'Người chơi'), h('th', { class: 'so' }, 'Tốt nhất'), h('th', { class: 'so' }, 'TB 5 lần'), h('th', { class: 'so' }, 'Sớm'))),
          h('tbody', null, ds.map(function (k, i) {
            var r = s.ket[k];
            return h('tr', { class: i === 0 ? 'dau' : '' }, h('td', null, i + 1), h('td', null, k), h('td', { class: 'so' }, r.best + ' ms'), h('td', { class: 'so' }, tb(r.lan) + ' ms'), h('td', { class: 'so' }, r.som));
          })))
          : h('p', { class: 'nho' }, 'Chưa có thành tích. Người nhanh nhất sẽ đứng đầu bảng.'));
    }

    return function () { huy(); removeEventListener('keydown', phim); document.removeEventListener('visibilitychange', an); };
  }

  LX.register({
    id: ID, seal: 'Nhanh', cat: 'doi-khang', featured: true, name: 'Ai nhanh tay hơn', minPlayers: 0,
    short: 'Đếm ngược, chờ ô chuyển xanh rồi chạm thật nhanh. Đo phản xạ bằng mili giây, ai nhanh nhất đứng đầu bảng.',
    tags: ['Phản xạ', 'Trẻ em thích'],
    rules: [
      'Chọn người bấm, chạm vào ô lớn (hoặc phím cách) để bắt đầu: đếm 3, 2, 1 rồi ô chuyển đỏ.',
      'Sau 1–4,5 giây ngẫu nhiên ô chuyển xanh: chạm càng nhanh càng tốt, thời gian tính bằng mili giây.',
      'Chạm khi chưa xanh, hoặc dưới ' + NHANH_NHAT + ' ms (đoán trước), bị tính một lần bấm sớm.',
      'Chơi bao nhiêu lượt tuỳ ý; bảng xếp hạng lấy thành tích tốt nhất của mỗi người.',
      'Thời gian phụ thuộc màn hình và cảm ứng của máy: so tài công bằng nhất khi mọi người dùng chung một máy.'
    ],
    init: init, render: render
  });

  console.assert(tb([100, 200, 300]) === 200 && tom({ a: { best: 300 }, b: { best: 200 }, c: { best: 0 } }).join() === 'b,a', 'nhanh-tay: sai xếp hạng');
})();
