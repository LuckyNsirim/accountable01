# Accountable status

The Windows working tree implements the five Folio screens in the [product specification](spec.md). **Release remains open.**

## Pipeline keyboard moves in CI on 2026-12-31

In [CI run 53065670454](https://github.com/LuckyNsirim/accountable01/actions/runs/53065670454) on `98bacbe`, the [deal lifecycle test](../e2e/lifecycle.spec.ts) timed out waiting for “Seasonal order” in Lost. The Playwright report showed the last completed move was to Qualified.

Delaying the save notification in Chrome reproduced the failure. The card appeared in Qualified while the rail still showed “Saved locally” from the previous move. The database already held the new stage, but the board was still refreshing. It ignored all four keys for the next move while locked, as required by [SPEC-053](spec.md#spec-053).

The test now focuses the card once. After the card appears in its new column, the test waits for the board to unlock and [keyboard focus to return](spec.md#spec-049). It still checks the rail and verifies the saved stage through the API.

The lifecycle test passed three times with delayed notifications and board refreshes, then five consecutive times at normal speed with retries disabled. On Windows with Node 24.14.1 and Chrome 158.0.8127.108, `npm run check` with `CI=true` passed all 131 tests in the working tree based on `98bacbe`. The local CRM database checksum was unchanged.

## Dark mode review checks on 2026-12-31

Review caught clipping twice. The [MVP review](#phase-6) found clipped chart endpoints. On this branch, all 129 tests passed while a short window hid the save indicator. The screenshot test counted markers and found the status text without checking how much was in view.

The [screenshot test](../e2e/screens.spec.ts) now shares [visibility checks](../e2e/support/visibility.ts) with the short-window tests added in `5183075`. It checks all five rail links, the switch and the status before every capture. On Dashboard it also checks all six revenue markers and labels.

At 1366 × 384 on `c7f9039`, the old assertion passed with only 25% of the status box in view. The new check failed. In a separate Chrome test, the checks rejected a partially clipped chart marker and label and passed when both were fully visible.

On Windows with Chrome 158.0.8127.108, `npm run check` passed all 131 tests in the working tree based on `5183075`. A focused run with fresh samples reproduced all four 1600 × 1000 images byte for byte. The [plan](changes/dark-mode/plan.md) tracks the remaining human walkthrough separately.

## Save status in short windows on 2026-12-31

At `c7f9039`, the 40 px Dark mode switch pushed the save indicator below the viewport in both modes. In Chrome at 1366 × 384, the status text moved from 348.5–364.5 px on `main` to 388.5–404.5 px. Scrolling the page could not reveal it because the rail is fixed. This hid the feedback required by [SPEC-093](spec.md#spec-093) and [SPEC-095](spec.md#spec-095).

The [rail styles](../frontend/src/styles/app.css) now reduce vertical spacing in windows up to 450 px high. At 1366 × 384, all five links fit and the status text sits at 342.5–358.5 px in both modes. At 1366 × 320, only the links scroll. The switch and status stay visible while tabbing through the links.

Both [Chrome regression tests](../e2e/dark-mode.spec.ts) failed before the fix and passed afterward. A separate check with delayed reads and writes confirmed that Loading, Saving and Saved locally stayed visible, including while switching modes during a save. The rail kept its original spacing at 1366 × 768. All four fresh Dashboard and Pipeline captures at 1600 × 1000 matched the images below byte for byte.

On Windows with Chrome 158.0.8127.108, `npm run check` passed all 131 tests (40 pytest, 8 Node, 43 Vitest and 40 Playwright) in the working tree based on `c7f9039`.

## Dark mode on 2026-12-31

The working tree on `dark-mode` at `1a9a58b` adds the [Dark mode switch](spec.md#light-and-dark-modes) and [shared Folio colors](../frontend/src/styles/tokens.css). Light remains the default. The [preference tests](../frontend/src/app/displayMode.test.ts), [shell test](../frontend/src/app/App.test.tsx) and [Chrome workflows](../e2e/dark-mode.spec.ts) cover storage failures, keyboard use, navigation, reloads and rendered colors. The chart now shows zero counts and keeps digits legible on short bars.

On Windows 10 build 19045 with Chrome 158.0.8127.108, Node 24.14.1 and Python 3.12.12, the baseline passed 120 tests. The production build and `npm run check` passed with 129 tests (40 pytest, 8 Node, 43 Vitest and 38 Playwright). Tests used isolated data. The local CRM database checksum was unchanged.

| December 29 sample data at 1600 × 1000 | Light | Dark |
| --- | --- | --- |
| Dashboard | [Light Dashboard](changes/dark-mode/dashboard-light.png) | [Dark Dashboard](changes/dark-mode/dashboard-dark.png) |
| Pipeline | [Light Pipeline](changes/dark-mode/pipeline-light.png) | [Dark Pipeline](changes/dark-mode/pipeline-dark.png) |

The [screenshot run](../e2e/screens.spec.ts) retained all five light viewports. With fresh samples, both light images matched the baseline pixel for pixel before adding the switch. Afterward, only the switch changed. The Folio references use different sample records and taller viewports.

At `65d8a11`, `npm run check` passed all 129 tests on Windows on the first run, including the Chrome test for switching modes and reloading. A separate Playwright run with fresh samples reproduced all four images above byte for byte. Each light image differed from the pre-switch baseline only within the switch and its label.

An automated Chrome walkthrough covered all five sections in both modes at 1366 × 768 and 1600 × 1000. It exercised focus, pointer and keyboard moves, scrolling, chart details, slow loads, empty states, long records, nested dialogs, validation and save results. Only deliberate validation failures logged HTTP 422 responses. With external requests blocked, restarting the services and reopening Chrome with the same profile and origin restored each mode on a direct deal link.

**Open review.** Sampled dark text contrast was at least 5.13:1. The original light Pipeline “Expected” text on New, Proposal, Negotiation and Won headers measured 3.65:1 to 4.27:1. The [plan](changes/dark-mode/plan.md) preserves these light colors. A person still needs to review both modes at both sizes and resolve the contrast finding before release. Offline verification on macOS and Linux remains open.

## Deploy workflow on 2026-12-31

[AGENTS.md](../AGENTS.md) now directs contributors to [improve the harness](IMPROVE.md) after review fixes and before merging.

## Branch CI on 2026-12-31

The [workflow](../.github/workflows/ci.yml) on top of `ad60c20` passed actionlint. The Linux Gitleaks download matched its published checksum. In a disposable checkout, the scans passed on clean files and rejected a synthetic token both in a file and later in history alone. A forced Chrome failure produced `playwright-report/index.html`. The [dark-mode run](#pipeline-keyboard-moves-in-ci-on-2026-12-31) confirmed the hosted job uploaded the report on failure.

A delayed dashboard import reproduced a frontend test timeout. The [test](../frontend/src/app/App.test.tsx) now preloads the module and passes with the same delay, assertions and timeouts.

With `CI=true`, `npm run check` passed all 120 tests (40 pytest, 8 Node, 36 Vitest, 36 Playwright) on Windows with Node 26.15.1, Python 3.12.12 and Chrome 158.0.8127.108. The HTML report survived cleanup and the local database checksum was unchanged.

## Git and Codex hooks on 2026-12-31

The [harness change](changes/harness/plan.md) on top of `587218c` adds [Lefthook](../lefthook.yml) and two [Codex hooks](../.codex/hooks.json). In a disposable Windows checkout, a real commit formatted staged TypeScript and Python and preserved an unstaged line. A second commit failed ESLint, Ruff, TypeScript, ty and staged Gitleaks. Neither ran tests.

Codex CLI 0.180.0 listed both project hooks for review. Direct Stop events ran the real quick check on clean and failing code. A failure returned diagnostics and the second stop passed. [Regression tests](../scripts/codex-hook.test.mjs) verify the single retry and the decisions for patch, shell and MCP inputs without touching a real `.env`.

## Repository checks on 2026-12-31

The [harness change](changes/harness/plan.md) on top of `ef4328c` adds repository checks and coverage gates. The [tracking test](../backend/tests/test_plan.py) now validates all 140 IDs, their labels and the standalone spec's local links. New component tests caught and verified fixes for lost Back focus in tables and stale storage errors after a fast retry. The API tests distinguish omitted PATCH fields from explicit nulls.

On Windows with Node 24.14.1, Python 3.12.12 and Chrome 158.0.8127.108, the quick run passed 40 pytest, 5 launcher and 36 Vitest tests. Coverage reached 94.74% for the backend, 97.62% of launcher lines and 93.27% of frontend lines. The browser suite passed 36 tests, including all five screens at 1366 × 768, 1600 × 1000, 1600 × 1149, 1320 × 800 and 1024 × 768. The production build passed. The user database checksum was unchanged. Cross-platform offline checks and human review remain open.

## Documentation reorganization on 2026-12-31

The product specification now stands alone. The MVP [intent](changes/mvp/intent.md) and [plan](changes/mvp/plan.md) moved into the branch folder layout described in [AGENTS.md](../AGENTS.md). The [review policy](REVIEW.md) now calls out code missing from the specification.

Both the agent instructions and the review policy now point to the [coding standards](STANDARDS.md). Reviewers check each change against them.

All local documentation links resolve and all 140 requirement IDs match the MVP plan. On the second `npm test` run, 97 of 98 tests passed. The [tracking test](../backend/tests/test_plan.py) still expects the previous plan location and two-way links. The [deal lifecycle test](../e2e/lifecycle.spec.ts) timed out on the first run and passed on the second. No code changed.

## Review of 289def0 on 2026-12-31

The review reported five Important findings and no separate nits.

| Finding | Requirements |
| --- | --- |
| Restoring the original follow-up date in an edit can reopen a completed task. | SPEC-063 |
| Tabbing away during a keyboard move leaves the drag active. | SPEC-019, SPEC-049 |
| The UI server's workspace file permissions include the local database. | Data protection |
| Omitting confirmation counts allows deletion of owned history and tasks. | SPEC-003, SPEC-107 |
| Read errors hide storage recovery instructions. | SPEC-099 |

All five findings were reproduced and fixed in the working tree. The server resets completion only when the saved date changes. Tab and Shift+Tab cancel keyboard moves and continue normal focus navigation. Vite limits file access to the frontend and installed dependencies. Contact, deal and activity deletes require matching preview counts, including zeros. Storage errors show the database path and recovery guidance alongside Retry.

On Windows with Chrome 158.0.8127.108, `npm test` passed all 98 tests (39 pytest, 5 launcher, 18 Vitest, 36 Playwright). The production build passed. The [launcher check](../scripts/startup.test.mjs) inspects Vite's resolved file roots without reading the user database. [Deletion tests](../backend/tests/test_reporting.py) verify unconfirmed requests preserve owned records. Browser checks cover [completed activities](../e2e/activities.spec.ts), [keyboard cancellation](../e2e/pipeline.spec.ts) and [storage recovery](../e2e/recovery.spec.ts). Phase 6 remains open.

## Review of c4d7dbd on 2026-12-30

The review reported four Important findings and no separate nits.

| Finding | Requirements |
| --- | --- |
| A stale Proposal editor can reopen a later win when saving Negotiation. | SPEC-051, SPEC-058 |
| Completing an outdated follow-up can remove a rescheduled task from Dashboard. | SPEC-061, SPEC-063 |
| A board refresh during a drag can preview the wrong card or throw on a missing position. | SPEC-052, SPEC-053, SPEC-096 |
| Browser arithmetic and JSON decoding can lose cents in forecasts and aggregate totals. | SPEC-075, SPEC-080 |

All four findings were reproduced and fixed in the working tree. Stage edits and follow-up changes check the original stage or date before writing. A changed board cancels an in-progress move. The browser uses integer arithmetic for forecasts and preserves exact cents when decoding and displaying large totals. The existing per-deal limit is unchanged.

On Windows with Chrome 158.0.8127.108, `npm test` passed all 95 tests (39 pytest, 4 launcher, 17 Vitest, 35 Playwright). [Browser regressions](../e2e/review.spec.ts) cover both stale writes and a refresh during a keyboard move. [Preview tests](../frontend/src/features/pipeline/state.test.ts) cover missing or replaced cards and exact cents beyond the safe integer range. The production build and `git diff --check` passed. Phase 6 release checks remain open.

## Follow-up review of 1ce7d26 on 2026-12-30

All four Important findings were reproduced and fixed in the working tree. The review listed no separate nits.

| Finding | Requirements |
| --- | --- |
| Reordering a stale Negotiation card can reopen a win and remove its revenue. | SPEC-052, SPEC-059 |
| Saving an older contact or organization draft can overwrite newer changes to untouched fields. | SPEC-100 |
| The development proxy permits other local browser origins to read CRM data. | Security |
| Dashboard and timeline completion controls can retry an uncertain write after the recovery read fails. | SPEC-097 |

Pipeline now sends the stage visible when the move began. The [deal service](../backend/deals/service.py) checks it in the write transaction and rejects a mismatch with HTTP 409. The board then refreshes. The [shared editor](../frontend/src/components/FormPanel.tsx) submits only changed fields on edits. Dashboard and timeline controls stay disabled during a refresh and after a failed read until fresh data arrives.

The [UI proxy](../frontend/vite.config.ts) disables cross-origin sharing and preserves the original host and port. The [API](../backend/main.py) accepts only local hosts and rejects mismatched browser origins. Local clients without an Origin header still work.

Six new [Playwright regressions](../e2e/review.spec.ts) failed before the fixes and passed afterward. Three new backend tests cover [stage conflicts](../backend/tests/test_deals.py) and [host and origin checks](../backend/tests/test_safety.py). On Windows with Chrome 158.0.8127.108, `npm test` passed all 90 tests (39 pytest, 4 launcher, 15 Vitest, 32 Playwright). The run used fresh pytest temporary and cache directories under ignored `tmp/`. The production build, Ruff and `git diff --check` passed. Phase 6 release checks remain open.

## Branch review of 1ce7d26 on 2026-12-30

All four Important findings were reproduced and fixed in the working tree. The review listed no separate nits.

| Finding | Requirements |
| --- | --- |
| A lost DELETE response leaves the deleted record and timeline in the cache. | SPEC-097 |
| Saving an activity description can undo a pending completion. | SPEC-063 |
| Saving a stale deal editor can reopen a win and change sales totals. | SPEC-051, SPEC-058 |
| Back can restore the wrong Dashboard link and feed when multiple entries share an owner. | SPEC-023 |

The [four Chrome regression tests](../e2e/review.spec.ts) failed before the fixes and passed afterward. An uncertain deletion now refreshes the affected record and timeline without replaying the write. Activity and deal editors send only changed fields on edits. Back navigation identifies Dashboard links by feed, entry type and ID as well as destination.

On Windows with Chrome 158.0.8127.108, `npm test` passed all 81 tests (36 pytest, 4 launcher, 15 Vitest, 26 Playwright). The run used fresh pytest temporary and cache directories under ignored `tmp/`. The production build and `git diff --check` passed. Phase 6 release checks remain open.

## Follow-up review of d17f51d on 2026-12-30

All four Important findings were reproduced and fixed in the working tree. The review listed no separate nits.

On Windows with Chrome 158.0.8127.108, `npm test` passed all 77 tests (36 pytest, 4 launcher, 15 Vitest, 22 Playwright). The run used fresh pytest temporary and cache directories under ignored `tmp/` because Windows denied access to the defaults. The frontend build and Ruff passed. Phase 6 release checks remain open.

| Finding | Requirements |
| --- | --- |
| Database exceptions can include private CRM values in server logs. | SPEC-120 |
| Back can show cached details after a record is deleted. | SPEC-023, SPEC-092 |
| Scrolling while dragging can shift the drop target away from the pointer. | SPEC-048, SPEC-052 |
| Calendar dates and activity timestamps accept Unix timestamps. | SPEC-100 |

[Backend regression tests](../backend/tests/test_review.py) reproduce a failed write with synthetic private values and check that the API rejects Unix timestamps. SQLAlchemy now hides bound parameters, and the API checks date and timestamp formats before parsing.

[Back navigation](../e2e/recovery.spec.ts) now gives a missing-record response priority over cached details. Confirmed deletions clear cached record data without refetching the open confirmation dialog. [Pipeline](../e2e/gaps.spec.ts) uses viewport pointer coordinates to keep the insertion marker aligned after horizontal and vertical scrolling.

## Branch review on 2026-12-30

All six Important findings against `73ccb6d` were reproduced and fixed in the Windows working tree. The review listed no separate nits.

| Finding | Requirements |
| --- | --- |
| Back navigation discards unsaved drafts without confirmation. | SPEC-039 |
| Edits during a pending save can be lost. | SPEC-095 |
| Converting large cent values through floating-point dollars can change the amount on edit. | SPEC-075, SPEC-080 |
| Clearing a closed deal's actual date silently keeps the old date. | SPEC-020, SPEC-057 |
| A cached deletion preview can authorize deletion during a failed or pending refresh. | SPEC-062 |
| New dated activities can start completed. | SPEC-063 |

[Browser tests](../e2e/recovery.spec.ts) cover keeping and discarding drafts on Back. [Form tests](../frontend/src/components/FormPanel.test.tsx) cover locked fields during saves, exact cents, required actual dates and unavailable deletion previews. The UI sends the confirmed activity, event and unfinished task counts when deleting records with history. [API tests](../backend/tests/test_reporting.py) verify that changed counts require fresh confirmation and that new activities cannot start completed. [Activity tests](../e2e/activities.spec.ts) cover both parent types.

On December 30, `npm test` passed all 70 tests on Windows with installed Chrome (31 pytest, 4 launcher, 15 Vitest, 20 Playwright). The frontend build, Ruff and `git diff --check` passed. The separate Phase 6 release checks remain open.

## Run locally

Use Node.js 26 (24+ supported), npm, uv, Python 3.12 and installed Google Chrome. From the repository root, complete setup once with internet access.

```sh
uv sync --frozen
npm ci
```

In a local Git checkout, `npm ci` installs the pre-commit hook. To reinstall it manually, run `npm exec --offline -- lefthook install`. Use `/hooks` in Codex to review and trust both project hooks before relying on them. The guard also rejects literal `.env` reads in shell commands. It allows `.env.example` and cannot identify every path computed by a program.

- `npm run dev` starts FastAPI on 127.0.0.1 port 8000 and Vite on port 5173. Wait for Ready, then open [Dashboard](http://127.0.0.1:5173/). Press Ctrl+C to stop both. If a port is occupied, free it before retrying.
- `npm run check` runs Prettier, ESLint, Ruff, TypeScript, ty, Gitleaks and `npm test`. Git must be available. Gitleaks scans history, staged changes, tracked files and non-ignored new files. An untracked `.env` stays private. Any failure makes the final exit code nonzero.
- `npm run check:quick` skips only Playwright. `npm run format` applies Prettier and Ruff formatting.
- `npm test` runs pytest, all `scripts/**/*.test.mjs` launcher and hook tests, Vitest and Playwright in installed Chrome. It requires at least 80% backend coverage including branches, 80% each for Node lines, branches and functions, and 80% each for frontend statements, lines, branches and functions. It continues after suite failures and exits nonzero if any suite fails. It starts its own servers with temporary databases and ports. The test runner defaults `UV_CACHE_DIR` to the repository's `.uv-cache/`. Screenshots go to `test-results/review/`.
- `npm run build` type-checks and bundles the frontend. `uv run ruff check backend` checks Python.
- **Stop the app before running `npm run seed`. This permanently replaces all CRM records with fresh samples.** Back up the file first to keep edits.

Storage lives at `data/accountable.sqlite3` relative to the project root. A missing file gets relative-date samples once. An intentionally empty store stays empty. On refusal, preserve the file, check access and restore a compatible backup if necessary. Reset cannot upgrade a database. Keep `CRM_TEST_DIR`, `CRM_DATE`, `UI_PORT` and `API_PORT` unset for normal use.

On Pipeline, click a card or press Enter to open it. Drag to a gap or press Space, use Left and Right for lanes and Up and Down for position, then Space to save or Escape to cancel. After an uncertain save, check the refreshed record before trying again.

## Evidence

Tested 2026-12-29 on Windows 10 build 19045, Node 24.14.1, npm 11.18.0, uv 0.11.6, CPython 3.12.12 and Chrome 158.0.8127.108. One sequential work session based on `d3879252186b6c3d690cdb66181c998dadee5c49`. The uncommitted candidate has SHA-256 `277b738ca8ff2f299204db94e2da50fec9aa27c0b30d915a6c46fd8d8e6ab058` over 112 sorted implementation paths, each followed by a NUL byte and its contents. This includes manifests, locks, scripts, tests, .gitignore and both application trees. Documentation and generated output are excluded.

The 2026-12-29 Windows run of `npm test` exited 0 with 30 pytest cases, 4 process checks, 12 Vitest cases and 19 Playwright tests passing. A separate run with a temporary failing pytest case exited 1 after all three later suites passed. The temporary case was removed.

A separate seeded sentinel file supplied through the parent environment had the same hash before and after the suite. No default database was created. `npm run build`, Ruff, Prettier and `git diff --check` passed. Logs and captures are local, ignored outputs. Dependency setup used project-local caches because the default caches were inaccessible here.

| Phase | Verified / active | Open SPEC numbers |
| --- | ---: | --- |
| 1 | 15 / 15 | None |
| 2 | 9 / 10 | 018 |
| 3 | 24 / 24 | None |
| 4 | 13 / 14 | 048 |
| 5 | 62 / 64 | 019, 138 |
| 6 | 2 / 13 | 006, 119, 129, 007, 009, 016, 017, 135, 010, 127, 136 |

The linked test files identify cases by SPEC number or workflow. The [tracking check](../backend/tests/test_plan.py) validates all 140 requirement anchors. Implemented rows need additional evidence. Blocked rows need an external platform or human review.

### Phase 1

1A–1F cover [startup](../scripts/dev.mjs), [test supervision](../scripts/test.mjs), [configuration](../backend/config.py) and [storage](../backend/database/). [Launcher tests](../scripts/startup.test.mjs) exercise both busy ports, the root dev command, shutdown, another working directory and a restart after deleting all records. [Storage](../backend/tests/test_storage.py), [safety](../backend/tests/test_safety.py), [seed](../backend/tests/test_seed.py) and [contracts](../backend/tests/test_contracts.py) check schema, relationships, failure rollback, inaccessible and incompatible files. The versioned constraint and schema comparison refuse unrecognized files. [Folio](../e2e/folio.spec.ts) also exercises root reset on isolated storage.

### Phase 2

2A–2G cover the [shell](../frontend/src/app/), [components](../frontend/src/components/), [organizations](../backend/organizations/) and [contacts](../backend/contacts/). [Directory tests](../backend/tests/test_directory.py), [tables](../frontend/src/components/DataTable.test.tsx), [forms](../frontend/src/components/FormPanel.test.tsx), [directory walkthrough](../e2e/directory.spec.ts) and [organization CRUD](../e2e/lifecycle.spec.ts) check the shared “independant” fallback, reassignment, hidden creates, retained drafts and blocked deletes. Finish inspecting accessible names and focus rings across controls.

### Phase 3

3A–3F cover [deal rules and service](../backend/deals/) and the [editor](../frontend/src/features/deals/). [Deal tests](../backend/tests/test_deals.py) enumerate all stage pairs and inject a failure before event insertion. [Contracts](../backend/tests/test_contracts.py) cover invalid links, closed blockers, loss and reopening. [Nested contact](../e2e/deals.spec.ts) and [editor matrix](../e2e/editor.spec.ts) check shared drafts and allowed targets. [Table sorting](../frontend/src/features/deals/DealTable.test.tsx) checks dates, cents, both directions of stage order, ties and clearing filters. [Related records](../e2e/relations.spec.ts) checks contact and deal prefills, editing, searching, sorting and deleting from linked tables.

### Phase 4

4A–4E cover [board queries](../backend/pipeline/) and [input, preview and persistence](../frontend/src/features/pipeline/). [Board API](../backend/tests/test_pipeline.py), [gaps](../frontend/src/features/pipeline/input.test.ts), [preview](../frontend/src/features/pipeline/state.test.ts), [pointer and keyboard](../e2e/pipeline.spec.ts), [empty target](../e2e/gaps.spec.ts) and [recovery](../e2e/recovery.spec.ts) exercise order, cancellation, pending locks, rollback, an uncertain response and read-only retry. The empty-target test supplies an empty Lost lane for one read and sends the move to the real service. Check edge scrolling in a longer board by hand.

### Phase 5

5A–5K cover [activities](../backend/activities/), [Dashboard](../backend/dashboard/) and [frontend features](../frontend/src/features/). [Reporting](../backend/tests/test_reporting.py), [clock](../backend/tests/test_clock.py), [resume](../frontend/src/app/navigation.test.tsx), [charts and groups](../frontend/src/features/dashboard/Dashboard.test.tsx), [activities](../e2e/activities.spec.ts) and [lifecycle](../e2e/lifecycle.spec.ts) cover task and history ordering, current sales, month correction and reopening. [Folio](../e2e/folio.spec.ts) separates the fixed 15-card scenario from rolling samples. The move preserves $328,000 open and raises expected revenue from $88,500 to $95,700. The $10,000 override case raises it by $2,500. Both check order after a process restart.

Package review traced Pipeline through the Deals client to the deal service and one stage event. Dashboard task completion calls Activities. Both screens reuse Deals forecasts on one connection per request. The shell composes related tables and timelines. Record writes do not depend on the screen query packages. Some reads and tests still live in shared components or integration tests. [Related records](../e2e/relations.spec.ts) verifies renamed records on Dashboard and Pipeline, chronological activity insertion, date labels, scoped deletion and an older win outside the reporting period. [Navigation and recovery](../e2e/recovery.spec.ts) verifies a missing record, keyboard entry, focus return and Back to a scrolled card. Further review covers feature ownership and the full modal tab order.

### Phase 6

6A–6E remain open. The initial [screenshot run](../e2e/screens.spec.ts) covered all five routes at 1366 × 768, 1600 × 1000, 1320 × 800 and 1024 × 768. Visual inspection found clipped chart endpoints and wrapping action labels. The line and bars now share month centers, and actions stay on one line. The browser checks block non-loopback page requests. The restart scenario also reports offline browser status. These checks do not establish host-level network isolation.

| Intent | Evidence and outstanding review |
| --- | --- |
| 1 | Fresh samples, Dashboard, readiness and restart on Windows. Repeat cold start with external networking disabled on each OS. |
| 2–3 | Directory, editor, nested creation, relationship checks and reset. Related-table creation, edits and cleanup are also covered. |
| 4, 8–9 | Folio, lifecycle, editor, gaps and recovery checks. Review edge scrolling and keyboard focus manually. |
| 5–6 | Both activity owners, dashboard completion, timeline reopening, reporting and clock checks. An older win was retained on the board and excluded from all six months. |
| 7 | Compared [Dashboard](mockups/folio-dashboard.png) at 1600 ? 1149 and [Pipeline](mockups/folio-pipeline.png) at 1600 ? 1100 in Chrome with Playwright. Adjusted tall feeds, sales chart fill and labels, stage counts, Add deal placement and late cards. The app retains live records, cross-year dates and the Sales data table. Full contrast and long-content review remain open. |
| 10 | A person must repeat the complete daily journey in Chrome with console inspection. No human sign-off recorded. |

Release requires Windows, macOS and Linux reports for the same revision after one online setup, with external traffic disabled and loopback available. Repeat dev, edit, stop, restart, reset and test isolation, then record OS, Chrome, viewport, outcomes and issues. This workspace provided Windows only. The course README and mockups are unchanged.
