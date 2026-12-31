# Intent: dark mode

## Problem

Accountable only has a light mode, and some people prefer a dark screen.

## Proposed outcome

Every page in all five sections has a switch labeled “Dark mode” in the left sidebar, just above the save indicator.

## Constraints

- Light mode stays the default. The app remembers the choice in the current browser profile across reloads and restarts.
- Light mode looks exactly as it does today, apart from the toggle.
- Dark mode uses dark backgrounds and panels. Keep the bright Folio summary tiles and stage colors wherever contrast allows.
- Colors stay in one place, as tokens, with no scattered overrides.
- Text in dark mode meets the same contrast rules as spec.md.
- Charts, dialogs and messages follow the mode too.
- No new dependencies unless the plan makes the case for one.

## Not in this change

- Following the device's own dark mode setting.
- A layout for phones.

## Success criteria

1. npm run check passes.
2. A new end-to-end test proves that the toggle works and is remembered after a reload.
3. Screenshots of the dashboard and the pipeline in both modes are saved in docs/changes/dark-mode/.
