# Accountable MVP requirements and design

## Concerns and confirmed decisions

These decisions clarify the [MVP intent](intent.md) and apply across all five sections.

Each **SPEC** link opens its tracking row in the [implementation plan](plan.md#order-of-work). An ID covers its row, bullet or paragraph and any following unnumbered material up to the next ID or section heading. An ID on a table heading covers the entire table. The check in the plan summarizes the requirement. All details here apply.

| Concern | Confirmed decision |
| --- | --- |
| <a id="spec-001"></a>[SPEC-001](plan.md#track-spec-001) Forecast accuracy | Use 5%, 15%, 50%, 70%, 100% and 0% for New through Lost, in board order. Allow manual overrides on open deals only. |
| <a id="spec-002"></a>[SPEC-002](plan.md#track-spec-002) Reopening changes sales figures | Keep the expected date separately. Closing defaults the actual close date to today. The salesperson can edit it on Won and Lost deals. Reopening clears the current actual date, restores the expected date and removes any win from monthly totals. Keep the history of both moves. |
| <a id="spec-003"></a>[SPEC-003](plan.md#track-spec-003) Deleting linked records can erase sales history | Block deletion of an organization or contact with dependent deals, and of an organization with contacts. Show counts and links to resolve them. Deleting a deal or eligible contact removes its own timeline and tasks after explicit confirmation. |
| <a id="spec-004"></a>[SPEC-004](plan.md#track-spec-004) A funnel can show current inventory or historical conversion | Show current open value by stage. Label it “Open value by stage” and avoid implying that widths measure conversion. |
| <a id="spec-005"></a>[SPEC-005](plan.md#track-spec-005) A new lead may have no company yet | Assign contacts without a company to the “independant” organization. Require an organization and a main contact from that organization for a deal. |
| <a id="spec-006"></a>[SPEC-006](plan.md#track-spec-006) Offline startup depends on local assets and installed packages | Allow a one-time online setup. Bundle fonts and assets locally. Verify subsequent starts with external networking disabled and loopback available. |

## 1. Product and scope

<a id="spec-007"></a>[SPEC-007](plan.md#track-spec-007) **Folio is the selected design for the MVP.** Use the [Dashboard](mockups/folio-dashboard.html) and [Pipeline](mockups/folio-pipeline.html) as visual references. Their [shared styles](mockups/assets/screens.css) show spacing and typography. The [brand](../.codex/skills/brand/SKILL.md) governs visual choices. This specification defines behavior, including interactions absent from the static pages. Harbor and Horizon remain alternatives for reference only.

| Reader | Start here |
| --- | --- |
| Product and design | [Folio](#2-folio-design-system), [screen behavior](#3-screens-and-workflows) |
| Engineering | [Business rules](#4-business-rules), [storage](#5-data-model-and-integrity), [application design](#6-application-design), [API](#7-json-api) |
| Operations and QA | [Local operation](#8-local-operation), [verification](#9-verification-and-release) |

### User and outcome

<a id="spec-008"></a>[SPEC-008](plan.md#track-spec-008) One salesperson runs Accountable on one computer. They land on Dashboard, open Pipeline in one click, update a deal and see the same figures, order and history everywhere, even after restarting offline. The local database is the source of truth.

The MVP excludes sign-in, accounts, shared access, remote hosting, user attribution, dark mode, phone layouts, AI, email, calendar and phone integrations, other currencies, extra reports, tags, custom fields, configurable stages, import and export. ERP and team workflows are future work.

### Daily journey

1. <a id="spec-009"></a>[SPEC-009](plan.md#track-spec-009) **Plan the day.** Check the forecast, review late work and open a follow-up from Dashboard. Its link opens the record that owns the activity.
2. **Capture a lead.** Add the contact, choose a company if known and log a call with a due date. Find it again under the Lead filter.
3. **Track a sale.** Create a deal for that person. Move it through Pipeline or edit it from Deals. Both paths change the same record.
4. **Review the outcome.** Close the deal, verify the chart and inspect its timeline. A correction to the actual date can move a win between months. Reopening returns the deal to active work.

<a id="spec-010"></a>[SPEC-010](plan.md#track-spec-010) A successful release meets all ten [intent acceptance criteria](intent.md#success-criteria). A salesperson can complete the journey without internet access, a second data entry step or manual reconciliation.

## 2. Folio design system

### Desktop layout

[Folio Dashboard screenshot](mockups/folio-dashboard.png) · [Folio Pipeline screenshot](mockups/folio-pipeline.png)

| Element | Specification at desktop width |
| --- | --- |
| <a id="spec-011"></a>[SPEC-011](plan.md#track-spec-011) Shell | Fixed 180 px white left rail. Main area on Mist `#F0F4F5` with 24 px outer padding. Keep the route title, date and primary action on one row with 18 px below. |
| Rail | Use the three-color Accountable mark and wordmark. Left-align 14 px labels and outline icons. Active section has Midnight fill, light text and a rounded rectangle. Include the local save indicator at the bottom. |
| Panels | White, 11 px corner radius, 19 px vertical and 22 px horizontal padding, 14 px gaps. Avoid outlines, edge stripes, gradients and a rule across the page top. Use spacing to group content. |
| <a id="spec-012"></a>[SPEC-012](plan.md#track-spec-012) Type | Instrument Sans for titles (30 px bold), panel headings (21 px bold), body (15 px), controls (14 px) and secondary copy (13 px). JetBrains Mono for identifiers, dates, percentages and amounts. Use Instrument Serif only for occasional editorial accents. Bundle fonts and outline icons locally. |
| <a id="spec-013"></a>[SPEC-013](plan.md#track-spec-013) Summary | Three adjacent tiles in the same order on Dashboard and Pipeline. Use relative widths 1.15, 1.15 and 0.85. Set 14 px labels above 32 px semibold figures, with a large line icon aligned right. Use a briefcase, target and stack respectively. |
| <a id="spec-014"></a>[SPEC-014](plan.md#track-spec-014) Dashboard grid | Two aligned columns, 1.35 to 1, right column at least 390 px. Pair the sales chart with stage value, then follow-ups with recent activity. Keep section headings visible while scrolling long feeds. |
| <a id="spec-015"></a>[SPEC-015](plan.md#track-spec-015) Pipeline grid | Six equal lanes, minimum 182 px each, 10 px gutters. Sticky 10 px radius headers with 11 by 13 px padding. White cards use 9 px radius, 12 by 13 px padding and 7 px vertical gaps. |
| <a id="spec-016"></a>[SPEC-016](plan.md#track-spec-016) Smaller laptops | At 1320 px and below reduce main padding to 20 px, summary figures to 27 px and icons to 30 px. Keep the rail labeled. Scroll wide tables and board within their own area. If the chart columns cannot fit at 490 and 352 px, stack them in reading order. Wrap long names and preserve complete amounts and dates. |

### Color, content and controls

| <a id="spec-017"></a>[SPEC-017](plan.md#track-spec-017) Role | Folio treatment |
| --- | --- |
| Open value, New, primary action | Sea Green `#06D6A0` |
| Expected revenue, Qualified, secondary emphasis | Marigold `#FFC145` |
| Open deals, Proposal, tertiary emphasis | Coral `#F78C6B` |
| Negotiation and information | Cerulean `#118AB2` |
| Late and destructive action | Raspberry `#EF476F`, plus an icon and explicit text |
| Won and Lost | Sea Green check and Won label, neutral Sea Mist `#CDD8DB` and Lost label |
| Text | Midnight `#073B4C` on light surfaces and the first three fills. Sea Mist on dark surfaces. Use white on solid information and alert fills. Darken colored small text on white for readability. |

Use saturated fills for summary tiles. Mix each lane color at 31% with white for the header, keeping Midnight labels and white count badges. Use short business labels, sentence case and no exclamation marks. Display USD as **$12,500** or **$12,500.50** when cents matter. Use **USD** in chart legends and currency input labels. Right-align numeric table cells. Abbreviate money only on axes. Show the year on cross-year dates and expose the full date to assistive technology.

### Interaction and accessibility

- <a id="spec-018"></a>[SPEC-018](plan.md#track-spec-018) Use semantic navigation, real links for records, labeled inputs and buttons. Indicate the active route and sorted column programmatically. Provide a visible focus ring and an accessible name for each icon-only action.
- <a id="spec-019"></a>[SPEC-019](plan.md#track-spec-019) Keep all actions available by keyboard. Tab follows visual order. Focus a panel heading or first field on open, keep modal focus inside and restore focus to the trigger on close. Escape cancels a drag or requests dismissal of the top panel.
- <a id="spec-020"></a>[SPEC-020](plan.md#track-spec-020) Show errors in text beside the affected field, focus the first error and announce save results and moves. Pair status colors with words or symbols. Check contrast at actual text sizes and use darker variants where needed.
- <a id="spec-021"></a>[SPEC-021](plan.md#track-spec-021) Give chart values an equivalent data table and keyboard-accessible details. Keep animation optional and respect reduced motion.

## 3. Screens and workflows

### Navigation and routing

| <a id="spec-022"></a>[SPEC-022](plan.md#track-spec-022) Rail entry in display order | Route | Record route |
| --- | --- | --- |
| Dashboard | `/` | Landing page |
| Organizations | `/organizations` | `/organizations/:id` |
| Contacts | `/contacts` | `/contacts/:id` |
| Deals | `/deals` | `/deals/:id` |
| Pipeline | `/pipeline` | Cards link to `/deals/:id` |

<a id="spec-023"></a>[SPEC-023](plan.md#track-spec-023) Support direct loads, refresh and browser Back. Keep search, status, sort key and direction in the list URL. Restore scroll and focus when returning from a record, including the originating card. For a missing record, explain that it is unavailable and offer its list. Use the computer’s local date in the heading.

### Dashboard

<a id="spec-024"></a>[SPEC-024](plan.md#track-spec-024) Place **Open pipeline** beside the page title. At laptop width keep the action, open totals and monthly trends visible without scrolling past a welcome panel.

| Position | Content and behavior |
| --- | --- |
| <a id="spec-025"></a>[SPEC-025](plan.md#track-spec-025) Top row | Open value and expected revenue, with an open deal count. Link to Pipeline. |
| <a id="spec-026"></a>[SPEC-026](plan.md#track-spec-026) Middle left, wide | A dark green line with point markers and amount labels above an aligned Coral bar chart with deal counts inside the bars. Label the series Revenue won (USD) and Deals won. Use the same six calendar months ending this month, oldest first. Include zero months. Show exact month, amount and count on hover or focus. |
| <a id="spec-027"></a>[SPEC-027](plan.md#track-spec-027) Middle right | Four horizontal funnel bands in open stage order. Scale each width to the largest current stage value. Show stage, count and USD value even when zero. |
| <a id="spec-028"></a>[SPEC-028](plan.md#track-spec-028) Lower left | Follow-ups grouped into Overdue, Today and Upcoming, earliest due first. Include every unfinished dated activity, its owner link, description, date and Mark done action. |
| <a id="spec-029"></a>[SPEC-029](plan.md#track-spec-029) Lower right | Ten most recent activities and stage changes across all records, newest first. Show time, description and a link to the contact or deal. |

<a id="spec-030"></a>[SPEC-030](plan.md#track-spec-030) Count each currently Won deal once in the month of its actual close date. Sum its full current value for revenue won. Changing a win’s actual close month moves both its count and revenue to the new month. Exclude Lost and open deals. Recalculate after edits, deletion, closing and reopening. Show zero totals, empty charts with labeled axes and helpful empty lists when there is no data.

<a id="spec-031"></a>[SPEC-031](plan.md#track-spec-031) Use a shared month axis. Calculate the window from the first day of the month five months ago through the end of this month, including year boundaries. Plot revenue and count on independent scales starting at zero. Display a zero count above the baseline if the bar has no height. The four stage tracks are left-aligned, 13 px high, with each width equal to its open value divided by the maximum. When all four values are zero, render only the empty tracks.

<a id="spec-032"></a>[SPEC-032](plan.md#track-spec-032) Follow-up rows have a completion checkbox, description, linked record name and right-aligned due date. Show the total unfinished count in the heading. Omit empty groups. Activity rows use a type icon, linked record name, description and time today or date for older entries. A stage change in recent activity must use the same wording as the deal timeline. Open the relevant contact or deal on selection.

### Lists and record pages

<a id="spec-033"></a>[SPEC-033](plan.md#track-spec-033) Every table, including related tables, supports case-insensitive substring search across displayed text, sortable data headings with direction indicators, Add, and Edit and Delete on each row. Sort amounts and dates by value. Combine search and filters. Distinguish an empty list from no matches and offer Add or Clear filters as appropriate. Select a name to open its record. Prefill known relationships when adding from a related list.

| Section | Table columns | Record page |
| --- | --- | --- |
| <a id="spec-034"></a>[SPEC-034](plan.md#track-spec-034) Organizations | Name, industry, website, contact count, deal count | Company details and notes, linked contacts and deals |
| <a id="spec-035"></a>[SPEC-035](plan.md#track-spec-035) Contacts | Name, status, organization, job title, email, phone | Contact details, organization link, deals as main contact, activity timeline and Log activity |
| <a id="spec-036"></a>[SPEC-036](plan.md#track-spec-036) Deals | Name, organization, main contact, stage, value, probability, close date | Linked organization and contact, deal fields, expected revenue when open, stage actions, timeline and Log activity |

<a id="spec-037"></a>[SPEC-037](plan.md#track-spec-037) Contacts has an All, Lead, Qualified or Customer status filter. A lead is a contact. When no company is selected, assign the contact to the shared “independant” organization. Create that organization if missing. Show it in the contact list and allow reassignment when the company becomes known. Changing a deal stage leaves contact status unchanged. Show “Late” with a visible alert and expected date on both the row and card when an open deal is past its expected date. Today is on time. Closed deals show their actual close date. Editing this date leaves the expected date and stage history intact. Reopening clears the actual date and uses the saved expected date to determine lateness.

### List controls and record forms

<a id="spec-038"></a>[SPEC-038](plan.md#track-spec-038) Use the same white Folio panel for each list. Put search and filters at the left, record count and a Sea Green Add action at the right. Keep row actions separate from the name link. Default organization and contact sorting to name ascending and Deals to close date ascending. Toggle ascending and descending on repeated selection. Use chronological stage order for stages, empty values last and ID as a stable tie break. Search ignores surrounding whitespace. Clear filters restores the full current collection.

<a id="spec-039"></a>[SPEC-039](plan.md#track-spec-039) Use a right-side form panel, about 440 px wide, with record type and action in the heading, labeled fields, a scrollable body and visible Cancel and Save controls. Display required fields explicitly. A successful create returns to the originating view and identifies the saved record. When filters hide the new row, offer to open it. Cancel leaves the database untouched. Confirm before discarding unsaved fields. Keep entered values after a validation failure.

| Form | Field order and behavior |
| --- | --- |
| <a id="spec-040"></a>[SPEC-040](plan.md#track-spec-040) Organization | Name, website, industry, notes. Show contacts and deals as separate related tables on the detail page. |
| <a id="spec-041"></a>[SPEC-041](plan.md#track-spec-041) Contact | Name, status, organization, job title, email, phone. Default Lead. An empty company selection explains the “independant” assignment before saving. Show contact details, linked deals and timeline. |
| <a id="spec-042"></a>[SPEC-042](plan.md#track-spec-042) Deal | Name, organization, main contact, value (USD), expected date, stage, probability, actual date when closed. Filter the contact selector to the chosen organization. Clear an incompatible selection on company change. Offer Add contact with that company prefilled when none exists. Return to the unfinished deal after saving the contact. |
| <a id="spec-043"></a>[SPEC-043](plan.md#track-spec-043) Activity | Parent shown read-only, type, description, local occurrence date and time, optional follow-up date, completion when dated. Show the saved entry at its chronological position. |

<a id="spec-044"></a>[SPEC-044](plan.md#track-spec-044) On detail pages put the name, status or stage, Edit and Delete above the content. Show Log activity next to the contact or deal timeline. Offer only legal moves on the deal page. A user changing a deal’s organization must submit a compatible main contact in the same save. For a blocked contact reassignment, link to all deals requiring a different main contact first.

### Pipeline

<a id="spec-045"></a>[SPEC-045](plan.md#track-spec-045) Show open value and expected revenue above six columns. Each header shows stage, count, total value and expected revenue for its own cards. Closed columns use their fixed probabilities and contribute nothing to the board's open totals. Keep headers visible while scrolling. Allow horizontal scrolling when six readable columns cannot fit.

<a id="spec-046"></a>[SPEC-046](plan.md#track-spec-046) Cards show deal name, organization, USD value, probability, close date and any Late indicator. Select a card to open its deal. Put **Add deal** in New. Both creation paths start at New with its default probability and append to that column.

<a id="spec-047"></a>[SPEC-047](plan.md#track-spec-047) Card reading order follows Folio. Put the USD amount opposite the probability badge, then bold deal name, muted company and a calendar icon with date. For a late deal use a warning icon and Raspberry Late badge. Keep the same cue on its Deals row. In the header place stage and count above the total, followed by Expected and a right-aligned amount. Keep empty columns visible with zero amounts and a usable drop area. Never filter closed columns to the chart period.

<a id="spec-048"></a>[SPEC-048](plan.md#track-spec-048) **Pointer flow.** A click opens the record. Once dragging starts, retain a placeholder, show eligible lanes, and scroll near the board edges. Select the gap according to the pointer’s position relative to each card midpoint. A drop outside the board or Escape cancels without a write.

<a id="spec-049"></a>[SPEC-049](plan.md#track-spec-049) **Keyboard flow.** Focus a card and press Space to pick it up. Left and Right visit allowed columns in board order. Up and Down change the insertion position. Space commits and Escape cancels. Announce the destination, position and result, returning focus to the card. Enter on an idle card opens the deal.

## 4. Business rules

### Deal lifecycle

| <a id="spec-050"></a>[SPEC-050](plan.md#track-spec-050) Current stage | Default | Allowed destinations |
| --- | ---: | --- |
| New | 5% | Qualified, Lost |
| Qualified | 15% | Proposal, Lost |
| Proposal | 50% | Negotiation, Lost |
| Negotiation | 70% | Won, Lost |
| Won | 100% | Negotiation |
| Lost | 0% | The open stage immediately before loss |

<a id="spec-051"></a>[SPEC-051](plan.md#track-spec-051) Apply this matrix in the editor, board and backend. Offer only valid destinations and explain rejected moves. On each stage change replace any override with the destination default, update dates, remember the source open stage on closure and append one immutable event such as “Moved from Proposal to Negotiation”. Reopening follows the same rule. Only open deals allow manual probability changes. Ordinary edits retain any override unless the user changes it. A stage change takes precedence over a probability submitted in the same edit.

<a id="spec-052"></a>[SPEC-052](plan.md#track-spec-052) Show an insertion marker before, between or after cards, including in an empty column. Accept drops throughout the allowed column, including blank space below its last card. Provide keyboard controls for moving and reordering. Within a column change only order. A move from the editor appends to the destination. Preserve the relative order of all other cards.

<a id="spec-053"></a>[SPEC-053](plan.md#track-spec-053) Update cards and totals immediately on a valid drop. Disable overlapping moves while saving. On failure restore the last saved state and show the reason. Rejected changes must leave stage, position, dates, probability, totals and history intact.

### Dates and history

| Operation | Stored changes and reporting effect |
| --- | --- |
| <a id="spec-054"></a>[SPEC-054](plan.md#track-spec-054) Create | Save New at 5%, expected date required, actual date and last open stage empty. Creation produces no stage-change event. |
| <a id="spec-055"></a>[SPEC-055](plan.md#track-spec-055) Advance or lose | Read the source from storage. Advancing between open stages preserves the expected date and leaves closure fields empty. Capture the source open stage on closure and set actual date to local today. Preserve the expected date. A loss removes open value and contributes no win. |
| <a id="spec-056"></a>[SPEC-056](plan.md#track-spec-056) Win | Only from Negotiation. Remove from open counts and forecast. Add one win and full face value in the actual close month. |
| <a id="spec-057"></a>[SPEC-057](plan.md#track-spec-057) Edit a closed deal | Permit actual date correction and ordinary details. Keep the expected date intact. A value or actual date correction recomputes reports without changing the original event timestamp. |
| <a id="spec-058"></a>[SPEC-058](plan.md#track-spec-058) Reopen | Use the stored last open stage, clear actual date and last open marker, retain expected date, restore stage probability and recalculate Late. Reverse the current win if applicable. Keep prior events. |
| <a id="spec-059"></a>[SPEC-059](plan.md#track-spec-059) Reorder | Preserve all business fields and events. A drop in the same gap is a no-op. |

### Activities and deletion

<a id="spec-060"></a>[SPEC-060](plan.md#track-spec-060) Log a Note, Call or Email against exactly one contact or deal. Default the time to now. Allow editing and deleting manual entries and setting or clearing a follow-up date. Show entries newest first by occurrence time, with a stable tie break. Merge stage events into the deal timeline and recent activity. Log each move once, including reopening.

<a id="spec-061"></a>[SPEC-061](plan.md#track-spec-061) An unfinished dated activity is a dashboard task. Marking it done from either view removes the task and keeps the timeline entry. Allow reopening it from the timeline. Clearing the date clears completion. Closing a deal leaves its tasks intact.

<a id="spec-062"></a>[SPEC-062](plan.md#track-spec-062) Every Delete action opens a confirmation naming the record and counting affected links, timeline entries and unfinished tasks where applicable. Explain any block before offering deletion. For example, “Acme has 2 contacts and 1 deal. Reassign or delete them first.” For an eligible deal, “Delete Spring renewal and its 4 timeline entries, including 1 open follow-up? The company and contact will stay.” Cancel changes nothing. Recheck dependencies at save time.

<a id="spec-063"></a>[SPEC-063](plan.md#track-spec-063) Completion is available only for a dated follow-up. Adding a date starts unfinished. Preserve completion when editing the description. A newly scheduled follow-up on a completed activity starts unfinished when the date changes. Tasks are projections of activities, so repeated edits cannot create duplicate tasks. A deal activity stays on that deal when its main contact changes.

| Delete target | Blockers | Removed together on confirmation |
| --- | --- | --- |
| <a id="spec-064"></a>[SPEC-064](plan.md#track-spec-064) Organization | Any contact or deal, including closed deals | Organization only |
| <a id="spec-065"></a>[SPEC-065](plan.md#track-spec-065) Contact | Any deal naming it as main contact | Contact and its manual activities |
| <a id="spec-066"></a>[SPEC-066](plan.md#track-spec-066) Deal | None | Deal, manual activities and stage events. Compact its column and recalculate totals. |
| <a id="spec-067"></a>[SPEC-067](plan.md#track-spec-067) Manual activity | None | That activity and its derived task |
| <a id="spec-068"></a>[SPEC-068](plan.md#track-spec-068) Stage event | No standalone action | Removed only with its deal |

## 5. Data model and integrity

<a id="spec-069"></a>[SPEC-069](plan.md#track-spec-069) Each record has a stable ID. Trim text and reject blank required names and descriptions. Validate supplied email and website formats. Optional fields may be empty.

| Record | Required data | Additional data and constraints |
| --- | --- | --- |
| <a id="spec-070"></a>[SPEC-070](plan.md#track-spec-070) Organization | Name | Website, industry, notes |
| <a id="spec-071"></a>[SPEC-071](plan.md#track-spec-071) Contact | Name, status (default Lead), organization ID | Email, phone, job title. Block reassignment that would invalidate a deal. |
| <a id="spec-072"></a>[SPEC-072](plan.md#track-spec-072) Deal | Name, organization ID, main contact ID, nonnegative USD value, expected close date | Stage, whole percentage from 0 to 100, last open stage, actual close date, position within stage. Validate the contact and company together. |
| <a id="spec-073"></a>[SPEC-073](plan.md#track-spec-073) Activity | Type, description, occurrence timestamp, one parent ID | Follow-up date, done flag (default false) |
| <a id="spec-074"></a>[SPEC-074](plan.md#track-spec-074) Stage event | Deal ID, previous stage, new stage, occurrence timestamp | System history only. No separate user-managed section. |

<a id="spec-075"></a>[SPEC-075](plan.md#track-spec-075) Store money in integer cents. Round each deal's value times its probability divided by 100 to the nearest cent, half up, then sum those amounts for expected revenue. Sum face values for total value. Use the same calculation in every view. Store calendar dates without a time zone and event timestamps in UTC. Use the computer's local calendar for display, monthly buckets, lateness and follow-ups. Refresh date-sensitive labels at local midnight and on return to the app.

### Persistence contract

<a id="spec-076"></a>[SPEC-076](plan.md#track-spec-076) Use integer primary keys generated by the database. The names below are shared by storage and JSON unless explicitly described as derived. All fields are required unless marked with `?`. Missing optional text is stored as null. Store user-entered descriptions as plain text and render them as text.

| <a id="spec-077"></a>[SPEC-077](plan.md#track-spec-077) Table | Fields besides `id` | Constraints |
| --- | --- | --- |
| `organizations` | `name`, `website?`, `industry?`, `notes?` | Website uses HTTP or HTTPS. Resolve the shared “independant” name after trimming and case folding. Avoid duplicates during assignment. |
| `contacts` | `organization_id`, `name`, `status`, `email?`, `phone?`, `job_title?` | Existing organization. Status is lead, qualified or customer. Preserve phone punctuation and leading zeroes. |
| `deals` | `organization_id`, `main_contact_id`, `name`, `value_cents`, `stage`, `probability`, `expected_close_date`, `actual_close_date?`, `last_open_stage?`, `position` | Nonnegative integer cents. Reject input beyond two decimal places. Open deals have neither closure field. Closed deals require both. Won requires Negotiation as last open stage. |
| `activities` | `contact_id?`, `deal_id?`, `type`, `description`, `occurred_at`, `follow_up_date?`, `done` | Exactly one parent. Type is note, call or email. Require a date when done. |
| `stage_events` | `deal_id`, `from_stage`, `to_stage`, `occurred_at` | Distinct valid stages. Append only through the move operation. Store stage codes and render the message from their labels. |

<a id="spec-078"></a>[SPEC-078](plan.md#track-spec-078) Use foreign keys with restricted deletion for organization and main contact links. Enforce company membership on both sides of every edit. Remove owned activities and events in the parent deletion transaction. Resolve the shared fallback organization and create the contact in one transaction. If an unused fallback was deleted, recreate it on the next unassigned contact.

<a id="spec-079"></a>[SPEC-079](plan.md#track-spec-079) Index contacts by organization, deals by organization and main contact, activities by each parent and occurrence time, unfinished tasks by due date, and events by deal and time. Keep a unique ordered pair of stage and position. Use a temporary non-overlapping position range during renumbering to avoid transient duplicate positions.

### Derived values

- <a id="spec-080"></a>[SPEC-080](plan.md#track-spec-080) **Expected cents** = integer quotient of `(value_cents × probability + 50) / 100`. For example, a $0.10 New deal contributes $0.01. Two such deals contribute $0.02. Avoid floating-point amounts in the API and database.
- <a id="spec-081"></a>[SPEC-081](plan.md#track-spec-081) **Board totals** sum only New, Qualified, Proposal and Negotiation. Won column expected value equals face value. Lost column expected value is zero. Neither column contributes to the three summary tiles.
- <a id="spec-082"></a>[SPEC-082](plan.md#track-spec-082) **Calendar rules** use the backend computer’s local date as the shared business date. Use date-only values for close and follow-up dates. Convert activity timestamps from local input to UTC once. Group wins by actual date, even if the event occurred in another month.
- <a id="spec-083"></a>[SPEC-083](plan.md#track-spec-083) **Ordering** uses ascending position from zero per stage. Timeline and recent activity use descending occurrence time, then stage events before manual entries, then descending ID. Follow-ups use due date then ID ascending.
- <a id="spec-084"></a>[SPEC-084](plan.md#track-spec-084) **Recomputation** derives totals, lateness, tasks and charts from current records. Never persist a separate editable forecast, chart series or dashboard task.

## 6. Application design

<a id="spec-085"></a>[SPEC-085](plan.md#track-spec-085) Follow [TECH_STACK.md](TECH_STACK.md). Use Node.js 26 (24+ supported), TypeScript, React and Vite in the `frontend/` npm workspace. Prefer TanStack Table, Recharts and dnd-kit for tables, charts and sortable cards. Bundle dependencies, fonts and icons locally. Bind both services to loopback. Use a relative JSON API under `/api` forwarded to FastAPI during development.

<a id="spec-086"></a>[SPEC-086](plan.md#track-spec-086) Use Python 3.12 with uv in `backend/`, with `pyproject.toml` and `uv.lock` at the root. Use SQLAlchemy Core exclusively for database access, with a persistent local SQLite file and enforced relationships. Keep validation, transitions, aggregation and deletion rules in backend services shared by all views.

### Feature packages and dependencies

<a id="spec-137"></a>[SPEC-137](plan.md#track-spec-137) **Backend ownership.** Build a modular monolith with one FastAPI application and one local database. Register routers in `backend/main.py` and keep runtime settings in `backend/config.py`. Group code by capability. Within each record package, `routes.py` handles HTTP, `schemas.py` defines the wire format and `service.py` applies business rules using SQLAlchemy Core. Keep queries close to the feature using them.

| Package under `backend/` | Owns |
| --- | --- |
| `organizations/` | Company records, linked counts and company deletion checks. |
| `contacts/` | Contact records, fallback company assignment, membership validation and reassignment checks. |
| `deals/` | Deal writes and stage events. Keep transition rules in `lifecycle.py`, position updates in `ordering.py` and monetary calculations in `forecast.py`. The service coordinates them in one transaction. |
| `activities/` | Manual entries and follow-up state. `history.py` reads timelines, recent entries and tasks. Timeline routes keep the contact and deal URLs in section 7. |
| `pipeline/` | `routes.py` and `queries.py` read the board using Deals rules. Moves use the existing deal PATCH endpoint. |
| `dashboard/` | `routes.py` and `queries.py` assemble one snapshot using Deals forecasts, Activities history and the monthly sales calculation. Task completion uses the activity PATCH endpoint. |

<a id="spec-138"></a>[SPEC-138](plan.md#track-spec-138) **Frontend ownership.** Mirror these six capabilities under `frontend/src/features/`. Keep screens, feature components, endpoint calls in `api.ts`, local types in `types.ts` and colocated tests together. For example, Deals owns `DealsPage.tsx`, `DealDetailPage.tsx`, `DealForm.tsx` and `DealTable.tsx`. Pipeline reuses the deal form and write call. Dashboard reuses the activity completion call.

Keep routing and page composition in `app/`, common HTTP transport and error parsing in `api/client.ts`, and brand resources in `styles/` and `assets/`. Share components with multiple consumers, such as DataTable, FormPanel, ConfirmDialog and SalesSummary. Keep a single-use component in its feature. Use the page composition layer to supply linked tables and timelines when direct feature imports would form a cycle.

<a id="spec-139"></a>[SPEC-139](plan.md#track-spec-139) **Dependency direction.** Give each rule one owner. Screen queries can call record functions. Record services must work independently of Dashboard and Pipeline. For example, Deals calls the contact membership check using the current connection. Contacts can check dependent deal IDs through the shared table definitions without importing the Deals service. Pass the same connection and business date through a multi-step operation. Only its outer service commits or rolls back. Client previews reconcile with authoritative server results.

Use direct functions and explicit inputs. Avoid generic repositories, base services, CRUD frameworks, catch-all helper packages, dependency containers, event buses and separate command and query infrastructure. Introduce an abstraction when concrete consumers justify it. Add future capabilities such as orders only when scoped, reusing organization and contact IDs and keeping the dependency graph acyclic.

<a id="spec-140"></a>[SPEC-140](plan.md#track-spec-140) **Database evolution.** Keep connection settings and transaction setup in `backend/database/connection.py`, SQLAlchemy Core definitions and the supported version in `schema.py`, and sample initialization in `seed.py`. The MVP supports its initial schema and refuses incompatible files without modifying them. The first change to an existing schema must include a versioned upgrade tested against populated prior data, with rollback on failure. Defer migration tooling and alternative database adapters until needed. Reset is never an upgrade path.

### Responsibilities and data flow

| <a id="spec-087"></a>[SPEC-087](plan.md#track-spec-087) Boundary | Ownership |
| --- | --- |
| React shell | Routes, rail, focus restoration, URL filters, local date refresh, shared typography and components. |
| Feature views | Summary tiles, sales chart, stage bands, task list, activity feed, record tables, editor panels, timeline and sortable board. Reuse the same Deal editor and summary components across routes. |
| Client data layer | Typed requests, pending states, cached reads, optimistic board preview and refresh after writes. Use server IDs as stable keys. Keep drafts and drag state local. |
| FastAPI routes | Parse JSON, validate types, translate service errors, return read models and expose a consistent schema. |
| Domain services | Enforce lifecycle, relationships, dates, deletion impact and calculations. Apply edits against the stored source state. |
| Storage | Provide SQLAlchemy Core tables, connections, transaction support and sample initialization. Feature services and queries perform ordered reads. Keep database access out of views and route handlers. |

### Atomic deal update

1. <a id="spec-088"></a>[SPEC-088](plan.md#track-spec-088) Read the deal and affected column orders in one write transaction. Validate the complete proposed record, target and index before any persistent change.
2. <a id="spec-089"></a>[SPEC-089](plan.md#track-spec-089) Remove the moving ID, then interpret the destination index in the remaining list. For example, moving B to index 2 in A, B, C, D gives A, C, B, D. Allow indices from zero through the remaining destination size inclusive.
3. <a id="spec-090"></a>[SPEC-090](plan.md#track-spec-090) Insert once, write contiguous positions and preserve other cards’ relative order. An ordinary edit without a move retains position. New or cross-column moves without an index append.
4. <a id="spec-091"></a>[SPEC-091](plan.md#track-spec-091) Only when stage changes, set the destination probability and closure fields and append one event. Persist all changes together. A failed step rolls back the entire operation.
5. <a id="spec-092"></a>[SPEC-092](plan.md#track-spec-092) Replace the preview with committed data. Refresh Pipeline, Dashboard, Deals, affected detail pages and related lists. Activity writes refresh the parent timeline and Dashboard. Organization and contact edits refresh every view showing their names.

### Failure and recovery

| State | User experience and recovery |
| --- | --- |
| <a id="spec-093"></a>[SPEC-093](plan.md#track-spec-093) First read | Reserve the page layout while loading. Show a retry action on failure. Never show zero sales as a substitute for an unavailable response. |
| <a id="spec-094"></a>[SPEC-094](plan.md#track-spec-094) Empty | Show Add on an empty list or New column. Use “No follow-ups due” and “No recent activity” for empty feeds. Keep all six lanes and all six months. |
| <a id="spec-095"></a>[SPEC-095](plan.md#track-spec-095) Saving | Show Saving and prevent duplicate submission. Show Saved locally only after a commit or successful initial load. |
| <a id="spec-096"></a>[SPEC-096](plan.md#track-spec-096) Validation or rejected move | Preserve the draft or restore the previous board and announce the reason. Display dependency links for blocked actions. |
| <a id="spec-097"></a>[SPEC-097](plan.md#track-spec-097) Unknown write result | If the connection breaks before confirmation, show “Couldn’t confirm save”. Reload affected records before offering another attempt. Avoid blindly replaying creates or moves. |
| <a id="spec-098"></a>[SPEC-098](plan.md#track-spec-098) Refresh failure after commit | Retain the successful save. Flag stale views and retry the read without resubmitting the change. |
| <a id="spec-099"></a>[SPEC-099](plan.md#track-spec-099) Storage unavailable | Report the database path and action needed. Preserve the existing file. Do not reset or reseed on a read, schema or write failure. |

## 7. JSON API

<a id="spec-100"></a>[SPEC-100](plan.md#track-spec-100) All paths below are relative to `/api`. Use snake_case fields, lowercase stage and status codes, integer IDs, integer cents and whole percentages. Dates use `YYYY-MM-DD` and timestamps use ISO 8601 with UTC offset. Return objects for individual resources and `{ "items": [...] }` for lists. Accept partial edits with PATCH. An omitted field stays unchanged and explicit null clears a nullable field where allowed.

### Record endpoints

<a id="spec-101"></a>[SPEC-101](plan.md#track-spec-101) In this table `{resource}` means `organizations`, `contacts`, `deals` or `activities`. Use the fields in section 5. IDs, last open stage, event timestamps and calculated fields are server-owned. Only the move operation can set card order.

| Method and path | Contract |
| --- | --- |
| <a id="spec-102"></a>[SPEC-102](plan.md#track-spec-102) GET `/{resource}` | Full small local collection. Support `organization_id` for contacts and deals, `main_contact_id` for deals. Include related names and counts needed for table display without per-row requests. |
| <a id="spec-103"></a>[SPEC-103](plan.md#track-spec-103) POST `/{resource}` | Create, returning 201 and the saved record. A null or omitted contact organization resolves to “independant”. Deal creation accepts only New with its default probability. Reject other initial stages. |
| <a id="spec-104"></a>[SPEC-104](plan.md#track-spec-104) GET `/{resource}/{id}` | Return the record and linked identifiers and names. Use filtered collections for related tables. |
| <a id="spec-105"></a>[SPEC-105](plan.md#track-spec-105) PATCH `/{resource}/{id}` | Return 200 and the updated record. For a deal accept `stage` and optional `position` in the same request as other edits. Pipeline sends the optional `expected_stage` on moves and reorders. The deal editor sends it on stage changes. If the stored stage differs, return 409 `stale_stage` without changing the deal or its history. For a manual activity keep the parent fixed. When changing a follow-up date or completion, the UI sends the original date (or null) as `expected_follow_up_date`. If supplied and different from storage, return 409 `stale_follow_up` without changing the activity. |
| <a id="spec-106"></a>[SPEC-106](plan.md#track-spec-106) GET `/{resource}/{id}/deletion-impact` | Return `allowed`, blockers with counts and related routes, and counts for affected activities, stage events and unfinished tasks. |
| <a id="spec-107"></a>[SPEC-107](plan.md#track-spec-107) DELETE `/{resource}/{id}` | For contacts, deals and activities, send `confirmed_counts` as comma-separated activity, stage event and unfinished task counts from the preview, including zeros. Recheck impact inside the transaction. On success return 204. Missing or changed counts or a new blocker return 409 and current impact. |

### Screen endpoints

| Read | Response |
| --- | --- |
| <a id="spec-108"></a>[SPEC-108](plan.md#track-spec-108) GET `/pipeline` | `today`, `summary` and six ordered `columns`. Each column supplies stage, default probability, count, value cents, expected cents and ordered cards. Cards include deal fields, organization name, display date, late flag and allowed destination stages. |
| <a id="spec-109"></a>[SPEC-109](plan.md#track-spec-109) GET `/dashboard` | Same `today` and `summary`, six chronological `months` with month, won count and won cents, four ordered open `stages` with counts and values, all unfinished `follow_ups` and up to ten `recent` entries. |
| <a id="spec-110"></a>[SPEC-110](plan.md#track-spec-110) GET `/contacts/{id}/timeline` or `/deals/{id}/timeline` | Ordered items with `kind` (activity or stage_event), ID, parent type and ID, parent name, occurrence time and type-specific fields. Use kind and ID together as the entry key. |

<a id="spec-111"></a>[SPEC-111](plan.md#track-spec-111) Read each dashboard or board response from one consistent database snapshot. Both summary objects contain `open_count`, `open_value_cents` and `expected_cents`. To mark a task done, PATCH its activity with `{"done":true}`. Stage history has no public write endpoint.

### Worked request

<a id="spec-112"></a>[SPEC-112](plan.md#track-spec-112) For a move into the second slot of Negotiation, send `PATCH /api/deals/42` with this body.

```json
{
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

<a id="spec-113"></a>[SPEC-113](plan.md#track-spec-113) Use 404 for missing records, 409 for conflicts with stored state and 422 for invalid fields, incompatible links or out-of-range indices. Include a stable code, a readable message and field errors when applicable. Return a safe error on unexpected failure. Keep stack traces and private CRM content out of browser errors.

## 8. Local operation

<a id="spec-114"></a>[SPEC-114](plan.md#track-spec-114) Document prerequisites, setup, local URL and these root commands in [STATUS.md](STATUS.md) when implemented. Keep the course README unchanged. Use cross-platform scripts with no network fetch on normal startup.

| Command | Contract |
| --- | --- |
| <a id="spec-115"></a>[SPEC-115](plan.md#track-spec-115) `npm run dev` | Start both services and print the browser URL. Open the root route on Dashboard. Initialize and seed only a new database. An intentionally emptied database stays empty. |
| <a id="spec-116"></a>[SPEC-116](plan.md#track-spec-116) `npm run seed` | Explicitly replace local CRM data with the sample set in a transaction. Document that this discards edits. |
| <a id="spec-117"></a>[SPEC-117](plan.md#track-spec-117) `npm test` | Run all suites, fail on any failure and manage test services automatically. Use isolated temporary databases throughout. |

<a id="spec-118"></a>[SPEC-118](plan.md#track-spec-118) Use fictional companies in several industries, all contact statuses, every stage, multiple cards per open stage, wins and losses spread over recent months, future and late closes, notes, calls, emails and completed, overdue, today and upcoming tasks. Generate dates relative to initialization. Include coherent stage histories and saved last open stages so sample deals can be reopened.

### Installation, storage and reset

- <a id="spec-119"></a>[SPEC-119](plan.md#track-spec-119) Use one online setup to install the pinned project dependencies and local assets. Document the supported Node.js, Python, uv and Chrome prerequisites in STATUS. Normal startup must use installed packages without fetching dependencies or external fonts.
- <a id="spec-120"></a>[SPEC-120](plan.md#track-spec-120) Resolve the database location from the project root, independent of the launch directory. Use a git-ignored local file such as `data/accountable.sqlite3`. Print the resolved location at startup. Keep user records out of source control and routine logs.
- <a id="spec-121"></a>[SPEC-121](plan.md#track-spec-121) On a new file, initialize schema, schema version and seed rows together. On an existing file, verify compatibility before accepting writes. A mismatch must give a recovery message. Never infer a fresh installation from an empty table.
- <a id="spec-122"></a>[SPEC-122](plan.md#track-spec-122) Launch services together and print the local URL once ready. If a port is busy or either service fails, identify the problem and stop the companion process. A normal stop must release both ports.
- <a id="spec-123"></a>[SPEC-123](plan.md#track-spec-123) For a reset, document stopping the app first. Print the target file and destructive effect. Commit replacement only after validating relationships, positions and history. Roll back on failure. Expose reset only through the local command.
- <a id="spec-124"></a>[SPEC-124](plan.md#track-spec-124) Use a separate temporary database for each independent test run. Refuse to initialize test fixtures against the user database. Verify that running the entire suite leaves an existing user record unchanged.

### Seed and mockup distinction

<a id="spec-125"></a>[SPEC-125](plan.md#track-spec-125) Folio’s dates and figures are illustrative. Keep sample data useful whenever the user starts the product. The visual reference shows only December’s Won cards alongside six months of chart data. In the app, every plotted win must exist as a deal and appear in Won, including older wins below the fold. Do not hard-code chart points or restrict the board to the latest month.

## 9. Verification and release

### Reference scenario from Folio

<a id="spec-126"></a>[SPEC-126](plan.md#track-spec-126) Use the 15 open cards in the [Folio board](mockups/folio-pipeline.png) as a deterministic test fixture. With the example clock set to December 29, 2026, Annual renewal and Retail pilot are late. The closed cards do not affect these figures.

| Stage | Count | Face value | Expected revenue |
| --- | ---: | ---: | ---: |
| New | 5 | $120,000 | $6,000 |
| Qualified | 4 | $90,000 | $13,500 |
| Proposal | 3 | $68,000 | $34,000 |
| Negotiation | 3 | $50,000 | $35,000 |
| **Open** | **15** | **$328,000** | **$88,500** |

Move Warehouse fit-out ($36,000) from Proposal to the gap between West coast launch and Platform renewal. Proposal becomes two deals worth $32,000 with $16,000 expected. Negotiation becomes four worth $86,000 with $60,200 expected. The summary remains at 15 deals and $328,000 while expected revenue rises by $7,200 to **$95,700**. Verify the card at index 1, probability 70%, one new timeline entry and the same totals after an offline restart.

### Coverage by requirement

| <a id="spec-127"></a>[SPEC-127](plan.md#track-spec-127) Intent criteria | Automated coverage | Evidence for release |
| --- | --- | --- |
| 1, 2 — startup, persistence, reset | Integration tests for new, empty and existing databases. Browser tests for all list actions. | First-run and restart results on each supported OS, plus reset and isolation checks. |
| 3 — linked records | Relationship validation, status filter, combined search and sort, navigation and blocked deletion. | Walk a company to a contact to a deal and back with filters intact. |
| 4, 8, 9 — pipeline | Parameterize all source and destination combinations, including Lost from every open stage. Test index boundaries, failures and date rollovers. | Exercise the reference move, editor, keyboard and pointer routes, then restart. |
| 5, 6 — activity and reporting | Unit tests for task states, date buckets, rounding and event order. Compare dashboard and board responses to known fixtures. | Confirm totals, group membership and timeline after edits and reopenings. |
| 7, 10 — usability and visual review | Component tests for keyboard focus and view states. Browser tests for navigation, layout and console errors. | Compare to Folio at 1366 × 768 and 1600 × 1000. Inspect other screens, blank states, long names, error messages and scrolling by eye. |

### End-to-end checklist

<a id="spec-128"></a>[SPEC-128](plan.md#track-spec-128) Use pytest for backend rules and persistence, Vitest for UI behavior and Playwright Test in `e2e/` with installed Google Chrome for complete workflows. Run the following checks against an isolated database.

1. <a id="spec-129"></a>[SPEC-129](plan.md#track-spec-129) Verify startup on Windows, macOS and Linux. Confirm Dashboard loads first, every screen has sample data and an offline restart preserves edits. Verify reset restores samples.
2. <a id="spec-130"></a>[SPEC-130](plan.md#track-spec-130) On each list add, search, sort, open, edit, cancel deletion and delete. Create a lead without a company, verify its “independant” link and reassign it. Verify deals reject a main contact from another organization. Check status filters, relationship links, blocked deletions, confirmed cleanup and persistence after restart.
3. <a id="spec-131"></a>[SPEC-131](plan.md#track-spec-131) Offline, open Pipeline from Dashboard. Move a USD 10,000.00 Proposal deal with a 45% override between two Negotiation cards. Expect 70%, unchanged open value and an increase of USD 2,500.00 in open expected revenue. Verify both column totals, Deals, timeline and recent activity. Refresh and restart offline. Verify the exact order and all figures again.
4. <a id="spec-132"></a>[SPEC-132](plan.md#track-spec-132) Exercise both creation paths and every transition in the matrix through board and editor. Reject skips, backward moves and incorrect reopenings, including direct API requests. Verify only open deals accept probability overrides. Check rollback on failed saves. Reorder at top, middle and bottom and drop into an empty column. Verify reordering preserves overrides and adds no history.
5. <a id="spec-133"></a>[SPEC-133](plan.md#track-spec-133) Check late, today and future dates on cards and rows. Log, edit and delete all activity types on both parent types. Complete and reopen tasks. Verify dashboard groups, newest-first history and local date boundaries.
6. <a id="spec-134"></a>[SPEC-134](plan.md#track-spec-134) Reconcile charts and forecasts against known data, including rounding, empty months, closing, reopening and deletion. Edit a win’s actual close date into the previous month. Verify its count and revenue move together. Reopen it and verify both disappear, the expected date returns and both stage events remain. Repeat with a loss and verify won totals stay unchanged.
7. <a id="spec-135"></a>[SPEC-135](plan.md#track-spec-135) Before release, have a person repeat the workflows in a real browser, inspect every section and action against the brand at laptop and desktop widths, check keyboard access and confirm a clean browser console. Record findings and resolve defects before sign-off.

<a id="spec-136"></a>[SPEC-136](plan.md#track-spec-136) Record the tested revision, operating system, browser, viewport, test results, manual findings and remaining issues in [STATUS.md](STATUS.md). Mark the MVP complete only after all ten intent criteria pass.
