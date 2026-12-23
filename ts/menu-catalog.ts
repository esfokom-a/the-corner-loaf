import type { MenuItem, Offer, Sale } from "./menu-model";
import { weekdays } from "./menu-model.ts";
function portions(sale: Sale): [string, Offer][] {
  switch (sale.kind) {
    case "pastry":
      return [["piece", sale.piece]];
    case "snack":
      return [["serving", sale.serving]];
    case "loaf":
      return [["loaf", sale.loaf]];
    case "slice":
      return [["slice", sale.slice]];
    case "slice-and-loaf":
      return [
        ["slice", sale.slice],
        ["loaf", sale.loaf],
      ];
  }
}

export function inSeason(season: MenuItem["season"], date: string) {
  return (
    season.kind === "year-round" || (season.start <= date && date <= season.end)
  );
}

export function bakeDays(
  schedule: MenuItem["schedule"],
  openDays: Iterable<number>,
) {
  const open = new Set(openDays);
  return weekdays.filter(
    (day) =>
      open.has(day.number) &&
      (schedule.kind === "every-open-day" || schedule.days.includes(day.key)),
  );
}

// Both the HTML renderer and the browser use these same portion keys and weekdays.
export function offersFor(item: MenuItem) {
  const choices = portions(item.sale);
  return choices.map(([unit, offer]) => ({
    key: item.id + ":" + unit,
    unit,
    name: choices.length > 1 ? item.name + " (" + unit + ")" : item.name,
    unitPrice: offer.pricePesewas,
    preorder: offer.preorder,
  }));
}

export function preorderCatalog(
  items: MenuItem[],
  openDays: readonly number[],
) {
  return items.flatMap((item) => {
    const days = bakeDays(item.schedule, openDays).map((day) => day.number);
    const offers = offersFor(item);
    return offers
      .filter((offer) => offer.preorder)
      .map(({ key, name, unitPrice }) => ({
        key,
        id: item.id,
        name,
        unitPrice,
        days,
        season: item.season,
      }));
  });
}
