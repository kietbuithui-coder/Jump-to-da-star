# Góc chụp (dùng lại y chang trước/sau)

| Ảnh | Camera |
| --- | --- |
| sau-1 | cam.x=2171 cam.y=-653 zoom=1.081 vw=1480 vh=833 player=(1964,-786) region=lab |
| sau-2 | cam.x=1964 cam.y=-786 zoom=1.900 vw=1480 vh=833 player=(1964,-786) region=lab |
| sau-3 | cam.x=289748 cam.y=-2007 zoom=1.081 vw=1480 vh=833 player=(289540,-2140) region=star |
| sau-4 | cam.x=527 cam.y=-47 zoom=1.081 vw=1480 vh=833 player=(320,-180) region=lab |

- truoc/sau-1: góc người chơi hay thấy — lab giữa chuyến bay, camera theo đúng cách game thật (player lệch trái, chừa chỗ nhìn đường bay).
- truoc/sau-2: góc cận nhân vật — camera đặt thẳng vào player, zoom 1.9.
- truoc/sau-3: góc xa — biên giới sao, zoom base (wide), thấy 3 lớp cảnh + đường chân trời.
- truoc/sau-4: bệ phóng lúc tích lực.

## FPS (CPU canvas, 1600x900, high, 200 khung + đọc pixel)

| Góc | Trước: median | Sau: median | Trước: avg | Sau: avg |
| --- | ---: | ---: | ---: | ---: |
| Lab (góc 1) | 46.37 ms (21.6 fps) | **45.30 ms (22.1 fps)** | 46.78 ms | 46.83 ms |
| Star (góc 3) | 58.55 ms (17.1 fps) | **60.37 ms (16.6 fps)** | 59.17 ms | 61.47 ms |

> Hai hàng đo bằng cùng `nhu-that/chup.mjs`, cùng seed và 200 khung; baseline chạy với `JTTS_SOURCE=../nhu-that/ban-goc/src`. CPU canvas không GPU nên số thấp hơn trình duyệt thật và có dao động nhỏ giữa các lần chạy. Star vẫn chậm hơn baseline khoảng 3%, không được trình bày là đã nhanh hơn.
