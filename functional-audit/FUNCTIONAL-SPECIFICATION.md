# Nexus functional baseline

One device owner curates a private local portfolio and maintains project roadmaps and a shared idea notebook in repository Markdown. Access to remote files depends on repository permissions. The static frontend has no application account.

- [NAV-001 · Navigate between enabled modules](features/nav.md): Only enabled sections appear and the active button is announced.
- [NAV-002 · Close detail from active navigation](features/nav.md): Pressing the active module returns to its list and clears search.
- [NAV-003 · Swipe to adjacent section](features/nav.md): A horizontal gesture of at least 60px moves one enabled section within bounds.
- [PRJ-001 · Register repository](features/prj.md): Accept owner/name or GitHub URL and reject invalid or duplicate names.
- [PRJ-002 · Rename project label](features/prj.md): Trim the label, limit to 40 characters and fall back to the repository name.
- [PRJ-003 · Remove project](features/prj.md): Confirm when pending actions exist, then drop its cache and queued work.
- [PRJ-004 · Undo removal](features/prj.md): Restore position and eligible pending work.
- [PRJ-005 · Offer new defaults](features/prj.md): On load, add previously unoffered defaults and migrate renamed repositories.
- [MAP-001 · Browse repositories](features/map.md): Show item and queue counts and last sync, missing or unloaded status.
- [MAP-002 · Open repository roadmap](features/map.md): Show selected repository and its H2/H3 section tree in file order.
- [MAP-003 · Open deployed project](features/map.md): Open the Pages site associated with the selected repository.
- [MAP-004 · Filter roadmap](features/map.md): Match every normalized query word across title/body and expand matching branches.
- [MAP-005 · Fold a section](features/map.md): Collapse the full subtree outside search.
- [MAP-006 · Return to project list](features/map.md): Clear selection and search.
- [MAP-007 · Inspect conflicting action](features/map.md): Show the refused operation and keep its entry.
- [MAP-008 · Discard conflict](features/map.md): Remove just the stale entry.
- [MAP-009 · Undo discard](features/map.md): Restore its queue position unless committed.
- [MAP-010 · Protect duplicate titles](features/map.md): Later duplicate items show a warning and cannot be selected.
- [ITM-001 · Add roadmap item](features/itm.md): Choose an existing section and a unique title of up to 80 characters, with an optional 500 character body.
- [ITM-002 · Copy new item to other projects](features/itm.md): Only exact matching sections are eligible and one invalid destination prevents every write.
- [ITM-003 · Edit item](features/itm.md): Only changed title or body is rewritten. Preserve unrelated Markdown.
- [ITM-004 · Move item](features/itm.md): Move unchanged lines to the chosen section and queue edit before move if both changed.
- [ITM-005 · Delete item](features/itm.md): Remove only the selected item and offer timed undo.
- [ITM-006 · Undo deletion](features/itm.md): Cancel an unsent delete or queue a compensating add after send.
- [ITM-007 · Dismiss editor](features/itm.md): Close, backdrop, Escape or downward sheet drag cancel the draft.
- [IDE-001 · List ideas](features/ide.md): Read H2 names and count Features, Specs and Notes. Ambiguous later names are disabled.
- [IDE-002 · Open idea](features/ide.md): Display its own parts including custom headings.
- [IDE-003 · Create idea](features/ide.md): Valid unique name appends an H2 with the three default parts.
- [IDE-004 · Rename idea](features/ide.md): Change only its heading and follow the new selection.
- [IDE-005 · Delete idea](features/ide.md): Remove its complete block and return to the list.
- [IDE-006 · Restore deleted idea](features/ide.md): Undo preserves its part content and avoids replay of a committed action.
- [IDE-007 · Search idea entries](features/ide.md): Filter only within this idea and count matching entries.
- [IDE-008 · Add idea entry](features/ide.md): Choose a part of this idea and queue an IDEAS.md change.
- [IDE-009 · Edit idea entry](features/ide.md): The same validated item editor targets the ideas file.
- [IDE-010 · Move idea entry](features/ide.md): Move between parts of the selected idea.
- [IDE-011 · Delete idea entry](features/ide.md): Remove the entry and offer undo.
- [IDE-012 · Cancel name change](features/ide.md): Close without persisting an edited name.
- [IDE-013 · Return to ideas list](features/ide.md): Clear the current idea and search.
- [CAT-001 · List portfolio](features/cat.md): Sort by name and show the count of matching entries.
- [CAT-002 · Search inventory](features/cat.md): Match every normalized word against name, summary, family and path.
- [CAT-003 · Filter kind](features/cat.md): Combine app, project or idea filter with query.
- [CAT-004 · Create entry](features/cat.md): Save type, name, summary, family, path and repository locally. Reject normalized name collisions.
- [CAT-005 · Edit entry](features/cat.md): Load existing fields, then update the same ID.
- [CAT-006 · Suggest related entries](features/cat.md): Show at most six matches from family and name words, excluding self.
- [CAT-007 · Cancel entry draft](features/cat.md): Close without modifying saved fields.
- [CAT-008 · Delete entry](features/cat.md): Confirm before removing. Previously offered seed entries stay removed on reload.
- [CAT-009 · Open repository link](features/cat.md): Offer link only for owner/name syntax.
- [CAT-010 · Export catalog](features/cat.md): Download a separate versioned JSON inventory.
- [CAT-011 · Import catalog](features/cat.md): Validate all fields, kinds, lengths and unique IDs before confirming replacement.
- [CAT-012 · Offer new seed entries](features/cat.md): Merge newly offered seed IDs only and preserve local edits.
- [SYN-001 · Sync all files](features/syn.md): Visit listed repositories serially then the shared ideas file even if Ideas is hidden.
- [SYN-002 · Queue offline work](features/syn.md): Show edits over cached Markdown until connectivity and a token allow sync.
- [SYN-003 · Reconnect automatically](features/syn.md): Run a sync when the browser reconnects.
- [SYN-004 · Inspect progress](features/syn.md): Show per-file progress, disable repeated clicks and coalesce concurrent requests.
- [SYN-005 · Commit action](features/syn.md): Write one action against the current SHA with versioned message.
- [SYN-006 · Retry or reconcile conflicts](features/syn.md): Re-read changed files, detect stale targets, keep unresolved writes and recognize already-sent operations.
- [SYN-007 · Handle access and transport errors](features/syn.md): Distinguish auth, forbidden, rate limit, missing file, conflict and network failure.
- [SYN-008 · Create missing ideas file](features/syn.md): First idea action may create IDEAS.md. A missing roadmap stays missing.
- [PREF-001 · Set or clear device credential](features/pref.md): Store credential separately from backups and initiate sync.
- [PREF-002 · Test access](features/pref.md): Show individual repository results and tolerate missing IDEAS.md.
- [PREF-003 · Export roadmap backup](features/pref.md): Download projects, queue and offered defaults only.
- [PREF-004 · Import roadmap backup](features/pref.md): Validate then confirm replacement with project count.
- [PREF-005 · Undo backup replacement](features/pref.md): Restore prior doc without requeuing committed changes.
- [PREF-006 · Reset device data](features/pref.md): Confirm, remove only app keys and restart the walkthrough.
- [PREF-007 · Choose language](features/pref.md): Select English, Spanish or automatic and update dynamic and fixed labels.
- [PREF-008 · Choose control hand](features/pref.md): Move thumb controls for left or right hand and persist preference.
- [PREF-009 · Choose appearance](features/pref.md): Use system, light or dark and persist preference.
- [PREF-010 · Toggle Projects](features/pref.md): Hide or show repository navigation while retaining its data.
- [PREF-011 · Toggle Ideas](features/pref.md): Hide or show notebook navigation while retaining pending sync.
- [APP-001 · Start first-run introduction](features/app.md): Open only with no stored doc or completed flag.
- [APP-002 · Turn guide pages](features/app.md): Next, horizontal swipes and arrow keys move between bounded pages.
- [APP-003 · Finish or skip guide](features/app.md): Skip, Start or Escape dismisses and remembers completion.
- [APP-004 · Replay introduction](features/app.md): Open guide from Settings.
- [APP-005 · Read release history](features/app.md): Read localized notes with English fallback.
- [APP-006 · Show unseen releases](features/app.md): Show applicable unseen releases after upgrade and record newest on close.
- [APP-007 · Install app](features/app.md): Prompt only when offered and hide after acceptance or dismissal.
- [APP-008 · Check deployed version](features/app.md): Show checking, current, newer or unknown state.
- [APP-009 · Apply update](features/app.md): Refresh shell then reload or offer failure feedback.
- [APP-010 · Launch cached shell](features/app.md): A previously cached app opens offline with device data.
- [APP-011 · Recover from corrupt storage](features/app.md): Preserve malformed doc under corrupt key and fall back to defaults.
- [DS-001 · Browse design components](features/ds.md): Inspect tokens, examples, variants and where classes are used.
- [DS-002 · Search design catalogue](features/ds.md): Filter catalogue sections by name.
- [DS-003 · Copy example markup](features/ds.md): Copy rendered example HTML.

## Boundaries

No live GitHub token or remote mutations. Native Android install, actual deployment upgrades and device gestures were not exercised on hardware.
Runtime sample uses a disposable English desktop browser. Other actions have source evidence, with model-level coverage in the existing test suite.
The working tree includes unreleased Portfolio code. docs/spec/07 calls Projects first, whereas navigation order starts with Portfolio and initial view is Projects. Tokenless cached item rows can still invoke editors in source; sync itself requires a token.
