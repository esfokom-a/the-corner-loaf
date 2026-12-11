import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  backToBake,
  chooseBake,
  choosePickup,
  continueToContact,
  continueToPickup,
  openSavedPreorders,
  pickupCalendar,
  pickupTimes,
  timeSlot,
} from "./preorder-controls.mjs";

const mondayInAccra = new Date("2026-12-07T00:05:00Z");

test("shows one bake at a time and places the pickup controls side by side on desktop", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  const picker = page.getByRole("group", { name: "Choose a bake" });
  const radios = picker.getByRole("radio");
  const date = pickupCalendar(page);
  const time = pickupTimes(page);
  const quantity = page.getByRole("spinbutton", { name: "Quantity" });
  await expect(radios).toHaveCount(1);
  await expect(radios).toHaveAccessibleName("Sourdough Loaf");
  await expect(date).toBeHidden();
  await expect(page.getByLabel("Your name")).toBeHidden();
  await expect(radios).toBeChecked();
  await expect(
    picker.getByRole("button", { name: "Select Sourdough Loaf" }),
  ).toHaveAttribute("aria-pressed", "true");
  await picker.getByRole("button", { name: "Previous bake" }).click();
  await expect(radios).toHaveAccessibleName("Meat Pies");
  await expect(radios).toBeChecked();
  await picker.getByRole("button", { name: "Next bake" }).click();
  await expect(radios).toHaveAccessibleName("Sourdough Loaf");
  await radios.press("ArrowRight");
  await expect(radios).toHaveAccessibleName("Whole Wheat Loaf");
  await expect(radios).toBeFocused();
  const thumbnail = picker.getByRole("button", {
    name: "Select Butter Croissants",
  });
  await thumbnail.click();
  await expect(radios).toHaveAccessibleName("Butter Croissants");
  await expect(thumbnail).toHaveAttribute("aria-pressed", "true");
  const photo = await picker.locator(".bake-option-card:visible").boundingBox();
  const increase = page.getByRole("button", { name: "Increase quantity" });
  const decrease = page.getByRole("button", { name: "Decrease quantity" });
  const increaseBox = await increase.boundingBox();
  const quantityBox = await quantity.boundingBox();
  const decreaseBox = await decrease.boundingBox();
  expect(increaseBox.x).toBeGreaterThan(photo.x + photo.width);
  expect(increaseBox.y).toBeLessThan(quantityBox.y);
  expect(decreaseBox.y).toBeGreaterThan(quantityBox.y);
  await increase.click();
  await expect(quantity).toHaveValue("2");
  await decrease.click();
  await expect(quantity).toHaveValue("1");
  await continueToPickup(page);
  await expect(picker).toBeHidden();
  await expect(
    page.getByRole("group", { name: "Pickup", exact: true }),
  ).toBeFocused();
  const dateBox = await date.boundingBox();
  const timeBox = await time.boundingBox();
  expect(timeBox.x).toBeGreaterThan(dateBox.x + dateBox.width);
  expect(timeBox.y).toBe(dateBox.y);
});

