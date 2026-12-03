# T022 — Thời Không Chi Mộng (template Next.js + Tailwind)

Bản chuẩn hoá của site <https://thoikhongchimong.vplay.vn/>, dựng lại 1:1 (kể cả responsive)
từ source gốc ASP.NET MVC + bundle Vite/jQuery, dùng làm **template cho AI** sinh site game mới.

- **Stack**: Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Swiper · particles.js
- **Dữ liệu**: gọi qua SDK, mặc định trả **mock** nên chạy độc lập
- **Source gốc**: `../_sources/t022-web` (chỉ để đối chiếu)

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
| `/` | `src/app/page.tsx` | `Views/Home/Index.cshtml` (`/`) |
| `/tin-tuc` (chuyên mục đầu tiên) | `src/app/tin-tuc/page.tsx` | `Views/Home/News.cshtml` (`/Home/News`) |
| `/tin-tuc/danh-muc/{slug}` (vd `/tin-tuc/danh-muc/huong-dan-5`) | `src/app/tin-tuc/danh-muc/[category]/page.tsx` | `Views/Home/News.cshtml` (`/Home/News#{slug}`) |
| `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` | `Views/Home/NewsDetail.cshtml` (`/tin-tuc/{slug}`) |

Các trang landing của bản gốc (`Views/Landing`, `Views/Conhan`) **không** nằm trong template này.

## Chuyển mock sang API thật

Chỉ đổi cấu hình, không sửa code:

1. Tạo `.env.local` (copy từ `.env.example`).
2. Đặt `NEXT_PUBLIC_API_MODE=real` (và `GAMEHUBID` của game).
3. Khởi động lại `npm run dev` / build lại.

Cơ chế:

```
Component -> hook useAsyncData -> getSdk()            src/lib/sdk-client.ts
          -> VTVLiveWebSDK (site/news/slides/ranking)  src/lib/vtvlive-sdk
          -> fetch()
               mock: tới chính origin của site  -> src/app/(mock-api)/**/route.ts
               real: tới host thật của VTVLive   (vplay.vn, game-services-api.vplay.vn)
```

Bản gốc gọi các API này **từ server** (`Controllers/HomeController.cs`) rồi render sẵn HTML.
Template gọi đúng các endpoint đó **từ trình duyệt** qua SDK, cho thống nhất với các template khác.

| Lời gọi SDK | Endpoint | Mock data |
|---|---|---|
| `sdk.site.getConfig()` | `GET /website-api/api/frontend/config` | `src/mocks/data/site-config.ts` |
| `sdk.news.getCategories()` | `GET /website-api/api/frontend/categories` | `src/mocks/data/categories.ts` |
| `sdk.news.getPosts()` | `GET /website-api/api/frontend/posts` | `src/mocks/data/posts.ts` |
| `sdk.news.getPost(slugOrId)` | `GET /website-api/api/frontend/posts/{slug}` | `posts.ts` + `post-content.ts` |
| `sdk.news.getRelatedPosts(postId, limit)` | `GET /website-api/api/frontend/posts-related` (chỉ gọi khi bật `IS_RELATED_POSTS_ENABLED`) | `posts.ts` |
| `sdk.slides.getSlides()` | `GET /website-api/api/frontend/slides` | `src/mocks/data/slides.ts` |
| `sdk.ranking.getRanking({ mode, scope, limit })` | `GET /api/Ranking/GetRanking` (user/all, guild/all, user/area) | `src/mocks/data/ranking.ts` |

Khi `API_MODE=real`, mọi route mock trả 404.

### Dữ liệu mock (theo STANDARD 4.1)

- Mỗi chuyên mục ≥ 30 bài (bài có sẵn + bài sinh thêm tất định ở `posts-generated.ts`): slug duy nhất, ngày giảm dần,
  nhãn HOT/NEW xen kẽ, có tiêu đề dài; mọi slug mở được trang chi tiết. BXH: 100 dòng mỗi bảng (user/all, guild/all, user/area).
- Tham số route mock: `posts` nhận `category_id`, `limit`, `page` (từ 1); `posts-related` nhận `post_id`, `limit`;
  `GetRanking` nhận `mode`, `scope`, `limit`, `page`; `posts/{id|slug}` nhận id hoặc slug.
- Test: `src/mocks/mock-data.test.ts` (chạy trong `npm test`). `.env.example` cũng đặt `NEXT_PUBLIC_API_MODE=mock`.

