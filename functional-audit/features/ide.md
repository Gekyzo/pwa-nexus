# Idea notebook

## IDE-001 · List ideas

Entry: `idea-list`. Read H2 names and count Features, Specs and Notes. Ambiguous later names are disabled.

Evidence: `src/ui/ideas.js:179` · runtime-and-source.

Rule: **IDEA-8**. Ideas is the second section (NAV-1), and the module `ideas` turns it off (MOD-1). It lists the ideas of `ideasOf` in file order, as rows with the name and a count line: the counts of the parts of `PARTS` that have entries, joined with ` · ` (`ideas.features`, `ideas.specs`, `ideas.notes`), or `ideas.nameOnly`. A `duplicate` idea shows `ideas.duplicate` and does not open. With `IDEAS.md` read and no idea, the list says `ideas.empty`, with the button `ideas.new`. The actions of `IDEAS.md` that are stale or no longer apply show above the list as the banners of UI-5.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-002 · Open idea

Entry: `openIdea`. Display its own parts including custom headings.

Evidence: `src/ui/ideas.js:49` · runtime-and-source.

Rule: **IDEA-11**. A tap on an idea opens it in the pane (LAY-3), with its name as the title of the header. Its head has **Rename** (`ideas.rename`) and **Delete** (`ideas.delete`). Its parts show as the sections of UI-2, the three of `PARTS` by their label in the catalog (`ideas.part.features`, `ideas.part.specs`, `ideas.part.notes`), another one by its title, with the search of UI-8. An idea with no part says `ideas.noParts`, and **+** is off. With no idea open, the pane says `ideas.pick`. The banners of UI-5 of the actions of the open idea show in its detail, not above the list. The back button, Escape, a press of Ideas in the navigation and a change of section close it. An idea that the text no longer has closes.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-003 · Create idea

Entry: `openNameSheet`. Valid unique name appends an H2 with the three default parts.

Evidence: `src/ui/ideas.js:81` · runtime-and-source.

Rule: **IDEA-9**. **+** in Ideas, and `ideas.new`, open the name sheet (SHEET-1): its head, one field (`ideas.name`, at most 80 characters) with the keyboard on it, and **Save**. Save checks the name (IDEA-3, IDEA-4) against the ideas on the screen, queues an `addIdea` and starts a sync. The text on the screen is the cached `IDEAS.md` with the waiting actions on top (SYNC-2); with no `IDEAS.md` read on this device, it starts empty, and the list says `ideas.notLoaded` above the ideas that wait. So an idea is caught offline before the first sync; a name that GitHub has already makes the `addIdea` stale (SYNC-6). With no token, **+** and `ideas.new` are off (TOK-3).

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-004 · Rename idea

Entry: `idea-rename`. Change only its heading and follow the new selection.

Evidence: `src/ui/ideas.js:200` · runtime-and-source.

Rule: **IDEA-13**. **Rename** opens the name sheet of IDEA-9 with the name in it. Save with the same name queues nothing; another name queues a `renameIdea` with its `base` (IDEA-7), and the open idea follows its new name.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-005 · Delete idea

Entry: `idea-delete`. Remove its complete block and return to the list.

Evidence: `src/ui/ideas.js:201` · runtime-and-source.

Rule: **IDEA-14**. **Delete** queues a `deleteIdea` with its `base`, closes the idea, and the toast `toast.ideaDeleted` offers **Undo** for 5 seconds, with the rules of UI-4: while the action surely was not sent, Undo removes it from the queue; when it may have reached GitHub, Undo removes it and queues a `restoreIdea` of the lines of the idea, marked `sent` (SYNC-11).

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-006 · Restore deleted idea

Entry: `undoRemove`. Undo preserves its part content and avoids replay of a committed action.

Evidence: `src/ui/ideas.js:122` · runtime-and-source.

Rule: **IDEA-14**. **Delete** queues a `deleteIdea` with its `base`, closes the idea, and the toast `toast.ideaDeleted` offers **Undo** for 5 seconds, with the rules of UI-4: while the action surely was not sent, Undo removes it from the queue; when it may have reached GitHub, Undo removes it and queues a `restoreIdea` of the lines of the idea, marked `sent` (SYNC-11).

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-007 · Search idea entries

