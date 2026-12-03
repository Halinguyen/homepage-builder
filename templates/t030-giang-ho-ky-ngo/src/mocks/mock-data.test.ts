import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MOCK_CATEGORIES } from "./data/categories.ts";
import { MOCK_RANKING_ALL, MOCK_RANKING_AREA } from "./data/ranking.ts";
import { MOCK_POST_SEEDS } from "./data/posts.ts";
import { findPostDetail, findPosts, findRelatedPosts } from "./mock-db.ts";

const MIN_POSTS_PER_CATEGORY = 24;
const MIN_RELATED = 5;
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
      for (let i = 1; i < times.length; i++) assert.ok(times[i] <= times[i - 1]);
    }
  });

  it("có đủ nhãn HOT/NEW/không nhãn", () => {
    const labels = new Set(MOCK_POST_SEEDS.map((p) => p.status_label));
    assert.ok(labels.has("HOT") && labels.has("NEW") && labels.has(""));
  });

  it("mọi slug mở được chi tiết và có Tin khác", () => {
    for (const seed of MOCK_POST_SEEDS) {
      const detail = findPostDetail(seed.slug);
      assert.ok(detail?.content, seed.slug);
      assert.ok(findRelatedPosts(seed.id, MIN_RELATED).length >= MIN_RELATED);
    }
  });

  it("slug không tồn tại trả null", () => {
    assert.equal(findPostDetail("khong-co-bai-nay"), null);
  });

  it("limit và page phân trang đúng", () => {
    const [first, second] = [findPosts(94, 10, 1), findPosts(94, 10, 2)];
    assert.equal(first.length, 10);
    assert.equal(second.length, 10);
    assert.notEqual(first[0].id, second[0].id);
    assert.equal(findPosts(94, 10, 4).length, 0);
  });
});

describe("mock ranking", () => {
  for (const [name, rows] of [["all", MOCK_RANKING_ALL], ["area", MOCK_RANKING_AREA]] as const) {
    it(`BXH ${name}: ${RANKING_ROWS} dòng, id duy nhất, lực chiến giảm dần`, () => {
      assert.equal(rows.length, RANKING_ROWS);
      assert.equal(new Set(rows.map((r) => r.id)).size, RANKING_ROWS);
      const powers = rows.map((r) => r.power);
      for (let i = 1; i < powers.length; i++) assert.ok((powers[i] ?? 0) < (powers[i - 1] ?? 0));
    });
  }
});
