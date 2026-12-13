const accraClock = new Intl.DateTimeFormat("en-GH", {
  timeZone: "Africa/Accra",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const weekday = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  weekday: "long",
});

const time = new Intl.DateTimeFormat("en-GH", {
  timeZone: "UTC",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function getAccraClock(now = new Date()) {
  const parts = Object.fromEntries(
    accraClock
      .formatToParts(now)
      .map(({ type, value }) => [type, Number(value)]),
  );
  return {
    date: new Date(Date.UTC(parts.year, parts.month - 1, parts.day)),
    minutes: parts.hour * 60 + parts.minute,
  };
}

export function getBakeDays(card) {
  return card.dataset.bakeDays.split(" ").map(Number);
}

function minutesOfDay(value) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export function readBakeryHours(hoursList) {
  const hours = new Map();
  for (const row of hoursList.querySelectorAll("[data-open-days]")) {
    const [opening, closing] = row.querySelectorAll("time");
    const range = {
      opens: minutesOfDay(opening.dateTime),
      closes: minutesOfDay(closing.dateTime),
    };
    for (const day of row.dataset.openDays.split(" ").map(Number)) {
      hours.set(day, range);
    }
  }
  return hours;
}

function formatTime(minutes) {
  return time.format(new Date(minutes * 60_000));
}

export function getOpeningStatus(hours, { date, minutes }) {
  const today = hours.get(date.getUTCDay());
  if (today && minutes >= today.opens && minutes < today.closes) {
    return {
      open: true,
      beforeTime: "Until ",
      time: formatTime(today.closes),
      afterTime: " today",
    };
  }

  const next = new Date(date);
  for (let offset = 0; offset <= 7; offset += 1) {
    const range = hours.get(next.getUTCDay());
    if (range && (offset > 0 || minutes < range.opens)) {
      const day = offset === 0 ? "today" : weekday.format(next);
      return {
        open: false,
        beforeTime: `Opens ${day} at `,
        time: formatTime(range.opens),
        afterTime: ".",
      };
    }
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return { open: false, beforeTime: "Check the weekly opening hours." };
}
