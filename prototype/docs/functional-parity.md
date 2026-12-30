# Functional parity

The verification column distinguishes observed journeys from source comparison. Live GitHub and physical Android actions are simulated throughout. A passed journey covers the tested path, not every platform or failure combination.

| Feature | Original behavior and acceptance | Proposed location or control | Implementation | Verification |
|---|---|---|---|---|
| NAV-001 Navigate between enabled modules | Only enabled sections appear and the active button is announced. | Workspace rail or mobile tab bar · .nav-item | Browser history and pointer input | Browser journey passed |
| NAV-002 Close detail from active navigation | Pressing the active module returns to its list and clears search. | Workspace rail or mobile tab bar · pressSection | Browser history and pointer input | Browser journey passed |
| NAV-003 Swipe to adjacent section | A horizontal gesture of at least 60px moves one enabled section within bounds. | Workspace rail or mobile tab bar · slideTo | Browser history and pointer input | Browser journey passed |
| PRJ-001 Register repository | Accept owner/name or GitHub URL and reject invalid or duplicate names. | Settings → Projects · project-add | Local project document | Browser journey passed |
| PRJ-002 Rename project label | Trim the label, limit to 40 characters and fall back to the repository name. | Settings → Projects · editorRow | Local project document | Browser journey passed |
| PRJ-003 Remove project | Confirm when pending actions exist, then drop its cache and queued work. | Settings → Projects · removeRepo | Local project document | Browser journey passed |
| PRJ-004 Undo removal | Restore position and eligible pending work. | Settings → Projects · restoreProject | Local project document | Browser journey passed |
| PRJ-005 Offer new defaults | On load, add previously unoffered defaults and migrate renamed repositories. | Settings → Projects · offerDefaults | Local project document | Browser journey passed |
| MAP-001 Browse repositories | Show item and queue counts and last sync, missing or unloaded status. | Project atlas → roadmap · project-list | Snapshot + pending queue | Browser journey passed |
| MAP-002 Open repository roadmap | Show selected repository and its H2/H3 section tree in file order. | Project atlas → roadmap · openProject | Snapshot + pending queue | Browser journey passed |
| MAP-003 Open deployed project | Open the Pages site associated with the selected repository. | Project atlas → roadmap · project-link | Snapshot + pending queue | Browser journey passed |
| MAP-004 Filter roadmap | Match every normalized query word across title/body and expand matching branches. | Project atlas → roadmap · roadmap-search | Snapshot + pending queue | Browser journey passed |
| MAP-005 Fold a section | Collapse the full subtree outside search. | Project atlas → roadmap · sectionNodes | Snapshot + pending queue | Browser journey passed |
| MAP-006 Return to project list | Clear selection and search. | Project atlas → roadmap · roadmap-back | Snapshot + pending queue | Browser journey passed |
| MAP-007 Inspect conflicting action | Show the refused operation and keep its entry. | Project atlas → roadmap · staleBanner | Snapshot + pending queue | Browser journey passed |
| MAP-008 Discard conflict | Remove just the stale entry. | Project atlas → roadmap · discardEntry | Snapshot + pending queue | Browser journey passed |
| MAP-009 Undo discard | Restore its queue position unless committed. | Project atlas → roadmap · restoreEntry | Snapshot + pending queue | Browser journey passed |
| MAP-010 Protect duplicate titles | Later duplicate items show a warning and cannot be selected. | Project atlas → roadmap · itemRow | Snapshot + pending queue | Browser journey passed |
| ITM-001 Add roadmap item | Choose an existing section and a unique title of up to 80 characters, with an optional 500 character body. | Roadmap → item editor · item-form | Markdown mutation + local queue | Browser journey passed |
| ITM-002 Copy new item to other projects | Only exact matching sections are eligible and one invalid destination prevents every write. | Roadmap → item editor · item-also-list | Markdown mutation + local queue | Browser journey passed |
| ITM-003 Edit item | Only changed title or body is rewritten. Preserve unrelated Markdown. | Roadmap → item editor · save | Markdown mutation + local queue | Browser journey passed |
| ITM-004 Move item | Move unchanged lines to the chosen section and queue edit before move if both changed. | Roadmap → item editor · item-section | Markdown mutation + local queue | Browser journey passed |
| ITM-005 Delete item | Remove only the selected item and offer timed undo. | Roadmap → item editor · item-delete | Markdown mutation + local queue | Browser journey passed |
| ITM-006 Undo deletion | Cancel an unsent delete or queue a compensating add after send. | Roadmap → item editor · undoDelete | Markdown mutation + local queue | Browser journey passed |
| ITM-007 Dismiss editor | Close, backdrop, Escape or downward sheet drag cancel the draft. | Roadmap → item editor · closeItemSheet | Markdown mutation + local queue | Browser journey passed |
| IDE-001 List ideas | Read H2 names and count Features, Specs and Notes. Ambiguous later names are disabled. | Idea notebook → idea and part editor · idea-list | Shared mock Markdown file | Browser journey passed |
| IDE-002 Open idea | Display its own parts including custom headings. | Idea notebook → idea and part editor · openIdea | Shared mock Markdown file | Browser journey passed |
| IDE-003 Create idea | Valid unique name appends an H2 with the three default parts. | Idea notebook → idea and part editor · openNameSheet | Shared mock Markdown file | Browser journey passed |
| IDE-004 Rename idea | Change only its heading and follow the new selection. | Idea notebook → idea and part editor · idea-rename | Shared mock Markdown file | Browser journey passed |
| IDE-005 Delete idea | Remove its complete block and return to the list. | Idea notebook → idea and part editor · idea-delete | Shared mock Markdown file | Browser journey passed |
| IDE-006 Restore deleted idea | Undo preserves its part content and avoids replay of a committed action. | Idea notebook → idea and part editor · undoRemove | Shared mock Markdown file | Browser journey passed |
| IDE-007 Search idea entries | Filter only within this idea and count matching entries. | Idea notebook → idea and part editor · idea-search | Shared mock Markdown file | Browser journey passed |
| IDE-008 Add idea entry | Choose a part of this idea and queue an IDEAS.md change. | Idea notebook → idea and part editor · entryHandler | Shared mock Markdown file | Browser journey passed |
| IDE-009 Edit idea entry | The same validated item editor targets the ideas file. | Idea notebook → idea and part editor · onEntry | Shared mock Markdown file | Browser journey passed |
| IDE-010 Move idea entry | Move between parts of the selected idea. | Idea notebook → idea and part editor · targetOf | Shared mock Markdown file | Browser journey passed |
| IDE-011 Delete idea entry | Remove the entry and offer undo. | Idea notebook → idea and part editor · onEntry | Shared mock Markdown file | Browser journey passed |
| IDE-012 Cancel name change | Close without persisting an edited name. | Idea notebook → idea and part editor · name-close | Shared mock Markdown file | Browser journey passed |
| IDE-013 Return to ideas list | Clear the current idea and search. | Idea notebook → idea and part editor · idea-back | Shared mock Markdown file | Browser journey passed |
| CAT-001 List portfolio | Sort by name and show the count of matching entries. | Portfolio → list or entry editor · catalog-list | Device catalog + native JSON files | Browser journey passed |
| CAT-002 Search inventory | Match every normalized word against name, summary, family and path. | Portfolio → list or entry editor · catalog-search | Device catalog + native JSON files | Browser journey passed |
| CAT-003 Filter kind | Combine app, project or idea filter with query. | Portfolio → list or entry editor · catalog-filter | Device catalog + native JSON files | Browser journey passed |
| CAT-004 Create entry | Save type, name, summary, family, path and repository locally. Reject normalized name collisions. | Portfolio → list or entry editor · catalog-add | Device catalog + native JSON files | Browser journey passed |
| CAT-005 Edit entry | Load existing fields, then update the same ID. | Portfolio → list or entry editor · openForm | Device catalog + native JSON files | Browser journey passed |
| CAT-006 Suggest related entries | Show at most six matches from family and name words, excluding self. | Portfolio → list or entry editor · suggestions | Device catalog + native JSON files | Browser journey passed |
| CAT-007 Cancel entry draft | Close without modifying saved fields. | Portfolio → list or entry editor · catalog-cancel | Device catalog + native JSON files | Browser journey passed |
| CAT-008 Delete entry | Confirm before removing. Previously offered seed entries stay removed on reload. | Portfolio → list or entry editor · catalog-delete | Device catalog + native JSON files | Browser journey passed |
| CAT-009 Open repository link | Offer link only for owner/name syntax. | Portfolio → list or entry editor · github.com | Device catalog + native JSON files | Browser journey passed |
| CAT-010 Export catalog | Download a separate versioned JSON inventory. | Portfolio → list or entry editor · catalog-export | Device catalog + native JSON files | Browser journey passed |
| CAT-011 Import catalog | Validate all fields, kinds, lengths and unique IDs before confirming replacement. | Portfolio → list or entry editor · catalog-import-file | Device catalog + native JSON files | Browser journey passed |
| CAT-012 Offer new seed entries | Merge newly offered seed IDs only and preserve local edits. | Portfolio → list or entry editor · offerSeed | Device catalog + native JSON files | Browser journey passed |
| SYN-001 Sync all files | Visit listed repositories serially then the shared ideas file even if Ideas is hidden. | Project atlas → Sync / Review → Simulation · syncAll | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-002 Queue offline work | Show edits over cached Markdown until connectivity and a token allow sync. | Project atlas → Sync / Review → Simulation · pendingOf | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-003 Reconnect automatically | Run a sync when the browser reconnects. | Project atlas → Sync / Review → Simulation · online | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-004 Inspect progress | Show per-file progress, disable repeated clicks and coalesce concurrent requests. | Project atlas → Sync / Review → Simulation · sync-progress | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-005 Commit action | Write one action against the current SHA with versioned message. | Project atlas → Sync / Review → Simulation · syncRepo | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-006 Retry or reconcile conflicts | Re-read changed files, detect stale targets, keep unresolved writes and recognize already-sent operations. | Project atlas → Sync / Review → Simulation · settleQueue | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-007 Handle access and transport errors | Distinguish auth, forbidden, rate limit, missing file, conflict and network failure. | Project atlas → Sync / Review → Simulation · errorKey | Revision-checked local mock repository and real queue logic | Browser journey passed |
| SYN-008 Create missing ideas file | First idea action may create IDEAS.md. A missing roadmap stays missing. | Project atlas → Sync / Review → Simulation · IDEAS_PATH | Revision-checked local mock repository and real queue logic | Browser journey passed |
| PREF-001 Set or clear device credential | Store credential separately from backups and initiate sync. | Settings → device options · token | Isolated preferences and file APIs | Browser journey passed |
| PREF-002 Test access | Show individual repository results and tolerate missing IDEAS.md. | Settings → device options · token-test | Isolated preferences and file APIs | Browser journey passed |
| PREF-003 Export roadmap backup | Download projects, queue and offered defaults only. | Settings → device options · exportJson | Isolated preferences and file APIs | Browser journey passed |
| PREF-004 Import roadmap backup | Validate then confirm replacement with project count. | Settings → device options · import-file | Isolated preferences and file APIs | Browser journey passed |
| PREF-005 Undo backup replacement | Restore prior doc without requeuing committed changes. | Settings → device options · withoutEntries | Isolated preferences and file APIs | Browser journey passed |
| PREF-006 Reset device data | Confirm, remove only app keys and restart the walkthrough. | Settings → device options · resetAll | Isolated preferences and file APIs | Browser journey passed |
| PREF-007 Choose language | Select English, Spanish or automatic and update dynamic and fixed labels. | Settings → device options · language | Isolated preferences and file APIs | Browser journey passed |
| PREF-008 Choose control hand | Move thumb controls for left or right hand and persist preference. | Settings → device options · hand | Isolated preferences and file APIs | Browser journey passed |
| PREF-009 Choose appearance | Use system, light or dark and persist preference. | Settings → device options · theme | Isolated preferences and file APIs | Browser journey passed |
| PREF-010 Toggle Projects | Hide or show repository navigation while retaining its data. | Settings → device options · data-module | Isolated preferences and file APIs | Browser journey passed |
| PREF-011 Toggle Ideas | Hide or show notebook navigation while retaining pending sync. | Settings → device options · data-module | Isolated preferences and file APIs | Browser journey passed |
| APP-001 Start first-run introduction | Open only with no stored doc or completed flag. | Settings → Help or Review → Simulation · onboarding | Local lifecycle, simulated install/update | Browser journey passed |
| APP-002 Turn guide pages | Next, horizontal swipes and arrow keys move between bounded pages. | Settings → Help or Review → Simulation · turnOnboarding | Local lifecycle, simulated install/update | Browser journey passed |
| APP-003 Finish or skip guide | Skip, Start or Escape dismisses and remembers completion. | Settings → Help or Review → Simulation · closeOnboarding | Local lifecycle, simulated install/update | Browser journey passed |
| APP-004 Replay introduction | Open guide from Settings. | Settings → Help or Review → Simulation · show-onboarding | Local lifecycle, simulated install/update | Browser journey passed |
| APP-005 Read release history | Read localized notes with English fallback. | Settings → Help or Review → Simulation · show-whatsnew | Local lifecycle, simulated install/update | Browser journey passed |
| APP-006 Show unseen releases | Show applicable unseen releases after upgrade and record newest on close. | Settings → Help or Review → Simulation · startWhatsNew | Local lifecycle, simulated install/update | Browser journey passed |
| APP-007 Install app | Prompt only when offered and hide after acceptance or dismissal. | Settings → Help or Review → Simulation · bindInstall | Local lifecycle, simulated install/update | Browser journey passed |
| APP-008 Check deployed version | Show checking, current, newer or unknown state. | Settings → Help or Review → Simulation · offerUpdate | Local lifecycle, simulated install/update | Browser journey passed |
| APP-009 Apply update | Refresh shell then reload or offer failure feedback. | Settings → Help or Review → Simulation · runUpdate | Local lifecycle, simulated install/update | Browser journey passed |
| APP-010 Launch cached shell | A previously cached app opens offline with device data. | Settings → Help or Review → Simulation · serviceWorker | Local lifecycle, simulated install/update | Browser journey passed |
| APP-011 Recover from corrupt storage | Preserve malformed doc under corrupt key and fall back to defaults. | Settings → Help or Review → Simulation · storage | Local lifecycle, simulated install/update | Browser journey passed |
| DS-001 Browse design components | Inspect tokens, examples, variants and where classes are used. | Review → Design system · card | Local component samples | Browser journey passed |
| DS-002 Search design catalogue | Filter catalogue sections by name. | Review → Design system · filter | Local component samples | Browser journey passed |
| DS-003 Copy example markup | Copy rendered example HTML. | Review → Design system · clipboard | Local component samples | Browser journey passed |