test("uses future Accra dates and changes options with the selected bake", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  const calendar = pickupCalendar(page);
  const time = pickupTimes(page);
  const picker = page.getByRole("group", { name: "Choose a bake" });
  await expect(picker.locator(".bake-thumbnail img")).toHaveCount(6);
  await expect(picker.getByRole("radio")).toHaveCount(1);
  await expect(picker.getByRole("radio", { checked: true })).toHaveCount(1);
  await page.getByText("Our other bakes", { exact: true }).click();
  await expect(calendar).toBeHidden();
  await page.getByRole("link", { name: "Preorder Sourdough Loaf" }).click();
  await expect(page).toHaveURL(/#preorder$/);
  await expect(
    page.getByRole("radio", { name: "Sourdough Loaf" }),
  ).toBeChecked();
  await continueToPickup(page);
  await expect(time).toHaveAttribute("aria-disabled", "true");
  const firstDate = calendar.locator('button[value="2026-12-08"]');
  await expect(calendar.locator('button[value="2026-12-13"]')).toBeDisabled();
  await firstDate.press("ArrowRight");
  await expect(calendar.locator('button[value="2026-12-11"]')).toBeFocused();
  await firstDate.press("Enter");
  await expect(firstDate).toHaveAttribute("aria-pressed", "true");
  await expect(firstDate).toBeFocused();
  await expect(time.getByRole("button")).toHaveText([
    "8:00 am",
    "9:00 am",
    "10:00 am",
    "11:00 am",
    "12:00 pm",
    "1:00 pm",
    "2:00 pm",
    "3:00 pm",
    "4:00 pm",
  ]);
  await timeSlot(page, "09:00").click();

  await page
    .getByRole("link", { name: "Preorder Butter Croissants" })
    .press("Enter");
  await expect(
    page.getByRole("radio", { name: "Butter Croissants" }),
  ).toBeChecked();
  await continueToPickup(page);
  await expect(firstDate).toHaveAttribute("aria-pressed", "false");
  await expect(time).toHaveAttribute("aria-disabled", "true");
  await expect(calendar.locator('button[value="2026-12-12"]')).toBeEnabled();
  await expect(calendar.locator('button[value="2026-12-10"]')).toBeDisabled();
  await calendar.getByRole("button", { name: "Next month" }).click();
  await expect(calendar.locator(".pickup-month")).toHaveText("January 2027");
  await expect(calendar.locator('button[value="2027-01-02"]')).toBeFocused();
  await calendar.getByRole("button", { name: "Previous month" }).click();
  await choosePickup(page, "2026-12-12", "10:00");
  await expect(time.getByRole("button")).toHaveText([
    "8:00 am",
    "9:00 am",
    "10:00 am",
    "11:00 am",
    "12:00 pm",
    "1:00 pm",
  ]);
  await expect(page.locator(".bake-option-caption")).toHaveText([
    "Sourdough Loaf",
    "Whole Wheat Loaf",
    "Chin Chin",
    "Butter Croissants",
    "Banana Bread",
    "Meat Pies",
  ]);

  await chooseBake(page, "Banana Bread");
  await expect(page.locator("#preorder-next")).toContainText(
    "10 December 2026",
  );
  await chooseBake(page, "Meat Pies");
  await expect(page.locator("#preorder-next")).toContainText("9 December 2026");
});

test.use({ timezoneId: "America/Los_Angeles" });

test("offers same-day meat pies before the Accra cutoff and keeps croissants advance-only", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-11T14:59:00Z"));
  await page.goto("/");
  const calendar = pickupCalendar(page);
  await chooseBake(page, "Meat Pies");
  await choosePickup(page, "2026-12-11", "15:00");
  await expect(pickupTimes(page).getByRole("button")).toHaveText([
    "3:00 pm",
    "4:00 pm",
  ]);
  await continueToContact(page);
  await page.clock.setFixedTime(new Date("2026-12-11T15:00:00Z"));
  await page.getByRole("button", { name: "Request preorder" }).click();
  await expect(calendar.locator('button[value="2026-12-11"]')).toBeDisabled();
  await expect(page.locator(".field-error")).toHaveText(
    "Choose an available pickup date for this bake.",
  );

  await page.clock.setFixedTime(new Date("2026-12-12T00:05:00Z"));
  await chooseBake(page, "Butter Croissants");
  await expect(page.locator("#preorder-next")).toContainText(
    "19 December 2026",
  );
});

test("skips same-day pickup when the bakery is closed for the day", async ({
  page,
}) => {
  await page.goto("/");
  const dates = await page.evaluate(async () => {
    const { readBakeryHours } = await import("/js/bakery-schedule.js");
    const { getPickupDates } = await import("/js/pickup-dates.js");
    const hours = readBakeryHours(document.querySelector(".hours-list"));
    return getPickupDates(
      { days: [0, 3], sameDay: true },
      hours,
      new Date("2026-12-13T08:00:00Z"),
    );
  });

  expect(dates).toEqual([
    "2026-12-16",
    "2026-12-23",
    "2026-12-30",
    "2027-01-06",
  ]);
});

