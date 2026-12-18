# Rep Coach: engineering review

Lens: correctness, data safety, performance, PWA, code health. Read-only review. Throwaway scripts lived in the session scratchpad (esbuild-bundled against the real `src/`, including the real Zustand store). No file under `src/`, `public/` or config was touched. The browser was not used: the only test origin (`check.localhost:4178`) was shared with other reviewers, and writing corrupt `localStorage` there would have broken their sessions. Browser-only claims are marked **needs device**.

Baseline: `npm test` 44/44 pass (first run under load: 2 timeouts, see E15). `npm run build` clean. `tsc` strict. Single JS chunk 439 KB (137 KB gzip), CSS 30.6 KB, precache 79 entries / 4.1 MB. No network calls anywhere in `src/` (no `fetch`, XHR or external URLs): strongly positive for privacy. Only 3 real `as` casts, no `any`, no `@ts-ignore`, no unused exports (scripted check). Streak maths is DST-safe (verified in Europe/London, America/Sao_Paulo, Pacific/Auckland, UTC). Unit conversion round-trips exactly for every 0.1 step from 0.1 to 200 in kg and lb. Generator: 4000 random (tiles, length, level, timing, bench, lowImpact, recent) cases plus 1500 store-level build/swap/shuffle/undo/retime runs gave 0 throws, 0 NaN, 0 empty blocks, 0 repeated moves, 0 bench or low-impact violations, 0 over-level moves; swaps never change total time.

---

## Findings

### E1. High. The app will not work at a sub-path such as https://rpn-uk.github.io/Workout/
Evidence:
- `vite.config.ts` has no `base`. `dist/index.html` references `/assets/index-*.js`, `/assets/index-*.css`, `/registerSW.js`. `index.html:10-11` hard-codes `/apple-touch-icon.png` and `/icon-192.png`.
- `dist/manifest.webmanifest` has `"start_url":"/"` and `"scope":"/"`. `dist/registerSW.js` registers `/sw.js` with scope `/`.
- Only `photoUrl()` (`src/data/photos.ts:42`) honours `import.meta.env.BASE_URL`.
- `dist/` and `node_modules/` are in `.gitignore` and there is no workflow, so Pages has nothing to serve.
- Repro: `npx vite preview --base /Workout/` is not enough, the built HTML is wrong; serve `dist` under `/Workout/` and you get a blank page with 404s.

Why: a blank page on first public deploy. Installing it as a PWA from a sub-path also scopes the SW to the wrong place.
Fix: `base: process.env.BASE ?? '/'` in `vite.config.ts` (vite-plugin-pwa derives `scope`/`start_url` from it); `index.html` links become `%BASE_URL%apple-touch-icon.png`; add a GitHub Actions workflow (`npm ci && npm test && npm run build`, then `actions/deploy-pages`) with `BASE=/Workout/` (or `/Workout/rep-coach/` if the folder is the site root). Effort: S.

### E2. High. A stale or corrupt "workout in progress" record crash-loops the whole app, and there is no error boundary
Evidence:
- `src/player/saved.ts:26-32` accepts any record where `workout.steps` is truthy and `savedAt` is recent. No shape or version check.
- `useApp.load` (`src/store/useApp.ts:113-121`) then jumps straight to `screen: 'player'`; `usePlayer.ts:32` dereferences `saved.clock.anchor`.
- Verified with a stub: `localStorage = {"workout":{"steps":[]},"savedAt":now}` is accepted by `loadActive` with `clock === undefined`. That throws a TypeError on first render of `Player`.
- No `ErrorBoundary` anywhere (grep). React 19 unmounts the whole tree, so the user sees a blank page on every launch until they clear site data. A future release that adds a required field to `Saved` or `Workout` (very likely, the app is in active development) would trigger this for any user who closed the app mid-workout within 12 h.
- A `savedAt` in the future (clock set back) is also accepted, so the record never expires (verified).

Fix: add `version: 1` to `Saved`, validate with a small guard (`Array.isArray(steps)`, `Number.isFinite(clock.anchor)`, `savedAt <= now`), and drop the record on any mismatch. Add a top-level `ErrorBoundary` whose fallback has "Reset saved workout" (removes `rep-coach-active`) and "Reload". Same guard for `settings.last` (`FORMATS[length]` is undefined for a legacy length: "Repeat last" throws `Cannot read properties of undefined (reading 'finisherMoves')`, verified). Effort: S.

