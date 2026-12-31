# Repository checks

Give contributors one command that catches formatting, lint, type, secret and test failures before handoff. Keep a faster version for development that skips only browser tests. Fix the existing findings while preserving the CRM workflows and validation rules.

Format staged code and catch lint, type and secret failures before a commit. Give Codex one chance to fix a failed quick check at the end of each turn and prevent edits to `.env`.

Check every branch push in GitHub Actions. Stop on leaked secrets before installing project dependencies and make the Playwright report available when the full check fails.
