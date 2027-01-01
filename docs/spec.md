# Accountable product specification

## Problem

A small business keeps track of its customers and sales in spreadsheets, inboxes and people's heads. Nobody can see at a glance which companies we deal with, who our contacts are, what's in the sales pipeline, what happened last with a customer or what needs doing next.

## 1. Product and scope

Accountable is a local sales CRM for one salesperson. It brings companies, people, sales opportunities (deals) and activities together on one computer. The salesperson can check the forecast, follow up with a customer and move a deal forward without entering the same information twice.

This specification defines current product behavior. The `SPEC` identifiers give individual requirements stable references in tests and reviews.

| Topic | Where to look |
| --- | --- |
| Using Accountable | [Folio design](#2-folio-design-system), [screens and workflows](#3-screens-and-workflows), [business rules](#4-business-rules) |
| How changes are saved and reported | [Data and calculations](#5-data-model-and-integrity), [application design](#6-application-design), [JSON API](#7-json-api) |
| Running and checking the product | [Local operation](#8-local-operation), [verification and release](#9-verification-and-release) |

### Rules shared across screens

| Topic | Product behavior |
| --- | --- |
| <a id="spec-001"></a>`SPEC-001` Forecast | Each stage has a [default probability](#deal-lifecycle). Only open deals accept overrides. Each stage change resets the probability. |
| <a id="spec-002"></a>`SPEC-002` Closing and reopening | Closing records the actual close date separately from the expected date. Reopening restores the expected date, removes any current win from the charts and keeps both moves in history. |
| <a id="spec-003"></a>`SPEC-003` Deletion | Contacts and deals can block deletion of a linked record. The confirmation shows blockers and the history and follow-ups that deletion would remove. |
| <a id="spec-004"></a>`SPEC-004` Stage values | “Open value by stage” shows how much business is currently in each open stage. Band widths measure deal value, independent of historical conversion rates. |
| <a id="spec-005"></a>`SPEC-005` Relationships | Contacts without a known company share the “independant” organization. A deal requires an organization and a main contact from that organization. |
| <a id="spec-006"></a>`SPEC-006` Offline use | After [one online setup](#8-local-operation), startup, everyday work and restart need only local networking. SQLite stores committed changes on disk. |

### Scope and presentation

<a id="spec-007"></a>`SPEC-007` Accountable uses the Folio design in [light and dark modes](#light-and-dark-modes) on laptops and desktops. Light mode is the default. The [brand guidelines](../.codex/skills/brand/SKILL.md) cover both modes. The [Dashboard](mockups/folio-dashboard.html) and [Pipeline](mockups/folio-pipeline.html) mockups and their [shared styles](mockups/assets/screens.css) illustrate light mode.

<a id="spec-008"></a>`SPEC-008` The product runs locally without sign-in, accounts, shared access, user attribution or remote hosting. Sales use US dollars and reporting is confined to Dashboard. There are no configurable stages, tags, custom fields, imports, exports, ERP or AI features. Calls and emails are logged manually. The app has no phone layout and no email, phone or calendar integrations.

### Daily workflow

<a id="spec-009"></a>`SPEC-009` The salesperson starts on **Dashboard** and can open **Pipeline** in one click. All five sections use the same records.

1. **Dashboard** shows the open forecast, six months of wins, open value by stage, follow-ups and recent activity. Open a task's contact or deal to see what happened last.
2. **Organizations** groups the people and deals associated with each company.
3. **Contacts** tracks leads, qualified contacts and customers. Log a note, call or email and schedule the next follow-up.
4. **Deals** records each opportunity, its main contact, value, probability, close dates and history.
5. **Pipeline** shows those deals as cards. Move them as sales progress, put them in priority order and revisit closed deals.

<a id="spec-010"></a>`SPEC-010` For example, moving a $10,000 deal from Proposal at 45% to Negotiation at 70% raises expected revenue by $2,500. The open value stays the same. The board shows the new order and totals immediately. Deals shows the new stage and probability. One move appears in the timeline and recent activity. All of these results survive a refresh or an offline restart.

## 2. Folio design system

### Light and dark modes

Every page in all five sections, including record pages, has a switch labeled **Dark mode** in the left rail, directly above the local save indicator. Turning it on or off changes the colors immediately without leaving the page or reloading it.

Accountable remembers the choice in the current browser profile across navigation, reloads and restarts. Direct links open in the saved mode, even offline. With no saved choice, the switch is off and the app opens in light mode. The device's appearance setting has no effect.

The preference belongs to the current app address. If the browser blocks reading it, Accountable opens in light mode. If saving the preference fails, the selected mode stays active until the page reloads.

Both modes use the same layout, typography and spacing. Apart from the switch, light mode preserves the original Folio appearance. Charts, tooltips, tables, forms, dialogs and messages all follow the selected mode. This includes loading and empty states, validation errors and save results.

### Desktop layout

Light mode · [Folio Dashboard screenshot](mockups/folio-dashboard.png) · [Folio Pipeline screenshot](mockups/folio-pipeline.png)

| Element | Specification at desktop width |
| --- | --- |
| <a id="spec-011"></a>`SPEC-011` Shell | Fixed 180 px left rail. Main area with 24 px outer padding. Keep the route title, date and primary action on one row with 18 px below. |
| Rail | Use the three-color Accountable mark and wordmark. Left-align 14 px labels and outline icons. Highlight the active section with a rounded rectangle. Keep the Dark mode switch and local save indicator visible at the bottom. In short windows, reduce vertical spacing and let the navigation links scroll independently if needed. |
| Panels | Use an 11 px corner radius, 19 px vertical and 22 px horizontal padding, 14 px gaps. Avoid outlines, edge stripes, gradients and a rule across the page top. Use spacing to group content. |
| <a id="spec-012"></a>`SPEC-012` Type | Instrument Sans for titles (30 px bold), panel headings (21 px bold), body (15 px), controls (14 px) and secondary copy (13 px). JetBrains Mono for numeric details such as dates and amounts. Both fonts and Lucide outline icons load locally. |
| <a id="spec-013"></a>`SPEC-013` Summary | Three adjacent tiles in the same order on Dashboard and Pipeline. Use relative widths 1.15, 1.15 and 0.85. Set 14 px labels above 32 px semibold figures, with a large line icon aligned right. Use a briefcase, target and stack respectively. |
| <a id="spec-014"></a>`SPEC-014` Dashboard grid | Two aligned columns, 1.35 to 1, right column at least 390 px. Pair the sales chart with stage value, then follow-ups with recent activity. Keep section headings visible while scrolling long feeds. |
| <a id="spec-015"></a>`SPEC-015` Pipeline grid | Six equal lanes, minimum 182 px each, 10 px gutters. Sticky 10 px radius headers with 11 by 13 px padding. Cards use 9 px radius, 12 by 13 px padding and 7 px vertical gaps. |
| <a id="spec-016"></a>`SPEC-016` Smaller laptops | At 1320 px and below, main padding shrinks to 20 px, summary figures to 27 px and icons to 30 px. The Dashboard columns have minimum widths of 490 and 352 px. At 1076 px and below, panels and tiles stack. Wide tables and the board scroll inside their own areas. The rail stays labeled. |

### Color, content and controls

| <a id="spec-017"></a>`SPEC-017` Surface or role | Light mode | Dark mode |
| --- | --- | --- |
| Page | Mist `#F0F4F5` | `#04232E` |
| Rail, panels, cards and dialogs | White `#FFFFFF` | Black `#000000` |
| Body text | Midnight `#073B4C` | Sea Mist `#CDD8DB` |
| Active section | Midnight fill and light text | A distinct fill against the black rail with a legible label and icon |
| Pipeline headers | 31% stage color mixed with white, Midnight labels and white count badges | Tint the dark surface with the stage color. Use Sea Mist labels and dark count badges. |
| Late and Delete | Late uses dark Raspberry `#BC254A`. Delete uses `#AB2044` on `#FFEDF2`. | Use lighter Raspberry text on dark surfaces. |

| Role in both modes | Folio color |
| --- | --- |
| Open value, New, primary action | Sea Green `#06D6A0` |
| Expected revenue, Qualified, secondary emphasis | Marigold `#FFC145` |
| Open deals, Proposal, tertiary emphasis | Coral `#F78C6B` |
| Negotiation and information | Cerulean `#118AB2` |
| Alerts and destructive actions | Raspberry `#EF476F` adjusted for contrast. Pair the Late label with a warning icon. |
| Won and Lost | Sea Green check and Won label, neutral Sea Mist and Lost label |

Keep the saturated summary tiles and stage colors in both modes wherever contrast allows. Use Midnight text on Sea Green, Marigold and Coral fills. Use white text on solid information and alert fills, darkening the fill where needed for legibility.

Use short business labels, sentence case and no exclamation marks. Display USD as **$12,500** or **$12,500.50** when cents matter. Use **USD** in chart legends and currency input labels. Right-align numeric table cells. Abbreviate money only on axes. Show the year on cross-year dates and expose the full date to assistive technology.

### Interaction and accessibility

- <a id="spec-018"></a>`SPEC-018` Use semantic navigation, real links for records, labeled inputs and buttons. Indicate the active route and sorted column programmatically. The Dark mode switch shows its on or off state and exposes its label and state to assistive technology. Provide a visible focus ring in both modes and an accessible name for each icon-only action.
- <a id="spec-019"></a>`SPEC-019` Keep all actions available by keyboard. Tab follows visual order. Focus a panel heading or first field on open, keep modal focus inside and restore focus to the trigger on close. Escape cancels a drag or requests dismissal of the top panel.
- <a id="spec-020"></a>`SPEC-020` Show errors in text beside the affected field, focus the first error and announce save results and moves. Pair status colors with words or symbols. Check contrast at actual text sizes in both modes. For colored text, especially Sea Green and Marigold, use darker variants on light surfaces and lighter variants on dark surfaces as needed.
- <a id="spec-021"></a>`SPEC-021` Each month has keyboard and pointer details. Expand **Sales data** to read the exact values in a table. The charts render without animation.

## 3. Screens and workflows

### Navigation and routing

| <a id="spec-022"></a>`SPEC-022` Rail entry in display order | Route | Record route |
| --- | --- | --- |
| Dashboard | `/` | Landing page |
| Organizations | `/organizations` | `/organizations/:id` |
| Contacts | `/contacts` | `/contacts/:id` |
| Deals | `/deals` | `/deals/:id` |
| Pipeline | `/pipeline` | Cards link to `/deals/:id` |

<a id="spec-023"></a>`SPEC-023` Direct links and refresh work on every route. List URLs retain the search term, status filter, sort column and direction. Related tables track these independently. Back restores focus and scroll to the originating link, including the specific feed entry or card. An unavailable record links back to its list. The heading shows the local date.

### Dashboard

<a id="spec-024"></a>`SPEC-024` **Open pipeline** beside the page title takes the salesperson straight to the board. The opening view prioritizes open totals and monthly sales trends.

| Position | Content and behavior |
| --- | --- |
| <a id="spec-025"></a>`SPEC-025` Top row | Open value and expected revenue, with an open deal count. Link to Pipeline. |
| <a id="spec-026"></a>`SPEC-026` Middle left, wide | A green line with point markers and amount labels above an aligned Coral bar chart with deal counts inside the bars. Use dark green in light mode and a lighter green against black in dark mode. Label the series Revenue won (USD) and Deals won. Use the same six calendar months ending this month, oldest first. Include zero months. Show exact month, amount and count on hover or focus. |
| <a id="spec-027"></a>`SPEC-027` Middle right | Four horizontal funnel bands in open stage order. Scale each width to the largest current stage value. Show stage, count and USD value even when zero. |
| <a id="spec-028"></a>`SPEC-028` Lower left | Follow-ups grouped into Overdue, Today and Upcoming, earliest due first. Include every unfinished dated activity, its owner link, description, date and Mark done action. |
| <a id="spec-029"></a>`SPEC-029` Lower right | Ten most recent activities and stage changes across all records, newest first. Show time, description and a link to the contact or deal. |

<a id="spec-030"></a>`SPEC-030` Each currently Won deal contributes one win and its full current value to the month of its actual close date. Correcting that date moves both figures. Editing value changes revenue. Deleting or reopening the deal removes its contribution. Lost and open deals contribute nothing. Empty months stay visible with zero totals.

<a id="spec-031"></a>`SPEC-031` Use a shared month axis. Calculate the window from the first day of the month five months ago through the end of this month, including year boundaries. Plot revenue and count on independent scales starting at zero. Display a zero count above the baseline if the bar has no height. The four stage tracks are left-aligned, 13 px high, with each width equal to its open value divided by the maximum. When all four values are zero, render only the empty tracks.

<a id="spec-032"></a>`SPEC-032` Follow-up rows have a completion checkbox, description, linked record name and right-aligned due date. Show the total unfinished count in the heading. Omit empty groups. Activity rows use a type icon, linked record name, description and time today or date for older entries. A stage change in recent activity must use the same wording as the deal timeline. Open the relevant contact or deal on selection.

### Lists and record pages

<a id="spec-033"></a>`SPEC-033` The Organizations, Contacts and Deals tables, including related tables, support search, sorting and Add. Select a name to open the record. Edit and Delete are separate actions on each row. Adding from a related table prefills the known organization and, for a contact’s deals, the main contact.

| Section | Table columns | Record page |
| --- | --- | --- |
| <a id="spec-034"></a>`SPEC-034` Organizations | Name, industry, website, contact count, deal count | Company details and notes, linked contacts and deals |
| <a id="spec-035"></a>`SPEC-035` Contacts | Name, status, organization, job title, email, phone | Contact details, organization link, deals as main contact, activity timeline and Log activity |
| <a id="spec-036"></a>`SPEC-036` Deals | Name, organization, main contact, stage, value, probability, close date | Organization and contact links, expected and actual dates, expected revenue, stage changes through Edit, timeline and Log activity |

<a id="spec-037"></a>`SPEC-037` Filter Contacts by All, Lead, Qualified or Customer. A lead is a contact with Lead status. A deal’s stage never changes its contact’s status. Contacts assigned to “independant” can move to a known organization once they have no dependent deals.

An open deal is **Late** when its expected date is before the local day. Today is on time. Both the Deals row and Pipeline card flag late deals. Closed deals display their actual date. Reopening restores the saved expected date and recalculates lateness.

### List controls and record forms

<a id="spec-038"></a>`SPEC-038` Search matches any part of the displayed text, including “Late”, ignoring case and surrounding spaces. It combines with the status filter. The toolbar shows the result count and Add action. An empty collection and a search with no matches have different messages. Clear filters keeps the scope of a related list.

Organizations and Contacts default to name ascending. Deals defaults to close date ascending. Selecting a heading sorts by that column and selecting it again reverses direction. Dates and amounts sort by value, stages by board order. Empty values come last and ID breaks ties.

<a id="spec-039"></a>`SPEC-039` Forms open in a 440 px right-side panel with a scrollable body, labeled required fields and Save and Cancel controls. Saving a company, contact or deal returns to the originating view with a link to the saved record, even if filters hide it. Validation failures preserve the draft. Cancel asks for confirmation before discarding edits. Navigating away also warns about unsaved changes.

| Form | Field order and behavior |
| --- | --- |
| <a id="spec-040"></a>`SPEC-040` Organization | Name, website, industry, notes. Show contacts and deals as separate related tables on the detail page. |
| <a id="spec-041"></a>`SPEC-041` Contact | Name, status, organization, job title, email, phone. Default Lead. An empty company selection explains the “independant” assignment before saving. Show contact details, linked deals and timeline. |
| <a id="spec-042"></a>`SPEC-042` Deal | Name, organization, main contact, value (USD), expected date, stage, probability and, while closed, actual date. Changing organization clears the main contact and limits choices to people at the new company. **Add contact** opens a nested form with that company prefilled. Saving the contact selects it in the unfinished deal. |
| <a id="spec-043"></a>`SPEC-043` Activity | Read-only parent, type (default Note), description, local occurrence date and time, optional follow-up date. Done is available when editing a saved follow-up with its original date. |

<a id="spec-044"></a>`SPEC-044` Detail pages show the name, applicable status or stage, Edit and Delete. Contact and deal timelines include Log activity. The deal editor offers only legal stages. Changing a deal’s company requires a matching main contact in the same save. A blocked contact reassignment links to the deals that need a new main contact.

### Pipeline

<a id="spec-045"></a>`SPEC-045` The same three summary tiles as Dashboard sit above six stage columns. Each sticky header shows its stage, deal count, total value and expected revenue. Closed columns use fixed probabilities and contribute nothing to the open totals. The board scrolls horizontally when necessary.

<a id="spec-046"></a>`SPEC-046` **Add deal** in New opens the same editor as Deals. Both paths append the new deal to New at 5%. Each card links to its deal.

<a id="spec-047"></a>`SPEC-047` Cards show the USD amount opposite a probability badge, followed by the deal name, organization and close date. Late deals have a warning icon and Late label. Empty columns retain zero totals and a drop area. Won and Lost include all closed cards, even those outside the six-month chart window.

<a id="spec-048"></a>`SPEC-048` **Pointer.** Click to open a deal. Drag to see the original card dimmed, eligible columns highlighted and the insertion marker. The pointer’s position relative to each card midpoint selects the gap, including while scrolling. Dropping outside an eligible column or pressing Escape cancels the move.

<a id="spec-049"></a>`SPEC-049` **Keyboard.** Enter opens a focused card. Space picks it up, Left and Right visit allowed columns, and Up and Down change the insertion position. Space commits and Escape cancels. Tab or Shift+Tab cancels and continues normal navigation. The board announces the destination, position and result and returns focus to the card after a save.

## 4. Business rules

### Deal lifecycle

| <a id="spec-050"></a>`SPEC-050` Current stage | Default | Allowed destinations |
| --- | ---: | --- |
| New | 5% | Qualified, Lost |
| Qualified | 15% | Proposal, Lost |
| Proposal | 50% | Negotiation, Lost |
| Negotiation | 70% | Won, Lost |
| Won | 100% | Negotiation |
| Lost | 0% | The open stage immediately before loss |

<a id="spec-051"></a>`SPEC-051` Apply this matrix in the editor, board and backend. Offer only valid destinations and explain rejected moves. On each stage change replace any override with the destination default, update dates, remember the source open stage on closure and append one immutable event such as “Moved from Proposal to Negotiation”. Reopening follows the same rule. Only open deals allow manual probability changes. Ordinary edits retain any override unless the user changes it. A stage change takes precedence over a probability submitted in the same edit.

<a id="spec-052"></a>`SPEC-052` Show an insertion marker before, between or after cards, including in an empty column. Accept drops throughout the allowed column, including blank space below its last card. Provide keyboard controls for moving and reordering. Within a column change only order. A move from the editor appends to the destination. Preserve the relative order of all other cards.

<a id="spec-053"></a>`SPEC-053` A valid drop previews the new cards and totals immediately and locks further moves while saving. If a refresh replaces the board during a drag, the drop is cancelled. A rejected move restores the saved board and explains the failure. Stage, position, dates, probability, totals and history remain unchanged.

### Dates and history

| Operation | Stored changes and reporting effect |
| --- | --- |
| <a id="spec-054"></a>`SPEC-054` Create | Save New at 5%, expected date required, actual date and last open stage empty. Creation produces no stage-change event. |
| <a id="spec-055"></a>`SPEC-055` Advance or lose | Read the source from storage. Advancing between open stages preserves the expected date and leaves closure fields empty. Capture the source open stage on closure and set actual date to local today. Preserve the expected date. A loss removes open value and contributes no win. |
| <a id="spec-056"></a>`SPEC-056` Win | Only from Negotiation. Remove from open counts and forecast. Add one win and full face value in the actual close month. |
| <a id="spec-057"></a>`SPEC-057` Edit a closed deal | Permit actual date correction and ordinary details. Keep the expected date intact. A value or actual date correction recomputes reports without changing the original event timestamp. |
| <a id="spec-058"></a>`SPEC-058` Reopen | Use the stored last open stage, clear actual date and last open marker, retain expected date, restore stage probability and recalculate Late. Reverse the current win if applicable. Keep prior events. |
| <a id="spec-059"></a>`SPEC-059` Reorder | Preserve all business fields and events. A drop in the same gap is a no-op. |

### Activities and deletion

<a id="spec-060"></a>`SPEC-060` Log a Note, Call or Email against exactly one contact or deal. Default the time to now. Allow editing and deleting manual entries and setting or clearing a follow-up date. Show entries newest first by occurrence time, with a stable tie break. Merge stage events into the deal timeline and recent activity. Log each move once, including reopening.

<a id="spec-061"></a>`SPEC-061` An unfinished dated activity is a Dashboard task. Selecting **Mark done** on Dashboard or the timeline removes the task and keeps the entry. Selecting **Reopen** on the timeline restores it. Closing a deal leaves its tasks intact. Completion controls are disabled while refreshing or after a read failure until fresh data arrives.

<a id="spec-062"></a>`SPEC-062` Delete opens a confirmation naming the record and counting its timeline entries and open follow-ups. Blockers appear as links to the related records with counts. Deletion is unavailable while blocked or awaiting a preview. Cancel changes nothing. The server checks dependencies and counts again before deleting.

<a id="spec-063"></a>`SPEC-063` A new follow-up starts unfinished. Changing or clearing the saved date resets completion. Editing the description or restoring the original date before saving preserves completion. Each activity can yield at most one task. A deal activity stays with the deal when its main contact changes.

| Delete target | Blockers | Removed together on confirmation |
| --- | --- | --- |
| <a id="spec-064"></a>`SPEC-064` Organization | Any contact or deal, including closed deals | Organization only |
| <a id="spec-065"></a>`SPEC-065` Contact | Any deal naming it as main contact | Contact and its manual activities |
| <a id="spec-066"></a>`SPEC-066` Deal | None | Deal, manual activities and stage events. Compact its column and recalculate totals. |
| <a id="spec-067"></a>`SPEC-067` Manual activity | None | That activity and its derived task |
| <a id="spec-068"></a>`SPEC-068` Stage event | No standalone action | Removed only with its deal |

## 5. Data model and integrity

<a id="spec-069"></a>`SPEC-069` Each record has a stable ID. Trim text and reject blank required names and descriptions. Validate supplied email and website formats. Optional fields may be empty.

| Record | Required data | Additional data and constraints |
| --- | --- | --- |
| <a id="spec-070"></a>`SPEC-070` Organization | Name | Website, industry, notes |
| <a id="spec-071"></a>`SPEC-071` Contact | Name, status (default Lead), organization ID | Email, phone, job title. Block reassignment that would invalidate a deal. |
| <a id="spec-072"></a>`SPEC-072` Deal | Name, organization ID, main contact ID, USD value from $0 to $90,071,992,547,409.91, expected close date | Stage, whole percentage from 0 to 100, last open stage, actual close date and position within stage. The main contact belongs to the chosen company. |
| <a id="spec-073"></a>`SPEC-073` Activity | Type, description, occurrence timestamp, one parent ID | Follow-up date, done flag (default false) |
| <a id="spec-074"></a>`SPEC-074` Stage event | Deal ID, previous stage, new stage, occurrence timestamp | System history only. No separate user-managed section. |

<a id="spec-075"></a>`SPEC-075` Store money in integer cents. Round each deal's value times its probability divided by 100 to the nearest cent, half up, then sum those amounts for expected revenue. Sum face values for total value. Use the same calculation in every view. Store calendar dates without a time zone and event timestamps in UTC. Use the computer's local calendar for display, monthly buckets, lateness and follow-ups. Refresh date-sensitive labels at local midnight and on return to the app.

### Persistence contract

<a id="spec-076"></a>`SPEC-076` Use integer primary keys generated by the database. The names below are shared by storage and JSON unless explicitly described as derived. All fields are required unless marked with `?`. Missing optional text is stored as null. Store user-entered descriptions as plain text and render them as text.

| <a id="spec-077"></a>`SPEC-077` Table | Fields besides `id` | Constraints |
| --- | --- | --- |
| `organizations` | `name`, `website?`, `industry?`, `notes?` | Website uses HTTP or HTTPS. Resolve the shared “independant” name after trimming and case folding. Avoid duplicates during assignment. |
| `contacts` | `organization_id`, `name`, `status`, `email?`, `phone?`, `job_title?` | Existing organization. Status is lead, qualified or customer. Preserve phone punctuation and leading zeroes. |
| `deals` | `organization_id`, `main_contact_id`, `name`, `value_cents`, `stage`, `probability`, `expected_close_date`, `actual_close_date?`, `last_open_stage?`, `position` | Nonnegative integer cents. Reject input beyond two decimal places. Open deals have neither closure field. Closed deals require both. Won requires Negotiation as last open stage. |
| `activities` | `contact_id?`, `deal_id?`, `type`, `description`, `occurred_at`, `follow_up_date?`, `done` | Exactly one parent. Type is note, call or email. Require a date when done. |
| `stage_events` | `deal_id`, `from_stage`, `to_stage`, `occurred_at` | Distinct valid stages. Append only through the move operation. Store stage codes and render the message from their labels. |

<a id="spec-078"></a>`SPEC-078` Use foreign keys with restricted deletion for organization and main contact links. Enforce company membership on both sides of every edit. Remove owned activities and events in the parent deletion transaction. Resolve the shared fallback organization and create the contact in one transaction. If an unused fallback was deleted, recreate it on the next unassigned contact.

<a id="spec-079"></a>`SPEC-079` Index contacts by organization, deals by organization and main contact, activities by each parent and occurrence time, unfinished tasks by due date, and events by deal and time. Keep a unique ordered pair of stage and position. Use a temporary non-overlapping position range during renumbering to avoid transient duplicate positions.

### Derived values

- <a id="spec-080"></a>`SPEC-080` **Expected cents** = integer quotient of `(value_cents × probability + 50) / 100`. A $0.10 New deal contributes $0.01. Two such deals contribute $0.02. The browser uses integer arithmetic for previews and preserves exact cents when reading totals larger than its safe integer range.
- <a id="spec-081"></a>`SPEC-081` **Board totals** sum only New, Qualified, Proposal and Negotiation. Won column expected value equals face value. Lost column expected value is zero. Neither column contributes to the three summary tiles.
- <a id="spec-082"></a>`SPEC-082` **Calendar rules** use the backend computer’s local date as the shared business date. Use date-only values for close and follow-up dates. Convert activity timestamps from local input to UTC once. Group wins by actual date, even if the event occurred in another month.
- <a id="spec-083"></a>`SPEC-083` **Ordering** uses ascending position from zero per stage. Timeline and recent activity use descending occurrence time, then stage events before manual entries, then descending ID. Follow-ups use due date then ID ascending.
- <a id="spec-084"></a>`SPEC-084` **Recomputation** derives totals, lateness, tasks and charts from current records. Never persist a separate editable forecast, chart series or dashboard task.

## 6. Application design

<a id="spec-085"></a>`SPEC-085` The [technology stack](TECH_STACK.md) pairs a React and TypeScript frontend with a local FastAPI service. The `frontend/` npm workspace uses Vite, React Router, TanStack Query and Table, Recharts and dnd-kit. Bundled assets and local requests keep the app usable offline.

<a id="spec-086"></a>`SPEC-086` Python 3.12 runs under uv with `pyproject.toml` and `uv.lock` at the root. SQLAlchemy Core handles SQLite access and enforces foreign keys. All views use the same server rules for validation, transitions, aggregation and deletion.

### Feature packages and dependencies

<a id="spec-137"></a>`SPEC-137` **Backend.** `backend/main.py` registers feature routers and `backend/config.py` supplies settings and the local clock. Each record package separates HTTP routes, input schemas and service operations. Screen queries read multiple features on a single connection.

| Package under `backend/` | Owns |
| --- | --- |
| `organizations/` | Company records, linked counts and company deletion checks. |
| `contacts/` | Contact records, fallback company assignment, membership validation and reassignment checks. |
| `deals/` | Deal writes and stage events. Keep transition rules in `lifecycle.py`, position updates in `ordering.py` and monetary calculations in `forecast.py`. The service coordinates them in one transaction. |
| `activities/` | Manual entries and follow-up state. `history.py` reads timelines, recent entries and tasks. Timeline routes keep the contact and deal URLs in section 7. |
| `pipeline/` | `routes.py` and `queries.py` read the board using Deals rules. Moves use the existing deal PATCH endpoint. |
| `dashboard/` | `routes.py` and `queries.py` assemble one snapshot using Deals forecasts, Activities history and the monthly sales calculation. Task completion uses the activity PATCH endpoint. |

<a id="spec-138"></a>`SPEC-138` **Frontend.** `frontend/src/app/App.tsx` composes the shell, lists, detail pages, related tables, timelines and editors. `app/navigation.ts` handles focus, scroll and date refresh. The six corresponding packages in `frontend/src/features/` supply forms, views, types and API calls. Both Deals and Pipeline use `DealForm` and the same deal endpoint. Dashboard and the timeline share the activity completion call.

<a id="spec-139"></a>`SPEC-139` **Dependencies.** Screen queries call record services. Record services are independent of Dashboard and Pipeline. Deals checks membership through Contacts. Contacts checks dependent deal IDs through the shared schema. The request owns the transaction, so related reads and writes share one connection and commit or roll back together.

<a id="spec-140"></a>`SPEC-140` **Storage.** `backend/database/connection.py` configures connections and serializes transactions. `schema.py` defines the tables and schema version (1). `seed.py` generates samples. At startup the app compares an existing database’s schema, indexes and version constraint with a fresh reference schema. It refuses incompatible files and leaves them intact. Reset cannot upgrade the schema.

### Responsibilities and data flow

| <a id="spec-087"></a>`SPEC-087` Boundary | Ownership |
| --- | --- |
| React shell | Routes, rail, display mode, focus restoration, URL filters, local date refresh, shared typography and components. |
| Feature views | Summary tiles, sales chart, stage bands, task list, activity feed, record tables, editor panels, timeline and sortable board. Reuse the same Deal editor and summary components across routes. |
| Client data layer | Typed requests, pending states, cached reads, optimistic board preview and refresh after writes. Use server IDs as stable keys. Keep drafts and drag state local. |
| FastAPI routes | Parse JSON, validate types, translate service errors, return read models and expose a consistent schema. |
| Domain services | Enforce lifecycle, relationships, dates, deletion impact and calculations. Apply edits against the stored source state. |
| Storage | Provide SQLAlchemy Core tables, connections, transaction support and sample initialization. Feature services and queries perform ordered reads. Keep database access out of views and route handlers. |

The shell reads and saves the display preference in the current browser profile. Changing modes leaves CRM records and the local save indicator untouched.

Keep all color values for both modes in one set of shared tokens. Components and charts use those tokens for text, surfaces, fills, strokes and interaction states. Define mode differences only in the tokens.

### Atomic deal update

1. <a id="spec-088"></a>`SPEC-088` Read the deal and affected column orders in one write transaction. Validate the complete proposed record, target and index before any persistent change.
2. <a id="spec-089"></a>`SPEC-089` Remove the moving ID, then interpret the destination index in the remaining list. For example, moving B to index 2 in A, B, C, D gives A, C, B, D. Allow indices from zero through the remaining destination size inclusive.
3. <a id="spec-090"></a>`SPEC-090` Insert once, write contiguous positions and preserve other cards’ relative order. An ordinary edit without a move retains position. New or cross-column moves without an index append.
4. <a id="spec-091"></a>`SPEC-091` Only when stage changes, set the destination probability and closure fields and append one event. Persist all changes together. A failed step rolls back the entire operation.
5. <a id="spec-092"></a>`SPEC-092` Replace the preview with committed data. Refresh Pipeline, Dashboard, Deals, affected detail pages and related lists. Activity writes refresh the parent timeline and Dashboard. Organization and contact edits refresh every view showing their names.

### Failure and recovery

| State | User experience and recovery |
| --- | --- |
| <a id="spec-093"></a>`SPEC-093` First read | The rail shows Loading. Failed reads offer Retry. Missing data never appears as zero sales. |
| <a id="spec-094"></a>`SPEC-094` Empty | Show Add on an empty list or New column. Use “No follow-ups due” and “No recent activity” for empty feeds. Keep all six lanes and all six months. |
| <a id="spec-095"></a>`SPEC-095` Saving | Show Saving and prevent duplicate submission. Show Saved locally only after a commit or successful initial load. |
| <a id="spec-096"></a>`SPEC-096` Validation or rejected move | Preserve the draft or restore the previous board and announce the reason. Display dependency links for blocked actions. A conflict refreshes cached data. |
| <a id="spec-097"></a>`SPEC-097` Unknown write result | A lost response shows “Couldn’t confirm save” and triggers fresh reads, including the record and timeline after an uncertain deletion. The app never automatically replays a write. Check the refreshed state before trying again. |
| <a id="spec-098"></a>`SPEC-098` Refresh failure after commit | Retain the successful save. Flag stale views and retry the read without resubmitting the change. |
| <a id="spec-099"></a>`SPEC-099` Storage unavailable | Report the database path and action needed. Preserve the existing file. Do not reset or reseed on a read, schema or write failure. |

## 7. JSON API

<a id="spec-100"></a>`SPEC-100` Paths below are relative to `/api`. Resource fields use snake_case, lowercase stage and status codes, integer IDs, integer cents and whole percentages. Dates use `YYYY-MM-DD` and timestamps use ISO 8601 with a UTC offset. Numeric timestamps and unexpected fields are rejected. Responses contain an object for one resource and `{ "items": [...] }` for collections. On PATCH, omitted fields stay unchanged and explicit null clears nullable fields where allowed. Editors send only changed fields and applicable conflict checks.

Both services bind to loopback. Vite serves files from the frontend and installed dependencies, disables cross-origin sharing and forwards `/api` with the original host and port. The API accepts `127.0.0.1` and `localhost`. A browser Origin that differs from the HTTP host and port returns 403 `forbidden_origin`. Local clients may omit Origin.

### Record endpoints

<a id="spec-101"></a>`SPEC-101` `{resource}` is `organizations`, `contacts`, `deals` or `activities`. See the [persistence contract](#persistence-contract) for field names. The server assigns IDs, last open stage, stage event timestamps and calculated fields. Card order changes through deal PATCH.

| Method and path | Contract |
| --- | --- |
| <a id="spec-102"></a>`SPEC-102` GET `/{resource}` | Return the full local collection. Support `organization_id` for contacts and deals, `main_contact_id` for deals. Include related names and counts needed for table display without per-row requests. |
| <a id="spec-103"></a>`SPEC-103` POST `/{resource}` | Create, returning 201 and the saved record. A null or omitted contact organization resolves to “independant”. Deal creation accepts only New with its default probability. Reject other initial stages. |
| <a id="spec-104"></a>`SPEC-104` GET `/{resource}/{id}` | Return the record and linked identifiers and names. Use filtered collections for related tables. |
| <a id="spec-105"></a>`SPEC-105` PATCH `/{resource}/{id}` | Return 200 and the updated record. For a deal accept `stage` and optional `position` in the same request as other edits. Pipeline sends the optional `expected_stage` on moves and reorders. The deal editor sends it on stage changes. If the stored stage differs, return 409 `stale_stage` without changing the deal or its history. For a manual activity keep the parent fixed. When changing a follow-up date or completion, the UI sends the original date (or null) as `expected_follow_up_date`. If supplied and different from storage, return 409 `stale_follow_up` without changing the activity. |
| <a id="spec-106"></a>`SPEC-106` GET `/{resource}/{id}/deletion-impact` | Return `allowed`, blockers with counts and related routes, and counts for affected activities, stage events and unfinished tasks. |
| <a id="spec-107"></a>`SPEC-107` DELETE `/{resource}/{id}` | For contacts, deals and activities, send `confirmed_counts` as comma-separated activity, stage event and unfinished task counts from the preview, including zeros. Recheck impact inside the transaction. On success return 204. Missing or changed counts or a new blocker return 409 and current impact. |

### Screen endpoints

| Read | Response |
| --- | --- |
| GET `/health` | Local `today`, stage `probabilities` and the launcher run identifier `pid` used to confirm readiness. |
| <a id="spec-108"></a>`SPEC-108` GET `/pipeline` | `today`, `summary` and six ordered `columns`. Each column supplies stage, default probability, count, value cents, expected cents and ordered cards. Cards include deal fields, organization name, display date, late flag and allowed destination stages. |
| <a id="spec-109"></a>`SPEC-109` GET `/dashboard` | Same `today` and `summary`, six chronological `months` with month, won count and won cents, four ordered open `stages` with counts and values, all unfinished `follow_ups` and up to ten `recent` entries. |
| <a id="spec-110"></a>`SPEC-110` GET `/contacts/{id}/timeline` or `/deals/{id}/timeline` | Ordered items with `kind` (activity or stage_event), ID, parent type and ID, parent name, occurrence time and type-specific fields. Use kind and ID together as the entry key. |

<a id="spec-111"></a>`SPEC-111` Each Dashboard or Pipeline read uses a single database snapshot. The shared `summary` contains `open_count`, `open_value_cents` and `expected_cents`. To complete a follow-up due on December 29, 2026, the UI sends `{"done":true,"expected_follow_up_date":"2026-12-29"}` to the activity PATCH endpoint. Stage events have no public write endpoint.

### Worked request

<a id="spec-112"></a>`SPEC-112` For a move into the second slot of Negotiation, send `PATCH /api/deals/42` with this body.

```json
{
  "expected_stage": "proposal",
  "stage": "negotiation",
  "position": 1
}
```

For a Proposal deal, the server returns the full saved deal with probability 70 and position 1. A rejected Proposal to Won request returns HTTP 409 with this shape.

```json
{
  "error": {
    "code": "invalid_transition",
    "message": "Move this deal to Negotiation before marking it Won.",
    "fields": { "stage": "Choose Negotiation or Lost." }
  }
}
```

<a id="spec-113"></a>`SPEC-113` Use 404 for missing records, 409 for conflicts with stored state and 422 for invalid fields, incompatible links or out-of-range indices. Include a stable code, a readable message and field errors when applicable. Return a safe error on unexpected failure. Keep stack traces and private CRM content out of browser errors.

## 8. Local operation

<a id="spec-114"></a>`SPEC-114` After [one-time setup](STATUS.md#run-locally), run these commands from the repository root on Windows, macOS or Linux. The default UI address is [http://127.0.0.1:5173/](http://127.0.0.1:5173/). The API listens on port 8000.

| Command | Contract |
| --- | --- |
| <a id="spec-115"></a>`SPEC-115` `npm run dev` | Starts both services and prints the Ready URL. Open it to reach Dashboard. A missing database gets sample data. An existing empty database stays empty. Ctrl+C stops both services. |
| <a id="spec-116"></a>`SPEC-116` `npm run seed` | **Permanently replaces all local CRM records with fresh samples.** Stop the app and back up any data you want to keep before running this command. |
| <a id="spec-117"></a>`SPEC-117` `npm test` | Runs pytest, Node launcher and hook tests, Vitest and Playwright with installed Chrome. The first three suites each enforce at least 80% coverage. The command manages its own services and isolated databases, continues after suite failures and exits nonzero if any suite fails. |
| `npm run check` | Checks frontend formatting, ESLint rules and TypeScript, backend formatting, Ruff rules and ty, then runs Gitleaks and `npm test`. Functions must have cyclomatic complexity of 15 or less. Any failed check fails the command. |
| `npm run check:quick` | Runs the same checks and coverage requirements, skipping only Playwright. |
| `npm run format` | Applies Prettier to the frontend and Ruff formatting to the backend. |

Before a commit, Lefthook formats staged frontend and backend files and restages the fixes. It runs lint and type checks for both projects and scans staged changes with Gitleaks. A failure stops the commit. Tests run separately.

After [hook review](STATUS.md#run-locally), Codex runs `npm run check:quick` when a turn ends. A failure sends the diagnostics back to Codex once. The next stop in that turn is allowed. A separate hook rejects `.env` patch targets, explicit file paths and literal shell or script operands. Keep filesystem restrictions in place for indirect file operations.

<a id="spec-118"></a>`SPEC-118` The sample set includes fictional companies in several industries, every contact status and deal stage, several cards per open stage, recent wins and losses, future and late closes, notes, calls, emails and completed, overdue, today and upcoming tasks. Dates are relative to initialization. Closed deals have histories and saved last open stages for reopening.

### Installation, storage and reset

- <a id="spec-119"></a>`SPEC-119` Setup uses Node.js 26 (24+ supported), npm, Python 3.12, uv and installed Google Chrome. Run `uv sync --frozen` and `npm ci` once online. Subsequent starts use installed dependencies and local assets.
- <a id="spec-120"></a>`SPEC-120` The database lives at `data/accountable.sqlite3` relative to the project root. Startup prints its path. The file is excluded from source control and database errors hide bound parameter values.
- <a id="spec-121"></a>`SPEC-121` Initialization creates the schema and samples together in a temporary database before publishing the file. Existing files must be compatible and writable. The app reports how to check permissions or restore a compatible backup on failure.
- <a id="spec-122"></a>`SPEC-122` The launcher checks the API run identifier before announcing readiness. Startup failure, including a busy port, stops the companion service. A normal stop releases both ports.
- <a id="spec-123"></a>`SPEC-123` Reset is a local command. It prints the target file and destructive effect, then replaces existing data in one transaction. Relationships, card order and stage histories must validate before commit. Failure rolls back the replacement.
- <a id="spec-124"></a>`SPEC-124` Test runs use independent temporary databases and ports. Fixture setup must reject the user database. Verify that an existing user record is unchanged after the suite.

### Sample data and mockups

<a id="spec-125"></a>`SPEC-125` The Folio mockups illustrate a fixed date and a subset of closed deals. The live board includes every Won and Lost deal. Every win plotted on Dashboard corresponds to a saved deal in Won, including older cards below the fold.

## 9. Verification and release

On each branch push, the [GitHub Actions workflow](../.github/workflows/ci.yml) scans Git history and the checkout with Gitleaks. A leak stops the job before dependency setup. The job then runs `npm run check` with the runner's installed Chrome. If the check fails, the job uploads the Playwright HTML report when available.

### Reference scenario from Folio

<a id="spec-126"></a>`SPEC-126` Use the 15 open cards in the [Folio board](mockups/folio-pipeline.png) as a deterministic test fixture. With the example clock set to December 29, 2026, Annual renewal and Retail pilot are late. The closed cards do not affect these figures.

| Stage | Count | Face value | Expected revenue |
| --- | ---: | ---: | ---: |
| New | 5 | $120,000 | $6,000 |
| Qualified | 4 | $90,000 | $13,500 |
| Proposal | 3 | $68,000 | $34,000 |
| Negotiation | 3 | $50,000 | $35,000 |
| **Open** | **15** | **$328,000** | **$88,500** |

Move Warehouse fit-out ($36,000) from Proposal to the gap between West coast launch and Platform renewal. Proposal becomes two deals worth $32,000 with $16,000 expected. Negotiation becomes four worth $86,000 with $60,200 expected. The summary remains at 15 deals and $328,000 while expected revenue rises by $7,200 to **$95,700**. Verify the card at index 1, probability 70%, one new timeline entry and the same totals after an offline restart.

### Release criteria

<a id="spec-127"></a>`SPEC-127` Verify these outcomes against the same revision. The [checklist](#end-to-end-checklist) gives the detailed scenarios.

| Area | Passing result |
| --- | --- |
| Local operation | One command starts a populated CRM after setup. Offline restart preserves edits and order. Explicit reset restores samples. Tests leave user data untouched. |
| Linked records | All three lists support creation, search, sorting, editing and confirmed deletion. Status filters and record links work. Invalid relationships and destructive cascades to linked records are blocked. |
| Daily sales workflow | Dashboard leads directly to Pipeline. Board and editor enforce the same stages. Accepted moves persist at the chosen position and update the forecast and history exactly once. Rejected moves leave the records unchanged. |
| Activities and reporting | Timelines, tasks, monthly wins, stage values and totals agree with current records after edits, closure, reopening and deletion. |
| Appearance and accessibility | A person checks all five sections and their actions in both modes in Chrome at 1366 × 768 and 1600 × 1000, including keyboard use, focus, contrast, scrolling, long content, empty states and errors. The console stays free of errors. |

### End-to-end checklist

<a id="spec-128"></a>`SPEC-128` Run `npm test` against isolated data. Use pytest for backend rules and persistence, Node tests for startup and shutdown, Vitest for UI behavior and Playwright in installed Google Chrome for browser workflows. The release checks also require a person to use the app.

In the Playwright test for **Dark mode**, start with a fresh browser profile and a dark device setting. Confirm that Dashboard opens in light mode with the switch off. Turn it on by keyboard, check the page colors, open Pipeline and reload. Verify that the dark appearance and switch state persist. Switch back to light mode and verify both again after a reload.

1. <a id="spec-129"></a>`SPEC-129` Verify startup on Windows, macOS and Linux. Confirm Dashboard loads first, every screen has sample data and an offline restart preserves edits. Verify reset restores samples.
2. <a id="spec-130"></a>`SPEC-130` On each list add, search, sort, open, edit, cancel deletion and delete. Create a lead without a company, verify its “independant” link and reassign it. Verify deals reject a main contact from another organization. Check status filters, relationship links, blocked deletions, confirmed cleanup and persistence after restart.
3. <a id="spec-131"></a>`SPEC-131` Offline, open Pipeline from Dashboard. Move a USD 10,000.00 Proposal deal with a 45% override between two Negotiation cards. Expect 70%, unchanged open value and an increase of USD 2,500.00 in open expected revenue. Verify both column totals, Deals, timeline and recent activity. Refresh and restart offline. Verify the exact order and all figures again.
4. <a id="spec-132"></a>`SPEC-132` Exercise both creation paths and every transition in the matrix through board and editor. Reject skips, backward moves and incorrect reopenings, including direct API requests. Verify only open deals accept probability overrides. Check rollback on failed saves. Reorder at top, middle and bottom and drop into an empty column. Verify reordering preserves overrides and adds no history.
5. <a id="spec-133"></a>`SPEC-133` Check late, today and future dates on cards and rows. Log, edit and delete all activity types on both parent types. Complete and reopen tasks. Verify dashboard groups, newest-first history and local date boundaries.
6. <a id="spec-134"></a>`SPEC-134` Reconcile charts and forecasts against known data, including rounding, empty months, closing, reopening and deletion. Edit a win’s actual close date into the previous month. Verify its count and revenue move together. Reopen it and verify both disappear, the expected date returns and both stage events remain. Repeat with a loss and verify won totals stay unchanged.
7. <a id="spec-135"></a>`SPEC-135` Before release, have a person repeat the workflows in a real browser, inspect every section and action against the brand in both modes at laptop and desktop widths, check keyboard access and confirm a clean browser console. Reopen the same browser profile and check that it remembers the mode. Record findings and resolve defects before sign-off.

Save four screenshots showing Dashboard and Pipeline in each mode with the same data and viewport. Compare the light views with the original Folio design. Only the switch should differ. In dark mode, inspect chart labels, stage colors, badges and drag indicators against their backgrounds.

<a id="spec-136"></a>`SPEC-136` Record the tested revision, operating systems, browser, viewports, suite results, manual findings and unresolved issues in [STATUS.md](STATUS.md). Release requires passing automated checks, offline evidence on all three platforms for that revision and a completed human walkthrough.
