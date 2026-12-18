# Rep Coach: Product Review (depth, journey, motivation, retention)

Reviewer lens: product thinking. Challenges the PRD itself, not only the build.
Method: read `CLAUDE.md`, `docs/PRD.md` and the screens/engine/db source; walked the production build at `check.localhost:4178` at 375x812 (clean service worker and caches). Walked: Home, tile pick (single and multi-area), length sheet, Your workout, move rows (expand, weights, swap), Player (warm-up, work, skip, cool-down, end), Done and rating, Repeat last, History/Calendar (seeded 12 past sessions to simulate weeks of use), Settings. Used a `Date.now` x40 patch in my own test origin to run a real 15 min session end to end. The owner's `localhost` data was not touched. Note: the browser tab cap was hit, so I reused one idle tab on the `check.localhost` origin.

Evidence tags: [RUN] observed in the app, [SRC] seen in source, [PRD] a PRD assumption.

---

## 0. One-paragraph verdict

Rep Coach is a very good **workout runner** and a thin **training product**. The two-choice generator, the self-running timer, the pace-guide ("Rep 3 of 13") and the "no repeat" variety are differentiated and should be doubled down on. But the app has no memory of *what you actually did* (no per-move weights, reps, volume, PRs), no concept of *what to do today* (every visit starts from a blank 8-tile grid), no explanation of *why* (the `value` and `secondary` fields exist in the data and are never shown), and a motivation layer (a daily streak, a generic "Nice work.") that is mismatched to how real people train (3 to 4 days a week). For a one-user personal tool that is fine today. It is the difference between "app I used for 3 weeks" and "app I still use at week 12".

---

## 1. Personas

### Persona A: "Time-poor Tom" (the owner, today)
- 30s to 40s, works from home or office, owns a set of dumbbells and a bench. Follows DanielPT-style videos.
- Trains 3 to 4 times a week, 15 to 45 min, mostly phone propped on a shelf, sweaty hands, one-handed.
- Wants: no thinking, no video scrubbing, never the same session twice, hands-free.
- Fears: wasting a session on a bad plan; lifting too light for weeks; losing his streak on a rest day.
- Success signal: opens the app, is lifting in under 10 s, and feels the sessions are adding up to something.

### Persona B: "Returning Rosa" (likely first friend/partner to try it)
- 40s, trained years ago, has a pair of 5 kg and a pair of 8 kg, no bench, a dining chair. Slightly intimidated, has a sore lower back some weeks.
- Needs: a plan she trusts and can understand, a safe default load, a way to say "my back hurts", reassurance after a rough week.
- Today the app: suggests 17.5 kg sumo squat before it has ever asked what she owns; puts a bench move or a jumping move in front of her; has no "ease back in after a break".
- Success signal: finishes session 3 and 4 without quitting. This is the churn cliff.

### Persona C: "Travelling Tariq"
- Frequent flyer, hotel gym with a rack of fixed pairs, or a single adjustable dumbbell in a rental, sometimes nothing.
- Needs: "single dumbbell", "pair of fixed weights up to X kg", "no equipment" modes, and a session that fits a 12 min gap.
- Today: only "bench yes/no". 15 min is the shortest. No bodyweight fallback.

---

## 2. Jobs to be done

| # | When ... | I want to ... | So I can ... | Served today? |
|---|---|---|---|---|
| J1 | I have 20 spare minutes and low willpower | be moving in under 10 s without choosing | not talk myself out of it | Mostly (3 taps), but see P3 |
| J2 | I am mid-set, hands full, phone on the floor | be told what, how long and when to switch without touching the screen | train at intensity | Yes. Strongest asset |
| J3 | I finish | know it counted and see I am getting somewhere | feel progress, come back | Weak (P1, P2, P6) |
| J4 | I look at a move I do not know | understand how to do it safely and what it is for | avoid injury, trust the plan | Partly (cues, figure, photo for ~35 of 128 moves) |
| J5 | I have an off week, an injury or I travel | adapt without re-learning the app | not quit | Not served (P9, P10, P11) |
| J6 | I train over months | not hit the same moves and see load/volume rise | keep results coming | Not served (P1, P4, P7) |
| J7 | I switch phone or clear the browser | keep my history | not lose a year of work | Not served (P13) |

