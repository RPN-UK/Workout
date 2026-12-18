# Rep Coach: improvement plan (PM synthesis)

Inputs: six reports in `docs/review/` (mobile M1-M21, visual V1-V27, coach C1-C31, accessibility A1-A34, engineering E1-E20, product P1-P24). Spot-checked in code: no `ErrorBoundary` and no `virtual:pwa-register` import anywhere in `src`; `LEVEL_SCALE = {1:0.65, 2:1, 3:1.3}` in `src/data/weights.ts`; `orientation: 'portrait'` and no `base` in `vite.config.ts`; 71 files in `public/photos`; dependencies are exactly dexie, react, react-dom, zustand plus the dev list in the owner's rule.

Hours are rough, for one developer working with the assistant, including tests.

---

## 1. Executive summary

- Rep Coach is a strong workout runner: timestamp timer, seeded generator that survived 5,500+ random runs, no network calls, tap targets all 44 px or more, offline works. It is not yet safe, trustworthy or pleasant enough to hand to a second person, and it has never run on a real phone.
- Verdict: good engine, thin product. No memory of what you lifted, no "why", no brand, a timer too small to read from 2 m, and several ways it can hurt or lose things.
- Matters most, in order:
  1. **Safety and data trust (R-0 group):** beginners get swings and stacked deadlifts as a finisher, one "Too easy" tap raises every weight by about 54%, no disclaimer, a bad saved record blanks the app permanently, and there is no backup.
  2. **The player on a real phone:** the countdown ring is covered by the controls on 320-375 px phones, large text and landscape; sound can be muted by the iPhone silent switch or die after a call without any sign.
  3. **Shipping it:** sub-path hosting gives a blank page, and there is no update UI, so fixes may never reach the phone.
  4. **Looks:** one lime for everything, system font, two clashing illustration styles, nine player states that look like two, no finish celebration.
  5. **Depth:** log weights per move, show the "why" text that already exists in the data, weekly consistency instead of a daily streak, suggested-today.

---

## 2. De-duplicated master backlog

Size: S = under 3 h, M = 3-10 h, L = over 10 h. Risk is the risk of doing it (regressions, unknowns). IDs R1 to R50.

### Theme A: Safety and trust

| ID | Title | Source | User-visible outcome | Size | Risk | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | Error boundary and saved-workout validation | E2, E14 | A corrupt or old saved workout can never blank the app; fallback offers "Reset saved workout" and "Reload". `Saved` gets `version: 1`, shape checks, `savedAt <= now`. Same guard for `settings.last`. | S (3 h) | Low | none |
| R2 | Resume or discard dialog, shorter window | M15, P21 | Reopening after hours shows "Resume or Discard" with age; window 12 h to 3 h; discard does not log a session. | S (2 h) | Low | R1 |
| R3 | Beginner safety pass on data | C1, C4-C8, C10, C11, C14, C16, tables H | Level reassignments (swings, hang clean, TGU, high pull, burpee, monkey row, chair dip, sit-up-to-press, hollow hold), cue fixes (eye level, skull crusher, upright row, C-sit), hex-dumbbell cue, per-move kg corrections. Pure data edits in `exercises.json`, `weights.ts`, `reps.ts`. | M (5 h) | Low-Med: tests in `exercises.test.ts` and sampling counts will move | none |
| R4 | Generator safety rules: spine budget and finisher rule | C1, C2, C23 | No ballistic finisher after 2+ hinge moves; no more than 40% spine-loaded moves; no two heavy hinges adjacent; overhead budget; supported rows preferred at level 1. Needs `spine: 0\|1\|2` field. | M (8 h) | Med (pool exhaustion at level 1; needs R5 content) | R3, R5 |
| R5 | Level 1 content depth | C25, C1 fix 3, F gaps | 6+ beginner conditioning moves, +5 chest, +5 core (planks, bird dog, dead bug), hip-hinge learner move. Fixes 58-78% repeat rate at level 1. Moves need cues written by the assistant, flagged as agent judgement per CLAUDE.md. | M-L (8 h) | Med: content quality unverified by a coach | none |
| R6 | First-run card: disclaimer, level and weight feel | C9, C3, C13, P8 (part), P12 | One skippable screen: medical line, "New to lifting / Some experience / Train regularly" (sets level 1/2/2), "Light / Medium / Heavy" weight feel (scale 0.7/1/1.25), dumbbell sizes. Replaces the dumbbell card shown after session 1. Default level 1 if skipped for the first 2 sessions. | M (6 h) | Med: owner has existing settings; must not reset them | R1 |
| R7 | Weight jump fix | C12, C27, P5, E9 | One "Too easy" no longer moves weights 54%. `LEVEL_SCALE` to 0.75/1/1.15; level-up needs 2 "easy" in a row; "hard" acts at once; Done screen says what changes next time with Undo; `workAdjust` clamped (+10 s cap, then add a round or cut rest). Weight stops being tied to level for moves with a stored weight. | M (6 h) | Med: touches progression semantics | none |
| R8 | Injury and limitation toggles | C9, P9, A28 | Settings "Looking after": knees, lower back, shoulders, wrists, filter moves by tag; optional "sore today" chip. Needs `stresses` tag on 128 moves. | L (12 h) | Med: tagging quality | R3 |
| R9 | Backup export and import | M7, E8, P13, A22 | Settings: Export (JSON file or share), Import (validated, merge), "last backup" nudge after 10 sessions; `persist()` requested after first finished workout, not on load; Dexie `version(2)` scaffold with no-op upgrade. | M (6 h) | Low-Med: import validation | R1 |
| R10 | Delete a session, erase data | A22 | Delete with 6 s undo; "Erase all data" with confirm. | S (3 h) | Low | R9 |
| R11 | Retime keeps swaps and tells the truth | E5 | Changing timing no longer silently drops swapped moves; one-line notice if moves refreshed; swaps list cleaned. | M (5 h) | Med | none |
| R12 | Real total on custom timing | E11 | Workout header shows actual length when timing is edited ("44 min, not 60"). | S (2 h) | Low | none |
| R13 | Clock edge cases | E13 | `elapsed` clamped at 0; test for forward clock jump. | S (1 h) | Low | none |

