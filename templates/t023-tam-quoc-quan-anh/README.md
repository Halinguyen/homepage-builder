# T023 — Tam Quốc Quần Anh (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://tamquocquananh.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc Vite + React + Redux + Tailwind, dùng làm **template cho AI** sinh site game mới.
Đặt tên và tổ chức theo quy chuẩn chung [../STANDARD.md](../STANDARD.md) (giống `../t030-giang-ho-ky-ngo`).

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Swiper 11
- **Dữ liệu**: gọi qua SDK dùng chung của các site Vplay, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t203-homepage` (chỉ để đối chiếu)

## Chạy

```powershell
npm install
npm run dev -- -p 3002   # http://localhost:3002 (mock API)
npm run build            # build production
npm run lint             # eslint
npm run typecheck        # tsc
npm test                 # unit test cho lib (node --test)
```

## Trang

| Route | File | `data-page` | Bản gốc |
|---|---|---|---|
| `/` | `src/app/page.tsx` | `home` | `src/page/Home.tsx` |
| `/tin-tuc` | `src/app/tin-tuc/page.tsx` | `news-list` | `src/page/Tintuc.tsx` |
| `/tin-tuc/danh-muc/{slug}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `news-list` | `src/page/Tintuc.tsx` (tab chuyên mục) |
| `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` | `news-detail` | `src/page/Detail.tsx` |

Phân trang danh sách tin: `?page=N` (trang 1 không ghi). Bảng xếp hạng nằm trong trang chủ
(`#section-ranking`), không có route riêng. Mọi đường dẫn dựng qua `src/lib/urls.ts`.

Không nằm trong template: trang landing, route `/callback` (đăng nhập), popup thể lệ,
và các API landing (giftcode, lịch sử...) — bản gốc có code nhưng trang web không dùng tới.

## Chuyển mock sang API thật

Chỉ đổi cấu hình, không sửa code:

1. Copy `.env.example` thành `.env.local` (chỉ để đối chiếu với live, không dùng khi giao template).
2. Đặt `NEXT_PUBLIC_API_MODE=real` (và `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID` của game).
3. Khởi động lại `npm run dev` / build lại.

```
Component -> useAsyncData / provider -> getSdk()     src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/slides/ranking)  src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site  -> src/app/(mock-api)/**/route.ts
               real: tới host thật (vplay.vn, game-services-api.vplay.vn)
```

Route mock có **đường dẫn y hệt API thật** và trả đúng định dạng JSON thật.

| Lời gọi SDK | Endpoint | Dùng ở | Mock data |
|---|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | mọi link động, QR, video trailer | `src/mocks/data/site-config.ts` |
| `sdk.news.getHomeCategories()` | `GET /website-api/api/frontend/home-categories` | tab chuyên mục (trang chủ và trang tin) | `categories.ts` + `posts.ts` |
| `sdk.news.getPosts(params)` | `GET /website-api/api/frontend/posts` | danh sách tin, tin khác | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slugOrId}` | chi tiết tin | `posts.ts` + `post-content.ts` |
| `sdk.slides.getSlides()` | `GET /website-api/api/frontend/slides` | slider section Tin Tức | `src/mocks/data/slides.ts` |
| `sdk.ranking.getRanking(params)` | `GET /api/Ranking/GetRanking` | bảng xếp hạng | `src/mocks/data/ranking.ts` |

Khi `API_MODE=real`, mọi route mock trả 404.

**Dữ liệu mock** đủ để thấy mọi trạng thái: mỗi chuyên mục 24 bài (6 trang × 4 tin), bảng xếp hạng 100 dòng mỗi
scope. Bài viết tay giữ nguyên, bài còn lại sinh tất định trong `src/mocks/data/posts.ts` (không ảnh bìa vì giao diện
không hiện). Route `posts` nhận `category_id`, `limit` (mặc định 100), `page` (từ 1, mỗi trang `limit` bài);
`GetRanking` nhận `scope` (`all` | `area`). Kiểm bằng `npm test` (`src/mocks/mock-data.test.ts`).
Template giao ra chỉ chạy mock (`.env` và `.env.example` đều `NEXT_PUBLIC_API_MODE=mock`); request ra ngoài khi
chạy mock chỉ gồm font Google, script/ảnh footer Vplay và ảnh tĩnh.

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin, danh sách theo chuyên mục (danh-muc/[category]), chi tiết tin ([slug])
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── pages/                Ghép trang phía trình duyệt (HomePageClient, NewsListPageClient, NewsDetailPageClient)
│   ├── layout/               ScaleLayout, TopNav, MobileNavigation, SideMenu, SiteFooter, VideoModal, NewsPageFrame, GoogleTagManager
│   ├── sections/home/        HeroSection, NewsSection, CharactersSection, ranking/ (RankingSection + RankingTableBlock), GallerySection
│   ├── sections/news/        NewsBannerSection, NewsListSection, NewsDetailSection
│   └── ui/                   SiteLink, ClientOnly, Pagination
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin site, khung thiết kế `DESIGN`)
├── content/                  Nội dung tĩnh: sections (id section), navigation (menu), characters (tướng theo phe), gallery
├── hooks/                    useAsyncData, useViewport, useSectionScroll
├── lib/                      vtvlive-sdk, sdk-client, urls, format, news, device, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider, NewsProvider (thay Redux store của bản gốc)
└── styles/                   cms-content.css · scale-layout.css · gallery-slider.css
public/assets/                Ảnh, font — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (bảng ánh xạ tên của site) · ASSET-MAP.md (ánh xạ asset gốc -> mới)
```

