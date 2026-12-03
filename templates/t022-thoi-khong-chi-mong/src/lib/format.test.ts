import assert from "node:assert/strict";
import { test } from "node:test";

import { formatNumber, formatPublishedAt } from "./format.ts";

test("formatNumber thêm dấu phẩy hàng nghìn", () => {
  assert.equal(formatNumber(4127263195889), "4,127,263,195,889");
  assert.equal(formatNumber(999), "999");
  assert.equal(formatNumber(0), "0");
});

test("formatPublishedAt bỏ dấu gạch giữa ngày và giờ", () => {
  assert.equal(
    formatPublishedAt("27/10/2026 - 17:27:47"),
    "27/10/2026 17:27:47",
  );
});

test("formatPublishedAt trả nguyên văn khi sai định dạng, rỗng khi không có giá trị", () => {
  assert.equal(formatPublishedAt("2026-10-27T10:27:47Z"), "2026-10-27T10:27:47Z");
  assert.equal(formatPublishedAt(""), "");
  assert.equal(formatPublishedAt(null), "");
  assert.equal(formatPublishedAt(undefined), "");
});
