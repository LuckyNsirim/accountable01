# Dark mode implementation plan

## Files that change

Follow the [intent](intent.md) and the [Folio specification](../../spec.md#light-and-dark-modes). The React shell owns the choice. CSS owns both palettes. This needs no new dependencies, API calls, database changes, device preference detection or phone layout.

| File | Planned change |
| --- | --- |
| `frontend/src/styles/tokens.css` (new) | Define all colors as shared CSS custom properties. Keep the light defaults, dark values, native control color scheme and stage color mappings here. |
| `frontend/src/styles/folio.css` and `frontend/src/styles/app.css` | Replace color literals with tokens. Style the rail switch and cover shared controls, messages, dialogs, charts, cards and interaction states. Preserve layout and typography. |
| `frontend/src/app/displayMode.ts` (new) | Read, validate and save the browser preference. Apply the selected mode to the document root. |
| `frontend/src/main.tsx` | Load tokens before the existing stylesheets and apply the saved mode before the first React render. |
| `frontend/src/app/App.tsx` | Add the switch to the shared rail and use tokens for the three logo fills. |
| `frontend/src/features/dashboard/Charts.tsx` | Use tokens for the legend, SVG fills and strokes, markers, grid, axes, labels and stage bands. |
| `frontend/src/features/pipeline/index.tsx` | Remove the inline color array. Use the existing stage names to select the same colors as Dashboard. |
| `frontend/src/app/displayMode.test.ts` (new) and `frontend/src/app/App.test.tsx` | Cover preference handling and switch behavior in Vitest. |
| `e2e/dark-mode.spec.ts` (new) and `e2e/screens.spec.ts` | Add the browser workflows and extend the existing screenshot run to capture both modes. |
| `docs/changes/dark-mode/` and `docs/STATUS.md` | Save the four reviewed images listed under Proof and record verification results. |

## Order of work

**Phase 1 — Preserve light mode**

- [x] Run `npm test` before editing. Keep the 1600 × 1000 Dashboard and Pipeline images from `test-results/review/` in a separate temporary folder for comparison.
- [x] Extract the current light colors into tokens by purpose, including text on bright fills, focus rings, shadows and translucent backgrounds. Keep the existing stylesheet order.
- [x] Migrate the logo, charts and board. Match bands and lanes by stage name. Check for remaining color literals in the production styles and components. Repeat the captures and resolve any visual differences before adding the switch.

**Phase 2 — Restore the saved appearance**

- [x] Add the preference tests and confirm they fail before implementing storage. Use one `localStorage` key, `accountable.displayMode`, with only `light` and `dark` as valid values.
- [x] Apply the preference on startup, including direct links. Define all mode differences in the token file. Use a `#04232E` page, black rail, panels, cards and dialogs, and Sea Mist text. Keep Midnight on the bright summary tiles and primary actions.
- [x] Check the [color and contrast rules](../../spec.md#color-content-and-controls) on forms, tables, feeds and messages. Use a lighter green revenue line, dark stage tints and dark count badges. Run `npm run check:quick`.

**Phase 3 — Connect the switch**

- [x] Add the shell and Playwright tests below. Confirm the missing switch causes the expected failure.
- [x] Put one visibly labeled **Dark mode** switch directly above the save indicator in the 180 px rail. Anchor both at the bottom. Expose the switch name and checked state, show its position and provide visible keyboard focus.
- [x] On activation, update the document and switch immediately and save the choice. Keep the current page mounted, preserve focus and leave CRM data and save status alone. Run the unit and browser tests again.

**Phase 4 — Verify both modes**

- [x] Extend the screenshot run at 1600 × 1000. Keep the existing light checks at every width. Restore light mode after each dark capture.
- [x] Run the full checks, compare the screenshots and record the automated walkthrough in [STATUS.md](../../STATUS.md).
- [ ] Complete the human walkthrough under Proof at both sizes. Resolve the light Pipeline contrast finding and record the results before release.

**Review follow-up — Short windows**

- [x] Reproduce the hidden save indicator at 1366 × 384 in Chrome. Keep all five links, the switch and the status visible at that size in both modes.
- [x] Reduce rail spacing in short windows. At 1366 × 320, verify that keyboard users can reach every link while the switch and status stay visible. Check the existing laptop and desktop layouts again.

## Risks

| Risk | How to address it |
| --- | --- |
| A dialog or loading screen stays light. | `FormPanel.tsx` renders dialogs under the document body, outside the React root. Set the mode on the HTML element before routing. Check nested dialogs, backdrops and slow initial reads. |
| Global chart rules override SVG colors. | Review the existing Recharts text and label rules. Separate dark text inside Coral bars from labels on the panel, including zero counts, revenue label outlines and hover or focus details. |
| A bright accent obscures small text or a drag target. | Check rendered foreground and background pairs at actual sizes in both modes. Adjust the relevant token for Late, Delete, active navigation, focus, eligible lanes and insertion markers. Retain labels and icons. |
| Browser storage is unavailable or the app address changes. | Fall back to light on failed reads. Keep the switch usable for the current page if a write fails. Test restarts at the same origin because browser storage is scoped to the profile and origin. |

## Proof

**Unit and component tests — Vitest**

- `displayMode.test.ts` — Missing, invalid or unreadable preferences start light. Both valid choices round-trip. A failed write leaves the selected mode active. Reset storage and document state between tests.
- `App.test.tsx` — Find one switch named **Dark mode** above the status. Verify its initial state, both directions, focus and persistence through navigation to a record. Check that the URL and filters stay put on activation, the save message stays unchanged and no CRM write occurs.

**End-to-end tests — Playwright in installed Chrome**

- `e2e/dark-mode.spec.ts` — Start with a fresh profile and a dark device setting. Dashboard opens light with the switch off. Tab to it and press Space. Check focus, checked state and actual page and panel colors immediately. Open Pipeline, reload and verify dark colors and switch state. Click back to light, reload and verify both again.
- Open Organizations, Contacts and Deals in dark mode, including a direct record link. Check a form, validation message and dialog against their backgrounds. Confirm chart text and a Pipeline card use the expected colors in the browser.
- `e2e/screens.spec.ts` — Use the same isolated sample data, date and viewport for all four images. After fonts load, check that all five rail links, the switch and “Saved locally” are fully visible before each capture. Check all six revenue markers and labels for clipping on Dashboard and wait for six lanes on Pipeline. Capture without hover or focus artifacts. Copy only the reviewed images from `test-results/review/` to `docs/changes/dark-mode/` as `dashboard-light.png`, `dashboard-dark.png`, `pipeline-light.png` and `pipeline-dark.png`.

**Acceptance checks**

- Run `npm run check` from the repository root. All checks and suites must pass using isolated test data. Compare the light images with Phase 1 and the Folio references. Only the switch should change the existing app.
- Have a person review all five sections in both modes at 1366 × 768 and 1600 × 1000 in Chrome. Check keyboard and pointer use, contrast, scrolling, long content, empty states, errors, save results and drag feedback. Confirm a clean console. Restart offline with loopback available and reopen a record in the same profile to verify the saved mode. Record the revision, OS, browser, viewports, results and open issues per the [release checklist](../../spec.md#end-to-end-checklist).
