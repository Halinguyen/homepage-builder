# Tiến độ và nhật ký dự án

Tài liệu bàn giao giữa các phiên làm việc (người hoặc agent). **Đọc file này trước khi bắt đầu, cập nhật trước khi kết thúc phiên.**

- Mục 1–3 luôn phản ánh **trạng thái hiện tại**: sửa tại chỗ, không chép thêm bản mới.
- Mục 4 là **nhật ký**: chỉ thêm mục mới lên đầu, không sửa mục cũ (sai thì ghi đính chính ở mục mới).
- Chi tiết kỹ thuật để ở `docs/architecture/*`, `docs/decisions/*`; ở đây chỉ ghi trạng thái và trỏ link.

Cập nhật lần cuối: **2026-12-03**

---

## 1. Tóm tắt nhanh

| | |
|---|---|
| Dự án | Nền tảng clone + tuỳ biến website từ source repo: manifest-driven, template adapter, preview cô lập |
| Thiết kế gốc | `../../docs/KIEN_TRUC.md` (ngoài repo). Lộ trình: mục 20 (Phase 0–8), Definition of Done: mục 21 |
| Giai đoạn | **Base (Phase 0–6) đã có code. Phase 7–8 chưa làm** (preview/deploy đang là driver `noop`) |
| Đang làm dở | Nhận diện asset đã nối end-to-end (worker `analyze` -> `projects.analysis.assetMap` -> API `/slots` -> FE `SlotBrowser` kéo thả thay ảnh + màn **Sửa trực tiếp** `/editor/:id/visual` trên site template thật qua dev proxy). 8 template `t0xx` đã có adapter chung (ADR 0004) nên tạo được qua API; `apply` chưa có nơi gọi (Phase 7). Source template tạm đọc từ `TEMPLATE_SOURCE_ROOT` (dev) |
| Game (bước 2) | `projects.game_id` chọn từ danh sách game Hub (`/hub/games`); bản HTTP chờ Hub cung cấp endpoint, dev dùng `VPLAY_HUB_MODE=fake` |
| Hạ tầng | PostgreSQL + S3 thật (**không còn MinIO** từ 2026-12-03, upload thẳng từ trình duyệt bằng presigned URL), **không còn Redis** (ADR 0005, quy mô < 10 website/tháng). DB test riêng trên Docker: `pnpm test:infra:up` -> `test:db:migrate` -> `test:e2e` |
| Git | Nhánh `main`, remote `origin` = `https://github.com/Halinguyen/homepage-builder.git` (private). Commit đầu `256e60d` (2026-12-03, 1959 file, không gồm `*.mp4`) đã push |

## 2. Trạng thái theo phase (KIEN_TRUC mục 20)

| Phase | Nội dung | Trạng thái | Ghi chú / nơi xem |
|---|---|---|---|
| 0 | Bootstrap monorepo (pnpm, turbo, TS strict, oxlint, vitest, compose) | ✅ Xong | `README.md` |
| 1 | Backend foundation: health/readiness, Prisma, hàng đợi job (ban đầu BullMQ, nay là bảng `jobs` Postgres — ADR 0005), log, lỗi, request ID, auth BFF VLIVE IAM | ✅ Xong | `docs/architecture/auth.md`, ADR 0002 |
| 2 | Domain skeleton: repositories, templates, projects, manifests, assets, jobs, preview, deployments, audit | ✅ Xong | `apps/api/src/modules/*` |
| 3 | Manifest contract: schema version, validate, optimistic concurrency, lịch sử, adapter + contract test | ✅ Xong | `packages/manifest`, `templates/example-template` |
| 4 | Worker foundation: processor clone/analyze/preview/deploy/cleanup, retry/backoff, trạng thái job, SSE | ✅ Xong | `apps/worker`, `packages/db/src/jobs.ts` |
| 5 | Frontend foundation: dashboard, project list/create, editor shell, manifest editor | ✅ Xong (cơ bản) | `apps/web` |
| 6 | Asset pipeline: upload-session presigned, kiểm signature, asset record, FE asset manager | ✅ Xong (cơ bản) | `apps/api/src/modules/assets` |
| 7 | Preview MVP: clone pinned SHA, apply manifest, container cô lập, reverse proxy, TTL | ⏳ Chưa làm | Hiện `NoopPreviewRuntime` (không chạy source thật) |
| 8 | Deployment MVP: build, artifact, state machine, rollback thật | ⏳ Chưa làm | Hiện `NoopDeployTarget` |

Ngoài lộ trình gốc:

| Hạng mục | Trạng thái | Nơi xem |
|---|---|---|
| Chuẩn hoá 8 site game vplay thành template `t0xx-*` (Next 16 + Tailwind 4) theo quy chuẩn chung | ✅ Đã có 8 thư mục | `templates/README.md`, `templates/STANDARD.md` |
| Nhận diện asset/màu/icon, gom theo section, sinh manifest nháp | 🔶 Đã vào pipeline (`analyze` + API `/slots` + FE + Sửa trực tiếp + adapter chung `t0xx`); detector tĩnh chạy đủ 8 template, worker mới kiểm t030; chưa có clone thật | `docs/architecture/asset-detection.md` mục 5, `docs/architecture/live-edit.md`, `docs/api/README.md` "Slot asset", `packages/asset-detector` |
| Sinh ảnh bằng AI cho từng slot | 🟡 Có code 2026-12-03 (API `project:generate`, job `generate`, driver Gemini + noop, dialog "Tạo bằng AI"); e2e với noop qua; **chưa sinh thật**: key Gemini bị từ chối | `docs/architecture/ai-image-generation.md` |

## 3. Việc tiếp theo (ưu tiên từ trên xuống)

