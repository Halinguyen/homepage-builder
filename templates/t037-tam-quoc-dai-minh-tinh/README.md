# T037 — Tam Quốc Đại Minh Tinh (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://tamquocdaiminhtinh.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc Vite + React + Redux, dùng làm **template cho AI** sinh site game mới.
Theo quy chuẩn chung của workspace: [../STANDARD.md](../STANDARD.md).

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Swiper 11
- **Dữ liệu**: gọi qua SDK, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t037-home-landing` (chỉ để đối chiếu)

## Chạy

```powershell
npm install
npm run dev        # http://localhost:3001 (mock API)
npm run build      # build production
npm run lint       # eslint
npm run typecheck  # tsc
npm test           # unit test cho lib (node --test)
```

## Trang

| Route | File | Bản gốc |
|---|---|---|
| `/` | `src/app/page.tsx` | `page/Home.tsx` |
| `/tin-tuc` | `src/app/tin-tuc/page.tsx` | `page/Tintuc.tsx` + `tintuc/Contents.tsx` |
| `/tin-tuc/danh-muc/{slug-chuyên-mục}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | (tab chuyên mục của `Contents.tsx`) |
| `/tin-tuc/{slug-bài}` | `src/app/tin-tuc/[slug]/page.tsx` | `tintuc/Detail.tsx` |

Phân trang: `?page=N` (trang 1 không ghi). Bảng xếp hạng là một section của trang chủ
(`#section-ranking`), không có route riêng. Slug chuyên mục mock: `huong-dan-10`, `tan-thu-11`, `su-kien-tin-tuc`.

**Không nằm trong template**: trang landing đăng ký sớm (`/dangkysom`, kèm đăng nhập, popup,
lật thẻ, nhiệm vụ) và trang chuyển hướng cửa hàng (`/go-to-store`).

## Chuyển mock sang API thật

Chỉ đổi cấu hình, không sửa code:

1. Copy `.env.example` thành `.env.local` (chỉ để đối chiếu với live, không dùng khi giao template).
2. Đặt `NEXT_PUBLIC_API_MODE=real` (và `GAMEHUBID` của game: prod 46, dev 1063).
3. Khởi động lại `npm run dev` / build lại.

```
Component -> hook useAsyncData -> getSdk()            src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/slides/ranking)  src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site  -> src/app/(mock-api)/**/route.ts
               real: tới host thật của VTVLive   (vplay.vn, game-services-api.vplay.vn)
```

Source gốc gọi API bằng axios + Redux thunk (`src/services/index.ts`); template gom các lời gọi
đó vào SDK, giữ nguyên endpoint và tham số.

| Lời gọi SDK | Endpoint | Mock data |
|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | `src/mocks/data/site-config.ts` |
| `sdk.news.getHomeCategories()` | `GET /website-api/api/frontend/home-categories` | `categories.ts` + `posts.ts` |
| `sdk.news.getPosts()` | `GET /website-api/api/frontend/posts` | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slugOrId}` | `posts.ts` + `post-content.ts` |
| `sdk.slides.getSlides()` | `GET /website-api/api/frontend/slides` | `src/mocks/data/slides.ts` |
| `sdk.ranking.getRanking({ mode, scope })` | `GET /api/Ranking/GetRanking` | `src/mocks/data/ranking.ts` |

Khi `API_MODE=real`, mọi route mock trả 404.

Tham số route mock: `posts` nhận `category_id`, `limit` (mặc định 100), `page` (từ 1, mỗi trang `limit` bài);
`GetRanking` nhận `scope` (`all` | `area`). Template giao ra chỉ chạy mock (`.env` và `.env.example` đều
`NEXT_PUBLIC_API_MODE=mock`); request ra ngoài khi chạy mock chỉ gồm font Google, script/ảnh footer Vplay trên
`website-assets-cdn.vtvlive.vn` và ảnh tĩnh.

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin, danh-muc/[category], chi tiết tin ([slug])
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── layout/               MobileNavigation, SideMenu, SiteFooter, GoogleTagManager, ScaleLayout, NewsPageFrame
│   ├── sections/home/        5 section trang chủ (hero, announcement, ranking, characters, features)
│   ├── sections/news/        NewsBannerSection, NewsListSection, NewsDetailSection, NewsContentShell
│   └── ui/                   SectionShell, SiteLink, ShineImage, ClientOnly, Pagination
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin site)
├── content/                  Nội dung tĩnh: tướng, ảnh tính năng, menu mobile (+ icon)
├── hooks/                    useAsyncData, useViewport, useScrollToOnReady
├── lib/                      vtvlive-sdk, sdk-client, format, urls, device, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider (link động từ API config)
└── styles/                   cms-content.css · scale-layout.css · features-slider.css
public/assets/                Ảnh, video, font — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (quy ước) · ASSET-MAP.md (ánh xạ asset gốc -> mới)
```

## Hệ đơn vị thiết kế (đọc trước khi sửa giao diện)

Khác T030 (dùng vw), site này dựng nội dung bằng **px trên một khung rộng cố định** rồi
phóng/thu cả khung bằng `transform: scale()` (`components/layout/ScaleLayout.tsx`, CSS ở `src/styles/scale-layout.css`):

