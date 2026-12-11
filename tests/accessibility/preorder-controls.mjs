export function pickupCalendar(scope) {
  return scope.locator("#pickup-calendar");
}

export function pickupTime(scope) {
  return scope.getByRole("combobox", { name: "Time", exact: true });
}

export async function addBake(scope, ...names) {
  await scope.getByRole("button", { name: "Add bakes", exact: true }).click();
  const dialog = scope.getByRole("dialog", { name: "Add bakes" });
  for (const name of names) {
    await dialog
      .getByRole("button", { name: `Add ${name}`, exact: true })
      .click();
  }
  await dialog.getByRole("button", { name: "Done", exact: true }).click();
}

export async function openPickup(scope) {
  await scope.locator("[data-open-pickup]").click();
}

export async function selectPickup(scope, date, time) {
  if (!(await pickupCalendar(scope).isVisible())) await openPickup(scope);
  await pickupCalendar(scope).locator(`button[value="${date}"]`).click();
  await pickupTime(scope).selectOption(time);
}

export async function choosePickup(scope, date, time = "09:00") {
  await selectPickup(scope, date, time);
  await scope
    .getByRole("dialog", { name: "Pickup", exact: true })
    .getByRole("button", { name: "Done", exact: true })
    .click();
}
