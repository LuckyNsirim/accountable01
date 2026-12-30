# Accountable

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Where to find things

- `docs/intent.md`: what we're building
- `docs/TECH_STACK.md`: the stack
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work

## Tests

Run `npm test` from the repository root before finishing changes. It runs backend
pytest tests, Node launcher tests, frontend Vitest tests and Playwright end-to-end
tests in installed Chrome. All suites run even if an earlier suite fails. The
command exits nonzero if any suite fails. Fix failures and rerun the full command.