## Hệ đơn vị thiết kế

Site scale khung cố định (STANDARD.md mục 6.2): `--spacing: 1px`, nên **số trong class = px trên file thiết kế**
(`w-276` = 276px, `top-90` = 90px, `fs-22` = chữ 22px). Không dùng thang Tailwind mặc định (`w-4` = 16px).

Mọi kích thước là px thật trên khung thiết kế, rồi cả trang được phóng/thu bằng `transform: scale()`
cho vừa chiều rộng màn hình (`src/components/layout/ScaleLayout.tsx`, số liệu ở `DESIGN` trong
`src/config/site.config.ts`, style ở `src/styles/scale-layout.css`):

| Chiều rộng màn hình | Khung thiết kế | Bố cục |
|---|---|---|
| ≤ 768px | 768px | mobile |
| 769px – 1920px | 1920px | desktop |
| > 1920px | 2560px | desktop, nội dung nhỏ lại |

Variant (khai báo trong `globals.css`):

| Variant | Mốc | Dùng cho |
|---|---|---|
| `mb:` | ≤ 768px | bố cục mobile của nội dung trong khung scale |
| `pc:` | ≥ 769px | bố cục desktop của nội dung trong khung scale |
| `nav-full:` | ≥ 1024px | header (thanh menu ngang `top-nav` thay `mobile-header`), menu nổi `side-menu` phóng to lần 1 |
| `modal-wide:` | ≥ 1920px | popup `video-modal` bỏ lề ngang |
| `wide:` | ≥ 1921px | khung lớn (hiện chưa có class nào dùng) |

- Ảnh có 2 bản: không hậu tố = khung 1920, `--mb` = khung 768; chọn bằng `<picture><source media="(max-width: 768px)">`.
- Mỗi section cao đúng một màn hình thiết kế (1080px ở desktop). Trang cuộn bên trong `#scaleWrapper`,
  không cuộn trên `body`. Màn hình rộng hơn 1450px tự hít (snap) về đầu section.