API config của site này còn chứa 2 khoá riêng, được SDK đọc thành:
`ID_VIDEO_YOUTUBE` → `introYoutubeId` (video ở hero), `CHARACTER_VIDEO` → `characterYoutubeIds` (video 9 môn phái).

## Cấu trúc thư mục

```
src/
├── app/                      Route (trang) + globals.css + route mock API
│   ├── page.tsx              Trang chủ
│   ├── tin-tuc/              Danh sách tin, danh-muc/[category], [slug] (chi tiết)
│   └── (mock-api)/           Route handler giả lập API thật
├── components/
│   ├── layout/               Khung dùng chung: NewsPageFrame, MobileNavigation, SideMenu, SectionNav, SiteFooter, GTM
│   ├── sections/home/        HeroSection, CharactersSection, FeaturesSection + announcement/ + ranking/
│   ├── sections/news/        NewsBannerSection, NewsContentShell, NewsListSection, NewsDetailSection
│   └── ui/                   Thành phần tái sử dụng: PageBackdrop, SectionTitle, SiteLink, NavAnchor, ParticlesBackground...
├── config/                   api.config.ts (kết nối dữ liệu) · site.config.ts (thông tin site)
├── content/                  Nội dung tĩnh: nhân vật, menu, danh mục section
├── hooks/                    useAsyncData, useBodyScrollLock, useInView
├── lib/                      vtvlive-sdk, sdk-client, format, urls, sanitize-html
├── mocks/                    Dữ liệu mock + hàm truy vấn + helper tạo Response
├── providers/                SiteConfigProvider (link động) · VideoModalProvider (popup video)
└── styles/                   cms-content.css (style nội dung bài viết từ CMS)
public/assets/                Ảnh, font — đã đổi tên theo quy ước (docs/ASSET-MAP.md)
docs/                         NAMING.md (quy ước) · ASSET-MAP.md (ánh xạ asset gốc -> mới)
```

## Hệ đơn vị thiết kế (đọc trước khi sửa giao diện)

Bản gốc viết mọi kích thước bằng `vw` quy đổi từ file thiết kế. Template giữ đúng cơ chế đó
nhưng cho phép viết **thẳng số px trong file thiết kế**:

| Màn hình | Thiết kế gốc | 1 đơn vị Tailwind |
|---|---|---|
| Desktop (≥ 1025px) | rộng 1920px | `100vw / 1920` |
| Mobile + tablet (≤ 1024px) | rộng **768px** | `100vw / 768` |

- `w-519` = rộng 519px trên thiết kế desktop; `mb:w-752` = rộng 752px trên thiết kế mobile.
- `fs-26` = cỡ chữ 26px thiết kế. `--spacing(8)` dùng trong giá trị tuỳ biến: `rounded-[--spacing(8)]`.
- Ghi thẳng `vw` khi giá trị gốc không tròn px (vd logo `13.6666666667vw`) hoặc khi bản gốc
  không ghi đè giá trị desktop ở mobile.
- Giá trị không co giãn thì ghi rõ đơn vị: `border-[3px]`, `top-[35px]`.
- Variant: `mb:` (≤ 1024px), `pc:` (≥ 1025px).

Khai báo tại `src/app/globals.css`. Chi tiết quy ước: [docs/NAMING.md](docs/NAMING.md).

## Dùng làm template cho game khác

1. Copy cả thư mục này sang thư mục site mới (mỗi site một thư mục riêng).
2. `.env`: đổi `GAMEHUBID`, `NEXT_PUBLIC_SDK_CLIENT_ID`, `APP_URL`, GTM.
3. `src/config/site.config.ts`: tên game, meta SEO, link cố định, giấy phép footer.
4. `src/content/*`: nhân vật, menu, danh mục section.
5. `public/assets/**`: thay ảnh/font **giữ nguyên tên file và kích thước** thì không phải sửa code.
6. `src/mocks/data/*`: dữ liệu demo.

## Khác biệt có chủ đích so với bản gốc

- Dữ liệu nạp ở trình duyệt qua SDK (bản gốc render sẵn từ server), nên nội dung động
  hiện sau khi trang tải thay vì có ngay trong HTML.