test("refreshes a selected pickup at the Accra cutoff without submitting", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-11T14:57:00Z") });
  await page.clock.pauseAt(new Date("2026-12-11T14:58:00Z"));
  await page.goto("/");

  const calendar = pickupCalendar(page);
  const nextDate = page.locator("#preorder-next");
  const time = pickupTimes(page);
  await chooseBake(page, "Meat Pies");
  await choosePickup(page, "2026-12-11", "15:00");
  const slot = timeSlot(page, "15:00");
  await slot.focus();
  const date = calendar.locator('button[value="2026-12-11"]');
  await expect(date).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(60_000);
  await expect(slot).toBeFocused();
  await page.clock.runFor(60_000);
  await expect(time).toHaveAttribute("aria-disabled", "true");
  await expect(date).toBeDisabled();
  await expect(calendar).toBeFocused();
  await expect(nextDate).toContainText("16 December 2026");
});

test("validates, preserves a failed request, and saves a retry once", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  let attempts = 0;
  let submittedContact;
  await page.route("**/demo-preorder-test", async (route) => {
    attempts += 1;
    submittedContact = route.request().postDataJSON().contact;
    await route.fulfill({ status: attempts === 1 ? 503 : 204 });
  });
  await page.route("**/js/script.js", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `import { setupPreorder } from "./preorder.js";
      setupPreorder(document.querySelector("#preorder-form"), async (order) => {
        const response = await fetch("./demo-preorder-test", {
          method: "POST", body: JSON.stringify(order)
        });
        if (!response.ok) throw new Error("Test receiver unavailable");
      });`,
    }),
  );
  await page.goto("/");
  const form = page.locator("#preorder-form");
  const button = form.getByRole("button", { name: "Request preorder" });
  const name = form.getByLabel("Your name");
  const feedback = form.locator("#preorder-feedback");
  const inlineError = form.locator(".field-error");

  await chooseBake(form, "Meat Pies");
  for (let count = 1; count < 5; count += 1) {
    await form.getByRole("button", { name: "Increase quantity" }).click();
  }
  await continueToPickup(form);
  await continueToContact(form);
  await expect(inlineError).toHaveText(
    "Choose an available pickup date for this bake.",
  );
  await expect(pickupCalendar(form)).toBeFocused();
  await pickupCalendar(form).locator('button[value="2026-12-09"]').click();
  await continueToContact(form);
  await expect(inlineError).toHaveText(
    "Choose an available pickup time for this date.",
  );
  await expect(pickupTimes(form)).toBeFocused();
  await timeSlot(form, "09:00").click();
  await continueToContact(form);
  await name.fill("   ");
  await button.click();
  await expect(inlineError).toHaveText("Enter your name.");
  await expect(name).toBeFocused();
  expect(attempts).toBe(0);

  await name.fill("Ada Example");
  const phone = form.getByLabel("Phone number");
  await button.click();
  await expect(inlineError).toHaveText("Enter your phone number.");
  await phone.fill("++233 24 123 4567");
  await button.click();
  await expect(inlineError).toContainText("10-digit Ghanaian number");
  await phone.fill("+233 24 123 456");
  await button.click();
  await expect(inlineError).toContainText("10-digit Ghanaian number");
  expect(attempts).toBe(0);
  await phone.fill("0241234567");
  await phone.press("Enter");
  await expect(feedback).toContainText("Try again");
  await expect(name).toHaveValue("Ada Example");
  await expect(page.locator("#preorder-list li")).toHaveCount(0);
  expect(submittedContact).toBe("+233241234567");

  await phone.fill("+233 24 123 4567");
  await button.evaluate((submit) => {
    submit.click();
    submit.click();
  });
  await expect(feedback).toHaveText("Preorder saved for this tab.");
  await expect(page.locator("#preorder-list li")).toContainText(
    "5 × Meat Pies",
  );
  await expect(page.locator("#preorder-list li")).toContainText(
    "9 December 2026",
  );
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeEnabled();
  expect(attempts).toBe(2);
  expect(submittedContact).toBe("+233241234567");
  await page.reload();
  await expect(page.locator("#preorder-list li")).toHaveCount(1);
});

