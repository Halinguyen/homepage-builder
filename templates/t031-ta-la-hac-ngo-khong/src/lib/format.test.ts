import assert from "node:assert/strict";
import { test } from "node:test";

import { formatNumber } from "./format.ts";

test("formatNumber thêm dấu phẩy hàng nghìn", () => {
  assert.equal(formatNumber(37029151220), "37,029,151,220");
  assert.equal(formatNumber(230350304), "230,350,304");
  assert.equal(formatNumber(999), "999");
  assert.equal(formatNumber(0), "0");
});