### Theme B: Mobile reality

| ID | Title | Source | User-visible outcome | Size | Risk | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| R14 | Player layout rebuild (fixed viewport) | M1, M16, V3, V25, A17, M5 (part) | `h-dvh` grid, no page scroll; ring sized by `min(72vw, 38dvh)`, digits large, controls never overlap content; compact Next-up (thumbnail, name, kg), one rotating cue; works at 320x568, 360x640, 375x667, 150% text. | L (12 h) | Med: biggest UI change | none |
| R15 | Safe areas and sheets | M4, M5, E18, A14 | Remove body padding; footers use `max(env(safe-area-inset-bottom), .75rem)`; sheets get `max-h-[90dvh] overflow-y-auto`, sticky header, bottom Close; every screen stops scrolling by 99 px. | S-M (4 h) | Low | none |
| R16 | Modal sheets and focus management | A1, A2, A8 | Sheets are real dialogs (focus in, trap, Escape, restore, inert background); document title and h1 focus on screen change; `main` landmark in Player. | M (6 h) | Low | R15 |
| R17 | Landscape: unlock and design | M6, A16, E17 | Remove portrait lock; landscape player (timer left, move and cues right, controls bottom-right) via `landscape:` variant. | M (6 h) | Med | R14 |
| R18 | Audio robustness (iOS) | M2, M3, E4, M20 | Silent `<audio>` / `navigator.audioSession='playback'` unlocked from Go tap; `onstatechange` shows "Sound is off, tap to turn on" chip; "Test beep" and "Test voice" in Settings; voice `speak` delayed after `cancel`. | M (6 h) | High: cannot be verified without a real iPhone | real phone |
| R19 | Transition cues that work on mute | M13, A18, A20, V19 | 150 ms full-screen flash and big "GO/REST/SWITCH" word at each transition, last-3-second digit pulse, distinct vibration patterns, toggle in Settings. | M (5 h) | Low | R14 |
| R20 | Interruptions: away handling | M10, M14, E13 | Pause when hidden over about 5 s, "Welcome back, tap Resume"; time away not counted as done; "Back" renamed "Restart"; undo-skip toast. | S-M (4 h) | Low-Med | none |
| R21 | Wake lock fixes | M9, E12, A32 | Handle `release` event and re-request; release on pause; warning shown up front if unsupported, with exact Settings path text. | S (2 h) | Low (device-dependent) | real phone |
| R22 | Back button and history | M11, E6, A15 | One history entry per screen and sheet, `popstate` handled centrally; player entry removed on end. | M (5 h) | Med: easy to loop | none |
| R23 | Hosting, base path, deploy | M8, E1, E17, M19 | Chosen host; `base` from env; `%BASE_URL%` in `index.html`; manifest `id`; `mobile-web-app-capable`; CI workflow (test, build, deploy). | S-M (4 h) | Low (decision R-D4) | decision D4 |
| R24 | Update UI | M12, E3, M18 | `registerSW` (from vite-plugin-pwa, no new dependency); "Update ready" chip on Home and Done only; version in Settings; "Ready offline" line. | S (3 h) | Low | R23 |
| R25 | Photo and asset weight | E10, V1 (part), M18 | If photos stay: resized 480 px WebP, runtime cache not precache, width/height, decode async. | S-M (4 h) | Low | decision D1 |
| R26 | Home fits small phones | M17, V11 (part) | Reduce streak card and tile heights; History/Settings into header or tab bar so nothing needs scrolling at 375x667. | S (2 h) | Low | R30 |
| R27 | Render cost | E7, M21 | CSS keyframes for photo toggle; no per-frame React state for demos; store selectors; stop 200 ms tick while paused; save workout once, clock each second. | M (6 h) | Med | none |