test("recovers the preorder list from mixed saved records", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.addInitScript(() => {
    sessionStorage.setItem(
      "corner-loaf:preorder-list",
      JSON.stringify([
        null,
        "Legacy selection",
        {
          id: "bad",
          summary: "Incomplete selection",
          order: { bake: "Meat Pies" },
        },
        42,
        {
          id: "valid",
          summary: "1 × Meat Pies",
          order: {
            bake: "Meat Pies",
            quantity: "1",
            pickup: "2026-12-09",
            customer: "Ada Example",
            contact: "+233241234567",
          },
        },
      ]),
    );
  });
  await page.goto("/");

  const list = page.locator("#preorder-list");
  const form = page.locator("#preorder-form");
  await expect(form).toBeVisible();
  await expect(form.locator(".bake-option-caption")).toHaveText([
    "Sourdough Loaf",
    "Whole Wheat Loaf",
    "Chin Chin",
    "Butter Croissants",
    "Banana Bread",
    "Meat Pies",
  ]);
  await expect(page.locator(".opening-panel")).toHaveAttribute(
    "data-status",
    "closed",
  );
  await openSavedPreorders(page);
  await expect(list.locator("li")).toHaveText([
    "Legacy selection",
    "Incomplete selection",
    "1 × Meat Pies",
  ]);
  await expect(list.getByRole("button", { name: "Edit" })).toHaveAttribute(
    "title",
    "Edit",
  );
  await expect(
    list.getByRole("button", { name: "Remove" }).first(),
  ).toHaveAttribute("title", "Remove");
  const incompleteSelection = list
    .getByRole("listitem")
    .filter({ hasText: "Incomplete selection" });
  await expect(
    incompleteSelection.getByRole("button", { name: "Edit" }),
  ).toHaveCount(0);
  await incompleteSelection.getByRole("button", { name: "Remove" }).click();
  await expect(incompleteSelection).toHaveCount(0);
  await expect(list.getByRole("listitem")).toHaveCount(2);

  await list.getByRole("button", { name: "Edit" }).click();
  await expect(form.getByLabel("Your name")).toBeHidden();
  await expect(
    pickupTimes(form).getByRole("button", { pressed: true }),
  ).toHaveCount(0);
  await continueToContact(form);
  await expect(form.locator(".field-error")).toContainText(
    "Choose an available pickup time",
  );
  await timeSlot(form, "11:00").click();
  await continueToContact(form);
  await expect(form.getByLabel("Your name")).toHaveValue("Ada Example");
  await form.getByRole("button", { name: "Save changes" }).click();
  await expect(list).toContainText(/11:00\s*am.*Accra time/i);
});

test("restores draft fields and submitted selections across a page reload", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  await chooseBake(page, "Banana Bread");
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await choosePickup(page, "2026-12-10", "10:00");
  await continueToContact(page);
  await page.getByLabel("Your name").fill("Abena Boateng");
  await page.getByLabel("Phone number").fill("0241234567");

  await page.reload();
  await expect(page.locator(".preorder-progress [aria-current]")).toHaveText(
    "Contact",
  );
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(
    pickupCalendar(page).locator('button[value="2026-12-10"]'),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(timeSlot(page, "10:00")).toHaveAttribute("aria-pressed", "true");
  await backToBake(page);
  await expect(page.getByRole("radio", { name: "Banana Bread" })).toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue(
    "2",
  );
  await continueToPickup(page);
  await continueToContact(page);
  await expect(page.getByLabel("Your name")).toHaveValue("Abena Boateng");
  await expect(page.getByLabel("Phone number")).toHaveValue("0241234567");

  await page.getByRole("button", { name: "Request preorder" }).click();
  await expect(page.locator("#preorder-list li")).toHaveCount(1);
  await page.reload();
  await expect(page.locator("#preorder-list li")).toHaveCount(1);
  await expect(page.getByLabel("Your name")).toHaveValue("");
});

