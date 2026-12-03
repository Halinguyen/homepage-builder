# T030 — Giang Hồ Kỳ Ngộ (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://gianghokyngo.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc ASP.NET Razor Pages + jQuery, dùng làm **template cho AI** sinh site game mới.

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript
- **Dữ liệu**: gọi qua SDK giống bản gốc, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t030-giang-ho-ky-ngo-website` (chỉ để đối chiếu)

## Chạy

```powershell
npm install
npm run dev        # http://localhost:3000 (mock API)
npm run build      # build production
npm run lint       # eslint
npm run typecheck  # tsc
npm test           # unit test cho lib (node --test)
```

## Trang

| Route | File | Bản gốc |
|---|---|---|
| `/` | `src/app/page.tsx` | `Pages/Index.cshtml` |
| `/tin-tuc` | `src/app/tin-tuc/page.tsx` | `Pages/News.cshtml` |
| `/tin-tuc/danh-muc/{slug-chuyên-mục}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `Pages/News.cshtml` |
| `/tin-tuc/{slug-bài}` | `src/app/tin-tuc/[slug]/page.tsx` | `Pages/NewsDetail.cshtml` |

Bảng xếp hạng nằm trong trang chủ (`#section-ranking`), không có route riêng.

Trang landing (`Pages/Landing.cshtml`) của bản gốc **không** nằm trong template này.

## Dữ liệu mock

Template chỉ chạy mock: `.env` và `.env.example` đặt `NEXT_PUBLIC_API_MODE=mock`; mọi API trả dữ liệu giả từ route cùng origin.
Nhánh `real` trong code chỉ giữ để đối chiếu với live khi đo (đặt `NEXT_PUBLIC_API_MODE=real` trong `.env.local`), không dùng khi giao template.

- Mỗi chuyên mục 30 bài (bài viết tay giữ nguyên + bài sinh tất định ở `src/mocks/data/posts.ts`): slug duy nhất, ngày giảm dần, nhãn HOT/NEW xen kẽ, có tiêu đề dài. Mọi slug mở được trang chi tiết; "Tin khác" ≥ 5 bài.
- Bảng xếp hạng: 100 dòng mỗi scope (`all`, `area`), `id` duy nhất, lực chiến giảm dần, tên có dấu/ký tự đặc biệt/tên dài.
- Route mock đọc tham số: `posts` nhận `category_id`, `limit`, `page` (từ 1); `posts-related` nhận `post_id`, `limit`; `GetRanking` nhận `scope`, `limit` (`mode` chưa phân biệt).
- Kiểm tra: `src/mocks/mock-data.test.ts` (chạy trong `npm test`).
- Request ngoài origin còn lại khi chạy: script footer Vplay (`website-assets-cdn.vtvlive.vn`, tắt bằng `NEXT_PUBLIC_VPLAY_FOOTER_ENABLED=false`) và font Manrope do script đó nạp (`fonts.googleapis.com`, `fonts.gstatic.com`).

Cơ chế:

```
Component -> hook useAsyncData -> getSdk()            src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/slides/ranking)  src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site  -> src/app/(mock-api)/**/route.ts
               real: tới host thật của VTVLive   (vplay.vn, game-services-api.vplay.vn)
```

Route mock có **đường dẫn y hệt API thật**, trả đúng định dạng JSON thật (snake_case),
nên parser và component chạy cùng một luồng ở cả hai chế độ.

| Lời gọi SDK | Endpoint | Mock data |
|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | `src/mocks/data/site-config.ts` |
| `sdk.news.getCategories()` | `GET /website-api/api/frontend/categories` | `src/mocks/data/categories.ts` |
| `sdk.news.getPosts()` | `GET /website-api/api/frontend/posts` | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slug\|id}` | `posts.ts` + `post-content.ts` |
| `sdk.news.getRelatedPosts(postId, limit)` | `GET /website-api/api/frontend/posts-related` | `posts.ts` |
| `sdk.slides.getSlides()` | `GET /website-api/api/frontend/slides` | `src/mocks/data/slides.ts` |
| `sdk.ranking.getRanking(params)` | `GET /api/Ranking/GetRanking` | `src/mocks/data/ranking.ts` |

Khi `API_MODE=real`, mọi route mock trả 404.

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin, theo chuyên mục (danh-muc/), chi tiết tin ([slug]/)
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── layout/               Khung dùng chung: header mobile, side menu, nav, footer nav, footer, GTM
│   ├── sections/home/        5 section trang chủ (mỗi section 1 file hoặc 1 thư mục block)
│   ├── sections/news/        Section của trang tin
│   └── ui/                   Thành phần tái sử dụng: SectionShell, Carousel, SiteLink...
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin site)
├── content/                  Nội dung tĩnh: nhân vật, menu, danh mục section
├── hooks/                    useAsyncData, useInView, useScrollToOnReady
├── lib/                      vtvlive-sdk (port từ sdk.js), sdk-client, format, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider (link động từ API config)
└── styles/                   cms-content.css (style nội dung bài viết CKEditor)
public/assets/                Ảnh, video, font — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (quy ước) · ASSET-MAP.md (ánh xạ asset gốc -> mới)
```

