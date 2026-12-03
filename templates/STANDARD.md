# Quy chuẩn chung cho mọi site template

Tài liệu gốc (source of truth) về cách đặt tên và tổ chức cho **mọi** thư mục `t0xx-*` trong workspace.
Mục tiêu: người hoặc AI đọc một site là hiểu được mọi site — cùng route, cùng tên section/block,
cùng cấu trúc thư mục, cùng quy tắc asset/CSS, cùng cách gọi API.

- Quy chuẩn **không được làm đổi giao diện**. Mọi lần chuẩn hoá phải chứng minh bằng ảnh chụp trước/sau
  giống nhau từng điểm ảnh (mục 11).
- Chỗ nào site có đặc thù thật (ví dụ hệ đơn vị scale), ghi rõ trong README của site, mục
  "Khác quy chuẩn chung", kèm lý do.
- Tên nào chưa có trong danh sách: chọn theo nghĩa, thêm vào **Phụ lục A** cuối file này để site sau dùng lại.

---

## 1. Route (chữ thường, không dấu, nối bằng gạch ngang)

| Trang | Route | File | `data-page` |
|---|---|---|---|
| Trang chủ | `/` | `src/app/page.tsx` | `home` |
| Danh sách tin (chuyên mục mặc định) | `/tin-tuc` | `src/app/tin-tuc/page.tsx` | `news-list` |
| Danh sách tin theo chuyên mục | `/tin-tuc/danh-muc/{slug-chuyên-mục}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `news-list` |
| Chi tiết tin | `/tin-tuc/{slug-bài}` | `src/app/tin-tuc/[slug]/page.tsx` | `news-detail` |
| Bảng xếp hạng (chỉ khi site có trang riêng) | `/bang-xep-hang` | `src/app/bang-xep-hang/page.tsx` | `ranking` |

- Phân trang: query `?page=N` (N bắt đầu từ 1, trang 1 không ghi).
- Chi tiết tin chỉ dùng slug (`sdk.news.getPost(slug)`); thiếu slug thì dùng id ở vị trí slug.
- Anchor trong trang: `#section-{tên-section}` (ví dụ `#section-ranking`).
- Mọi đường dẫn được dựng qua hàm trong `src/lib/urls.ts`, không viết chuỗi route tay trong component.
- Route mock API giữ **y hệt đường dẫn API thật** (kể cả chữ hoa như `/api/Ranking/GetRanking`) — đây là ngoại lệ duy nhất.

## 2. Page → Section → Block → Element

Thuộc tính DOM bắt buộc:

| Cấp | Thuộc tính | Ví dụ |
|---|---|---|
| Page | `data-page` trên phần tử bọc ngoài cùng của trang | `data-page="home"` |
| Section | `<section data-section="..." id="section-...">` | `data-section="ranking"` |
| Block | `data-block="..."` | `data-block="ranking-table"` |
| Element | `data-element="..."` (chỉ khi cần nhận diện) | `data-element="section-title"` |

### 2.1 Section (danh sách đóng)

| `data-section` | Ý nghĩa | Tên cũ đã gặp |
|---|---|---|
| `hero` | Màn đầu: logo, slogan, video, nút tải/chơi | `#page1`, `section1` |
| `announcement` | Cụm tổng hợp: tải game + slider banner + tab tin + link nhanh | `#page2` |
| `news` | Section trang chủ chỉ có tin (không kèm khối tải game) | — |
| `characters` | Nhân vật / tướng / môn phái / phe | `generals`, `factions` |
| `features` | Tính năng nổi bật (slider) | — |
| `ranking` | Bảng xếp hạng | `#rank`, `#bang-xep-hang` |
| `gallery` | Thư viện ảnh | — |
| `news-banner` | Phần đầu của các trang tin (banner/hero thu gọn) | — |
| `news-list` | Nội dung trang danh sách tin | `news-content` |
| `news-detail` | Nội dung trang chi tiết tin | `news-content` |

### 2.2 Block (dùng đúng tên khi trùng nghĩa)

| `data-block` | Ý nghĩa | Tên cũ đã gặp → đổi về tên này |
|---|---|---|
| `mobile-header` | Thanh đầu trang trên mobile | `header-mobile` |
| `mobile-menu` | Menu trượt trên mobile | — |
| `top-nav` | Thanh menu ngang trên desktop | `header-desktop`, `top-navigation` |
| `side-menu` | Menu nổi cạnh màn hình (tải game, QR, mạng xã hội) | `float-menu`, `right-menu`, `sidebar` |
| `section-nav` | Điều hướng giữa các section (chấm, mũi tên) | — |
| `footer-nav` | Dải link cuối trang của site | `home-footer` |
| `site-footer` | Footer Vplay (widget ngoài) | — |
| `video-modal` | Popup video | `video-popup`, `video-trailer` |
| `hero-top` | Hàng trên cùng trong hero (logo, nút) | — |
| `hero-title` | Ảnh/chữ slogan trong hero | `hero-slogan` |
| `hero-video` | Video nền hero | — |
| `hero-download` | Nút tải game nằm trong hero | — |
| `download` | Khối tải game (QR, store, APK) ngoài hero | `download-panel`, `download-notice` |
| `banner-slider` | Slider ảnh banner (slide từ API) | `top-slider`, `news-slider` (khi là slide ảnh), `BannerSlider` |
| `news-tabs` | Tab chuyên mục + danh sách tin ngắn ở trang chủ | `news-panel` |
| `quick-links` | Nhóm nút nhanh: nạp thẻ, giftcode, fanpage, CSKH | `center-menu` |
| `character-picker` | Danh sách chọn nhân vật/phe | `faction-picker`, `characters-picker` |
| `character-slider` | Slider nhân vật | `generals-slider`, `characters-slider` |
| `character-art` | Ảnh lớn nhân vật | `faction-art` |
| `character-info` | Tên, mô tả, chỉ số, kỹ năng của nhân vật | `faction-name`, `faction-stats`, `faction-skill`, `character-skill` |
| `character-video` | Video/nút video của nhân vật | `btn-play-character` |
| `features-slider` | Slider tính năng | — |
| `gallery-slider` | Slider thư viện ảnh | — |
| `ranking-tabs` | Tab loại bảng xếp hạng | — |
| `ranking-board` | Khung bao bảng xếp hạng | `ranking-frame` |
| `ranking-table` | Bảng dữ liệu xếp hạng | — |
| `category-tabs` | Tab chuyên mục ở trang danh sách tin | — |
| `post-list` | Danh sách bài viết | `news-list` (block) |
| `pagination` | Phân trang | — |
| `breadcrumb` | Đường dẫn trang chi tiết | — |
| `post-content` | Tiêu đề + ngày + nội dung bài | `article` |
| `related-posts` | "Tin khác" | `other-posts` |

