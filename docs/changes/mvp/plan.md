# Accountable MVP implementation plan

## Files that change

The [intent](intent.md#success-criteria) defines acceptance, the [specification](../../spec.md) defines behavior and the [stack](../../TECH_STACK.md) fixes the runtime and test tools. Follow the [feature package boundaries](../../spec.md#feature-packages-and-dependencies). Create files when their first consumer lands. The layout below is proposed for implementation.

| Path | Planned change |
| --- | --- |
| `package.json`, `package-lock.json`, `frontend/package.json`, `pyproject.toml`, `uv.lock` | Define the npm workspace, root commands and pinned dependencies for Node 26, React, TypeScript, Vite and Python 3.12 with uv. |
| `scripts/`, `.gitignore` | Coordinate startup, shutdown, test runs and explicit reset across platforms. Exclude local databases, temporary files and test output. |
| `backend/main.py`, `backend/config.py` | Mount FastAPI routes under `/api`. Configure runtime settings and common error responses. Feature routers implement the [API contracts](../../spec.md#7-json-api). |
| `backend/database/` | Own the SQLite path, schema version, SQLAlchemy Core tables, constraints, indexes, transaction setup and sample generator. Generate `data/accountable.sqlite3` locally. |
| `backend/organizations/`, `backend/contacts/`, `backend/deals/`, `backend/activities/` | Keep record routes, schemas, services and specialized rules together. Deals owns moves and forecasts. Activities owns manual entries, tasks and history reads. |
| `backend/pipeline/`, `backend/dashboard/` | Read-only routes and queries reuse record logic and a single database snapshot per response. |
| `frontend/index.html`, `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/src/main.tsx` | Configure the app entry point, loopback server and relative API proxy. |
| `frontend/src/app/`, `frontend/src/api/client.ts`, `frontend/src/components/` | Provide the Folio shell, routing, HTTP transport, refresh coordination and reusable tables, form panels, confirmations and summary tiles. |
| `frontend/src/styles/`, `frontend/src/assets/` | Implement Folio typography, layout, colors, focus and responsive rules. Bundle fonts, icons, brand mark and applicable licenses locally. |
| `frontend/src/features/` | Group Organizations, Contacts, Deals, activities, Pipeline and Dashboard by feature. Each feature owns its screens, endpoint calls, types and tests. Reuse the deal editor and activity timeline across entry points. |
| `backend/tests/<feature>/`, `backend/tests/integration/`, `frontend/src/**/*.test.ts(x)`, `playwright.config.ts`, `e2e/` | Add pytest, Vitest and Playwright Test coverage, isolated fixtures, a controllable clock and automatic service management. |
| `docs/STATUS.md` | Maintain phase progress, prerequisites, setup, commands, storage and reset guidance, and release evidence. |

Keep the course README and the [Folio Dashboard](../../mockups/folio-dashboard.html) and [Pipeline](../../mockups/folio-pipeline.html) references unchanged. Use the mockups for visual comparison and a fixed test case. Generate live figures from saved records.

## Order of work

### Running separate sessions

The six phases describe milestones. **Use the Needs column to schedule sessions.** A block is ready when every listed prerequisite has been merged and its handoff check passes. Blocks that are ready together can run concurrently. A single session can also take them in the printed order. The smallest useful assignment is one block including its tests.

| Milestone | Parallel work | Next handoff |
| --- | --- | --- |
| 1. Local foundation | Start with 1A alone. Run 1B, 1C and 1D together. Start 1E after 1B. | 1F connects the commands, storage and tests. |
| 2. Directory | Run 2A–2D together, then 2E and 2F together. | 2G connects company and contact screens. |
| 3. Deals | Run 3A–3D together. Start 3E when 3A–3C land, even if 3D is still underway. | 3F connects the editor and publishes shared examples. |
| 4 and 5. Sales workspace | After 3F, choose from 4A–4D and 5A–5F. With two sessions, prioritize one board block and one activity or reporting block. | 4E joins board work. 5G joins backend work. 5K audits contracts after 4A and 5G. 5H and 5I can overlap once their inputs land. 5J waits for 5H, 5I and 5K to test the whole journey. |
| 6. Release | Run 6A–6D on the same candidate revision. | 6E checks all reports before sign-off. |

**Session boundaries**

- Start each concurrent session on a separate branch and worktree at a revision containing its dependencies. Use separate ports, database files, browser profiles and test output paths. Never run a seed or test command against another session's database.
- In the tables, paths starting with `app/`, `api/`, `styles/`, `assets/`, `components/` or `features/` are under `frontend/src/`. Each block owns its listed files, colocated UI tests and matching backend tests under `backend/tests/`. Use block-specific test filenames and evidence directories. Treat shared inputs as read-only.
- Assign one integration session to update shared files at a time, including manifests, locks, global styles, route registries, shared fixtures and tracking docs. A feature session needing a shared change sends the requested interface and affected IDs to that owner. Land the shared change first and refresh dependent branches. Never resolve a conflict by replacing another session's work.
- 1A defines the launcher and test settings for 1B–1D. 1F publishes example organization and contact responses, field errors and deletion impact from [section 7](../../spec.md#7-json-api) for 2B–2D. 2G publishes deal response fixtures, the contact picker, nested form return behavior and related-list slots for 3D. Use examples in isolated tests only.
- 3F reserves Pipeline and Dashboard routes and publishes the initial `types.ts` and test fixtures inside each consuming feature. Import shared response types from their owning feature. Keep fixture data out of production bundles. Agree on ordered card IDs, allowed targets, destination stage and post-removal position, summary cents, date fields, activity keys and feed payloads. 4B exports the summary tiles. 4C emits move intents, 4D owns preview and persistence, and 4E wires both into the view. 5I consumes the integrated tiles. 5H owns record page composition while 5I owns Dashboard. The integration owner registers each backend router in `backend/main.py` at merge time, before dependent API tests run. Defer shared refresh wiring to 5J.
- At each handoff, integrate one branch at a time and rerun its checks against the combined revision. Local fixture tests permit a handoff, but a cross-screen requirement stays open until tested against real services. On a conflict or failure, pause only dependent work. Run `npm test` at each phase exit and repeat affected checks after fixes.

**Checklist for each session**

- [ ] Claim the block, confirm the merged prerequisites and read the full linked requirements in its tracking rows. Include supporting requirements for any shared behavior.
- [ ] Add the relevant checks from [Proof](#proof), confirm the expected failure, implement the change and rerun those checks.
- [ ] Return the block ID, revision, changed paths, test names and results, unresolved issues and any interface changes. The integration owner records the handoff in [STATUS](../../STATUS.md) and updates the rows below.

**Example assignment.** “Take block 4C from the merged 3F revision. Work only in the Pipeline input module and its tests. Use the agreed move intent and fixture cards. Return evidence for SPEC-048, SPEC-049 and SPEC-052 to 4E.”

**Tracking during implementation.** The Block column identifies the session accountable for collecting evidence. Each phase owns the requirements in its table. Start work in the earliest phase that needs the behavior. The listed phase is responsible for verifying the complete requirement, including work started earlier. Select an ID to read its full scope in the [specification](../../spec.md). The check names the primary proof. Use the [test suites](#proof) and additional checks wherever a requirement spans layers.

1. The integration owner updates the shared tracker on behalf of sessions. Change **Planned** to **In progress** when work starts. Include the ID in the implementation task and test names or manual checklist. Link the changed files or revision in Evidence.
2. Mark **Blocked** with the reason and next action when needed. Use **Implemented** while verification is outstanding. Mark **Verified** only after every clause passes. Link the exact tests and passing run or dated review in [STATUS](../../STATUS.md), including the tested revision. Reopen a row when behavior changes or a regression appears.
3. At each phase exit, compare IDs in both documents. Every active spec ID must have exactly one tracking row, a working return link, a phase and a check. Review unnumbered text for new obligations. Give independently deliverable additions new unused IDs, preserve existing IDs when moving text and retain retired IDs with the reason. Split a row if its clauses need separate statuses.
4. Report verified versus active rows per phase in STATUS and list any outstanding IDs. A phase stays open until its active rows are verified. Release also requires the ten intent criteria and manual review.

### Phase 1 — Local startup and safe storage

| Block | Needs | Exclusive work area | Deliverable and handoff check |
| --- | --- | --- | --- |
| **1A** Workspace and contracts | Start | Root manifests and locks, frontend config and entry point, `backend/main.py`, `backend/config.py` | Install dependencies and bundle local assets for 2A. Agree on loopback ports, database path override for tests, clock injection, command entry points and API errors. Boot a minimal Dashboard route through the proxy. |
| **1B** Storage | 1A | `backend/database/connection.py`, `backend/database/schema.py` | Define five tables, keys, indexes, version check and transaction boundary. Prove bad files survive and empty existing stores stay empty. |
| **1C** Process supervision | 1A | `scripts/dev.*`, .gitignore | Start both processes, report readiness and stop both on failure. Exercise occupied ports and clean shutdown with test processes. |
| **1D** Test isolation | 1A | `scripts/test.*`, `playwright.config.ts`, `e2e/support/` | Allocate private test paths, ports and fixed clocks. Prove fixture refusal on a user path, failure propagation and Chrome launch. |
| **1E** Sample data | 1B | `backend/database/seed.py`, `scripts/seed.*` | Generate relative dates, linked histories and every task group. Test new-file seeding and atomic reset with an injected failure. |
| **1F** Startup integration | 1C, 1D, 1E | Root command wiring, `backend/main.py`, `e2e/startup/` | Publish directory fixtures. Connect initialization, launch and test services. Run all three root commands on isolated data. Verify the landing route, restart, sentinel and no orphan processes. |

**Exit check.** A fresh start seeds once. Restart preserves edits and intentional emptiness. A failed reset preserves the original data. The test runner starts and stops its own services.

| Spec | Block | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| <a id="track-spec-085"></a>[SPEC-085](../../spec.md#spec-085) | 1A | Review | Review workspace, local bundles, proxy and bind addresses | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-086"></a>[SPEC-086](../../spec.md#spec-086) | 1A | Review | Review uv layout, Python runtime and Core-only persistence | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-077"></a>[SPEC-077](../../spec.md#spec-077) | 1B | Integration | Inspect all five schemas and exercise constraints | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-140"></a>[SPEC-140](../../spec.md#spec-140) | 1B | Integration | Verify schema ownership and safe refusal of incompatible files | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-099"></a>[SPEC-099](../../spec.md#spec-099) | 1B | Integration | Preserve inaccessible files and report recovery steps | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-120"></a>[SPEC-120](../../spec.md#spec-120) | 1B | Integration | Launch from another directory and check path and logs | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-121"></a>[SPEC-121](../../spec.md#spec-121) | 1B | Integration | Test new, empty and incompatible files | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-122"></a>[SPEC-122](../../spec.md#spec-122) | 1C | Integration | Test busy ports, readiness and shutdown | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-117"></a>[SPEC-117](../../spec.md#spec-117) | 1D | Integration | Propagate suite failure and manage test services | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-124"></a>[SPEC-124](../../spec.md#spec-124) | 1D | Integration | Refuse user database and verify sentinel survives suite | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-128"></a>[SPEC-128](../../spec.md#spec-128) | 1D | Review | Check suite tools, installed Chrome and isolation | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-116"></a>[SPEC-116](../../spec.md#spec-116) | 1E | Integration | Reset samples atomically | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-118"></a>[SPEC-118](../../spec.md#spec-118) | 1E | Integration | Validate relative samples, stage histories and task variety | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-123"></a>[SPEC-123](../../spec.md#spec-123) | 1E | Integration | Check reset warning, validation and rollback | Verified | [Phase 1](../../STATUS.md#phase-1) |
| <a id="track-spec-115"></a>[SPEC-115](../../spec.md#spec-115) | 1F | Integration | Start both services and preserve empty database | Verified | [Phase 1](../../STATUS.md#phase-1) |

### Phase 2 — Folio navigation, organizations and contacts

| Block | Needs | Exclusive work area | Deliverable and handoff check |
| --- | --- | --- | --- |
| **2A** Shell | 1F | `app/`, `styles/`, `assets/` | Build rail, route slots, title, save indicator, tokens and local fonts. Test active state and offline asset loads. |
| **2B** Record services | 1F | `backend/organizations/`, `backend/contacts/` | Build organization and contact CRUD, shared validation, fallback creation, membership checks and dependency impact against seeded deals. Verify restricted deletes and null handling. |
| **2C** Client and tables | 1F | `api/client.ts`, `components/DataTable/` | Define HTTP transport, error parsing, pending state and URL-driven TanStack tables. Test failed initial reads, sort, search, status filters and retries against fixtures. |
| **2D** Forms | 1F | `components/FormPanel/`, `components/ConfirmDialog/` | Build panels, focus management, discard and deletion confirmation. Test retained invalid drafts, hidden creates, blocked actions and double submit. |
| **2E** Company screens | 2A, 2B, 2C, 2D | `features/organizations/` | Add local `api.ts` and `types.ts`. Build organization list, form and detail with related-table slots. Exercise name validation, notes, CRUD and delete impact. |
| **2F** Contact screens | 2A, 2B, 2C, 2D | `features/contacts/` | Add local `api.ts` and `types.ts`. Build list, filters, detail, reusable editor and related contacts table. Verify Lead default, “independant” assignment and reassignment. |
| **2G** Directory integration | 2E, 2F | Route registration, `e2e/directory/` | Mount both features and company contacts. Publish deal fixtures. Test Back, counts, link navigation, blocked deletes and persistence. Reserve linked deal tables for 3F. |

**Exit check.** Create a lead without a company, find it by status, reassign it and follow its organization link. A blocked delete explains how to resolve the links. Refresh and Back preserve list state.

| Spec | Block | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| <a id="track-spec-011"></a>[SPEC-011](../../spec.md#spec-011) | 2A | Review | Inspect shell spacing, rail, panels and save indicator | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-012"></a>[SPEC-012](../../spec.md#spec-012) | 2A | Review | Inspect local fonts, icons and type sizes | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-076"></a>[SPEC-076](../../spec.md#spec-076) | 2B | Integration | Check generated IDs, nulls and plain-text round trip | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-078"></a>[SPEC-078](../../spec.md#spec-078) | 2B | Integration | Enforce foreign keys and atomic fallback reuse or recreation | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-093"></a>[SPEC-093](../../spec.md#spec-093) | 2C | Vitest | Fail initial read and retry without fabricated zero values | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-039"></a>[SPEC-039](../../spec.md#spec-039) | 2D | Vitest | Check panel controls, discard, retained drafts and hidden creates | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-095"></a>[SPEC-095](../../spec.md#spec-095) | 2D | Vitest | Prevent duplicates and delay saved indicator until commit | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-070"></a>[SPEC-070](../../spec.md#spec-070) | 2E | pytest unit | Validate organization fields | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-041"></a>[SPEC-041](../../spec.md#spec-041) | 2F | E2E | Check default Lead and fallback explanation | Verified | [Phase 2](../../STATUS.md#phase-2) |
| <a id="track-spec-018"></a>[SPEC-018](../../spec.md#spec-018) | 2G | Vitest | Check semantic controls, names, sort state and focus rings | Implemented | [Phase 2](../../STATUS.md#phase-2) |

### Phase 3 — Deals and the transaction behind every move

| Block | Needs | Exclusive work area | Deliverable and handoff check |
| --- | --- | --- | --- |
| **3A** Lifecycle | 2G | `backend/deals/lifecycle.py` | Define defaults, permitted targets, closure fields, overrides and validation. Test every stage pair and last open stage. |
| **3B** Lane order | 2G | `backend/deals/ordering.py` | Calculate post-removal gaps and rewrite affected positions inside a caller transaction. Verify unique contiguous positions and stable neighbors. |
| **3C** Calculations | 2G | `backend/deals/forecast.py` | Provide shared cent rounding, late dates, lane and open summaries over a supplied snapshot. Check tiny deals and excluded closed stages. |
| **3D** Deal screens | 2G | `features/deals/` including `api.ts` and `types.ts` | Build list, details, related deals and editor against section 7 fixtures. Check sort defaults, company changes and return from adding a contact. |
| **3E** Deal writes and reads | 3A, 3B, 3C | `backend/deals/` routes, schemas and service | Implement deal CRUD and atomic transitions with relationship rechecks, cleanup and one immutable event. Reject stale or invalid input and prove rollback. |
| **3F** Deal integration | 3D, 3E | Directory detail slots, route registration, `e2e/deals/` | Connect real records, contact selection, related lists and editor. Exercise both directions of linking, delete compaction and restart. Publish typed board, move, summary, activity and Dashboard examples for parallel consumers. |

**Exit check.** Both valid and invalid edits pass the transition matrix tests. A forced failure during a move leaves the original order, fields, totals and history intact. Deleting a deal closes the gap in its lane.

| Spec | Block | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| <a id="track-spec-001"></a>[SPEC-001](../../spec.md#spec-001) | 3A | pytest unit | Check all six defaults and reject closed overrides | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-050"></a>[SPEC-050](../../spec.md#spec-050) | 3A | pytest unit | Enumerate every stage pair including each Lost return stage | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-054"></a>[SPEC-054](../../spec.md#spec-054) | 3A | pytest unit | Create New at 5% without history | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-055"></a>[SPEC-055](../../spec.md#spec-055) | 3A | pytest unit | Preserve expected date and capture source on loss | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-072"></a>[SPEC-072](../../spec.md#spec-072) | 3A | pytest unit | Validate deal links, amounts, dates, percentages and position | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-079"></a>[SPEC-079](../../spec.md#spec-079) | 3B | Integration | Verify indexes and collision-free lane renumbering | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-089"></a>[SPEC-089](../../spec.md#spec-089) | 3B | pytest unit | Check post-removal index bounds and B to slot 2 | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-090"></a>[SPEC-090](../../spec.md#spec-090) | 3B | Integration | Preserve neighbor order and append unpositioned moves | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-080"></a>[SPEC-080](../../spec.md#spec-080) | 3C | pytest unit | Round two ten-cent New deals to two expected cents | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-081"></a>[SPEC-081](../../spec.md#spec-081) | 3C | pytest unit | Verify closed lane amounts and open-only summary | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-038"></a>[SPEC-038](../../spec.md#spec-038) | 3D | Vitest | Verify default sorts, ties, blanks and clearing filters | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-042"></a>[SPEC-042](../../spec.md#spec-042) | 3D | E2E | Change company and add a matching contact inside a deal draft | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-059"></a>[SPEC-059](../../spec.md#spec-059) | 3E | Integration | Preserve all fields and events on reorder and no-op | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-064"></a>[SPEC-064](../../spec.md#spec-064) | 3E | Integration | Block company deletion including closed links | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-071"></a>[SPEC-071](../../spec.md#spec-071) | 3E | Integration | Check contact defaults, membership and blocked reassignment | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-074"></a>[SPEC-074](../../spec.md#spec-074) | 3E | Integration | Verify system-only transition fields | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-088"></a>[SPEC-088](../../spec.md#spec-088) | 3E | Integration | Validate entire edit against stored state before writes | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-091"></a>[SPEC-091](../../spec.md#spec-091) | 3E | Integration | Inject a failure and verify full rollback | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-101"></a>[SPEC-101](../../spec.md#spec-101) | 3E | Integration | Reject client writes to server-owned fields | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-112"></a>[SPEC-112](../../spec.md#spec-112) | 3E | Integration | Replay slot 1 success and invalid Proposal to Won conflict | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-005"></a>[SPEC-005](../../spec.md#spec-005) | 3F | E2E | Assign “independant” and require a matching deal contact | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-033"></a>[SPEC-033](../../spec.md#spec-033) | 3F | E2E | Exercise search, sort, CRUD and prefills on every related list | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-034"></a>[SPEC-034](../../spec.md#spec-034) | 3F | E2E | Check organization fields and linked tables | Verified | [Phase 3](../../STATUS.md#phase-3) |
| <a id="track-spec-040"></a>[SPEC-040](../../spec.md#spec-040) | 3F | E2E | Check organization form and related tables | Verified | [Phase 3](../../STATUS.md#phase-3) |

### Phase 4 — Pipeline and daily sales workflow

| Block | Needs | Exclusive work area | Deliverable and handoff check |
| --- | --- | --- | --- |
| **4A** Pipeline read | 3F | `backend/pipeline/routes.py`, `backend/pipeline/queries.py` | Return ordered cards, legal targets, dates and totals in one snapshot. Compare with independent fixture values. |
| **4B** Board presentation | 3F | `features/pipeline/view/`, `components/SalesSummary/` | Render Folio lanes, shared tiles, cards, sticky headers and add action from fixtures. Inspect late and empty lanes and overflow. |
| **4C** Input | 3F | `features/pipeline/input/` | Map pointer and keyboard input to stage and post-removal position via dnd-kit. Test midpoint gaps, auto-scroll, Escape, announcements and empty targets. |
| **4D** Move state | 3F | `features/pipeline/state/`, `features/pipeline/api.ts` | Read the board locally and call the Deals client for moves. Preview order and totals, lock writes, restore on rejection and reread uncertain results. Verify no replay on a lost response. |
| **4E** Board integration | 4A, 4B, 4C, 4D | `features/pipeline/index.tsx`, `e2e/pipeline/` | Bind input to real cards and writes. Exercise both creation paths, all transitions, focus return, late flags, rejection and offline restart. Check saved events in storage. |

**Exit check.** Run the board portion of the Folio fixture from Pipeline. Verify slot 1, the 70% probability, $95,700 expected, Deals row, one saved event and offline restart. The Dashboard entry point and both visible feeds are verified in 5J.

| Spec | Block | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| <a id="track-spec-108"></a>[SPEC-108](../../spec.md#spec-108) | 4A | Integration | Validate ordered Pipeline response and legal destinations | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-015"></a>[SPEC-015](../../spec.md#spec-015) | 4B | Review | Check lane dimensions, gutters, headers and cards | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-047"></a>[SPEC-047](../../spec.md#spec-047) | 4B | Review | Inspect late badges, empty targets and older closed cards | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-048"></a>[SPEC-048](../../spec.md#spec-048) | 4C | E2E | Drag across midpoints and edges, cancel outside or with Escape | Implemented | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-049"></a>[SPEC-049](../../spec.md#spec-049) | 4C | E2E | Pick up, navigate, drop, cancel and open by keyboard | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-052"></a>[SPEC-052](../../spec.md#spec-052) | 4C | E2E | Insert before, between, below and into empty lanes | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-053"></a>[SPEC-053](../../spec.md#spec-053) | 4D | E2E | Check immediate totals, pending lock and rollback | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-096"></a>[SPEC-096](../../spec.md#spec-096) | 4D | E2E | Restore board or draft with actionable errors | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-097"></a>[SPEC-097](../../spec.md#spec-097) | 4D | E2E | Drop response and reread before retrying | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-037"></a>[SPEC-037](../../spec.md#spec-037) | 4E | E2E | Check status filters, fallback, reassignment and late rows | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-045"></a>[SPEC-045](../../spec.md#spec-045) | 4E | E2E | Reconcile six headers and open totals while scrolling | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-046"></a>[SPEC-046](../../spec.md#spec-046) | 4E | E2E | Create via both paths and compare card fields | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-051"></a>[SPEC-051](../../spec.md#spec-051) | 4E | E2E | Compare editor and board overrides, dates and immutable events | Verified | [Phase 4](../../STATUS.md#phase-4) |
| <a id="track-spec-132"></a>[SPEC-132](../../spec.md#spec-132) | 4E | E2E | Run editor, API and board matrix with rollback and reorder | Verified | [Phase 4](../../STATUS.md#phase-4) |

### Phase 5 — Timelines, follow-ups and Dashboard

| Block | Needs | Exclusive work area | Deliverable and handoff check |
| --- | --- | --- | --- |
| **5A** Activities | 3F | `backend/activities/routes.py`, `schemas.py`, `service.py` | Implement manual entries, task state, completion and scoped deletion. Check fixed parent, rescheduling and blocked contact deletion. |
| **5B** History and tasks | 3F | `backend/activities/timelines.py`, `history.py` | Own timeline routes and response types independently of 5A. Read mixed timelines, ten recent items and all unfinished tasks using an existing snapshot. Verify tie breaks and immutable moves with seeded data. |
| **5C** Sales reporting | 3F | `backend/dashboard/queries.py` | Calculate six months, stage values and current wins with the shared clock and forecast. Check close, correction, reopening, loss and year boundaries. |
| **5D** Activity panels | 3F | `features/activities/` UI and `api.ts` | Build reusable contact and deal timeline, editor and completion controls. Test chronological insertion, fixed parent and retained drafts against fixtures. |
| **5E** Charts | 3F | `features/dashboard/charts/` | Build Recharts series, accessible table and current stage bands. Verify exact labels, keyboard details, zero values and reduced motion. |
| **5F** Dashboard feeds | 3F | `features/dashboard/feeds/` | Render grouped tasks, owner links, Mark done and recent entries with injected handlers. Check hidden groups, counts and matching move text. |
| **5G** Dashboard API | 5A, 5B, 5C | `backend/dashboard/routes.py`, `backend/dashboard/queries.py` | Assemble one Dashboard snapshot. Test summary agreement, task updates and totals after edits. |
| **5K** Resource contract audit | 4A, 5G | `backend/tests/integration/contracts/` | Run all resource operations against real storage. Exercise wire shapes, deletion impacts, errors, cleanup and immutable fields. |
| **5H** Record history integration | 5D, 5G | Contact and deal detail slots, `e2e/activities/` | Connect both owners to real activities and tasks. Check deletion counts and cleanup, chronology, reassignment and immutable history. |
| **5I** Dashboard integration | 4E, 5D, 5E, 5F, 5G | `features/dashboard/index.tsx`, `features/dashboard/api.ts`, `e2e/dashboard/` | Reuse the 5D activity client. Connect shared tiles, reports, feeds, task writes and Pipeline link. Check all routes, empty displays, historical cards and current monthly results. |
| **5J** Cross-screen verification | 5H, 5I, 5K | `app/` refresh and focus handling, `e2e/journey/` | Refresh every affected view on writes, midnight and resume. Complete both offline forecast scenarios, keyboard journey, task round trip and stale-read recovery. |

**Exit check.** Repeat the daily move through Dashboard and verify identical wording in both feeds. Correct a win into another month, then reopen it. Both the count and revenue move and then disappear while history remains.

| Spec | Block | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| <a id="track-spec-063"></a>[SPEC-063](../../spec.md#spec-063) | 5A | pytest unit | Test completion reset, rescheduling and task uniqueness | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-065"></a>[SPEC-065](../../spec.md#spec-065) | 5A | Integration | Protect main contacts and remove eligible owned activities | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-067"></a>[SPEC-067](../../spec.md#spec-067) | 5A | Integration | Remove only selected activity and task | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-073"></a>[SPEC-073](../../spec.md#spec-073) | 5A | pytest unit | Require one activity parent and valid completion state | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-068"></a>[SPEC-068](../../spec.md#spec-068) | 5B | Integration | Deny standalone event deletion | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-083"></a>[SPEC-083](../../spec.md#spec-083) | 5B | pytest unit | Check position, timeline and task tie breaks | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-110"></a>[SPEC-110](../../spec.md#spec-110) | 5B | Integration | Verify both timeline endpoints and composite keys | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-030"></a>[SPEC-030](../../spec.md#spec-030) | 5C | pytest unit | Recalculate current wins after edits, deletes and reopenings | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-056"></a>[SPEC-056](../../spec.md#spec-056) | 5C | Integration | Reconcile Negotiation to Won at full value | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-057"></a>[SPEC-057](../../spec.md#spec-057) | 5C | Integration | Correct closed value and date without retiming history | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-058"></a>[SPEC-058](../../spec.md#spec-058) | 5C | Integration | Reopen to saved stage and reverse only a current win | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-082"></a>[SPEC-082](../../spec.md#spec-082) | 5C | pytest unit | Check local date and UTC conversion across a month boundary | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-043"></a>[SPEC-043](../../spec.md#spec-043) | 5D | E2E | Check fixed activity owner and chronological insertion | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-004"></a>[SPEC-004](../../spec.md#spec-004) | 5E | Vitest | Verify the exact stage label and current values | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-021"></a>[SPEC-021](../../spec.md#spec-021) | 5E | E2E | Verify chart table, keyboard details and reduced motion | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-026"></a>[SPEC-026](../../spec.md#spec-026) | 5E | Vitest | Verify aligned six-month line and bars with exact details | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-027"></a>[SPEC-027](../../spec.md#spec-027) | 5E | Vitest | Check four stage widths and zero labels | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-031"></a>[SPEC-031](../../spec.md#spec-031) | 5E | Vitest | Check year boundaries, zero axes, bars and empty tracks | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-032"></a>[SPEC-032](../../spec.md#spec-032) | 5F | Vitest | Check counts, hidden groups, dates and identical move text | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-084"></a>[SPEC-084](../../spec.md#spec-084) | 5G | Integration | Derive summaries, lateness and tasks after mutations | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-109"></a>[SPEC-109](../../spec.md#spec-109) | 5G | Integration | Validate Dashboard periods, tasks and recent entries | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-111"></a>[SPEC-111](../../spec.md#spec-111) | 5G | Integration | Check consistent snapshots, shared summaries and task PATCH | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-066"></a>[SPEC-066](../../spec.md#spec-066) | 5K | Integration | Delete deal, compact lane and recalculate totals | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-069"></a>[SPEC-069](../../spec.md#spec-069) | 5K | pytest unit | Reject blank required text and invalid email or website | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-100"></a>[SPEC-100](../../spec.md#spec-100) | 5K | Integration | Check wire types, envelopes and omitted versus null fields | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-102"></a>[SPEC-102](../../spec.md#spec-102) | 5K | Integration | Check all collections, filters, related names and counts | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-103"></a>[SPEC-103](../../spec.md#spec-103) | 5K | Integration | Verify 201, fallback assignment and New-only creation | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-104"></a>[SPEC-104](../../spec.md#spec-104) | 5K | Integration | Verify individual reads and linked IDs | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-105"></a>[SPEC-105](../../spec.md#spec-105) | 5K | Integration | Check partial updates, combined moves and fixed owners | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-106"></a>[SPEC-106](../../spec.md#spec-106) | 5K | Integration | Verify impact counts, routes and blockers | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-107"></a>[SPEC-107](../../spec.md#spec-107) | 5K | Integration | Check 204 and stale confirmation conflict with updated impact | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-113"></a>[SPEC-113](../../spec.md#spec-113) | 5K | Integration | Check 404, 409, 422 and safe unexpected errors | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-003"></a>[SPEC-003](../../spec.md#spec-003) | 5H | E2E | Block linked deletes and confirm scoped cleanup | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-035"></a>[SPEC-035](../../spec.md#spec-035) | 5H | E2E | Check contact fields, main deals and timeline | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-036"></a>[SPEC-036](../../spec.md#spec-036) | 5H | E2E | Check deal links, forecast, actions and history | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-044"></a>[SPEC-044](../../spec.md#spec-044) | 5H | E2E | Check detail actions, legal moves and reassignment links | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-060"></a>[SPEC-060](../../spec.md#spec-060) | 5H | E2E | Edit and delete each activity type on both owners | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-062"></a>[SPEC-062](../../spec.md#spec-062) | 5H | E2E | Verify named confirmation, counts, links and cancellation | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-130"></a>[SPEC-130](../../spec.md#spec-130) | 5H | E2E | Complete list, relationship and cleanup walkthrough | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-002"></a>[SPEC-002](../../spec.md#spec-002) | 5I | E2E | Correct a win then reopen and reconcile dates, history and totals | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-013"></a>[SPEC-013](../../spec.md#spec-013) | 5I | Vitest | Compare tile proportions, order and values on both routes | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-014"></a>[SPEC-014](../../spec.md#spec-014) | 5I | Review | Check Dashboard grid and scrolling headers | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-022"></a>[SPEC-022](../../spec.md#spec-022) | 5I | E2E | Open all five routes and detail links directly | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-024"></a>[SPEC-024](../../spec.md#spec-024) | 5I | Review | Check laptop visibility and one-click Pipeline access | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-025"></a>[SPEC-025](../../spec.md#spec-025) | 5I | E2E | Match summary and link to Pipeline | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-028"></a>[SPEC-028](../../spec.md#spec-028) | 5I | E2E | Group all pending tasks by date and complete from Dashboard | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-029"></a>[SPEC-029](../../spec.md#spec-029) | 5I | E2E | Limit merged recent feed to ten with working owner links | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-094"></a>[SPEC-094](../../spec.md#spec-094) | 5I | E2E | Check empty lists, feeds, six months and six lanes | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-125"></a>[SPEC-125](../../spec.md#spec-125) | 5I | E2E | Reconcile all historical cards with rolling chart data | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-134"></a>[SPEC-134](../../spec.md#spec-134) | 5I | E2E | Reconcile charts across correction, reopen, loss and deletion | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-019"></a>[SPEC-019](../../spec.md#spec-019) | 5J | E2E | Check tab order, modal focus, Escape and focus return | Implemented | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-020"></a>[SPEC-020](../../spec.md#spec-020) | 5J | E2E | Check first error focus, move announcements and status cues | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-023"></a>[SPEC-023](../../spec.md#spec-023) | 5J | E2E | Restore URL, focus and scroll on Back and handle missing records | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-061"></a>[SPEC-061](../../spec.md#spec-061) | 5J | E2E | Complete and reopen tasks and keep them on closure | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-075"></a>[SPEC-075](../../spec.md#spec-075) | 5J | E2E | Check per-deal cents and local rollover at midnight and resume | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-087"></a>[SPEC-087](../../spec.md#spec-087) | 5J | Review | Review all six ownership boundaries and shared components | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-137"></a>[SPEC-137](../../spec.md#spec-137) | 5J | Review | Trace record writes and screen queries to their backend owners | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-138"></a>[SPEC-138](../../spec.md#spec-138) | 5J | Review | Inspect feature-local clients, types, tests and shared UI consumers | Implemented | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-139"></a>[SPEC-139](../../spec.md#spec-139) | 5J | Review | Check import direction, single rule ownership and transaction scope | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-092"></a>[SPEC-092](../../spec.md#spec-092) | 5J | E2E | Refresh all affected routes after moves, edits and renames | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-098"></a>[SPEC-098](../../spec.md#spec-098) | 5J | E2E | Fail refresh after commit and retry only the read | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-126"></a>[SPEC-126](../../spec.md#spec-126) | 5J | E2E | Reproduce Folio baseline, late cards, exact move and restart | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-131"></a>[SPEC-131](../../spec.md#spec-131) | 5J | E2E | Verify $2,500 override delta across restart and both feeds | Verified | [Phase 5](../../STATUS.md#phase-5) |
| <a id="track-spec-133"></a>[SPEC-133](../../spec.md#spec-133) | 5J | E2E | Verify late dates, activity lifecycle and task groups | Verified | [Phase 5](../../STATUS.md#phase-5) |

### Phase 6 — Offline and release verification

Each platform session follows [Manual release evidence](#manual-release-evidence) and supplies results for SPEC-006, SPEC-119 and SPEC-129. The named owners collect evidence across all three platforms. Keep those rows open until 6E compares the reports. If a fix changes the candidate, identify and rerun affected checks on the new revision.

| Block | Needs | Exclusive work area | Deliverable and handoff check |
| --- | --- | --- | --- |
| **6A** Windows verification | 5J | Windows evidence | Run npm test and the online setup, offline start, restart, reset and isolation checks on Windows. Record OS and Chrome versions. |
| **6B** macOS verification | 5J | macOS evidence | Repeat the complete suite and offline startup, edit, restart, reset and isolation checks on macOS. |
| **6C** Linux verification | 5J | Linux evidence | Run the suite, offline startup, edit, restart, reset and isolation checks on Linux. |
| **6D** Visual and workflow review | 5J | Screenshots and manual checklist | Use real Chrome to repeat all actions. Inspect both reference sizes, 1320 px and below, keyboard, contrast and console. |
| **6E** Release decision | 6A, 6B, 6C, 6D | `docs/STATUS.md` and plan evidence | Compare all three platform reports, setup instructions, scope and ten criteria. Record remaining failures and withhold sign-off until resolved. |

**Exit check.** Record evidence for all ten intent criteria on the tested revision. Release requires a real-browser walkthrough and visual review in addition to automated results.

| Spec | Block | Primary proof | Check | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| <a id="track-spec-006"></a>[SPEC-006](../../spec.md#spec-006) | 6A | Review | Cold start offline after one online setup | Blocked | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-119"></a>[SPEC-119](../../spec.md#spec-119) | 6B | Review | Verify prerequisites and offline assets after setup | Blocked | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-129"></a>[SPEC-129](../../spec.md#spec-129) | 6C | E2E | Run fresh start, offline restart and reset on all three OSes | Blocked | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-007"></a>[SPEC-007](../../spec.md#spec-007) | 6D | Review | Compare screens with Folio and brand guidance | Implemented | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-009"></a>[SPEC-009](../../spec.md#spec-009) | 6D | E2E | Complete the daily journey from follow-up to corrected win | Implemented | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-016"></a>[SPEC-016](../../spec.md#spec-016) | 6D | Review | Check 1320 px breakpoint, stacking and overflow below it | Implemented | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-017"></a>[SPEC-017](../../spec.md#spec-017) | 6D | Review | Compare every color role, lane tint, label, USD and date format | Implemented | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-135"></a>[SPEC-135](../../spec.md#spec-135) | 6D | Review | Repeat all workflows visually with clean console | Blocked | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-008"></a>[SPEC-008](../../spec.md#spec-008) | 6E | Review | Review single-user scope, exclusions and local persistence | Verified | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-010"></a>[SPEC-010](../../spec.md#spec-010) | 6E | Review | Reconcile all ten intent criteria | Blocked | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-114"></a>[SPEC-114](../../spec.md#spec-114) | 6E | Review | Review run instructions and unchanged course README | Verified | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-127"></a>[SPEC-127](../../spec.md#spec-127) | 6E | Review | Match evidence to every intent coverage row | Blocked | [Phase 6](../../STATUS.md#phase-6) |
| <a id="track-spec-136"></a>[SPEC-136](../../spec.md#spec-136) | 6E | Review | Record release metadata, findings and unresolved issues | Blocked | [Phase 6](../../STATUS.md#phase-6) |

## Risks

| Risk | Prevention and detection |
| --- | --- |
| Startup, reset or tests overwrite real records | Resolve paths from the project root. Refuse test fixtures on the user database. Preserve empty, unreadable and incompatible files. Stop the app before explicit reset, print the target and roll back invalid samples. Check an existing sentinel record after the suite. |
| Feature dependencies become circular or duplicate rules | Check package imports at each integration. Compose related views in the app and reuse the owning service inside one transaction. Record exceptions and their concrete consumers. |
| Board and editor apply different rules or leave partial moves | Route both through one transaction. Use temporary non-overlapping positions while renumbering. Inject a failure before event insertion and compare the full saved state before and after. |
| A lost response causes duplicate writes or a misleading save indicator | Block duplicate submissions. Distinguish rejection, unknown outcome and refresh failure after commit. Retry reads first and never automatically replay a create or move. |
| Forecasts drift by cents or wins appear in the wrong month | Round each deal in integer cents before summing. Keep expected and actual dates separate. Use local calendar dates for reporting and UTC timestamps for events. Test midnight and year boundaries. |
| Reassignment or deletion silently removes history | Enforce membership and foreign keys. Recheck deletion impact in the transaction, including closed deals. Test a dependency added after confirmation was opened. |
| Static mockup data hides missing wins or unusable layouts | Include every saved win on the board, even outside the chart window. Review long feeds, empty lanes, large amounts, keyboard navigation and scrolling at both target widths. |
| Offline use fails on a clean machine | Install dependencies once, bundle assets and exercise cold starts with external traffic blocked and loopback available on each supported OS. |

## Proof

These are planned checks. Run them through `npm test` with no prestarted services. Fail the command if any suite fails. Give each independent run a temporary database and deterministic dates. Keep the fixed Folio case separate from the rolling sample seed.

### Package review

At each merge, check the changed paths against the block and [package design](../../spec.md#feature-packages-and-dependencies). In 5J, trace a Pipeline move through the Deals client and service to one committed event. Trace task completion from Dashboard through Activities. Verify both screens reuse the same forecast rule, record packages have no reverse dependency on screen queries, and shared modules have concrete consumers. Record the reviewed paths and revision. In 1B, use a populated incompatible database to verify refusal leaves the file unchanged. A future upgrade test belongs with the first schema change.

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
| 4, 9 | On December 29, 2026, load the [15-card Folio fixture](../../spec.md#reference-scenario-from-folio). Verify Annual renewal and Retail pilot are late. Offline, open Pipeline from Dashboard and drop Warehouse fit-out between West coast launch and Platform renewal. Verify index 1, 70%, 15 open deals, $328,000 open and $88,500 rising to $95,700 expected. Check Proposal at $32,000 with $16,000 expected and Negotiation at $86,000 with $60,200 expected. Verify Deals, one new event in both feeds and identical results after refresh and offline restart. |
| 4, 8, 9 | Repeat with a $10,000 Proposal deal overridden to 45%. Moving to Negotiation increases expected revenue by $2,500. Exercise both creation paths and the matrix through board and editor. Test pointer and keyboard reorder, blank space, empty lanes, Escape, outside drops and rejected saves. Verify unchanged history and overrides for reorders. Simulate a lost response and verify no duplicate move. |
| 5, 6 | Log, edit and delete notes, calls and emails on both parent types. Check chronological placement, owner links, overdue, today and upcoming groups, completion from either view, reopening and rescheduling. Closing a deal keeps its tasks. Deleting it removes only its own history and tasks. |
| 6, 8 | Win a deal, change its value and actual month, then reopen. Reconcile counts, revenue, forecast, restored date, late flag and both events. Repeat with Lost from each open stage and verify no win. Check empty months, zero totals and older wins still visible in Won. |
| 7, 10 | Visit all routes at 1366 × 768 and 1600 × 1000. Exercise keyboard-only navigation, direct links, Back, focus restoration, long content, scrolling, chart details, missing records and retry states. Save screenshots for visual review. |

### Manual release evidence

After one online setup on Windows, macOS and Linux, block external networking while allowing loopback. Start with `npm run dev`, verify local fonts and assets, repeat the salesperson journey in Chrome and restart offline. Inspect every section and action by eye against the [brand](../../../.codex/skills/brand/SKILL.md) and Folio screenshots. Check contrast, focus, reduced motion, readable amounts, empty and error states, and a clean console. Record revision, OS, browser, viewport, suite results, manual findings and remaining issues in STATUS.
