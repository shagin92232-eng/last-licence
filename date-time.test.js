import test from "node:test";
import assert from "node:assert/strict";
import { formatLocalDateTime } from "./date-time.js";

test("formats the local date and time with padded English numerals", () => {
  const date = new Date(2026, 11, 2, 5, 4, 9);

  assert.deepEqual(formatLocalDateTime(date), {
    dateText: "02/12/2026",
    timeText: "05:04:09",
  });
});
