# NHƯ THẬT — kế hoạch nâng hình

## 1. Đã khảo sát và bản gốc

- Game là **Jump to the Star**, Canvas2D thuần JavaScript, không engine và không có asset ảnh/model/âm thanh ngoài. Tất cả hình hiện được vẽ bằng code.
- Bản gốc đã chép vào `nhu-that/ban-goc/` trước khi sửa.
- Không đổi: phím, điểm, tốc độ, va chạm, đường bay, hàm/biến mà code khác gọi. Chỉ sửa phần vẽ và ngân sách chất lượng hình.
- Ảnh trước: `truoc-1.png` (góc bay thường), `truoc-2.png` (cận Frog), `truoc-3.png` (góc xa Star Frontier), `truoc-4.png` (bệ phóng). Camera từng góc ghi trong `goc-chup.md`.
- Đo cơ sở bằng cùng harness, 1600×900, chất lượng High, 200 khung và đọc một pixel sau mỗi khung: Lab median **45,59 ms ≈ 21,9 FPS**; Star median **54,60 ms ≈ 18,3 FPS**. Đây là số CPU canvas trong sandbox, không phải số GPU của trình duyệt; sẽ đo lại đúng cách sau khi sửa.

## 2. Mười lỗi nhìn giả, xếp nặng nhất

1. **Màu phẳng và nét mực đồng đều:** thân ếch, gỗ, kim loại, mây đều là một màu hoặc gradient đơn giản; không có đáp ứng vật liệu.
2. **Ánh sáng không có hướng chung:** chỗ sáng/tối không kể được nguồn sáng; nhân vật và vật thể không có viền sáng/đổ bóng nhất quán.
3. **Vật như đang bay:** không có bóng tiếp xúc dưới chân/dưới bệ, khe hở không đủ tối.
4. **Nhân vật gần còn nhựa:** da, áo, mắt, ba lô thiếu mottling, nếp vải, đường may và phản xạ kính.
5. **Mặt đất và bệ thiếu chi tiết ba mức:** không có vết nứt, hạt, vân gỗ, vết xước kim loại hay dấu chân/chạm tay.
6. **Hình khối sắc và lặp lại:** cạnh hộp, cây tròn, mây tròn, đồ lặp lại nhìn như sa bàn.
7. **Màu quá bão hoà, bóng chưa có chiều sâu:** thiếu cân bằng nắng ấm/bóng lạnh và nâng đen nhẹ.
8. **Chiều sâu khí quyển chưa thuyết phục:** các lớp xa quá rõ, sương đồng đều, đường chân trời chưa đủ lớp.
9. **Hiệu ứng chỉ là quầng sáng:** khói/hạt chưa có khối, loá sáng chưa được chọn lọc; ống kính còn thô.
10. **Cảnh đứng yên:** mây, cỏ, khói, cờ chưa đủ chuyển động chậm và khác nhịp.

## 3. Khoảnh khắc chung cho toàn game

**17:20, mưa phùn còn rơi nhẹ, nắng thấp bên trái.** Nguồn sáng chính là mặt trời ấm thấp bên trái; bóng đổ về bên phải và hơi xuống dưới, vùng bóng lạnh xanh/tím. Các vùng vẫn giữ cùng hướng sáng: Lab là phòng thí nghiệm ngoài trời, Wilds là cánh đồng ướt, Clouds là mây hoàng hôn, Illegal Science là xưởng ánh cam, Star Frontier là hoàng hôn lọc qua khí quyển với bụi sao thay mưa. Không thay bối cảnh README hay đường chơi.

## 4. Prompt đã chọn

**34 prompt chính + prompt bắt buộc 96 dùng cho vòng tự soi** (không chọn 97–100). Tổng danh sách gồm 35 số, đúng bộ bắt buộc.

