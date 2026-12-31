# Accountable

Read [docs/spec.md](docs/spec.md) first. It describes the whole product as it works today.

## Working on a change

Each change has a folder at `docs/changes/<branch name>/`. Use the current Git branch name. Within `docs/changes/`, read only the current change's folder.

- `intent.md` describes the problem and the outcome the change should achieve.
- `plan.md` describes how to implement and verify the change.

Keep `docs/spec.md` in sync with product changes. Update [docs/STATUS.md](docs/STATUS.md) when you finish a piece of work.

Follow the coding standards in [docs/STANDARDS.md](docs/STANDARDS.md). See [docs/TECH_STACK.md](docs/TECH_STACK.md) for the stack and [docs/REVIEW.md](docs/REVIEW.md) for the review policy.

This repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`.

## Tests

Run `npm test` from the repository root before finishing changes. It runs backend
pytest tests, Node launcher tests, frontend Vitest tests and Playwright end-to-end
tests in installed Chrome. All suites run even if an earlier suite fails. The
command exits nonzero if any suite fails. Fix failures and rerun the full command.
