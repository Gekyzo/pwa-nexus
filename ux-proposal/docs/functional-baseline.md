# Functional baseline

The source is the companion functional-audit/ report for Nexus 0.1.22, main at 2f0be8d plus the current working tree. It includes the unreleased local Portfolio. The audit covers 83 source-traced capabilities in ten groups. 29 were additionally exercised in disposable browser profiles, including cached roadmap and idea editing. The original automated suite passed 432 cases with three skips.

The project directory opens ROADMAP.md documents. The idea notebook edits a shared IDEAS.md with one heading per idea and parts for features, specs and notes. Both support local queue overlays, validation and reversible operations. Portfolio is a separate private device catalog with independent import/export. Preferences, installation, upgrades, help and the developer design catalogue also have prototype counterparts.

The audit covers both HTML entry points, source modules, release/manifest behavior, test cases and documentation. No production service or private local catalog was needed. Source describes the physical Android install and deployed update flow; those were not tested on hardware. Browser observations, logic tests and review simulations are identified separately in the verification report.
