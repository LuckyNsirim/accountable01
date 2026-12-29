# Accountable MVP requirements and design

## Concerns and confirmed decisions

These decisions clarify the [MVP intent](intent.md) and apply across all five sections.

| Concern | Confirmed decision |
| --- | --- |
| Forecast accuracy | Use 5%, 15%, 50%, 70%, 100% and 0% for New through Lost, in board order. Allow manual overrides on open deals only. |
| Reopening changes sales figures | Keep the expected date separately. Closing defaults the actual close date to today. The salesperson can edit it on Won and Lost deals. Reopening clears the current actual date, restores the expected date and removes any win from monthly totals. Keep the history of both moves. |
| Deleting linked records can erase sales history | Block deletion of an organization or contact with dependent deals, and of an organization with contacts. Show counts and links to resolve them. Deleting a deal or eligible contact removes its own timeline and tasks after explicit confirmation. |
| A funnel can show current inventory or historical conversion | Show current open value by stage. Label it “Open value by stage” and avoid implying that widths measure conversion. |
| A new lead may have no company yet | Assign contacts without a company to the “independant” organization. Require an organization and a main contact from that organization for a deal. |
| Offline startup depends on local assets and installed packages | Allow a one-time online setup. Bundle fonts and assets locally. Verify subsequent starts with external networking disabled and loopback available. |

## Scope and release goal

One salesperson runs Accountable on one computer. They land on Dashboard, open Pipeline in one click, update a deal and see the same figures, order and history everywhere, even after restarting offline. The local database is the source of truth.

The MVP excludes sign-in, accounts, shared access, remote hosting, user attribution, dark mode, phone layouts, AI, email, calendar and phone integrations, other currencies, extra reports, tags, custom fields, configurable stages, import and export. ERP and team workflows are future work.

## Screens and interaction

Use a persistent left navigation rail in this order: Dashboard, Organizations, Contacts, Deals, Pipeline. Give each section and record a browser route. Preserve list search, sorting and filters when returning from a record. Open create and edit forms in a side panel. Keep input on validation or save failure and identify the field or action that needs attention.

### Dashboard

Place **Open pipeline** beside the page title. At laptop width keep the action, open totals and monthly trends visible without scrolling past a welcome panel.

| Position | Content and behavior |
| --- | --- |
| Top row | Open value and expected revenue, with an open deal count. Link to Pipeline. |
| Middle left, wide | Line chart of revenue won in USD and aligned bar chart of deals won. Use the same six calendar months ending this month, oldest first. Include zero months. Show exact month, amount and count on hover or focus. |
| Middle right | Four horizontal funnel bands in open stage order. Scale each width to the largest current stage value. Show stage, count and USD value even when zero. |
| Lower left | Follow-ups grouped into Overdue, Today and Upcoming, earliest due first. Include every unfinished dated activity, its owner link, description, date and Mark done action. |
| Lower right | Ten most recent activities and stage changes across all records, newest first. Show time, description and a link to the contact or deal. |

Count each currently Won deal once in the month of its actual close date. Sum its full current value for revenue won. Changing a win’s actual close month moves both its count and revenue to the new month. Exclude Lost and open deals. Recalculate after edits, deletion, closing and reopening. Show zero totals, empty charts with labeled axes and helpful empty lists when there is no data.

### Lists and record pages

Every table, including related tables, supports case-insensitive substring search across displayed text, sortable data headings with direction indicators, Add, and Edit and Delete on each row. Sort amounts and dates by value. Combine search and filters. Distinguish an empty list from no matches and offer Add or Clear filters as appropriate. Select a name to open its record. Prefill known relationships when adding from a related list.

| Section | Table columns | Record page |
| --- | --- | --- |
| Organizations | Name, industry, website, contact count, deal count | Company details and notes, linked contacts and deals |
| Contacts | Name, status, organization, job title, email, phone | Contact details, organization link, deals as main contact, activity timeline and Log activity |
| Deals | Name, organization, main contact, stage, value, probability, close date | Linked organization and contact, deal fields, expected revenue when open, stage actions, timeline and Log activity |

Contacts has an All, Lead, Qualified or Customer status filter. A lead is a contact. When no company is selected, assign the contact to the shared “independant” organization. Create that organization if missing. Show it in the contact list and allow reassignment when the company becomes known. Changing a deal stage leaves contact status unchanged. Show “Late” with a visible alert and expected date on both the row and card when an open deal is past its expected date. Today is on time. Closed deals show their actual close date. Editing this date leaves the expected date and stage history intact. Reopening clears the actual date and uses the saved expected date to determine lateness.

### Pipeline and deal editing

