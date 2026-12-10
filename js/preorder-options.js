import { getBakeDays, readBakeryHours } from "./bakery-schedule.js";
import { setupPickupCalendar } from "./pickup-calendar.js";
import {
  formatPickupDate,
  formatPickupTime,
  getPickupDates,
  getPickupTimes,
} from "./pickup-dates.js";

export function setupPreorderOptions(form) {
  const hours = readBakeryHours(document.querySelector(".hours-list"));
  const menu = document.querySelector("#bakes");
  const picker = form.querySelector(".bake-picker-grid");
  const template = form.querySelector("#bake-option-template");
  const { pickup, pickupTime } = form.elements;
  const updateCalendar = setupPickupCalendar(form);
  const nextDate = form.querySelector("#preorder-next");
  const bakes = new Map();
  let displayedDate = "";
  let displayedTimes = "";
  let refreshTimer;

  for (const card of menu.querySelectorAll("[data-preorder-bake]")) {
    const name = card.querySelector("h3").textContent.trim();
    const option = template.content.firstElementChild.cloneNode(true);
    const input = option.querySelector("input");
    const label = option.querySelector(".bake-option-caption");
    const image = card.dataset.preview;
    const id = `preorder-bake-${bakes.size + 1}`;

    input.value = name;
    input.setAttribute("aria-labelledby", id);
    label.id = id;
    label.textContent = name;
    option.querySelector("source").srcset = image.replace(
      /\.webp$/,
      "-small.webp",
    );
    option.querySelector("img").src = image;
    picker.append(option);

    bakes.set(name, {
      input,
      days: getBakeDays(card),
      sameDay: card.hasAttribute("data-same-day"),
    });
  }

  function update() {
    const bake = bakes.get(picker.querySelector("input:checked")?.value);
    const now = new Date();
    const dates = bake ? getPickupDates(bake, hours, now) : [];
    if (!dates.includes(pickup.value)) pickup.value = "";
    updateCalendar(dates);

    const message = dates.length
      ? `Next pickup: ${formatPickupDate(dates[0])}.`
      : bake
        ? "No pickup dates are available for this bake."
        : "Choose a bake to see its pickup dates.";
    if (nextDate.textContent.trim() !== message) nextDate.textContent = message;

    const date = pickup.value;
    const times = getPickupTimes(date, hours, now);
    const timeKey = times.join();
    if (date !== displayedDate || timeKey !== displayedTimes) {
      const previousTime = date === displayedDate ? pickupTime.value : "";
      pickupTime.replaceChildren(
        new Option(date ? "Select a time" : "Choose a date first", ""),
        ...times.map((time) => new Option(formatPickupTime(time), time)),
      );
      pickupTime.value = times.includes(previousTime) ? previousTime : "";
      const timeHadFocus = document.activeElement === pickupTime;
      pickupTime.disabled = !times.length;
      if (timeHadFocus && pickupTime.disabled) {
        form.querySelector("#preorder-pickup-button").focus();
      }
      displayedDate = date;
      displayedTimes = timeKey;
    }
    return { dates, times };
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

  picker.addEventListener("change", update);
  pickup.addEventListener("input", update);

  menu.addEventListener("click", ({ target }) => {
    const link = target.closest(".card-preorder");
    if (!link) return;
    const name = link
      .closest("[data-preorder-bake]")
      .querySelector("h3")
      .textContent.trim();
    const { input } = bakes.get(name);
    if (input.matches(":disabled")) return;
    const changed = !input.checked;
    input.checked = true;
    update();
    if (changed) input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  return update;
}
