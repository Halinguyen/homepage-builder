# HANDOFF — 2026-12-03

Bàn giao cho phiên sau. Nhật ký đầy đủ ở `docs/PROGRESS.md` (mục 4, các mục ngày 2026-12-02 và 2026-12-03). Quy tắc làm việc ở `CLAUDE.md`.

## 1. Tình trạng ngay lúc bàn giao

| | |
|---|---|
| Docker Desktop | ❌ **Không lên**: backend `com.docker.backend` không chạy sau 2 lần khởi động lại; log electron báo `EPIPE`, không có pipe `dockerBackendApiServer`; `wsl -l -v` báo "no installed distributions". Chờ người dùng mở Docker Desktop xem lỗi (gợi ý: `wsl --update`) |
| Postgres dev (:55460), MinIO (:9010) | ❌ dừng theo Docker. Cổng 55460 đã trống (Postgres 18 của go test `D:/tmp-gotest/pg-msg02` đã thoát) |
| API :3000, web :7000, worker | ❌ không chạy |
| Stack test (`wp-test-*`) | có thể còn sót; chạy `pnpm test:infra:down` khi Docker sống |
| Git | chưa có commit nào, tất cả file đang untracked. **Không commit khi người dùng chưa yêu cầu** |

`.env` local đã có thêm: `VPLAY_HUB_MODE=fake`, `VPLAY_HUB_FAKE_GAMES=35`, `TEMPLATE_SOURCE_ROOT=D:/Clone Studio/website-platform/templates`, `AI_IMAGE_KEY` (người dùng tự đặt, **Google báo key không hợp lệ**). Không in giá trị secret.

## 2. Đã hoàn thành (phiên 2026-12-02 → 2026-12-03)

1. **Frame dùng dữ liệu API thật** — marker `data-api-source` / `data-api-fallback` (`templates/STANDARD.md` 4.1–4.2), gắn cho t029/t030; detector bỏ ảnh CDN Hub và ảnh trong vùng API; bridge bỏ qua vùng API với nhãn "Dữ liệu từ Hub — sửa trong CMS".
2. **Game của project từ Hub** — cột `projects.game_id`, `GET /api/v1/hub/games` (ô chọn game, không nhập tay), kiểm quyền khi tạo/sửa, worker ghi env build (`NEXT_PUBLIC_API_MODE`, `HUB_API_URL`, `GAMEHUBID`). Bản HTTP chờ Hub cung cấp endpoint; dev dùng `VPLAY_HUB_MODE=fake`.
3. **Tên hiển thị slot** — `{section} {NN} - {tên}`, phần tên tiếng Việt ≤ 20 ký tự, cặp PC/MB chung tên + " (MB)" (`packages/asset-detector/src/slot-name.ts`).
4. **Gộp asset giống nhau** — detector **0.7.0**: chỉ gom ảnh **cùng nội dung** (pHash lọc nhanh + so điểm ảnh sau căn chỉnh, ngưỡng lệch 1,2%, `packages/asset-detector/src/visual.ts`), PC và MB gom chung, lệch kích thước ≤ 50px. Trùng SHA-256 → gộp sẵn; cùng nội dung khác file → gợi ý, người dùng bấm "Gộp". Kết quả: t029 6 cặp đúng (Fanpage/Giftcode/nạp thẻ/hỗ trợ PC+MB, Tiêu đề BXH PC+MB, 2 khung MB), t030 1 nhóm trùng hệt. Tài liệu `docs/architecture/asset-detection.md` mục 8.
5. **Sinh ảnh AI (Gemini), bước 1–3** — contracts `generations.ts`, migration `20261203100000_ai_generations` (đã chạy trên DB dev và DB test), API `POST/GET /api/v1/projects/:id/assets/generations` (quyền `project:generate`, hạn mức, idempotency, 429 `QUOTA_EXCEEDED`), worker `generate.processor.ts` + `infrastructure/imagegen/` (driver Gemini `gemini-2.5-flash-image` / Imagen, driver noop, pipeline sharp), web `components/editor/ai-generate-dialog.tsx`. Tài liệu `docs/architecture/ai-image-generation.md` mục 11, `docs/api/README.md`, `README.md`, `.env.example`.
6. **Sửa lỗi** — chặn preview trùng (index `jobs_active_preview_key`, 409 `PREVIEW_IN_PROGRESS`), worker tự nạp `.env`, test worker/db qua `scripts/with-test-env.mjs`, lint về 0.
7. **Phương án K8s** cho preview/deploy — `docs/architecture/k8s-preview-deploy.md`, ADR 0006 (**Đề xuất**, lệch KIEN_TRUC mục 0 và 19.7, 13 câu hỏi mở).

## 3. Kết quả kiểm tra gần nhất