### E3. High. The `registerType: 'prompt'` update flow is not reachable
Evidence: `vite.config.ts:10` sets `prompt`, but nothing in `src/` imports `virtual:pwa-register`, so there is no `onNeedRefresh`, no UI and no call to `updateSW`. `dist/registerSW.js` just calls `navigator.serviceWorker.register('/sw.js')`.
Effect: a new SW installs and waits. It only takes over once every client is closed. On iOS an installed PWA is normally suspended, not closed, so users can sit on an old build for weeks, with no visible signal and no manual "update" path. The old build is still fully functional offline (precache), so it fails silently. It also interacts with E2: old code and new data shapes coexist for a long time.
Fix: add a tiny `registerSW({ onNeedRefresh })` that sets a store flag; show "Update ready" on Home/Done only (never in the Player) and call `updateSW(true)` on tap. Alternatively `autoUpdate` plus applying on the Done screen. Also add `workbox.cleanupOutdatedCaches` explicitly (default on, but state it). Effort: S-M.

### E4. Med-High (needs device). Beeps will go silent after any iOS interruption, and may be muted by the ringer switch
Evidence: `audio.ts:16-20` only calls `context.resume()` when a tone is due and the state is not `running`, then drops the beep. On iOS Safari the context goes to `interrupted` (call, Siri, lock, notification); `resume()` without a user gesture is rejected, and the `visibilitychange` handler (`usePlayer.ts:53`) is not a gesture. So the cue is lost, and all later ones too, until the user taps Pause/Skip/Back (each calls `unlockAudio`). Web Audio is also silenced by the iOS ringer switch (it is not "media" unless an `<audio>` element is playing). `navigator.vibrate` does not exist on iOS at all, so the vibration cues are no-ops there.
Why it matters: the product promise is "timed workouts that run themselves". Sound failing mid-set without any indication is the worst failure mode.
Fix: (a) show a visible, tappable "Sound is off, tap to turn on" chip in the Player whenever `context.state !== 'running'` (expose `audioState` via a tiny store or event); (b) play a looping silent `<audio>` (data URI) from the Go tap so iOS treats the page as media playback (this also helps the ringer-switch problem and keeps audio alive when locked); (c) document that vibration is Android-only. Effort: M. Verify on an iPhone and a mid-range Android.

### E5. Med. Editing the timing silently re-rolls the workout and drops swaps; the swap list lies
Evidence (real store, `build` then `swap` then `setTiming`, 1424 trials, one swap then rest +5 s):
- 74% of trials change the block count (`fitBlocks`), and moves are re-picked wholesale because `pickMain` depends on `blocks`.
- 98 of 1424 lost the swapped-in move. Even when the block count is unchanged, 31 of 371 (8%) lost it, e.g. `core 15: woodchopper -> side-bend lost after rest+5`.
- `makeWorkout` (`useApp.ts:63-73`) re-applies swaps with `swapMove(steps, from, next)`, which is a silent no-op if `from` is no longer present. `workout.swaps` still lists the swap, so state and screen disagree.
- Shuffle intentionally clears swaps, but retiming does not say so.

Why: the user finetunes moves, nudges a stepper, and the list changes under them with no explanation.
Fix: when a retime changes the block count, show a one-line notice ("Timing changed, moves refreshed"); drop `swaps` entries whose `to` is not present; better, keep the previous move set and only rescale rounds and rests when the block count is unchanged. Test: `retime` with the same block count preserves swaps. Effort: M.

### E6. Med. The phone's Back button exits the app from every screen except the player
Evidence: navigation is a Zustand `screen` with no history entries. Only `usePlayer.ts:63-72` pushes one. On Android, Back from Workout, History, Settings or Done leaves the PWA. `usePlayer` also leaves its extra history entry behind on unmount, so after a workout the first Back press goes nowhere visible, and each workout adds another entry.
Fix: a small `history.pushState` + `popstate` sync in the store's `go()` (state `{screen}`), and pop the player entry on exit. Effort: M.

