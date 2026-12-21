# EE06 test coverage

## What the tests protect

The unit tests check the weekly bake planner's scheduled days, seasonal boundaries, next-bake labels and year rollover. They also check catalogue weekdays, portion prices and preorder eligibility, bakery opening boundaries, and calendar-date validation.

The additional planner case follows a seasonal Saturday bake across the December–January boundary. The fixtures use controlled dates and hours. All six published products are currently year-round.

## What remains untested

These unit tests do not exercise the rendered planner, keyboard focus, browser visibility, live deployment or physical stock. They do not prove that an already-open tab receives menu updates. The browser suite covers some UI and timer behaviour. The fixtures cover selected cases, and other faults could remain unnoticed.

## Verification

`npm test -- --runInBand` passed five suites and 19 tests, including 17 new tests and the pair's two existing tests. All 39 browser and accessibility tests passed on the original application code. TypeScript, lint, formatting, the production build and generated-file checks also passed.

I temporarily changed 20 behaviours and restored the source after each check. All 20 changes caused at least one test to fail. The [mutation check results](ee06-fred-mutation-checks.md) list the changes and the behaviours that detected them.

The customer investigation is in [PR #51](https://github.com/esfokom-a/the-corner-loaf/pull/51). The [review of the pair's tests](ee06-fred-pair-test-review.md) records the findings for PR #49.
