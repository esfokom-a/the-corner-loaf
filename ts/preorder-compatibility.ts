import { inSeason } from "./menu-catalog";
import { getAccraClock, type Hours } from "./bakery-schedule";
import type { Season } from "./menu-model";
import { getEarliestPickupDate } from "./pickup-dates";

export type PickupConstraint = {
  days: number[];
  season: Season;
};

export function getSharedPickupWindow(
  offers: readonly PickupConstraint[],
  hours: Hours,
  now: Date,
) {
  const today = getAccraClock(now).date.toISOString().slice(0, 10);
  const sharedHours = new Map(hours);
  const earliest = getEarliestPickupDate(hours, now);
  let latest = "9999-12-31";

  for (const { days, season } of offers) {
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

export function canSharePickup(
  offers: readonly PickupConstraint[],
  hours: Hours,
  now: Date,
) {
  return getSharedPickupWindow(offers, hours, now).sharedHours.size > 0;
}
