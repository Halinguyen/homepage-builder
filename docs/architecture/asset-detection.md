# Nhận diện asset và gom nhóm theo section — đánh giá hướng detect (PoC t030)

Trạng thái: **PoC**, chạy trên một template (`templates/t030-giang-ho-ky-ngo`). Code: `packages/asset-detector`.
Chạy lại:

```bash
pnpm --filter @wp/asset-detector build
# chỉ tầng tĩnh (không chạy code template)
node packages/asset-detector/dist/cli.js templates/t030-giang-ho-ky-ngo
# kèm runtime: template đang chạy ở :4030 (Git Bash cần MSYS_NO_PATHCONV=1 vì có tham số "/")
node packages/asset-detector/dist/cli.js templates/t030-giang-ho-ky-ngo --url http://localhost:4030 --pages /,/tin-tuc
```

Kết quả ghi ở `packages/asset-detector/out/<template>/`: `REPORT.md` (đọc nhanh), `grouped.json` (theo section), `inventory.json`, `capabilities.json`, `manifest.draft.json`, `runtime-captures.json`.

## 1. Kết luận

**Không dùng toạ độ dọc làm tín hiệu chính.** Thứ tự ưu tiên nên là:

| Tầng | Tín hiệu | Chạy ở đâu | Vai trò |
|---|---|---|---|
| 1. Quy ước (tĩnh) | thư mục `public/assets/images/{page}/{section}/`, tiền tố tên file, `--pc/--mb`, token `@theme` | job `analyze` (không chạy code khách) | Nguồn chính, đủ cho template theo `STANDARD.md` |
| 2. Tham chiếu code (tĩnh) | đường dẫn trong `src/` (kể cả hằng + template literal), `data-section`/`name="..."`, import graph | job `analyze` | Xác nhận tầng 1, gán section cho `common/`, phát hiện file thiếu/thừa |
| 3. DOM runtime | `closest('[data-section]')` khi render | preview sandbox (Phase 7) | Bắt asset động (CMS, CDN ngoài), kiểm chéo |
| 4. Toạ độ dọc | dải khối rộng ≥ 90% viewport, tâm dọc của asset | preview sandbox | **Fallback** cho template không theo quy chuẩn |

Lý do: với t030, tầng 1+2 đặt đúng **100% file** mà không cần chạy code. Tầng 4 chỉ thấy được asset đang hiển thị. Ở trang chủ bản pc có 36 lượt asset bị ẩn (bản `--mb`, slide chưa tới lượt, menu mobile đóng), và 26 file chỉ xuất hiện khi tương tác (nhân vật 02–06, slide mặc định). Tầng 4 không có cách nào thấy chúng.

## 2. Số đo trên t030

| Chỉ số | Giá trị |
|---|---|
| File trong `public/` | 118: 98 ảnh, 16 icon, 2 video, 2 font |
| Nguồn gốc | 101 template · 7 hiệu ứng (lá rơi) · 8 mock CMS · 2 font |
| Asset template đặt theo **thư mục + tham chiếu khớp nhau** | 81 |
| Asset template đặt theo tham chiếu (`common/`, cấp trang, layout) | 19 |
| Chỉ theo thư mục | 1 (`favicon.png`, tham chiếu qua metadata của Next) |
| Phân bố | 76 thuộc section · 15 layout block · 10 dùng chung nhiều section |
| Chưa đặt được · mâu thuẫn thư mục/code | 0 · 0 |
| Lệch giữa section tĩnh và section DOM lúc render | 0 |
| Màu | 32 giá trị, 8 token `@theme` |
| Manifest nháp | 108 slot, qua `validateManifest` + `validateAgainstCapabilities`, 0 lỗi |
| Phát hiện phụ | `site.config.ts` tham chiếu `/assets/images/common/img-share.jpg` (og:image) **nhưng không có file** |

### Gom nhóm chỉ bằng toạ độ dọc (không đọc `data-*`), chấm theo `data-section` thật

| Viewport | Bản đầu | Sau khi cắt rect theo `overflow` | Asset ẩn (không có toạ độ) |
|---|---|---|---|
| pc `/` | 85.4% | **100%** (146/146) | 36 |
| mb `/` | 79.9% | **100%** (131/131) | 53 |
| pc/mb `/tin-tuc` | 100% | 100% | 28 / 18 |

Bản đầu sai vì hai nguồn, cả hai đều phải xử lý nếu dùng toạ độ:

1. **Phần tử đang animation** (lá rơi) trôi ra ngoài khung section. Trên màn hình chúng bị `overflow: hidden` cắt, nhưng `getBoundingClientRect` không tính phần bị cắt.
2. **Hàng trong vùng cuộn** (danh sách tin) có toạ độ tràn xuống section bên dưới.