| Màn hình | Khung dựng | Tỉ lệ scale |
|---|---|---|
| ≤ 768px | 768px | `vw / 768` |
| 769px – 1920px | 1920px | `vw / 1912` |
| > 1920px | 2560px | `vw / 2560` |

- 1 đơn vị spacing Tailwind = 1px, nên trong ScaleLayout class đọc thẳng ra px thiết kế:
  `w-880` = 880px trên khung, `pc:top-80` = cách trên 80px ở bản desktop.
- Cỡ chữ: `fs-18` = 18px; nơi cần giữ chiều cao dòng của thang cũ thì kèm `leading-28` (xem NAMING.md mục 4).
- Variant: `mb` (≤ 768px) · `pc` (≥ 769px) · `wide` (≥ 1921px, chưa dùng); mốc 1024px theo mục đích: `hero-full`, `news-wide`, `ranking-wide`.
- Trang cuộn trong `#scaleWrapper`, không cuộn trên `body`.
- Thành phần **ngoài** ScaleLayout (header mobile, menu trượt, side menu) không được scale:
  dùng vw hoặc px thật như bản gốc.

Chi tiết quy ước: [docs/NAMING.md](docs/NAMING.md).

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, giấy phép footer.
4. `src/content/*`: tướng, ảnh tính năng, menu.
5. `public/assets/**`: thay ảnh/video **giữ nguyên tên file và kích thước** thì không phải sửa code.
6. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- **Bảng xếp hạng mobile**: bản gốc đặt chiều cao bảng bằng `85vh` nên trên điện thoại màn hình cao
  bảng dài quá đáy section và bị cắt; template dùng 600px thiết kế để bảng luôn nằm trong section.
- **Slider tin**: template gọi `swiper.update()` khi khung chứa đổi kích thước. Đây chỉ là biện pháp
  phòng ngừa: bản live hiển thị đủ cỡ trong trình duyệt thật, và đo ở 360/414/600/768px (kể cả trễ ảnh
  2,5 giây, đổi kích thước cửa sổ liên tục) cho kết quả trùng live, nên không có khác biệt hiển thị.
- **Mục "BXH" trong menu mobile**: bản gốc trỏ tới `/rank` (route không tồn tại); template trỏ về `/#section-ranking`.
- **Tab chuyên mục trang tin**: bản gốc đổi tab bằng state (URL không đổi); template dùng link tới `/tin-tuc/danh-muc/{slug}` (theo quy chuẩn), giao diện giữ nguyên. Breadcrumb ở trang chi tiết cũng trỏ về chuyên mục của bài.
- HTML bài viết được làm sạch bằng DOMPurify; link từ API config bị chặn nếu là `javascript:`/`data:`.
- Ảnh slider tính năng và ảnh chia sẻ được chép về local thay vì tải từ CDN; GTM tắt mặc định ở chế độ mock.
- Bỏ Redux, axios, react-router, dayjs: dữ liệu đi qua SDK + hook `useAsyncData`.
- Các slider Swiper chỉ render trên trình duyệt (`ClientOnly`).

### Giữ nguyên dù có vẻ là lỗi của bản gốc

- **Font "SFU Sydney" không được nạp**: bản gốc khai báo font cho `body` nhưng quên import file
  font, nên bản live hiển thị bằng font mặc định của trình duyệt. Template giữ đúng như vậy;
  bật font bằng cách bỏ comment khối `@font-face` trong `src/app/globals.css`.
- Khung QR ở side menu hiển thị **logo game** (`site_logo_url`) thay vì ảnh QR.

## Khác quy chuẩn chung

- **Không có** `TopNav`, `FooterNav`, `SectionNav`, `VideoModal`: site không có các khối này.
- **Banner đầu trang tin** (`NewsBannerSection`) bọc lại `HeroSection` (cùng video, tiêu đề, thanh tải); chỉ đổi `data-section` thành `news-banner`.
- **Variant mốc 1024px** theo mục đích: `hero-full` (hero hiện video desktop, logo, thanh tải), `news-wide` (trang tin) và `ranking-wide` (chữ bảng xếp hạng 24px); `wide` đã khai báo nhưng chưa có class dùng.
- **Tab chuyên mục** lấy từ `sdk.news.getHomeCategories()` (đúng như bản gốc) nên không có route mock `/categories`; "Tin khác" ở trang chi tiết lấy bằng `sdk.news.getPosts({ categoryId })` nên không có `getRelatedPosts`.
- **`useViewport()`** trả `{ width, isDesktop }` (hook `useMediaQuery` đi kèm trong cùng file).
- **Cỡ chữ cũ của Tailwind** (`text-lg`...) đổi thành `fs-* leading-*` để giữ đúng chiều cao dòng, nên có chỗ `fs-18 leading-28`.
- **Mock đủ nhiều để phân trang**: mỗi chuyên mục 24 bài (3 trang × 8 tin), bảng xếp hạng 100 dòng mỗi scope; bài viết tay giữ nguyên, bài còn lại sinh tất định trong `src/mocks/data/posts.ts` (không ảnh bìa vì giao diện không hiện). Kiểm bằng `npm test` (`src/mocks/mock-data.test.ts`).

## Lưu ý bảo mật về source gốc

File `.env.example` của source gốc chứa `VITE_APP_CLIENT_SECRET`. Giá trị này **không** được
chép sang template (trang chủ và trang tin không cần đăng nhập).
