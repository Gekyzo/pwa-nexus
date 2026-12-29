# Roadmaps

## MAP-001 · Browse repositories

Entry: `project-list`. Show item and queue counts and last sync, missing or unloaded status.

Evidence: `src/ui/projects.js:135` · runtime-and-source.

Rule: **UI-1**. Projects is the first section. It shows one card for each project, in two columns, with the icon of its app (UI-12), its label and one line: its item count, its waiting actions (`projects.pending`) and the time of its last sync, or `projects.notLoaded` / `projects.noRoadmap`. A tap opens the screen of the project in the pane (LAY-3), and the header shows the label of the project. With no project, the list shows `projects.empty` and the button `projects.add`, which opens Settings with the focus in the repository field.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-002 · Open repository roadmap

Entry: `openProject`. Show selected repository and its H2/H3 section tree in file order.

Evidence: `src/ui/projects.js:15` · runtime-and-source.

Rule: **UI-2**. The roadmap shows the sections as a tree in file order (ROAD-10): an H2 head with its path and its `total`, its items, then each H3 head, one level in, with its title and its item count. A tap on a head folds the section; a folded H2 also hides its H3 sections. The items are rows with their title and body. With no cache the detail says `roadmap.notLoaded`; with no `ROADMAP.md`, `roadmap.missing`. A tap on an item row opens the item sheet with its section, title and body, and **Delete**.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-003 · Open deployed project

Entry: `project-link`. Open the Pages site associated with the selected repository.

Evidence: `src/ui/projects.js:64` · source.

Rule: **UI-12**. The screen of a project starts with a head: the icon of its app, its repository and the link `project.open` to its app (PROJ-5), which opens in a new tab. The icon is `iconUrl`; while it does not load, the first letter of the label shows in its place. Below the head is the roadmap.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-004 · Filter roadmap

Entry: `roadmap-search`. Match every normalized query word across title/body and expand matching branches.

Evidence: `src/ui/projects.js:144` · runtime-and-source.

Rule: **ROAD-11**. `filterTree(tree, query)` keeps the items whose title or body holds each word of the query, in any case and with no accents (`menu` finds `Menú`), and the sections that keep an item or a child. `total` counts the matches. A blank query gives the tree as it is.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-005 · Fold a section

Entry: `sectionNodes`. Collapse the full subtree outside search.

Evidence: `src/ui/projects.js:89` · source.

Rule: **UI-2**. The roadmap shows the sections as a tree in file order (ROAD-10): an H2 head with its path and its `total`, its items, then each H3 head, one level in, with its title and its item count. A tap on a head folds the section; a folded H2 also hides its H3 sections. The items are rows with their title and body. With no cache the detail says `roadmap.notLoaded`; with no `ROADMAP.md`, `roadmap.missing`. A tap on an item row opens the item sheet with its section, title and body, and **Delete**.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-006 · Return to project list

Entry: `roadmap-back`. Clear selection and search.

Evidence: `src/ui/projects.js:160` · runtime-and-source.

Rule: **NAV-3**. A press of the item of the section in view closes the detail that is open in it, as its back button does: in Projects, an open roadmap goes back to the project list, with no search; in Ideas, an open idea goes back to the list of ideas. With no detail open, the press does nothing. `pressSection` of `src/sections.js`.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-007 · Inspect conflicting action

Entry: `staleBanner`. Show the refused operation and keep its entry.

Evidence: `src/ui/projects.js:107` · source.

Rule: **SYNC-6**. An action whose item or section no longer exists on GitHub is marked stale. It stays in the queue until the user discards it, and the sync goes on with the next action. A sync never drops an action silently, and never sends a stale one again. An `edit` or a `delete` carries the item as the phone saw it (`base`); if the item on GitHub has another title or body, the action is stale (`error.itemChanged`), so text written elsewhere is never overwritten.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-008 · Discard conflict

Entry: `discardEntry`. Remove just the stale entry.

Evidence: `src/ui/projects.js:3` · source.

Rule: **UI-5**. An action that the sync marked stale, or that no longer applies to the cached text, shows above the roadmap as a banner (`sync.staleTitle`) with its commit message and **Discard**. Discard removes it from the queue; the toast `toast.discarded` offers **Undo**.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-009 · Undo discard

Entry: `restoreEntry`. Restore its queue position unless committed.

Evidence: `src/ui/projects.js:3` · source.

Rule: **UI-10**. An **Undo** is the inverse of its action on the doc as it is when Undo is pressed, never a copy of the doc from before: what a sync settled meanwhile stays settled. Undo of **Discard** puts the action back at its place in the queue. Undo of **Remove** puts the project back at its place, with its actions after the queue. Undo of **Import** goes back to the doc before the import. An action that a sync of this start committed is never put back.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.

## MAP-010 · Protect duplicate titles

Entry: `itemRow`. Later duplicate items show a warning and cannot be selected.

Evidence: `src/ui/projects.js:76` · source.

Rule: **UI-11**. An action finds an item by its section and its title, so it reaches only the first item of a title in a section. A later item with the same title is `duplicate` (`sectionsOf`): its row shows the warning `item.duplicate` and does not open. The first one opens, and an edit that keeps its title applies: the clash was in the file already.

Related regression evidence: `tests/roadmap.test.js`, `tests/cache.test.js`.
