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
  const timeLabel = document.createElement("strong");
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
  // A season can change even when a returning tab shows the same weekday.
  let renderedDate;
  let timer;

  function refresh() {
    clearTimeout(timer);
    const now = new Date();
    const clock = getAccraClock(now);
    const {
      open,
      beforeTime,
      time = "",
      afterTime = "",
    } = getOpeningStatus(hours, clock);
    const status = open ? "open" : "closed";
    if (panel.dataset.status !== status) {
      panel.dataset.status = status;
      heading.textContent = open ? "Open now" : "Closed now";
    }
    if (detail.textContent !== `${beforeTime}${time}${afterTime}`) {
      if (time) {
        timeLabel.textContent = time;
        detail.replaceChildren(beforeTime, timeLabel, afterTime);
      } else {
        detail.textContent = beforeTime;
      }
    }

    const day = clock.date.getUTCDay();
    const date = clock.date.toISOString().slice(0, 10);
    if (renderedDate !== date) {
      const today = [];
      const later = [];
      for (const { card, days } of catalog) {
        const { start, end } = card.dataset;
        if ((start && date < start) || (end && date > end)) continue;
        (hours.has(day) && days.includes(day) ? today : later).push(card);
      }
      todayList.replaceChildren(...today);
      otherList.replaceChildren(...later);
      todayList.hidden = today.length === 0;
      empty.hidden = today.length > 0;
      otherBakes.hidden = later.length === 0;
      renderedDate = date;
    }

    if (!document.hidden) {
      timer = setTimeout(refresh, 60_000 - (now.getTime() % 60_000));
    }
  }

  refresh();
  menuHeading.textContent = "Menu today";
  document.addEventListener("visibilitychange", refresh);
  isBakeryTodayInitialized = true;
}
