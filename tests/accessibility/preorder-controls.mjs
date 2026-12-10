export function pickupCalendar(scope) {
  return scope.getByRole("group", { name: "Pickup calendar" });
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
  await scope.getByLabel("Pickup time").selectOption(time);
}
