# Tích hợp VPlay Hub: kiểm quyền làm website cho một game (bước 2)

Trạng thái: **đã nối vào luồng tạo project, chờ endpoint của Hub**. Code: `apps/api/src/modules/hub/` (`HubModule` đăng ký trong `app.module.ts`; `HubClient` + `HttpHubClient` / `FakeHubClient`; `HubCmsClient` cho Hub CMS công khai; `HubService`, `HubController`). Bản HTTP chưa có endpoint danh sách game nên luôn 503 `NOT_IMPLEMENTED`; dev/test dùng `VPLAY_HUB_MODE=fake`. Luồng hiện tại: mục 0.

Trong tài liệu này, chữ **[ĐÃ XÁC NHẬN]** là thông tin có trong tài liệu Hub người dùng gửi; **[SUY ĐOÁN]** là điều mình suy ra (từ payload JWT hoặc từ code template), cần Hub xác nhận trước khi dựa vào.

## 0. Luồng đã cài (2026-12-02)

Người dùng **không nhập tay** Game ID: form tạo project hiện select các game tài khoản được phép tạo website, lấy từ Hub.

```text
FE form tạo project                 API                                          VPlay Hub / Hub CMS
  ── GET /api/v1/hub/games ───────▶ IAM project:create
                                    HubClient.listManageableGames(caller) ──────▶ hub.vplay.vn/hub-api: CHỜ HUB (mục 9 câu 1)
                                      (mode fake: VPLAY_HUB_FAKE_GAMES)           bản HTTP -> 503 NOT_IMPLEMENTED
                                    mỗi game: HubCmsClient.checkGame ────────────▶ vplay.vn/website-api/api/frontend/config?game_id=
                                      (cache 60s; lỗi -> giữ tên từ Hub)           (công khai, không token)
  ◀── { items: [{ gameId, name, logoUrl, cms }] }   select; rỗng: "Tài khoản chưa được cấp game nào trên Hub";
                                                    503: "Chưa kết nối được danh sách game từ Hub"
  ── POST /projects { gameId } ───▶ HubClient.canManageGame(caller, gameId), không cache
                                    false -> 403; Hub lỗi/chưa sẵn sàng -> 503, KHÔNG lưu
                                    lưu projects.game_id + audit (PATCH /projects/:id kiểm y hệt)
  ── preview / deploy ────────────▶ worker đọc projects.game_id lúc build -> env template (mục 0.3)
```

Không chọn game = project dùng dữ liệu mẫu (`NEXT_PUBLIC_API_MODE=mock`), không cần hỏi Hub.

### 0.1 Chọn client: `VPLAY_HUB_MODE`

- `http` (mặc định): `HttpHubClient`. `listManageableGames` / `canManageGame` ném 503 `NOT_IMPLEMENTED` (có TODO trỏ mục 9 câu 1) tới khi Hub có endpoint. `canManageGame` được cài bằng `listManageableGames`.
- `fake`: `FakeHubClient`, mọi người dùng thấy `VPLAY_HUB_FAKE_GAMES` (`"35,36:Tên game"`, tên tuỳ chọn). **Chỉ dev/test.** `NODE_ENV=production` + `fake` thì API từ chối khởi động (`loadEnv` và `createHubClient` đều chặn).
- `HubCaller = { sub, email, accessToken? }`: API hiện chỉ có `sub`/`email` từ phiên IAM; `accessToken` để dành cho cách A/B ở mục 4.

### 0.2 Hub CMS công khai: tên/logo, không phải quyền

`HubCmsClient.checkGame(gameId)` gọi `GET {VPLAY_HUB_CMS_URL}/api/frontend/config?game_id=<id>&language_name=vi` (header `Accept`, `X-Core-Api-Version: v1`, không token, timeout `VPLAY_HUB_CMS_TIMEOUT_MS` mặc định 10s; mặc định URL `https://vplay.vn/website-api`).

