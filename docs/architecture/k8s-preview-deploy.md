# Preview và deploy website clone trên Kubernetes

Trạng thái: **Đề xuất** (2026-12-02), chưa có code. Quyết định tóm tắt: [ADR 0006](../decisions/0006-k8s-preview-deploy.md).
Phạm vi: Phase 7 (Preview MVP) và Phase 8 (Deployment MVP) của KIEN_TRUC mục 20, chạy trên môi trường thật là Kubernetes. Bản Docker cho máy dev vẫn giữ.

Quy ước đánh dấu:

- **[ĐÃ KIỂM]**: đọc trực tiếp trong code hoặc cấu hình của repo, có đường dẫn.
- **[GIẢ ĐỊNH]**: chưa có bằng chứng, cần người dùng hoặc đội vận hành xác nhận (danh sách ở mục 12).
- **[ƯỚC LƯỢNG]**: con số thời gian hoặc tài nguyên chưa đo, phải đo lại ở lộ trình bước 1.

---

## 0. Tóm tắt khuyến nghị

1. **Preview hai tầng (cộng một tầng sẵn có).**
   - Tầng 0, đã có: bridge sửa trực tiếp đổi DOM trong iframe, tức thì, chỉ người đang sửa thấy.
   - Tầng 1, **overlay** (mới): ảnh, màu `theme.colors` và `styles.customCss` được phủ lúc chạy bởi **preview gateway**. Gateway đọc bản overlay theo version manifest từ MinIO. Re-preview mất **2–4 giây**, không build, không đụng K8s.
   - Tầng 2, **base image**: build một lần theo `buildKey = hash(template SHA, cấu hình builder, env build)` từ source gốc (không `apply`). Chỉ build lại khi đổi gameId, env, metadata nhúng lúc build, commit template hoặc bố cục. Mất **1,5–4 phút** khi cache ấm.
2. **Một preview gateway dùng chung** (Node, của nền tảng) đứng sau một wildcard host `*.preview.<domain>`. Gateway làm bốn việc: chọn upstream theo host, phủ ảnh và CSS, chèn `/__wp/bridge.js`, nới `frame-ancestors`. Pod preview không có credential nào, không có Ingress riêng, không có cert riêng.
3. **URL preview ổn định theo project-phiên**: `https://p-<hostToken>.preview.<domain>`, trong đó `hostToken` là chuỗi ngẫu nhiên 128 bit. Revision (version manifest đang hiển thị) đổi bên trong, iframe chỉ tải lại.
4. **Build trong K8s bằng BuildKit rootless**, chạy dạng Job trong namespace `wp-build`, không dùng Docker socket. Cache layer đẩy lên registry, cache npm dùng cache mount. Dockerfile chuẩn do nền tảng giữ. Image gắn tag theo nội dung và luôn được tham chiếu bằng digest.
5. **Worker gọi K8s API trực tiếp** (`@kubernetes/client-node`, server-side apply) bằng ServiceAccount có Role giới hạn theo từng namespace. **Không dùng GitOps cho preview** vì preview sinh và xoá liên tục. Production cũng apply trực tiếp ở bản đầu; GitOps (Argo CD hoặc Flux) là lựa chọn nếu đội vận hành yêu cầu (câu hỏi mở).
6. **Deploy thật** theo thứ tự: build release image (`apply` manifest đã duyệt, env production) -> smoke test -> commit source đã tuỳ biến lên GitLab -> apply Deployment ở `wp-sites` -> health check -> `SUCCEEDED`. Rollback tạo deployment mới trỏ tới digest cũ, không build lại.
7. **Chi phí lúc không ai xem**: không dùng scale-to-zero tự động (Knative, KEDA HTTP). Phiên không có heartbeat từ editor sau 30 phút thì worker hạ `replicas: 0` (trạng thái `SLEEPING`). Mở lại editor thì đánh thức trong 5–15 giây. Quá 24 giờ thì xoá hẳn.
8. **Bảo mật**: namespace `wp-preview` và `wp-sites` theo PodSecurity `restricted`; `wp-build` theo `baseline` (BuildKit rootless cần), đặt trên node pool riêng. NetworkPolicy mặc định chặn hết. Pod site không có Secret và không có token SA. Bridge chỉ do gateway chèn, image production không bao giờ chứa bridge.

**Lệch KIEN_TRUC cần người dùng chấp nhận:** mục 0 ("Không triển khai Kubernetes ở MVP") và 19.7. Lý do lệch: môi trường thật đã chọn là K8s [GIẢ ĐỊNH: cluster có sẵn]. Cách giữ tinh thần hai mục đó: K8s chỉ là driver phía sau `PreviewRuntime`/`DeployTarget`; máy dev vẫn dùng driver `noop` hoặc `docker`; core domain không biết K8s. Xem ADR 0006.

---

## 1. Hiện trạng liên quan (đã kiểm trong code)

| Điểm | Hiện trạng | Nguồn |
|---|---|---|
| Boundary preview | `PreviewRuntime.start({sessionId, projectId, manifestVersion, sourceCommitSha, buildEnv}) -> {runtimeId}`, `stop(runtimeId)`. Chỉ có driver `noop` | `apps/worker/src/infrastructure/runtime/preview-runtime.ts` [ĐÃ KIỂM] |
| Boundary deploy | `DeployTarget.build(...) -> {artifactRef}`, `release({projectId, artifactRef}) -> {targetRef, url}`. Chỉ có `noop` | `apps/worker/src/infrastructure/deploy/deploy-target.ts` [ĐÃ KIỂM] |
| Chọn driver | Gắn cứng trong `worker.module.ts`; chưa có env chọn driver | `apps/worker/src/worker.module.ts` [ĐÃ KIỂM] |
| URL preview | `p-<sessionId>.<PREVIEW_BASE_DOMAIN>`, mỗi phiên một host | `preview.processor.ts` `previewUrl()` [ĐÃ KIỂM] |
| Vòng đời phiên | `QUEUED -> BUILDING -> READY -> STOPPED / EXPIRED / FAILED` (CHECK trong migration). TTL `PREVIEW_DEFAULT_TTL_SECONDS` (mặc định 3600), worker quét theo timer | migration `20261202090000_postgres_queue`, `cleanup.processor.ts` [ĐÃ KIỂM] |
| Chống trùng job | `jobs_active_project_type_key` áp cho `clone`/`analyze`/`deploy`; `preview` có index riêng `jobs_active_preview_key` (một job preview QUEUED/RUNNING/RETRYING mỗi project, migration `20261202130000_preview_job_dedupe`, 2026-12-02). Bấm trùng: 409 `PREVIEW_IN_PROGRESS` kèm job/phiên đang chạy, không tạo phiên mới | migration trên, `preview.service.ts` [ĐÃ KIỂM] |
| Deploy | `deployments`: `QUEUED -> BUILDING -> DEPLOYING -> SUCCEEDED / FAILED / ROLLED_BACK`. Mỗi project một deployment đang chạy (khoá dòng project). Rollback dùng lại `artifactRef` | `deployments.service.ts`, `deploy.processor.ts` [ĐÃ KIỂM] |
| Env build | `templateBuildEnv`: có gameId thì `NEXT_PUBLIC_API_MODE=real`, `HUB_API_URL`, `GAMEHUBID`, `NEXT_PUBLIC_SDK_ENV`, `APP_URL`; không có thì `mock`. Deploy chưa có `APP_URL` (TODO Phase 8) | `infrastructure/template-env.ts` [ĐÃ KIỂM] |
| Adapter `apply` | Ghi bytes ảnh thay vào **đúng đường dẫn gốc** `public/<slot.file>`. Ghi màu thành `:root { --color-<token>: … }` cộng `customCss`, ở khối cuối file theme CSS (không thuộc `@layer`) | `packages/standard-template-adapter/src/adapter.ts` [ĐÃ KIỂM] |
| Bridge | `injectBridge` chèn `<script type="module" src="/__wp/bridge.js?parent=…">` trước `</head>`; `allowFraming` bỏ `X-Frame-Options`, đặt `frame-ancestors`. Đang chỉ dùng trong `dev-proxy.ts` | `packages/live-edit-bridge/src/inject.ts` [ĐÃ KIỂM] |
| Template t029/t030 | Next 16.4.6, `cacheComponents: true`, `next.config.ts` đưa `GAMEHUBID`/`APP_URL`/`HUB_API_URL` vào `env` (nhúng lúc build). Dùng **npm** (`package-lock.json`), không phải pnpm. Không có Dockerfile, không `output: "standalone"`, không dùng `next/image`. Có file `.env` commit sẵn giá trị mặc định công khai | `templates/t0{29,30}-*/next.config.ts`, `package.json` [ĐÃ KIỂM] |
| Ảnh trong template | Tham chiếu bằng đường dẫn tuyệt đối `/assets/images/...` trong `src=` và trong `bg-[url(...)]` của Tailwind | `t030 src/components/**` [ĐÃ KIỂM] |
| Font | `next/font/google` (Roboto) tải font **lúc build**, nên pod build cần egress tới Google Fonts | `t030 src/app/layout.tsx` [ĐÃ KIỂM] |
| Gọi Hub/ranking | Qua SDK `src/lib/vtvlive-sdk/http-client.ts` (`fetch`). Có 19 file `"use client"`, nên phần lớn lời gọi đi **từ trình duyệt**. Chưa loại trừ được việc server component cũng gọi | t030 [ĐÃ KIỂM một phần; còn lại GIẢ ĐỊNH] |
| Metadata | `metadata` của layout dùng `SITE_URL` (từ `APP_URL`) và `PAGE_META`, đều nhúng lúc build. Adapter v1 chưa áp dụng `manifest.metadata` | `layout.tsx`, ADR 0004 [ĐÃ KIỂM] |

