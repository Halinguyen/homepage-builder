# Sửa trực tiếp trên site (live edit)

Trạng thái: **chạy được trên máy dev** (qua dev proxy). Production cần preview runtime thật (Phase 7). Code: `packages/live-edit-bridge` (`@wp/live-edit-bridge`), màn `apps/web/src/app/editor/[projectId]/visual/page.tsx` (`components/editor/live-editor.tsx`, `lib/live-edit.ts`).

## 1. Mục đích

Màn Asset liệt kê slot theo trang -> section, nhưng người dùng khó biết slot nào là ảnh nào trên site. "Sửa trực tiếp" mở trang template thật trong iframe: rê chuột lên ảnh để thấy khoá slot, bấm để chọn, thả file từ máy lên ảnh để thay. Ảnh thay hiện ngay trên trang (đổi thuộc tính và CSS trong DOM, không sửa source template).

Lưu ảnh vẫn đi đúng luồng của màn Asset (`apps/web/src/features/slots/actions.ts`): `upload-session` -> PUT lên URL presigned -> `complete` -> `PUT /manifest`. Không có endpoint mới. API kiểm lại quyền `project:update` và MIME như cũ.

## 2. Thành phần

| Thành phần | File | Chạy ở đâu | Việc |
|---|---|---|---|
| Giao thức | `src/protocol.ts` | editor + trang template | Kiểu message, `LIVE_EDIT_VERSION`, `isBridgeMessage`/`isParentMessage` (kiểm hình dạng), `publicFileOfUrl`, `cssUrls` |
| Script cầu nối | `src/bridge.ts` -> `/__wp/bridge.js` | **trong** trang template (iframe) | Tìm phần tử của slot, vẽ viền, nhận bấm/thả file, hiển thị ảnh thay |
| Chèn script | `src/inject.ts` | dev proxy (sau này: preview runtime) | `injectBridge` chèn thẻ `<script type="module">`; `allowFraming` nới header nhúng iframe |
| Dev proxy | `src/dev-proxy.ts` | máy dev, `127.0.0.1` | Đứng trước dev server Next của template, chèn script vào mọi trang HTML, chuyển tiếp WebSocket HMR |
| Màn editor | `live-editor.tsx` | trình duyệt, origin của web | Iframe, thanh công cụ, danh sách slot trên trang, nhận file và gọi luồng thay ảnh |

### Cấu hình của script

Proxy chèn **một** thẻ, không có script inline:

```html
<script type="module" src="/__wp/bridge.js?parent=<origin editor>" data-wp-live-edit></script>
```

Bridge đọc `parent` từ `import.meta.url`. Lý do: trang có CSP dùng nonce/`strict-dynamic` sẽ chặn script inline chứa cấu hình. Bridge chỉ khởi động khi có `parent` hợp lệ, đang nằm trong iframe và chưa chạy lần nào trên trang.

## 3. Luồng

```text
Editor (web, :7000)                          Trang template (iframe, origin proxy :4130)
   iframe src = URL proxy  ───────────────>  proxy -> dev server :4030, HTML có chèn bridge.js?parent=...
                           <─── ready ─────  bridge khởi động
   (kiểm version) init {slots, overrides, editing, selected} ───>  map file -> slot, quét DOM, áp ảnh thay
                           <─── scan ──────  slot tìm thấy trên trang (+ đang hiện hay ẩn)
   (người dùng bấm ảnh)    <─── select ────
   (người dùng thả file)   <─── select, drop-file {key, File}
   rejectFileReason, giới hạn tần suất -> upload-session -> PUT -> complete -> PUT manifest -> toast "Hoàn tác"
   busy {keys} ──────────────────────────>  nhãn "đang xử lý…" trên viền
   overrides (URL presigned mới) ─────────>  quét lại, áp ảnh thay
                           <─── navigate ──  đổi trang trong site (kiểm `location.href` mỗi 500 ms)
```

