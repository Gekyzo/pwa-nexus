# App lifecycle

## APP-001 · Start first-run introduction

Entry: `onboarding`. Open only with no stored doc or completed flag.

Evidence: `src/app.js:12` · runtime-and-source.

Rule: **ONB-1**. The walkthrough shows at the start of a new install only: no `pwa-nexus.onboarded` flag and no stored doc. A storage that cannot be read counts as seen.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-002 · Turn guide pages

Entry: `turnOnboarding`. Next, horizontal swipes and arrow keys move between bounded pages.

Evidence: `src/app.js:12` · runtime-and-source.

Rule: **ONB-2**. It has the pages of `PAGES`, each with a drawing, a title and a text. **Next** goes forward, **Skip** and Escape close it, a slide or the arrow keys turn a page. The last page has **Start** in place of **Next**, and no **Skip**.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-003 · Finish or skip guide

Entry: `closeOnboarding`. Skip, Start or Escape dismisses and remembers completion.

Evidence: `src/app.js:12` · runtime-and-source.

Rule: **ONB-3**. A close stores the flag. **Show the introduction** in Settings opens it again.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-004 · Replay introduction

Entry: `show-onboarding`. Open guide from Settings.

Evidence: `src/ui/onboarding.js:53` · runtime-and-source.

Rule: **ONB-3**. A close stores the flag. **Show the introduction** in Settings opens it again.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-005 · Read release history

Entry: `show-whatsnew`. Read localized notes with English fallback.

Evidence: `src/ui/whatsnew.js:51` · runtime-and-source.

Rule: **VER-23**. **Help** in Settings has the row `settings.whatsNew`, after `settings.onboarding`, which shows the sheet with every version. The row is hidden while the notes have no version.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-006 · Show unseen releases

Entry: `startWhatsNew`. Show applicable unseen releases after upgrade and record newest on close.

Evidence: `src/app.js:13` · source.

Rule: **VER-21**. At each start the app reads the release notes of the language of the screen, or `release-notes/en.md` when that file cannot be read. Each file is in `SHELL`. It compares them with the stored seen version (`pwa-nexus.seen-version`) and the running version (`nextSeen`): - nothing stored (a first start, or a start from before this rule): it stores the running version and shows nothing; - no notes could be read, or the walkthrough or another sheet covers the screen: it shows and stores nothing, and the next start tries again; - the notes have versions after the seen one and not after the running one: the **What's new** sheet shows them (VER-22), and its close stores the newest of them. A running version whose notes are not in the cache yet thus stays unseen; - otherwise it shows and stores nothing. The seen version never goes down.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-007 · Install app

Entry: `bindInstall`. Prompt only when offered and hide after acceptance or dismissal.

Evidence: `src/app.js:10` · source.

Rule: **INS-2**. Settings shows the group **App**, with its row **Install the app**, only in the state `available`. A tap shows the prompt of Chrome. An accepted prompt makes the state `installed`; a dismissed one makes it `idle`.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-008 · Check deployed version

Entry: `offerUpdate`. Show checking, current, newer or unknown state.

Evidence: `src/app.js:11` · source.

Rule: **VER-5**. When **Settings** opens, and once in the background after each start (VER-18), the app reads `version.json?latest=<time>` from the host: the deployed version. The request ends after 8 seconds at most. `Checking…` shows in that time.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-009 · Apply update

Entry: `runUpdate`. Refresh shell then reload or offer failure feedback.

Evidence: `src/ui/update.js:61` · source.

Rule: **VER-8**. **Update** sends `refresh` to the worker and waits 15 seconds at most. On success the page loads again, with the new shell. On failure the message is `error.updateFailed`. With no worker in control the page loads again at once.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-010 · Launch cached shell

Entry: `serviceWorker`. A previously cached app opens offline with device data.

Evidence: `src/app.js:88` · source.

Rule: **SW-11**. After the first load with a connection, the app starts and works with no connection.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.

## APP-011 · Recover from corrupt storage

Entry: `storage`. Preserve malformed doc under corrupt key and fall back to defaults.

Evidence: `src/app.js:1` · source.

Rule: **SW-10**. A change of the stored state that an old module cannot read needs a new cache name, so that the worker loads the full shell again.

Related regression evidence: `tests/onboarding.test.js`, `tests/whatsnew.test.js`, `tests/version.test.js`, `tests/install.test.js`, `tests/sw.test.js`.