Hệ quả quan trọng nhất: **`apply` chỉ thay file cùng đường dẫn và thêm biến CSS ở `:root`**. Vì vậy một proxy trả ảnh thay theo đường dẫn và chèn một stylesheet cùng nội dung cho ra **cùng kết quả hiển thị** với source đã `apply`, mà không phải build lại. Đây là cơ sở của tầng 1.

---

## 2. Re-preview nhanh: so sánh phương án

### 2.1 Thay đổi nào bắt buộc build lại

| Thay đổi | Nhúng lúc build? | Tầng xử lý |
|---|---|---|
| Ảnh/icon/video thay ở slot (kể cả nhóm đã gộp) | Không: file trong `public/`, phục vụ theo đường dẫn | Overlay (1) |
| `theme.colors` | Không: biến CSS `--color-*` ở `:root`, có thể đè lúc chạy | Overlay (1) |
| `styles.customCss` (đã qua CSS policy) | Không | Overlay (1) |
| `gameId` (`GAMEHUBID`) | **Có**: `next.config.ts` `env`, `Number(process.env.GAMEHUBID \|\| 36)` | Build (2) |
| `HUB_API_URL`, `NEXT_PUBLIC_API_MODE`, `NEXT_PUBLIC_SDK_ENV`, `NEXT_PUBLIC_*` khác | **Có** | Build (2) |
| `APP_URL` (canonical, `og:url`, `metadataBase`) | **Có** | Build (2). Preview dùng URL preview nên release luôn phải build riêng |
| `manifest.metadata` (title, description, ogImage) khi adapter hỗ trợ | **Có** (Metadata API của Next, prerender) | Build (2). Có thể phủ tạm bằng cách viết lại `<title>`/`<meta>` ở gateway, nhưng không làm ở bản đầu |
| `theme.fontFamily` | **Có** (`next/font` sinh CSS lúc build) | Build (2), adapter v1 chưa hỗ trợ |
| Commit template (`sourceCommitSha`), phiên bản builder/Node | **Có** | Build (2) |
| Bố cục, vị trí asset (manifest v2, react-moveable), nội dung `content` | Tuỳ cách adapter cài. Nếu sinh code hoặc JSON import thì **có** | Build (2). Có thể overlay nếu adapter xuất được CSS |
| Nội dung Hub (bài viết, slide, config, ranking) | Không: lấy lúc chạy | Không cần gì. Sửa trong CMS |

Quy tắc chung: adapter khai báo phần nào của manifest **phủ được lúc chạy** (`overlayPlan`) và phần nào **là đầu vào build** (`buildInputs`). Worker tính `buildKey` từ `buildInputs`. `buildKey` đổi thì sang tầng 2, giữ nguyên thì chỉ tầng 1 (mục 5.4).

### 2.2 Bảng so sánh

| Tiêu chí | (a) Build lại toàn bộ mỗi lần | (b) Base image + overlay lúc chạy | (c) `next dev` / pod dev đồng bộ file |
|---|---|---|---|
| Đổi ảnh/màu | 2–5 phút [ƯỚC LƯỢNG] | **2–4 giây** | 1–3 giây (HMR) |
| Đổi gameId/env | 2–5 phút | 1,5–4 phút (build base mới, cache ấm) | 10–30 giây (khởi động lại dev server) |
| Giống production | Giống hệt | Giống, nhờ cùng ngữ nghĩa với `apply` (mục 1); cần test đối chiếu | **Kém**: chế độ dev, không prerender/`cacheComponents` như prod, có overlay lỗi dev, hiệu năng khác |
| Tài nguyên mỗi phiên | Pod prod nhỏ (~256 MiB); mỗi lần bấm là một build (CPU 2–4 core trong vài phút) | Pod prod nhỏ; build hiếm | Pod dev lớn (1–2 GiB RAM, CPU cao lúc compile), image chứa devDependencies |
| Image/registry | Mỗi lần bấm một image, registry phình nhanh | Một base image dùng chung cho mọi phiên cùng `buildKey` (cùng template + game) | Không cần image theo phiên, nhưng cần image dev lớn |
| Bảo mật | Tốt (readOnly, non-root) | Tốt; pod không có credential, overlay do gateway làm | **Kém**: cần FS ghi được, cần đưa file vào pod (`pods/exec` hoặc credential MinIO trong pod chạy code không tin cậy) |
| Độ phức tạp | Thấp nhất | Trung bình: thêm gateway, overlay plan trong adapter | Trung bình–cao: đồng bộ file, giữ dev server sống, HMR WebSocket qua proxy |
| Chống bấm trùng | Bắt buộc huỷ build cũ | Overlay ghi đè rẻ, không cần huỷ | Ghi file đè là xong |

### 2.3 Khuyến nghị: (b), hai tầng

- **Loại (a)**: một lần đổi ảnh mất vài phút, không đạt mục tiêu "dưới một phút", tốn build và registry. (a) vẫn được dùng đúng một chỗ: **build release** ở bước 7 (mục 6).
- **Loại (c)**: không đại diện cho artifact sẽ deploy (KIEN_TRUC 10.3 yêu cầu bản preview trước deploy phải build theo production mode); hở bảo mật; tốn RAM. Ưu điểm đổi gameId nhanh không đáng, vì gameId hiếm khi đổi.
- **Chọn (b)**: tầng 1 phục vụ 95% thao tác của editor (ảnh, màu); tầng 2 chỉ khi đổi thứ nhúng lúc build. Tầng 0 (bridge, đã có) giữ vai trò phản hồi tức thì khi đang kéo thả. Re-preview tầng 1 là "bản thật" do server phục vụ, chia sẻ link cho người khác xem được.

### 2.4 Cơ chế overlay

```mermaid
flowchart LR
  B[Trình duyệt<br/>iframe p-TOKEN.preview] -->|HTTPS| GW[preview-gateway<br/>ns wp-preview-gw]
  GW -->|đọc pointer + overlay JSON, stream ảnh| S3[(MinIO/S3<br/>preview-overlays/, assets)]
  GW -->|HTTP nội bộ, path không khớp overlay| SVC[Service pv-SESSION<br/>ns wp-preview]
  SVC --> POD[Pod next start<br/>base image theo buildKey]
  W[worker] -->|ghi overlay rN + pointer| S3
  W -->|SSA Deployment/Service, Job build| K8S[(K8s API)]
```

Worker ghi hai loại object:

- `preview-overlays/<sessionId>/r<revision>.json`: bất biến, giữ lịch sử.
- `preview-overlays/hosts/<hostToken>.json`: pointer, ghi đè mỗi lần đổi revision. Nội dung gồm cả upstream để gateway không phải đọc DB.

```json
{
  "v": 1,
  "sessionId": "0193…",
  "revision": 7,
  "manifestVersion": 12,
  "upstream": "http://pv-0193abcd.wp-preview.svc.cluster.local:3000",
  "editorOrigin": "https://studio.example.vn",
  "files": {
    "/assets/images/home/bg-hero.webp": { "key": "projects/…/assets/…", "mime": "image/webp", "etag": "sha256:…" }
  },
  "cssKey": "preview-overlays/0193…/r7.css"
}
```

Gateway xử lý mỗi request như sau:

1. Lấy `hostToken` từ Host. Không có pointer thì trả 404, không phân biệt "không tồn tại" và "hết hạn".
2. Path có trong `files` thì stream object từ MinIO với `Content-Type` theo `mime`, `Cache-Control: no-cache`, `ETag` = `etag`. Path `/_next/image?url=<file>` cũng khớp, phòng template sau này dùng `next/image`. Chỉ phục vụ key nằm trong pointer, không bao giờ đọc key tuỳ ý.
3. `/__wp/overlay.css?r=<revision>` trả CSS overlay: `:root{--color-*}` cộng `customCss`, cùng hàm sinh với `apply`. Nên tách `customizationCss` của adapter ra dùng chung.
4. `/__wp/bridge.js`, `/__wp/protocol.js`: file cố định của `@wp/live-edit-bridge`.
5. Các path còn lại proxy sang `upstream`. Với HTML (`text/html`), gateway:
   - xin upstream bản không nén;
   - chèn `<link rel="stylesheet" href="/__wp/overlay.css?r=N" data-wp-overlay>` và `injectBridge(...)` trước `</head>`;
   - áp `allowFraming(headers, editorOrigin)`;
   - đặt `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`;
   - nén lại khi gửi về trình duyệt.

   Dùng `<link>` thay vì `<style>` inline để không vướng CSP `style-src`, đúng lý do bridge không dùng script inline (`live-edit.md` mục 2).
6. Pointer được cache trong bộ nhớ gateway khoảng 1 giây (kiểm `ETag` của object). Re-preview vì vậy có hiệu lực trong ≤ 1 giây sau khi worker ghi.

Thứ tự CSS: stylesheet overlay nằm sau CSS của Next và không thuộc `@layer`, nên thắng biến `@theme` (vốn nằm trong layer) đúng như khối `apply` ghi vào file theme. Cần test đối chiếu (lộ trình bước 3).

Điều hướng phía client của Next (RSC) không tải lại `<head>`, nên `<link>` và bridge chèn ở lần tải đầu vẫn còn. Hiện dev proxy cũng dựa vào hành vi này [ĐÃ KIỂM trên dev proxy với t029/t030, `live-edit.md` mục 7].

**Vì sao một gateway chung thay vì sidecar trong từng pod preview:**

- Pod preview không cần credential MinIO hay quyền nào khác. Code template là code không tin cậy (KIEN_TRUC 10.4).
- Chỉ một wildcard route, một wildcard cert; worker không phải tạo Ingress hay Certificate cho mỗi phiên.
- Đổi gateway (vá bridge, CSP) không phải build lại base image.
- Nhược điểm: gateway là điểm hỏng chung. Chấp nhận được ở quy mô này: chạy 2 replica, gateway không trạng thái.

Gateway là một app mới trong monorepo (`apps/preview-gateway`). Nó thuộc execution plane: chính là "reverse proxy" ở KIEN_TRUC 3 và 10.5, mục 4 gọi là `infra/proxy`. Không phải microservice nghiệp vụ, không đọc Postgres, không gọi API.

