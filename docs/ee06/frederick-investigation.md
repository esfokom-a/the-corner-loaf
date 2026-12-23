# EE06 – Frederick's investigation of Marcus's customer report

> Historical EE06 results reflect the branch at the time of testing. See the [current checks](../../README.md#unit-tests) for how to rerun the suite.

## 1. Background

Marcus reported that a customer saw a bake listed for Saturday, but it was unavailable when they arrived. He wanted to know whether the website showed the wrong schedule or an older menu.

| Known | Possible explanation | Still unknown |
| --- | --- | --- |
| The customer expected a Saturday bake that was unavailable at the counter. | The schedule was wrong, the menu changed, or the customer had an older tab open. The bake may also have sold out. | Which bake did the customer want? When did they check the site? Did Marcus change the menu? Was the item still in stock? |

## 2. What I checked

I checked the menu data, shop hours, date handling and bake planner. The planner uses the Accra date, the shop's open days, the bake's scheduled days and its season. The site does not track remaining stock.

The main files were [menu data](../../ts/menu-data.ts), [menu catalogue](../../ts/menu-catalog.ts), [bake planner](../../ts/bake-planner.ts), [bakery schedule](../../ts/bakery-schedule.ts) and [daily menu](../../ts/bakery-today.ts).

## 3. Results

I selected Saturday 26 December 2026. The planner showed Chin Chin, Butter Croissants and Banana Bread. It excluded Sourdough Loaf, Whole Wheat Loaf and Meat Pies. This matched the published schedule.

![Saturday planner showing the three scheduled bakes](screenshots/saturday-menu-check.png)

I also ran these checks successfully.

```powershell
npm.cmd run typecheck
node scripts/sync-browser.mjs --check
node scripts/sync-menu.mjs --check
```

I compared the relevant files on `origin/main` and `origin/develop`. The menu rules matched. The timer code differed in its use of `window.setTimeout`.

## 4. Old tab and date checks

In a local browser test, I changed the in-memory menu so Butter Croissants moved from Saturday to Friday. I did not change the published menu.

| Check | Result |
| --- | --- |
| Saturday before the change | Three bakes |
| Existing tab after the change | Still three |
| New tab or reloaded tab | Two, without Butter Croissants |
| Existing tab after a simulated visibility event | Still three |

![Existing tab with three Saturday bakes](screenshots/01-saturday-before-update.png)

![Fresh tab with two Saturday bakes](screenshots/03-fresh-tab-after-update.png)

I also moved the browser clock from Friday to Saturday at midnight. The menu changed from four bakes to three using the original menu. The visibility event was simulated by the test.

## 5. Conclusion and limits

I could not reproduce a wrong schedule in the current menu. An open tab can keep an older menu until it is reloaded. The original incident remains unexplained because the item, viewing time, menu version and stock records are unknown.

No application code was changed in this investigation. If the site should update an open tab when the menu is published, that needs a separate decision.

## 6. Review of my pair's tests

I reviewed [PR #58](https://github.com/esfokom-a/the-corner-loaf/pull/58) at [ed20a76](https://github.com/esfokom-a/the-corner-loaf/commit/ed20a7646ba8064818960e887a0a21cab887ccd3). I ran `npm test -- --runInBand` and `npm run test:a11y -- preorder-catalog` in a separate checkout. All 12 unit tests and 9 browser tests passed.

The tests cover shared pickup days, closed days, seasonal dates and the last pickup slot. The browser test also checks the label changes while the picker stays open.

My [blocking comment](https://github.com/esfokom-a/the-corner-loaf/pull/58#issuecomment-7997487081) asked for a test where three bakes can all share one pickup. The earlier tests passed even when I temporarily made the code reject every three-bake pickup. The new test in `ed20a76` checks that three bakes can share Friday. [My pair confirmed](https://github.com/esfokom-a/the-corner-loaf/pull/58#issuecomment-7997801421) that the new test failed with the broken code.

These tests do not tell us whether a bake is sold out or whether an open tab receives a newly published menu.
