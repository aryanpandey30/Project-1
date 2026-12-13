import assert from "node:assert/strict";
import {
  FALLBACK_DASH,
  TRUE_MINUS,
  EN_DASH,
  THIN_SPACE,
  formatMoney,
  formatInt,
  formatUnits,
  formatPercent,
  formatDelta,
  formatRange,
  formatDate,
  formatDateShort,
  formatMonth,
  formatDateTime,
  formatStockRop,
  computeNiceAxis,
} from "./format.js";

// Null / NaN / undefined edge cases
for (const bad of [null, undefined, NaN, ""]) {
  assert.equal(formatMoney(bad), FALLBACK_DASH);
  assert.equal(formatMoney(bad, { compact: true }), FALLBACK_DASH);
  assert.equal(formatInt(bad), FALLBACK_DASH);
  assert.equal(formatUnits(bad), FALLBACK_DASH);
  assert.equal(formatPercent(bad), FALLBACK_DASH);
  assert.equal(formatDelta(bad), FALLBACK_DASH);
}
assert.equal(formatRange(null, 10, "units"), FALLBACK_DASH);
assert.equal(formatDate(null), FALLBACK_DASH);

// Money: full 2 decimals, en-IN grouping, compact with no trailing .0
assert.equal(formatMoney(0), "₹0.00");
assert.equal(formatMoney(15029), "₹15,029.00");
assert.equal(formatMoney(99999), "₹99,999.00");
assert.equal(formatMoney(100000), "₹1,00,000.00");
assert.equal(formatMoney(12345678), "₹1,23,45,678.00");
assert.equal(formatMoney(-450.5), `${TRUE_MINUS}₹450.50`);

assert.equal(formatMoney(0, { compact: true }), "₹0");
assert.equal(formatMoney(15000, { compact: true }), "₹15K");
assert.equal(formatMoney(120000, { compact: true }), "₹1.2L");
assert.equal(formatMoney(100000, { compact: true }), "₹1L");
assert.equal(formatMoney(15000000, { compact: true }), "₹1.5Cr");
assert.equal(formatMoney(-15000, { compact: true }), `${TRUE_MINUS}₹15K`);

// Int: en-IN grouping, 0 decimals, true minus
assert.equal(formatInt(0), "0");
assert.equal(formatInt(99999), "99,999");
assert.equal(formatInt(100000), "1,00,000");
assert.equal(formatInt(12345678), "1,23,45,678");
assert.equal(formatInt(-42), `${TRUE_MINUS}42`);

// Units: singular vs plural, signed
assert.equal(formatUnits(0), "0 units");
assert.equal(formatUnits(1), "1 unit");
assert.equal(formatUnits(2), "2 units");
assert.equal(formatUnits(-1), `${TRUE_MINUS}1 unit`);
assert.equal(formatUnits(592, { signed: true }), "+592 units");
assert.equal(formatUnits(-12, { signed: true }), `${TRUE_MINUS}12 units`);

// Percent: always 1 decimal
assert.equal(formatPercent(0), "0.0%");
assert.equal(formatPercent(40), "40.0%");
assert.equal(formatPercent(92), "92.0%");
assert.equal(formatPercent(28.64, { signed: true }), "+28.6%");
assert.equal(formatPercent(-4.23, { signed: true }), `${TRUE_MINUS}4.2%`);

// Delta: exceptZero + true minus
assert.equal(formatDelta(0), "0.0%");
assert.equal(formatDelta(12.5), "+12.5%");
assert.equal(formatDelta(-7.4), `${TRUE_MINUS}7.4%`);

// Range: en dash without spaces
assert.equal(formatRange(40, 54, "units"), `40${EN_DASH}54 units`);
assert.equal(formatRange(0, 1, "units"), `0${EN_DASH}1 unit`);
assert.equal(formatRange(18, 24), `18${EN_DASH}24`);

// Dates: day-first Indian convention
assert.equal(formatDate("2026-12-10"), "10 Dec 2026");
assert.equal(formatDateShort("2026-12-10"), "10 Dec");
assert.equal(formatMonth("2026-12-10"), "Dec 2026");
assert.equal(formatMonth("Sep 2026"), "Sep 2026");
assert.equal(formatDateTime(new Date(2026, 11, 10, 14, 5)), "10 Dec 2026, 14:05");

// Stock / ROP
assert.equal(formatStockRop(592, 152), `592${THIN_SPACE}/${THIN_SPACE}152`);

// Nice round chart ticks (no awkward steps like 650/1300/2600)
const axis = computeNiceAxis(3100, 4);
assert.equal(axis.domain[0], 0);
assert.ok(axis.ticks.length <= 6);
assert.deepEqual(axis.ticks, [0, 1000, 2000, 3000, 4000]);

console.log("All format.js unit assertions passed!");