---

## 3. Findings

Severity: **Critical** = threatens the long-term value of the app; **High** = clearly hurts a core journey; **Medium** = noticeable friction/lost opportunity; **Low** = polish. Effort: S (hours), M (a day or two), L (a week+).

### P1. The app does not remember what you lifted. No weights log, no reps log, no PRs, no volume. (Critical, effort M)
**Evidence.** [SRC] `SessionLog` stores only `tile, length, seconds, moves, completedSteps, rating, exerciseIds`. No per-move weight or reps. [SRC] User weight changes are stored in `settings.weightsKg` as one "current" number per move: it overwrites, never timestamps. [RUN] The Done screen shows only minutes, moves and a streak. The History rows are not tappable. PRD v1.1 lists "weight log per move" as a later item, but the CLAUDE.md "Weights" decision already put the +/- stepper into the player, so the data is half-captured and then thrown away.
**Why it matters.** Progressive overload is the entire mechanism of strength training. Strong, Hevy and JEFIT are built on it. Without it the owner cannot answer "am I stronger than in November?". It is also the strongest retention driver in this category: seeing a number go up.
**Proposal.**
1. Add `weightLog: {moveId, kg, at}[]` (or put `loads: Record<moveId, kg>` on each `SessionLog`). Snapshot the weight shown at the moment each work step completes. Zero extra taps: it is whatever the stepper said.
2. Per-move history sheet: tap a move name (in Your workout, the player, or History) to see last 5 weights and a tiny sparkline.
3. Session volume = sum(kg x target reps x sets) shown on Done ("12,400 kg lifted").
4. PR detection: "New best: Hammer curl 12 kg" chip on Done.
```
 Done
 [check]  Nice work.
 31 min   12 moves   3 wk streak
 +--------------------------------+
 | 2 new bests                    |
 |  Hammer curl   10 -> 12 kg     |
 |  Goblet squat  16 -> 18 kg     |
 | Total lifted: 14,200 kg  (+8%) |
 +--------------------------------+
```
Caveat: reps are a pace guide, not measured. Say "target reps" in the maths, and offer an optional "Did you hit the reps?" nudge only on a PR, not every move.

### P2. History is a diary, not a progress view. No balance, no trends, no per-session detail. (High, effort M)
**Evidence.** [RUN] History = 3 stats (streak, sessions, minutes), a month calendar, and a flat list of rows ("Chest · 30 min, Wed 16 Dec, 12 moves, Just right"). Rows are `<li>`, not buttons, so you cannot see which moves you did. [SRC] `exerciseIds` is stored per session but never shown.
**Why.** The user trains by body part. The obvious question is "have I neglected back or legs?". The data to answer it already exists (`tile` per session) but is not visualised.
**Proposal.** (a) Tap a row to see moves and weights. (b) A "last 14 days" balance strip: Chest / Back / Shoulders / Arms / Lower / Core, each a bar or dot count. (c) Weekly summary card ("This week: 3 sessions, 82 min, legs untouched").
```
 This week          Mon Tue Wed Thu
 Chest  ##..          x
 Back   #...              x
 Lower  ....   <- haven't trained legs in 9 days   [Train legs]
 Core   ##..
```
Effort M (balance strip is S; session detail is S once P1 lands).

### P3. Home has no "today" and no "why". Every visit starts from a blank 8-tile grid. (High, effort M)
**Evidence.** [RUN] Home = streak card, optional Repeat last, 8 tiles, History, Settings. [PRD] "Two choices, everything else has a default" is the design rule, but the decision itself (what should I train today?) is the hardest one, and the app hands it entirely to the user. Decision fatigue is the #1 reason people skip. [RUN] "Repeat last" shows the last body part and length, which is helpful for a creature of habit, but it is the last thing you *built*, not the last thing you *finished* ([SRC] `last` is written in `build()`, so an abandoned Shuffle session becomes "last").
**Proposal.** Add a single recommended card above Repeat last, computed from `sessions` (no new input):
```
 +------------------------------------+
 | Suggested today                    |
 | Back + Arms · 30 min        [Go ]  |
 | Chest was 2 days ago. Legs 6 days. |
 +------------------------------------+
 (or: "Rest day is fine. Light 15 min mobility?" )
```
Rule: least-recently-trained area with the user's usual length (median of last 5). Tapping Go builds and starts in one tap (Home to player in **2 taps** vs 3-4 now). Keep the manual tiles; the recommendation is an accelerator, not a gate. Fix Repeat last to key off the last *completed* session.

