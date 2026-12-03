# ADR 0003 — Lựa chọn thư viện

- Trạng thái: Accepted. Ghi lại các chỗ KIEN_TRUC để mở ("chọn một").

| Chủ đề | Chọn | Lý do |
|---|---|---|
| ORM | Prisma (adapter `pg`) | Schema-first, typed client, migration sẵn; không dùng song song TypeORM (KIEN_TRUC 5.1) |
| Validation | Zod duy nhất; schema ở `packages/contracts` và `packages/manifest` | Một nguồn schema cho FE, BE, worker; không dùng class-validator |
| Test | Vitest (e2e riêng `vitest.config.e2e.ts` với IAM giả) | Đồng nhất mọi package |
| Lint | oxlint | Nhanh, một lệnh cho cả workspace |
| Realtime | SSE (`@Sse()`) | Chỉ cần server → client; dùng lại cookie phiên; REST vẫn là nguồn trạng thái chuẩn |
| Phân trang | Cursor trên UUIDv7 | Ổn định khi có dữ liệu mới, không cần offset |
| Preview driver | `noop` trước, `docker` ở Phase 7 | Chạy và test được vòng đời job mà không chạy source thật trong base |
| Editor: kéo thả (FE) | `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2 | Kéo asset từ thư viện vào slot, sắp xếp danh sách; headless (hợp Tailwind), hỗ trợ bàn phím/touch, không dùng `findDOMNode` nên chạy với React 19 |
| Editor: di chuyển/đổi cỡ phần tử (FE) | `react-moveable` 0.56.0 | Kéo vị trí, resize, xoay, snap/đường gióng trên lớp phủ editor; chỉ dùng ở client (`'use client'`) |
| Editor: chọn màu (FE) | `react-colorful` 5.8.2 | Nhẹ, không phụ thuộc, có `HexAlphaColorPicker` khớp định dạng `#RRGGBBAA` của `theme.colors` trong manifest |

Thêm 2026-12-02 (3 dòng cuối). Lưu ý: manifest v1 chưa có trường lưu vị trí/kích thước phần tử; muốn lưu kết quả "di chuyển" phải thêm trường mới vào schema (tăng `schemaVersion` + migration trong `packages/manifest`) và adapter phải hỗ trợ áp dụng. Preview là iframe khác origin nên thao tác trên preview phải đi qua `postMessage`, không truy cập DOM trực tiếp.
