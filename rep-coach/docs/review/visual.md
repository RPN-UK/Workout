# Rep Coach: visual design, brand, appeal and motion review

Reviewer lens: visual design, brand, appeal, motion. Read-only review; no source files were changed.

Method. Read CLAUDE.md, `src/index.css`, `components/`, `screens/`, `player/`, `figures/`, `public/`, `vite.config.ts`. Ran the production build at `check.localhost:4178` in headless Chrome (the shared Browser pane was at its tab cap, so I drove my own headless instance over CDP, same origin, fresh profile, 375x812 @2x and 360x640 @2x). Captured: Home, length sheet, Your workout (collapsed, moves open, move expanded), Settings, Player in warm-up, get-ready, work (photo), work (drawing), work (hold), work (one-sided, "Side 1 of 2"), rest, change moves, block rest, water break, finisher, cool-down, and Done. Time was advanced by offsetting `Date.now`, which the player is designed to support. Not captured visually (read from code instead): paused state, History with data, the Timing sheet. Haptics and sound are code-reviewed only.

Verdict in one line: the bones are good (mobile-first sizes, tabular numerals, real dark surfaces, staggered entrance, a sensible colour for work and water), but the app currently reads as a competent hobby project because there is no brand, one typeface that is whatever the OS provides, two incompatible illustration styles, a timer that is too small and only two of nine player states that look different, and no payoff when you finish.

---

## Findings

### Critical

**V1. Two incompatible demo styles, and the photos are the weaker one. (Critical, M)**
- Evidence: `figures/Demo.tsx:6` switches per move between `PhotoDemo` (`PHOTOS.has(id)`) and the SVG `Figure`. Screenshots: Alternating dumbbell press shows a photo of a man in a busy commercial gym with cable machines and people behind him; Bent-over row shows a different man in front of a red wall with a wooden floor; Russian twist shows a man in grey tracksuit trousers on a blue mat, a red wall behind. Next move (Chair dip, Hollow hold, Dumbbell burpee) is a grey-white mannequin on a flat navy card. `public/photos/SOURCE.txt` itself says some photos carry Bodybuilding.com logos and ownership is uncertain.
- Why: within one session the demo area swaps between a saturated 2010-era stock video still (red, orange, wood, chrome, random men, different framing, different aspect ratios) and a flat vector. There is no visual consistency, so the app feels assembled rather than designed. The photos also clash with the lime and slate palette (a red wall next to a lime ring is loud), are letterboxed with `object-contain` so a navy bar shows either side (`PhotoDemo.tsx:19`), and have a lot of dead background so the person occupies about 25% of the frame at the size it is shown. They also carry a licence risk if the app is ever shared.
- Proposal, in order of preference:
  1. Commit to ONE system. Best: redraw the library as a single, consistent illustrated set (see V2) and drop the photos entirely, or keep photos only on the full-screen "Form guide" inside the exercise detail where size forgives clutter.
  2. If photos stay (cheapest, S): put them through a unified treatment. Fixed frame `aspect-[4/3]` with `object-cover` and a per-photo focal point; apply an SVG duotone or `filter: grayscale(1) contrast(1.1) brightness(.9)` plus `mix-blend-mode: multiply` over a `#0E1422` to Volt gradient so every photo becomes the same monochrome-green-ink look; add a 40% bottom scrim so the Start/Finish pill sits on a stable surface; radius 24 to match cards; remove the Start/Finish crossfade slideshow in favour of a 2-up split (see V9).
  3. Never show a drawing and a photo in the same screen or consecutive moves without a shared frame; give both the identical container (same height, radius, background `#0E1422`, hairline border).

**V2. The stick figures do not reliably read as correct form, and several read as wrong. (Critical, L)**
- Evidence: Chair dip (player screenshot): the figure sits upright with forearms in front of the chest, like someone seated on a box with arms folded; no sense of hands on the chair edge, hips off the seat, elbows bending behind. Hollow hold with dumbbell: the figure is a wide V of overlapping rounded rectangles; the head sits in the middle of the shoulder tube, the dumbbell hangs off the left edge, nothing reads as a hollow body. Dumbbell burpee (Finisher, mid-rep): a front-on standing mannequin with a bell at the hips, shown 40 percent through the animation so the screen shows "someone standing". Home tiles: the Arms figure is tiny and upright with the curl barely visible while Back is huge; scales differ tile to tile because `frameBox(motion)` fits each move's own box (`Figure.tsx`, `MoveArt.tsx`).
- Why: demonstration is the app's job. A wrong or ambiguous pose is worse than none; users will mimic it. The aesthetic (crash-test dummy with a cap-like head nub, thick black outlines `strokeWidth+3`, near-white torso on dark) feels like a 2008 flash game and dilutes any premium sense. The lime "target muscle" highlight is a good idea but on a mannequin it reads as a green limb, not a muscle.
- Proposal:
  - Short term (M): audit all 128 moves with a contact sheet at the three sizes used (tile 96px, player 22dvh, expanded 224px); fix poses by hand for the worst (dips, hollow holds, burpees, bridges, anything supine or prone, any one-sided move). Add a "ghost" of the end frame at 25% opacity under the live figure so the range is always visible, and arrows for direction on the move (one small curved arrow in Volt).
  - Mid term (L): restyle `Body.tsx`: remove the black under-stroke; draw limbs as tapered capsules (thigh 15 to knee 11 to ankle 8), add a neutral head circle (no nub), a slim torso silhouette, hands as small circles, dumbbells as a single rounded bar with two weights in Volt not sky blue. Muscle highlight becomes a soft Volt glow (`filter: drop-shadow(0 0 6px #C6FF3D80)`) on the target region only.
  - Tile art on Home should not be the live figure at all; use a purpose-made emblem (see V14).