### P4. Trust: no "why these moves". The explanation data already exists and is hidden. (High, effort S)
**Evidence.** [SRC] `Exercise.value` ("Safe heavy press with no bench...") and `Exercise.secondary` are in the data for all 128 moves and are never rendered anywhere ([SRC] grep confirms no use in any `.tsx`). [RUN] Your workout says only "4 bundles x 2 rounds · 12 moves". A multi-area session (Chest, Arms + Back) quietly includes Front raise and a Core move with no explanation.
**Proposal.** (a) Show `value` as one line under the move name in the expanded row and on the player's Next-up card. (b) One summary sentence on Your workout: "Back-led, with arms and core between. Heavy pulls first, isolation later, finisher last." (c) Show `secondary` as small chips ("also: biceps, rear delts"). Pure UI. This is the cheapest trust win in the product.

### P5. The rating moves a global level in one tap and silently raises every suggested weight by 30%. (High, effort S to M)
**Evidence.** [RUN] After one "Too easy", level went 2 to 3 and the next workout's suggested weights jumped (hammer curl 10 to 12.5 kg per hand, lateral raise 5 to 6 kg, floor press to 17.5 kg). [SRC] `LEVEL_SCALE = {1: 0.65, 2: 1, 3: 1.3}` in `weights.ts`; `applyRating` has no hysteresis; the level is global across body parts, so "too easy" after a core day raises leg weights. "Too hard" after one bad night (poor sleep) drops everything by 35%.
**Why.** One noisy self-report with large consequences and no explanation breaks trust and risks injury (a 30% weight jump on lateral raises is large). The label "Step it up / Keep it / Ease off" does not say what changes.
**Proposal.**
1. Make the consequence explicit on Done: "Next time: harder moves unlocked, weights up ~1 step" with an Undo toast.
2. Require 2 consecutive "too easy" to move up a level; "too hard" can act immediately (safer).
3. Keep rating per body-part (or per movement pattern) once P1 exists: legs ratings should not move arm weights.
4. Cap suggested-weight change per session at one plate step (e.g. +2.5 kg) and snap to the user's actual dumbbells (see P8).

### P6. The reward moment is generic and the streak punishes the way people really train. (High, effort S to M)
**Evidence.** [RUN] Done = a tick, "Nice work.", and three stat tiles. Home shows a flame with "0 day streak" in grey when nothing trained today-or-yesterday. [SRC] `streak()` counts consecutive *calendar days*. [RUN] With my seeded history (sessions on 15, 16 and 18 Dec) the streak reads **1**. Someone training 3 to 4 days a week will almost always show 0 to 2. A grey "0" on opening the app after a rest day is a small daily punishment, the opposite of what a retention device should do.
**Proposal.** Switch the headline to a **weekly consistency** measure: "3 of 4 sessions this week" (target set by the user, default 3), and a "weeks in a row meeting target" streak with one free skip per month. Keep the day dots (they are good). Make rest days count: "Rest day, streak safe".
```
 [flame] 5 weeks      This week  3 / 4
 M  T  W  T  F  S  S
 o  .  o  .  o  .  .
```
Done screen: celebrate by *specific* milestone, tastefully (see P14). "Nice work." should become e.g. "Session 12. Longest session yet." Effort S (copy + computation), M for weekly target UI.

### P7. Variety is good short-term but there is no programme structure, no deload, no weekly shape. (Medium to High, effort L)
**Evidence.** [PRD] "Open question: is programme one workout at a time or a multi-week plan". [SRC] Variety = last 6 sessions' moves pushed to the back (`recentMoves`). There is no concept of weekly plan, rest day, progressive block, or deload. Level changes are the only progression.
**Why.** Pure randomisation is a differentiator for freshness (keep it), but randomised sessions cannot guarantee progressive overload on a given lift because you rarely repeat the same lift. This is the trade-off nobody has tested: **novelty vs overload**. Fitbod solves it by tracking per-muscle fatigue and per-lift history, not by fixed plans.
**Proposal (layered, not a rewrite).**
- Phase 1 (S): "Anchor lifts": let the generator reuse 1 to 2 *staple* moves per area at a stable weight (e.g. goblet squat, bent-over row) and randomise the rest. Gives a progress signal without losing variety. Make it a setting ("Keep my staples").
- Phase 2 (M): a lightweight weekly rhythm: "Push / Pull / Legs" suggested sequence implied by P3's least-recently-trained logic.
- Phase 3 (M): every 4th to 6th week or after a missed week, auto-offer a "lighter week" (work -5 s, weights -10%).

