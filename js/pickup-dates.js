const bakeDate = new Intl.DateTimeFormat("en-GH", {
  timeZone: "Africa/Accra",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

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

export function getPickupDates({ days, sameDay }, now = new Date()) {
  const parts = Object.fromEntries(
    bakeDate.formatToParts(now).map(({ type, value }) => [type, Number(value)]),
  );
  const day = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const dates = [];

  // Meat pies bake on weekdays. Leave two hours before the 5 p.m. weekday close.
  const minutesSinceMidnight = parts.hour * 60 + parts.minute;
  if (
    sameDay &&
    days.includes(day.getUTCDay()) &&
    minutesSinceMidnight + 120 < 17 * 60
  ) {
    dates.push(day.toISOString().slice(0, 10));
  }

  for (let daysAhead = 1; daysAhead <= 28; daysAhead += 1) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (days.includes(day.getUTCDay())) {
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
