import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  addBake,
  choosePickup,
  openPickup,
  selectPickup,
  pickupCalendar,
  pickupTime,
} from "./preorder-controls.mjs";

test.use({ timezoneId: "America/Los_Angeles" });
const monday = new Date("2026-12-07T00:05:00Z");
const savedKey = "corner-loaf:preorder";

test("adds one missing bake at a time and reserves removal for the bin", async ({
  page,
}) => {
  await page.goto("/");
  await addBake(page, "Sourdough Loaf");
  const picker = page.locator("#preorder-bake-dialog");
  await expect(picker).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Decrease Sourdough Loaf quantity" }),
  ).toBeDisabled();
  const quantity = page.getByRole("spinbutton", {
    name: "Quantity for Sourdough Loaf",
  });
  await quantity.fill("0");
  await quantity.blur();
  await page.setViewportSize({ width: 390, height: 800 });
  await page.locator("[data-open-bakes]").click();
  await expect(picker.getByRole("button", { name: /Sourdough/ })).toHaveCount(
    0,
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("spinbutton", { name: "Quantity for Sourdough Loaf" }),
  ).toHaveValue("1");
  await page.getByRole("button", { name: "Remove Sourdough Loaf" }).click();
  await expect(page.locator(".preorder-cart-empty")).toBeVisible();
  await expect(
    page.locator(".preorder-order-totals [data-order-total]"),
  ).toHaveText("GH₵ 0.00");
});

async function fillContact(page, customer = "Ama Mensah") {
  await page.getByLabel("Your name").fill(customer);
  await page.getByLabel("Phone number").fill("024 123 4567");
}

test("builds a compact cart and saves one preorder", async ({ page }) => {
  await page.clock.setFixedTime(monday);
  await page.goto("/");
  await expect(page.locator("#preorder")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.getByLabel("Your name")).toBeVisible();
  await page.locator("#preorder-form button[type=submit]").click();
  await expect(page.locator(".field-error")).toHaveText(
    "Add at least one bake to continue.",
  );
  await addBake(page, "Sourdough Loaf", "Whole Wheat Loaf");
  await page
    .getByRole("button", { name: "Increase Sourdough Loaf quantity" })
    .click();
  await page
    .getByRole("spinbutton", { name: "Quantity for Whole Wheat Loaf" })
    .fill("3");
  await expect(
    page.locator(".preorder-order-totals [data-order-count]"),
  ).toHaveText("5");
  await expect(
    page.locator(".preorder-order-totals [data-order-total]"),
  ).toHaveText("GH₵ 154.00");
  await expect(
    page.locator(".preorder-cart-item:visible .cart-bake-total"),
  ).toHaveText(["GH₵ 70.00", "GH₵ 84.00"]);
  await expect(
    page.locator(".preorder-cart-item:visible .cart-bake-name"),
  ).toHaveText(["Sourdough Loaf", "Whole Wheat Loaf"]);

  await selectPickup(page, "2026-12-11", "10:00");
  const dateBox = await pickupCalendar(page).boundingBox();
  const timeBox = await pickupTime(page).boundingBox();
  expect(timeBox.y).toBeGreaterThan(dateBox.y + dateBox.height);
  await page
    .getByRole("dialog", { name: "Pickup", exact: true })
    .getByRole("button", { name: "Done", exact: true })
    .click();
  await expect(page.locator(".preorder-pickup-summary")).toContainText(
    "Fri 11 Dec",
  );

  await fillContact(page);
  await expect(page.getByRole("button", { name: "Edit pickup" })).toHaveText(
    "Edit pickup",
  );
  await page.locator("#preorder-form button[type=submit]").click();
  await page.locator("[data-confirm]").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("[data-saved-edit]")).toBeFocused();
  await expect(page.locator(".nav-preorder-item .nav-order-count")).toHaveText(
    "5",
  );
  await expect(
    page.getByRole("button", { name: "View saved preorder" }),
  ).toHaveCount(0);
  await expect(page.locator("[data-saved-pickup]")).toHaveText(
    "Fri 11 Dec 10 am Accra time",
  );
  await expect(page.locator(".preorder-saved [data-order-total]")).toHaveText(
    "GH₵ 154.00",
  );
  await page
    .getByRole("button", { name: "Edit preorder", exact: true })
    .click();
  await expect(
    page.getByRole("spinbutton", { name: "Quantity for Sourdough Loaf" }),
  ).toHaveValue("2");
  await page.getByRole("button", { name: "Cancel changes" }).click();
  await page.reload();
  await expect(page.locator(".preorder-saved li")).toHaveCount(2);
  await page.locator("[data-expand]").click();
  const details = page.locator(".saved-contact");
  await expect(details.locator("dl")).toBeHidden();
  await details.locator("summary").click();
  await expect(details.locator("dd")).toHaveText([
    "Ama Mensah",
    "+233241234567",
  ]);
  await details.locator("summary").press("Enter");
  await expect(details.locator("dl")).toBeHidden();
});