Sửa: cắt rect theo mọi ancestor có `overflow ≠ visible`. Phần tử nằm trong vùng cuộn nhưng ngoài phần đang thấy thì ghim vào khung vùng cuộn. **Bỏ qua scroller cấp trang**: t030 cuộn trong một container cao bằng viewport chứ không cuộn `window`, nên `document.scrollHeight` = 1080. Nếu cắt theo container này thì mọi thứ dưới màn hình đầu đều thành "ẩn".

Dải section suy ra từ hình học khớp **chính xác** ranh giới 5 section thật (0–978, 978–2027, 2027–3019, 3019–4129, 4129–5657 px ở pc). Thuật toán dải: lấy khối rộng ≥ 90% viewport và cao ≥ 25% viewport, bỏ khối bọc (chứa ≥ 2 khối tách rời), gộp các khối lồng trùng phạm vi.

## 3. Từng loại asset

| Loại | Cách nhận diện | Đánh giá |
|---|---|---|
| Ảnh | đuôi file + header (đọc width/height không cần thư viện native) | Tốt. Vai trò lấy từ tiền tố `bg-/btn-/title-/...` (STANDARD 7) |
| Icon | tiền tố `icon-`, favicon, hoặc cạnh dài ≤ 64px; thư viện icon (`react-icons`...) và `<svg>` inline quét riêng | t030 không có icon font/SVG; mọi icon là PNG. t018 dùng `react-icons`: cần quét import (đã có) |
| Video | `.mp4/.webm` local; tên `{section}-...--pc.mp4` cho biết section | Video YouTube đến từ **API config** (`intro_youtube_embed_link`, mock để trống): tĩnh không thấy, chỉ runtime thấy |
| Màu | token `@theme`, hex/rgb viết thẳng trong class, `text-{token}`/`var(--color-*)`; runtime: màu chữ/nền/viền tính theo diện tích | Màu của component dùng chung (`SectionShell`) phải tính là màu toàn cục, không gán cho mọi section. **Giới hạn lớn:** các site này vẽ phần lớn màu sắc bằng ảnh. Section hero/features không có màu CSS nào đáng kể, nên đổi token chỉ đổi chữ và viền. Muốn có "bảng màu thị giác" phải trích màu chủ đạo từ ảnh (bước sau) |
| CMS / ngoài | `public/assets/mock/` = dữ liệu API giả; ảnh CDN ngoài (footer Vplay) chỉ thấy lúc runtime | Không phải slot của template. Tách riêng nhóm `cms` và `runtimeOnly` |

### 3.1 Dữ liệu từ API (detector 0.3.0, 2026-12-02)

Quy tắc chung với màn Sửa trực tiếp (`live-edit.md` mục "Dữ liệu từ API"), marker do template gắn theo `templates/STANDARD.md` 4.2.

| Trường hợp | Tầng tĩnh | Tầng runtime (`mergeRuntime`) | Kết quả |
|---|---|---|---|
| File trong `assets/mock/` (hoặc cũ `assets/images/mock/`) | `origin: cms` | — | không phải slot |
| File của template nhưng **chỉ** file mock (`src/mocks/**`, `(mock-api)`) tham chiếu | bucket `cms` + cảnh báo "Chỉ dữ liệu mock dùng…" | — | không phải slot |
| URL CDN Hub `static-cmshub.vtvlive.vn` (kể cả qua `/_next/image?url=`) | không bao giờ khớp file `public/` | `runtimeOnly` kind `api` | không phải slot |
| Phần tử trong `[data-api-source]` | — | `runtimeOnly` kind `api`, không gắn hit vào asset | không phải slot |
| Ảnh dự phòng: stem `*-default`, hoặc **mọi** tham chiếu (ngoài mock) đi qua hằng `FALLBACK_*` mà đường dẫn không viết thẳng chỗ khác trong file | `apiFallback: true` | phần tử `[data-api-fallback]` (kể cả trong vùng `data-api-source`) -> `apiFallback: true` | vẫn là slot, `AssetMap` ghi `role: 'fallback'` (`SLOT_ROLE_FALLBACK` trong `@wp/contracts`) |

Tầng tĩnh **không đọc** marker `data-api-*` trong JSX: template gắn qua hàm phụ (`{...apiImageAttrs(source, isFromApi)}` trong `src/lib/api-marker.ts`), giá trị chỉ có lúc chạy. Tĩnh dựa vào tên `*-default` và hằng `FALLBACK_*`; marker được đọc ở runtime (`collectInPage`) và trong bridge.

`role: 'fallback'` thay cho tiền tố vai trò (`img`, `bg`…) trong `AssetMap`; `aiGeneratable` vẫn tính theo tiền tố gốc. Đo tĩnh 8 template lúc viết (template đang được gắn marker song song): fallback ở t018 1, t022 1, t025 1, t030 4, t037 1; chưa template nào có asset chỉ mock dùng.

