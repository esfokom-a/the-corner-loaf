import { getAccraClock } from "./bakery-schedule.js";

const pickupLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortPickupLabel = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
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

export function formatPickupDate(date, { short = false } = {}) {
  return (short ? shortPickupLabel : pickupLabel).format(
    new Date(`${date}T00:00:00Z`),
  );
}
