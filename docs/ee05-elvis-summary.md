# EE05 summary — Elvis Fosu Owusu

Marcus changes the menu every week. I moved all six bakes into one [catalogue](../js/menu-data.ts) so a price change reaches both the menu and the preorder basket. The pickup calendar uses the same baking days and seasons.

## The menu model we agreed on

Frederick and I agreed that one bake is one menu item. <ins>Sometimes Marcus sells the same bake by the slice and as a whole loaf.</ins> I kept the name, photo and baking schedule together and gave each portion its own price and preorder choice.

I put the six shared types in [menu-model.ts](../js/menu-model.ts). This is the complete model I implemented.

```ts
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
  morningOnly: boolean;
  season: Season;
};
```

I chose `type` because it can express a union, which is a choice between complete alternatives. An `interface` could describe each alternative individually. The `kind` tells the page which one it has. With two optional prices, someone could enter a bake with neither price. With `slice-and-loaf`, TypeScript requires both offers.

| Decision | What it prevents |
| --- | --- |
| I required a stable, unique `id` and a customer-facing `name`. I paired the ID with the portion in the basket. | A name change does not lose a saved selection. Two slices and one loaf stay on separate lines. |
| I required `photo.src` and `photo.alt` but made `description` optional. | The basket reuses the menu image, and customers who cannot see it need a text alternative. A missing tasting note does not stop someone choosing a portion or checking the price. |
| I required a `sale` and a positive price in whole pesewas for every portion offered. A slice-only bake needs no loaf price. | Customers cannot choose an unpriced portion. Adding whole pesewas keeps totals exact. Two GH₵15 slices cost 3,000 pesewas. |
| <ins>Sometimes a bake is only available at the counter.</ins> I required a yes or no for `preorder` on each portion. | Listing a bake does not automatically promise it for pickup. Marcus can accept orders for whole loaves and keep slices for walk-in customers. |
| I required a `schedule`. An everyday bake needs no list of days. A selected schedule needs at least one day from Monday to Saturday. | An empty list cannot leave customers guessing when to visit. Sunday is excluded because the shop is closed. |
| I kept `morningOnly` separate from the description. | Removing the tasting note cannot erase the croissants’ morning baking time. Baking in the morning does not establish an afternoon stock level or a pickup deadline. |
| <ins>Sometimes a seasonal bake is only available on certain days.</ins> I required both dates for a seasonal bake and left them out for year-round bakes. | A seasonal Saturday special appears under **Menu today** only on Saturdays between its first and last dates, inclusive. |

## How the six bakes fit the model

I transferred the existing names, descriptions, photos, prices and schedules into [menu-data.ts](../js/menu-data.ts). All six current bakes are year-round and available for preorder.

| Bake | Price and portion | Baking days |
| --- | --- | --- |
| Sourdough Loaf | GH₵35 per loaf | Tuesday and Friday |
| Whole Wheat Loaf | GH₵28 per loaf | Monday, Wednesday and Friday |
| Chin Chin | GH₵20 per serving | Every open day |
| Butter Croissants | GH₵18 per piece | Saturday mornings |
| Banana Bread | GH₵15 per slice | Thursday and Saturday |
| Meat Pies | GH₵12 per piece | Wednesday and Friday |

I displayed the unit beside every menu price so customers can see what it buys. I used **serving** for chin chin and **piece** for croissants and meat pies. Marcus still needs to confirm those units because the original menu did not specify pack sizes. I kept banana bread slice-only because the published price covered one slice.

Here is the actual banana bread entry. The price, baking days and preorder decision can change without rewriting its description.

```ts
const bananaBread: MenuItem = {
  id: "banana-bread",
  name: "Banana Bread",
  photo: {
    src: "assets/banana-bread-cutout.webp",
    alt: "Two slices of banana bread",
  },
  description: "Moist banana bread with a light sweetness.",
  sale: { kind: "slice", slice: { pricePesewas: 1500, preorder: true } },
  schedule: { kind: "selected-days", days: ["Thu", "Sat"] },
  morningOnly: false,
  season: { kind: "year-round" },
};
```

## How I built the site and prepared it for GitHub Pages

I installed TypeScript and typescript-eslint with npm and enabled strict checking in [tsconfig.json](../tsconfig.json). I temporarily allowed JavaScript so the site could keep running while I converted the 13 application files in [small commits](https://github.com/esfokom-a/the-corner-loaf/pull/40/commits). I started with navigation and bakery hours, then worked through the basket, saved orders, pickup calendar and checkout.

I added [checks for required page elements](../js/dom.ts) and checked [saved orders](../js/preorder-storage.ts) before reading them. Older orders used product names, so I kept support for those records. I kept the original names, quantities and prices on saved receipts so a weekly menu change cannot erase a purchase from view. Removed and counter-only portions stay visible with a warning. Drafts and edits use current prices and exclude those portions.

The [menu renderer](../js/menu-renderer.ts) generates the weekly cards. I removed the separate preorder list from the HTML and made the [basket](../js/preorder-basket.ts) and [daily menu](../js/bakery-today.ts) read the same catalogue. The [pickup calendar](../js/preorder-options.ts) checks the whole basket. Sourdough and whole wheat share Friday, but banana bread and meat pies need separate pickups because their baking days never overlap.

Once the conversion was complete, I disabled `allowJs`, removed `checkJs` and added a [check for stray JavaScript files](../scripts/check-sources.mjs). Strict checking catches missing values and untyped parameters. I also enabled checks for unsafe list lookups and optional properties, so a description can be left out but cannot be set to `undefined`.

For a weekly update, I edit the catalogue and run `npm run menu:sync`. It checks the types and generates `index.html` and `assets/site.js` for GitHub Pages. The weekly menu stays readable without JavaScript. Marcus still needs someone with project access to publish changes.

## Weekly bake planner

I added [Plan your week](../js/bake-planner.ts) so customers can browse the next seven days, starting today in Accra, and see the next scheduled bake after today on each menu card. The planner checks each bake’s `schedule` and `season` against shop opening days, uses `morningOnly` to flag morning batches and shows the price and preorder eligibility of each portion. Marcus can update the menu once and help customers avoid wasted trips without answering the same availability questions every week.

The dates describe the baking schedule. They do not guarantee stock or reserve a pickup slot.

## What I verified and what still needs judgement

I installed the locked dependencies with `npm ci` in a fresh checkout. TypeScript checked all 20 source files before Vite built the site. ESLint, Prettier, the [generated file checks](../.github/workflows/ci.yml) and all 37 browser and accessibility tests passed.

The [catalogue tests](../tests/accessibility/preorder-catalog.spec.mjs) used sample prices to check a case outside the current menu. Two GH₵15 slices and a GH₵80 loaf totalled GH₵110. When the slice became counter-only and the loaf changed to GH₵85, the restored draft kept only the loaf and showed a notice.

TypeScript checks which details belong together. The [menu generator](../js/menu-renderer.ts) rejects duplicate IDs, blank required text, invalid season dates, seasons with no scheduled baking day and prices that are not positive whole pesewas. I left product names open so Marcus can introduce a new bake without changing the model. That also means the code cannot tell whether someone has mistakenly listed a meat pie as a loaf.
