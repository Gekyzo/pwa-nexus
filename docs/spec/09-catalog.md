# Personal catalog

The Portfolio section stores a personal inventory alongside the existing GitHub roadmap editor.
Its header describes local storage rather than GitHub sync.

- **CAT-1** `pwa-nexus.catalog` contains a version 1 document with `entries` and `offered`.
  It stays in local browser storage, separately from the GitHub roadmap doc and token. It is never
  sent to GitHub. An invalid document is preserved under `pwa-nexus.catalog.corrupt`.
- **CAT-2** A new install offers the non-sensitive seed inventory once. A later seed addition is
  offered once; a seed entry removed by the user stays removed. An entry has a stable id, name,
  type (app, project or idea), purpose, family, optional local path and optional GitHub repository.
- **CAT-3** Search filters by name, purpose, family and path. The editor rejects an exact normalized
  duplicate name. While writing a name it shows entries in the same family or with matching words.
  These hints do not merge records automatically.
- **CAT-4** A user can add, edit and delete all three types of entry. The catalog can be exported as
  JSON and an imported catalog replaces the current one after confirmation. The GitHub roadmap
  backup in Settings remains separate.
- **CAT-5** The bundled inventory contains no private idea or financial detail. Private ideas may be
  imported from a local backup. The app does not fetch ideas from local files or GitHub.