### P8. Equipment model is too thin: no adjustable-vs-fixed pairs, no "what I own" before first workout. (High, effort M)
**Evidence.** [RUN] On first launch with no settings, the Your workout screen already shows "Sumo squat 17.5 kg", "Dumbbell hip thrust 17.5 kg". The "What dumbbells do you have?" card appears only on the Done screen after session 1 ([PRD] "after the first session only"). Rosa with 5 and 8 kg pairs sees 17.5 kg suggestions in session 1 and either gets hurt, or concludes the app is not for her. [RUN] The card itself sits *under* the rating bar's sticky footer on a 375x812 screen; its inputs are partly covered until you scroll. [SRC] Settings "I have a bench" is one switch that also removes chair and step moves; there is no single-dumbbell, no band, no "bodyweight only".
**Proposal.**
1. Move equipment to a one-time **first-launch sheet** that appears *only* before the first workout is generated (one screen, 3 questions, skippable): "What do you have? [Adjustable] [Fixed pairs: __ __ __] [Bench] [Chair]".
2. If fixed pairs: snap every suggestion to the nearest available pair, and say so ("closest pair: 12 kg").
3. Three equipment presets for travel: "Full kit", "One dumbbell", "No equipment". The generator already handles `NEEDS_BENCH`; extend with `needsPair` and a pool of bodyweight/single-DB moves.
This is also a PRD challenge: "No onboarding" is right for taps, wrong for safety-critical defaults. One 10-second equipment screen on first launch beats asking after the workout.

### P9. Injury and limitation handling is a single "Low-impact" switch. (High, effort M)
**Evidence.** [SRC] Only `lowImpact` and `bench` filters. `Exercise` has no joint/contraindication tags. [RUN] Settings has no way to say "bad knee", "sore shoulder", "lower back".
**Why.** For a general audience, "I have a sore X" is the most common reason to skip a session. For the owner too (a single-user app still benefits). Not handling it means the user either trains through it or stops.
**Proposal.** Add `stresses: ('knee'|'shoulder'|'lowback'|'wrist')[]` to each move (a tagging exercise over 128 moves, M) and a Settings (and "Today, I'm sore:") chip row. Generator excludes moves with that tag. A "Today: my knee is sore" chip on Home that applies for 24 h only, auto-expiring. Include a plain "not medical advice" line.

### P10. Missed week / returning after a gap is unhandled. (Medium, effort S)
**Evidence.** [RUN] With the seeded 3-week gap (22 Nov to 5 Dec) the app shows "0 day streak" and the same level and weights. No "welcome back", no ease-in.
**Proposal.** If last session > 10 days ago: Home shows "Welcome back. Start light today?" and the first session uses -10% weights and 30 s work with a clear "this is not a failure" tone. Do not show a streak of 0 in grey; show "last trained 12 days ago".

### P11. Travel / constrained contexts: shortest session is 15 min and always needs dumbbells. (Medium, effort M)
See P8 presets. Add a **10 min "Snack"** length (2 supersets x 2 rounds + short cool-down) for the time-poor persona. The PRD fixed 15/30/45/60 without testing whether 10 min unlocks more sessions: this is a top assumption to test (see Section 7).

