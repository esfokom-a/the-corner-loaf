import { expect, test } from "@playwright/test";
import {
  chooseBake,
  choosePickup,
  continueToContact,
  openSavedPreorders,
  pickupCalendar,
  pickupTimes,
} from "./preorder-controls.mjs";

test("clears a successful preorder and keeps its confirmation while preparing another", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-07T00:05:00Z"));
  await page.goto("/");

  const form = page.locator("#preorder-form");
  const submit = form.getByRole("button", { name: "Request preorder" });
  const name = form.getByLabel("Your name");
  const phone = form.getByLabel("Phone number");
  const calendar = pickupCalendar(form);
  const quantity = form.getByRole("spinbutton", { name: "Quantity" });
  const feedback = form.locator("#preorder-feedback");
  const requests = page.locator("#preorder-list li");

  await chooseBake(form, "Meat Pies");
  await quantity.fill("3");
  await choosePickup(form, "2026-12-09");
  await continueToContact(form);
  await name.fill("First Customer");
  await phone.fill("0241234567");
  await submit.click();

  await expect(feedback).toHaveAttribute("data-kind", "success");
  await expect(feedback).toHaveText("Preorder saved for this tab.");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    form.getByRole("button", { name: "Continue to pickup" }),
  ).toBeEnabled();
  await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(calendar).toBeHidden();
  await expect(
    calendar.locator(".pickup-days button:not(:disabled)"),
  ).toHaveCount(0);
  await expect(pickupTimes(form)).toHaveAttribute("aria-disabled", "true");
  await expect(form.locator(".bake-option-card:visible")).toHaveCount(0);
  await expect(name).toHaveValue("");
  await expect(phone).toHaveValue("");
  await expect(quantity).toHaveValue("1");

  await form.getByRole("button", { name: "Increase quantity" }).click();
  await chooseBake(form, "Sourdough Loaf");
  await choosePickup(form, "2026-12-08");
  await continueToContact(form);
  await name.fill("Second Customer");
  await phone.fill("+233 24 123 4567");
  await expect(feedback).toHaveText("Preorder saved for this tab.");
  await submit.click();

  await expect(requests).toHaveCount(2);
  await openSavedPreorders(page);
  await expect(requests.last()).toContainText("2 × Sourdough Loaf");
  await expect(requests.first()).toContainText("3 × Meat Pies");
});