---

## 3. Vòng đời một lần bấm "Re-preview"

### 3.1 Trình tự

```mermaid
sequenceDiagram
  autonumber
  participant FE as Editor (web)
  participant API as API
  participant DB as Postgres (jobs, preview_sessions)
  participant W as Worker
  participant S3 as MinIO
  participant K as K8s API
  participant GW as preview-gateway
  participant IF as iframe (p-TOKEN.preview)

  FE->>API: POST /projects/:id/preview-sessions/:sid/refresh {manifestVersion}
  API->>API: kiểm quyền project:preview (IAM)
  API->>DB: TX: khoá project; gộp vào job preview đang chờ hoặc tạo job mới
  API-->>FE: 202 {jobId, previewSessionId}
  DB-->>W: NOTIFY wp_jobs (đánh thức), worker nhận job (SKIP LOCKED)
  W->>DB: đọc manifest vN, project.gameId, session
  W->>W: adapter.buildInputs -> buildKey; adapter.overlayPlan -> files + css
  alt buildKey giống base đang chạy (tầng 1)
    W->>S3: ghi rN.json, rN.css, pointer hosts/TOKEN.json
    W->>DB: appliedManifestVersion = N (chỉ khi N lớn hơn), status READY
    W->>DB: NOTIFY wp_events preview.updated {revision, manifestVersion}
  else buildKey khác (tầng 2)
    W->>DB: status UPDATING, enqueue preview_build (gộp nếu cùng buildKey)
    W->>S3: vẫn ghi overlay rN (áp ngay lên base cũ; chữ "đang build lại" trên FE)
    Note over W,K: preview_build: image có sẵn theo buildKey? bỏ qua build : Job BuildKit
    W->>K: SSA Deployment pv-SID (image@digest mới), chờ rollout Ready
    W->>S3: pointer.upstream giữ nguyên tên Service, revision+1
    W->>DB: buildKey, imageRef, READY; NOTIFY preview.updated {rebuilt: true}
  end
  API-->>FE: SSE preview.updated
  FE->>IF: postMessage {type: reload, revision} (bridge gọi location.reload(), giữ trang đang xem)
  IF->>GW: GET trang hiện tại
  GW->>S3: pointer (cache ≤1s) + overlay
  GW-->>IF: HTML đã chèn overlay.css?r=N + bridge
```

Bridge nhận lệnh `reload` để giữ nguyên trang con đang xem trong site. Iframe khác origin nên editor không đọc được `location`. Phương án dự phòng (bridge cũ hoặc chưa sẵn sàng): đặt lại `src` của iframe. Thêm message `reload` vào protocol thì tăng `LIVE_EDIT_VERSION`.

### 3.2 Chống bấm trùng

Hiện tại (từ 2026-12-02, trước Phase 7): mỗi project tối đa **một** job `preview` đang hoạt động (index `jobs_active_preview_key`); bấm trùng trả 409 `PREVIEW_IN_PROGRESS` kèm job/phiên đang chạy, FE báo "Preview đang chạy" và theo dõi bản đó (`docs/api/README.md`). Index tách riêng khỏi `jobs_active_project_type_key` để bước 7 chỉ cần thay nó bằng `jobs_pending_preview_key` dưới đây. Đề xuất cho Phase 7:

| Loại job | Quy tắc | Cách cài |
|---|---|---|
| `preview` (overlay, nhanh) | **Gộp, bản mới nhất thắng.** Mỗi project tối đa 1 job đang chờ và 1 job đang chạy. Bấm khi đã có job chờ thì cập nhật `payload.manifestVersion = max(cũ, mới)` và trả lại `jobId` cũ (202). Bấm khi job đang chạy thì tạo job chờ | Partial unique index mới `jobs_pending_preview_key ON jobs(project_id) WHERE job_type='preview' AND status IN ('QUEUED','RETRYING')`. API cập nhật trong transaction có khoá dòng project, như `DeploymentsService.enqueue` |
| `preview_build` (base image, chậm) | **Theo `buildKey`.** Đang có build cùng `buildKey` thì gắn vào, không tạo mới. Khác `buildKey` thì job đang chờ bị huỷ (`CANCELED`) và thay bằng job mới. Job đang chạy với `buildKey` cũ: xoá K8s Job build rồi đánh dấu `SUPERSEDED`, vì kết quả build cũ không còn ai cần | Thêm `preview_build` vào `jobs_job_type_check` và vào `jobs_active_project_type_key`. Bảng `image_builds` có unique `build_key` (mục 7.2) để gộp build giữa các project cùng template + game |
| Ghi overlay | Idempotent và đơn điệu: `UPDATE … SET applied_manifest_version = N WHERE applied_manifest_version < N`. Pointer chỉ ghi khi revision mới lớn hơn revision trong pointer hiện tại | Worker |

FE: nút "Re-preview" chuyển sang trạng thái "Đang cập nhật…" nhưng **không khoá**, vì bấm thêm là gộp. Badge hiển thị `v12 (đang hiển thị) / v13 (đang áp)`.

### 3.3 Gắn với version manifest, URL ổn định

- **Một phiên preview cho mỗi project đang sửa.** `POST /preview` khi project đã có phiên `READY/UPDATING/SLEEPING` thì trả phiên đó (đánh thức nếu ngủ), không tạo phiên mới. Nhờ vậy iframe giữ một URL.
- URL: `https://p-<hostToken>.preview.<domain>`. `hostToken` dài 22 ký tự base32 (128 bit), sinh khi tạo phiên. KIEN_TRUC 10.5 dùng `p-{sessionId}`; đổi sang token vì `sessionId` là UUIDv7, lộ thời điểm tạo và đoán được phần nào (mục 8.5).
- Mỗi lần re-preview tăng `revision`. Response HTML có header `X-WP-Preview-Revision: 7` và `X-WP-Manifest-Version: 12` để FE và người kiểm biết đang xem bản nào.
- **Revision cố định để chia sẻ** (tuỳ chọn, sau): `https://r7--p-<hostToken>.preview.<domain>`. Gateway đọc `r7.json` bất biến thay cho pointer. Chỉ dùng khi cần gửi đúng một bản cho người duyệt.
- Release candidate (bước 7) **không dùng** URL này. Release image được smoke test riêng (mục 6).

### 3.4 TTL, dọn dẹp, chi phí khi không ai xem

| Mốc | Mặc định | Hành động |
|---|---|---|
| Heartbeat | Editor gọi `POST …/preview-sessions/:sid/heartbeat` mỗi 60 giây khi tab đang mở (`visibilitychange`) | API cập nhật `last_seen_at` |
| Ngủ | `PREVIEW_IDLE_SECONDS=1800` không có heartbeat | Worker đặt `replicas: 0` (giữ Deployment, Service, overlay), trạng thái `SLEEPING`. Gateway trả trang "Preview đang ngủ, mở lại editor để đánh thức" (HTTP 503 + `Retry-After`) |
| Đánh thức | Mở editor, hoặc `POST /preview` | Job `preview` kiểu `wake`: `replicas: 1`, chờ Ready. 5–15 giây nếu image đã có trên node [ƯỚC LƯỢNG] |
| Hết hạn cứng | `PREVIEW_HARD_TTL_SECONDS=86400` kể từ lần dùng cuối | Xoá Deployment và Service, xoá pointer (giữ `rN.json` cho lịch sử), trạng thái `EXPIRED`. Lần sau tạo phiên mới (base image vẫn còn trong registry nên 15–45 giây) |
| Dừng tay | `DELETE …/preview-sessions/:sid` (đã có) | Như hết hạn, trạng thái `STOPPED`. Đổi `hostToken` để link cũ chết hẳn |

Có cần scale về 0 tự động theo request (Knative, KEDA HTTP add-on) không? **Không.** Với dưới 10 site mỗi tháng, số phiên đồng thời chỉ khoảng 1–5. Mỗi pod `next start` chừng 150–300 MiB RAM [ƯỚC LƯỢNG], nên cả cụm preview lúc đông nhất cũng dưới 2 GiB. Ngủ theo heartbeat đủ tiết kiệm mà không thêm thành phần nào. Dùng `ResourceQuota` của `wp-preview` làm trần cứng (mục 4.4).

Dọn image: base image không có phiên nào dùng trong 14 ngày thì xoá (job dọn registry hằng tuần, hoặc retention policy của Harbor/GitLab). Cache build giữ theo template.

---

## 4. Tài nguyên Kubernetes

### 4.1 Namespace