| Hướng | Message | Nội dung |
|---|---|---|
| editor -> trang | `init` | danh sách slot (`key`, `name`, `file`, `kind`, `role`, `groupId`/`groupSize` nếu thuộc nhóm đã gộp), ảnh thay (khoá -> URL), chế độ, slot đang chọn |
| editor -> trang | `overrides` | khoá -> URL ảnh thay; slot không có trong map thì trả về ảnh gốc |
| editor -> trang | `mode` | `editing` (Chọn ảnh / Duyệt trang) |
| editor -> trang | `select` | chọn slot từ danh sách bên phải; `reveal` = cuộn tới phần tử |
| editor -> trang | `busy` | slot đang upload/lưu |
| trang -> editor | `ready` | `version`, `href`. Editor so `version` với `LIVE_EDIT_VERSION` (hiện là 3; 3 thêm `groupId`/`groupSize`), lệch thì cảnh báo (build lại bridge, khởi động lại proxy) |
| trang -> editor | `select` / `drop-file` | khoá slot; `drop-file` kèm đối tượng `File` |
| trang -> editor | `scan` | `{ key, visible }[]`, chỉ gửi khi danh sách đổi |
| trang -> editor | `navigate` | `href` mới. URL khác origin hoặc không parse được thì editor coi như `/`, không vỡ màn |

Mọi message có `ns: 'wp-live-edit'`. Editor gửi lại `init` khi trang báo `ready` (mỗi lần tải trang) và khi danh sách slot hoặc ảnh thay đổi (ví dụ URL ký được làm mới sau khi lưu manifest).

### Khớp phần tử với slot

Slot `/slots` có `file` (đường dẫn trong `public/` của template, ví dụ `assets/images/home/hero/bg-hero--pc.jpg`). Bridge đổi URL tài nguyên trong trang thành đường dẫn đó bằng `publicFileOfUrl`:

- chỉ nhận URL cùng origin với trang; bỏ `/_next/*` và `/`;
- hiểu URL ảnh tối ưu của Next (`/_next/image?url=%2Fassets%2F...`);
- so khớp bằng **giá trị gốc** của phần tử (bridge tự nhớ trước khi ghi đè), không bằng giá trị đang hiện;
- phần tử đang hiện ảnh thay được nhận lại qua URL ảnh thay. Một URL có thể là ảnh thay của nhiều slot (kéo ảnh từ slot này sang slot khác dùng chung URL): khi đó chọn slot theo URL gốc của phần tử (với `<picture>`: `<source>` đầu tiên có `media` khớp);
- `srcset` được tách như trình duyệt (`srcsetUrls` trong `protocol.ts`), nên URL có dấu phẩy (vd `data:`) vẫn đúng.

**Không bao giờ xét** phần tử nằm trong `[data-vplay-widget]` (footer và widget khác do SDK Vplay vẽ lúc chạy): không nhận diện, không viền, không chọn, không thả, không áp ảnh thay. Nội dung SDK không thuộc template nên nằm ngoài phạm vi chỉnh sửa.

### Dữ liệu từ API (Hub CMS, ranking)

Một số frame hiển thị dữ liệu lấy từ API thật: Hub CMS (`/website-api/api/frontend/{config,slides,home-categories,posts}`) và ranking (`game-services-api.vplay.vn`). Quy tắc (2026-12-02), dùng chung cho detector (`asset-detection.md` mục 3.1) và bridge:

