import { getAccraClock } from "./bakery-schedule.js";
import { formatPickupDate } from "./pickup-dates.js";

const monthLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

const daySteps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

export function setupPickupCalendar(form) {
  const pickup = form.elements.pickup;
  const calendar = form.querySelector("#pickup-calendar");
  const heading = calendar.querySelector(".pickup-month");
  const days = calendar.querySelector(".pickup-days");
  const previous = calendar.querySelector('[data-month-step="-1"]');
  const next = calendar.querySelector('[data-month-step="1"]');
  let availableDates = [];
  let month = "";
  let selected = "";

  function focusDate(date) {
    if (date) days.querySelector(`[value="${date}"]`)?.focus();
  }

  function renderMonth() {
    const start = new Date(`${month}-01T00:00:00Z`);
    heading.textContent = monthLabel.format(start);
    previous.disabled =
      !availableDates.length || month <= availableDates[0].slice(0, 7);
    next.disabled =
      !availableDates.length || month >= availableDates.at(-1).slice(0, 7);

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
      button.textContent = day.getUTCDate();
      button.disabled = !availableDates.includes(date);
      button.setAttribute("aria-label", formatPickupDate(date));
      button.setAttribute("aria-pressed", String(date === pickup.value));
      cells.append(button);
    }
    days.replaceChildren(cells);
  }

  calendar.addEventListener("click", ({ target }) => {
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
        focusDate(availableDates.find((date) => date.startsWith(month)));
      return;
    }
    if (!availableDates.includes(button.value)) return;
    if (pickup.value !== button.value) form.elements.pickupTime.value = "";
    pickup.value = button.value;
    pickup.dispatchEvent(new Event("input", { bubbles: true }));
  });

  calendar.addEventListener("keydown", (event) => {
    const step = daySteps[event.key];
    if (!step || !days.contains(event.target)) return;
    event.preventDefault();
    const target = new Date(`${event.target.value}T00:00:00Z`);
    target.setUTCDate(target.getUTCDate() + step);
    const threshold = target.toISOString().slice(0, 10);
    const date =
      step > 0
        ? availableDates.find((day) => day >= threshold)
        : availableDates.findLast((day) => day <= threshold);
    if (!date) return;
    if (!date.startsWith(month)) {
      month = date.slice(0, 7);
      renderMonth();
    }
    focusDate(date);
  });

  return function update(dates, now) {
    const datesChanged = dates.join() !== availableDates.join();
    const selectionChanged = pickup.value !== selected;
    availableDates = dates;
    selected = pickup.value;

    let targetMonth = month;
    if (selectionChanged && selected) {
      targetMonth = selected.slice(0, 7);
    } else if (!dates.length) {
      targetMonth = getAccraClock(now).date.toISOString().slice(0, 7);
    } else if (!month || !dates.some((date) => date.startsWith(month))) {
      targetMonth = dates[0].slice(0, 7);
    }

    if (!datesChanged && month === targetMonth) {
      if (selectionChanged) {
        days
          .querySelector('[aria-pressed="true"]')
          ?.setAttribute("aria-pressed", "false");
        if (selected)
          days
            .querySelector(`[value="${selected}"]`)
            ?.setAttribute("aria-pressed", "true");
      }
      return;
    }

    const focusedDate = days.contains(document.activeElement)
      ? document.activeElement.value
      : "";
    month = targetMonth;
    renderMonth();
    if (focusedDate) {
      const nextFocus =
        dates.includes(focusedDate) && focusedDate.startsWith(month)
          ? focusedDate
          : dates.find((date) => date.startsWith(month));
      if (nextFocus) focusDate(nextFocus);
      else calendar.focus();
    }
  };
}
