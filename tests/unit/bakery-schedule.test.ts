import { describe, expect, test } from "@jest/globals";
import {
  getAccraClock,
  getOpeningStatus,
  type Hours,
} from "../../ts/bakery-schedule";

const hours: Hours = new Map([
  [1, { opens: 420, closes: 1020 }],
  [2, { opens: 420, closes: 1020 }],
  [6, { opens: 420, closes: 840 }],
]);

describe("bakery schedule", () => {
  test("uses the Accra calendar date and minute at midnight", () => {
    const clock = getAccraClock(new Date("2026-12-22T00:05:00Z"));
    expect(clock.date.toISOString()).toBe("2026-12-22T00:00:00.000Z");
    expect(clock.minutes).toBe(5);
  });

  test("opens at the opening minute and closes at the closing minute", () => {
    const status = (time: string) =>
      getOpeningStatus(
        hours,
        getAccraClock(new Date("2026-12-21T" + time + ":00Z")),
      );
    expect(status("06:59").open).toBe(false);
    expect(status("07:00").open).toBe(true);
    expect(status("16:59").open).toBe(true);
    expect(status("17:00").open).toBe(false);
  });

  test("finds the next opening after Saturday closing", () => {
    const status = getOpeningStatus(
      hours,
      getAccraClock(new Date("2026-12-26T14:00:00Z")),
    );
    expect(status.open).toBe(false);
    expect(status.beforeTime).toBe("Opens Monday at ");
  });
});
