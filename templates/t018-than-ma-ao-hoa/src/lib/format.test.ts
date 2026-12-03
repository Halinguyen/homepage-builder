import assert from "node:assert/strict";
import { test } from "node:test";

import { formatNumber, formatPostTime } from "./format.ts";

test("formatNumber dùng dấu chấm ngăn cách hàng nghìn", () => {
  assert.equal(formatNumber(216547389451043), "216.547.389.451.043");
  assert.equal(formatNumber(999), "999");
  assert.equal(formatNumber(1000), "1.000");
});

test("formatNumber trả '0' khi không có giá trị", () => {
  assert.equal(formatNumber(0), "0");
  assert.equal(formatNumber(null), "0");
  assert.equal(formatNumber(undefined), "0");
});

test("formatPostTime hiện 'Hôm nay' cho bài đăng trong ngày", () => {
  const now = new Date(2025, 9, 16, 20, 0, 0);
  const posted = new Date(2025, 9, 16, 10, 7, 46);
  assert.equal(formatPostTime(posted.toISOString(), now), "Hôm nay - 10:07:46");
});

test("formatPostTime hiện thứ trong tuần cho bài cũ", () => {
  const now = new Date(2025, 9, 20, 9, 0, 0);
  // 16/10/2025 là thứ Năm, 19/10/2025 là Chủ Nhật.
  assert.equal(
    formatPostTime(new Date(2025, 9, 16, 10, 7, 46).toISOString(), now),
    "Thứ 5 - 10:07:46",
  );
  assert.equal(
    formatPostTime(new Date(2025, 9, 19, 8, 5, 3).toISOString(), now),
    "Chủ Nhật - 08:05:03",
  );
});

test("formatPostTime trả chuỗi rỗng khi ngày không hợp lệ", () => {
  assert.equal(formatPostTime(""), "");
  assert.equal(formatPostTime(null), "");
  assert.equal(formatPostTime("không phải ngày"), "");
});
