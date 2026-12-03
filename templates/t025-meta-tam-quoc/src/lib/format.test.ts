import assert from "node:assert/strict";
import { test } from "node:test";

import { formatNumber, formatPublishedAt } from "./format.ts";

test("formatNumber thêm dấu phẩy hàng nghìn", () => {
  assert.equal(formatNumber(1229632779), "1,229,632,779");
  assert.equal(formatNumber(999), "999");
  assert.equal(formatNumber(0), "0");
});

test("formatPublishedAt bỏ dấu gạch giữa ngày và giờ", () => {
  assert.equal(formatPublishedAt("25/06/2025 - 16:06:22"), "25/06/2025 16:06:22");
});

test("formatPublishedAt trả nguyên văn khi không đúng định dạng API", () => {
  assert.equal(formatPublishedAt("2025-06-25T09:06:22Z"), "2025-06-25T09:06:22Z");
  assert.equal(formatPublishedAt("25/06/2025 16:06:22"), "25/06/2025 16:06:22");
});

test("formatPublishedAt trả chuỗi rỗng khi không có giá trị", () => {
  assert.equal(formatPublishedAt(""), "");
  assert.equal(formatPublishedAt(null), "");
  assert.equal(formatPublishedAt(undefined), "");
});
