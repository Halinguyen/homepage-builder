# API

Prefix `/api/v1` (trừ `/auth/*`, `/healthz`, `/readyz`). JSON. Mọi endpoint ngoài `@Public` cần cookie phiên (`credentials: "include"`) và quyền IAM (xem `architecture/auth.md`). Mọi input validate bằng Zod (`packages/contracts`).

## Endpoint

| Method | Path | Quyền | Ghi chú |
|---|---|---|---|
| GET | `/healthz` | public | liveness |
| GET | `/readyz` | public | `database` + `storage`; 503 kèm `checks` nếu có `fail` |
| GET | `/auth/login?return_to=` | public | 302 sang IAM |
| GET | `/auth/callback` | public | IAM gọi về, đặt cookie, 302 về `WEB_URL` |
| GET | `/auth/profile` | đăng nhập | `{ id, email, name, permissions }` |
| POST | `/auth/logout` | đăng nhập | trả `logoutUrl` |
| POST | `/auth/backchannel-logout` | public | form `logout_token`, kiểm chữ ký |
| POST / GET | `/api/v1/repositories` | `repository:manage` / `view` | |
| POST / GET | `/api/v1/templates` | `repository:manage` / `view` | |
| GET | `/api/v1/templates/:id/capabilities` | `repository:view` | token màu, content key, asset slot, metadata target của adapter; không gồm build/start command, env |
| POST / GET | `/api/v1/projects` | `project:create` / `view` | phân trang. Body POST có `gameId` tuỳ chọn; xem [Game trên VPlay Hub](#game-trên-vplay-hub) |
| GET | `/api/v1/projects/:id` | `project:view` | có `gameId` (null = dữ liệu mẫu) |
| PATCH | `/api/v1/projects/:id` | `project:update` | đổi `name` / `gameId` (`null` = bỏ gắn game) |
| GET | `/api/v1/hub/games` | `project:create` | game tài khoản được tạo website, kèm tên/logo |
| GET | `/api/v1/hub/games/:gameId/check` | `project:view` | phụ: game có site trên Hub CMS công khai không |
| POST | `/api/v1/projects/:id/clone` | `project:update` | 202 + job |
| GET | `/api/v1/projects/:id/analysis` | `project:view` | |
| GET | `/api/v1/projects/:id/slots?page=&kind=` | `project:view` | slot asset đã nhận diện, gom theo trang -> section -> nhóm; xem [Slot asset](#slot-asset-get-slots) |
| POST | `/api/v1/projects/:id/slot-groups` | `project:update` | gộp slot thành nhóm; xem [Nhóm slot](#nhóm-slot-giống-nhau) |
| DELETE | `/api/v1/projects/:id/slot-groups/:groupId` | `project:update` | tách nhóm |
| DELETE | `/api/v1/projects/:id/slot-groups/:groupId/slots/:slotKey` | `project:update` | bỏ một slot khỏi nhóm |
| GET | `/api/v1/projects/:id/audit` | `project:view` | |
| GET | `/api/v1/projects/:id/manifest` | `project:view` | bản hiện tại |
| PUT | `/api/v1/projects/:id/manifest` | `project:update` | cần `expectedVersion`; tạo version mới |
| GET | `/api/v1/projects/:id/manifests` | `project:view` | lịch sử |
| GET | `/api/v1/projects/:id/manifests/:version` | `project:view` | |
| GET | `/api/v1/projects/:id/assets` | `project:view` | |
| POST | `/api/v1/projects/:id/assets/upload-session` | `project:update` | presigned URL |
| POST | `/api/v1/projects/:id/assets/:assetId/complete` | `project:update` | kiểm signature/size/checksum |
| POST | `/api/v1/projects/:id/assets/generations` | `project:generate` | 202 + job `generate`; sinh ảnh AI cho một slot, xem [Sinh ảnh AI](#sinh-ảnh-ai) |
| GET | `/api/v1/projects/:id/assets/generations?assetKey=&limit=&cursor=` | `project:view` | lịch sử theo slot + hạn mức còn lại |
| GET | `/api/v1/projects/:id/assets/generations/:generationId` | `project:view` | trạng thái + ảnh ứng viên (presigned) |
| POST | `/api/v1/projects/:id/preview` | `project:preview` | 202 + job |
| GET / DELETE | `/api/v1/projects/:id/preview-sessions/:sessionId` | `project:view` / `project:preview` | |
| POST / GET | `/api/v1/projects/:id/deployments` | `project:deploy` / `project:view` | POST trả 202 |
| POST | `/api/v1/projects/:id/rollback` | `project:deploy` | 202; tạo deployment mới, không sửa manifest cũ |
| GET | `/api/v1/jobs/:id` | `project:view` | nguồn trạng thái chuẩn |
| POST | `/api/v1/jobs/:id/cancel` | `project:update` | chỉ khi chưa chạy |
| GET (SSE) | `/api/v1/events?projectId=` | `project:view` | `new EventSource(url, { withCredentials: true })` |

Danh sách lấy từ controller; nguồn đúng là code (`apps/api/src/modules/*/*.controller.ts`).

## Lệnh bất đồng bộ

Clone, preview, deploy, rollback trả `202`:

```json
{ "jobId": "…", "status": "QUEUED", "statusUrl": "/api/v1/jobs/…" }
```

Trạng thái job: `QUEUED → RUNNING → SUCCEEDED`, `RUNNING → RETRYING → FAILED`, `QUEUED/RETRYING → CANCELED`.

Mỗi project chỉ có tối đa một job `clone`, một `analyze`, một `deploy`, một `preview` đang chờ hoặc chạy (QUEUED, RUNNING, RETRYING). Gửi thêm job cùng loại khi job trước chưa xong trả 409 `CONFLICT` (unique index trong DB, ADR 0005), `details.activeJob = { jobId, type, status, statusUrl }` là job đang chạy để client theo dõi tiếp. Worker nhận job trong khoảng 1 giây (hàng đợi trên Postgres).

Preview bấm trùng: `POST /preview` khi project đã có job `preview` đang chờ/chạy trả 409 `CONFLICT`, **không tạo phiên hay job mới** (khoá dòng project + index `jobs_active_preview_key`):

```json
{ "error": { "code": "CONFLICT", "message": "Preview đang chạy cho project này (manifest v3), hãy chờ xong",
  "details": { "reason": "PREVIEW_IN_PROGRESS", "activeJob": { "jobId": "…", "type": "preview", "status": "RUNNING", "statusUrl": "/api/v1/jobs/…" },
               "previewSessionId": "…", "manifestVersion": 3 } } }
```

FE báo "Preview đang chạy" và theo dõi `activeJob`/`previewSessionId` thay vì báo lỗi. Chọn 409 (không trả lại 202 với job cũ) để nhất quán với clone/deploy và vì job đang chạy có thể là manifest version khác: trả 202 sẽ khiến client tưởng bản mới đang được dựng. Phase 7 (gộp, bản mới nhất thắng: `k8s-preview-deploy.md` mục 3.2) sẽ đổi hành vi này. `DELETE` phiên hoặc `POST /jobs/:id/cancel` job preview còn chờ thì huỷ job và dừng phiên, preview lại được ngay.

## Lỗi

```json
{ "error": { "code": "VERSION_CONFLICT", "message": "…", "requestId": "…", "details": {} } }
```

| HTTP | `code` | Ý nghĩa |
|---|---|---|
| 401 | `UNAUTHENTICATED` | chưa đăng nhập / hết phiên |
| 403 | `FORBIDDEN` | IAM từ chối hoặc Origin lạ; `details.upstream = "hub"`: game không thuộc danh sách Hub cho phép |
| 503 | `UNAVAILABLE` | IAM không trả lời (không phải từ chối); `details.upstream = "hub"`: Hub chưa sẵn sàng (`details.reason`, hiện `NOT_IMPLEMENTED`) |
| 404 | `NOT_FOUND` | |
| 400 | `VALIDATION_FAILED` | |
| 409 | `VERSION_CONFLICT` | `details.currentVersion` |
| 409 | `CONFLICT` | ví dụ: gửi trùng job `clone`/`analyze`/`deploy`/`preview` khi job cùng loại chưa xong; `details.activeJob`, riêng preview thêm `details.reason = PREVIEW_IN_PROGRESS` |
| 409 | `ANALYSIS_NOT_READY` | `/slots` khi chưa có kết quả nhận diện; `details.projectStatus`, `details.analysisStatus`, `details.warnings` |
| 429 | `QUOTA_EXCEEDED` | vượt hạn mức sinh ảnh AI trong ngày; `details.scope` (`user`/`project`), `limit`, `used`, `remaining`, `resetAt` |
| 422 | `MANIFEST_INVALID` | `details.problems` |
| 500 | `INTERNAL` | |

## Slot asset (GET /slots)

Dữ liệu cho màn Asset của editor: mọi ảnh, icon, video, màu của template đã được job `analyze` nhận diện (`packages/asset-detector`, [asset-detection.md](../architecture/asset-detection.md)), gom theo trang -> section (thứ tự hiển thị) -> nhóm (`character-01`...). Slot ngoài section nằm ở `layout` (theo `data-block`), `shared` (dùng ở nhiều section) và `effects`.

- Query: `page` (lọc trang; chỉ áp cho slot thuộc section, `layout`/`shared`/`effects` luôn trả), `kind` (`image,icon,video`, cách nhau bởi dấu phẩy; giá trị lạ -> 400). Schema: `slotsQuerySchema`, `projectSlotsResponseSchema` (`@wp/contracts`).
- Mỗi slot có `original` (ảnh gốc của template, bản sao trên object storage `templates/{templateId}/{commitSha}/{file}`) và `current` (giá trị trong manifest hiện tại; `null` = đang dùng ảnh gốc). `url` là presigned GET, hết hạn ở `urlsExpireAt` (1 giờ): FE làm mới trước khi hết hạn.
- Mỗi slot có `file`: đường dẫn trong `public/` của template (`assets/images/home/hero/bg-hero--pc.jpg`). Màn Sửa trực tiếp dùng nó để khớp ảnh trên trang với slot ([live-edit.md](../architecture/live-edit.md)).
- Mỗi slot có `name`: tên hiển thị cho người dùng, dạng `{tên section} {số 2 chữ số} - {tên asset}` (`announcement 03 - Nút Android`, `side-menu 05 - Nút Fanpage (MB)`), do detector >= 0.4.0 sinh lúc `analyze` ([asset-detection.md](../architecture/asset-detection.md) mục 7). Cặp PC/MB cùng số. FE hiện `name`, `key` chỉ là chữ phụ/tooltip. Project phân tích bằng detector cũ (asset map chưa có `name`) thì `name` = `key`, không lỗi; chạy `analyze` lại để có tên.
- `pairKey` nối bản `pc` <-> `mb`; `aiGeneratable` đánh dấu slot hợp để sinh ảnh AI (không gồm chữ, nút, logo...).
- Cache: trả `ETag` (weak) + `Cache-Control: private, no-cache`; gửi `If-None-Match` trùng thì 304. ETag đổi khi commit, lần phân tích, version manifest hoặc query đổi, và tự xoay mỗi 30 phút để URL ký không quá cũ.
- Chưa có kết quả (`analysis` rỗng, `source_unavailable`, `not_implemented`) -> 409 `ANALYSIS_NOT_READY`. Đang `CLONING`/`ANALYZING` thì FE hỏi lại mỗi 3 giây.
- **Thay ảnh một slot** không có endpoint riêng: `POST .../assets/upload-session` (với `assetKey` = khoá slot) -> PUT file lên `uploadUrl` -> `POST .../assets/:assetId/complete` -> `PUT .../manifest` đặt `assets[slot] = { objectKey, mimeType }` (bỏ khoá = về ảnh gốc). Upload-session và lưu manifest chấp nhận cả slot adapter khai báo **và** slot có trong `analysis.assetMap` của project (MIME theo `acceptedMime` của slot); slot không có ở cả hai -> 400 / 422. Hàm dùng chung: `detectedAssetSlots` (`@wp/contracts`). Template `t0xx` dùng adapter chung (ADR 0004) nên slot detector cũng nằm trong `capabilities.assetSlots` của adapter; `content`/`metadata` bị 422 với `t0xx` (v1 chưa hỗ trợ).
- Nhóm slot giống nhau: `mergedGroups`, `suggestedGroups` và `slot.mergedGroup`, xem mục dưới.
- Worker cần source của template để phân tích. Tới khi có clone thật (Phase 7), môi trường dev đặt `TEMPLATE_SOURCE_ROOT` (thư mục `templates/`) cho worker; thiếu thì kết quả là `source_unavailable`.

## Nhóm slot giống nhau

Detector >= 0.5.0 gom các slot cùng `kind`, cùng role, kích thước chênh không quá `SIMILAR_SIZE_TOLERANCE_PX` = 50px ở cả hai chiều; từ 0.6.0 bản PC/`all` và MB gom chung; từ 0.7.0 **chỉ gom khi cùng nội dung ảnh** (trùng SHA-256, hoặc pHash gần + khớp sau căn chỉnh), gần cỡ thôi không đủ ([asset-detection.md](../architecture/asset-detection.md) mục 8). Gộp nghĩa là **thay ảnh một slot thì mọi thành viên cùng nhận ảnh đó**.

Trong `GET /slots` (tính trên mọi slot, không theo bộ lọc `page`/`kind`):

| Field | Nội dung |
|---|---|
| `mergedGroups[]` | Nhóm đang có hiệu lực: `id`, `name` (`{tên thành viên đầu} (×N)`, ví dụ `side-menu 02 - Nút APK (×4)`), `size`, `slotKeys` (thứ tự theo tên), `acceptedMime` (giao của mọi thành viên), `source` (`identical` = trùng hệt nội dung, detector gộp sẵn; `user` = người dùng gộp), `maxDelta {w,h}` (null khi thiếu kích thước), `sameImage` (mọi thành viên đang cùng ảnh) |
| `suggestedGroups[]` | Gợi ý gộp (cùng nội dung ảnh nhưng khác file — detector 0.7.0; detector cũ: giống kích thước — chưa gộp, không chồng nhóm đã gộp): `id` (`sg-...` của detector), `name`, `slotKeys`, `maxDelta` |
| `slot.mergedGroup` | `{ id, name, size, slotKeys, acceptedMime }` của nhóm chứa slot, hoặc `null` |

Asset map cũ (detector < 0.5.0, không có `similarGroups`) vẫn đọc được: hai danh sách rỗng, trừ nhóm người dùng đã gộp.

Lưu ở **manifest** (`manifest.slotGroups`, optional): `merged: [{ id, slotKeys }]` (nhóm người dùng gộp, id `mg-...`) và `dismissedIdentical: [id]` (nhóm trùng hệt đã bị tách, không tự gộp lại). Mỗi thao tác dưới đây tạo một version manifest mới (lịch sử, xem lại được) trong transaction có khoá project, nên **không cần** `expectedVersion`; project chưa có manifest thì tạo version 1. Ghi audit `slot_group.merged` / `slot_group.split` / `slot_group.member_removed` (kèm `fromVersion`, `toVersion`).

| Endpoint | Body / tham số | Trả về | Lỗi |
|---|---|---|---|
| `POST /api/v1/projects/:id/slot-groups` (201) | `{ slotKeys: string[] (2–200), suggestionId? }` (`mergeSlotGroupSchema`) | `{ manifestVersion, groupId }` | 400: slot lạ, khác `kind`, video, không có MIME chung; 409 `CONFLICT`: slot đã thuộc nhóm khác (tách/bỏ trước); 409 `ANALYSIS_NOT_READY` |
| `DELETE .../slot-groups/:groupId` | | `{ manifestVersion, groupId: null }` | 404 không có nhóm |
| `DELETE .../slot-groups/:groupId/slots/:slotKey` | | `{ manifestVersion, groupId }` (`null` khi nhóm còn dưới 2 slot; bỏ khỏi nhóm trùng hệt thì phần còn lại thành nhóm người dùng với id mới) | 404 |

Gộp/tách **không đổi ảnh** đang dùng của slot nào. Nhóm gộp từ các slot đang khác ảnh có `sameImage: false`; lần thay ảnh tiếp theo áp cho cả nhóm.

**Thay ảnh slot trong nhóm** vẫn đi luồng cũ (upload-session -> complete -> `PUT /manifest`), thêm:

- `upload-session` với `assetKey` thuộc nhóm: MIME phải nằm trong giao `acceptedMime` của nhóm, không thì 400 nêu tên thành viên không nhận (`Slot thuộc nhóm "...": hero 03 - Nút PC không nhận image/jpeg. Nhóm chỉ nhận image/png`).
- `PUT /manifest`: API so với version hiện tại; trong mỗi nhóm, thành viên có giá trị đổi phải đổi về **cùng** một giá trị, giá trị đó được chép cho mọi thành viên (gửi một khoá là đủ; bỏ khoá = cả nhóm về ảnh gốc). Đổi khác nhau trong cùng nhóm hoặc MIME không hợp với một thành viên -> 422 `MANIFEST_INVALID` với `problems[].path = assets.<key>[.mimeType]`. Nhóm không có thành viên nào đổi thì giữ nguyên.

## Phân trang

Con trỏ trên `id` UUIDv7, giảm dần. Query `limit` (1–200, mặc định 50) và `cursor`. Trả `{ items, nextCursor }`; `nextCursor = null` là hết.

## Sinh ảnh AI

Thiết kế: [ai-image-generation.md](../architecture/ai-image-generation.md). API **không gọi provider**: kiểm quyền `project:generate`, slot, hạn mức, idempotency rồi ghi `ai_generations` + job `generate` (cùng transaction); worker gọi Gemini (hoặc driver `noop`), xử lý ảnh bằng sharp và tạo asset `READY` `source='ai'`.

- Request (`createGenerationRequestSchema`): `{ assetKey, prompt (3–1000 ký tự), preset: auto|background|character|illustration|icon, count: 1–4, idempotencyKey: uuid }`.
- 202: `{ jobId, status, statusUrl, generationId, reused, quota }`. Gửi lại cùng `idempotencyKey` + cùng nội dung -> trả lại generation/job cũ (`reused: true`, không tính hạn mức lần nữa); cùng khoá khác nội dung -> 409 `CONFLICT`.
- 400 `VALIDATION_FAILED`: slot không có trong `analysis.assetMap`, slot video, **slot có chữ** (role hoặc tên file `title-`, `text-`, `btn-`; `details.reason = AI_NOT_SUPPORTED`), slot `aiGeneratable=false`, thiếu kích thước, hoặc slot/nhóm không nhận WebP/PNG/JPEG. 409 `ANALYSIS_NOT_READY` khi chưa phân tích.
- Hạn mức theo ngày UTC, đếm số ảnh (`count`) của generation chưa FAILED: `AI_IMAGE_QUOTA_USER_PER_DAY` (mặc định 50) và `AI_IMAGE_QUOTA_PROJECT_PER_DAY` (mặc định 200). Vượt -> 429 `QUOTA_EXCEEDED`. **Mặc định tạm, chờ người dùng duyệt.**
- GET trả `generationSchema`: `status` (`QUEUED → RUNNING → SUCCEEDED | FAILED`), `jobStatus`, `width`/`height`/`outputMime` (đúng cỡ và định dạng slot), `warnings`, `errorCode` (`CONTENT_REJECTED`, `PROVIDER_REJECTED`, `PROVIDER_NO_IMAGE`, `INVALID_IMAGE`...), `candidates[]` (`assetId`, `objectKey`, `mimeType`, `url` presigned 1 giờ).
- **Chọn ảnh** không có endpoint riêng: `PUT .../manifest` với `assets[slot] = { objectKey, mimeType }` và `expectedVersion` (luồng hiện có, áp cả nhóm đã gộp). Manifest không phân biệt ảnh AI hay ảnh upload.
- Ảnh ứng viên không được manifest nào tham chiếu bị worker xoá sau `AI_IMAGE_RETENTION_DAYS` (mặc định tạm 7 ngày).
- Sự kiện SSE: `asset.generation.completed { generationId, assetKey, assetIds }`, `asset.generation.failed { generationId, errorCode }` (cùng `job.updated`).

## Sự kiện (SSE)

Mỗi event theo `PlatformEvent<T>` (`eventId`, `eventType`, `occurredAt`, `projectId?`, `jobId?`, `correlationId`, `payload`). SSE chỉ là thông báo; sau khi reconnect, lấy lại trạng thái bằng REST.

## Game trên VPlay Hub

Project gắn với một game Hub qua `gameId` (`GAMEHUBID` của template, chuỗi số 1–7 chữ số). Người dùng **chọn từ danh sách**, không nhập tay. Thiết kế: `docs/architecture/hub-integration.md`.

- `GET /api/v1/hub/games` -> `{ items: [{ gameId, name, logoUrl, cms }] }`: game tài khoản hiện tại được tạo website, lấy từ VPlay Hub. `name`/`logoUrl` bổ sung từ Hub CMS công khai (cache 60s); `cms`: `ok` | `not_found` (Hub CMS trả trang mặc định) | `unknown` (Hub CMS lỗi, vẫn trả game với tên từ Hub). Rỗng = chưa được cấp game nào. Hub chưa sẵn sàng -> 503 `UNAVAILABLE`, `details.upstream = "hub"`.
- `POST /api/v1/projects` và `PATCH /api/v1/projects/:id` có `gameId`: API hỏi lại Hub ngay lúc ghi (không cache). Không có trong danh sách -> 403 `FORBIDDEN`; Hub chưa sẵn sàng -> 503, **không lưu**. Bỏ trống / `null` = dữ liệu mẫu.
- `GET /api/v1/hub/games/:gameId/check` (phụ, không phải kiểm quyền): `{ ok: true, gameId, siteName, logoUrl }` | `{ ok: false, gameId, reason }` | `{ ok: null, gameId, reason }`. Sai định dạng -> 400.
- Hiện Hub **chưa có** endpoint danh sách game theo người dùng: chế độ mặc định `VPLAY_HUB_MODE=http` luôn 503. Dev/test đặt `VPLAY_HUB_MODE=fake` + `VPLAY_HUB_FAKE_GAMES=35,36` (production từ chối khởi động với `fake`).
- `gameId` được worker ghi vào env build của template (`NEXT_PUBLIC_API_MODE=real`, `HUB_API_URL`, `GAMEHUBID`, ...). Đổi `gameId` chỉ có hiệu lực ở lần preview/deploy **sau**; rollback giữ game của artifact cũ.
