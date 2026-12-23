import { test, expect } from "@playwright/test";
import { renderMenu } from "../../ts/menu-renderer.ts";
import { menuItems } from "../../ts/menu-data.ts";
import {
  addBake,
  choosePickup,
  openPickup,
  pickupCalendar,
} from "./preorder-controls.mjs";

async function serveMenu(page, items) {
  await page.route("**/ts/menu-data.ts*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "export const menuItems = " + JSON.stringify(items),
    }),
  );
  await page.route("/", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: renderMenu(await response.text(), items),
    });
  });
}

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
  await serveMenu(page, [bread]);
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
  await expect(page.locator("#today-bakes .card-preorder")).toHaveText([
    "Preorder loaf",
  ]);
  await expect(page.locator(".bake-card")).toHaveCount(1);
});

test("keeps the menu and picker in step across both seasonal boundaries in Accra", async ({
  page,
}) => {
  const special = {
    ...menuItems.find((item) => item.id === "banana-bread"),
    id: "festive-bread",
    name: "Festive Bread",
    season: { kind: "seasonal", start: "2026-12-10", end: "2026-12-10" },
  };
  await serveMenu(page, [...menuItems, special]);
  await page.clock.install({ time: new Date("2026-12-09T23:59:40Z") });
  await page.clock.pauseAt(new Date("2026-12-09T23:59:55Z"));
  await page.goto("/");
  const card = page.locator("#bake-festive-bread");
  const option = page.getByRole("button", { name: "Add Festive Bread" });
  async function checkPicker(available) {
    await page.locator("[data-open-bakes]").click();
    await expect(option).toHaveCount(available ? 1 : 0);
    await page.keyboard.press("Escape");
  }
  await expect(card).toHaveCount(0);
  await checkPicker(false);
  await page.clock.fastForward(10000);
  await expect(card).toBeVisible();
  await checkPicker(true);
  await addBake(page, "Festive Bread");
  await expect(page.locator("[data-open-pickup]")).toBeEnabled();
  await page.clock.fastForward(86400000);
  await expect(card).toHaveCount(0);
  await expect(page.locator("[data-open-pickup]")).toBeDisabled();
  await page.getByRole("button", { name: "Remove Festive Bread" }).click();
  await checkPicker(false);
});

test("updates a price and removes a discontinued product from a restored draft", async ({
  page,
}) => {
  const items = structuredClone(menuItems);
  await serveMenu(page, items);
  await page.clock.setFixedTime(new Date("2026-12-08T07:00:00Z"));
  await page.goto("/");
  await addBake(page, "Sourdough Loaf", "Chin Chin");
  items.splice(
    items.findIndex((item) => item.id === "chin-chin"),
    1,
  );
  items.find((item) => item.id === "sourdough").sale.loaf.pricePesewas = 3750;
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(
    page
      .locator("#bake-chin-chin, .bake-card-name")
      .filter({ hasText: "Chin Chin" }),
  ).toHaveCount(0);
  await expect(page.locator("#bake-sourdough .product-amount")).toHaveText(
    "37.50",
  );
  await expect(
    page.locator(".preorder-order-totals [data-order-total]"),
  ).toHaveText("GH₵ 37.50");
  await expect(page.locator("[data-save-feedback]")).toContainText(
    "no longer available",
  );
});

test("keeps a saved receipt visible when its product leaves the catalogue", async ({
  page,
}) => {
  const retiredOrder = {
    items: [
      {
        key: "retired-bake:piece",
        bake: "Retired Bake",
        quantity: 2,
        unitPrice: 1750,
      },
    ],
    pickup: "2026-12-15",
    pickupTime: "12:00",
    customer: "Ama",
    contact: "0241234567",
  };
  await page.addInitScript((order) => {
    localStorage.setItem("corner-loaf:preorder", JSON.stringify(order));
  }, retiredOrder);
  await serveMenu(page, menuItems);
  await page.goto("/");
  await expect(page.locator(".preorder-saved")).toBeVisible();
  await expect(
    page.locator(".preorder-saved .preorder-review-items"),
  ).toContainText("Retired Bake");
  await expect(page.locator("[data-saved-notice]")).toContainText(
    "no longer available",
  );
});