test("updates only saved contact details without reopening checkout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.clock.setFixedTime(monday);
  await page.goto("/");
  await addBake(page, "Sourdough Loaf");
  await choosePickup(page, "2026-12-08");
  await fillContact(page);
  await page.locator("#preorder-form button[type=submit]").click();
  await page.locator("[data-confirm]").click();
  await expect(page.locator(".preorder-saved")).toBeVisible();
  const mobilePreorder = page.getByRole("link", {
    name: "Preorder, 1 saved item",
  });
  await expect(mobilePreorder).toBeVisible();
  await expect(mobilePreorder.locator(".nav-order-count")).toHaveText("1");
  await page.getByRole("link", { name: "Open navigation" }).click();
  const overlayPreorder = page
    .getByRole("navigation")
    .getByRole("link", { name: "Preorder, 1 saved item" });
  await expect(overlayPreorder).toHaveCSS("justify-content", "space-between");
  await expect(overlayPreorder.locator(".nav-order-count")).toHaveText("1");
  expect(await overlayPreorder.boundingBox()).toMatchObject({
    x: 0,
    width: 360,
  });
  await overlayPreorder.click();
  await expect(page.locator("#preorder")).toBeFocused();
  await expect(mobilePreorder).toBeVisible();
  await expect(page).toHaveURL(/#preorder$/);
  const stored = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), savedKey);
  const before = await stored();
  await page.locator("[data-expand]").click();
  const details = page.locator(".saved-contact");
  await details.locator("summary").click();
  const pencil = details.getByRole("button", { name: "Edit contact details" });
  await pencil.click();
  await details.getByLabel("Name").fill("New Name");
  await details.getByText("Cancel").click();
  await expect(pencil).toBeFocused();
  await pencil.click();
  await expect(details.getByLabel("Name")).toHaveValue("Ama Mensah");
  await details.getByLabel("Name").fill("Ama Doe");
  await details.getByLabel("Phone").fill("123");
  const save = details.getByRole("button", { name: "Save changes" });
  await save.click();
  await expect(details.getByLabel("Phone")).toBeFocused();
  expect(await stored()).toEqual(before);
  await details.getByLabel("Phone").fill("020 123 4567");
  await save.click();
  await expect(pencil).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect((await stored())[0]).toEqual({
    ...before[0],
    customer: "Ama Doe",
    contact: "+233201234567",
  });
  await page.reload();
  await page.locator("[data-expand]").click();
  await details.locator("summary").click();
  await expect(details.locator("dd")).toHaveText(["Ama Doe", "+233201234567"]);
});

