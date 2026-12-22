import { nextBake, setupBakePlanner, scheduled } from "./bake-planner";
import { menuItems } from "./menu-data";
import { bakeDays, inSeason } from "./menu-catalog";
import { required } from "./dom";
import { type Hours, getAccraClock, getOpeningStatus } from "./bakery-schedule";

let isBakeryTodayInitialized = false;

export function setupBakeryToday(hours: Hours) {
  if (isBakeryTodayInitialized) return;

  const panel = required(document, ".opening-panel");
  const heading = required(panel, "#opening-heading");
  const detail = required(panel, ".status-detail");
  const timeLabel = document.createElement("strong");
  const menu = required(document, "#bakes");
  const menuHeading = required(menu, "#bakes-heading");
  const todayList = required(menu, "#today-bakes");
  const otherBakes = required(menu, ".other-bakes");
  const otherList = required(otherBakes, "ul");
  const empty = required(menu, "#today-bakes-empty");
  const catalog = menuItems.map((item) => {
    const card = required(todayList, "#bake-" + CSS.escape(item.id));
    const label = document.createElement("p");
    label.className = "next-bake";
    required(card, ".product-copy").append(label);
    return {
      item,
      card,
      label,
      days: bakeDays(item.schedule).map((day) => day.number),
    };
  });
  const refreshPlanner = setupBakePlanner(catalog, hours);
  // A season can change even when a returning tab shows the same weekday.
  let renderedDate: string | undefined;
  let timer: number | undefined;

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

    const date = clock.date.toISOString().slice(0, 10);
    if (renderedDate !== date) {
      const today: HTMLElement[] = [];
      const later: HTMLElement[] = [];
      refreshPlanner(clock.date);
      for (const bake of catalog) {
        const {
          card,
          item: { season },
          label,
        } = bake;
        if (!inSeason(season, date)) continue;
        label.textContent = nextBake(bake, clock.date, hours);
        (scheduled(bake, clock.date, hours) ? today : later).push(card);
      }
      todayList.replaceChildren(...today);
      otherList.replaceChildren(...later);
      todayList.hidden = today.length === 0;
      empty.hidden = today.length > 0;
      otherBakes.hidden = later.length === 0;
      renderedDate = date;
    }

    if (!document.hidden) {
      timer = window.setTimeout(refresh, 60_000 - (now.getTime() % 60_000));
    }
  }

  refresh();
  menuHeading.textContent = "Menu today";
  document.addEventListener("visibilitychange", refresh);
  isBakeryTodayInitialized = true;
}
