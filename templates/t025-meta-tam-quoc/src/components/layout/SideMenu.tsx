import { SiteLink } from "@/components/ui/SiteLink";
import { STATIC_LINKS } from "@/config/site.config";

/**
 * LAYOUT/SideMenu — bảng nổi cố định bên phải, CHỈ desktop (bản gốc: `.menu-right`).
 * Cả bảng được thu nhỏ còn 85% bằng transform như bản gốc.
 *
 * Element (từ trên xuống): ảnh QR, nút Chơi ngay, nút Google Play, nút App Store,
 * nút Group, nút Fanpage (2 nút này lấy link từ API config), icon game.
 * Các nút có class `btn-pulse`: phóng nhẹ liên tục khi rê chuột.
 */

const ASSET_DIR = "/assets/images/layout/side-menu";
const IMAGE_CLASS = "block h-auto w-full";
/** Hiệu ứng rê chuột của mọi nút ảnh (bản gốc: `.btns`). */
const BUTTON_CLASS = "block transition-all duration-200 hover:animate-logo-pulse-hover";
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** 3 nút lớn dùng link cố định. */
const PRIMARY_BUTTONS = [
  { href: STATIC_LINKS.playNow, image: "btn-play-now.png", title: "Chơi ngay" },
  {
    href: STATIC_LINKS.downloadAndroid,
    image: "btn-googleplay.png",
    title: "Tải game trên Google Play",
  },
  {
    href: STATIC_LINKS.downloadIos,
    image: "btn-appstore.png",
    title: "Tải game trên AppStore",
  },
];

export function SideMenu() {
  return (
    <aside
      data-block="side-menu"
      style={{ backgroundImage: `url(${ASSET_DIR}/bg-side-menu.png)` }}
      className="fixed top-1/2 right-5 z-101 flex h-973 w-193 flex-col items-center justify-center gap-5 bg-contain bg-no-repeat pt-20 [transform:translateY(-50%)_scale(0.85)] mb:hidden"
    >
      <div className="relative z-2 w-150">
        <img src={`${ASSET_DIR}/img-qrcode.jpg`} alt="QR code" className={IMAGE_CLASS} />
      </div>

      {PRIMARY_BUTTONS.map((button) => (
        <a
          key={button.image}
          href={button.href}
          title={button.title}
          {...NEW_TAB}
          className={`h-59 w-229 ${BUTTON_CLASS}`}
        >
          <img src={`${ASSET_DIR}/${button.image}`} alt="" className={IMAGE_CLASS} />
        </a>
      ))}

      <SiteLink
        linkKey="fbGroupLink"
        title="Group"
        {...NEW_TAB}
        className={`w-153 ${BUTTON_CLASS}`}
      >
        <img src={`${ASSET_DIR}/btn-group.png`} alt="" className={IMAGE_CLASS} />
      </SiteLink>
      <SiteLink
        linkKey="fbPageLink"
        title="Fanpage"
        {...NEW_TAB}
        className={`w-153 ${BUTTON_CLASS}`}
      >
        <img src={`${ASSET_DIR}/btn-fanpage.png`} alt="" className={IMAGE_CLASS} />
      </SiteLink>

      <div className="w-167">
        <img
          src="/assets/images/common/icon-game.png"
          alt="Game Icon"
          className={IMAGE_CLASS}
        />
      </div>
    </aside>
  );
}
