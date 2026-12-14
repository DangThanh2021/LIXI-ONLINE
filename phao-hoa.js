/* Bắn pháo hoa đón Tết: màn toàn màn hình, đếm ngược giao thừa, màn kết hiện chữ 2027, chạm để tự bắn. Âm thanh tự tạo bằng Web Audio. */
(function () {
  'use strict';
  var h = LX.h, TAU = Math.PI * 2;
  var MAU = ['#ff3b3b', '#ffd54f', '#ffe3a1', '#ff7ab6', '#7cf7ff', '#9dff7a', '#c08bff', '#ff9f43', '#ffffff'];
  var KIEU = ['cuc', 'cuc', 'vong', 'lieu', 'tim', 'kep', 'sao', 'mai', 'dao'];
  var dangMo = false;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[LX.rint(a.length)]; }

  function moMan() {
    if (dangMo) return;
    dangMo = true;
    dispatchEvent(new Event('lx-phao-hoa')); // báo các trang khác (vd. chùa đang tụng kinh) dừng lại
    // Hiệu ứng nhẹ: ít hạt, độ phân giải 1x, ít tên lửa; lấy theo Cài đặt, đổi được ngay trong màn
    var nhe = LX.lowFx(), dpr = 1, W = 0, H = 0;
    function capHat() { return nhe ? 900 : 2500; }
    var cv = h('canvas', { class: 'ph-canvas', 'aria-hidden': 'true' });
    var chu = h('div', { class: 'ph-chu', 'aria-live': 'polite' });
    var nutDem = h('button', { class: 'btn ghost', type: 'button', onclick: function () { demNguoc(); } }, 'Đếm ngược lại');
    var nutNhe = h('button', { class: 'btn ghost', type: 'button', 'aria-pressed': String(nhe), onclick: function () { nhe = !nhe; nutNhe.setAttribute('aria-pressed', String(nhe)); nutNhe.textContent = nhe ? 'Hiệu ứng đầy đủ' : 'Hiệu ứng nhẹ'; doiCo(); } }, nhe ? 'Hiệu ứng đầy đủ' : 'Hiệu ứng nhẹ');
    var nutAm = h('button', { class: 'btn ghost', type: 'button', onclick: function () { tat = !tat; nutAm.textContent = tat ? 'Bật tiếng' : 'Tắt tiếng'; if (master) master.gain.value = tat ? 0 : 0.7; } }, 'Tắt tiếng');
    var ov = h('div', { class: 'ph', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bắn pháo hoa đón Tết' },
      cv, chu,
      h('p', { class: 'ph-goi-y' }, 'Chạm vào bầu trời để tự bắn'),
      h('div', { class: 'ph-nut' }, nutDem, nutNhe, nutAm, h('button', { class: 'btn primary', type: 'button', onclick: dong }, 'Đóng')));
    var ctx = cv.getContext('2d'), rockets = [], parts = [], hen = [], raf = 0, last = performance.now(), auto = 1.5, demDang = false;

    /* ---------- Âm thanh ---------- */
    var ac = null, noise = null, master = null, tat = false;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      var len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      noise = buf;
      // Bộ nén để màn kết nổ dồn dập không bị rè
      var comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = 0.7;
      master.connect(comp); comp.connect(ac.destination);
    } catch (e) { ac = null; }

    function tiengNo(lon) {
      if (!ac || tat) return;
      var t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), dai = lon ? 1.8 : 1.1;
      s.buffer = noise; s.playbackRate.value = rand(0.7, 1.1);
      f.type = 'lowpass'; f.frequency.setValueAtTime(lon ? 1000 : 1800, t); f.frequency.exponentialRampToValueAtTime(90, t + dai);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lon ? 1 : 0.55, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, rand(0, 0.5)); s.stop(t + dai);
    }
    function tiengRit() {
      if (!ac || tat) return;
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), dai = rand(0.7, 1.1);
      o.type = 'sine'; o.frequency.setValueAtTime(rand(380, 520), t); o.frequency.exponentialRampToValueAtTime(rand(1200, 1700), t + dai);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dai);
    }
    function tiengLachTach() {
      if (!ac || tat) return;
      var t0 = ac.currentTime + 0.25;
      for (var k = 0; k < 14; k++) {
        var t = t0 + rand(0, 0.8), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = noise; f.type = 'highpass'; f.frequency.value = 2500;
        g.gain.setValueAtTime(rand(0.12, 0.3), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        s.connect(f); f.connect(g); g.connect(master); s.start(t, rand(0, 1.5)); s.stop(t + 0.05);
      }
    }

    /* ---------- Hạt và tên lửa ---------- */
    function hat(x, y, vx, vy, mau, o) {
      o = o || {};
      if (parts.length > capHat()) return;
      if (nhe && o.tx == null && !o.sang && Math.random() < 0.45) return; // chùm thưa đều thay vì bị cắt cụt khi chạm trần
      var life = o.life || rand(1.2, 1.9);
      parts.push({ x: x, y: y, vx: vx, vy: vy, mau: mau, life: life, max: life, size: o.size || rand(2, 3.2),
        drag: o.drag || 0.975, g: o.g != null ? o.g : 90, nhay: o.nhay, tx: o.tx, ty: o.ty, sang: o.sang });
    }

    function ban(x, y, kieu) {
      if (!W || document.hidden) return; // tab ẩn thì không dồn tên lửa chờ bắn
      x = x == null ? rand(W * 0.1, W * 0.9) : x;
      y = y == null ? rand(H * 0.1, H * 0.45) : y;
      var sx = x + rand(-W * 0.06, W * 0.06);
      rockets.push({ sx: sx, sy: H + 10, x: sx, y: H + 10, tx: x, ty: y, t: 0, dur: rand(0.9, 1.4), kieu: kieu || pick(KIEU), mau: pick(MAU) });
      tiengRit();
    }

    function no(r) {
      var x = r.x, y = r.y, s = Math.min(W, H) * rand(0.5, 0.75), mau = r.mau, mau2 = pick(MAU), n, i, a, v;
      hat(x, y, 0, 0, '#fff7d6', { life: 0.18, size: s * 0.35, g: 0, sang: true }); // chớp sáng lúc nổ
      if (r.kieu === 'vong') {
        n = 90; var nghieng = rand(0.35, 1);
        for (i = 0; i < n; i++) { a = i / n * TAU; hat(x, y, Math.cos(a) * s, Math.sin(a) * s * nghieng, mau); }
      } else if (r.kieu === 'lieu') {
        for (i = 0; i < 110; i++) { a = rand(0, TAU); v = s * Math.sqrt(Math.random()) * 0.8; hat(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 4 ? '#ffcf6b' : '#fff1c1', { life: rand(2.4, 3.2), drag: 0.965, g: 55, size: 1.8 }); }
      } else if (r.kieu === 'tim') {
        for (i = 0; i < 100; i++) {
          a = i / 100 * TAU;
          var hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          hat(x, y, hx / 17 * s, hy / 17 * s, i % 3 ? '#ff4f8b' : '#ffd1e0', { g: 40 });
        }
      } else if (r.kieu === 'kep') {
        for (i = 0; i < 70; i++) { a = rand(0, TAU); hat(x, y, Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45, mau2); }
        for (i = 0; i < 100; i++) { a = rand(0, TAU); v = s * rand(0.85, 1); hat(x, y, Math.cos(a) * v, Math.sin(a) * v, mau); }
      } else if (r.kieu === 'sao') {
        for (i = 0; i < 120; i++) { a = rand(0, TAU); v = s * rand(0.2, 1); hat(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? '#ffffff' : '#ffe3a1', { nhay: true, life: rand(1.6, 2.4) }); }
        tiengLachTach();
      } else if (r.kieu === 'mai' || r.kieu === 'dao') {
        // Năm cánh hoa: tốc độ theo |cos(2,5θ)|
        var mHoa = r.kieu === 'mai' ? ['#ffd54f', '#ffe082', '#ff9f1a'] : ['#ff8fb8', '#ffc1d6', '#ff4f8b'], xoay = rand(0, TAU);
        for (i = 0; i < 150; i++) {
          a = i / 150 * TAU; v = s * (0.25 + 0.75 * Math.abs(Math.cos(2.5 * a))) * rand(0.92, 1);
          hat(x, y, Math.cos(a + xoay) * v, Math.sin(a + xoay) * v, mHoa[i % 3], { g: 50 });
        }
        for (i = 0; i < 20; i++) { a = rand(0, TAU); hat(x, y, Math.cos(a) * s * 0.12, Math.sin(a) * s * 0.12, '#fff3c4', { g: 30 }); }
      } else {
        for (i = 0; i < 130; i++) { a = rand(0, TAU); v = s * (0.35 + 0.65 * Math.sqrt(Math.random())); hat(x, y, Math.cos(a) * v, Math.sin(a) * v, Math.random() < 0.15 ? '#ffffff' : mau); }
      }
      tiengNo(r.kieu === 'lieu' || r.kieu === 'mai' || r.kieu === 'dao');
    }

    // Các hạt bay tụ lại thành chữ (lấy mẫu điểm ảnh của chữ vẽ trên canvas phụ)
    function chuHat(text) {
      var fs = Math.min(W * 0.26, H * 0.32, 280), c = document.createElement('canvas'), k = c.getContext('2d'), buoc = Math.max(nhe ? 7 : 4, Math.round(fs / (nhe ? 26 : 42)));
      var font = '900 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif', cx = W / 2, cy = H * 0.3;
      k.font = font;
      // Chỉ vẽ và đọc khung quanh chữ, không đọc cả màn hình
      var bw = Math.ceil(k.measureText(text).width + fs * 0.2), bh = Math.ceil(fs * 1.4), x0 = cx - bw / 2, y0 = cy - bh / 2;
      c.width = bw; c.height = bh;
      k.font = font; k.textAlign = 'center'; k.textBaseline = 'middle';
      k.fillText(text, bw / 2, bh / 2);
      var px = k.getImageData(0, 0, bw, bh).data;
      for (var y = 0; y < bh; y += buoc) for (var x = 0; x < bw; x += buoc) {
        if (px[(y * bw + x) * 4 + 3] > 128) {
          var a = rand(0, TAU), v = rand(50, 400);
          hat(cx, cy, Math.cos(a) * v, Math.sin(a) * v, Math.random() < 0.5 ? '#ffd54f' : '#ff5a4a', { tx: x0 + x + rand(-2, 2), ty: y0 + y + rand(-2, 2), life: rand(4.5, 5.5), g: 0, size: rand(2, 3), nhay: Math.random() < 0.25 });
        }
      }
      tiengNo(true); tiengLachTach();
    }

    function buoc(t) {
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(5,2,14,0.2)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (!demDang && (auto -= dt) <= 0) { ban(); if (!nhe && Math.random() < 0.3) ban(); auto = nhe ? rand(0.9, 1.8) : rand(0.35, 1.1); }
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i]; r.t += dt;
        var k = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - k, 2);
        r.x = r.sx + (r.tx - r.sx) * e; r.y = r.sy + (r.ty - r.sy) * e;
        if (!nhe || Math.random() < 0.35) hat(r.x, r.y, rand(-15, 15), rand(20, 60), '#ffcf8a', { life: 0.45, size: 1.5, g: 40 });
        ctx.fillStyle = '#fff3c4'; ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);
        if (k >= 1) { rockets.splice(i, 1); no(r); }
      }
      for (var j = parts.length - 1; j >= 0; j--) {
        var p = parts[j]; p.life -= dt;
        // Xoá bằng cách đưa phần tử cuối (đã xử lý ở frame này) vào chỗ trống; chế độ 'lighter' không phụ thuộc thứ tự vẽ
        if (p.life <= 0) { parts[j] = parts[parts.length - 1]; parts.pop(); continue; }
        if (p.tx != null && p.life > 1.2) {
          var f = Math.min(1, dt * 3.2); p.x += (p.tx - p.x) * f; p.y += (p.ty - p.y) * f;
          if (p.life < 1.3) { p.vx = rand(-20, 20); p.vy = rand(0, 30); p.g = 60; }
        } else {
          var dr = Math.pow(p.drag, dt * 60);
          p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        }
        if (p.nhay && Math.random() < 0.45) continue;
        var al = Math.min(1, p.life / p.max * 1.4);
        if (p.sang) {
          var gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          gr.addColorStop(0, 'rgba(255,240,200,' + al * 0.55 + ')'); gr.addColorStop(1, 'rgba(255,200,120,0)');
          ctx.fillStyle = gr; ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
          continue;
        }
        ctx.globalAlpha = al; ctx.fillStyle = p.mau;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(buoc);
    }

    /* ---------- Kịch bản ---------- */
    function henGio(fn, ms) { hen.push(setTimeout(fn, ms)); }
    function hienChu(cls, kids) {
      chu.className = 'ph-chu'; void chu.offsetWidth;
      chu.className = 'ph-chu ' + cls; chu.replaceChildren.apply(chu, kids);
    }
    function demNguoc() {
      hen.forEach(clearTimeout); hen = []; demDang = true; nutDem.disabled = true;
      for (var s = 10; s >= 1; s--) (function (s) {
        henGio(function () { hienChu('so', [String(s)]); if (s <= 3 || s % 2 === 0) ban(null, rand(H * 0.25, H * 0.5), s <= 3 ? 'kep' : 'cuc'); }, (10 - s) * 1000);
      })(s);
      henGio(manKet, 10000);
    }
    function manKet() {
      hienChu('chuc', [h('b', null, 'Chúc Mừng Năm Mới'), h('span', null, 'Xuân Đinh Mùi 2027')]);
      chuHat('2027');
      for (var i = 0; i < (nhe ? 12 : 32); i++) henGio(function () { ban(null, null, pick(KIEU)); }, rand(0, 4200));
      henGio(function () { demDang = false; nutDem.disabled = false; }, 4500);
      try { if (navigator.vibrate) navigator.vibrate([80, 60, 80, 60, 200]); } catch (e) { /* bỏ qua */ }
    }

    function doiCo() {
      W = innerWidth; H = innerHeight; dpr = nhe ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#05020e'; ctx.fillRect(0, 0, W, H);
    }
    function phim(e) { if (e.key === 'Escape') dong(); }
    function dong() {
      cancelAnimationFrame(raf); hen.forEach(clearTimeout);
      removeEventListener('resize', doiCo); removeEventListener('keydown', phim); removeEventListener('hashchange', dong);
      if (ac) { try { ac.close(); } catch (e) { /* bỏ qua */ } }
      ov.remove(); dangMo = false;
    }

    cv.addEventListener('pointerdown', function (e) { ban(e.clientX, e.clientY); });
    addEventListener('resize', doiCo); addEventListener('keydown', phim); addEventListener('hashchange', dong);
    document.body.append(ov);
    doiCo();
    raf = requestAnimationFrame(function (t) { last = t; buoc(t); });
    demNguoc();
    ov.querySelector('.btn.primary').focus();
  }

  var nut = document.getElementById('phao-hoa');
  if (nut) nut.addEventListener('click', moMan);
  LX.phaoHoa = moMan;
})();