## 4. Những điểm khó của từng hướng

**Tĩnh**

- Đường dẫn dựng bằng biến: `${ASSET_DIR}/${item.file}`, `${dir}/art.jpg`. Cách xử lý: resolve hằng trong file, biến runtime thành `*` (pattern). Nếu trong file có tên file trần trùng pattern thì nâng thành tham chiếu chính xác.
- Section của file không tự khai báo (block tách file, `content/characters.ts`) được kế thừa qua import graph.
- `data-section={name}` chỉ resolve được qua prop. PoC nhận `name="hero"` khi giá trị nằm trong danh sách section chuẩn. Với template viết khác (t025, t037 truyền `section={...}`), độ phủ cần đo lại.

**Runtime**

- Chạy code khách: bắt buộc trong preview sandbox (KIEN_TRUC 10). PoC chạy trên máy dev là ngoại lệ có chủ đích.
- Responsive: phải chụp ít nhất 2 viewport (pc 1920, mb 390). Bản `--mb` ẩn ở pc và ngược lại.
- Trạng thái tương tác (tab nhân vật, slider, menu, popup video): toạ độ không thấy. Muốn thấy phải viết kịch bản click cho từng template. Không đáng làm khi tầng tĩnh đã có.
- Lazy-load, `IntersectionObserver`: phải cuộn đúng scroller (không phải lúc nào cũng là `window`).
- Lớp fixed/sticky (header, side-menu) không thuộc section nào theo toạ độ. Gom thành nhóm `fixed`, map sang layout block.

## 5. Đưa vào platform

1. ✅ **Đã làm (2026-12-02, [ADR 0004](../decisions/0004-standard-template-adapter.md)).** **Một adapter chung cho mọi template `t0xx`** (`packages/standard-template-adapter`) thay vì viết tay từng adapter. Mỗi template một adapter (`key` = tên thư mục), đọc `definitions/<key>.json` sinh bằng `pnpm --filter @wp/standard-template-adapter generate` (slot từ `toAssetMap`, cùng nguồn `/slots`); test báo lệch khi template đổi mà chưa sinh lại. `apply`: ảnh ghi đè `public/<file>` của slot, màu + custom CSS thành khối `:root` cuối `src/app/globals.css`; `content`/`metadata`/`fontFamily` chưa hỗ trợ. Lý do: cả 8 template cùng theo `STANDARD.md`. Adapter đọc `capabilities` do detector sinh ra (đã commit kèm template, người duyệt sửa nếu cần). Chỉ template lệch quy chuẩn mới cần override.
2. ✅ **Đã làm (2026-12-02).** Job `analyze` (`apps/worker/src/processors/analyze.processor.ts`) gọi `detectStatic` trên source template, chuyển kết quả qua `toAssetMap` (`packages/asset-detector/src/asset-map.ts`) và lưu vào `projects.analysis.assetMap` theo `projectAnalysisSchema` (`packages/contracts/src/asset-map.ts`). Ảnh gốc được sao lên object storage `templates/{templateId}/{commitSha}/{file}` (bỏ qua file đã có). API `GET /api/v1/projects/:id/slots` (`apps/api/src/modules/slots`) dựng cây trang -> section -> nhóm, kèm presigned URL ảnh gốc và giá trị manifest hiện tại; FE `SlotBrowser` ở trang Assets của editor. Chi tiết API: `docs/api/README.md` mục "Slot asset".
   - Source template: chưa có clone thật (Phase 7), nên worker đọc thư mục `TEMPLATE_SOURCE_ROOT/{adapterKey}` (chỉ dev, **không** đúng commit đã pin; có cảnh báo trong `analysis.warnings`). Thiếu biến này thì `status = source_unavailable` và `/slots` trả 409. Khi có workspace clone thật, thay `LocalDirTemplateSource` bằng implementation đọc workspace (`apps/worker/src/infrastructure/source/template-source.ts`).
   - Thay ảnh (2026-12-02): API nhận slot do detector tìm ra ở upload-session và khi lưu manifest (slot adapter khai báo vẫn do adapter kiểm). FE kéo thả trong `SlotBrowser`. Adapter chung cho `t0xx` đã có (mục 1): tạo được template `t0xx` qua API và lưu manifest thay ảnh. `apply` đã ghi ảnh vào đúng `file` của slot nhưng chưa có nơi gọi (preview/deploy vẫn `noop`).
   - Test: worker chạy analyze trên t030 thật (>100 slot, thứ tự section trang chủ, ảnh gốc có trên MinIO); API e2e cho 409, cây slot, presigned URL tải được, `current` từ manifest, ETag/304, lọc `kind`.
