# EE06 test coverage

> Historical EE06 results reflect the branch at the time of testing. See the [current checks](../../README.md#unit-tests) for how to rerun the suite.

## What the tests protect

- The [weekly bake planner](../../tests/unit/bake-planner.test.ts) tests check selected and closed days, seasonal boundaries and next-bake labels.
- The [menu catalogue](../../tests/unit/menu-catalog.test.ts) tests check weekday ordering, portion prices and preorder eligibility.
- The [bakery schedule](../../tests/unit/bakery-schedule.test.ts) tests check Accra dates and opening and closing boundaries.
- The [calendar-date](../../tests/unit/calendar-date.test.ts) tests check leap days, impossible dates and malformed input.

## What remains untested

These unit tests do not exercise the rendered planner, keyboard focus, browser visibility, live deployment or physical stock. They do not establish whether an already-open tab receives menu updates. The [browser tests](../../tests/accessibility) cover some UI and timer behaviour. Other faults could remain unnoticed.

## Deliberate mutation checks

I temporarily changed one behaviour at a time, ran Jest and restored the original source after each check. All 20 changes caused at least one test to fail. Each link points to a test that detected the change.

| Temporary change                           | Test that detected it                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------- |
| Ignore closed days                         | [Closed-day test](../../tests/unit/bake-planner.test.ts#L36)            |
| Ignore selected days                       | [Selected-day test](../../tests/unit/bake-planner.test.ts#L30)          |
| Ignore the season                          | [Seasonal boundaries](../../tests/unit/bake-planner.test.ts#L41)        |
| Start the next-bake search today           | [Next bake after today](../../tests/unit/bake-planner.test.ts#L59)      |
| Remove the morning label                   | [Morning label](../../tests/unit/bake-planner.test.ts#L59)              |
| Change the no-bake message                 | [Ended season](../../tests/unit/bake-planner.test.ts#L100)              |
| Stop date iteration at day 31              | [Year boundary](../../tests/unit/bake-planner.test.ts#L83)              |
| Include every catalogue day                | [Selected days](../../tests/unit/menu-catalog.test.ts#L20)              |
| Shift weekday numbers                      | [Every open day](../../tests/unit/menu-catalog.test.ts#L27)             |
| Replace portion prices with zero           | [Portion prices](../../tests/unit/menu-catalog.test.ts#L33)             |
| Include counter-only offers in preorders   | [Preorder filtering](../../tests/unit/menu-catalog.test.ts#L52)         |
| Open after the opening minute              | [Opening boundary](../../tests/unit/bakery-schedule.test.ts#L21)        |
| Stay open at the closing minute            | [Closing boundary](../../tests/unit/bakery-schedule.test.ts#L21)        |
| Drop clock minutes                         | [Accra date and minute](../../tests/unit/bakery-schedule.test.ts#L15)   |
| Ignore offered pickup days                 | [Separate pickups](../../tests/unit/preorder-compatibility.test.ts#L30) |
| Never find a shared pickup day             | [Shared pickup](../../tests/unit/preorder-compatibility.test.ts#L22)    |
| Always return true for shared pickup       | [Separate pickups](../../tests/unit/preorder-compatibility.test.ts#L30) |
| Always return false for shared pickup      | [Shared pickup](../../tests/unit/preorder-compatibility.test.ts#L22)    |
| Accept dates that roll into the next month | [Invalid calendar dates](../../tests/unit/calendar-date.test.ts#L9)     |
| Remove the finite-date guard               | [Malformed dates](../../tests/unit/calendar-date.test.ts#L14)           |

The year-rollover change was checked against the planner suite. The other changes were checked against the full unit suite. These checks do not establish that every possible fault would be detected.

## Additional improvement

The [seasonal bake across the year boundary](../../tests/unit/bake-planner.test.ts#L83) checks that a Saturday bake in January is found when the current date is in December. It protects next-bake date iteration across the year change. The fixture uses a seasonal product supported by the model. The six published products are year-round.

## Verification

`npm test -- --runInBand` passed five suites and 19 tests, including 17 new tests and the pair's two existing tests. `npm run test:a11y` passed all 39 browser and accessibility tests. TypeScript, lint, formatting, the production build and generated-file checks also passed.

The [CI workflow](../../.github/workflows/ci.yml) lists the automated checks. The customer investigation is in [PR #51](https://github.com/esfokom-a/the-corner-loaf/pull/51).
