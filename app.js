/* Điều hướng và các trang chung: trang chủ, khung trò chơi, bảng lộc, cài đặt. */
(function () {
  'use strict';
  var h = LX.h;
  var app = document.getElementById('app');
  var cleanup = null;

  var lastGame = null; // trò vừa chơi, để bộ bài đánh dấu khi quay về
  var homeCat = 'tat-ca'; // danh mục đang lọc ở trang chủ, giữ khi quay về
  function seal(g) { return g.seal || g.name.split(' ')[0]; }
  function need(g) { return g.minPlayers != null ? g.minPlayers : 2; }

  function runCleanup() { if (cleanup) { try { cleanup(); } catch (e) { /* bỏ qua */ } cleanup = null; } }

  function route() {
    runCleanup();
    var id = (location.hash || '').slice(1) || 'trang-chu';
    var game = LX.games.filter(function (g) { return g.id === id; })[0];
    document.querySelectorAll('.nav a').forEach(function (a) {
      var href = a.getAttribute('href').slice(1);
      var on = href === id || (href === 'trang-chu' && (game || id === 'trang-chu'));
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.overlay').forEach(function (o) { o.remove(); });
    app.replaceChildren();
    document.body.classList.toggle('dang-choi', !!game);
    if (game) { lastGame = game.id; renderGame(game); }
    else if (id === 'bang-loc') renderLedger();
    else if (id === 'cai-dat') renderSettings();
    else if (LX.pages && LX.pages[id]) cleanup = LX.pages[id](app) || null;
    else renderHome();
    window.scrollTo(0, 0);
  }

  function playersLine() {
    if (!LX.players().length) return null;
    return h('div', { class: 'nguoi-choi' },
      h('span', { class: 'nho' }, 'Người chơi (' + LX.players().length + '):'),
      LX.players().map(function (p) { return h('span', { class: 'chip-ten' + (p.kid ? ' tre' : ''), title: p.kid ? 'Trẻ em' : null }, p.name); }),
      h('a', { class: 'mau', href: '#cai-dat' }, 'Sửa danh sách'));
  }

  // Bước đầu tiên khi chưa có ai: nhập tên người chơi, mỗi dòng hoặc mỗi dấu phẩy một người.
  function playerEntry() {
    var ta = h('textarea', { id: 'nhap-ten', rows: '5', 'aria-labelledby': 'nhap-tieu-de', 'aria-describedby': 'nhap-goi-y', placeholder: 'Ví dụ: Ông, Bà, Bố, Mẹ, Bé Na' });
    var form = h('form', { class: 'nhap-nguoi', onsubmit: function (e) {
      e.preventDefault();
      var seen = {};
      var list = ta.value.split(/[\n,;]+/).map(function (v) { return v.trim().slice(0, 24); })
        .filter(function (v) { if (!v || seen[v]) return false; seen[v] = true; return true; });
      if (!list.length) { LX.toast('Nhập ít nhất một tên người chơi'); ta.focus(); return; }
      LX.cfg.players = list.map(function (name) { return { name: name, kid: false }; });
      LX.save(); route();
      LX.toast('Đã thêm ' + list.length + ' người chơi');
    } },
      h('h2', { id: 'nhap-tieu-de' }, 'Ai sẽ chơi hôm nay?'),
      h('p', { id: 'nhap-goi-y' }, 'Nhập tên theo thứ tự chỗ ngồi, mỗi dòng một người hoặc cách nhau bằng dấu phẩy. Trẻ em và mệnh giá chỉnh sau tại Cài đặt.'),
      ta,
      h('button', { class: 'btn primary lon', type: 'submit' }, 'Bắt đầu chơi'));
    setTimeout(function () { ta.focus(); }, 0);
    return form;
  }

  function renderHome() {
    var byId = {}; LX.games.forEach(function (g) { byId[g.id] = g; });
    var total = LX.ledger.reduce(function (s, r) { return s + r.amount; }, 0);
    var coNguoi = LX.players().length > 0;
    var kho = h('section', { class: 'kho', id: 'kho-tro', 'aria-labelledby': 'kho-tieu-de' });
    app.append(h('div', { class: 'wrap' },
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow' }, 'Tết Game Center'),
        h('h1', null, 'Rút một lá, mở một cuộc vui'),
        h('p', { class: 'dan' }, LX.games.length + ' trò chơi cho cả nhà, nhóm bạn và đồng nghiệp. Các trò phát lì xì dùng chung danh sách người chơi, mệnh giá và Bảng lộc; trò xu ảo và trò vui không dính tiền thật.'),
        h('div', { class: 'hang-nut hero-nut' },
          h('a', { class: 'btn primary lon', href: '#kho-tro', onclick: function (e) { e.preventDefault(); kho.scrollIntoView({ behavior: LX.lowFx() ? 'auto' : 'smooth' }); } }, 'Khám phá trò chơi'),
          LX.phaoHoa ? h('button', { class: 'btn ghost', type: 'button', onclick: function () { LX.phaoHoa(); } }, 'Bắn pháo hoa') : null),
        h('div', { class: 'so-lieu' },
          h('div', null, h('b', null, LX.games.length), h('span', null, 'Trò chơi')),
          h('div', null, h('b', null, LX.players().length), h('span', null, 'Người chơi')),
          h('div', null, h('b', null, LX.fmt(total)), h('span', null, 'Đã phát lộc'))),
        playersLine()),
      coNguoi ? null : playerEntry(),
      featured(),
      kho,
      coNguoi ? h('div', { class: 'goi-y-khu' },
        h('section', { class: 'the-goi-y' },
          h('h2', null, 'Gợi ý buổi tối 45 phút'),
          h('ol', null,
            h('li', null, 'Khởi động với ', link(byId['do-vui-tn']), ' hoặc ', link(byId['do-vui']), '.'),
            h('li', null, 'Cao trào với ', link(byId['cuop-li-xi']), ' hoặc ', link(byId['vong-quay']), '.'),
            h('li', null, 'Cho trẻ con ', link(byId['cao-the']), ', ', link(byId['nhanh-tay']), ' hoặc ', link(byId['hai-loc']), '.'),
            h('li', null, 'Bàn người lớn chơi ', link(byId['nang-ly']), ' hoặc ', link(byId['bau-cua']), '.'),
            h('li', null, 'Kết bằng ', link(byId['doan-uoc']), ', rồi mở ', h('a', { href: '#bang-loc' }, 'Bảng lộc'), '.')))) : null));
    fillKho(kho);
    function link(g) { return g ? h('a', { href: '#' + g.id }, g.name) : ''; }
  }

  // Trò nổi bật: các trò khai báo featured: true
  function featured() {
    var list = LX.games.filter(function (g) { return g.featured; });
    if (!list.length) return null;
    return h('section', { class: 'noi-bat', 'aria-labelledby': 'noi-bat-tieu-de' },
      h('h2', { class: 'h-muc', id: 'noi-bat-tieu-de' }, 'Nổi bật'),
      h('div', { class: 'noi-bat-ds' }, list.map(function (g) {
        return h('a', { class: 'nb-the', href: '#' + g.id },
          h('span', { class: 'la-an', 'aria-hidden': 'true' }, seal(g)),
          h('span', { class: 'nb-chu' }, h('small', null, LX.CATS[g.cat] || 'Khác'), h('b', null, g.name), h('span', null, g.short)),
          h('span', { class: 'nb-vao', 'aria-hidden': 'true' }, 'Chơi ngay'));
      })));
  }

  // Kho trò chơi: chip lọc theo danh mục, lọc bằng ẩn hiện để không vẽ lại cả bộ bài
  function fillKho(kho) {
    var grid = deck();
    var cats = Object.keys(LX.CATS).filter(function (k) { return LX.games.some(function (g) { return g.cat === k; }); });
    if (cats.indexOf(homeCat) < 0) homeCat = 'tat-ca';
    var chips = h('div', { class: 'chips loc-loai', role: 'group', 'aria-label': 'Lọc theo danh mục' },
      ['tat-ca'].concat(cats).map(function (k) {
        var n = k === 'tat-ca' ? LX.games.length : LX.games.filter(function (g) { return g.cat === k; }).length;
        return h('button', { class: 'chip', type: 'button', 'data-cat': k, onclick: function () { homeCat = k; apply(); } },
          k === 'tat-ca' ? 'Tất cả' : LX.CATS[k], h('span', { class: 'chip-so' }, n));
      }));
    function apply() {
      chips.querySelectorAll('.chip').forEach(function (c) { var on = c.getAttribute('data-cat') === homeCat; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
      grid.querySelectorAll('.la-tro').forEach(function (c) { c.hidden = homeCat !== 'tat-ca' && c.getAttribute('data-cat') !== homeCat; });
    }
    kho.append(h('div', { class: 'kho-dau' }, h('h2', { class: 'h-muc', id: 'kho-tieu-de' }, 'Kho trò chơi'), chips), grid);
    apply();
  }

  // Bộ bài chọn trò: bấm một lá thì lá lật đi, các lá khác lùi lại, rồi mới vào trò.
  function deck() {
    var reduce = LX.lowFx();
    var grid = h('div', { class: 'bo-bai' });
    LX.games.forEach(function (g, i) {
      var an = seal(g);
      var so = String(i + 1).padStart(2, '0');
      var vua = g.id === lastGame;
      var thieu = LX.players().length < need(g);
      var card = h('a', { class: 'la-tro' + (vua ? ' vua-choi' : ''), href: '#' + g.id, 'data-cat': g.cat || 'khac', 'aria-current': vua ? 'true' : null,
        onclick: function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
          e.preventDefault();
          if (grid.classList.contains('da-chon')) return;
          grid.classList.add('da-chon'); card.classList.add('dang-chon');
          setTimeout(function () { location.hash = g.id; }, reduce ? 0 : 380);
        } },
        h('span', { class: 'la-so', 'aria-hidden': 'true' }, h('b', null, so), an),
        h('span', { class: 'la-so duoi', 'aria-hidden': 'true' }, h('b', null, so), an),
        vua ? h('span', { class: 'la-vua' }, 'Vừa chơi') : null,
        h('span', { class: 'la-an', 'aria-hidden': 'true' }, an),
        h('span', { class: 'la-loai' }, LX.CATS[g.cat] || 'Khác'),
        h('h2', null, g.name),
        h('p', null, g.short),
        h('span', { class: 'la-tag' }, g.tags.map(function (t) { return h('span', null, t); }),
          thieu ? h('span', { class: 'thieu' }, 'Cần ' + need(g) + ' người') : null),
        h('span', { class: 'la-vao', 'aria-hidden': 'true' }, 'Vào chơi'));
      card.style.setProperty('--i', i);
      grid.append(card);
    });
    return grid;
  }

  function renderGame(g) {
    var body = h('div', { class: 'game-body' });
    function draw() {
      runCleanup();
      body.replaceChildren();
      if (LX.players().length < need(g)) {
        body.append(h('div', { class: 'trong-tron' }, h('p', null, 'Trò này cần ít nhất ' + need(g) + ' người chơi, hiện có ' + LX.players().length + '.'),
          h('a', { class: 'btn primary', href: LX.players().length ? '#cai-dat' : '#trang-chu' }, 'Thêm người chơi')));
        return;
      }
      var s = LX.state(g.id, g.init);
      cleanup = g.render(body, s, draw) || null;
    }
    function newRound() { LX.reset(g.id, g.init); draw(); }
    app.append(h('div', { class: 'wrap canh-vao' },
      h('div', { class: 'game-head' },
        h('div', { class: 'game-tren' }, h('a', { class: 'back', href: '#trang-chu' }, '← Tất cả trò chơi'), g.cat ? h('span', { class: 'game-loai' }, LX.CATS[g.cat]) : null),
        h('div', { class: 'game-title-row' },
          h('h1', { class: 'game-title' }, g.name),
          LX.confirmBtn('Chơi ván mới', 'Bấm lần nữa để xoá ván đang chơi', function () { newRound(); LX.toast('Đã bắt đầu ván mới'); })),
        h('p', { class: 'game-short' }, g.short),
        h('div', { class: 'hang-mo' },
          h('details', null, h('summary', null, 'Luật chơi'), h('ul', null, g.rules.map(function (r) { return h('li', null, r); }))),
          g.settings ? h('details', null, h('summary', null, 'Tuỳ chỉnh'), g.settings(newRound)) : null)),
      body));
    draw();
  }

  function gameName(id) { var g = LX.games.filter(function (x) { return x.id === id; })[0]; return g ? g.name : id; }

  function renderLedger() {
    var totals = {}, all = 0;
    LX.ledger.forEach(function (r) {
      var t = totals[r.name] || (totals[r.name] = { n: 0, sum: 0 });
      t.n++; t.sum += r.amount; all += r.amount;
    });
    var rows = Object.keys(totals).map(function (k) { return { name: k, n: totals[k].n, sum: totals[k].sum }; })
      .sort(function (a, b) { return b.sum - a.sum; });
    var wrap = h('div', { class: 'wrap' },
      h('div', { class: 'game-head' },
        h('div', { class: 'game-title-row' },
          h('h1', { class: 'game-title' }, 'Bảng lộc'),
          LX.ledger.length ? LX.confirmBtn('Xoá bảng lộc', 'Bấm lần nữa để xoá hết', function () { LX.ledger = []; LX.save(); route(); }) : null),
        h('p', { class: 'game-short' }, 'Tổng hợp tiền lì xì mỗi người nhận được từ tất cả các trò. Bảng lưu trên trình duyệt này.')));
    if (!rows.length) {
      wrap.append(h('p', null, 'Chưa có lộc nào được ghi. ', h('a', { href: '#trang-chu' }, 'Chọn một trò để bắt đầu.')));
    } else {
      wrap.append(
        h('div', { class: 'khung-bang' }, h('table', { class: 'bang' },
          h('thead', null, h('tr', null, h('th', null, 'Hạng'), h('th', null, 'Người chơi'), h('th', { class: 'so' }, 'Số lần nhận'), h('th', { class: 'so' }, 'Tổng tiền'))),
          h('tbody', null, rows.map(function (r, i) {
            return h('tr', { class: i === 0 ? 'dau' : '' }, h('td', null, i + 1), h('td', null, r.name), h('td', { class: 'so' }, r.n), h('td', { class: 'so' }, LX.fmt(r.sum)));
          }), h('tr', null, h('td', null, ''), h('td', null, h('strong', null, 'Tổng chi')), h('td', { class: 'so' }, LX.ledger.length), h('td', { class: 'so' }, h('strong', null, LX.fmt(all))))))),
        h('h2', { class: 'h-phu' }, 'Lịch sử nhận lộc'),
        h('div', { class: 'khung-bang' }, h('table', { class: 'bang' },
          h('thead', null, h('tr', null, h('th', null, 'Giờ'), h('th', null, 'Người chơi'), h('th', null, 'Trò'), h('th', null, 'Ghi chú'), h('th', { class: 'so' }, 'Số tiền'))),
          h('tbody', null, LX.ledger.slice().reverse().slice(0, 80).map(function (r) {
            var d = new Date(r.at);
            var hh = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
            return h('tr', null, h('td', null, hh), h('td', null, r.name), h('td', null, gameName(r.game)), h('td', null, r.note), h('td', { class: 'so' }, LX.fmt(r.amount)));
          })))));
    }
    app.append(wrap);
  }

  function renderSettings() {
    var c = LX.cfg;
    var changed = function () { LX.save(); };

    var plist = h('div', { class: 'ds-sua' });
    function drawPlayers() {
      plist.replaceChildren.apply(plist, c.players.map(function (p, i) {
        var move = function (d) {
          var j = i + d; if (j < 0 || j >= c.players.length) return;
          var t = c.players[i]; c.players[i] = c.players[j]; c.players[j] = t;
          changed(); drawPlayers();
          var btn = plist.querySelector('[data-move="' + j + ':' + d + '"]') || plist.querySelector('#nguoi-' + j);
          if (btn) btn.focus();
        };
        return h('div', { class: 'hang-sua hang-nguoi' },
          h('span', { class: 'so-ghe', title: 'Vị trí ' + (i + 1) }, i + 1),
          h('input', { id: 'nguoi-' + i, type: 'text', maxlength: '24', 'aria-label': 'Tên người chơi ' + (i + 1), value: p.name, onchange: function (e) {
            var v = e.target.value.trim();
            if (v && !c.players.some(function (q, j) { return j !== i && q.name === v; })) { p.name = v; changed(); }
            else LX.toast(v ? 'Tên này đã có trong danh sách' : 'Tên không được để trống');
            e.target.value = p.name;
          } }),
          h('label', { class: 'chk' }, h('input', { id: 'tre-' + i, type: 'checkbox', checked: !!p.kid, onchange: function (e) { p.kid = e.target.checked; changed(); } }), 'Trẻ em'),
          h('span', { class: 'nut-doi' },
            h('button', { class: 'nut-icon nho', type: 'button', 'data-move': i + ':-1', disabled: i === 0, 'aria-label': 'Đưa ' + p.name + ' lên trước', onclick: function () { move(-1); } }, '▲'),
            h('button', { class: 'nut-icon nho', type: 'button', 'data-move': i + ':1', disabled: i === c.players.length - 1, 'aria-label': 'Đưa ' + p.name + ' xuống sau', onclick: function () { move(1); } }, '▼')),
          h('button', { class: 'nut-icon nho xoa', type: 'button', 'aria-label': 'Xoá ' + p.name, title: 'Xoá', onclick: function () { c.players.splice(i, 1); changed(); drawPlayers(); } }, '✕'));
      }));
    }
    drawPlayers();
    var orderSel = h('select', { id: 'thu-tu-luot', value: c.turnOrder || 'cho-ngoi', onchange: function (e) { c.turnOrder = e.target.value; changed(); LX.states = {}; LX.save(); LX.toast('Đã đổi thứ tự lượt, các ván sẽ bắt đầu lại'); } },
      Object.keys(LX.ORDER_MODES).map(function (k) { return h('option', { value: k }, LX.ORDER_MODES[k]); }));
    var reverseBtn = h('button', { class: 'btn ghost nho-btn', type: 'button', onclick: function () { c.players.reverse(); changed(); drawPlayers(); LX.toast('Đã đảo chiều thứ tự ngồi'); } }, 'Đảo chiều');
    var newName = h('input', { id: 'nguoi-moi', type: 'text', maxlength: '24', placeholder: 'Tên người chơi mới', 'aria-label': 'Tên người chơi mới' });
    var addForm = h('form', { class: 'hang-sua', onsubmit: function (e) {
      e.preventDefault();
      var v = newName.value.trim(); if (!v) return;
      if (c.players.some(function (q) { return q.name === v; })) { LX.toast('Tên này đã có trong danh sách'); return; }
      c.players.push({ name: v, kid: false }); newName.value = ''; changed(); drawPlayers(); newName.focus();
    } }, newName, h('button', { class: 'btn primary', type: 'submit' }, 'Thêm người chơi'));

    var tlist = h('div', { class: 'ds-sua' });
    var stats = h('p', { class: 'nho' });
    function drawStats() {
      var t = LX.tiers(); var tw = t.reduce(function (s, x) { return s + x.weight; }, 0);
      var avg = tw ? t.reduce(function (s, x) { return s + x.amount * x.weight; }, 0) / tw : 0;
      stats.textContent = 'Trung bình mỗi bao khoảng ' + LX.fmt(Math.round(avg / 1000) * 1000) +
        ' · Mỗi người một bao thì cần chuẩn bị khoảng ' + LX.fmt(Math.round(avg * c.players.length / 1000) * 1000) + '.';
      tlist.querySelectorAll('[data-pct]').forEach(function (el) {
        var w = c.tiers[+el.getAttribute('data-pct')].weight;
        el.textContent = tw && w > 0 ? (Math.round(w / tw * 1000) / 10).toLocaleString('vi-VN') + '%' : '0%';
      });
    }
    function drawTiers() {
      tlist.replaceChildren.apply(tlist, c.tiers.map(function (t, i) {
        return h('div', { class: 'hang-sua' },
          h('label', { class: 'nho', for: 'menh-gia-' + i }, 'Mệnh giá'),
          h('input', { id: 'menh-gia-' + i, type: 'number', min: '0', step: '1000', value: String(t.amount), onchange: function (e) { t.amount = Math.max(0, parseInt(e.target.value, 10) || 0); changed(); drawStats(); } }),
          h('label', { class: 'nho', for: 'ti-le-' + i }, 'Tỉ lệ'),
          h('input', { id: 'ti-le-' + i, type: 'number', min: '0', step: '1', value: String(t.weight), onchange: function (e) { t.weight = Math.max(0, parseInt(e.target.value, 10) || 0); changed(); drawStats(); } }),
          h('span', { 'data-pct': String(i), class: 'nho', style: { minWidth: '52px' } }),
          h('button', { class: 'btn ghost nho-btn', onclick: function () { c.tiers.splice(i, 1); changed(); drawTiers(); } }, 'Xoá'));
      }));
      drawStats();
    }
    drawTiers();

    /* Cài đặt nâng cao: cố định tiền nhận và số chén uống cho từng người */
    function advancedSection() {
      var DRINKS = [0, 0.5, 1, 1.5, 2, 3];
      var box = h('div', { class: 'ds-sua' });
      var count = h('span', { class: 'nho' });
      function drawCount() {
        var n = c.players.filter(function (p) { return p.fixMoney > 0 || p.fixDrink > 0; }).length;
        count.textContent = n ? 'Đang cố định ' + n + ' người.' : 'Chưa cố định ai.';
      }
      function drawAdv() {
        box.replaceChildren.apply(box, c.players.map(function (p, i) {
          return h('div', { class: 'hang-sua hang-co-dinh' },
            h('span', { class: 'so-ghe' }, i + 1),
            h('span', { class: 'ten-co-dinh' }, p.name),
            h('label', { class: 'nho', for: 'co-dinh-tien-' + i }, 'Tiền mỗi lần'),
            h('input', { id: 'co-dinh-tien-' + i, type: 'number', min: '0', step: '1000', placeholder: 'Ngẫu nhiên', value: p.fixMoney > 0 ? String(p.fixMoney) : '', onchange: function (e) {
              var v = Math.max(0, parseInt(e.target.value, 10) || 0);
              if (v) p.fixMoney = v; else delete p.fixMoney;
              e.target.value = v ? String(v) : ''; changed(); drawCount();
            } }),
            h('label', { class: 'nho', for: 'co-dinh-uong-' + i }, 'Uống mỗi lần'),
            h('select', { id: 'co-dinh-uong-' + i, value: String(p.fixDrink || 0), onchange: function (e) {
              var v = Number(e.target.value); if (v) p.fixDrink = v; else delete p.fixDrink; changed(); drawCount();
            } }, DRINKS.map(function (d) { return h('option', { value: String(d) }, d ? d.toLocaleString('vi-VN') + ' chén' : 'Theo lá bài'); })));
        }));
        drawCount();
      }
      drawAdv();
      return h('details', { class: 'muc-cd nang-cao' },
        h('summary', null, 'Cài đặt nâng cao'),
        h('p', { class: 'nho' }, 'Cố định số tiền một người nhận mỗi lần trúng lộc ở mọi trò, và số chén người đó uống mỗi lần bị gọi ở trò Nâng ly. Bỏ trống hoặc chọn “Theo lá bài” để chơi bình thường. Người đã cố định tiền không áp dụng mức sàn trẻ em; mức tối đa số chén vẫn áp dụng.'),
        box,
        h('div', { class: 'hang-nut' }, count, LX.confirmBtn('Bỏ cố định tất cả', 'Bấm lần nữa để bỏ', function () {
          c.players.forEach(function (p) { delete p.fixMoney; delete p.fixDrink; });
          changed(); drawAdv(); LX.toast('Đã bỏ cố định cho tất cả');
        })));
    }

    app.append(h('div', { class: 'wrap' },
      h('div', { class: 'game-head' }, h('h1', { class: 'game-title' }, 'Cài đặt')),
      h('div', { class: 'cai-dat' },
        h('section', { class: 'muc-cd' },
          h('h2', null, 'Người chơi'),
          h('p', { class: 'nho' }, 'Xếp theo thứ tự mọi người đang ngồi quanh bàn bằng nút ▲ ▼; các trò sẽ lần lượt theo thứ tự này. Đánh dấu “Trẻ em” để áp dụng mức sàn. Đổi danh sách sẽ bắt đầu lại các ván đang chơi, Bảng lộc vẫn giữ.'),
          plist, addForm,
          h('div', { class: 'hang-sua' }, h('label', { for: 'thu-tu-luot', class: 'nho' }, 'Thứ tự lượt'), orderSel, reverseBtn)),
        h('section', { class: 'muc-cd' },
          h('h2', null, 'Mệnh giá và tỉ lệ'),
          h('p', { class: 'nho' }, 'Tỉ lệ càng cao thì bao mệnh giá đó càng dễ ra. Vòng quay chia số ô theo tỉ lệ này. Độc đắc là mệnh giá cao nhất.'),
          tlist,
          h('div', { class: 'hang-nut' }, h('button', { class: 'btn ghost', onclick: function () { c.tiers.push({ amount: 0, weight: 0 }); changed(); drawTiers(); } }, 'Thêm mệnh giá')),
          stats),
        h('section', { class: 'muc-cd' },
          h('h2', null, 'Mức sàn cho trẻ em'),
          h('p', { class: 'nho' }, 'Trẻ em rút trúng bao thấp hơn mức này thì được nâng lên bằng mức sàn (áp dụng cho bốc bao, vòng quay, hái lộc, đố vui).'),
          h('div', { class: 'hang-sua' }, h('input', { id: 'muc-san', type: 'number', min: '0', step: '1000', value: String(c.kidFloor || 0), onchange: function (e) { c.kidFloor = Math.max(0, parseInt(e.target.value, 10) || 0); changed(); } }))),
        advancedSection(),
        h('section', { class: 'muc-cd' },
          h('h2', null, 'Hiệu ứng'),
          h('p', { class: 'nho' }, 'Máy yếu hoặc chiếu lên TV cũ thì bật chế độ nhẹ: tắt cánh hoa rơi, pháo giấy, giảm hạt pháo hoa và rút ngắn chuyển động. Máy đã bật “giảm chuyển động” trong hệ điều hành thì tự áp dụng.'),
          h('label', { class: 'chk' }, h('input', { id: 'hieu-ung-nhe', type: 'checkbox', checked: !!c.lowFx, onchange: function (e) {
            if (e.target.checked) c.lowFx = true; else delete c.lowFx;
            changed(); LX.applyFx(); LX.toast(e.target.checked ? 'Đã bật hiệu ứng nhẹ' : 'Đã bật lại hiệu ứng đầy đủ');
          } }), 'Hiệu ứng nhẹ cho máy yếu')),
        h('section', { class: 'muc-cd' },
          h('h2', null, 'Khôi phục'),
          h('div', { class: 'hang-nut' }, LX.confirmBtn('Khôi phục mặc định', 'Bấm lần nữa để khôi phục', function () {
            LX.cfg = { players: [], tiers: LX.clone(LX.DEFAULT_TIERS), kidFloor: 20000, mod: {} };
            LX.states = {}; LX.save(); LX.applyFx(); route(); LX.toast('Đã khôi phục cài đặt mặc định');
          }))))));
  }

  /* Chiều cao đầu trang cho thanh "Đến lượt" dính ngay bên dưới */
  var top = document.querySelector('.top');
  function setTopH() { if (top) document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  window.addEventListener('resize', setTopH);
  setTopH();

  /* Nút toàn màn hình cho TV, ẩn nếu trình duyệt không hỗ trợ */
  var fs = document.getElementById('toan-man');
  if (fs && document.fullscreenEnabled) {
    fs.hidden = false;
    fs.addEventListener('click', function () {
      var p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (p && p.catch) p.catch(function () { LX.toast('Trình duyệt không cho mở toàn màn hình'); });
    });
    document.addEventListener('fullscreenchange', function () {
      var on = !!document.fullscreenElement;
      fs.setAttribute('aria-label', on ? 'Thoát toàn màn hình' : 'Toàn màn hình');
      fs.title = on ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    });
  }

  window.addEventListener('hashchange', route);
  route();
})();