**V3. The timer is too small for the job, and the layout collides at 360x640. (Critical, M)**
- Evidence: `Ring.tsx:12` `w-44 max-w-full` = 176px on a 375px screen (47%), digits `text-7xl` (72px) inside an SVG so they scale with the ring. Screenshot at 360x640 during "Side bend": the ring is physically overlapped by the sticky controls bar (the bottom of the ring and the whole cue list are hidden), and at 375x812 the third cue is half hidden behind the Controls gradient on every work and rest screen ("3 Keep hips still" is cut off in every capture). Every screen below the ring in Player is content that scrolls under a sticky bar with no safe padding (`Player.tsx:50` has no `pb`, only a gradient).
- Why: the stated use case is a phone propped up while you work out. From 2 m the 72px numerals subtend about 11 mm cap height: borderline. Apple Fitness+, Nike Training Club and Peloton make the countdown the hero (digits at 25 to 35% of screen height). The collision at 360x640 (iPhone SE, small Androids) is a plain bug.
- Proposal: see "Player redesign" below. Minimum bar: digits 140 to 168px tall inside a ring at 72 to 76% of screen width; controls bar reserves its own space (`pb-[calc(var(--controls-h)+env(safe-area-inset-bottom))]`) so content never slides under it; move the cue list above the fold or collapse it to the single current cue when height is under 700px.

### High

**V4. Only two player states are visually distinct; the rest are interchangeable grey. (High, S/M)**
- Evidence: `Player.tsx:21` `TINT` has only `work` (lime) and `water` (sky). `Ring.tsx:3` `COLOUR` has only those two; every other kind falls through to `stroke-slate-500`. Screenshots of Warm-up, Get ready, Rest, Change moves, Block rest, Cool-down are visually identical except for the heading word. A Finisher move is rendered exactly like a normal work move, just with "Finisher" in a 16px caption; the progress bar gives it a fifth segment of the same style.
- Why: the point of a colour-coded interval timer is peripheral recognition. With a phone 2 m away on the floor you should know "go" versus "rest" without reading. Strava, Peloton, Zwift and most HIIT apps flip the whole screen. Here the work/rest contrast is a ring-colour swap and a 15% gradient.
- Proposal: nine state colours (see Design system, "State colours"), full-screen wash at 28 to 35% on the upper two thirds fading to the base surface, ring in the state colour, state name as a pill above the ring. Colour-blind safe pairing: also vary the pill icon (play, pause-wave, swap arrows, flame, droplet, leaf). Finisher gets its own palette (Ember) and a banner "FINISHER" with a flame icon; the progress segment becomes a Volt-to-Ember gradient so you can see the push at the end.

**V5. No typographic identity; system font and one weight family. (High, S)**
- Evidence: `index.css` has no `@font-face` or font-family; the whole app uses the platform default (Segoe UI in my captures; San Francisco on iPhone; Roboto on Android) at `font-extrabold` and `font-black`. `text-lg` (18px) is the body size, `label` is 14px/tracking-widest caps.
- Why: the Segoe UI Black used for titles ("Rep Coach", "Done", "Settings") is heavy and generic, and the look will differ on each phone the owner might use. Premium fitness apps own a display face (Nike's Futura Condensed; Fitbod's Sofia Pro; Strava's Boathouse; Gentler Streak's rounded). Numerals in particular (timer, kg, reps, streak) carry the brand.
- Proposal: self-host one variable font as a static asset (no npm dependency needed, drop a subset woff2 in `public/fonts` and precache it): Archivo Variable (axes wght 100 to 900, wdth 62 to 125, about 70 KB latin subset) gives a condensed athletic display (wdth 75, wght 800) for numerals and titles and a normal width (wdth 100, wght 450 to 650) for body from one file. Enable `font-variant-numeric: tabular-nums` globally on numerics and `font-feature-settings: "ss01"` if the face offers it. Full scale in Design system.

