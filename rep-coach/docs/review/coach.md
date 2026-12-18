# Rep Coach: coach and physio review of training content and logic

Lens: strength and conditioning coach plus physiotherapist. Scope: `src/data/exercises.json` (128 moves), `weights.ts`, `db/weight.ts`, `reps.ts`, `drills.ts`, `equipment.ts`, `src/engine/*`.
Method: read all of it, then bundled the real `generate()` with esbuild and sampled it (scratchpad scripts, nothing in the project was touched). Samples: 100 seeds for each of 96 combinations of level, tile and length, plus 200 to 300 seed runs for the specific stacking checks. Numbers below are from those runs.
Caveat: I am reviewing as a coach would, from the data. Nothing here is medical advice and none of it was tested on a body or a phone.

Severity key: Safety (could hurt someone), High, Med, Low. Effort: S (data edit), M (small code), L (feature).

---

## A. Safety findings

### C1 (Safety) Beginners get ballistic hinges, always, at the end of leg day
- Evidence: Level 1 finisher is identical in 100% of 400 sampled 45 and 60 min sessions (any tile) for the same four moves: `dumbbell-swing`, `skier-swing`, `farmer-s-march`, `reverse-lunge-knee-drive`, plus 1 or 2 borrowed level 2 moves. Level 1 lower 45 min: 174 of 200 sessions have 2 or more deadlift-type moves (`dumbbell-deadlift`, `romanian-deadlift`, `single-leg-rdl`, `staggered-stance-rdl`, `rdl-row`) in the main work and then a swing finisher. Level 1 lower 60: 193 of 200.
- Why it matters: 40s of swings at a 2s tempo (22 reps, `reps.ts` line 3-4) done after 8 to 12 minutes of loaded hinging, by someone who has never been taught a hip snap, is the classic lower-back injury setup. The "borrowed" level 2 moves at level 1 also include `half-turkish-get-up` (24 of 200 level 1 45 min sessions) and `dumbbell-hang-power-clean` (27 of 200).
- Fix:
  1. `dumbbell-swing` and `skier-swing` become level 2. Tempo 2.5s, cap 12 kg.
  2. `dumbbell-hang-power-clean` level 3, `half-turkish-get-up` level 3 and excluded from the timed finisher pool entirely (it is a slow, skill move; 12s per rep, 2 reps per side).
  3. Add 6 or more genuinely beginner conditioning moves (see Content gaps) so level 1 has real finisher variety.
  4. Rule in `pick`/`arrange`: no ballistic move (swing, high pull, clean, snatch) in the finisher if 2 or more hinge or row-hinge moves are in the main work. Effort: M.

### C2 (Safety) Spinal fatigue stacking on back and lower days
- Evidence: Back 60 min level 2: 175 of 200 sessions have 6 or more bent-over or hinge-isometric moves (rows, reverse fly, `rdl-row`, kickback, renegade); average 10.3 spine-loaded moves per session; 57 of 300 sessions have 4 or more of any 5 consecutive moves spine-loaded. Finisher then adds `dumbbell-swing` or `deadlift-to-upright-row` after 3 or more spine-loaded moves in 295 of 300 back 60 sessions. Lower 45/60: deadlift next to RDL in 0.31 to 0.34 pairs per session, and `dumbbell-deadlift` then `romanian-deadlift` then swing was visible in sampled workout seeds 12 and 13.
- Why: 45s of isometric hip hinge at 15 kg per hand is about 15 reps of lumbar endurance work. Seven of those in one session on top of deadlifts is too much for most untrained backs. No supported alternatives are preferred.
- Fix: add a data field `spine: 0|1|2` (0 supported or neutral, 1 hinge or bent-over isometric, 2 loaded hinge or ballistic). Generator rules: max 2 level 2 spine moves per block, no two `spine 2` moves adjacent, at most 40% of main moves `spine >= 1`, and prefer supported rows (`chest-supported-row`, `batwing-row`, `single-arm-row` with hand on bench) for the back tile at level 1. Effort: M.

### C3 (Safety) Default start level is 2
- Evidence: `DEFAULT_SETTINGS.level: 2` in `db/db.ts`. A brand new user gets `dumbbell-burpee` (loaded, high impact), `dumbbell-hang-power-clean`, `dumbbell-high-pull`, `half-turkish-get-up`, `push-press` in the first session. Level 2 45 min sessions contain a high-impact finisher move in 128 of 200 samples.
- Fix: PRD says "Intermediate default" but a first-run session with a one-tap "New to lifting / Some experience / Train regularly" (1 screen, skippable) sets level 1, 2, 2 and a weight scale (see C9). If skipped, start at level 1 for the first 2 sessions. Effort: S to M.

