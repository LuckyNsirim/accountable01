# Accountable MVP implementation plan

## Files that change

The [intent](intent.md#success-criteria) defines acceptance, the [specification](spec.md) defines behavior and the [stack](TECH_STACK.md) fixes the runtime and test tools. The paths below are proposed for implementation. This planning change adds only this document and updates [STATUS.md](STATUS.md).

| Path | Planned change |
| --- | --- |
| `package.json`, `package-lock.json`, `frontend/package.json`, `pyproject.toml`, `uv.lock` | Define the npm workspace, root commands and pinned dependencies for Node 26, React, TypeScript, Vite and Python 3.12 with uv. |
| `scripts/`, `.gitignore` | Coordinate startup, shutdown, test runs and explicit reset across platforms. Exclude local databases, temporary files and test output. |
| `backend/main.py`, `backend/api/` | Mount FastAPI routes under `/api`. Define request validation, response models and consistent errors for [all endpoints](spec.md#7-json-api). |
| `backend/storage/`, `backend/seed.py` | Own the SQLite path, schema version, SQLAlchemy Core tables, constraints, indexes, transactions, queries and sample generator. Generate `data/accountable.sqlite3` locally. |
| `backend/services/` | Share relationship and deletion checks, deal moves and ordering, activity history, local calendar rules, forecasts and screen summaries. |
| `frontend/index.html`, `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/src/main.tsx` | Configure the app entry point, loopback server and relative API proxy. |
| `frontend/src/app/`, `frontend/src/api/`, `frontend/src/components/` | Provide the Folio shell, routing, typed requests, refresh and recovery logic, shared tables, editors, confirmation panels, timelines and summary tiles. |
| `frontend/src/styles/`, `frontend/src/assets/` | Implement Folio typography, layout, colors, focus and responsive rules. Bundle fonts, icons, brand mark and applicable licenses locally. |
| `frontend/src/features/` | Group Organizations, Contacts, Deals, activities, Pipeline and Dashboard by feature. Share one deal editor across entry points. |
| `backend/tests/`, `frontend/src/**/*.test.ts(x)`, `playwright.config.ts`, `e2e/` | Add pytest, Vitest and Playwright Test coverage, isolated fixtures, a controllable clock and automatic service management. |
| `docs/STATUS.md` | Maintain phase progress, prerequisites, setup, commands, storage and reset guidance, and release evidence. |

Keep the course README and the [Folio Dashboard](mockups/folio-dashboard.html) and [Pipeline](mockups/folio-pipeline.html) references unchanged. Use the mockups for visual comparison and a fixed test case. Generate live figures from saved records.

## Order of work

Add the corresponding tests from **Proof** in each phase. Run earlier checks again as features connect. Record results and unresolved issues in STATUS before moving on.

**Tracking during implementation.** Each phase owns the requirements in its table. Start work in the earliest phase that needs the behavior. The listed phase is responsible for verifying the complete requirement, including work started earlier. Select an ID to read its full scope in the [specification](spec.md). The check names the primary proof. Use the [test suites](#proof) and additional checks wherever a requirement spans layers.

1. Change **Planned** to **In progress** when work starts. Include the ID in the implementation task and test names or manual checklist. Link the changed files or revision in Evidence.
2. Mark **Blocked** with the reason and next action when needed. Use **Implemented** while verification is outstanding. Mark **Verified** only after every clause passes. Link the exact tests and passing run or dated review in [STATUS](STATUS.md), including the tested revision. Reopen a row when behavior changes or a regression appears.
3. At each phase exit, compare IDs in both documents. Every active spec ID must have exactly one tracking row, a working return link, a phase and a check. Review unnumbered text for new obligations. Give independently deliverable additions new unused IDs, preserve existing IDs when moving text and retain retired IDs with the reason. Split a row if its clauses need separate statuses.
4. Report verified versus active rows per phase in STATUS and list any outstanding IDs. A phase stays open until its active rows are verified. Release also requires the ten intent criteria and manual review.

### Phase 1 — Local startup and safe storage

1. Set up the workspaces, one-time online installation, local assets and root commands. Bind both services to loopback, wait for readiness, print the URL and database path, and stop both services on failure or exit.
2. Create the five tables from [section 5](spec.md#5-data-model-and-integrity) with enforced relationships and unique stage positions. Use SQLAlchemy Core throughout. Initialize schema, version and sample data in one transaction only for a new database.
3. Generate linked samples relative to the start date across all statuses, stages, months, activity types and task groups. Validate histories and positions before committing a reset. Require a separate temporary database for tests.

**Exit check.** A fresh start seeds once. Restart preserves edits and intentional emptiness. A failed reset preserves the original data. The test runner starts and stops its own services.

| Spec | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- |
| <a id="track-spec-077"></a>[SPEC-077](spec.md#spec-077) | Integration | Inspect all five schemas and exercise constraints | Planned | — |
| <a id="track-spec-085"></a>[SPEC-085](spec.md#spec-085) | Review | Review workspace, local bundles, proxy and bind addresses | Planned | — |
| <a id="track-spec-086"></a>[SPEC-086](spec.md#spec-086) | Review | Review uv layout, Python runtime and Core-only persistence | Planned | — |
| <a id="track-spec-099"></a>[SPEC-099](spec.md#spec-099) | Integration | Preserve inaccessible files and report recovery steps | Planned | — |
| <a id="track-spec-115"></a>[SPEC-115](spec.md#spec-115) | Integration | Start both services and preserve empty database | Planned | — |
| <a id="track-spec-116"></a>[SPEC-116](spec.md#spec-116) | Integration | Reset samples atomically | Planned | — |
| <a id="track-spec-117"></a>[SPEC-117](spec.md#spec-117) | Integration | Propagate suite failure and manage test services | Planned | — |
| <a id="track-spec-118"></a>[SPEC-118](spec.md#spec-118) | Integration | Validate relative samples, stage histories and task variety | Planned | — |
| <a id="track-spec-120"></a>[SPEC-120](spec.md#spec-120) | Integration | Launch from another directory and check path and logs | Planned | — |
| <a id="track-spec-121"></a>[SPEC-121](spec.md#spec-121) | Integration | Test new, empty and incompatible files | Planned | — |
| <a id="track-spec-122"></a>[SPEC-122](spec.md#spec-122) | Integration | Test busy ports, readiness and shutdown | Planned | — |
| <a id="track-spec-123"></a>[SPEC-123](spec.md#spec-123) | Integration | Check reset warning, validation and rollback | Planned | — |
| <a id="track-spec-124"></a>[SPEC-124](spec.md#spec-124) | Integration | Refuse user database and verify sentinel survives suite | Planned | — |
| <a id="track-spec-128"></a>[SPEC-128](spec.md#spec-128) | Review | Check suite tools, installed Chrome and isolation | Planned | — |

### Phase 2 — Folio navigation, organizations and contacts

1. Build the five routes, Dashboard landing page, direct Pipeline link, rail, focus handling and local save indicator. Establish loading, empty, error and retry states.
2. Implement organization and contact endpoints, linked detail pages and shared TanStack Table controls. Persist search, sort and status in the URL. Restore focus and scroll on return.
3. Add side-panel forms, validation, discard confirmation and deletion impact with counts and links. Resolve a missing company to the shared “independant” organization. Recheck dependencies at write time.

**Exit check.** Create a lead without a company, find it by status, reassign it and follow its organization link. A blocked delete explains how to resolve the links. Refresh and Back preserve list state.

| Spec | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- |
| <a id="track-spec-011"></a>[SPEC-011](spec.md#spec-011) | Review | Inspect shell spacing, rail, panels and save indicator | Planned | — |
| <a id="track-spec-012"></a>[SPEC-012](spec.md#spec-012) | Review | Inspect local fonts, icons and type sizes | Planned | — |
| <a id="track-spec-018"></a>[SPEC-018](spec.md#spec-018) | Vitest | Check semantic controls, names, sort state and focus rings | Planned | — |
| <a id="track-spec-022"></a>[SPEC-022](spec.md#spec-022) | E2E | Open all five routes and detail links directly | Planned | — |
| <a id="track-spec-034"></a>[SPEC-034](spec.md#spec-034) | E2E | Check organization fields and linked tables | Planned | — |
| <a id="track-spec-039"></a>[SPEC-039](spec.md#spec-039) | Vitest | Check panel controls, discard, retained drafts and hidden creates | Planned | — |
| <a id="track-spec-040"></a>[SPEC-040](spec.md#spec-040) | E2E | Check organization form and related tables | Planned | — |
| <a id="track-spec-041"></a>[SPEC-041](spec.md#spec-041) | E2E | Check default Lead and fallback explanation | Planned | — |
| <a id="track-spec-069"></a>[SPEC-069](spec.md#spec-069) | pytest unit | Reject blank required text and invalid email or website | Planned | — |
| <a id="track-spec-070"></a>[SPEC-070](spec.md#spec-070) | pytest unit | Validate organization fields | Planned | — |
| <a id="track-spec-076"></a>[SPEC-076](spec.md#spec-076) | Integration | Check generated IDs, nulls and plain-text round trip | Planned | — |
| <a id="track-spec-093"></a>[SPEC-093](spec.md#spec-093) | Vitest | Fail initial read and retry without fabricated zero values | Planned | — |
| <a id="track-spec-095"></a>[SPEC-095](spec.md#spec-095) | Vitest | Prevent duplicates and delay saved indicator until commit | Planned | — |
| <a id="track-spec-100"></a>[SPEC-100](spec.md#spec-100) | Integration | Check wire types, envelopes and omitted versus null fields | Planned | — |

### Phase 3 — Deals and the transaction behind every move

1. Implement deal creation, detail, list and related tables. Filter main contacts by company and preserve the deal draft while adding a contact. Validate both sides of reassignment. Show Late against the shared local date.
2. Implement the [lifecycle](spec.md#deal-lifecycle) in one backend operation. Validate the stored source, proposed edits and destination together. Remove the moving card before calculating its insertion index. Renumber affected lanes safely, update closure fields and probability, and append one event per stage change in the same transaction.
3. Connect the editor, deletion cleanup and Pipeline read endpoint. Derive allowed moves, card order, lane totals and open summary from a consistent snapshot. Reuse the same calculations for Dashboard.

**Exit check.** Both valid and invalid edits pass the transition matrix tests. A forced failure during a move leaves the original order, fields, totals and history intact. Deleting a deal closes the gap in its lane.

| Spec | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- |
| <a id="track-spec-001"></a>[SPEC-001](spec.md#spec-001) | pytest unit | Check all six defaults and reject closed overrides | Planned | — |
| <a id="track-spec-005"></a>[SPEC-005](spec.md#spec-005) | E2E | Assign “independant” and require a matching deal contact | Planned | — |
| <a id="track-spec-033"></a>[SPEC-033](spec.md#spec-033) | E2E | Exercise search, sort, CRUD and prefills on every related list | Planned | — |
| <a id="track-spec-037"></a>[SPEC-037](spec.md#spec-037) | E2E | Check status filters, fallback, reassignment and late rows | Planned | — |
| <a id="track-spec-038"></a>[SPEC-038](spec.md#spec-038) | Vitest | Verify default sorts, ties, blanks and clearing filters | Planned | — |
| <a id="track-spec-042"></a>[SPEC-042](spec.md#spec-042) | E2E | Change company and add a matching contact inside a deal draft | Planned | — |
| <a id="track-spec-050"></a>[SPEC-050](spec.md#spec-050) | pytest unit | Enumerate every stage pair including each Lost return stage | Planned | — |
| <a id="track-spec-054"></a>[SPEC-054](spec.md#spec-054) | pytest unit | Create New at 5% without history | Planned | — |
| <a id="track-spec-055"></a>[SPEC-055](spec.md#spec-055) | pytest unit | Preserve expected date and capture source on loss | Planned | — |
| <a id="track-spec-059"></a>[SPEC-059](spec.md#spec-059) | Integration | Preserve all fields and events on reorder and no-op | Planned | — |
| <a id="track-spec-064"></a>[SPEC-064](spec.md#spec-064) | Integration | Block company deletion including closed links | Planned | — |
| <a id="track-spec-071"></a>[SPEC-071](spec.md#spec-071) | Integration | Check contact defaults, membership and blocked reassignment | Planned | — |
| <a id="track-spec-072"></a>[SPEC-072](spec.md#spec-072) | pytest unit | Validate deal links, amounts, dates, percentages and position | Planned | — |
| <a id="track-spec-074"></a>[SPEC-074](spec.md#spec-074) | Integration | Verify system-only transition fields | Planned | — |
| <a id="track-spec-078"></a>[SPEC-078](spec.md#spec-078) | Integration | Enforce foreign keys and atomic fallback reuse or recreation | Planned | — |
| <a id="track-spec-079"></a>[SPEC-079](spec.md#spec-079) | Integration | Verify indexes and collision-free lane renumbering | Planned | — |
| <a id="track-spec-080"></a>[SPEC-080](spec.md#spec-080) | pytest unit | Round two ten-cent New deals to two expected cents | Planned | — |
| <a id="track-spec-081"></a>[SPEC-081](spec.md#spec-081) | pytest unit | Verify closed lane amounts and open-only summary | Planned | — |
| <a id="track-spec-088"></a>[SPEC-088](spec.md#spec-088) | Integration | Validate entire edit against stored state before writes | Planned | — |
| <a id="track-spec-089"></a>[SPEC-089](spec.md#spec-089) | pytest unit | Check post-removal index bounds and B to slot 2 | Planned | — |
| <a id="track-spec-090"></a>[SPEC-090](spec.md#spec-090) | Integration | Preserve neighbor order and append unpositioned moves | Planned | — |
| <a id="track-spec-091"></a>[SPEC-091](spec.md#spec-091) | Integration | Inject a failure and verify full rollback | Planned | — |
| <a id="track-spec-101"></a>[SPEC-101](spec.md#spec-101) | Integration | Reject client writes to server-owned fields | Planned | — |
| <a id="track-spec-112"></a>[SPEC-112](spec.md#spec-112) | Integration | Replay slot 1 success and invalid Proposal to Won conflict | Planned | — |

### Phase 4 — Pipeline and daily sales workflow

1. Build all six Folio lanes with sticky headers, summary tiles, late cards, empty drop areas and Add deal in New. Link cards to deal details.
2. Use dnd-kit for pointer and keyboard moves, insertion markers, edge scrolling, cancellation and announcements. Preview valid drops and totals immediately. Prevent overlapping saves and reconcile with committed data.
3. Refresh affected lists, details and summaries. Restore the saved board on rejection. When a response is lost, read the saved state before permitting another attempt.

**Exit check.** Complete the Folio reference move below, refresh and restart offline. The exact slot, override behavior, column totals and Deals row agree with storage. Verify one saved event in the storage integration test.

| Spec | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- |
| <a id="track-spec-015"></a>[SPEC-015](spec.md#spec-015) | Review | Check lane dimensions, gutters, headers and cards | Planned | — |
| <a id="track-spec-019"></a>[SPEC-019](spec.md#spec-019) | E2E | Check tab order, modal focus, Escape and focus return | Planned | — |
| <a id="track-spec-020"></a>[SPEC-020](spec.md#spec-020) | E2E | Check first error focus, move announcements and status cues | Planned | — |
| <a id="track-spec-023"></a>[SPEC-023](spec.md#spec-023) | E2E | Restore URL, focus and scroll on Back and handle missing records | Planned | — |
| <a id="track-spec-045"></a>[SPEC-045](spec.md#spec-045) | E2E | Reconcile six headers and open totals while scrolling | Planned | — |
| <a id="track-spec-046"></a>[SPEC-046](spec.md#spec-046) | E2E | Create via both paths and compare card fields | Planned | — |
| <a id="track-spec-047"></a>[SPEC-047](spec.md#spec-047) | Review | Inspect late badges, empty targets and older closed cards | Planned | — |
| <a id="track-spec-048"></a>[SPEC-048](spec.md#spec-048) | E2E | Drag across midpoints and edges, cancel outside or with Escape | Planned | — |
| <a id="track-spec-049"></a>[SPEC-049](spec.md#spec-049) | E2E | Pick up, navigate, drop, cancel and open by keyboard | Planned | — |
| <a id="track-spec-051"></a>[SPEC-051](spec.md#spec-051) | E2E | Compare editor and board overrides, dates and immutable events | Planned | — |
| <a id="track-spec-052"></a>[SPEC-052](spec.md#spec-052) | E2E | Insert before, between, below and into empty lanes | Planned | — |
| <a id="track-spec-053"></a>[SPEC-053](spec.md#spec-053) | E2E | Check immediate totals, pending lock and rollback | Planned | — |
| <a id="track-spec-096"></a>[SPEC-096](spec.md#spec-096) | E2E | Restore board or draft with actionable errors | Planned | — |
| <a id="track-spec-097"></a>[SPEC-097](spec.md#spec-097) | E2E | Drop response and reread before retrying | Planned | — |
| <a id="track-spec-108"></a>[SPEC-108](spec.md#spec-108) | Integration | Validate ordered Pipeline response and legal destinations | Planned | — |
| <a id="track-spec-132"></a>[SPEC-132](spec.md#spec-132) | E2E | Run editor, API and board matrix with rollback and reorder | Planned | — |

### Phase 5 — Timelines, follow-ups and Dashboard

1. Add manual activity forms for both parent types. Merge immutable moves into deal history and recent activity. Derive tasks from unfinished dated activities and allow completion and reopening.
2. Build the Dashboard response and Folio grid. Use Recharts for six aligned months of revenue and deal counts, with accessible values. Show four current bands labeled “Open value by stage”, grouped follow-ups and the ten latest entries.
3. Refresh all affected views after writes and at local date rollover. Reconcile chart months, totals, task groups and links after corrections, reopening and deletion.

**Exit check.** Repeat the daily move through Dashboard and verify identical wording in both feeds. Correct a win into another month, then reopen it. Both the count and revenue move and then disappear while history remains.

| Spec | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- |
| <a id="track-spec-002"></a>[SPEC-002](spec.md#spec-002) | E2E | Correct a win then reopen and reconcile dates, history and totals | Planned | — |
| <a id="track-spec-003"></a>[SPEC-003](spec.md#spec-003) | E2E | Block linked deletes and confirm scoped cleanup | Planned | — |
| <a id="track-spec-004"></a>[SPEC-004](spec.md#spec-004) | Vitest | Verify the exact stage label and current values | Planned | — |
| <a id="track-spec-013"></a>[SPEC-013](spec.md#spec-013) | Vitest | Compare tile proportions, order and values on both routes | Planned | — |
| <a id="track-spec-014"></a>[SPEC-014](spec.md#spec-014) | Review | Check Dashboard grid and scrolling headers | Planned | — |
| <a id="track-spec-021"></a>[SPEC-021](spec.md#spec-021) | E2E | Verify chart table, keyboard details and reduced motion | Planned | — |
| <a id="track-spec-024"></a>[SPEC-024](spec.md#spec-024) | Review | Check laptop visibility and one-click Pipeline access | Planned | — |
| <a id="track-spec-025"></a>[SPEC-025](spec.md#spec-025) | E2E | Match summary and link to Pipeline | Planned | — |
| <a id="track-spec-026"></a>[SPEC-026](spec.md#spec-026) | Vitest | Verify aligned six-month line and bars with exact details | Planned | — |
| <a id="track-spec-027"></a>[SPEC-027](spec.md#spec-027) | Vitest | Check four stage widths and zero labels | Planned | — |
| <a id="track-spec-028"></a>[SPEC-028](spec.md#spec-028) | E2E | Group all pending tasks by date and complete from Dashboard | Planned | — |
| <a id="track-spec-029"></a>[SPEC-029](spec.md#spec-029) | E2E | Limit merged recent feed to ten with working owner links | Planned | — |
| <a id="track-spec-030"></a>[SPEC-030](spec.md#spec-030) | pytest unit | Recalculate current wins after edits, deletes and reopenings | Planned | — |
| <a id="track-spec-031"></a>[SPEC-031](spec.md#spec-031) | Vitest | Check year boundaries, zero axes, bars and empty tracks | Planned | — |
| <a id="track-spec-032"></a>[SPEC-032](spec.md#spec-032) | Vitest | Check counts, hidden groups, dates and identical move text | Planned | — |
| <a id="track-spec-035"></a>[SPEC-035](spec.md#spec-035) | E2E | Check contact fields, main deals and timeline | Planned | — |
| <a id="track-spec-036"></a>[SPEC-036](spec.md#spec-036) | E2E | Check deal links, forecast, actions and history | Planned | — |
| <a id="track-spec-043"></a>[SPEC-043](spec.md#spec-043) | E2E | Check fixed activity owner and chronological insertion | Planned | — |
| <a id="track-spec-044"></a>[SPEC-044](spec.md#spec-044) | E2E | Check detail actions, legal moves and reassignment links | Planned | — |
| <a id="track-spec-056"></a>[SPEC-056](spec.md#spec-056) | Integration | Reconcile Negotiation to Won at full value | Planned | — |
| <a id="track-spec-057"></a>[SPEC-057](spec.md#spec-057) | Integration | Correct closed value and date without retiming history | Planned | — |
| <a id="track-spec-058"></a>[SPEC-058](spec.md#spec-058) | Integration | Reopen to saved stage and reverse only a current win | Planned | — |
| <a id="track-spec-060"></a>[SPEC-060](spec.md#spec-060) | E2E | Edit and delete each activity type on both owners | Planned | — |
| <a id="track-spec-061"></a>[SPEC-061](spec.md#spec-061) | E2E | Complete and reopen tasks and keep them on closure | Planned | — |
| <a id="track-spec-062"></a>[SPEC-062](spec.md#spec-062) | E2E | Verify named confirmation, counts, links and cancellation | Planned | — |
| <a id="track-spec-063"></a>[SPEC-063](spec.md#spec-063) | pytest unit | Test completion reset, rescheduling and task uniqueness | Planned | — |
| <a id="track-spec-065"></a>[SPEC-065](spec.md#spec-065) | Integration | Protect main contacts and remove eligible owned activities | Planned | — |
| <a id="track-spec-066"></a>[SPEC-066](spec.md#spec-066) | Integration | Delete deal, compact lane and recalculate totals | Planned | — |
| <a id="track-spec-067"></a>[SPEC-067](spec.md#spec-067) | Integration | Remove only selected activity and task | Planned | — |
| <a id="track-spec-068"></a>[SPEC-068](spec.md#spec-068) | Integration | Deny standalone event deletion | Planned | — |
| <a id="track-spec-073"></a>[SPEC-073](spec.md#spec-073) | pytest unit | Require one activity parent and valid completion state | Planned | — |
| <a id="track-spec-075"></a>[SPEC-075](spec.md#spec-075) | E2E | Check per-deal cents and local rollover at midnight and resume | Planned | — |
| <a id="track-spec-082"></a>[SPEC-082](spec.md#spec-082) | pytest unit | Check local date and UTC conversion across a month boundary | Planned | — |
| <a id="track-spec-083"></a>[SPEC-083](spec.md#spec-083) | pytest unit | Check position, timeline and task tie breaks | Planned | — |
| <a id="track-spec-084"></a>[SPEC-084](spec.md#spec-084) | Integration | Derive summaries, lateness and tasks after mutations | Planned | — |
| <a id="track-spec-087"></a>[SPEC-087](spec.md#spec-087) | Review | Review all six ownership boundaries and shared components | Planned | — |
| <a id="track-spec-092"></a>[SPEC-092](spec.md#spec-092) | E2E | Refresh all affected routes after moves, edits and renames | Planned | — |
| <a id="track-spec-094"></a>[SPEC-094](spec.md#spec-094) | E2E | Check empty lists, feeds, six months and six lanes | Planned | — |
| <a id="track-spec-098"></a>[SPEC-098](spec.md#spec-098) | E2E | Fail refresh after commit and retry only the read | Planned | — |
| <a id="track-spec-102"></a>[SPEC-102](spec.md#spec-102) | Integration | Check all collections, filters, related names and counts | Planned | — |
| <a id="track-spec-103"></a>[SPEC-103](spec.md#spec-103) | Integration | Verify 201, fallback assignment and New-only creation | Planned | — |
| <a id="track-spec-104"></a>[SPEC-104](spec.md#spec-104) | Integration | Verify individual reads and linked IDs | Planned | — |
| <a id="track-spec-105"></a>[SPEC-105](spec.md#spec-105) | Integration | Check partial updates, combined moves and fixed owners | Planned | — |
| <a id="track-spec-106"></a>[SPEC-106](spec.md#spec-106) | Integration | Verify impact counts, routes and blockers | Planned | — |
| <a id="track-spec-107"></a>[SPEC-107](spec.md#spec-107) | Integration | Check 204 and stale confirmation conflict with updated impact | Planned | — |
| <a id="track-spec-109"></a>[SPEC-109](spec.md#spec-109) | Integration | Validate Dashboard periods, tasks and recent entries | Planned | — |
| <a id="track-spec-110"></a>[SPEC-110](spec.md#spec-110) | Integration | Verify both timeline endpoints and composite keys | Planned | — |
| <a id="track-spec-111"></a>[SPEC-111](spec.md#spec-111) | Integration | Check consistent snapshots, shared summaries and task PATCH | Planned | — |
| <a id="track-spec-113"></a>[SPEC-113](spec.md#spec-113) | Integration | Check 404, 409, 422 and safe unexpected errors | Planned | — |
| <a id="track-spec-125"></a>[SPEC-125](spec.md#spec-125) | E2E | Reconcile all historical cards with rolling chart data | Planned | — |
| <a id="track-spec-126"></a>[SPEC-126](spec.md#spec-126) | E2E | Reproduce Folio baseline, late cards, exact move and restart | Planned | — |
| <a id="track-spec-130"></a>[SPEC-130](spec.md#spec-130) | E2E | Complete list, relationship and cleanup walkthrough | Planned | — |
| <a id="track-spec-131"></a>[SPEC-131](spec.md#spec-131) | E2E | Verify $2,500 override delta across restart and both feeds | Planned | — |
| <a id="track-spec-133"></a>[SPEC-133](spec.md#spec-133) | E2E | Verify late dates, activity lifecycle and task groups | Planned | — |
| <a id="track-spec-134"></a>[SPEC-134](spec.md#spec-134) | E2E | Reconcile charts across correction, reopen, loss and deletion | Planned | — |

### Phase 6 — Offline and release verification

Run the complete suite and manual review below. Document setup, the local URL, how to stop the app, and the destructive effect of `npm run seed` in STATUS. Resolve defects and repeat affected checks.

**Exit check.** Record evidence for all ten intent criteria on the tested revision. Release requires a real-browser walkthrough and visual review in addition to automated results.

| Spec | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- |
| <a id="track-spec-006"></a>[SPEC-006](spec.md#spec-006) | Review | Cold start offline after one online setup | Planned | — |
| <a id="track-spec-007"></a>[SPEC-007](spec.md#spec-007) | Review | Compare screens with Folio and brand guidance | Planned | — |
| <a id="track-spec-008"></a>[SPEC-008](spec.md#spec-008) | Review | Review single-user scope, exclusions and local persistence | Planned | — |
| <a id="track-spec-009"></a>[SPEC-009](spec.md#spec-009) | E2E | Complete the daily journey from follow-up to corrected win | Planned | — |
| <a id="track-spec-010"></a>[SPEC-010](spec.md#spec-010) | Review | Reconcile all ten intent criteria | Planned | — |
| <a id="track-spec-016"></a>[SPEC-016](spec.md#spec-016) | Review | Check 1320 px breakpoint, stacking and overflow below it | Planned | — |
| <a id="track-spec-017"></a>[SPEC-017](spec.md#spec-017) | Review | Compare every color role, lane tint, label, USD and date format | Planned | — |
| <a id="track-spec-114"></a>[SPEC-114](spec.md#spec-114) | Review | Review run instructions and unchanged course README | Planned | — |
| <a id="track-spec-119"></a>[SPEC-119](spec.md#spec-119) | Review | Verify prerequisites and offline assets after setup | Planned | — |
| <a id="track-spec-127"></a>[SPEC-127](spec.md#spec-127) | Review | Match evidence to every intent coverage row | Planned | — |
| <a id="track-spec-129"></a>[SPEC-129](spec.md#spec-129) | E2E | Run fresh start, offline restart and reset on all three OSes | Planned | — |
| <a id="track-spec-135"></a>[SPEC-135](spec.md#spec-135) | Review | Repeat all workflows visually with clean console | Planned | — |
| <a id="track-spec-136"></a>[SPEC-136](spec.md#spec-136) | Review | Record release metadata, findings and unresolved issues | Planned | — |

## Risks

| Risk | Prevention and detection |
| --- | --- |
| Startup, reset or tests overwrite real records | Resolve paths from the project root. Refuse test fixtures on the user database. Preserve empty, unreadable and incompatible files. Stop the app before explicit reset, print the target and roll back invalid samples. Check an existing sentinel record after the suite. |
| Board and editor apply different rules or leave partial moves | Route both through one transaction. Use temporary non-overlapping positions while renumbering. Inject a failure before event insertion and compare the full saved state before and after. |
| A lost response causes duplicate writes or a misleading save indicator | Block duplicate submissions. Distinguish rejection, unknown outcome and refresh failure after commit. Retry reads first and never automatically replay a create or move. |
| Forecasts drift by cents or wins appear in the wrong month | Round each deal in integer cents before summing. Keep expected and actual dates separate. Use local calendar dates for reporting and UTC timestamps for events. Test midnight and year boundaries. |
| Reassignment or deletion silently removes history | Enforce membership and foreign keys. Recheck deletion impact in the transaction, including closed deals. Test a dependency added after confirmation was opened. |
| Static mockup data hides missing wins or unusable layouts | Include every saved win on the board, even outside the chart window. Review long feeds, empty lanes, large amounts, keyboard navigation and scrolling at both target widths. |
| Offline use fails on a clean machine | Install dependencies once, bundle assets and exercise cold starts with external traffic blocked and loopback available on each supported OS. |

## Proof

These are planned checks. Run them through `npm test` with no prestarted services. Fail the command if any suite fails. Give each independent run a temporary database and deterministic dates. Keep the fixed Folio case separate from the rolling sample seed.

### Unit tests

| Suite | Cases and expected results |
| --- | --- |
| pytest — deal rules | Test every source and destination, including each possible last open stage for Lost. Creation is New at 5%. Defaults in board order are 5%, 15%, 50%, 70%, 100%, 0%. Open overrides survive edits and reorders. Stage changes replace them even in a combined edit. Closed overrides fail. |
| pytest — ordering and dates | Exercise first, middle, last, empty, same gap and invalid indices. Moving B to index 2 in A, B, C, D yields A, C, B, D. Closing defaults to local today. Reopening restores the expected date and recalculates lateness. Today is on time. |
| pytest — money and reporting | Two $0.10 New deals contribute $0.02 together. Exclude closed lanes from open totals. Check Won at face value, Lost at zero, six months across January, missing months, corrected values and dates, reopenings and an all-zero funnel. |
| pytest — validation and activity | Reject blank required text, malformed email or website, invalid amounts, percentages and parent combinations. Verify follow-up rescheduling, clearing, completion and reopening. Check due-date ordering, equal-time event precedence and the recent limit of ten. |
| Vitest — tables and forms | Combine trimmed case-insensitive search and status. Sort amounts, dates and stages by value with blanks last and stable ties. Check focus, dirty cancellation, field errors, dependent selectors, hidden new rows and deletion counts. |
| Vitest — board and Dashboard | Check legal gaps, keyboard announcements, cancellation, pending locks, rollback and uncertain saves. Verify USD formatting, Late labels, zero tracks, accessible chart values, task groups and distinct empty, loading, stale and failed states. |

### Storage and API integration tests

- Use pytest with real temporary SQLite files. Exercise new, existing, intentionally empty and incompatible databases, failed initialization and failed reset. Check foreign keys, fallback reuse and recreation, compact positions and rollback after a partial write.
- Check collection filters, linked names, response shapes, omitted versus null edits, create/update/delete statuses and 404, 409 and 422 errors. Send illegal moves directly. Verify a stale deletion preview returns updated blockers and only confirmed, eligible deletions remove owned data.
- Compare Pipeline, Dashboard, detail and timeline reads against independent expected values after each mutation. Verify one event per change, none on create or reorder, and no public event writes.

### End-to-end tests

Use Playwright Test in `e2e/` with installed Google Chrome and the real services. Capture unexpected console and page errors. Verify saved results after reload and process restart where indicated.

| Intent criteria | Browser workflow and pass condition |
| --- | --- |
| 1, 2 | Launch fresh, land on Dashboard and inspect populated sections. Edit data, restart offline and verify persistence. Stop services, reset the isolated database and verify restored samples. Confirm busy-port failure releases the companion service. |
| 2, 3 | Add, search, sort, open, edit, cancel deletion and confirm deletion on all three lists and related tables. Filter contacts, reassign an unaffiliated lead, add a contact within a deal draft and follow links back. Check blocked deletes and reassignment, then resolve dependencies and verify cleanup. |
| 4, 9 | On December 29, 2026, load the [15-card Folio fixture](spec.md#reference-scenario-from-folio). Verify Annual renewal and Retail pilot are late. Offline, open Pipeline from Dashboard and drop Warehouse fit-out between West coast launch and Platform renewal. Verify index 1, 70%, 15 open deals, $328,000 open and $88,500 rising to $95,700 expected. Check Proposal at $32,000 with $16,000 expected and Negotiation at $86,000 with $60,200 expected. Verify Deals, one new event in both feeds and identical results after refresh and offline restart. |
| 4, 8, 9 | Repeat with a $10,000 Proposal deal overridden to 45%. Moving to Negotiation increases expected revenue by $2,500. Exercise both creation paths and the matrix through board and editor. Test pointer and keyboard reorder, blank space, empty lanes, Escape, outside drops and rejected saves. Verify unchanged history and overrides for reorders. Simulate a lost response and verify no duplicate move. |
| 5, 6 | Log, edit and delete notes, calls and emails on both parent types. Check chronological placement, owner links, overdue, today and upcoming groups, completion from either view, reopening and rescheduling. Closing a deal keeps its tasks. Deleting it removes only its own history and tasks. |
| 6, 8 | Win a deal, change its value and actual month, then reopen. Reconcile counts, revenue, forecast, restored date, late flag and both events. Repeat with Lost from each open stage and verify no win. Check empty months, zero totals and older wins still visible in Won. |
| 7, 10 | Visit all routes at 1366 × 768 and 1600 × 1000. Exercise keyboard-only navigation, direct links, Back, focus restoration, long content, scrolling, chart details, missing records and retry states. Save screenshots for visual review. |

### Manual release evidence

After one online setup on Windows, macOS and Linux, block external networking while allowing loopback. Start with `npm run dev`, verify local fonts and assets, repeat the salesperson journey in Chrome and restart offline. Inspect every section and action by eye against the [brand](../.codex/skills/brand/SKILL.md) and Folio screenshots. Check contrast, focus, reduced motion, readable amounts, empty and error states, and a clean console. Record revision, OS, browser, viewport, suite results, manual findings and remaining issues in STATUS.
