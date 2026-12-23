# EE06 testing write-up — Elvis Fosu Owusu

> Historical EE06 results reflect the branch at the time of testing. See the [current checks](../../README.md#unit-tests) for how to rerun the suite.

## 1. Testing environment and setup

### Jest unit tests

I used **Jest** to test the TypeScript functions that decide whether bakes can share a pickup and when the bakery next opens. Jest also measured which statements, branches, functions and lines the tests exercised. I ran the tests in PowerShell on Windows with Node.js 24.22.0 and npm 11.19.1.

From a clean checkout, I installed the locked dependencies and ran the unit suite.

```powershell
npm ci
npm test -- --runInBand
```

The [test script](../../package.json) runs [TypeScript checks](../../tsconfig.test.json) before starting Jest with coverage enabled. The `--runInBand` flag runs the suites serially. All 12 tests in four suites passed on my branch.

Our [Jest configuration](../../jest.config.cjs) finds `tests/unit/**/*.test.ts`. It uses `ts-jest` to transform TypeScript and `jsdom` to provide the document and form elements used by the contact test. Each test file imports the Jest functions it needs from `@jest/globals`.

### Playwright browser checks

I used [Playwright](../../playwright.config.mjs) with Chromium and the local Vite server to check what customers see as they use the picker, navigate by keyboard or leave a tab open. These commands install Chromium and run the selected menu and preorder checks.

```powershell
npx playwright install chromium
npm run test:a11y -- bakery-today -g "scheduled for each day|without a reload|tab becomes visible"
npm run test:a11y -- -g "shows which bakes|reviews separate pickups|migrates the latest"
```

The `--` passes the remaining arguments to Playwright. Its `-g` option matches test titles against a regular expression. The final command selects three tests covering pickup labels, separate orders and migration of a saved preorder.

## 2. Why a customer expected a bake on Saturday

According to the brief, Marcus helped a customer at the counter on Saturday morning when an item the website had listed as available that day was unavailable. Marcus could not tell whether the site had shown the wrong schedule, whether he had changed the menu since the customer checked it, or whether the customer had left an older page open. His main concern was whether the site was still giving other customers the same information.

I investigated two questions. Did the Saturday menu match the published schedule? Would an already-open page reflect a change to that schedule?

I traced the Saturday list from [the six published schedules](../../ts/menu-data.ts) through [scheduled()](../../ts/bake-planner.ts#L22) to [Menu today](../../ts/bakery-today.ts#L67). A bake needs an open shop day, a matching weekday and a date inside its season. None of these checks asks how many are left. Butter Croissants, for example, are Saturday mornings only. Their schedule cannot tell a customer when the last one sells.

I ran three [Chromium checks](../../tests/accessibility/bakery-today.spec.mjs) with the browser set to Los Angeles and the shop clock in Accra. All three passed. The weekly check compared the actual headings for 7–13 December 2026 with a fixed list. Friday had four bakes. Saturday had exactly Chin Chin, Butter Croissants and Banana Bread. Sunday had none. The other checks exercised updates without reloading and after the tab became visible.

Fred tested a different question in [PR #51, section 11](https://github.com/esfokom-a/the-corner-loaf/blob/b7050cddf89e8e86375c19c7d37a0d609aed7d42/docs/ee06/ee06-fred-investigation.md#11-controlled-browser-checks). He simulated moving croissants to Friday. The [open tab](https://github.com/esfokom-a/the-corner-loaf/blob/b7050cddf89e8e86375c19c7d37a0d609aed7d42/docs/ee06/screenshots/01-saturday-before-update.png) kept three Saturday bakes even after a visibility event. A [fresh tab](https://github.com/esfokom-a/the-corner-loaf/blob/b7050cddf89e8e86375c19c7d37a0d609aed7d42/docs/ee06/screenshots/03-fresh-tab-after-update.png) and a reload showed two. This fits the code. The timer and visibility handler recalculate the date against the catalogue already in memory. They do not fetch a newly published menu.

**I could not reproduce a scheduling fault.** The Saturday menu matched the published schedule. My leading explanation is that the customer expected a scheduled bake to still be in stock. The brief says Marcus bakes in small batches, and the site has no stock count. An older tab could also explain the mismatch if Marcus changed the menu after the customer opened it.

The brief gives no item name, viewing time or record of a menu change. Without those details and the day's batch records, I cannot establish which explanation fits the visit. An unscheduled item appearing on a fresh page with the same menu revision would change my verdict. I found no confirmed defect to fix.

## 3. What my tests protect

I tested Fred's [EE05 smart pickup compatibility](../ee05/frederick-summary.md#additional-improvement-smart-preorder-compatibility). The picker calls `canSharePickup()` and checkout uses [getSharedPickupWindow()](../../ts/preorder-compatibility.ts). They share a calculation, so I checked both against dates worked out from the schedules. Agreement between the two screens alone could hide the same error in both.

### Evidence from the preorder picker

I found no mismatch between the pickup labels and the calendar in the baskets I checked. Sourdough and whole wheat share Friday, while sourdough and banana bread have no baking day in common.

### What I checked

I opened the site in Chromium with the clock set to 9 am in Accra on Thursday, 17 December 2026. I started each basket with Sourdough Loaf, read the label beside the second bake, then added it and checked the available dates through 23 December.

| Second bake | Picker label | What the calendar allowed |
| --- | --- | --- |
| Whole Wheat Loaf | Can share a pickup | Friday 18 December |
| Meat Pies | Can share a pickup | Friday 18 December |
| Chin Chin | Can share a pickup | Friday 18 or Tuesday 22 December |
| Banana Bread | Needs a separate pickup | Pickup disabled |
| Butter Croissants | Needs a separate pickup | Pickup disabled |

I repeated the whole wheat check at 4 pm on Friday, 18 December, when the last pickup slot had passed. The label still said the loaves could share a pickup. The calendar offered Friday, 25 December, under the regular weekly schedule. The label means there is a shared date, even if today's slots are gone.

### Automated coverage and limits

The [nine compatibility tests](../../tests/unit/preorder-compatibility.test.ts) include the two original basket checks and seven additions in [PR #58](https://github.com/esfokom-a/the-corner-loaf/pull/58).

| Case | What would make the test fail |
| --- | --- |
| Two loaves / sourdough with banana bread | Rejecting the shared Friday or accepting a pair with no common day |
| Three compatible bakes | Rejecting sourdough, whole wheat and Chin Chin together or missing their first shared Friday, 18 December 2026 |
| Three incompatible bakes | Accepting a basket because every pair overlaps even though no day works for all three |
| Friday closure | Offering the only common day when the shop is closed |
| Two seasonal bakes in either order | Losing the inclusive final Friday, returning the wrong hours or letting basket order decide the end date |
| Season starts tomorrow | Allowing an advance order before the product goes on sale |
| Last slot on the last seasonal Friday | Rejecting pickup at 15:59 or still offering it at 16:00 |
| Year-round basket after the cutoff | Failing to advance from Friday 25 December to Friday 1 January 2027 |

All 12 tests in four suites passed on my branch, including the opening-time follow-up below. Jest reported 100% statement, branch, function and line coverage for `preorder-compatibility.ts`. The seasonal examples use synthetic bakes because all six published products are year-round.

The unit tests would stay green if the picker reversed the labels, a disabled date became clickable or a stale tab used last week's catalogue. Existing browser tests exercise the labels and Fred's EE04 saved-order controls, including editing and removing separate pickups. I ran those three checks successfully. They still leave gaps. For example, the calendar could display the wrong final slot for a seasonal product even when the calculation returns the right date. Neither suite can detect a sold-out batch.

## 4. Review of Fred's tests

I reviewed [PR #51](https://github.com/esfokom-a/the-corner-loaf/pull/51) as investigation evidence. Its screenshots document a controlled comparison, but no automated assertion will fail if stale-tab behaviour changes. My [blocking documentation comment](https://github.com/esfokom-a/the-corner-loaf/pull/51#issuecomment-7991705748) concerns broken links after the file moves.

For [PR #52](https://github.com/esfokom-a/the-corner-loaf/pull/52/files) at `d007f63`, I ran all 21 unit tests and the 12 browser tests in the two changed specs. All passed. I compared each assertion with a change that should break it. Fred also recorded [20 deliberate changes](https://github.com/esfokom-a/the-corner-loaf/blob/d007f63acb839cfcfca2e09aad9707bf6bc795b0/docs/ee06/ee06-fred-test-coverage.md#deliberate-mutation-checks). The table gives my assessment of the assertions. I independently reproduced the browser gap below.

**Blocking before relying on narrow-screen coverage.** In the [midnight test](https://github.com/esfokom-a/the-corner-loaf/pull/52#discussion_r5032149276), I temporarily applied `.other-bakes li { min-width: 600px !important }`. The page measured 616 px across a 320 px viewport and the test still passed. It checks the day buttons while the cards can overflow. Keep the button checks and assert that the document width fits the viewport after rollover. The normal layout should pass and the forced overflow should fail. This finding does not invalidate the date assertions.

### Would each test catch a regression?

| Test | My assessment |
| --- | --- |
| [Jest setup](https://github.com/esfokom-a/the-corner-loaf/blob/d8a68ab/tests/unit/setup.test.ts) | A broken TypeScript transform prevents the suite running. Two plus two still equals four if every bakery feature breaks. I count this only as a setup check. |
| [Contact formatting](../../tests/unit/preorder-validation.test.ts) | Removing name trimming or returning the local number instead of `+233241234567` fails an exact comparison. Invalid numbers could still be accepted. |
| Planner · selected day | Saturday must pass and open Friday must fail. Ignoring the item's weekday fails the Friday assertion. |
| Planner · closed day | Sunday is explicitly in the bake's days. Ignoring shop closure would return true. |
| Planner · seasonal boundaries | Excluding either endpoint or allowing the tested open days outside the season fails. |
| Planner · morning label | Returning today's Saturday, skipping next Saturday or dropping “morning” changes the expected 2 January label. |
| Planner · active season | Missing the final Saturday or adding a morning label to an all-day bake changes the expected 26 December text. |
| Planner · year boundary | Stopping at 31 December loses the expected 2 January seasonal bake. |
| Planner · ended season | Offering another Saturday after the season ends fails the exact message check. |
| Shop · Accra clock | At 00:05 UTC the date must be midnight and the minute count five. Local-time code could still pass on a UTC machine. |
| Shop · opening and closing | The four checks at 06:59, 07:00, 16:59 and 17:00 catch either boundary moving by a minute. |
| Shop · Saturday close | Reporting open or naming Sunday fails. A wrong Monday opening hour could pass because only the text before the time is checked. |
| Calendar · leap day | Rejecting 29 February 2024 fails. |
| Calendar · impossible dates | Accepting 29 February 2026 or 31 April through automatic date rollover fails. |
| Calendar · malformed dates | Accepting an unpadded month, month 13 or arbitrary text fails. An exception also fails the test. |
| Catalogue · selected days | Returning Saturday before Tuesday, adding days or changing the weekday numbers fails the ordered comparison. |
| Catalogue · every open day | Omitting Saturday or including Sunday changes the expected sequence 1–6. |
| Catalogue · portions | Swapping prices, names, keys or preorder flags changes the expected slice and loaf records. |
| Catalogue · preorder filtering | Including the counter-only slice or losing the loaf's days, price or season fails the full record comparison. |
| Browser · midnight and width | A missing 7 January button or wrong card count fails. Card overflow escapes as demonstrated above. |
| Browser · inline preorder | Broken Space activation, wrong Saturday headings, a missing croissant or losing its quantity after switching to Sunday fails. |
| Browser · JavaScript disabled | Rendering planner buttons under `.planner-days` or losing a fallback schedule fails. A renamed selector could make the zero-button check pass accidentally. |

### Follow-up checks

I added a [Monday opening test](../../tests/unit/next-opening.test.ts) on my branch. The fixture deliberately opens on Saturday at 8 am and Monday at 7 am. At Saturday closing time (2 pm), the status must say closed and give Monday at 7:00 am as the next opening. Reusing Saturday's opening hour would now fail even if the day were correct.

I set `$env:TZ = "America/Los_Angeles"` in PowerShell before starting Jest. I ran my branch's unit suite and separately ran `npm test -- --runInBand bakery-schedule.test.ts` against PR #52. All three of Fred's schedule tests passed. I verified that Node saw Monday 21 December 2026 at 16:05 locally while the Accra clock returned Tuesday 22 December at 00:05. Reading the computer's local date or minutes would fail both assertions in this run. The timezone override applied only to this verification run.

## 5. Additional improvement — the last pickup slot expires while the picker is open

My unit tests checked the calculation at two different times. They could still pass if the picker kept showing an old answer until the customer closed it. Fred's midnight check covered a change of date. I wanted to know what a customer would see when a slot expired on the same day.

In my [Playwright test](../../tests/accessibility/preorder-catalog.spec.mjs#L210), I gave Whole Wheat Loaf a temporary season ending on Friday 18 December 2026. At 15:59:59 in Accra, I had Sourdough Loaf in the basket and the picker showed “Can share a pickup” beside Whole Wheat Loaf. I advanced the clock one second without clicking or reloading. At 16:00 the visible label changed to “Needs a separate pickup”. Sourdough alone still allowed pickup. Adding the seasonal loaf disabled the pickup button because the last shared slot had expired.

All nine tests passed with `npm run test:a11y -- preorder-catalog`. No production change was needed. This test would catch a missed [minute refresh](../../ts/preorder-options.ts#L114) even if checkout recalculated correctly on the next click. It uses the menu already loaded in the tab, so it cannot establish whether a newly published menu reaches that tab.
