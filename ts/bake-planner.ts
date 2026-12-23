import type { Hours } from "./bakery-schedule";
import { inSeason } from "./menu-catalog";
import type { MenuItem } from "./menu-model";
import { required } from "./dom";

type Bake = { item: MenuItem; days: number[] };
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "short",
});

function weekFrom(start: Date) {
  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + offset);
    return date;
  });
}

export function scheduled({ item, days }: Bake, date: Date, hours: Hours) {
  const day = date.getUTCDay();
  return (
    hours.has(day) &&
    days.includes(day) &&
    inSeason(item.season, date.toISOString().slice(0, 10))
  );
}

export function nextBake(bake: Bake, today: Date, hours: Hours) {
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(today.getUTCDate() + 1);
  const next = weekFrom(tomorrow).find((date) => scheduled(bake, date, hours));
  return next
    ? "Next bake · " +
        dateLabel.format(next) +
        (bake.item.morningOnly ? " morning" : "")
    : "No further bake scheduled this season";
}

export function setupBakePlanner(
  catalog: (Bake & { card: HTMLElement })[],
  hours: Hours,
) {
  const days = required(document, ".planner-days");
  const status = required(document, ".planner-status");
  const list = required(document, ".other-bakes ul");
  let selected = -1;
  return (today: Date) => {
    const week = weekFrom(today);
    const focused = days.contains(document.activeElement);
    function select(day: number) {
      selected = day;
      for (const button of days.querySelectorAll("button"))
        button.setAttribute(
          "aria-pressed",
          String(Number(button.value) === day),
        );
      const date = week.find((d) => d.getUTCDay() === day);
      const matches = catalog.filter((bake) =>
        date
          ? scheduled(bake, date, hours)
          : week.some((d) => scheduled(bake, d, hours)),
      );
      list.replaceChildren(
        ...matches.map(({ card, item }) => {
          if (!inSeason(item.season, today.toISOString().slice(0, 10))) {
            const upcoming = card.cloneNode(true) as HTMLElement;
            upcoming.removeAttribute("id");
            for (const link of upcoming.querySelectorAll(".card-preorder"))
              link.remove();
            return upcoming;
          }
          if (!card.isConnected || list.contains(card)) return card;
          // Keep today's original card in place.
          const copy = card.cloneNode(true) as HTMLElement;
          copy.removeAttribute("id");
          return copy;
        }),
      );
      const count = matches.length;
      status.textContent =
        (date ? dateLabel.format(date) : "Next seven days") +
        " · " +
        (date && !hours.has(day)
          ? "Shop closed"
          : count === 0
            ? "No bakes scheduled"
            : count === 1
              ? "1 bake"
              : count + " bakes");
    }
    days.replaceChildren(
      ...["All", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
        (name, i) => {
          const button = document.createElement("button");
          const day = i === 0 ? -1 : i % 7;
          button.type = "button";
          button.value = String(day);
          button.textContent = name;
          const date = week.find((d) => d.getUTCDay() === day);
          if (date) button.setAttribute("aria-label", dateLabel.format(date));
          button.addEventListener("click", () => select(day));
          return button;
        },
      ),
    );
    select(selected);
    if (focused) required(days, '[aria-pressed="true"]').focus();
  };
}
