# T018 — Thần Ma Ảo Hoá (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://thanmaaohoa.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc (Next.js 14 + Tailwind 3 + MUI), dùng làm **template cho AI** sinh site game mới.
Theo quy chuẩn chung của workspace: [../STANDARD.md](../STANDARD.md).

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Swiper 11
- **Dữ liệu**: gọi qua SDK, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t018-than-ma-website` (chỉ để đối chiếu)

## Chạy

```powershell
npm install
npm run dev        # http://localhost:3003 (mock API)
npm run build      # build production
npm run lint       # eslint
npm run typecheck  # tsc
npm test           # unit test cho lib (node --test)
```

## Trang

| Route | File | Bản gốc |
|---|---|---|
| `/` | `src/app/page.tsx` | `src/app/page.tsx` |
| `/tin-tuc` | `src/app/tin-tuc/page.tsx` | `src/app/tin-tuc/[slug]` (chuyên mục đầu) |
| `/tin-tuc/danh-muc/{slug-chuyên-mục}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `src/app/tin-tuc/[slug]` |
| `/tin-tuc/{slug-bài}` | `src/app/tin-tuc/[slug]/page.tsx` | `src/app/detail-post/[slug]` |
| `/bang-xep-hang` | `src/app/bang-xep-hang/page.tsx` | `src/app/rank/page.tsx` |

Phân trang: `?page=N` (trang 1 không ghi). Slug chuyên mục mock: `tin-tuc-su-kien-5`, `huong-dan-tan-thu`, `dac-quyen-vip-2`.

Các trang landing / sự kiện của bản gốc **không** nằm trong template: `/ob`, `/bao-danh`,
`/dua-top`, `/bang-hoi`, các trang `/callback*` và phần đăng nhập, popup đi kèm.

## Chuyển mock sang API thật

Chỉ đổi cấu hình, không sửa code:

1. Copy `.env.example` thành `.env.local` (chỉ để đối chiếu với live, không dùng khi giao template).
2. Đặt `NEXT_PUBLIC_API_MODE=real` (và `GAMEHUBID` của game: 23; `NEXT_PUBLIC_SDK_ENV=dev` để dùng môi trường dev).
3. Khởi động lại `npm run dev` / build lại.

```
Component -> hook useAsyncData -> getSdk()                  src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/slides/ranking)       src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site  -> src/app/(mock-api)/**/route.ts
               real: tới host thật của VTVLive   (vplay.vn, game-services-api.vplay.vn)
```

Source gốc gọi API bằng các hàm fetch trong `src/services/index.ts`; template gom các lời gọi đó vào SDK,
giữ nguyên endpoint và tham số. Route mock có **đường dẫn y hệt API thật** và trả đúng định dạng JSON thật.

| Lời gọi SDK | Endpoint | Mock data |
|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | `src/mocks/data/site-config.ts` |
| `sdk.slides.getSlides()` | `GET /website-api/api/frontend/slides` | `src/mocks/data/slides.ts` |
| `sdk.news.getHomeCategories()` | `GET /website-api/api/frontend/home-categories` | `categories.ts` + `posts.ts` |
| `sdk.news.getPosts({ categoryId, limit })` | `GET /website-api/api/frontend/posts` | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slugOrId}` | `posts.ts` + `post-content.ts` |
| `sdk.ranking.getRanking({ mode, scope })` | `GET /api/Ranking/GetRanking` | `src/mocks/data/ranking.ts` |

Khi `API_MODE=real`, mọi route mock trả 404.

**Dữ liệu mock** đủ để thấy mọi trạng thái: mỗi chuyên mục 24 bài (3 trang × 10 tin; "Đặc quyền Vip" 24, "Hướng
dẫn Tân Thủ" 24, "Tin tức - Sự kiện" 24), bảng xếp hạng 100 dòng mỗi scope (`all`, `area`, `hero`). Bài viết tay giữ
nguyên, bài còn lại sinh tất định trong `src/mocks/data/posts.ts` (không ảnh bìa, UI dùng ảnh mặc định). Route `posts`
nhận `category_id`, `limit` (mặc định 100), `page` (từ 1, mỗi trang `limit` bài); `GetRanking` nhận `scope`. Kiểm bằng
`npm test` (`src/mocks/mock-data.test.ts`). Template giao ra chỉ chạy mock (`.env` và `.env.example` đều
`NEXT_PUBLIC_API_MODE=mock`); request ra ngoài khi chạy mock chỉ gồm font Google, script/ảnh footer Vplay và ảnh tĩnh.

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin, danh-muc/[category], chi tiết tin ([slug])
│   ├── bang-xep-hang/        Bảng xếp hạng
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── layout/               TopNav, MobileNavigation, SideMenu, SiteFooter, GoogleTagManager, ScaleLayout,
│   │                         KeyboardSectionPager, VideoModal, NewsPageFrame
│   ├── sections/home/        HeroSection, characters/, FeaturesSection, news/ (NewsSection + NewsTabsBlock)
│   ├── sections/news/        NewsBannerSection, NewsListSection, NewsDetailSection
│   ├── sections/ranking/     RankingSection
│   └── ui/                   SiteLink, Pagination, PostItem, HoverTooltip
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin site)
├── content/                  Nội dung tĩnh: nhân vật, menu
├── hooks/                    useAsyncData, useViewport, useScrollToOnReady, useGoHome
├── lib/                      vtvlive-sdk, sdk-client, format, urls, device, scroll, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider (link động từ API config)
└── styles/                   scale-layout.css (khung co giãn) · cms-content.css (CKEditor)
public/assets/                Ảnh, video — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (bảng ánh xạ) · ASSET-MAP.md (asset gốc -> mới)
```

## Hệ đơn vị thiết kế (site scale — đọc trước khi sửa giao diện)