| Lệnh | Kết quả |
|---|---|
| `pnpm typecheck` | ✅ 28/28 |
| `npx oxlint apps packages templates` | ✅ 0 lỗi, 0 cảnh báo |
| `pnpm test:e2e` | ✅ 39/39 (có 4 ca sinh ảnh AI với driver noop) |
| `@wp/asset-detector` test | ✅ 41/41 |
| `@wp/api` unit | ✅ 48/48 |
| worker `imagegen.spec.ts` | ✅ 12/12 |
| `pnpm test` toàn bộ | ⚠️ **chưa xanh**: `@wp/db` timeout đúng lúc Docker sập (nghi môi trường), `@wp/worker` chưa chạy |
| Trình duyệt | ❌ chưa kiểm UI: màn Asset với nhóm mới, dialog "Tạo bằng AI", ô chọn game |

## 4. Bước tiếp theo (theo thứ tự)

1. **Phục hồi Docker** (người dùng): mở Docker Desktop xem lỗi; nếu lỗi WSL thì `wsl --update` rồi bật lại.
2. **Bật lại stack**: `pnpm compose:up` → `pnpm --filter @wp/api dev`, `pnpm --filter @wp/web dev`, `pnpm --filter @wp/worker dev` (kiểm cổng 3000/7000 trước, người dùng đôi khi tự bật sẵn).
3. **Chạy lại test**: `pnpm test:infra:up`, `pnpm test:db:migrate`, `node scripts/with-test-env.mjs pnpm test`, `pnpm test:e2e`; xong `pnpm test:infra:down`.
4. **Phân tích lại PoC t029** (project `01a2361c-8079-7137-b6ef-1274f6a80241`) để nạp detector 0.7.0. Không có nút/endpoint phân tích lại: đặt `projects.status = 'ANALYZING'` rồi tạo job `analyze` qua `jobStore.create` của `@wp/db` (payload `projectId`, `sourceCommitSha` `0000…0029`) — processor bỏ qua ghi kết quả nếu project không ở `ANALYZING`. Worker phải đang chạy với `TEMPLATE_SOURCE_ROOT`. Kỳ vọng: 52 slot, 6 gợi ý. Lưu ý `docker exec` từ shell của agent hay treo; đọc DB bằng script node dùng `pg` của `packages/db`.
5. **Sinh ảnh AI thật** (sau khi người dùng thay key hợp lệ và đồng bộ IAM): khởi động lại worker, smoke test 1 ảnh (`count` 1) cho một slot `bg-*` của PoC t029, rồi kiểm dialog trên trình duyệt.
6. **Kiểm UI** trên `http://localhost:7000` (người dùng tự đăng nhập VLIVE IAM, agent không nhập mật khẩu).
7. Cập nhật `docs/PROGRESS.md` (mục 1–3 + mục nhật ký mới).

## 5. Chờ người dùng quyết / làm

- Thay `AI_IMAGE_KEY` bằng key Google AI Studio hợp lệ (đã bật Generative Language API).
- Đồng bộ catalog IAM cho quyền `project:generate`: `node --env-file=.env apps/api/scripts/iam-sync-catalog.mjs`.
- Duyệt mặc định tạm: hạn mức 50 ảnh/người/ngày, 200 ảnh/project/ngày, giữ ảnh ứng viên 7 ngày.
- Cặp PC/MB cùng nội dung khác file: giữ là gợi ý (hiện tại) hay tự gộp.
- Chữ "Hoa văn" cho `decor`.
- Duyệt ADR 0006 (K8s) và 13 câu hỏi mở.
- Bỏ container mồ côi `wp-redis-1` (tuỳ chọn).
- Commit lần đầu — chỉ khi được yêu cầu.

## 6. Còn dang dở / nợ kỹ thuật

- Gắn marker API cho 6 template còn lại (t018, t022, t023, t025, t028, t037).
- Hub bước 2 bản HTTP: chờ Hub cung cấp endpoint danh sách game theo người dùng + cách lấy token.
- Không có endpoint/nút "Phân tích lại" cho project; processor `analyze` im lặng bỏ qua khi project không ở `ANALYZING`.
- Detector chậm hơn (3–6 s/template khi máy rảnh) do giải mã ảnh; chưa thử ngưỡng so ảnh trên t018/t022/t031.
- Sinh ảnh AI: chưa có giới hạn concurrency riêng cho job `generate`, chưa có metric chi phí, slot khai báo tay (không kích thước) chưa hỗ trợ, chưa có phong cách chung theo template.
- Driver preview/deploy vẫn `noop` (Phase 7–8 chưa làm).

## 7. Quy tắc cần nhớ

- Trả lời người dùng bằng tiếng Việt đơn giản; làm theo kiểu PM (giao sub-agent, giám sát, kiểm, báo cáo).
- Không commit khi chưa được yêu cầu; không commit `.env`/secret; không in secret.
- Không viết tài liệu cho `apps/poc-server`.
- Footer và nội dung `[data-vplay-widget]` không detect, không sửa.
- Gán vai trò/quyền IAM và đăng nhập là việc của người dùng.
