# Nexus

A phone app to manage the roadmaps of my projects and a private portfolio of my apps, projects and ideas. It reads the `ROADMAP.md` of each GitHub
repository, and commits each change back from the phone. Plain HTML, CSS and ES modules, built
from `pwa-template`: no build step and no dependencies.

- **Projects:** Bodega (`Gekyzo/pwa-shopping-list`), Attire (`Gekyzo/pwa-wardrobe`), Compound
  (`Gekyzo/pwa-financial-calculator`), Rota (`Gekyzo/pwa-shifts`), Nexus (`Gekyzo/pwa-nexus`),
  Stash (`Gekyzo/pwa-lists`), Landlord
  (`Gekyzo/pwa-landlord`), Tenant (`Gekyzo/pwa-tenant`), LearnSWE (`Gekyzo/pwa-learning-swe`),
  Routines (`Gekyzo/pwa-training-routines`), Spinach (`Gekyzo/pwa-foodie`) and Calendar
  (`Gekyzo/calendar`) by default. Add,
  rename or remove projects in Settings.
- **Roadmap:** the `##` and `###` sections of `ROADMAP.md`, with their `- **Title.** text` items.
- **Actions:** add an item to a section you pick, edit it, move it to another section, or delete
  it. Each action is one commit on the default branch, such as `Add roadmap item: <title>`.
- **Offline:** an action made with no network waits in a queue and commits on the next sync.
  An action whose item changed on GitHub meanwhile is kept with **Discard**, never applied to
  another item.

The app changes only the lines of the item it acts on: every other byte of `ROADMAP.md` stays.

## Prototype-first development

Run `npm run prototype` and open [the interactive prototype](http://127.0.0.1:4817/), or open [prototype/index.html](prototype/index.html) directly. It uses simulated data.

Every UX or UI change starts in the prototype. Get explicit user approval of the working preview before changing production, then check the implementation against the approved version. See the [review workflow](AGENTS.md) and [demo scenarios](prototype/README.md).

## Personal portfolio

**Portfolio** starts with a non-sensitive inventory of personal projects. Search it before adding a
new idea; the editor shows entries in the same family or with similar names. Apps, projects and ideas
are first-class entries. Portfolio data stays in this device's browser storage and never goes to
GitHub. Use **Export catalog** and **Import catalog** in Portfolio to back it up or move it to
another device. The roadmap backup in Settings is separate.

The seed records broad purposes and local paths from the workspace. Review its entries before relying
on them as a complete record. Private ideas can be imported from a separate local catalog backup.

## GitHub token

The app needs a fine-grained personal access token. It stays on the phone and goes only to
`api.github.com`. Export never includes it.

1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained
   tokens** → **Generate new token**.
2. **Repository access:** **Only select repositories**, then pick the repositories of the
   projects.
3. **Permissions** → **Repository permissions** → **Contents:** **Read and write**.
4. Generate the token, then paste it in the app: **Settings** → **GitHub** → **Access token**.
   **Test the token** reads `ROADMAP.md` of each project and shows the result of each one.

A repository that you add later needs access in the token too: edit the token on GitHub.

## Develop

```sh
npm run serve   # http://localhost:8080
npm test
npm run ds      # copy the design system again from ../pwa-design-system
```

## Install on Android

Open the deployed URL in Chrome. Use the **Install** button of Settings, or Chrome menu →
**Install app**.

## Release and deploy

1. Write the technical changes under `## Unreleased` in `CHANGELOG.md`, and the user-visible
   changes under `## Unreleased` in every `release-notes/<lang>.md`.
2. `npm run release` (or `npm run release -- minor|major`). It commits `Bump version to X.Y.Z`
   and creates the tag `vX.Y.Z`.
3. `git push --follow-tags`. The workflow `.github/workflows/pages.yml` deploys the tag.

Set the repository's Pages source to "GitHub Actions" once.

## Design system

The shared tokens, components and layouts come from `pwa-design-system`, copied into
`vendor/design-system/` by `npm run ds`; `SOURCE.json` there names the version and the commit.
`index.html` loads `vendor/design-system/design-system.css`, then `styles.css`, which holds the
parts of the app only. Change a shared part in `pwa-design-system`, then run `npm run ds`; never
edit `vendor/` by hand. Open `/designs/` on the dev server for the catalogue.
`docs/spec/04-design-system.md` has the rules of the app and points to the shared ones.