**V6. No brand identity: no logo, a generic icon, no splash, blank loading. (High, M)**
- Evidence: the header is the text "Rep Coach" in `Page` (`ui.tsx:34`); the app icon (`public/icon-512.png`) is a flat lime dumbbell made of five rectangles on near-black, the universal "gym" clip-art; the maskable icon is the same. `App.tsx:25` returns `null` until the DB loads, so cold start shows an empty dark page (plus the OS default white PWA splash before that on Android since only `background_color` is set). There is no wordmark, no mascot or motif, no iOS startup images, no `<meta name="theme-color">` change by state, no favicon beyond the 192 png.
- Why: an app's first second sets how premium it feels. Right now the first second is blank. A user who installs this to the home screen sees a clip-art dumbbell among branded icons.
- Proposal: (a) Wordmark: "REP COACH" set in Archivo wdth 75 wght 800, tracking -0.01em, with the O or the A replaced by a rep-ring glyph (a 270 degree arc closing with a Volt dot) which also works as the app icon on a Volt rounded square (#C6FF3D with a `#0B1200` ring-and-bell mark). (b) Splash: static first paint inside `index.html` (inline SVG logo centred on `#070A12`, fades out 200ms when React mounts) so there is never a blank frame; add `apple-touch-startup-image` set for the main iPhone sizes or at least a consistent `background_color`. (c) Header: replace the plain title with the logo mark plus a greeting line (see Home redesign).

**V7. Finishing has no payoff; "Done" is a form, not a celebration. (High, M)**
- Evidence: `Done.tsx`: page title "Done" (top-left, 30px extrabold) plus a static 96px lime check circle plus "Nice work." plus three stat cards. There is no animation beyond the generic stagger, no confetti or ring-close, no haptic (`usePlayer.ts:104` plays one beep and nothing else), no comparison ("2 min more than last time"), no streak flourish, and the bottom of the screen immediately asks for a rating and, on the first session, a dumbbell-sizes form that pushes the stat cards off screen. In the capture the form fields are clipped under the rating bar and "Smallest (kg)" label wraps to two lines and misaligns the input boxes (`DumbbellFields.tsx`).
- Why: the moment of completion is the single biggest chance for delight and habit formation (Apple's ring close, Strava's kudos, Duolingo's streak). "Done" twice (title and the primary button in early-end state) is also redundant.
- Proposal: see "Done redesign".

**V8. Colour roles are muddy: one lime for everything. (High, S)**
- Evidence: `.primary` (lime gradient) is used for the primary CTA (Go), selected tile checks, selected level in Settings ("Intermediate" is literally a CTA-looking button, `Settings.tsx:34`), selected length, completed streak days, calendar days, the "Pause" button, the done check, and the 3-way rating default ("Just right" is the lime CTA too). Lime text is also the work-state, the rep counter, and cue numbers. Orange (flame), sky (dumbbells, switch-side line, water), red/yellow/green (tier chips) and amber (PAUSED) appear ad hoc.
- Why: with one accent doing everything, nothing is emphasised and "selected" looks like "press me". The Settings screenshot is the clearest case: a selected segmented control has the same glow and weight as the Go button.
- Proposal: split roles. Primary action = Volt fill (one per screen). Selected = tinted outline + check (Volt at 18% background, 1.5px Volt inset border, Volt text), never a filled glowing gradient. Success/complete = Volt. State colours are only used on the player and its derivatives. Tier colours decoupled from state colours (see V10).

**V9. Photo demo is a slideshow of two stills, not a movement. (High, S)**
- Evidence: `PhotoDemo.tsx` swaps a start and finish photo every 1.6 s with a 300 ms crossfade and flips the pill between "Start" and "Finish". With a 3 to 4 s rep tempo, the picture changes every 1.6 s so it cannot track the rep counter. During the crossfade both photos at 50% make a ghost man.
- Proposal: show both positions at once, side by side, inside one frame (Start left, Finish right, a thin Volt arrow between). Static, no timers, no flicker, and a clear "set your starting position" read. If kept animated, key the cross-fade to the rep tempo and fade to 0 on a hard curve (150 ms) not a 300 ms dissolve.

### Medium

**V10. Tier chip: a colour traffic light that fights the state colours and has accessibility issues. (Medium, S)**
- Evidence: `TierChip.tsx` red-600, yellow-400, green-500, slate-600 pills. In the player a bright red "15 kg" pill sits under the title in the same row as the lime "Rep 4 of 15"; at rest the Water break screen is sky blue, while the chip colours are saturated primaries. Green "light" collides with lime "work"; red "heavy" reads as "error/stop". Red/green carry the meaning alone (no icon or word) so colour-blind users cannot read "heavy vs light" except by the number.
- Proposal: neutral chip (`#1D263B` background, `#F4F7FB` text) with a three-bar load glyph (1 to 3 filled bars in Volt for L/M/H, or an outline dumbbell for BW). Keep the number the hero (kg in the display face). Colour is then free for state.

**V11. Home hierarchy: no hero, no obvious primary action when nothing is selected. (Medium, M)**
- Evidence: Home screenshot: big "Rep Coach" title, streak card, small all-caps instruction "WHAT ARE WE TRAINING? PICK ONE OR MORE" (which wraps to two lines at `label` size), eight equal tiles, then two ghost buttons (History, Settings) as the last row. Repeat last is only shown after a first session. The CTA ("Choose time") only appears after a tile is tapped, sliding up from the bottom. Tiles are about 104px high; art is cropped by `overflow-hidden` (dumbbells touch the top edge on Upper body and Chest), and figure scale differs per tile.
- Why: the first screen should answer "what do I do now" with one obvious thing. Currently the answer is a grid of eight same-weight choices, and navigation (History, Settings) uses the weight of a ghost button but sits where a tab bar goes.
- Proposal: see "Home redesign".

**V12. Spacing and radius rhythm is inconsistent. (Medium, S)**
- Evidence: `Button` default `rounded-2xl` (16px) but Controls, Done actions, tiles and Workout buttons override to `rounded-3xl` (24px); `WeightStepper` buttons are 16px inside a 24px card inside 24px page padding; `PhotoDemo` 16px, `MoveRow` card 24px with inner thumbnail 16px, Sheet top 32px, Switch full. Gaps: `gap-2`, `gap-3`, `gap-4` freely, `p-3`, `p-4`, `p-2` on cards of the same type (`MoveRow` `p-2`, `NextUp` `p-3`, `DrillCard` `p-4`, `StreakCard` `p-4`). Page max width `max-w-md` is fine.
- Proposal: tokens below. One radius per layer (control 16, card 24, sheet 32, pill 999), card padding 16 always, section gap 16, item gap 8, inline gap 12.

**V13. Controls: sizes right, hierarchy wrong. (Medium, S)**
- Evidence: `Controls.tsx`: Back / Pause / Skip with `Pause` as a 2fr lime block with "Pause" and "Resume" both lime; `End workout` is a ghost 12px-padded text under it which turns red on first tap (good) but the same slot. Back and Skip glyphs are `rewind`/`skip`: same icon with a bar, not obviously "previous move / next move" versus "back 10 s".
- Proposal: make Pause a 72px circular Volt button centred (Apple Fitness style), Back/Skip as 56px circular dark buttons either side with labels under ("Prev", "Next"), and move End to a long-press-to-end affordance or to a small text button in the top-right of the header with a confirm sheet. Paused state changes the primary to a bigger "Resume" with a pulsing ring (see motion).

**V14. Home tile art: live mannequins as icons. (Medium, M)**
- Evidence: `tiles.ts` uses `MoveArt` of an arbitrary exercise (`thruster`, `standing-overhead-press`, ... ) rendered as a `Figure` frame 1 at `size-24`. The result is eight different poses, scales and orientations (Arms figure is a thin vertical line; Back is a large diagonal).
- Proposal: a unified area icon set: body-zone silhouettes (front/back torso outline with the target area filled Volt) drawn once, 64px, same stroke weight, same bounding box. Or 2-tone emblem glyphs. Tiles become 1:1 cards with the glyph top-left and the label bottom-left, the selected state as in V8.

**V15. Section headers, labels and the "label" style. (Medium, S)**
- Evidence: `.label` is `text-sm` (14px), `tracking-widest` (0.1em), slate-400 uppercase, used for NEXT UP, TIMING, LEVEL, BLOCK n and "WHAT ARE WE TRAINING? PICK ONE OR MORE" (a full sentence in caps at 14px tracking-widest wraps to two lines and is hard to read).
- Proposal: overline 12px/650/0.12em only for 1 to 3 words. Sentence-length prompts become 20px sentence-case titles ("What are we training?" with a 15px slate subtitle "Pick one or more").

**V16. Empty states and loading. (Medium, S/M)**
- Evidence: History with no sessions: one line of slate text under an empty calendar and three zero stat tiles (`History.tsx:30`); the Home streak card shows a grey outline flame with "0 day streak" and seven empty circles with today ringed. No skeleton or illustration anywhere; `App.tsx:25` is a blank frame; images in `PhotoDemo` have no placeholder (the box is empty until the jpg arrives, causing layout pop).
- Proposal: empty History gets an illustration (the ring glyph, 25% Volt, with copy "Your first workout lights this up." and a Volt "Start one" button); streak 0 should say "Start your streak today" not "0 day streak"; aspect-ratio boxes with a `#151C2E` shimmer for demo media.

**V17. Dark-mode depth is good in intent but thin. (Medium, S)**
- Evidence: `.card` uses a vertical gradient `rgb(30 41 59 / .85)` to `rgb(15 23 42 / .85)` with an inset hairline and a drop shadow `0 8px 24px -12px`; background is slate-950 plus two radial glows (lime 14% top, sky 8% right) fixed. In the captures the cards are legible but all one level (every surface is the same gradient: stats tiles, move rows, buttons, the NextUp panel, drill card, the sheet). The sheet is `bg-slate-900` flat while cards are gradients, so a card inside the sheet has less separation. The `backdrop-blur-sm` scrim is nice but the blurred Home behind the sheet shows a muddy blob.
- Proposal: four surface levels (see tokens), each with a defined top-edge highlight and shadow; cards on a sheet go up one level; Volt glow reserved for the single primary and the active ring (`drop-shadow(0 0 12px rgb(198 255 61 / .45))`).

**V18. Motion is competent but incomplete; transitions between screens are absent. (Medium, M)**
- Evidence: `index.css` defines `enter` (12px rise, 400 ms, 45 ms stagger), `slide-up` (300 ms), `fade-in` (200 ms) and honours `prefers-reduced-motion`. Gaps: screen changes are an instant swap (`App.tsx` returns `<Current/>` with no transition; `window.scrollTo(0,0)`); sheets unmount instantly (no exit animation, no drag-to-dismiss, no swipe handle despite the visible grabber); timer digits change with no motion (no tick-roll, no last-3-seconds emphasis); work/rest state changes are a hard cut of colour (the wash has no transition) and heading text swaps; rep counter increments silently; Skip/Back give no feedback; the ring has a visible gap/notch at 12 o'clock when full because of the round line cap (captures: a tiny dark notch at the top of the ring on every work state); press feedback is `active:scale-[0.96]` only.
- Proposal: see motion tokens. Priorities: (1) cross-fade/slide the player state colour over 400 ms; (2) last 3 s: digits scale 1.0 to 1.12 to 1.0 on each tick with a Volt flash; (3) screen transitions: shared 240 ms fade with 8px y; use the View Transitions API where available; (4) sheet exit + drag to dismiss; (5) ring cap: use `stroke-linecap="butt"` with a small separate head dot so the full ring is seamless.

**V19. Haptics and sound feedback are minimal and iOS gets none. (Medium, S)**
- Evidence: `audio.ts:51` `vibrate = navigator.vibrate?.(pattern)`; used in `usePlayer.ts:99` for every cue except tick: 200 ms for all, `[200,100,200]` for switch sides. Safari on iPhone does not implement the Vibration API at all, so the owner (if on iPhone) gets silence. No haptics on UI taps, rep milestones, last 3 seconds, finish.
- Proposal: distinct patterns: 3-2-1: 20 ms ticks; start work: `[60]`; rest: `[30,40,30]`; switch sides: `[40,60,40,60,40]`; final: `[120,60,120,60,240]`. On iOS there is no web fix except a hidden `<input type="checkbox" switch>` haptic trick in iOS 18 Safari (toggling a `switch` checkbox fires a tap haptic); consider that as the only route to haptics on iPhone and test on device. Document that iPhone gets audio only otherwise.

**V20. Settings screen is an unstyled form. (Medium, S)**
- Evidence: capture: Level segmented control where "Intermediate" is clipped against its own button edges (text touches the border at 375 wide, `Settings.tsx:34` `px-1!`), dumbbell fields are three blank dark rectangles with labels above wrapping ("Smallest (kg)" at 14px) and no unit suffix, the "Work and rest times" length picker is another four-button row that is a different thing (it selects which length to edit) but is styled exactly like the Level picker.
- Proposal: group into three cards with a header row (icon + title): Training (level, bench, low-impact), Feedback (beeps, voice, haptics), Equipment (units, dumbbells), Timing (defaults). Inputs with visible placeholder numbers (e.g. 5, 10, 15), unit suffix inside the field, 56px height. Use a true segmented control with a sliding Volt-tint thumb for Level and kg/lb.

### Low

**V21. Title wrapping and orphan separator. (Low, S)** `Workout.tsx:25` title `Chest + Back · 30 min` wraps so that the "·" starts the second line (capture). Fix: put the duration in a separate pill below the title, or allow `text-wrap: balance` plus `&nbsp;`.

**V22. Done title and copy duplication. (Low, S)** Page title "Done" plus "Nice work." plus an "Ended early." plus a "Done" primary button in the early state. Use one line of copy, e.g. "Workout complete" in the hero; remove the page title.

**V23. Iconography is hand-rolled paths with stray decimals. (Low, S)** `Icon.tsx` has 13 icons from one 24px stroke path each; `flame` includes odd values (`.2 2 1 2.800 2 3`, `.500`) so it is a lopsided outline and the Streak flame (the emotional centrepiece of the app) is a thin outline at 36px. History is a plain rectangle calendar, Settings is two sliders. No filled variants, no stroke-weight variation, and the `Icon` has no title. Proposal: adopt one consistent set (Lucide or Phosphor, MIT) as inlined SVG paths; give streak a filled gradient flame (amber to Ember) with a glow when active.

**V24. The progress bar loses information. (Low, S)** `Progress.tsx`: block segments only; the current block is solid white, past blocks lime, future 15% white; the warm-up and cool-down have no representation and the finisher is just another segment. No within-block progress. Proposal: segmented bar with a fill that advances inside the current segment, narrower segments for warm-up/cool-down, finisher segment in Ember.

**V25. Information density in NextUp. (Low, M)** The "Next up" card (Rest and Block rest) stacks title, a full weight stepper, "Aim for 13 reps", a 20dvh demo and three cues; on a 812px screen the demo is cut and the third cue is under the controls. Proposal: a compact 2-line card (thumbnail 72px left, name and kg right) which expands on tap; weight stepper moves to a long-press or into the Workout screen, since adjusting weight mid-rest while sweating is a rare need.

**V26. Small text below 14px. (Low, S)** Streak card day letters `text-xs` (12px) in slate-400 over `#0F172A`. Contrast is about 6.6:1 (passes) but 12px is small for a thumb-and-glance app.

**V27. Accessibility of colour pairs (notes, no failures found). (Low)** Verified by calculation: slate-400 `#94A3B8` on `#020617` about 7.4:1; lime `#A3E635` text on `#020617` about 12:1; slate-950 text on lime button about 13:1; white on red-600 about 4.8:1 (passes AA); slate-950 on yellow-400 about 13:1. Ring grey `#64748B` on dark is 3.9:1 (passes non-text 3:1). The Pause banner `bg-amber-300` with slate-950 text is fine.

---

## Screen-by-screen notes (observed)

- **Home (375x812).** Title 36px black weight; streak card is the best element (flame + big number + week dots, today ringed in lime) but the number "0" and "day / streak" stacked three-line wrap at 360 wide; the week dots are tiny (24px). Tile labels are 18px semi-bold white on gradient with figure art at right; Back/Chest figures crowd the label zone. Footer nav is two ghost buttons.
- **Length sheet.** Clean. Four 112px tiles with number, "min", and a word (Quick, Solid, Full, Big). The selected-last-length uses the full Go gradient. The title "Chest + Back" is a plain heading; no preview of what you get (moves, blocks, finisher). Opportunity: show "12 moves · 4 blocks · ~30 min" on each option.
- **Your workout.** Three stat tiles, a free-text summary ("4 bundles x 2 rounds · 12 moves": uses the letter x, and "bundles" while the tiles say "blocks"), a Timing row, Shuffle, "Show moves", then a huge Go. Large empty area between "Show moves" and Go on tall phones. Move rows use a stick-figure thumbnail on a dark square (nice idea) and a weight chip; expansion shows an extra drawing plus `FormGuide` (photos stacked full width, 2 big images) so the row expands to more than two screens.
- **Player work, photo.** Photo is the focal point, the move name second, the ring third. Ring and photo compete; the photo is lit like a stock shot while the ring is a flat UI element.
- **Player work, drawing.** Demo card 22dvh with the mannequin; good use of space but the figure floats; no ground shadow.
- **One-sided move.** "Side 1 of 2 · switch sides in 23s" in sky text between the title and ring is the only cue; the ring does not mark the halfway point. Add a tick at 50% on the ring and a clear "Side 1 / Side 2" two-pill indicator.
- **Rest / Block rest / Change moves.** Identical to each other; the Next-up card is the content. At 375x812 the demo is under the controls.
- **Water break.** The only state with a distinct full-screen colour (sky). Good; this is the template for all the others.
- **Finisher.** Same as work. See V4.
- **Cool-down / Warm-up.** Drill card (name 30px + cue 20px) in a card, very plain; no illustration of the drill, the ring is grey. This is where a gentle teal state and small drill illustrations would add care.
- **Done.** See V7.
- **Settings.** See V20.

---

## Proposed redesigns (developer-ready)

### 1. Player, work state (375x812; the most important screen)

Layout, top to bottom (all measured at 375 wide, safe areas additional):
1. **Status bar zone** (height 44, padding 0 16): left a 28px circular "x" end button (surface-2, 1.5px line); centre a pill "WORK" in Volt text on Volt 18% background, 12px/650 tracking .12em, with a 14px play glyph; right the block caption "Block 2 of 4 · Move 1 of 4" 13px slate-300.
2. **Progress** (height 6, margin 8 16): segmented bar, 4 segments for blocks plus a narrower first (warm-up, 12px wide) and last (cool-down, 12px) and Ember finisher; current segment fills left to right with the move progress. Colours: done `#C6FF3D`, current fill Volt over `rgba(255,255,255,.12)`, future `rgba(255,255,255,.12)`.
3. **Demo frame** (margin 12 16 0, aspect 16:10 clamp to 24dvh, radius 24, background `#0E1422`, inset hairline): the illustration (or two-up photos) centred; bottom-left a pill with the tier glyph and "10 kg each hand" 14px/600; bottom-right a 28px circular "i" that opens the form guide as a sheet. The demo never scrolls the page.
4. **Name row** (margin 12 16 0): move name 28px/800 Archivo wdth 85, max 2 lines, centred; beneath it one line of 16px slate-300 "Rep 4 of 15" with the number in Volt 650.
5. **Timer** (margin 8 auto, ring diameter min(72vw, 38dvh) = about 270 at 375): track `rgba(255,255,255,.10)` stroke 14, progress Volt stroke 14, butt cap plus a 14px Volt head dot with glow; digits centred 168px/800 Archivo wdth 90 tabular, `#F4F7FB`; below the digits inside the ring a 14px caption "seconds left" slate-400. The last 3 seconds: digits pulse, ring head flashes.
6. **Cue strip** (margin 8 16): ONE cue at a time as a 20px/550 line with a small Volt dot, cross-fading every 4 s across the three cues; tapping shows all three. Height 28. Replaces three 72px rows.
7. **Controls** (fixed bottom, padding 12 16 calc(12px + safe-area), background gradient from `#070A12` 0% to 92% opaque): circular 56px prev, centre 76px Pause (Volt, black glyph, glow `0 10px 30px -8px rgb(198 255 61 / .55)`), circular 56px next; labels 12px slate-400 beneath. Content area above reserves `padding-bottom: 132px`.

Whole-screen background: `radial-gradient(120% 60% at 50% 0%, rgb(198 255 61 / .28), transparent 70%)` over `#070A12`, 400 ms cross-fade when the state changes.

On 360x640 (height under 700): demo frame drops to 18dvh, ring to 30dvh, the cue strip hides, caption merges with name; nothing overlaps the controls (all heights derived from `dvh` so the sum is under 100).

### 2. Player, non-work states

Same skeleton, but the demo frame is replaced by a "coming up" card (72px thumbnail left, name 20px/700, 14px slate-300 "10 kg each hand · 13 reps" right) with an inline "Heavier/Lighter" accessible via tap. State pill and wash colour from the table. Copy: Rest "Breathe. Shake it out."; Change moves "Switch sides, same weight"; Block rest "Get a drink, set up the next move"; Water break "Hydrate"; Warm-up "Ease in"; Cool-down "Bring it down".

### 3. Home

1. Header: logo mark 32px left, "Hey, Richard" is not required; keep it generic "Good morning" by time of day, 15px slate-300; settings gear icon button (44px) at right. (History moves to a tab bar.)
2. **Primary card** (hero, 168px, radius 28, Volt-to-lime-600 gradient, text `#0B1200`): when `last` exists: "Repeat your last" overline, "Chest + Back · 30 min" 26px/800, a 56px dark circular play button bottom-right, a tiny stats row "12 moves · 4 blocks". When no history: "Build your first workout" and a Volt arrow. This is the one Volt block on the page.
3. **Streak strip** (card level 1, 88px): flame 40px (filled gradient `#FFB020` to `#FF6B35`, glow when today is done), number 36px/800, caption "day streak" 14px; seven day dots 28px; today ringed; a gentle "Today's the day" copy if not trained today.
4. **Section title** "Or pick your focus" 20px/700 with "Choose one or more" 15px slate-400 beneath.
5. **Focus grid** 2 columns, tile 1:1.05, radius 24, level 1 surface, 16 padding: top-left a 56px unified body-zone glyph (see V14), bottom-left label 18px/700. Selected: Volt 18% fill, 1.5px Volt border, a 22px Volt check top-right, the glyph's target fills Volt; the bottom CTA slides in as today but as a Volt pill full width with "Choose time · 3 areas".
6. **Tab bar** (fixed, 64px + safe area, blur 20px, `rgba(14,20,34,.8)`): Train (play ring), History (calendar), Settings (sliders); active in Volt with a 4px dot. Removes the ghost-button row.

### 4. Done

1. Full-screen hero (no page title). Over 1.2 s: the progress ring from the player (270px) animates from the last value to full while the digits are replaced by a Volt check that scales 0.6 to 1.0 with the spring ease; 24 confetti pieces (Volt, white, Ember, Sky) fall once (canvas 2D, 600 ms, skipped under `prefers-reduced-motion`); haptic `[120,60,120,60,240]`.
2. Title "Workout complete" 32px/800; subtitle contextual: first session "You've started something."; Streak 2+ "Day 3. Don't break it."; streak record "New best: 7 days."; ended early "Good effort. Every rep counts." (no check, a half ring).
3. Stats row (3 cards, 28px numerals Archivo wdth 90): Minutes, Moves, and Volume (total reps x kg, "4,320 kg moved") with a delta chip vs last time ("+240 kg").
4. Streak card with the week dots; today's dot pops in with a scale animation.
5. Then "How was it?" as a segmented 3-way with emoji-free icons; this goes below the fold in a card, not in a sticky bar over the content; the first-session dumbbell form becomes a dismissible card after the rating, with 3 single-line inputs.
6. Primary CTA at the bottom "Back to Home" and a ghost "Share" is not needed.

### 5. Workout (preview)

Hero summary at the top: 3 big stats, then a visual timeline strip (a horizontal bar made of coloured segments: warm-up, 4 blocks, finisher, cool-down, drawn in the state colours, labelled with minutes) which previews the structure; Timing becomes a compact chip row; "Shuffle" an icon button beside the title; "Moves" is always expanded as a list of 56px rows (thumbnail 48, name, kg, drag-handle for the future); Go is a Volt button with the time "Go · 30 min". Removes the empty mid-screen gap.

---

## Design system proposal

### Colour roles (hex)

Neutrals (cool, slightly blue ink, OLED friendly):
| Token | Hex | Use |
| --- | --- | --- |
| ink-950 (`bg`) | `#070A12` | app background |
| surface-1 | `#0E1422` | cards, tabs |
| surface-2 | `#151C2E` | raised cards, inputs |
| surface-3 | `#1D263B` | pressed, sheets-on-cards |
| line | `rgba(255,255,255,.07)` | hairlines |
| line-strong | `rgba(255,255,255,.14)` | outlines |
| text-1 | `#F4F7FB` | primary text |
| text-2 | `#A3AEC2` | secondary |
| text-3 | `#6B778E` | tertiary (only for 18px+ or decorative) |

Brand accent: **Volt** `#C6FF3D` (hover/pressed `#A8E01F`, on-volt text `#0B1200`, tint `rgb(198 255 61 / .18)`).

State colours (player, with the wash at 28% top fading out):
| State | Hex | Pill icon |
| --- | --- | --- |
| Work | `#C6FF3D` | play |
| Rest | `#5B8CFF` | breath wave |
| Change moves / sides | `#FF5FA2` | swap arrows |
| Block rest | `#A78BFA` | pause |
| Water | `#38BDF8` | droplet |
| Finisher | `#FF6B35` | flame |
| Warm-up | `#F5C451` | sun |
| Cool-down | `#2DD4BF` | leaf |
| Get ready | `#F4F7FB` | stopwatch |

Semantic: success `#C6FF3D`, warning `#FFB020`, danger `#FF4D4D`, info `#38BDF8`.
Load glyph (instead of the red/yellow/green chip): neutral chip with 1 to 3 Volt bars.

### Type scale (Archivo variable; one file)
| Token | Size/line | Weight / width | Use |
| --- | --- | --- | --- |
| timer | 168/0.9 (scale with `clamp(120px, 44vw, 176px)`) | 800 / wdth 90, tabular | countdown |
| display | 40/1.05 | 800 / wdth 80 | hero numbers, screen heroes |
| h1 | 32/1.1 | 800 / wdth 85 | screen titles, move name in the player (28) |
| h2 | 24/1.15 | 700 / wdth 90 | sheet titles |
| title | 20/1.25 | 650 / wdth 100 | card titles |
| body | 17/1.4 | 450 / wdth 100 | body (never below 15) |
| caption | 14/1.35 | 500 | metadata |
| overline | 12/1.2 | 650, tracking .12em, caps | 1 to 3 word labels only |

Numerals: `font-variant-numeric: tabular-nums lining-nums` on everything numeric.

### Spacing, radii, elevation
- Space (4 base): 4, 8, 12, 16, 24, 32, 48, 64. Page padding 16. Card padding 16. Section gap 16 (24 between major groups). Touch targets min 48 (56 for workout controls, 76 primary).
- Radii: 8 (chips inside), 16 (controls, inputs), 24 (cards, media), 32 (sheets, hero), 999 (pills, circles). One radius per layer.
- Elevation: e0 flat (surface-1, line hairline); e1 card `0 1px 0 rgb(255 255 255 / .05) inset, 0 8px 24px -12px rgb(0 0 0 / .7)`; e2 sheet `0 -12px 40px -8px rgb(0 0 0 / .6)` over `rgba(7,10,18,.72)` + `backdrop-filter: blur(12px)`; glow-volt `0 10px 30px -8px rgb(198 255 61 / .55)` (primary only); glow-ring `drop-shadow(0 0 12px rgb(198 255 61 / .45))`.
- Glass: nav bar and sticky controls `rgba(14,20,34,.8)` + `backdrop-filter: blur(20px) saturate(140%)`; falls back to solid `#0E1422`.

### Motion tokens
| Token | Value | Use |
| --- | --- | --- |
| instant | 90 ms | press scale (0.97) |
| fast | 160 ms | toggles, chip selection |
| base | 240 ms | screen cross-fade (y 8px), sheet |
| slow | 400 ms | state wash cross-fade, card entrance |
| celebrate | 900 to 1200 ms | Done ring and confetti |
| Easings | standard `cubic-bezier(.2,0,0,1)`; emphasised-out `cubic-bezier(.16,1,.3,1)`; spring `cubic-bezier(.34,1.56,.64,1)` (checks, streak dots) | |
| Stagger | 45 ms (existing), max 6 items | lists |
Rules: honour `prefers-reduced-motion` (already done); no animation over 1.2 s other than the ring; the ring animates by transform/dashoffset only.

### Haptic map (Android; iOS limited)
tick 20 ms; work `[60]`; rest `[30,40,30]`; switch sides `[40,60,40,60,40]`; milestone rep (halfway) `[15]`; finish `[120,60,120,60,240]`; button press 10 ms optional.

### Component deltas (what to change in code, by file)
- `index.css`: add the tokens as CSS variables and a `@theme` mapping; font-face; `.card` split into `.surface-1/2/3`; replace `.primary` usage for selected states.
- `ui.tsx` `Button`: variants primary / tonal (surface-2) / outline / ghost; sizes 48/56/72; selected state tint; all radius 16 except circular.
- `Ring.tsx`: sizes via CSS, butt cap + head dot, colour map for 9 states, last-3-seconds pulse.
- `Player.tsx`: state colour map (wash + ring + pill), layout per section 1; reserve control space.
- `TierChip.tsx`: neutral chip with load glyph.
- `figures/Body.tsx`, `Figure.tsx`: new limb drawing, ghost end-pose, remove outline under-stroke.
- `PhotoDemo.tsx`: two-up layout, unified frame, or remove.
- `Done.tsx`: celebration, volume, streak card, rating card.
- New: `Splash` in `index.html`, `StateWash`, `TabBar`.

---

## Top 5

1. **Make the timer the hero and fix the layout collision (V3).** Ring and digits to roughly 270px and 168px, controls reserve their space, single cue strip. This is the "reads from 2 m" fix and removes the 360x640 overlap bug.
2. **Colour-code every player state and give the finisher its own look (V4).** Nine state colours, full-screen wash, pill with icon. Highest impact on feel per hour of work.
3. **Resolve the photo/drawing split (V1, V2, V9).** Pick one visual language; at minimum unify the frame and treat photos to one palette, show start and finish side by side, and audit and fix the worst poses (dips, holds, burpees).
4. **Give the app an identity (V5, V6, V8).** Self-hosted variable display face, a proper wordmark and icon, a no-blank-frame splash, and split the "one lime for everything" colour usage into Volt (primary), tint (selected), state colours (player only).
5. **Make finishing feel like winning (V7, V18, V19).** Ring-close plus confetti, volume and streak payoff, distinct haptic patterns, and screen and sheet transitions so the app feels physical.

## Quick wins (under an hour each)
- Fix the ring seam (butt cap plus dot), the Settings "Intermediate" clipping, the title wrap, the "x"/"bundles" wording, the `Done` title duplication.
- Add `padding-bottom` to Player content equal to the controls height.
- Replace `return null` in `App.tsx` with a branded static splash.
- Make `.label` one to three words and sentence-case the prompts.
- Show "0" streak as "Start your streak today".
