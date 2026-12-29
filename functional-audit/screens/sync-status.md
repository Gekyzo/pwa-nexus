# sync-status

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|syncAll|Sync all files|SYN-001|Visit listed repositories serially then the shared ideas file even if Ideas is hidden.|
|pendingOf|Queue offline work|SYN-002|Show edits over cached Markdown until connectivity and a token allow sync.|
|online|Reconnect automatically|SYN-003|Run a sync when the browser reconnects.|
|sync-progress|Inspect progress|SYN-004|Show per-file progress, disable repeated clicks and coalesce concurrent requests.|
|syncRepo|Commit action|SYN-005|Write one action against the current SHA with versioned message.|
|settleQueue|Retry or reconcile conflicts|SYN-006|Re-read changed files, detect stale targets, keep unresolved writes and recognize already-sent operations.|
|errorKey|Handle access and transport errors|SYN-007|Distinguish auth, forbidden, rate limit, missing file, conflict and network failure.|
|IDEAS_PATH|Create missing ideas file|SYN-008|First idea action may create IDEAS.md. A missing roadmap stays missing.|