3. Mở rộng `TemplateAnalysis` và `assetSlots` trong `@wp/manifest` với các trường tuỳ chọn: `section`, `role`, `variant`, `width`, `height`, `transparent`. Editor cần các trường này để nhóm slot theo section, và AI Image Generation cần để chọn kích thước, nền (xem `ai-image-generation.md`).
4. Tầng runtime đưa vào preview sandbox ở Phase 7, dùng để kiểm chéo và bắt asset CMS/ngoài, không dùng để đặt slot.
5. **Inventory không phải manifest.** Manifest chỉ chứa phần người dùng ghi đè. Inventory và capabilities mô tả template. `manifest.draft.json` chỉ dùng để chứng minh hợp đồng khớp.

## 6. Chưa làm trong PoC

- Đã chạy tĩnh cả 8 template (đo lại 2026-12-03, detector 0.7.1, template hiện tại): 0 lỗi hợp đồng. Slot thay được (theo `toAssetMap`): t018 120, t022 107, t023 144, t025 120, t029 52, t030 109, t031 116, t037 101. **Chưa đặt được vào section: 0 file ở cả 8 template.** Soát độ phủ: trước 0.7.1 còn 15 file (t018 1, t023 6, t025 5, t037 3; t022/t029/t030/t031 đã 0), thuộc hai mẫu chung, đều đã xử lý ở 0.7.1: (1) thư mục `public/favicon/` (t023: favicon, apple-touch-icon, android-chrome, 6 file) nằm ngoài `assets/` nên bị coi là thư mục lạ; nay coi như `public/favicon.png`, vào layout block `document`. (2) ảnh cấp trang `images/news/` (bg-news, bg-paper-*, bg-news-content/header; t018 1, t025 5, t037 3) chỉ được khung trang hoặc CSS dùng (`NewsPageFrame`, `NewsContentShell`, `scale-layout.css`), không có section khai báo; nay vào layout block tên trang (`layout.news.bg-news`, `method: reference`, độ tin cậy 0,7). File cấp trang không có tham chiếu nào vẫn là `unplaced` (file thừa thật). Không còn file nào chưa phủ do tham chiếu động. Slot key của 15 file đổi (`unplaced.*` hoặc `a...` sang `layout.*`): phải chạy lại `pnpm --filter @wp/standard-template-adapter generate`. Chưa chạy runtime để đo lệch section ở 7 template còn lại (t022 dùng một ảnh nền dài cả trang; t025 gần như không ghi `data-section` literal).
- Chưa trích màu chủ đạo từ ảnh.
- Khoá slot sinh từ đường dẫn file. Đổi tên file thì khoá đổi, vì vậy phải pin cùng commit SHA của template.
- `playwright-core` dùng Chrome hệ thống (`CHROME_PATH`). Sandbox thật cần image có sẵn trình duyệt.

## 7. Tên hiển thị của slot (detector 0.4.0, chỉnh ở 0.5.0)

Mỗi slot trong `AssetMap` có `name` cho người dùng. Editor hiện tên này thay cho key ở thẻ slot, danh sách "Trên trang này" và nhãn khi rê chuột trong bridge. Key vẫn có ở tooltip và dòng chữ phụ.

```
{tên section} {số thứ tự 2 chữ số} - {tên asset}
announcement 03 - Nút Android · hero 01 - Nền hero · side-menu 05 - Nút Fanpage (MB) · ranking 07 - Hạng 1
```

**Phần đầu**

| Slot | Tên section |
|---|---|
| thuộc section | tên section, như detector dùng (`hero`, `news-list`). Section cùng tên ở hai trang dùng chung dãy số để tên không trùng |
| khung layout | tên block (`side-menu`, `mobile-header`, `document` cho favicon) |
| dùng chung | `shared` |
| hiệu ứng | `effects` |

- Số thứ tự đánh từ 01, riêng trong mỗi tên section.
- Thứ tự theo vị trí trên trang nếu có dữ liệu runtime (`DetectedAsset.runtime`, ưu tiên phần tử đang hiện). Không có thì theo key, so số tự nhiên (`character-2` < `character-10`).
- Job `analyze` hiện chỉ chạy tầng tĩnh, nên số đang theo key. Kết quả ổn định khi template không đổi.
- Cặp PC/MB (cùng key sau khi bỏ `.pc`/`.mb`) dùng chung một số.

**Phần tên asset**