| Nội dung | Slot? | Trên trang khi sửa trực tiếp |
|---|---|---|
| Nội dung render từ API: ảnh/chữ bài viết, slide, logo/tên/QR từ `config`, bảng rank | **Không** — sửa trong CMS | Rê chuột: viền chấm xám + nhãn **"Dữ liệu từ Hub — sửa trong CMS"** (vùng `ranking`: "Dữ liệu xếp hạng từ API — không sửa ở đây"), con trỏ `not-allowed`. Không chọn, không thả, không áp ảnh thay; bấm đi thẳng tới site |
| Ảnh trên CDN Hub `static-cmshub.vtvlive.vn` | **Không bao giờ** | `publicFileOfUrl` trả null (kể cả qua `/_next/image?url=`) |
| Khung tĩnh bao quanh dữ liệu (nền khung tin, viền bảng rank, icon trang trí) | Có (slot thường) | Như mọi slot. Con trỏ nằm trên nội dung API thì vùng API thắng khung bọc ngoài; chọn khung ở phần không có dữ liệu hoặc qua danh sách "Trên trang này" |
| Ảnh dự phòng khi API trống/lỗi (`img-*-default`, hằng `FALLBACK_*`, phần tử `[data-api-fallback]`) | Có, `role: fallback` | Sửa được như slot thường; nhãn viền `<khoá> · Ảnh dự phòng`. Phần tử `[data-api-fallback]` vẫn được xét dù nằm trong `[data-api-source]` |
| Dữ liệu mock (`public/assets/mock/`) | **Không** (detector loại) | — |
| Footer, widget SDK `[data-vplay-widget]` | Không | Bỏ qua hoàn toàn (như trên) |

Hợp đồng marker (template gắn, `templates/STANDARD.md` mục 4.2): `data-api-source="hub:config|hub:slides|hub:categories|hub:posts|ranking"` trên phần tử bọc **phần nội dung** từ API (không gắn lên khung tĩnh); `data-api-fallback` (boolean) trên ảnh dự phòng khi nó được render. Code: `editZoneOf`, `apiZoneLabel`, `slotLabel`, `isHubCdnUrl` trong `src/protocol.ts` (selector và nhãn là hằng ở đó).

Editor: thẻ slot (`SlotCard`, màn Asset và cột phải) và dòng "Trên trang này" hiện badge **"Ảnh dự phòng"** cho slot `role: fallback` (`isFallbackSlot` trong `@wp/contracts`).

### Nhóm slot đã gộp (2026-12-02)

Nhóm asset giống nhau mà người dùng đã gộp, hoặc nhóm trùng hệt nội dung detector gộp sẵn ([asset-detection.md](asset-detection.md) mục 8): **thay ảnh một slot là thay cho mọi thành viên**.

- Editor gửi `groupId` (`/slots` `mergedGroup.id`) và `groupSize` trong `BridgeSlot` (`toBridgeSlots` trong `apps/web/src/lib/live-edit.ts`).
- Rê chuột / chọn / kéo file lên một phần tử của slot trong nhóm: bridge vẽ thêm viền nét đứt tím quanh **mọi phần tử đang hiện** của các thành viên khác (nhãn `Cùng nhóm · <tên>`, tối đa 40 viền). Thứ tự ưu tiên: phần tử đang thả file > đang rê > đang chọn.
- Nhãn trên viền ghi thêm `(nhóm ×N)` (`slotLabel` trong `protocol.ts`), ví dụ `hero 01 - Nút APK (nhóm ×4)`.
- Thả file hoặc chọn file ở thẻ slot: editor kiểm MIME theo giao `acceptedMime` của nhóm (`rejectFileReason`: "Nhóm chỉ nhận …"), upload một lần rồi lưu manifest đặt cùng ảnh cho mọi thành viên (`targetKeysOf`, `withSlotAsset`); API cũng tự chép cho cả nhóm và từ chối ảnh không hợp với một thành viên. "Hoàn tác" và "Về ảnh gốc" cũng áp cho cả nhóm. Toast dùng tên nhóm (`… (×N)`).
- Danh sách "Trên trang này" có badge `×N` cho slot trong nhóm; thẻ slot ở cột phải có badge "Nhóm ×N", nút "Thay cả nhóm".

Phần tử được xét (bỏ `script`, `style`, `noscript`, `template`, `link`, `meta`):

| Loại | Lấy URL từ |
|---|---|
| `img` | `currentSrc`, không có thì `src` |
| `video` | `currentSrc`, `src`, `<source>` đầu tiên |
| `poster` (loại riêng) | thuộc tính `poster` của `<video>` |
| `bg` | mọi `url(...)` trong `background-image` tính toán (`getComputedStyle`) |

