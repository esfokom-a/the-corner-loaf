# EE05 summary — Elvis Fosu Owusu

I moved The Corner Loaf’s six bakes into one [TypeScript catalogue](../js/menu-data.ts). The weekly menu and preorder picker now share one price list. The pickup calendar uses the same baking days and seasons. A change to the price of banana bread reaches both the menu and the basket without a second edit.

**What Marcus can do today.** The weekly list can be updated in one place. Publishing still requires someone to edit the catalogue, run the project tools and publish the generated files. Marcus does not yet have an editor on the website.

## Phase 1 — Agreeing on what Marcus sells

Frederick and I agreed on the shape of a menu item before we built our implementations. I treated one bake as one item. <ins>Sometimes Marcus sells the same bake by the slice and as a whole loaf.</ins> The bake has one name, photo and schedule. Each portion has its own price and preorder choice.

I used the exceptions from the brief to decide which details could be missing. A bake sold only by the slice has no whole-loaf price. A bake sold both ways needs both prices.

## Phase 2 — Setting up TypeScript

I installed TypeScript and typescript-eslint as development dependencies with npm. I kept the existing application running while I converted it in stages. The [initial tooling changes](https://github.com/esfokom-a/the-corner-loaf/pull/39) covered the compiler, local checks and GitHub Actions.

| Setting or tool | What I did and why |
| --- | --- |
| `strict` | I enabled strict checking from the start. It flagged untyped parameters and required me to handle missing values, such as a form control that might not exist. |
| `noUncheckedIndexedAccess` | I enabled this separately. Reading a list by position can return nothing, even when every entry in the list has the right type. |
| `allowJs` and `checkJs` | I temporarily allowed JavaScript alongside TypeScript and left the old JavaScript bodies unchecked. That let me convert and verify one part of the site at a time. I removed this temporary setup in Phase 9. |
| TypeScript and Vite | I used `tsc --noEmit` to check the code without writing JavaScript. The [build command](../package.json) runs that check before Vite bundles the site. A type error stops the build before Vite runs. |
| ESLint, Prettier and GitHub Actions | I extended the existing checks to TypeScript. The pre-commit hook checks staged source files, and [CI](../.github/workflows/ci.yml) checks formatting, the build, generated files and browser behaviour. |

## Phase 3 — The TypeScript model we agreed on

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

### What I required, what I allowed to be missing and why

| Decision | What it prevents |
| --- | --- |
| I required a stable, unique `id` and a customer-facing `name`. I paired the ID with the portion in the basket. | A name change does not lose a saved selection. Two slices and one loaf stay on separate lines. |
| I required `photo.src` and `photo.alt` but made `description` optional. | The basket reuses the menu image, and customers who cannot see it need a text alternative. A missing tasting note does not stop someone choosing a portion or checking the price. |
| I required a `sale` and a positive price in whole pesewas for every portion offered. A slice-only bake needs no loaf price. | Customers cannot choose an unpriced portion. Adding whole pesewas keeps totals exact. Two GH₵15 slices cost 3,000 pesewas. |
| <ins>Sometimes a bake is only available at the counter.</ins> I required a yes or no for `preorder` on each portion. | Listing a bake does not automatically promise it for pickup. Marcus can accept orders for whole loaves and keep slices for walk-in customers. |
| I required a `schedule`. An everyday bake needs no list of days. A selected schedule needs at least one day from Monday to Saturday. | An empty list cannot leave customers guessing when to visit. Sunday is excluded because the shop is closed. |
| I kept `morningOnly` separate from the description. | Removing the tasting note cannot erase the croissants’ morning baking time. Baking in the morning does not establish an afternoon stock level or a pickup deadline. |
| <ins>Sometimes a seasonal bake is only available on certain days.</ins> I required both dates for a seasonal bake and left them out for year-round bakes. | A seasonal Saturday special appears under **Menu today** only on Saturdays between its first and last dates, inclusive. |

## Phase 4 — Moving the six bakes out of the page

I transferred the existing names, descriptions, photos, prices and schedules into [menu-data.ts](../js/menu-data.ts). All six current bakes are year-round and available for preorder.

| Bake | Price and portion | Baking days |
| --- | --- | --- |
| Sourdough Loaf | GH₵35 per loaf | Tuesday and Friday |
| Whole Wheat Loaf | GH₵28 per loaf | Monday, Wednesday and Friday |
| Chin Chin | GH₵20 per serving | Every open day |
| Butter Croissants | GH₵18 per piece | Saturday mornings |
| Banana Bread | GH₵15 per slice | Thursday and Saturday |
| Meat Pies | GH₵12 per piece | Wednesday and Friday |

I used **serving** for chin chin and **piece** for croissants and meat pies. Marcus still needs to confirm those units because the original menu did not specify pack sizes. I kept banana bread slice-only because the published price covered one slice.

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

## Phase 5 — Generating the menu

I used the [menu renderer](../js/menu-renderer.ts) to generate the cards and their price labels. The [daily menu](../js/bakery-today.ts) uses Accra time to group them under **Menu today** and **Our other bakes**. It refreshes when the date changes or a customer returns to the tab. Without JavaScript, customers can still read the weekly schedule and prices.

## Phase 6 — Connecting preorders and pickup

I used the same [portion and availability rules](../js/menu-catalog.ts) for menu links and the [basket](../js/preorder-basket.ts). The picker includes only eligible portions in season. Each portion has its own quantity and price.

I based [pickup dates](../js/preorder-options.ts) on the whole basket. Sourdough and whole wheat share Friday. Banana bread and meat pies share no baking day, so the site explains that the customer needs to change the basket or arrange separate pickups.

I kept the original prices on saved receipts. Drafts and edits use current prices, and the site warns when a previous selection is no longer offered. [Saved orders](../js/preorder-storage.ts) stay in the customer’s browser. Marcus still needs to confirm the order.

## Phase 7 — Converting the existing application

I migrated all 13 application JavaScript files in focused commits on [PR #40](https://github.com/esfokom-a/the-corner-loaf/pull/40).

| Area | What changed |
| --- | --- |
| Navigation, scrollbar and startup | I checked that [required page elements](../js/dom.ts) exist before using them. The daily menu still starts if the preorder form fails to load. |
| Bakery hours and daily menu | I described opening times and baking days explicitly so the page can distinguish an open shop from a bake scheduled for that day. |
| Pickup dates and calendar | I checked dates, time slots and button selections. A browser test caught an assumption that a previous date always existed. I fixed the first selection so it works without one. |
| Basket, checkout, contact details and storage | I defined the [order records](../js/preorder-model.ts) separately from menu items. I checked saved data before using it because a browser can contain old or incomplete orders. |

## Phase 8 — Removing duplicate content

I removed the second preorder list embedded in the HTML and the extra schedule details that the application used to read from menu cards. The browser now reads the catalogue directly. The HTML cards and browser JavaScript in the repository are generated copies needed by GitHub Pages.

For a weekly update, I edit [menu-data.ts](../js/menu-data.ts), run `npm run menu:sync`, review the result and commit `index.html` and `assets/site.js` with the catalogue. CI checks that both generated files match their sources.

## Phase 9 — Enforcing TypeScript across the application

Once all 13 files were converted, I set `allowJs` to `false`, removed `checkJs` and limited [the compiler](../tsconfig.json) to TypeScript in `js/`. I added a [source check](../scripts/check-sources.mjs) because the compiler would otherwise silently skip a stray JavaScript file.

I also enabled checks for unused code, missing return paths and accidental fallthrough between cases. With `exactOptionalPropertyTypes`, leaving out a description is allowed. Explicitly setting it to `undefined` is rejected.

## Phase 10 — Verifying the result from a fresh checkout

I installed the locked dependencies with `npm ci`, then ran the following checks. All 28 browser and accessibility tests passed after the fixes.

| Check | What I verified |
| --- | --- |
| `npm run typecheck`, `npm run lint` and `npm run format:check` | All 19 TypeScript source files passed. I also confirmed that missing prices, missing preorder decisions, empty schedules and incomplete seasons were rejected. |
| `npm run build` and `npm run menu:sync -- --check` | The production build succeeded and the generated files matched. I tested mobile checkout against both the static Pages files and the production build. |
| `npm run test:a11y` | I checked navigation, keyboard controls, the weekly menu without JavaScript, basket totals, saved orders and pickup restrictions. |
| `npm audit` | After updating two indirect dependencies in the lockfile, npm reported no known vulnerabilities. |

The [catalogue tests](../tests/accessibility/preorder-catalog.spec.mjs) used temporary products and prices to exercise cases outside the six current offers. Two GH₵15 slices and one GH₵80 loaf totalled GH₵110. When the slice became counter-only and the loaf changed to GH₵85, the restored draft kept only the loaf and showed a notice.

I also found that a seasonal bake appeared in the picker before its season began. I made the picker follow the same dates as the menu and tested both boundaries across midnight in Accra.

## Phase 11 — What the model still allows

TypeScript checks that the right details exist together. The [menu generator](../js/menu-renderer.ts) checks the values themselves, including duplicate IDs, blank required text, non-positive or fractional prices in pesewas, impossible dates and reversed seasons.

I left product names open so Marcus can introduce a new bake without changing the model. That means someone could still describe a meat pie as a loaf. Marcus has to confirm the selling unit. A new way of selling, such as boxes of six and twelve at separate prices, would require another sale choice and corresponding basket labels.

## Phases 12–14 — Remaining work

| Phase | What remains |
| --- | --- |
| 12 · Individual improvement | Agree on distinct ideas with Frederick, build my improvement and explain what Marcus can now do, why it needs structured data and what it is worth to him. |
| 13 · Peer review | Review Frederick’s model on his PR and have him review mine before either implementation merges. Explain the customer impact of each finding and mark it blocking or optional. |
| 14 · Submission | Submit the project and explanation, my implementation PR and the PR containing my written review on Evalu8. |