Entry: `idea-search`. Filter only within this idea and count matching entries.

Evidence: `src/ui/ideas.js:155` · source.

Rule: **UI-8**. With a roadmap that has sections, a search field (`roadmap.search`) shows above it. Each key filters the roadmap with ROAD-11. While the search has text, each section is open and a tap on a head does nothing; the folds come back when the field is empty. No match shows `roadmap.noMatch`. The text is not saved, and opening a project empties it.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-008 · Add idea entry

Entry: `entryHandler`. Choose a part of this idea and queue an IDEAS.md change.

Evidence: `src/ui/ideas.js:44` · runtime-and-source.

Rule: **IDEA-12**. In an idea, **+** and a tap on an entry open the item sheet of UI-3, UI-7 and UI-9 on `IDEAS.md`. Its picker lists only the parts of that idea, by their label, so an entry moves only between the parts of its idea. `item.alsoTo` is hidden. The actions are queued with the file `IDEAS.md` (SYNC-1). Delete of an entry and its Undo follow UI-4.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-009 · Edit idea entry

Entry: `onEntry`. The same validated item editor targets the ideas file.

Evidence: `src/ui/ideas.js:45` · source.

Rule: **IDEA-12**. In an idea, **+** and a tap on an entry open the item sheet of UI-3, UI-7 and UI-9 on `IDEAS.md`. Its picker lists only the parts of that idea, by their label, so an entry moves only between the parts of its idea. `item.alsoTo` is hidden. The actions are queued with the file `IDEAS.md` (SYNC-1). Delete of an entry and its Undo follow UI-4.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-010 · Move idea entry

Entry: `targetOf`. Move between parts of the selected idea.

Evidence: `src/ui/ideas.js:144` · source.

Rule: **UI-7**. The item sheet edits title, body and section together. Save with a changed title or body queues an `edit`; a changed section queues a `move` after it: two actions, two commits. A save that changes nothing queues nothing.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-011 · Delete idea entry

Entry: `onEntry`. Remove the entry and offer undo.

Evidence: `src/ui/ideas.js:45` · source.

Rule: **UI-4**. **Delete** queues a `delete` action; the toast `toast.itemDeleted` offers **Undo** for 5 seconds. While the action waits and surely was not sent, also during a sync, Undo removes it from the queue, and the sync does not send it (SYNC-10). When it may have reached GitHub (its commit is on its way, or it is marked `sent`), Undo removes it and queues an `add` of the item marked `sent`: the sync adds the item at the end of its section, or finds it there (SYNC-11). Once GitHub has the delete, Undo queues that `add`.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-012 · Cancel name change

Entry: `name-close`. Close without persisting an edited name.

Evidence: `src/ui/ideas.js:208` · source.

Rule: **IDEA-9**. **+** in Ideas, and `ideas.new`, open the name sheet (SHEET-1): its head, one field (`ideas.name`, at most 80 characters) with the keyboard on it, and **Save**. Save checks the name (IDEA-3, IDEA-4) against the ideas on the screen, queues an `addIdea` and starts a sync. The text on the screen is the cached `IDEAS.md` with the waiting actions on top (SYNC-2); with no `IDEAS.md` read on this device, it starts empty, and the list says `ideas.notLoaded` above the ideas that wait. So an idea is caught offline before the first sync; a name that GitHub has already makes the `addIdea` stale (SYNC-6). With no token, **+** and `ideas.new` are off (TOK-3).

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.

## IDE-013 · Return to ideas list

Entry: `idea-back`. Clear the current idea and search.

Evidence: `src/ui/ideas.js:199` · source.

Rule: **NAV-3**. A press of the item of the section in view closes the detail that is open in it, as its back button does: in Projects, an open roadmap goes back to the project list, with no search; in Ideas, an open idea goes back to the list of ideas. With no detail open, the press does nothing. `pressSection` of `src/sections.js`.

Related regression evidence: `tests/ideas.test.js`, `tests/queue.test.js`.
