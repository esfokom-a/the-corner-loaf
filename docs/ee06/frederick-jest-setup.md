# EE06 Testing Write-up — Frederick Ansah

> Historical EE06 results reflect the branch at the time of testing. See the [current checks](../../README.md#unit-tests) for how to rerun the suite.

## Evidence from the Jest setup

I successfully configured Jest to run TypeScript tests in the Corner Loaf project. Both test suites passed, confirming that Jest is working locally and that the initial preorder contact validation test behaves as expected.

### What I checked

I installed Jest, ts-jest, jest-environment-jsdom, and @types/jest. I configured Jest to support TypeScript, ES modules, and JSDOM as the test environment.

I created two test suites. The first checks that Jest can run a TypeScript test. The second tests the `readContact()` function from `preorder-validation.ts`.

For the contact validation test, I created a form containing a customer's name with extra spaces and a Ghanaian phone number. I checked that the function trims the customer's name and formats `024 123 4567` as `+233241234567`.

I updated the test script in `package.json` to run Jest with coverage using `jest --coverage`. I then ran `npm.cmd test` locally.

Both test suites passed, with two tests passing and no failed tests. The coverage report showed 19.71% statement coverage, 2.5% branch coverage, 18.18% function coverage, and 21.53% line coverage.

I also added `coverage/` to `.gitignore` to prevent generated coverage reports from being committed. Finally, I added a `unit-tests` job to the GitHub Actions workflow to run Jest alongside the existing linting and accessibility checks.

### What would change my mind

I would change my verdict if the Jest tests failed in GitHub Actions or if additional tests revealed that `readContact()` does not handle other valid or invalid customer inputs correctly. I would also investigate any issues caused by the Jest configuration that affected the existing project checks. The current tests confirm that the setup works locally, but they do not cover all the possible behaviours of the preorder contact validation function.