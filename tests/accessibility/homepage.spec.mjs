import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

async function expectNoAccessibilityViolations(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const findings = violations.map(({ id, impact, nodes }) => ({
    rule: id,
    impact,
    elements: nodes.map(({ target, failureSummary }) => ({
      target,
      failureSummary,
    })),
  }));
  expect(findings, "axe detected WCAG A or AA violations").toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "The Corner Loaf", level: 1 }),
  ).toBeVisible();
});

test("overlay scrollbar follows the page and supports dragging", async ({
  page,
}) => {
  const thumb = page.locator(".page-scrollbar > div");
  await expect(thumb).toBeVisible();
  const start = await thumb.boundingBox();
  expect(start.y).toBe(8);
  expect(start.height).toBeLessThan(page.viewportSize().height / 8);
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    start.x + start.width / 2,
    page.viewportSize().height - 1,
  );
  await page.mouse.up();
  await expect(page.locator("footer")).toBeInViewport();
  await expect
    .poll(async () => (await thumb.boundingBox()).y)
    .toBeCloseTo(page.viewportSize().height - 8 - start.height, 0);
  await page.keyboard.press("Home");
  await expect.poll(async () => (await thumb.boundingBox()).y).toBe(start.y);
});

test("desktop homepage", async ({ page }) => {
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await expectNoAccessibilityViolations(page);
  const menuToday = page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Menu today" });
  await menuToday.hover();
  await expect(menuToday).toHaveCSS("text-decoration-line", "none");
  await menuToday.click();
  await expect(page).toHaveURL(/#bakes$/);
  await expect(page.locator("#bakes")).toBeFocused();
});

test.describe("mobile homepage", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("with navigation open", async ({ page }) => {
    const navigation = page.getByRole("navigation", {
      name: "Main navigation",
    });
    await expect(navigation).toBeHidden();
    await page.getByRole("link", { name: "Open navigation" }).click();
    await expect(navigation).toBeVisible();
    expect(await navigation.boundingBox()).toMatchObject({
      x: 0,
      y: 0,
      width: 390,
      height: 844,
    });
    await expect(page).toHaveURL(/\/$/);
    await expectNoAccessibilityViolations(page);
    await page.keyboard.press("Escape");
    await expect(navigation).toBeHidden();
    await expect(
      page.getByRole("link", { name: "Open navigation" }),
    ).toBeFocused();
  });

  test("with a preorder FAQ expanded", async ({ page }) => {
    const name = "How far in advance do I need to order?";
    const faq = page.getByRole("region", { name: "Preorder questions" });
    const summary = faq.locator("summary").filter({ hasText: name });
    const answer = faq.getByText(
      "You can request pickup Monday through Saturday.",
    );

    // Chromium exposes native summary controls as disclosure triangles.
    const cdp = await page.context().newCDPSession(page);
    async function getExpandedState() {
      const { nodes } = await cdp.send("Accessibility.getFullAXTree");
      const disclosure = nodes.find(
        (node) =>
          node.role?.value === "DisclosureTriangle" &&
          node.name?.value === name,
      );
      return disclosure?.properties?.find(
        (property) => property.name === "expanded",
      )?.value.value;
    }

    await expect.poll(getExpandedState).toBe(false);
    await expect(answer).toBeHidden();
    await summary.press("Enter");
    await expect.poll(getExpandedState).toBe(true);
    await expect(answer).toBeVisible();
    await expect(
      page.getByText("Saving a preorder does not send it to Marcus."),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await summary.press("Enter");
    await expect.poll(getExpandedState).toBe(false);
    await expect(answer).toBeHidden();
  });
});
