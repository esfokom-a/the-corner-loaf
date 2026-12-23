import type { CalendarDate } from "../../ts/menu-model";
import { expect, test } from "@jest/globals";
import type { Hours } from "../../ts/bakery-schedule";
import {
  canSharePickup,
  getSharedPickupWindow,
  type PickupConstraint,
} from "../../ts/preorder-compatibility";

const hours: Hours = new Map([
  [1, { opens: 420, closes: 1020 }],
  [2, { opens: 420, closes: 1020 }],
  [3, { opens: 420, closes: 1020 }],
  [4, { opens: 420, closes: 1020 }],
  [5, { opens: 420, closes: 1020 }],
  [6, { opens: 420, closes: 840 }],
]);
const thursday = new Date("2026-12-17T09:00:00Z");
const sourdough: PickupConstraint = {
  days: [2, 5] as const,
  season: { kind: "year-round" },
};

test("sourdough and whole wheat can share a Friday pickup", () => {
  const wholeWheat: PickupConstraint = {
    days: [1, 3, 5] as const,
    season: { kind: "year-round" },
  };
  expect(canSharePickup([sourdough, wholeWheat], hours, thursday)).toBe(true);
});

test("sourdough and banana bread need separate pickups", () => {
  const bananaBread: PickupConstraint = {
    days: [4, 6] as const,
    season: { kind: "year-round" },
  };
  expect(canSharePickup([sourdough, bananaBread], hours, thursday)).toBe(false);
});

test("sourdough, whole wheat and chin chin share Friday 18 December", () => {
  const wholeWheat = { ...sourdough, days: [1, 3, 5] as const };
  const chinChin = { ...sourdough, days: [1, 2, 3, 4, 5, 6] as const };
  const basket = [sourdough, wholeWheat, chinChin];
  expect(canSharePickup(basket, hours, thursday)).toBe(true);
  expect(getSharedPickupWindow(basket, hours, thursday).earliest).toBe(
    "2026-12-18",
  );
});

test("pairwise matches are insufficient for a single three-bake pickup", () => {
  const tueThu = { ...sourdough, days: [2, 4] as const };
  const thuFri = { ...sourdough, days: [4, 5] as const };
  expect(canSharePickup([sourdough, tueThu, thuFri], hours, thursday)).toBe(
    false,
  );
});

test("a shared Friday is unavailable when the bakery closes that day", () => {
  const reducedHours = new Map(hours);
  reducedHours.delete(5);
  const monFri = { ...sourdough, days: [1, 5] as const };
  expect(canSharePickup([sourdough, monFri], reducedHours, thursday)).toBe(
    false,
  );
});

function fridayBake(start: CalendarDate, end: CalendarDate): PickupConstraint {
  return { days: [5] as const, season: { kind: "seasonal", start, end } };
}

test("checkout includes the last shared seasonal date in either basket order", () => {
  const short = fridayBake("2026-12-17", "2026-12-18");
  const long = fridayBake("2026-12-01", "2027-01-01");
  for (const basket of [
    [short, long],
    [long, short],
  ]) {
    expect(getSharedPickupWindow(basket, hours, thursday)).toEqual({
      earliest: "2026-12-18",
      latest: "2026-12-18",
      sharedHours: new Map([[5, { opens: 420, closes: 1020 }]]),
    });
  }
});

test("a season starting tomorrow cannot be ordered today", () => {
  const future = fridayBake("2026-12-18", "2026-12-31");
  expect(canSharePickup([sourdough, future], hours, thursday)).toBe(false);
});

test("the final Friday slot expires at 16:00 Accra time", () => {
  const basket = [sourdough, fridayBake("2026-12-01", "2026-12-18")];
  const before = new Date("2026-12-18T15:59:00Z");
  const cutoff = new Date("2026-12-18T16:00:00Z");
  expect(canSharePickup(basket, hours, before)).toBe(true);
  expect(canSharePickup(basket, hours, cutoff)).toBe(false);
});

test("after the final slot a year-round basket can wait until next year", () => {
  const friday = { ...sourdough, days: [5] as const };
  const now = new Date("2026-12-25T16:00:00Z");
  expect(getSharedPickupWindow([sourdough, friday], hours, now).earliest).toBe(
    "2027-01-01",
  );
});

test("a short opening cannot offer a pickup without room for both buffers", () => {
  const short = new Map([[5, { opens: 540, closes: 630 }]]);
  expect(canSharePickup([sourdough, sourdough], short, thursday)).toBe(false);
  expect(
    canSharePickup(
      [sourdough],
      new Map([[5, { opens: 540, closes: 660 }]]),
      thursday,
    ),
  ).toBe(true);
});
