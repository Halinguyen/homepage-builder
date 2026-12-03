import { ConfigError } from "./errors.ts";
import { HttpClient } from "./http-client.ts";
import { NewsModule, RankingModule, SiteModule } from "./modules.ts";
import type { SdkConfig, SdkOptions } from "./types.ts";

/**
 * VTVLiveWebSDK — lớp gọi API của site.
 *
 * Site gốc (ASP.NET MVC) gọi API ở phía SERVER qua `Services/VPlayApiClient.cs`.
 * Template này giữ nguyên endpoint + tham số nhưng gọi từ trình duyệt, theo cùng
 * cấu trúc SDK của các template khác (site / news / ranking).
 *
 * Cách dùng:
 *   const sdk = new VTVLiveWebSDK({ appId, clientId, redirectUri, language, env });
 *   const config = await sdk.site.getConfig();
 *
 * Trong project này KHÔNG khởi tạo trực tiếp — hãy dùng `getSdk()` ở
 * `src/lib/sdk-client.ts` để dùng chung một instance và tự chọn mock/real.
 */

/** Host theo môi trường (appsettings.json = dev, deploy/production = prod). */
const DEFAULT_ENVIRONMENTS = {
  dev: {
    hubUrl: "https://dev.vplay.vn/website-api",
    gameServicesUrl: "https://dev-game-services-api.vplay.vn/api/",
  },
  prod: {
    hubUrl: "https://vplay.vn/website-api",
    gameServicesUrl: "https://game-services-api.vplay.vn/api/",
  },
} as const;

const DEFAULT_LANGUAGE = "vi";

export class VTVLiveWebSDK {
  readonly config: SdkConfig;
  readonly site: SiteModule;
  readonly news: NewsModule;
  readonly ranking: RankingModule;

  constructor(options: SdkOptions) {
    if (!options.appId) throw new ConfigError("appId is required");
    if (!options.clientId) throw new ConfigError("clientId is required");
    if (!options.redirectUri) throw new ConfigError("redirectUri is required");

    const env = options.env || "prod";
    const envConfig = DEFAULT_ENVIRONMENTS[env];
    this.config = {
      appId: options.appId,
      clientId: options.clientId,
      redirectUri: options.redirectUri,
      language: options.language || DEFAULT_LANGUAGE,
      env,
      hubUrl: options.hubUrl || envConfig.hubUrl,
      gameServicesUrl: options.gameServicesUrl || envConfig.gameServicesUrl,
      debug: options.debug || false,
    };

    const http = new HttpClient(this.config);
    this.site = new SiteModule(this.config, http);
    this.news = new NewsModule(this.config, http);
    this.ranking = new RankingModule(this.config, http);
  }

  static get version(): string {
    return "1.0.0";
  }
}

export * from "./errors.ts";
export type * from "./types.ts";
