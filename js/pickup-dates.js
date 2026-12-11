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

export function getPickupDates({ days, sameDay }, hours, now = new Date()) {
  const { date: day, minutes } = getAccraClock(now);
  const dates = [];

  const weekday = day.getUTCDay();
  const today = hours.get(weekday);
  if (
    sameDay &&
    days.includes(weekday) &&
    today &&
    minutes + 120 < today.closes
  ) {
    dates.push(day.toISOString().slice(0, 10));
  }

  for (let daysAhead = 1; daysAhead <= 28; daysAhead += 1) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (hours.has(day.getUTCDay()) && days.includes(day.getUTCDay())) {
      dates.push(day.toISOString().slice(0, 10));
    }
  }

  return dates;
}

export function getPickupTimes(date, hours, now = new Date()) {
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

export function formatPickupDate(date) {
  return pickupLabel.format(new Date(`${date}T00:00:00Z`));
}

export function formatPickupTime(time) {
  return pickupTimeLabel.format(new Date(`1970-01-01T${time}:00Z`));
}