- `top-nav`, `mobile-header`, `mobile-menu`, `side-menu`, `video-modal` nằm **ngoài** khung co giãn nên dùng px thật của màn hình.
- Cỡ chữ `fs-N`; chữ từng dùng `text-3xl`/`text-2xl` của Tailwind (kèm tỉ lệ dòng) được viết `fs-N leading-[...]` để giữ đúng chiều cao dòng.

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, giấy phép footer, link cố định.
4. `src/config/api.config.ts`: giới hạn số bản ghi, `HIDDEN_RANKING_IDS`.
5. `src/content/*`: menu, tướng theo phe (`characters.ts`), ảnh gallery.
6. `public/assets/**`: thay ảnh **giữ nguyên tên file và kích thước** thì không phải sửa code.
7. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- Vite SPA + React Router + Redux + axios → Next.js App Router + context provider + SDK dùng chung.
- id section đổi từ `banner / new / art / rank / slide` sang `section-hero / section-news / section-characters / section-ranking / section-gallery` (hash trên URL đổi theo); đầu các trang tin là `section-news-banner`.
- Route đổi từ `/tintuc`, `/tintuc/{slug}` sang `/tin-tuc`, `/tin-tuc/{slug}`; thêm `/tin-tuc/danh-muc/{slug}` (bản gốc chọn chuyên mục chỉ bằng state, không có URL).
- HTML bài viết được làm sạch bằng DOMPurify trước khi hiển thị; link từ API config bị chặn nếu là `javascript:` / `data:`.
- Link ngoài: bản gốc vừa `window.open` vừa để thẻ `<a target="_blank">` chạy (mở 2 tab). Template chỉ mở một tab; chưa có link thì vẫn báo "coming soon".
- Ảnh QR: dùng ảnh mặc định cho tới khi API config trả về (bản gốc hiện ảnh hỏng trong lúc chờ).
- Bảng xếp hạng: khi đổi tab lần đầu, bảng trống trong lúc nạp (bản gốc giữ dữ liệu tab cũ tới khi có dữ liệu mới).
- Tab tin đang chọn chỉ được nhớ khi chuyển trang trong site (bản gốc cũng vậy), không lưu qua lần tải lại. Nút "xem tất cả" ở trang chủ và nút "Quay lại" ở trang chi tiết trỏ tới `/tin-tuc/danh-muc/{tab đang chọn}`.
- Slider chỉ render ở trình duyệt (`ClientOnly`); HTML dựng sẵn từ server chưa có slider.
- GTM tắt mặc định ở chế độ mock; `<html lang="vi">` thay cho `lang="en"`.
- Bỏ: `/callback`, đăng nhập, popup thể lệ, `DynamicMetadata` (bản gốc đã tắt), các API landing.

## Khác quy chuẩn chung

- Không có `SDK_LANGUAGE` / `NEXT_PUBLIC_SDK_LANGUAGE`: bản gốc không gửi tham số ngôn ngữ cho Hub API.
- `styles/cms-content.css` chưa có luật nào: bản gốc không nạp CKEditor content styles, bài viết hiển thị theo Tailwind preflight (đã ghi trong file).
- Tab chuyên mục của cả trang chủ và trang tin lấy từ `sdk.news.getHomeCategories()` (bản gốc không gọi `categories`), nên SDK không có `getCategories()`/`getRelatedPosts()`; "Tin khác" dựng từ `getPosts({ categoryId })`. `getPosts({ hotFirst: false })` giữ thứ tự API (site dùng thứ tự riêng của bản gốc).
- Phân trang danh sách tin nạp hết tin (`API_LIMITS.newsListFetch`) rồi cắt trang ở trình duyệt; `?page=N` và chuyên mục đổi URL bằng `history.pushState` (không tải lại trang).
- `NewsListSection` / `NewsDetailSection` tự dựng khung nền + tiêu đề (hai trang khác kích thước, vị trí) nên không có `NewsContentShell`.
- File thêm ngoài danh sách chuẩn: `lib/news.ts` (+ `news.test.ts`: sắp xếp tin, định dạng ngày, cắt trang như bản gốc), `components/sections/section-props.ts` (props và media query chung của section), `providers/NewsProvider.tsx`, `content/gallery.ts`.
- Variant `nav-full` (1024px) và `modal-wide` (1920px) là mốc riêng; `min-[768px]:top-120` của nhãn 18+ trong `HeroSection` giữ nguyên mốc ≥ 768px của bản gốc (khác `pc:` ≥ 769px).
- Ảnh Open Graph `SITE.shareImage` trỏ thẳng CDN của bản gốc (chưa có file `common/img-share`); thư mục `public/favicon/` giữ nguyên bản gốc.
- Class `isIOSHome` / `isADRHome` (gắn bằng JS) và id `#scaleWrapper` / `#transformWrapper` giữ tên của bản gốc trong `styles/scale-layout.css`.
- Block `hero-actions` (nút Tải + Play trailer của hero ở mobile) và các tên hoạt ảnh / utility riêng được ghi ở Phụ lục A của STANDARD.md.

## Lưu ý bảo mật về source gốc

Bản gốc đưa `VITE_APP_CLIENT_SECRET` vào bundle trình duyệt. Template **không** mang giá trị này sang.
Mọi biến `NEXT_PUBLIC_*` đều lộ ra trình duyệt — không đặt secret vào đó.