test("edits, validates, cancels, and removes saved preorder selections", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  const form = page.locator("#preorder-form");
  const list = page.locator("#preorder-list");
  const quantity = form.getByRole("spinbutton", { name: "Quantity" });
  const calendar = pickupCalendar(form);

  await chooseBake(form, "Sourdough Loaf");
  await quantity.fill("2");
  await choosePickup(form, "2026-12-08", "09:00");
  await continueToContact(form);
  await form.getByLabel("Your name").fill("Ada Example");
  await form.getByLabel("Phone number").fill("0241234567");
  await form.getByRole("button", { name: "Request preorder" }).click();
  await expect(list.locator("li")).toHaveCount(1);

  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Edit" }).click();
  const save = form.getByRole("button", { name: "Save changes" });
  const cancel = form.getByRole("button", {
    name: "Cancel editing preorder",
  });
  await expect(
    page.getByRole("heading", { name: "Edit preorder" }),
  ).toBeVisible();
  await expect(pickupCalendar(form)).toBeVisible();
  await expect(cancel).toBeVisible();
  await backToBake(form);
  await expect(quantity).toHaveValue("2");
  await expect(form.getByLabel("Your name")).toHaveValue("Ada Example");

  await quantity.fill("");
  await continueToPickup(form);
  await expect(form.locator(".field-error")).toHaveText(
    "Enter a quantity or use the arrow buttons.",
  );
  await expect(list.locator("li")).toContainText("2 × Sourdough Loaf");

  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Edit" }).click();
  await backToBake(form);
  await expect(quantity).toHaveValue("2");
  await expect(quantity).not.toHaveAttribute("aria-invalid");
  await expect(form.locator(".field-error")).toHaveCount(0);
  await continueToPickup(form);
  await expect(calendar.locator('button[value="2026-12-08"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(timeSlot(form, "09:00")).toHaveAttribute("aria-pressed", "true");

  await backToBake(form);
  await quantity.fill("4");
  await chooseBake(form, "Butter Croissants");
  await continueToPickup(form);
  await continueToContact(form);
  await expect(form.locator(".field-error")).toHaveText(
    "Choose an available pickup date for this bake.",
  );
  await choosePickup(form, "2026-12-12");
  await continueToContact(form);
  await save.click();

  await expect(list.locator("li")).toHaveCount(1);
  await expect(list.locator("li")).toContainText("4 × Butter Croissants");
  await expect(save).toHaveCount(0);
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeVisible();
  await expect(cancel).toBeHidden();

  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Edit" }).click();
  await form.getByRole("button", { name: "Cancel editing preorder" }).click();
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeVisible();
  await expect(list.locator("li")).toContainText("4 × Butter Croissants");

  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Edit" }).click();
  const dialog = await openSavedPreorders(page);
  await list.getByRole("button", { name: "Remove" }).press("Enter");
  await expect(list.locator("li")).toHaveCount(0);
  await expect(dialog.getByText("No saved preorders yet.")).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close saved preorders" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: "View saved preorders" }),
  ).toBeFocused();
  await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(quantity).toHaveValue("1");
  await expect(
    calendar.locator(".pickup-days button:not(:disabled)"),
  ).toHaveCount(0);
  await expect(form.getByLabel("Your name")).toHaveValue("");
  await expect(form.getByLabel("Phone number")).toHaveValue("");
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeVisible();
  await expect(
    form.getByRole("button", { name: "Cancel editing preorder" }),
  ).toBeHidden();
});

test("restores edit mode after reload and updates the original saved preorder", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  const form = page.locator("#preorder-form");
  const list = page.locator("#preorder-list");
  await chooseBake(form, "Sourdough Loaf");
  await form.getByRole("spinbutton", { name: "Quantity" }).fill("2");
  await choosePickup(form, "2026-12-08");
  await continueToContact(form);
  await form.getByLabel("Your name").fill("Ada Example");
  await form.getByLabel("Phone number").fill("0241234567");
  await form.getByRole("button", { name: "Request preorder" }).click();
  await expect(list.locator("li")).toHaveCount(1);

  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Edit" }).click();
  await backToBake(form);
  await form.getByRole("spinbutton", { name: "Quantity" }).fill("4");
  await page.reload();

  const save = form.getByRole("button", { name: "Save changes" });
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeVisible();
  await expect(
    form.getByRole("button", { name: "Cancel editing preorder" }),
  ).toBeVisible();
  await expect(form.getByRole("spinbutton", { name: "Quantity" })).toHaveValue(
    "4",
  );
  await continueToPickup(form);
  await continueToContact(form);
  await save.click();
  await expect(list.locator("li")).toHaveCount(1);
  await expect(list.locator("li")).toContainText("4 \u00d7 Sourdough Loaf");
});