- Tiếng Việt, tối đa `SLOT_NAME_ASSET_MAX_CHARS` = 20 ký tự (`@wp/contracts`). Đếm bằng `slotNameLength`, tức số ký tự sau NFC. Giới hạn không tính phần đầu.
- **Cặp PC/MB dùng chung một phần tên gốc** (từ 0.5.0). Slot có cặp mang hậu tố (bản `mb` thêm ` (MB)`; bản `pc` thêm ` (PC)` khi cùng cặp có bản `all`) thì phần tên gốc tối đa 20 − 5 = **15** ký tự, và **mọi** bản của cặp dùng đúng phần tên gốc đó, chỉ khác hậu tố: `news-list 01 - Khung danh sách` / `news-list 01 - Khung danh sách (MB)`. Trước 0.5.0 bản PC được 20 ký tự còn bản MB 15, nên hai bản có thể lệch ("Khung danh sách tin" / "Khung (MB)").
- Slot không có cặp mang hậu tố vẫn được dùng đủ 20 ký tự.
- Dịch từ tên file (stem, đã bỏ `--pc`/`--mb`):
  1. Tiền tố vai trò ở đầu (`bg` → "Nền", `btn` → "Nút", ...).
  2. Cụm nhiều từ (`play-now` → "chơi ngay").
  3. Danh từ, đảo thứ tự theo tiếng Việt (`download-bar` → "thanh tải game"). Không đảo khi danh từ đầu là từ "đứng đầu cụm" (`btn`, `tab`, `slide`, ...), ví dụ `tab-cluster` → "tab cụm".
  4. Bổ ngữ đứng sau (`active` → "chọn", `next` → "phải", số bỏ số 0 ở đầu).
  - Riêng `icon-rank-N` / `icon-top-N` → "Hạng N".
  - Từ chưa có trong từ điển giữ nguyên, bỏ gạch nối.
- Nhóm thêm nhãn ở đầu: `character-01` → "NV1" (ví dụ "NV1 Ảnh nhỏ chọn"). Nhóm phe như `ma/` thì `faction` → "Phe Ma". Tên phe t023 (`FACTIONS`, viết như `src/content/characters.ts` của template): `ma` Ma, `ngo` Ngô, `nguy` Ngụy, `than` Thần, `thuc` Thục ("Ngụy NV1", "Phe Thục").
- Video không có tiền tố thì thêm "Video" ("Video mở đầu").
- Bỏ từ lặp tên section nếu vẫn còn từ khác để phân biệt (`frame-announcement-tabs` → "Khung tab"). Nếu bỏ xong chỉ còn tiền tố thì giữ lại cho dễ hiểu (`bg-announcement` → "Nền thông báo", `bg-hero` → "Nền hero").
- Quá giới hạn thì cắt theo đơn vị dịch: bỏ cả "mặc định", không để lại "mặc". Chỉ cắt giữa từ khi còn đúng một từ. Bản dịch trong từ điển có thể đánh dấu chỗ được cắt bằng `|` (`news-list` → `danh sách|tin`): mỗi đoạn là một đơn vị, nên "Khung danh sách tin" cắt thành "Khung danh sách" thay vì chỉ còn "Khung". Từ ghép như "nhân vật" không có `|` nên không bị tách ("Tiêu đề nhân vật" ở giới hạn 15 thành "Tiêu đề").
- Nếu cắt ở cuối làm hai asset trong section trùng tên, thử bỏ một đoạn ở giữa để giữ từ phân biệt (`decor-pagination-left` → "Hoa văn trái"). Không còn cách thì để trùng phần tên; tên đầy đủ vẫn khác nhau nhờ số.
- `decor` dịch là **"Hoa văn"** (7 ký tự, từ 0.5.0; trước là "Trang trí"). Lý do: "Hoa văn tiêu đề trái" vừa đúng 20 ký tự nên `decor-title-left`/`-right` ở t025 giữ được trái/phải, không còn trùng với `decor-pagination-left/right` ("Hoa văn trái"/"Hoa văn phải"). "Hoạ tiết" (8) và "Trang trí" (9) đều làm tên dài 21–22 ký tự, bị cắt mất trái/phải.

**Từ điển và cách thêm từ**

- Từ điển nằm ở `packages/asset-detector/src/slot-name.ts`:
  - `PREFIXES`: tiền tố, chỉ áp cho từ đầu tên file.
  - `PHRASES`: cụm nhiều từ.
  - `NOUNS`: danh từ.
  - `MODIFIERS`: bổ ngữ.
  - `HEAD_FIRST`: danh từ đứng đầu cụm thì không đảo.
  - `FACTIONS`: tên phe (thư mục nhóm).
- Thêm từ bằng một dòng vào map tương ứng. Sau đó thêm ca vào `slot-name.spec.ts`, chạy `pnpm --filter @wp/asset-detector test`, rồi sinh lại definitions của adapter (`pnpm --filter @wp/standard-template-adapter generate`).
- Hàm export: `assetShortName`, `slotDisplayName`, `assignSlotNames`, `slotSectionLabel`. `toAssetMap` gọi `assignSlotNames` và ghi `slot.name`.
- Definitions của adapter chung lưu tên ở `slots.<key>.label`. `capabilities.assetSlots[key].description` có dạng `"{label} · {mô tả}"`.

