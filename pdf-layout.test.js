import test from "node:test";
import assert from "node:assert/strict";
import { getPageScale } from "./pdf-layout.js";

test("scales the page and overlay proportionally at responsive widths", () => {
  const pageWidth = 1000;
  const cases = [
    [100, 1],
    [80, 0.8],
    [67, 0.67],
    [50, 0.5],
  ];

  for (const [widthPercent, expectedScale] of cases) {
    assert.equal(
      getPageScale(pageWidth, (pageWidth * widthPercent) / 100),
      expectedScale,
      `${widthPercent}% available width`,
    );
  }
});

test("never enlarges the PDF beyond its natural rendered size", () => {
  assert.equal(getPageScale(1000, 1200), 1);
});
