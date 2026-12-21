# EE06 review of the pair's tests

## Reviewed

[PR #49](https://github.com/esfokom-a/the-corner-loaf/pull/49), `tests/unit/preorder-compatibility.test.ts`.

The PR was already merged when this review was performed. These notes are prepared locally for the PR review.

## Test-by-test findings

### Sourdough and whole wheat can share a Friday pickup

**Praise, optional.** The fixture gives the two products Friday as a common day and checks that `canSharePickup` returns true. Making the function always return false, and separately preventing it from finding a shared day, both caused this test to fail. It protects the positive overlap case.

### Sourdough and banana bread need separate pickups

**Praise, optional.** The fixture uses disjoint days and checks for false. Making the function always return true, and separately ignoring the offered days, both caused this test to fail. It protects the non-overlap case.

## Review decision

No blocking comments for the two stated behaviours. Both tests detect relevant broken behaviour in the checks above.

**Suggestion, optional.** Consider a separate seasonal-expiry case where the next shared day falls after the season ends. The current tests use year-round offers. They also do not verify the calendar's displayed dates or pickup times.
