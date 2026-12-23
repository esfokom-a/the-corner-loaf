import { expect, test } from "@playwright/test";

test.use({ timezoneId: "America/Los_Angeles" });

test("shows the bakes scheduled for each day in Accra", async ({ page }) => {
  const week = [
    [7, ["Whole Wheat Loaf", "Chin Chin"]],
    [8, ["Sourdough Loaf", "Chin Chin"]],
    [9, ["Whole Wheat Loaf", "Chin Chin", "Meat Pies"]],
    [10, ["Chin Chin", "Banana Bread"]],
    [11, ["Sourdough Loaf", "Whole Wheat Loaf", "Chin Chin", "Meat Pies"]],
    [12, ["Chin Chin", "Butter Croissants", "Banana Bread"]],
    [13, []],
  ];

  for (const [day, bakes] of week) {
    await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, day, 12)));
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Menu today" }),
    ).toBeVisible();
    await expect(page.locator("#today-bakes h3")).toHaveText(bakes);
    await expect(page.locator(".other-bakes h3")).toHaveCount(6);
  }

  await expect(
    page.getByText("No bakes are scheduled for today."),
  ).toBeVisible();
  const otherBakesHint = page.getByText("Show more bakes", { exact: true });
  await expect(otherBakesHint).toBeVisible();
  await page.getByText("Our other bakes", { exact: true }).click();
  await expect(otherBakesHint).toBeHidden();
  await page.getByRole("link", { name: "Preorder Sourdough Loaf" }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Quantity for Sourdough Loaf" }),
  ).toHaveValue("1");
  await page.getByRole("button", { name: "Choose pickup" }).click();
  await expect(
    page.locator('.pickup-days button[value="2026-12-15"]'),
  ).toBeEnabled();
  await expect(
    page.locator('.pickup-days button[value="2026-12-13"]'),
  ).toBeDisabled();
});

test("refreshes the opening status and menu without a reload", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-12T13:59:45Z") });
  await page.clock.pauseAt(new Date("2026-12-12T13:59:50Z"));
  await page.goto("/");
  const status = page.locator(".opening-panel");
  const menuHeading = page.getByRole("heading", { name: "Menu today" });
  await expect(menuHeading).toBeVisible();
  const headingText = await menuHeading.evaluateHandle(
    (heading) => heading.firstChild,
  );

  await expect(status).toHaveAttribute("data-status", "open");
  await expect(status).toContainText(/Until 2:00\s*pm today/i);
  await expect(status.locator(".status-detail strong")).toHaveText(
    /2:00\s*pm/i,
  );
  await page.clock.fastForward(10_000);
  await expect(status).toHaveAttribute("data-status", "closed");
  await expect(status).toContainText(/Opens Monday at 7:00\s*am/i);
  await expect(status.locator(".status-detail strong")).toHaveText(
    /7:00\s*am/i,
  );
  await expect(page.locator("#today-bakes h3")).toHaveCount(3);

  await page.clock.fastForward(10 * 60 * 60_000);
  await expect(page.locator("#today-bakes h3")).toHaveCount(0);
  await expect(page.locator("#today-bakes-empty")).toBeVisible();
  expect(
    await menuHeading.evaluate(
      (heading, text) => heading.firstChild === text,
      headingText,
    ),
  ).toBe(true);
  await headingText.dispose();
});

test("resumes live hours and the daily menu when the tab becomes visible", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-12T13:59:45Z") });
  await page.clock.pauseAt(new Date("2026-12-12T13:59:50Z"));
  await page.goto("/");

  const panel = page.locator(".opening-panel");
  const todayBakes = page.locator("#today-bakes h3");
  await expect(panel).toHaveAttribute("data-status", "open");
  await expect(todayBakes).toHaveCount(3);

  const setTabHidden = (hidden) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { configurable: true, value });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);

  await setTabHidden(true);
  await page.clock.fastForward(10 * 60 * 60_000 + 10_000);
  await expect(panel).toHaveAttribute("data-status", "open");
  await expect(todayBakes).toHaveCount(3);

  await setTabHidden(false);
  await expect(panel).toHaveAttribute("data-status", "closed");
  await expect(panel).toContainText(/Opens Monday at 7:00\s*am/i);
  await expect(todayBakes).toHaveCount(0);

  await page.clock.fastForward(31 * 60 * 60_000);
  await expect(panel).toHaveAttribute("data-status", "open");
  await expect(todayBakes).toHaveText(["Whole Wheat Loaf", "Chin Chin"]);
});

