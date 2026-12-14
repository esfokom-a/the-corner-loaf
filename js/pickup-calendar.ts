import type { Hours } from "./bakery-schedule";
import { input, required } from "./dom";
import { formatPickupDate, isPickupDate } from "./pickup-dates.js";

const monthLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

const daySteps: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};
const lastMonth = "9999-12";

export function setupPickupCalendar(form: HTMLFormElement) {
  const pickup = input(form, "pickup");
  const calendar = required(form, "#pickup-calendar");
  const heading = required(calendar, ".pickup-month");
  const days = required(calendar, ".pickup-days");
  const previous = required(
    calendar,
    '[data-month-step="-1"]',
    HTMLButtonElement,
  );
  const next = required(calendar, '[data-month-step="1"]', HTMLButtonElement);
  let hours: Hours = new Map();
  let latest = "";
  let earliest = "";
  let month = "";
  let selected = "";

  function focusDate(date: string) {
    if (date)
      days.querySelector<HTMLButtonElement>(`[value="${date}"]`)?.focus();
  }

  function renderMonth() {
    const start = new Date(`${month}-01T00:00:00Z`);
    heading.textContent = monthLabel.format(start);
    previous.disabled = month <= earliest.slice(0, 7);
    next.disabled = month >= lastMonth || month >= latest.slice(0, 7);

    const cells = document.createDocumentFragment();
    for (let blank = 0; blank < (start.getUTCDay() + 6) % 7; blank += 1) {
      cells.append(document.createElement("span"));
    }
    for (
      const day = new Date(start);
      day.getUTCMonth() === start.getUTCMonth();
      day.setUTCDate(day.getUTCDate() + 1)
    ) {
      const date = day.toISOString().slice(0, 10);
      const button = document.createElement("button");
      button.type = "button";
      button.value = date;
      button.textContent = String(day.getUTCDate());
      button.disabled =
        date > latest || date < earliest || !hours.has(day.getUTCDay());
      button.setAttribute("aria-label", formatPickupDate(date));
      button.setAttribute("aria-pressed", String(date === pickup.value));
      cells.append(button);
    }
    days.replaceChildren(cells);
  }

  calendar.addEventListener("click", ({ target }) => {
    if (!(target instanceof Element)) return;
    const button = target.closest("button");
    if (!button || button.disabled) return;
    if (button.dataset.monthStep) {
      const firstDay = new Date(`${month}-01T00:00:00Z`);
      firstDay.setUTCMonth(
        firstDay.getUTCMonth() + Number(button.dataset.monthStep),
      );
      month = firstDay.toISOString().slice(0, 7);
      renderMonth();
      if (button.disabled)
        days.querySelector<HTMLButtonElement>("button:enabled")?.focus();
      return;
    }
    if (!isPickupDate(button.value, earliest, hours)) return;
    if (pickup.value !== button.value) input(form, "pickupTime").value = "";
    pickup.value = button.value;
    pickup.dispatchEvent(new Event("input", { bubbles: true }));
  });

  calendar.addEventListener("keydown", (event) => {
    const step = daySteps[event.key];
    if (
      !(event.target instanceof HTMLButtonElement) ||
      !step ||
      !days.contains(event.target)
    )
      return;
    event.preventDefault();
    const target = new Date(`${event.target.value}T00:00:00Z`);
    target.setUTCDate(target.getUTCDate() + step);
    for (
      let attempt = 0;
      attempt < 7 && !hours.has(target.getUTCDay());
      attempt += 1
    ) {
      target.setUTCDate(target.getUTCDate() + Math.sign(step));
    }
    const date = target.toISOString().slice(0, 10);
    if (date > latest || !isPickupDate(date, earliest, hours)) return;
    if (!date.startsWith(month)) {
      month = date.slice(0, 7);
      renderMonth();
    }
    focusDate(date);
  });

  return function update(
    nextEarliest: string,
    nextLatest: string,
    nextHours: Hours,
  ) {
    const datesChanged =
      earliest !== nextEarliest ||
      latest !== nextLatest ||
      [...hours.keys()].join() !== [...nextHours.keys()].join();
    hours = nextHours;
    latest = nextLatest;
    const selectionChanged = pickup.value !== selected;
    earliest = nextEarliest;
    selected = pickup.value;

    let targetMonth = month;
    if (selectionChanged && selected) {
      targetMonth = selected.slice(0, 7);
    } else if (
      !month ||
      month < earliest.slice(0, 7) ||
      month > latest.slice(0, 7)
    ) {
      targetMonth = earliest.slice(0, 7);
    }

    if (!datesChanged && month === targetMonth) {
      if (selectionChanged) {
        required(days, '[aria-pressed="true"]')?.setAttribute(
          "aria-pressed",
          "false",
        );
        if (selected)
          days
            .querySelector(`[value="${selected}"]`)
            ?.setAttribute("aria-pressed", "true");
      }
      return;
    }

    const focusedDate =
      document.activeElement instanceof HTMLButtonElement &&
      days.contains(document.activeElement)
        ? document.activeElement.value
        : "";
    month = targetMonth;
    renderMonth();
    if (focusedDate) {
      const nextFocus =
        focusedDate <= latest &&
        isPickupDate(focusedDate, earliest, hours) &&
        focusedDate.startsWith(month)
          ? focusedDate
          : days.querySelector<HTMLButtonElement>("button:enabled")?.value;
      if (nextFocus) focusDate(nextFocus);
      else calendar.focus();
    }
  };
}
