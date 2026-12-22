import { expect, test } from "vitest";
import { swissDate, swissFrancs, swissNumber, swissTime } from "../src/format";

test("formats Swiss dates and 24-hour times across the summer time change", () => {
  const winter = new Date("2026-01-31T23:30:00Z");
  expect(swissDate(winter)).toBe("01.02.2026");
  expect(swissTime(winter)).toBe("00:30");
  expect(swissTime(new Date("2026-07-01T12:05:00Z"))).toBe("14:05");
});

test("uses Swiss grouping, a decimal point and explicit centimes", () => {
  expect(swissNumber(12345.6)).toBe("12'345.6");
  expect(swissFrancs(1200)).toBe("CHF 1'200.–");
  expect(swissFrancs(1200.5)).toBe("CHF 1'200.50");
});
