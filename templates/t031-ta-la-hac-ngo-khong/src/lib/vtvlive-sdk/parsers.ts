import type {
  Category,
  Post,
  RankingEntry,
  RawCategory,
  RawPost,
  RawRankingItem,
  RawSiteConfig,
  SiteConfig,
} from "./types.ts";

/**
 * Parser: chuyển JSON thô (snake_case) của API thành object camelCase.
 * Tương ứng các lớp DTO trong `Models/Api/*.cs` của source gốc.
 */

export function parsePost(post: RawPost): Post {
  return {
    id: post.id,
    gameId: post.game_id,
    categoryId: post.category_id,
    title: post.title,
    slug: post.slug,
    image: post.image,
    desc: post.desc,
    content: post.content,
    status: post.status,
    statusLabel: post.status_label,
    metaTitle: post.meta_title,
    metaDesc: post.meta_desc,
    createdAt: post.created_at,
    updatedAt: post.updated_at,
    publishedAt: post.published_at,
    category: post.category ? parseCategory(post.category) : undefined,
  };
}

export function parseCategory(category: RawCategory): Category {
  return {
    id: category.id,
    gameId: category.game_id,
    title: category.title,
    slug: category.slug,
    posts: category.posts?.map(parsePost) ?? [],
  };
}

export function parseSiteConfig(config: RawSiteConfig): SiteConfig {
  return {
    siteName: config.site_name,
    siteLogoUrl: config.site_logo_url,
    homeMetaTitle: config.home_meta_title,
    homeMetaDesc: config.home_meta_desc,
    homeMetaKeywords: config.home_meta_keywords,
    shareTitle: config.share_title,
    shareDesc: config.share_desc,
    shareThumb: config.share_thumb,
    webDomain: config.web_domain ?? "",
    fbPageLink: config.fb_page_link,
    fbGroupLink: config.fb_group_link,
    tiktokLink: config.tiktok_link,
    pageEventUrl: config.page_event_url,
    pageSupportUrl: config.page_support_url,
    pagePaymentUrl: config.page_payment_url,
    pageGiftcodeUrl: config.page_giftcode_url,
    introYoutubeEmbedLink: config.intro_youtube_embed_link,
    downloadIosLink: config.download_ios_link,
    downloadAndroidLink: config.download_android_link,
    downloadApkLink: config.download_apk_link,
    qrcodeImgLink: config.qrcode_img_link,
    linkH5: config.link_h5,
    linkHeaderHomepage: config.link_header_homepage,
    bannerLinks: [
      config.link_banner,
      config["link_banner 2"],
      config["link_banner 3"],
      config["link_banner 4"],
      config["link_banner 5"],
    ],
  };
}

/** Game Services trả key PascalCase hoặc camelCase tuỳ phiên bản -> gộp về một dạng. */
export function parseRankingItem(item: RawRankingItem): RankingEntry {
  return {
    id: item.Id || item.id,
    name: item.Name || item.name,
    server: item.Server || item.server,
    power: item.Power || item.power,
  };
}
