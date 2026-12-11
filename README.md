# The Corner Loaf

A mobile-first bakery website built with HTML, CSS, and browser JavaScript. Visitors can browse Menu today, check prices and opening hours, and try the preorder form. The contact section provides WhatsApp and email links for general enquiries.

[View the live website on GitHub Pages](https://esfokom-a.github.io/the-corner-loaf/).

## Project structure

- `index.html` contains the full page, including the weekly opening hours and the bake days on each menu card.
- `css/styles.css` holds design tokens and shared styles. The other stylesheets cover the header and footer, bakes, visit information, and preorder, including the bake carousel. Each stylesheet keeps its responsive rules beside the relevant styles.
- `assets/` holds the food photos, including the 176 px WebP variants used by `srcset`, plus the favicon and WhatsApp icon.
- `js/script.js` starts the preorder form and the opening status and daily menu. `js/bakery-schedule.js` shares Accra time and schedule data across both workflows. The preorder modules handle validation, pickup dates, and session storage.

## Typography

Section headings use Fraunces at weight 600. Google Fonts uses `display=swap`, so headings render in Georgia or the browser’s serif fallback while the web font loads. Preorder, Preorder questions, Meet Marcus, and Visit the bakery share the `--text-feature-heading` size in `css/styles.css`, which scales from `1.75rem` on narrow screens to `3.25rem` on wide screens. The shared `--font-body` in `css/styles.css` sets Inter for body copy, FAQ text, and form controls, with Arial as the fallback. Navigation labels use Barlow Semi Condensed.

Location & Hours uses the forest-green `--color-visit-background` with cream text and a cream Get directions button.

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

## Linting and formatting

- **ESLint** checks the browser scripts in `js/` when you run `npm run lint`. The config applies ESLint's recommended rules and recognizes browser globals such as `document`. If a script uses `documnt` by mistake, ESLint flags the undefined name. Without the check, the typo can reach the browser and throw a `ReferenceError` only when that code runs.
- **Prettier** gives `index.html` and the files in `css/` and `js/` a consistent format. The empty `.prettierrc` uses Prettier's defaults. Without a shared formatter, contributors' editor settings can produce different indentation and line wrapping, making it harder to spot functional changes in a review. Run `npm run format:check` to detect differences or `npm run format` to apply the formatting. To format a single file, run `npx prettier --write path/to/file`.

Existing site files may report formatting differences. Keep the initial formatting pass and future formatting-only changes in separate commits so reviewers can focus on behavior changes in a pull request. Commit `package-lock.json` when changing tool dependencies so contributors install the same versions.

## Accessibility checks

From the repository root, install the dependencies and Playwright's Chromium browser, then run the suite.

```sh
npm ci
npx playwright install chromium
npm run test:a11y
```

On Linux, use `npx playwright install --with-deps chromium` if the browser needs system libraries. Playwright starts Vite on `127.0.0.1:4173` for the tests.

The suite runs axe scans for automatically detectable WCAG 2.1 A and AA violations on the desktop homepage, the mobile homepage with navigation open, and the mobile homepage with a preorder FAQ expanded. GitHub Actions runs the same suite in its **Accessibility** job on pushes and on pull requests targeting `develop` or `main`. A failed scan lists the axe rule, affected selectors, and details in the job log. Continue to test with a keyboard and screen reader during review.

## Git hooks

Husky sets up the Git hooks during `npm ci`. The `pre-commit` hook runs `npm run lint:staged`, which uses lint-staged to run ESLint on staged JavaScript files in `js/`. When a file has both staged and unstaged edits, lint-staged temporarily hides the unstaged edits so ESLint sees what will be committed. Without that step, an unstaged fix could hide an error in the commit. Run `npm run lint` to check all browser scripts.

The `commit-msg` hook checks that the first line uses an allowed type, a scope, and a subject as described in the [commit message guide](CONTRIBUTING.md#commit-messages). For example, use `fix(hours): correct opening hours`. The hook rejects subjects that omit the scope.

GitHub Actions runs `npm run lint` and `npm run format:check` on pushes and on pull requests targeting `develop` or `main`. It also checks that those pull requests follow the [title format](CONTRIBUTING.md#pull-requests).

On machines with AmaliTech-managed Git hooks, the managed `pre-commit` hook runs the repository's lint check. Automatic message validation there requires the managed hooks to forward `commit-msg`. To check a message file manually, run `node .husky/check-commit-message.mjs path/to/message.txt`.

## Project notes

The opening status uses Accra time and the published weekly hours. **Menu today** shows the bakes scheduled for that day. The menu keeps its schedule visible after closing, and the **Our other bakes** disclosure gives customers options for another day. The display uses the weekly bake schedule, so customers can contact Marcus to confirm stock. Without JavaScript, the page shows the weekly opening hours and all bakes with their bake days.

**Preorder** shows the bake, pickup date and time, and contact details in three steps. **Back** lets customers revisit earlier steps without clearing their entries. Each menu card links to **Preorder** and selects that bake in the carousel. The carousel shows one bake at a time. Customers can use the photo, chevrons, or thumbnails to select a bake, and the up and down chevrons adjust quantity. The calendar is visible in the form and enables only dates in the next four weeks when the selected bake is scheduled and the bakery is open. The time picker offers hourly slots in Accra local time, starting one hour after opening and ending one hour before closing. Croissants require advance booking for Saturday. Meat pies allow same-day pickup on Wednesday or Friday when more than two hours remain before closing. Marcus confirms stock and the collection time.

The EE04 form runs in demo mode. A successful request clears the form and leaves its confirmation visible. **View saved preorders** opens a separate dialog for reviewing, editing, and removing saved selections. Editing opens at the pickup step with the existing details filled in. In-progress form drafts and submitted session requests are saved in `sessionStorage` so refreshing the page mid-task preserves them. A receiving service is needed for real orders. The form accepts local Ghanaian and international phone numbers, strips visual separators, and converts local numbers to `+233` format before submission. The illustrative croissant, banana bread, and meat pie images use the same full-size and `-small.webp` naming pattern as the menu’s other images.

AI helped with brainstorming, low-level Markdown formatting and wording, and assisted with HTML/CSS implementation, image optimization and checks. I owned the design decisions and final choices, directing and reviewing the work.

## Documentation

- [EE03 team conventions for contributors](CONTRIBUTING.md).
- EE04 Applied JavaScript write-ups. [Elvis Fosu Owusu](docs/ee04-elvis-summary.md) and [Frederick Ansah](docs/ee04-ansah-frederick-writeup.md).
- [Starter-page diagnosis](docs/ee01/diagnosis.md), [design notes](docs/ee01/note.md), [decision log](docs/ee01/decisions.md) and [initial self-audit](docs/ee01/audit.md).
- EE02 review of Ansah Frederick’s site. [Audit I wrote](docs/ee02/audit-of-ansah-frederick.md) and [testing log for his site](docs/ee02/testing-log.md).
- EE02 review of this site. [Audit received from Ansah Frederick](https://github.com/AnsFredd/the-corner-loaf-redesign/blob/main/docs/ee02/audit-of-elvis-fosu.md) and [write-up of my fixes and further improvement](docs/ee02/write-up.md).
