import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildPagePath,
  buildSectionAnchor,
  toSafeUrl,
} from "./urls.ts";

test("toSafeUrl giữ nguyên URL http(s), mailto, tel, tương đối và anchor", () => {
  for (const url of [
    "https://www.facebook.com/quananhphonghoaluc",
    "http://example.com/a?b=1",
    "mailto:hotro@example.com",
    "tel:19001234",
    "/tin-tuc",
    "/assets/mock/config/img-qrcode.png",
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

test("buildNewsDetailPath dựng /tin-tuc/{slug}, mã hoá ký tự đặc biệt, thiếu slug thì dùng id", () => {
  assert.equal(
    buildNewsDetailPath({ id: 1, slug: "tap-ki-giai-tri" }),
    "/tin-tuc/tap-ki-giai-tri",
  );
  assert.equal(buildNewsDetailPath({ id: 1, slug: "a/b?c#d" }), "/tin-tuc/a%2Fb%3Fc%23d");
  assert.equal(buildNewsDetailPath({ id: 42, slug: null }), "/tin-tuc/42");
});

test("buildNewsCategoryPath dựng /tin-tuc/danh-muc/{slug}", () => {
  assert.equal(buildNewsCategoryPath("tan-thu-7"), "/tin-tuc/danh-muc/tan-thu-7");
  assert.equal(buildNewsCategoryPath(71), "/tin-tuc/danh-muc/71");
  assert.equal(buildNewsCategoryPath("a/b"), "/tin-tuc/danh-muc/a%2Fb");
});

test("buildPagePath không ghi ?page cho trang 1", () => {
  assert.equal(buildPagePath("/tin-tuc", 1), "/tin-tuc");
  assert.equal(buildPagePath("/tin-tuc/danh-muc/su-kien", 3), "/tin-tuc/danh-muc/su-kien?page=3");
});

test("buildSectionAnchor dựng #section-{tên}", () => {
  assert.equal(buildSectionAnchor("ranking"), "#section-ranking");
  assert.equal(buildSectionAnchor("news-list", "/tin-tuc"), "/tin-tuc#section-news-list");
});
