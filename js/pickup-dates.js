import { getAccraClock } from "./bakery-schedule.js";

const pickupLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const pickupTimeLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function getEarliestPickupDate(hours, now) {
  const { date } = getAccraClock(now);
  const today = date.toISOString().slice(0, 10);
  if (getPickupTimes(today, hours, now).length) return today;
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function isPickupDate(value, earliest) {
  if (value < earliest || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
  );
}

export function getPickupTimes(date, hours, now = new Date()) {
  if (!date) return [];
  const { date: today, minutes } = getAccraClock(now);
  const day = new Date(`${date}T00:00:00Z`);
  // Closed days can accept a preferred time for the bakery to confirm.
  const range =
    hours.get(day.getUTCDay()) ?? hours.get(1) ?? hours.values().next().value;
  if (!range) return [];

  const times = [];
  for (let slot = range.opens + 60; slot <= range.closes - 60; slot += 60) {
    if (day.getTime() === today.getTime() && slot <= minutes) continue;
    times.push(new Date(slot * 60_000).toISOString().slice(11, 16));
  }
  return times;
}

export function formatPickupDate(date) {
  return pickupLabel.format(new Date(`${date}T00:00:00Z`));
}

export function formatPickupTime(time) {
  return pickupTimeLabel.format(new Date(`1970-01-01T${time}:00Z`));
}