0. ~~Gán vai trò trên VLIVE IAM~~ — xong 2026-12-02: catalog đã đồng bộ (version 37851), tài khoản dùng thử có vai trò `acc_test` (Tester, toàn quyền). Sửa `apps/api/iam/catalog.json` thì chạy lại `node --env-file=.env apps/api/scripts/iam-sync-catalog.mjs`.
0b. ~~Frame lấy dữ liệu từ API (t029/t030)~~ — xong 2026-12-02: marker `data-api-source`/`data-api-fallback` (`templates/STANDARD.md` mục 4.2), detector 0.3.0 (`role: fallback`, bỏ CDN Hub + mock), bridge bỏ qua vùng API (`LIVE_EDIT_VERSION` 2). Marker 6 template còn lại (t018, t022, t023, t025, t031, t037; "t028" ở bản cũ là t031) đã gắn 2026-12-03. Còn: kiểm hover/thả trên editor thật; t018 dùng hook trả props nên chưa kiểm detector nhận đủ ảnh QR/icon-app là fallback.
0c. **Game của project (bước 2).** Đã có `projects.game_id`, `GET /api/v1/hub/games`, ô chọn game trên form tạo project, worker ghi env build (`NEXT_PUBLIC_API_MODE=real`, `GAMEHUBID`, ...). **Chờ Hub** endpoint danh sách game theo người dùng + cách lấy token Hub (`hub-integration.md` mục 9 câu 1, mục 4); tới lúc đó bản HTTP trả 503, dev dùng `VPLAY_HUB_MODE=fake`. Còn: kiểm lại quyền Hub trước build/commit, audit `project.hub_checked`, ô đổi game ở trang cài đặt project, `APP_URL` khi deploy.
0d. **Tên slot và gộp asset giống nhau** — có code 2026-12-02; detector 0.7.0 (2026-12-03) chỉ gom ảnh **cùng nội dung** (pHash + so điểm ảnh sau căn chỉnh, `asset-detection.md` mục 8), PC/MB gom chung, cặp khác file chỉ là gợi ý. Còn: phân tích lại PoC t029 trên DB dev (đặt `ANALYZING` + job `analyze`, worker phải khởi động lại để nạp detector mới); kiểm màn Asset trên trình duyệt; chạy thử ngưỡng trên t018/t022/t031; chữ "Hoa văn" cho `decor`.
1. ~~Commit lần đầu~~ — xong 2026-12-03 (`256e60d`, đã push `origin/main`; `*.mp4` bị `.gitignore` nên 5 video của t018 không có trên GitHub, cần nguồn khác hoặc LFS nếu sau này muốn có). Ghi chú cũ: kiểm tra `.gitignore` (đã loại `.env`, `node_modules`, `dist`, `generated`; `packages/asset-detector/out/` đã bị `.gitignore` riêng loại; cân nhắc loại thêm `templates/*/node_modules`, `*.tsbuildinfo`) rồi commit nền.
2. ~~Sửa test của 8 template~~ — xong 2026-12-02 (loader `tsx`, xem nhật ký).
3. **Asset detector.** Soát độ phủ xong 2026-12-03 (detector 0.7.1): cả 8 template còn 0 file chưa đặt được vào section. Còn: đo runtime cho 7 template ngoài t030. Gợi ý gộp sai ở t018 (thumb nhân vật 02/03, `btn-tab-1/2`, lệch 0,6–1,03%) — ý tưởng đo độ tập trung điểm lệch thay vì chỉ đếm tỉ lệ, chưa làm, chờ người dùng quyết; t023 có gợi ý đáng ngờ chưa đo. Template đổi file thì chạy lại `pnpm --filter @wp/standard-template-adapter generate`.
4. ~~Bổ sung asset thiếu ở t030 (`img-share.jpg`)~~ — xong 2026-12-02 (ảnh 1200×630 ghép từ asset của template).
4b. ~~Adapter chung cho `t0xx`~~ — xong 2026-12-02 (ADR 0004). Còn: kiểm thay ảnh với dữ liệu thật trên trình duyệt (đăng nhập cần VLIVE IAM); hỗ trợ `content`/`metadata`/`fontFamily` trong adapter chung khi cần.
5. **Phase 7–8 trên K8s — phương án đã viết, chờ duyệt** (`docs/architecture/k8s-preview-deploy.md`, ADR 0006 trạng thái Đề xuất): preview hai tầng (overlay ảnh/màu lúc chạy qua `apps/preview-gateway`, base image build lại khi đổi gameId/env/metadata), build BuildKit rootless trong K8s Job, worker apply qua K8s API. Lệch KIEN_TRUC mục 0 ("không K8s ở MVP") và 19.7, cần người dùng chấp nhận; 13 câu hỏi mở ở cuối tài liệu. Chống bấm preview trùng đã sửa 2026-12-02 (index `jobs_active_preview_key`, API 409 `PREVIEW_IN_PROGRESS`); "bản mới nhất thắng" chờ Phase 7. Bước đầu khi được duyệt: Dockerfile chuẩn, build t029/t030 non-root + rootfs read-only, đo thời gian.
6. **Editor kéo thả / di chuyển / đổi màu** (ADR 0003): (a) ~~color picker cho `theme.colors` + token từ template~~ — xong 2026-12-02; (b) ~~kéo asset vào slot bằng dnd-kit~~ và ~~sửa trực tiếp trên site (bấm/thả ảnh)~~ — xong 2026-12-02 (`live-edit.md`); còn: production cần preview runtime chèn script cầu nối (Phase 7), sửa màu/chữ trực tiếp, kiểm thả file thật từ hệ điều hành và template có `<picture>` (t018/t023/t037); (c) di chuyển vị trí asset bằng react-moveable — cần thêm trường vị trí vào manifest (schema v2 + migration) và cách adapter áp dụng; thao tác trên preview iframe qua `postMessage`.
7. **AI image generation** — có code bước 1–3 (2026-12-03, Gemini, `ai-image-generation.md` mục 11). Người dùng cần: thay `AI_IMAGE_KEY` hợp lệ (Google trả 400 "API key not valid"); đồng bộ catalog IAM cho `project:generate` (`node --env-file=.env apps/api/scripts/iam-sync-catalog.mjs`); duyệt hạn mức 50/người/ngày, 200/project/ngày, giữ ứng viên 7 ngày. Sau đó smoke test 1 ảnh cho slot `bg-*` của PoC t029 và kiểm UI.
7b. **Hạ tầng dev sau sự cố Docker (2026-12-03).** Docker đã mất toàn bộ image và volume: DB dev trống (đã chạy lại migration, mất seed PoC t029). ~~MinIO không pull được~~ — xong 2026-12-03: compose dev/test **không còn MinIO**, dev và test dùng S3 thật (cấu hình trong `.env`/`.env.test`; test ghi vào thư mục gốc riêng), compose chỉ còn Postgres. PoC t029 đã seed lại (xem nhật ký). Còn: nguồn MinIO/S3 cho production (ADR 0001 mục "Cần xác nhận" 3).
7c. ~~Lỗi UI tìm thấy khi test (form Tạo project im lặng khi chưa có template; validate hiện tiếng Anh)~~ — xong 2026-12-03 (`template-picker.tsx`, `lib/zod-vi.ts`). ~~Phiên đăng nhập mất khi API khởi động lại~~ — xong 2026-12-03: phiên lưu ở bảng `auth_sessions` (`PgSessionStore`). Còn: test e2e "deployment: một project chỉ một deployment chạy" thỉnh thoảng nhận 202 thay vì 409 (race có sẵn: worker trong test có thể xử lý job deploy trước khi test kiểm tra), 1/4 lần chạy.
8. Sau khi bỏ Redis (ADR 0005): xoá hẳn container `wp-redis-1` (đã dừng; `docker compose -f infra/compose/compose.yaml down --remove-orphans`). Máy dev này đã dọn `.env`, máy khác đối chiếu với `.env.example`; chạy worker thật trên DB dev một thời gian để xem poll/lease; ~~worker tự nạp `.env`~~ và ~~lỗi EPERM `prisma generate` khi typecheck~~ — xong 2026-12-02.
9. Việc nhỏ treo: cập nhật mục 23/24 KIEN_TRUC theo code (bảng lệch ở `docs/decisions/README.md`); ghim tag MinIO cho production; ~~dọn cảnh báo oxlint~~ (xong 2026-12-02, còn 0).

### Trạng thái kiểm tra (2026-12-03 sau sinh ảnh AI + detector 0.7.0, Node 20.19.5; migration `ai_generations` đã chạy trên DB dev và DB test)

| Lệnh | Kết quả |
|---|---|
| `pnpm typecheck` | ✅ 28/28 task |
| `pnpm lint` | ✅ 0 lỗi, 0 cảnh báo (`contracts/api.ts:35`, `api/observability/logger.ts:45`, `assets.service.ts:80`, vài file template) |
| `pnpm test` (worker/db tự dùng `.env.test`) | ✅ 2026-12-03 sau khi thay MinIO: `@wp/db` 12, `@wp/worker` 29, `@wp/storage` 1, `@wp/web` 39 (thêm `zod-vi.spec`); trước đó `@wp/api` 48, `@wp/asset-detector` 41 qua (chưa chạy lại toàn bộ `pnpm test` một lượt). Lần xanh trước (2026-12-02): 27/27 task (`@wp/db` 12, `@wp/worker` 17, `@wp/api` 48, `@wp/asset-detector` 32, `@wp/manifest` 27, `@wp/live-edit-bridge` 19, `@wp/web` 33, `@wp/contracts` 16; gồm `@wp/live-edit-bridge` 11 test, `@wp/db`, `@wp/worker` 10 test tích hợp với t030 thật, `@wp/storage`, `@wp/standard-template-adapter` 21 test, 8 template) |
| `pnpm test:e2e` (DB test trên Docker + S3 thật thư mục `_test`, `.env.test`; chưa chạy lại sau khi bỏ MinIO) | ✅ 39/39 (4 test sinh ảnh AI với driver noop: quyền, từ chối slot chữ, idempotency, hạn mức 429; có 1 test bấm preview trùng, 1 test nhóm slot, 1 test game Hub; có 409 khi gửi trùng job clone/deploy; 3 test `/slots` + thay ảnh slot nhận diện, 1 test template t030 qua adapter chung) |
| `pnpm build` | ✅ 19/19 task (lần chạy trước, chưa chạy lại sau thay đổi này) |

Lưu ý: khi máy bận, `beforeAll` dựng module Nest có thể >10s — worker spec và e2e config đã nâng hook timeout lên 60s.

## 4. Nhật ký

Mẫu cho mục mới (thêm lên đầu):

```md
### YYYY-MM-DD — <tiêu đề ngắn>
- Làm: …
- Quyết định: … (link ADR nếu có)
- Dở dang / lưu ý cho phiên sau: …
```

