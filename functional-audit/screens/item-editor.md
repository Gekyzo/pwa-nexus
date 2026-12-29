# item-editor

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|item-form|Add roadmap item|ITM-001|Choose an existing section and a unique title of up to 80 characters, with an optional 500 character body.|
|item-also-list|Copy new item to other projects|ITM-002|Only exact matching sections are eligible and one invalid destination prevents every write.|
|save|Edit item|ITM-003|Only changed title or body is rewritten. Preserve unrelated Markdown.|
|item-section|Move item|ITM-004|Move unchanged lines to the chosen section and queue edit before move if both changed.|
|item-delete|Delete item|ITM-005|Remove only the selected item and offer timed undo.|
|undoDelete|Undo deletion|ITM-006|Cancel an unsent delete or queue a compensating add after send.|
|closeItemSheet|Dismiss editor|ITM-007|Close, backdrop, Escape or downward sheet drag cancel the draft.|