### 2.3 Element (dùng chung)

`section-title` (ảnh/chữ tiêu đề section — **không** dùng block `*-title`), `section-inner` (lớp nội dung
phủ lên ảnh nền), `page-background` / `page-background-mobile`, `news-heading`, `post-item`,
`mobile-menu-overlay`, `scale-layout`, `falling-leaves`, `particles`.

## 3. Cấu trúc thư mục `src/`

```
src/
├── app/
│   ├── layout.tsx · page.tsx · globals.css
│   ├── tin-tuc/ …                         (mục 1)
│   └── (mock-api)/                        route mock, cùng đường dẫn API thật
├── components/
│   ├── layout/                            khung dùng chung nhiều trang
│   ├── sections/
│   │   ├── home/                          {Tên}Section.tsx, hoặc thư mục {tên-section}/ khi có ≥ 2 file block
│   │   ├── news/                          NewsBannerSection · NewsListSection · NewsDetailSection · NewsContentShell
│   │   └── ranking/                       (chỉ khi có trang /bang-xep-hang riêng)
│   ├── pages/                             (tuỳ chọn) {Tên}PageClient.tsx khi cả trang phải là client
│   └── ui/                                thành phần tái sử dụng, không gắn section cụ thể
├── config/      api.config.ts · site.config.ts
├── content/     nội dung tĩnh (nhân vật, menu, danh mục section) — kebab-case.ts
├── hooks/       use{Tên}.ts
├── lib/         vtvlive-sdk/ · sdk-client.ts · urls.ts · format.ts · sanitize-html.ts · device.ts (tuỳ chọn)
├── mocks/       mock-db.ts · mock-response.ts · data/*.ts
├── providers/   SiteConfigProvider.tsx (+ provider khác nếu cần)
└── styles/      cms-content.css (bắt buộc) · scale-layout.css (site scale) · file khác kebab-case.css
```

Không tạo thư mục khác ở cấp `src/` (ví dụ `services/`, `types/`): kiểu dữ liệu nằm trong
`lib/vtvlive-sdk/types.ts` hoặc cạnh component dùng nó.

### 3.1 Tên component layout (dùng đúng tên khi có chức năng tương ứng)

| File | Block | Ghi chú |
|---|---|---|
| `layout/MobileNavigation.tsx` | `mobile-header` + `mobile-menu` | tên cũ: `SiteHeader` (phần mobile) |
| `layout/TopNav.tsx` | `top-nav` | tên cũ: `TopNavigation`, `SiteHeader` (phần desktop) |
| `layout/SideMenu.tsx` | `side-menu` | tên cũ: `FloatMenu`, `RightMenu`, `FloatingButtons` |
| `layout/SectionNav.tsx` | `section-nav` | |
| `layout/FooterNav.tsx` | `footer-nav` | |
| `layout/SiteFooter.tsx` | `site-footer` | |
| `layout/VideoModal.tsx` | `video-modal` | tên cũ: `VideoTrailer` |
| `layout/GoogleTagManager.tsx` | — | |
| `layout/NewsPageFrame.tsx` | — | khung chung của các trang tin; tên cũ: `PageFrame` |
| `layout/ScaleLayout.tsx` | — | chỉ site scale (mục 6.2) |

`ui/`: `SiteLink`, `NavAnchor`, `SectionShell`, `SectionTitle`, `Carousel`, `Pagination`, `ClientOnly`, …
Tên file component = tên export, PascalCase. Section hậu tố `Section`, block tách file hậu tố `Block`.

### 3.2 Hook (cùng mục đích → cùng tên)

| Tên chuẩn | Dùng cho | Tên cũ |
|---|---|---|
| `useAsyncData` | nạp dữ liệu qua SDK (bắt buộc) | — |
| `useViewport` | đọc bề rộng / chế độ mobile-desktop | `useViewportWidth`, `useViewportMode` |
| `useInView` | phần tử vào khung nhìn | `useFullyInViewport` (nếu cùng nghĩa) |
| `useScrollToOnReady` | cuộn tới phần tử sau khi dữ liệu sẵn sàng | `useScrollIntoViewAfter`, `useHashScroll` |
| `useBodyScrollLock` | khoá cuộn khi mở popup/menu | — |
| `useSectionScroll` | cuộn/snap theo section | — |
| `useSwiper` | khởi tạo Swiper | — |