### 2026-12-03 — Bỏ MinIO, dùng S3 thật (upload trực tiếp bằng presigned URL)
- Làm: gỡ `minio` + `minio-init` + volume khỏi `infra/compose/compose.yaml` và `compose.test.yaml`; `compose:up`/`test:infra:up` chỉ còn Postgres; `.env.example` bỏ `MINIO_*`, các biến `OBJECT_STORAGE_*` để trống (bắt buộc điền); `.env.test.example` chỉ ghi đè `OBJECT_STORAGE_ROOT_FOLDER=homepage-builder/_test`, endpoint/bucket/khoá lấy từ `.env` (đã sửa `.env.test` local tương ứng). README, ADR 0001 mục 3, comment ở `packages/storage`, `scripts/with-test-env.mjs`, tên test e2e cập nhật. Luồng upload không đổi: API chỉ ký URL, trình duyệt PUT thẳng lên S3, `complete` kiểm kích thước + chữ ký file.
- Quyết định: test dùng chính bucket S3 thật nhưng khác thư mục gốc (`_test`) thay vì kho giả; đảo thay đổi này của phiên khác (đổi image MinIO sang Bitnami) vì không còn cần.
- Kiểm: typecheck 28/28, storage 2, API unit 48, worker 29 (ghi thật lên S3 `_test`) đều qua.
- Dở dang / lưu ý: **e2e chưa chạy lại**: `apps/api/test/api.e2e-spec.ts` đang bị phiên khác sửa dở (thêm test phiên đăng nhập, thiếu đóng ngoặc nên `pnpm lint` báo lỗi cú pháp dòng 750) — chạy lại `pnpm test:e2e` và `pnpm lint` khi file xong. Container `wp-minio-1`, `wp-test-minio-1` vẫn chạy và volume `wp_miniodata` còn: dọn bằng `docker compose -f infra/compose/compose.yaml down --remove-orphans` (và bản test), thêm `-v` nếu muốn xoá dữ liệu. Test để lại file nhỏ trong `homepage-builder/_test/` (không có API liệt kê/xoá hàng loạt): dọn tay hoặc đặt lifecycle rule. Mục 7b ở trên nói MinIO Bitnami: nay không còn hiệu lực.

### 2026-12-03 — Lưu phiên đăng nhập vào Postgres
- Làm: bảng `auth_sessions` (migration `20261203180000_auth_sessions`, model `AuthSession`: khoá `id_hash` = SHA-256 cookie `cs_session`, `sub`, `email`, `name`, `sid`, `id_token`, `expires_at`; index `sid`, `expires_at`). `PgSessionStore` trong `apps/api/src/modules/auth/session.store.ts` thay `MemorySessionStore` ở `auth.module.ts` (memory chỉ còn cho unit test); phiên hết hạn xoá khi đọc và dọn hàng loạt mỗi lần đăng nhập. e2e thêm 1 test: phiên lưu dạng băm, app mới cùng DB vẫn nhận phiên. Migration đã chạy trên DB dev và DB test. Kết quả: `tsc` API sạch, oxlint 0, API unit 48/48, e2e 40/40 (1 lần flaky ở test deployment, xem mục 3, 7c). Kiểm trên trình duyệt: đăng nhập rồi ép API dev khởi động lại (18:08) -> vẫn còn đăng nhập. ADR 0002, 0005 và `decisions/README.md` cập nhật.
- Quyết định: tên bảng `auth_sessions` (ADR 0005 ghi `sessions`) để không lẫn với `preview_sessions`. `id_token` lưu DB vì cần làm `id_token_hint` khi đăng xuất IAM; không trả ra ngoài, không ghi log.
- Dở dang: `pending` login (state/nonce/PKCE giữa `/auth/login` và `/auth/callback`) vẫn trong bộ nhớ: API khởi động lại giữa hai bước thì phải bấm đăng nhập lại; nhiều replica cần sticky hoặc chuyển nốt vào DB.

### 2026-12-03 — Seed lại PoC t029 và test luồng template -> Sửa trực tiếp
- Làm: SQL seed repository `Clone Studio templates (local)` (generic, URL `example.invalid`) + template `t029-phuong-hoang-tru-tien` (không có màn tạo template trên UI). Tạo project `PoC T029 Phượng Hoàng Tru Tiên` qua UI (ref SHA giả `0290…0290` để worker bỏ qua `git ls-remote`, game 35) -> "Clone source" -> worker (chạy `pnpm --filter @wp/worker dev`) clone + analyze: **52 slot, 53 ảnh gốc** (trước 47, do detector 0.7.x), ảnh nằm trên S3 thật theo `.env`. Màn Asset: 52 slot, gợi ý gộp hiện đúng, ảnh tải được (lazy). Tạo `apps/web/.env.local` (bị .gitignore) với `NEXT_PUBLIC_LIVE_EDIT_URLS` cho t029/t030; chạy `t029-template` (:4029) + `t029-live-proxy-app` (:4129): màn Sửa trực tiếp "Đã kết nối", 20/52 slot trên trang chủ, chọn slot đóng khung trên site + hiện chi tiết, console sạch.
- Quyết định: không tạo script seed riêng (SQL một lần); PoC dùng SHA giả vì repo template chưa có remote.
- Dở dang: chưa thử "Thay ảnh"/thả file thật (cần chọn file từ máy, upload lên S3 thật); thẻ project ở `/dashboard/projects` là link không có tên truy cập, bấm vào tên không mở project (chỉ khu vực link); lần bấm toạ độ thử chọn "shared 03" ra "mobile-header 01" (có thể do danh sách dịch khi bấm, chưa kết luận). API dev khởi động lại khi chạy `turbo test` (build package) làm mất phiên.

### 2026-12-03 — Thay image MinIO trong compose dev/test
- Làm: `infra/compose/compose.yaml` và `compose.test.yaml` chuyển `minio` + `minio-init` sang `bitnamilegacy/minio:2025.5.24-debian-12-r5` (có sẵn `mc`, `curl`); dữ liệu ở `/bitnami/minio/data` (test: tmpfs `mode=1777` vì image chạy user 1001); thêm healthcheck `/minio/health/live`, `minio-init` chờ `service_healthy`, `MC_CONFIG_DIR=/tmp/.mc`. Không đổi biến môi trường hay script. Kết quả: `pnpm compose:up` ok, `/readyz` 200 (database ok, storage ok), preflight CORS PUT từ `localhost:7000` ok; `pnpm test:infra:up` + `test:db:migrate` + `test:e2e` 39/39; `@wp/db` 12, `@wp/worker` 29, `@wp/storage` 1 qua.
- Quyết định: chọn Bitnami MinIO (cùng phần mềm, ít rủi ro lệch hành vi) thay vì SeaweedFS/RustFS/versitygw. Ghi chú ở ADR 0001 mục "Cần xác nhận" 3.
- Dở dang: image không còn cập nhật, chỉ dùng dev/test; production cần chọn nguồn S3. Chưa seed lại PoC t029 trên DB dev.

### 2026-12-03 — Sửa 2 lỗi UI form Repository/Project
- Làm: `components/project/template-picker.tsx` hiện lỗi validate cả khi danh sách template trống (trước đó return sớm, bấm "Tạo project" không báo gì). Thêm `apps/web/src/lib/zod-vi.ts`: `z.config(z.locales.vi())` + `customError` thân thiện ("Không được để trống", "URL không hợp lệ", "Tối đa N ký tự", "Bắt buộc nhập hoặc chọn"), gọi một lần ở `app/providers.tsx`; áp toàn cục cho mọi schema, kể cả `@wp/contracts`; message riêng trong schema (vd. "Chỉ nhận https://") vẫn được ưu tiên. Thêm `lib/zod-vi.spec.ts` (4 test). `@wp/web` test 39/39, `tsc --noEmit` sạch, oxlint 0. Đã kiểm trên trình duyệt: cả hai form báo lỗi tiếng Việt, form project báo thiếu template.
- Quyết định: dịch lỗi ở phía web (cấu hình Zod toàn cục) thay vì sửa từng schema trong `@wp/contracts`, để API giữ nguyên.
- Dở dang: API dev khởi động lại lúc chạy test thì mất phiên đăng nhập (phiên lưu trong bộ nhớ), xem mục 3, 7c.

### 2026-12-03 — Test web :7000 + API :3000 trên trình duyệt
- Làm: bật Remote Control cho phiên. Docker Engine trả 500 một lúc (đang khởi động lại); sau khi lên thì image/volume cũ đã mất: chạy lại Postgres + `pnpm db:migrate` trên DB dev trống. MinIO không pull được (xem mục 3, 7b). Đăng nhập VLIVE IAM trong khung Browser (phiên API lưu trong bộ nhớ, `MemorySessionStore`, nên nhập cookie từ Chrome không có tác dụng). Đã test: `/healthz` ok; trang Repository (danh sách trống, validate, tạo repo `QA test repo` -> 201 và hiện trong danh sách); trang Project (form tạo, danh sách game Hub có ID 35, template trống).
- Quyết định: không dùng token phiên người dùng dán vào chat; đăng nhập do người dùng tự làm.
- Dở dang: chưa test template -> project -> Sửa trực tiếp (cần MinIO + seed lại). Hai lỗi UI ở mục 3, 7c chưa sửa. Trên DB dev có repository test `QA test repo` (URL example.com), xoá khi seed lại.