test("shows portion units and allows afternoon pickup for a morning bake", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-12T07:00:00Z"));
  await page.goto("/");
  await expect(page.locator("#bake-chin-chin .product-price")).toContainText(
    "per serving",
  );
  await expect(
    page.locator("#bake-butter-croissants .product-price"),
  ).toContainText("per piece");
  await addBake(page, "Butter Croissants");
  await choosePickup(page, "2026-12-12", "13:00");
  await expect(page.locator('[name="pickupTime"]')).toHaveValue("13:00");
});

test("shows which bakes can share a pickup before they are added", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-10T07:00:00Z"));
  await page.goto("/");
  await addBake(page, "Sourdough Loaf");
  const dialog = page.getByRole("dialog", { name: "Add bakes" });
  await page.getByRole("button", { name: "Add bakes", exact: true }).click();

  async function expectCompatibility(name, message) {
    const option = dialog.locator(".preorder-bake").filter({ hasText: name });
    await expect(option.locator(".bake-compatibility")).toHaveText(message);
  }

  await expectCompatibility("Whole Wheat Loaf", "Can share a pickup");
  await expectCompatibility("Chin Chin", "Can share a pickup");
  await expectCompatibility("Meat Pies", "Can share a pickup");
  await expectCompatibility("Banana Bread", "Needs a separate pickup");
  await expectCompatibility("Butter Croissants", "Needs a separate pickup");

  await dialog
    .getByRole("button", { name: "Add Whole Wheat Loaf", exact: true })
    .click();
  await page.getByRole("button", { name: "Add bakes", exact: true }).click();
  await expectCompatibility("Chin Chin", "Can share a pickup");
  await expectCompatibility("Banana Bread", "Needs a separate pickup");
});

test("updates the open picker when the last shared seasonal slot expires", async ({
  page,
}) => {
  const seasonalLoaf = {
    ...menuItems.find((item) => item.id === "whole-wheat"),
    season: { kind: "seasonal", start: "2026-12-01", end: "2026-12-18" },
  };
  await serveMenu(
    page,
    menuItems.map((item) => (item.id === "whole-wheat" ? seasonalLoaf : item)),
  );
  await page.clock.install({ time: new Date("2026-12-18T15:59:00Z") });
  await page.clock.pauseAt(new Date("2026-12-18T15:59:59Z"));
  await page.goto("/");
  await addBake(page, "Sourdough Loaf");
  const pickup = page.locator("[data-open-pickup]");
  await expect(pickup).toBeEnabled();
  await page.locator("[data-open-bakes]").click();
  const dialog = page.getByRole("dialog", { name: "Add bakes" });
  const label = dialog
    .locator(".preorder-bake")
    .filter({ hasText: "Whole Wheat Loaf" })
    .locator(".bake-compatibility");
  await expect(label).toHaveText("Can share a pickup");
  await page.clock.fastForward(1000);
  await expect(label).toBeVisible();
  await expect(label).toHaveText("Needs a separate pickup");
  await expect(pickup).toBeEnabled();
  await dialog.getByRole("button", { name: "Add Whole Wheat Loaf" }).click();
  await expect(pickup).toBeDisabled();
});

for (const change of ["removed", "counter-only"]) {
  test(
    "preserves a saved receipt when its only portion is " + change,
    async ({ page }) => {
      const items = structuredClone(menuItems);
      const bread = items.find((item) => item.id === "sourdough");
      if (change === "removed") items.splice(items.indexOf(bread), 1);
      else bread.sale.loaf.preorder = false;
      await serveMenu(page, items);
      await page.addInitScript(() =>
        localStorage.setItem(
          "corner-loaf:preorder",
          JSON.stringify({
            customer: "Ama Mensah",
            contact: "0241234567",
            pickup: "2026-12-15",
            pickupTime: "09:00",
            items: [
              {
                key: "sourdough:loaf",
                bake: "Sourdough Loaf",
                quantity: 2,
                unitPrice: 3200,
              },
            ],
          }),
        ),
      );
      await page.goto("/");
      const saved = page.locator(".preorder-saved");
      await expect(saved.locator(".order-item-name")).toContainText(
        "Sourdough Loaf (unavailable for new orders)",
      );
      await expect(saved.locator("[data-order-total]")).toHaveText("GH₵ 64.00");
      await page.locator("[data-saved-edit]").click();
      await expect(page.locator(".preorder-cart-item:visible")).toHaveCount(0);
      await expect(page.locator("[data-save-feedback]")).toContainText(
        "Unavailable portions",
      );
    },
  );
}
