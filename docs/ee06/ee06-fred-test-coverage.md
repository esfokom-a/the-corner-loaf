# EE06 test coverage

## What the tests protect

The unit tests check the weekly bake planner's scheduled days, seasonal boundaries, next-bake labels and year rollover. They also check catalogue weekdays, portion prices and preorder eligibility, bakery opening boundaries, and calendar-date validation.

The additional planner case follows a seasonal Saturday bake across the December–January boundary. The fixtures use controlled dates and hours. All six published products are currently year-round.

## Additional test

The seasonal Saturday bake across the December–January boundary checks that next-bake dates roll into the new year. This catches date iteration that stops at the end of December.

## What remains untested

These unit tests do not exercise the rendered planner, keyboard focus, browser visibility, live deployment or physical stock. They do not prove that an already-open tab receives menu updates. The browser suite covers some UI and timer behaviour. The fixtures cover selected cases, and other faults could remain unnoticed.

## Verification

`npm test -- --runInBand` passed five suites and 19 tests, including 17 new tests and the pair's two existing tests. All 39 browser and accessibility tests passed on the original application code. TypeScript, lint, formatting, the production build and generated-file checks also passed.

All 20 deliberate changes caused at least one test to fail. The source was restored after each check.

The customer investigation is in [PR #51](https://github.com/esfokom-a/the-corner-loaf/pull/51).

## Deliberate mutation checks

I temporarily changed one behaviour at a time, ran Jest and restored the original source after each check. The table records a failing test for each change.

| Temporary change                           | Test behaviour that detected it                     |
| ------------------------------------------ | --------------------------------------------------- |
| Ignore closed days                         | Planner excludes closed days                        |
| Ignore selected days                       | Planner schedules selected days                     |
| Ignore the season                          | Planner checks seasonal boundaries                  |
| Start the next-bake search today           | Next bake after today                               |
| Remove the morning label                   | Next-bake morning label                             |
| Change the no-bake message                 | Ended season                                        |
| Stop date iteration at day 31              | Year-boundary case and next-bake rollover           |
| Include every catalogue day                | Selected catalogue days                             |
| Shift weekday numbers                      | Catalogue day ordering and every-open-day expansion |
| Replace portion prices with zero           | Portion prices                                      |
| Include counter-only offers in preorders   | Preorder catalogue filtering                        |
| Open after the opening minute              | Opening boundary                                    |
| Stay open at the closing minute            | Closing boundary                                    |
| Drop clock minutes                         | Accra date and minute                               |
| Ignore offered pickup days                 | Pair's separate-pickup test                         |
| Never find a shared pickup day             | Pair's shared-pickup test                           |
| Always return true for shared pickup       | Pair's separate-pickup test                         |
| Always return false for shared pickup      | Pair's shared-pickup test                           |
| Accept dates that roll into the next month | Calendar-date rollover test                         |
| Remove the finite-date guard               | Malformed and unparseable date test                 |

All 20 targeted changes caused at least one failure. The year-rollover change was checked against the planner suite. The other changes were checked against the full unit suite. These checks do not establish that every possible fault would be detected.