### Theme C: Look and feel

| ID | Title | Source | User-visible outcome | Size | Risk | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| R28 | Design tokens and colour roles | V8, V12, V17, V26, A10 | Tokens as CSS variables in `index.css`: surfaces 1-3, text 1-3, radii 16/24/32, spacing, one primary per screen; selected = tint plus check, not the glowing gradient; contrast fixes (weekday letters, switch track). | M (6 h) | Low-Med | none |
| R29 | Type and wordmark | V5, V6 | Display face for numerals and titles; wordmark; new icon; static splash in `index.html` instead of `return null`. | M (5 h) | Needs dependency approval for font file (see D8) | D8 |
| R30 | Home redesign | V11, V14, P3, P6 | Hero card (Repeat or Suggested), streak strip, focus grid with unified body-zone glyphs, tab bar. | L (12 h) | Med | R28, R42 |
| R31 | State colours and player chrome | V4, V13, V24, V10, A12 | Nine player states each with colour, icon and wash; finisher in Ember; round Pause with smaller Prev/Next; neutral tier chip with load glyph; progress bar with in-segment fill. | M (8 h) | Low | R14, R28 |
| R32 | Finish celebration | V7, V22, P14, A (copy) | Ring closes, check, short confetti drawn on canvas, "Workout complete", haptic pattern, milestone line ("Session 12"). Rating card below stats, not over them. | M (6 h) | Low | R28 |
| R33 | Motion system | V18, A13 | Screen cross-fade (View Transitions where available), sheet exit and drag to dismiss, digit pulse, ring seam fix; full reduced-motion handling (`useReducedMotion`, static start/finish frames, Settings override). | M (7 h) | Low | R28 |
| R34 | Demo media decision and unification | V1, V2, V9, A5, A27, E10 | Per decision D1: either one consistent illustrated set, or photos in one treated frame side by side. Contact-sheet audit of all 128 figures at 3 sizes and hand-fix of worst poses (dips, holds, burpee, supine/prone, one-sided). | L (16-25 h) | High: subjective, long | D1 |
| R35 | Settings regroup | V20, A9, A24 (part) | Cards: Training, Feedback, Equipment, Timing; true segmented control; unit suffixes; per-switch description. Fixes "Intermediate" clipping. | S-M (4 h) | Low | R28 |
| R36 | Copy and jargon pass | A24, A30, V21, V15, P12 | Copy table from accessibility review applied (bundles/giant sets gone, "Restart", error messages with cause and action, "Ready when you are", sentence-case prompts). | S (3 h) | Low | none |
| R37 | Accessibility names and live status | A3, A4, A5, A6, A7, A11, A21 | Hidden `role=status` announcing step changes; art out of button names; calendar cells with text; tier read as "14 kg, heavy"; error banner as `div role=alert`; End confirm 6 s and announced. | M (6 h) | Low | none |
| R38 | Empty and loading states | V16 | Branded empty History, "Start your streak today", aspect boxes for demo media. | S (2 h) | Low | R28 |

### Theme D: Depth

