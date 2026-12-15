import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("plans seven days without changing the basket and returns keyboard focus", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-11T09:00:00Z"));
  await page.goto("/");
  await expect(page.locator("#bake-sourdough .next-bake")).toContainText(
    "Tuesday 15 Dec",
  );
  await expect(
    page.locator("#bake-butter-croissants .next-bake"),
  ).toContainText("Saturday 12 Dec morning");
  const trigger = page.locator("#open-planner");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Weekly bake planner" });
  await expect(dialog.locator(".planner-days button")).toHaveCount(7);
  await expect(dialog.locator("li")).toHaveCount(4);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(dialog.locator(".planner-status")).toContainText("Saturday");
  await expect(dialog.locator("li")).toHaveCount(3);
  await expect(dialog).toContainText("Morning bake");
  await expect(dialog).toContainText("GH₵18.00 per piece");
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await dialog.getByRole("button", { name: /Sunday/ }).click();
  await expect(dialog).toContainText("Shop closed");
  await expect(dialog.locator("li")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.locator(".preorder-cart-item:visible")).toHaveCount(0);
});

test("updates at Accra midnight across years and fits a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 500 });
  await page.clock.install({ time: new Date("2026-12-31T23:59:30Z") });
  await page.clock.pauseAt(new Date("2026-12-31T23:59:55Z"));
  await page.goto("/");
  await page.locator("#open-planner").click();
  const dialog = page.locator("#bake-planner");
  await expect(dialog.locator(".planner-status")).toContainText("31 Dec");
  await page.clock.fastForward(10000);
  await expect(dialog.locator(".planner-status")).toContainText("1 Jan");
  await expect(dialog.locator("li")).toHaveCount(4);
  expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
    true,
  );
  await dialog.getByRole("button", { name: "Close planner" }).click();
  await expect(dialog).toBeHidden();
});

test("shows upcoming seasonal portions and stops at the last bake", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-11T08:00:00Z"));
  const item = {
    id: "special",
    name: "Special",
    photo: { src: "assets/banana-bread-cutout.webp", alt: "Bread" },
    sale: {
      kind: "slice-and-loaf",
      slice: { pricePesewas: 1500, preorder: false },
      loaf: { pricePesewas: 8000, preorder: true },
    },
    morningOnly: false,
    schedule: { kind: "every-open-day" },
    season: { kind: "seasonal", start: "2026-12-12", end: "2026-12-12" },
  };
  const { renderMenu } = await import("../../js/menu-renderer.ts");
  await page.route("**/js/menu-data.ts*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "export const menuItems = " + JSON.stringify([item]),
    }),
  );
  await page.route("/", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: renderMenu(await response.text(), [item]),
    });
  });
  await page.goto("/");
  await page.locator("#open-planner").click();
  const dialog = page.locator("#bake-planner");
  await expect(dialog).toContainText("No bakes scheduled");
  await dialog.getByRole("button", { name: /Saturday/ }).click();
  await expect(dialog).toContainText("GH₵15.00 per slice · In store only");
  await expect(dialog).toContainText("GH₵80.00 per loaf");
  await dialog.getByRole("button", { name: /Monday/ }).click();
  await expect(dialog.locator("li")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-12T08:00:00Z"));
  await page.reload();
  await expect(page.locator(".next-bake")).toContainText(
    "No further bake scheduled",
  );
});
