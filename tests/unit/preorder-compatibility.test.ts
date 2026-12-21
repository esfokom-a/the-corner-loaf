import { expect, test } from "@jest/globals";
import type { Hours } from "../../ts/bakery-schedule";
import {
  canSharePickup,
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
  days: [2, 5],
  season: { kind: "year-round" },
};

test("sourdough and whole wheat can share a Friday pickup", () => {
  const wholeWheat: PickupConstraint = {
    days: [1, 3, 5],
    season: { kind: "year-round" },
  };
  expect(canSharePickup([sourdough, wholeWheat], hours, thursday)).toBe(true);
});

test("sourdough and banana bread need separate pickups", () => {
  const bananaBread: PickupConstraint = {
    days: [4, 6],
    season: { kind: "year-round" },
  };
  expect(canSharePickup([sourdough, bananaBread], hours, thursday)).toBe(false);
});