## 4. Kết nối dữ liệu (cách gọi API)

- Component chỉ gọi dữ liệu qua `useAsyncData(key, () => getSdk().<module>.<hàm>())`. Không `fetch` trực tiếp.
- SDK nằm ở `src/lib/vtvlive-sdk/` gồm `types.ts · errors.ts · http-client.ts · parsers.ts · modules.ts · index.ts`
  (+ `parsers.test.ts`), khởi tạo duy nhất ở `src/lib/sdk-client.ts` (`getSdk()`).
- Bề mặt SDK (chỉ port hàm site dùng):

| Hàm | Endpoint |
|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` |
| `sdk.news.getHomeCategories()` | `GET /website-api/api/frontend/home-categories` |
| `sdk.news.getCategories()` | `GET /website-api/api/frontend/categories` |
| `sdk.news.getPosts(params)` | `GET /website-api/api/frontend/posts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slugOrId}` |
| `sdk.news.getRelatedPosts(postId, limit)` | `GET /website-api/api/frontend/posts-related` |
| `sdk.slides.getSlides()` | `GET /website-api/api/frontend/slides` |
| `sdk.ranking.getRanking(params)` | `GET /api/Ranking/GetRanking` |

- Mock: mỗi endpoint dùng tới có một route handler trong `src/app/(mock-api)` cùng đường dẫn; dữ liệu ở
  `src/mocks/data/{site-config,categories,posts,post-content,slides,ranking}.ts`. Endpoint không dùng thì
  không có route mock, không có hàm SDK.
- Template **chỉ chạy mock**: mọi API trả dữ liệu giả từ route handler cùng origin, không kết nối host thật.
  `NEXT_PUBLIC_API_MODE=mock` là giá trị duy nhất trong `.env`/`.env.example`; nhánh `real` trong code chỉ giữ để
  đối chiếu với live khi đo, không dùng khi giao template. ID trong SDK không có ở source gốc thì dùng giá trị giả
  `mock-client-id` và ghi chú.

### 4.1 Dữ liệu mock (đủ để thấy mọi trạng thái giao diện)

- **Tin**: mỗi chuyên mục ≥ 24 bài (đủ ≥ 3 trang nếu site phân trang); slug duy nhất, ngày giảm dần, nhãn
  HOT/NEW/không nhãn xen kẽ, tiêu đề có dấu tiếng Việt và cả tiêu đề dài (để thấy cắt dòng). Mọi slug mở được trang
  chi tiết; nội dung lấy từ `post-content.ts` (có đoạn, tiêu đề phụ, chữ đậm, ảnh, danh sách). "Tin khác" ≥ 5 bài.
- **Bảng xếp hạng**: mỗi tab/scope 100 dòng, `id` duy nhất trong tab, giá trị giảm dần, tên có dấu và ký tự đặc biệt.
- **Slide/banner, cấu hình**: giữ số lượng và ảnh như live; không thêm file ảnh mới — ảnh bìa bài dùng xoay vòng
  ảnh có sẵn trong `public/assets/mock/`.
- **Ảnh trong dữ liệu mock chỉ trỏ vào `public/assets/mock/`** (`posts/`, `slides/`, `config/`…), **không bao giờ** trỏ vào
  file asset thật của template (`assets/images/**`). Cần cùng hình với một asset của template (logo, QR, icon app) thì
  chép một bản vào `assets/mock/config/`. Lý do: asset của template là slot thay được; nếu mock dùng chung file, người
  dùng thay slot sẽ tưởng đổi được dữ liệu API, và detector không phân biệt được hai vai trò. (Thư mục cũ
  `assets/images/mock/` detector vẫn hiểu, nhưng site mới dùng `assets/mock/`.)
- Sinh dữ liệu **tất định** (không `Math.random`, không `Date.now`) để SSR/CSR và ảnh chụp ổn định.
- Route mock tôn trọng tham số như API thật (`category_id`, `limit`, `page`, `scope`…) và trả đúng vỏ JSON thật.
- `src/mocks/mock-data.test.ts` kiểm tra số lượng, slug duy nhất, id duy nhất mỗi tab, mọi slug tìm được.

### 4.2 Đánh dấu nội dung từ API (để nền tảng không coi là slot)

Nội dung render từ API (ảnh/chữ bài viết, slide, logo/tên/QR từ `config`, bảng xếp hạng) **không phải slot**: người
dùng sửa ở CMS, không sửa trong template. Khung tĩnh bao quanh (nền khung tin, viền bảng rank, icon trang trí) vẫn là
asset của template như thường.

| Marker | Gắn lên | Giá trị |
|---|---|---|
| `data-api-source="<nguồn>"` | phần tử bọc **phần nội dung** render từ API (danh sách / item), **không** gắn lên khung tĩnh | `hub:config` · `hub:slides` · `hub:categories` · `hub:posts` · `ranking` |
| `data-api-fallback` (boolean) | `<img>`/phần tử hiển thị **ảnh dự phòng** khi API trống hoặc lỗi, lúc nó đang được render | — |

- Mọi ảnh/chữ bên trong `data-api-source` là dữ liệu API, trừ phần tử có `data-api-fallback`. Marker có thể gắn thẳng lên `<img>`
  (selector `closest` tính cả chính phần tử) và gắn qua hàm phụ `{...apiImageAttrs(source, isFromApi)}` (`src/lib/api-marker.ts`).
- Ảnh dự phòng là asset của template (slot thay được, nhãn "Ảnh dự phòng"): đặt tên `{loại}-{mô-tả}-default`
  (`img-slide-default.png`, `img-post-default--mb.jpg`) **và/hoặc** gán qua hằng `FALLBACK_*`
  (`const FALLBACK_LOGO = "/assets/images/common/logo-game.png"`), kèm `data-api-fallback` trên phần tử khi hiển thị.
  Hằng `FALLBACK_*` chỉ dùng cho ảnh dự phòng; file dùng cả làm ảnh tĩnh ở chỗ khác thì không tính là ảnh dự phòng.
- Ảnh trên CDN Hub (`static-cmshub.vtvlive.vn`) không bao giờ là slot, có marker hay không.
- Footer và widget do SDK Vplay vẽ dùng `data-vplay-widget` (nền tảng bỏ qua hoàn toàn), không dùng `data-api-source`.

```tsx
<div data-block="news-tabs" className="bg-[url(/assets/images/home/news/frame-news.png)]">   {/* khung tĩnh: slot */}
  <ul data-api-source="hub:posts">{posts.map((p) => <li key={p.id}>…</li>)}</ul>
  {posts.length === 0 && <img data-api-fallback src={FALLBACK_POST_IMAGE} alt="" />}
