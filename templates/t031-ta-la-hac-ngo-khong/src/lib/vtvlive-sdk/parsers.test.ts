import assert from "node:assert/strict";
import { test } from "node:test";

import { parsePost, parseRankingItem, parseSiteConfig } from "./parsers.ts";
import type { RawPost, RawSiteConfig } from "./types.ts";

const rawPost = (overrides: Partial<RawPost>): RawPost => ({
  id: 1,
  category_id: 102,
  title: "Bài viết",
  slug: "bai-viet",
  image: null,
  desc: null,
  status: 0,
  status_label: "",
  created_at: "2026-11-16T02:58:32.000000Z",
  published_at: "16/11/2026 - 09:58:32",
  ...overrides,
});

test("parsePost đổi snake_case sang camelCase và parse category lồng nhau", () => {
  const post = parsePost(
    rawPost({
      id: 1827,
      status_label: "HOT",
      category: { id: 102, title: "Tin Tức - Sự Kiện", slug: "tin-tuc-su-kien-8" },
    }),
  );
  assert.equal(post.categoryId, 102);
  assert.equal(post.statusLabel, "HOT");
  assert.equal(post.publishedAt, "16/11/2026 - 09:58:32");
  assert.deepEqual(post.category, {
    id: 102,
    gameId: undefined,
    title: "Tin Tức - Sự Kiện",
    slug: "tin-tuc-su-kien-8",
    posts: [],
  });
});

test("parseSiteConfig gom 5 link banner (key có dấu cách) theo đúng thứ tự", () => {
  const raw = {
    fb_page_link: "https://facebook.com/x",
    link_banner: "b1",
    "link_banner 2": "b2",
    "link_banner 3": "b3",
    "link_banner 4": "b4",
    "link_banner 5": "b5",
  } as RawSiteConfig;
  const config = parseSiteConfig(raw);
  assert.equal(config.fbPageLink, "https://facebook.com/x");
  assert.deepEqual(config.bannerLinks, ["b1", "b2", "b3", "b4", "b5"]);
  assert.equal(config.webDomain, "");
});

test("parseRankingItem nhận cả key PascalCase lẫn camelCase", () => {
  assert.deepEqual(
    parseRankingItem({ Id: "1", Name: "A", Server: "S1", Power: 10 }),
    { id: "1", name: "A", server: "S1", power: 10 },
  );
  assert.deepEqual(
    parseRankingItem({ id: "2", name: "B", server: "S2", power: 20 }),
    { id: "2", name: "B", server: "S2", power: 20 },
  );
});
