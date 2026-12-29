# projects

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|project-list|Browse repositories|MAP-001|Show item and queue counts and last sync, missing or unloaded status.|
|openProject|Open repository roadmap|MAP-002|Show selected repository and its H2/H3 section tree in file order.|
|project-link|Open deployed project|MAP-003|Open the Pages site associated with the selected repository.|
|roadmap-search|Filter roadmap|MAP-004|Match every normalized query word across title/body and expand matching branches.|
|sectionNodes|Fold a section|MAP-005|Collapse the full subtree outside search.|
|roadmap-back|Return to project list|MAP-006|Clear selection and search.|
|staleBanner|Inspect conflicting action|MAP-007|Show the refused operation and keep its entry.|
|discardEntry|Discard conflict|MAP-008|Remove just the stale entry.|
|restoreEntry|Undo discard|MAP-009|Restore its queue position unless committed.|
|itemRow|Protect duplicate titles|MAP-010|Later duplicate items show a warning and cannot be selected.|