Hub CMS trả **HTTP 200 cho mọi `game_id`**: id lạ thì trả trang mặc định `site_name: "Vplay"`, `site_logo_url: ""`. Quy tắc: hợp lệ khi `site_logo_url != ""` hoặc (`site_name != ""` và `site_name != "Vplay"`). Kết quả: `{ ok: true, siteName, logoUrl }` | `{ ok: false }` | `{ ok: null, reason }` (lỗi mạng, timeout, HTTP lỗi, body lạ, `success: false`). Không bao giờ ném; cache 60s cho `true`/`false`, không cache `null`. Logo chỉ nhận `http(s)`.

Đây **khác** câu hỏi quyền ở bước 2: Hub CMS công khai chỉ cho biết game có site, ai cũng hỏi được. Quyền "người này được làm website cho game X" vẫn do `hub.vplay.vn/hub-api` trả lời (mục 9). Endpoint phụ `GET /api/v1/hub/games/:gameId/check` (quyền `project:view`) vẫn giữ nhưng FE không bắt buộc dùng.

### 0.3 Env template khi build (worker)

`apps/worker/src/infrastructure/template-env.ts`, dùng ở processor `preview` và `deploy`, truyền cho `PreviewRuntime.start` / `DeployTarget.build` qua `buildEnv`:

| Project | Env |
|---|---|
| có `gameId` | `NEXT_PUBLIC_API_MODE=real`, `HUB_API_URL` = `SITE_HUB_API_URL` (mặc định `https://vplay.vn/website-api`), `GAMEHUBID=<gameId>`, `NEXT_PUBLIC_SDK_ENV` = `SITE_SDK_ENV` (mặc định `prod`), `APP_URL` (preview: URL phiên; deploy: chờ bước nhập domain) |
| không có | `NEXT_PUBLIC_API_MODE=mock`, `NEXT_PUBLIC_SDK_ENV`. FE hiện nhãn "Dữ liệu mẫu" ở khung preview |

`NEXT_PUBLIC_*` được Next nhúng lúc **build**, template đọc `GAMEHUBID`/`HUB_API_URL` lúc build (`Number(process.env.GAMEHUBID || 35)`). Hệ quả: đổi `gameId` chỉ có hiệu lực ở preview/deployment **mới**; rollback dùng lại artifact nên giữ game cũ; thiếu env lúc build thì site rơi về game 35. Driver preview/deploy hiện là `noop` nên env chưa thực sự được dùng (Phase 7/8).

## 1. Mục tiêu

Luồng clone gồm 8 bước: (1) đăng nhập VLIVE IAM và có quyền, (2) **kiểm người dùng được phép làm website cho một game cụ thể qua Hub**, (3) chọn 1 trong 8 template, (4) tuỳ biến asset/bố cục/ảnh AI, (5) xem trước, (6) nhập metadata + thông tin deploy K8s, (7) build, (8) build qua thì commit lên GitLab.

Bước 1 trả lời "người này có dùng được nền tảng không" (IAM, `project:create`...). Bước 2 trả lời câu hỏi khác: "người này có quyền với **game X** trên Hub không". Hai câu hỏi tách nhau: IAM không biết game, Hub không biết vai trò trong nền tảng này.

## 2. Hub đang cho gì

Một endpoint duy nhất **[ĐÃ XÁC NHẬN]**:

```
GET https://hub.vplay.vn/hub-api/auth/profile
Authorization: Bearer {access_token}
Accept: application/json
Accept-Language: vi | en-US   (tuỳ chọn)
```

Không có tham số, không có body. Lỗi: 401 token sai/hết hạn, 403 không có quyền truy cập, 500 lỗi máy chủ.

Body 200 **[SUY ĐOÁN]** (đoán từ payload JWT, chưa có mẫu thật): `{ "id": 123, "username": "linth@vtvlive.vn", "name": "linth@vtvlive.vn" }`.

Endpoint này **chỉ cho biết danh tính** tài khoản Hub đang đăng nhập. Nó **không** cho biết người đó quản lý được game nào. Vì vậy chưa đủ để làm bước 2; cần thêm ít nhất một endpoint từ Hub (mục 9).

### Những gì code template cho biết (đều là [SUY ĐOÁN])

