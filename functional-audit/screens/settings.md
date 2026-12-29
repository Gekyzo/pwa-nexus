# settings

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|project-add|Register repository|PRJ-001|Accept owner/name or GitHub URL and reject invalid or duplicate names.|
|editorRow|Rename project label|PRJ-002|Trim the label, limit to 40 characters and fall back to the repository name.|
|removeRepo|Remove project|PRJ-003|Confirm when pending actions exist, then drop its cache and queued work.|
|restoreProject|Undo removal|PRJ-004|Restore position and eligible pending work.|
|offerDefaults|Offer new defaults|PRJ-005|On load, add previously unoffered defaults and migrate renamed repositories.|
|token|Set or clear device credential|PREF-001|Store credential separately from backups and initiate sync.|
|token-test|Test access|PREF-002|Show individual repository results and tolerate missing IDEAS.md.|
|exportJson|Export roadmap backup|PREF-003|Download projects, queue and offered defaults only.|
|import-file|Import roadmap backup|PREF-004|Validate then confirm replacement with project count.|
|withoutEntries|Undo backup replacement|PREF-005|Restore prior doc without requeuing committed changes.|
|resetAll|Reset device data|PREF-006|Confirm, remove only app keys and restart the walkthrough.|
|language|Choose language|PREF-007|Select English, Spanish or automatic and update dynamic and fixed labels.|
|hand|Choose control hand|PREF-008|Move thumb controls for left or right hand and persist preference.|
|theme|Choose appearance|PREF-009|Use system, light or dark and persist preference.|
|data-module|Toggle Projects|PREF-010|Hide or show repository navigation while retaining its data.|
|data-module|Toggle Ideas|PREF-011|Hide or show notebook navigation while retaining pending sync.|
