# EE06 – Frederick's Investigation of Marcus's Customer Report

## 1. Background

Marcus, who manages The Corner Loaf bakery's weekly menu, reported an incident involving a customer who visited the bakery on a Saturday morning.

The customer had visited the website and expected to find an item that the website indicated was available that day. However, when the customer arrived at the bakery, the item was not available.

Marcus served the customer but was unsure why the website had indicated that the item was available. He wanted to establish whether the website had displayed incorrect availability, whether the menu had changed after the customer checked it, or whether the customer had been viewing an older version of the page.

## 2. Facts, Assumptions and Unknowns

| Facts | Assumptions | Unknowns |
|---|---|---|
| A customer visited The Corner Loaf on a Saturday morning. | The website displayed incorrect availability. | Which menu item did the customer want? |
| The website indicated that the item was available that day. | The availability logic may be incorrect. | When did the customer check the website? |
| The item was not available when the customer arrived. | Marcus may have changed the menu after the customer checked it. | Did Marcus update the weekly menu after the customer viewed it? |
| Marcus served the customer but was unsure why the situation occurred. | The customer may have been viewing an outdated page. | Was the customer viewing an old page or the latest version of the website? |

## 3. Investigation Scope

The investigation focused on understanding how the website determines and displays menu availability.

The following areas were examined:

- **Availability calculation:** How the website determines which menu items are available on a particular day.
- **Menu data:** Where availability information comes from and how it is maintained.
- **Menu updates:** How changes to the weekly menu are reflected on the website.
- **Date handling:** Whether the availability calculation correctly considers the day being displayed.

## 4. Code Inspection

### `bakery-schedule.ts`

This file handles the bakery's opening hours and current opening status. It uses the `Africa/Accra` timezone to determine the current date and time and reads the opening hours defined in the HTML.