| Namespace | Chứa | PodSecurity | Ghi chú |
|---|---|---|---|
| `wp-system` | api, web, worker, preview-gateway | `restricted` | Gateway có thể tách sang `wp-preview-gw` nếu muốn NetworkPolicy chặt hơn |
| `wp-preview` | Deployment + Service `pv-<id>` của từng phiên | `restricted` | Không Ingress. Chỉ nhận traffic từ gateway |
| `wp-build` | Job build (BuildKit rootless) | `baseline` | Node pool riêng có taint `wp-build=true:NoSchedule`. Chỉ có Secret push registry |
| `wp-sites` | Deployment + Service + HTTPRoute/Ingress của site production | `restricted` | Không Secret ứng dụng (mục 8.6) |

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: wp-preview
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: latest
---
apiVersion: v1
kind: Namespace
metadata:
  name: wp-build
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
```

### 4.2 Pod preview (worker sinh ra, server-side apply)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pv-0193abcd            # 8 ký tự đầu sessionId, đủ duy nhất ở quy mô này; nhãn mang id đầy đủ
  namespace: wp-preview
  labels: { app.kubernetes.io/managed-by: wp-worker, wp/session-id: "0193abcd-…", wp/project-id: "…", wp/kind: preview }
  annotations: { wp/build-key: "sha256:…", wp/manifest-version: "12" }
spec:
  replicas: 1
  revisionHistoryLimit: 1
  selector: { matchLabels: { wp/session-id: "0193abcd-…" } }
  template:
    metadata: { labels: { wp/session-id: "0193abcd-…", wp/kind: preview } }
    spec:
      automountServiceAccountToken: false
      enableServiceLinks: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        fsGroup: 10001
        seccompProfile: { type: RuntimeDefault }
      imagePullSecrets: [{ name: wp-registry-pull }]
      containers:
        - name: site
          image: registry.example.vn/wp/base/t030@sha256:…   # luôn theo digest
          env:
            - { name: PORT, value: "3000" }
            - { name: HOSTNAME, value: "0.0.0.0" }
            - { name: NEXT_TELEMETRY_DISABLED, value: "1" }
          ports: [{ name: http, containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /, port: http }, periodSeconds: 2, failureThreshold: 30 }
          livenessProbe: { httpGet: { path: /, port: http }, initialDelaySeconds: 20, periodSeconds: 20 }
          resources:
            requests: { cpu: 50m, memory: 192Mi, ephemeral-storage: 64Mi }
            limits: { cpu: "1", memory: 512Mi, ephemeral-storage: 512Mi }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: [ALL] }
          volumeMounts:
            - { name: next-cache, mountPath: /app/.next/cache }
            - { name: tmp, mountPath: /tmp }
      volumes:
        - { name: next-cache, emptyDir: { sizeLimit: 256Mi } }
        - { name: tmp, emptyDir: { sizeLimit: 64Mi } }
---
apiVersion: v1
kind: Service
metadata: { name: pv-0193abcd, namespace: wp-preview, labels: { wp/session-id: "0193abcd-…" } }
spec:
  selector: { wp/session-id: "0193abcd-…" }
  ports: [{ name: http, port: 3000, targetPort: http }]
```

`readOnlyRootFilesystem`: `next start` ghi vào `.next/cache` (cache của `cacheComponents`/ISR), nên mount `emptyDir` ở đó. Cần kiểm Next 16 không ghi chỗ nào khác (lộ trình bước 1).

### 4.3 Wildcard route, DNS, TLS

- DNS: `*.preview.<domain>` (A/CNAME) trỏ về load balancer của gateway/ingress controller [GIẢ ĐỊNH domain].
- TLS: cert-manager, `Certificate` wildcard `*.preview.<domain>` **bắt buộc DNS-01**. Wildcard không xin được qua HTTP-01, nên cần quyền API của nhà cung cấp DNS.
- Controller: khuyến nghị **Gateway API** (`Gateway` + `HTTPRoute`) nếu cluster có bản cài (Envoy Gateway, Cilium, NGINX Gateway Fabric, Traefik, Istio…). Dự án ingress-nginx của cộng đồng đã ngừng phát triển (thông báo cuối 2025, hết bảo trì khoảng 3/2026 [CẦN KIỂM lại khi chọn]). Nếu cluster đang dùng Ingress với một controller còn bảo trì thì dùng `Ingress` tương đương, không bắt buộc đổi.

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata: { name: preview-wildcard, namespace: wp-system }
spec:
  secretName: preview-wildcard-tls
  dnsNames: ["*.preview.example.vn"]
  issuerRef: { kind: ClusterIssuer, name: letsencrypt-dns01 }   # hoặc CA nội bộ
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: wp-public, namespace: wp-system }
spec:
  gatewayClassName: <theo cluster>
  listeners:
    - name: preview
      hostname: "*.preview.example.vn"
      port: 443
      protocol: HTTPS
      tls: { certificateRefs: [{ name: preview-wildcard-tls }] }
      allowedRoutes: { namespaces: { from: Same } }
    - name: sites
      port: 443
      protocol: HTTPS
      tls: { certificateRefs: [{ name: sites-default-tls }] }  # cert từng domain gắn thêm qua listener/ListenerSet hoặc Ingress, xem mục 6.3
      allowedRoutes: { namespaces: { from: Selector, selector: { matchLabels: { kubernetes.io/metadata.name: wp-sites } } } }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: preview-gateway, namespace: wp-system }
spec:
  parentRefs: [{ name: wp-public, sectionName: preview }]
  hostnames: ["*.preview.example.vn"]
  rules: [{ backendRefs: [{ name: preview-gateway, port: 8080 }] }]
```

Gateway (app) tạo **0 tài nguyên mỗi phiên** ở tầng route. Worker chỉ tạo Deployment và Service.

### 4.4 Giới hạn cả namespace

```yaml
apiVersion: v1
kind: ResourceQuota
metadata: { name: wp-preview-quota, namespace: wp-preview }
spec:
  hard: { pods: "12", requests.cpu: "2", requests.memory: 4Gi, limits.memory: 8Gi, services: "12" }
---
apiVersion: v1
kind: LimitRange
metadata: { name: defaults, namespace: wp-preview }
spec:
  limits:
    - type: Container
      default: { cpu: "1", memory: 512Mi }
      defaultRequest: { cpu: 50m, memory: 192Mi }
```

`wp-build` có quota riêng: tối đa 2 build chạy đồng thời. Worker còn tự giới hạn bằng `BUILD_CONCURRENCY`.

### 4.5 NetworkPolicy

```yaml
# wp-preview: mặc định chặn mọi chiều
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny, namespace: wp-preview }
spec: { podSelector: {}, policyTypes: [Ingress, Egress] }
---
# chỉ gateway được gọi vào pod preview
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: from-gateway, namespace: wp-preview }
spec:
  podSelector: { matchLabels: { wp/kind: preview } }
  policyTypes: [Ingress]
  ingress:
    - from:
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: wp-system } }
          podSelector: { matchLabels: { app.kubernetes.io/name: preview-gateway } }
      ports: [{ port: 3000 }]
---
# egress: chỉ DNS. Có SSR gọi Hub thì mở thêm (xem dưới)
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: dns-only, namespace: wp-preview }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }, podSelector: { matchLabels: { k8s-app: kube-dns } } }]
      ports: [{ port: 53, protocol: UDP }, { port: 53, protocol: TCP }]
```

**Egress tới Hub, ranking, SDK.** Ở t030, lời gọi Hub/ranking chủ yếu đi từ **trình duyệt** qua SDK [ĐÃ KIỂM một phần, mục 1]. Nếu đúng với mọi template, pod site và pod preview **không cần egress ra Internet**: chặn hết, chỉ mở DNS. Nếu có server component gọi Hub lúc render, NetworkPolicy chuẩn chỉ lọc theo IP/CIDR, mà Hub/CDN đổi IP. Có hai cách:

- CNI hỗ trợ lọc theo FQDN (Cilium `toFQDNs`), cho phép `vplay.vn`, `game-services-api.vplay.vn`, `dev-game-services-api.vplay.vn`.
- Egress HTTP proxy có allowlist (Squid/Envoy) trong cluster, pod đặt `HTTPS_PROXY`.

Câu hỏi mở về CNI ở mục 12. Luôn chặn metadata endpoint của cloud (`169.254.169.254/32`), dải pod và service nội bộ, Postgres, MinIO.

`wp-build` egress: npm registry (khuyến nghị mirror nội bộ Nexus/Verdaccio để có danh sách cho phép cố định và build nhanh), `fonts.googleapis.com` và `fonts.gstatic.com` (do `next/font/google` tải lúc build [ĐÃ KIỂM]), registry image, MinIO (chỉ để tải build context qua URL presigned). Không cần Postgres, API hay Hub.

Gateway egress: MinIO, `wp-preview:3000`. Ingress của gateway: chỉ từ controller.

### 4.6 Worker gọi K8s: RBAC trực tiếp hay GitOps

| | Worker gọi K8s API trực tiếp (`@kubernetes/client-node`) | GitOps (Argo CD / Flux) |
|---|---|---|
| Preview (sinh và xoá liên tục, cần trong vài giây) | **Phù hợp**: SSA rồi watch rollout, biết Ready ngay | Không phù hợp: mỗi phiên một commit, chậm (chu kỳ sync), lịch sử Git rác |
| Production | Đơn giản: một đường điều khiển, DB là nguồn sự thật (`deployments`), rollback = apply digest cũ | Có drift detection, audit qua Git, đội vận hành quen |
| Phụ thuộc | Chỉ API server | Cần Argo/Flux, repo env, credential ghi repo |

Khuyến nghị: **trực tiếp cho cả hai ở bản đầu**. Driver `k8s` của `DeployTarget` viết sao cho sau này thay bằng driver `gitops` (commit `image@digest` vào repo env) mà không đổi processor. Nếu đội vận hành đã chuẩn hoá Argo CD cho mọi workload production, chọn `gitops` cho `wp-sites` ngay từ đầu (câu hỏi mở).

RBAC tối thiểu cho worker (`wp-system/wp-worker`). Không có `secrets`, `pods/exec`, `roles` hay quyền ở mức cluster:

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: wp-worker, namespace: wp-preview }
rules:
  - apiGroups: [apps]
    resources: [deployments, deployments/scale]
    verbs: [get, list, watch, create, patch, delete]
  - apiGroups: [""]
    resources: [services]
    verbs: [get, list, create, patch, delete]
  - apiGroups: [""]
    resources: [pods, pods/log, events]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: wp-worker, namespace: wp-preview }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: Role, name: wp-worker }
subjects: [{ kind: ServiceAccount, name: wp-worker, namespace: wp-system }]
# wp-build: batch/jobs [create, get, list, watch, delete], pods + pods/log [get, list, watch]
# wp-sites: như wp-preview, cộng gateway.networking.k8s.io/httproutes (hoặc networking.k8s.io/ingresses)
#           và cert-manager.io/certificates [create, get, patch, delete]
```