### 2026-12-03 — Giao diện welcome màn login theo `clone-studio-fe`
- Làm: `apps/web/src/app/(auth)/auth/login/page.tsx` áp layout 2 cột của `clone-studio-fe/src/app/auth/login/page.tsx` (cột trái branding + mockup dashboard, cột phải thẻ đăng nhập). Chỉ đổi JSX/class; giữ nguyên `ERRORS`, `useAuthStore().login("/")`, `?error=`/`?expired=`, state `loading`. `tsc --noEmit` và oxlint sạch; chưa xem trên trình duyệt.
- Quyết định: không đụng logic đăng nhập VLIVE IAM; không dùng `Button`/`Card` primitives ở trang này (thiết kế dùng class Tailwind trực tiếp).
- Dở dang: chưa chạy lại `pnpm test`/`build` sau thay đổi này.

### 2026-12-03 — Lưu asset lên S3 thật (bucket dùng chung, thư mục gốc `homepage-builder`)
- Làm: `S3StorageConfig.rootFolder` + `withRootFolder` (`packages/storage`): mọi key tự thêm tiền tố, code gọi giữ key cũ (`projects/<id>/assets/...`). Env mới `OBJECT_STORAGE_ROOT_FOLDER` (API, worker, `.env.example`). `.env` dev (gitignore) đã trỏ S3 thật: endpoint/region/bucket/khoá lấy từ `S3Settings` trong `.env.local` của `asset-detector-web`, bản MinIO local cũ không còn trong `.env`. Smoke test trên bucket thật qua `S3ObjectStorage`: ping, presigned PUT, head, readHead, presigned GET, delete đều OK; preflight CORS cho `Origin: http://localhost:7000` trả `*`. typecheck 28/28, lint sạch, API 48 test, storage 2 test.
- Quyết định: chưa dùng `CdnUrl` — ảnh vẫn đọc bằng presigned GET (bucket không public). Đổi sang CDN nghĩa là chấp nhận asset người dùng đọc công khai, cần bạn quyết.
- Dở dang / lưu ý: endpoint là `http://` (không TLS): production chạy HTTPS sẽ bị chặn mixed content khi trình duyệt PUT trực tiếp — cần endpoint HTTPS hoặc CORS/proxy. Server S3 trả `Content-Type` kèm `;charset=UTF-8` (không ảnh hưởng vì complete kiểm chữ ký file). `.env.test` vẫn trỏ MinIO test; e2e chưa chạy lại (Docker lỗi). Chưa thử upload từ trình duyệt thật (cần đăng nhập IAM). `AccessKey/SecretKey` đã hiện trong log của phiên làm việc này: nên xoay khoá nếu nhật ký phiên được chia sẻ. Chưa commit thay đổi này.
- Bổ sung: DB dev trước đó chỉ có template t029 nên lưới chọn template chỉ hiện 1 thẻ. Thêm `scripts/seed-templates.mjs` (chạy lặp lại được, `node --env-file=.env scripts/seed-templates.mjs`) và đã đăng ký đủ 8 template. API đang chạy phải khởi động lại để nạp env S3 mới.

### 2026-12-03 — PM điều phối 3 agent: marker API, soát detector, rà trước commit; chọn template dạng lưới thẻ
- Làm: (A) gắn `data-api-source`/`data-api-fallback` cho t018, t022, t023, t025, t031, t037 (`src/lib/api-marker.ts` mỗi template, hằng `FALLBACK_*`; t018 thêm `useSiteImageProps`), test từng template qua. (B) detector 0.7.1: `public/favicon/` nhận như favicon, ảnh cấp trang có tham chiếu mà không có section vào layout block tên trang; slot mới t018 120, t022 107, t023 144, t025 120, t029 52, t030 109, t031 116, t037 101; số đo ngưỡng gộp t018/t022/t031 ở `asset-detection.md` mục 8. (C) rà `.gitignore` (thêm `out/`, `*.log`, `.env.*.local`, `.claude/settings.local.json`, `.vercel`, `next-env.d.ts`). PM chạy lại `generate`. (D) theo yêu cầu người dùng: form tạo project chọn template bằng lưới thẻ giống `asset-detector-web` (`components/project/template-picker.tsx`, `lib/template-card.ts` + spec); thay `Select`.
- Quyết định: không hạ ngưỡng gộp ảnh (sẽ mất cặp PC/MB thật ở t029). Avatar thẻ template là chữ cái đầu vì `TemplateDto` chưa có icon.
- Dở dang / lưu ý: **chưa commit** — cần người dùng quyết: (1) 8 file `templates/t0xx-*/.env` sẽ vào commit (mỗi template có `!.env`; chỉ thấy config mock), (2) `templates/` ~448 MB gồm 5 mp4 ở t018 — Git LFS hay bỏ video, (3) tự liếc `.env.example`/`.env.test.example`. Test `@wp/standard-template-adapter` 20/21: ca "t023 khớp detector" timeout 60 s (mất ~164 s do `detectStatic` chậm), cần nâng timeout hoặc tối ưu. Docker engine vẫn lỗi (`docker info` Internal Server Error) nên test DB/e2e chưa chạy lại. Chưa kiểm lưới thẻ template trên trình duyệt (cần đăng nhập VLIVE IAM); chưa có phần "Game" dạng lưới thẻ như mẫu (hiện vẫn `GameSelect`).

### 2026-12-03 — Gộp chỉ ảnh cùng nội dung; sinh ảnh AI bằng Gemini (2 agent song song)
- Làm: (1) detector 0.7.0: `packages/asset-detector/src/visual.ts` (pHash 64-bit lọc nhanh `PERCEPTUAL_HASH_MAX_DISTANCE` 20, rồi so điểm ảnh sau căn chỉnh, giống khi lệch ≤ `VISUAL_MISMATCH_MAX` 1,2%); `findSimilarGroups` thêm điều kiện `looksAlike` cho mọi cặp; thêm `sharp` vào detector. t029: 6 gợi ý đúng cặp (Fanpage/Giftcode/nạp thẻ/hỗ trợ PC+MB, Tiêu đề BXH PC+MB, 2 khung MB cùng ảnh); t030: 1 trùng hệt (trước 13 gợi ý sai). Cặp giống nhất-khác gần nhất: 0,5% / 2,2%. (2) Sinh ảnh AI bước 1–3: contracts `generations.ts`, migration `20261203100000_ai_generations` (bảng `ai_generations`, `assets.source`/`generation_id`), API `POST/GET /projects/:id/assets/generations` (quyền `project:generate`, hạn mức, idempotency, 429 `QUOTA_EXCEEDED`), worker `generate.processor.ts` + `infrastructure/imagegen/` (Gemini `gemini-2.5-flash-image` hoặc Imagen, noop, pipeline sharp), web `ai-generate-dialog.tsx`; `detectMime` chuyển sang `packages/storage`.
- Quyết định: người dùng: chỉ gộp ảnh giống nhau (không gom theo cỡ); provider Gemini, key ở `AI_IMAGE_KEY`. Agent: ảnh cùng nội dung nhưng khác file vẫn là gợi ý (không tự gộp) để không âm thầm thay ảnh mobile; quyền tên `project:generate` (catalog IAM chỉ có resource `project`/`repository`), gán cho `editor` và `admin`; hạn mức 50/người/ngày, 200/project/ngày, giữ ứng viên 7 ngày là mặc định tạm.
- Dở dang / lưu ý: key Gemini bị từ chối (HTTP 400 "API key not valid"), chưa sinh thật lần nào. Môi trường hỏng giữa phiên: Docker engine trả Internal Server Error, cổng 55460 bị Postgres 18 native của `D:/tmp-gotest/pg-msg02` (dự án khác) chiếm, API/web/worker không chạy, stack test có thể còn. Catalog IAM chưa đồng bộ. `detectStatic` chậm hơn (3–6 s/template khi máy rảnh). Chưa kiểm UI trên trình duyệt. Chưa commit. Sau đó (người dùng đồng ý): Postgres của go test đã tự thoát (cổng 55460 trống); khởi động lại Docker Desktop 2 lần nhưng backend `com.docker.backend` không lên (log electron: EPIPE, không có pipe `dockerBackendApiServer`), `wsl -l` báo không có distro — cần người dùng mở Docker Desktop xem lỗi.

