# EE04 Write-up: Frederick Ansah

## What I found

I checked the local site at `127.0.0.1:5500` in Chromium at 1280 px desktop width and 390 px phone width. I checked the browser Console during the interactions below.

| Control | What I did or checked | What happened | Console |
| :-- | :-- | :-- | :-- |
| EE03 baseline preorder links | Clicked a product's Preorder link in the baseline described in [PR #23](https://github.com/esfokom-a/the-corner-loaf/pull/23). | The link left the site for WhatsApp; there was no on-page preorder form. | No errors were found. |
| Skip link | Pressed Tab, then Enter. | The skip link received focus first and moved focus to the main content. | No errors. |
| Mobile navigation | Opened the menu, chose **Menu today**, then reopened it and chose the X. | The menu opened; choosing Menu today moved to the menu section and closed it. The X also closed it. | No errors. |
| Desktop navigation | Chose **Menu today**, **Location & hours**, **Preorder FAQs**, **About Marcus** and **Contact**. | Each link reached its page section. The **Opening hours** link reached the weekly schedule. | No errors. |
| Product descriptions | Opened and closed **Read more** on each of the three staple bakes. | Each description appeared when opened and was hidden when closed. | No errors. |
| Other bakes | Opened and closed **Our other bakes**. | The section showed three scheduled bakes and closed again. | No errors. |
| FAQs | Opened and closed each of the four questions. | Each answer appeared and could be hidden again. | No errors. |
| Footer links | Inspected the WhatsApp and email targets, then requested the WhatsApp and Maps URLs without sending a message. | WhatsApp redirected to its send page. Maps loaded a search for 17 Boundary Road, East Legon, Accra. The email link uses the bakery's confirmed address. | No page errors during the browser checks. |

Every in-page link I checked had a matching target. I did not submit the preorder form during this separate site-control check.

The first table row records the EE03 baseline preorder check. The remaining rows are my checks of the current site after the JavaScript work.

I also inspected registered listeners in Chromium's DevTools Protocol. The mobile menu link, navigation container and product-detail summaries had no JavaScript listeners. That matches how they work: the menu uses anchor targets and CSS, while the details use native HTML behavior. The `#bakes` section has one click listener for the menu's Preorder links; it handles links through delegation.

## Preorder form checks

The evidence is in the [preorder browser tests](../tests/accessibility/preorder.spec.mjs) and the [success-and-reset test](../tests/accessibility/preorder-reset.spec.mjs). The tests fix the clock to Accra time so the pickup results are repeatable. With the date set to 7 December 2026, Sourdough Loaf offered 8 December, Butter Croissants offered 12 December, Banana Bread offered 10 December and Meat Pies offered 9 December. The cutoff test offered same-day meat pies at 2:59 p.m. Accra time, then rejected that date after the clock advanced to 3 p.m.

The form tests submitted `0241234567` and confirmed it reached the test receiver as `+233241234567`. They also checked the international format `+233 24 123 4567` and rejected `++233 24 123 4567`. Blank bake, name and phone fields produced their matching errors. An invalid quantity and a pickup date unavailable for the selected bake were also rejected, with focus moved to the field that needed correction.

The listener inspection found `input`, `change` and `submit` handlers on the form; a `change` handler on the bake picker; an `input` handler on the pickup selector; and `click` handlers on the pickup-shortcut container, quantity button, preorder list and X button. Each inspected event type appeared once on its element. The handlers for bake selection and the changing preorder list are set up in [preorder-options.js](../js/preorder-options.js) and [preorder.js](../js/preorder.js). I did not set a breakpoint because the inspected controls responded and the Console showed no errors to trace.

The retry test made the first request fail, then submitted again. Two button clicks during the successful retry produced one saved entry. The reload test restored Banana Bread, quantity 2, pickup date 10 December, name and phone from the draft; after submitting and reloading again, the saved entry remained. The edit test changed a Sourdough order to four Butter Croissants, rejected the missing pickup date, then saved the corrected order into the same list row. It also checked that cancel kept the saved order and Remove cleared the list and reset the form. New checks reload while an edit is active and confirm Save changes updates the original row, remove a second order while keeping the first edit active, and simulate a failed storage write to confirm the form keeps its details and shows an error. `npm run test:a11y` reported **14 passing tests**; `npm run lint` passed.

## Peer review

