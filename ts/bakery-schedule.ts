export type Hours = ReadonlyMap<number, { opens: number; closes: number }>;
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
  const parts = accraClock.formatToParts(now);
  function part(key: string) {
    const value = parts.find((p) => p.type === key)?.value;
    if (value === undefined) throw new Error("Missing clock part: " + key);
    return Number(value);
  }
  return {
    date: new Date(Date.UTC(part("year"), part("month") - 1, part("day"))),
    minutes: part("hour") * 60 + part("minute"),
  };
}

function minutesOfDay(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
    throw new Error("Invalid bakery time: " + value);
  const hour = Number(value.slice(0, 2));
  const minute = Number(value.slice(3, 5));
  return hour * 60 + minute;
}

export function readBakeryHours(hoursList: HTMLElement): Hours {
  const hours = new Map<number, { opens: number; closes: number }>();
  for (const row of hoursList.querySelectorAll<HTMLElement>(
    "[data-open-days]",
  )) {
    const [opening, closing] = row.querySelectorAll("time");
    if (!opening || !closing || !row.dataset.openDays)
      throw new Error("Incomplete opening hours");
    const range = {
      opens: minutesOfDay(opening.dateTime),
      closes: minutesOfDay(closing.dateTime),
    };
    if (range.opens >= range.closes)
      throw new Error("Closing must follow opening");
    for (const token of row.dataset.openDays.trim().split(/\s+/)) {
      const day = Number(token);
      if (!/^[0-6]$/.test(token) || hours.has(day))
        throw new Error("Invalid or duplicate opening day: " + token);
      hours.set(day, range);
    }
  }
  return hours;
}

function formatTime(minutes: number) {
  return time.format(new Date(minutes * 60_000));
}

export function getOpeningStatus(
  hours: Hours,
  { date, minutes }: ReturnType<typeof getAccraClock>,
) {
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
