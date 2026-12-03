import type { HttpClient } from "./http-client.ts";
import {
  parseCategory,
  parsePost,
  parseRankingItem,
  parseSiteConfig,
  sortHotPostsFirst,
} from "./parsers.ts";
import type {
  Category,
  GetPostsOptions,
  GetRankingOptions,
  Post,
  RankingEntry,
  RawCategory,
  RawPost,
  RawRankingItem,
  RawSiteConfig,
  SdkConfig,
  SiteConfig,
  Slide,
} from "./types.ts";

/**
 * Các module nghiệp vụ của SDK. Tên module, tên hàm, endpoint và tham số
 * giữ nguyên theo sdk.js gốc để sau này có thể thay bằng SDK chính thức.
 *
 * BẢNG ENDPOINT (mock tương ứng nằm ở src/app/(mock-api)):
 *   sdk.site.getConfig()            GET {hub}/website-api/api/frontend/config?game_id=
 *   sdk.news.getHomeCategories()    GET {hub}/website-api/api/frontend/home-categories?game_id=
 *   sdk.news.getPosts()             GET {hub}/website-api/api/frontend/posts?game_id=&limit=&category_id=
 *   sdk.news.getPost(slugOrId)      GET {hub}/website-api/api/frontend/posts/{slugOrId}?game_id=
 *   sdk.slides.getSlides()          GET {hub}/website-api/api/frontend/slides?game_id=
 *   sdk.ranking.getRanking(params)  GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 */

const HUB = "/website-api/api/frontend";

/* --------------------------------- site ---------------------------------- */

export class SiteModule {
  private cachedConfig: SiteConfig | null = null;

  constructor(
    private readonly config: SdkConfig,
    private readonly http: HttpClient,
  ) {}

  /** Cấu hình site (link fanpage, nạp thẻ, tải game, QR...). Có cache trong phiên. */
  async getConfig(forceRefresh = false): Promise<SiteConfig> {
    if (!forceRefresh && this.cachedConfig) return this.cachedConfig;
    const data = await this.http.hubApi<RawSiteConfig>(`${HUB}/config`, {
      params: { game_id: this.config.appId },
    });
    this.cachedConfig = parseSiteConfig(data);
    return this.cachedConfig;
  }
}

/* --------------------------------- news ---------------------------------- */

export class NewsModule {
  constructor(
    private readonly config: SdkConfig,
    private readonly http: HttpClient,
  ) {}

  /**
   * Chuyên mục hiển thị ở trang chủ (kèm vài bài mới nhất của mỗi chuyên mục).
   * Site này dùng endpoint này để dựng các tab tin tức.
   */
  async getHomeCategories(): Promise<Category[]> {
    const data = await this.http.hubApi<RawCategory[]>(
      `${HUB}/home-categories`,
      { params: { game_id: this.config.appId } },
    );
    return data.map(parseCategory);
  }

  /**
   * Danh sách bài theo chuyên mục. Mặc định bài "HOT" được đưa lên đầu;
   * truyền `hotFirst: false` để giữ nguyên thứ tự API trả về.
   */
  async getPosts(options: GetPostsOptions = {}): Promise<Post[]> {
    const { categoryId, limit = 100, hotFirst = true } = options;
    const data = await this.http.hubApi<RawPost[]>(`${HUB}/posts`, {
      params: {
        game_id: this.config.appId,
        limit,
        category_id: categoryId,
      },
    });
    const posts = data.map(parsePost);
    return hotFirst ? sortHotPostsFirst(posts) : posts;
  }

  /** Một bài theo slug (hoặc ID đặt ở vị trí slug). Trả `null` nếu không có / lỗi. */
  async getPost(slugOrId: string | number): Promise<Post | null> {
    try {
      const path = `${HUB}/posts/${encodeURIComponent(slugOrId)}`;
      const data = await this.http.hubApi<RawPost>(path, {
        params: { game_id: this.config.appId },
      });
      return parsePost(data);
    } catch {
      return null;
    }
  }
}

/* -------------------------------- slides --------------------------------- */

export class SlidesModule {
  private cachedSlides: Slide[] | null = null;

  constructor(
    private readonly config: SdkConfig,
    private readonly http: HttpClient,
  ) {}

  /** Toàn bộ slide/banner của game. Lọc theo `slide.title` ("top" | "bottom"). */
  async getSlides(forceRefresh = false): Promise<Slide[]> {
    if (!forceRefresh && this.cachedSlides) return this.cachedSlides;
    const data = await this.http.hubApi<Slide[]>(`${HUB}/slides`, {
      params: { game_id: this.config.appId },
    });
    this.cachedSlides = data;
    return data;
  }
}

/* -------------------------------- ranking -------------------------------- */

export class RankingModule {
  constructor(
    private readonly config: SdkConfig,
    private readonly http: HttpClient,
  ) {}

  /**
   * Bảng xếp hạng từ Game Services.
   * @param params.mode  "user" | "guild"
   * @param params.scope "all" (toàn server) | "area" (theo cụm)
   * @param params.limit số dòng tối đa
   * Lỗi được nuốt và trả mảng rỗng (đúng hành vi bản gốc) => UI hiện "Chưa có dữ liệu".
   */
  async getRanking(params: GetRankingOptions): Promise<RankingEntry[]> {
    const { mode, scope, limit = 100 } = params;
    try {
      const data = await this.http.requestGameServices<RawRankingItem[]>(
        "Ranking/GetRanking",
        { params: { gameId: this.config.appId, mode, scope } },
      );
      if (!Array.isArray(data)) return [];
      return data.slice(0, limit).map(parseRankingItem);
    } catch (error) {
      if (this.config.debug) {
        console.error("[VTVLive SDK] Failed to fetch ranking:", error);
      }
      return [];
    }
  }
}
