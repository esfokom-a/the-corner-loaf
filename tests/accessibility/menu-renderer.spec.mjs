import { expect, test } from "@playwright/test";
import { renderMenu } from "../../js/menu-renderer.ts";

test("renders both prices for a seasonal counter-only bake without a description", async ({
  page,
}) => {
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
  await page.setContent(
    renderMenu("<ul><!-- menu:start -->old<!-- menu:end --></ul>", [bake]),
  );
  await expect(page.getByRole("heading")).toHaveText(bake.name);
  await expect(page.locator(".product-price")).toHaveText([
    /12\.50\s*per slice/,
    /80\.00\s*per loaf/,
  ]);
  await expect(page.locator(".product-description")).toHaveText(
    "Available 2026-12-01 to 2026-12-31.",
  );
  await expect(page.locator(".product")).toHaveAttribute("data-bake-days", "6");
  await expect(
    page.locator("[data-preorder-bake], .card-preorder"),
  ).toHaveCount(0);
});
