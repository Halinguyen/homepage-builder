import assert from "node:assert/strict";
import { test } from "node:test";

import {
  countPages,
  formatNewsDateTime,
  formatNewsShortDate,
  paginate,
  sortNewsLikeOriginal,
} from "./news.ts";

test("sortNewsLikeOriginal đưa bài HOT lên đầu và không sửa mảng gốc", () => {
  const posts = [
    { id: 1, statusLabel: "" },
    { id: 2, statusLabel: "HOT" },
    { id: 3, statusLabel: "" },
  ];
  const sorted = sortNewsLikeOriginal(posts);
  assert.equal(sorted[0].id, 2);
  assert.deepEqual(
    posts.map((post) => post.id),
    [1, 2, 3],
  );
});

test("formatNewsShortDate trả MM/DD", () => {
  const local = new Date(2026, 2, 16, 14, 50, 42);
  assert.equal(formatNewsShortDate(local.toISOString()), "03/16");
});

test("formatNewsDateTime: hôm nay hiện 'Hôm nay', ngày khác hiện ngày đầy đủ", () => {
  const now = new Date(2026, 2, 16, 20, 0, 0);
  const today = new Date(2026, 2, 16, 9, 5, 7).toISOString();
  const other = new Date(2025, 8, 4, 15, 42, 34).toISOString();
  assert.equal(formatNewsDateTime(today, now), "Hôm nay - 09:05:07");
  assert.equal(formatNewsDateTime(other, now), " 04/09/2025 - 15:42:34");
});

test("paginate và countPages", () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  assert.deepEqual(paginate(items, 1, 4), [1, 2, 3, 4]);
  assert.deepEqual(paginate(items, 3, 4), [9]);
  assert.equal(countPages(9, 4), 3);
  assert.equal(countPages(0, 4), 1);
});
