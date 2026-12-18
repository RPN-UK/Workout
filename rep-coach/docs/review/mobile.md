# Rep Coach: mobile-first reality review

Lens: one hand, sweaty, phone 1-2 m away, glancing. Read-only review, no source files changed.

## Method and limits

- Read CLAUDE.md, PRD, and all of `src/player`, `src/components/ui.tsx`, `src/screens`, `src/store`, `src/db`, `index.html`, `vite.config.ts`, `dist/` (manifest, sw.js, registerSW.js).
- Ran the production build at `http://check.localhost:4178` only. The built-in browser had hit its tab cap (all other tabs belonged to other reviewers), so I drove my own isolated headless Chrome 158 (separate profile, port 9444) over CDP with mobile + touch emulation and `Emulation.setSafeAreaInsetsOverride` (iPhone-style 47px top / 34px bottom). Service worker and caches were cleared first. Never touched `localhost:4178` or `5178`. My Chrome was shut down afterwards.
- Time was fast-forwarded by patching `Date.now` in the test page to reach rest/work states.
- This is Chromium, not WebKit. Everything iOS-specific below is from code reading and known platform behaviour, flagged as unverified where so.
- Evidence screenshots (scratchpad): `mob-work320.png`, `mob-workland.png`, `mob-work375-150.png`, `mob-safe390.png`, `mob-rest375.png`, `mob-timingland.png`, `mob-timing320.png`, `mob-ready360.png`, `mob-home-last360.png`.

## What is already good (verified)

- Tap targets: scripted audit of every button/input found **zero targets under 44 px** on Home, length sheet, Workout, Timing sheet, Player (work, rest, ready), Settings, History at 360 px wide. Controls are 80 px tall.
- End workout needs two taps with a 3 s timeout (`Controls.tsx:18-23`). Good for sweaty thumbs.
- Timer is timestamp based (`timeline.ts:14-26`), so it does not drift while ticks are throttled.
- Offline: with the network emulated off, a cold reload served the app from the service worker and restored the in-progress workout, paused. Precache is 79 entries / 5.3 MB and includes manifest, all icons and apple-touch-icon.
- Saved workout survives reload (localStorage, 10 KB, written once a second, negligible cost).
- Icons: 180 px apple-touch, 192/512, and a maskable 512 with the glyph well inside the safe zone.
- `touch-action: manipulation` (no double-tap zoom) and `overscroll-behavior-y: none` are set; pinch zoom is still allowed (good for accessibility).
- The Home tiles sit in the lower half (thumb zone) and the Go / rating buttons are in sticky footers.

## Findings

### M1. The countdown ring is covered by the sticky controls on small phones, at large text, and in landscape
- **Severity:** Blocker for 320x568, text scale 150%+, and landscape. High for 360x640 and 375x667.
- **Evidence:** The control bar is 156 px tall (`Controls.tsx`, sticky at `Player.tsx:49`) and the ring is a fixed 176 px (`Ring.tsx:11`, `w-44`). Measured work state: 320x568, 145 of 176 px of the ring hidden under the bar (`mob-work320.png`, only a sliver of arc shows, the digits are not visible at all); 360x640 the ring's bottom arc is clipped (`mob-work360`); 375x667 8 px hidden and the 3 cues are below the fold (cue list top at y=527, bar top at 511); 844x390 landscape 224 px hidden; 375 px wide at 150% text the ring is entirely below the fold (ring top y=573, bar top y=433, `mob-work375-150.png`). Page height is 823-861 px in a 568-667 px viewport, so the player scrolls.
- **Why it matters:** The timer is the one thing this user looks at. It is hidden exactly when the layout is tightest (small phone, Android large-font setting, phone leaned on a wall in landscape). The three form cues are never visible without scrolling on any phone under about 800 px tall.
- **Fix:** Make the player a fixed-viewport layout: `h-dvh` grid with rows `auto / 1fr / auto`, no page scroll. Size the ring from available height (`min(70vw, 38dvh)`), shrink the demo figure with `flex-1 min-h-0`, collapse the control bar to 80 px (move End workout into a small pause-menu or a long-press), and render cues only if they fit (or one rotating cue). Test at 320x568, 360x640, 375x667, 150% text, landscape.
- **Effort:** M