| ID | Title | Source | User-visible outcome | Size | Risk | Depends on |
| --- | --- | --- | --- | --- | --- | --- |
| R39 | Per-move weight log and "last time" | P1, C29, P2 (part) | Snapshot each move's kg at completion into the session record (schema version 2 with migration); "Last time: 10 kg" on preview, player and Next-up; total volume and "new best" chip on Done. | M-L (10 h) | Med: schema change, must migrate | R9 (backup first), R1 |
| R40 | "Why" panels | P4 | Show `value` and `secondary` in expanded rows and Next-up; one plan sentence on Your workout ("Back-led, heavy pulls first..."). Data already exists. | S (3 h) | Low | none |
| R41 | History detail and balance strip | P2 | Tap a session to see moves and weights; last-14-days area balance strip. | M (6 h) | Low | R39 |
| R42 | Suggested today and fixed Repeat | P3, P20 | Card from least-recently-trained area and usual length; Home to player in 2 taps; Repeat keyed to last completed session; "Same again" label. | M (6 h) | Low | R41 optional |
| R43 | Weekly consistency instead of daily streak | P6, C28, A25 | "3 of 4 this week" and "weeks in a row" with one free skip per month; zero state "Ready when you are"; rest-day recency hint. | M (6 h) | Low | decision D3 |
| R44 | Welcome-back and deload offer | P10, C28 | After 10+ days away: lighter first session. After about 5 weeks or 3 "hard" ratings: offer a deload (70% weights, one fewer round). | M (6 h) | Med | R7, R43 |
| R45 | Voice coach v2 | P15, A19, M20 | Setting: Off / Next move / Full. Full: warm-up start, work with one rotating cue, halfway, 10 s, 3-2-1, switch sides, rest with next move and kg, tier-change call-out, done. Fixes the warm-up bug where voice says "Next: Floor press" at warm-up start. `lang` set, spoken-name field for awkward names. | M-L (10 h) | Med: iOS speech timing, needs real phone | R18 |
| R46 | Area-matched warm-up and cool-down | C17, C18, P15 (3) | Warm-up and cool-down chosen by area trained, 4-6 stretches, 20 s+ per side, slow-breathing step; 15 min cool-down 90 s. | M (8 h) | Low-Med | none |
| R47 | Antagonist supersets and switch-sides gap | C19, C21 | 15 min supersets pair push with pull; 4 s reposition step for one-sided moves. | M (6 h) | Med: generator tests move | none |
| R48 | Equipment tri-state and presets | C20, P8, P11 | None / chair / adjustable bench; snap to owned pairs; "One dumbbell" and "No equipment" presets. | L (12 h) | Med | R6 |
| R49 | Programme mode (anchor lifts, 4-week block) | P7, C28 | Optional; keep random as default. Phase 1 "Keep my staples" only. | L (15 h+) | High: product question | D6 |
| R50 | Ratings as RPE words, per-move "felt easy" | C30, C12 (3), P5 (3) | Rating copy "Could do a lot more / A little more / Maxed out"; per-move progression suggestion. | M (6 h) | Med | R39 |

Folded in, not separate items: C15 (unilateral weight note, add to R3), C22 (finisher 30/30 at levels 1-2, add to R4), C24 (accepted), C26 (pattern tag clean-up, add to R3), C31 (water prompt, add to R46), E15 (test timeouts and CI, add to R23), E16 (audit, watch only), E19 (document), A26 (units and locale, add to R35, S), P16/P17/P19 (see section 6).

### Conflicts resolved

