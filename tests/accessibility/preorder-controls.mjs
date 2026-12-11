export function pickupCalendar(scope) {
  return scope.locator("#pickup-calendar");
}

export function pickupTimes(scope) {
  return scope.locator("#pickup-time");
}

export function timeSlot(scope, time) {
  return pickupTimes(scope).locator('button[value="' + time + '"]');
}

export async function backToBake(scope) {
  const step = scope.locator('[data-preorder-step="bake"]');
  for (
    let remaining = 2;
    remaining && !(await step.isVisible());
    remaining -= 1
  ) {
    await scope.getByRole("button", { name: "Back", exact: true }).click();
  }
}

export async function chooseBake(scope, name) {
  await backToBake(scope);
  const bake = scope.getByRole("radio", { name });
  const next = scope.getByRole("button", { name: "Next bake" });
  const count = await scope.locator(".bake-option").count();
  for (let step = 0; step < count && !(await bake.isVisible()); step += 1) {
    await next.click();
  }
  if (!(await bake.isChecked())) await bake.press("Space");
}

export async function continueToPickup(scope) {
  await scope.getByRole("button", { name: "Continue to pickup" }).click();
}

export async function continueToContact(scope) {
  await scope.getByRole("button", { name: "Continue to contact" }).click();
}

export async function choosePickup(scope, date, time = "09:00") {
  if (!(await pickupCalendar(scope).isVisible())) await continueToPickup(scope);
  await pickupCalendar(scope).locator(`button[value="${date}"]`).click();
  await timeSlot(scope, time).click();
}

export async function openSavedPreorders(page) {
  await page.getByRole("button", { name: "View saved preorders" }).click();
  return page.getByRole("dialog", { name: "Saved preorders" });
}
