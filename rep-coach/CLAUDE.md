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