### P12. Time-to-first-workout is good, but first-run has a comprehension gap. (Medium, effort S)
**Evidence.** [RUN] Cold start: Home with 8 tiles, no label explaining the app. Taps to Go: tile (1), Choose time (2), minutes (3), Go (4) = **4 taps** (PRD goal says 3). The length sheet is a bottom sheet that sits below the History/Settings nav in the 375x812 view and the first chip ("15") is partly cut off until scroll in the emulated viewport. Your workout title wraps onto two lines ("Lower body · 30 min"). The "31 minutes" tile on a "30 min" plan is unexplained (includes warm-up and cool-down).
**Proposal.** (a) Merge "Choose time" into the footer so tile + length chips appear together: tile then chip then auto-build, with Go on the build screen = 3 taps. Or one tap from the P3 suggestion card. (b) One-line first-run hint over the tiles ("Pick what to train. We build the workout.") dismissible, shown once. (c) Say "31 min incl. warm-up and cool-down". (d) The first-run Rep-pace ("Rep 3 of 13") needs a one-line explainer the first time it appears: "A pace guide, not a counter. Do what you can."

### P13. Data is trapped on the device: no export, import or backup. (High, effort S to M)
**Evidence.** [SRC] Dexie + `navigator.storage.persist()`. No export/import, no share. [PRD] "Accounts and sync" are v2. iOS Safari evicts PWA storage after 7 days of inactivity for non-installed sites (and installed PWAs are safer but not immune); a phone swap loses everything.
**Proposal.** Settings gets two buttons: **Export backup** (a JSON download or `navigator.share` of a file) and **Import backup**. S effort, ~60 lines, no dependency. Also a "Last backup: never" nudge after 10 sessions. This is the cheapest protection of the user's growing asset (history). Also enables sharing a workout as a card (see P16) and moving between the owner's phone and a partner's.

### P14. Gamification: none today, and where it exists it is punitive (the daily streak). Do a tasteful, non-punishing layer. (Medium, effort M)
**Evidence.** [RUN] No badges, milestones, levels. The only reward device is the streak (P6).
**Proposal (tasteful).** Milestones, not points: 1st, 5th, 10th, 25th, 50th session; first 4-week run; first heavy lift PR; "trained every area this month". Shown once as a quiet card on Done. No leaderboards, no XP bars, no loss framing. Add a monthly "wrapped" screen on the 1st: sessions, minutes, kg lifted, most-trained area, biggest PR. Ship as shareable image (P16).

### P15. Coaching quality in the player is functional but shallow. (Medium to High, effort M)
**Evidence.** [SRC] `audio.ts`: sine beeps (880/1320/520 Hz), optional voice only says "Next: <move>" (`say()` in `usePlayer`). [RUN] Three cue lines are static per move. There is no halfway call-out, no "last 10 s" or "3-2-1" voice, no form reminder during work, no "switch to the heavier/lighter pair" call-out when tier changes, no spoken block summary. Voice is off by default. Photos exist for ~35 of 128 moves; the rest use a stick figure. [RUN] Cool-down is generic: a **lower-body** session ended with "Chest stretch" first (the same four stretches every time, no figure, no animation). The warm-up is also generic (6 drills) regardless of the target area.
**Proposal.**
1. Voice script v2 (all via `speechSynthesis`, no new dependency): "Next: goblet squat, 16 kilos"; at work start: one cue (rotating through the 3 cues, one per round); at halfway: "Halfway"; at 10 s: "Ten seconds"; at 3-2-1 spoken or beep; "Switch sides" on unilateral; "Last round" before round 2 of the final block.
2. Weight-change call-out: when the next move uses a different tier, show "Swap to the heavier pair" during rest.
3. Area-matched cool-down: pick 4 stretches covering the muscles actually worked (needs a `stretch` tag per area; M). Warm-up should prime the first block's pattern.
4. Voice on by default on first launch with an easy off switch, or ask in the first-launch sheet.

### P16. Share / export / social: nothing, and that is probably right for now, except one cheap thing. (Low to Medium, effort S)
Skip feeds and leaderboards (PRD non-goal; keep it). Add only: **share a session card** (canvas to PNG via `navigator.share`) after a session: area, minutes, moves, a PR. This is free marketing if the app is ever shared and a personal-pride mechanic for the owner. Add "Share this workout" on Your workout as plain text ("Chest, Arms + Back, 30 min: Floor press, Hammer curl...") for a training partner.

