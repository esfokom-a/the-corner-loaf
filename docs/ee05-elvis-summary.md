# EE05 summary — Elvis Fosu Owusu

## How I described the menu

I treated one bake as one menu item. <ins>Sometimes Marcus sells the same bake by the slice and as a whole loaf.</ins> I kept the name, photo and baking schedule together, but gave each portion its own price and preorder choice.

I used one [catalogue](../js/menu-data.ts) for the menu and the preorder picker so a weekly price change reaches both. After editing the catalogue, I ran `npm run menu:sync` to generate the HTML and JavaScript for GitHub Pages. The weekly menu stays readable without JavaScript.

## What I required and why

| Decision | Why it matters |
| --- | --- |
| I required a name and a unique, stable ID. The basket identifies each purchase by ID and portion. | Renaming a bake preserves the selection. A slice and a loaf stay on separate lines. |
| I required a photo and alternative text but made the description optional. | The basket reuses the menu photo. Customers who cannot see it get a text alternative. A missing tasting note does not affect ordering. |
| I required a price in whole pesewas for every portion offered. | The GH₵15 banana bread price covers one slice. Offering a whole loaf requires a separate price. Whole pesewas keep totals exact. |
| <ins>Sometimes a bake is only available at the counter.</ins> I required an explicit preorder choice for each portion. | Marcus can reserve loaves for pickup while keeping slices for walk-in customers. |
| I required at least one named baking day unless Marcus bakes the item every day the shop opens. I recorded morning baking separately. | Chin chin follows the opening days. Saturday morning describes when Marcus bakes croissants, without promising stock or restricting pickup to mornings. |
| <ins>Sometimes a seasonal bake is only available on certain days.</ins> I required both season dates for seasonal bakes and omitted them for year-round bakes. | A Saturday special appears under **Menu today** only on Saturdays within its season. |

## What the checks catch

I chose `type` because it can combine the [ways to sell a bake](../js/menu-model.ts) into a union. An `interface` can describe one choice at a time. Making both prices optional would allow a bake with no price. The slice-and-loaf choice requires both.

The [menu generator](../js/menu-renderer.ts) rejects duplicate IDs, blank required text, invalid dates, reversed seasons and prices that are not positive whole pesewas. I based [pickup dates](../js/preorder-options.ts) on the whole basket. Banana bread and meat pies need separate pickups because their baking days never overlap.

All six current bakes are year-round and preorderable. I used a serving for chin chin and a piece for croissants and meat pies. Marcus still needs to confirm those units. [Browser tests](../tests/accessibility/preorder-catalog.spec.mjs) cover seasonal and counter-only portions without adding invented offers to his menu.