| Số | Lý do áp dụng cho Canvas2D |
| --- | --- |
| 1 | Một hướng nắng trái–phải chung cho trời, nhân vật và đồ vật. |
| 2 | Giới hạn điểm trắng, giữ chi tiết mây và bóng; grade nhẹ thay vì cháy sáng. |
| 3 | Bầu trời procedural nhiều lớp, mây có bóng và tán xạ; không cần tải HDRI. |
| 4 | Bóng tiếp xúc mềm dưới nhân vật, bệ, cây và chân máy. |
| 6 | Tối viền khe, gầm và chỗ nối bằng AO vẽ tay nhẹ. |
| 8 | Nắng ấm khoảng 3500K đối lập bóng lạnh; giữ hai tông chính. |
| 9 | Sương theo chiều sâu và theo độ cao cho ba lớp parallax. |
| 11 | Nhiễu procedural trên mặt đất, gỗ, kim loại và da thay màu phẳng. |
| 12 | Độ nhám loang: vết xước, bụi và chỗ chạm tay có highlight khác nhau. |
| 14 | Kim loại có vết gia công, mép mòn và dầu/rỉ nhẹ. |
| 16 | Gỗ có vân dọc, khe tối và các tấm lệch màu. |
| 18 | Kính có Fresnel, phản xạ và nội thất phía sau thay kính đen. |
| 21 | Mặt đất ba mức: mảng loang, vết nứt/miếng vá, hạt nhỏ. |
| 25 | Mép đất–cây–bệ được trộn bằng cỏ, đất đùn và bóng tiếp xúc. |
| 29 | Ba lớp đường chân trời: gần, giữa, xa; lớp xa gần tan vào trời. |
| 31 | Bo/vát cạnh và đường highlight mảnh trên bệ, máy, khung cửa. |
| 32 | Không có .glb/.gltf/.fbx/.obj; tự vẽ chi tiết bằng code thay vì tải model. |
| 33 | Cây, nhà, đá và vật lặp lại lệch tỉ lệ, màu, hướng theo hash ổn định. |
| 34 | Giữ tỉ lệ chơi đã kiểm tra; thêm chi tiết nhỏ đúng tỉ lệ mà không đổi va chạm. |
| 35 | Nhân vật có 3 tầng: dáng lớn, bộ phận vừa, ốc/mối nối/vân nhỏ. |
| 46 | Cỏ wilds cong theo một làn gió chung, không lắc rời rạc. |
| 47 | Tán cây có lỗ hổng và lá nhiều lớp thay hình cầu trơn. |
| 48 | Mây và khói trôi chậm, mép mềm, không phải hình tròn trắng. |
| 49 | Mưa phùn: vệt theo chuyển động, bắn trên bề mặt và gợn nước; bề mặt hơi ướt. |
| 58 | Mắt có lớp bóng riêng; da có mottling và highlight mềm. |
| 68 | Khói lớn dần, mờ dần, ăn màu ánh sáng thay vòng tròn phẳng. |
| 71 | Giữ góc nhìn side-scroll và camera đã ổn định; ống kính tương đương ~50° theo nghĩa hình, không đổi đường chơi. |
| 72 | Bật smoothing/DPR phù hợp chất lượng; surface nhân vật chống răng cưa. |
| 74 | Bloom chọn lọc chỉ cho nguồn phát sáng thật, cường độ thấp. |
| 76 | Vignette và nhiễu phim rất mịn, không làm mờ toàn màn hình. |
| 77 | Nâng đen nhẹ về xanh mòng két/tím, giữ chi tiết trong bóng. |
| 85 | Mây, cỏ, khói, cờ và bụi vẫn sống khi nhân vật đứng yên. |
| 91 | Đo trước/sau bằng cùng 200 khung + đọc pixel; tối ưu lớp nặng nhất. |
| 94 | Giữ nút Đẹp/Vừa/Nhẹ và auto-degrade; giảm chi tiết hình trước khi giảm độ phân giải chơi. |
| 96 | Bắt buộc: soi chân/bệ/gốc cây ở mọi vòng; không tính là prompt nhóm M tự chọn. |

## 5. Thứ tự thực hiện

1. **Ánh sáng và màu:** hướng sáng, grade, haze, bloom chọn lọc.
2. **Hình khối:** bevel, contact shadows, surface nhân vật có lighting.
3. **Vật liệu:** noise/grain, gỗ, kim loại, kính, da/vải.
4. **Cảnh xung quanh:** floor ba mức, cây/cỏ, mây, horizon, mưa phùn.
5. **Hiệu ứng:** khói, dust, bloom, lens/vignette.
6. **Chuyển động:** ambient wind/cloud/smoke; giữ camera và physics gốc.

Sau mỗi nhóm sẽ chạy `node tools/render.mjs` và `node nhu-that/chup.mjs …`, mở ảnh để soi trước khi sang nhóm tiếp theo. Khoảng một nửa công sức dành cho Frog và các vật thể người chơi nhìn nhiều nhất.

## 6. Kiểm tra và bàn giao

- Ít nhất ba vòng tự soi: đủ bốn góc, bốn hướng camera, bốn phần tư ảnh, checklist 96–100; mỗi vòng sửa năm lỗi nặng nhất.
- Chụp `sau-1`…`sau-4` đúng camera `goc-chup.md`; đo lại FPS đúng cách.
- Chạy `npm test`, render harness và build `npm run build:web`; không để lỗi đỏ console.
- Ghi nguồn trong `nhu-that/nguon.md`. Không tải asset nào: hình vẫn procedural, nên không có logo/nhân vật/brand mới.
