# T031 — Ta Là Hắc Ngộ Không (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://talahacngokhong.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc ASP.NET Core MVC + jQuery, dùng làm **template cho AI** sinh site game mới.
Đặt tên và tổ chức theo `../STANDARD.md` (cùng cấu trúc với `../t030-giang-ho-ky-ngo`).

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Swiper 11
- **Dữ liệu**: cùng endpoint và tham số với bản gốc, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t031-home-page` (chỉ để đối chiếu)

## Chạy

```powershell
npm install
npm run dev        # http://localhost:3006 (mock API)
npm run build      # build production
npm run lint       # eslint
npm run typecheck  # tsc
npm test           # unit test cho lib (node --test)
```

## Trang

| Route | File | Bản gốc |
|---|---|---|
| `/` | `src/app/page.tsx` | `Views/Home/Index.cshtml` |
| `/tin-tuc`, `?page=N` | `src/app/tin-tuc/page.tsx` | `Views/News/Index.cshtml` (`/danh-muc`) |
| `/tin-tuc/danh-muc/{slug}`, `?page=N` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `Views/News/Index.cshtml` (`/danh-muc/{slug}`) |
| `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` | `Views/News/Detail.cshtml` |

Trang landing (`Views/Landing`, `wwwroot/landing`) của bản gốc **không** nằm trong template này.
Trang tin dùng chung khung `components/layout/NewsPageFrame.tsx`; trang chủ dựng trong `src/app/page.tsx`.
Cả hai gồm header mobile, banner (`HeroSection` / `NewsBannerSection`), side menu, footer (giống `_Layout.cshtml`).

## Dữ liệu mock

Template chỉ chạy mock: `.env` và `.env.example` đặt `NEXT_PUBLIC_API_MODE=mock`; mọi API trả dữ liệu giả từ route cùng origin.
Nhánh `real` trong code chỉ giữ để đối chiếu với live khi đo (đặt `NEXT_PUBLIC_API_MODE=real` trong `.env.local`), không dùng khi giao template.

- Mỗi chuyên mục 30 bài (bài viết tay giữ nguyên + bài sinh tất định ở `src/mocks/data/posts.ts`): slug duy nhất, ngày giảm dần, nhãn HOT/NEW xen kẽ, có tiêu đề dài. Trang tin phân trang 8 bài/trang (4 trang); mọi slug mở được trang chi tiết.
- Bảng xếp hạng: 100 dòng mỗi tab (Server, Bang Hội, TOP Cụm), `id` duy nhất, lực chiến giảm dần, tên có dấu/ký tự đặc biệt/tên dài.
- Route mock đọc tham số: `posts` nhận `category_id`, `limit`, `page` (từ 1); `GetRanking` nhận `mode` (`user`/`guild`), `scope` (`all`/`area`), `limit`.
- Kiểm tra: `src/mocks/mock-data.test.ts` (chạy trong `npm test`).
- Request ngoài origin còn lại khi chạy: script footer Vplay (`website-assets-cdn.vtvlive.vn`, tắt bằng `NEXT_PUBLIC_VPLAY_FOOTER_ENABLED=false`) và font Manrope do script đó nạp (`fonts.googleapis.com`, `fonts.gstatic.com`).

Cơ chế:

```
Component -> hook useAsyncData -> getSdk()          src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/ranking)       src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site -> src/app/(mock-api)/**/route.ts
               real: tới host thật của VTVLive  (vplay.vn, game-services-api.vplay.vn)
```

Route mock có **đường dẫn y hệt API thật**, trả đúng định dạng JSON thật (snake_case).

| Lời gọi SDK | Endpoint | Mock data |
|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | `src/mocks/data/site-config.ts` |
| `sdk.news.getHomeCategories()` | `GET /website-api/api/frontend/home-categories` | `src/mocks/data/categories.ts` |
| `sdk.news.getPosts()` | `GET /website-api/api/frontend/posts?category_id=&limit=` | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slug)` | `GET /website-api/api/frontend/posts/{slug}` | `posts.ts` + `post-content.ts` |
| `sdk.ranking.getRanking({ mode, scope })` | `GET /api/Ranking/GetRanking?gameId=&mode=&scope=` | `src/mocks/data/ranking.ts` |