test("clears incompatible dates and reports when bakes have no shared day", async ({
  page,
}) => {
  await page.clock.setFixedTime(monday);
  await page.goto("/");
  await openPickup(page);
  const calendar = pickupCalendar(page);
  await expect(calendar.locator('button[value="2026-12-06"]')).toBeDisabled();
  await expect(calendar.locator('button[value="2026-12-13"]')).toBeDisabled();
  await calendar.locator('button[value="2026-12-12"]').press("ArrowRight");
  await expect(calendar.locator('button[value="2026-12-14"]')).toBeFocused();
  for (const month of ["January 2027", "February 2027", "March 2027"]) {
    await calendar.getByRole("button", { name: "Next month" }).click();
    await expect(calendar.locator(".pickup-month")).toHaveText(month);
  }
  await expect(calendar.locator('button[value="2027-03-14"]')).toBeDisabled();
  await choosePickup(page, "2027-03-15");
  await expect(page.locator(".preorder-pickup-summary")).toContainText(
    "Mon 15 Mar",
  );
  await addBake(page, "Sourdough Loaf", "Butter Croissants");
  await expect(page.locator(".preorder-pickup-summary")).toContainText(
    "No shared pickup day",
  );
  await page.getByRole("button", { name: "Remove Sourdough Loaf" }).click();
  await expect(
    page.getByRole("button", { name: "Add bakes", exact: true }),
  ).toBeFocused();
  await expect(
    page.locator(".preorder-cart-item:visible .cart-bake-name"),
  ).toHaveText(["Butter Croissants"]);
  await expect(page.locator(".preorder-pickup-summary")).toContainText(
    "No pickup date or time selected.",
  );
  await openPickup(page);
  await expect(calendar.locator('button[value="2027-03-15"]')).toBeDisabled();
  await expect(calendar.locator('button[value="2027-03-20"]')).toBeEnabled();
});

test("refreshes elapsed times and disables today after the last slot", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-11T14:57:00Z") });
  await page.clock.pauseAt(new Date("2026-12-11T14:58:00Z"));
  await page.goto("/");
  await selectPickup(page, "2026-12-11", "15:00");
  const time = pickupTime(page);
  await expect(time.locator("button")).toHaveText(["3 pm", "4 pm"]);
  await time.getByRole("button", { name: "3 pm" }).focus();
  const date = pickupCalendar(page).locator('button[value="2026-12-11"]');
  await page.clock.fastForward(120_000);
  await expect(date).toBeEnabled();
  await expect(time.getByRole("button", { name: "4 pm" })).toBeFocused();
  await expect(time.getByRole("button", { pressed: true })).toHaveCount(0);
  await expect(time.locator("button")).toHaveText(["4 pm"]);
  await page.clock.fastForward(60 * 60_000);
  await expect(date).toBeDisabled();
  await expect(time).toBeHidden();
  await expect(pickupCalendar(page)).toBeFocused();
  await expect(
    pickupCalendar(page).locator('button[value="2026-12-12"]'),
  ).toBeEnabled();
});

test("restores an in-progress order and keeps the basket when leaving pickup", async ({
  page,
}) => {
  await page.clock.setFixedTime(monday);
  await page.goto("/");
  await addBake(page, "Meat Pies");
  await addBake(page, "Chin Chin");
  await choosePickup(page, "2026-12-09");
  await selectPickup(page, "2026-12-11", "11:00");
  await page.keyboard.press("Escape");
  await expect(page.locator(".preorder-pickup-summary")).toContainText(
    "Wed 9 Dec",
  );
  await fillContact(page);
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Ama Mensah");
  await expect(page.locator(".preorder-cart-item:visible")).toHaveCount(2);
  await expect(page.getByLabel("Phone number")).toHaveValue("024 123 4567");
});

test("retains details on a storage error and retries the same preorder", async ({
  page,
}) => {
  await page.clock.setFixedTime(monday);
  await page.addInitScript((key) => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && !window.allowPreorderSave)
        throw new Error("Storage unavailable");
      setItem.call(this, name, value);
    };
  }, savedKey);
  await page.goto("/");
  await addBake(page, "Sourdough Loaf");
  await choosePickup(page, "2026-12-08");
  await page.locator("#preorder-form button[type=submit]").click();
  await expect(page.locator(".field-error")).toHaveText("Enter your name.");
  await fillContact(page);
  const save = page.locator("#preorder-form button[type=submit]");
  await save.click();
  await page.locator("[data-confirm]").click();
  await expect(page.locator("[data-save-feedback]")).toContainText(
    "Your details are still here",
  );
  await page.evaluate(() => {
    window.allowPreorderSave = true;
  });
  await save.click();
  await page.locator("[data-confirm]").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".preorder-saved")).toBeVisible();
  const stored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    savedKey,
  );
  expect(stored[0].items).toEqual([
    {
      key: "sourdough:loaf",
      bake: "Sourdough Loaf",
      quantity: 1,
      unitPrice: 3500,
    },
  ]);
});

