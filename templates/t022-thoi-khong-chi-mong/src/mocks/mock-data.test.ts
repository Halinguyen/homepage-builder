import assert from "node:assert/strict";
import { test } from "node:test";

import { MOCK_CATEGORIES } from "./data/categories.ts";
import { MOCK_POST_SEEDS } from "./data/posts.ts";
import {
  MOCK_RANKING_GUILD_ALL,
  MOCK_RANKING_USER_ALL,
  MOCK_RANKING_USER_AREA,
} from "./data/ranking.ts";
import { findPostDetail, findPosts, paginate } from "./mock-db.ts";

const MIN_POSTS = 24;
const RANKING_ROWS = 100;

test("mỗi chuyên mục có ít nhất 24 bài, ngày giảm dần", () => {
  for (const category of MOCK_CATEGORIES) {
    const posts = findPosts(category.id);
    assert.ok(posts.length >= MIN_POSTS, `${category.slug}: ${posts.length} bài`);
    const times = posts.map((post) => Date.parse(post.created_at));
    times.forEach((time, i) => i > 0 && assert.ok(time < times[i - 1], `${category.slug} #${i}`));
  }
});

test("slug và id bài là duy nhất, mọi slug mở được chi tiết", () => {
  assert.equal(new Set(MOCK_POST_SEEDS.map((p) => p.slug)).size, MOCK_POST_SEEDS.length);
  assert.equal(new Set(MOCK_POST_SEEDS.map((p) => p.id)).size, MOCK_POST_SEEDS.length);
  for (const seed of MOCK_POST_SEEDS) {
    assert.equal(findPostDetail(seed.slug)?.id, seed.id);
  }
});

test("có nhãn HOT và NEW xen kẽ, có tiêu đề dài", () => {
  const labels = new Set(MOCK_POST_SEEDS.map((p) => p.status_label));
  assert.ok(labels.has("HOT") && labels.has("NEW") && labels.has(""));
  assert.ok(MOCK_POST_SEEDS.some((p) => p.title.length >= 90));
});

test("findPosts tôn trọng limit và page", () => {
  const id = MOCK_CATEGORIES[0].id;
  const all = findPosts(id);
  assert.equal(findPosts(id, 10).length, 10);
  assert.deepEqual(findPosts(id, 10, 2).map((p) => p.id), all.slice(10, 20).map((p) => p.id));
  assert.equal(findPosts(id, 10, 99).length, 0);
});

test("bảng xếp hạng 100 dòng, id duy nhất, lực chiến giảm dần", () => {
  for (const rows of [MOCK_RANKING_USER_ALL, MOCK_RANKING_GUILD_ALL, MOCK_RANKING_USER_AREA]) {
    assert.equal(rows.length, RANKING_ROWS);
    assert.equal(new Set(rows.map((row) => row.id)).size, RANKING_ROWS);
    rows.forEach((row, i) => i > 0 && assert.ok(Number(row.power) < Number(rows[i - 1]?.power)));
  }
  assert.equal(paginate(MOCK_RANKING_USER_ALL, 20, 2)[0]?.id, MOCK_RANKING_USER_ALL[20]?.id);
});