### C4 (Safety) Upright-row family: shoulder impingement
- Evidence: `upright-row` (L2, 8 kg) cue "Stop at chest height" and `monkey-row` (L1, 6 kg intermediate) cues "Pull up towards your armpits // Elbows out". `monkey-row` is a high-elbow upright row at level 1. `dumbbell-high-pull` cue "Stop at upper chest".
- Fix: `monkey-row` becomes level 2 and cue "Weights at your sides // Lead with elbows to shoulder height only // Stop if the front of the shoulder pinches". `upright-row` cue 3 becomes "Elbows stop at shoulder height". `dumbbell-high-pull` becomes level 3. Effort: S.

### C5 (Safety) Loaded spinal flexion and "round your spine" cues
- Evidence: `c-sit-ab-press` cue "Sit, lean back, round spine" (L2). `pullover-crunch`, `suitcase-crunch`, `weighted-crunch` (L1), `sit-up-to-press` (L1, a full loaded sit-up with an overhead press), `russian-twist` (L1, 22 twists in 45s at 2s tempo) and `hollow-hold-with-dumbbell` (L2, arms overhead with 5 kg at the lever end). The level 1 core pool is 7 moves and 5 of them are loaded flexion, rotation or lateral flexion; none is an anti-extension plank.
- Fix:
  - `sit-up-to-press` level 2, weight 2 kg.
  - `c-sit-ab-press` cue 1 becomes "Sit, lean back, keep chest lifted, ribs down".
  - `hollow-hold-with-dumbbell` level 3, no weight by default (hold arms at sides).
  - `russian-twist` tempo 3, level 1 variant feet down.
  - Add anti-extension and anti-rotation level 1 core moves (see gaps). Effort: S.

### C6 (Safety) Overhead and over-the-face loads with no bail-out cue, timed to failure
- Evidence: `flat-dumbbell-bench-press` (15 kg each at L2), `skull-crusher` ("Lower beside your forehead"), `tate-press`, `jm-press`, `dumbbell-pullover`, `overhead-tricep-extension`, `z-press`, `incline-dumbbell-press`. All are 45s timed intervals to a beep, no spotter, 15 reps at 3s tempo, and the app tells nobody to stop short of failure.
- Fix: one global line on the get-ready and first-use screens: "Stop a set 2 reps before it fails. If you cannot finish a rep, lower the weights to your chest or thighs and sit up; never drop them over your face." Skull crusher cue 2 becomes "Lower to just past your ears". Add a one-time "Weights above your face" safety card for press and extension moves. Effort: S.

### C7 (Safety) Front raise to "eye level"
- Evidence: `front-raise` cue 2 "Raise to eye level" (L1). Above shoulder height this is the impingement range for a beginner.
- Fix: "Raise to shoulder height". Effort: S.

### C8 (Safety) Push-ups and rows on dumbbells need hex heads
- Evidence: `push-up-on-dumbbells` (L2), `renegade-row` (L3), `man-maker`, `plank-pull-through`. Round or adjustable-plate dumbbells roll. A loaded wrist on a rolling bell is a wrist fracture waiting to happen.
- Fix: cue 1 of each: "Hex or square-ended dumbbells only, grip tight". If the user says they have round ones, the "I have a bench" toggle should become a small equipment panel (see C20) with "Dumbbells don't roll" off, which removes these four. Effort: S.

### C9 (Safety/High) No medical disclaimer, no injury or limitation toggles, no age or pregnancy caveat
- Evidence: grep for medical, injur, pregnan, doctor, consult across `src` returns no matches in app code. Only `lowImpact` and `bench` toggles exist.
- Fix:
  1. First launch: one-line "Check with a doctor before starting if you have a heart, joint, back or blood-pressure condition, are pregnant or recently gave birth, or are over 65 and new to exercise. Stop if you feel sharp pain, dizziness or chest tightness." with a "Got it" button, stored once.
  2. Settings: "Looking after..." toggles: Knees, Lower back, Shoulders, Wrists. Each filters via tags (see C16): knees removes jumps, deep lunges and step-ups; back removes `spine 2` and loaded flexion; shoulders removes overhead press, upright row, halo, TGU, JM press, dips; wrists removes push-ups, renegade row, planks on dumbbells, wrist curls.
  3. Pregnancy: not in scope for this app, so do not offer a toggle. Say so in the disclaimer. Effort: M.

### C10 (Safety) `chair-dip` is level 1
- Evidence: `chair-dip` L1, BW, in `NEEDS_BENCH`. Chair dips load the front of the shoulder in end-range extension and are the most common beginner shoulder complaint.
- Fix: level 2, cue 2 "Hips stay close to the chair, lower to a pain-free depth only (upper arms about level)". Effort: S.

### C11 (Med) Burpee with dumbbells at level 2
- Evidence: `dumbbell-burpee` L2, HI, 5 to 9 kg held in the hands.
- Why: Hands on dumbbells, jump back, land on dumbbells. Loaded burpee is an advanced skill.
- Fix: level 3, cue "Hex dumbbells or no weights; step back if tired". Effort: S.