test("migrates the latest usable saved preorder and edits it in place", async ({
  page,
}) => {
  await page.clock.setFixedTime(monday);
  await page.addInitScript(() => {
    sessionStorage.setItem(
      "corner-loaf:preorder-list",
      JSON.stringify([
        {
          order: {
            bake: "Sourdough Loaf",
            quantity: "2",
            pickup: "2026-12-08",
            pickupTime: "09:00",
            customer: "Ama Mensah",
            contact: "+233241234567",
          },
        },
        { order: { bake: "Unknown bake", quantity: "2" } },
        {
          order: {
            bake: "Chin Chin",
            quantity: true,
            pickup: "2026-12-08",
            customer: "Invalid",
            contact: "0241234567",
          },
        },
        {
          order: {
            bake: "Chin Chin",
            quantity: "1",
            pickup: "2026-02-31",
            customer: "Invalid",
            contact: "0241234567",
          },
        },
      ]),
    );
  });
  await page.goto("/");
  const card = page.locator(".preorder-saved");
  const edit = card.getByRole("button", { name: "Edit preorder" });
  const remove = card.getByRole("button", { name: "Remove saved preorder" });
  const dialog = page.getByRole("dialog");
  await expect(card.locator(".order-item-name")).toHaveText(["Sourdough Loaf"]);
  await expect(card.locator("[data-order-total]")).toHaveText("GH₵ 70.00");
  await edit.click();
  await addBake(page, "Chin Chin");
  await page.getByRole("button", { name: "Cancel changes" }).click();
  await expect(card.locator("li")).toHaveCount(1);
  await edit.click();
  await addBake(page, "Chin Chin");
  await page.getByRole("button", { name: "Review changes" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog).toBeHidden();
  await remove.click();
  await expect(dialog).toHaveAccessibleName(
    "Are you sure you want to remove your saved order?",
  );
  await expect(dialog.locator("li")).toHaveCount(0);
  const no = dialog.getByRole("button", { name: "No" });
  await expect(no).toBeFocused();
  await no.click();
  await expect(remove).toBeFocused();
  await expect(card.locator("li")).toHaveCount(2);
  await remove.click();
  await dialog.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(card).toBeHidden();
  await expect(
    page.locator(".nav-preorder-item .nav-order-count"),
  ).toBeHidden();
  await expect(page.locator(".preorder-cart-empty")).toBeVisible();
});

test("keeps the form hidden and provides instructions without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#preorder-form")).toBeHidden();
    const fallback = await page.locator("#preorder noscript").innerHTML();
    expect(fallback).toContain(
      "Enable JavaScript to choose your bakes and a pickup date.",
    );
  } finally {
    await context.close();
  }
});

test("keeps the basket and pickup controls inside a narrow viewport at 200% text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 460 });
  await page.clock.setFixedTime(monday);
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await addBake(page, "Meat Pies");
  await page
    .getByRole("button", { name: "Increase Meat Pies quantity" })
    .press("Enter");
  await expect(
    page.getByRole("spinbutton", { name: "Quantity for Meat Pies" }),
  ).toHaveValue("2");
  const fits = () =>
    page
      .locator("#preorder")
      .evaluate((section) => section.scrollWidth <= section.clientWidth);
  expect(await fits()).toBe(true);
  await choosePickup(page, "2026-12-09");
  expect(await fits()).toBe(true);
});

