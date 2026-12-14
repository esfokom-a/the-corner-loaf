import { test, expect } from "@playwright/test";
import { renderMenu } from "../../js/menu-renderer.ts";
import { menuItems } from "../../js/menu-data.ts";
import { addBake, openPickup, pickupCalendar } from "./preorder-controls.mjs";

test("prices portions independently and drops a counter-only slice on reload", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-10T07:00:00Z"));
  const bread = {
    ...menuItems.find((item) => item.id === "banana-bread"),
    sale: {
      kind: "slice-and-loaf",
      slice: { pricePesewas: 1500, preorder: true },
      loaf: { pricePesewas: 8000, preorder: true },
    },
    season: { kind: "seasonal", start: "2026-12-10", end: "2026-12-12" },
  };
  await page.route("**/js/menu-data.ts*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "export const menuItems = " + JSON.stringify([bread]),
    }),
  );
  await page.route("/", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: renderMenu(await response.text(), [bread]),
    });
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Preorder Banana Bread slice" }).click();
  await addBake(page, "Banana Bread (loaf)");
  await page
    .getByRole("button", { name: "Increase Banana Bread (slice) quantity" })
    .click();
  const total = page.locator(".preorder-order-totals [data-order-total]");
  await expect(total).toHaveText("GH₵ 110.00");
  await openPickup(page);
  const calendar = pickupCalendar(page);
  await expect(calendar.locator('[value="2026-12-12"]')).toBeEnabled();
  await expect(calendar.locator('[value="2026-12-17"]')).toBeDisabled();
  await page.keyboard.press("Escape");
  bread.sale.slice.preorder = false;
  bread.sale.loaf.pricePesewas = 8500;
  bread.name = "Banana & Walnut Bread";
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(
    page.locator(".preorder-cart-item:visible .cart-bake-name"),
  ).toHaveText(["Banana & Walnut Bread (loaf)"]);
  await expect(total).toHaveText("GH₵ 85.00");
  await expect(page.locator("[data-save-feedback]")).toContainText(
    "no longer available",
  );
  await expect(page.locator(".card-preorder")).toHaveText(["Preorder loaf"]);
  await expect(page.locator(".bake-card")).toHaveCount(1);
});
