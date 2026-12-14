import { type Hours, getAccraClock } from "./bakery-schedule.js";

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

export function getEarliestPickupDate(hours: Hours, now: Date) {
  const { date } = getAccraClock(now);
  const today = date.toISOString().slice(0, 10);
  if (getPickupTimes(today, hours, now).length) return today;
  for (let offset = 0; offset < 7; offset += 1) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (hours.has(date.getUTCDay())) break;
  }
  return date.toISOString().slice(0, 10);
}

export function isPickupDate(value: string, earliest: string, hours: Hours) {
  if (value < earliest || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().startsWith(value) &&
    hours.has(date.getUTCDay())
  );
}

export function getPickupTimes(date: string, hours: Hours, now = new Date()) {
  if (!date) return [];
  const { date: today, minutes } = getAccraClock(now);
  const day = new Date(`${date}T00:00:00Z`);
  const range = hours.get(day.getUTCDay());
  if (!range) return [];

  const times = [];
  for (let slot = range.opens + 60; slot <= range.closes - 60; slot += 60) {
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