**Dữ liệu cũ:** `name` là optional trong `assetMapSlotSchema`. Asset map do detector < 0.4.0 ghi không có trường này, khi đó API `/slots` trả `name` = key (`slotNameOf`). Muốn có tên thì chạy lại `analyze` cho project.

## 8. Gom asset giống nhau (detector 0.5.0, chỉnh ở 0.6.0, gom theo nội dung ảnh từ 0.7.0)

Nhiều template có các asset giống nhau: nút tải game ở menu bên và ở khối tải game, bản PC và bản MB của cùng một nút. Detector tự gom chúng; người dùng **gộp** thì thay ảnh một lần là mọi asset trong nhóm cùng nhận ảnh đó. Code: `packages/asset-detector/src/similar.ts` (`findSimilarGroups`), so ảnh ở `src/visual.ts`, hợp đồng và hàm thuần dùng chung ở `packages/contracts/src/asset-map.ts` + `slot-groups.ts`.

**Từ 0.7.0 chỉ gom các ảnh có cùng nội dung.** Ở 0.5.0–0.6.0 chỉ cần gần cỡ là thành gợi ý, nên t029 gom 4 nút khác nhau Fanpage/Giftcode/nạp thẻ/hỗ trợ (PC 325×160, MB 316×155) thành một gợi ý 8 slot, gom 7 nút side-menu khác nhau, gom mũi tên 10×8 với icon hạng 50×39. Kích thước gần nhau giờ chỉ là điều kiện phụ.

**Quy tắc gom** (`SIMILAR_SIZE_TOLERANCE_PX` = 50 trong `@wp/contracts`; ngưỡng nội dung trong `@wp/asset-detector`, `src/visual.ts`):

| | |
|---|---|
| Ứng viên | slot có đủ `width` và `height`. **Không** gom: video, hiệu ứng (`effects`), favicon (`block: document` hoặc tên file `favicon*`) |
| Cùng nhóm khi thoả đủ | cùng `kind`; cùng `role` (tiền tố `btn`/`icon`/`bg`/`frame`/`logo`/`title`...; `fallback` chỉ gom với `fallback`); bản PC/`all` và bản MB gom chung (từ 0.6.0); chênh rộng ≤ 50 **và** chênh cao ≤ 50; **và cùng nội dung ảnh** (từ 0.7.0, xem dưới) |
| Không bắc cầu | complete linkage: **mọi cặp** trong nhóm đều thoả cả kích thước lẫn nội dung |
| Khác section | vẫn gom (menu bên và khối tải game có nút giống nhau) |
| Trùng hệt | cùng SHA-256 nội dung file (`InventoryFile.contentHash`): nhóm `identical: true`, **mặc định đã gộp** |
| Cùng nội dung, khác file | (vd Fanpage PC và MB: bản MB cắt/thu lại) nhóm `identical: false`: chỉ là **gợi ý**, người dùng bấm "Gộp" mới có hiệu lực |
| Không decode được | svg, ico, file lỗi: không có dấu vân ảnh, chỉ gom khi trùng SHA-256 |

Không có gợi ý nào chỉ dựa vào kích thước.

**Vì sao cặp cùng nội dung khác file vẫn là gợi ý (không tự gộp như trùng hệt)**: hai file khác nhau thật (bản MB thường cắt lại, dịch chữ vài px cho vừa màn nhỏ); gộp nghĩa là một ảnh mới sẽ thay cả hai, mà người dùng có thể muốn bản MB riêng. Sai một gợi ý chỉ tốn một cú bấm "Bỏ qua"; sai một nhóm tự gộp thì ảnh mobile bị thay ngầm. Trùng SHA-256 thì không có rủi ro đó nên vẫn gộp sẵn.

**So nội dung ảnh** (`visual.ts`; dấu vân tính ở bước inventory bằng `sharp`, cặp giống lọc ở `detectStatic` và ghi vào `DetectedAsset.lookalikes`):

