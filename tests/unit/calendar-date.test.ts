import { describe, expect, test } from "@jest/globals";
import { isCalendarDate } from "../../ts/calendar-date";

describe("calendar dates", () => {
  test("accepts a real leap day", () => {
    expect(isCalendarDate("2024-02-29")).toBe(true);
  });

  test("rejects dates that would roll into the next month", () => {
    expect(isCalendarDate("2026-02-29")).toBe(false);
    expect(isCalendarDate("2026-04-31")).toBe(false);
  });

  test("rejects malformed or unparseable dates without throwing", () => {
    expect(isCalendarDate("2026-2-03")).toBe(false);
    expect(isCalendarDate("2026-13-01")).toBe(false);
    expect(isCalendarDate("not-a-date")).toBe(false);
  });
});
