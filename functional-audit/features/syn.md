# Synchronization

## SYN-001 · Sync all files

Entry: `syncAll`. Visit listed repositories serially then the shared ideas file even if Ideas is hidden.

Evidence: `src/ui/sync.js:32` · source.

Rule: **SYNC-8**. A sync runs when the app opens, once it has read its version (SYNC-4), on the `online` event and on the **Sync** button. The repositories sync one after the other, never two at a time, then `IDEAS.md` (IDEA-10). A sync asked for while one runs runs once more at its end. With no token or no network, no sync runs.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-002 · Queue offline work

Entry: `pendingOf`. Show edits over cached Markdown until connectivity and a token allow sync.

Evidence: `src/ui/sync.js:2` · runtime-and-source.

Rule: **SYNC-2**. The screen shows the cached text of a repository with its queued actions applied on top, in their order. An action shows at once, online or offline.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-003 · Reconnect automatically

Entry: `online`. Run a sync when the browser reconnects.

Evidence: `src/ui/sync.js:125` · source.

Rule: **SYNC-7**. A `network` error stops the sync and keeps the queue as it is; the header says `sync.offline` or `sync.offlinePending`. An `auth` or `rateLimit` error stops the sync of all repositories, and the toast names the cause (`error.githubAuth`, `error.githubRateLimit`). A `notFound` marks the repository as having no `ROADMAP.md`, a `forbidden` shows `error.githubForbidden`, and a second `conflict` shows `error.githubConflict`; in these cases the sync goes on with the next repository.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-004 · Inspect progress

Entry: `sync-progress`. Show per-file progress, disable repeated clicks and coalesce concurrent requests.

Evidence: `src/ui/sync.js:117` · source.

Rule: **SYNC-9**. While a sync runs, a bar on the bottom edge of the header (`sync-progress`, a `progressbar` named `sync.progress`) shows the part of the repositories that it has done, `syncShare` of `src/queue.js`: it starts empty and fills one step at the end of each repository, and one more for `IDEAS.md`. The bar hides when the sync ends, also when an error stops it.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-005 · Commit action

Entry: `syncRepo`. Write one action against the current SHA with versioned message.

Evidence: `src/ui/sync.js:2` · source.

Rule: **SYNC-4**. The commit messages are `Add roadmap item: <title>`, `Edit roadmap item: <title>`, `Move roadmap item to <path>: <title>` and `Delete roadmap item: <title>`. An item of `IDEAS.md` is an `idea entry` in these messages. The actions of an idea are `Add idea: <name>`, `Rename idea to <to>: <name>`, `Delete idea: <name>` and `Restore idea: <name>`. An edit or a move names the title before the action. The commit puts ` [pwa-nexus]` after this subject, and a body with the trailer `Via: pwa-nexus <version>`; with no known version, `Via: pwa-nexus`. The banner of UI-5 shows the subject with no tag.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-006 · Retry or reconcile conflicts

Entry: `settleQueue`. Re-read changed files, detect stale targets, keep unresolved writes and recognize already-sent operations.

Evidence: `src/ui/sync.js:2` · source.

Rule: **SYNC-5**. On a `conflict`, the sync gets the file again and retries that action once. A second conflict stops the sync of that repository and keeps the action.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-007 · Handle access and transport errors

Entry: `errorKey`. Distinguish auth, forbidden, rate limit, missing file, conflict and network failure.

Evidence: `src/ui/sync.js:15` · source.

Rule: **SYNC-7**. A `network` error stops the sync and keeps the queue as it is; the header says `sync.offline` or `sync.offlinePending`. An `auth` or `rateLimit` error stops the sync of all repositories, and the toast names the cause (`error.githubAuth`, `error.githubRateLimit`). A `notFound` marks the repository as having no `ROADMAP.md`, a `forbidden` shows `error.githubForbidden`, and a second `conflict` shows `error.githubConflict`; in these cases the sync goes on with the next repository.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.

## SYN-008 · Create missing ideas file

Entry: `IDEAS_PATH`. First idea action may create IDEAS.md. A missing roadmap stays missing.

Evidence: `src/ui/sync.js:4` · source.

Rule: **SYNC-3**. `syncRepo` of `src/queue.js` gets the file, then for each queued action in order: it applies the action, puts the file with the last sha, and the action leaves the queue. One action is one commit. An action that changes no byte leaves the queue with no commit. With `create`, a file that GitHub does not have (`notFound`) starts empty when an action waits for it, and its first commit makes it; with no action waiting, or no commit made, the sync returns `notFound` and no file. A file made meanwhile on another device is a conflict, and SYNC-5 retries on it.

Related regression evidence: `tests/queue.test.js`, `tests/github.test.js`.
