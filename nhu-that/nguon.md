# Nguồn và tài sản

- Toàn bộ hình trong game vẫn là **procedural Canvas2D**: không tải ảnh, model `.glb/.gltf/.fbx/.obj`, HDRI, logo hoặc nhân vật mới.
- Không dùng nguồn web ngoài cho vòng nâng hình này. Ý tưởng và danh sách prompt nằm trong `nhu-that/ke-hoach.md`.
- Bản gốc để so sánh được lưu tại `nhu-that/ban-goc/`; ảnh trước/sau và góc camera nằm cạnh harness `nhu-that/chup.mjs`.
- `@napi-rs/canvas`, `jsdom` và `esbuild` chỉ được cài tạm (`npm i --no-save`) để chạy render harness, test và build trong sandbox. Chúng không phải runtime asset hay request mạng của game.
- Bản single-file `jump-to-the-star.html` được tạo bởi `npm run build:web`; browser/standalone tests xác nhận không có external request.
