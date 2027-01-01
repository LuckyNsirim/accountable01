# Improve the harness

Run this at Deploy, after the review fixes and before the merge.

1. Compare the review findings and the person's corrections with what the checks caught. What slipped through, and why?
2. Look for two independent examples of the same mistake in this change or [STATUS.md](STATUS.md). Count a finding and its retest once. Check what the review fixes already cover.
3. For a recurring gap, extend the closest automated check. Show that it fails on the broken behavior and passes with the fix. If the correction needs human judgment, add it to [AGENTS.md](../AGENTS.md) or [REVIEW.md](REVIEW.md), or suggest a change to [STANDARDS.md](STANDARDS.md) for the person to make.
4. Remove outdated or duplicate guidance. Record the evidence and results in [STATUS.md](STATUS.md). Keep outstanding human checks separate from automated results.
5. As the last step, improve this file using what you learned on this change.