### M2. iOS silent (ringer) switch mutes every beep (unverified on device)
- **Severity:** High
- **Evidence:** `audio.ts:1-30` makes beeps only with a Web Audio `OscillatorNode`. No `navigator.audioSession`, no `<audio>` element anywhere in `src`. On iPhone, Web Audio in Safari and in home-screen apps is treated as ambient audio and is silenced by the side switch. `speechSynthesis` is a separate path, voice defaults off (`db.ts` `voice: false`).
- **Why it matters:** Many phones live on silent. The only audible cues disappear while the app looks fine. Vibration does not exist on iOS (M13), so the user gets no cue at all except looking at the screen.
- **Fix:** On first Go tap set `navigator.audioSession.type = 'playback'` where supported, and fall back to playing a looping silent `<audio>` (data URI, started in the Go click) which moves the page to the media channel. Add a Settings "Test beep" button so the owner can verify in 5 seconds on the real phone. Consider replacing 3-2-1 beeps with a spoken or louder two-tone pattern (M13).
- **Effort:** S

### M3. Audio can die mid-workout and nothing tells the user
- **Severity:** High
- **Evidence:** `audio.ts:16-21`: if `context.state !== 'running'` the beep is dropped and `resume()` is called. After an iOS interruption (call, Siri, alarm, another app grabbing audio, lock) the context is `interrupted` and `resume()` outside a user gesture is rejected. The only gesture-time `unlockAudio()` calls are Go, Pause/Resume and Skip/Back (`usePlayer.ts:127,151`); the `visibilitychange` call at `usePlayer.ts:53` is not a gesture. There is no state check shown in the UI.
- **Why it matters:** The user will run the rest of the session with silent beeps and not know why, with the phone 2 m away.
- **Fix:** Listen to `context.onstatechange`; when not running show a bright "Sound is off, tap to turn on" banner on the player (a tap is a gesture and calls `resume()`). Re-create the context if it stays suspended.
- **Effort:** S

### M4. Safe-area handling double counts and leaves End workout / Go in the home-indicator zone
- **Severity:** High
- **Evidence:** `index.css` pads `body` with `env(safe-area-inset-*)` while every screen is `min-h-dvh` (`ui.tsx:28`, `Player.tsx:36`). With insets 47/34 at 390x844 the document is 943 px tall (viewport 844), so every screen scrolls by about 99 px, even Done and Settings (`mob-safe390.png`). The sticky bars use `bottom-0` relative to the viewport, so the player bar's bottom edge is at y=844. The End workout button spans y 792-840, which overlaps the 34 px home-indicator band (810-844). Page footers use `pb-3` (12 px) on Workout/Done, the Go button is also inside the band.
- **Why it matters:** Taps near the home indicator are unreliable on iPhones and a swipe-up there leaves the app. A pointless 99 px rubber-band scroll appears on every screen.
- **Fix:** Remove the body padding. Use `h-dvh` layouts and apply `padding-bottom: max(env(safe-area-inset-bottom), 0.75rem)` inside the sticky footers and `padding-top: env(safe-area-inset-top)` inside the page header only. Keep the gradient background fixed.
- **Effort:** S

### M5. Bottom sheets cannot scroll and overflow the top on short screens
- **Severity:** High (landscape and 568 px tall), Med otherwise
- **Evidence:** `Sheet` (`ui.tsx:44-60`) is `fixed inset-0 flex items-end` with no `max-h` and no `overflow-y-auto`. The Timing sheet is 598 px tall. Measured: 320x568, top = -30 px (handle clipped, Close at the edge); 844x390 landscape, top = -208 px, so the title, Close, Work and Rest are off screen and unreachable (`mob-timingland.png`). At 150% text it is worse. In landscape you can still tap the dark side strips to close, but on a narrow portrait phone with large text there is no visible backdrop.
- **Why it matters:** A modal you cannot close or read is a trap, and the Timing sheet is a core flow.
- **Fix:** `max-h-[90dvh] overflow-y-auto overscroll-contain` on the dialog panel, and make Close a sticky header. Also close sheets on Back (M11) and on a downward swipe.
- **Effort:** S

### M6. Landscape is not handled and iOS ignores the manifest orientation lock
- **Severity:** High
- **Evidence:** `vite.config.ts:19` sets `orientation: 'portrait'`, which only Android honours for installed apps. On iOS the app rotates freely. At 844x390 the player shows the name and a 156 px control bar over 224 px of the ring (`mob-workland.png`); the layout is a `max-w-md` column with no landscape rule at all.
- **Why it matters:** Propping a phone on its side against a water bottle is a very common gym setup, and the owner may also have rotation unlocked by accident.
- **Fix:** Either design a landscape player (timer left, move/cues right, controls bottom-right) or show a "Rotate to portrait" overlay in `@media (orientation: landscape) and (max-height: 500px)`. The landscape layout is also the best layout for glancing from 2 m (huge digits).
- **Effort:** M