When I reviewed my pair's first preorder version in [PR #23](https://github.com/esfokom-a/the-corner-loaf/pull/23), I tried a normal Ghanaian phone number, `0241234567`. The form rejected it and asked for a number beginning with `+` and a country code. I marked this **blocking** because local customers could enter a valid Ghanaian number and still be unable to request an order. My pair changed the form to accept local numbers and convert them to `+233` before submission. Follow-up checks accepted both `0241234567` and `+233 24 123 4567`, normalized them to the same number, and rejected a number with two plus signs. The fixes were made in [commit 34e9a7d](https://github.com/esfokom-a/the-corner-loaf/commit/34e9a7dac49aefcafd19743d685604029df9b574).

After a valid submission, the Request preorder button stayed disabled. Changing the quantity to start a second order made the earlier confirmation disappear. I marked this **optional** because the first request still worked, but the form was awkward for a customer placing another order. My pair reset the form after success, enabled the button for another order, and kept the earlier confirmation visible in [commit 1a4119d](https://github.com/esfokom-a/the-corner-loaf/commit/1a4119de6bb13259095d29a8bb0fb54292662101).

On my preorder work in [PR #24](https://github.com/esfokom-a/the-corner-loaf/pull/24), my pair found that croissants and meat pies could be requested for days when they were not baked. This was **blocking** because a customer could plan a trip for a bake that would not be ready. The review also found that, with JavaScript disabled, the form could put a customer's name and phone number in the URL. That was **blocking** because the information could remain in browser history. A third finding was that a phone number with two leading plus signs was accepted; this was **optional** because normal local and international numbers still worked.

I fixed these PR #24 findings by limiting pickup dates to each bake's schedule and checking the date again at submission, keeping the form unavailable until JavaScript was ready and showing a no-JavaScript message, and rejecting malformed phone prefixes. I also added draft and saved-order recovery after a reload in [commit 02fc7d3](https://github.com/esfokom-a/the-corner-loaf/commit/02fc7d3). My pair's review and my responses are recorded on [PR #24](https://github.com/esfokom-a/the-corner-loaf/pull/24).

## Preorder integration

PR #23, which added the preorder form, merged into `develop` first. I rebased PR #24 onto the updated branch, resolved conflicts in shared page and preorder files, and then merged the schedule checks, no-JavaScript fallback, phone checks and reload persistence with the form. The integration is in [merge commit e39589c for PR #23](https://github.com/esfokom-a/the-corner-loaf/commit/e39589ca8c096b608c75571ea8452cac3585af28) and [merge commit 31c8d2c for PR #24](https://github.com/esfokom-a/the-corner-loaf/commit/31c8d2c).

The form reads current values with `FormData`, stops the browser's default submission, validates the fields and shows an error beside an invalid field. The selected bake determines the available pickup dates in Accra time. Drafts and saved preorder summaries are kept in `sessionStorage`. The edit/remove improvement extends the saved data with the order fields needed to refill the form. The current submission is still a demo: it displays a confirmation but does not send an order to Marcus; a receiving service is needed for real orders. The form behavior is in [preorder.js](../js/preorder.js), and its saved data is managed in [preorder-storage.js](../js/preorder-storage.js).

## Additional improvement

After the preorder flow was in place, I added **Edit** and **Remove** controls for saved selections. The original preorder brief asked customers to place an order but did not let them change or remove a saved selection. Edit puts the saved values back in the form; Save changes uses the same validation and updates that entry. The X cancels the edit and keeps the saved order. Remove deletes the entry and resets the form.

This helps customers fix a wrong bake, quantity or pickup date, or change their mind without starting over or contacting Marcus just to update the selection. A click on Edit or Remove bubbles to the stable `#preorder-list` parent. Its delegated handler uses `closest()` to find the clicked action and a saved-order ID to identify the order. This keeps the controls working when the list rows are rebuilt. The browser creates rows with DOM methods and displays saved values with `textContent`.

Evidence for Edit and Remove is in the Playwright test [“edits, validates, cancels, and removes saved preorder selections”](../tests/accessibility/preorder.spec.mjs). It creates a two-loaf Sourdough order, edits it to four Butter Croissants, confirms that invalid quantity and missing pickup date are rejected, and checks that saving updates the same list entry. It then cancels an edit and confirms the saved entry remains. Finally, it removes the order and checks that the list disappears, quantity returns to 1, the bake is cleared, pickup is disabled, and the name and phone fields are empty. The full `npm run test:a11y` suite passed **14 of 14 tests**, and `npm run lint` passed.