### 2026-12-03 — Gom chung bản PC với bản MB khi gộp asset
- Làm: bỏ "loại bản" khỏi khoá phân vùng trong `findSimilarGroups` (`packages/asset-detector/src/similar.ts`), nên cặp nút PC/MB trùng hash thành nhóm trùng hệt (gộp sẵn), còn cặp lệch ≤ 50px thành gợi ý. `DETECTOR_VERSION` 0.6.0; sửa test cũ "không gom PC với MB" và thêm test cặp PC/MB trùng hash; `asset-detection.md` mục 8. API không chặn trộn PC/MB nên không phải sửa. Test detector 32/32, typecheck/build detector qua, lint 0. Worker đã khởi động lại. Docker dev, API, web, worker đang chạy (API và web do người dùng tự bật).
- Quyết định: người dùng chọn gom cả cặp PC/MB gần cỡ, không chỉ cặp giống hệt (phát hiện ở PoC t029: nút PC/MB giống hệt không được gộp).
- Dở dang / lưu ý: đã phân tích lại PoC t029 (detector 0.6.0, 52 slot, 7 gợi ý). Cặp PC/MB có vào nhóm, nhưng 4 nút Fanpage/Giftcode/nạp thẻ/hỗ trợ (PC + MB) thành MỘT gợi ý 8 slot và nút "Gộp" chỉ gộp cả nhóm; bản PC 325×160 và MB 316×155 là hai file khác nhau nên không trùng hash. Chờ người dùng chọn cách tách. Không có endpoint/nút phân tích lại: phải đặt project về `ANALYZING` rồi tạo job `analyze` (processor bỏ qua ghi kết quả nếu project không ở `ANALYZING`). `.env` dev thêm `TEMPLATE_SOURCE_ROOT=D:/Clone Studio/website-platform/templates` (thiếu thì analyze ra `source_unavailable`). Chưa chạy lại toàn bộ `pnpm test`/e2e (thay đổi chỉ trong detector).

### 2026-12-02 — Cập nhật tài liệu theo code
- Làm: `README.md` (env test, worker tự nạp `.env`, `VPLAY_HUB_MODE=fake`, lệnh `test:infra:*`/`test:db:migrate`/`test:e2e`/`generate`, mục debug: 409 `activeJob`, Hub 503, thiếu `.env.test`, slot chưa có tên); `docs/architecture/overview.md` (module hub đã nối, `projects.game_id`, `manifest.slotGroups`, index chặn preview trùng, env build theo game, link ADR 0006, tên slot/vùng API/nhóm trên editor); `docs/README.md` (mô tả asset-detection, hub-integration); `docs/decisions/README.md` thêm dòng lệch KIEN_TRUC mục 0/19.7 (K8s, đề xuất). Kiểm link tương đối trong docs: không có link hỏng.
- Quyết định: không sửa `KIEN_TRUC.md` (ngoài repo) cho tới khi ADR 0006 được chấp nhận.
- Dở dang / lưu ý: không có.

### 2026-12-02 — Sửa các lỗi đã phát hiện (2 agent song song)
- Làm: (1) chống bấm preview trùng: migration `20261202130000_preview_job_dedupe` (dọn job preview trùng thành `CANCELED`/`SUPERSEDED`, phiên của chúng `STOPPED`, rồi tạo index `jobs_active_preview_key`); `PreviewService.start` khoá project + tạo phiên + job + audit trong một transaction; 409 có `details.activeJob` (áp cho cả clone/deploy); huỷ phiên thì huỷ job và ngược lại; FE toast "Preview đang chạy". (2) worker tự nạp `.env` gốc (`apps/worker/src/config/env-file.ts`, không ghi đè biến có sẵn). (3) script `test` của `@wp/worker`, `@wp/db` tự bọc `scripts/with-test-env.mjs`; thiếu `.env.test` thì in hướng dẫn, có `CI` thì dùng env sẵn. (4) `@wp/db#typecheck` không còn chạy `prisma generate`, phụ thuộc `build` trong `turbo.json`. (5) t030 có `img-share.jpg`. (6) oxlint 8 cảnh báo → 0, không tắt rule.
- Quyết định: bấm trùng trả 409 (không trả 202 job cũ) vì job đang chạy có thể dựng manifest version khác.
- Dở dang / lưu ý: migration đã chạy trên DB dev và DB test. Chưa kiểm toast trên trình duyệt (cần đăng nhập VLIVE IAM). Chưa chạy thử worker bằng `pnpm --filter @wp/worker dev` thật (đang chạy một worker qua wrapper).

### 2026-12-02 — Phương án deploy và re-preview trên K8s
- Làm: viết `docs/architecture/k8s-preview-deploy.md` và ADR 0006 (Đề xuất), cập nhật danh mục `docs/README.md`, `docs/decisions/README.md`. Không sửa code.
- Quyết định (đề xuất, chưa duyệt): preview hai tầng + gateway dùng chung `*.preview.<domain>`, URL ổn định theo project, `revision` tăng mỗi lần Re-preview; build BuildKit rootless, image theo digest, ưu tiên GitLab Registry; production apply trực tiếp, GitOps tuỳ đội vận hành; rollback = deployment mới trỏ digest cũ.
- Dở dang / lưu ý: mọi thời gian là ước lượng chưa đo. Template t030 dùng npm và `next/font/google` (build cần egress Google Fonts). Rủi ro: Hub/SDK chặn CORS từ domain preview. Test giao diện (tên slot, gộp nhóm, vùng API, ô chọn game) vẫn chờ người dùng đăng nhập VLIVE IAM trong Browser pane.

### 2026-12-02 — Tên hiển thị cho slot; gom và gộp asset giống nhau
- Làm: (1) mỗi slot có `name` = `{section} {NN} - {tên asset}`, phần tên asset tiếng Việt tối đa 20 ký tự NFC, dịch từ tên file qua từ điển `packages/asset-detector/src/slot-name.ts`; cặp PC/MB chung số và chung phần tên gốc (≤ 15 ký tự + " (MB)"); `slotNameOf` trả key cho asset map cũ; web/bridge hiện tên, key ở chữ phụ; definitions có `label`. (2) detector 0.5.0 sinh `similarGroups`: cùng kind, cùng tiền tố, cùng loại bản (không trộn PC với MB), mọi cặp lệch ≤ 50px cả hai chiều (`SIMILAR_SIZE_TOLERANCE_PX`), trùng hash nội dung thì gộp sẵn; bỏ ảnh dự phòng, favicon, hiệu ứng, video. Nhóm đã gộp lưu ở `manifest.slotGroups` (không migration); endpoint `POST/DELETE /projects/:id/slot-groups...` (quyền `project:update`, audit `slot_group.*`); thay ảnh một thành viên áp cho cả nhóm, MIME lấy giao; bridge `LIVE_EDIT_VERSION` 3 tô sáng thành viên nhóm.
- Quyết định: định dạng tên và giới hạn 20 ký tự cho phần tên asset do người dùng chọn. `decor` dịch là "Hoa văn" (vừa 20 ký tự, tránh trùng ở t025). Thành viên nhóm vẫn hiện trong section của mình, kèm badge "Nhóm ×N".
- Dở dang / lưu ý: t029 có 7 gợi ý, t030 có 14 (1 trùng hệt) — ngưỡng 50px gom cả icon rất khác cỡ; ảnh nhân vật khác nội dung cùng cỡ cũng thành gợi ý (người dùng "Bỏ qua"). Chưa kiểm trên trình duyệt; project trên DB dev cần chạy lại `analyze`. `pnpm typecheck` thỉnh thoảng lỗi `@wp/db#build` (EPERM khi `prisma generate`, chạy lại thì qua). Worker đã khởi động lại để dùng detector mới.