1. **Dấu vân** mỗi ảnh (không svg): hai kênh, độ sáng × alpha (tức flatten lên nền đen) và alpha riêng, để icon xám trên nền trong suốt vẫn có hình (flatten lên nền xám làm mũi tên xám `#848484` biến mất). `InventoryFile.perceptualHash` = pHash 64-bit (DCT 32×32, 8×8 tần số thấp, so trung vị), hex 16 ký tự. Ảnh thu nhỏ cạnh dài ≤ `FINGERPRINT_LONG_SIDE` = 256px (giữ tỉ lệ, làm mờ 3×3) chỉ giữ trong bộ nhớ, không ghi ra JSON.
2. **Lọc rẻ**: cùng kind, asset template, khác SHA-256, chênh ≤ 50px, Hamming pHash ≤ `PERCEPTUAL_HASH_MAX_DISTANCE` = 20.
3. **So sau căn chỉnh**: thử hai giả thuyết tỉ lệ (kéo giãn cho vừa; giữ tỉ lệ gốc — bản MB là bản cắt của PC) và dịch ±3% cạnh dài, chọn 3 phép căn có sai số trung bình nhỏ nhất trên lưới thưa, rồi đếm tỉ lệ điểm ảnh lệch > `PIXEL_TOLERANCE` = 40 so với **mọi** điểm lân cận 3×3 bên kia. Lấy max hai chiều A→B, B→A. Cùng nội dung khi tỉ lệ ≤ `VISUAL_MISMATCH_MAX` = 1,2%.

**Vì sao không chỉ dùng pHash**: pHash 64-bit quá thô. Hai nút cùng khung khác chữ (t029 tab "Thiên Hạ Đệ Nhất"/"Đệ Nhất Chiến Thần") chỉ lệch 4 bit, trong khi Fanpage PC/MB — cùng ảnh, bản MB cắt lại và dịch chữ ~2px — lệch 14 bit; không ngưỡng Hamming nào tách được. dHash còn tệ hơn (nền phẳng màu đỏ lật bit tuỳ ý). So ảnh ở độ phân giải thấp (cạnh 64–128px) làm mất nét chữ của nút rộng; so điểm ảnh thẳng không căn chỉnh thì bản MB cắt lại lệch tới 20%.

**Dữ liệu chọn ngưỡng** (detector 0.7.0, cặp cùng kind + role, chênh ≤ 50px, pHash ≤ 20; "lệch" = tỉ lệ điểm ảnh lệch sau căn chỉnh):

| Cặp | pHash (bit) | Lệch | Kết luận |
|---|---|---|---|
| t029 Nút hỗ trợ PC/MB | 0 | 0,0% | giống |
| t029 Khung chi tiết (MB) / Khung danh sách (MB) | 2 | 0,0% | giống |
| t029 Tiêu đề BXH PC/MB | 4 | 0,0% | giống |
| t029 Nút nạp thẻ PC/MB | 4 | 0,5% | giống |
| t029 Nút Fanpage PC/MB | 14 | 0,5% | giống |
| t029 Nút Giftcode PC/MB | 6 | 0,5% | giống |
| t030 Icon app / Icon app lớn (trùng SHA-256) | 0 | 0,0% | trùng hệt |
| *ngưỡng 1,2%* | | | |
| t029 Hạng 1 / Hạng 2 | 12 | 2,2% | khác |
| t029 Hạng 2 / Hạng 3 | 8 | 2,7% | khác |
| t029 Tab tất cả / Tab khu vực (khác chữ) | 4 | 2,7% | khác |
| t030 Hạng 2 / Hạng 3 | 10 | 3,7% | khác |
| t029 Side-menu Fanpage / Group | 16 | 3,9% | khác |
| t030 Nút App Store / Google Play | 4 | 4,5% | khác |
| t030 Nút Fanpage / Giftcode | 4 | 4,9% | khác |
| t029 Side-menu App Store / Google Play | 20 | 7,5% | khác |
| t030 NV2 Tên / NV3 Tên | 6 | 9,3% | khác |
| t029 Nút Giftcode / Nút hỗ trợ | 18–20 | 12–13% | khác |

Khoảng trống: giống ≤ 0,5%, khác ≥ 2,2% (gấp ~4 lần); ngưỡng 1,2% nằm giữa. Mũi tên 10×8 và icon hạng 50×39 lệch pHash ≥ 30 bit, bị loại ngay ở bước lọc.

Thuật toán gom (tất định, ổn định giữa các lần chạy với cùng đầu vào):

1. Chia slot theo (kind, role).
2. Trong mỗi phần, slot cùng SHA-256 (≥ 2) thành nhóm trùng hệt.
3. Slot còn lại xếp theo (w, h, key). Lấy lần lượt slot chưa có nhóm làm hạt giống; duyệt các slot sau nó theo thứ tự, thêm slot cùng nội dung **và** nằm trong ngưỡng kích thước với **mọi** thành viên hiện có. Nhóm ≥ 2 thì chốt.

Kết quả ghi vào `AssetMap.similarGroups` (optional, asset map cũ không có vẫn hợp lệ): `id` (`sg-` + 12 ký tự hex SHA-256 của danh sách khoá đã sắp xếp, đổi khi thành viên đổi), `slotKeys` (theo tên hiển thị), `identical`, `maxDelta {w, h}`. Tên nhóm (tính ở API): tên thành viên đầu + ` (×N)`, ví dụ `side-menu 02 - Nút APK (×4)`. Hợp đồng không đổi ở 0.7.0; project phân tích bằng detector cũ giữ gợi ý cũ tới khi phân tích lại.

