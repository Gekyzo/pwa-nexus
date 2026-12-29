# portfolio

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|catalog-list|List portfolio|CAT-001|Sort by name and show the count of matching entries.|
|catalog-search|Search inventory|CAT-002|Match every normalized word against name, summary, family and path.|
|catalog-filter|Filter kind|CAT-003|Combine app, project or idea filter with query.|
|catalog-add|Create entry|CAT-004|Save type, name, summary, family, path and repository locally. Reject normalized name collisions.|
|openForm|Edit entry|CAT-005|Load existing fields, then update the same ID.|
|suggestions|Suggest related entries|CAT-006|Show at most six matches from family and name words, excluding self.|
|catalog-cancel|Cancel entry draft|CAT-007|Close without modifying saved fields.|
|catalog-delete|Delete entry|CAT-008|Confirm before removing. Previously offered seed entries stay removed on reload.|
|github.com|Open repository link|CAT-009|Offer link only for owner/name syntax.|
|catalog-export|Export catalog|CAT-010|Download a separate versioned JSON inventory.|
|catalog-import-file|Import catalog|CAT-011|Validate all fields, kinds, lengths and unique IDs before confirming replacement.|
|offerSeed|Offer new seed entries|CAT-012|Merge newly offered seed IDs only and preserve local edits.|