</div>
```

## 5. Config và biến môi trường

`src/config/api.config.ts` export: `API_MODE`, `IS_MOCK_API`, `SDK_ENV`, `SDK_APP_ID`, `SDK_CLIENT_ID`,
`SDK_LANGUAGE`, `SDK_DEBUG`, `API_LIMITS`, (tuỳ chọn) `NEWS_CATEGORY_IDS`, cờ bật/tắt dạng `IS_*_ENABLED`.
Tên cũ: `GAME_ID` → `SDK_APP_ID`, `CONTENT_LANGUAGE` → `SDK_LANGUAGE`.

`src/config/site.config.ts` export: `SITE_URL`, `SITE`, `PAGE_META`, `GTM_ID`, `VPLAY_FOOTER`,
(tuỳ chọn) `STATIC_LINKS`, `DESIGN` (thông số khung thiết kế; tên cũ `DESIGN_FRAME`).

`.env` / `.env.example` (cùng tên ở mọi site): `APP_URL`, `HUB_API_URL`, `GAMEHUBID` (ba giá trị cấu hình thật của một lần
triển khai: domain website · CMS Hub, vd `https://dev.vplay.vn/website-api` · id game trên hub), `NEXT_PUBLIC_API_MODE`,
`NEXT_PUBLIC_SDK_ENV`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `NEXT_PUBLIC_SDK_LANGUAGE`, `NEXT_PUBLIC_SDK_DEBUG`,
`NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_VPLAY_FOOTER_ENABLED`.
Ba biến đầu KHÔNG có tiền tố `NEXT_PUBLIC_`: `next.config.ts` khai `env: { GAMEHUBID, APP_URL, HUB_API_URL }` để Next ghi giá trị
vào bản build (code chạy trên trình duyệt đọc được), `api.config.ts` đọc `GAMEHUBID` → `SDK_APP_ID` và `HUB_API_URL` (rỗng = SDK dùng
host mặc định theo `SDK_ENV`), `site.config.ts` đọc `APP_URL` → `SITE_URL`, `sdk-client.ts` truyền `hubUrl = HUB_API_URL + "/api/frontend"`
khi API thật. Tên cũ: `NEXT_PUBLIC_SDK_APP_ID` → `GAMEHUBID`, `NEXT_PUBLIC_SITE_URL` → `APP_URL`.
Không bao giờ có secret trong file nào.

`src/lib/urls.ts` export: `HOME_PATH`, `NEWS_LIST_PATH`, `RANKING_PATH` (khi có), `buildNewsCategoryPath`,
`buildNewsDetailPath`, `buildSectionAnchor` (khi dùng), `toSafeUrl`.

