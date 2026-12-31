# Accountable

Read [docs/spec.md](docs/spec.md) first. It describes the whole product as it works today.

## Working on a change

Each change has a folder at `docs/changes/<branch name>/`. Use the current Git branch name. Within `docs/changes/`, read only the current change's folder.

- `intent.md` describes the problem and the outcome the change should achieve.
- `plan.md` describes how to implement and verify the change.

Keep `docs/spec.md` in sync with product changes. Update [docs/STATUS.md](docs/STATUS.md) when you finish a piece of work.

Follow the coding standards in [docs/STANDARDS.md](docs/STANDARDS.md). See [docs/TECH_STACK.md](docs/TECH_STACK.md) for the stack and [docs/REVIEW.md](docs/REVIEW.md) for the review policy.

At Deploy, after the review fixes and before the merge, follow [docs/IMPROVE.md](docs/IMPROVE.md).

This repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`.

## Checks

Run `npm run check` from the repository root before finishing changes. It checks
formatting, lint and complexity (maximum 15), types and secrets, then runs
`npm test`. The unit suites (pytest, Node and Vitest) each enforce
80% coverage. Playwright runs the end-to-end tests in installed Chrome.
All checks run even after failures. Fix failures and rerun the full command.

Use `npm run check:quick` during development to skip only Playwright.
Use `npm run format` to apply Prettier and Ruff formatting.

Lefthook formats staged files and checks lint, types and staged secrets before
a commit. Codex's Stop hook returns quick-check failures once per turn. Fix
them and rerun the checks. Leave `.env` untouched.