- Route theo quy chuẩn: `/Home/News` → `/tin-tuc`; tab chuyên mục chọn bằng đường dẫn `/tin-tuc/danh-muc/{slug}` thay cho hash `#slug` (bấm tab đổi URL bằng `history.replaceState`, không tải lại trang).
- Anchor đổi từ `#section1`, `#bang-xep-hang` sang `#section-hero`, `#section-ranking`.
- Khối **"Tin khác"** ở trang chi tiết tin **tắt mặc định** để giống bản live (code gốc có khối
  này nhưng trên live nó không bao giờ hiện; phỏng đoán chưa xác minh: model server không ánh xạ
  `category_id`). Bật lại bằng `IS_RELATED_POSTS_ENABLED = true` trong `src/config/api.config.ts`.
- HTML bài viết được làm sạch bằng DOMPurify; link và ID video từ API config được kiểm tra trước khi dùng.
- Ảnh nhúng base64 trong CSS/HTML gốc (20 ảnh) được tách thành file trong `public/assets`.
- Logo Vplay ở hero dùng file local thay vì CDN; GTM tắt mặc định ở chế độ mock.
- Nhãn 18+ ở hero trỏ tới landing trên site thật (landing không thuộc template).
- Không port các phần CSS/JS bản gốc không dùng tới ở 3 trang này (popup nhận code, popup điểm danh, form VIP...).
- Popup video khi đóng gỡ `src` của iframe và không render iframe (bản gốc giữ iframe ẩn với `src` cũ), để video ngừng phát.
- Trang danh sách tin cuộn thanh tab lên đầu khung nhìn ngay khi vào trang (giống bản gốc, nơi `location.hash = slug` làm trình duyệt nhảy tới tab); bản gốc đôi khi không cuộn ở mobile khi URL đã có sẵn hash (lệch do thời điểm, không bắt chước).
- Hai ảnh `prev-icon.png` / `next-icon.png` mà CSS gốc tham chiếu không tồn tại (bản live trả 404) nên bỏ.

## Khác quy chuẩn chung

- Không có `SDK_LANGUAGE` / `NEXT_PUBLIC_SDK_LANGUAGE`: bản gốc không gửi tham số ngôn ngữ cho Hub API.
- Không có `DESIGN` trong `site.config.ts` và không có `scale-layout.css`: site co giãn theo `vw`, không dùng khung scale cố định.
- Trang danh sách tin không phân trang bằng `?page=N` (bản gốc nạp tối đa 100 tin mỗi chuyên mục trong một khung cuộn); không có block `pagination`.
- Mốc responsive duy nhất 1024px (`mb:` ≤ 1024px, `pc:` ≥ 1025px); `--spacing` là `100vw/1920` ở desktop và `100vw/768` ở `mb`.
- Mỗi trang dùng MỘT ảnh nền dài (`images/home/bg-home*.jpg`, `images/news/bg-news*.jpg`) quyết định chiều cao trang; các section xếp chồng
  trong lớp phủ phía trên và có chiều cao cố định để khớp phần hình tương ứng (`components/ui/PageBackdrop.tsx`). Vì vậy ảnh nền
  nằm ở cấp `home/` / `news/` thay vì trong thư mục từng section, và section không có ảnh nền riêng (không dùng `ui/SectionShell`).
  Thêm/bớt section thì phải thay ảnh nền tương ứng.
- Trang chủ không có `ui/SectionShell`; trang chủ ghép khung trực tiếp trong `app/page.tsx` (không có `HomePageFrame`).
- Popup video dùng chung cho nhiều nút mở (video giới thiệu ở hero, video 9 môn phái) nên là `providers/VideoModalProvider`
  (+ hook `useVideoModal`) thay vì cặp `layout/VideoModal` + `ui/IntroVideoButton`.
- Slider (Swiper) khởi tạo ngay trong từng section (cấu hình phụ thuộc DOM con của section), không dùng hook `useSwiper`.
- Slider banner (`banner-slider`) dùng `sdk.slides.getSlides()`; mock `slides` có sẵn 3 ảnh.
- Khối "Tin khác" (`related-posts`) tắt (`IS_RELATED_POSTS_ENABLED = false`) như bản live; hàm SDK và route mock `posts-related` vẫn có sẵn.
- Ảnh Open Graph trỏ thẳng CDN của CMS (`SITE.shareImage`), chưa có `common/img-share.jpg` local.
- Block `character-info` xuất hiện ở hai lớp của section `characters` (thông tin và bảng kỹ năng); `character-video` là khung video (desktop) hoặc nút play (mobile).

## Lưu ý bảo mật về source gốc

`appsettings.json` trong repo gốc chứa mật khẩu database và client secret ở dạng rõ.
Template **không** dùng và **không** chép các giá trị đó; chỉ dùng App ID và Client ID công khai.
