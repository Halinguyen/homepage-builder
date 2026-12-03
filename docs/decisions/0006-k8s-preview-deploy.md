# ADR 0006 — Preview hai tầng (overlay + base image) và deploy trên Kubernetes

- Trạng thái: **Đề xuất** (2026-12-02). Chờ người dùng trả lời câu hỏi mở (`architecture/k8s-preview-deploy.md` mục 12).
- Chi tiết, YAML mẫu, lộ trình: [architecture/k8s-preview-deploy.md](../architecture/k8s-preview-deploy.md).
- Lệch khỏi KIEN_TRUC:
  - mục 0 ("Không triển khai Kubernetes ở MVP") và 19.7: chỉ ở môi trường thật; dev vẫn dùng driver `noop`/`docker`;
  - mục 10.5: host preview là `p-<hostToken>` ổn định theo phiên, không phải `p-<sessionId>`;
  - mục 6.1: thêm bảng `image_builds`, `site_targets`.

## Bối cảnh

- Phase 7 và 8 chưa làm: `PreviewRuntime` và `DeployTarget` chỉ có driver `noop`.
- Môi trường thật đã chọn là Kubernetes.
- Template `t0xx` là Next 16. `NEXT_PUBLIC_*`, `GAMEHUBID`, `HUB_API_URL` và `APP_URL` được nhúng lúc build (`next.config.ts`, `template-env.ts`).
- Người dùng cần bấm "Re-preview" và thấy thay đổi ảnh/màu trong vài giây đến dưới một phút. Một lần `next build` cộng push và rollout mất vài phút.
- Adapter chung (ADR 0004) `apply` chỉ làm hai việc:
  - ghi bytes ảnh thay vào **đúng đường dẫn gốc** `public/<file>`;
  - thêm biến `--color-*` cùng `customCss` ở `:root`, ngoài `@layer`.

  Cả hai việc này phủ lúc chạy được mà cho cùng kết quả hiển thị.
- Quy mô dưới 10 website mỗi tháng (ADR 0005), số phiên preview đồng thời khoảng 1–5.

## Quyết định

1. **Preview hai tầng**, chọn tự động theo `buildKey`:
   - **Overlay (tầng 1)**: ảnh, màu, custom CSS được một **preview gateway** dùng chung phủ lúc chạy. Worker ghi bản overlay theo version manifest lên MinIO; gateway đọc nó, trả ảnh thay theo đường dẫn, chèn `<link href="/__wp/overlay.css?r=N">` và bridge `/__wp/bridge.js`. Re-preview mất 2–4 giây, không build, không đụng K8s.
   - **Base image (tầng 2)**: build từ source gốc (không `apply`) theo `buildKey = hash(template SHA, builder, env build, phần manifest nhúng lúc build)`. Chỉ build lại khi đổi gameId, env, metadata/font nhúng lúc build, commit template hoặc bố cục. Image dùng chung giữa các phiên cùng khoá.
   - Adapter khai báo `overlayPlan(manifest)` và `buildInputs(manifest)`. Core không biết cấu trúc template.
2. **Gateway** là app của nền tảng (`apps/preview-gateway`):
   - đứng sau wildcard `*.preview.<domain>` (một cert DNS-01);
   - chọn upstream theo host từ pointer trên MinIO;
   - không đọc Postgres; pod preview không có credential.
3. **Một phiên sống mỗi project, URL ổn định** `p-<hostToken>` (128 bit). Re-preview tăng `revision`; iframe tải lại qua lệnh `reload` gửi cho bridge.
4. **Chống bấm trùng.**
   - Job `preview` (overlay): gộp, bản mới nhất thắng; tối đa 1 job chờ + 1 job chạy mỗi project (partial unique index mới).
   - Job `preview_build`: gộp theo `buildKey`, bản cũ bị thay (`SUPERSEDED`).
5. **Không scale-to-zero tự động.** Không có heartbeat từ editor sau 30 phút thì `replicas: 0` (`SLEEPING`); sau 24 giờ thì xoá.
6. **Build bằng BuildKit rootless daemonless**, mỗi lần một K8s Job ở `wp-build`, không Docker socket.
   - Build context đi qua URL presigned; pod build chỉ có Secret push registry.
   - Cache layer dạng registry.
   - Dockerfile chuẩn do nền tảng giữ.
   - Tag image theo nội dung, lưu và apply bằng digest.
   - Registry: dùng cái đang có, ưu tiên GitLab Registry.