Phòng thủ thêm: một `ValidatingAdmissionPolicy` (hoặc Kyverno nếu có) ở `wp-preview` và `wp-sites` từ chối Pod thiếu `runAsNonRoot`, `readOnlyRootFilesystem`, `automountServiceAccountToken: false`, hoặc có image không thuộc `registry.example.vn/wp/`. Lỗi code worker vì vậy không tạo được pod lỏng.

---

## 5. Build trong K8s không dùng Docker socket

### 5.1 Chọn builder

| | **BuildKit rootless** (khuyến nghị) | Kaniko | Buildah |
|---|---|---|---|
| Trạng thái | Moby, phát triển tích cực | Bản gốc của Google đã lưu trữ (archived, 2025); còn fork của bên thứ ba [CẦN KIỂM] | Red Hat, ổn |
| Cache | Tốt nhất: `--export-cache type=registry,mode=max`, cache mount (`RUN --mount=type=cache`) cho `~/.npm` | Cache layer qua `--cache-repo`; không có cache mount | Có, kém linh hoạt hơn |
| Quyền pod | Không root; cần user namespace. Thường phải `seccomp`/`AppArmor` `Unconfined` hoặc `--oci-worker-no-process-sandbox`, nên `wp-build` là `baseline`/`privileged` tuỳ kernel [CẦN KIỂM trên cluster] | Chạy **root** trong container (không privileged), nên trái `restricted` | Rootless cũng cần user namespace, tương tự BuildKit |
| Dockerfile hiện đại (heredoc, `--mount`) | Đầy đủ | Một phần | Đa số |

Chạy BuildKit **daemonless** trong một K8s Job mỗi lần build (`buildctl-daemonless.sh`). Không giữ `buildkitd` thường trực vì build hiếm và không phải giữ cert mTLS. Đổi lại mất 2–5 giây khởi động.

### 5.2 Build context không cần credential trong pod build

1. Worker (code nền tảng, tin cậy) fetch đúng commit SHA (`git fetch --depth 1 origin <sha>`, không chạy hook hay script) vào thư mục tạm. Thêm method mới `fetchSnapshot` vào `GitProvider`. Nếu là release, chạy `adapter.apply` (chỉ ghi file) ở bước này.
2. Worker chép `Dockerfile` chuẩn của nền tảng (`infra/docker/next-template.Dockerfile`, không lấy từ repo template) cùng `.dockerignore` vào context, nén `tar.zst`, đẩy lên `build-contexts/<buildId>.tar.zst`, rồi ký **URL presigned GET hạn 15 phút**.
3. Job build: `initContainer` tải và giải nén context vào `emptyDir`, sau đó `buildctl` build và push. Pod build chỉ có Secret **push registry** (dạng docker config, mount read-only), không có credential MinIO hay Git.
4. Worker watch Job, đọc log (cắt còn 1 MiB) lưu vào `build-logs/<buildId>.log`, lấy digest từ `--metadata-file` (log có dòng định dạng cố định). Xoá Job (`ttlSecondsAfterFinished: 600`).

