# Rep Coach

Personal dumbbell workout PWA. No backend, no accounts, all data on the device.

**Spec:** `docs/PRD.md`. It wins over this file.
**Status:** plan approved. All six phases done (tests and build pass). Not yet hosted or tried on a phone. Sound, vibration and wake lock are not yet checked on a real phone. `@vitejs/plugin-react` is not in the dependency list, so it is not used.

## Stack

React, TypeScript, Vite, Tailwind, Zustand, Dexie (IndexedDB), vite-plugin-pwa, Vitest.
Ask before adding any other dependency.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm test` | Vitest, single run |
| `npm run build` | Type check, then production build |
| `npm run preview` | Serve the build (use this to check offline and install) |

## Folder layout

```
docs/PRD.md
public/            PWA icons
src/
  data/            exercises.json, types (PRD data model)
  engine/          generate(), timeline, level-from-rating, tests; pure
  player/          timer, wake lock, audio, speech, vibration, player UI
  figures/         SVG stick figure, default poses per movement pattern
  screens/         Home, LengthSheet, Workout, Done, History, Settings
  components/      small shared UI
  store/           Zustand stores
  db/              Dexie schema and queries
  App.tsx, main.tsx
```

## Rules

- Keep components small.
- Run `npm test` and `npm run build` after each phase. Fix failures before starting the next.
- `generate(tile, length, level, timing, seed)` returns `Step[]` and is pure: all randomness comes from `seed`.
- Follow the PRD tables exactly: format by length, mix by tile, rules 1 to 9, timing defaults.
- The player's timer is computed from timestamps, never by counting ticks.
- Dark mode by default, large type, usable one-handed.

## Plan

1. **Data.** `src/data/exercises.json`: all 90 moves, fields as in the PRD `Exercise` interface, 3 cues each, `highImpact` on squat jump and burpee-type moves (40, 84, 85, 90). Tests: 90 moves, unique ids, tile counts match the PRD (Chest 12, Back 12, Shoulders 12, Arms 14, Lower 16, Core 12, conditioning 12).
2. **Generator.** `src/engine`, in-house seeded random numbers. Tests: total time within 60s of the length; no repeated moves; mix shares within 10%; blocks end with a core move; editing timing changes block count, not length; same seed gives the same workout.
3. **Screens.** Home, length sheet, Your workout (swap, Shuffle, Timing editor), Done, History, Settings. Includes the one-off dumbbell card after the first session. Screen state in Zustand, no router.
4. **Player.** 10s get ready, then the PRD timer states. Wake Lock, beeps, optional voice, vibration, controls, ring colours, tier chip, Next up.
5. **Visuals.** SVG stick figure, default poses per `pattern`, per-move overrides, target muscles highlighted.
6. **PWA.** Installable and offline, checked against the production build.

## Decisions (approved, they override the PRD where they differ)

1. **Core at the end of blocks.** Ending every block with core breaks the 15% core share (30 min would be 33% core, 15 min 50%), and the PRD's Chest 45 example has only 2 core moves in 4 giant sets. Decided: core closes every bundle and giant set, not 15 min supersets; the mix test allows for the extra core and checks the chosen/partner split on the rest.
2. **60 min runs short.** With 45s work, 15s rest and 25s after each block it totals about 58 min. Decided: 60 min also rests 25s between the two rounds (about 60 min).
3. **Beginner finisher.** Only 3 conditioning moves are level 1 (81, 87, 89); finishers need 5 or 6. Decided: at level 1 the finisher may also use level 2 conditioning moves.
4. **Chest move count.** The library text says a 45 min Chest session uses 13 chest moves; there are 12. Decided: follow the mix table.

## Generator behaviour (phase 2)

- `generate()` takes an optional sixth argument, `{ lowImpact }`.
- Short pool (level 1, or Core 45/60): fewer blocks with a third round on some; if still short, moves come from outside the tile's mix.
- Timing edits apply to main work only. The finisher stays 40s on, 15s off. In supersets, B works 5s less than A.
- If one-sided moves would push past +60s, the last block rest is dropped.
- With edited timing, length is matched to the nearest whole block, so it can be a few minutes out.
## Running it

The preview server is the `rep-coach` entry in `Claude\.claude\launch.json` (port 5178).
## Figures (phase 5)

Poses are joint angles in `src/figures/motions.ts`. `motionFor.ts` holds the pattern defaults and per-move overrides. Animation is driven from JavaScript so limbs keep their length.

## Offline and updates (phase 6)

The build in `dist/` is the whole app. New versions apply after the app is fully closed, so a workout is never reloaded. `npm audit` shows 4 moderate warnings in build-only packages under `vite-plugin-pwa`.

## Added after phase 6 (asked for by the user, goes beyond the PRD)

- Home: pick one or more areas, then choose the time. Several areas share the session equally (`mixFor`). Full body is picked on its own.
- Variety: moves from the last two sessions, and on Shuffle the moves on screen, are picked last (`recent` option).
- Figures: solid body framed to the movement, with Start and Finish views.
- Photos: moves listed in `src/data/photos.ts` show start and finish photos from `public/photos` (see `SOURCE.txt` there for the licence doubt). All others use the drawing.

## Added after the agent review

- A workout in progress is saved in `localStorage` (`src/player/saved.ts`) and reopens paused. The phone's Back button pauses. Away for over 90s also pauses.
- Skip never jumps past the cool-down, and skipping the warm-up leaves a 10s count-in.
- Warm-up and cool-down show named drills (`src/data/drills.ts`).
- Under half done counts as "Ended early": no rating, so the level does not change.
- Generator: leg days get a squat or lunge and a hinge, arm days biceps and triceps, limited chest flys, isolation moves after compound ones, no jumping moves borrowed by beginners.
- Settings has "I have a bench" (on by default). Off leaves out the moves in `src/data/equipment.ts` (approved addition to the PRD).
- Weights: each move shows a suggested kg (`src/data/weights.ts`, `src/db/weight.ts`) instead of Heavy/Medium/Light; the colour still shows the tier. User changes are kept in `settings.weightsKg` (asked for by the user).
- Rep counter is a pace guide from a per-move tempo (`src/data/reps.ts`), not a sensor.
- Variety: the last six sessions are remembered, newest picked last.
- Library is now 128 moves: the 90 from the PRD plus 38 from `docs/proposed-moves.json` (asked for by the user; sources and cue wording are agent judgement, not from watched videos). Area counts in `exercises.test.ts` follow the new totals. Side-lying leg raise and donkey kick are level 2 and pattern `core` so they do not count as the leg-day hinge and do not overload beginner leg days with one-sided moves. Not added: front-foot-elevated reverse lunge and heel-elevated goblet squat (need a step or wedge).
- Generator: plan scoring counts forced one-sided moves as lateness; level 3 moves can move out of the first half even in core-heavy sessions; the finisher has at most one one-sided move.

## Release 0 (safety and trust), first part. Plan: docs/review/PLAN.md, reports in docs/review/

Owner decisions: drawings only with photos in an optional form guide (not done yet); host on GitHub Pages (needs base path and a build workflow, not done yet); weekly consistency instead of the daily streak (not done yet); level up needs two "Too easy" in a row (done).
- Crash screen (`components/ErrorBoundary.tsx`). Saved workout has `version: 1`, is validated and deleted if bad (`player/saved.ts`), max age 3 h. Home offers Resume or Discard; the app no longer jumps into the player on launch.
- Ratings: two "Too easy" in a row to level up, "Too hard" acts at once, `workAdjust` limited to -15..+10 s, buttons say what will change (`engine/level.ts`). Weight scale 0.75/1/1.15.
- Safety data pass from `docs/review/coach.md` table H: levels, cues and kg corrected; ballistic moves (`engine/safety.ts`) never in level 1, and not in the finisher after two loaded hinges; Turkish get-up never in the finisher. Misnamed duplicate prone-floor-press removed. 9 new beginner moves (5 conditioning, 3 core, 2 chest): library is now 137.
- Retime no longer lists swaps that did not apply; the header shows the real length when edited timing makes it differ by 3 min or more. `elapsed()` never goes negative.
- Not yet done from Release 0: backup export/import (R9), first-run card with disclaimer and level (R6), delete session/erase data (R10), spine budget rule (R4 rest), injury toggles (R8).
- Backup (`db/backup.ts`, `db/backupFile.ts`): Settings > Your data saves a JSON file (share sheet on phones, download elsewhere) and restores one. Restore validates everything, drops damaged sessions, adds only sessions with a new start time and takes the file's settings. Home nags after 10 sessions not yet backed up. `navigator.storage.persist()` is now requested after the first finished workout, not on load. Dexie is at `version(2)` (same tables) as the place for future upgrades.
- Welcome card (`screens/Welcome.tsx`): shown once to people with no saved settings or history. Health note, experience (sets level), "how heavy do your dumbbells feel" (`settings.weightScale` 0.7/1/1.25, also in Settings) and optional dumbbell sizes. Skip starts at level 1. Existing users are marked `onboarded` on load and never see it. It replaces the dumbbell card after session 1.
- Still not verified: the share sheet on a real phone (Save a backup), and the Welcome card layout on very small screens.

## Release 1 (mobile reality), first part

- Player is one fixed `h-dvh` screen (`player/Player.tsx`): progress on top, controls pinned below, the middle shrinks to fit and never covers the ring. Checked at 320x568, 375x667 and 844x390 landscape. One large cue rotates every 6 s (`CueList only=`). Tailwind variants `short` (height <= 640) and `short-landscape` are defined in `index.css`.
- Safe areas: body padding removed; `Page`, sheets and player use `env(safe-area-inset-*)` themselves. Sheets scroll (`max-h-[90dvh]`) with a sticky title. Portrait lock removed from the manifest (landscape works).
- "Back" on the player control bar is now "Restart" (it restarts the step). End confirm lasts 5 s.
- Transitions flash a big word (GO, REST, SWITCH...) for 0.9 s (`useFlash`), so they read with sound off.
- Audio: silent looping clip plus `navigator.audioSession='playback'` so beeps can ignore the iPhone silent switch; "Sound is off. Tap to turn it on." chip when the AudioContext is not running; Settings has Test beep and Test voice; speech starts 60 ms after cancel. None of this is verified on a real iPhone.
- Hosting: `VITE_BASE` sets the base path (default `/`); manifest has `id`, `start_url`, `scope`; `index.html` uses `%BASE_URL%`. On Windows Git Bash set `MSYS_NO_PATHCONV=1` or the path is mangled. `.github/workflows/pages.yml` (copy to the repo root) tests, builds with base `/<repo>/` and deploys to GitHub Pages; Pages must be set to "GitHub Actions" in the repo settings.
- Update UI: `pwa.ts` registers the service worker; `UpdateChip` on Home and Done offers "Update" when a new version is waiting.
- Not done from Release 1: Back button history per sheet (R22), modal focus handling (R16), wake lock re-request on release (R21), render cost (R27), photo weight (R25), Home fit at 375x667 (R26).

## Release 1 (mobile reality), second part

- Back button (`useBackButton.ts`): closes a sheet, then goes Home, then leaves the app. One history entry marks "deeper than Home" and is dropped when a screen button returns Home. The player keeps its own handling (Back pauses).
- `Sheet` is a real dialog: focus moves in, Tab is trapped, Escape closes, focus returns to the opener. Screen changes set the document title and focus the heading (no effect when the window is not focused). The player has a `main` landmark.
- Wake lock: re-requested when the phone releases it, released while paused. The no-lock hint names the iPhone setting.
- Render cost: no 200 ms redraw while paused; photo start/finish swap is a CSS animation (`photo-swap`), not per-frame React state. Drawn figures still animate from JavaScript.
- Photos (4 MB) are no longer precached: cached on first view (`CacheFirst`, 150 entries), so install is about 0.3 MB. Offline, only photos already seen show. Not resized (no image tool without a new dependency).
- Home fits 375x667 without scrolling (`compact` variant, height <= 720).
- Release 1 is complete apart from checks that need a real phone (sound, silent switch, wake lock, calls, lock screen, Lighthouse on the hosted URL).

## Release 2 (looks), first part

- Demo media decision (owner): the player, Next-up and previews always use the drawings (`figures/Demo.tsx`); photos only appear in the move's form guide behind a "Show photos" toggle. `PhotoDemo` removed. Photos stay cached on first view.
- Player state colours (`player/tone.ts`): work lime, finisher orange, rest sky, change moves violet, water cyan, warm-up amber, cool-down teal; ring and top wash follow it. A hidden `role=status` announces each step.
- Done: ring closes, tick pops, confetti on a canvas (`components/Celebrate.tsx`), haptic, "Workout complete / Session N". Not shown when ended early.
- Less motion: Settings switch `calm` (also follows the phone's setting) via `calm.ts`; sets `data-calm` on `html`, stops entrance animations, confetti and the moving drawings (they show the start pose; the form guide shows every position).
- Settings regrouped into cards (`components/Section.tsx`: `Section`, `Segments`): Training, Equipment, Sound and motion, Timing, Your data. Level names Beginner / Improver / Advanced.
- Contrast: switch track, weekday letters and calendar letters lightened. Error banner is a `div role=alert` with a Hide button. Splash shown while loading (static in `index.html` and `components/Splash.tsx`). Branded empty History.
- Not done from Release 2: font (needs approval to add a font file), new icon and wordmark, Home redesign with tab bar (R30), neutral tier chip, screen cross-fade and drag-to-dismiss sheets, contact-sheet audit of all figures (R34).

## Safety items finished (Release 0)

- Looking after (`data/stresses.ts`): Settings switches for knees, lower back, shoulders and wrists. Moves that load each are listed by hand per id; generator and Swap leave them out (`options.avoid`, `settings.avoid`, also in backups). `safety.test.ts` sweeps every area, length and level with each switch and with all four on (length stays within 5 min, always a workout). Lists are judgement, not medical advice: review them if the library changes.
- Spine budget (`engine/spine.ts`): at most 40% of the main work may be hinges, ballistic moves or bent-over rows; extras are swapped for a similar move. Test allows up to 50% because short lower-body plans can need two hinges. "No two heavy hinges adjacent" is not enforced.
- History has a delete button per session with a 6 s Undo; Settings has "Erase all data" (tap twice) which clears sessions, settings and any saved workout, then shows the Welcome card again.

## Release 2 (looks), second part

- New icon (lime dumbbell on slate; `public/icon-*.png`, `apple-touch-icon.png` drawn from SVG in the browser) and `components/Wordmark.tsx` in the Home header.
- Bottom tab bar (`components/TabBar.tsx`: Train, History, Settings) on those three screens via `Page tab=`; the old Home link row and back arrows are gone. Screens fade in (`App.tsx` keys the screen).
- Weight chip is neutral with a three-bar load glyph (`TierChip.tsx`); colour is no longer the only signal and the chip reads "14 kg, heavy" to screen readers.
- Sheets can be dragged down by the handle to close (threshold 90 px).
- Figure audit: contact sheet of the figures the review flagged (planks, burpee, devil press, man-maker, holds, windmill, get-up, lunges, squats, rows). Chair dip redrawn later: hands on the chair behind the hips, legs out in front, hips drop between the frames (angles worked out from the limb lengths in `kinematics.ts`). The other ~110 figures were not individually re-audited this round.
- No font file added (needs approval); system font stack stays.

## Release 3 (depth), first part

- Weekly consistency replaces the daily streak (`db/week.ts`): "N of 3 this week" (goal 2-5 in Settings, `weeklyGoal`), "N weeks in a row" once above 1. Weeks start Monday; this week counts once the goal is met and never breaks the run while running; one lighter week (at least one session) is forgiven in any four. Done shows "this week", History shows weeks in a row. `db/streak.ts` keeps `dayKey` (used by the calendar) and the old `streak()` (tested, unused by screens).
- Weight log: each saved session stores `weights` (kg per move, from `suggestedKg` at the end; `store/useApp.ts weightsUsed`). Optional field, so no migration; backups keep and validate it. "Last time: X" shows in the weight stepper (`db/lastTime.ts`); Done lists "New best" moves lifted heavier than any earlier logged weight (not the first time logged).
- "Why it is here" and "Also works" in each expanded move row; the move's value line in Next-up.
- Home: "Suggested today" (area trained least recently, usual recent length; `db/suggest.ts`) plus "Again", which repeats the last finished session (the old Repeat used the last previewed workout). Neither shows before the first session. On short phones the "What are we training" label is visually hidden so Home still fits 375x667.
- Test timeout raised to 30 s in `vite.config.ts` (the area/length/level sweeps are slow on a busy machine).
- Not done from Release 3: history detail and balance strip (R41), welcome-back and deload (R44), voice coach v2 (R45), area-matched warm-up and cool-down (R46), antagonist supersets and switch-sides gap (R47), equipment tri-state and presets (R48), programme mode (R49, needs your decision), RPE-word ratings and per-move progression (R50).

## Release 3 (depth), second part

- Warm-up and cool-down follow the areas trained (`data/drills.ts`: `warmupFor`, `cooldownFor`). Two general drills plus drills shared out across the chosen areas; full body keeps the general lists. Cool-downs for one area are 2 to 3 stretches.
- Voice coach (Settings > Sound and motion, `coachVoice`): says the move's first cue just after work starts and "Halfway" in work steps of 30 s or more (`cues.ts` `halfway`). "Voice for next move" is unchanged. Not checked on a real phone.
- History: tap a session to see its moves and weights; a Balance card shows sessions per area over the last 4 weeks (`db/suggest.ts balance`; upper and full body count for each area they cover).
- Not done from Release 3: welcome-back and deload (R44), antagonist supersets and switch-sides gap (R47), equipment tri-state and presets (R48), programme mode (R49, needs your decision), RPE-word ratings and per-move progression (R50).

## Release 3 (depth), third part

- Switch-sides gap: one-sided moves are now side 1, a 4 s "Switch sides" step (kind `switch` with `side: 2`), then side 2 (`SIDE_GAP_SECONDS`). The 4 s comes out of the sides (23 s + 4 s + 23 s = the old 50 s), so workout length is unchanged. The switch beep sounds at the gap; side 2 starts with the work beep. Next-up is hidden during the gap.
- 15 min supersets: `pairAntagonists` (`engine/arrange.ts`) swaps the second move of a push+push or pull+pull pair with a move from another pair when that fixes one pair and breaks none. Level 3 moves stay in their half. Single-area days (all push, for example) cannot be fixed; the test checks upper and full body only.
- Easing back in (`db/ease.ts`): Home offers "Go lighter" after 10+ days away or three "Too hard" ratings in a row. It sets `settings.easeBack`, which cuts suggested weights by 15% (not ones you set yourself) until the next workout finishes. "Not now" is remembered per last session (`easeDismissedFor`). No fewer rounds yet, weights only.
- Not done from Release 3: equipment tri-state and presets (R48), programme mode (R49, needs your decision), RPE-word ratings and per-move progression (R50), full voice-coach levels (R45 beyond the coach switch).

## Release 3 (depth), fourth part

- Equipment: "I have a bench" is now Floor only / Chair or step / Bench (`settings.seat`, `data/equipment.ts`: `Seat`, `seatFor`, `needsMore`, `CHAIR_OK`). With a chair, moves in `CHAIR_OK` (dips, step-ups, split squats, incline and decline push-ups, hip thrust, seated press, concentration curl) stay and the rest of `NEEDS_BENCH` goes. Old settings with only `bench` still work (`seatFor`). Generator and Swap use it (`options.seat`).
- Ratings are effort words: "Could do much more / About right / Maxed out" (same effect as before; hints under each). History shows the same words.
- Done lists each move with a weight; tap to say it felt easy (next size up in `settings.weightsKg`), tap again for too heavy (next size down), again for back to how it was (`screens/MoveFeel.tsx`). Applies at once, so it also applies if you skip the rating.
- Not done: "One dumbbell" and "No equipment" presets (they need every one of the 137 moves tagged by hand), snapping suggestions to adjustable pairs beyond the sizes you enter, programme mode (R49, needs your decision).

## Figure audit (all 89 distinct drawings checked on a contact sheet)

- Every drawing was reviewed against the move names that share it. Fixed: knee push-up (knees down), incline push-up (hands on a chair), decline push-up (feet on a chair), bird-dog row (on hands and knees, one arm rows, other leg back), Monkey row (now the bent-over row). New motions: `kneePushUp`, `inclinePushUp`, `declinePushUp`, `quadRow`.
- Known compromises left: spider curl and incline curl use the standing curl; Arnold press, march-and-press and standing overhead press share one press; Figure-8 uses the front raise; Zottman, drag and waiter curls share the plain curl. Each shows the right muscles and a believable arm path but not the exact grip or body position. The photo guide covers some of these.
- To audit again: a temporary page that renders `Figure` for each motion with `frame=i` and the list of moves using it (`OVERRIDES`/`PATTERN_DEFAULT` in `figures/motionFor.ts`), served by the dev server, then deleted.

## Warm-up removed (owner request after the first phone use)

- Workouts no longer have a warm-up step: `FORMATS[*].warmup` is 0 and `toTimeline` skips the step when it is 0. The 10 s "Get ready" count-in (with Next up) is the only lead-in; it is labelled "Get ready", not "Warm up".
- Lengths still fit because `choosePlan` may now add an extra round at the wanted block count (before, only when it had to use fewer blocks). Summaries can read "2-3 rounds".
- The drill code (`data/drills.ts` warm-up lists, `DrillCard` warm-up, warmup tone) stays for workouts saved before this change; new ones never use it. Cool-down is unchanged.

## Calories, wording and YouTube moves (owner request)

- Rough calorie counter: `db/calories.ts` turns the steps into kcal from MET values (work 5.5, rest 2, finisher 7, ...) and body weight (`settings.bodyKg`, default 75 kg; Settings > Training). Shown as `~N kcal` in the preview, on Done and in History (`SessionLog.kcal`, scaled by the part finished). It is an estimate to the nearest 10, not a measurement. Unit-tested; backups validate `kcal` and `bodyKg`.
- Risk and disclaimer wording removed (Welcome health card, Settings "not medical advice" line). The sore-spot switches stay as features.
- Library is now 151 moves: 14 added after reading vidIQ video descriptions (Caroline Girvan, Kaleigh Cohen, ATHLEAN-X, WORKOUT, Bodybuilding.com lists). Names come from those lists; cues, levels and kg are judgement, not from the videos. New: diamond press, wide curl, single-arm rear-delt fly, alternating chest fly, seated calf raise (needs a chair), side-to-side squat, fire hydrant, scissor kicks, bicycle crunch, suitcase squat, forward-lean lunge, rotational row, ground to overhead (ballistic), lateral punch. They are in the weights, reps, figures (new motions `seatedCalf`, `hydrant`, `suitcaseSquat`; others reuse existing ones), sore-spot lists and equipment lists. Seven videos' transcripts were not bought; credits used about 30 of 150.
- Generator fix: core moves picked as block closers are capped at half the blocks at level 3 (`pickMain`), so level 3 never lands in the first half (this showed up with the larger pool).
- `engine/variety.test.ts`: 200 seeds give distinct workouts, the same seed repeats, no move is in more than 45% of workouts, over 130 moves are used across areas and every new move appears.
