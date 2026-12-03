# ADR 0004 — Adapter chung cho template `t0xx` theo STANDARD.md

- Trạng thái: Accepted (2026-12-02). Liên quan: KIEN_TRUC 2.3, 7.3, 8.1; `../architecture/asset-detection.md` mục 5.

## Bối cảnh

KIEN_TRUC 2.3: mỗi source template có một adapter, viết trong package riêng. Có 8 template `t0xx` (`templates/t0xx-*`). Cả 8 đều theo `templates/STANDARD.md`: ảnh nằm ở `public/assets/images/{page}/{section}/`, tên file có tiền tố vai trò và hậu tố `--pc/--mb`, màu khai báo trong `@theme` của `src/app/globals.css`. Detector (`packages/asset-detector`) chạy tĩnh trên cả 8 và không báo lỗi nào. Mỗi template có từ 52 đến 144 slot.

Nếu viết tay 8 adapter thì phải khai báo khoảng 900 slot. Mỗi lần template đổi tên file, danh sách đó lại lệch với kết quả của detector. Trong khi đó, khoá slot ở `analysis.assetMap` (FE hiển thị) do detector sinh ra.

## Quyết định

- Thêm **một** implementation dùng chung: `packages/standard-template-adapter` (`@wp/standard-template-adapter`). Hàm `createStandardAdapter(definition)` tạo ra một `TemplateAdapter` cho mỗi template.
- Vẫn giữ quy tắc **mỗi template một adapter**: mỗi `t0xx` có một adapter với `key` bằng tên thư mục template (`t030-giang-ho-ky-ngo`). Mỗi adapter đọc file định nghĩa riêng của nó, `src/definitions/<key>.json`. Phần dùng chung chỉ là code.
- File định nghĩa **do detector sinh ra và được commit** (`pnpm --filter @wp/standard-template-adapter generate`). Slot lấy từ `toAssetMap`, cùng nguồn với `/slots`, gồm khoá, `file`, `acceptedMime`, mô tả và token màu. Người duyệt có thể sửa file JSON. Test so sánh file JSON với kết quả detector hiện tại và báo lỗi khi hai bên lệch nhau.
- API không chạy detector lúc khởi động. Capabilities là dữ liệu tĩnh trong build, đúng KIEN_TRUC 8.1.
- Template lệch quy chuẩn thì viết adapter riêng như cũ. Adapter chung không cố đoán.

## Phạm vi v1 của `apply`

| Phần manifest | Cách áp dụng |
|---|---|
| `assets[slot]` | ghi byte của asset vào `public/<file>` của slot (ghi đè ảnh gốc, giữ nguyên tên file nên code template không phải sửa) |
| `theme.colors[token]` | thêm khối `:root { --color-<token>: … }` vào cuối `src/app/globals.css`, nằm giữa hai dòng đánh dấu. Khối này không thuộc layer nên thắng `@theme` của Tailwind 4 |
| `styles.customCss` | thêm vào cùng khối trên |
| `content`, `metadata`, `theme.fontFamily` | **chưa hỗ trợ**: `contentKeys = []`, `metadataTargets = []`; `fontFamily` bị bỏ qua và có cảnh báo |

Ảnh tải lên có MIME khác ảnh gốc (ví dụ PNG cho slot `.webp`) vẫn được ghi vào tên file gốc và có cảnh báo. Trình duyệt và `next/image` nhận dạng ảnh theo nội dung, không theo đuôi file.

## Hệ quả

- Tạo được template `t0xx` qua `POST /api/v1/templates` và lưu được manifest thay ảnh.
- Khoá slot phụ thuộc tên file. Đổi tên file trong template thì phải chạy lại `generate`, và manifest cũ của project sẽ có slot lạ (bị 422 khi lưu lần tới). Detector và file định nghĩa phải được pin cùng commit của template.
- Hiện tại API vẫn kiểm cả slot trong `analysis.assetMap` (`detectedAssetSlots`). Với `t0xx`, hai nguồn này trùng nhau.
- Chưa có nơi gọi `apply` (preview và deploy vẫn là `noop`, Phase 7). Hiện `apply` chỉ được kiểm bằng test trên thư mục tạm.