Template `t029` (và các `t0xx` khác) có env `HUB_API_URL` và `GAMEHUBID` (`templates/t029-phuong-hoang-tru-tien/.env.example`, `src/config/api.config.ts`, `src/lib/vtvlive-sdk/`):

- `GAMEHUBID=35` → `SDK_APP_ID = Number(GAMEHUBID)`, gửi lên Hub CMS dưới tên `game_id` (`?game_id=35&language_name=vi`). Ghi chú trong code: "ID game trên CMS Hub". Dữ liệu trả về cũng có `game_id` dạng số. => **ID game trên Hub có vẻ là số nguyên**, và `GAMEHUBID` có vẻ chính là ID game cần kiểm ở bước 2.
- `HUB_API_URL` của template là **Hub CMS công khai** `https://vplay.vn/website-api` (dev: `https://dev.vplay.vn/website-api`), SDK gọi `{HUB_API_URL}/api/frontend/...`. Đây là **host khác** với `https://hub.vplay.vn/hub-api` mà bước 2 dùng. Phong bì trả về của Hub CMS là `{ success, messages, statusCode, data }`.
- SDK của site game **không dùng access token** khi gọi Hub CMS (chỉ header `Accept`, `X-Core-Api-Version: v1`). Vậy code template **không cho biết** cách lấy access token của Hub admin.

Hệ quả: tên biến `HUB_API_URL` của API nền tảng (bài này) trùng tên nhưng khác nghĩa với `HUB_API_URL` của template. Ở bước 6/7 nền tảng sẽ phải đặt env cho site được build; cần tách bạch (phía nền tảng đã đổi tên thành `VPLAY_HUB_API_URL`, `VPLAY_HUB_TIMEOUT_MS`).

## 3. Luồng đề xuất (thiết kế gốc)

Đã cài (mục 0): danh sách game + kiểm khi tạo/sửa project. Chưa cài: kiểm lại ngay trước build/commit, audit `project.hub_checked`.

```text
FE: chọn game (gameId)            API                                   VPlay Hub
  ── POST /projects {gameId,...} ─▶ AuthGuard: IAM project:create
                                    lấy Hub access token (mục 4) ──────▶ GET /auth/profile (danh tính, mục 5)
                                    canManageGame(token, gameId) ──────▶ endpoint CHỜ HUB (mục 9)
                                    false → 403; Hub lỗi → 503
                                    ghi project.game_id + audit
  ...bước 3–6...
  ── POST deployments / build ────▶ kiểm LẠI canManageGame (không dùng cache) ─▶ Hub
  ── commit GitLab (worker) ──────  worker không nhận token người dùng; API kiểm trước khi enqueue
```

- **Kiểm ở hai chỗ, đều ở server**: (a) khi tạo project (gắn `gameId` vào project, không đổi được sau đó, muốn đổi game thì tạo project mới); (b) ngay trước khi enqueue build/commit (bước 7–8), vì quyền trên Hub có thể bị thu hồi giữa chừng. Bước (b) không dùng cache.
- FE chỉ ẩn/hiện; quyết định luôn ở API (giống IAM).
- Worker giữ nguyên quy tắc hiện tại: không nhận cookie/token người dùng (`overview.md` "Ranh giới"). Việc kiểm Hub xảy ra ở API trước khi enqueue; payload job chỉ mang `requestedBy` + `gameId`.
- Bước 2 **bổ sung** cho kiểm IAM, không thay thế: phải qua cả IAM (`project:create`, `project:deploy`) lẫn Hub.

## 4. API lấy access token của Hub bằng cách nào (đều cần xác nhận)