### P17. Notifications and reminders: PWA limits are real; use calendar/Web Push selectively. (Medium, effort M)
- Web Push works on installed iOS PWAs (16.4+) and Android Chrome, but needs a push server or a Notification Trigger, and this app has no backend (PRD constraint). Local scheduled notifications are not reliable in PWAs.
- Practical alternative without a backend: **"Add to calendar" (.ics)** from Home: "Rep Coach, Mon/Wed/Fri 7:00" with the app URL. Reliable, zero infra, uses the phone's own reminder system. Effort S.
- Defer real push to v2 when sync exists.

### P18. Integrations: Apple Health / Google Fit are not available to a PWA. (Low now)
Alternatives: export a **.fit or .tcx** workout summary (S to M) and a CSV for manual import to Strava/other; or wrap with Capacitor in v2+ to get HealthKit. Do not chase this before P1 and P13.

### P19. Music/tempo integration is absent. (Low to Medium, effort M)
The Rep pace is a fixed 3 s per rep (some 2, some 5). Many HIIT users train to music. Option: a "tempo click" (soft metronome at the move's tempo) toggle; and ducking-friendly beeps. No music-app integration is possible from a PWA; do not promise it. Playing a short, soft tick on each rep (opt-in) would turn the pace guide from visual to audible, which suits hands-free use.

### P20. "Repeat last" does not repeat. (Low to Medium, effort S)
**Evidence.** [RUN] Tapping Repeat last on "Chest, Arms + Back · 15 min" produced a *different* set of moves (new seed). This is arguably a feature (freshness) but the label promises a repeat. Users who liked a session cannot redo it.
**Proposal.** Rename to "Same again: Chest, Arms + Back · 15 min" and add a secondary action "Redo that exact workout" in History row detail (store the seed, which is already in `workoutId`).

### P21. Sustained interruptions and resume are good; but partial credit is binary. (Low, effort S)
**Evidence.** [SRC] Skipped steps do not count; under half done = "Ended early", no rating. [RUN] Skipping through every step and ending logs nothing (returns to Your workout, no record). That is consistent, but a user who does only the main block and skips cool-down gets no mention. Suggest a gentler "You did 22 of 31 min" card and logging it (it already logs when moves > 0).

### P22. Rating UI labels are ambiguous. (Low, effort S)
"Too easy / Just right / Too hard" is clear, but the sub-labels "Step it up / Keep it / Ease off" are verbs that the user cannot connect to a consequence (see P5). Also the rating bar overlaps the dumbbell card on the first-session Done screen [RUN].

### P23. Video/photo guidance depth is the biggest content gap vs competitors. (High for new users, effort L)
**Evidence.** [RUN] Photos exist for roughly 35 of 128 moves (`public/photos`, 71 files); `SOURCE.txt` flags a licence doubt. All others show a stick-figure animation with three cues. No "common mistakes", no regression ("too hard? try X") or progression ("too easy? try Y"), no breathing cue. The Swap list offers alternatives but not as principled regress/progress.
**Proposal.** Add `regress`/`progress` move ids per move (M, content work for 128 moves; start with the 40 most-used) and a "Too hard? Try X" chip in the move sheet. Add one "common mistake" line (S per move, can be generated and reviewed). Resolve the photo licence before any sharing; the PRD's own licensing section says so.

### P24. The `value` and rep-pace feature set is differentiated; protect it. (Insight)
No competitor in the list offers *randomised, timed, no-repeat dumbbell sessions that run themselves with a pace guide*. Fitbod picks sets and reps but you tap to log; Strong/Hevy are loggers; NTC/Peloton are video; 7-Minute is fixed and tiny. The differentiated promise is "open, tap, train, never think". Every addition above should be judged by whether it adds a tap to that path. P1 to P3 can be added **without adding a tap** (they run on data the app already has).

---

## 4. Competitor comparison

| App | What it does that Rep Coach lacks | What Rep Coach does that it does not |
|---|---|---|
| Fitbod | Per-muscle recovery/fatigue model; logs sets x reps x kg; auto-progression; equipment profiles; "why" breakdown | Fully timed hands-free sessions; no logging burden; works offline, no account/subscription |
| Strong / Hevy | Per-exercise history, PRs, charts, routines, rest timer, export CSV, social | Generated sessions (no routine building), pace guide, no data entry mid-set |
| JEFIT | Huge exercise DB with images, community routines, body-part heatmap | Zero setup; opinionated format; lighter |
| Nike Training Club | Programmes (multi-week), trainer video and voice, badges, onboarding by goal | No video dependency, offline, dumbbell-focused, randomised freshness |
| Apple Fitness+ | Health integration, rings, music-synced, instructor presence | Not platform-locked, runs on any phone |
| 7-Minute Workout | Tiny, simple, voice; very low barrier | 15 to 60 min structured blocks, weights, variety |
| Peloton Strength | Instructor energy, leaderboard, weekly programme, class variety | No subscription, no screen-watching |
| DanielPT (the muse) | Charismatic form demos, named programmes | Select-your-area generator, shuffle, resume |

**Double down on:** hands-free timed sessions, randomisation with no repeats, the pace guide, offline/no-account, and the 3-tap path. **Do not copy:** feeds, leaderboards, subscription, video libraries.

---

## 5. Prioritised opportunity list (impact vs effort)

| Rank | ID | Opportunity | Impact | Effort | Notes |
|---|---|---|---|---|---|
| 1 | P4 | Show `value`/`secondary` and a plan sentence ("why these moves") | High | S | Data already exists |
| 2 | P13 | Export/Import backup | High (protects everything) | S | ~60 lines |
| 3 | P1 | Log weights per move, volume, PRs on Done | Critical | M | Foundation for P2, P5, P7, P14 |
| 4 | P6 | Weekly-consistency streak + non-punishing copy + milestone message | High | S to M | Replaces daily streak headline |
| 5 | P3 | "Suggested today" card + fix Repeat last | High | M | 2-tap start |
| 6 | P5 | Safer level rating: explain, hysteresis, cap weight jump | High | S to M | Safety + trust |
| 7 | P8 | First-launch equipment sheet; snap to owned pairs | High | M | Fixes unsafe default weights |
| 8 | P2 | History detail + body-part balance strip | High | M | After P1 |
| 9 | P15 | Voice script v2, tier-change call-out, area-matched cool-down | Medium-High | M | Core hands-free promise |
| 10 | P9 | Injury/limitation tags and "sore today" chips | High | M | Content tagging |
| 11 | P10 | Welcome back / ease-in after a gap | Medium | S | |
| 12 | P17 | Calendar (.ics) reminders | Medium | S | Backend-free |
| 13 | P7 | Anchor lifts, weekly rhythm, deload | High (long term) | L | Phased |
| 14 | P11 | 10 min "Snack" length, travel presets | Medium | M | Test first |
| 15 | P16 | Share session card/plain-text workout | Low-Med | S | |
| 16 | P23 | Regress/progress + common mistakes content | High for new users | L | Content |
| 17 | P19 | Opt-in tempo tick | Low-Med | M | |
| 18 | P18 | Health export (.tcx/CSV) | Low | M | |

---

## 6. Text wireframes for the biggest screen changes

**Home (proposed)**
```
 Rep Coach                        [gear]
 +----------------------------------+
 | 3 of 4 this week   5-week run    |
 | M T W T F S S                    |
 | o . o . o . .                    |
 +----------------------------------+
 +----------------------------------+
 | Suggested today                  |
 | Back + Arms · 30 min      [ Go ] |
 | Back hasn't been trained in 6 d  |
 +----------------------------------+
 [ Same again: Chest · 30 min     > ]
 What else? Pick one or more
 [Full body][Upper body]
 [Lower    ][Chest    ] ...
 [History]  [Settings]
```

**Your workout (proposed)**
```
 < Back + Arms · 30 min
 31 min incl. warm-up & cool-down
 "Heavy pulls first, arm isolation next,
  core closes each block."
 [Timing ...]  [Shuffle]
 Show moves v
 Block 1
  Bent-over row       14 kg   (H)
   Builds mid-back thickness. Also: biceps
```

**Done (proposed)**
```
 Session 12 · Back + Arms · 31 min
 14,200 kg lifted (+8% vs last Back day)
 New best: Hammer curl 12 kg
 How was it?  [Too easy][Right][Too hard]
 "Right keeps your weights. Too easy raises
  them next time."
```

---

## 7. Assumptions to test (nobody has tested these)

1. **Two choices are enough.** Is "what to train today" actually the hard choice (suggest P3)? Test: A/B an auto-suggested Go versus the tile grid; measure sessions per week.
2. **Randomisation beats repetition.** Does never-repeating keep the owner engaged, or does the lack of a repeatable lift stall strength? Test: 4 weeks with anchor lifts vs 4 weeks fully random; compare weights and enjoyment.
3. **Pace guide is trusted.** Does "Rep 3 of 13" at 3 s/rep match real tempo, and do users change reps with load? Test: ask 5 sessions' worth of users to compare guide vs actual.
4. **Self-rating is a reliable progression signal.** Test: compare level moves to logged weight changes; count "too easy then too hard" oscillation.
5. **Weight suggestions are safe and plausible.** Level scale (0.65/1.0/1.3) and base kg values are "deliberately cautious" but untested on real people; verify against a few trainees with different strength.
6. **Daily streak motivates.** Likely false for 3 to 4 days/week trainers (P6). Test weekly vs daily framing.
7. **10 min sessions would unlock extra sessions.** Currently untested because 15 min is the floor.
8. **Voice coaching raises adherence.** Voice defaults to off; test default-on.
9. **Wake lock and audio work on a real phone.** CLAUDE.md states sound, vibration and wake lock are not yet checked on a real phone. [RUN] My run showed "This phone may dim the screen" on the desktop emulation. This must be validated on iOS Safari (installed PWA) and Android Chrome before any of the above matters, including whether beeps survive a locked screen.
10. **PWA storage persistence.** iOS may evict storage; test a 2-week idle on iOS.
11. **A friend with no explanation can start a workout.** Run a 5-minute unmoderated first-use with 3 people (Rosa persona).

---

## 8. Five-question interview guide (15 min, ideally with someone who is not the owner)

1. "Think of the last time you started a home workout and then did not finish or did not start. What happened in the 2 minutes before?" (decision fatigue, friction, motivation)
2. "Show me how you decide what to train on a given day. What do you look at? What do you worry you are neglecting?" (balance, planning, trust)
3. "When you lift, how do you know whether to go heavier next time? Where do you record it, if anywhere?" (progression, logging tolerance)
4. "Hand them the app cold. Think aloud: what do you expect each tile and each screen to do? What would make you trust this plan?" (comprehension, trust, why-explanations)
5. "Tell me about a time something (injury, travel, a bad week) broke your routine. What got you back, and what would an app have to do to not make that worse?" (returning, injury, non-punitive streaks)

---

## 9. Top 5 (do these first)

1. **P1 + P4: Remember and explain.** Log weights per move (volume, PRs on Done) and surface the existing `value`/`secondary` text. Together they turn a runner into a coach: you see progress, you understand the plan. No new taps.
2. **P13: Export/Import backup.** Small, and it protects the asset the other items create.
3. **P3 + P6: Today and consistency.** Suggested-today card, fix Repeat last, and weekly-consistency framing with a non-punishing streak.
4. **P5 + P8: Safe loads.** First-launch equipment sheet (snap to owned pairs) and a rating that explains itself and does not jump weights 30% on one tap.
5. **P15: Voice coaching v2.** Halfway, 10 s, switch, next move with kg, tier-change call-out, area-matched cool-down. This deepens the one thing competitors do not offer: a truly hands-free session.

## 10. Bigger bets

- **Smart programme mode (L).** Optional 4-week block built from the same generator: anchor lifts, weekly Push/Pull/Legs rhythm, auto-deload. Answers the PRD open question without losing "random" as the default.
- **Per-muscle fatigue and recovery model (L).** Fitbod-style: use logged volume per area over the last 72 h to pick today's focus and moves. Builds on P1 and P3.
- **Filmed move loops (L).** PRD v2 plan; start with the 30 most-used moves; closes the form-guidance gap and the photo-licence doubt at once.
- **Sync and accounts (L).** Supabase or file-based sync so history survives phones; unlocks reminders via real push.
- **Shareable programmes / partner mode (L).** Share a workout link or code with a friend (no accounts: encode the seed + settings in the URL so the generated workout is reproducible, since `generate()` is pure and seeded). That is a clean, backend-free social feature and uses an existing strength of the architecture.
- **Capacitor wrapper (L).** Gains HealthKit/Health Connect, reliable reminders and real haptics/audio ducking, if the app goes beyond personal use.
