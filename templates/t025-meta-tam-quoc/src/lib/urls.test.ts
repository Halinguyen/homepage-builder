import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildSectionAnchor,
  HOME_PATH,
  NEWS_LIST_PATH,
  toSafeUrl,
} from "./urls.ts";

test("toSafeUrl giữ nguyên URL http(s), mailto, tel, tương đối và anchor", () => {
  for (const url of [
    "https://www.facebook.com/metatamquoc",
    "http://example.com/a?b=1",
    "mailto:hotro@example.com",
    "tel:19001234",
    "/tin-tuc",
    "/assets/images/common/icon-game.png",
    "#section-ranking",
  ]) {
    assert.equal(toSafeUrl(url), url);
  }
});

test("toSafeUrl chặn scheme chạy được script và giá trị rỗng", () => {
  assert.equal(toSafeUrl("javascript:alert(1)"), "#");
  assert.equal(toSafeUrl("  JavaScript:alert(1)"), "#");
  assert.equal(toSafeUrl("data:text/html,<script>alert(1)</script>"), "#");
  assert.equal(toSafeUrl(""), "#");
  assert.equal(toSafeUrl(null), "#");
  assert.equal(toSafeUrl(undefined), "#");
});

test("buildNewsDetailPath dùng slug, mã hoá ký tự đặc biệt, thiếu slug thì dùng id", () => {
  assert.equal(
    buildNewsDetailPath({ id: 1, slug: "me-ta-tam-quoc-vplay-chinh-thuc-ra-mat" }),
    "/tin-tuc/me-ta-tam-quoc-vplay-chinh-thuc-ra-mat",
  );
  assert.equal(buildNewsDetailPath({ id: 1, slug: "a/b?c#d" }), "/tin-tuc/a%2Fb%3Fc%23d");
  assert.equal(buildNewsDetailPath({ id: 42, slug: "" }), "/tin-tuc/42");
});

test("buildNewsCategoryPath dựng /tin-tuc/danh-muc/{slug}", () => {
  assert.equal(buildNewsCategoryPath("su-kien-4"), "/tin-tuc/danh-muc/su-kien-4");
  assert.equal(buildNewsCategoryPath("a b"), "/tin-tuc/danh-muc/a%20b");
  assert.equal(buildNewsCategoryPath(65), "/tin-tuc/danh-muc/65");
});

test("buildSectionAnchor dựng #section-{tên}, có thể kèm đường dẫn", () => {
  assert.equal(buildSectionAnchor("ranking"), "#section-ranking");
  assert.equal(buildSectionAnchor("ranking", HOME_PATH), "/#section-ranking");
  assert.equal(NEWS_LIST_PATH, "/tin-tuc");
});
