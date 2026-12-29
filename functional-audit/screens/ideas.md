# ideas

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|idea-list|List ideas|IDE-001|Read H2 names and count Features, Specs and Notes. Ambiguous later names are disabled.|
|openIdea|Open idea|IDE-002|Display its own parts including custom headings.|
|openNameSheet|Create idea|IDE-003|Valid unique name appends an H2 with the three default parts.|
|idea-rename|Rename idea|IDE-004|Change only its heading and follow the new selection.|
|idea-delete|Delete idea|IDE-005|Remove its complete block and return to the list.|
|undoRemove|Restore deleted idea|IDE-006|Undo preserves its part content and avoids replay of a committed action.|
|idea-search|Search idea entries|IDE-007|Filter only within this idea and count matching entries.|
|entryHandler|Add idea entry|IDE-008|Choose a part of this idea and queue an IDEAS.md change.|
|onEntry|Edit idea entry|IDE-009|The same validated item editor targets the ideas file.|
|targetOf|Move idea entry|IDE-010|Move between parts of the selected idea.|
|onEntry|Delete idea entry|IDE-011|Remove the entry and offer undo.|
|name-close|Cancel name change|IDE-012|Close without persisting an edited name.|
|idea-back|Return to ideas list|IDE-013|Clear the current idea and search.|