test("keeps a single live menu when setup is called again", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-07T23:59:45Z") });
  await page.clock.pauseAt(new Date("2026-12-07T23:59:50Z"));
  await page.goto("/");
  await expect(page.locator("#today-bakes h3")).toHaveText([
    "Whole Wheat Loaf",
    "Chin Chin",
  ]);

  await page.evaluate(async () => {
    const { setupBakeryToday } = await import("/ts/bakery-today.ts");
    setupBakeryToday(new Map());
  });

  await expect(page.locator("#today-bakes h3")).toHaveText([
    "Whole Wheat Loaf",
    "Chin Chin",
  ]);
  await page.clock.fastForward(10_000);
  await expect(page.locator("#today-bakes h3")).toHaveText([
    "Sourdough Loaf",
    "Chin Chin",
  ]);
  await expect(page.locator(".other-bakes h3")).toHaveCount(6);
});

test("opens at the published weekday opening time", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-07T06:59:45Z") });
  await page.clock.pauseAt(new Date("2026-12-07T06:59:50Z"));
  await page.goto("/");
  const status = page.locator(".opening-panel");

  await expect(status).toContainText(/Opens today at 7:00\s*am/i);
  await page.clock.fastForward(10_000);
  await expect(status).toHaveAttribute("data-status", "open");
  await expect(status).toContainText(/Until 5:00\s*pm today/i);
  await page.clock.fastForward(10 * 60 * 60_000);
  await expect(status).toHaveAttribute("data-status", "closed");
  await expect(status).toContainText(/Opens Tuesday at 7:00\s*am/i);
});

test("reports a preorder startup failure and still shows live hours", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));
  await page.route("**/ts/preorder.ts", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: 'export function setupPreorder() { throw new Error("Preorder setup failed"); }',
    }),
  );

  const startupError = page.waitForEvent("console", {
    predicate: (message) =>
      message.type() === "error" &&
      message.text().includes("Could not initialize the preorder form."),
  });
  await page.goto("/");
  expect((await startupError).text()).toContain("Preorder setup failed");
  await expect(page.locator("#preorder-form")).toBeHidden();
  await expect(page.locator(".opening-panel")).toHaveAttribute(
    "data-status",
    "open",
  );
  await expect(page.locator("#today-bakes h3")).toHaveText([
    "Whole Wheat Loaf",
    "Chin Chin",
  ]);
});

test("keeps opening hours readable at 200% text on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 460 });
  await page.goto("/");
  const weekdays = page.locator(".hours-row").first();
  await expect(weekdays.locator("dd")).toHaveCSS("text-align", "right");

  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });

  await expect(weekdays.locator("dd")).toHaveCSS("text-align", "start");
  const hoursFit = await page.locator(".hours-row").evaluateAll((rows) =>
    rows.every((row) => {
      const bounds = row.getBoundingClientRect();
      const [label, hours] = row.children;
      const range = document.createRange();
      range.selectNodeContents(hours);
      const text = range.getBoundingClientRect();
      return (
        label.getBoundingClientRect().bottom <= text.top &&
        text.left >= bounds.left - 1 &&
        text.right <= bounds.right + 1
      );
    }),
  );
  expect(hoursFit).toBe(true);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps the weekly hours and bake schedule visible", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Bakery hours" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Weekly bakes" }),
    ).toBeVisible();
    await expect(page.locator(".planner-days button")).toHaveCount(0);
    await expect(page.locator("#today-bakes .bake-schedule")).toHaveCount(6);
    await expect(page.locator(".hours-list")).toContainText("Sunday");
    await expect(page.locator(".hours-list")).toContainText("Closed");
  });
});

test("offers a reload when a returning tab finds a newer menu", async ({
  page,
}) => {
  await page.goto("/");
  const notice = page.locator("#menu-update");
  const button = page.getByRole("button", { name: "Refresh menu" });
  await expect(notice).toBeHidden();
  await page.route("**/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<ul data-menu-version="' + "a".repeat(64) + '"></ul>',
    }),
  );
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(button).toBeVisible();
  await page.unroute("**/");
  await Promise.all([page.waitForEvent("load"), button.click()]);
  await expect(notice).toBeHidden();
});
