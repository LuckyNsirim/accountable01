# Implementation and verification

1. Share a root check runner across full and quick runs. Collect failures so one failed tool does not hide later findings. Limit the formatting command to Prettier and Ruff.
2. Enforce the recommended TypeScript, React Hooks and JSX accessibility rules, a complexity limit of 15 in both languages, and the frontend and backend type checks. Scan Git history, staged changes and current files with Gitleaks.
3. Enforce 80% coverage in each unit suite before Playwright runs. Include untested application files in the frontend and backend totals. Add regression tests for the issues found in the [record workflows](../../spec.md#3-screens-and-workflows) and [API](../../spec.md#7-json-api).
4. Verify formatting is repeatable, inspect a failed quick run, then run `npm run check:quick` and `npm run check`. Confirm the user database remains unchanged. Record results in [STATUS.md](../../STATUS.md).
