import assert from "node:assert/strict";
import { test } from "node:test";

import {
  parsePost,
  parseRankingItem,
  parseSiteConfig,
  sortHotPostsFirst,
} from "./parsers.ts";
import type { RawPost, RawSiteConfig } from "./types.ts";

const rawPost = (overrides: Partial<RawPost>): RawPost => ({
  id: 1,
  category_id: 93,
  title: "Bài viết",
  slug: "bai-viet",
  image: null,
  desc: null,
  status: 0,
  status_label: "",
  created_at: "2026-05-06T07:32:05.000000Z",
  published_at: "06/05/2026 - 14:32:05",
  ...overrides,
});

test("parsePost đổi snake_case sang camelCase và parse category lồng nhau", () => {
  const post = parsePost(
    rawPost({
      id: 1477,
      status_label: "HOT",
      category: { id: 93, title: "Tin Tức", slug: "tin-tuc-12" },
    }),
  );
  assert.equal(post.categoryId, 93);
  assert.equal(post.statusLabel, "HOT");
  assert.equal(post.publishedAt, "06/05/2026 - 14:32:05");
  assert.deepEqual(post.category, {
    id: 93,
    gameId: undefined,
    title: "Tin Tức",
    slug: "tin-tuc-12",
    posts: [],
  });
});

test("sortHotPostsFirst đưa bài HOT lên đầu, giữ thứ tự còn lại, không sửa mảng gốc", () => {
  const posts = [
    parsePost(rawPost({ id: 1 })),
    parsePost(rawPost({ id: 2, status_label: " hot " })),
    parsePost(rawPost({ id: 3 })),
    parsePost(rawPost({ id: 4, status_label: "HOT" })),
  ];
  const sorted = sortHotPostsFirst(posts);
  assert.deepEqual(
    sorted.map((post) => post.id),
    [2, 4, 1, 3],
  );
  assert.deepEqual(
    posts.map((post) => post.id),
    [1, 2, 3, 4],
  );
});

test("parseSiteConfig bỏ qua custom_config không hợp lệ", () => {
  const raw = {
    fb_page_link: "https://facebook.com/x",
    custom_config: "{khong-phai-json",
  } as RawSiteConfig;
  const config = parseSiteConfig(raw);
  assert.equal(config.fbPageLink, "https://facebook.com/x");
  assert.deepEqual(config.customConfig, []);
});

test("parseSiteConfig tách danh sách video nhân vật và ID video giới thiệu", () => {
  const raw = {
    ID_VIDEO_YOUTUBE: "qVBSq1oWJMc",
    CHARACTER_VIDEO: "aaa, bbb,,ccc",
  } as RawSiteConfig;
  const config = parseSiteConfig(raw);
  assert.equal(config.introYoutubeId, "qVBSq1oWJMc");
  assert.deepEqual(config.characterYoutubeIds, ["aaa", "bbb", "ccc"]);
  assert.deepEqual(parseSiteConfig({} as RawSiteConfig).characterYoutubeIds, []);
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