### E7. Med. Needless render and battery cost during a workout
Evidence:
- `PhotoDemo.tsx:9` uses `useSeconds`, which calls `setSeconds` on every `requestAnimationFrame` (`useSeconds.ts:15`), so 60 React renders per second to flip between two photos every 1.6 s. A CSS animation or one `setInterval(1600)` does the same. During work steps there are two of them (current move and "Next up").
- `Figure` (the drawn moves, 90+ of 128) re-renders the whole `Body` SVG per frame, again twice (current + next).
- `usePlayer.ts:27` calls `useApp()` with no selector, so Player re-renders on any store change. `setNow` runs every 200 ms, even while paused (`usePlayer.ts:46-52`), re-rendering `Progress` (`toBlocks` over every step each time), `NextUp`, `WeightStepper`, and so on.
- `usePlayer.ts:110-122` writes `JSON.stringify` of the full workout (about 300 steps) to `localStorage` every second, synchronously.
- Estimated cost: dozens of renders per second on a low-end phone for a 30-60 min session. **Needs device** to quantify (Chrome DevTools remote, Performance panel).

Fix: CSS keyframes for the photo toggle; throttle `Figure` to about 30 fps or drive the SVG transforms via a ref instead of React state; stop the 200 ms tick while paused; select slices (`useApp(s => s.workout)`); `memo` Progress/NextUp; save only `{clock, done, skipped, reached, savedAt}` per second and the workout once at start. Effort: M.

### E8. Med. No export, import or backup, and no migration scaffolding
Evidence: `db.ts:55` has only `version(1)`. No export/import exists (grep, Settings has none). All history lives in one IndexedDB; the only protection is `navigator.storage.persist()` (`db.ts:63`), called at load before any user engagement (Chrome decides by heuristic; Firefox shows a permission prompt on load). iOS can evict script-writable storage for non-installed sites after about 7 days of non-use.
- Settings are written whole from each tab's in-memory copy, so two tabs (browser plus installed PWA) overwrite each other (last writer wins). `rep-coach-active` in `localStorage` is also shared by tabs.
- `loadAll` does a shallow `{...DEFAULT_SETTINGS, ...saved}` (`db.ts:68`): fine today, but a nested new default (for example inside `timingByLength`) would not merge.

Fix: Settings "Export data" (JSON download) and "Import" (validate, then `bulkPut`); add `version(2)` plumbing now with a no-op `.upgrade()` and keep `version(1)` forever; call `persist()` after the first finished workout; use `BroadcastChannel` or re-read settings on `visibilitychange`. Effort: M.

### E9. Med. `workAdjust` winds up without bound
Evidence: `applyRating` (`level.ts:12-22`) adds 5 per "too easy" forever at level 3. Verified: 40 "too easy" gives `workAdjust: 200`, but `adjustWork` clamps work to 90, so you must then press "too hard" 28 times before the effective time drops below 90. The clamp is applied on use, not on state.
Fix: clamp `workAdjust` so `defaultWork + workAdjust` stays within `LIMITS.work`. Effort: S. Add a test.

### E10. Med. Photos: size, caching and licence
Evidence: 70 JPEGs, 3.74 MB total (up to 132 KB), 66 at 850x567, shown at about 22dvh high (roughly 150-200 px). All are precached, so the first install pulls 4.1 MB (`globPatterns: jpg`) even for moves never used. `PhotoDemo` mounts both images eagerly with no width/height. `public/photos/SOURCE.txt` itself says some show Bodybuilding.com logos and "original ownership is uncertain. Check before sharing the app widely."
Fix: resize to about 480 px wide WebP (about 15 KB each, under 1 MB total); move photos to a runtime `CacheFirst` route with an expiration instead of precache; add `width`/`height`/`decoding="async"`. Resolve the licence question before any public deploy (see Risks). Effort: S-M.

### E11. Low-Med. Custom timing can miss the chosen length by up to about 15 minutes
Evidence (random timing within `LIMITS`): worst error 15 min 240 s short; 30 min 524 s; 45 min 665 s; 60 min 934 s short (work 80, rest 58, rounds 3). At default timing every one of 4000 runs was within +-60 s. The doc says "a few minutes out", but "60 min" that is 44.5 min is a label lie.
Fix: show the real total on the length-sheet and workout header when timing differs, or lengthen/shorten the finisher/water break to close the gap. Effort: M.