### M7. No backup, export or restore anywhere, and the storage origin is fragile
- **Severity:** High
- **Evidence:** No export/import/share code in `src` (searched for Blob, createObjectURL, navigator.share, download). All data lives in IndexedDB (`rep-coach` db, `sessions`, `settings`) plus one localStorage key. `loadAll()` calls `navigator.storage.persist()` on every load without a user gesture (`db.ts:63`), which is unlikely to be granted for a non-installed iOS Safari tab. Dexie has a single schema version with no migration history (`db.ts:50`).
- **Why it matters:** Data is wiped by: iOS Safari's 7-day no-interaction purge if the app is used from a Safari tab instead of the home screen; "Clear website data"; a phone swap; and a change of origin (dev `localhost:5178` data will not follow to the hosted URL; Safari and the installed home-screen app also get separate storage on iOS). Streak, history, level and the user's chosen weights are the whole value of the app.
- **Fix:** Settings > "Back up" (download a JSON of sessions and settings, or `navigator.share` of a file) and "Restore" (file input). Show a one-time "Add to Home Screen" nudge on iOS Safari when `matchMedia('(display-mode: standalone)')` is false, and call `persist()` after the first completed session. Remind the user to export monthly.
- **Effort:** M

### M8. Hosting, HTTPS and base path are unresolved and block most phone features
- **Severity:** Med-High (blocks real-phone use)
- **Evidence:** CLAUDE.md says "not yet hosted". `vite.config.ts` has no `base`; `index.html`, manifest `start_url: "/"` and `scope: "/"` are root-absolute. Only `photoUrl` uses `import.meta.env.BASE_URL` (`photos.ts:42`).
- **Why it matters:** Service worker, install, Wake Lock and `persist()` need a secure context. A LAN `http://192.168.x.x:5178` URL works as a page but not as an app. If the code goes to GitHub Pages (`RPN-UK/Workout`) it will be served under `/Workout/` and break without `base: '/Workout/'`.
- **Fix:** Pick HTTPS hosting (Netlify/Vercel/Cloudflare Pages at a root domain avoids the base problem). If GitHub Pages, set `base` and re-test install and offline.
- **Effort:** S

### M9. Wake Lock: iOS home-screen caveat, no fallback, `release` event ignored
- **Severity:** Med (unverified on device)
- **Evidence:** `useWakeLock.ts`. State starts `true` and flips to `false` only if `request()` throws (`:11,:19`). The sentinel's `release` event is not handled, so a system release (battery saver, OS) goes unnoticed until the next visibility change. WebKit shipped Wake Lock in iOS 16.4 but, as I recall, it did not work from home-screen web apps until a later 18.x release; in that case the call can succeed or fail without keeping the screen on. There is no NoSleep-style video fallback.
- **Why it matters:** The screen sleeping mid-set with the phone 2 m away is the most likely complaint. The only hint shown is "Turn auto-lock off" and only on a thrown error.
- **Fix:** Listen to `sentinel.onrelease` and re-request when visible. Show the warning on first load of Player if `!('wakeLock' in navigator)`. Add a Settings tip "Set Auto-Lock to Never while training" with the exact iOS path. A hidden looping muted video is the usual fallback (new dependency or small inline code, so ask first).
- **Effort:** S

### M10. Short absences silently fast-forward the workout
- **Severity:** Med
- **Evidence:** `usePlayer.ts:47-50` pauses only if the page was away over 90 s (`AWAY_MS`, checked on the next tick after return). Anything shorter just lets the clock run (by design, PRD). Passed steps are all added to `done` (`:93-95`) and no cue plays for the steps skipped.
- **Why it matters:** The most common mid-workout phone action is switching to Spotify/Messages for 20-60 s. The workout moves on without the user, the "moves done" count and level rating include steps never performed, and on return the timer is in a random step with no announcement.
- **Fix:** Pause on `visibilitychange` to hidden after about 5 s (or always) and show "Welcome back, tap Resume". If the PRD "keeps running when locked" behaviour is wanted, at least announce the step on return and do not count time away as done.
- **Effort:** S

### M11. Back button behaviour is inconsistent
- **Severity:** Med
- **Evidence:** Only the Player pushes a history entry (`usePlayer.ts:62-70`). Workout, Settings, History and sheets have no history entry, so Android Back or a back swipe leaves the app instead of going Home or closing the sheet. After a session, the leftover player entry stays: tested, pressing Back on the Done screen changes `history.state` from `{player:true}` to `null` and nothing visible happens (the Done screen stays), a second Back leaves the app.
- **Why it matters:** Android users press system Back constantly; an accidental exit mid-planning is annoying, and a "dead" first Back press feels broken.
- **Fix:** Push one entry per screen/sheet change and handle `popstate` centrally in the store (`go()` pushes, popstate calls `go(previous)`); drop the extra entry on `end()`.
- **Effort:** M

