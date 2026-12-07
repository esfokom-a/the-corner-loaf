import {
  getAccraClock,
  getBakeDays,
  getOpeningStatus,
} from "./bakery-schedule.js";

let isBakeryTodayInitialized = false;

export function setupBakeryToday(hours) {
  if (isBakeryTodayInitialized) return;

  const panel = document.querySelector(".opening-panel");
  const heading = panel.querySelector("#opening-heading");
  const detail = panel.querySelector(".status-detail");
  const menu = document.querySelector("#bakes");
  const menuHeading = menu.querySelector("#bakes-heading");
  const todayList = menu.querySelector("#today-bakes");
  const otherBakes = menu.querySelector(".other-bakes");
  const otherList = otherBakes.querySelector("ul");
  const empty = menu.querySelector("#today-bakes-empty");
  const catalog = Array.from(todayList.children, (card) => ({
    card,
    days: getBakeDays(card),
  }));
  // The menu has no rendered weekday until the first refresh.
  let renderedDay;
  let renderedStatus;
  let timer;

  function refresh() {
    clearTimeout(timer);
    const now = new Date();
    const clock = getAccraClock(now);
    const status = getOpeningStatus(hours, clock);
    if (
      renderedStatus?.open !== status.open ||
      renderedStatus?.detail !== status.detail
    ) {
      panel.dataset.status = status.open ? "open" : "closed";
      heading.textContent = status.open ? "Open now" : "Closed now";
      detail.textContent = status.detail;
      renderedStatus = status;
    }

    const day = clock.date.getUTCDay();
    if (renderedDay !== day) {
      const today = [];
      const later = [];
      for (const { card, days } of catalog) {
        (hours.has(day) && days.includes(day) ? today : later).push(card);
      }
      todayList.replaceChildren(...today);
      otherList.replaceChildren(...later);
      menuHeading.textContent = "Menu today";
      todayList.hidden = today.length === 0;
      empty.hidden = today.length > 0;
      otherBakes.hidden = later.length === 0;
      renderedDay = day;
    }

    if (!document.hidden) {
      timer = setTimeout(refresh, 60_000 - (now.getTime() % 60_000));
    }
  }

  refresh();
  document.addEventListener("visibilitychange", refresh);
  isBakeryTodayInitialized = true;
}
