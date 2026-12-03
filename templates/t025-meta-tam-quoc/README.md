# T025 — Mê Ta Tam Quốc (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://metatamquoc.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc ASP.NET MVC + JS thuần, theo đúng cách làm của `t030-giang-ho-ky-ngo`,
dùng làm **template cho AI** sinh site game mới.

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Swiper (slider)
- **Dữ liệu**: gọi qua SDK như các site khác, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t025-meta-tam-quoc` (chỉ để đối chiếu)

## Chạy

```powershell
npm install
npm run dev -- -p 3004   # http://localhost:3004 (mock API)
npm run build            # build production
npm run lint             # eslint
npm run typecheck        # tsc
npm test                 # unit test cho lib (node --test)
```

## Trang

| Route | File | Bản gốc |
|---|---|---|
| `/` | `src/app/page.tsx` | `Views/Home/Index.cshtml` (`/`) |
| `/tin-tuc` | `src/app/tin-tuc/page.tsx` | `Views/Home/News.cshtml` (`/Home/News`) |
| `/tin-tuc/danh-muc/{slug-chuyên-mục}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `Views/Home/News.cshtml` (`/Home/News#{slug}`) |
| `/tin-tuc/{slug-bài}` | `src/app/tin-tuc/[slug]/page.tsx` | `Views/Home/NewsDetail.cshtml` (`/tin-tuc/{slug}`) |

Bảng xếp hạng là section cuối của trang chủ (`/#section-ranking`), không có route riêng.
**Không** nằm trong template: trang landing (`Views/Landing`) và trang sự kiện Cố Nhân (`Views/Conhan`).

## Chuyển mock sang API thật

Chỉ đổi cấu hình, không sửa code:

1. Tạo `.env.local` (copy từ `.env.example`).
2. Đặt `NEXT_PUBLIC_API_MODE=real` (và `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID` của game).
3. Khởi động lại `npm run dev` / build lại.

```
Component -> hook useAsyncData -> getSdk()            src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/ranking)         src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site  -> src/app/(mock-api)/**/route.ts
               real: tới host thật của VTVLive   (vplay.vn, game-services-api.vplay.vn)
```

Route mock có **đường dẫn y hệt API thật**, trả đúng định dạng JSON thật (snake_case).

| Lời gọi SDK | Endpoint | Mock data |
|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | `src/mocks/data/site-config.ts` |
| `sdk.news.getHomeCategories(4)` | `GET /website-api/api/frontend/home-categories` | `categories.ts` + `posts.ts` |
| `sdk.news.getCategories()` | `GET /website-api/api/frontend/categories` | `src/mocks/data/categories.ts` |
| `sdk.news.getPosts()` | `GET /website-api/api/frontend/posts` (bắt buộc `category_id`) | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slugOrId}` | `posts.ts` + `post-content.ts` |
| `sdk.ranking.getRanking({ mode, scope, limit })` | `GET /api/Ranking/GetRanking` | `src/mocks/data/ranking.ts` |

Khi `API_MODE=real`, mọi route mock trả 404.

### Dữ liệu mock (theo STANDARD 4.1)

- Mỗi chuyên mục 36 bài (bài có sẵn + bài sinh thêm tất định ở `posts-generated.ts`): slug duy nhất, ngày giảm dần,
  nhãn HOT/NEW xen kẽ, có tiêu đề dài. Mọi slug mở được trang chi tiết. BXH: 100 dòng mỗi scope (`all`, `area`).
- Tham số route mock: `posts` nhận `category_id` (bắt buộc), `limit`, `page` (từ 1); `home-categories` nhận `limit`;
  `GetRanking` nhận `scope` (`all`/`area`), `limit`, `page`; `posts/{id|slug}` nhận id hoặc slug.
- Test: `src/mocks/mock-data.test.ts` (chạy trong `npm test`). Route mẫu: `/tin-tuc/danh-muc/huong-dan-6`, `/tin-tuc/cach-nap-game-me-ta-tam-quoc`.
- `.env.example` cũng đặt `NEXT_PUBLIC_API_MODE=mock`; khi chạy mock chỉ còn request tới script footer Vplay (`website-assets-cdn.vtvlive.vn`) và Google Fonts do script đó nạp.

Lưu ý: bản gốc gọi các API này ở **phía server** (C#) và render sẵn HTML; template gọi
cùng endpoint ở **phía trình duyệt** qua SDK, nên tin tức và bảng xếp hạng hiện ra sau
khi trang tải xong một nhịp.

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin · danh-muc/[category]/ (theo chuyên mục) · [slug]/ (chi tiết)
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── layout/               Khung dùng chung: header mobile, side menu, nav, nhãn 18+, footer-nav, popup video, footer, GTM
│   ├── sections/home/        5 section trang chủ
│   ├── sections/news/        NewsBannerSection · NewsContentShell · NewsListSection · NewsDetailSection
│   └── ui/                   Thành phần tái sử dụng: SectionShell, SectionTitle, GameIntroBlock...
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin + link cố định)
├── content/                  Nội dung tĩnh: tướng, menu, danh mục section
├── hooks/                    useAsyncData, useSwiper
├── lib/                      vtvlive-sdk, sdk-client, format, urls, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider (link động từ API config)
└── styles/                   cms-content.css (style nội dung bài viết từ CMS)
public/assets/                Ảnh, font — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (quy ước) · ASSET-MAP.md (ánh xạ asset gốc -> mới)
```