### 2026-12-02 — Frame dùng dữ liệu API thật; game của project lấy từ Hub (3 agent song song)
- Làm: (A) `STANDARD.md` mục 4.1 (mock ở `public/assets/mock/`) + 4.2 (marker `data-api-source` / `data-api-fallback`); detector 0.3.0: bỏ ảnh CDN `static-cmshub.vtvlive.vn` và ảnh trong vùng API (`runtimeOnly` kind `api`), ảnh dự phòng là slot `role: 'fallback'` (`isFallbackSlot` trong contracts); bridge bỏ qua `[data-api-source]` (nhãn "Dữ liệu từ Hub — sửa trong CMS", ranking nhãn riêng), `LIVE_EDIT_VERSION` 2; editor có badge "Ảnh dự phòng"; sinh lại `definitions/*.json` của adapter chung. (B) gắn marker trong t029/t030 qua `src/lib/api-marker.ts`, chuyển mock vào `public/assets/mock/`, t029 `NewsContentShell` không còn đặt `data-section` qua prop (đủ slot khung tin). (C) cột `projects.game_id` (migration `20261202120000_project_game_id`, đã chạy trên DB dev), `GET /api/v1/hub/games`, `PATCH /api/v1/projects/:id`, `GET /api/v1/hub/games/:gameId/check` (Hub CMS `/config`, quy tắc tài liệu 18), ô chọn game trên web, worker ghi env build template theo `gameId`.
- Quyết định: Game ID **không nhập tay**, chọn từ danh sách game Hub cho phép tài khoản đang đăng nhập; server kiểm lại khi tạo/sửa project (403 nếu không có quyền, 503 nếu Hub chưa sẵn sàng, không lưu). Env mới: `VPLAY_HUB_MODE` (`http`|`fake`, `fake` cấm ở production), `VPLAY_HUB_FAKE_GAMES`, `VPLAY_HUB_CMS_URL`, `VPLAY_HUB_CMS_TIMEOUT_MS`; worker `SITE_HUB_API_URL`, `SITE_SDK_ENV`. `.env` dev đã bật `VPLAY_HUB_MODE=fake`, `VPLAY_HUB_FAKE_GAMES=35`. Tài liệu nguồn API Hub CMS: `D:\Application-so-1\Structure\18-API-detect-va-du-lieu-dong.md`.
- Dở dang / lưu ý: API phải khởi động lại để nạp env fake. Chưa kiểm trên trình duyệt: ô chọn game, hover/thả vào vùng API trong editor thật (proxy t029 đã chạy lại với bridge mới; trang t029 có marker `hub:config` 3, `hub:slides` 6, `hub:categories` 1, `hub:posts` 1, không ảnh lỗi). Quét tĩnh t029 ra 0 ảnh dự phòng vì `FALLBACK_LOGO`/`FALLBACK_QR` trỏ `logo-game.png` cũng dùng làm logo tĩnh (runtime vẫn nhận qua `data-api-fallback`). Test worker/db chạy thẳng đọc `.env` dev; chạy qua `with-test-env`. Stack test đang bật (`pnpm test:infra:down` khi xong). Driver preview/deploy vẫn `noop` nên env build chưa thật sự dùng.

### 2026-12-02 — PoC t029, kiểm tra quyền qua Hub (bước 2), frame dùng dữ liệu API
- PoC t029: đăng ký repository `Clone Studio templates (local)` + template t029 + project `PoC T029 Phượng Hoàng Tru Tiên` vào DB dev (script seed, ref là SHA giả vì repo template chưa có remote). Job clone + analyze chạy qua hàng đợi Postgres, thành công: 47 slot, đủ 47 ảnh gốc lên MinIO. `.claude/launch.json` thêm `t029-template` (:4029), `t029-live-proxy-app` (:4129 -> editor :7000), `app-web` có thêm URL live edit của t029.
- Agent QA live edit trên t029 (trang thử đóng vai editor + proxy thật): trang chủ 28/47 slot desktop, 20 mobile; `<picture>` chọn/thay/đổi pc-mb/trả gốc đạt. Sửa 3 lỗi bridge: tách `srcset` sai với URL có dấu phẩy (`srcsetUrls` chuyển sang `protocol.ts` + test), hai slot dùng chung URL ảnh thay, `srcset`/`sizes` bị ghi đi ghi lại. Bridge bỏ qua `[data-vplay-widget]` (quyết định của người dùng: footer/widget SDK Vplay không detect, không can thiệp). `live-edit.md` cập nhật.
- Bước 2 (Hub): `docs/architecture/hub-integration.md` + `apps/api/src/modules/hub/` (`HubClient`, `HttpHubClient.getProfile`, `canManageGame` chờ Hub, `FakeHubClient`, 16 test), env `VPLAY_HUB_API_URL`, `VPLAY_HUB_TIMEOUT_MS` (đổi tên để không trùng `HUB_API_URL` của template). Chưa nối vào luồng: API Hub duy nhất (`/auth/profile`) chỉ cho danh tính, chưa cho quyền theo game; 13 câu hỏi cho Hub ở cuối tài liệu.
- Agent rà frame dùng dữ liệu API (t029, t030): ảnh API thật khác origin nên live edit không khớp; mock nằm trong `assets/mock/` đã bị detector loại. Vấn đề còn: t030 QR (`layout.side-menu.img-qrcode`) là dữ liệu API nhưng mock trỏ vào file template nên thành slot; t029 thiếu 5 slot khung tin tức. Đề xuất ở mục 3 việc 0b, chưa làm.
- Kiểm: bridge 13 test, web 29, API 27, typecheck, lint 8 cảnh báo cũ.
- Dở dang: chạy lại web :7000 với `NEXT_PUBLIC_LIVE_EDIT_URLS` có t029 (lệnh tắt web bị chặn, người dùng tự làm); chưa kiểm editor thật với t029 trên trình duyệt.

### 2026-12-02 — Vai trò toàn quyền của IAM (`*`) làm web báo 403
- Nguyên nhân: vai trò có `all_permissions` (vd Tester `acc_test`) được `authz/access` trả là `["*"]`; `AuthService.profile` tách theo `code:verb` nên bỏ mất `*` -> `permissions` rỗng -> web 403, dù `authz/check` cho phép.
- Sửa: `toProfilePermissions` trong `apps/api/src/modules/auth/auth.service.ts` mở `*` thành mọi action của catalog (`ALL_ACTIONS`) và `code:*` thành mọi verb của code; test `auth.service.spec.ts` (4 test).
- Kiểm: typecheck + test API 12/12, lint không cảnh báo mới, e2e 32/32 trên DB test; API đang chạy đã nạp code mới (`/readyz` ok). Chưa kiểm trên trình duyệt với tài khoản thật (cần người dùng đăng nhập lại vì phiên giữ trong bộ nhớ, API khởi động lại là mất).

### 2026-12-02 — Đồng bộ catalog quyền lên VLIVE IAM
- Làm: sau khi app được cấp scope `catalog:write`, chạy `iam-sync-catalog.mjs` (không `--prune`): tạo 2 resource type, 7 action, 3 vai trò. `authz/check project:view` hết `UNKNOWN_ACTION`, giờ trả `NO_GRANT` cho tài khoản chỉ có `app_member`.
- Dở dang: gán vai trò `viewer`/`editor`/`admin` cho tài khoản dùng thử; chưa làm vì là thay đổi quyền, chờ người dùng quyết.

### 2026-12-02 — Chẩn đoán 403 ở /dashboard/projects sau khi đăng nhập
- Nguyên nhân: catalog quyền (`apps/api/iam/catalog.json`) chưa đồng bộ lên VLIVE IAM: `authz/check` trả `UNKNOWN_ACTION` cho `project:view`, `authz/access` không trả quyền -> `/auth/profile` có `permissions` rỗng -> `AuthGuard` của web hiện 403. Không phải lỗi code. Script đồng bộ cần scope `catalog:write` mà app chưa được cấp (`GET /v1/catalog` trả `INSUFFICIENT_SCOPE`); token app hiện chỉ có `authz:check`.
- Làm: bật lại Postgres/MinIO dev (`pnpm compose:up`, script mới chạy đúng), API `/readyz` ok.
- Dở dang: chờ quản trị IAM cấp scope, rồi đồng bộ catalog và gán vai trò (mục 3, việc 0).

### 2026-12-02 — Dọn biến môi trường không dùng
- Làm: gỡ khỏi `.env.example` (và `.env` máy dev) các biến code không đọc: `REDIS_*`, `QUEUE_PREFIX`, `GIT_PROVIDER_BASE_URL`, `SECRET_MANAGER_REFERENCE`, `PREVIEW_RUNTIME_DRIVER`, `PREVIEW_CPU_LIMIT`, `PREVIEW_MEMORY_LIMIT`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `NEXT_PUBLIC_API_URL` ở gốc (Next chỉ đọc env trong `apps/web`), các khoá AI/agent chưa có code. Gỡ khỏi schema env API: `PREVIEW_BASE_DOMAIN`, `PREVIEW_DEFAULT_TTL_SECONDS`, `OTEL_EXPORTER_OTLP_ENDPOINT` (chỉ worker dùng preview); khỏi schema worker: `PREVIEW_RUNTIME_DRIVER`. Dòng bị gỡ khỏi `.env` lưu ở `.env.unused.bak` (gitignore) để không mất khoá.
- Sửa: `.env.example` có giá trị `IAM_CLIENT_SECRET` thật -> để trống. Repo chưa commit nên chưa lộ qua git; nên xoay (rotate) secret nếu file từng được chia sẻ.
- Kiểm: typecheck api/worker, lint (8 cảnh báo cũ), test api 8 + worker 11, e2e 32/32 trên DB test; API `/readyz` ok, worker chạy sau khi đổi.
- Lưu ý: khi thêm lại tính năng cần biến (OTel, preview docker, AI) thì khai báo lại cả schema lẫn `.env.example`.