| Cách | Mô tả | Ưu | Nhược / rủi ro |
|---|---|---|---|
| A. Người dùng đăng nhập Hub riêng | API làm thêm một luồng OAuth/OIDC với Hub (BFF, như IAM), giữ token Hub trong bản ghi phiên phía server | Token thật của người dùng, Hub tự quyết quyền | Người dùng đăng nhập hai lần; cần Hub hỗ trợ OAuth cho client bên thứ ba (redirect URI, client secret); phải lo refresh/hết hạn |
| B. Token exchange qua IAM | Hub tin token do VLIVE IAM cấp (cùng hệ VTVLive?), hoặc IAM hỗ trợ RFC 8693 đổi token IAM → token Hub | Một lần đăng nhập | Phụ thuộc IAM và Hub cùng hỗ trợ; hiện API **không giữ** access token IAM của người dùng (chỉ ID token, scope `openid profile email`, không `offline_access`, ADR 0002), sẽ phải đổi |
| C. Token service-to-service | Nền tảng có client riêng với Hub (client_credentials) rồi hỏi "user U có quản lý game G không" | Không cần token người dùng, worker/API gọi được bất cứ lúc nào | Hub phải có endpoint nhận định danh người dùng làm tham số (email/id); nền tảng tự chịu trách nhiệm định danh đúng người (mục 5) |

Đề xuất tạm: **C nếu Hub có endpoint dạng đó** (đơn giản và hợp với BFF hiện tại), không thì **A**. `HubClient` hiện nhận `accessToken` làm tham số nên dùng được cho cả ba cách; với C chỉ cần thêm phương thức nhận định danh người dùng.

## 5. Ghép người dùng Hub với người dùng IAM

- `/auth/profile` trả `username` dạng email **[SUY ĐOÁN]**; IAM trả claim `email` (đã xin scope `email`). Ghép theo email là cách dễ nhất.
- Rủi ro:
  - Email có thể đổi, khác hoa/thường, hoặc là alias; Hub có thể cho `username` không phải email.
  - Nếu email ở IAM chưa được xác minh (`email_verified`), người dùng có thể mạo danh.
  - Với cách A, người dùng có thể đăng nhập Hub bằng **tài khoản khác** với tài khoản IAM; phải chặn (so khớp) hoặc chấp nhận có ghi audit.
- Đề xuất: chuẩn hoá email về chữ thường, bắt buộc `email_verified=true` từ IAM, so khớp IAM email ↔ Hub `username` khi có token người dùng; lệch thì 403 và ghi audit. Tốt nhất Hub xác nhận có ID chung với VLIVE IAM (vd `sub`) để bỏ hẳn việc ghép bằng email.

## 6. Cache, timeout, map lỗi

- Timeout mỗi request: `VPLAY_HUB_TIMEOUT_MS` (mặc định 5000 ms), `AbortSignal.timeout`.
- Không retry tự động trong client (request GET nên retry được; thêm khi biết rate limit của Hub).
- Cache: `getProfile` theo token tối đa 30–60 giây (cùng tinh thần IAM); `canManageGame` khi tạo project cache tối đa 30 giây; **trước build/commit không cache**. Khoá cache là băm SHA-256 của token, không phải token. Chưa cài cache trong code.
- Map lỗi (đã cài trong `HttpHubClient`, body lỗi luôn có `details.upstream = "hub"`):

| Hub | API trả | Ý nghĩa |
|---|---|---|
| 401 | 401 `UNAUTHENTICATED` | Token Hub sai/hết hạn: cần lấy token Hub lại (không phải phiên IAM hết) |
| 403 | 403 `FORBIDDEN` | Tài khoản Hub không có quyền |
| 5xx, mã lạ (404, 429...), lỗi mạng, timeout, body sai dạng | 503 `UNAVAILABLE` (`details.reason`: `UPSTREAM_5XX`, `UPSTREAM_UNEXPECTED`, `NETWORK`, `TIMEOUT`, `MALFORMED_RESPONSE`) | Fail-closed: không bao giờ thành "cho qua" |
| `listManageableGames` / `canManageGame` (chưa có endpoint) | 503 `NOT_IMPLEMENTED` | Bản HTTP không bao giờ trả danh sách hay `true` |

- Lưu ý FE: `lib/api.ts` đang xử lý 401 tập trung (coi là hết phiên IAM). Trước khi nối Hub vào luồng cần phân biệt 401 của Hub (dựa vào `details.upstream`, hoặc thêm mã lỗi riêng như `HUB_REAUTH_REQUIRED` vào `ErrorCodes`), không thì người dùng bị đẩy về trang đăng nhập IAM lặp lại.