`package.json` scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test` (`node --test` các file `*.test.ts`).
Test bắt buộc: `lib/format.test.ts`, `lib/urls.test.ts`, `lib/vtvlive-sdk/parsers.test.ts`.

## 6. CSS (`src/app/globals.css`)

### 6.1 Thứ tự khối trong file

1. `@import "tailwindcss"` + import `../styles/*.css`
2. `@theme` — token (spacing, font, màu, animate)
3. `@custom-variant`
4. `@utility`
5. `@font-face`
6. `@layer base`
7. `@keyframes` (cùng tên với `--animate-*`)

Mỗi khối có một dòng chú thích tiêu đề.

### 6.2 Hệ đơn vị — số trong class = px trên file thiết kế, ở mọi site

| Loại site | `--spacing` | Ghi chú |
|---|---|---|
| Site co giãn theo vw | `calc(100vw / {rộng-thiết-kế-desktop})`, ghi đè `calc(100vw / {rộng-thiết-kế-mobile})` ở `mb` | T030, T031, T025, T022 |
| Site scale khung cố định (`transform: scale()`) | `1px` | T018, T023, T037 |

- `w-330` luôn đọc là "330px trên file thiết kế". Không dùng thang Tailwind mặc định (`w-4` = 16px).
- Cỡ chữ: `@utility fs-* { font-size: --spacing(--value(number)); }` ở mọi site; viết `fs-22`.
- Giá trị không co giãn ghi rõ đơn vị: `border-[2px]`.

### 6.3 Variant (cùng tên ở mọi site)

| Variant | Site vw | Site scale |
|---|---|---|
| `mb:` | `max-width: {mốc}px` (mốc của site) | khung mobile (≤ 768px) |
| `pc:` | `min-width: {mốc+1}px` | khung desktop (≥ 769px) |
| `tablet:` | 768px – mốc (tuỳ chọn) | — |
| `wide:` | — | khung lớn (≥ 1921px) |

Không dùng `md:`, `lg:`, `xl:`, `max-md:` của Tailwind. Mốc riêng khác thì khai báo `@custom-variant` có tên
theo mục đích (ví dụ `nav-collapsed:`) và ghi trong README.

### 6.4 Token

- Màu: tên theo vai trò khi có vai trò chung — `--color-page` (nền trang), `--color-body` (chữ chính),
  `--color-primary` (màu thương hiệu; tên cũ `brand*`), `--color-primary-hover`, `--color-link-hover`,
  `--color-muted`, `--color-scroll-track`, `--color-scroll-thumb`. Màu riêng khác đặt theo sắc độ: `--color-gold`, `--color-crimson`.
- Font: `--font-sans` cho chữ thường; font trang trí `--font-{tên-font}` (kebab-case).
- Hiệu ứng: `--animate-{tên}` + `@keyframes {tên}`.
- Utility thanh cuộn: `scrollbar-{vùng}`.

## 7. Asset (`public/`)

```
public/
├── favicon.{ico,png}
└── assets/
    ├── fonts/                      {tên-font}.{ttf,woff2}
    ├── videos/                     {section}-{tên}--{pc|mb}.mp4
    ├── images/
    │   ├── common/                 dùng ở nhiều section/trang (logo, badge, img-share)
    │   ├── effects/                effect-{tên}[-N].png
    │   ├── layout/{block}/         mobile-header · mobile-menu · top-nav · side-menu · section-nav · footer-nav · video-modal
    │   ├── home/{section}/         theo data-section
    │   │   └── characters/[{nhóm}/]character-0N/   mỗi nhân vật một thư mục, tên file theo vai trò (dưới)
    │   ├── news/                   các trang tin
    │   └── ranking/                (chỉ khi có trang /bang-xep-hang)
    └── mock/                       chỉ dùng cho dữ liệu mock: posts/post-cover-0N · slides/slide-0N · config/…
```

Tên file thường: **`{loại}-{mô-tả}[--mb].{đuôi}`**, chữ thường, gạch ngang.

| Tiền tố | Dùng cho |
|---|---|
| `bg-` | ảnh nền |
| `btn-` | ảnh nút |
| `icon-` | biểu tượng nhỏ |
| `img-` | ảnh nội dung (kể cả `img-share` cho og:image, `img-qrcode`) |
| `title-` | ảnh chữ tiêu đề section |
| `text-` | ảnh chữ khác |
| `logo-`, `badge-` | logo, nhãn |
| `frame-` | khung trang trí bao nội dung |
| `line-` | đường kẻ |
| `decor-` | hoạ tiết trang trí khác |
| `effect-` | ảnh dùng cho hiệu ứng (lá rơi, hạt) |

Tên file trong thư mục nhân vật `character-0N/` (không tiền tố, cố định để thay ảnh không phải sửa code):
`art` · `thumb` · `thumb-active` · `name` · `faction` (huy hiệu phe) · `info` (mọi ảnh chữ mô tả: mô tả, thuộc tính,
chỉ số, lối chơi) · `skill` hoặc `skill-N` · `anim` (ảnh động) — kèm `--mb` khi có bản mobile.

Hậu tố: `--mb` bản mobile; video dùng `--pc` / `--mb`. Đổi tên asset thì cập nhật `docs/ASSET-MAP.md`.

## 8. Tài liệu trong mỗi site

- `README.md` đúng các mục theo thứ tự: Chạy · Trang · Chuyển mock sang API thật · Cấu trúc thư mục ·
  Hệ đơn vị thiết kế · Dùng làm template cho game khác · Khác biệt có chủ đích so với bản gốc ·
  Khác quy chuẩn chung (nếu có) · Lưu ý bảo mật về source gốc (nếu có).
- `docs/NAMING.md`: một dòng dẫn về `../../STANDARD.md`, sau đó **chỉ** các bảng ánh xạ của site
  (bản gốc → section, block, link config, route).
- `docs/ASSET-MAP.md`: bảng file gốc → file mới.
- `AGENTS.md`: giữ khối Next.js tự sinh; phần ghi chú riêng trỏ về `STANDARD.md`.

## 9. Chú thích code

Mỗi file component mở đầu bằng khối chú thích tiếng Việt:

```
/**
 * SECTION/HOME/RankingSection — mô tả một dòng (bản gốc: `#page5`).
 *
 * Block: liệt kê data-block từ trên xuống.
 * Dữ liệu: lời gọi SDK nào.
 * Hành vi: hiệu ứng, tương tác.
 */