### E12. Low-Med. Wake lock handling
Evidence (`useWakeLock.ts`): no `release` listener, so if the OS drops the lock while visible (low battery, iOS), `held` stays `true` and nothing re-requests it until a `visibilitychange`. Every re-request overwrites `lock` without releasing the previous sentinel. The lock is held while paused. `held` starts `true`, so the "screen may dim" notice only appears after the first rejection. iOS home-screen apps did not support wake lock until 18.4 (older iOS rejects and the notice shows); **needs device**.
Fix: `lock.addEventListener('release', () => { setHeld(false); void request(); })`; release in `togglePause`. Effort: S.

### E13. Low. Timer robustness: mostly sound, edge cases noted
Verified by 100k-op fuzz of `pause/resume/seek` with random and backwards clock steps: no NaN, no jumps, `elapsed` continuous across resume. Good design.
- A forward wall-clock jump while running cannot finish the workout instantly: the 200 ms tick sees `at - seen > 90 s` and pauses at `seen` in the same batch (`usePlayer.ts:49-51`). Correct, but by accident of batching: keep it, add a test.
- A backward clock jump makes `elapsed` negative: `locate(steps, -5000)` returns `left: 15, remaining: 1.5` on a 10 s step (ring over-full, count shows 15) and it stalls. Clamp `elapsed` at 0.
- If the page is suspended for less than 90 s (lock during a 60 s rest), the timer stays right but cues in that gap are lost (by design). The first cue after wake may also be dropped (E4).
- `Skip` computes from the render's `position`; the 200 ms render gap means two very fast taps within one frame skip one step. Negligible.
- StrictMode: checked, no double cues or double wake locks (the `gone` flag handles the second effect). History push is guarded by `history.state.player`.
- `end()` is idempotent (`ended` ref); `finished` repeating `beep.work()` cannot happen because `finish` changes screen synchronously.
Effort: S.

### E14. Low. `rate()`/`finish()` race can lose a rating
Evidence (`useApp.ts:184-213`): `rate` reads `finished.id`; if the user rates before `addSession` resolves (slow IndexedDB, quota prompt), `id` is undefined so `putSession` is skipped. The late `finish` continuation then sets `finished: saved` again (resurrecting a stale value) but cannot patch the already-replaced `sessions` entry. Result: the rating is applied to the level but is not in History after reload. Very unlikely in practice. Fix: await the pending `addSession` promise inside `rate`. Effort: S.

### E15. Low. Tests are timing-flaky, and there is no CI, README, LICENSE, lint or format config
Evidence: first `npm test` run with other reviewers' builds running: `generate.test.ts` and `figures.test.ts > keeps every pose...` hit Vitest's default 5 s timeout; the second run passed (44/44 in 6.9 s). No `testTimeout`. No `.github/`, no README, no LICENSE, no ESLint or Prettier, no `engines`/`.nvmrc`. Fix: `test: { testTimeout: 30000 }`, add `.github/workflows/ci.yml`, README with commands, ESLint (`typescript-eslint`, `react-hooks`) after asking per CLAUDE.md. Effort: S.

### E16. Low. Dependencies
`npm audit`: 4 moderate, all build-only (`glob`/`minimatch` via `workbox-build` via `vite-plugin-pwa`). None ship in the bundle. The suggested `--force` fix downgrades to `vite-plugin-pwa@1.1.0`, which is not worth it. Re-check on the next plugin release. Runtime deps are minimal (dexie, react, react-dom, zustand), lockfile committed. Effort: S.

### E17. Low. Manifest, headers and install polish
- No `id` in the manifest (stable identity across URL changes), no `categories`, no screenshots (richer install UI).
- `orientation: 'portrait'` also locks tablets and phones propped on the floor in landscape (product decision, but unforced).
- No CSP: static hosts like Pages cannot set headers, but a `<meta http-equiv="Content-Security-Policy">` (`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'`) is cheap given there are no external requests.
- Calendar arrows and some strings use raw non-ASCII; the file is correct UTF-8 (the earlier mojibake was only the console). Fine.
- Lighthouse was not run (no Chrome binary available to the CLI); install and offline checks are by inspection: `sw.js` precaches all assets and has `createHandlerBoundToURL("index.html")`, so an offline cold start works.
Effort: S.