Mọi request Hub kèm `game_id` và `language_name`. Khi `API_MODE=real`, mọi route mock trả 404.

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin, danh sách theo chuyên mục, chi tiết tin
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── layout/               Khung dùng chung: NewsPageFrame, VideoModal, header mobile,
│   │                         side menu, section nav, footer nav, footer, GTM
│   ├── sections/home/        Hero, Announcement, Characters, Features, Ranking
│   ├── sections/news/        NewsBannerSection, NewsContentShell, NewsListSection, NewsDetailSection
│   └── ui/                   Thành phần tái sử dụng: SectionShell, Carousel, SiteLink...
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin site)
├── content/                  Nội dung tĩnh: nhân vật (môn phái), slide, menu, danh mục section
├── hooks/                    useAsyncData, useInView
├── lib/                      vtvlive-sdk, sdk-client, format, urls, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider (link động từ API config)
└── styles/                   cms-content.css (style nội dung bài viết)
public/assets/                Ảnh, font — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (quy ước) · ASSET-MAP.md (ánh xạ asset gốc -> mới)
```

## Hệ đơn vị thiết kế (đọc trước khi sửa giao diện)

Suy ra từ các giá trị `vw` trong `wwwroot/css/index.css` của bản gốc:

| Màn hình | Thiết kế gốc | 1 đơn vị Tailwind |
|---|---|---|
| Desktop (≥ 1025px) | rộng 1920px | `100vw / 1920` |
| Mobile + tablet (≤ 1024px) | rộng 1024px | `100vw / 1024` |

- `w-304` = rộng 304px trên thiết kế desktop; `mb:w-300` = rộng 300px trên thiết kế mobile.
- `fs-22` = cỡ chữ 22px thiết kế. `--spacing(8)` dùng trong giá trị tuỳ biến.
- Giá trị không co giãn ghi rõ đơn vị: `border-[2px]`, `text-[14px]`.
- Giá trị `vw` gốc không ra số px thiết kế tròn, hoặc không bị ghi đè ở mobile, giữ nguyên dạng `vw`: `top-[26vw]`.
- Variant: `mb:` (≤ 1024px), `pc:` (≥ 1025px). Một breakpoint duy nhất 1024px.

Khai báo tại `src/app/globals.css`. Chi tiết quy ước: [docs/NAMING.md](docs/NAMING.md).

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, giấy phép footer.
4. `src/content/*`: nhân vật (môn phái), slide, menu, danh mục section.
5. `public/assets/**`: thay ảnh **giữ nguyên tên file và kích thước** thì không phải sửa code.
6. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- **Gọi API từ trình duyệt**: bản gốc gọi API ở server rồi render HTML; template gọi qua SDK ở
  trình duyệt (cùng endpoint, cùng tham số) để thống nhất với các template khác và chạy được mock.
  Hệ quả: tin tức, bảng xếp hạng hiện ra sau khi trang tải xong, không có sẵn trong HTML ban đầu.
- Owl Carousel (jQuery) của slider banner được thay bằng `components/ui/Carousel.tsx`.
  Slider tính năng vẫn dùng đúng Swiper 11 với cùng cấu hình.
- Hộp thoại video trailer có ở mọi trang (bản gốc chỉ có ở trang chủ, nên nút trailer trên
  banner của trang tin bấm không ra gì). Ảnh nút trailer dùng đường dẫn tuyệt đối (bản gốc dùng
  đường dẫn tương đối nên vỡ ảnh ở `/tin-tuc/...` và `/tin-tuc/danh-muc/{slug}`).
- Icon game trên header mobile trỏ về trang chủ (bản gốc trỏ về trang landing).
- HTML bài viết được làm sạch bằng DOMPurify; ảnh trong bài co theo khung thay vì tràn ngang.
- Link từ API config có scheme không an toàn (`javascript:`, `data:`...) bị thay bằng `#`.
- Anchor điều hướng đổi từ `#page1…#page5` sang `#section-hero…#section-ranking`; link vào trang tin
  kèm `#section-news-list` / `#section-news-detail` (id `page-inner` của bản gốc vẫn còn trên lớp nội dung
  vì link soạn trên CMS dùng anchor này).
- Trang chi tiết không tìm thấy bài hiện thông báo trong khung tin (bản gốc trả trang lỗi 404).
- Route `/news` (đường dẫn mặc định của MVC) không được dựng lại; `/danh-muc` đổi thành `/tin-tuc` theo quy chuẩn.
- Khung ảnh QR (`bg-qrcode.png`) không vẽ vì file không tồn tại ở cả repo lẫn bản live.
- Ảnh chia sẻ Open Graph dùng bản local; GTM tắt mặc định ở chế độ mock.

## Khác quy chuẩn chung

- Hệ đơn vị vw: mốc duy nhất 1024px (`mb:` ≤ 1024px, `pc:` ≥ 1025px), không có variant `tablet:`.
- Giá trị `vw` gốc không quy tròn được ra px thiết kế giữ nguyên dạng `vw` (ví dụ `top-[26vw]`), có ghi chú tại chỗ dùng.
- Id `page-inner` của bản gốc còn trên lớp nội dung trang tin (link soạn trên CMS dùng anchor này), bên cạnh `section-news-list` / `section-news-detail`.
- API Hub kèm `language_name` (cấu hình `SDK_LANGUAGE`) và lấy chuyên mục qua `home-categories`, không có `categories`, `posts-related`, `slides` vì site không dùng.
- Chỉ giữ `favicon.ico` + `favicon.png`; bỏ `apple-touch-icon` và `favicon-16x16` của bản gốc.
- `SDK_CLIENT_ID` = `mock-client-id` (giá trị giả): source gốc không có client id, SDK bắt buộc có; template chỉ chạy mock.