### 2026-12-02 — Bỏ Redis, hàng đợi và sự kiện chuyển sang Postgres; sửa schema theo quy mô
- Làm (mô hình PM + 3 agent con): hàng đợi job là bảng `jobs` (cột `payload_json`, `run_at`, `locked_at`, `max_attempts`; bỏ `queue_job_id`), worker nhận bằng `FOR UPDATE SKIP LOCKED` (`apps/worker/src/job-poller.ts`, `packages/db/src/jobs.ts`), retry backoff qua `run_at`, thu hồi lease, quét preview bằng timer. Sự kiện worker -> API -> SSE qua `NOTIFY`/`LISTEN` kênh `wp_events` (`packages/db/src/events.ts`). `/readyz` chỉ còn database + storage. Gỡ `bullmq`, `@nestjs/bullmq`, `ioredis`. Migration `20261202090000_postgres_queue`: CHECK trạng thái (assets gồm `REJECTED`), FK ghép deploy/preview -> manifest, unique index một phần chặn job clone/analyze/deploy trùng (API trả 409), unique `templates(repository_id, adapter_key)`; job cũ thời BullMQ bị đóng `QUEUE_MIGRATED`. Env worker mới: `JOB_POLL_MS`, `JOB_LEASE_SECONDS`, `JOB_BACKOFF_MS`. Stack test riêng `infra/compose/compose.test.yaml` (Postgres :55470 + MinIO :9020, tmpfs) + `scripts/with-test-env.mjs` + script `test:infra:*`, `test:db:*`, `test:e2e`; `compose:up`/`test:infra:up` chạy `minio-init` bằng `run --rm` vì `--wait` coi container một lần là lỗi. Docs: ADR 0005, overview, auth, ai-image-generation, api README, README, compose bỏ Redis.
- Quyết định: quy mô < 10 website/tháng nên chỉ giữ Postgres + object storage (ADR 0005). Không làm index dọn asset PENDING, chia bảng audit, cache, replica.
- Kiểm: typecheck 28/28, lint 0 lỗi (8 cảnh báo cũ), test 27/27, build 19/19, e2e 32/32 trên DB test; agent chạy worker thật trên DB dev: job QUEUED -> RUNNING -> SUCCEEDED.
- Dở dang / lưu ý: test worker cần DB không có worker khác đang chạy (không còn `QUEUE_PREFIX` để tách); `.env` dev cũ còn biến Redis (bị bỏ qua); container `wp-redis-1` vẫn đang chạy, chưa dừng.

### 2026-12-02 — Sửa trực tiếp trên site (live edit), làm theo mô hình PM + agent con
- Làm: package `packages/live-edit-bridge` (giao thức postMessage, script cầu nối chạy trong trang template, dev proxy chèn script + nới header iframe chỉ cho origin editor). Màn `/editor/:id/visual` (`live-editor.tsx`): iframe trang template, chế độ Chọn ảnh / Duyệt trang, viền khi rê, bấm chọn, thả file từ máy lên ảnh để thay, ảnh thay hiện ngay, danh sách slot có trên trang, sang bản pc/mb. `SlotBrowser` tách `SlotEditScope`/`SlotCard` để dùng lại. API `/slots` thêm `file` cho mỗi slot. `.claude/launch.json` có `t030-template`, `t030-live-proxy` (:4130 -> :4030, editor :7010), `web-dev-7010`.
- Kiểm trên trình duyệt với t030 thật (API giả vì không có IAM; trang demo tạm đã xoá): kết nối, nhận 65–75/108 slot ở trang chủ, rê/chọn, thay ảnh hiện ngay, về gốc, thả file (giả lập DragEvent), ảnh nền thay và trả lại, đổi khung hình mb -> pc, proxy trả 403 cho Origin/Host lạ.
- Agent con: Docs (viết `live-edit.md`, cập nhật api/overview/README), Review (14 điểm; đã sửa: phần tử bị gắn cứng vào slot đầu, ảnh nền/picture đóng băng biến thể, không quét lại khi resize, poster video, trang tự đổi thuộc tính, message `drop-file` giả từ script trang -> giới hạn tần suất + Hoàn tác, Origin/Host của proxy, HTML nén, stream lỗi), QA (typecheck/lint/test/e2e/build đều đạt). Docs phát hiện thêm: toast Hoàn tác hiện cả khi upload lỗi -> `replaceWithFile`/`assign` trả boolean.
- Quyết định: thả file nhận ở cả hai chế độ; template là code tin cậy một phần nên không hỏi xác nhận mỗi lần thả mà cho Hoàn tác.
- Dở dang / lưu ý: chưa kiểm thả file thật từ hệ điều hành, HMR qua proxy, template có `<picture>`; quét toàn trang mỗi ~300ms khi DOM đổi (có thể nặng ở trang nhiều hoạt ảnh); Alt+click trên link trong Chrome là tải xuống (sandbox chặn) nên dùng chế độ Duyệt trang.

### 2026-12-02 — Adapter chung cho template t0xx
- Làm: package `packages/standard-template-adapter` (`@wp/standard-template-adapter`): `createStandardAdapter(definition)`, 8 file `definitions/t0xx-*.json` sinh bằng `pnpm --filter @wp/standard-template-adapter generate` (detector tĩnh + `toAssetMap`). Đăng ký `standardAdapters` trong `AdapterRegistry` của API (kiểm trùng key lúc nạp). `apply`: ảnh ghi đè `public/<file>`, màu `--color-<token>` + custom CSS thành khối có đánh dấu cuối `src/app/globals.css` (chạy lại không nhân đôi). Test: contract test dùng chung cho cả 8, test lệch định nghĩa/detector, validate, apply trên thư mục tạm, chặn đường dẫn thoát workspace. E2E mới: tạo template t030, capabilities, upload + lưu manifest thay ảnh và màu, content bị 422.
- Quyết định: ADR 0004 — một implementation, mỗi template một adapter (key = tên thư mục) + định nghĩa JSON commit kèm; v1 không hỗ trợ `content`/`metadata`/`fontFamily` (khai báo rỗng để validate từ chối). Ảnh khác MIME gốc vẫn ghi vào tên file gốc, có cảnh báo.
- Dở dang / lưu ý: `apply` chưa có nơi gọi (preview/deploy `noop`); chưa kiểm trên trình duyệt với dữ liệu thật (IAM). Worker không dùng adapter. Template đổi tên file thì manifest cũ của project có slot lạ (422 khi lưu lần sau).

### 2026-12-02 — Thay ảnh slot bằng kéo thả
- Làm (FE): mỗi thẻ slot trong `SlotBrowser` nhận (1) file kéo từ máy — HTML5 drop gốc, vì dnd-kit không nhận file hệ điều hành; (2) nút "Thay ảnh" mở chọn file (`accept` theo `acceptedMime`); (3) kéo ảnh đã thay sang slot khác bằng tay nắm dnd-kit (chuột + bàn phím); (4) nút về ảnh gốc. Thẻ báo thả được/không và trạng thái tải lên/kiểm tra/lưu. Nút chỉ hiện khi có quyền `project:update`.
- Làm (FE logic): `lib/slot-assets.ts` (+spec: kiểm MIME, `withSlotAsset`), `features/slots/actions.ts` (`useSlotActions`: upload-session -> PUT presigned -> complete -> đọc manifest mới nhất -> PUT version mới chỉ đổi `assets[slot]`, xung đột version thì thử lại tối đa 3 lần).
- Làm (API): upload-session và lưu manifest chấp nhận slot trong `projects.analysis.assetMap` (`detectedAssetSlots` ở `@wp/contracts`); slot adapter khai báo vẫn do adapter kiểm; slot nhận diện được tách ra trước khi gọi `adapter.validateManifest`. E2E mới: MIME sai / slot lạ bị chặn, upload + lưu + `/slots` trả `current`.
- Kiểm tra: typecheck 23/23, lint 0 lỗi, test 23/23, e2e 31/31, build 17/17. Trên trình duyệt qua trang tạm giả lập API bằng chặn `fetch` (đã xoá): kéo ảnh mb sang pc -> manifest v2; kéo png vào slot chỉ nhận webp -> báo lỗi, không gọi API; thả file PNG -> đúng chuỗi upload-session/PUT/complete/manifest/slots; thả GIF -> chặn ở FE; về gốc -> bỏ khoá.
- Dở dang: chưa có adapter chung `t0xx` (xem việc tiếp theo 4b) nên chưa chạy được với template thật qua UI; nếu đang có bản nháp JSON phần assets chưa lưu thì lưu bản nháp sau sẽ ghi đè thay đổi kéo thả (bản nháp là toàn bộ phần assets).