### 5.3 Dockerfile chuẩn (rút gọn)

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim@sha256:… AS build     # ghim digest; bản Node theo ADR 0001 và yêu cầu Next 16
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,sharing=locked npm ci --no-audit --no-fund
COPY . .
# Env build truyền qua --build-arg (không phải secret): NEXT_PUBLIC_API_MODE, NEXT_PUBLIC_SDK_ENV, HUB_API_URL, GAMEHUBID, APP_URL
ARG NEXT_PUBLIC_API_MODE NEXT_PUBLIC_SDK_ENV HUB_API_URL GAMEHUBID APP_URL
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim@sha256:… AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=10001:10001 /app/package.json /app/next.config.ts ./
COPY --from=build --chown=10001:10001 /app/node_modules ./node_modules
COPY --from=build --chown=10001:10001 /app/.next ./.next
COPY --from=build --chown=10001:10001 /app/public ./public
USER 10001
CMD ["node_modules/.bin/next", "start"]
```

Ghi chú:

- Env truyền bằng process env **đè** giá trị trong `.env` commit sẵn của template (Next ưu tiên env của tiến trình) [GIẢ ĐỊNH theo hành vi chuẩn của Next, kiểm ở bước 1]. `.dockerignore` loại `.env.local`, `.next`, `node_modules`, `.git`.
- Nếu `STANDARD.md` bổ sung `output: "standalone"` cho template, image runtime nhỏ đi nhiều (~100 MB thay vì ~400 MB [ƯỚC LƯỢNG]). Thêm `standalone` là sửa **template của mình**, không phải source khách, nhưng vẫn phải đổi đồng loạt 8 template. Đề xuất làm ở bước 1, trong lúc chờ thì dùng Dockerfile như trên.
- Lệnh lấy từ `buildCommand`/`startCommand` của definition (`packages/standard-template-adapter`). Dockerfile chuẩn chỉ hỗ trợ `framework: next` + npm. Template khác loại thì `NonRetryableJobError('BUILDER_UNSUPPORTED')`.

### 5.4 Cache và tag

| Cache | Cách | Trúng khi |
|---|---|---|
| Layer `npm ci` | Layer phụ thuộc `package-lock.json`; export cache `type=registry,ref=<reg>/wp/cache/<adapterKey>,mode=max` (thêm `image-manifest=true,oci-mediatypes=true` nếu registry là GitLab [CẦN KIỂM]) | Cùng template, khác game hay env: bỏ qua `npm ci` |
| Thư mục npm | `RUN --mount=type=cache,target=/root/.npm` | Chỉ trong cùng pod. Daemonless nên hầu như không giữ được, layer cache mới là chính. Muốn giữ thì dùng PVC cache, không cần ở quy mô này |
| `.next/cache` (cache build của Next) | Không giữ ở bản đầu | Có thể thêm cache mount + PVC nếu `next build` chậm |
| Image hoàn chỉnh | Tag theo nội dung: tra registry `<reg>/wp/base/<adapterKey>:<buildKey[0:24]>` trước khi build; có rồi thì **không build** | Hai project cùng template + gameId + env chung một base |

Tên image:

- Base preview: `<reg>/wp/base/<adapterKey>:<buildKey24>`.
- Release: `<reg>/wp/sites/<siteSlug>:<releaseKey24>`, với `releaseKey = hash(buildKey + manifest đã duyệt + APP_URL + adapterVersion)`.

Mọi chỗ lưu và apply đều dùng `@sha256:<digest>` (`deployments.artifact_ref`). Tag chỉ để tra cứu và dedupe.

`buildKey = sha256(canonicalJSON({ adapterKey, sourceRepo, sourceCommitSha, builderVersion /* hash Dockerfile chuẩn + digest image node */, buildEnv /* đã sort, không secret */, buildInputs /* phần manifest nhúng lúc build, rỗng ở adapter v1 */ }))`.

### 5.5 Registry

| | GitLab Container Registry | Harbor |
|---|---|---|
| Có sẵn | Có nếu GitLab self-managed đã bật registry [GIẢ ĐỊNH] | Phải cài và vận hành thêm |
| Quét lỗ hổng | Có ở bản trả phí / qua CI | Trivy tích hợp, chặn pull image có CVE nặng |
| Retention, robot account | Cleanup policy theo project; deploy token | Retention policy linh hoạt, robot account theo project |
| Cache BuildKit dạng registry | Được, cần `image-manifest=true` [CẦN KIỂM] | Được |

Khuyến nghị: **dùng registry đang có**, ưu tiên GitLab Registry vì bước 8 đã dùng GitLab. Chỉ dựng Harbor khi đội vận hành cần quét và chặn CVE tập trung. Tài khoản:

- push: chỉ ở `wp-build`;
- pull: `imagePullSecret` ở `wp-preview` và `wp-sites`, chỉ đọc nhánh `wp/`.

---

## 6. Deploy thật (bước 6–8 của luồng)

### 6.1 Bước 6: metadata và thông tin deploy

FE có bước "Thông tin deploy": domain, (sau này) metadata, cấu hình tài nguyên theo gói (`small` mặc định). Lưu vào bảng `site_targets`, một dòng mỗi project (mục 7.2). API kiểm:

- domain hợp lệ, chưa thuộc project khác;
- nằm trong danh sách hậu tố được phép (`SITE_ALLOWED_DOMAIN_SUFFIXES`, ví dụ `.vplay.vn`) [GIẢ ĐỊNH].

Nhập domain chưa tạo deployment.

### 6.2 Trình tự release

```mermaid
flowchart TD
  A[POST /deployments manifestVersion đã duyệt] --> B{Kiểm quyền project:deploy<br/>IAM không cache + Hub kiểm lại quyền game}
  B -->|ok| C[deployments QUEUED<br/>chụp target_config_json]
  C --> D[BUILDING: fetch SHA, apply manifest vN,<br/>env production, BuildKit -> image@digest]
  D --> E[VERIFYING_BUILD: chạy image trong wp-build,<br/>GET / và vài route chuẩn trả 200, không lỗi Hub mặc định]
  E --> F[COMMITTING: push source đã apply lên GitLab<br/>sites/slug, kèm .wp/release.json]
  F --> G[DEPLOYING: SSA Deployment site-slug image@digest<br/>+ Service + route + Certificate]
  G --> H[VERIFYING: rollout Ready + GET https://domain/ 200]
  H --> I[SUCCEEDED, projects.current_deployment_id = id,<br/>deployment cũ giữ nguyên bản ghi]
  D & E & F -->|lỗi| X[FAILED: site cũ vẫn chạy, không đụng wp-sites]
  G & H -->|lỗi| R[FAILED + tự quay về digest của current_deployment<br/>nếu rollout đã đổi pod]
```

Vì sao build trước rồi mới commit (đúng luồng đã chốt):

- Không có commit rác trên GitLab cho bản build lỗi.
- Image đã chứa đúng bytes của source được commit. `.wp/release.json` ghi `sourceCommitSha` (template), `manifestVersion`, `adapterVersion`, `imageDigest`, `deploymentId`.

Idempotent khi retry:

- Commit message có `deploymentId`. Nhánh `main` của repo site đã có `.wp/release.json` với `deploymentId` này thì bỏ qua bước commit.
- SSA idempotent sẵn.

**GitLab:**

- Mỗi site một project `sites/<slug>` trong một group riêng [GIẢ ĐỊNH].
- Worker push bằng token kiểu `env:GITLAB_TOKEN` (cùng mẫu `credentialRef` của `GitCliProvider`), là group access token quyền `write_repository` chỉ trên group đó.
- Repo này là bản bàn giao và lưu vết. Nó **không** phải nguồn build của nền tảng, vì nền tảng build từ template SHA + manifest.
- Nếu sau này chọn GitOps cho production thì repo env (khác repo source) nhận commit `image@digest` ở bước G.

### 6.3 Tài nguyên production (wp-sites)

- Deployment `site-<slug>`:
  - `replicas: 2`, `PodDisruptionBudget minAvailable: 1`;
  - securityContext như mục 4.2;
  - `resources` theo gói: `small` request 100m/256Mi, limit 1/512Mi [ƯỚC LƯỢNG];
  - `strategy: RollingUpdate maxUnavailable: 0`.
- Service + `HTTPRoute` (hoặc `Ingress`) theo `hostnames: [<domain>]`.
- TLS:
  - domain riêng dùng `Certificate` HTTP-01 (DNS của domain phải trỏ về LB trước, nên FE hiện hướng dẫn CNAME và nút "Kiểm DNS");
  - nếu mọi site nằm dưới một hậu tố do mình quản lý DNS thì dùng một wildcard DNS-01, đơn giản hơn.
- **Không có preview gateway**, không có bridge, không nới `frame-ancestors`. Site phục vụ thẳng từ image.

Env production (nhúng lúc build qua `templateBuildEnv`, bổ sung `APP_URL`):

| Biến | Giá trị |
|---|---|
| `NEXT_PUBLIC_API_MODE` | `real` (project phải có gameId mới cho deploy; không có thì 409 `GAME_REQUIRED`) |
| `HUB_API_URL` | `SITE_HUB_API_URL` (prod `https://vplay.vn/website-api`) |
| `GAMEHUBID` | `projects.game_id`, kiểm lại quyền Hub ngay trước build (`hub-integration.md`) |
| `APP_URL` | `https://<site_targets.domain>` |
| `NEXT_PUBLIC_SDK_ENV` | `prod` (`SITE_SDK_ENV`) |

Runtime của pod chỉ cần `PORT`, `HOSTNAME`, `NODE_ENV`.

### 6.4 State machine `deployments` và rollback

Trạng thái đề xuất (thêm 4 trạng thái vào CHECK hiện có; giữ `ROLLED_BACK` cho dữ liệu cũ, không dùng cho bản ghi mới):

```text
QUEUED -> BUILDING -> VERIFYING_BUILD -> COMMITTING -> DEPLOYING -> VERIFYING -> SUCCEEDED
   \________ bất kỳ bước nào lỗi ________________________________________/-> FAILED
SUCCEEDED -(một deployment khác thành công sau đó)-> SUPERSEDED   (thay cho ý nghĩa mơ hồ của ROLLED_BACK)
```

- Rollback (đã có API):
  - tạo deployment mới với `artifact_ref` = digest cũ và `rollback_of` = id đích;
  - bỏ qua `BUILDING`, `VERIFYING_BUILD`, `COMMITTING` (commit tuỳ chọn: ghi `.wp/release.json` trỏ bản cũ để repo khớp với site đang chạy; khuyến nghị **có**);
  - thời gian: khoảng 30–60 giây [ƯỚC LƯỢNG].
- Giữ release image của **5 deployment thành công gần nhất** mỗi site cộng bản đang chạy; retention registry không được xoá các digest này.
- Hệ quả đã biết, ghi sẵn trong `template-env.ts`: rollback giữ gameId và domain của bản cũ. Domain đổi sau đó thì rollback về bản build với `APP_URL` cũ, nên FE cảnh báo khi `target_config` khác.

---

## 7. Thay đổi trong code nền tảng (thiết kế, chưa cài)

### 7.1 Worker

| Thành phần | Thay đổi |
|---|---|
| `PreviewRuntime` | Đổi interface theo vòng đời mới, vẫn **không biết K8s**: `ensureBase({sessionId, buildKey, imageRef}) -> {runtimeId}`, `sleep(runtimeId)`, `wake(runtimeId)`, `stop(runtimeId)`, `status(runtimeId)`. Driver: `noop` (giữ), `docker` (dev), `k8s` |
| `ImageBuilder` (mới) | `build({buildKey, contextUrl, buildArgs, imageName}) -> {imageRef, digest, logKey}`, `exists(imageName, tag)`. Driver `noop`, `docker-buildx` (dev), `k8s-buildkit` |
| `PreviewOverlayPublisher` (mới) | Ghi `rN.json`, `rN.css`, pointer lên MinIO. Không phụ thuộc driver: dùng chung cho docker và k8s |
| `DeployTarget` | Giữ `build` và `release`, thêm `verify({targetRef, url})`, `currentRef(projectId)`. Driver `k8s` (SSA vào `wp-sites`), sau này có thể `gitops` |
| `GitProvider` | Thêm `fetchSnapshot({remoteUrl, sha, dir})` và `pushSnapshot({project, dir, message, branch})` (GitLab) |
| Adapter (`@wp/manifest` `TemplateAdapter`, ADR 0004) | Thêm `overlayPlan(manifest) -> {files: {path, objectKey, mimeType}[], css}` và `buildInputs(manifest) -> JSON`. Adapter chung `t0xx` cài bằng chính `def.slots[k].file` và hàm `customizationCss` đang có, nên overlay và `apply` dùng chung một nguồn. Core không biết cấu trúc template (KIEN_TRUC 0) |
| Processor | `preview` (tạo phiên, overlay, wake), `preview_build` (base image + rollout), `deploy` (pipeline mục 6.2), `cleanup` (sweep: idle -> `sleep`, hard TTL -> `stop`, dọn build context hơn 1 ngày) |
| `JobPoller` | `LISTEN wp_jobs` để nhận job ngay; API gửi `NOTIFY wp_jobs` sau khi enqueue. Bỏ được tới 1 giây chờ poll. Poll vẫn giữ làm dự phòng |
| `worker.module.ts` | Chọn driver theo env (`PREVIEW_RUNTIME_DRIVER`, `IMAGE_BUILDER_DRIVER`, `DEPLOY_TARGET_DRIVER`) |

### 7.2 Dữ liệu (migration mới, Prisma + SQL cho CHECK/index)

```text
preview_sessions
  + host_token            text unique not null       -- 128 bit ngẫu nhiên; đổi khi STOPPED
  + revision              int not null default 0
  + applied_manifest_version int null                -- manifest_version giữ ý nghĩa "lần yêu cầu gần nhất"
  + build_key             text null
  + image_build_id        uuid null -> image_builds
  + runtime_driver        text null                  -- noop | docker | k8s
  + last_seen_at          timestamptz null           -- heartbeat
  + hard_expires_at       timestamptz null
  status CHECK thêm: 'UPDATING', 'SLEEPING'
  partial unique: một phiên "sống" mỗi project
    (project_id) WHERE status IN ('QUEUED','BUILDING','READY','UPDATING','SLEEPING')

image_builds (mới)
  id, build_key text unique, kind ('preview_base' | 'release'), template_id, project_id null,
  source_commit_sha, builder_version, image_repo, image_tag, image_digest null,
  status ('QUEUED','RUNNING','SUCCEEDED','FAILED','SUPERSEDED'),
  log_object_key null, error_code null, created_at, started_at, finished_at

deployments
  + release_key, image_build_id -> image_builds
  + rollback_of uuid null -> deployments
  + target_config_json jsonb  -- ảnh chụp site_targets lúc tạo (domain, gói tài nguyên)
  + gitlab_commit_sha text null
  + verified_at timestamptz null
  status CHECK thêm: 'VERIFYING_BUILD','COMMITTING','VERIFYING','SUPERSEDED'
  (artifact_ref = image@sha256:…; target_ref = k8s:wp-sites/site-<slug>)

site_targets (mới)
  project_id pk, domain unique, slug unique, resource_profile, gitlab_project_path null,
  updated_by, updated_at

projects
  + current_deployment_id uuid null -> deployments

jobs
  job_type CHECK thêm 'preview_build'
  jobs_active_project_type_key: thêm 'preview_build'
  index mới jobs_pending_preview_key (mục 3.2)
```

Không lưu secret trong các bảng này. Token GitLab, credential registry và MinIO nằm trong K8s Secret, được tham chiếu bằng tên.

### 7.3 Env mới

| Thành phần | Biến | Ghi chú |
|---|---|---|
| worker | `PREVIEW_RUNTIME_DRIVER` (`noop`\|`docker`\|`k8s`), `IMAGE_BUILDER_DRIVER`, `DEPLOY_TARGET_DRIVER` | Mặc định `noop` |
| worker | `K8S_PREVIEW_NAMESPACE=wp-preview`, `K8S_BUILD_NAMESPACE=wp-build`, `K8S_SITES_NAMESPACE=wp-sites` | Chạy trong cluster thì dùng token SA của pod; ngoài cluster thì `KUBECONFIG` |
| worker | `IMAGE_REGISTRY`, `IMAGE_PULL_SECRET_NAME`, `BUILDER_IMAGE` (ghim digest), `BUILD_TIMEOUT_SECONDS=900`, `BUILD_CONCURRENCY=1` | |
| worker | `PREVIEW_IDLE_SECONDS=1800`, `PREVIEW_HARD_TTL_SECONDS=86400`, `PREVIEW_OVERLAY_PREFIX=preview-overlays/` | `PREVIEW_DEFAULT_TTL_SECONDS` hiện có được thay bằng cặp idle/hard |
| worker | `EDITOR_ORIGIN` | Ghi vào pointer cho `frame-ancestors` và `?parent=` |
| worker | `GITLAB_URL`, `GITLAB_SITES_GROUP`, `GITLAB_TOKEN_REF=env:GITLAB_TOKEN` | Token nằm trong Secret, không vào log |
| worker | `SITE_INGRESS_MODE` (`gateway-api`\|`ingress`), `SITE_GATEWAY_REF`, `SITE_CERT_ISSUER`, `SITE_DEFAULT_PROFILE=small` | |
| gateway | `PREVIEW_BASE_DOMAIN`, `OBJECT_STORAGE_*` (tài khoản **chỉ đọc**, giới hạn prefix `preview-overlays/` và `projects/*/assets/`), `POINTER_CACHE_MS=1000` | |
| api | `SITE_ALLOWED_DOMAIN_SUFFIXES`, `PREVIEW_HEARTBEAT_SECONDS=60` | |
| web | Bỏ phụ thuộc `NEXT_PUBLIC_LIVE_EDIT_URLS` ở production: URL lấy từ `preview_sessions.preview_url` | Dev vẫn dùng dev proxy |

### 7.4 API và FE

API (mọi endpoint kiểm quyền trước khi enqueue; worker không nhận token người dùng):

| Endpoint | Quyền | Việc |
|---|---|---|
| `POST /projects/:id/preview` (đã có) | `project:preview` | Trả phiên sống nếu có (đánh thức nếu `SLEEPING`); không thì tạo mới |
| `POST /projects/:id/preview-sessions/:sid/refresh` `{manifestVersion}` | `project:preview` | Re-preview: gộp job (mục 3.2), trả 202 `{jobId}` |
| `POST /projects/:id/preview-sessions/:sid/heartbeat` | `project:view` | Cập nhật `last_seen_at`; trả `{status, revision, appliedManifestVersion}` |
| `GET /projects/:id/preview-sessions/:sid` (đã có) | `project:view` | Thêm `revision`, `appliedManifestVersion`, `buildKey` rút gọn, `mode` lần cập nhật cuối |
| `PUT /projects/:id/site-target` | `project:deploy` | Bước 6 |
| `POST /projects/:id/deployments` (đã có) | `project:deploy` | Thêm kiểm: có `site_targets`, có `gameId`, Hub kiểm lại quyền, manifest đã lưu |
| `GET /projects/:id/deployments/:did/log` | `project:view` | Log build (từ MinIO, cắt bớt) |

Sự kiện mới (`packages/contracts/src/events.ts`): `preview.updating {mode: overlay|rebuild}`, `preview.updated {revision, manifestVersion, rebuilt}`, `preview.sleeping`, `preview.build.progress {phase}`, `deployment.phase {status}`.

FE (`preview-panel.tsx`, màn Sửa trực tiếp):

- Nút **Re-preview** (cùng phím tắt). Tuỳ chọn **tự re-preview sau mỗi lần lưu manifest**, debounce 2 giây. Tầng 1 rẻ nên có thể bật mặc định.
- Badge trạng thái: `Đang hiển thị v12` / `Đang áp v13…` / `Đang build lại (đổi game) ~2 phút` / `Đang ngủ, bấm để đánh thức`.
- Nhận `preview.updated` thì gửi `reload` cho bridge. Mất SSE thì đọc lại REST (heartbeat trả `revision`).
- Iframe dùng `previewUrl` của phiên, sandbox như hiện tại (`allow-scripts allow-same-origin`).

---

## 8. Bảo mật

### 8.1 Pod

- PodSecurity `restricted` ở `wp-preview` và `wp-sites`:
  - `runAsNonRoot`, UID 10001;
  - `seccompProfile: RuntimeDefault`, drop ALL capabilities, `allowPrivilegeEscalation: false`;
  - `readOnlyRootFilesystem` với `emptyDir` có `sizeLimit` cho `.next/cache` và `/tmp`.
- `automountServiceAccountToken: false`, `enableServiceLinks: false` trên mọi pod template và pod build. SA `default` của các namespace này không có RoleBinding nào.
- `resources` requests/limits kể cả `ephemeral-storage`, cộng `ResourceQuota` và `LimitRange` (mục 4.4). Job build có `activeDeadlineSeconds` (= `BUILD_TIMEOUT_SECONDS`) và `backoffLimit: 0`; retry do bảng `jobs` quyết định.

### 8.2 Cô lập build

`npm ci` và `next build` là chạy code không tin cậy (KIEN_TRUC 10.4). Biện pháp:

- Namespace riêng `wp-build`, node pool riêng có taint/toleration. Pod build không chạy chung node với API, DB hay site production.
- Mỗi build một Pod mới, `emptyDir` riêng, xoá sau khi xong.
- Chỉ mount Secret push registry. Không credential MinIO (context đi qua URL presigned), không token Git (worker fetch hộ), không token SA.
- NetworkPolicy egress chỉ: DNS, mirror npm, Google Fonts, registry, MinIO (cổng S3). Chặn metadata cloud, dải pod nội bộ, Postgres.
- `wp-build` là `baseline` (chưa đạt `restricted` vì user namespace của BuildKit). Bù lại bằng node pool riêng. Nếu kernel cho phép rootless chạy với seccomp mặc định thì nâng lên `restricted` [CẦN KIỂM].

### 8.3 Bridge chỉ có ở preview

- Bridge và `allowFraming` chỉ có trong **preview-gateway**. Dockerfile chuẩn và `apply` không thêm gì liên quan.
- Kiểm tự động khi release: smoke test (`VERIFYING_BUILD`) GET `/` và kiểm HTML **không** chứa `data-wp-live-edit` hay `/__wp/`, header không nới `frame-ancestors`. Có thì FAILED.
- Production route đi thẳng tới Service của site, không qua gateway.

### 8.4 Gateway

- Chỉ phục vụ object có trong pointer, không nhận object key từ request.
- Đặt `X-Robots-Tag: noindex`.
- Chặn method khác `GET/HEAD` tới upstream ở bản đầu. Template là site tĩnh + SDK phía trình duyệt; cần POST thì mở sau [GIẢ ĐỊNH].
- Không chuyển `Cookie`/`Authorization` của dashboard (khác origin nên vốn không có).
- Giới hạn kích thước HTML chèn script (ví dụ 5 MiB). Lớn hơn thì chuyển nguyên, không chèn.
- Rate limit theo IP.

### 8.5 Preview cần đăng nhập hay chỉ link khó đoán

| Cách | Ưu | Nhược |
|---|---|---|
| **Link khó đoán** (`hostToken` 128 bit), `noindex`, đổi token khi dừng, hết hạn 24 giờ không dùng | Đơn giản; chia sẻ được cho người duyệt không có tài khoản; iframe không vướng cookie bên thứ ba | Ai có link đều xem được tới khi hết hạn |
| Vé ngắn hạn: API ký JWT 10 phút, iframe mở `/__wp/auth?t=…`, gateway đặt cookie `Partitioned; SameSite=None; Secure` (CHIPS) | Chỉ người đã đăng nhập editor xem được | Cookie trong iframe khác site phụ thuộc chính sách trình duyệt (Safari chặn mạnh); chia sẻ cho người ngoài khó; thêm logic ký vé |

Khuyến nghị: **link khó đoán ở bản đầu**. Nội dung là site marketing sắp công bố, độ nhạy thấp, và quy trình cần gửi link cho người duyệt. Thêm vé ngắn hạn nếu người dùng yêu cầu (câu hỏi mở). Dù chọn cách nào, preview không bao giờ dùng chung cookie hay origin với dashboard (KIEN_TRUC 14.4).

### 8.6 Secret

- Danh sách: token GitLab, credential push/pull registry, credential MinIO (worker đầy đủ, gateway chỉ đọc), `DATABASE_URL`, secret IAM của API.
- Nơi lưu: K8s Secret. Khuyến nghị **External Secrets Operator** nếu công ty có Vault hoặc secret manager của cloud [GIẢ ĐỊNH]; nếu không thì Sealed Secrets/SOPS để giữ manifest trong Git. Không có trong DB, manifest, log, build arg.
- Build arg chỉ chứa giá trị công khai (bảng 6.3). Nếu sau này template cần secret lúc build, dùng `RUN --mount=type=secret`, không dùng `ARG`.
- Pod site và pod preview **không có Secret nào** ngoài `imagePullSecret`.

### 8.7 Hub/SDK và CORS

Trình duyệt gọi Hub CMS, ranking và SDK VTVLive từ origin của site. Preview chạy ở `p-*.preview.<domain>`, nên nếu Hub, ranking hoặc SDK (client id `NEXT_PUBLIC_SDK_CLIENT_ID`) giới hạn origin (CORS, allowlist domain) thì preview sẽ không có dữ liệu thật. Cần Hub thêm `*.preview.<domain>` vào allowlist, và mỗi domain production khi deploy [GIẢ ĐỊNH, câu hỏi mở]. CSP `connect-src` của site (nếu có) cũng phải cho phép các host này.

---

## 9. Thời gian ước tính theo loại thay đổi

| Thay đổi | Đường đi | Thời gian [ƯỚC LƯỢNG] |
|---|---|---|
| Kéo thả ảnh trong Sửa trực tiếp | Tầng 0 (bridge, DOM) | Tức thì |
| Ảnh, nhóm ảnh, màu, custom CSS -> Re-preview | Tầng 1: API -> job (LISTEN, < 0,2 s) -> worker ghi overlay (0,2–0,5 s) -> SSE -> iframe reload (1–2 s) | **2–4 giây** (khoảng 3–5 giây nếu chưa có `LISTEN wp_jobs`) |
| Mở lại editor khi phiên ngủ | `replicas 0 -> 1`, image đã có trên node | 5–15 giây |
| Phiên mới, base image đã có trong registry | Tạo Deployment, kéo image (~150–400 MB), Ready | 15–45 giây |
| Đổi gameId / env / commit template, cache npm trúng | Build base (`next build`) + push + rollout | 1,5–4 phút |
| Như trên, cache nguội (template mới, đổi `package-lock`) | `npm ci` + build | 4–8 phút |
| Deploy production (release) | Build + smoke + commit + rollout + verify | 3–7 phút |
| Rollback | Apply digest cũ + verify | 30–60 giây |

Các số phải đo ở lộ trình bước 1 với t029/t030 trên node thật.

---

## 10. Lộ trình

Mỗi bước nhỏ, có tiêu chí xong; bước 1–3 không cần cluster.

| # | Việc | Xong khi |
|---|---|---|
| 0 | Người dùng trả lời câu hỏi mở (mục 12); ADR 0006 chuyển Accepted | ADR Accepted; có tên cluster, registry, domain preview, ingress/gateway controller, CNI |
| 1 | Dockerfile chuẩn `infra/docker/next-template.Dockerfile` + `.dockerignore`. Build t029, t030 bằng `docker buildx` trên máy; chạy với `readOnlyRootFilesystem` (`docker run --read-only --tmpfs …`), non-root. Đo thời gian và kích thước. Quyết `output: "standalone"` | Hai image chạy, `GET /` 200, env thật (`GAMEHUBID`) có hiệu lực, có bảng số đo |
| 2 | `overlayPlan`/`buildInputs` trong `@wp/manifest` + adapter chung; tách `customizationCss` dùng chung. Test: với cùng manifest, file overlay = file `apply` ghi ra, CSS overlay = khối `apply` | Unit test qua cho 8 template |
| 3 | `apps/preview-gateway` (Node, dùng `injectBridge`/`allowFraming`), `PreviewOverlayPublisher`, migration `preview_sessions`, endpoint `refresh` và `heartbeat`, sự kiện, protocol `reload`. Chạy local: gateway -> `next start` của image bước 1 | Trên máy dev: đổi ảnh/màu, bấm Re-preview, iframe đổi trong < 5 giây. **Test đối chiếu**: chụp ảnh màn hình overlay và image đã `apply` trùng khớp ở 3 viewport |
| 4 | Chuẩn bị cluster (đội vận hành): namespace + PSS, node pool build, NetworkPolicy, ResourceQuota, wildcard DNS + cert DNS-01, Gateway/route tới gateway, registry + pull/push secret, SA `wp-worker` + Role, External Secrets | `kubectl auth can-i` của `wp-worker` đúng như bảng 4.6 (và **không** đọc được secrets); pod thử ở `wp-preview` không ra được Internet, không gọi được Postgres |
| 5 | `ImageBuilder` driver `k8s-buildkit` + bảng `image_builds` + `fetchSnapshot` + job `preview_build` | Build t030 trong cluster, push, có digest; build lần hai cùng `buildKey` bỏ qua; đổi gameId thì cache `npm ci` trúng |
| 6 | `PreviewRuntime` driver `k8s` (SSA Deployment/Service, watch Ready), gateway deploy trong cluster | Luồng đầy đủ trên cluster: tạo phiên, Re-preview tầng 1 < 5 giây, đổi gameId -> tầng 2 tự chạy, iframe tự tải lại |
| 7 | Sleep/wake/hard TTL, gộp job chống bấm trùng, retention image | Bấm 10 lần liên tiếp chỉ ra ≤ 2 job; phiên idle 30 phút về `replicas 0`, mở lại < 15 giây; 24 giờ thì xoá sạch tài nguyên K8s |
| 8 | Bước 6 luồng: `site_targets`, FE nhập domain; `deploy` build release + `VERIFYING_BUILD` (gồm kiểm không có bridge) | Release image có digest; smoke test chặn được image có `/__wp/` |
| 9 | `pushSnapshot` GitLab + `DeployTarget` driver `k8s` (`wp-sites`, route, Certificate) + verify + `current_deployment_id` + rollback | Deploy t030 lên domain thử, HTTPS hợp lệ; rollback về bản trước < 1 phút; deploy lỗi không làm site cũ gián đoạn |
| 10 | Vận hành: metrics (thời gian build, số phiên, re-preview p95), cảnh báo build lỗi, runbook, cập nhật `overview.md` và KIEN_TRUC lệch | Có dashboard và runbook; tài liệu khớp code |

---

## 11. Hạ tầng cần chuẩn bị và rủi ro

### 11.1 Hạ tầng

- Cluster K8s (phiên bản còn hỗ trợ). Node pool thường cho preview + site; node pool build (2–4 vCPU, 8 GiB, ổ nhanh) có taint.
- CNI có NetworkPolicy (tốt nhất là Cilium nếu cần lọc FQDN).
- Gateway API controller hoặc Ingress controller còn bảo trì; LoadBalancer.
- cert-manager + ClusterIssuer DNS-01 (cho wildcard preview) và HTTP-01 (domain site).
- DNS: `*.preview.<domain>`; quy trình trỏ domain production.
- Registry (GitLab Registry hoặc Harbor), retention policy.
- Mirror npm (Nexus/Verdaccio), khuyến nghị.
- MinIO/S3 production: bucket asset hiện có + prefix `preview-overlays/`, `build-contexts/`, `build-logs/` (lifecycle xoá `build-contexts` sau 1 ngày); tài khoản chỉ đọc cho gateway.
- GitLab group `sites/` + group access token.
- External Secrets (hoặc Sealed Secrets).
- Postgres production (đã có kế hoạch theo ADR 0005).
- Nơi chạy api/web/worker/gateway (`wp-system`).

### 11.2 Rủi ro

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Overlay lệch `apply` (template import ảnh qua `import` trong `src/`, ảnh nằm trong CSS đã băm, `next/image` tối ưu) | Preview khác bản deploy | Test đối chiếu ở bước 3; adapter chỉ khai báo slot nằm ở `public/` cho overlay; slot không overlay được thì gắn cờ "cần build" |
| BuildKit rootless không chạy với PSS/kernel của cluster | Không build được trong cluster | Kiểm sớm ở bước 4; phương án dự phòng: Kaniko (fork còn bảo trì) ở `wp-build` `baseline`, hoặc build qua GitLab CI runner K8s |
| Hub/SDK chặn CORS từ domain preview | Preview không có dữ liệu thật | Hỏi Hub sớm (mục 12); tạm thời preview hiển thị bằng chế độ `mock` |
| `next/font/google` cần Internet lúc build | Build lỗi nếu chặn egress | Mở egress Google Fonts cho `wp-build`, hoặc chuẩn hoá template sang `next/font/local` |
| Gateway là điểm hỏng chung | Mọi preview ngừng | 2 replica, PDB, không trạng thái; production không qua gateway |
| Worker có quyền tạo workload | Lỗi hoặc lộ worker tạo pod lỏng | Role theo namespace, không secrets/exec; admission policy chặn pod sai chuẩn và image ngoài registry |
| Lệch KIEN_TRUC mục 0/19.7 | Mâu thuẫn tài liệu | ADR 0006 ghi rõ; driver Docker/noop vẫn là mặc định dev |
| Image lớn (không standalone) | Kéo image chậm, phiên mới 30–45 giây | `output: "standalone"` ở template |
| Đồng hồ 24 giờ xoá phiên trong lúc người dùng nghỉ cuối tuần | Phải chờ 15–45 giây tạo lại | Chấp nhận; base image vẫn còn |

---

## 12. Câu hỏi mở cho người dùng

1. **Cluster**: dùng cluster nào (on-prem, cloud nào), phiên bản K8s, có sẵn node pool riêng cho build không? Nền tảng (api/web/worker) chạy trong cùng cluster hay nơi khác?
2. **Chấp nhận lệch KIEN_TRUC** mục 0 ("không K8s ở MVP") và 19.7 cho môi trường thật, trong khi dev vẫn Docker/noop?
3. **Registry**: GitLab Container Registry có bật không, hay đã có Harbor? Có yêu cầu quét CVE trước khi deploy?
4. **Domain**:
   - domain preview (ví dụ `*.preview.studio.vplay.vn`) và ai quản lý DNS (để cert-manager dùng DNS-01);
   - site production có luôn là subdomain của `vplay.vn` không, hay có domain riêng của khách?
5. **Ingress**: cluster đang dùng controller nào (Gateway API implementation, Traefik, NGINX…)? CNI là gì (có lọc theo FQDN được không)?
6. **GitLab**:
   - URL instance, group đặt repo `sites/<slug>`;
   - commit vào nhánh nào, có cần merge request/duyệt không;
   - repo GitLab là bản bàn giao hay sẽ có CI riêng chạy lại build?
7. **GitOps**: đội vận hành có bắt buộc Argo CD/Flux cho workload production không? Nếu có thì `wp-sites` đi GitOps, preview vẫn apply trực tiếp.
8. **Ai vận hành**: ai trực khi build hoặc deploy lỗi, ai cấp quyền namespace, ai giữ secret (Vault/External Secrets có sẵn không)?
9. **Preview**: link khó đoán có đủ, hay bắt buộc đăng nhập? Có cần gửi link preview cho người ngoài (không có tài khoản IAM) duyệt không?
10. **Hub/SDK**: Hub CMS, ranking API và SDK VTVLive (`NEXT_PUBLIC_SDK_CLIENT_ID`) có giới hạn origin không? Cần đăng ký thêm `*.preview.<domain>` và từng domain production ở đâu? Có server component nào gọi Hub lúc render không (ảnh hưởng NetworkPolicy)?
11. **Template**: đồng ý thêm `output: "standalone"` (và cân nhắc `next/font/local`) vào `templates/STANDARD.md` cho cả 8 template?
12. **Mirror npm**: công ty có Nexus/Artifactory/Verdaccio không?
13. **Số liệu**: có SLO cho site production (số replica, vùng, giờ cao điểm khi ra mắt game) để chọn gói tài nguyên và HPA không?
