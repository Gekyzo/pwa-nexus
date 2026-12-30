# Verification report

Tested the standalone proposal in Chromium with disposable profiles. The 83 rows in the feature matrix each have an exercised browser path. These checks cover representative acceptance conditions. They do not establish exhaustive equivalence for every possible input, device or race condition.

| Journey | Observed result |
|---|---|
| Project discovery | The initial 11 repositories loaded. Search narrowed the grid, the spotlight opened Bodega, repository previews stayed local, and browser Back reopened the previous detail. Nested roadmap filtering and folding worked. |
| Roadmap changes | Added an item to two projects, edited and moved it, deleted it and undid the delete. The offline queue replayed against the local repository service. Duplicate item rows were disabled. |
| Network and recovery | Reloaded from the cached shell with browser connectivity disabled, saved a change, restored connectivity, and verified the queue drained. A conflicting remote edit generated a stale banner. Discard and undo restored the intended queue entry. Slow sync exposed progress. |
| Notebook | Created, renamed, deleted and restored an idea. Created, filtered, edited, moved and deleted entries and restored a deletion. When the simulated notebook file was absent the first write created it. |
| Private portfolio | Created and edited an app, checked related entries, combined search and kind filtering, opened a simulated repository destination, exported JSON, deleted the entry and imported it back. A legacy seed fixture received newly offered entries. |
| Preferences and backups | Added, renamed, removed and restored a repository. Switched English/Spanish, hand and theme. Toggled both modules. Tested the demo credential, cleared and replaced it, imported/exported roadmap JSON and undid the replacement. Reset cleared the credential and showed onboarding. Corrupt document text was retained separately. |
| Lifecycle and review | Replayed onboarding, displayed release history and unseen notes, accepted simulated installation and applied an offered version. Checked empty, first-use, stale, unauthorized and slow fixtures. Filtered the component catalogue and verified copied markup through the browser clipboard. |
| Platform checks | Tested 1360 × 900, 820 × 1180 and 375 × 812 viewports. Checked horizontal overflow, phone item/Portfolio editors, and a direct file URL journey. The main journey captured no page errors or external HTTP requests. |
| Accessibility | An axe scan using WCAG A/AA tags through WCAG 2.2 reported zero violations on the default desktop Projects, Ideas, Portfolio, Settings and Review surfaces after adjusting the navigation transition. |

## Boundaries

Real GitHub writes, OS installation, GitHub Pages navigation and deployment updates terminate in local simulations. No Android device, production credentials or production files participated. The source regression suite supplies additional evidence about exact Markdown formatting, retry timing and migration edge cases. Its 432 passes and three skips are separate from prototype browser checks. Screen-reader sessions, every dialog/language/theme combination, concurrent browser tabs and hardware assistive technology remain unverified.

See the companion audit for source references and the [per-feature matrix](functional-parity.md) for prototype locations. All demonstration state can be restored from Review.
