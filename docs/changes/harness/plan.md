# Implementation and verification

1. Share a root check runner across full and quick runs. Collect failures so one failed tool does not hide later findings. Limit the formatting command to Prettier and Ruff.
2. Enforce the recommended TypeScript, React Hooks and JSX accessibility rules, a complexity limit of 15 in both languages, and the frontend and backend type checks. Scan Git history, staged changes and current files with Gitleaks.
3. Enforce 80% coverage in each unit suite before Playwright runs. Include untested application files in the frontend and backend totals. Add regression tests for the issues found in the [record workflows](../../spec.md#3-screens-and-workflows) and [API](../../spec.md#7-json-api).
4. Verify formatting is repeatable, inspect a failed quick run, then run `npm run check:quick` and `npm run check`. Confirm the user database remains unchanged. Record results in [STATUS.md](../../STATUS.md).
5. Use Lefthook to format and restage frontend and backend files before running lint, types and staged Gitleaks. Exercise successful and rejected commits in a disposable repository and verify unstaged edits stay out of the index.
6. Register Codex project hooks for pre-tool protection of `.env` and a quick check at Stop. Test the decision payloads, including a second stop after failure, and verify hook discovery.
7. Run one [CI job](../../../.github/workflows/ci.yml) per branch push. Scan full history and the checkout with Gitleaks before setting up Node and uv. Run `npm run check` with the runner's Chrome. Validate the workflow, exercise secret detection and confirm a failed browser test produces an HTML report for upload.
