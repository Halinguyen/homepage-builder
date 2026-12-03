/**
 * LAYOUT/LogoAge — nhãn giới hạn độ tuổi 18+ (bản gốc: `.logo-age`).
 *
 * Desktop: dính cố định ở mép trái màn hình, bên dưới thanh điều hướng section.
 * Mobile : nằm ngay dưới header, cuộn theo trang (định vị tuyệt đối theo trang).
 * Không bắt sự kiện chuột.
 */
const IMAGE_DIR = "/assets/images/common";

export function LogoAge() {
  return (
    <div
      data-block="logo-age"
      className="pointer-events-none fixed top-[calc(15%+var(--spacing)*520)] left-20 z-3 w-308 mb:absolute mb:top-130 mb:left-6 mb:w-149"
    >
      <img
        src={`${IMAGE_DIR}/badge-age-18.png`}
        alt="18+"
        className="block h-auto w-full mb:hidden"
      />
      <img
        src={`${IMAGE_DIR}/badge-age-18--mb.png`}
        alt="18+"
        className="hidden h-auto w-full mb:block"
      />
    </div>
  );
}
