# EE05 summary — Frederick Ansah

## How I described the menu

I treated one bake as one menu item. Sometimes Marcus sells the same bake by the slice and as a whole loaf. I kept the name, photo and baking schedule together, but gave each portion its own price and preorder decision. That lets Marcus offer whole loaves for pickup and keep slices for walk-in customers without maintaining two menus.

| Current bake      | What the listed price buys | Baking schedule              |
| ----------------- | -------------------------- | ---------------------------- |
| Sourdough Loaf    | GH₵35 per loaf             | Tuesday and Friday           |
| Whole Wheat Loaf  | GH₵28 per loaf             | Monday, Wednesday and Friday |
| Chin Chin         | GH₵20 per serving*         | Every open day               |
| Butter Croissants | GH₵18 per piece*           | Saturday mornings            |
| Banana Bread      | GH₵15 per slice            | Thursday and Saturday        |
| Meat Pies         | GH₵12 per piece*           | Wednesday and Friday         |

\* “Serving” and “piece” are working labels. The [current menu](../index.html#bakes) gives no count or pack size for these three bakes, so Marcus needs to confirm what each price buys. I kept banana bread slice-only because the menu gives no whole-loaf price.

## TypeScript model

Elvis and I agreed on this model before starting our implementations. One `MenuItem` represents one bake, while `Sale` describes the ways that bake is sold. This keeps the bake’s shared details together and gives each portion its own price and preorder choice.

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
  { kind: "year-round" } | { kind: "seasonal"; start: string; end: string };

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

I chose `type` because it lets me define `Sale` as a union of valid choices. For example, a slice needs only its own price, while a bake sold both ways needs separate prices for the slice and the loaf. The paired form requires both offers. An `interface` can describe each choice individually, but it cannot express the union directly. I kept `type` for simpler records like `Offer` for consistency.

## What I required and why

| Decision                                                                                                                                                                 | What it prevents                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Each bake has a stable `id` as well as the name customers see. A basket line is identified by the bake and the portion selected.                                         | A name change will not make an existing selection point to the wrong bake, and choosing a slice will remain distinct from choosing a whole loaf.                                        |
| A photo source and alt text are required; a written description is optional. The [basket](../js/preorder-basket.js) uses the photo, while a description is extra detail. | A missing image or alternative text cannot leave the basket card incomplete for sighted or screen-reader users. The menu can still include a bake when Marcus has no description ready. |
| `Sale` uses `kind` to pair each bake with the correct portion offer, and prices are recorded as whole pesewas.                                                           | A record cannot accidentally omit its price or list a two-form bake with only one offer. Pesewas avoid fractional-cedi arithmetic, such as calculating two GH₵15 slices.                |
| Each offer records whether customers may preorder it.                                                                                                                    | The preorder choices can be filtered from the menu data, so an item or portion intended only for walk-in customers is not offered for advance ordering.                                 |
| A selected-day schedule must contain at least one open day. Daily baking uses its own schedule case, and morning-only availability has a separate flag.                  | The data cannot claim an item follows a selected schedule with no days. Croissants can be marked as Saturday morning baking without implying they are available throughout Saturday.    |
| A seasonal item requires both season boundaries; year-round items have no season dates. The weekly baking schedule remains separate.                                     | A seasonal bake cannot be missing one end of its season, and its date range can be checked together with its baking days before it is shown as available.                               |

## Checks beyond the types

I kept pickup dates out of individual menu items because they depend on the whole basket. Every selected portion must allow preorders and every bake must be scheduled for the requested date. Banana bread and meat pies currently share no baking day, so they need separate pickups.

TypeScript still accepts a negative price, a repeated ID or an end date before the start. Before publishing, check for unique IDs, nonblank required text, positive whole pesewas and real dates in order. Marcus also needs to confirm that the chosen portions belong to each bake. A pastry cannot carry just a loaf price, but a person could still label a meat pie as a loaf by mistake.
