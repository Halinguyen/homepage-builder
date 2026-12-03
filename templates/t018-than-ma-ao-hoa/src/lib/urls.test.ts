import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildPagePath,
  buildSectionAnchor,
  isNewsDetailPath,
  isNewsListPath,
  RANKING_PATH,
  toSafeUrl,
} from "./urls.ts";

test("toSafeUrl giữ nguyên URL http(s), mailto, tel, tương đối và anchor", () => {
  for (const url of [
    "https://www.facebook.com/thanmaaohoa.vplay",
    "http://example.com/a?b=1",
    "mailto:hotro@example.com",
    "tel:19001234",
    RANKING_PATH,
    "/assets/mock/config/img-qrcode.png",
    "#section-hero",
  ]) {
    assert.equal(toSafeUrl(url), url);
  }
});

test("toSafeUrl chặn scheme chạy được script và giá trị rỗng", () => {
  assert.equal(toSafeUrl("javascript:alert(1)"), "");
  assert.equal(toSafeUrl("  JavaScript:alert(1)"), "");
  assert.equal(toSafeUrl("data:text/html,<script>alert(1)</script>"), "");
  assert.equal(toSafeUrl(""), "");
  assert.equal(toSafeUrl(null), "");
  assert.equal(toSafeUrl(undefined), "");
});

test("buildNewsDetailPath dựng /tin-tuc/{slug} và mã hoá ký tự đặc biệt", () => {
  assert.equal(
    buildNewsDetailPath({ slug: "cach-choi-me-dua-top" }),
    "/tin-tuc/cach-choi-me-dua-top",
  );
  assert.equal(buildNewsDetailPath({ slug: "a/b?c#d" }), "/tin-tuc/a%2Fb%3Fc%23d");
  assert.equal(buildNewsDetailPath({ slug: null }), "/tin-tuc/");
});

test("buildNewsCategoryPath dựng /tin-tuc/danh-muc/{slug}", () => {
  assert.equal(
    buildNewsCategoryPath("tin-tuc-su-kien-5"),
    "/tin-tuc/danh-muc/tin-tuc-su-kien-5",
  );
  assert.equal(buildNewsCategoryPath("a b/c"), "/tin-tuc/danh-muc/a%20b%2Fc");
});

test("buildPagePath không ghi ?page cho trang 1", () => {
  assert.equal(buildPagePath("/tin-tuc", 1), "/tin-tuc");
  assert.equal(
    buildPagePath("/tin-tuc/danh-muc/huong-dan-tan-thu", 3),
    "/tin-tuc/danh-muc/huong-dan-tan-thu?page=3",
  );
});

test("buildSectionAnchor dựng #section-{tên} và ghép được với đường dẫn", () => {
  assert.equal(buildSectionAnchor("ranking"), "#section-ranking");
  assert.equal(buildSectionAnchor("news-list", "/tin-tuc"), "/tin-tuc#section-news-list");
});

test("isNewsDetailPath / isNewsListPath phân biệt chi tiết tin với danh sách", () => {
  assert.equal(isNewsDetailPath("/tin-tuc/cach-choi-me-dua-top"), true);
  assert.equal(isNewsDetailPath("/tin-tuc"), false);
  assert.equal(isNewsDetailPath("/tin-tuc/danh-muc/huong-dan-tan-thu"), false);
  assert.equal(isNewsDetailPath("/bang-xep-hang"), false);
  assert.equal(isNewsListPath("/tin-tuc"), true);
  assert.equal(isNewsListPath("/tin-tuc/danh-muc/huong-dan-tan-thu"), true);
  assert.equal(isNewsListPath("/tin-tuc/cach-choi-me-dua-top"), false);
  assert.equal(isNewsListPath("/"), false);
});
