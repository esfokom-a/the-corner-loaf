export type Offer = {
  pricePesewas: number;
  preorder: boolean;
};

export type Sale =
  | { kind: "pastry"; piece: Offer }
  | { kind: "snack"; serving: Offer }
  | { kind: "slice"; slice: Offer }
  | { kind: "loaf"; loaf: Offer }
  | { kind: "slice-and-loaf"; slice: Offer; loaf: Offer };

export const weekdays = [
  { key: "Mon", name: "Monday", number: 1 },
  { key: "Tue", name: "Tuesday", number: 2 },
  { key: "Wed", name: "Wednesday", number: 3 },
  { key: "Thu", name: "Thursday", number: 4 },
  { key: "Fri", name: "Friday", number: 5 },
  { key: "Sat", name: "Saturday", number: 6 },
  { key: "Sun", name: "Sunday", number: 0 },
] as const;
export type OpenDay = (typeof weekdays)[number]["key"];
export type Weekday = (typeof weekdays)[number]["number"];

export type Schedule =
  | { kind: "every-open-day" }
  | { kind: "selected-days"; days: [OpenDay, ...OpenDay[]] };

export type CalendarDate = `${number}-${number}-${number}`;
export type Season =
  | { kind: "year-round" }
  | { kind: "seasonal"; start: CalendarDate; end: CalendarDate };

export type MenuItem = {
  id: string;
  name: string;
  photo: { src: string; smallSrc?: string; alt: string };
  description?: string;
  sale: Sale;
  schedule: Schedule;
  /** Restricts when the bake is made, not the customer pickup window. */
  morningOnly: boolean;
  season: Season;
};
