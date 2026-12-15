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

export type OpenDay = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

export type Schedule =
  | { kind: "every-open-day" }
  | { kind: "selected-days"; days: [OpenDay, ...OpenDay[]] };

export type Season =
  { kind: "year-round" } | { kind: "seasonal"; start: string; end: string };

export type MenuItem = {
  id: string;
  name: string;
  photo: { src: string; alt: string };
  description?: string;
  sale: Sale;
  schedule: Schedule;
  /** Restricts when the bake is made, not the customer pickup window. */
  morningOnly: boolean;
  season: Season;
};
