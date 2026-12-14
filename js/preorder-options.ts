import { inSeason } from "./menu-catalog";
import { getAccraClock, type Hours } from "./bakery-schedule";
import type { setupPreorderBasket } from "./preorder-basket";
import { input, required } from "./dom";
import { setupPickupCalendar } from "./pickup-calendar";
import {
  formatCompactDate,
  formatPickupTime,
  getEarliestPickupDate,
  getPickupTimes,
  isPickupDate,
} from "./pickup-dates";

type Basket = ReturnType<typeof setupPreorderBasket>;

function pickupWindow(basket: Basket, hours: Hours, now: Date) {
  const today = getAccraClock(now).date.toISOString().slice(0, 10);
  basket.refreshSeason(today);
  const sharedHours = new Map(hours);
  const earliest = getEarliestPickupDate(hours, now);
  let latest = "9999-12-31";
  for (const { key } of basket.getItems()) {
    const offer = basket.catalog.get(key);
    if (!offer) throw new Error("Unknown portion: " + key);
    const { days, season } = offer;
    for (const day of sharedHours.keys()) {
      if (!days.includes(day)) sharedHours.delete(day);
    }
    if (season.kind === "seasonal") {
      if (!inSeason(season, today)) sharedHours.clear();
      if (season.end < latest) latest = season.end;
    }
  }
  const first = new Date(earliest + "T00:00:00Z");
  for (let offset = 0; offset < 7; offset++) {
    const date = first.toISOString().slice(0, 10);
    if (date > latest) break;
    if (sharedHours.has(first.getUTCDay()))
      return { earliest: date, latest, sharedHours };
    first.setUTCDate(first.getUTCDate() + 1);
  }
  sharedHours.clear();
  return { earliest, latest, sharedHours };
}

export function setupPreorderOptions(
  form: HTMLFormElement,
  hours: Hours,
  basket: Basket,
) {
  const pickup = input(form, "pickup");
  const pickupTime = input(form, "pickupTime");
  const calendar = required(form, "#pickup-calendar");
  const updateCalendar = setupPickupCalendar(form);
  const pickupSummary = required(form, ".preorder-pickup-summary");
  const trigger = required(form, "[data-open-pickup]", HTMLButtonElement);
  const chips = required(form, "#pickup-time");
  chips.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const chip = event.target.closest("button");
    if (!chip) return;
    pickupTime.value = chip.value;
    pickupTime.dispatchEvent(new Event("input", { bubbles: true }));
  });
  let displayedTimes = "";
  let refreshTimer: number | undefined;

  function update(preferredTime = pickupTime.value) {
    const now = new Date();
    const { earliest, latest, sharedHours } = pickupWindow(basket, hours, now);
    const noDates = !sharedHours.size;
    trigger.disabled = noDates;
    if (
      pickup.value > latest ||
      !isPickupDate(pickup.value, earliest, sharedHours)
    )
      pickup.value = "";
    updateCalendar(earliest, latest, sharedHours);

    const times = getPickupTimes(pickup.value, sharedHours, now);
    const timeKey = times.join();
    if (timeKey !== displayedTimes) {
      const focused = chips.contains(document.activeElement);
      chips.replaceChildren(
        ...times.map((time) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.value = time;
          chip.textContent = formatPickupTime(time);
          return chip;
        }),
      );
      if (focused) (chips.querySelector("button") ?? calendar).focus();
      displayedTimes = timeKey;
    }
    chips.hidden = !times.length;
    pickupTime.value = times.includes(preferredTime) ? preferredTime : "";
    for (const chip of chips.querySelectorAll("button"))
      chip.setAttribute(
        "aria-pressed",
        String(chip.value === pickupTime.value),
      );

    const selected = pickupTime.value;
    const key = noDates
      ? "unavailable"
      : selected
        ? pickup.value + "T" + selected
        : "";
    if (pickupSummary.dataset.selection !== key) {
      pickupSummary.dataset.selection = key;
      pickupSummary.replaceChildren();
      if (selected) {
        const date = document.createElement("span");
        date.textContent = formatCompactDate(pickup.value);
        const time = document.createElement("strong");
        time.textContent = formatPickupTime(selected);
        pickupSummary.append(date, " ", time);
      } else {
        pickupSummary.textContent = noDates
          ? "No shared pickup day. Remove a bake or place separate orders."
          : "No pickup date or time selected.";
      }
    }
    const triggerLabel = selected ? "Edit pickup" : "Choose pickup";
    trigger.setAttribute("aria-label", triggerLabel);
    trigger.title = triggerLabel;
    required(trigger, ".pickup-edit-label").textContent = triggerLabel;

    return { times, noDates };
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

  document.addEventListener("visibilitychange", refreshAtMinuteBoundary);
  refreshAtMinuteBoundary();

  pickup.addEventListener("input", () => update());
  pickupTime.addEventListener("input", () => update());

  return update;
}
