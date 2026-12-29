# Repository management

## PRJ-001 · Register repository

Entry: `project-add`. Accept owner/name or GitHub URL and reject invalid or duplicate names.

Evidence: `src/ui/settings.js:149` · source.

Rule: **PROJ-1**. The doc `pwa-nexus.doc` is `{ version: 1, projects: [{ repo, label }], queue, defaults }`. A new install gets the eleven default projects: `Gekyzo/pwa-shopping-list`, `Gekyzo/pwa-wardrobe`, `Gekyzo/pwa-financial-calculator`, `Gekyzo/pwa-shifts`, `Gekyzo/pwa-nexus`, `Gekyzo/pwa-lists`, `Gekyzo/pwa-landlord`, `Gekyzo/pwa-tenant`, `Gekyzo/pwa-learning-swe`, `Gekyzo/pwa-training-routines` and `Gekyzo/pwa-foodie`, labelled Bodega, Attire, Compound, Rota, Nexus, Stash, Landlord, Tenant, LearnSWE, Routines and Spinach. A stored doc keeps its own list. `repo` is `owner/name`, also when pasted as a GitHub URL or with `.git` (`error.repoInvalid`); one repository two times, in any case, is `error.repoTaken`. A blank label is the name of the repository, and a label has at most 40 characters (`error.labelTooLong`). A stored doc that is not valid is kept under `pwa-nexus.doc.corrupt`, and the app starts with the defaults.

Related regression evidence: `tests/projects.test.js`.

## PRJ-002 · Rename project label

Entry: `editorRow`. Trim the label, limit to 40 characters and fall back to the repository name.

Evidence: `src/ui/settings.js:85` · source.

Rule: **UI-6**. Settings starts with the GitHub group: the token field, **Test the token** and the help text of TOK-1. The Projects group lists each project as a field with its label, its repository below it and **Remove** (PROJ-2); a changed field renames the project. The field below the list adds a project and starts a sync. The template's settings follow.

Related regression evidence: `tests/projects.test.js`.

## PRJ-003 · Remove project

Entry: `removeRepo`. Confirm when pending actions exist, then drop its cache and queued work.

Evidence: `src/ui/settings.js:89` · source.

Rule: **PROJ-2**. Removing a project drops its queued actions of `ROADMAP.md` and its cache entry. The actions of its `IDEAS.md` (IDEA-1) stay. If it has queued actions, the screen asks first, because they are lost. A project that is gone is `error.projectMissing`.

Related regression evidence: `tests/projects.test.js`.

## PRJ-004 · Undo removal

Entry: `restoreProject`. Restore position and eligible pending work.

Evidence: `src/ui/settings.js:1` · source.

Rule: **UI-10**. An **Undo** is the inverse of its action on the doc as it is when Undo is pressed, never a copy of the doc from before: what a sync settled meanwhile stays settled. Undo of **Discard** puts the action back at its place in the queue. Undo of **Remove** puts the project back at its place, with its actions after the queue. Undo of **Import** goes back to the doc before the import. An action that a sync of this start committed is never put back.

Related regression evidence: `tests/projects.test.js`.

## PRJ-005 · Offer new defaults

Entry: `offerDefaults`. On load, add previously unoffered defaults and migrate renamed repositories.

Evidence: `src/projects.js:113` · source.

Rule: **PROJ-4**. `defaults` lists the default projects that the doc was offered; a doc saved before it existed was offered the first three. At each start, a default project that the doc was never offered joins the end of the list, once. A default that the user removed is not added again, and a repository already in the list, in any case, is not added twice.

Related regression evidence: `tests/projects.test.js`.