### M12. The service worker updates silently and may never apply on iOS
- **Severity:** Med
- **Evidence:** `registerType: 'prompt'` (`vite.config.ts:12`), but `main.tsx` never imports `virtual:pwa-register`, so no update prompt exists; `dist/registerSW.js` only registers. `sw.js` has a `SKIP_WAITING` message handler that nothing sends. A new build waits until every client closes.
- **Why it matters:** A home-screen iOS app is almost never fully terminated, so fixes could take weeks to reach the owner, and there is no "version" shown to say which build is running.
- **Fix:** Register with `onNeedRefresh`, and show a small "Update ready" chip on Home (never in the player) that sends `SKIP_WAITING` and reloads when the user taps it. Show the version/build date in Settings.
- **Effort:** S

### M13. Glanceability from 2 m is marginal, and cues rely on sound alone on iOS
- **Severity:** Med
- **Evidence:** Digits are drawn at 72 units in a 200 unit viewBox scaled to a 176 px ring (`Ring.tsx`), about 63 px font size, digits about 45 css px tall, roughly 7 mm on a typical phone (measured `mob-work375.png`). The state (work/rest/pause) is conveyed by a faint top gradient (`Player.tsx:17-20`, `from-lime-400/15`) and the ring colour. The move name (30 px) is similar in size to the timer. Beeps are 0.12 s 880 Hz ticks and a 0.6 s tone at gain 0.4 (`audio.ts:32-40`), likely inaudible over music or a fan on a phone speaker. `navigator.vibrate` is not available on iOS (`audio.ts:51`).
- **Why it matters:** 7 mm digits are at the edge of readable at 2 m, and a sweaty glance needs to distinguish Work from Rest in under a second.
- **Fix:** Make the whole screen carry the state: solid green for work, blue for rest, amber for paused, with big digits (at least 110 px css, about 14 mm) filling the width. Add a 150 ms full-screen flash at transitions and for the last 3 s (works on iOS and silent). Make ticks louder/longer or use two-tone patterns; offer a spoken "three, two, one" option.
- **Effort:** M

### M14. "Back" restarts the current step, sits next to Pause, and has no undo
- **Severity:** Med
- **Evidence:** `usePlayer.ts:174` `back: () => jump(position.index)` and the label is "Back" (`Controls.tsx:36`). It sits 3 px away from Resume/Pause in a 1:2:1 grid. Skip also has no undo.
- **Why it matters:** A user taps "Back" expecting the previous move and loses their place in the current one, with sweaty fingers adjacent to the primary action.
- **Fix:** Rename to "Restart", and gap/colour it away from Pause; or move Skip/Restart to a long-press or a swipe. Add a 5 s "Undo skip" toast.
- **Effort:** S

### M15. A stale saved workout reopens for up to 12 hours, and End logs it as a session
- **Severity:** Med
- **Evidence:** `saved.ts:15` `MAX_AGE` 12 h; `useApp.load` restores into the player paused. The only exit is End workout (two taps), which calls `finish()` and logs a session if any step was done (`usePlayer.ts:76-85`).
- **Why it matters:** Abandon a session on Monday evening, open the app Tuesday morning and you land in a paused workout, and clearing it adds a phantom Monday session to the streak and level logic.
- **Fix:** On restore show a "Resume workout / Discard" dialog with the age; shorten the window to about 3 h; offer "Discard without logging".
- **Effort:** S

### M16. The rest screen overflows the viewport
- **Severity:** Med
- **Evidence:** In rest the Next up card contains name, weight stepper, rep target, a 20dvh demo and 3 cues (`NextUp.tsx`). Page height is 889 px at 375x667 and 925 px at 390x844; the card is cut by the control bar (`mob-rest375.png`) and the cues are below the fold. The weight - / + buttons are in the middle of the screen, above the controls.
- **Why it matters:** Rest is when the user decides what to pick up next, and the screen needs a one-glance answer (move name, weight, a picture) without scrolling.
- **Fix:** Compact Next up: name + weight chip + demo, cues in an accordion; the stepper moves to a long-press on the chip. Part of the M1 fixed-viewport redesign.
- **Effort:** M

### M17. Home needs scrolling on common small phones
- **Severity:** Low
- **Evidence:** With Repeat last present at 375x667, page height is 858; the Core tile starts at y=670 and History/Settings at y=786-842, all off screen (`mob-home-last360.png`). At 390x844 it just fits.
- **Fix:** Reduce the streak card height and tile `min-h-26` to about 88 px, or move History/Settings to icon buttons in the header.
- **Effort:** S