**Source file:** [View bakery-schedule.ts](https://github.com/esfokom-a/the-corner-loaf/blob/develop/ts/bakery-schedule.ts)

### `menu-data.ts`

This file contains the menu items and their associated information, including their scheduled bake days, seasonal availability and whether they are available only in the morning.

**Source file:** [View menu-data.ts](https://github.com/esfokom-a/the-corner-loaf/blob/develop/ts/menu-data.ts)

### `menu-catalog.ts`

This file provides functions for processing menu information. It determines the scheduled bake days for each item and checks seasonal availability.

**Source file:** [View menu-catalog.ts](https://github.com/esfokom-a/the-corner-loaf/blob/develop/ts/menu-catalog.ts)

### `bake-planner.ts`

This file handles the weekly bake planner. It checks whether a menu item is scheduled for a selected day by considering the bakery's opening days, the item's bake schedule and its seasonal availability.

**Source file:** [View bake-planner.ts](https://github.com/esfokom-a/the-corner-loaf/blob/develop/ts/bake-planner.ts)

### `bakery-today.ts`

This file manages the menu displayed for the current day. It determines the current date in Accra and separates menu items scheduled for today from those scheduled for later days.

**Source file:** [View bakery-today.ts](https://github.com/esfokom-a/the-corner-loaf/blob/develop/ts/bakery-today.ts)

## 5. Reproduction Attempts

### Saturday Menu Reproduction Attempt

The live website was tested using the weekly bake planner to determine whether products not scheduled for Saturday would incorrectly appear in the Saturday menu.

Saturday, 26 December 2026, was selected in the planner. The selected date was confirmed through the browser Developer Tools Console, which returned `Saturday 26 Dec`.

The scheduling results were also inspected in the Console. Chin Chin, Butter Croissants and Banana Bread were identified as scheduled for Saturday, while Sourdough Loaf, Whole Wheat Loaf and Meat Pies were identified as not scheduled.

The planner displayed only Chin Chin, Butter Croissants and Banana Bread, excluding the three products not scheduled for Saturday.

**Result:** The website behaved as expected during this reproduction attempt. The reported incorrect availability behaviour could not be reproduced.

**Screenshot evidence: Saturday menu verification**

![Saturday menu showing the three scheduled products](screenshots/saturday-menu-check.png)

## 6. Evidence and Findings

### 6.1 TypeScript Validation

The command `npm.cmd run typecheck` completed successfully without reporting TypeScript errors.

### 6.2 Generated Browser Bundle Check

The command `node scripts/sync-browser.mjs --check` completed successfully without reporting a mismatch between the generated browser bundle and the current TypeScript source.

### 6.3 Generated Menu HTML Check

The command `node scripts/sync-menu.mjs --check` completed successfully without reporting a mismatch between the generated menu HTML and the current menu data.

### 6.4 Live Website and Console Evidence

The live website was checked for Monday, 21 December 2026, and Saturday, 26 December 2026.

The Saturday planner displayed Chin Chin, Butter Croissants and Banana Bread. The Console confirmed that these products were scheduled for Saturday, while the other three products were not scheduled.

The displayed results matched the schedules defined in `menu-data.ts`.

### 6.5 Branch Comparison

The relevant menu availability files on `origin/main` and `origin/develop` were compared.

No differences were found in the menu data or availability rules in the files examined. The differences identified were limited to the use of `window.setTimeout` instead of `setTimeout` in the browser timer code.

### 6.6 Overall Findings

The investigation established that:

- The menu data defines the scheduled bake days for each product.
- The availability logic checks the bakery's opening days, the product's scheduled bake days and its seasonal availability.
- The weekly planner displayed the correct products for the Saturday tested.
- The generated browser bundle and menu HTML passed their consistency checks.
- The branch comparison did not reveal differences in the menu availability rules examined.

No fault was found in the current menu availability implementation during these checks.

## 7. Investigation Conclusion

**Investigation outcome: No fault reproduced in the current schedule calculation. The original incident remains inconclusive.**

Based on the code inspection, validation checks, branch comparison and live website testing, no fault was found in the current menu availability implementation.

The Saturday menu displayed the correct products during testing, and products not scheduled for that day were excluded.

However, the original customer incident could not be fully explained because the specific menu item, the time the customer checked the website and the version of the page they viewed are unknown.

Therefore, the investigation did not establish that the website's current availability logic caused the reported incident.

## 8. Root Cause

The original incident has no confirmed root cause. A controlled experiment below shows how an already-open page can retain an earlier menu after an update.

## 9. Fix and Verification

No code fix was made during this investigation. The schedule checks passed, and the stale-tab experiment identified a limitation that needs a product decision if live updates are expected.

The implementation passed the validation and live website checks performed during the investigation.

## 10. Remaining Limitations

The investigation has some limitations:

- The specific menu item involved in the customer's complaint was not identified.
- The time when the customer checked the website is unknown.
- There is no record confirming whether Marcus changed the menu after the customer viewed it.
- The exact version of the website displayed to the customer at the time of the incident is unknown.
- The live website checks reflect the current behaviour during this investigation and do not establish what the customer saw during the original incident.
- The current menu schedule does not establish whether a product was still physically available in the bakery when the customer arrived.

Further information about the original incident would be needed to establish its exact cause.
## 11. Controlled browser checks

I used the local site and a controlled, in-memory version of the published menu. I simulated moving Butter Croissants from Saturday to Friday. The actual menu files and the running site's published content were left unchanged. The browser clock was set to Monday 21 December 2026 so Saturday 26 December was available in the planner.

| Check | Observed result |
|---|---|
| Saturday before the update | Three bakes, including Butter Croissants |
| Existing tab after the update | Still three bakes, including Butter Croissants |
| Fresh tab after the update | Two bakes, without Butter Croissants |
| Original tab after reload | Two bakes, matching the fresh tab |
| Existing tab after a simulated visibility-change event | Still three bakes |

**Before the update and in the existing tab after the update**

![Saturday planner with three bakes](screenshots/01-saturday-before-update.png)

**Fresh tab and original tab after reload**

![Saturday planner with two bakes](screenshots/03-fresh-tab-after-update.png)

The visibility event was dispatched by the test. It checks the page's event handler without claiming that the browser naturally hid the tab. The screenshots for the unchanged and reloaded states were identical to the corresponding images above.

I also advanced the browser clock across midnight from Friday 25 December to Saturday 26 December with the original menu. The displayed menu changed from four Friday items to three Saturday items, including Butter Croissants. This checks date rollover with an unchanged menu.

**Before midnight**

![Friday menu before midnight](screenshots/06-before-midnight.png)

**After midnight**

![Saturday menu after midnight](screenshots/07-after-midnight.png)

These results show a plausible stale-page scenario. The page can refresh its date using the menu already loaded in the browser, while a reload picks up the simulated new menu. The experiment cannot establish which item the customer wanted, when they loaded the page, or whether Marcus actually changed the menu. Physical stock was not measured.
