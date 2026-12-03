import type { HttpClient } from "./http-client.ts";
import {
  parseCategory,
  parsePost,
  parseRankingItem,
  parseSiteConfig,
} from "./parsers.ts";
import type {
  Category,
  GetPostsOptions,
  GetRankingParams,
  Post,
  RankingEntry,
  RawCategory,
  RawPost,
  RawRankingItem,
  RawSiteConfig,
  SdkConfig,
  SiteConfig,
} from "./types.ts";

/**
 * Các module nghiệp vụ của SDK. Endpoint và tham số giữ nguyên theo
 * `Services/VPlayApiClient.cs` của source gốc (bản gốc gọi API phía server).
 *
 * BẢNG ENDPOINT (mock tương ứng nằm ở src/app/(mock-api)):
 *   sdk.site.getConfig()          GET {hub}/website-api/api/frontend/config
 *   sdk.news.getHomeCategories()  GET {hub}/website-api/api/frontend/home-categories
 *   sdk.news.getPosts()           GET {hub}/website-api/api/frontend/posts?category_id=&limit=
 *   sdk.news.getPost(slugOrId)     GET {hub}/website-api/api/frontend/posts/{slugOrId}
 *   sdk.ranking.getRanking(params) GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 * Mọi request Hub đều kèm `game_id` và `language_name`.
 */

const HUB = "/website-api/api/frontend";

/** Tham số chung của mọi request Hub. */
function hubParams(config: SdkConfig): { game_id: number; language_name: string } {
  return { game_id: config.appId, language_name: config.language };
}

/* --------------------------------- site ---------------------------------- */

export class SiteModule {
  private cachedConfig: SiteConfig | null = null;

  constructor(
    private readonly config: SdkConfig,
    private readonly http: HttpClient,
  ) {}

  /** Cấu hình site (link fanpage, nạp thẻ, tải game, QR, banner...). Có cache trong phiên. */
  async getConfig(forceRefresh = false): Promise<SiteConfig> {
    if (!forceRefresh && this.cachedConfig) return this.cachedConfig;
    const data = await this.http.hubApi<RawSiteConfig>(`${HUB}/config`, {
      params: hubParams(this.config),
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

  /** Danh sách chuyên mục hiển thị trên site (tab tin tức). */
  async getHomeCategories(): Promise<Category[]> {
    const data = await this.http.hubApi<RawCategory[]>(`${HUB}/home-categories`, {
      params: hubParams(this.config),
    });
    return data.map(parseCategory);
  }

  /** Danh sách bài theo chuyên mục, giữ nguyên thứ tự API trả về. */
  async getPosts(options: GetPostsOptions = {}): Promise<Post[]> {
    const { categoryId, limit = 100 } = options;
    const data = await this.http.hubApi<RawPost[]>(`${HUB}/posts`, {
      params: { category_id: categoryId, limit, ...hubParams(this.config) },
    });
    return data.map(parsePost);
  }

  /** Chi tiết một bài theo slug hoặc id (kèm `content`). Trả `null` nếu không có / lỗi. */
  async getPost(slugOrId: string): Promise<Post | null> {
    try {
      const path = `${HUB}/posts/${encodeURIComponent(slugOrId)}`;
      const data = await this.http.hubApi<RawPost>(path, {
        params: hubParams(this.config),
      });
      return parsePost(data);
    } catch {
      return null;
    }
  }
}

/* -------------------------------- ranking -------------------------------- */

export class RankingModule {
  constructor(
    private readonly config: SdkConfig,
    private readonly http: HttpClient,
  ) {}

  /**
   * Bảng xếp hạng từ Game Services (API trả thẳng mảng, không có phong bì).
   * @param params.mode  "user" (nhân vật) | "guild" (bang hội)
   * @param params.scope "all" (toàn server) | "area" (theo cụm)
   * Lỗi được nuốt và trả mảng rỗng (đúng hành vi bản gốc) => UI hiện dòng "đang cập nhật".
   */
  async getRanking(params: GetRankingParams): Promise<RankingEntry[]> {
    const { mode, scope } = params;
    try {
      const data = await this.http.requestGameServices<RawRankingItem[]>(
        "Ranking/GetRanking",
        { params: { gameId: this.config.appId, mode, scope } },
      );
      if (!Array.isArray(data)) return [];
      return data.map(parseRankingItem);
    } catch (error) {
      if (this.config.debug) {
        console.error("[VTVLive SDK] Failed to fetch ranking:", error);
      }
      return [];
    }
  }
}
