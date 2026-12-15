import type { Hours } from "./bakery-schedule";
import { inSeason, offersFor } from "./menu-catalog";
import type { MenuItem } from "./menu-model";
import { required } from "./dom";

type Bake = { item: MenuItem; days: number[] };
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "short",
});
const shortDay = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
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

function bakeRow(item: MenuItem) {
  const row = document.createElement("li");
  const image = document.createElement("img");
  image.src = item.photo.src;
  image.alt = "";
  const copy = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = item.name;
  copy.append(name);
  if (item.morningOnly) copy.append(" · Morning bake");
  for (const offer of offersFor(item)) {
    const line = document.createElement("p");
    line.textContent =
      "GH₵" +
      (offer.unitPrice / 100).toFixed(2) +
      " per " +
      offer.unit +
      (offer.preorder ? "" : " · In store only");
    copy.append(line);
  }
  row.append(image, copy);
  return row;
}

export function setupBakePlanner(catalog: Bake[], hours: Hours) {
  const trigger = required(document, "#open-planner", HTMLButtonElement);
  const dialog = required(document, "#bake-planner", HTMLDialogElement);
  const days = required(dialog, ".planner-days");
  const status = required(dialog, ".planner-status");
  const list = required(dialog, "ul");

  let selected = "";
  function select(date: Date) {
    selected = date.toISOString();
    for (const button of days.querySelectorAll("button"))
      button.setAttribute("aria-pressed", String(button.value === selected));
    const bakes = catalog.filter((bake) => scheduled(bake, date, hours));
    const count = bakes.length;
    const message = !hours.has(date.getUTCDay())
      ? "Shop closed"
      : count === 0
        ? "No bakes scheduled"
        : count === 1
          ? "1 bake"
          : count + " bakes";
    status.textContent = dateLabel.format(date) + " · " + message;
    list.replaceChildren(...bakes.map(({ item }) => bakeRow(item)));
  }
  function refresh(today: Date) {
    const week = weekFrom(today);
    const focused = days.contains(document.activeElement);
    days.replaceChildren(
      ...week.map((date, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.value = date.toISOString();
        button.setAttribute(
          "aria-label",
          (index === 0 ? "Today, " : "") + dateLabel.format(date),
        );
        const number = document.createElement("strong");
        number.textContent = String(date.getUTCDate());
        button.append(shortDay.format(date), number);
        button.addEventListener("click", () => select(date));
        return button;
      }),
    );
    select(week.find((date) => date.toISOString() === selected) ?? today);
    if (focused) required(days, '[aria-pressed="true"]').focus();
  }
  trigger.addEventListener("click", () => {
    dialog.showModal();
    required(days, '[aria-pressed="true"]').focus();
  });
  required(dialog, ".preorder-dialog-close").addEventListener("click", () =>
    dialog.close(),
  );
  trigger.hidden = false;
  return refresh;
}