Show open value and expected revenue above six columns. Each header shows stage, count, total value and expected revenue for its own cards. Closed columns use their fixed probabilities and contribute nothing to the board's open totals. Keep headers visible while scrolling. Allow horizontal scrolling when six readable columns cannot fit.

Cards show deal name, organization, USD value, probability, close date and any Late indicator. Select a card to open its deal. Put **Add deal** in New. Both creation paths start at New with its default probability and append to that column.

| Current stage | Default | Allowed destinations |
| --- | ---: | --- |
| New | 5% | Qualified, Lost |
| Qualified | 15% | Proposal, Lost |
| Proposal | 50% | Negotiation, Lost |
| Negotiation | 70% | Won, Lost |
| Won | 100% | Negotiation |
| Lost | 0% | The open stage immediately before loss |

Apply this matrix in the editor, board and backend. Offer only valid destinations and explain rejected moves. On each stage change replace any override with the destination default, update dates, remember the source open stage on closure and append one immutable event such as “Moved from Proposal to Negotiation”. Reopening follows the same rule. Only open deals allow manual probability changes. Ordinary edits retain any override unless the user changes it. A stage change takes precedence over a probability submitted in the same edit.

Show an insertion marker before, between or after cards, including in an empty column. Accept drops throughout the allowed column, including blank space below its last card. Provide keyboard controls for moving and reordering. Within a column change only order. A move from the editor appends to the destination. Preserve the relative order of all other cards.

Update cards and totals immediately on a valid drop. Disable overlapping moves while saving. On failure restore the last saved state and show the reason. Rejected changes must leave stage, position, dates, probability, totals and history intact.

### Activities and deletion

Log a Note, Call or Email against exactly one contact or deal. Default the time to now. Allow editing and deleting manual entries and setting or clearing a follow-up date. Show entries newest first by occurrence time, with a stable tie break. Merge stage events into the deal timeline and recent activity. Log each move once, including reopening.

An unfinished dated activity is a dashboard task. Marking it done from either view removes the task and keeps the timeline entry. Allow reopening it from the timeline. Clearing the date clears completion. Closing a deal leaves its tasks intact.

Every Delete action opens a confirmation naming the record and counting affected links, timeline entries and unfinished tasks where applicable. Explain any block before offering deletion. For example, “Acme has 2 contacts and 1 deal. Reassign or delete them first.” For an eligible deal, “Delete Spring renewal and its 4 timeline entries, including 1 open follow-up? The company and contact will stay.” Cancel changes nothing. Recheck dependencies at save time.

## Data and calculations

Each record has a stable ID. Trim text and reject blank required names and descriptions. Validate supplied email and website formats. Optional fields may be empty.

| Record | Required data | Additional data and constraints |
| --- | --- | --- |
| Organization | Name | Website, industry, notes |
| Contact | Name, status (default Lead), organization ID | Email, phone, job title. Block reassignment that would invalidate a deal. |
| Deal | Name, organization ID, main contact ID, nonnegative USD value, expected close date | Stage, whole percentage from 0 to 100, last open stage, actual close date, position within stage. Validate the contact and company together. |
| Activity | Type, description, occurrence timestamp, one parent ID | Follow-up date, done flag (default false) |
| Stage event | Deal ID, previous stage, new stage, occurrence timestamp | System history only. No separate user-managed section. |

Store money in integer cents. Round each deal's value times its probability divided by 100 to the nearest cent, half up, then sum those amounts for expected revenue. Sum face values for total value. Use the same calculation in every view. Store calendar dates without a time zone and event timestamps in UTC. Use the computer's local calendar for display, monthly buckets, lateness and follow-ups. Refresh date-sensitive labels at local midnight and on return to the app.

## Visual design

Follow the [Accountable brand](../.codex/skills/brand/SKILL.md). Use light mode on laptop and desktop. Set white rounded cards and panels on `#F0F4F5` with generous spacing, no outlines, one-edge decorations or page-top rule. Use solid fills. Use Midnight `#073B4C` for text on light surfaces and Sea Mist `#CDD8DB` on dark surfaces.

Use Instrument Sans for headings and body, JetBrains Mono for numbers, currency and identifiers, and Instrument Serif only for an occasional quote or tagline. Right-align monetary columns. Always include currency, for example **USD 12,500.00**. Use short, plain business labels.

Use Sea Green `#06D6A0` for primary actions, Marigold `#FFC145` for secondary and Coral `#F78C6B` for tertiary, all with Midnight text. Use Cerulean `#118AB2` for information and Raspberry `#EF476F` for alerts with white text. Apply those five colors in that order for adjacent series. Use the first four for open stages, a labeled Sea Green check for Won and a neutral Lost label. Darken green and gold when used as small text on light surfaces. Pair color with labels or icons, provide visible keyboard focus and give charts accessible text equivalents.

