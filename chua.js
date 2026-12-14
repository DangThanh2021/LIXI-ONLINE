/* Trang “Đi chùa online”: gõ mõ tích công đức, tụng kinh cầu xuân (phiên bản meme). */
(function () {
  'use strict';
  var h = LX.h, KEY = 'lixi-cong-duc';
  var AM_MO = './assets/SoundEffect/go_mo.mp3', BAT_DAU = 0.14; // file có 0,14 giây im lặng ở đầu

  var CONG_DUC = ['Công đức +1', 'Nghiệp −1', 'Phiền não −1', 'Deadline −1', 'Lì xì +1', 'Bình tĩnh +1', 'Tiền +1', 'Mỡ bụng −1',
    'Người yêu cũ −1', 'May mắn +1', 'Sức khoẻ +1', 'Nợ −1', 'Lương +1', 'Drama −1', 'Thông minh +1', 'Đẹp trai/xinh gái +1', 'Bị hỏi lương −1'];
  var KINH = [
    'Nam mô A Di Đà Phật',
    'Con xin năm mới lương tăng, deadline giảm',
    'Cầu cho ví dày, bụng mỏng, ăn bánh chưng không tăng cân',
    'Cầu cho Tết này không ai hỏi bao giờ lấy vợ, bao giờ lấy chồng',
    'Cầu cho người yêu cũ hạnh phúc, ở thật xa',
    'Cầu cho lì xì năm nay dày hơn năm ngoái',
    'Cầu cho sếp hiền, đồng nghiệp ít drama',
    'Cầu cho wifi mạnh, pin đầy, không bao giờ hết dung lượng',
    'Cầu cho cả nhà mạnh khoẻ, bình an, vạn sự như ý',
    'Nam mô A Di Đà Phật'
  ];
  var MOC = { 108: 'Đủ 108 tiếng mõ, Phật Tổ đã “seen” 🙏', 500: '500 công đức: được miễn bị hỏi “lương bao nhiêu” một lần', 1000: '1.000 công đức: thanh tịnh như wifi không mật khẩu', 5000: '5.000 công đức: chính thức thành cao tăng của nhóm chat' };

  var mo = '<svg viewBox="0 -40 260 260" aria-hidden="true"><defs><radialGradient id="mo-go" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#e29a55"/><stop offset=".55" stop-color="#9a5320"/><stop offset="1" stop-color="#4f260b"/></radialGradient></defs>' +
    '<ellipse cx="130" cy="204" rx="92" ry="11" fill="rgba(0,0,0,.35)"/>' +
    '<g class="mo-than"><path d="M38 132C38 72 88 42 138 44C194 46 226 86 223 132C220 174 182 198 130 198C78 198 38 180 38 132Z" fill="url(#mo-go)" stroke="#3a1a06" stroke-width="3"/>' +
    '<path d="M68 142C100 164 170 166 202 140" stroke="#2a1205" stroke-width="10" stroke-linecap="round" fill="none"/>' +
    '<path d="M86 104q10-12 22 0M110 92q10-12 22 0M134 92q10-12 22 0" stroke="rgba(58,26,6,.55)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="186" cy="104" r="7" fill="#2a1205"/><circle cx="188" cy="102" r="2" fill="#f3d3a8"/>' +
    '<ellipse cx="98" cy="78" rx="30" ry="12" fill="rgba(255,255,255,.2)" transform="rotate(-22 98 78)"/></g>' +
    '<g class="mo-dui"><path d="M244 18L162 27" stroke="#5a2e0c" stroke-width="13" stroke-linecap="round"/><path d="M244 18L162 27" stroke="#c98b4c" stroke-width="8" stroke-linecap="round"/><circle cx="150" cy="28" r="15" fill="#7a3d12" stroke="#3a1a06" stroke-width="3"/></g></svg>';
  var nhang = '<svg class="nhang" viewBox="0 0 120 160" aria-hidden="true"><g class="khoi" fill="none" stroke="rgba(255,240,220,.5)" stroke-width="3" stroke-linecap="round"><path d="M40 40c-8-10 8-18 0-30"/><path d="M60 34c-8-10 8-18 0-28"/><path d="M80 40c-8-10 8-18 0-30"/></g>' +
    '<g stroke-linecap="round" stroke-width="4"><path d="M40 44V120M60 38V120M80 44V120" stroke="#c0392b"/><path d="M40 44v-3M60 38v-3M80 44v-3" stroke="#ffb74d"/></g>' +
    '<path d="M22 118h76l-8 34H30Z" fill="#d4af37" stroke="#8a6414" stroke-width="2"/></svg>';

  function page(app) {
    var cong = Number(localStorage.getItem(KEY)) || 0, combo = 0, lastGo = 0, tung = null, dong = 0;
    var am; try { am = new Audio(AM_MO); am.preload = 'auto'; } catch (e) { am = null; }
    var dem = h('b', null, cong.toLocaleString('vi-VN'));
    var comboEl = h('span', { class: 'chua-combo', 'aria-live': 'polite' });
    var kinhEl = h('p', { class: 'chua-kinh', 'aria-live': 'polite' }, 'Bấm vào mõ để tích công đức. Phím cách cũng được.');
    var nutMo = h('button', { class: 'chua-mo', type: 'button', 'aria-label': 'Gõ mõ', html: mo, onclick: go });
    var nutTung = h('button', { class: 'btn primary lon', type: 'button', onclick: batTung }, 'Tụng kinh (tự gõ)');

    function go() {
      cong++; try { localStorage.setItem(KEY, cong); } catch (e) { /* bỏ qua */ }
      dem.textContent = cong.toLocaleString('vi-VN');
      var now = Date.now(); combo = now - lastGo < 700 ? combo + 1 : 1; lastGo = now;
      comboEl.textContent = combo >= 5 ? 'Combo x' + combo + (combo >= 30 ? ' · thành tâm quá!' : '') : '';
      if (am) { try { var a = am.cloneNode(); a.currentTime = BAT_DAU; a.play().catch(function () {}); } catch (e) { /* bỏ qua */ } }
      try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) { /* bỏ qua */ }
      nutMo.classList.remove('go'); void nutMo.offsetWidth; nutMo.classList.add('go');
      var bay = h('span', { class: 'chua-bay', style: { left: (25 + Math.random() * 50) + '%' } }, CONG_DUC[cong % 9 === 0 ? 0 : LX.rint(CONG_DUC.length)]);
      bay.addEventListener('animationend', function () { bay.remove(); });
      khung.append(bay);
      if (MOC[cong]) { LX.toast(MOC[cong]); LX.confetti(); }
    }

    // Giọng nam tiếng Việt cho ra chất sư thầy; Edge có sẵn giọng online “Nam Minh”, Chrome máy tính thì không có giọng Việt
    function giongViet() {
      var vs = window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return /^vi/i.test(v.lang); }) : [];
      return vs.filter(function (v) { return /Nam ?Minh/i.test(v.name); })[0] || vs[0] || null;
    }
    var daBao = false;
    function noi(text) {
      kinhEl.textContent = text;
      try {
        var v = giongViet();
        if (!v) {
          if (!daBao) { daBao = true; LX.toast('Máy chưa có giọng đọc tiếng Việt. Mở bằng Edge hoặc điện thoại để nghe tụng.'); }
          return;
        }
        var u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.8; u.pitch = 0.7;
        speechSynthesis.speak(u);
      } catch (e) { /* trình duyệt không đọc được thì chỉ hiện chữ */ }
    }
    function batTung() {
      if (tung) return dungTung();
      dong = 0; noi(KINH[0]);
      nutTung.textContent = 'Dừng tụng';
      // Mỗi 6 tiếng mõ chuyển sang câu kinh tiếp theo
      tung = setInterval(function () { go(); if (++dong % 6 === 0) noi(KINH[(dong / 6) % KINH.length]); }, 650);
    }
    function dungTung() {
      clearInterval(tung); tung = null;
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ }
      nutTung.textContent = 'Tụng kinh (tự gõ)';
    }
    function phim(e) {
      if (e.code !== 'Space' || e.repeat || document.querySelector('.ph') || /INPUT|TEXTAREA|BUTTON/.test(document.activeElement && document.activeElement.tagName)) return;
      e.preventDefault(); go();
    }

    var khung = h('div', { class: 'chua-khung' }, h('div', { class: 'nhang-trai', html: nhang }), nutMo, h('div', { class: 'nhang-phai', html: nhang }));
    app.append(h('div', { class: 'wrap canh-vao chua' },
      h('div', { class: 'game-head' },
        h('h1', { class: 'game-title' }, 'Chùa Online · Cầu xuân'),
        h('p', { class: 'game-short' }, 'Không cần chen lấn, không lo mất dép. Gõ mõ tại gia, công đức về tận ví.')),
      h('div', { class: 'chua-dem' }, h('span', null, 'Công đức'), dem, comboEl),
      khung,
      kinhEl,
      h('div', { class: 'hang-nut chua-nut' }, nutTung,
        LX.confirmBtn('Hoàn công đức', 'Chắc chưa? Bấm lần nữa', function () {
          cong = 0; try { localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
          dem.textContent = '0'; LX.toast('Đã hoàn công đức về 0. Tu lại từ đầu nhé');
        }))));
    addEventListener('keydown', phim); addEventListener('lx-phao-hoa', dungTung);
    return function () { dungTung(); removeEventListener('keydown', phim); removeEventListener('lx-phao-hoa', dungTung); };
  }

  (LX.pages = LX.pages || {})['di-chua'] = page;
})();