| Conflict | Reports | My call |
| --- | --- | --- |
| Streak design: weekly (product P6, accessibility A25) vs daily encourages overtraining (coach C28) | P6, A25, C28 | All three agree the daily streak is wrong. Go weekly consistency with a user-set target (default 3) and rest days counted as safe. Keep the day dots as display only, no loss framing. |
| Photos vs one drawing style vs licence | V1 (drop or unify), E10 (shrink, licence), A27 (representation), P23 (guidance depth) | The licence doubt in `SOURCE.txt` is a blocker for any sharing; representation and style clash are secondary. Call: do not delete photos yet, but gate them behind the owner decision (D1). Until decided: keep for the owner's own use, unify the frame (R25/R34 cheap path), never publish publicly with them. Recommendation: all-drawing for the player and tiles; photos allowed only in an expanded "Form guide" if licence is cleared. |
| Portrait lock: keep (manifest) vs unlock (M6, A16) | M6, A16, E17 | Unlock. iOS ignores the lock anyway, so the app already rotates there and has no landscape layout; lock only fakes safety on Android. Do R17 after R14; interim, rotate overlay is not needed once layout works. |
| "Back" button: rename (M14, A23) vs real previous | M14, A23 | Rename to "Restart" now (S). A true Previous-move control is not needed; restart plus undo-skip toast covers it. |
| Level change: decouple weight from level (C12) vs make the rating explain itself (P5) | C12, P5 | Both, in order: R7 first (hysteresis, scale 0.75/1/1.15, clear consequence text). Full per-move progression waits for R39 and R50. |
| "Too easy" semantics: per-body-part rating (P5) vs per-move (C12) | P5, C12 | Per-move is the right grain but needs logged data. Interim: global level with 2-in-a-row. Later per-move via R39. |
| Where to put equipment/level onboarding: after session 1 (current PRD) vs first launch (P8, C3, C9) | PRD, P8, C3 | First launch, one skippable screen (R6). "No onboarding" in the PRD was about taps; safe defaults are worth 10 seconds. |
| Moving Settings/History: tab bar (V11) vs header icons (M17) | V11, M17 | Tab bar as in the V11 Home redesign (Train, History, Settings), 64 px plus safe area; it solves Home height and one-handed reach. |
| Chip colours: keep traffic-light (current) vs neutral glyph (V10) | V10, A11 | Neutral chip with load glyph and "heavy/medium/light" in the accessible name. Frees colour for player states. |
| Heavy dependency suggestions: Archivo font, confetti, View Transitions, Lucide icons | V5, V23, V7 | Font file is a static asset in `public/fonts` (not an npm package) but still a new asset: ask (D8). Confetti: hand-written canvas, zero deps. Icons: keep hand-drawn paths, fix the flame; no Lucide. View Transitions: native browser API, no dependency. |

---

## 3. Themes and release sequence

Total estimate: R0 about 40 h, R1 about 45 h, R2 about 55-70 h, R3 about 75 h plus content work. Release 0 and the safe pieces of Release 1 can be done in about two focused weeks of pairing.

### Release 0: Safety and trust

Goal: nothing in the app can hurt the user, lose their data or blank the screen; a first-time user is warned and started at a sensible level.

Items: R1, R2, R3, R4 (rules part, with R5 enough beginner moves to satisfy them), R5, R6, R7, R9, R10, R11 (notice only), R12, R13, R36 (error copy part).
Estimate: about 40 h.

Acceptance criteria:
- With `rep-coach-active` set to `{"workout":{"steps":[]},"savedAt":<now>}`, `{}`, a future `savedAt`, or an old `version`, the app opens to Home with no crash; an `App` smoke test proves it.
- Sampling 200 level-1 sessions per tile at 45 and 60 min: no `dumbbell-swing`, `skier-swing`, hang clean or TGU appears; no sampled session has 2+ hinge moves followed by a ballistic move; spine-loaded moves at most 40% of main work; level 1 chest 30 min overlap with last session below 40%.
- "Too easy" once leaves level and suggested weights unchanged; twice in a row raises level; maximum one dumbbell step change per move per session; `workAdjust + defaultWork` never exceeds limits (unit test).
- First run shows the disclaimer once; level and weight feel are set; an existing user with saved settings sees none of it and loses no settings.
- Export produces a JSON file; Import into a cleared browser restores sessions, settings and weights; invalid files are rejected with a message.
- A retime that keeps block count keeps swaps.