Nhiều phần tử chồng nhau dưới con trỏ thì lấy phần tử nhỏ nhất (ảnh con nằm trên ảnh nền).

### Hiển thị ảnh thay

Mỗi lần quét tính lại từ **trạng thái thật** của trang: tìm phần tử, rồi tính thuộc tính/CSS cần có cho ảnh thay. Vì vậy slider/tab đổi ảnh, hay đổi khung hình pc <-> mb, vẫn áp đúng slot.

- **`img`, `source`, `video`, `poster`**: đổi thuộc tính (`src`, `srcset`, `sizes`, `poster`) và nhớ giá trị gốc để trả lại khi bỏ ảnh thay. Trang tự đổi lại thuộc tính mà bridge đã ghi (React render lại, slider) thì bridge **nhường cho trang**: bỏ ghi nhớ, lần quét sau tính lại. Đổi `src` của video thì gọi `load()`.
- **`<picture>`**: chỉ đổi `<source>` có `srcset` trỏ tới đúng file của slot; `<source>` của khung hình khác giữ nguyên. `<img>` bên trong chỉ đổi khi không có `<source>` nào khớp hoặc chính `<img>` trỏ tới file đó. `<img srcset sizes>`: khi có ảnh thay thì bỏ `srcset`/`sizes` (quyết định theo giá trị gốc) và trả lại khi bỏ ảnh thay.
- **Ảnh nền**: phần tử được gắn `data-wp-bg="N"`, bridge ghi luật `[data-wp-bg="N"]{background-image:… !important}` vào **một stylesheet riêng**. Khi quét, stylesheet này bị tắt tạm để đọc ảnh gốc theo CSS/media query hiện tại.

### Quét lại

- DOM đổi (`MutationObserver` trên `src`, `srcset`, `style`, `class`, `poster`, `hidden`, thêm/bớt node): throttle ~300 ms (không debounce, để slider đổi style liên tục vẫn được quét định kỳ), chạy qua `requestIdleCallback` nếu có. Thay đổi do chính bridge (lớp vẽ, stylesheet) bị bỏ qua.
- `resize` (đổi khung hình: media query, `<picture>`, `currentSrc` đổi mà không có mutation).
- Ảnh/video `load` xong (ảnh lazy, `srcset` làm đổi `currentSrc`).

## 4. Chạy trên máy dev

Ví dụ với `t030-giang-ho-ky-ngo`; web chạy ở `http://localhost:7000`.

```bash
# 1. Dev server của template
cd templates/t030-giang-ho-ky-ngo && npm run dev -- -p 4030

# 2. Build bridge và chạy dev proxy (từ gốc repo)
pnpm --filter @wp/live-edit-bridge build
node packages/live-edit-bridge/dist/dev-proxy.js --target http://localhost:4030 --port 4130 --parent http://localhost:7000
```

3. `apps/web/.env.local` (mẫu ở `apps/web/.env.example`), rồi chạy lại web:

```bash
NEXT_PUBLIC_LIVE_EDIT_URLS=t030-giang-ho-ky-ngo=http://localhost:4130
```

`NEXT_PUBLIC_LIVE_EDIT_URLS` là danh sách `adapterKey=URL` cách nhau bởi dấu phẩy (`parseLiveEditUrls`); mục sai định dạng hoặc không phải http(s) bị bỏ qua. URL phải trỏ vào **proxy**, không phải thẳng dev server. Template chưa cấu hình thì màn hiện hướng dẫn kèm lệnh (cổng gợi ý: dev `4` + số template, proxy cộng thêm 100).

Tham số proxy: `--target` (bắt buộc), `--port` (mặc định 4130), `--parent` (origin editor, mặc định `http://localhost:7000`). `--parent` phải đúng origin web đang chạy, nếu không iframe bị chặn nhúng và bridge bỏ qua message.

