# Coverage

83 source-traced capabilities across 10 modules, 9 grouped surfaces, 10 workflows and 147 repository rules. 29 capabilities also observed in the desktop browser sample. Original tests: 432 passed, 3 skipped, 0 failed. Both shipped HTML entry points and all four main sections inspected. Static discovery reconciled handlers with model tests and specifications.

No live GitHub token or remote mutations. Native Android install, actual deployment upgrades and device gestures were not exercised on hardware.

Runtime sample uses a disposable English desktop browser. Other actions have source evidence, with model-level coverage in the existing test suite.

The working tree includes unreleased Portfolio code. docs/spec/07 calls Projects first, whereas navigation order starts with Portfolio and initial view is Projects. Tokenless cached item rows can still invoke editors in source; sync itself requires a token.

Not applicable: account registration, password recovery, billing, multi-user roles, archive, pagination, bulk selection and database administration. The source lists sort automatically. No independent user-facing archive or task completion state was found.

## Inspected source inventory

- src/app.js
- src/cache.js
- src/catalog-seed.js
- src/catalog.js
- src/config.js
- src/github.js
- src/i18n.js
- src/ideas.js
- src/install.js
- src/locales/en.js
- src/locales/es.js
- src/modules.js
- src/onboarding.js
- src/particles.js
- src/projects.js
- src/queue.js
- src/roadmap.js
- src/sections.js
- src/storage.js
- src/ui/catalog.js
- src/ui/context.js
- src/ui/controls.js
- src/ui/dust.js
- src/ui/ideas.js
- src/ui/install.js
- src/ui/item.js
- src/ui/nav.js
- src/ui/onboarding.js
- src/ui/projects.js
- src/ui/settings.js
- src/ui/sync.js
- src/ui/update.js
- src/ui/whatsnew.js
- src/version.js
- src/whatsnew.js
- docs/spec/01-engineering.md
- docs/spec/02-offline-version.md
- docs/spec/03-install.md
- docs/spec/04-design-system.md
- docs/spec/05-layout.md
- docs/spec/06-i18n.md
- docs/spec/07-roadmap.md
- docs/spec/08-github-sync.md
- docs/spec/09-catalog.md
- docs/spec/09-ideas.md
- docs/spec/README.md
- tests/aliases.test.js
- tests/cache.test.js
- tests/catalog.test.js
- tests/changelog.test.js
- tests/design.test.js
- tests/fixtures/ideas/IDEAS.md
- tests/fixtures/roadmaps/financial-calculator.md
- tests/fixtures/roadmaps/nexus.md
- tests/fixtures/roadmaps/shifts.md
- tests/fixtures/roadmaps/shopping.md
- tests/fixtures/roadmaps/wardrobe.md
- tests/github.test.js
- tests/i18n.test.js
- tests/ideas.test.js
- tests/init.test.js
- tests/install.test.js
- tests/layers.test.js
- tests/markup.test.js
- tests/modules.test.js
- tests/onboarding.test.js
- tests/particles.test.js
- tests/png.test.js
- tests/projects.test.js
- tests/queue.test.js
- tests/release-notes-files.test.js
- tests/release.test.js
- tests/roadmap.test.js
- tests/sections.test.js
- tests/spec.test.js
- tests/storage.test.js
- tests/sw.test.js
- tests/vendor.test.js
- tests/version.test.js
- tests/whatsnew.test.js
- designs/index.html
- designs/page.js
