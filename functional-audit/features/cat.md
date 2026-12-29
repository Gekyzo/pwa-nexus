# Local portfolio

## CAT-001 · List portfolio

Entry: `catalog-list`. Sort by name and show the count of matching entries.

Evidence: `src/ui/catalog.js:77` · runtime-and-source.

Rule: **CAT-1**. `pwa-nexus.catalog` contains a version 1 document with `entries` and `offered`. It stays in local browser storage, separately from the GitHub roadmap doc and token. It is never sent to GitHub. An invalid document is preserved under `pwa-nexus.catalog.corrupt`.

Related regression evidence: `tests/catalog.test.js`.

## CAT-002 · Search inventory

Entry: `catalog-search`. Match every normalized word against name, summary, family and path.

Evidence: `src/ui/catalog.js:70` · runtime-and-source.

Rule: **CAT-3**. Search filters by name, purpose, family and path. The editor rejects an exact normalized duplicate name. While writing a name it shows entries in the same family or with matching words. These hints do not merge records automatically.

Related regression evidence: `tests/catalog.test.js`.

## CAT-003 · Filter kind

Entry: `catalog-filter`. Combine app, project or idea filter with query.

Evidence: `src/ui/catalog.js:71` · source.

Rule: **CAT-3**. Search filters by name, purpose, family and path. The editor rejects an exact normalized duplicate name. While writing a name it shows entries in the same family or with matching words. These hints do not merge records automatically.

Related regression evidence: `tests/catalog.test.js`.

## CAT-004 · Create entry

Entry: `catalog-add`. Save type, name, summary, family, path and repository locally. Reject normalized name collisions.

Evidence: `src/ui/catalog.js:86` · runtime-and-source.

Rule: **CAT-4**. A user can add, edit and delete all three types of entry. The catalog can be exported as JSON and an imported catalog replaces the current one after confirmation. The GitHub roadmap backup in Settings remains separate.

Related regression evidence: `tests/catalog.test.js`.

## CAT-005 · Edit entry

Entry: `openForm`. Load existing fields, then update the same ID.

Evidence: `src/ui/catalog.js:36` · source.

Rule: **CAT-4**. A user can add, edit and delete all three types of entry. The catalog can be exported as JSON and an imported catalog replaces the current one after confirmation. The GitHub roadmap backup in Settings remains separate.

Related regression evidence: `tests/catalog.test.js`.

## CAT-006 · Suggest related entries

Entry: `suggestions`. Show at most six matches from family and name words, excluding self.

Evidence: `src/ui/catalog.js:28` · source.

Rule: **CAT-3**. Search filters by name, purpose, family and path. The editor rejects an exact normalized duplicate name. While writing a name it shows entries in the same family or with matching words. These hints do not merge records automatically.

Related regression evidence: `tests/catalog.test.js`.

## CAT-007 · Cancel entry draft

Entry: `catalog-cancel`. Close without modifying saved fields.

Evidence: `src/ui/catalog.js:87` · source.

Rule: **CAT-4**. A user can add, edit and delete all three types of entry. The catalog can be exported as JSON and an imported catalog replaces the current one after confirmation. The GitHub roadmap backup in Settings remains separate.

Related regression evidence: `tests/catalog.test.js`.

## CAT-008 · Delete entry

Entry: `catalog-delete`. Confirm before removing. Previously offered seed entries stay removed on reload.

Evidence: `src/ui/catalog.js:46` · source.

Rule: **CAT-2**. A new install offers the non-sensitive seed inventory once. A later seed addition is offered once; a seed entry removed by the user stays removed. An entry has a stable id, name, type (app, project or idea), purpose, family, optional local path and optional GitHub repository.

Related regression evidence: `tests/catalog.test.js`.

## CAT-009 · Open repository link

Entry: `github.com`. Offer link only for owner/name syntax.

Evidence: `src/ui/catalog.js:62` · source.

Rule: **CAT-1**. `pwa-nexus.catalog` contains a version 1 document with `entries` and `offered`. It stays in local browser storage, separately from the GitHub roadmap doc and token. It is never sent to GitHub. An invalid document is preserved under `pwa-nexus.catalog.corrupt`.

Related regression evidence: `tests/catalog.test.js`.

## CAT-010 · Export catalog

Entry: `catalog-export`. Download a separate versioned JSON inventory.

Evidence: `src/ui/catalog.js:102` · source.

Rule: **CAT-4**. A user can add, edit and delete all three types of entry. The catalog can be exported as JSON and an imported catalog replaces the current one after confirmation. The GitHub roadmap backup in Settings remains separate.

Related regression evidence: `tests/catalog.test.js`.

## CAT-011 · Import catalog

Entry: `catalog-import-file`. Validate all fields, kinds, lengths and unique IDs before confirming replacement.

Evidence: `src/ui/catalog.js:107` · source.

Rule: **CAT-4**. A user can add, edit and delete all three types of entry. The catalog can be exported as JSON and an imported catalog replaces the current one after confirmation. The GitHub roadmap backup in Settings remains separate.

Related regression evidence: `tests/catalog.test.js`.

## CAT-012 · Offer new seed entries

Entry: `offerSeed`. Merge newly offered seed IDs only and preserve local edits.

Evidence: `src/ui/catalog.js:1` · source.

Rule: **CAT-2**. A new install offers the non-sensitive seed inventory once. A later seed addition is offered once; a seed entry removed by the user stays removed. An entry has a stable id, name, type (app, project or idea), purpose, family, optional local path and optional GitHub repository.

Related regression evidence: `tests/catalog.test.js`.
