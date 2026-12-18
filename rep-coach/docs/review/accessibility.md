# Rep Coach: Accessibility, inclusivity and copy review

Lens: WCAG 2.2 AA with a mobile bent, plus inclusivity and content. Reviewer 6 of 6. Read-only: no file under src/, public/ or config was changed.

## Method and limits (read this first)

- Code read in full: src/screens, src/player, src/components, src/figures, src/data (drills, reps, weights, photos, exercises.json), src/db, src/store, index.html, index.css, vite.config.ts, dist/manifest.webmanifest.
- Contrast ratios computed from the Tailwind palette hex values against the actual class pairs in the code (slate-950 page, card approx #18233a). Treat as +/-0.1.
- **Live browser testing on check.localhost:4178 was NOT possible.** The Browser pane hit its tab cap (6 tabs: five check.localhost tabs belonging to other reviewers and the owner's localhost:4178). I did not touch any of them. So these are unverified live and flagged "(static)": 200% zoom, landscape, 320px reflow, real accessibility tree output, focus order, reduced-motion emulation. The ARIA findings follow from the markup and the ARIA spec, but should be confirmed with VoiceOver/TalkBack. Two photos were viewed to assess representation.
- Severity: Critical (blocks a user group), High (WCAG AA failure or serious barrier), Medium, Low.

## Findings

### Screen reader, focus and structure

**A1. Sheets are not modal dialogs. High. WCAG 2.4.3, 2.1.1, 4.1.2**
Evidence: src/components/ui.tsx:46-57. `role="dialog"` with no `aria-modal`, no focus move on open, no focus trap, no Escape handler, no focus restore, background not `inert`. Grep finds no `.focus(`, `autoFocus`, `inert`, `Escape` or `keydown` anywhere in src.
Why: a screen-reader or keyboard user opens "Choose time" or "Timing" and stays focused on the button behind it; Tab walks the hidden page.
Fix: on open focus the h2 (tabIndex -1); `aria-modal="true"`; set `inert` on the page root while open; Escape closes; restore focus to the opener on close. Put Close at the bottom as well (see A14). Effort: M.

**A2. No focus or announcement on screen change. High. WCAG 2.4.3, 4.1.3, 2.4.2**
Evidence: App.tsx:26-28 only scrolls to top. Screens swap with no router; the focused element is unmounted so focus falls to body. `<title>` stays "Rep Coach" (index.html:12).
Why: a TalkBack user taps History and hears nothing.
Fix: on `screen` change set `document.title` ("History - Rep Coach") and focus the new h1 (tabIndex -1). Effort: S.

**A3. The timer never announces work, rest or switch. Critical for blind users. WCAG 4.1.3, 1.3.1**
Evidence: Ring.tsx:10 `role="timer"` (implicit `aria-live=off`, correct to avoid per-second chatter) but there is no other live region in the player. Heading.tsx h1 changes silently. grep: the only `aria-live` in the app is TimingSheet.tsx:21.
Why: a screen-reader user cannot know a step changed unless they re-navigate.
Fix: one visually hidden `role="status"` in Player that is updated only on step change: "Work. Goblet squat. 40 seconds." / "Rest. 15 seconds. Next: Reverse lunge." / "Switch sides." plus "10 seconds left" once. Do not update per second. Suppress when the app's own voice is on to avoid double speech. Same node announces "Paused" and "Resumed". Effort: S.

**A4. Icon art inside buttons pollutes the accessible name. High. WCAG 2.5.3, 1.1.1**
Evidence: MoveArt.tsx / Figure.tsx:28 `role="img" aria-label="<move> demonstration"`. Used inside the Home tile buttons (Home.tsx:52) and MoveRow header button (MoveRow.tsx:22). The "Chest" tile is named "Incline dumbbell press demonstration Chest". History rows (History.tsx:32) announce a "Bent-over row demonstration" for a Back session.
Why: wrong, long names; voice-control "tap Chest" works poorly; misleading.
Fix: `aria-hidden` and no role on art used as decoration (add a `decorative` prop to Figure/MoveArt). Effort: S.

**A5. Photo demo exposes both images, and the labels flip. Medium. WCAG 1.1.1, 1.3.1**
Evidence: PhotoDemo.tsx:13-19 both `<img>` always have alt ("..., start position", "..., finish position") with the hidden one at opacity-0, so a screen reader reads both every time. The Start/Finish label is a visual span. Alt describes only the position name, not what to look for.
Fix: wrap in one `role="img"` with `aria-label` "Goblet squat: start and finish positions alternate", children `aria-hidden`; the cues list carries the real instruction. Effort: S.

**A6. Calendar and week strip hide "trained" from assistive tech. High. WCAG 1.3.1, 4.1.2**
Evidence: Calendar.tsx:40 and StreakCard.tsx:34 put `aria-label` on a plain `<span>`. ARIA 1.2 prohibits naming a generic element, so most readers ignore it; untrained days read as a bare number. Weekday initials M T W T F S S are ambiguous and read as letters. Trained state is a lime fill versus no fill; today is only a 2px 70%-lime ring (StreakCard.tsx:33).
Fix: add visually hidden text ("trained" or "not trained", full weekday name via `Intl.DateTimeFormat`, "today") inside each cell; or `role="img"` with label. Give trained days a check or dot shape as well as fill, and mark today with a shape (underline). Effort: S.

**A7. Error banner is a button with role=alert and may be off-screen. Medium. WCAG 4.1.3, 1.4.13-ish**
Evidence: App.tsx:35 `<button role="alert">` overrides button semantics; banner sits at the top of the flow, so when Settings is scrolled the user never sees "That change could not be saved."
Fix: `<div role="alert">` with a separate Dismiss button; make it `sticky top-0`. Effort: S.

**A8. Landmarks and headings. Low-Medium. WCAG 1.3.1, 2.4.6**
Evidence: Player.tsx has no `<main>`; the Page `<footer>` (ui.tsx:38) holds the primary action and the "How was it?" h2, which makes a contentinfo landmark out of a CTA. Heading.tsx:18 renders an empty h1 when a work step has no move. Home h2 "What are we training? Pick one or more" is a label, not a section title. Settings groups (Level, kg/lb, timing length) use h2 plus aria-pressed buttons, not a labelled group.
Fix: wrap Player in `<main>`; footer to `<div>`; `role="group" aria-labelledby` on the pressed-button sets. Effort: S.

**A9. Switch hints are not associated. Low. WCAG 1.3.1, 3.3.2**
Evidence: Settings.tsx:38 explains only the bench switch, in a paragraph outside the group. "Low-impact mode" and "Beeps" have no explanation. Fix: per-switch description via `aria-describedby`. Effort: S.

### Colour and contrast

Measured ratios (text 4.5:1, UI/graphics 3:1):

| Pair | Where | Ratio | Result |
| --- | --- | --- | --- |
| white on red-600 | Heavy chip | 4.83 | pass (marginal) |
| slate-950 on yellow-400 | Medium chip | 13.2 | pass |
| slate-950 on green-500 | Light chip | 8.85 | pass |
| white on slate-600 | Bodyweight chip | 7.58 | pass |
| slate-400 on slate-950 / card | labels, hints | 7.9 / 6.1 | pass |
| slate-500 on card | Calendar weekday letters | 3.29 | **FAIL text** |
| slate-500 on slate-950 | zero-streak flame and label | 4.24 | borderline, fail for small text |
| lime-300 on card | Rep counter | 12.0 | pass |
| sky-300 on slate-950 | side text | 12.1 | pass |
| slate-950 on lime-500 | primary buttons | 10.2 | pass |
| white on red-700 | error banner | 6.47 | pass |
| ring: lime-400 / sky-400 / slate-500 vs bg | work / water / rest | 13.4 / 9.4 / 4.24 | pass 3:1 |
| red-600 vs green-500 | Heavy vs Light chip fill | 2.12 | colour-only risk |
| slate-700 switch track vs card | Switch (off) | 1.5-1.7 | **FAIL 1.4.11** |
| card edge vs page | card boundary | about 1.2 | decorative, acceptable |
| progress bar white/15 vs page | upcoming blocks | about 1.3 | fails 1.4.11 if read as info (aria-hidden, text label exists) |

**A10. Low-contrast text and controls. Medium. WCAG 1.4.3, 1.4.11**
Evidence: Calendar.tsx:30 `text-slate-500` (3.29:1); StreakCard.tsx:30 `text-xs` 12px slate-400 (passes, but 12px is below comfortable size); Switch.tsx:8 off-track slate-700 (1.5:1 against the card); Progress.tsx:25 upcoming segments.
Fix: slate-400 for weekday letters; off-track slate-500 or add a 1px slate-400 outline; give the upcoming segment white/35. Effort: S.

**A11. Tier (Heavy/Medium/Light) is colour-only and unexplained. Medium. WCAG 1.4.1**
Evidence: TierChip.tsx:5-16, 15. Since the label became a weight ("14 kg"), the red/yellow/green is the only tier signal and nothing explains it. Red and green differ by 2.1:1 luminance, so deuteranopes see similar chips. The number carries the real info, so it is not blocking, but the colours are a meaning with no key.
Fix: add a short text or glyph suffix (H/M/L letter, or "heavy" via `aria-label` and a small label), or drop the colour-as-meaning and say it once in a legend. Screen reader should hear "14 kg, heavy". Effort: S.

**A12. Ring state is colour plus text, which is good. Low.** Work = lime, rest = grey, water = blue, and the h1 names the state, so 1.4.1 passes. Keep. Note rest grey (4.24:1) is the weakest; use slate-400.

### Motion

**A13. Reduced motion is half-handled. High. WCAG 2.3.3 (AAA but expected), 2.2.2**
Evidence: index.css:78-84 disables the CSS entrance animations only. No `matchMedia('(prefers-reduced-motion)')` anywhere. useSeconds.ts runs a requestAnimationFrame loop for every figure, forever (MoveRow open figure has no pause control at all); PhotoDemo crossfades every 1.6s; Ring.tsx:22 transitions dashoffset; chevron rotates (Workout.tsx:66).
Why: looping body animation next to text is a vestibular and attention barrier; in-player the Pause button does freeze it, which is good.
Fix: a `useReducedMotion` hook. When true, `Figure` and `PhotoDemo` show static Start and Finish frames (FormGuide already exists) and the ring has no transition. Add a Settings toggle "Animations: on/off" that overrides. Effort: M.

### Touch, reach and layout

**A14. Close and Back at the top of the screen. Medium. one-handed reach, WCAG 2.5.8**
Evidence: ui.tsx:51 sheet Close is top-right; ui.tsx:31 Page Back is a 48px circle top-left on History, Settings, Workout. Sizes themselves pass 24px and 44px: buttons are `min-h-14` (56px), Back 48px, steppers 56px wide. The primary actions are well placed at the bottom (Home tiles `mt-auto`, Go, Controls), which is a strength.
Fix: add a bottom "Close" to sheets (or make a swipe-down and a large backdrop target, which exists); consider a bottom "Back" in the Page footer or accept system Back (see A15). Effort: S.

**A15. System Back leaves the app from every screen but the player. Medium. WCAG 3.2.x predictability**
Evidence: store `go()` never touches history; only usePlayer.ts:63-72 pushes state. On Android, Back from Settings or the Workout preview exits the PWA and drops the workout preview.
Fix: push a history entry per screen or sheet and handle popstate in `go`. Effort: M.

**A16. Portrait lock blocks landscape. High. WCAG 1.3.4**
Evidence: vite.config.ts `orientation: 'portrait'`, so the installed Android PWA cannot rotate. Propping the phone sideways against a bottle or mounting on a stand is common mid-workout, and some users have their device fixed in landscape (e.g. wheelchair mounts). The player is a tall stack (progress, 22dvh demo, heading, ring, cues, controls) that (static) will be cramped in a 360px-high viewport.
Fix: remove the lock; add a landscape layout for the player: demo + cues left, ring + controls right (`landscape:` variant). Effort: M.

**A17. Possible overflow at 320px and large text. Medium (static). WCAG 1.4.4, 1.4.10**
Evidence: Settings.tsx:26-28 three level buttons at `px-1 text-base`, each about 90px wide at 320px, with "Intermediate" (about 100px at 16px semibold) which cannot wrap. Body is `text-lg` in rem so it scales with the OS font size (good), viewport allows zoom (good), but fixed `min-h`/`dvh` heights (Player.tsx demos `h-[22dvh]`, `h-[20dvh]`) and 3-4 column button grids (LengthSheet, TimingDefaults, Done ratings) will clip or squeeze at 200% text. Verify live.
Fix: `grid-cols-1` fallback under 360px or `flex-wrap`, `min-w-0`, `break-words`; shorten "Intermediate" to "Medium" or use `text-sm`. Effort: S.

### Sound, haptics, voice

**A18. Cues for deaf/hard-of-hearing users and iPhone. High. WCAG 1.3.3, 1.4.1, 2.2.x**
Evidence: audio.ts: beeps via Web Audio; vibration via `navigator.vibrate`, which is not supported in iOS Safari/PWA at all, and Web Audio is muted by the iOS silent switch. On an iPhone with the ringer off, the only transition cue is visual. The visual cues are decent (h1 changes, ring colour), but there is no attention-grabbing visual event at a transition and the ring text is the only countdown signal.
Fix: a full-screen colour flash (opacity pulse, reduced-motion safe) and a large "GO"/"REST"/"SWITCH" word for 1s at each transition; a Settings "Flash screen on change" toggle; a note on iPhone that the silent switch mutes beeps. Effort: M.

**A19. Voice is too thin for eyes-off use. High (blind or visual-impairment, or phone across the room). WCAG 1.2.x intent**
Evidence: usePlayer.ts:96 speaks only `Next: <name>` and only when `settings.voice` (default off, DEFAULT_SETTINGS in db.ts). cues.ts: on a step change that is not work it yields `['rest','announce']`, so at **warm-up start the voice says "Next: Floor press"** with a rest-tone beep instead of "Warm up", and at the cool-down start the beep fires but nothing is said. Work, rest, switch sides, halfway, "3, 2, 1", "pause", and "done" are never spoken. `say()` sets no `lang`, rate, or voice; move names like "RDL", "21s curl", "Z press", "1.5-rep goblet squat", "Figure-8" are read poorly.
Fix: a "Voice coach" level setting: off / next move only / full. Full says "Warm up, 3 minutes", "Work: Goblet squat", "Halfway", "Rest 15 seconds, next: ...", "Switch sides", "3, 2, 1", "Cool down", "Workout complete". Add a spoken-name field in exercises.json for awkward names. Set `utterance.lang = document.documentElement.lang`. Effort: M.

**A20. Beep identity depends on pitch alone. Medium. WCAG 1.4.1 (analogue)**
Evidence: audio.ts: tick 880 Hz, work 1320 Hz, rest 520 Hz, switch two beeps; people with hearing loss in high or low bands may miss one of them. Vibration patterns for work and rest are identical (200ms) (usePlayer.ts:99), so a haptic user cannot tell work from rest.
Fix: distinct vibration patterns (work: one long, rest: two short, switch: three); keep the count-in ticks audible but quiet. Effort: S.

### Time limits and destructive actions

**A21. End-workout confirm times out in 3s and is silent. Medium. WCAG 2.2.1, 3.3.4, 4.1.3**
Evidence: Controls.tsx:19-23, 41-43. First tap changes the label to "Tap again to end" in the same button, with a 3s revert. Slow motor users and screen-reader users (focus stays, label change may not be spoken) can miss it. Good idea otherwise (protects against accidental taps).
Fix: 6s; announce via the status region; or use a confirm sheet with "Keep going" (primary) and "End workout". Effort: S.

**A22. No way to delete, export or undo history. Medium. WCAG 3.3.4**
Evidence: History.tsx is read-only; Settings has no reset, delete or export. There is no destructive delete in the app, so nothing needs "undo", but the user cannot remove a mistaken session (which also skews the streak and variety engine) or take their data out of IndexedDB.
Fix: Delete a session with 6s Undo toast; Export JSON; "Erase all data" with a type-to-confirm sheet. Effort: M.

**A23. "Back" in the player restarts the step, not the previous step. Medium. WCAG 3.2.4, 2.4.6 (labels)**
Evidence: usePlayer.ts:159 `back: () => jump(position.index)` restarts the current step; the control shows a rewind icon and the label "Back" (Controls.tsx:28-31), which also collides with the page-level "Back" (leave screen) and the phone Back (pauses).
Fix: rename "Restart" with a restart icon, and add a real "Previous" if wanted. Effort: S.

### Inclusivity, cognitive load, units and locale

**A24. Jargon. Medium. WCAG 3.1.5 (reading level, AAA) / cognitive**
Evidence: summary.ts:32 shows "3 bundles x 2 rounds + finisher · 12 moves", "4 giant sets", "superset"; MoveList.tsx "Block 2 · 2 rounds"; Heading.tsx "Block rest", "Change moves"; Settings "Level"; TierChip implied H/M/L/BW; exercise cues like "Head through at the top", "RDL", "AMRAP"-style hints, "Hex press", "Z press", "Tate press", "Svend press" with no explanation.
Fix: say what happens: "4 rounds of 3 moves, twice through, then a 5-move finisher". Replace "bundle/giant set/superset" in user copy (keep internally). Add a plain explainer line under the summary. Effort: S.

**A25. Streak model punishes rest days. Medium. inclusivity / motivation**
Evidence: streak.ts counts strictly consecutive days. Missing one day resets to 0 and the flame turns grey, with the text "0 day streak" (StreakCard.tsx:16,20). Rest days are healthy; this penalises injury, illness, carers, shift workers, and people with fluctuating conditions.
Fix: weekly streak ("3 weeks in a row with 2+ sessions") or allow 1 rest day per 2; zero state says "Ready when you are". Effort: M.

**A26. Units, week start, locale. Medium. WCAG 3.1.x, i18n**
Evidence: `units: 'kg'` default regardless of locale (db.ts); lb steps use US-style plate list (db/weight.ts: 2.5,5,8,10,12...) but no stone/pound option for UK users; the weight stepper steps through the generic size list, not the user's own dumbbells (`stepKg` uses SIZES not `sizesFor`); Calendar.tsx:13 and StreakCard hard-code Monday start and English `['M','T',...]` initials, while dates use `toLocaleDateString(undefined)` (good); `lang="en"` set (good); no manifest `dir`. Numbers have no `Intl.NumberFormat` (decimal comma not shown: "12.5 kg" displayed as 12.5 to French users, and `type=number` inputs accept their local format inconsistently).
Fix: default unit from `navigator.language` (US/Liberia/Myanmar to lb); derive weekday initials and week start via `Intl.Locale(...).weekInfo`; step the weight stepper through `sizesFor`; format with Intl. Effort: M.

**A27. Representation in photos. Medium. inclusivity**
Evidence: public/photos (viewed russian-twist-0 and lateral-raise-1; the other 33 sets are from the same free-exercise-db / Bodybuilding.com library per SOURCE.txt): a young, muscular man in a commercial gym with a red wall and branded kit; some show brand logos. The stick figure is neutral and good. Mixing a single male model photo with neutral drawings across moves sets a gendered default ("this is what it looks like") for 35 of 128 moves. There is also the licence doubt in SOURCE.txt.
Fix: prefer the neutral figure everywhere, or add the Settings option "Show photos"; commission or licence a diverse set (women, older adults, larger bodies, adaptive variations). Effort: L.

**A28. No regressions or easier variations offered. Medium. inclusivity**
Evidence: Level is Beginner/Intermediate/Advanced only; Low-impact mode exists (good); there is no "seated", "no floor work", "no kneeling" or injury filter, and `chair-dip`, `incline-push-up`, `bulgarian-split-squat` etc. assume ability. Swap list shows names only.
Fix: a "Can't do this?" per-move option with an easier alternative and a note; floor-free mode. Effort: L.

**A29. Left-handed and one-hand use. Low.** Layout is symmetric and bottom-anchored; nothing handed. Swipe-free. Good. The only handed element is the top-left Back (A14).

### Error messages, empty states, other

**A30. Errors and empty states. Low-Medium. WCAG 3.3.1, 3.3.3**
Evidence: useApp.ts:89,119,201 messages: "That change could not be saved.", "Storage is unavailable, so history and settings will not be saved.", "This session could not be saved." give no cause or action. DumbbellFields.tsx: no validation message for non-numeric or negative input; ordering (largest to smallest) is not enforced. Empty history copy is fine ("No sessions yet. Your first one starts the streak."). "No other move fits here." has no next step.
Fix: see the copy table. Effort: S.

**A31. Weak voice and sound defaults. Low.** Beeps default on; voice off and undiscoverable. Add a one-time hint on the first Go: "Want the next move read out? Turn on Voice in Settings."

**A32. Wake-lock warning is easy to miss. Low.** Player.tsx:51 "This phone may dim the screen. Turn auto-lock off." is small slate-400 text at the bottom. Fine for sighted, but not live: use a status role and a plain next step ("Settings > Display > Auto-lock > Never").

**A33. Photos and motion for photosensitivity. Pass.** No flash rate above 3 per second; the crossfade is 1.6s hold with a 0.3s fade. Keep when adding the flash cue (A18): use a single slow pulse.

**A34. Things that are good (keep).** `lang="en"`; zoom allowed; `aria-pressed` on tiles with a check badge (not colour-only); `aria-expanded` on disclosures; icon buttons have labels (Back, Lighter, Heavier, Less/More X, Previous/Next month); icons `aria-hidden`; native checkbox `role=switch` with 56px target; stat blocks use `dl`; tap targets at least 48px everywhere; large type; `touch-action: manipulation`; timestamp timer; stepper buttons disable at limits.

## Top 5

1. **A3 + A19:** Make the player work without sight. A single polite live region for step changes, and a full voice mode (work, rest, switch, halfway, count-in, done) instead of "Next: X" that mis-fires at warm-up start.
2. **A1 + A2:** Real modal sheets (focus in, trap, Escape, restore, `inert` background) and focus plus document title on every screen change.
3. **A18 + A20:** Visual and distinct haptic transition cues, because iOS has no vibration and silent mode mutes beeps, which leaves deaf and iPhone users with ring colour only.
4. **A13 + A16:** Honour reduced motion for figures and photos, and drop the portrait lock with a landscape player layout.
5. **A4 + A6:** Fix accessible names: decorative art out of button names; calendar and streak "trained" state as real text.

(Runners up: A10 contrast fixes, A24 jargon, A25 streak model, A22 history control.)

## Copy rewrite table

| Where | Now | Rewrite | Why |
| --- | --- | --- | --- |
| Home h2 | What are we training? Pick one or more | What are we training today? Pick one or more. | Complete sentence, warmer |
| Home button | Choose time | Choose length | The sheet is labelled min, and "time" reads as clock time |
| Home nav | history / settings (lowercase by CSS) | History / Settings | Exposed text should be proper case |
| Length words | Quick / Solid / Full / Big | Quick / Standard / Long / Extra long | "Solid", "Big" are vague; minutes shown anyway |
| Workout summary | 4 giant sets x 2 rounds + finisher · 21 moves | 4 rounds of 4 moves, done twice, then a 5-move finisher. 21 moves in all. | Removes "giant set", "bundle", "superset" |
| Workout timing | 40s work · 15s rest · 25s between blocks · 2 rounds | 40s work, 15s rest, 25s between groups, 2 rounds | One term for the idea ("group" instead of block) |
| Move list header | Block 2 · 2 rounds | Group 2 of 4 · 2 rounds | Matches player |
| Button | Go | Start workout | "Go" is fine visually, but the name for SR and clarity |
| Undo | Undo shuffle | Undo shuffle | Keep |
| Player states | Block rest / Change moves | Rest between groups / Switch exercise | Plain words |
| Player | PAUSED | Paused (and announce it) | Shouting; the status region also needs it |
| Player | Back | Restart | It restarts the step (A23) |
| Player | Skip | Skip to next move | States the result |
| Player | Tap again to end | Tap again to end the workout | Clarity, plus 6s |
| Player | This phone may dim the screen. Turn auto-lock off. | Your screen may dim during the workout. Set auto-lock to Never in your phone settings. | Says where |
| Player | Side 1 of 2 · switch sides in 12s | First side · switch in 12s | Shorter, readable at distance |
| Player | Aim for 8 reps / Rep 3 of 8 | Aim for 8 reps / Rep 3 of 8 | Fine; add "at an easy pace" once |
| Done | Done (title and button) | Workout complete / Finish | Title and button are the same word |
| Done | Nice work. | Nice work. That's another one done. | Optional warmth |
| Done | Ended early. | Stopped early. That still counts. | Non-judgmental |
| Done | Too easy / Step it up | Too easy / Make it harder | "Step it up" can sound like a reprimand |
| Done | Too hard / Ease off | Too hard / Make it easier | Parallel and plain |
| Done | Just right / Keep it | Just right / Keep it the same | |
| Done | Skip rating | Not now | Softer |
| Streak 0 | 0 day streak | Ready when you are | Avoids a failure number |
| Streak | day streak | days in a row | Plain; later "weeks in a row" |
| History empty | No sessions yet. Your first one starts the streak. | No workouts yet. Your first one will show up here. | Streak not the main reason |
| History | Too easy / Just right / Too hard | You said: too easy | Clarifies it is the user's rating |
| Settings | Level | Experience level, with a line: "Rep Coach adjusts this after each workout. You can change it." | Silent level change surprise |
| Settings | Beeps | Beeps (sounds at the start of work, rest and the last 3 seconds) | |
| Settings | Voice for next move | Voice coach (reads out the next move) | |
| Settings | Low-impact mode | Low-impact mode (no jumping) | |
| Settings | I have a bench | I have a bench or sturdy chair | Matches the helper text |
| Settings | Dumbbells | My dumbbells | |
| Dumbbell card | Enter up to three sizes and suggested weights will stick to them. Leave blank if yours adjust. | Enter up to three dumbbell sizes and we'll only suggest those. Leave blank if yours are adjustable. | Clearer |
| Dumbbell labels | Largest / Middle / Smallest | Heaviest / Middle / Lightest | "Largest" is ambiguous (physical size) |
| Weights | each hand / one dumbbell | a dumbbell in each hand / one dumbbell | |
| Errors | That change could not be saved. Tap to hide. | Couldn't save that change. Your phone may be low on space or in private mode. Tap to dismiss. | Cause plus action |
| Errors | This session could not be saved. | Couldn't save this workout to your history. Try again from History later. | |
| Errors | Storage is unavailable, so history and settings will not be saved. | Your phone is blocking storage, so history and settings won't be kept. You can still work out. | Reassures |
| Swap | No other move fits here. | No other move fits this spot. Try Shuffle instead. | Next step |
| Swap | Swap / Keep this move | Swap this move / Keep this move | |
| Cue | Drive up without clashing | Press up, keep the weights from touching | Unclear |
| Cue | Head through at the top | Push your head slightly forward of your arms at the top | Jargon |
| Cue | Set bench to about 30 degrees | Set the bench to a low incline, about 30 degrees | |
| Move names | Squeeze (hex) press, Tate press, Svend press, Z press, JM press, RDL, IYT | Add a short plain subtitle for each | Gym-insider terms |
| Voice | Next: Floor press (at warm-up start) | Warm up, three minutes. Then: Floor press. | Bug A19 |
| Sheet | Close | Close | Keep; add a bottom Close |
| Manifest | Timed dumbbell workouts that run themselves. | Timed dumbbell workouts that run themselves. Pick an area, pick a length, press start. | Optional |
| Calendar | M T W T F S S | Mon Tue Wed Thu Fri Sat Sun (visually short, full name for SR) | Ambiguity |