7. **Worker gọi K8s API trực tiếp** (`@kubernetes/client-node`, server-side apply) bằng ServiceAccount có Role theo namespace (`wp-preview`, `wp-build`, `wp-sites`), không quyền secrets hay exec. Preview không đi GitOps. Production apply trực tiếp ở bản đầu; driver `gitops` là lựa chọn nếu đội vận hành yêu cầu.
8. **Release** chạy theo thứ tự:
   - build image cuối (`apply` manifest đã duyệt, env production có `APP_URL`);
   - smoke test, kể cả kiểm **không có bridge**;
   - commit source đã tuỳ biến lên GitLab `sites/<slug>`;
   - apply ở `wp-sites`, verify, `SUCCEEDED`.

   Rollback là deployment mới trỏ digest cũ.
9. **Bảo mật**:
   - PodSecurity `restricted` cho `wp-preview` và `wp-sites`; `baseline` cho `wp-build` trên node pool riêng;
   - non-root, read-only rootfs, không token SA, có limit;
   - NetworkPolicy mặc định chặn; pod site không có Secret;
   - bridge chỉ do gateway chèn;
   - preview bảo vệ bằng link khó đoán ở bản đầu.

## Phương án đã loại

| Phương án | Lý do loại |
|---|---|
| Build lại toàn bộ image mỗi lần Re-preview | 2–5 phút mỗi lần bấm, tốn build và registry. Chỉ dùng cho build release |
| `next dev` / pod dev đồng bộ file | Không đại diện cho artifact production (KIEN_TRUC 10.3); cần FS ghi được, pod lớn; đưa file vào pod cần `pods/exec` hoặc credential trong pod chạy code không tin cậy |
| Sidecar overlay trong từng pod preview | Pod chạy code không tin cậy phải giữ credential MinIO; mỗi phiên cần Ingress và cert riêng; vá bridge phải build lại image |
| Docker socket / Docker-in-Docker privileged để build | Trái KIEN_TRUC 10.4; leo thang lên node |
| Kaniko làm builder chính | Bản gốc đã lưu trữ; chạy root trong container; không có cache mount. Giữ làm phương án dự phòng |
| GitOps cho preview | Phiên sinh và xoá liên tục, cần biết Ready trong vài giây; commit rác |
| Scale-to-zero theo request (Knative, KEDA HTTP) | Thêm thành phần cho 1–5 phiên đồng thời; ngủ theo heartbeat là đủ |
| Bắt buộc đăng nhập để xem preview (cookie trong iframe) | Cookie bên thứ ba trong iframe phụ thuộc trình duyệt; khó gửi link cho người duyệt. Để mở, làm sau nếu cần |

## Hệ quả

- Thêm app `apps/preview-gateway` và Dockerfile chuẩn `infra/docker/next-template.Dockerfile`.
- Interface mới: `ImageBuilder`, `PreviewOverlayPublisher`. `PreviewRuntime` và `DeployTarget` đổi để có vòng đời sleep/wake/verify.
- Migration:
  - `preview_sessions` thêm `host_token`, `revision`, `applied_manifest_version`, `build_key`, `last_seen_at`, … và trạng thái `UPDATING`, `SLEEPING`;
  - bảng `image_builds`, `site_targets`;
  - `deployments` thêm trạng thái `VERIFYING_BUILD`, `COMMITTING`, `VERIFYING`, `SUPERSEDED` và cột `rollback_of`, `target_config_json`, `gitlab_commit_sha`;
  - `projects.current_deployment_id`;
  - job type `preview_build`.
- Phải có test đối chiếu overlay với `apply`; nếu không, preview có thể lệch bản deploy.
- Cần Hub/SDK cho phép origin `*.preview.<domain>` và các domain production (CORS), nếu không preview không có dữ liệu thật.
- Đội vận hành phải chuẩn bị namespace, node pool build, NetworkPolicy, wildcard DNS/TLS, registry, External Secrets trước khi có driver `k8s`.
