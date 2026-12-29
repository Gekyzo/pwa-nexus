# Feature traceability

|Feature|Screen|Entry|Evidence|Verification|Acceptance|Redesign|
|---|---|---|---|---|---|---|
|NAV-001 Navigate between enabled modules|workspaces|.nav-item|E-NAV-001 src/ui/nav.js:30|runtime-and-source|Only enabled sections appear and the active button is announced.|Pending|
|NAV-002 Close detail from active navigation|workspaces|pressSection|E-NAV-002 src/ui/nav.js:1|source|Pressing the active module returns to its list and clears search.|Pending|
|NAV-003 Swipe to adjacent section|workspaces|slideTo|E-NAV-003 src/ui/nav.js:1|source|A horizontal gesture of at least 60px moves one enabled section within bounds.|Pending|
|PRJ-001 Register repository|settings|project-add|E-PRJ-001 src/ui/settings.js:149|source|Accept owner/name or GitHub URL and reject invalid or duplicate names.|Pending|
|PRJ-002 Rename project label|settings|editorRow|E-PRJ-002 src/ui/settings.js:85|source|Trim the label, limit to 40 characters and fall back to the repository name.|Pending|
|PRJ-003 Remove project|settings|removeRepo|E-PRJ-003 src/ui/settings.js:89|source|Confirm when pending actions exist, then drop its cache and queued work.|Pending|
|PRJ-004 Undo removal|settings|restoreProject|E-PRJ-004 src/ui/settings.js:1|source|Restore position and eligible pending work.|Pending|
|PRJ-005 Offer new defaults|settings|offerDefaults|E-PRJ-005 src/projects.js:113|source|On load, add previously unoffered defaults and migrate renamed repositories.|Pending|
|MAP-001 Browse repositories|projects|project-list|E-MAP-001 src/ui/projects.js:135|runtime-and-source|Show item and queue counts and last sync, missing or unloaded status.|Pending|
|MAP-002 Open repository roadmap|projects|openProject|E-MAP-002 src/ui/projects.js:15|runtime-and-source|Show selected repository and its H2/H3 section tree in file order.|Pending|
|MAP-003 Open deployed project|projects|project-link|E-MAP-003 src/ui/projects.js:64|source|Open the Pages site associated with the selected repository.|Pending|
|MAP-004 Filter roadmap|projects|roadmap-search|E-MAP-004 src/ui/projects.js:144|runtime-and-source|Match every normalized query word across title/body and expand matching branches.|Pending|
|MAP-005 Fold a section|projects|sectionNodes|E-MAP-005 src/ui/projects.js:89|source|Collapse the full subtree outside search.|Pending|
|MAP-006 Return to project list|projects|roadmap-back|E-MAP-006 src/ui/projects.js:160|runtime-and-source|Clear selection and search.|Pending|
|MAP-007 Inspect conflicting action|projects|staleBanner|E-MAP-007 src/ui/projects.js:107|source|Show the refused operation and keep its entry.|Pending|
|MAP-008 Discard conflict|projects|discardEntry|E-MAP-008 src/ui/projects.js:3|source|Remove just the stale entry.|Pending|
|MAP-009 Undo discard|projects|restoreEntry|E-MAP-009 src/ui/projects.js:3|source|Restore its queue position unless committed.|Pending|
|MAP-010 Protect duplicate titles|projects|itemRow|E-MAP-010 src/ui/projects.js:76|source|Later duplicate items show a warning and cannot be selected.|Pending|
|ITM-001 Add roadmap item|item-editor|item-form|E-ITM-001 src/ui/item.js:177|runtime-and-source|Choose an existing section and a unique title of up to 80 characters, with an optional 500 character body.|Pending|
|ITM-002 Copy new item to other projects|item-editor|item-also-list|E-ITM-002 src/ui/item.js:61|source|Only exact matching sections are eligible and one invalid destination prevents every write.|Pending|
|ITM-003 Edit item|item-editor|save|E-ITM-003 src/ui/item.js:114|runtime-and-source|Only changed title or body is rewritten. Preserve unrelated Markdown.|Pending|
|ITM-004 Move item|item-editor|item-section|E-ITM-004 src/ui/item.js:59|runtime-and-source|Move unchanged lines to the chosen section and queue edit before move if both changed.|Pending|
|ITM-005 Delete item|item-editor|item-delete|E-ITM-005 src/ui/item.js:100|runtime-and-source|Remove only the selected item and offer timed undo.|Pending|
|ITM-006 Undo deletion|item-editor|undoDelete|E-ITM-006 src/ui/item.js:3|runtime-and-source|Cancel an unsent delete or queue a compensating add after send.|Pending|
|ITM-007 Dismiss editor|item-editor|closeItemSheet|E-ITM-007 src/ui/item.js:107|source|Close, backdrop, Escape or downward sheet drag cancel the draft.|Pending|
|IDE-001 List ideas|ideas|idea-list|E-IDE-001 src/ui/ideas.js:179|runtime-and-source|Read H2 names and count Features, Specs and Notes. Ambiguous later names are disabled.|Pending|
|IDE-002 Open idea|ideas|openIdea|E-IDE-002 src/ui/ideas.js:49|runtime-and-source|Display its own parts including custom headings.|Pending|
|IDE-003 Create idea|ideas|openNameSheet|E-IDE-003 src/ui/ideas.js:81|runtime-and-source|Valid unique name appends an H2 with the three default parts.|Pending|
|IDE-004 Rename idea|ideas|idea-rename|E-IDE-004 src/ui/ideas.js:200|runtime-and-source|Change only its heading and follow the new selection.|Pending|
|IDE-005 Delete idea|ideas|idea-delete|E-IDE-005 src/ui/ideas.js:201|runtime-and-source|Remove its complete block and return to the list.|Pending|
|IDE-006 Restore deleted idea|ideas|undoRemove|E-IDE-006 src/ui/ideas.js:122|runtime-and-source|Undo preserves its part content and avoids replay of a committed action.|Pending|
|IDE-007 Search idea entries|ideas|idea-search|E-IDE-007 src/ui/ideas.js:155|source|Filter only within this idea and count matching entries.|Pending|
|IDE-008 Add idea entry|ideas|entryHandler|E-IDE-008 src/ui/ideas.js:44|runtime-and-source|Choose a part of this idea and queue an IDEAS.md change.|Pending|
|IDE-009 Edit idea entry|ideas|onEntry|E-IDE-009 src/ui/ideas.js:45|source|The same validated item editor targets the ideas file.|Pending|
|IDE-010 Move idea entry|ideas|targetOf|E-IDE-010 src/ui/ideas.js:144|source|Move between parts of the selected idea.|Pending|
|IDE-011 Delete idea entry|ideas|onEntry|E-IDE-011 src/ui/ideas.js:45|source|Remove the entry and offer undo.|Pending|
|IDE-012 Cancel name change|ideas|name-close|E-IDE-012 src/ui/ideas.js:208|source|Close without persisting an edited name.|Pending|
|IDE-013 Return to ideas list|ideas|idea-back|E-IDE-013 src/ui/ideas.js:199|source|Clear the current idea and search.|Pending|
|CAT-001 List portfolio|portfolio|catalog-list|E-CAT-001 src/ui/catalog.js:77|runtime-and-source|Sort by name and show the count of matching entries.|Pending|
|CAT-002 Search inventory|portfolio|catalog-search|E-CAT-002 src/ui/catalog.js:70|runtime-and-source|Match every normalized word against name, summary, family and path.|Pending|
|CAT-003 Filter kind|portfolio|catalog-filter|E-CAT-003 src/ui/catalog.js:71|source|Combine app, project or idea filter with query.|Pending|
|CAT-004 Create entry|portfolio|catalog-add|E-CAT-004 src/ui/catalog.js:86|runtime-and-source|Save type, name, summary, family, path and repository locally. Reject normalized name collisions.|Pending|
|CAT-005 Edit entry|portfolio|openForm|E-CAT-005 src/ui/catalog.js:36|source|Load existing fields, then update the same ID.|Pending|
|CAT-006 Suggest related entries|portfolio|suggestions|E-CAT-006 src/ui/catalog.js:28|source|Show at most six matches from family and name words, excluding self.|Pending|
|CAT-007 Cancel entry draft|portfolio|catalog-cancel|E-CAT-007 src/ui/catalog.js:87|source|Close without modifying saved fields.|Pending|
|CAT-008 Delete entry|portfolio|catalog-delete|E-CAT-008 src/ui/catalog.js:46|source|Confirm before removing. Previously offered seed entries stay removed on reload.|Pending|
|CAT-009 Open repository link|portfolio|github.com|E-CAT-009 src/ui/catalog.js:62|source|Offer link only for owner/name syntax.|Pending|
|CAT-010 Export catalog|portfolio|catalog-export|E-CAT-010 src/ui/catalog.js:102|source|Download a separate versioned JSON inventory.|Pending|
|CAT-011 Import catalog|portfolio|catalog-import-file|E-CAT-011 src/ui/catalog.js:107|source|Validate all fields, kinds, lengths and unique IDs before confirming replacement.|Pending|
|CAT-012 Offer new seed entries|portfolio|offerSeed|E-CAT-012 src/ui/catalog.js:1|source|Merge newly offered seed IDs only and preserve local edits.|Pending|
|SYN-001 Sync all files|sync-status|syncAll|E-SYN-001 src/ui/sync.js:32|source|Visit listed repositories serially then the shared ideas file even if Ideas is hidden.|Pending|
|SYN-002 Queue offline work|sync-status|pendingOf|E-SYN-002 src/ui/sync.js:2|runtime-and-source|Show edits over cached Markdown until connectivity and a token allow sync.|Pending|
|SYN-003 Reconnect automatically|sync-status|online|E-SYN-003 src/ui/sync.js:125|source|Run a sync when the browser reconnects.|Pending|
|SYN-004 Inspect progress|sync-status|sync-progress|E-SYN-004 src/ui/sync.js:117|source|Show per-file progress, disable repeated clicks and coalesce concurrent requests.|Pending|
|SYN-005 Commit action|sync-status|syncRepo|E-SYN-005 src/ui/sync.js:2|source|Write one action against the current SHA with versioned message.|Pending|
|SYN-006 Retry or reconcile conflicts|sync-status|settleQueue|E-SYN-006 src/ui/sync.js:2|source|Re-read changed files, detect stale targets, keep unresolved writes and recognize already-sent operations.|Pending|
|SYN-007 Handle access and transport errors|sync-status|errorKey|E-SYN-007 src/ui/sync.js:15|source|Distinguish auth, forbidden, rate limit, missing file, conflict and network failure.|Pending|
|SYN-008 Create missing ideas file|sync-status|IDEAS_PATH|E-SYN-008 src/ui/sync.js:4|source|First idea action may create IDEAS.md. A missing roadmap stays missing.|Pending|
|PREF-001 Set or clear device credential|settings|token|E-PREF-001 src/ui/settings.js:15|source|Store credential separately from backups and initiate sync.|Pending|
|PREF-002 Test access|settings|token-test|E-PREF-002 src/ui/settings.js:148|source|Show individual repository results and tolerate missing IDEAS.md.|Pending|
|PREF-003 Export roadmap backup|settings|exportJson|E-PREF-003 src/ui/settings.js:5|source|Download projects, queue and offered defaults only.|Pending|
|PREF-004 Import roadmap backup|settings|import-file|E-PREF-004 src/ui/settings.js:157|source|Validate then confirm replacement with project count.|Pending|
|PREF-005 Undo backup replacement|settings|withoutEntries|E-PREF-005 src/ui/settings.js:4|source|Restore prior doc without requeuing committed changes.|Pending|
|PREF-006 Reset device data|settings|resetAll|E-PREF-006 src/ui/settings.js:5|source|Confirm, remove only app keys and restart the walkthrough.|Pending|
|PREF-007 Choose language|settings|language|E-PREF-007 src/ui/settings.js:42|source|Select English, Spanish or automatic and update dynamic and fixed labels.|Pending|
|PREF-008 Choose control hand|settings|hand|E-PREF-008 src/ui/settings.js:19|source|Move thumb controls for left or right hand and persist preference.|Pending|
|PREF-009 Choose appearance|settings|theme|E-PREF-009 src/ui/settings.js:20|runtime-and-source|Use system, light or dark and persist preference.|Pending|
|PREF-010 Toggle Projects|settings|data-module|E-PREF-010 src/ui/settings.js:76|source|Hide or show repository navigation while retaining its data.|Pending|
|PREF-011 Toggle Ideas|settings|data-module|E-PREF-011 src/ui/settings.js:76|source|Hide or show notebook navigation while retaining pending sync.|Pending|
|APP-001 Start first-run introduction|app-help|onboarding|E-APP-001 src/app.js:12|runtime-and-source|Open only with no stored doc or completed flag.|Pending|
|APP-002 Turn guide pages|app-help|turnOnboarding|E-APP-002 src/app.js:12|runtime-and-source|Next, horizontal swipes and arrow keys move between bounded pages.|Pending|
|APP-003 Finish or skip guide|app-help|closeOnboarding|E-APP-003 src/app.js:12|runtime-and-source|Skip, Start or Escape dismisses and remembers completion.|Pending|
|APP-004 Replay introduction|app-help|show-onboarding|E-APP-004 src/ui/onboarding.js:53|runtime-and-source|Open guide from Settings.|Pending|
|APP-005 Read release history|app-help|show-whatsnew|E-APP-005 src/ui/whatsnew.js:51|runtime-and-source|Read localized notes with English fallback.|Pending|
|APP-006 Show unseen releases|app-help|startWhatsNew|E-APP-006 src/app.js:13|source|Show applicable unseen releases after upgrade and record newest on close.|Pending|
|APP-007 Install app|app-help|bindInstall|E-APP-007 src/app.js:10|source|Prompt only when offered and hide after acceptance or dismissal.|Pending|
|APP-008 Check deployed version|app-help|offerUpdate|E-APP-008 src/app.js:11|source|Show checking, current, newer or unknown state.|Pending|
|APP-009 Apply update|app-help|runUpdate|E-APP-009 src/ui/update.js:61|source|Refresh shell then reload or offer failure feedback.|Pending|
|APP-010 Launch cached shell|app-help|serviceWorker|E-APP-010 src/app.js:88|source|A previously cached app opens offline with device data.|Pending|
|APP-011 Recover from corrupt storage|app-help|storage|E-APP-011 src/app.js:1|source|Preserve malformed doc under corrupt key and fall back to defaults.|Pending|
|DS-001 Browse design components|design-catalogue|card|E-DS-001 designs/page.js:77|runtime-and-source|Inspect tokens, examples, variants and where classes are used.|Pending|
|DS-002 Search design catalogue|design-catalogue|filter|E-DS-002 designs/page.js:33|runtime-and-source|Filter catalogue sections by name.|Pending|
|DS-003 Copy example markup|design-catalogue|clipboard|E-DS-003 designs/page.js:65|source|Copy rendered example HTML.|Pending|
