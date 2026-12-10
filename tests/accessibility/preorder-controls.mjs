export function pickupCalendar(scope) {
  return scope.getByRole("group", { name: "Pickup calendar" });
}

export async function choosePickup(scope, date, time = "09:00") {
  await scope.getByRole("button", { name: /^Pickup date/ }).click();
  await pickupCalendar(scope).locator(`button[value="${date}"]`).click();
  await scope.getByLabel("Pickup time").selectOption(time);
}