How we verify: unit tests (saved validation, `workAdjust` bound, level rule, retime keeps swaps, backup round trip, generator property test promoted from the reviewers' sampling with fixed seeds); App smoke test with a corrupt record; manual run of first-run flow in emulation. Needs a real phone: none, except checking the export file saves on iOS Safari.

### Release 1: Mobile reality

Goal: the app works on the owner's actual phone, hands-free, at 2 m, in a real room.

Items: R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27 (the cheap parts), R37.
Estimate: about 50 h. R18 and R21 are exploratory until tested on the phone.

Acceptance criteria:
- No page scroll in the player; at 320x568, 360x640, 375x667, 390x844, 150% text and 844x390 landscape, the ring and digits are fully visible and not covered; digits at least 110 px tall on 375 wide.
- No screen scrolls on a phone with 47/34 px safe areas unless it has content to scroll; End workout and Go are outside the 34 px home indicator band.
- Sheets scroll and close at 320x568 and in landscape.
- If audio is interrupted or suspended, a visible chip appears within 1 s and tapping it restores sound; "Test beep" works; with the iPhone ringer off, beeps still sound (needs phone).
- Leaving the app for 30 s pauses; the done count does not include time away.
- Hosted at the chosen URL (HTTPS), installs, opens offline, new build shows "Update ready" within one launch; sub-path build works.
- Android Back closes a sheet, then goes Home, then exits.

How we verify: emulation (Chromium with safe-area override, as the mobile reviewer did) for layout; Vitest for hooks; Lighthouse PWA check on the hosted URL; real-device checklist for audio, silent switch, wake lock, call interruption, 60 min session, lock screen. We cannot close R18 and R21 without the owner's phone.

### Release 2: Looks and feel

Goal: it looks and feels like a product someone chose to build, not a prototype.

Items: R28, R29, R30, R31, R32, R33, R34, R35, R38, R26 (finalise), R25 (final).
Estimate: about 55-70 h; R34 dominates and depends on D1.

Acceptance criteria:
- One accent role per screen; selected states use tint plus check; no screen reuses the Go gradient for selection.
- Nine player states each distinguishable by colour, icon and word, checked in greyscale; finisher visually distinct.
- Fonts load offline; no blank first frame (splash present); icon and wordmark in place.
- Done screen plays the ring-close and confetti once, respects reduced motion, plays a haptic where supported.
- Demo media is consistent in frame, radius and background on every move; the 10 worst figures reviewed on a contact sheet at 96 px, 22dvh and 224 px.
- All contrast pairs in the accessibility table pass (weekday letters, switch track).

How we verify: screenshot set at 360x640, 375x812 and landscape for every state; contrast script; owner review of the contact sheet; reduced-motion emulation. Needs real phone for glanceability from 2 m (owner judgement, not testable by us).

### Release 3: Depth

Goal: the app remembers, explains and adapts.

Items: R39, R40, R41, R42, R43, R44, R45, R46, R47, R48, R50; R8 (injury toggles, may move earlier if the owner has a sore joint); R49 only if D6 says yes.
Estimate: about 75 h for the core (R39-R47), plus R48 and R8 about 24 h.

Acceptance criteria:
- Each finished session stores kg per move; "Last time" shows in preview and player; Done shows volume and any new best; an old (v1) database upgrades without loss (tested against a fixture).
- Home shows a suggestion based on last-trained areas and usual length; one tap starts.
- Headline consistency measure is weekly; a rest day never shows a failure number.
- "Why" text appears for all 128 moves (data check test: no empty `value`).
- Voice "Full" speaks the lines in R45 in order; warm-up start no longer says "Next: Floor press".
- A lower-body session ends with at least two lower-body stretches of 20 s per side or more.

How we verify: unit and migration tests, generator property tests, manual walkthrough on emulator; voice and audio on real phone.

---

## 4. Unknowns and assumptions

| Unknown | Why it matters | Cheapest way to resolve |
| --- | --- | --- |
| Does the iPhone ringer switch mute the beeps in a home-screen app, and does `audioSession`/silent `<audio>` fix it (M2, E4) | If beeps are silent the core promise fails | Host a one-page test (button plays beep, then the same with silent audio loop); owner tries with ringer on and off. 5 minutes. R18 ships "Test beep" in Settings for good. |
| Wake lock on the owner's iOS/Android version and in installed mode (M9, E12) | Screen sleeps mid-set | Same test page, owner holds a 3-minute timer. If it fails, decide on the NoSleep fallback (a new dependency or inline code; ask first). |
| Which phone does the owner use (iOS or Android)? | Decides vibration (Android only), audio route, install steps, safe-area priorities | Ask. One line. |
| Audio after a call, Siri or Spotify (M3) | Beeps may die silently | Owner test with a call mid-timer on hosted build after R18. |
| Who else will use it (PRD says personal) | Decides whether first-run onboarding, disclaimer wording, licence strictness and equipment model are worth the hours | Ask owner; if "partner/friends", treat D1 licence as release gate. |
| Photo licence (`SOURCE.txt` says uncertain, some show Bodybuilding.com logos) | Legal risk only if shared publicly | Owner decision D1; if kept, remove logo-bearing photos, or replace. Do not publish publicly until resolved. |
| Does the owner want a programme or randomness (PRD open question) | Decides R49 and how much to invest in anchor lifts | Ask; cheap test: 4 weeks with "Keep my staples" vs fully random after R39 exists. |
| Is the level model right: is "Too easy" a reliable signal (P assumption 4) | Progression quality | After R39, log level changes and weight changes for a month; check oscillation. |
| Are the suggested weights right for the owner and for lighter users (C13) | Safety and trust | First-run weight feel plus asking owner what his real working weights are for 5 moves; compare to `weights.ts`. |
| Quality of the 38 agent-written moves and all cues (CLAUDE.md says agent judgement) | Form advice could be wrong | Owner skim of cues in a table; ideally one pass by a qualified coach before any sharing. |
| WebKit-specific behaviours (safe areas in standalone, lock-screen freeze, tab discard) | Layout and resume bugs I cannot see in Chromium | Run the Release 1 device checklist on the real phone; optionally Playwright WebKit later (needs approval if it adds a dev dependency). |
| Does the saved workout restore correctly after a real iOS kill (M, unknowns) | Resume trust | Owner: start workout, force-quit app, reopen. |
| Hosted storage origin: data on `localhost` will not move to the hosted URL | Owner loses test history | Use Export/Import (R9) before switching origin; do R9 before hosting. |
| Performance on a mid-range phone (E7) | Battery and jank over 60 min | Chrome remote debugging session on the owner's phone; 10 min recording. Only act if frames drop. |
| Do 10 minute sessions unlock more training (P11) | Sizes a new length | Ask owner; cheap to add later; defer. |
| Real glanceability of digits from 2 m (V3, M13) | Core use | After R14, owner stands 2 m away and judges; adjust font size. |

---

## 5. Decisions needed from the owner

1. **Photos or all-drawing?** Recommendation: all-drawing in the player, tiles and rows; photos only in an optional "Form guide" and only if the licence is cleared. Meanwhile keep photos for private use and do not publish. This also decides about 15-25 h of R34.
2. **Where do you host?** Recommendation: Cloudflare Pages or Netlify at a root domain (no base-path problem, HTTPS, free). If you prefer GitHub Pages under `RPN-UK/Workout`, we set `base: '/Workout/'` and test install and offline there. Either way the repo is private or public? (public repo with photos reinforces D1).
3. **Streak: weekly or daily?** Recommendation: weekly consistency, target 3 sessions (editable), rest days safe, one free skip a month. Day dots stay as display only.
4. **Level jump rule:** Recommendation: 2 "Too easy" in a row to level up, "Too hard" acts at once, one dumbbell step per move per session, scale 0.75/1/1.15. Later, per-move progression once logging exists.
5. **First-run screen:** Recommendation: yes, one skippable screen (disclaimer, experience, weight feel, dumbbell sizes) before the first workout; existing settings untouched. Confirm the owner wants the disclaimer wording as proposed in C9.
6. **Programme mode:** Recommendation: not now. Keep random as default; add "Keep my staples" only after weight logging exists, then decide with a month of data.
7. **kg or lb default:** Recommendation: default kg for UK/EU locales via `navigator.language`, lb for US; owner is UK so no change for him, and a visible Settings switch remains.
8. **Dependency approvals (standing rule: ask first).** Needs approval: (a) a self-hosted font file in `public/fonts` (Archivo variable subset, about 70 KB; not an npm package; zero-dependency fallback is the system font stack with a heavier condensed weight, which looks generic). Everything else in this plan is zero-dependency: error boundary written by hand (React class component), confetti on canvas by hand, update UI via `virtual:pwa-register` from `vite-plugin-pwa` already installed, backup via `Blob` and `<input type=file>`, View Transitions native, icons stay hand-drawn. Possible later asks, only if the real-phone tests demand them: a NoSleep-style video wake-lock fallback (inline code preferred), ESLint (E15), jsdom or Testing Library for the App smoke test (otherwise write it with a minimal hand-made render check, or test the guard function only). Recommendation: approve the font file; defer the rest.
9. **Landscape:** Recommendation: unlock and support landscape (R17). Confirm you are happy to drop the manifest portrait lock.
10. **Medical and injury scope:** Recommendation: disclaimer and four joint toggles (knees, lower back, shoulders, wrists) in Release 3, no pregnancy-specific mode, no sex question. Confirm you want injury tagging (12 h) before or after the depth features; move it into Release 0 if you have an injury now.

---

## 6. What NOT to do

- No accounts, sync or backend yet. Backup/export covers the real risk.
- No Apple Health, Google Fit, .fit/.tcx export, Capacitor wrapper (P18, bigger bets). A PWA cannot reach HealthKit.
- No push notifications or reminders infrastructure. If wanted later, an "Add to calendar (.ics)" link is enough (P17).
- No leaderboards, XP bars, badges for their own sake, social feed or share cards (P14, P16). One quiet milestone line on Done is enough.
- No per-muscle fatigue model or full programme builder (P bigger bets) before weight logging has a month of data.
- No filming or commissioning 128 videos (V2, P23). Fix the worst 10-15 figures and write "common mistake" lines for the 40 most used moves later.
- No restyling all 128 stick figures into a new art style before D1 and the figure audit; most reward comes from fixing the 15 worst poses.
- No tempo-click metronome, music integration, or hands-free voice control (P19).
- No Lighthouse score chasing, CSP meta, `apple-touch-startup-image` set for every iPhone size (M19, E17): a branded static splash is enough.
- No ESLint, Prettier, README polish or `npm audit --force` (E15, E16) until real work is done; the 4 moderate advisories are build-only.
- No 10 min "Snack" length (P11) until the owner says 15 min is too long.
- No second language, locale framework, or lb plate tables beyond fixing default units (A26).
- No deep rewrite of the engine: it passed 5,500 random runs. Add rules; do not replace it.

---

## 7. First 10 things to build next

1. R1 error boundary plus `Saved` version and validation, App smoke test with corrupt record: `src/App.tsx`, new `src/components/ErrorBoundary.tsx`, `src/player/saved.ts`, `src/store/useApp.ts`, `src/db/db.ts` (settings `last` guard), tests.
2. R9 backup Export and Import, `persist()` after first finished workout, Dexie `version(2)` scaffold: `src/db/db.ts`, new `src/db/backup.ts`, `src/screens/Settings.tsx`, tests (do this before hosting so test data can move).
3. R3 plus R5 safety data pass and beginner moves: `src/data/exercises.json`, `src/data/weights.ts`, `src/data/reps.ts`, `src/data/equipment.ts`, `src/engine/*.test.ts`, `src/data/exercises.test.ts`.
4. R4 generator rules (spine field, finisher rule, overhead budget, finisher 30/30 at levels 1-2): `src/engine/generate.ts`, `src/engine/mix.ts`, `src/data/types.ts`, new property test.
5. R7 weight jump fix and `workAdjust` clamp: `src/data/weights.ts`, `src/engine/level.ts`, `src/store/useApp.ts`, `src/screens/Done.tsx`, tests.
6. R6 first-run card (disclaimer, experience, weight feel, dumbbell sizes): new `src/screens/FirstRun.tsx`, `src/components/DumbbellFields.tsx`, `src/db/db.ts`, `src/App.tsx`.
7. R23 plus R24 hosting config and update UI: `vite.config.ts`, `index.html`, `src/main.tsx`, `src/screens/Home.tsx` and `Settings.tsx` (version line), `.github/workflows/` or host config; needs decision D2.
8. R15 safe areas and sheets, then R14 player layout rebuild: `src/index.css`, `src/components/ui.tsx`, `src/player/Player.tsx`, `src/player/Ring.tsx`, `src/player/Controls.tsx`, `src/player/NextUp.tsx`, `src/player/Progress.tsx`.
9. R18 audio robustness and Test beep, with R20 away handling and R21 wake lock, then put the build on the owner's phone: `src/player/audio.ts`, `src/player/usePlayer.ts`, `src/player/useWakeLock.ts`, `src/screens/Settings.tsx`.
10. R28 plus R31 design tokens and player state colours, then R32 finish celebration: `src/index.css`, `src/components/ui.tsx`, `src/components/TierChip.tsx`, `src/player/Player.tsx`, `src/player/Ring.tsx`, `src/screens/Done.tsx`.

Items R39 (weight log) and R40 ("why" panels) are next in line after these; R40 is only S effort and can be slipped in anywhere as a quick win.
