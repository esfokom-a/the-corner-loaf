import { describe, expect, test } from "@jest/globals";
import { bakeDays, offersFor, preorderCatalog } from "../../ts/menu-catalog";
import type { MenuItem } from "../../ts/menu-model";

const open = [1, 2, 3, 4, 5, 6];
const bread: MenuItem = {
  id: "seasonal-loaf",
  name: "Seasonal Bread",
  photo: { src: "bread.webp", alt: "Bread" },
  sale: {
    kind: "slice-and-loaf",
    slice: { pricePesewas: 1500, preorder: false },
    loaf: { pricePesewas: 8000, preorder: true },
  },
  schedule: { kind: "selected-days", days: ["Sat", "Tue"] },
  morningOnly: false,
  season: { kind: "seasonal", start: "2026-12-01", end: "2026-12-31" },
};

describe("menu catalogue", () => {
  test("returns selected bake days in weekday order", () => {
    expect(bakeDays(bread.schedule, open)).toEqual([
      { key: "Tue", name: "Tuesday", number: 2 },
      { key: "Sat", name: "Saturday", number: 6 },
    ]);
  });

  test("expands every open day from Monday through Saturday", () => {
    expect(
      bakeDays({ kind: "every-open-day" }, open).map((day) => day.number),
    ).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test("keeps distinct portion prices and preorder eligibility", () => {
    expect(offersFor(bread)).toEqual([
      {
        key: "seasonal-loaf:slice",
        unit: "slice",
        name: "Seasonal Bread (slice)",
        unitPrice: 1500,
        preorder: false,
      },
      {
        key: "seasonal-loaf:loaf",
        unit: "loaf",
        name: "Seasonal Bread (loaf)",
        unitPrice: 8000,
        preorder: true,
      },
    ]);
  });

  test("includes only preorderable portions with their schedule and season", () => {
    expect(preorderCatalog([bread], open)).toEqual([
      {
        key: "seasonal-loaf:loaf",
        id: "seasonal-loaf",
        name: "Seasonal Bread (loaf)",
        unitPrice: 8000,
        days: [2, 6],
        season: { kind: "seasonal", start: "2026-12-01", end: "2026-12-31" },
      },
    ]);
  });
});

test("every open day follows a Sunday opening and Tuesday closure", () => {
  expect(
    bakeDays({ kind: "every-open-day" }, [1, 0]).map((day) => day.number),
  ).toEqual([1, 0]);
});