## Hệ đơn vị thiết kế (đọc trước khi sửa giao diện)

Bản gốc viết mọi kích thước bằng `vw` quy đổi từ file thiết kế (suy ra từ CSS gốc:
`13.4896vw = 259px` ở desktop, `15.625vw = 120px` ở mobile). Template cho phép viết
**thẳng số px trong file thiết kế**:

| Màn hình | Thiết kế gốc | 1 đơn vị Tailwind |
|---|---|---|
| Desktop (≥ 1025px) | rộng 1920px | `100vw / 1920` |
| Mobile + tablet (≤ 1024px) | rộng **768px** | `100vw / 768` |

- `w-259` = rộng 259px trên thiết kế desktop; `mb:w-264` = rộng 264px trên thiết kế mobile.
- `fs-48` = cỡ chữ, `lh-130` = chiều cao dòng (px thiết kế). `--spacing(8)` dùng trong giá trị tuỳ biến.
- Giá trị gốc không tròn px thiết kế (`58vw`, `.35vw`, `2vw`...) hoặc giá trị desktop
  không bị ghi đè ở mobile thì giữ nguyên dạng vw: `mb:mx-[58vw]`.
- Giá trị không co giãn ghi rõ đơn vị: `border-[1px]`, `w-[939px]`.
- Variant: `mb:` (≤ 1024px), `pc:` (≥ 1025px), `modal-phone:` (≤ 576px, chỉ dùng cho popup `video-modal`).

Khai báo tại `src/app/globals.css`. Chi tiết quy ước: [docs/NAMING.md](docs/NAMING.md).

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, **link cố định** (tải game, nạp, CSKH, video), giấy phép footer.
4. `src/content/*`: tướng, menu, danh mục section.
5. `public/assets/**`: thay ảnh **giữ nguyên tên file và kích thước** thì không phải sửa code.
6. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- Route đổi theo quy chuẩn: `/Home/News` → `/tin-tuc`; tab chuyên mục chọn bằng đường dẫn `/tin-tuc/danh-muc/{slug}` thay cho hash `#slug` (bấm tab đổi URL bằng `history.replaceState`, không tải lại trang); `/tin-tuc/{slug}` giữ nguyên.
- Mở thẳng chuyên mục: bản gốc (`/Home/News#su-kien-4`) tự cuộn tới khối tab do anchor hash của trình duyệt; route `/tin-tuc/danh-muc/{slug}` không có hash nên mở ở đầu trang (bố cục từng pixel vẫn khớp khi cùng vị trí cuộn).
- Dữ liệu nạp ở trình duyệt qua SDK thay vì render sẵn ở server (xem mục mock ở trên).
- Anchor section đổi từ `#page1…#page4` sang `#section-hero…#section-features`, và `#bang-xep-hang` sang `#section-ranking`.
- Popup video: iframe chỉ tạo khi mở popup (bản gốc tạo sẵn lúc tải trang).
- HTML bài viết được làm sạch bằng DOMPurify; link từ API config bị chặn nếu là `javascript:` / `data:`.
- Slider dùng thư viện Swiper bản mới (npm) với đúng cấu hình gốc, thay cho bản đóng gói sẵn.
- Logo Vplay và icon app dùng file local khi chạy mock; GTM tắt mặc định ở chế độ mock.
- Trang chi tiết: bài không tồn tại hiện thông báo trong khung tin (bản gốc trả 404 dạng chữ thô).
- Bỏ phần không dùng của bản gốc: popup thông báo mở server (`#modal-notify`, không bao giờ mở),
  nút "Đăng ký ngay" ẩn của menu phải, lời gọi API slide và BXH bang hội (có gọi nhưng không hiển thị).

## Khác quy chuẩn chung

- Không có `SDK_LANGUAGE` / `NEXT_PUBLIC_SDK_LANGUAGE`: bản gốc không gửi tham số ngôn ngữ cho Hub API.
- Không có `DESIGN` trong `site.config.ts` và không có `scale-layout.css`: site co giãn theo `vw` (không dùng khung scale cố định).
- Trang danh sách tin không phân trang bằng `?page=N`: bản gốc nạp tối đa 100 tin mỗi chuyên mục trong một trang; không có block `pagination`.
- Mốc responsive duy nhất 1024px (`mb:` ≤ 1024px, `pc:` ≥ 1025px); `--spacing` đổi từ `100vw/1920` sang `100vw/768` ở `mb`. Variant riêng `modal-phone:` (≤ 576px) chỉ cho popup video.
- `GAMEHUBID` = 28. Ảnh Open Graph trỏ thẳng CDN của CMS (`SITE.shareImage`), chưa có `common/img-share.jpg` local.
- Slider banner (`banner-slider`) dùng ảnh tĩnh, không gọi `sdk.slides.getSlides()` (bản gốc cũng không gọi) nên SDK/mock không có endpoint `slides`.
- Block `logo-age` (nhãn 18+ nổi cố định, `layout/LogoAge`) là tên bổ sung, ghi ở Phụ lục A của STANDARD.md.
- Mock `posts-related` không có vì trang chi tiết lấy "Tin khác" bằng `sdk.news.getPosts` (đúng bản gốc), không dùng `getRelatedPosts`.
