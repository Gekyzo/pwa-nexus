# Nexus · Project atlas

From the repository root, run `npm run prototype` and open [the preview](http://127.0.0.1:4817/). You can also open **index.html** directly without offline caching. Follow the [prototype-first workflow](../AGENTS.md) for every UX or UI change.

1. Open **Bodega → Open roadmap**. Add an item to **Up next** and select another repository with that section. Open the second project to see the same addition.
2. Open **Review → Simulation → Offline queue**. Edit a cached item. Switch back to **Connected workspace** to replay the queue.
3. In **Ideas**, create an idea and add a feature, spec or note. In **Portfolio**, search before creating an entry and inspect related records. The two modules have different data owners.
4. In **Settings**, manage repositories, language, hand, theme, backups, introduction and release notes.
5. Open **Review** for scenarios, theme, a searchable **Design system**, rationale, parity and reset. The demo credential is `demo`.

## Review material

- [Baseline summary](docs/functional-baseline.md)
- [Feature matrix](docs/functional-parity.md)
- [Design directions](docs/design-rationale.md)
- [Simulation contract](docs/simulated-behaviors.md)
- [Verification](docs/verification.md)

The application is plain HTML, CSS and classic JavaScript. **workspace.js** owns navigation, review controls and the project index. **art.js** draws the repository illustrations. **simulation.js** implements the isolated device and repository fixtures. **nexus.js** contains readable function implementations of the audited editing, validation, translation, backup and queue workflows. **offline.js** caches the local proposal shell.