## 7. Bảo mật

- Access token Hub **không** lưu DB, **không** ghi log (log chỉ ghi path + mã HTTP + lý do), **không** tới trình duyệt. Nếu dùng cách A, token nằm trong bản ghi phiên phía server (`SessionStore`) như token IAM, hết khi phiên hết.
- `Authorization` chỉ gửi tới `VPLAY_HUB_API_URL` cố định từ env, không lấy URL từ dữ liệu người dùng.
- Production nên bắt `VPLAY_HUB_API_URL` dùng https (thêm vào `loadEnv` khi nối vào luồng).
- Quyết định quyền chỉ ở server; `gameId` từ FE chỉ là yêu cầu, luôn kiểm lại với Hub.
- Ghi audit `project.hub_checked` (gameId, kết quả, Hub user id), không ghi token.

## 8. Thay đổi dữ liệu

- ĐÃ LÀM (migration `20261202120000_project_game_id`): `projects.game_id` text **nullable** (null = dữ liệu mẫu; project cũ giữ null), có trong `CreateProjectInput`, `UpdateProjectInput`, `ProjectDto`. Chưa có index (quy mô nhỏ). Khác đề xuất gốc (NOT NULL, không đổi được): hiện `PATCH /projects/:id` cho đổi/bỏ game, có kiểm lại với Hub.
- Tuỳ chọn `hub_games` (cache tên/slug game để hiển thị): `game_id` PK, `name`, `slug?`, `fetched_at`. Chỉ là cache hiển thị, **không** dùng để quyết định quyền.
- Tuỳ chọn `projects.hub_user_id` (id Hub của người tạo, để audit).
- Ở bước 6 (deploy), giá trị `GAMEHUBID` của site sinh ra lấy từ `projects.game_id`, người dùng không nhập tay (nếu Hub xác nhận hai giá trị là một).

## 9. Câu hỏi cần Hub trả lời

1. Có endpoint nào trả danh sách game mà một người dùng được quản lý (hoặc kiểm "user U có quản lý game G không")? Đường dẫn, phương thức, tham số?
2. Quyền với game có phân cấp (chủ sở hữu / biên tập / xem) không? Cấp nào thì được làm website và deploy?
3. Schema chính xác của body 200 cho `/auth/profile` và cho endpoint ở câu 1 (có bọc phong bì `{ success, data, ... }` như Hub CMS không, `id` là số hay chuỗi)?
4. `username` luôn là email không? Có ID chung với VLIVE IAM (vd `sub`) không, hay phải ghép theo email?
5. Nền tảng lấy access token Hub bằng cách nào: người dùng đăng nhập Hub riêng qua OAuth (redirect URI, client id/secret), Hub chấp nhận token của VLIVE IAM / token exchange, hay cấp token service-to-service (client_credentials)?
6. Access token Hub sống bao lâu, có refresh token không, thu hồi thế nào?
7. `GAMEHUBID` trong env của site game (vd `35`) có phải chính là ID game dùng ở endpoint câu 1 không?
8. Các môi trường và base URL (prod `https://hub.vplay.vn/hub-api`, có dev/staging không)? Quan hệ giữa `hub.vplay.vn/hub-api` và Hub CMS `vplay.vn/website-api` mà site game đang dùng?
9. Giới hạn tần suất (rate limit), mã lỗi khi vượt (429?) và header `Retry-After`?
10. Body lỗi 401/403/500 có dạng chuẩn không (mã lỗi máy đọc được)? 403 ở `/auth/profile` nghĩa là gì cụ thể?
11. Có webhook/sự kiện khi quyền với game bị thu hồi, hay nền tảng phải hỏi lại mỗi lần?
12. Có API lấy thông tin game (tên, slug, logo) để hiển thị khi người dùng chọn game không?
13. Có yêu cầu allowlist IP/domain hay đăng ký client trước khi gọi Hub API từ server không?
