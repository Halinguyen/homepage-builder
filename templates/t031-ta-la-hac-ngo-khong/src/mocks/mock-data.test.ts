import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MOCK_CATEGORIES } from "./data/categories.ts";
import { MOCK_POST_SEEDS } from "./data/posts.ts";
import {
  MOCK_RANKING_GUILD_ALL,
  MOCK_RANKING_USER_ALL,
  MOCK_RANKING_USER_AREA,
} from "./data/ranking.ts";
import { findHomeCategories, findPostDetail, findPosts } from "./mock-db.ts";

const MIN_POSTS_PER_CATEGORY = 24;
const MIN_OTHER_POSTS = 5;
const RANKING_ROWS = 100;

describe("mock posts", () => {
  it("mỗi chuyên mục có đủ số bài", () => {
    for (const category of MOCK_CATEGORIES) {
      const count = findPosts(category.id, 1000).length;
      assert.ok(count >= MIN_POSTS_PER_CATEGORY, `${category.title}: ${count}`);
    }
  });

  it("slug và id duy nhất", () => {
    assert.equal(new Set(MOCK_POST_SEEDS.map((p) => p.slug)).size, MOCK_POST_SEEDS.length);
    assert.equal(new Set(MOCK_POST_SEEDS.map((p) => p.id)).size, MOCK_POST_SEEDS.length);
  });

  it("ngày giảm dần trong từng chuyên mục", () => {
    for (const category of MOCK_CATEGORIES) {
      const times = findPosts(category.id, 1000).map((p) => Date.parse(p.created_at));
      for (let i = 1; i < times.length; i++) {
        assert.ok((times[i] ?? 0) <= (times[i - 1] ?? 0), `${category.title} #${i}`);
      }
    }
  });

  it("có đủ nhãn HOT/NEW/không nhãn", () => {
    const labels = new Set(MOCK_POST_SEEDS.map((p) => p.status_label));
    assert.ok(labels.has("HOT") && labels.has("NEW") && labels.has(""));
  });

  it("mọi slug mở được chi tiết; chuyên mục có đủ bài cho Tin khác", () => {
    for (const seed of MOCK_POST_SEEDS) {
      assert.ok(findPostDetail(seed.slug)?.content, seed.slug);
      assert.ok(findPosts(seed.category_id, 1000).length > MIN_OTHER_POSTS);
    }
  });

  it("slug không tồn tại trả null", () => {
    assert.equal(findPostDetail("khong-co-bai-nay"), null);
  });

  it("limit và page phân trang đúng", () => {
    const first = findPosts(102, 10, 1);
    const second = findPosts(102, 10, 2);
    assert.equal(first.length, 10);
    assert.equal(second.length, 10);
    assert.notEqual(first[0]?.id, second[0]?.id);
    assert.equal(findPosts(102, 10, 4).length, 0);
  });

  it("home-categories kèm bài cho mọi chuyên mục", () => {
    for (const category of findHomeCategories()) assert.ok((category.posts ?? []).length > 0);
  });
});

describe("mock ranking", () => {
  const tables = [
    ["user/all", MOCK_RANKING_USER_ALL],
    ["guild/all", MOCK_RANKING_GUILD_ALL],
    ["user/area", MOCK_RANKING_USER_AREA],
  ] as const;
  for (const [name, rows] of tables) {
    it(`BXH ${name}: ${RANKING_ROWS} dòng, id duy nhất, lực chiến giảm dần`, () => {
      assert.equal(rows.length, RANKING_ROWS);
      assert.equal(new Set(rows.map((r) => r.id)).size, RANKING_ROWS);
      const powers = rows.map((r) => r.power);
      for (let i = 1; i < powers.length; i++) assert.ok((powers[i] ?? 0) < (powers[i - 1] ?? 0));
    });
  }
});