---

## B. Weights and levels

### C12 (High) Level change moves every suggested weight by +54% or +30% in one tap
- Evidence: `LEVEL_SCALE {1: 0.65, 2: 1, 3: 1.3}` then rounded to the nearest dumbbell in `db/weight.ts`. Measured outputs for H tier moves (floor press, row, close-grip): 9 / 15 / 17.5 kg per hand for levels 1/2/3, which is +67% from level 1 to 2. M tier 5 / 8 / 10 (+60%). L tier 3 / 5 / 6 (+67%). The rating screen (`applyRating`) moves level after a single "Too easy" press. That is a 60% jump in the suggested weight for every move without a user-set weight, and a new pool of moves, off one tap.
- Why: progressive overload is 2.5 to 10% per step. A tired Tuesday "too easy" on a short session becomes next session's 15 kg row.
- Fix:
  1. Decouple weight from level. Keep a per-move weight (already `weightsKg`) and let level only gate the move pool.
  2. Level up only after 2 "Too easy" ratings in a row or 3 sessions in a row of "Just right" with all moves completed. "Too hard" can still drop immediately.
  3. Per-move progression: if the user finishes a move at target reps (`targetReps`) and taps "felt easy" in the Done screen list, suggest one dumbbell step up next time. Effort: M to L.

### C13 (High) Weights have no sex, body-size or experience scale
- Evidence: `BY_TIER = {H:14, M:8, L:5}` kg intermediate. This is a plausible intermediate man (floor press 15, curl 9, lateral raise 5, goblet 15). For an intermediate woman typical values are about 8 to 10 on the heavy moves, 5 to 6 on curl, 3 to 4 on lateral raise, goblet 10. A beginner woman gets 5 kg on a floor press, which with the default list is 5 (M tier steps) and 3 kg laterals: workable. A beginner man gets 9 on press, which is conservative and fine.
- Fix: do not ask sex. Ask "How heavy do your usual dumbbells feel?" in the one-time card: Light / Medium / Heavy (scale 0.7, 1, 1.25) and apply it to `baseKg`. The existing `dumbbellsKg` input (3 sizes) can seed this: if the user enters their heavy dumbbell as 12 kg, scale = 12/14. Always show the first-session instruction "Pick a weight where the last 3 reps of 15 feel hard but your form holds." Effort: S to M.

### C14 (Med) Per-move weights that look wrong
See the table at the end. The ones that matter:
- `push-press`: tier H so 14 kg intermediate (15 after rounding) while `standing-overhead-press` and `seated-overhead-press` are 8. A push press is about 20 to 25% heavier than a strict press, so 10 kg.
- `dumbbell-halo`: 8 kg intermediate (10 kg at L3). Halos with 10 kg are a shoulder risk. 4 / 6 / 8.
- `dumbbell-swing`: 14 kg one dumbbell at L2, 17.5 at L3. Fine for L2 with good technique, but cap L1 (it will go to L2 anyway under C1).
- `bulgarian-split-squat` is 8 kg "one dumbbell" at intermediate and 10 kg at L3: an advanced lifter is split squatting 10 kg total while goblet squatting 20 kg. It should be two dumbbells at 8 / 10 / 12.5 or one at 16. Same for `dumbbell-split-squat` (10 kg one dumbbell) and `step-up` (10).
- `hollow-hold-with-dumbbell` and `lying-leg-raise-dumbbell-overhead` at 5 and 4 kg: the lever arm makes 5 kg very hard. 0 to 2 kg.
- `jm-press` tier H but BY_MOVE 8 so the red "heavy" chip sits on an 8 kg load next to a 15 kg floor press. Chip colour and kilos disagree for a few moves (`jm-press`, `dumbbell-split-squat`, `staggered-stance-rdl`, `rdl-row`, `dumbbell-hang-power-clean`, `calf-raise`). Either recolour from the kg value or set tier by relative effort and accept it. Low priority.

### C15 (Med) One weight for bilateral and unilateral work, with half the reps
- Evidence: `targetReps` gives 15 reps for a 45s bilateral set but 8 reps per side for a unilateral set (25s side, 3s tempo). `single-arm-row` shows 15 kg, tuned for 15 reps, then asks for 8.
- Fix: either use 30s per side (60s total) for unilateral moves, which gives 10 reps, or accept the weight can be about 15% heavier for unilateral work and say so. Also a 3 to 5 second reposition gap (see C21). Effort: S.

### C16 (Med) Level labels mix difficulty and workload
- Evidence: CLAUDE.md note: `side-lying-leg-raise` and `dumbbell-donkey-kick` are level 2 "so they do not overload beginner leg days". These are easy moves marked level 2 for pool reasons. `bird-dog-row` is level 3 though it is a single-arm row with a leg lift (should be 2). `lateral-lunge` L1 is okay but has a lateral-balance demand (borderline 2). `dumbbell-hang-power-clean` L2 should be 3. `sit-up-to-press` L1 should be 2.
- Fix: keep `level` for skill and add `load: 1|2|3` for fatigue, then let the generator budget by load. Effort: M.

