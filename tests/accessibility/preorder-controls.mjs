export function pickupCalendar(scope) {
  return scope.getByRole("group", { name: "Pickup date" });
}

export function pickupTimes(scope) {
  return scope.getByRole("group", { name: "Pickup time" });
}

export function timeSlot(scope, time) {
  return pickupTimes(scope).locator('button[value="' + time + '"]');
}

export async function chooseBake(scope, name) {
  const bake = scope.getByRole("radio", { name });
  const next = scope.getByRole("button", { name: "Next bake" });
  const count = await scope.locator(".bake-option").count();
  for (let step = 0; step < count && !(await bake.isVisible()); step += 1) {
    await next.click();
  }
  if (!(await bake.isChecked())) await bake.press("Space");
}

export async function choosePickup(scope, date, time = "09:00") {
  await pickupCalendar(scope).locator(`button[value="${date}"]`).click();
  await timeSlot(scope, time).click();
}

export async function openSavedPreorders(page) {
  await page.getByRole("button", { name: "View saved preorders" }).click();
  return page.getByRole("dialog", { name: "Saved preorders" });
}