```

Tiền tố: `PAGE:`, `SECTION/{page}/`, `BLOCK/{section}/`, `LAYOUT/`, `UI/`, `HOOK/`, `CONTENT/`, `MOCK`.

## 10. An toàn

HTML từ CMS qua `sanitizeCmsHtml` (DOMPurify); URL từ API qua `toSafeUrl`; slug qua `encodeURIComponent`
(trong `urls.ts`); link ngoài `target="_blank" rel="noopener noreferrer"`; không `console.log`; không secret.

## 11. Quy trình chuẩn hoá một site (không đổi giao diện)

1. Bật dev server của site; chụp mốc **trước**:
   `node _tools/measure/snapshot.mjs _tools/measure/shots/{site}/before http://localhost:{port} home=/ news-list={route-cũ} news-category={route-cũ} news-detail={route-cũ} [ranking={route-cũ}]`
2. Áp dụng quy chuẩn. Tìm sót tên cũ bằng grep.
3. Chụp mốc **sau** với cùng tên trang nhưng route mới; `node _tools/measure/compare.mjs …/before …/after`.
   Yêu cầu: mọi ảnh `GIỐNG`. Ảnh `KHÁC` phải xem `diff/` và sửa cho tới khi giống (trừ khi chứng minh được
   khác biệt do yếu tố ngẫu nhiên ngoài code — chạy lại `before` lần 2 để chứng minh).
