# Nexus is prototype-first

Every UX or UI change needs explicit user approval in the working prototype before production implementation. This includes visual fixes, icons, wording, layout, responsive behavior, accessibility, navigation, interactions and loading, empty, error or offline states.

1. Compare the affected production flow with `prototype/index.html`. If they differ, bring that flow up to date in `prototype/` first. Use simulated data and keep production files and shared runtime assets unchanged.
2. Implement the proposed change in `prototype/`. Run `npm run prototype` and exercise the affected flow at 360×800, 768×1024 and 1280×800. Check relevant keyboard, touch and offline behavior.
3. Give the user a working preview, instructions for reaching the changed states and a short summary of what to review. Ask for explicit approval of that version and **stop before editing production**. A request to build the feature, passing tests or silence does not count as approval. Apply feedback in the prototype and repeat the review.
4. Once approved, implement only the approved scope in production. Return any new UX or UI decision to the prototype for approval. Update the relevant specifications, tests and release notes. Run `npm test` and compare production against the approved prototype at the same sizes and states.

Changes with no effect on appearance or user experience can follow the normal engineering workflow.
