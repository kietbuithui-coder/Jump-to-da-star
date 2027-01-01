# NHƯ THẬT — kết quả vòng cuối

## Phạm vi

Đây là vòng nâng hình procedural Canvas2D: ánh sáng, vật liệu, bóng tiếp xúc, cảnh nền, hiệu ứng và ngân sách chất lượng. Không đổi phím, điểm, tốc độ, va chạm, đường bay hoặc logic gameplay. Particle budget chỉ giảm số hạt hình ảnh theo `QUALITY`.

## Đã thay đổi

- Ánh nắng ấm thấp bên trái, bóng lạnh và haze theo từng region; quầng mặt trời ở Star được thu gọn để giảm chi phí.
- Chi tiết da/vải/kính/kim loại cho năm pilot, vật liệu gỗ/đá/kim loại cho cảnh và vật phẩm, bevel cùng contact shadow.
- Floor có vết nứt/hạt/cỏ, Launch Lab có cửa sổ nội thất, ống nước, đồng hồ và khói; cloud có bóng và highlight.
- HOT AIR JET có vent và plume nhìn thấy được; thermal arrows là chevrons ngắn thay vì đường ngang toàn màn hình.
- Weather/dust vẫn chuyển động theo thời gian; glitch scanlines của Error-404 được làm deterministic thay vì `Math.random` mỗi khung.
- Tối ưu render: vẽ nhân vật trực tiếp trên canvas chính, tái sử dụng texture/pattern, cull Launch Site ngoài khung nhìn, đơn giản đảo nền Star, giảm nhẹ số vệt mưa và giữ vignette gốc có tâm trong suốt. Không render toàn cảnh qua một offscreen surface mỗi khung.

## Ảnh và kiểm tra hình

- `nhu-that/truoc-1.png` … `truoc-4.png`: baseline.
- `nhu-that/sau-1.png` … `sau-4.png`: bản cuối, đúng camera trong `nhu-that/goc-chup.md`.
- Đã soi bốn góc: chân/bệ ở góc 1, 2 và 4; gốc cây/đảo ở góc 3. Không phát hiện lỗi chân/bệ/gốc cây; hitbox và va chạm không đổi, chỉ chi tiết render thay đổi.
- `node tools/render.mjs`: render đủ 11 ảnh art/scene.

## FPS trước/sau

Cùng `nhu-that/chup.mjs`, 1600×900, quality High, 200 khung và đọc một pixel sau mỗi khung. Đây là CPU canvas trong sandbox, không phải phép đo GPU trình duyệt.

| Góc | Trước median | Sau median | Trước avg | Sau avg |
| --- | ---: | ---: | ---: | ---: |
| Lab | 46.37 ms (21.6 fps) | **45.30 ms (22.1 fps)** | 46.78 ms | 46.83 ms |
| Star | 58.55 ms (17.1 fps) | **60.37 ms (16.6 fps)** | 59.17 ms | 61.47 ms |

Star vẫn chậm hơn baseline khoảng 3% ở lần chụp này; số có dao động nhỏ giữa các lần chạy. Chi tiết camera và số đo cũng nằm trong `nhu-that/goc-chup.md`.

## Test và build

- `node test/run.mjs`: **79/81 checks passed**. Render cost: **avg 9.0 ms**, worst **13.6 ms** (CPU canvas).
- Hai failure còn lại là lỗi đã có ở baseline và được giữ nguyên theo phạm vi visual pass:
  - `hazard floor always stays inside the configured band` — `floor 479 at x=1142 out of band`.
  - `routes are flyable by a competent pilot` — `frog seed 1 died at 4547 m`.
- `node test/browser.mjs`: **24/24 passed**, clean console.
- `node test/standalone.mjs`: **6/6 passed**, single file boots without external requests.
- `npm run build:web`: thành công, `jump-to-the-star.html` khoảng 386 KB.
- `npm test` tổng thể vẫn exit 1 vì hai failure world generation trên; browser và standalone được chạy riêng để không bị script dừng sớm che kết quả.

## Bài học hiệu năng

Gradient vignette có alpha nhỏ nhưng khác 0 ở tâm khiến software canvas blend toàn màn hình và làm Star chậm đáng kể. Giữ haze màu mới nhưng khôi phục vignette gốc có tâm trong suốt là thay đổi có lợi rõ nhất. Các thí nghiệm offscreen full-scene, cloud sprite cache và surface nhân vật mỗi khung đều bị loại vì chậm hơn hoặc không ổn định.
