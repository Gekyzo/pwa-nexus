# Preferences and backup

## PREF-001 · Set or clear device credential

Entry: `token`. Store credential separately from backups and initiate sync.

Evidence: `src/ui/settings.js:15` · source.

Rule: **TOK-2**. The token is a preference of the device under `pwa-nexus.token`, not part of the doc. A blank token is no token. The field of Settings shows it masked. **Test the token** (`settings.tokenTest`) reads `ROADMAP.md` of each project and `IDEAS.md` (IDEA-1), and names the result of each one; a missing `IDEAS.md` is no ideas yet, and reads as ready.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-002 · Test access

Entry: `token-test`. Show individual repository results and tolerate missing IDEAS.md.

Evidence: `src/ui/settings.js:148` · source.

Rule: **TOK-2**. The token is a preference of the device under `pwa-nexus.token`, not part of the doc. A blank token is no token. The field of Settings shows it masked. **Test the token** (`settings.tokenTest`) reads `ROADMAP.md` of each project and `IDEAS.md` (IDEA-1), and names the result of each one; a missing `IDEAS.md` is no ideas yet, and reads as ready.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-003 · Export roadmap backup

Entry: `exportJson`. Download projects, queue and offered defaults only.

Evidence: `src/ui/settings.js:5` · source.

Rule: **PROJ-3**. Export and import carry the doc: the projects and the queue. They never carry the token or the cache.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-004 · Import roadmap backup

Entry: `import-file`. Validate then confirm replacement with project count.

Evidence: `src/ui/settings.js:157` · source.

Rule: **PROJ-3**. Export and import carry the doc: the projects and the queue. They never carry the token or the cache.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-005 · Undo backup replacement

Entry: `withoutEntries`. Restore prior doc without requeuing committed changes.

Evidence: `src/ui/settings.js:4` · source.

Rule: **UI-10**. An **Undo** is the inverse of its action on the doc as it is when Undo is pressed, never a copy of the doc from before: what a sync settled meanwhile stays settled. Undo of **Discard** puts the action back at its place in the queue. Undo of **Remove** puts the project back at its place, with its actions after the queue. Undo of **Import** goes back to the doc before the import. An action that a sync of this start committed is never put back.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-006 · Reset device data

Entry: `resetAll`. Confirm, remove only app keys and restart the walkthrough.

Evidence: `src/ui/settings.js:5` · source.

Rule: **SET-2**. **Delete all data** is the last row of Backup, in the colour of danger, with no chevron. It asks `reset.confirm`, which also says that the GitHub token goes and has to be entered again. A yes removes each `localStorage` key of the app, `<slug>.*` (`resetAll`): the doc, the cache, the token and the preferences, and no key of another app of the origin. Then it loads the page again: the app starts as a new install, with the walkthrough (ONB-1) and no token (TOK-3). It has no Undo. When the removal fails, `error.resetFailed` shows and nothing else changes. The caches of the worker stay.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-007 · Choose language

Entry: `language`. Select English, Spanish or automatic and update dynamic and fixed labels.

Evidence: `src/ui/settings.js:42` · source.

Rule: **I18N-1**. The language is the stored choice under `pwa-nexus.lang` when it is supported, else the first supported base language of the phone, else `en`. **Automatic** removes the choice.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-008 · Choose control hand

Entry: `hand`. Move thumb controls for left or right hand and persist preference.

Evidence: `src/ui/settings.js:19` · source.

Rule: **SET-1**. Settings is a column of groups, each a `list-group-head` above its rows, as in pwa-shopping-list: **GitHub** and **Projects** (UI-6), **Backup** (**Export**, **Import**, **Delete all data**), **Preferences** (**Language**, **Hand**, **Theme**), **Modules** (MOD-1), **App** (INS-2) and **Help** (ONB-3, VER-23), then the version lines (VER-4). A row of Preferences shows its current value and a chevron, and a tap on it opens the native picker of its select. A row that opens something ends with a chevron; **Test the token** shows a toast and has none.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-009 · Choose appearance

Entry: `theme`. Use system, light or dark and persist preference.

Evidence: `src/ui/settings.js:20` · runtime-and-source.

Rule: **SET-1**. Settings is a column of groups, each a `list-group-head` above its rows, as in pwa-shopping-list: **GitHub** and **Projects** (UI-6), **Backup** (**Export**, **Import**, **Delete all data**), **Preferences** (**Language**, **Hand**, **Theme**), **Modules** (MOD-1), **App** (INS-2) and **Help** (ONB-3, VER-23), then the version lines (VER-4). A row of Preferences shows its current value and a chevron, and a tap on it opens the native picker of its select. A row that opens something ends with a chevron; **Test the token** shows a toast and has none.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-010 · Toggle Projects

Entry: `data-module`. Hide or show repository navigation while retaining its data.

Evidence: `src/ui/settings.js:76` · source.

Rule: **MOD-1**. `MODULES` lists the parts that Settings turns off: `projects`, which shows the Projects section, and `ideas`, which shows the Ideas section. With a module off, its sections leave the navigation, and a view of one of them goes to the first section that is on.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.

## PREF-011 · Toggle Ideas

Entry: `data-module`. Hide or show notebook navigation while retaining pending sync.

Evidence: `src/ui/settings.js:76` · source.

Rule: **MOD-1**. `MODULES` lists the parts that Settings turns off: `projects`, which shows the Projects section, and `ideas`, which shows the Ideas section. With a module off, its sections leave the navigation, and a view of one of them goes to the first section that is on.

Related regression evidence: `tests/storage.test.js`, `tests/i18n.test.js`, `tests/modules.test.js`.
