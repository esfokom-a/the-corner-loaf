import { inSeason } from "./menu-catalog";
import { getAccraClock, type Hours } from "./bakery-schedule";
import type { Season, Weekday } from "./menu-model";
import { getPickupTimes, hasPickupSlot } from "./pickup-dates";

export type PickupConstraint = {
  readonly days: readonly Weekday[];
  season: Season;
};

export function getSharedPickupWindow(
  offers: readonly PickupConstraint[],
  hours: Hours,
  now: Date,
) {
  const today = getAccraClock(now).date.toISOString().slice(0, 10);
  const sharedHours = new Map(
    [...hours].filter(([, range]) => hasPickupSlot(range)),
  );
  let latest = "9999-12-31";

  for (const { days, season } of offers) {
    for (const day of sharedHours.keys()) {
      if (!days.some((value) => value === day)) sharedHours.delete(day);
    }
    if (season.kind === "seasonal") {
      if (!inSeason(season, today)) sharedHours.clear();
      if (season.end < latest) latest = season.end;
    }
  }

  // Include next week’s matching day if today’s final slot has passed.
  const first = new Date(today + "T00:00:00Z");
  for (let offset = 0; offset <= 7; offset++) {
    const date = first.toISOString().slice(0, 10);
    if (date > latest) break;
    if (
      sharedHours.has(first.getUTCDay()) &&
      getPickupTimes(date, sharedHours, now).length
    )
      return { earliest: date, latest, sharedHours };
    first.setUTCDate(first.getUTCDate() + 1);
  }
  sharedHours.clear();
  return { earliest: today, latest, sharedHours };
}

export function canSharePickup(
  offers: readonly PickupConstraint[],
  hours: Hours,
  now: Date,
) {
  return getSharedPickupWindow(offers, hours, now).sharedHours.size > 0;
}