## Implementation design

Follow [TECH_STACK.md](TECH_STACK.md). Use Node.js 26 (24+ supported), TypeScript, React and Vite in the `frontend/` npm workspace. Prefer TanStack Table, Recharts and dnd-kit for tables, charts and sortable cards. Bundle dependencies, fonts and icons locally. Bind both services to loopback. Use a relative JSON API under `/api` forwarded to FastAPI during development.

Use Python 3.12 with uv in `backend/`, with `pyproject.toml` and `uv.lock` at the root. Use SQLAlchemy Core exclusively for database access, with a persistent local SQLite file and enforced relationships. Keep validation, transitions, aggregation and deletion rules in backend services shared by all views.

| API surface | Responsibility |
| --- | --- |
| Organizations, contacts, deals and activities | Collection reads and creates, individual reads, edits and deletes. Return linked records or IDs and deletion impact. Read small local lists into the client for sorting and filtering. |
| Deal updates | Accept an optional target stage and insertion position. Use the same update operation for form saves, moves and reorders. Validate against persisted state before writing. |
| Pipeline and dashboard reads | Return ordered cards and aggregates, monthly series, stage values, tasks and recent activity as appropriate. |
| Contact and deal timelines | Return ordered manual activities and applicable system events. |

In one transaction remove the moving ID from its source order, insert at the requested zero-based index in the resulting destination list, renumber affected columns, save deal changes and write any event. Roll back the whole operation on failure. Commit deletions and dependent cleanup together. After each successful mutation refresh affected lists, details, timelines, board and dashboard from persisted data. Show actionable errors with a retry option for failed reads.

### Startup and sample data

Document prerequisites, setup, local URL and these root commands in [STATUS.md](STATUS.md) when implemented. Keep the course README unchanged. Use cross-platform scripts with no network fetch on normal startup.

| Command | Contract |
| --- | --- |
| `npm run dev` | Start both services and print the browser URL. Open the root route on Dashboard. Initialize and seed only a new database. An intentionally emptied database stays empty. |
| `npm run seed` | Explicitly replace local CRM data with the sample set in a transaction. Document that this discards edits. |
| `npm test` | Run all suites, fail on any failure and manage test services automatically. Use isolated temporary databases throughout. |

Use fictional companies in several industries, all contact statuses, every stage, multiple cards per open stage, wins and losses spread over recent months, future and late closes, notes, calls, emails and completed, overdue, today and upcoming tasks. Generate dates relative to initialization. Include coherent stage histories and saved last open stages so sample deals can be reopened.

## Release checks

Use pytest for backend rules and persistence, Vitest for UI behavior and Playwright Test in `e2e/` with installed Google Chrome for complete workflows. Run the following checks against an isolated database.

1. Verify startup on Windows, macOS and Linux. Confirm Dashboard loads first, every screen has sample data and an offline restart preserves edits. Verify reset restores samples.
2. On each list add, search, sort, open, edit, cancel deletion and delete. Create a lead without a company, verify its “independant” link and reassign it. Verify deals reject a main contact from another organization. Check status filters, relationship links, blocked deletions, confirmed cleanup and persistence after restart.
3. Offline, open Pipeline from Dashboard. Move a USD 10,000.00 Proposal deal with a 45% override between two Negotiation cards. Expect 70%, unchanged open value and an increase of USD 2,500.00 in open expected revenue. Verify both column totals, Deals, timeline and recent activity. Refresh and restart offline. Verify the exact order and all figures again.
4. Exercise both creation paths and every transition in the matrix through board and editor. Reject skips, backward moves and incorrect reopenings, including direct API requests. Verify only open deals accept probability overrides. Check rollback on failed saves. Reorder at top, middle and bottom and drop into an empty column. Verify reordering preserves overrides and adds no history.
5. Check late, today and future dates on cards and rows. Log, edit and delete all activity types on both parent types. Complete and reopen tasks. Verify dashboard groups, newest-first history and local date boundaries.
6. Reconcile charts and forecasts against known data, including rounding, empty months, closing, reopening and deletion. Edit a win’s actual close date into the previous month. Verify its count and revenue move together. Reopen it and verify both disappear, the expected date returns and both stage events remain. Repeat with a loss and verify won totals stay unchanged.
7. Before release, have a person repeat the workflows in a real browser, inspect every section and action against the brand at laptop and desktop widths, check keyboard access and confirm a clean browser console. Record findings and resolve defects before sign-off.
