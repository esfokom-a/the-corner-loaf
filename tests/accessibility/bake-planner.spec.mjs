import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("plans seven days without changing the basket with keyboard filters", async ({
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
  await page.locator(".other-bakes summary").click();
  const planner = page.locator(".other-bakes");
  await expect(planner.locator(".planner-days button")).toHaveCount(8);
  await expect(planner.locator("li")).toHaveCount(6);
  await planner.getByRole("button", { name: /Friday/ }).click();
  await expect(planner.locator("li")).toHaveCount(4);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(planner.locator(".planner-status")).toContainText("Saturday");
  await expect(planner.locator("li")).toHaveCount(3);
  await expect(planner.locator("h3")).toContainText([
    "Chin Chin",
    "Butter Croissants",
    "Banana Bread",
  ]);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await planner.getByRole("button", { name: /Sunday/ }).click();
  await expect(planner).toContainText("Shop closed");
  await expect(planner.locator("li")).toHaveCount(0);
  await planner.getByRole("button", { name: "All" }).click();
  await expect(planner.locator("li")).toHaveCount(6);
  await expect(page.locator(".preorder-cart-item:visible")).toHaveCount(0);
});

test("updates at Accra midnight across years and fits a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 500 });
  await page.clock.install({ time: new Date("2026-12-31T23:59:30Z") });
  await page.clock.pauseAt(new Date("2026-12-31T23:59:55Z"));
  await page.goto("/");
  await page.locator(".other-bakes summary").click();
  const planner = page.locator(".other-bakes");
  await expect(planner.getByRole("button", { name: /31 Dec/ })).toBeVisible();
  await planner.getByRole("button", { name: /Friday/ }).click();
  await page.clock.fastForward(10000);
  await expect(planner.getByRole("button", { name: /7 Jan/ })).toBeVisible();
  await expect(planner.locator("li")).toHaveCount(4);
  expect(await planner.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
    true,
  );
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
  const { renderMenu } = await import("../../ts/menu-renderer.ts");
  await page.route("**/ts/menu-data.ts*", (route) =>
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
  await page.locator(".other-bakes summary").click();
  const planner = page.locator(".other-bakes");
  await planner.getByRole("button", { name: /Friday/ }).click();
  await expect(planner).toContainText("No bakes scheduled");
  await planner.getByRole("button", { name: /Saturday/ }).click();
  await expect(planner.locator("h3")).toHaveText("Special");
  await planner.getByRole("button", { name: /Monday/ }).click();
  await expect(planner.locator("li")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-12T08:00:00Z"));
  await page.reload();
  await expect(page.locator("#today-bakes .next-bake")).toContainText(
    "No further bake scheduled",
  );
});
