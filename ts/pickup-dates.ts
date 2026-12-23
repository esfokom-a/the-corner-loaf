import { isCalendarDate } from "./calendar-date";
import { type Hours, getAccraClock } from "./bakery-schedule";

const pickupLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const compactDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
});
export function formatCompactDate(date: string) {
  return compactDate.format(new Date(date + "T00:00:00Z"));
}
const pickupTimeLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const pickupBuffer = 60;
export function hasPickupSlot(range: { opens: number; closes: number }) {
  return range.opens + pickupBuffer <= range.closes - pickupBuffer;
}

export function isPickupDate(value: string, earliest: string, hours: Hours) {
  return (
    value >= earliest &&
    isCalendarDate(value) &&
    hours.has(new Date(value + "T00:00:00Z").getUTCDay())
  );
}

export function getPickupTimes(date: string, hours: Hours, now = new Date()) {
  if (!date) return [];
  const day = new Date(`${date}T00:00:00Z`);
  const range = hours.get(day.getUTCDay());
  if (!range) return [];

  const { date: today, minutes } = getAccraClock(now);
  const times = [];
  for (
    let slot = range.opens + pickupBuffer;
    slot <= range.closes - pickupBuffer;
    slot += 60
  ) {
    if (day.getTime() === today.getTime() && slot <= minutes) continue;
    times.push(new Date(slot * 60_000).toISOString().slice(11, 16));
  }
  return times;
}

export function formatPickupDate(date: string) {
  return pickupLabel.format(new Date(`${date}T00:00:00Z`));
}

export function formatPickupTime(time: string) {
  return pickupTimeLabel
    .format(new Date(`1970-01-01T${time}:00Z`))
    .replace(":00", "");
}