### Level and tier changes (all moves I would change)
See the data corrections table.

---

## C. Session structure and generator behaviour

### C17 (High) Cool-down stretches are too short to do anything and too narrow
- Evidence: `COOLDOWN` has 4 drills (chest, hip flexor, hamstring, lat). Cool-down is 60 / 120 / 120 / 180 s for 15/30/45/60 min. `drillAt` splits equally and three of the four say "Swap halfway". At 15 min that is 15s per drill and 7.5s per side. At 30 and 45: 30s per drill, 15s per side. Static stretching for range of motion needs 15 to 30s per side at a minimum.
- Fix: choose 4 to 6 drills by what was trained (quads and calves after lower, triceps and shoulder after upper, glute figure-4 after lower, child's pose or cat-cow after back), 20 to 30s per side, and a 15s slow-breathing step first. Extend the 15 min cool-down to 90s. Effort: M.

### C18 (Med) Warm-up is generic and has no ramp
- Evidence: one fixed list of 6 for every session. No scapular activation, no thoracic rotation, no glute activation, no leg swings. The last drill is push-ups even on leg day. First working move starts at full 45s with the full load, straight after general warm-up. For 15 min, 2 min over 6 drills is 20s each.
- Fix: area-specific warm-up (upper: arm circles, band-free scapular wall slides, thoracic rotation, push-up plus; lower: glute bridge, leg swings, goblet-squat hold unweighted, hip hinge; core: cat-cow, bird dog), with a "first round at 70% of your usual weight" prompt on move 1 of a 45 or 60 min session. Effort: M.

### C19 (Med) 15 min supersets are not antagonist pairs
- Evidence: 688 of 2400 sampled 15 min supersets (29%) pair two moves from the same area and the same pattern, e.g. `push-up-on-dumbbells` + `incline-dumbbell-press`, `flat-dumbbell-bench-press` + `incline-push-up`, with only 10s between them. For giant sets the same-area-same-pattern adjacency is 0.12 pairs per block (acceptable); for 30 min bundles 0.25 per block.
- Why: that violates PRD rule 2 and rule 5 and is the opposite of what a superset is for (push then pull gives a breather).
- Fix: in `arrange` for `format.superset`, pair by antagonist (push with pull, quad with hip hinge, biceps with triceps, core with anything); fall back to non-matching pattern first. Effort: M.

### C20 (Med) "I have a bench" is one switch for three different pieces of kit
- Evidence: `NEEDS_BENCH` mixes flat bench (bench press), adjustable incline bench (`incline-dumbbell-press`, `incline-fly`, `incline-curl`, `spider-curl`, `batwing-row`), a step (`step-up`) and a chair (`chair-dip`, `incline-push-up`, `decline-push-up`).
- Fix: tri-state in Settings: None / Flat bench or sturdy chair / Adjustable bench. Tag each move. Effort: M.

### C21 (Med) No transition time for one-sided moves
- Evidence: `toTimeline` emits two work steps back to back (25s each). `bulgarian-split-squat`, `side-plank-with-row`, `side-lying-leg-raise`, `concentration-curl`, `dumbbell-windmill` and `half-turkish-get-up` need 3 to 8 seconds to reposition. The time just cuts into the second side.
- Fix: a 4s "switch sides" step between sides for moves tagged `reposition: true` (add to `Step` kind `switch`, already exists). Time cost is up to 4 to 8 per workout, within tolerance. Effort: S.

### C22 (Med) Work to rest ratios and the finisher
- Evidence: 45s work and 15s rest (3:1) inside giant sets, with a 25s block rest. Finisher is 40s on and 15s off for 5 or 6 complexes at the end. Measured: at level 2, 128 of 200 45 min sessions include a high-impact finisher move; at level 3 that is 156 of 200 and level 3 core sessions average 2.8 high-impact moves in the 60 min session.
- Judgement: this is a conditioning programme. For hypertrophy or strength you would want 60 to 90s rest on heavy compounds, but the format is by design. Fix what is possible: a 30s rest after a `spine 2` or heavy overhead move, and make the finisher 30s on / 30s off at level 1 and 2 (the "easy" finisher is already adjustable at the timing level but not by level). Effort: M.

### C23 (Med) Ordering, antagonists and the level 3 rule
- Evidence: heavy first, isolation last works within each area (`heavyFirst`). The `ISOLATION` set only covers six moves, so `lateral-raise`, `front-raise`, `concentration-curl`, `tricep-kickback`, `zottman-curl`, `wrist-curl` are sorted by tier only (L), which happens to place them last. `first move non basic`: in 2100 sampled sessions 9 had a level 3 or light or core first move (upper 60 L3), so the early block is mostly right. Level 3 held to the second half works. Core closes each block: good. `dumbbell-fly` after heavy chest: good.
- Gaps: no rule that a hinge-dominant move should not directly follow another (see C2). No rule that an overhead press should not be followed by an overhead extension or a halo (shoulder day: 7.7 overhead-ish moves per 60 min level 2 session; 5.3 for arms 60). Add overhead budget: max 3 overhead-loaded moves per 10 minutes. Effort: M.

### C24 (Low) Time accuracy
- Evidence: average deviation from target is +20 to +54s (always long), max 60s (the tolerance). 60 min sessions run about +40 to +54s, lower 30 min +46 to +53s. Edited timing: work 60s gives up to 165s off target; work 90s gives 310s off (documented in CLAUDE.md as "nearest whole block").
- Verdict: acceptable. Lower body 30 min runs about 1 minute long because of one-sided moves.

### C25 (High for the user's goal) Variety and pool size at level 1
- Evidence (60 sequential sessions with the app's `recent` memory):
  - Level 1 chest 30 min: 19 distinct moves ever, every chest move appears in every session (max frequency 60 of 60), overlap with the previous session 58%.
  - Level 1 core 30: 11 distinct moves in 60 sessions, 78% overlap with last session. Level 2 core 45: 62%.
  - Level 1 chest 45: the tile only has 6 level 1 chest moves, so most of a "chest day" is back, arms and core.
  - Level 2 and 3 non-core are fine: 0% overlap, 40 to 128 distinct moves.
- Fix: add level 1 moves (see Content gaps): chest +5, core +5, full body +6. Effort: S for data.

### C26 (Low) Push to pull balance
- Evidence: the `pattern` tags are push or pull for 15 chest moves but lateral raise, front raise, halo, figure 8, `cuban-press` are `push` and `lying-external-rotation` is `pull`. So "push:pull" counts are not meaningful for shoulders. For upper 15 to 60 min the generated push minus pull is +0.9 to +1.8 per session: balanced. Back sessions are pull by design.
- Fix: add `plane: 'horizontal'|'vertical'|'none'` (see gaps) and treat raises as `isolation`, not push. Effort: S.

---

## D. Progression, tempo, RPE, tracking

### C27 (High) The rating model
- Evidence: `applyRating`: easy goes up a level, hard down a level, at limits add or remove 5s of work. At level 3 repeated "easy" adds 5s each session with no cap until `LIMITS.work` 90s; rest stays 15s, so work to rest becomes 6:1. At level 1 repeated "hard" drops work to 20s.
- Fix: work adjust capped at +10s; beyond that, add a round or drop rest by 5s. Progression ladder: weight, then reps (pace), then density. See C12 for the two-in-a-row rule. Effort: M.

### C28 (High) No deload, rest-day or overtraining guidance, and the streak encourages daily training
- Evidence: `StreakCard` shows "day streak". `streak()` counts consecutive days with any session; the whole home screen is built to keep it unbroken. Nothing recognises 7 days of 60 min `full_body` level 3 sessions.
- Fix:
  1. Change the main streak to "weeks with 2 or more sessions" or "sessions this week (target 3)".
  2. When the same area was trained under 48h ago, show a quiet "Legs trained yesterday. Try upper body or core today" hint (the data is already in `sessions[].tiles`).
  3. Every 4th to 6th week of consecutive training (or after 3 straight "hard" ratings), offer a deload: 70% weights, one fewer round, one session.
  4. A "Mobility / easy day" 15 min tile with stretch and core only. Effort: M.

### C29 (High) No per-move log, no progressive overload tracking
- Evidence: `SessionLog` stores `exerciseIds`, one `rating`, nothing else. `weightsKg` stores only the latest value. There is no history of what was lifted, no reps, no "last time" display.
- Fix: log `{moveId, kg, repsHit?}` per move after the session (a swipeable list on the Done screen with "Hit target / Missed / Too easy"), show "Last time: 10 kg" on the preview and in the player, flag a PR. Weight steps from `stepKg` already exist. Effort: L.

### C30 (Med) Time-based work with a rep pace guide: appropriate, but incomplete
- Evidence: `reps.ts` defaults every move to 3s per rep, giving 15 reps in 45s. The default is plausible for 8 to 15 rep hypertrophy and fits a time-boxed format. 14 moves have custom tempos (swing 2, `half-turkish-get-up` 12). The pace is a guide, not a sensor.
- Gaps: heavy compound moves at 15 reps are not a strength stimulus; there is no RIR or RPE target; no eccentric emphasis; the weight is never tied to the target.
- Fix: show "Aim: about 15 reps, last 2 to 3 feel hard (RPE 8)" on the first block; make the rating "How did it feel?" with RPE words ("Could do a lot more / A little more / Maxed out") rather than "Too easy/Right/Hard", which people read as being about the format. Use the pace to flag moves too heavy to reach the target pace (user taps "Slowed down"). Effort: S to M.

### C31 (Low) Hydration and breaks
- 60s water break at the halfway block boundary (two in a 60 min session). 15 min has none, which is fine. 30 min and 45 min have one. Acceptable. Add a "water" prompt before the finisher for 60 min sessions. Effort: S.

---

## E. Library audit

### Duplicates and near duplicates
| Pair or group | Verdict |
| --- | --- |
| `wide-row-elbows-out` vs `rear-delt-row` (both L1, M, Back upper/rear delts, hinge row, elbows wide) | Merge. Keep `rear-delt-row`, drop `wide-row-elbows-out`, or make the latter chest-supported. |
| `prone-floor-press` vs `prone-y-t-raise` vs `standing-iyt-raise` | Name and cues of `prone-floor-press` ("Lie face down, weights light // Lift them just off the floor // Reach overhead, pull back") do not match a floor press. It duplicates `prone-y-t-raise`. Delete or rename "Prone swimmer". |
| `dumbbell-deadlift` vs `romanian-deadlift` | Different (floor start vs hip hinge) but both are 15 reps of loaded hinge. Treat as one hinge slot (C2). |
| `dumbbell-swing` vs `skier-swing` | Near duplicate. Keep `dumbbell-swing`, remove `skier-swing` from L1. |
| `squeeze-hex-press` vs `standing-svend-press` | Same squeeze; one is lying (heavy), one is standing (light). Keep both; fine. |
| `floor-fly`, `dumbbell-fly`, `incline-fly` | Three flys; `pick` already caps at 1 or 2. Fine. |
| `suitcase-crunch`, `pullover-crunch`, `weighted-crunch`, `c-sit-ab-press`, `weighted-v-up`, `sit-up-to-press` | 6 loaded flexion moves out of 25 core moves. Over-represented; core pool has no plank or anti-extension. |
| `overhead-tricep-extension` vs `single-arm-overhead-extension` | Same movement; unilateral changes the timing only. Keep. |
| `standing-overhead-press` vs `seated-overhead-press` | Fine as a posture choice. |
| `reverse-curl` + `wrist-curl` + `reverse-wrist-curl` | Three forearm moves; under the biceps/triceps arm rule they do not count as either. Fine. |

### Mislabels and data errors
- `reverse-lunge`, `single-leg-rdl`, `reverse-lunge-knee-drive` list "Balance" as a secondary muscle. It is not a muscle. Replace with "Glutes" / "Core".
- `dumbbell-swing` and `skier-swing`: `focus` is "Full body"; the primary movers are glutes and hamstrings. Secondary also lists "shoulders".
- `dumbbell-pullover`: area `chest`, pattern `pull`. It is a lat and chest move; tag as `pull` is fine, but give it a back tag too (it is the only dumbbell "vertical" pull).
- `superman-hold-with-dumbbell`: area `back`, pattern `core`, level 1, load held ahead of the head. Remove the load by default; it counts as the "core" pattern but sits in the back pool, so back sessions get an extension move with no cue to avoid neck extension ("Look at the floor" is right).
- `dumbbell-high-pull` is area `back` focus `Traps` but is a ballistic full-body move.
- `lying-external-rotation` is area `shoulders`, pattern `pull`, unilateral, 1 kg at level 1: fine for rehab but it is a 25s per side rotator-cuff move with a 3s tempo (8 reps); good for a warm-up not a finisher-adjacent block.
- `calf-raise`: pattern `squat`, excluded from squat logic by id in `mix.ts` (hard-coded). Give it `calf` pattern.
- `bird-dog-row` L3 is a row; L2. `prone-y-t-raise` L1 2 kg: fine.
- `single-arm-floor-press` is tier M (8 kg) one dumbbell; `alternating-dumbbell-press` M. The press family shows 15 kg on `floor-press` and `glute-bridge-floor-press` (H) but 8 kg on `incline-dumbbell-press` and the single-arm floor press: expected for incline, but the single-arm floor press should be H (it is a floor press).
- `farmer-s-march` and `suitcase-carry-or-hold`: cues are weak ("Stand tall, weights heavy"). Fine but "carry" is done on the spot; label "march" correctly.

### Cue quality (shortlist)
| Move | Problem | Fix |
| --- | --- | --- |
| `dumbbell-deadlift` | "Flat back, chest up": chest up cues cause hyperextension | "Neutral spine, long back, chest proud not lifted" |
| `romanian-deadlift` | missing knee and range | "Soft knees, stop when hamstrings tighten" |
| `dumbbell-hip-thrust` | no lumbar warning | "Ribs down, chin tucked, do not arch the lower back" |
| `skull-crusher` | "beside your forehead" invites contact | "Lower to just past your ears" |
| `front-raise` | "eye level" | "shoulder height" |
| `upright-row` | "chest height" | "elbows stop at shoulder height" |
| `incline-dumbbell-press` | tells the user to set a bench mid-session | "Bench on a low incline" and tag equipment |
| `calf-raise` | no balance cue at 22 reps | "Hold a wall or rail if needed" |
| `squat-jump-with-light-dumbbells` | "Jump and reach tall" with dumbbells in hand | "Jump, arms stay at your sides, land soft" |
| `monkey-row` | see C4 | |
| `chair-dip` | see C10 | |

---

## F. Content gaps

### Missing movement patterns
- **Vertical pull**: none (dumbbell only). Closest: `dumbbell-pullover`. Tag it, and add "straight-arm pullover on floor", "dumbbell shrug and row" (high-elbow rows), and "prone Y raise". Say honestly in the UI that vertical pull is limited.
- **Anti-rotation and anti-extension core**: no plank, side plank, bird-dog, dead-bug marches, suitcase hold only as carry. Add: `plank` (BW hold, L1), `side-plank` (BW hold, unilateral, L1), `bird-dog` (BW, L1), `knee-plank-with-reach` (L1), `dead-bug` without weight (L1), `pallof-style` is band only so skip.
- **Rotational power**: only `woodchopper`, `russian-twist`, `glute-bridge-chop`. Add `dumbbell-woodchop-low-to-high` (L2).
- **Calves**: only `calf-raise` (bilateral, loaded). Add `single-leg-calf-raise` (BW, L1, unilateral, near a wall) and `seated-calf-raise` (L1).
- **Hip abduction and adduction**: `side-lying-leg-raise`, `lateral-lunge`, `sumo-squat` only. Add `cossack-squat` (L2), `lateral-step-up` (L2), `side-lying-hip-adduction` (L1), `clamshell` (BW, L1).
- **Rear delt and neck**: `reverse-fly`, `rear-delt-row`, `prone-y-t-raise`, `standing-iyt-raise`. Good. Neck: leave out.
- **Grip**: `wrist-curl`, `reverse-wrist-curl`, `farmer-s-march`, `dumbbell-shrug`. Add a "dead hang" no. Fine.
- **Carries**: all done on the spot. Add `farmer-walk` (needs 5m) and `suitcase-walk`, flagged "needs space" to stay filterable.
- **Level 1 depth**:
  - Chest: only 6 level 1 chest moves. Add `knee-push-up`, `wall-push-up`, `single-arm-floor-press` at L1 (it is a floor press), `pause-floor-press`, `close-grip-floor-press` (L1), `svend-press-lying`.
  - Core: add 5 above.
  - Full body / conditioning L1: add `goblet-squat-to-press` (L1), `dumbbell-march-with-press`, `step-back-lunge-to-curl` (L1), `squat-to-curl` (L1), `bodyweight-squat-with-reach` (L1), `dumbbell-thruster-light` is L2 already.
  - Lower L1 has 13; ok. Hinge slot has 1 beginner hip-hinge learning move (the first user hinge is `dumbbell-deadlift`): add `good-morning-unloaded` or `hip-hinge-to-wall` (BW, L1).

### Missing session-level features (depth)
1. Medical and safety card (C9) and injury tags (C9, C16).
2. Rest-day and deload guidance (C28).
3. Per-move log of actual weight and reps, and "last time" (C29).
4. RPE and RIR language and a first-session weight finder (C13, C30).
5. Mobility and stretch session: a 10 minute "Stretch and mobility" tile reusing the drill list (C17).
6. Variation across weeks: a 4 week mesocycle (week 1 reps, week 2 add a weight step, week 3 add a round, week 4 deload).
7. Side switch transition time (C21).
8. Age caveat: for over 60s default to level 1, lowImpact on, a longer rest (C9).

---

## G. Top 5

1. **C1 + C2 + C3**: beginners get swings, deadlift stacking and a high-impact or ballistic finisher by default, from a level 2 starting point. Reorder levels (swings to L2, hang clean and TGU to L3), add a `spine` budget, add 6 L1 conditioning moves, default new users to level 1.
2. **C12 + C13**: a single "too easy" tap multiplies every suggested weight by 1.54, with no sex or experience scale. Decouple weight from level, two-in-a-row rule, per-move progression.
3. **C9**: no medical disclaimer or injury toggles. Add first-run card and four toggles driven by move tags.
4. **C28 + C29**: a daily streak with no rest, deload or per-move log. Weekly target, recency hint, deload week, per-move weight and rep log.
5. **C17 + C18 + C19**: cool-down stretches are 7 to 15s per side and 4 drills only; warm-up is generic; 29% of 15 min supersets pair the same muscle. Area-specific warm-up and cool-down with 20s+ holds; antagonist pairing.

---

## H. Data corrections table

`Level` and `Tier` columns show the current value then the recommended one. Weight columns show intermediate (level 2) kg per dumbbell before the nearest-size step. Everything else is unchanged.

| Move id | Change | Reason |
| --- | --- | --- |
| `dumbbell-swing` | level 1 to 2; BY_MOVE kg 14 to 12; tempo 2 to 2.5 | C1 |
| `skier-swing` | level 1 to 2; tempo 2 to 2.5 | C1 |
| `dumbbell-hang-power-clean` | level 2 to 3; kg 10 to 8 | skill, C1 |
| `half-turkish-get-up` | level 2 to 3; exclude from timed finisher | skill, fatigue |
| `dumbbell-high-pull` | level 2 to 3; cue 3 "Stop at lower chest, elbows below shoulders" | C4 |
| `dumbbell-burpee` | level 2 to 3; kg 7 to 0 (BW or 3) | C11 |
| `monkey-row` | level 1 to 2; cues rewritten | C4 |
| `upright-row` | cue 3 "Elbows stop at shoulder height"; kg 8 to 6 | C4 |
| `chair-dip` | level 1 to 2; cue 2 pain-free depth | C10 |
| `sit-up-to-press` | level 1 to 2; kg 5 to 3 | C5 |
| `c-sit-ab-press` | cue 1 "keep chest lifted, ribs down" | C5 |
| `hollow-hold-with-dumbbell` | level 2 to 3; default weight 0 to 2 | C5 |
| `lying-leg-raise-dumbbell-overhead` | kg 4 to 2 | lever arm |
| `russian-twist` | tempo 2 to 3 | C5 |
| `front-raise` | cue 2 "shoulder height" | C7 |
| `skull-crusher` | cue 2 "just past your ears" | C6 |
| `push-press` | BY_MOVE kg 14 to 10 | C14 |
| `dumbbell-halo` | BY_MOVE kg 8 to 6 (levels 4 / 6 / 8) | shoulder |
| `bird-dog-row` | level 3 to 2 | C16 |
| `bulgarian-split-squat` | BY_MOVE kg 8 to 12, hold two dumbbells | C14 |
| `dumbbell-split-squat` | kg 10 to 12, hold two dumbbells | C14 |
| `step-up` | kg 10 to 12 | C14 |
| `single-arm-floor-press` | tier M to H, kg 14 | C14 |
| `jm-press` | tier H to M | chip matches 8 kg |
| `wide-row-elbows-out` | merge into `rear-delt-row` | duplicate |
| `prone-floor-press` | delete or rename "Prone swimmer" | duplicate, misnamed |
| `superman-hold-with-dumbbell` | default weight 2 to 0 | back |
| `dumbbell-deadlift` | cue 1 "Neutral spine, long back" | cue |
| `romanian-deadlift` | cue 2 add "soft knees" | cue |
| `dumbbell-hip-thrust` | cue 3 "ribs down, no lower-back arch" | cue |
| `squat-jump-with-light-dumbbells` | cue 2 "arms at sides, land soft" | cue |
| `reverse-lunge`, `single-leg-rdl`, `reverse-lunge-knee-drive` | secondary "Balance" to "Glutes" or "Core" | label |
| `calf-raise` | pattern squat to new `calf` pattern | label |
| `push-up-on-dumbbells`, `renegade-row`, `man-maker`, `plank-pull-through` | cue 1 "hex dumbbells only" | C8 |
| `LEVEL_SCALE` | 0.65 / 1 / 1.3 to 0.75 / 1 / 1.15, and do not apply to moves with a stored weight | C12 |
| `WARMUP` | area-specific lists; add glute bridge, thoracic rotation, scapular wall slide, leg swings | C18 |
| `COOLDOWN` | 4 to 6 drills by area, 20s+ per side | C17 |

---

## I. Method notes and measurements for reference

- Sampling covered levels 1 to 3, all 8 tiles, all 4 lengths, 100 seeds each, with default timing, no `recent` history unless stated. The scripts are in the scratchpad (`sample.ts`, `s2.ts` to `s6.ts`); nothing under `src/` was edited.
- Time accuracy: mean deviation +16 to +54s, max 60s, 0 failures across 9,600 runs. With bench off and low impact on, 0 failures across 1,080 runs, but chest, arms and core tiles at level 1 pull 2 to 9 moves per session from other areas.
- Repeat frequency with the app's memory of 6 sessions: level 2 and 3 tiles show 0% overlap with the last session; level 1 chest and core 58 to 78%.
- Adjacent same-area same-pattern moves per workout (non-core): 0.4 to 5.3 depending on length (60 min lower 5.3), mainly because of back-to-back lunge variants and press variants across block boundaries.
- Unilateral count per session: 0.5 to 6.3 (lower 45 level 3 averages 6.3, i.e. about 5 extra minutes of side-by-side loading).
- Not tested: the player UI, audio and the real phone; the pacing of the stick figures; the 38 added moves against any video or coach source.
