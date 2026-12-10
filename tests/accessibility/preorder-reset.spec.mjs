import { expect, test } from "@playwright/test";
import { choosePickup } from "./preorder-controls.mjs";

test("clears a successful preorder and keeps its confirmation while preparing another", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-07T00:05:00Z"));
  await page.goto("/");

  const form = page.locator("#preorder-form");
  const submit = form.getByRole("button", { name: "Request preorder" });
  const name = form.getByLabel("Your name");
  const phone = form.getByLabel("Phone number");
  const pickup = form.getByRole("button", { name: /^Pickup date/ });
  const quantity = form.getByRole("spinbutton", { name: "Quantity" });
  const feedback = form.locator("#preorder-feedback");
  const requests = page.locator("#preorder-list li");

  await form.getByRole("radio", { name: "Meat Pies" }).press("Space");
  await choosePickup(form, "2026-12-09");
  await name.fill("First Customer");
  await phone.fill("0241234567");
  await quantity.fill("3");
  await submit.click();

  await expect(feedback).toHaveAttribute("data-kind", "success");
  await expect(feedback).toContainText("3 × Meat Pies");
  await expect(feedback).toContainText("9 December 2026");
  await expect(submit).toBeEnabled();
  await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(pickup).toContainText("Select a date");
  await expect(pickup).toBeDisabled();
  await expect(form.getByLabel("Pickup time")).toHaveValue("");
  await expect(name).toHaveValue("");
  await expect(phone).toHaveValue("");
  await expect(quantity).toHaveValue("1");

  await form.getByRole("button", { name: "Increase quantity" }).click();
  await form.getByRole("radio", { name: "Sourdough Loaf" }).press("Space");
  await choosePickup(form, "2026-12-08");
  await name.fill("Second Customer");
  await phone.fill("+233 24 123 4567");
  await expect(feedback).toContainText("3 × Meat Pies");
  await submit.click();

  await expect(feedback).toContainText("2 × Sourdough Loaf");
  await expect(requests).toHaveCount(2);
  await expect(requests.first()).toContainText("3 × Meat Pies");
});