test("passes mobile accessibility checks with the pickup agenda and checkout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(monday);
  await page.goto("/");
  await addBake(page, "Banana Bread");
  await selectPickup(page, "2026-12-10", "09:00");
  const calendar = await pickupCalendar(page).boundingBox();
  const times = await pickupTime(page).boundingBox();
  expect(times.y).toBeGreaterThan(calendar.y + calendar.height);
  const scan = (target) =>
    new AxeBuilder({ page })
      .include(target)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
  expect((await scan("#preorder-pickup-dialog")).violations).toEqual([]);
  await page
    .getByRole("dialog", { name: "Pickup", exact: true })
    .getByRole("button", { name: "Done", exact: true })
    .click();
  await fillContact(page);
  expect((await scan("#preorder-form")).violations).toEqual([]);
});

test("ignores impossible pickup dates and times in saved orders", async ({
  page,
}) => {
  await page.goto("/");
  for (const [pickup, pickupTime] of [
    ["2026-02-30", "09:00"],
    ["2026-12-08", "25:00"],
  ]) {
    await page.evaluate(
      ({ key, pickup, pickupTime }) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            customer: "Ama",
            contact: "0241234567",
            items: [
              {
                key: "sourdough:loaf",
                bake: "Sourdough Loaf",
                quantity: 1,
                unitPrice: 3500,
              },
            ],
            pickup,
            pickupTime,
          }),
        ),
      { key: savedKey, pickup, pickupTime },
    );
    await page.reload();
    await expect(page.locator("#preorder-form")).toBeVisible();
    await expect(page.locator(".preorder-saved")).toBeHidden();
  }
});

test("reviews separate pickups, edits one and removes the other", async ({
  page,
}) => {
  await page.clock.setFixedTime(monday);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const review = page.locator("#order-review");
  const submit = page.locator("#preorder-form button[type=submit]");
  const cards = page.locator(".preorder-saved");
  for (const date of ["2026-12-11", "2026-12-08"]) {
    await addBake(page, "Sourdough Loaf");
    await choosePickup(page, date);
    await fillContact(page);
    await submit.click();
    await expect(review).toContainText("Ama Mensah");
    if (date.endsWith("11")) {
      const scan = await new AxeBuilder({ page })
        .include("#order-review")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(scan.violations.map((v) => v.id)).toEqual([]);
    }
    await expect(review.locator("[data-order-total]")).toHaveText("GH₵ 35.00");
    await review.getByText("Go back").click();
    await expect(page.getByLabel("Your name")).toHaveValue("Ama Mensah");
    await submit.click();
    await review.getByRole("button", { name: "Confirm", exact: true }).click();
    await expect(page.locator("#order-toast")).toContainText(
      "Preorder sent successfully",
    );
    await expect(page.locator("#order-toast")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("#order-toast")).toHaveCSS("position", "fixed");
    await expect(cards.first().locator(".preorder-review-items")).toBeHidden();
    await cards.first().locator("[data-expand]").click();
    await expect(cards.first().locator(".preorder-review-items")).toBeVisible();
    await cards.first().locator("[data-expand]").click();
    if (date.endsWith("11"))
      await page.getByText("New preorder", { exact: true }).click();
  }
  await page.reload();
  await expect(cards).toHaveCount(2);
  for (const width of [1126, 360]) {
    await page.setViewportSize({ width, height: 740 });
    const list = await page.locator("#preorder-list").boundingBox();
    const button = await page.locator("[data-new-order]").boundingBox();
    expect(button.y).toBeGreaterThan(list.y + list.height);
    expect(
      Math.abs(button.x + button.width / 2 - list.x - list.width / 2),
    ).toBeLessThan(1);
    if (width > 1000)
      expect((await cards.first().boundingBox()).width).toBeGreaterThan(800);
  }
  const scan = await new AxeBuilder({ page })
    .include("#preorder-history")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);
  await expect(cards.first()).toContainText("Tue 8 Dec");
  await cards.first().locator("[data-saved-edit]").click();
  await page
    .getByRole("button", { name: "Increase Sourdough Loaf quantity" })
    .click();
  await page.reload();
  await submit.click();
  await review.getByText("Save changes").click();
  await expect(cards.locator("[data-order-total]")).toHaveText([
    "GH₵ 70.00",
    "GH₵ 35.00",
  ]);
  await cards.last().locator("[data-saved-remove]").click();
  await page.locator("[data-remove]").click();
  await page.reload();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Tue 8 Dec");
});