4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` đều qua.
5. Chạy `NEXT_PUBLIC_API_MODE=real` mở các route mới, xác nhận có dữ liệu thật, không lỗi JS.

---

## Phụ lục A — Tên bổ sung (thêm khi gặp nghĩa mới, ghi site đã dùng)

| Loại | Tên | Ý nghĩa | Site |
|---|---|---|---|
| Block | `news-banner-top` | Hàng logo, nhãn tuổi, logo Vplay, slogan trong banner đầu trang tin | T030 |
| Element | `content-panel` · `content-panel-header` | Bảng nội dung viền đỏ của trang tin và thanh tiêu đề của bảng (tab/breadcrumb); tên cũ `news-panel` | T037 |
| Element | `category-tabs` · `post-list` | Hàng tab chuyên mục và danh sách tin ngắn nằm trong block `news-tabs` (trang chủ) | T037 |
| Variant | `hero-full` · `news-wide` | Cùng mốc `min-width: 1024px`: hero hiện video desktop, logo, thanh tải · bảng nội dung trang tin hẹp lại | T037 |
| Utility | `shine-overlay` (+ `animate-shine`) | Lớp bản sao ảnh có vệt sáng lướt qua (logo game); `ShineImage` dùng | T037 |
| Utility | `scrollbar-content` | Thanh cuộn đỏ cho vùng nội dung (bài viết, bảng xếp hạng); tên cũ `scrollbar-red` | T037 |
| Utility | `side-menu-scale` · `btn-mobile-menu` | Thu nhỏ side menu theo mốc màn hình · nút mở menu mobile 3 gạch | T037 |
| Màu | `--color-maroon` · `--color-crimson` | Nâu đỏ đậm (chữ tiêu đề tin) · đỏ viền bảng; tên cũ `brand-maroon`, `brand-red` | T037 |
| Màu | `--color-link-hover` | Cam sáng khi rê chuột lên link; cũng dùng cho ô trang đang chọn; tên cũ `hover-orange` | T037 |
| CSS | `styles/features-slider.css` | Ghi đè style Swiper của block `features-slider` (đặt ngoài `@layer` để thắng `opacity-*`) | T037 |
| Hàm URL | `buildPagePath(path, page)` · `buildSectionAnchor(section, path?)` | Thêm `?page=N` (trang 1 không ghi) · dựng `{path}#section-{tên}` | T037 |
| Config | `DESIGN` (`mobileWidth`, `desktopWidth`, `wideWidth`, `scaleBase`, `screenMax`) | Thông số khung scale của site scale; `ScaleLayout` đọc | T037 |
| Hook | `useViewport()` → `{ width, isDesktop }` | Dạng trả về của `useViewport` ở site scale (mobile ≤ 768px) | T037 |
| Component | `NewsBannerSection` | Bọc `HeroSection` với `data-section="news-banner"` khi hero dùng lại làm banner trang tin | T037 |
| Prop | `NewsPageFrame page` | `"news-list" \| "news-detail"` — ghi `data-page` | T037 |
| Block | `hero-actions` | Nút Tải + nút Play trailer của hero trên mobile (desktop dùng `hero-download`) | T023 |
| Variant | `nav-full` | `min-width: 1024px`: header chuyển từ `mobile-header` sang `top-nav`; `side-menu` phóng to lần 1 | T023 |
| Utility | `animate-title-bob` · `animate-pulse-glow` · `animate-wobble-glow` · `animate-float-scale` | Hoạt ảnh: tiêu đề section nhấp nhô · nút phóng to và sáng lên · nút lắc và phát sáng · nút phe đang chọn trôi nhẹ; tên cũ `TranslateY`, `logoPulse`, `logoTextSkew`, `decorFloatReverse` | T023 |
| Utility | `gallery-dot` · `gallery-dot-active` · `banner-dot` · `banner-dot-active` · `mobile-menu-frame` · `scrollbar-ranking` | Chấm slider (ảnh nền) của `gallery-slider` và `banner-slider` · khung ảnh của `mobile-menu` · thanh cuộn nâu bảng xếp hạng; tên cũ `myBullet`, `newsBullet`, `menu-mobile`, `custom-scrollbar` | T023 |
| Màu | `--leading-post-list` · `--font-fz-evil-empire` · `--font-fz-game-br` | Tỉ lệ dòng `calc(2 / 1.5)` (như `text-2xl`, giữ dạng calc để không bị làm tròn) · font trang trí theo tên file font; tên cũ `--font-FzEVIL`, `--font-FzGameBr` | T023 |
| CSS | `styles/gallery-slider.css` | Ghi đè style Swiper coverflow của block `gallery-slider` (class `gallery-swiper`) | T023 |
| Content | `content/characters.ts` (`CHARACTER_GROUPS`, `CharacterGroup`, `CharacterArt`) | Nhân vật chia theo phe/nhóm; tên cũ `generals.ts`, `FACTIONS` | T023 |
| Component | `ui/Pagination` · `ranking/RankingTableBlock` | Thanh phân trang dùng ảnh khung · bảng xếp hạng tách file block; tên cũ `NewsPagination`, `RankingTable` | T023 |
| Asset | `characters/{nhóm}/faction.png` · `characters/{nhóm}/character-0N/{art,art--mb}.png` | Nhân vật chia nhóm (phe): ảnh nút chọn phe nằm ở cấp nhóm, mỗi nhân vật một thư mục | T023 |
| Asset | `img-news-character.png` · `common/bg-news*` · `common/title-news*` | Ảnh nhân vật bên trái section `news` · nền và tiêu đề dùng chung giữa section `news` và các trang tin | T023 |
| Block | `section-sidebar` | Cột trái 243px (logo, ảnh tiêu đề dọc hoặc nút chọn nhân vật) của các section trang chủ bản desktop; tên cũ `sidebar` (không phải `side-menu`) | T018 |
| Block | `features-dots` | Hàng chấm chuyển slide đặt cạnh block `features-slider` | T018 |
| Element | `header-frame` | Khung dính trên cùng bao `top-nav` + `mobile-header`; tên cũ `top-navigation` | T018 |
| Variant | `modal-wide` | `min-width: 1920px` (breakpoint `xl` của bản gốc): popup `video-modal` bỏ lề ngang | T018 |
| Màu | `--color-primary-active` · `--color-muted` · `--color-line-soft` | Đỏ đậm của tab đang chọn / tiêu đề bài (tên cũ `brand-active`) · xám viền và chữ ngày giờ (tên cũ `line`) · đường kẻ nhạt giữa các tin | T018 |
| Hook | `useGoHome()` | Hàm xử lý mục "Trang chủ" của menu: về `/` ở trang con, cuộn về đầu trang ở trang chủ | T018 |
| Hook | `useScrollToOnReady(targetId, delayMs, options, rerunKey)` | Dạng tham số khi site cuộn tới một id cố định sau độ trễ (T037 dùng dạng không tham số đọc hash URL) | T018 |
| Hàm URL | `RANKING_PATH` · `isNewsDetailPath(pathname)` · `isNewsListPath(pathname)` | Đường dẫn `/bang-xep-hang` · phân biệt `/tin-tuc/{slug}` với `/tin-tuc` và `/tin-tuc/danh-muc/*` (ScaleLayout, SiteFooter dùng) | T018 |
| Component | `layout/KeyboardSectionPager` | Chuyển section bằng phím mũi tên lên/xuống; section tham gia có thuộc tính `data-pager`; không render gì | T018 |
| Component | `HeroSection name` | `"hero" \| "news-banner"` — ghi `data-section` và `id` (`NewsBannerSection` truyền `news-banner`) | T018 |
| Lib | `lib/scroll.ts` (`LAYOUT_IDS`, `scrollToPageTop`) | Id các phần tử khung của site scale (`scaleWrapper`, `transformWrapper`, `container-page`...) và hàm cuộn về đầu trang | T018 |
| Asset | `character-0N/info--mb.png` · `btn-playstyle--mb.png` | Ảnh chữ tên cách chơi (thuộc nhóm `info`) và nút "xem cách chơi" của nhân vật, chỉ có bản mobile | T018 |
| Asset | `videos/characters-skill-0N--pc.mp4` | Video kỹ năng phát nền ở section `characters` (desktop) | T018 |
| Block | `logo-age` (`layout/LogoAge`) | Nhãn 18+ nổi, dính mép trái trên desktop, nằm dưới header trên mobile (site không đặt nhãn trong hero) | T025 |
| Variant | `modal-phone` | `max-width: 576px`: popup `video-modal` thu nhỏ thêm một mức; tên cũ `phone` | T025 |
| Utility | `lh-{n}` | Chiều cao dòng n px thiết kế, đi cùng `fs-{n}`: `line-height: --spacing(--value(number))` | T025 |
| Component | `layout/VideoModal onClose` · `ui/IntroVideoButton` | Popup video (iframe lấy `STATIC_LINKS.introVideoEmbed`) tách khỏi nút mở popup; tên cũ gộp một file `IntroVideoButton` | T025 |
| Component | `ui/GameIntroBlock variant` | `"home" \| "news"` — cụm logo game, logo Vplay, slogan (`hero-title`), nút video dùng chung cho `HeroSection` và `NewsBannerSection` | T025 |
| SDK | `news.getPosts({ hotFirst })` | `false` giữ đúng thứ tự API (mới nhất trước) thay vì đưa bài HOT lên đầu (mặc định `true`) | T025 |
| Component | `providers/VideoModalProvider` · hook `useVideoModal()` | Popup video dùng chung cho nhiều nút mở (video giới thiệu + video từng nhân vật): provider render block `video-modal`, nút gọi `openVideo(youtubeId)`; tên cũ `VideoPopupProvider`, `useVideoPopup` | T022 |
| Element | `video-modal-overlay` · `download-notice` | Nền tối sau popup video (cũ block `popup-overlay`) · hộp thông báo chưa có link tải trong `mobile-menu` (cũ block `download-notice`; không dùng tên block `download` vì trùng khối tải game ở `announcement`) | T022 |
| Block | `section-nav` (khối bao nút nổi) | Với site chỉ có hai nút nổi (`btn-ranking` nhảy tới section xếp hạng, `btn-go-top`) thì `layout/SectionNav` bao chúng trong `<div data-block="section-nav">`; tên cũ `FloatingButtons` | T022 |
| Block | `character-info` (2 lớp) | Lớp thông tin (tên, cốt truyện, chỉ số) và lớp bảng kỹ năng cùng mang block `character-info`; tên cũ `character-skill` | T022 |
| Màu / Font | `--color-scroll-track` · `--color-scroll-thumb` · `--font-fzh-game-full` | Màu thanh cuộn trang tin (cũ `--color-news-scroll-*`) · font trang trí theo tên file `fzh-game-full.ttf` (cũ `--font-fzh`) | T022 |
| CSS | `--animate-title-bob` · `scale-play` | Tiêu đề section nhấp nhô (cũ keyframes `translate-y`) · nút play hero phóng to thu nhỏ (cũ keyframes `scale-play-btn`); keyframes cùng tên với `--animate-*` | T022 |
| Asset | `home/bg-home*.jpg` · `news/bg-news*.jpg` | Site dùng MỘT ảnh nền dài cho cả trang (section không có nền riêng) thì ảnh nền ở cấp `home/` · `news/`, không nằm trong `home/{section}/` | T022 |
| Asset | `mock/config/img-qrcode.png` | Ảnh QR của mock site-config (cũ `mock/img-qrcode.png`) | T022 |
| Block | `hero-title` (ảnh slogan) · `ranking-board` (khung bảng) · `character-info` (bọc các element `character-name` · `character-skill` · `character-stats`) | Block chuẩn dùng cho hero/ranking/characters của site vw một ảnh nền mỗi section | T031 |
| Element | `play-video-button` · `hero-socials` · `post-body` | Nút xem trailer trong `hero-top` · hàng nút mạng xã hội (desktop) · phần HTML cuộn của `post-content` (block `post-content` bọc cả tiêu đề) | T031 |
| Component | `sections/home/HeroSection name` | `"hero" \| "news-banner"`: hero dùng lại làm banner trang tin, `NewsBannerSection` bọc với `name="news-banner"` (id `section-{name}`); asset hero ở `home/hero/` | T031 |
| Utility | `shine-overlay` + `animate-shine` | Phiên bản vệt sáng của nút ảnh (ảnh phủ lên chính nó, `--animate-shine`), cùng tên với T037 | T031 |
| Anchor | `page-inner` (id lớp nội dung trang tin) | Giữ cạnh `section-news-list` / `section-news-detail` vì link CMS dùng anchor bản gốc | T031 |
| Section / Component | `ranking-banner` · `ranking/RankingBannerSection` | Banner đầu trang `/bang-xep-hang` (bọc `HeroSection name="ranking-banner"`, giống `news-banner`) | T029 |
| Component | `layout/SiteChrome currentPath isNavFirst` | Gom các lớp cố định ngoài ScaleLayout lặp ở mọi page: `MobileNavigation` + `SideMenu` + `LogoAge` + `SectionNav`; `isNavFirst` giữ thứ tự DOM của bản gốc | T029 |
| Block | `section-nav` (nút nổi sang trang khác) · `logo-age` (`layout/LogoAge`) | Nút nổi dẫn tới trang `/bang-xep-hang` (không nhảy section; asset `layout/section-nav/btn-ranking.png`) · nhãn 18+ nổi, ngoài ScaleLayout (cũng dùng ở T025) | T029 |
| Block | `gallery-slider` (slider coverflow gắn cứng) · `ranking-tabs` ảnh | Slider ở đáy `announcement` (`content/gallery-slides.ts`, desktop coverflow, mobile 1 ảnh): Hub có >= 1 slide thì BẮT BUỘC dùng ảnh slide thật, lặp vòng cho đủ ít nhất 5 ô (slide đầu vào banner, các slide còn lại vào coverflow; chỉ 1 slide thì lặp chính nó); Hub 0 slide mới dùng 5 ảnh CDN mặc định · hai tab ảnh của trang BXH | T029 |
| Variant / Utility | `header-compact` · `float-scale` · `lh-{n}` | `min-width: 640px` (logo header mobile thu nhỏ) · thu nhỏ nút nổi ngoài ScaleLayout theo mốc 769px (0.65) và từ 1024px (0.85), dùng thuộc tính `scale` · chiều cao dòng n px | T029 |
| Màu / Utility | `--color-crimson` (#970000 ở T029) · `--color-gold` · `--color-ash` · `animate-title-pop` · `scrollbar-ranking` | Nền header mobile · vàng của tab/mục đang chọn · xám dải footer-nav · logo hero nảy một lần (`title-pop`) · thanh cuộn xám bảng xếp hạng | T029 |
| Asset | `common/bg-news.png` · `home/announcement/frame-*` · `ranking/{bg-ranking,title-ranking,frame-ranking-board,btn-tab-*,icon-rank-N}` | Nền desktop dùng chung `announcement` và trang tin · các khung ảnh của section · bộ asset trang BXH | T029 |
