# Layout and navigation

Rules of `src/sections.js`, `src/modules.js`, `src/onboarding.js` and the views `nav`, `dust`,
`settings` and `onboarding` of `src/ui/`.

## Size classes

The Project Atlas places a labelled rail from 600px and a thumb bar on phones. Its overview is a
searchable, sortable grid of repositories with local contour covers. The suite filter combines with search and sorting.
It defaults to all projects. Orbit includes `Gekyzo/calendar` regardless of casing or display label.
No suite shows projects without a suite assignment. A selected
roadmap takes the full content column at every size. Ideas uses the same focused list and detail
pattern. The safe areas follow LAY-4 of the design system (04-design-system).

## Navigation

- **NAV-1** The sections are `catalog`, `projects`, `ideas` and `settings`, in the order of `SECTIONS`. The navigation
  shows one item for each section that is on (MOD-1). The current one has `aria-current="page"`,
  and its title is the title of the header. The URL fragment holds the module and, when open, a
  repository or idea name. Browser Back and Forward restore that selection and clear its search.
- **NAV-2** A horizontal slide of at least 60 px that starts in the header or the content, out of
  a row and of a field, goes to the next section (slide left) or the previous one (slide right).
  It stops at the first and the last section. The content comes in from its side.
- **NAV-3** A press of the item of the section in view closes the detail that is open in it, as
  its back button does: in Projects, an open roadmap goes back to the project list, with no
  search; in Ideas, an open idea goes back to the list of ideas. With no detail open, the press does nothing. `pressSection` of `src/sections.js`.

## Modules

Portfolio is always available; the Projects and Ideas modules can be turned off.

- **MOD-1** `MODULES` lists the parts that Settings turns off: `projects`, which shows the Projects
  section, and `ideas`, which shows the Ideas section. With a module off, its sections leave the navigation, and a view of one of them goes
  to the first section that is on.
- **MOD-2** The modules that are off are a preference of the device under `pwa-nexus.modules`,
  not part of the doc. No module off removes the key.
- **MOD-3** A switch of Modules animates the item of its section: it breaks into dust and its
  place closes, or its place opens and the dust settles (`src/ui/dust.js`). With reduced motion
  the item goes or comes at once.

## Settings

- **SET-1** Settings is a column of groups, each a `list-group-head` above its rows, as in
  pwa-shopping-list: **GitHub** and **Projects** (UI-6), **Backup** (**Export**, **Import**, **Delete all data**),
  **Preferences** (**Language**, **Hand**, **Theme**), **Modules** (MOD-1), **App** (INS-2) and
  **Help** (ONB-3, VER-23), then the version lines (VER-4). A row of Preferences shows its current value
  and a chevron, and a tap on it opens the native picker of its select. A row that opens
  something ends with a chevron; **Test the token** shows a toast and has none.
- **SET-2** **Delete all data** is the last row of Backup, in the colour of danger, with no
  chevron. It asks `reset.confirm`, which also says that the GitHub token goes and has to be
  entered again. A yes removes each `localStorage` key of the app, `<slug>.*` (`resetAll`): the
  doc, the cache, the token and the preferences, and no key of another app of the origin. Then it
  loads the page again: the app starts as a new install, with the walkthrough (ONB-1) and no token
  (TOK-3). It has no Undo. When the removal fails, `error.resetFailed` shows and nothing else
  changes. The caches of the worker stay.

## Walkthrough

- **ONB-1** The walkthrough shows at the start of a new install only: no `pwa-nexus.onboarded`
  flag and no stored doc. A storage that cannot be read counts as seen.
- **ONB-2** It has the pages of `PAGES`, each with a drawing, a title and a text. **Next** goes
  forward, **Skip** and Escape close it, a slide or the arrow keys turn a page. The last page has
  **Start** in place of **Next**, and no **Skip**.
- **ONB-3** A close stores the flag. **Show the introduction** in Settings opens it again.