**Nhóm đã gộp của project** lưu trong manifest (`manifest.slotGroups`, optional trong `@wp/manifest`): `merged` (nhóm người dùng gộp, id `mg-...`, một slot thuộc tối đa một nhóm) và `dismissedIdentical` (nhóm trùng hệt người dùng đã tách). Chọn manifest thay vì cột/bảng riêng vì manifest đã có version, optimistic concurrency, lịch sử và audit; nhóm là một phần của "người dùng tuỳ biến gì", đi cùng ảnh thay; không cần migration. Nhóm hiệu lực = `merged` + nhóm trùng hệt chưa bị tách và không chồng `merged` (`effectiveSlotGroups`). Gợi ý = nhóm `identical: false` (cùng nội dung, khác file) chưa có thành viên nào trong nhóm hiệu lực (`suggestedSlotGroups`). Slot không còn trong asset map (template đổi) bị bỏ qua khi tính.

**Thay ảnh cho nhóm**: `acceptedMime` của nhóm là giao của các thành viên. API chép giá trị cho cả nhóm khi lưu manifest và từ chối ảnh không hợp với một thành viên (nêu tên thành viên). Endpoint và lỗi: `docs/api/README.md` mục "Nhóm slot giống nhau". Editor: thẻ nhóm "tên (×N)" và thanh gợi ý trên màn Asset; Sửa trực tiếp tô sáng mọi thành viên trên trang ([live-edit.md](live-edit.md) mục "Nhóm slot đã gộp").

**Chạy thử trên t018, t022, t031 (detector 0.7.1, 2026-12-03)**: cặp ứng viên = cùng kind, khác SHA-256, chênh ≤ 50px, pHash ≤ 20; "lệch" như bảng trên.

| Template | Ứng viên | Giống (≤ 1,2%) | Cặp giống nhất / khác gần nhất (lệch) | Gợi ý / trùng hệt |
|---|---|---|---|---|
| t018 | 85 | 15 | giống: 0,6–1,15% (xa nhất 1,15%); khác gần nhất 1,68% (icon-top-1/2), 1,70% (btn-tab-1/3) | 7 / 1 |
| t022 | 157 | 6 | giống: 0,0% (info nhân vật 02/03/04/09, giống hệt điểm ảnh); khác gần nhất 1,40% (info 05/08) | 1 / 0 |
| t031 | 53 | 0 | khác gần nhất 2,10% (info 03/04) | 0 / 2 |

Nhận xét: t022 và t031 tách rõ (giống 0,0%, khác ≥ 1,4%). **t018 sát ngưỡng**: khoảng trống chỉ 1,15% so với 1,68%, và có gợi ý sai do khác nhau chỉ ở vùng chữ nhỏ: thumb nhân vật 02/03 ("Cầm Ca"/"Toàn Cơ", 0,6%) và btn-tab-1/btn-tab-2 (khác chữ, 1,03%) vẫn lọt dưới 1,2%. Người dùng "Bỏ qua" được, chưa hạ ngưỡng vì cặp PC/MB thật ở t029 lệch tới 0,5% và hạ xuống ~0,6% chưa đủ loại các cặp này mà bắt đầu mất cặp thật. Hướng cải thiện nếu cần (chưa làm): đo độ **tập trung** của điểm lệch (khác chữ thành một cụm, nhiễu cắt/dịch rải đều theo viền) thay vì chỉ đếm tỉ lệ. Trên t023 (chưa đo cặp) có gợi ý đáng ngờ `btn-tab-active/inactive`, `icon-dot/icon-dot-active` (biến thể trạng thái), và `bg-characters/bg-gallery/bg-ranking/bg-news` (nền khác section, có thể thật sự cùng ảnh); t025 gợi ý 2 nhóm `anim` nhân vật.

Số nhóm lúc viết (tĩnh, 0.7.0): t029 6 gợi ý, 0 trùng hệt — Fanpage, Giftcode, nạp thẻ, hỗ trợ, Tiêu đề BXH (mỗi cái một cặp PC/MB) và Khung chi tiết (MB) + Khung danh sách (MB) (cùng ảnh khung, cao 1400 và 1375); t030 0 gợi ý, 1 trùng hệt (`announcement 13 - Icon app lớn` + `shared 05 - Icon app`). (0.6.0: t029 7 gợi ý; t030 13 gợi ý gồm 6 nhân vật khác nhau và 12 icon 21–62px.) Chi phí: `detectStatic` t029 ~2,5–3,5 s, t030 ~5–6 s trên máy dev (phần lớn là decode ảnh nền/nhân vật 1920px).