## Hệ đơn vị thiết kế (đọc trước khi sửa giao diện)

Bản gốc viết mọi kích thước bằng `vw` quy đổi từ file thiết kế. Template giữ đúng cơ chế đó
nhưng cho phép viết **thẳng số px trong file thiết kế**:

| Màn hình | Thiết kế gốc | 1 đơn vị Tailwind |
|---|---|---|
| Desktop (≥ 1025px) | rộng 1920px | `100vw / 1920` |
| Mobile + tablet (≤ 1024px) | rộng 1024px | `100vw / 1024` |

- `w-330` = rộng 330px trên thiết kế desktop; `mb:w-418` = rộng 418px trên thiết kế mobile.
- `fs-22` = cỡ chữ 22px thiết kế. `--spacing(8)` dùng trong giá trị tuỳ biến: `rounded-[--spacing(8)]`.
- Giá trị không co giãn thì ghi rõ đơn vị: `border-[2px]`, `max-h-[650px]`.
- Variant: `mb:` (≤ 1024px), `pc:` (≥ 1025px), `tablet:` (768–1024px).

Khai báo tại `src/app/globals.css`. Chi tiết quy ước: [docs/NAMING.md](docs/NAMING.md).

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, giấy phép footer.
4. `src/config/api.config.ts`: ID chuyên mục tin (`NEWS_CATEGORY_IDS`).
5. `src/content/*`: nhân vật, menu, danh mục section.
6. `public/assets/**`: thay ảnh/video **giữ nguyên tên file và kích thước** thì không phải sửa code.
7. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- Owl Carousel (jQuery) được thay bằng `components/ui/Carousel.tsx` với cùng cấu trúc và hành vi.
- `/tin-tuc/danh-muc/{slug}` mở đúng tab chuyên mục theo slug (bản gốc luôn mở tab đầu tiên).
- Danh sách bảng xếp hạng co theo khung giấy (bản gốc đặt cứng 650px/250px nên tràn khung khi màn hình hẹp).
- HTML bài viết được làm sạch bằng DOMPurify trước khi hiển thị.
- Route đổi theo quy chuẩn: `/tin-tuc`, `/tin-tuc/danh-muc/{slug}`, `/tin-tuc/{slug}` (bản gốc: `/News`, `/NewsDetail/{slug}/{id}`); chi tiết tin chỉ dùng slug.
- Anchor điều hướng đổi từ `#page2…#page5` sang `#section-announcement…#section-ranking`.
- Logo Vplay ở hero dùng file local thay vì CDN; GTM tắt mặc định ở chế độ mock.
- SDK chỉ port các module đang dùng (`site`, `news`, `slides`, `ranking`); bỏ `auth`, `device`.

## Khác quy chuẩn chung

- Không có `SDK_LANGUAGE` / `NEXT_PUBLIC_SDK_LANGUAGE`: bản gốc không gửi tham số ngôn ngữ cho Hub API.
- Không có `DESIGN` trong `site.config.ts` và không có `scale-layout.css`: site co giãn theo `vw` (không dùng khung scale cố định).
- Trang danh sách tin không phân trang bằng `?page=N`: bản gốc nạp tối đa 200 tin trong một trang; block `pagination` luôn rỗng và chỉ giữ lại để đúng khoảng cách layout.
- Mốc responsive duy nhất 1024px (`mb:` ≤ 1024px, `pc:` ≥ 1025px, `tablet:` 768–1024px); `--spacing` đổi từ `100vw/1920` sang `100vw/1024` ở `mb`.
- `GAMEHUBID` = 36; ảnh Open Graph `public/assets/images/common/img-share.jpg` là ảnh tự ghép 1200×630 (nền hero + logo + slogan) vì bản gốc trả 404; xem `docs/ASSET-MAP.md`.
- Block `news-banner-top` (hàng logo/nhãn/slogan của banner trang tin) là tên bổ sung, ghi ở Phụ lục A của STANDARD.md.
