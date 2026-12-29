Folio is the selected MVP design. The [specification](spec.md) translates the [intent](intent.md) into screen behavior, business rules, data and API contracts, local operation and acceptance checks. Implementation has not started.

The [package design](spec.md#feature-packages-and-dependencies) groups backend and frontend code by feature. SPEC-137 through SPEC-140 cover ownership, dependency direction and schema evolution.

The [implementation plan](plan.md#running-separate-sessions) assigns 140 requirements to 40 session blocks. All are **Planned**. Start with **1A**. Once its contracts land, **1B, 1C and 1D** can run concurrently. No implementation tests or release reviews have run.

| Phase | Blocks | Verified / active requirements |
| --- | ---: | ---: |
| 1 | 6 | 0 / 15 |
| 2 | 7 | 0 / 10 |
| 3 | 6 | 0 / 24 |
| 4 | 5 | 0 / 14 |
| 5 | 11 | 0 / 64 |
| 6 | 5 | 0 / 13 |

The integration owner records each block's revision, changed paths, test results, manual findings and remaining blockers here. Link the evidence from the corresponding plan rows.

Three [visual mockups](mockups/) pair Dashboard and Pipeline pages with Playwright screenshots. Open [Harbor](mockups/harbor-dashboard.html), [Horizon](mockups/horizon-dashboard.html) or [Folio](mockups/folio-dashboard.html) locally and select **Open pipeline** to compare boards. These pages use sample data and shared local assets.
