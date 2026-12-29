# Navigation

## NAV-001 · Navigate between enabled modules

Entry: `.nav-item`. Only enabled sections appear and the active button is announced.

Evidence: `src/ui/nav.js:30` · runtime-and-source.

Rule: **NAV-1**. The sections are `catalog`, `projects`, `ideas` and `settings`, in the order of `SECTIONS`. The navigation shows one item for each section that is on (MOD-1): its icon and its name under it, as in pwa-shopping-list. The current one has `aria-current="page"`, and its title is the title of the header.

Related regression evidence: `tests/sections.test.js`, `tests/modules.test.js`.

## NAV-002 · Close detail from active navigation

Entry: `pressSection`. Pressing the active module returns to its list and clears search.

Evidence: `src/ui/nav.js:1` · source.

Rule: **NAV-3**. A press of the item of the section in view closes the detail that is open in it, as its back button does: in Projects, an open roadmap goes back to the project list, with no search; in Ideas, an open idea goes back to the list of ideas. With no detail open, the press does nothing. `pressSection` of `src/sections.js`.

Related regression evidence: `tests/sections.test.js`, `tests/modules.test.js`.

## NAV-003 · Swipe to adjacent section

Entry: `slideTo`. A horizontal gesture of at least 60px moves one enabled section within bounds.

Evidence: `src/ui/nav.js:1` · source.

Rule: **NAV-2**. A horizontal slide of at least 60 px that starts in the header or the content, out of a row and of a field, goes to the next section (slide left) or the previous one (slide right). It stops at the first and the last section. The content comes in from its side.

Related regression evidence: `tests/sections.test.js`, `tests/modules.test.js`.