### M18. Offline readiness is invisible
- **Severity:** Low
- **Evidence:** First visit precaches 5.3 MB (3.8 MB of photos). Nothing shows "Ready offline" or progress; if the first load is on mobile data and the user walks into a basement gym before it finishes, the app may not be cached.
- **Fix:** On `controllerchange`/`activated` show "Ready to use offline" once in Settings; keep the photos in a lazy runtime cache rather than the install precache if size matters.
- **Effort:** S

### M19. Install flow polish
- **Severity:** Low
- **Evidence:** No iOS `apple-touch-startup-image` (a white flash on launch is likely for a dark app), no `id` in the manifest, no `mobile-web-app-capable` meta (Chrome deprecation warning for the apple-only tag), no in-app install guidance, no `beforeinstallprompt` handling. Icons, theme-color and `display: standalone` are fine.
- **Fix:** Add the meta tag and `id: '/'`; add an Install hint in Settings (iOS: Share > Add to Home Screen).
- **Effort:** S

### M20. Voice announcements are fragile (unverified)
- **Severity:** Low
- **Evidence:** `say()` calls `cancel()` then `speak()` immediately (`audio.ts:42-47`); on iOS/Chrome a `speak` straight after `cancel` is sometimes dropped, and Android voices load asynchronously. The `speak('')` unlock in `unlockAudio` is a hack. Failures are silent. Default is off.
- **Fix:** Delay `speak` by about 50 ms after `cancel`, wait for `voiceschanged` once, and add Settings "Test voice".
- **Effort:** S

### M21. Continuous 60 fps React state updates for the demo animation
- **Severity:** Low
- **Evidence:** `useSeconds.ts` calls `setSeconds` in every `requestAnimationFrame` for the whole session (PhotoDemo and Figure). Measured DOM mutations on a photo move were only about 9/s, so it is cheap on desktop; SVG figures commit more. `position` is also a new object every render so the cue effect runs every 200 ms (`usePlayer.ts:81`).
- **Why it matters:** A 60 minute session with the screen forced on is the battery scenario; iOS Low Power Mode halves rAF.
- **Fix:** Drive photo swaps with a CSS animation or a 1.6 s interval, and animate the SVG with CSS/WAAPI where possible.
- **Effort:** M

## Top 5

1. **M1** player layout: ring hidden under the control bar on small phones, big fonts and landscape; cues never visible.
2. **M2 + M3** audio: silent switch mutes Web Audio, and audio can silently die after an interruption.
3. **M7** no backup/restore, plus the storage-origin and iOS 7-day eviction exposure.
4. **M4** safe-area double counting: End workout / Go sit in the home-indicator zone and every screen scrolls.
5. **M10** short app switches silently advance the workout and inflate "moves done".

(M5 unscrollable sheets and M6 landscape are right behind these, and M1/M5/M6 would be fixed together by one viewport-fit pass.)

## Unknowns I could not verify without a real phone

- Whether the iOS ringer switch really mutes these beeps in a home-screen app on the owner's iOS version, and whether `navigator.audioSession.type='playback'` or a silent `<audio>` fixes it.
- How the AudioContext behaves after a call, Siri, an alarm or Spotify taking focus (M3), and whether beeps duck or mix with music.
- Wake Lock on iOS installed PWAs for the owner's iOS version, in Low Power Mode, and on Android with Battery Saver.
- What the phone does at screen lock: how long the page is frozen, whether the 200 ms tick resumes cleanly, and whether `visibilitychange` fires reliably before the 90 s pause check.
- iOS tab discard / app eviction timing, and whether the saved workout restores correctly after a real kill.
- Actual safe-area values in a standalone app with `apple-mobile-web-app-status-bar-style: black` (whether `env(safe-area-inset-top)` is 0 there), Dynamic Island/notch, and the home-indicator tap reliability.
- Real legibility of the digits and the tint from 2 m on a sweaty, glare-prone screen, and phone speaker loudness of the 880/1320 Hz tones over music.
- speechSynthesis voice availability and timing on the owner's phone.
- Rotation behaviour (manifest orientation on Android install vs iOS rotation lock).
- Whether `navigator.storage.persist()` is granted, and what the browser's real quota/eviction behaviour is for an installed vs non-installed copy.
- Pull-to-refresh and rubber-band behaviour in Android Chrome (non-installed) and iOS standalone, and sweat-induced ghost touches on the 80 px controls.
- Touch latency and 60 fps behaviour of the SVG animation on a mid-range Android.
