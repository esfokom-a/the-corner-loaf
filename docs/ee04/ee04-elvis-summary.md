# EE04 summary — Elvis Fosu Owusu

## What I found before EE04

I walked through the EE03 baseline (`6f05478`) in Chrome at mobile and desktop widths with the Console open.

| Diagnostic question | What I observed |
| --- | --- |
| Was a handler attached? | The page loaded no site JavaScript and had no preorder or contact form. The mobile menu, FAQs, and bake details used built-in browser behaviour. |
| Was a handler throwing? | The controls I exercised produced no Console errors. The FAQs and bake details opened on click and closed with Enter. |
| Was an action undone by the browser? | All six **Order now** links pointed to product-specific WhatsApp drafts. **Preorder on WhatsApp** did the same for a general request. Those were normal link navigations, and there was no form submission to interrupt. |
| Did anything change visibly? | The mobile navigation and disclosures opened and closed. The opening banner always said **Open today** and **Until 5 p.m.** The posted hours showed a 2 p.m. Saturday close and listed Sunday as closed. Customers had no on-page preorder feedback. |

## Event delegation

The bakery’s menu is the list that can grow. One click listener on `#bakes` handles **Preorder** links in both **Menu today** and **Our other bakes**. The click bubbles up, and `closest()` identifies the link and its bake card. A newly rendered link without its own listener could still jump to the form, but the bake would stay unselected. [Preorder options](https://github.com/esfokom-a/the-corner-loaf/blob/52d0ef1c428703ac454ab3221080630ca90bf8b8/js/preorder-options.js)

The pickup shortcuts also share a listener on their container. Choosing a bake rebuilds those buttons, which would discard listeners attached only to the previous buttons. In Chrome, I verified that a menu link still selected the right bake after it moved between lists at midnight in Accra, and that rebuilt pickup buttons still set the date.

## Loop variables and selection

A handler that reads a shared loop variable can act on the final item even when the customer clicks the second card. Each bake and pickup button stores its own value, so the handler can read the item the customer actually chose. In Chrome, I tried all six **Preorder** links and checked that each selected its own bake and showed its first eligible pickup date. I also checked that **+** increased the quantity and **−** decreased it.

In Frederick’s original PR review snapshot (`753a66b`), I submitted the first and second bake options and confirmed that the tracker recorded them as distinct entries. [PR #24](https://github.com/esfokom-a/the-corner-loaf/pull/24)

## Preorder form checks

| Requirement | What I verified in Chrome |
| --- | --- |
| Read values at submit time | The submit handler builds `FormData` from the current fields. I changed the name before submitting, and the test receiver got the edited value. |
| Prevent the browser’s default submission | `event.preventDefault()` kept the page and URL in place through validation, a failed request, and a retry. |
| Reject invalid input and explain how to fix it | A blank quantity prompted me to enter one. A quantity of `0` got the separate range error for 1–99. A whitespace-only name was rejected. None reached the test receiver. |
| Report success and failure | A simulated failure showed a retry message and kept my inputs. The retry displayed the order summary and added one tracker entry. |

[Preorder form implementation](https://github.com/esfokom-a/the-corner-loaf/blob/52d0ef1c428703ac454ab3221080630ca90bf8b8/js/preorder.js)

## Hardening findings

I reran the seven checks in Chrome at 390 px and 1280 px. Two earlier issues were worth recording.

- **Starting a second order.** The original form left **Request preorder** disabled after success. Changing the quantity unlocked it and cleared the confirmation. I changed the form to reset and re-enable the button after success while keeping the confirmation visible. Retesting produced one entry for a rapid double-submit and let me start a second order with the first confirmation still visible. [Reset fix](https://github.com/esfokom-a/the-corner-loaf/commit/1a4119d)
- **Reloading mid-order.** Reloading the original form cleared the draft and any saved preorder summaries. The merged version uses `sessionStorage` to restore both in the same tab. I reloaded a draft, confirmed that the bake, date, quantity, name, and phone came back, then submitted it. The saved summary was still there after another reload. [Session storage change](https://github.com/esfokom-a/the-corner-loaf/commit/21295fd)

## Peer review and preorder integration

Frederick and I each opened a preorder PR. His original version used a bake dropdown and a collection-date field. I tried the form in Chrome and posted three findings. [Frederick’s PR #24](https://github.com/esfokom-a/the-corner-loaf/pull/24)

- **Blocking — pickup dates.** The form accepted croissants for Tuesday and meat pies for Thursday. A customer could plan a trip for a bake scheduled on a different day. [Pickup-date comment](https://github.com/esfokom-a/the-corner-loaf/pull/24#issuecomment-7465678859)
- **Blocking — customer details in the URL.** With JavaScript disabled, submitting put the test name and phone number in the URL, where they could remain in browser history. [Form fallback comment](https://github.com/esfokom-a/the-corner-loaf/pull/24#issuecomment-7466557511)
- **Optional — malformed phone prefix.** `++233…` was accepted. I marked it optional because the basic contact flow worked with valid local and international numbers. [Phone validation comment](https://github.com/esfokom-a/the-corner-loaf/pull/24#issuecomment-7466569803)

Frederick tightened the bake-day and phone checks and added a JavaScript-disabled fallback. After my PR #23 merged first, he rebased #24 onto `develop`. His rebased commit records conflicts in the shared markup, preorder CSS, JavaScript form and service files, and browser tests. [PR #23](https://github.com/esfokom-a/the-corner-loaf/pull/23) · [Frederick’s reply](https://github.com/esfokom-a/the-corner-loaf/pull/24#issuecomment-7467315684) · [Rebased commit](https://github.com/esfokom-a/the-corner-loaf/commit/21295fd)

The merged version kept the preorder flow from PR #23, including my photo picker, menu links that preselect a bake, bake-specific Accra dates, local phone conversion, and the form reset after success. Frederick’s PR #24 added same-tab draft and order-summary recovery and tests for reload and the JavaScript-disabled fallback. I retested the merged commit in Chrome and verified the bake-day restrictions, both phone cases, draft recovery, and the fallback. [Merged changes from #24](https://github.com/esfokom-a/the-corner-loaf/compare/e39589c...31c8d2c)

## Additional improvement — opening status and today’s bakes

A customer checking the site on the way past the bakery could see the old 5 p.m. closing message and arrive after Saturday’s 2 p.m. close, or make a trip for a bake scheduled on another day. I added a current opening status and a daily bake menu so customers can quickly decide whether to stop in, come back later, or preorder. This belongs on the site because it helps customers avoid wasted trips and can save Marcus time answering routine questions about hours and bake days.

The page reads the browser clock in Accra time, refreshes at minute boundaries, and uses the published hours and bake days for both the daily menu and preorder dates. Customers see the next opening time when the bakery is closed, and the menu copy makes clear that stock can change. [Opening status and daily menu](https://github.com/esfokom-a/the-corner-loaf/blob/52d0ef1c428703ac454ab3221080630ca90bf8b8/js/bakery-today.js) · [Schedule rules](https://github.com/esfokom-a/the-corner-loaf/blob/52d0ef1c428703ac454ab3221080630ca90bf8b8/js/bakery-schedule.js)

I tested at phone width with the browser set to Los Angeles. At Saturday’s 2 p.m. Accra cutoff, the banner switched to **Closed now** and showed Monday at 7 a.m. without a reload. After midnight, Sunday showed no scheduled bakes. If I extend this feature, I’d give Marcus a way to flag holiday closures or sold-out batches.