test("removing another saved preorder keeps the current edit active", async ({
  page,
}) => {
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  const form = page.locator("#preorder-form");
  const list = page.locator("#preorder-list");
  const quantity = form.getByRole("spinbutton", { name: "Quantity" });
  await chooseBake(form, "Sourdough Loaf");
  await quantity.fill("2");
  await choosePickup(form, "2026-12-08");
  await continueToContact(form);
  await form.getByLabel("Your name").fill("Ada Example");
  await form.getByLabel("Phone number").fill("0241234567");
  await form.getByRole("button", { name: "Request preorder" }).click();
  await expect(list.locator("li")).toHaveCount(1);

  await chooseBake(form, "Banana Bread");
  await choosePickup(form, "2026-12-10");
  await continueToContact(form);
  await form.getByLabel("Your name").fill("Ada Example");
  await form.getByLabel("Phone number").fill("0241234567");
  await form.getByRole("button", { name: "Request preorder" }).click();
  await expect(list.locator("li")).toHaveCount(2);

  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Edit" }).first().click();
  await backToBake(form);
  await quantity.fill("3");
  await openSavedPreorders(page);
  await list.getByRole("button", { name: "Remove" }).nth(1).click();
  await page.keyboard.press("Escape");
  await expect(list.locator("li")).toHaveCount(1);
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeVisible();
  await expect(quantity).toHaveValue("3");
  await continueToPickup(form);
  await continueToContact(form);
  await form.getByRole("button", { name: "Save changes" }).click();
  await expect(list.locator("li")).toHaveCount(1);
  await expect(list.locator("li")).toContainText("3 \u00d7 Sourdough Loaf");
});

test("keeps preorder details and shows an error when saved-order storage fails", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "corner-loaf:preorder-list") {
        throw new DOMException("Storage unavailable", "QuotaExceededError");
      }
      return originalSetItem.call(this, key, value);
    };
  });
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  const form = page.locator("#preorder-form");
  const name = form.getByLabel("Your name");
  await chooseBake(form, "Sourdough Loaf");
  await choosePickup(form, "2026-12-08");
  await continueToContact(form);
  await name.fill("Ada Example");
  await form.getByLabel("Phone number").fill("0241234567");
  await form.getByRole("button", { name: "Request preorder" }).click();
  await expect(form.locator("#preorder-feedback")).toContainText(
    "save your preorder on this device",
  );
  await expect(name).toHaveValue("Ada Example");
  await expect(page.locator("#preorder-list li")).toHaveCount(0);
});

test("keeps preorder form hidden and shows fallback instructions without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.goto("/");
    await expect(page.locator("#preorder-form")).toBeHidden();
    const noscriptHtml = await page.locator("#preorder noscript").innerHTML();
    expect(noscriptHtml).toContain(
      "Enable JavaScript to choose a bake and a pickup date.",
    );
  } finally {
    await context.close();
  }
});

test("keeps the preorder form within a narrow viewport at 200% text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 360 });
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const carousel = page.locator(".bake-carousel");
  const photo = await carousel
    .locator(".bake-option-card:visible")
    .boundingBox();
  const caption = await carousel
    .locator(".bake-option-caption:visible")
    .boundingBox();
  const arrow = await carousel
    .getByRole("button", { name: "Next bake" })
    .boundingBox();
  expect(arrow.y).toBeGreaterThan(photo.y + photo.height);
  expect(caption.y).toBeGreaterThan(photo.y);
  expect(caption.y + caption.height).toBeLessThan(photo.y + photo.height);
  await chooseBake(page, "Meat Pies");
  await expect(pickupCalendar(page)).toBeHidden();

  const pageWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(pageWidth).toBe(320);
  await page.getByRole("button", { name: "Increase quantity" }).press("Enter");
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue(
    "2",
  );
});

test("passes mobile accessibility checks with an active preorder form", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(mondayInAccra);
  await page.goto("/");
  await chooseBake(page, "Banana Bread");
  await choosePickup(page, "2026-12-10", "10:00");
  const dateBox = await pickupCalendar(page).boundingBox();
  const timeBox = await pickupTimes(page).boundingBox();
  expect(timeBox.y).toBeGreaterThan(dateBox.y + dateBox.height);
  const { violations } = await new AxeBuilder({ page })
    .include("#preorder")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
});