`.claude/launch.json` có sẵn cấu hình chạy nhanh: `t030-template` (dev server :4030), `t030-live-proxy` (proxy :4130 -> :4030, `--parent http://localhost:7010`) và `web-dev-7010` (web ở :7010). Cấu hình proxy này đi với web :7010, không phải :7000.

Mở màn: editor -> "Sửa trực tiếp" (`/editor/<projectId>/visual`). Badge "Đã kết nối" khi nhận `ready`. Sau 8 giây không có `ready`, màn báo "Không có cầu nối" (thường do mở thẳng dev server, hoặc HTML bị nén nên proxy không chèn được script, xem log proxy).

## 5. Thao tác

| Thao tác | Kết quả |
|---|---|
| **Chọn ảnh** (mặc định) | Rê chuột: viền nét đứt xanh + khoá slot. Bấm: chọn slot (viền xanh lá), thẻ slot hiện ở cột phải. Bấm lên phần tử của slot không tới site (chặn pointer/mouse/click) |
| **Duyệt trang** | Dùng site như bình thường (tab, slider, link); không viền khi rê chuột |
| Giữ **Alt** khi bấm | Ở chế độ Chọn ảnh, cho thao tác đi thẳng tới site |
| **Thả file** từ máy lên ảnh | Hoạt động ở **cả hai** chế độ (cố ý). Viền cam "Thả để thay …", rồi chọn slot và thay ảnh. Editor kiểm MIME theo `acceptedMime` (`rejectFileReason`) và quyền sửa; slot đang xử lý không nhận thả. Tối đa 1 lần thả / 1,5 giây. Sau mỗi lần thả có toast **"Hoàn tác"** (về ảnh trước đó: ảnh thay cũ hoặc ảnh gốc) |
| Danh sách **"Trên trang này"** | Slot tìm thấy trên trang hiện tại (`n/tổng`); slot đang ẩn ở khung hình này (biểu tượng mắt gạch) xếp sau. Bấm để chọn và cuộn tới |
| Nút **"Sang bản mobile/desktop"** | Chọn slot `pairKey` (`--pc` <-> `--mb`) |
| Desktop / Tablet / Mobile | Đổi bề rộng iframe; trang quét lại và áp ảnh thay theo khung hình mới |
| Tải lại, mở tab mới | Tải lại iframe; mở trang hiện tại trong tab riêng |

Thẻ slot ở cột phải là `SlotCard` của màn Asset (dùng chung `SlotEditScope`): chọn file, thả file lên thẻ, về ảnh gốc.

## 6. Bảo mật

- **Kiểm origin cả hai phía.** Editor chỉ nhận message có `event.origin` = origin của URL cấu hình và `event.source` = iframe; gửi đi với `targetOrigin` đó. Bridge chỉ nhận message có `origin` = origin editor (từ `?parent=`) và `source` = `window.parent`; gửi đi chỉ tới origin đó. Hai bên kiểm thêm `ns` và hình dạng message.
- **Không chạy code từ message.** Message chỉ mang khoá slot, đường dẫn, URL ảnh, cờ. URL ảnh chỉ được gán vào thuộc tính ảnh hoặc `background-image` (dấu `"` được thoát).
- **Trang template không đáng tin với editor.** Script của chính trang template chạy cùng origin với bridge, nên cũng gửi được message hợp lệ, kể cả `drop-file` giả với file tuỳ ý. Kiểm origin không chặn được việc này. Biện pháp: editor kiểm quyền và MIME, giới hạn 1 lần thả / 1,5 giây, và luôn hiện toast "Hoàn tác" sau mỗi lần thả (thay vì hỏi xác nhận). API kiểm lại MIME/kích thước/chữ ký khi `complete`. Mọi lần lưu là một version manifest mới, xem lại được trong lịch sử.
- **File gửi qua `postMessage`.** File thả vào trang đi sang editor dưới dạng `File` (structured clone); trang template không upload gì.
- **Iframe sandbox** `allow-scripts allow-same-origin`, `referrerPolicy="no-referrer"`: không điều hướng cửa sổ cha, không popup, không submit form. Trang template ở origin khác editor nên `allow-same-origin` chỉ giữ origin riêng của nó. URL trong `NEXT_PUBLIC_LIVE_EDIT_URLS` **không được** cùng origin với editor.
- **Dev proxy chỉ nghe `127.0.0.1`.** Chỉ nhận `Host` là `localhost`, `127.0.0.1` hoặc `[::1]` kèm đúng cổng proxy (chặn DNS rebinding), và `Origin` là chính proxy hoặc không có `Origin` (chặn trang web khác gọi dev server hoặc mở WebSocket HMR qua proxy). Sai thì 403, kể cả WebSocket. Chỉ phục vụ hai file cố định ở `/__wp/` (`bridge.js`, `protocol.js`), không đọc đường dẫn tuỳ ý.
- **Header nhúng iframe chỉ nới trong proxy.** `allowFraming` bỏ `X-Frame-Options` và đặt `frame-ancestors 'self' <origin editor>` (giữ các chỉ thị CSP khác). Không dùng cho site production.