Bản gốc **không dùng `vw`**. Nội dung được dựng bằng px cố định của bản thiết kế rồi
thu/phóng cả khối bằng `transform: scale(chiều rộng màn hình / chiều rộng thiết kế)`:

| Màn hình | Chiều rộng thiết kế |
|---|---|
| ≤ 768px (mobile) | 768px |
| 769px – 1920px (desktop) | 1920px |
| > 1920px | 2560px |

- `--spacing: 1px`: số trong class = px trên file thiết kế (`w-685` = 685px, `pc:top-367` = cách trên 367px ở desktop).
  Phần tử **ngoài** sân khấu `#transformWrapper` (thanh menu trên cùng, menu mobile, menu nổi, popup) dùng px thật.
- Cỡ chữ: `fs-20` = 20px; nơi cần giữ chiều cao dòng của thang cũ thì kèm `leading-28` (xem docs/NAMING.md mục 4).
- Variant: `mb` (≤ 768px) · `pc` (≥ 769px) · `wide` (≥ 1921px, chưa dùng) · `modal-wide` (≥ 1920px, chỉ popup video).
- Trang không cuộn trên `body`: vùng cuộn là `#scaleWrapper`; ở trang chủ trên máy tính,
  `#container-page` cuộn theo từng section (scroll-snap).
- Nhiều section có **hai bản markup** (mobile / desktop) và chỉ render một bản theo chiều rộng
  màn hình (`useViewport`). Một số khoảng đệm lại phụ thuộc **user agent** (`lib/device.ts`).

Chi tiết: `src/styles/scale-layout.css`, `src/components/layout/ScaleLayout.tsx`, [docs/NAMING.md](docs/NAMING.md).

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, link trailer, giấy phép footer.
4. `src/content/*`: nhân vật, menu.
5. `public/assets/**`: thay ảnh/video **giữ nguyên tên file và kích thước** thì không phải sửa code.
6. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- Bỏ MUI: `Modal` → `layout/VideoModal`, `Pagination` → `ui/Pagination` (sao lại kích thước, màu, font).
- Bỏ `react-tippy` (không chạy với React 19): khung mô tả kỹ năng dùng `ui/HoverTooltip`.
- Bỏ `axios`, `dayjs`, `md5`, `js-cookie`: gọi API bằng SDK (`fetch`), định dạng ngày tự viết.
- Tin tức, chi tiết tin, meta trang được nạp ở **trình duyệt** (bản gốc nạp một phần ở server)
  để dùng được mock; title/description đặt tĩnh trong `site.config.ts`.
- Ảnh và video lấy từ `public/assets` thay vì CDN `website-assets-cdn.vtvlive.vn`.
- HTML bài viết được làm sạch bằng DOMPurify; link từ API config bị chặn nếu là `javascript:` / `data:`.
- Nút cách chơi (mobile) trỏ tới `/tin-tuc/{slug}` nội bộ thay vì URL tuyệt đối của site thật.
- Phím mũi tên chuyển section: không tự cuộn khi vừa tải trang (bản gốc có gọi một lần).
- Không bật `cacheComponents` của Next.js (lý do ghi trong `next.config.ts`).
- **Phân trang trang tin** (`?page=N`) và **route danh mục** (`/tin-tuc/danh-muc/{slug}`): bản gốc giữ trang trong state, template dùng URL theo quy chuẩn; giao diện giữ nguyên.
- **Favicon**: chỉ giữ `public/favicon.ico` và `public/favicon.png`; bỏ `site.webmanifest` và các icon Android vì không được tham chiếu.

## Khác quy chuẩn chung

- **Không có** `FooterNav`, `SectionNav`: site không có các khối này. `KeyboardSectionPager` (phím mũi tên chuyển section) là thành phần riêng của site, đã ghi vào Phụ lục A của STANDARD.
- **Bảng xếp hạng là trang riêng** (`/bang-xep-hang`, section `ranking` ở `sections/ranking/`), không phải section trang chủ; nút "BXH" ở hero dẫn tới trang này.
- **`toSafeUrl` trả `""`** (không phải `"#"`) khi URL thiếu hoặc không an toàn, đúng như bản gốc (link chưa cấu hình có `href=""`).
- **Header tách hai file nhưng ghép trong `app/layout.tsx`** (`TopNav` + `MobileNavigation` trong khung `header-frame`), vì site dùng một RootLayout chung cho mọi trang thay vì mỗi trang tự ghép.
- **Section nhân vật** có hai file markup riêng cho desktop/mobile (`CharactersDesktop`, `CharactersMobile`), mỗi file là một `<section data-section="characters">` hoàn chỉnh (không phải block).
- **Variant `modal-wide`** (≥ 1920px) giữ mốc `xl` của bản gốc cho popup video; `md` của bản gốc (769px) = `pc`.
- **Id khung viết camelCase** (`#scaleWrapper`, `#transformWrapper`) giống T037; `#home-footer` và `#site-footer` là hai vị trí của cùng block `site-footer`.
- **Asset nhân vật** có thêm `info--mb.png` (tên cách chơi) và `btn-playstyle--mb.png` (nút xem cách chơi), chỉ có bản mobile.
- **SDK `getPosts` không sắp xếp theo nhãn HOT/NEW** (T037 có): bản gốc T018 giữ nguyên thứ tự API.
- **Client ID** (`NEXT_PUBLIC_SDK_CLIENT_ID`) là giá trị công khai của bản gốc (`NEXT_PUBLIC_APP_CLIENT_ID`).

## Lưu ý bảo mật về source gốc

Client secret đăng nhập có trong `.env` của bản gốc **không** được chép sang (trang chủ, tin tức,
chi tiết tin và bảng xếp hạng không cần đăng nhập).
