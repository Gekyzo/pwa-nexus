# app-help

|Control or handler|Action|Feature|Observable result|
|---|---|---|---|
|onboarding|Start first-run introduction|APP-001|Open only with no stored doc or completed flag.|
|turnOnboarding|Turn guide pages|APP-002|Next, horizontal swipes and arrow keys move between bounded pages.|
|closeOnboarding|Finish or skip guide|APP-003|Skip, Start or Escape dismisses and remembers completion.|
|show-onboarding|Replay introduction|APP-004|Open guide from Settings.|
|show-whatsnew|Read release history|APP-005|Read localized notes with English fallback.|
|startWhatsNew|Show unseen releases|APP-006|Show applicable unseen releases after upgrade and record newest on close.|
|bindInstall|Install app|APP-007|Prompt only when offered and hide after acceptance or dismissal.|
|offerUpdate|Check deployed version|APP-008|Show checking, current, newer or unknown state.|
|runUpdate|Apply update|APP-009|Refresh shell then reload or offer failure feedback.|
|serviceWorker|Launch cached shell|APP-010|A previously cached app opens offline with device data.|
|storage|Recover from corrupt storage|APP-011|Preserve malformed doc under corrupt key and fall back to defaults.|
