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
    "https://www.facebook.com/talahacngokhong",
    "http://example.com/a?b=1",
    "mailto:hotro@example.com",
    "tel:19001234",
    "/tin-tuc",
    "/assets/images/layout/side-menu/img-qrcode.webp",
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

test("buildNewsCategoryPath thêm slug và mã hoá ký tự đặc biệt", () => {
  assert.equal(buildNewsCategoryPath("huong-dan-9"), "/tin-tuc/danh-muc/huong-dan-9");
  assert.equal(buildNewsCategoryPath("a b/c"), "/tin-tuc/danh-muc/a%20b%2Fc");
});

test("buildNewsDetailPath mã hoá slug bài viết", () => {
  assert.equal(
    buildNewsDetailPath({ slug: "su-kien-ngay-le-doc-than" }),
    "/tin-tuc/su-kien-ngay-le-doc-than",
  );
  assert.equal(buildNewsDetailPath({ slug: "a/b?c#d" }), "/tin-tuc/a%2Fb%3Fc%23d");
});

test("buildPagePath không ghi ?page cho trang 1", () => {
  assert.equal(buildPagePath("/tin-tuc", 1), "/tin-tuc");
  assert.equal(buildPagePath("/tin-tuc/danh-muc/x", 3), "/tin-tuc/danh-muc/x?page=3");
});

test("buildSectionAnchor dựng #section-{tên} và ghép được với đường dẫn", () => {
  assert.equal(buildSectionAnchor("ranking"), "#section-ranking");
  assert.equal(buildSectionAnchor("news-list", "/tin-tuc"), "/tin-tuc#section-news-list");
});
