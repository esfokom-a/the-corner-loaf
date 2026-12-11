import { readBakeryHours } from "./bakery-schedule.js";
import { setupPickupCalendar } from "./pickup-calendar.js";
import {
  formatPickupDate,
  formatPickupTime,
  getEarliestPickupDate,
  getPickupTimes,
  isPickupDate,
} from "./pickup-dates.js";

export function setupPreorderOptions(form) {
  const hours = readBakeryHours(document.querySelector(".hours-list"));
  const { pickup, pickupTime } = form.elements;
  const calendar = form.querySelector("#pickup-calendar");
  const updateCalendar = setupPickupCalendar(form, hours);
  const pickupSummary = form.querySelector(".preorder-pickup-summary");
  const pickupTrigger = form.querySelector("[data-open-pickup]");
  const placeholder = pickupTime.options[0];
  let displayedTimes = "";
  let refreshTimer;

  function update(preferredTime = pickupTime.value) {
    const now = new Date();
    const earliest = getEarliestPickupDate(hours, now);
    if (!isPickupDate(pickup.value, earliest, hours)) pickup.value = "";
    updateCalendar(earliest);

    const times = getPickupTimes(pickup.value, hours, now);
    const timeKey = times.join();
    if (timeKey !== displayedTimes) {
      pickupTime.replaceChildren(
        placeholder,
        ...times.map((time) => new Option(formatPickupTime(time), time)),
      );
      displayedTimes = timeKey;
    }
    if (!times.length && document.activeElement === pickupTime)
      calendar.focus();
    pickupTime.disabled = !times.length;
    pickupTime.value = times.includes(preferredTime) ? preferredTime : "";

    const summary = pickupTime.value
      ? `${formatPickupDate(pickup.value)} at ${formatPickupTime(pickupTime.value)} (Accra time)`
      : "";
    if (pickupSummary.textContent !== summary)
      pickupSummary.textContent = summary;
    const triggerLabel = summary ? "Change pickup" : "Choose pickup";
    if (pickupTrigger.textContent.trim() !== triggerLabel)
      pickupTrigger.textContent = triggerLabel;

    return { times };
  }

  function refreshAtMinuteBoundary() {
    clearTimeout(refreshTimer);
    if (document.hidden) return;

    update();
    const millisecondsUntilNextMinute = 60_000 - (Date.now() % 60_000);
    refreshTimer = setTimeout(
      refreshAtMinuteBoundary,
      millisecondsUntilNextMinute,
    );
  }

  update();
  document.addEventListener("visibilitychange", refreshAtMinuteBoundary);
  refreshAtMinuteBoundary();

  pickup.addEventListener("input", () => update());
  pickupTime.addEventListener("input", () => update());

  return update;
}