### E18. Low (needs device). Short-screen and low-end rendering
`Sheet` (`ui.tsx`) has no `max-h`/`overflow-y-auto`: `TimingSheet` holds four steppers, a total and two buttons, which likely exceeds an iPhone SE or a small Android with the keyboard or browser bars up, so the top is unreachable. `backdrop-blur-sm` over a full-screen layer and `background-attachment: fixed` radial gradients on `body` are known repaint costs on weak GPUs. No focus trap or Escape handling on sheets. (UX reviewers may also cover these.) Effort: S.

### E19. Low. Streak semantics
`dayKey` and `streak` are DST-correct (verified). A session of one move ("Ended early", `moves >= 1`) counts toward the streak, and travelling across time zones re-buckets old sessions into different days (epoch is stored, days are computed in the current zone). Acceptable; document it.

### E20. Info. Positives worth keeping
Timestamp-based clock with pure, tested helpers. Generator is deterministic and survived 5500+ random runs. Zero runtime network. Small dependency surface. Strict TS with almost no casts. `loadFailed` guard prevents overwriting settings when IndexedDB fails (`useApp.ts:88-95`). Single JS chunk means no stale-chunk 404s after a deploy.

---

## Top 5
1. **E1** Sub-path hosting and deploy pipeline are broken: blank page on a GitHub Pages deploy.
2. **E2** Unvalidated saved-workout record plus no error boundary can brick the app on any schema change.
3. **E3** Update flow does not exist (`prompt` with no UI), so users stay on old builds, which magnifies E2.
4. **E4** Audio can silently die after an iOS interruption, and vibration is Android-only; needs an on-screen indicator and a media-session unlock.
5. **E5/E8** Retiming silently re-rolls moves and drops swaps; and there is no export/backup for a history app.
(Close sixth: **E10** photo weight and licence.)

## Test gaps (44 tests, 8 files)
- Not covered at all: `usePlayer` (pause/resume/skip/back/away-pause/reload-resume), `saved.ts` (`loadActive` validation, expiry), `useApp` store (build, shuffle/undo, swap re-application on retime, `finish`/`rate` race, `load` failure path), `db.ts` (defaults merge, migration), `units.ts`, `useWakeLock`, `audio.ts`, any React component or screen (no jsdom/RTL, no render smoke test), service worker/manifest.
- Weak spots: generator tests are example/seed-based (13 + 3 + 3 cases); no property test across random tiles/timing/recent/bench (this review's script found nothing broken, so promote a trimmed version into `src/engine` with fixed seeds). No test that a retime preserves swaps (E5), that `workAdjust` is bounded (E9), or that `locate` handles negative elapsed (E13).
- Timeouts: all heavy tests rely on the default 5 s (E15).
- A cheap high-value addition: a smoke test that renders `<App/>` with a corrupt `rep-coach-active` and asserts no crash (E2).

## Risks if hosted publicly
- **Blank page at a sub-path** (E1) and no CI/deploy artefact.
- **Photo licence**: `SOURCE.txt` says provenance is uncertain and some images show Bodybuilding.com logos. Remove those or replace them before sharing widely; also note the 70 images are 3.7 MB of the 4.1 MB precache.
- **Crash loop after the first schema change** for anyone with a saved workout (E2); with no update prompt (E3) old and new data shapes will mix.
- **No backup**: iOS storage eviction or a browser-data clear erases all history with no recovery (E8).
- **Health content liability**: exercise and weight guidance is agent-written (CLAUDE.md says cue wording and sources are agent judgement); add a short "not medical advice, stop if it hurts" notice before public release.
- **Privacy is a strength**: no network calls, no analytics, no accounts. Keep it that way and add a CSP meta (E17) to make it enforceable.
- **Unverified on real phones**: sound, vibration, wake lock, install and offline are explicitly unchecked in CLAUDE.md. Treat E4 and E12 as release gates, not nice-to-haves.
