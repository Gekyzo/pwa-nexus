# Domain and ownership

- Project (repo, label), owned by the device document
- Section (H2/H3 path) → item (title, body, original Markdown lines)
- Idea (H2) → part (H3) → entry
- Queue entry (UUID, repo, file, op, args, base, stale/sent, timestamp)
- Cache record (text, SHA, fetchedAt, missing)
- Catalog v1 (entries with stable ID, kind, name, summary, family, path, repo and offered IDs)
- Device preferences, token, onboarding/seen version and app shell

Pending actions overlay the last cache, become committed on successful writes, or stay stale until discarded. Catalog backups and roadmap backups are independent. Neither includes credentials. Undo uses an inverse operation against current state.
