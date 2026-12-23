import { expect, test } from "@playwright/test";
import { renderMenu } from "../../ts/menu-renderer.ts";

const bake = {
  id: "fruit-bread",
  name: "Fruit & Nut <Bread>",
  photo: { src: "bread.webp", alt: "Fruit bread" },
  sale: {
    kind: "slice-and-loaf",
    slice: { pricePesewas: 1250, preorder: false },
    loaf: { pricePesewas: 8000, preorder: false },
  },
  schedule: { kind: "selected-days", days: ["Sat"] },
  morningOnly: false,
  season: { kind: "seasonal", start: "2026-12-01", end: "2026-12-31" },
};
test("rejects duplicate IDs, invalid prices and invalid seasons before publishing", () => {
  const slot =
    '<ul data-open-days="1 2 3 4 5 6"><!-- menu:start --><!-- menu:end --></ul>';
  expect(() => renderMenu(slot, [bake, bake])).toThrow(
    "Duplicate menu item ID",
  );
  const invalid = structuredClone(bake);
  invalid.sale.loaf.pricePesewas = -1;
  expect(() => renderMenu(slot, [invalid])).toThrow("Invalid price");
  for (const end of ["2026-11-30", "2026-12-32"]) {
    expect(() =>
      renderMenu(slot, [{ ...bake, season: { ...bake.season, end } }]),
    ).toThrow("Invalid season");
  }
  expect(() =>
    renderMenu(slot, [
      {
        ...bake,
        schedule: { kind: "selected-days", days: ["Tue", "Fri"] },
        season: { kind: "seasonal", start: "2026-12-14", end: "2026-12-14" },
      },
    ]),
  ).toThrow("Season has no scheduled bake day");
});

test("renders both prices for a seasonal counter-only bake without a description", async ({
  page,
}) => {
  await page.setContent(
    renderMenu(
      '<ul data-open-days="1 2 3 4 5 6"><!-- menu:start -->old<!-- menu:end --></ul>',
      [bake],
    ),
  );
  await expect(page.getByRole("heading")).toHaveText(bake.name);
  await expect(page.locator(".product-price")).toHaveText([
    /12\.50\s*per slice/,
    /80\.00\s*per loaf/,
  ]);
  await expect(page.locator(".product-description")).toHaveText(
    "Available 2026-12-01 to 2026-12-31.",
  );
  await expect(
    page.getByRole("group", { name: "Bake days: Saturday" }),
  ).toBeVisible();
  await expect(page.locator(".card-preorder")).toHaveCount(0);
});

test("labels piece and serving prices explicitly", async ({ page }) => {
  const items = [
    {
      ...bake,
      sale: { kind: "pastry", piece: { pricePesewas: 1800, preorder: true } },
    },
    {
      ...bake,
      id: "snack",
      sale: { kind: "snack", serving: { pricePesewas: 2000, preorder: true } },
    },
  ];
  await page.setContent(
    renderMenu(
      '<ul data-open-days="1 2 3 4 5 6"><!-- menu:start --><!-- menu:end --></ul>',
      items,
    ),
  );
  await expect(page.locator(".product-price")).toHaveText([
    /18\.00\s*per piece/,
    /20\.00\s*per serving/,
  ]);
});

test("requires a scheduled bake day within the inclusive season", () => {
  const slot =
    '<div data-open-days="1 2 3 4 5 6"></div><!-- menu:start --><!-- menu:end -->';
  const render = (end) =>
    renderMenu(slot, [
      { ...bake, season: { kind: "seasonal", start: "2026-12-14", end } },
    ]);
  expect(() => render("2026-12-18")).toThrow("no scheduled bake day");
  expect(render("2026-12-19")).toContain("per loaf");
});
