/* Gieo quẻ đầu năm: nút ống quẻ nổi góc phải dưới, bấm để lắc, một thẻ quẻ nhảy ra rồi mở thẻ giấy dó có lời giải. */
(function () {
  'use strict';
  var h = LX.h;

  // Quẻ mẫu cho vui, không phải kinh dịch thật
  var QUE = [
    ['Thượng thượng', 'Xuân sang mai nở rực vàng, lộc về đầy ngõ, phúc tràn đầy sân.', 'Năm nay vạn sự hanh thông, làm gì cũng thuận, tiền vào như nước.'],
    ['Thượng thượng', 'Rồng bay gặp gió mây lành, công danh rạng rỡ, ngọc lành tới tay.', 'Công việc thăng tiến, có quý nhân nâng đỡ, cứ mạnh dạn tiến lên.'],
    ['Thượng thượng', 'Đinh Mùi dê ngọc về nhà, gia đình êm ấm, thuận hòa trăm năm.', 'Gia đạo bình an, con cháu sum vầy, năm của niềm vui.'],
    ['Thượng cát', 'Thuyền xuôi gió thuận buồm căng, đường xa mấy dặm cũng thành gần thôi.', 'Kế hoạch ấp ủ nên bắt đầu ngay đầu năm, thuận lợi bất ngờ.'],
    ['Thượng cát', 'Cây lành ra trái ngọt thơm, bao năm vun xới nay ôm quả đầy.', 'Công sức năm cũ sẽ được đền đáp xứng đáng.'],
    ['Thượng cát', 'Hoa đào khoe sắc bên thềm, duyên lành gõ cửa, lòng thêm ấm nồng.', 'Tình duyên khởi sắc, người độc thân dễ gặp ý trung nhân.'],
    ['Thượng cát', 'Giếng trong nước ngọt quanh năm, tài lộc tuy chậm mà bền chẳng vơi.', 'Tiền bạc đều đặn, tích tiểu thành đại, chớ nóng vội.'],
    ['Đại cát', 'Én bay chao liệng trời xanh, tin vui từ phương xa nhanh đưa về.', 'Sắp có tin mừng: thi cử, việc làm hoặc người thân đi xa trở về.'],
    ['Đại cát', 'Trăng rằm soi sáng đường đi, lối mòn hóa rộng, chẳng gì cản ngăn.', 'Khó khăn năm cũ tan dần, đầu óc sáng suốt, quyết đâu trúng đó.'],
    ['Đại cát', 'Một nhà đồng lòng chung tay, núi cao cũng vượt, biển dài cũng qua.', 'Làm ăn chung, hợp tác đều tốt; nhớ giữ chữ tín.'],
    ['Đại cát', 'Lúa vàng trĩu hạt đầy đồng, mùa sau hơn trước, ruộng không bỏ hoang.', 'Đầu tư vào học hành, sức khỏe năm nay đều có lời.'],
    ['Trung cát', 'Mưa xuân lất phất ngoài hiên, nhẩn nha đợi nắng, hoa liền nở thôi.', 'Việc gì cũng có thời, kiên nhẫn chút sẽ được như ý.'],
    ['Trung cát', 'Đường dài chân bước thong dong, chậm mà chắc chắn, chẳng mong vội vàng.', 'Không đột phá nhưng ổn định; tránh đầu tư liều lĩnh.'],
    ['Trung cát', 'Bạn hiền như tấm áo bông, mùa đông có bạn chẳng còn giá băng.', 'Quan hệ bạn bè là tài sản lớn nhất năm nay, hãy vun đắp.'],
    ['Trung cát', 'Nồi cơm thơm phức bếp hồng, no lòng ấm dạ, chẳng mong gì nhiều.', 'Sức khỏe tốt, ăn ngon ngủ yên; nhớ tập thể dục đều.'],
    ['Trung cát', 'Cành mai mới nhú nụ non, chăm thêm ít nắng, sẽ tròn sắc hoa.', 'Dự án mới cần thêm thời gian chăm chút, đừng bỏ giữa chừng.'],
    ['Trung bình', 'Gió đông gió bấc thay phiên, giữ lòng vững chãi, ưu phiền qua mau.', 'Năm có lên có xuống, giữ bình tĩnh là qua hết.'],
    ['Trung bình', 'Ví tiền như túi gió bay, tiêu xài vừa phải, cuối ngày còn dư.', 'Cẩn thận chi tiêu, đặc biệt mấy tháng đầu năm.'],
    ['Trung bình', 'Lời hay ý đẹp nói ra, một câu nhường nhịn, cả nhà vui chung.', 'Tránh tranh cãi không đáng, một điều nhịn chín điều lành.'],
    ['Trung bình', 'Cá bơi ngược nước tìm nguồn, mệt thì nghỉ chút, chẳng buồn làm chi.', 'Đừng ôm đồm, biết nghỉ ngơi đúng lúc sẽ làm được nhiều hơn.'],
    ['Tiểu cát', 'Chén trà nóng sáng mồng Một, nhấp ngụm thong thả, lộc tốt tự sang.', 'Lộc nhỏ đều tay, cuối năm cộng lại cũng kha khá.'],
    ['Tiểu cát', 'Mèo nằm sưởi nắng hiên nhà, việc gì chưa tới thì xa đã gần.', 'Có cơ hội nhỏ bất ngờ, để ý xung quanh sẽ thấy.'],
    ['Tiểu cát', 'Bánh chưng xanh lá vuông tròn, ăn no ngủ kỹ, mập thêm ba cân.', 'Tết này ăn uống thả ga, ra Tết nhớ giảm cân nhé.'],
    ['Tiểu cát', 'Lì xì đỏ thắm trong tay, mở ra một tờ, mai ngày thêm hai.', 'Tiền lì xì năm nay nhiều hơn năm ngoái, đừng tiêu hết!'],
    ['Cát', 'Học hành như thả thuyền câu, chịu khó buông lưỡi, cá đâu cũng về.', 'Học sinh thi tốt, người đi làm học thêm kỹ năng mới rất lợi.'],
    ['Cát', 'Xuân này đi chúc khắp nơi, gặp ai cũng cười, cả đời bình an.', 'Đi đâu cũng được quý mến, mở rộng quan hệ rất thuận.'],
    ['Cát', 'Mây bay rồi lại về trời, người đi muôn nẻo vẫn nơi nhà mình.', 'Năm tốt để về thăm quê, gắn kết gia đình.'],
    ['Cát', 'Trồng cây hôm nay tưới chăm, sang năm sau nữa bóng râm mát lành.', 'Bắt đầu tiết kiệm hoặc thói quen tốt ngay từ tháng Giêng.'],
    ['Bình an', 'Nhà nhỏ mà ấm tiếng cười, đủ ăn đủ mặc, thảnh thơi tháng ngày.', 'Không giàu đột biến nhưng yên ổn, vui vẻ là trên hết.'],
    ['Bình an', 'Cửa đóng then cài gió êm, đêm nằm ngủ ngon, sớm thêm việc lành.', 'Giữ gìn sức khỏe, đi đường cẩn thận là cả năm suôn sẻ.'],
    ['Cầu tâm', 'Sương mù sớm tối rồi tan, ráng chờ nắng lên, ngập tràn ánh vui.', 'Đầu năm hơi rối, giữa năm sáng dần; đừng vội nản.'],
    ['Cầu tâm', 'Lời hứa nặng tựa núi non, giữ cho trọn vẹn, lòng còn thảnh thơi.', 'Nói ít làm nhiều, hứa gì làm nấy sẽ được tin cậy.']
  ];

  var nut = h('button', { class: 'gieo-que', type: 'button', title: 'Gieo quẻ đầu năm' },
    h('i', { class: 'que-nhay', 'aria-hidden': 'true' }),
    h('img', { src: './assets/gieo_que.png', alt: '', width: 1241, height: 1268, decoding: 'async' }),
    h('span', null, 'Gieo quẻ'));
  var dangGieo = false, hen = [];

  // Lắc ống → một thẻ quẻ nhảy ra → thẻ giấy dó mở ra từ trên xuống, lời giải hiện sau cùng
  function gieo() {
    if (dangGieo) return;
    dangGieo = true;
    var nhanh = LX.lowFx();
    nut.classList.add('dang-lac');
    try { if (navigator.vibrate) navigator.vibrate([40, 40, 40, 40, 40, 40, 80]); } catch (e) { /* bỏ qua */ }
    hen.push(setTimeout(function () {
      nut.classList.remove('dang-lac'); nut.classList.add('ra-que');
      hen.push(setTimeout(function () {
        nut.classList.remove('ra-que');
        dangGieo = false;
        moQue(LX.rint(QUE.length));
      }, nhanh ? 0 : 480));
    }, nhanh ? 250 : 1400));
  }

  function moQue(so) {
    var q = QUE[so];
    LX.modal({
      title: 'Quẻ đầu năm',
      body: h('div', { class: 'que' + (LX.lowFx() ? ' nhanh' : '') },
        h('div', { class: 'que-the', 'aria-hidden': 'true' }, h('b', null, 'Quẻ'), h('span', null, so + 1)),
        h('div', { class: 'que-giay' },
          h('span', { class: 'que-dau', 'aria-hidden': 'true' }, 'Xuân'),
          h('p', { class: 'que-so' }, 'Quẻ số ' + (so + 1) + ' trên ' + QUE.length),
          h('p', { class: 'que-hang' }, q[0]),
          h('p', { class: 'que-tho' }, q[1]),
          h('div', { class: 'que-giai' }, h('b', null, 'Lời giải'), h('p', null, q[2])))),
      actions: [{ label: 'Đóng' }, { label: 'Gieo lại', kind: 'primary', onClick: function (m) { m.close(); gieo(); } }]
    });
  }

  nut.addEventListener('click', gieo);
  // Đổi trang giữa lúc lắc: dừng hẹn giờ, không bật hộp quẻ chồng lên trang mới
  addEventListener('hashchange', function () { hen.forEach(clearTimeout); hen = []; dangGieo = false; nut.classList.remove('dang-lac', 'ra-que'); });
  document.body.append(nut);
})();