### 2026-12-02 — API `/slots`: asset đã nhận diện, gom theo section, cho FE
- Làm: contracts `asset-map.ts` (`assetMapSchema`, `projectAnalysisSchema`, `slotsQuerySchema`, `projectSlotsResponseSchema`), mã lỗi `ANALYSIS_NOT_READY`. Tách `packages/storage` (`ObjectStorage` + S3 + bản bộ nhớ, thêm `presignGet`, `put`) cho API và worker dùng chung.
- Làm: worker `analyze` chạy `detectStatic` + `toAssetMap`, sao ảnh gốc lên `templates/{templateId}/{sha}/{file}`, lưu `projects.analysis`. Source qua boundary `TemplateSource` — tạm `LocalDirTemplateSource` (`TEMPLATE_SOURCE_ROOT`, chỉ dev, không đúng commit pin); thiếu thì `source_unavailable`.
- Làm: API module `slots` — `GET /api/v1/projects/:id/slots?page=&kind=`, presigned GET 1 giờ, weak ETag + 304, 409 khi chưa phân tích. FE `useProjectSlots` + `SlotBrowser` (tab trang / khung & dùng chung, lọc loại, thẻ slot có ảnh gốc/đã thay, pc/mb, AI) ở trang Assets; lưu manifest làm mới `/slots`.
- Quyết định: ảnh gốc phục vụ qua object storage + presigned URL (API không đọc workspace). Lọc `page` chỉ áp cho slot thuộc section.
- Kiểm tra: xem bảng mục 3 (đều xanh). Test mới: worker analyze t030 thật; e2e `/slots`; `slots.view.spec.ts`; `storage.spec.ts`.
- Dở dang: **chưa xem UI trên trình duyệt** (đăng nhập cần VLIVE IAM); thẻ slot chưa có nút thay ảnh; `example-template` không có `public/` nên phân tích ra 0 slot; chưa chạy 7 template còn lại qua pipeline.

### 2026-12-02 — Token màu lấy từ template
- Làm: API `GET /api/v1/templates/:id/capabilities` (quyền `repository:view`) trả phần capabilities editor cần — `themeTokens`, `contentKeys`, `assetSlots`, `metadataTargets`, `supportsCustomCss/Locales`; cố ý không trả build/start command, `requiredEnv`, `healthCheckPath`. Schema `templateCapabilitiesSchema` ở `packages/contracts/src/api.ts`; map ở `toCapabilitiesDto` (`templates.service.ts`) + spec.
- Làm: FE hook `useTemplateCapabilities`; bảng màu chỉ cho thêm token template hỗ trợ (nút thêm nhanh), gắn nhãn "Template không hỗ trợ" cho token lạ; không tải được danh sách thì quay về nhập tay.
- Kiểm tra: typecheck api/web/contracts sạch; test web 24, contracts 8, api (templates) 3 pass; oxlint không lỗi mới. Trên trình duyệt: trang tạm nạp dữ liệu giả vào cache TanStack Query, render đúng `SectionEditor` + `ThemeColorsEditor` — thêm/xoá token, đồng bộ hai chiều với ô JSON, JSON lỗi hiện thông báo (trang tạm đã xoá). Chưa chạy e2e API (cần Postgres/Redis; file e2e đang được phiên khác sửa).
- Dùng lại được: `useTemplateCapabilities` có sẵn `contentKeys`/`assetSlots` cho trang Nội dung, Asset sau này.

### 2026-12-02 — Bảng chọn màu theme trong editor
- Làm: trang `editor/[projectId]/theme` có bảng màu trực quan phía trên ô JSON: thêm/xoá token, ô màu mở `HexAlphaColorPicker` (có alpha), ô nhập hex; lỗi `theme.colors.<token>` hiện ngay dưới dòng. File: `components/editor/color-field.tsx`, `components/editor/theme-colors-editor.tsx`, `lib/theme-colors.ts` (+ spec); `SectionEditor` nhận thêm `children`.
- Thiết kế: bảng màu đọc/ghi **cùng bản nháp JSON** của phần Theme (Zustand), nên ô JSON và bảng màu luôn đồng bộ; lưu bằng nút "Lưu" chung (giữ `expectedVersion`). Màu được chuẩn hoá về dạng schema nhận (`#rgba` → `#rrggbbaa`, bỏ alpha `ff`).
- Kiểm tra: typecheck, oxlint sạch; vitest web 23 pass. Trên trình duyệt chỉ kiểm `ColorField` qua trang tạm (đã xoá) vì editor thật cần IAM + API + Postgres. Thêm cấu hình `web-dev-7010` vào `.claude/launch.json`.
- Dở dang: token nhập tay; template chưa trả `themeTokens` cho FE (`templateSchema` chưa có capabilities).
- Lưu ý: cùng lúc có phiên khác đang sửa `slots`, `packages/storage`, trang Assets — phần này không đụng các file đó.

### 2026-12-02 — Cài thư viện editor: kéo thả, di chuyển, chọn màu
- Làm: `apps/web` thêm `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2, `react-moveable` 0.56.0, `react-colorful` 5.8.2 (ghim chính xác, qua supply-chain policy của pnpm). Typecheck với React 19 sạch (kiểm bằng file import tạm, đã xoá). Ghi lý do ở ADR 0003.
- Dở dang: chưa dùng trong UI; manifest chưa có trường vị trí (xem việc tiếp theo 6).

### 2026-12-02 — Sửa test 8 template chạy được trên Node 20
- Nguyên nhân: test template dùng `node --test` với file `.ts` và import đuôi `.ts` (cần Node ≥22 strip types); repo ghim Node 20.19.5 nên lỗi `ERR_UNKNOWN_FILE_EXTENSION`.
- Làm: script `test` của 8 template đổi thành `node --import tsx --test …`; thêm devDependency `tsx@4.20.6`; cập nhật `pnpm-lock.yaml` và `package-lock.json` từng template (chạy độc lập bằng npm). Không sửa file test nào.
- Kết quả: 8/8 template pass (177 test). Khi nâng Node ≥22.18 có thể bỏ `--import tsx`.

### 2026-12-02 — PoC asset detector, đề xuất AI image, tạo file tiến độ
- Làm: thêm `packages/asset-detector` (tầng tĩnh: quy ước thư mục + tham chiếu code; tầng runtime: Playwright đọc DOM/toạ độ). Chạy trên t030: 118 file, đặt đúng 100% asset theo section, manifest nháp 108 slot qua validate. Kết quả ở `packages/asset-detector/out/t030-giang-ho-ky-ngo/`.
- Làm: viết `docs/architecture/asset-detection.md`, `docs/architecture/ai-image-generation.md`; thêm `.claude/launch.json` (chạy t030 ở cổng 4030).
- Quyết định: toạ độ dọc chỉ là fallback; nguồn chính là quy ước thư mục + tham chiếu code (lý do trong `asset-detection.md` mục 1).
- Làm: tạo `docs/PROGRESS.md` (file này) và `CLAUDE.md` ở gốc trỏ tới nó.
- Dở dang: detector mới chạy 1/8 template; AI image chưa có code; test template và worker đang fail (xem mục 3).

### 2026-12-01 — Dựng base platform (Phase 0–6)
- Làm: monorepo `apps/{api,worker,web}`, `packages/{contracts,manifest,db,config}`, `templates/example-template`, `infra/compose`; migration Prisma đầu tiên `20261201040930_init`; tài liệu `docs/architecture/overview.md`, `auth.md`, `docs/api/README.md`, ADR 0001–0003.
- Quyết định: Node 20.19.5 (lệch KIEN_TRUC ưu tiên Node 26 — chưa ghi lý do, ADR 0001); auth BFF qua VLIVE IAM, catalog `project`/`repository` với vai trò `viewer/editor/admin` (ADR 0002); Prisma + Zod + oxlint + Vitest + SSE (ADR 0003).
- Dở dang: preview/deploy là driver `noop`; chưa có `packages/sdk`, `infra/docker`, `infra/proxy`, OpenTelemetry exporter, phiên trên Redis, phân quyền theo project.

### 2026-11-19 — Chuẩn hoá 8 site template
- Làm: 8 thư mục `templates/t0xx-*` (t018, t022, t023, t025, t029, t030, t031, t037), mỗi site có `README.md`, `AGENTS.md`, `docs/NAMING.md`, `docs/ASSET-MAP.md`; quy chuẩn chung `templates/STANDARD.md` (route, `data-page/section/block/element`, asset, SDK/mock API).
- Lưu ý: `templates/README.md` nhắc `_sources/` (bản clone gốc để đối chiếu) nhưng thư mục này không có trong repo.
