import { describe, expect, test } from "@jest/globals";
import { nextBake, scheduled } from "../../ts/bake-planner";
import type { Hours } from "../../ts/bakery-schedule";
import type { MenuItem } from "../../ts/menu-model";

const hours: Hours = new Map([
  [1, { opens: 420, closes: 1020 }],
  [2, { opens: 420, closes: 1020 }],
  [3, { opens: 420, closes: 1020 }],
  [4, { opens: 420, closes: 1020 }],
  [5, { opens: 420, closes: 1020 }],
  [6, { opens: 420, closes: 840 }],
]);

const item: MenuItem = {
  id: "test-bake",
  name: "Test Bake",
  photo: { src: "test.webp", alt: "Test bake" },
  sale: { kind: "pastry", piece: { pricePesewas: 1800, preorder: true } },
  schedule: { kind: "selected-days", days: ["Sat"] },
  morningOnly: true,
  season: { kind: "year-round" },
};

function date(value: string) {
  return new Date(value + "T00:00:00Z");
}

describe("weekly bake planner", () => {
  test("schedules a bake on its selected open day only", () => {
    const bake = { item, days: [6] };
    expect(scheduled(bake, date("2026-12-26"), hours)).toBe(true);
    expect(scheduled(bake, date("2026-12-25"), hours)).toBe(false);
  });

  test("excludes a scheduled day when the bakery is closed", () => {
    const bake = { item, days: [0] };
    expect(scheduled(bake, date("2026-12-27"), hours)).toBe(false);
  });

  test("includes both seasonal boundary dates and excludes dates outside them", () => {
    const bake = {
      item: {
        ...item,
        season: {
          kind: "seasonal" as const,
          start: "2026-12-24" as const,
          end: "2026-12-26" as const,
        },
      },
      days: [1, 2, 3, 4, 5, 6],
    };
    expect(scheduled(bake, date("2026-12-23"), hours)).toBe(false);
    expect(scheduled(bake, date("2026-12-24"), hours)).toBe(true);
    expect(scheduled(bake, date("2026-12-26"), hours)).toBe(true);
    expect(scheduled(bake, date("2026-12-28"), hours)).toBe(false);
  });

  test("shows the next bake after today with the morning label", () => {
    expect(nextBake({ item, days: [6] }, date("2026-12-26"), hours)).toBe(
      "Next bake · Saturday 2 Jan morning",
    );
  });

  test("finds the next bake within an active season", () => {
    const bake = {
      item: {
        ...item,
        morningOnly: false,
        season: {
          kind: "seasonal" as const,
          start: "2026-12-21" as const,
          end: "2026-12-26" as const,
        },
      },
      days: [6],
    };
    expect(nextBake(bake, date("2026-12-21"), hours)).toBe(
      "Next bake · Saturday 26 Dec",
    );
  });

  test("finds a seasonal bake across the year boundary", () => {
    const bake = {
      item: {
        ...item,
        season: {
          kind: "seasonal" as const,
          start: "2026-12-20" as const,
          end: "2027-01-02" as const,
        },
      },
      days: [6],
    };
    expect(nextBake(bake, date("2026-12-29"), hours)).toBe(
      "Next bake · Saturday 2 Jan morning",
    );
  });

  test("reports no further bake after the season ends", () => {
    const bake = {
      item: {
        ...item,
        season: {
          kind: "seasonal" as const,
          start: "2026-12-01" as const,
          end: "2026-12-20" as const,
        },
      },
      days: [6],
    };
    expect(nextBake(bake, date("2026-12-21"), hours)).toBe(
      "No further bake scheduled this season",
    );
  });
});
