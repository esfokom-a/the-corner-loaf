# EE05 summary — Elvis Fosu Owusu

## How I described the menu

I treated one bake as one menu item. <ins>Sometimes Marcus sells the same bake by the slice and as a whole loaf.</ins> I kept the name, photo and baking schedule together, but gave each portion its own price and preorder decision. That lets Marcus offer whole loaves for pickup and keep slices for walk-in customers without maintaining two menus.

| Current bake | What the listed price buys | Baking schedule |
| --- | --- | --- |
| Sourdough Loaf | GH₵35 per loaf | Tuesday and Friday |
| Whole Wheat Loaf | GH₵28 per loaf | Monday, Wednesday and Friday |
| Chin Chin | GH₵20 per serving* | Every open day |
| Butter Croissants | GH₵18 per piece* | Saturday mornings |
| Banana Bread | GH₵15 per slice | Thursday and Saturday |
| Meat Pies | GH₵12 per piece* | Wednesday and Friday |

\* I used serving and piece as working labels. The [current menu](../index.html#bakes) gives no count or pack size for these three bakes. Marcus needs to confirm what each price buys. I kept banana bread slice-only because the menu gives no whole-loaf price.

## Recommended TypeScript model

I chose `type` because it lets me define `Sale` as a union of valid choices. For example, a slice needs only its own price, while a bake sold both ways needs separate prices for the slice and the loaf. An `interface` can describe each choice individually, but it cannot express the union directly. I kept `type` for simpler records like `Offer` for consistency.

```ts
type Offer = {
  pricePesewas: number;
  preorder: boolean;
};

type Sale =
  | { kind: "pastry"; piece: Offer }
  | { kind: "snack"; serving: Offer }
  | { kind: "slice"; slice: Offer }
  | { kind: "loaf"; loaf: Offer }
  | { kind: "slice-and-loaf"; slice: Offer; loaf: Offer };

type OpenDay = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

type Schedule =
  | { kind: "every-open-day" }
  | { kind: "selected-days"; days: [OpenDay, ...OpenDay[]] };

type Season =
  | { kind: "year-round" }
  | { kind: "seasonal"; start: string; end: string };

type MenuItem = {
  id: string;
  name: string;
  photo: { src: string; alt: string };
  description?: string;
  sale: Sale;
  schedule: Schedule;
  morningOnly: boolean;
  season: Season;
};
```

## What I required and why

| Decision | Mistake it prevents |
| --- | --- |
| I gave each bake a stable `id` and a display `name`. I chose the bake ID and portion together to identify a basket line. | Renaming a bake should not lose a saved selection. A slice and a loaf must never count as two of the same purchase. |
| I required a photo source and alternative text because the [basket](../js/preorder-basket.js) copies the menu image. I allowed the description to be missing. | The basket needs an image to copy, and customers who cannot see it need a text alternative. A missing tasting note leaves the price, portion and schedule clear. |
| I used `kind` to give pastries a piece price, chin chin a serving price and breads a slice price, a loaf price or both. I required a price in whole pesewas for every offer. | Two optional prices would allow a bake with neither price. The paired form requires both. Two GH₵15 slices total 3,000 pesewas without rounding a decimal amount. |
| <ins>Sometimes a bake is only available at the counter.</ins> I required a yes or no for preorders on every offer. | All six bakes currently appear in the preorder picker. Filtering by this decision keeps a new counter-only item out of the picker and avoids a second price list. |
| I required at least one open day for a selected schedule. I omitted the list for daily bakes and recorded morning-only baking separately. | Chin chin follows shop opening days. Croissants keep their Saturday morning detail even if Marcus changes the description. Baking in the morning alone says nothing about afternoon stock. |
| <ins>Sometimes a seasonal bake is only available on certain days.</ins> I required both season dates alongside the weekly schedule and omitted dates for year-round bakes. | A seasonal Saturday special must pass both checks. Otherwise it could appear on a Wednesday in season or a Saturday after the season ends. |

## Checks beyond the types

I kept pickup dates out of individual menu items because they depend on the whole basket. Every selected portion must allow preorders and every bake must be scheduled for the requested date. Banana bread and meat pies currently share no baking day, so they need separate pickups.

TypeScript still accepts a negative price, a repeated ID or an end date before the start. Before publishing, check for unique IDs, nonblank required text, positive whole pesewas and real dates in order. Marcus also needs to confirm that the chosen portions belong to each bake. A pastry cannot carry just a loaf price, but a person could still label a meat pie as a loaf by mistake.
