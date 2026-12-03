import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  HOME_PATH,
  NEWS_LIST_PATH,
  toSafeUrl,
} from "./urls.ts";

test("toSafeUrl giữ nguyên URL http(s), mailto, tel, tương đối và anchor", () => {
  for (const url of [
    "https://www.facebook.com/gianghokyngo/",
    "http://example.com/a?b=1",
    "mailto:hotro@example.com",
    "tel:19001234",
    "/tin-tuc",
    "/assets/mock/config/img-qrcode.jpg",
    "#section-ranking",
  ]) {
    assert.equal(toSafeUrl(url), url);
  }
});

test("toSafeUrl chặn scheme chạy được script và giá trị rỗng", () => {
  assert.equal(toSafeUrl("javascript:alert(1)"), "#");
  assert.equal(toSafeUrl("  JavaScript:alert(1)"), "#");
  assert.equal(toSafeUrl("data:text/html,<script>alert(1)</script>"), "#");
  assert.equal(toSafeUrl("vbscript:msgbox(1)"), "#");
  assert.equal(toSafeUrl(""), "#");
  assert.equal(toSafeUrl(null), "#");
  assert.equal(toSafeUrl(undefined), "#");
});

test("buildNewsDetailPath dùng slug, thiếu slug thì dùng id, và mã hoá ký tự đặc biệt", () => {
  assert.equal(
    buildNewsDetailPath({ id: 1477, slug: "thong-bao-openbeta" }),
    "/tin-tuc/thong-bao-openbeta",
  );
  assert.equal(buildNewsDetailPath({ id: 9, slug: "" }), "/tin-tuc/9");
  assert.equal(
    buildNewsDetailPath({ id: 5, slug: "a/b?c#d" }),
    "/tin-tuc/a%2Fb%3Fc%23d",
  );
});

test("buildNewsCategoryPath mã hoá slug chuyên mục", () => {
  assert.equal(buildNewsCategoryPath("su-kien-6"), "/tin-tuc/danh-muc/su-kien-6");
  assert.equal(buildNewsCategoryPath(94), "/tin-tuc/danh-muc/94");
  assert.equal(buildNewsCategoryPath("a b/c"), "/tin-tuc/danh-muc/a%20b%2Fc");
});

test("đường dẫn gốc của trang chủ và danh sách tin", () => {
  assert.equal(HOME_PATH, "/");
  assert.equal(NEWS_LIST_PATH, "/tin-tuc");
});