### Dev proxy, chi tiết khác

- Gửi lên dev server với `Host`/`Origin`/`Referer` của template; bỏ `Accept-Encoding` để nhận HTML không nén.
- `Location` (redirect) trỏ về template được đổi sang origin proxy theo `Host` trình duyệt đang dùng (`localhost` hay `127.0.0.1`).
- HTML vẫn bị nén (`Content-Encoding`) thì chuyển nguyên, **không chèn script**, in cảnh báo ở console proxy.
- Upstream lỗi giữa chừng thì huỷ response; trình duyệt đóng kết nối thì huỷ request lên dev server. HTML trả về có `Cache-Control: no-store`.

## 7. Giới hạn

- Cần trang template **đang chạy** (dev server + proxy). Production/preview: preview runtime (Phase 7) phải chèn cùng script (`injectBridge`) và nới header (`allowFraming`); hiện preview là driver `noop`.
- Không xét nội dung widget SDK Vplay (`[data-vplay-widget]`) và nội dung render từ API (`[data-api-source]`), theo quyết định 2026-12-02. Template chưa gắn marker thì ảnh API trỏ vào file của template (mock) vẫn bị nhận là slot.
- Không nhận ra: ảnh trong `::before`/`::after`, ảnh vẽ bằng `<canvas>`, ảnh CDN ngoài (khác origin), ảnh không phải file trong `public/` của template.
- Slot đang ẩn (bản `--mb` ở desktop, slide chưa tới lượt, menu đóng) không bấm được trên trang; chỉ chọn qua danh sách "Trên trang này".
- Chỉ ảnh/icon/video. **Màu và chữ chưa sửa trực tiếp.**
- Ảnh thay chỉ hiển thị trong DOM của iframe; site thật chỉ đổi khi adapter `apply` manifest (ADR 0004), chưa có nơi gọi (Phase 7).

### Đã kiểm

Trên trình duyệt với t030 thật qua proxy: rê/chọn, thay ảnh hiện ngay, về ảnh gốc, thả file (giả lập `DragEvent`), ảnh nền thay và trả lại, đổi khung hình chuyển mb -> pc, proxy trả 403 với `Origin`/`Host` lạ.

Trên t029 (2026-12-02, trang thử đóng vai editor + proxy thật): trang chủ thấy 28/47 slot ở desktop, 20 ở mobile (34 khác nhau); `/tin-tuc`, `/bang-xep-hang` thấy đủ slot của trang đó. `<picture>`: chọn, thay ở mobile/desktop, đổi bản pc/mb khi resize, trả lại gốc; `<img srcset>`; ảnh nền theo media query; bỏ qua widget Vplay. Sửa 3 lỗi: tách `srcset` sai với URL có dấu phẩy, hai slot dùng chung URL ảnh thay, `srcset`/`sizes` bị ghi đi ghi lại.

**Chưa kiểm:** thả file thật từ hệ điều hành (mới giả lập), HMR qua proxy, slot video/poster, khung tablet, `<source type=…>`, editor thật ở :7000 với t029.
