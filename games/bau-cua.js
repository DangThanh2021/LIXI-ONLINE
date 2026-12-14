/* Module: Bầu cua Tết. Chơi bằng xu ảo, không ghi Bảng lộc, không quy đổi tiền thật. */
(function () {
  'use strict';
  var h = LX.h, ID = 'bau-cua', XU_DAU = 1000, MUC = [50, 100, 200, 500], BAN = -1;
  var MAT = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'];
  var TEN = { bau: 'Bầu', cua: 'Cua', tom: 'Tôm', ca: 'Cá', ga: 'Gà', nai: 'Nai' };
  var VE = {
    bau: '<path d="M32 14V6" stroke="#5d4037" stroke-width="3" stroke-linecap="round"/><path d="M33 8c4-3 9-2 11 1" stroke="#33691e" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32" cy="22" r="9" fill="#9ccc65"/><circle cx="32" cy="42" r="16" fill="#7cb342"/><ellipse cx="26" cy="38" rx="4" ry="6" fill="#c5e1a5" opacity=".6"/>',
    cua: '<g stroke="#8c1217" stroke-width="3" stroke-linecap="round"><path d="M14 40l-9 3M15 46l-8 7M50 40l9 3M49 46l8 7M21 31L13 18M43 31l8-13"/></g><circle cx="12" cy="15" r="6" fill="#e64a19"/><circle cx="52" cy="15" r="6" fill="#e64a19"/><ellipse cx="32" cy="41" rx="19" ry="13" fill="#e64a19"/><circle cx="26" cy="35" r="2.6" fill="#fff"/><circle cx="38" cy="35" r="2.6" fill="#fff"/>',
    tom: '<path d="M45 15C31 13 17 23 17 38c0 9 7 15 15 15" fill="none" stroke="#ff7043" stroke-width="12" stroke-linecap="round"/><path d="M31 53l-9 6M31 53l1 8" stroke="#ff7043" stroke-width="4" stroke-linecap="round"/><path d="M47 14l11-8M47 15h13" stroke="#bf360c" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="18" r="2.2" fill="#3b0b0d"/>',
    ca: '<path d="M44 32l15-11v22z" fill="#0288d1"/><ellipse cx="27" cy="32" rx="20" ry="12" fill="#29b6f6"/><path d="M30 22c4 4 4 16 0 20" stroke="#0277bd" stroke-width="2" fill="none"/><circle cx="16" cy="29" r="2.6" fill="#0d2b3a"/>',
    ga: '<path d="M44 34c9-9 16-2 13 8-6-3-9 1-13 3z" fill="#ef6c00"/><circle cx="30" cy="38" r="16" fill="#fff3e0" stroke="#8d6e63" stroke-width="2"/><path d="M21 22c1-6 6-7 7-1 1-6 6-6 7 0 2-5 7-3 5 3z" fill="#e53935"/><path d="M14 35l-8 3 8 3z" fill="#ffb300"/><circle cx="21" cy="32" r="2.4" fill="#3b0b0d"/><path d="M15 42c0 4 3 6 5 4" stroke="#e53935" stroke-width="3" fill="none" stroke-linecap="round"/>',
    nai: '<path d="M23 21L14 8M14 8l-5 6M14 8l6-4M41 21l9-13M50 8l5 6M50 8l-6-4" stroke="#6d4c41" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="18" cy="27" rx="6" ry="3.5" fill="#8d6e63" transform="rotate(-25 18 27)"/><ellipse cx="46" cy="27" rx="6" ry="3.5" fill="#8d6e63" transform="rotate(25 46 27)"/><ellipse cx="32" cy="37" rx="13" ry="18" fill="#a1887f"/><circle cx="27" cy="33" r="2.4" fill="#3b0b0d"/><circle cx="37" cy="33" r="2.4" fill="#3b0b0d"/><ellipse cx="32" cy="50" rx="5" ry="3.5" fill="#3e2723"/>'
  };
  function icon(k) { return h('span', { class: 'bc-icon', html: '<svg viewBox="0 0 64 64" aria-hidden="true">' + VE[k] + '</svg>' }); }

  // Luật: mỗi cửa có cược, ra n mặt trùng thì được n lần tiền cược (giữ vốn); không ra thì mất tiền cược
  function traThuong(cuoc, d) {
    var loi = 0;
    Object.keys(cuoc || {}).forEach(function (k) {
      var n = d.filter(function (x) { return x === k; }).length, t = cuoc[k] || 0;
      loi += n ? t * n : -t;
    });
    return loi;
  }
  function tong(c) { return Object.keys(c || {}).reduce(function (s, k) { return s + (c[k] || 0); }, 0); }
  function dsNguoi() { return LX.players().length ? LX.players().map(function (_, i) { return i; }) : [BAN]; }
  function ten(i) { return i === BAN ? 'Bạn' : LX.name(i); }
  function init() {
    var xu = {}; dsNguoi().forEach(function (i) { xu[i] = XU_DAU; });
    return { xu: xu, cuoc: {}, lich: [], last: null, ai: dsNguoi()[0], muc: 100, van: 0 };
  }

  function render(el, s, redraw) {
    var hen = [], dangLac = false, ds = dsNguoi();
    if (ds.indexOf(s.ai) < 0) s.ai = ds[0];
    ds.forEach(function (i) { if (s.xu[i] == null) s.xu[i] = XU_DAU; });
    var c = s.cuoc[s.ai] || {}, xu = s.xu[s.ai] || 0, con = xu - tong(c);
    var bat = h('div', { class: 'bc-bat', 'aria-hidden': 'true' });
    var dia = h('div', { class: 'bc-dia' + (s.last ? ' mo' : '') },
      h('div', { class: 'bc-xx' }, (s.last ? s.last.d : ['bau', 'cua', 'ca']).map(function (k) { return h('div', { class: 'bc-mat', title: TEN[k] }, icon(k)); })), bat);
    var nutLac = h('button', { class: 'btn primary lon', type: 'button', onclick: lac }, 'Lắc bát');
    var soCuoc = ds.filter(function (i) { return tong(s.cuoc[i]); }).length;

    el.append(
      h('div', { class: 'thanh-luot' },
        h('div', { class: 'luot' }, h('span', { class: 'luot-nhan' }, 'Đang đặt'), h('strong', { class: 'luot-ten' }, ten(s.ai))),
        h('span', { class: 'nho' }, 'Ván ' + (s.van + 1) + ' · ' + xu.toLocaleString('vi-VN') + ' xu, còn đặt được ' + con.toLocaleString('vi-VN'))),
      ds.length > 1 ? h('div', { class: 'nhom-chon' }, LX.playerChips(function (i) { s.ai = i; LX.save(); redraw(); }, { selected: s.ai })) : '', // append() in chữ "null" nếu truyền null
      h('div', { class: 'bc' },
        h('div', { class: 'bc-trai' },
          dia,
          s.last ? h('p', { class: 'bc-kq', 'aria-live': 'polite' }, 'Ra: ' + s.last.d.map(function (k) { return TEN[k]; }).join(' · ')) : h('p', { class: 'bc-kq' }, 'Đặt cửa rồi lắc bát'),
          nutLac,
          s.last && s.last.ds.length ? h('ul', { class: 'tx-ds' }, s.last.ds.map(function (x) {
            return h('li', { class: x.loi >= 0 ? 'an' : 'thua' }, ten(x.p) + (x.loi >= 0 ? ' +' : ' −') + Math.abs(x.loi).toLocaleString('vi-VN') + ' xu');
          })) : null,
          s.lich.length ? h('div', { class: 'bc-lich' }, h('span', { class: 'nho' }, 'Lịch sử ' + s.lich.length + ' ván gần nhất'),
            h('ol', null, s.lich.slice().reverse().map(function (d) { return h('li', null, d.map(function (k) { return h('span', { title: TEN[k] }, icon(k)); })); }))) : null),
        h('div', { class: 'bc-phai' },
          xu <= 0 ? h('div', { class: 'tx-hang chay' }, h('div', { class: 'tx-ten' }, h('b', null, ten(s.ai)), h('span', null, 'Cháy túi')),
            h('button', { class: 'btn ghost', type: 'button', onclick: function () { s.xu[s.ai] = 500; LX.save(); redraw(); } }, 'Xin lì xì 500 xu')) : null,
          LX.segmented('Mức mỗi lần chạm', MUC.map(function (m) { return [m, String(m)]; }), s.muc, function (m) { s.muc = m; LX.save(); redraw(); }),
          h('div', { class: 'bc-ban', role: 'group', 'aria-label': 'Bàn cược' }, MAT.map(function (k) {
            var cua = c[k] || 0, khac = ds.filter(function (i) { return i !== s.ai && (s.cuoc[i] || {})[k]; }).length;
            var trung = s.last && s.last.d.indexOf(k) >= 0;
            return h('button', { class: 'bc-o ' + k + (cua ? ' co' : '') + (trung ? ' trung' : ''), type: 'button', 'aria-label': TEN[k] + (cua ? ', đang cược ' + cua + ' xu' : ''), onclick: function () { dat(k); } },
              icon(k), h('b', null, TEN[k]),
              cua ? h('span', { class: 'bc-coc' }, cua.toLocaleString('vi-VN')) : null,
              khac ? h('span', { class: 'bc-khac' }, '+' + khac + ' người') : null);
          })),
          h('div', { class: 'hang-nut' },
            h('button', { class: 'btn ghost', type: 'button', disabled: !tong(c), onclick: function () { delete s.cuoc[s.ai]; LX.save(); redraw(); } }, 'Xoá cược của ' + ten(s.ai))),
          h('p', { class: 'nho' }, soCuoc ? soCuoc + ' người đã đặt cược.' : 'Chạm vào ô để đặt; chạm nhiều lần để tăng cược. Có thể đặt nhiều cửa.'),
          h('div', { class: 'khoi-phu' }, h('h3', null, 'Túi xu'),
            h('ol', { class: 'ds-diem' }, ds.slice().sort(function (a, b) { return (s.xu[b] || 0) - (s.xu[a] || 0); }).map(function (i) {
              return h('li', null, h('span', null, ten(i)), h('b', null, (s.xu[i] || 0).toLocaleString('vi-VN')));
            }))),
          h('p', { class: 'nho tx-luu-y' }, 'Chơi bằng xu ảo cho vui, không ghi vào Bảng lộc, không quy đổi ra tiền thật.'))));

    function dat(k) {
      if (dangLac) return;
      if (xu <= 0) { LX.toast(ten(s.ai) + ' đã cháy túi'); return; }
      var them = Math.min(s.muc, xu - tong(s.cuoc[s.ai]));
      if (them <= 0) { LX.toast('Hết xu để đặt thêm. Xoá bớt cược hoặc chờ ván sau'); return; }
      var cc = s.cuoc[s.ai] = s.cuoc[s.ai] || {}; cc[k] = (cc[k] || 0) + them;
      LX.save(); redraw();
    }
    function lac() {
      if (dangLac) return;
      if (!ds.some(function (i) { return tong(s.cuoc[i]); })) { LX.toast('Chưa ai đặt cược'); return; }
      dangLac = true; nutLac.disabled = true;
      dia.classList.remove('mo'); dia.classList.add('dang-lac');
      try { if (navigator.vibrate) navigator.vibrate([40, 40, 40, 40, 40, 40, 40]); } catch (e) { /* bỏ qua */ }
      var d = [0, 0, 0].map(function () { return MAT[LX.rint(6)]; });
      var nhanh = LX.lowFx();
      hen.push(setTimeout(function () {
        dia.classList.remove('dang-lac');
        dia.querySelector('.bc-xx').replaceChildren.apply(dia.querySelector('.bc-xx'), d.map(function (k) { return h('div', { class: 'bc-mat', title: TEN[k] }, icon(k)); }));
        dia.classList.add('mo'); // mở bát
        hen.push(setTimeout(function () {
          var kq = [];
          ds.forEach(function (i) {
            if (!tong(s.cuoc[i])) return;
            var loi = traThuong(s.cuoc[i], d); s.xu[i] = (s.xu[i] || 0) + loi; kq.push({ p: i, loi: loi });
          });
          s.last = { d: d, ds: kq }; s.lich.push(d); if (s.lich.length > 12) s.lich.shift();
          s.cuoc = {}; s.van++;
          LX.save(); redraw();
          if (kq.some(function (x) { return x.loi > 0; })) LX.confetti();
        }, nhanh ? 50 : 700));
      }, nhanh ? 150 : 1500));
    }
    return function () { hen.forEach(clearTimeout); };
  }

  LX.register({
    id: ID, seal: 'Cua', cat: 'xu-ao', featured: true, name: 'Bầu cua Tết', minPlayers: 0,
    short: 'Bàn bầu cua sáu linh vật, lắc bát mở ba hột. Đặt nhiều cửa bằng xu ảo, có lịch sử các ván.',
    tags: ['Xu ảo', 'Cả nhà'],
    rules: [
      'Mỗi người có ' + XU_DAU.toLocaleString('vi-VN') + ' xu ảo. Xu không ghi vào Bảng lộc và không quy đổi ra tiền.',
      'Chọn người đặt, chọn mức xu rồi chạm vào linh vật để đặt; chạm nhiều lần để tăng, được đặt nhiều cửa.',
      'Lắc bát ra ba hột. Cửa nào ra 1, 2 hay 3 hột thì thắng gấp 1, 2 hay 3 lần tiền cược và giữ vốn; cửa không ra thì mất tiền cược.',
      'Cháy túi thì được xin lì xì 500 xu. “Chơi ván mới” đưa mọi người về ' + XU_DAU.toLocaleString('vi-VN') + ' xu.'
    ],
    init: init, render: render
  });

  console.assert(traThuong({ cua: 100 }, ['cua', 'cua', 'ga']) === 200 && traThuong({ bau: 100 }, ['cua', 'cua', 'ga']) === -100 &&
    traThuong({ ga: 50, nai: 50 }, ['ga', 'ga', 'ga']) === 100 && tong({ a: 1, b: 2 }) === 3, 'bau-cua: sai cách trả thưởng');
})();
