# The Corner Loaf

A mobile-first bakery website built with HTML, CSS, and TypeScript compiled to browser JavaScript. Visitors can browse today’s menu and plan a visit for the next seven days, check prices and opening hours, and try the preorder form. The contact section provides WhatsApp and email links for general enquiries.

[View the live website on GitHub Pages](https://esfokom-a.github.io/the-corner-loaf/).

## Project structure

- `ts/menu-data.ts` is the weekly menu. Edit it to change bakes, prices in pesewas, preorder choices and schedules. Use YYYY-MM-DD for seasonal dates, including the first and last days.
- `ts/menu-renderer.ts` generates menu cards for Vite preview and builds. Run `npm run menu:sync` after catalogue or renderer edits and commit the generated `index.html` and `assets/site.js` alongside them. GitHub Pages serves this HTML directly, so customers can read the weekly menu without JavaScript. CI checks both generated files against the same catalogue.
- `css/styles.css` holds design tokens and shared styles. The other stylesheets cover the header and footer, bakes, visit information, and preorder, including the bake picker and pickup calendar. Each stylesheet keeps its responsive rules beside the relevant styles.
- `assets/` holds the food photos and transparent bake cutouts. The cutouts use 176 px and 640 px WebP variants for the menu, catalog, and cart. The folder also holds the favicon and WhatsApp icon.
- `ts/script.ts` starts the preorder form and the opening status and daily menu. `ts/bakery-schedule.ts` shares Accra time and schedule data across both workflows. The preorder modules handle the basket, pickup options, validation and browser storage. `ts/preorder-contact.ts` handles inline contact editing. `ts/navigation.ts` manages menu focus and section scrolling.

## Design system

Use the custom properties in [css/styles.css](css/styles.css) for shared styles. The Google Fonts link in [index.html](index.html) loads the font families with `display=swap`.

- **Type.** Use `--font-heading` (Fraunces) for headings, `--font-body` (Inter) for body copy, form labels and pickup summaries, and `--font-nav` (Barlow Semi Condensed) for navigation and compact actions. The `--text-*` and `--leading-*` properties define shared sizes and line heights.
- **Colour.** Use `--color-text` for brown text, `--color-accent` for orange navigation and highlights, and `--color-visit-background` for the green visit section and preorder shortcut. Footer colours reference the shared palette.
- **Layout and motion.** Use `--space-*`, `--page-gutter` and `--radius-*` for shared spacing and corners. Use `--motion-fast` for short transitions and respect reduced motion. The mobile menu switches to desktop navigation at 59rem. CSS controls the breakpoint. Navigation watches the visibility of the menu toggle.

## Stylesheet caching

When publishing a CSS change, update the edited stylesheet’s `?v=` value in `index.html` in the same commit. For example, change `css/bakes.css?v=ee02-layout` to `css/bakes.css?v=ee02-layout-2` after editing `css/bakes.css`. If the link has no version value yet, add one. The new URL tells browsers to fetch the updated CSS even if the previous version is cached.

## Local preview

Install Node.js 24 LTS, then run these commands from the repository root.

```sh
npm ci
npx vite
```

Open the URL Vite prints in the terminal (usually http://localhost:5173).

`npm ci` installs the versions recorded in `package-lock.json`. Without that lockfile-based install, contributors can end up with different tool versions and get different lint or formatting results from the same files.

Vite serves the site over HTTP and updates the preview as you edit. Opening `index.html` directly skips the HTTP requests the deployed site uses to load stylesheets and images, so the local preview would miss problems that only show up when the site is served.

## TypeScript and production build

Run `npm run typecheck` to check all application modules in `ts/` without writing files. The source check rejects JavaScript files there, including files the compiler would otherwise skip with `allowJs` disabled. Generated browser JavaScript, development scripts and Playwright tests live outside that directory.

Strict checks catch implicit `any` and unsafe use of missing values. Indexed reads can return `undefined`. Optional properties may be omitted, but explicitly assigning `undefined` requires the type to allow it. The compiler also checks unused locals and parameters, incomplete return paths and switch fallthrough.

Vite loads `ts/script.ts` directly. For browser-only changes, run `npm run browser:sync` and commit the generated `assets/site.js` for the current branch-based GitHub Pages deployment. CI checks that this bundle matches the source.

Run `npm run build` to type-check first and then bundle the site with Vite. A type error stops the build before Vite runs. The generated `dist/` folder uses relative asset paths for GitHub Pages. Run `npx vite preview` to preview it locally. The build does not publish the site.

## Linting and formatting

- **ESLint** checks application code, tests, tooling scripts and module configuration when you run `npm run lint`. The config applies ESLint's recommended rules, adds typescript-eslint's recommended rules for TypeScript, and recognizes browser globals such as `document`. If a script uses `documnt` by mistake, the TypeScript compiler flags the undefined name. Without the check, the typo can reach the browser and throw a `ReferenceError` only when that code runs.
- **Prettier** gives `index.html` and CSS, TypeScript, tests, tooling scripts and module configuration a consistent format. The empty `.prettierrc` uses Prettier's defaults. Without a shared formatter, contributors' editor settings can produce different indentation and line wrapping, making it harder to spot functional changes in a review. Run `npm run format:check` to detect differences or `npm run format` to apply the formatting. To format a single file, run `npx prettier --write path/to/file`.

Existing site files may report formatting differences. Keep the initial formatting pass and future formatting-only changes in separate commits so reviewers can focus on behavior changes in a pull request. Commit `package-lock.json` when changing tool dependencies so contributors install the same versions.

## Unit tests

Run `npm test` to type-check the application and unit tests, then run Jest in jsdom. To run one file, use `npm test -- tests/unit/preorder-compatibility.test.ts`.

Place unit tests in `tests/unit/` with a `.test.ts` extension. Import `test` and `expect` from `@jest/globals`. The Jest configuration uses the default ts-jest preset to compile TypeScript. Playwright runs the browser tests separately with `npm run test:a11y`.

## Accessibility checks

From the repository root, install the dependencies and Playwright's Chromium browser, then run the suite.

```sh
npm ci
npx playwright install chromium
npm run test:a11y
```

On Linux, use `npx playwright install --with-deps chromium` if the browser needs system libraries. Playwright starts Vite on `127.0.0.1:4173` for the tests.

The suite runs axe scans for automatically detectable WCAG 2.1 A and AA violations on the desktop homepage, the mobile homepage with navigation open, the mobile homepage with a preorder FAQ expanded, the weekly planner, the pickup dialog and the preorder form. Browser tests also cover keyboard navigation, schedule changes, storage failures and saved-order editing. GitHub Actions runs the same suite in its **Accessibility** job on pushes and on pull requests targeting `develop` or `main`. A failed scan lists the axe rule, affected selectors, and details in the job log. Continue to test with a keyboard and screen reader during review.

## Git hooks

Husky sets up the Git hooks during `npm ci`. The `pre-commit` hook runs `npm run lint:staged`, which uses lint-staged to check staged application, test and tooling files with ESLint and Prettier, and HTML and CSS with Prettier. When a file has both staged and unstaged edits, lint-staged temporarily hides the unstaged edits so ESLint sees what will be committed. Without that step, an unstaged fix could hide an error in the commit. Run `npm run lint` to check all browser scripts.

The pre-commit hook regenerates the static menu and browser bundle when source edits are fully staged. It skips generation if related files have unstaged changes. CI checks both outputs independently.

The `commit-msg` hook checks that the first line uses an allowed type, a scope, and a subject as described in the [commit message guide](CONTRIBUTING.md#commit-messages). For example, use `fix(hours): correct opening hours`. The hook rejects subjects that omit the scope.

GitHub Actions runs `npm run lint`, `npm run format:check` and `npm run build` on pushes and on pull requests targeting `develop` or `main`. It also checks that those pull requests follow the [title format](CONTRIBUTING.md#pull-requests).

On machines with AmaliTech-managed Git hooks, the managed `pre-commit` hook runs the repository's lint check. Automatic message validation there requires the managed hooks to forward `commit-msg`. To check a message file manually, run `node .husky/check-commit-message.mjs path/to/message.txt`.

## Publishing checks

Opening days come from the numbered `data-open-days` rows in index.html (Sunday is 0). Use 24-hour HH:MM values and list each open day once. Update the visible labels too. Run `npm run menu:sync` after editing hours or menu data. A day shorter than two hours has no pickup slot.

Supply a 640px image and a 176px variant in each product's `photo.src` and `photo.smallSrc`. The build runs `npm run assets:check`, allowing 120 KB per product image, 20 KB per thumbnail and 1.5 MB total in assets. These budgets leave headroom over the measured 1.22 MB directory. The hero loads immediately and product images use native lazy loading.

When a tab becomes visible again, it checks the published menu and hours version. A change offers a refresh in the Bakes section. Reloading is the customer's choice so an edit is never interrupted. Offline checks retry on the next return. A continuously visible page still needs a manual refresh to pick up publication changes.

## Project notes

The opening status uses Accra time and the published weekly hours. **Menu today** shows the bakes scheduled for that day. **Our other bakes** filters the next seven days in Accra by weekday. All shows each scheduled bake once. Each menu card gives the next scheduled bake after today. After closing, the schedule stays visible. Customers can check **Our other bakes** for later dates and contact Marcus to confirm stock. Without JavaScript, the page shows the weekly opening hours and all bakes with their bake days.

**Preorder** uses the eligible portions generated from the TypeScript catalogue. Each portion has a separate basket key and a quantity of 1–99. The menu and picker share the same prices. Once a customer adds a bake, the picker shows which other portions can share a pickup day. Drafts and edits use current prices. Saved receipts retain their original prices. The bin removes an item. The basket calculates totals in pesewas and displays Ghana cedis. Pickup times follow Accra opening hours in hourly steps, starting one hour after opening and ending one hour before closing. Pickup dates must fall within the baking days and seasons of every selected portion. Morning-only describes baking time. Elapsed slots and closed days are unavailable.

**Saving and privacy.** This static demo saves directly in the browser. Customers must contact Marcus to confirm an order. The form accepts Ghanaian and international phone numbers and normalizes local numbers to `+233`. Customers review each pickup before saving. Each entry supports contact-only edits, full edits and removal with confirmation.

- `sessionStorage` holds the current tab’s unfinished draft under `corner-loaf:preorder-draft`.
- `localStorage` holds a list of saved orders, including name and phone, under `corner-loaf:preorder`. It persists across browser restarts. The nav badge counts saved quantities.
- [Storage migration](ts/preorder-storage.ts) reads older session orders, including usable entries in `corner-loaf:preorder-list`. Removing the last order stores an empty list to prevent an older record from reappearing.

AI helped with brainstorming, low-level Markdown formatting and wording, and assisted with HTML/CSS implementation, image optimization and checks. I owned the design decisions and final choices, directing and reviewing the work.

## Documentation

- [Starter-page diagnosis](docs/ee01/diagnosis.md), [design notes](docs/ee01/note.md), [decision log](docs/ee01/decisions.md) and [initial self-audit](docs/ee01/audit.md).
- EE02 review of Ansah Frederick’s site. [Audit I wrote](docs/ee02/audit-of-ansah-frederick.md) and [testing log for his site](docs/ee02/testing-log.md).
- EE02 review of this site. [Audit received from Ansah Frederick](https://github.com/AnsFredd/the-corner-loaf-redesign/blob/main/docs/ee02/audit-of-elvis-fosu.md) and [write-up of my fixes and further improvement](docs/ee02/write-up.md).
- EE03 [project setup](docs/ee03/ee03-setup.md) and [team conventions](CONTRIBUTING.md).
- EE04 Applied JavaScript write-ups by [Elvis Fosu Owusu](docs/ee04/ee04-elvis-summary.md) and [Frederick Ansah](docs/ee04/ee04-ansah-frederick-writeup.md).
- EE05 TypeScript summaries by [Elvis Fosu Owusu](docs/ee05/elvis-summary.md) and [Frederick Ansah](docs/ee05/frederick-summary.md).
- EE06 [Elvis's investigation and test review](docs/ee06/elvis-writeup.md), [Frederick's Jest setup](docs/ee06/frederick-jest-setup.md), [customer investigation](docs/ee06/frederick-investigation.md) and [test coverage](docs/ee06/frederick-test-coverage.md).
