# Item editor

## ITM-001 · Add roadmap item

Entry: `item-form`. Choose an existing section and a unique title of up to 80 characters, with an optional 500 character body.

Evidence: `src/ui/item.js:177` · runtime-and-source.

Rule: **ROAD-7**. The title is trimmed and required (`error.titleRequired`), at most 80 characters (`error.titleTooLong`). Asterisks and trailing periods are dropped: the format adds the period. The body is one line of at most 500 characters (`error.bodyTooLong`): line breaks become spaces. Two items of one section with one title, in any case, are `error.titleTaken`. A move to the section the item is in changes nothing.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.

## ITM-002 · Copy new item to other projects

Entry: `item-also-list`. Only exact matching sections are eligible and one invalid destination prevents every write.

Evidence: `src/ui/item.js:61` · source.

Rule: **UI-3**. With a roadmap open, **+** opens the sheet of a new item. The sheet changes one file (`ui.sheetTarget`): the roadmap of the project, or `IDEAS.md` for an entry of an idea (IDEA-12). The sheet of a new item has a section picker with no default (`item.pickSection`), a title and a body. The body field starts three lines high and grows with its text up to 40% of the screen, then scrolls. The picker lists the sections as the tree of `outlineOf` (ROAD-10): a nested H3 by its title after the mark `└`; its value is the path. Save queues an `add` action and starts a sync. An action that fails its check against the roadmap on the screen (ROAD-7, ROAD-8) shows its message, and nothing is queued. Below the body, `item.alsoTo` lists the other projects as chips, none pressed; it is hidden when editing and when there is no other project. A chip is enabled only if the roadmap on the screen of its repository has a section with the exact path picked (`hasSection`); otherwise it shows `item.noSection`, and a change of section rebuilds the chips. Save queues the same `add` in the open repository and in each pressed one, one commit each. `checkEach` checks them all first: if one fails, `item.failedIn` names its project and the reason, and nothing is queued in any.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.

## ITM-003 · Edit item

Entry: `save`. Only changed title or body is rewritten. Preserve unrelated Markdown.

Evidence: `src/ui/item.js:114` · runtime-and-source.

Rule: **ROAD-6**. `editItem(md, ref, { title, body })` rewrites the lines of that item only. An edit that keeps the body changes only the bold title of the first line: sub-bullets, continuation lines and a body of any length stay as they are. `moveItem(md, ref, toPath)` deletes the lines of the item and puts them, unchanged, at the end of the target section. `deleteItem(md, ref)` removes the lines of that item only, and leaves no double blank line.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.

## ITM-004 · Move item

Entry: `item-section`. Move unchanged lines to the chosen section and queue edit before move if both changed.

Evidence: `src/ui/item.js:59` · runtime-and-source.

Rule: **UI-7**. The item sheet edits title, body and section together. Save with a changed title or body queues an `edit`; a changed section queues a `move` after it: two actions, two commits. A save that changes nothing queues nothing.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.

## ITM-005 · Delete item

Entry: `item-delete`. Remove only the selected item and offer timed undo.

Evidence: `src/ui/item.js:100` · runtime-and-source.

Rule: **UI-4**. **Delete** queues a `delete` action; the toast `toast.itemDeleted` offers **Undo** for 5 seconds. While the action waits and surely was not sent, also during a sync, Undo removes it from the queue, and the sync does not send it (SYNC-10). When it may have reached GitHub (its commit is on its way, or it is marked `sent`), Undo removes it and queues an `add` of the item marked `sent`: the sync adds the item at the end of its section, or finds it there (SYNC-11). Once GitHub has the delete, Undo queues that `add`.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.

## ITM-006 · Undo deletion

Entry: `undoDelete`. Cancel an unsent delete or queue a compensating add after send.

Evidence: `src/ui/item.js:3` · runtime-and-source.

Rule: **SYNC-11**. A commit with no answer (a `network` error after the request went out) may have reached GitHub: the action stays in the queue marked `sent`, which the stored doc keeps. At the next sync, a `sent` action that no longer applies is done, with no commit, when the file already shows its result: the item added or edited as the action has it, the item moved to its new section, or the deleted item gone with no item left that has its title or its body. For an idea: the idea added or restored is there, the renamed one is there by its new name and not by its old one, or the deleted one is gone. Otherwise it is stale as SYNC-6 says. The screen shows such an action as applied, not as failed. An action that is not `sent` keeps SYNC-6.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.

## ITM-007 · Dismiss editor

Entry: `closeItemSheet`. Close, backdrop, Escape or downward sheet drag cancel the draft.

Evidence: `src/ui/item.js:107` · source.

Rule: **UI-9**. The item sheet has a head with its title and a close button (`item.close`), a body with the fields, and a foot with **Delete** and **Save** (SHEET-1). The close button, a tap on the veil, Escape and a drag down from the grab or the head close it and save nothing. From 840px it is a side sheet.

Related regression evidence: `tests/roadmap.test.js`, `tests/queue.test.js`.
