# Rep Coach PRD (Daniel PT-inspired dumbbell app)

2026-12-17 · 

## Overview

Rep Coach turns two choices into a ready workout: pick a body part, pick a length, press Go. It builds a timed, no-repeat dumbbell session in the DanielPT style and runs it with an animated figure, form cues and a big countdown. No video needed.

Problem. Video workouts are great for learning a move but awkward to follow: you have to watch the screen, scrub back, and you can’t pick only the body part you want today.

Design rule: two choices, everything else has a default. Any extra question before a workout is friction. So the app asks only:

1. Body part: Full body, Upper body, Lower body, Chest, Back, Shoulders, Arms, Core.
2. Length: 15, 30, 45 or 60 min.

Everything else is decided for you and can be changed later in Settings:

| Decision | Default | How it adapts |
| --- | --- | --- |
| Level | Intermediate | One-tap rating after each session moves it up or down |
| Format (supersets, bundles, giant sets) | Chosen by length | Fixed rules, see Workout generator |
| Weights | Heavy / medium / light labels, no kg | Optional: enter your dumbbells once after the first session |
| Rest times | 40-45s work, 15s rest, 25s between blocks | Settings |
| Partner muscles | DanielPT-style pairings (Chest goes with Biceps, Back with Triceps) | Fixed rules |

Goals (v1)

- From opening the app to the first beep: 3 taps, under 10 seconds.
- A full session with no screen touches: the timer moves on by itself and beeps, and the next move shows during rest.
- Every move is clear from a looping figure and 3 cues.
- A “Repeat last” button and streak on Home, so coming back is one tap.

Non-goals (v1)

- Setup screens, accounts, or onboarding questionnaires.
- Embedding or re-hosting anyone’s YouTube videos.
- Nutrition, social feeds, wearables, camera form checks, or equipment beyond dumbbells.

## Source research: DanielPT workout format

DanielPT dumbbell sessions follow a repeatable template, so the app copies the format, not the videos. Every session is timed intervals, no repeated moves, colour-coded weights, and short planned breaks. The public pages I could open describe the structure but not move-by-move lists (the moves are only shown in the videos).

| Video | Length | Structure | Work / rest | Notes |
| --- | --- | --- | --- | --- |
| 35 min Compact Full Body, Superset + Dynamic Set | 35 min | Part 1: 6 supersets (upper pull, upper push, legs). Part 2: 6 bundles of 4 dynamic/combo moves | Supersets: 45s A, 10s switch, 40s B, 25s rest. Bundles: 40s on, 15s off, 25s between bundles | On-screen weight colours: red 2x18 kg, yellow and green 2x10 kg |
| 30 min Chest and Biceps, No Repeat | 30 min | 24 chest and biceps moves, 6 ab moves slotted between | 45s on, 20s off; 50s water break after move 15 | 2x18, 2x10, 2x5 kg; option to repeat for more volume |
| 30 min Compact Full Body, Build and Burn | 30 min | 8 bundles of 3: two multi-muscle moves + 1 core move; 6-move finisher | Finisher: 40s on, 15s off | Core move closes every bundle |
| 40 min multi-muscle dumbbell workout | 40 min | Two halves, each 5 giant sets of 4 moves | 45s on, 15s off, 25s after each set; 60s between halves | Squats, deadlifts and presses named |
| 30 min HIRT dumbbell session | 30 min | Cardio-style moves mixed with resistance | Short rests throughout | Described as high-intensity resistance training |

Patterns the app reproduces

- Block types: superset (2 moves), bundle (3 to 4 moves), giant set (4 moves), finisher (5 to 6 fast moves).
- Default timing: 40 to 45s work, 10 to 20s rest, 25s between blocks, 50 to 60s water break at the halfway mark.
- No repeats: each move appears once per session (left and right sides count as one move).
- Core sandwiching: a core move closes each bundle or sits between strength blocks.
- Weight tiers: heavy, medium and light pairs, shown by colour so you know when to switch.

Gap to close later: the exact move list per video. That needs the video transcripts (see Open questions).

## Dumbbell exercise library v1

The v1 library holds 90 dumbbell moves, 12 to 16 per body-part tile. That is enough for a 45-minute single-body-part session: a Chest session uses 21 different moves, 13 of them chest moves. Each move has one primary focus (what the picker filters on), secondary muscles, the value it adds, a weight tier and a level. The list uses standard exercises; swap in his exact moves once the transcripts are pulled.

Weight tier: H = heavy pair, M = medium, L = light, BW = bodyweight. Level: 1 beginner, 2 intermediate, 3 advanced.

| # | Exercise | Primary focus | Secondary | Value (why it’s in) | Tier | Level |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Floor press | Chest | Triceps, front delts | Safe heavy press with no bench; elbows stop at the floor | H | 1 |
| 2 | Flat dumbbell bench press | Chest | Triceps, front delts | Main chest mass builder; wider range than a bar | H | 2 |
| 3 | Incline dumbbell press | Chest (upper) | Front delts | Builds the upper chest most programmes miss | M | 2 |
| 4 | Dumbbell fly | Chest | Front delts | Stretch under load; isolates the chest | L | 2 |
| 5 | Squeeze (hex) press | Chest (inner) | Triceps | Constant inward tension; good finisher | M | 1 |
| 6 | Dumbbell pullover | Chest, lats | Triceps, core | Trains chest and back together; opens ribcage | M | 2 |
| 7 | Push-up on dumbbells | Chest | Triceps, core | Deeper range than a floor push-up | BW | 2 |
| 8 | Bent-over row (two arms) | Back (mid) | Biceps, rear delts | Main back thickness move; posture | H | 1 |
| 9 | Single-arm row | Back (lats) | Biceps, core | Fixes left/right imbalance; heavy loading | H | 1 |
| 10 | Renegade row | Back | Core, chest | Row plus anti-rotation plank in one | M | 3 |
| 11 | Reverse fly | Back (upper), rear delts | Traps | Balances pressing; shoulder health | L | 1 |
| 12 | Dumbbell shrug | Traps | Forearms, grip | Upper-trap and grip strength | H | 1 |
| 13 | Seated overhead press | Shoulders | Triceps | Main shoulder strength builder | M | 1 |
| 14 | Arnold press | Shoulders | Triceps | Hits front and side delts through rotation | M | 2 |
| 15 | Lateral raise | Shoulders (side) | Traps | Shoulder width; low weight, high return | L | 1 |
| 16 | Front raise | Shoulders (front) | Upper chest | Front-delt isolation | L | 1 |
| 17 | Upright row | Shoulders, traps | Biceps | Side delts and traps together | M | 2 |
| 18 | Bicep curl | Biceps | Forearms | Core arm builder | M | 1 |
| 19 | Hammer curl | Biceps (brachialis) | Forearms | Arm thickness and grip | M | 1 |
| 20 | Concentration curl | Biceps | None | Strict isolation, no swinging | L | 1 |
| 21 | Zottman curl | Biceps, forearms | Brachialis | Curl up, reverse grip down; two muscles in one | L | 2 |
| 22 | Overhead tricep extension | Triceps (long head) | Core | Biggest part of the upper arm | M | 1 |
| 23 | Skull crusher | Triceps | None | Heavy tricep isolation | M | 2 |
| 24 | Tricep kickback | Triceps | Rear delts | Peak squeeze; light weight | L | 1 |
| 25 | Close-grip press | Triceps | Chest | Heavy compound for triceps | H | 1 |
| 26 | Goblet squat | Legs (quads) | Glutes, core | Best first squat; teaches upright posture | H | 1 |
| 27 | Reverse lunge | Legs | Glutes, balance | Knee-friendly single-leg strength | M | 1 |
| 28 | Bulgarian split squat | Legs (quads) | Glutes | Toughest single-leg builder at home | M | 3 |
| 29 | Step-up | Legs | Glutes | Real-life strength (stairs); unilateral | M | 1 |
| 30 | Sumo squat | Legs (inner thigh) | Glutes | Adductors and glutes | H | 1 |
| 31 | Calf raise | Calves | None | Ankle strength and lower-leg shape | H | 1 |
| 32 | Romanian deadlift | Glutes, hamstrings | Lower back | Posterior chain; protects the lower back | H | 1 |
| 33 | Single-leg RDL | Glutes, hamstrings | Balance, core | Hip stability; fixes imbalances | M | 2 |
| 34 | Dumbbell hip thrust | Glutes | Hamstrings | Highest glute activation | H | 1 |
| 35 | Weighted crunch | Core (abs) | None | Loaded ab flexion | L | 1 |
| 36 | Russian twist | Core (obliques) | Hip flexors | Rotation strength | L | 1 |
| 37 | Dead bug with dumbbell | Core (deep) | Shoulders | Back-safe core stability | L | 1 |
| 38 | Suitcase carry or hold | Core (obliques) | Grip, traps | Anti-side-bend strength; grip | H | 1 |
| 39 | Thruster | Full body | Legs, shoulders | Squat into press; spikes heart rate | M | 2 |
| 40 | Devil press | Full body | Chest, back, legs | Burpee plus swing-to-overhead; finisher | L | 3 |

Moves 41 to 90

| # | Exercise | Primary focus | Secondary | Value (why it’s in) | Tier | Level |
| --- | --- | --- | --- | --- | --- | --- |
| 41 | Glute-bridge floor press | Chest (lower) | Glutes, triceps | Decline angle with no bench | H | 1 |
| 42 | Alternating dumbbell press | Chest | Core, triceps | One side presses while the other holds; more core | M | 2 |
| 43 | Floor fly | Chest | Front delts | Fly with a safe stopping point on the floor | L | 1 |
| 44 | Incline fly | Chest (upper) | Front delts | Upper-chest stretch under load | L | 2 |
| 45 | Single-arm floor press | Chest | Core | Fixes left/right imbalance; anti-rotation core | M | 2 |
| 46 | Reverse-grip bent-over row | Back (lats) | Biceps | Underhand grip reaches the lower lats | H | 1 |
| 47 | Wide row, elbows out | Back (upper) | Rear delts | Upper back and rear delts | M | 1 |
| 48 | Gorilla row | Back | Core, grip | Alternating heavy rows from a hinge | H | 2 |
| 49 | Dead-stop row | Back | Hamstrings, core | Explosive pull from the floor every rep | H | 2 |
| 50 | Chest-supported row | Back | Biceps | Strict row with no lower-back strain (bench) | M | 1 |
| 51 | Prone Y-T raise | Back (upper) | Lower traps, rear delts | Posture and shoulder-blade control | L | 1 |
| 52 | Superman hold with dumbbell | Back (lower) | Glutes | Lower-back endurance | L | 1 |
| 53 | Standing overhead press | Shoulders | Core, triceps | Press with full-body bracing | M | 1 |
| 54 | Single-arm overhead press | Shoulders | Obliques | Anti-lean core work; fixes imbalance | M | 2 |
| 55 | L-raise (lateral to front) | Shoulders | Traps | Two delt heads in one rep | L | 2 |
| 56 | Cuban press | Shoulders (rotator cuff) | Rear delts | Shoulder health through external rotation | L | 2 |
| 57 | Push press | Shoulders | Legs, triceps | Heavier overhead load using leg drive | H | 2 |
| 58 | Z press (seated on floor) | Shoulders | Core | Strict press, no cheating with legs or back | M | 3 |
| 59 | Dumbbell halo | Shoulders | Core | Shoulder mobility under load | L | 1 |
| 60 | Cross-body hammer curl | Arms (biceps) | Forearms | New angle for arm thickness | M | 1 |
| 61 | 21s curl | Arms (biceps) | Forearms | Long time under tension; finisher | L | 2 |
| 62 | Reverse curl | Arms (forearms) | Biceps | Grip and forearm strength | L | 1 |
| 63 | Tate press | Arms (triceps) | Chest | Elbows-out press that isolates triceps | L | 2 |
| 64 | Chair dip | Arms (triceps) | Chest, front delts | Bodyweight tricep burnout | BW | 1 |
| 65 | Single-arm overhead extension | Arms (triceps) | Core | Strict long-head work, one side at a time | L | 1 |
| 66 | Dumbbell deadlift | Lower body (glutes, hams) | Back, grip | Heaviest lift you can do at home | H | 1 |
| 67 | Front-rack squat | Lower body (quads) | Core, upper back | Upright squat holding two dumbbells | H | 2 |
| 68 | Walking lunge | Lower body | Glutes, balance | Strength and conditioning together | M | 1 |
| 69 | Lateral lunge | Lower body (inner thigh) | Glutes | Side-to-side strength; knee health | M | 1 |
| 70 | Curtsy lunge | Lower body (glutes) | Quads | Targets the side glute (glute medius) | M | 2 |
| 71 | Single-leg glute bridge | Lower body (glutes) | Hamstrings | Fixes glute imbalance | M | 1 |
| 72 | 1.5-rep goblet squat | Lower body (quads) | Glutes | Extra time under tension at the bottom | M | 2 |
| 73 | Plank pull-through | Core | Shoulders | Anti-rotation plank | L | 2 |
| 74 | Woodchopper | Core (obliques) | Shoulders, hips | Rotational power | L | 1 |
| 75 | Weighted V-up | Core (abs) | Hip flexors | Full-range ab move | L | 3 |
| 76 | Side bend | Core (obliques) | None | Side strength | M | 1 |
| 77 | Hollow hold with dumbbell | Core | Hip flexors | Gymnast-style stability | L | 2 |
| 78 | Sit-up to press | Core (abs) | Shoulders | Abs plus overhead reach | L | 1 |
| 79 | Lying leg raise, dumbbell overhead | Core (lower abs) | Hip flexors | Lower-ab focus | L | 2 |
| 80 | Side plank with row | Core (obliques) | Back, shoulders | Side-plank stability plus a row | L | 2 |
| 81 | Dumbbell swing | Full body | Glutes, hams, shoulders | Hip power; raises heart rate fast | M | 1 |
| 82 | Clean and press | Full body | Legs, shoulders | Floor to overhead in one move | M | 2 |
| 83 | Single-arm dumbbell snatch | Full body | Glutes, shoulders | Explosive power | M | 3 |
| 84 | Man maker | Full body | Chest, back, legs | Push-up, rows, clean and press in one | L | 3 |
| 85 | Dumbbell burpee | Full body | Chest, legs | Conditioning finisher | L | 2 |
| 86 | Lunge, curl and press | Full body | Legs, biceps, shoulders | Three moves in one rep | L | 2 |
| 87 | Farmer’s march | Full body | Grip, core, traps | Loaded carry in place; work capacity | H | 1 |
| 88 | Deadlift to upright row | Full body | Glutes, traps | Hinge plus pull | M | 2 |
| 89 | Skier swing | Full body | Glutes, shoulders | Fast hip-hinge cardio | L | 1 |
| 90 | Squat jump with light dumbbells | Full body (legs) | Calves | Lower-body power; high impact (skip in low-impact mode) | L | 2 |

Body-part tiles and how they map to the library

| Tile | Draws from (move #) | Moves |
| --- | --- | --- |
| Chest | 1 to 7, 41 to 45 | 12 |
| Back | 8 to 12, 46 to 52 | 12 |
| Shoulders | 13 to 17, 53 to 59 | 12 |
| Arms | 18 to 25, 60 to 65 | 14 |
| Lower body | 26 to 34, 66 to 72 | 16 |
| Core | 35 to 38, 73 to 80 | 12 |
| Upper body | Chest, Back, Shoulders, Arms | 50 |
| Full body | Everything; conditioning moves 39, 40, 81 to 90 for finishers | 90 |

## User flows and screens

The whole journey is three taps: body part, length, Go. There is no setup screen, no account and no onboarding.

Main flow

1. Home = the picker. A grid of 8 large tiles (Full body, Upper body, Lower body, Chest, Back, Shoulders, Arms, Core). Above it: streak and a “Repeat last” button.
2. Pick length. Tapping a tile slides up 4 chips: 15, 30, 45, 60 min. The last length used is highlighted.
3. Your workout. The app shows the generated plan in under 1 second: title (“Chest · 45 min”), a one-line summary (“4 giant sets x 2 rounds + finisher · 21 moves”) and a big Go button. The move list is folded away; open it to see moves, tap one to swap it, or tap Shuffle to rebuild.
4. Player. Full screen, runs by itself (see Visual move guide and timer spec).
5. Done. Time, moves completed, and one tap: Too easy / Just right / Too hard. That rating sets the next session’s level.

After the first session only, one optional card asks “What dumbbells do you have?” so the tier labels can show kg. Skipping it keeps heavy/medium/light labels.

Timing editor. Your workout shows a Timing row with the defaults for that length (e.g. “45s work · 15s rest · 25s between blocks · 2 rounds”). Tap it for a sheet with four steppers: work (20 to 90s), rest (5 to 60s), block rest (10 to 120s) and rounds (1 to 3). Total time updates live. “Save as my default” stores it for that length; “Reset” restores the DanielPT defaults.

Screens (v1)

| Screen | Key elements | Done when |
| --- | --- | --- |
| Home / picker | 8 tiles, Repeat last, streak | Tile tapped |
| Length sheet | 15 / 30 / 45 / 60 chips | Chip tapped |
| Your workout | Title, summary, Go, folded move list, Shuffle | Go tapped |
| Player | Move figure, cues, countdown ring, next up, pause/skip | Session ends |
| Done | Summary, 3-way rating | Rating tapped or dismissed |
| History | Calendar of sessions, streak | Opened from Home |
| Settings | Level override, dumbbells, rest times, sound/voice, low-impact mode, kg/lb | Opened from Home |

The Library browser moves to v1.1; in v1 you see a move’s details by tapping it in Your workout.

## Workout generator logic

The generator takes two inputs (body part, length) and returns a full timed workout. Length decides the format; body part decides the move mix. It is a rules engine that runs on the phone, no AI and no server.

Length decides the format

| Length | Warm-up / cool-down / water | Main work | Finisher | Different moves |
| --- | --- | --- | --- | --- |
| 15 min | 2 / 1 / none | 3 supersets x 2 rounds (45s A, 10s switch, 40s B, 15s rest) | None | 6 |
| 30 min | 3 / 2 / 1 x 60s | 4 bundles of 3 moves x 2 rounds (40s on, 15s off) | None | 12 |
| 45 min | 3 / 2 / 1 x 60s | 4 giant sets of 4 moves x 2 rounds (45s on, 15s off) | 5 moves, 40s on / 15s off | 21 |
| 60 min | 5 / 3 / 2 x 60s | 5 giant sets of 4 moves x 2 rounds | 6 moves, 40s on / 15s off | 26 |

Every block ends with 25s rest. Doing each block twice follows his “go round again” option and halves the number of different moves needed.

These timings are defaults. If you edit them in the Timing editor, the generator keeps the length you picked and changes the number of blocks to fit: longer work or rest means fewer blocks, shorter means more.

Body part decides the mix

Main-work moves split about 60% the chosen body part, 25% a partner area and 15% core, following his pairings. Finisher moves always come from the full-body conditioning pool.

| Tile picked | Main mix | Partner logic |
| --- | --- | --- |
| Chest | Chest 60%, Arms (biceps) 25%, Core 15% | His Chest + Biceps split |
| Back | Back 60%, Arms (triceps) 25%, Core 15% | His Back + Triceps split |
| Shoulders | Shoulders 60%, Arms 25%, Core 15% | Shoulders + Arms |
| Arms | Arms 60%, Shoulders 25%, Core 15% | Arms + Shoulders |
| Lower body | Lower body 75%, Core 25% | Legs and glutes already paired |
| Core | Core 70%, Full body 30% | Core between conditioning moves |
| Upper body | Chest, Back, Shoulders, Arms about 21% each, Core 15% | Push then pull |
| Full body | Upper 40%, Lower 40%, Core 20% | His full-body sessions |

Example, Chest · 45 min: 16 main moves (10 chest, 4 biceps, 2 core) in 4 giant sets, each done twice, then a 5-move conditioning finisher.

Rules

1. No move appears twice in one workout (left and right sides count as one move).
2. Inside a block, alternate areas (chest, biceps, chest, core) so each muscle gets a breather.
3. Each bundle or giant set ends with its core move.
4. Heavy compound moves go first, light isolation moves later, conditioning in the finisher.
5. Pair a push with a pull where the mix allows.
6. Level filter: only moves at or below the current level; level 3 moves only in the second half.
7. One-sided moves (single-arm row, split squat) become 2 x 25s with a “switch sides” beep.
8. If the pool runs short (a tough level filter, or low-impact mode on), do blocks 3 times instead of 2. Never repeat a move.
9. Shuffle reruns the generator with a new random seed and keeps the same body part and length.

Level from ratings. Too easy: next session goes up a level, or adds 5s work if already at level 3. Too hard: down a level, or 5s less work.

Pseudocode

```ts
function generate(tile: Tile, mins: 15|30|45|60, level: 1|2|3, seed = Date.now()): Step[] {
  const fmt = FORMAT_BY_LENGTH[mins];            // blocks, movesPerBlock, rounds, work/rest, finisher
  const mainCount = fmt.blocks * fmt.movesPerBlock;
  const quota = splitByMix(MIX[tile], mainCount); // e.g. {chest:10, arms:4, core:2}
  const rng = seeded(seed);
  const used = new Set<string>();
  const main = pickMoves(quota, level, rng, used); // obeys rules 1, 5, 6
  const blocks = buildBlocks(main, fmt);            // rules 2, 3, 4
  const finisher = fmt.finisher ? pickConditioning(fmt.finisher, level, rng, used) : [];
  return toTimeline(fmt, blocks, finisher);         // warm-up, rounds, rests, water, cool-down
}
```

## Visual move guide and timer spec

The player replaces the video with three things on one screen: a looping figure of the move, three short form cues, and a countdown ring you can read from 2 metres away.

Player layout (portrait, top to bottom)

1. Block label and progress: “Block 3 of 8 · Move 2 of 3” plus a segmented bar.
2. Move visual (about 45% of the screen): looping animation of a simple figure doing the move. Target muscles glow in the accent colour.
3. Move name, weight tier chip (red heavy, yellow medium, green light, matching his on-screen colours) and “switch sides at 0:15” for one-sided moves.
4. Countdown ring with large seconds. Ring colour: accent for work, grey for rest, blue for water break.
5. Three form cues, one line each (e.g. “Hinge at hips, flat back”, “Pull elbow to hip”, “Pause 1s at top”).
6. “Next up” card with a small thumbnail, shown during rest.
7. Controls: pause, skip, back, end. Screen stays awake (Wake Lock API).

Move visuals, in build order

- v1 (ship): 2-frame or 3-frame SVG stick-figure animations (start, mid, end positions) tweened with CSS. Cheap to make, works offline, no licensing risk. One JSON file per move holds the joint angles per keyframe.
- v1.5: Lottie animations of a flat-style character, commissioned or from a licensed exercise animation pack.
- v2: your own short silent clips (3 to 5s loops) filmed for the app.

Timer behaviour

Player timer states: get ready 10s, then work 40-45s, then rest 10-15s. Block not done: next move. Block done: block rest 25s. More blocks: back to work. No more blocks: cool-down and finish. 60s water break at halfway. Pause, skip or back from any state.

Work and rest alternate inside each block, a 25s rest closes the block, and cool-down only starts after the last block.

- Audio: 3 short beeps at 3-2-1, long beep at start of work and rest; “switch sides” beep at midpoint of unilateral moves.
- Optional voice (Web Speech API): reads the next move name during rest.
- Haptics on phones that support vibration at each change.
- Timer runs from a stored timestamp, not a ticking counter, so it stays accurate if the phone locks or the app goes to the background.
- Pause freezes the timeline; Skip jumps to the next work step; Back restarts the current step.

## Data model, tech stack and code-builder prompt

v1 is a single-user PWA with all data stored on the device, so it needs no backend and installs to the phone home screen.

Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Build tool | Claude Code in your terminal | Scaffolds, writes tests, runs them and fixes failures itself |
| App | React + TypeScript + Vite, PWA via vite-plugin-pwa | Installs to the phone home screen; works offline |
| UI | Tailwind CSS, mobile-first, dark mode default | Readable mid-workout |
| State | Zustand | Simple player state |
| Storage | IndexedDB via Dexie (history, settings, timing defaults) | Offline, no account |
| Tests | Vitest for the generator and timeline | The generator is pure logic, so tests catch most bugs |
| Visuals | Inline SVG stick figures + CSS keyframes | Offline, tiny, no licensing |
| Audio | Web Audio API beeps, Web Speech API voice | No sound files |
| Hosting | Vercel or Netlify free tier (or run locally) | Personal use; open the URL on your phone and add to home screen |

Data model

```ts
type Area = 'chest'|'back'|'shoulders'|'arms'|'lower'|'core'|'full_body';
type Tile = Area | 'upper';                  // 8 picker tiles
type Length = 15|30|45|60;
type Tier = 'H'|'M'|'L'|'BW';

interface Exercise {
  id: string;               // 'goblet-squat'
  name: string;
  area: Area;               // which tile pool it belongs to
  focus: string;            // 'Chest (upper)', 'Arms (biceps)'
  secondary: string[];
  value: string;            // one-line why
  tier: Tier;
  level: 1|2|3;
  unilateral: boolean;
  highImpact: boolean;      // hidden in low-impact mode
  pattern: 'push'|'pull'|'squat'|'hinge'|'lunge'|'carry'|'core'|'conditioning';
  cues: [string, string, string];
  pose?: PoseKeyframes;     // optional override of the pattern's default animation
}

interface Timing { work: number; rest: number; blockRest: number; rounds: 1|2|3; }

interface Step {
  kind: 'warmup'|'work'|'rest'|'switch'|'block_rest'|'water'|'cooldown';
  seconds: number; exerciseId?: string; block: number; round: number; indexInBlock: number;
}

interface Workout { id: string; tile: Tile; length: Length; level: 1|2|3; seed: number; timing: Timing; steps: Step[]; }

interface SessionLog { workoutId: string; startedAt: string; completedSteps: number; rating?: 'easy'|'right'|'hard'; }

interface Settings {
  level: 1|2|3;                           // moved by ratings
  timingByLength: Partial<Record<Length, Timing>>; // saved from the Timing editor
  dumbbellsKg?: number[];                 // optional
  units: 'kg'|'lb'; beeps: boolean; voice: boolean; lowImpact: boolean;
  last?: { tile: Tile; length: Length };  // for Repeat last
}
```

Building it with Claude Code

Setup, once:

1. Export this doc as Markdown and save it in an empty folder as docs/PRD.md.
2. In that folder, run claude and paste the kickoff prompt below.
3. Ask Claude Code to plan first, check the plan, then let it build one phase at a time, running tests after each.

```markdown
Read docs/PRD.md. It is the spec for Rep Coach, a personal dumbbell workout PWA.

First, make a plan and write CLAUDE.md with the stack, folder layout, commands and rules below. Wait for my OK before you code.

Stack: React + TypeScript + Vite, Tailwind, Zustand, Dexie (IndexedDB), vite-plugin-pwa, Vitest. No backend, no accounts.

Build in phases, running `npm test` and `npm run build` after each one and fixing any failures before you move on:

1. Data: create src/data/exercises.json with all 90 moves from the two library tables in the PRD (map Primary focus to area: chest, back, shoulders, arms, lower, core, full_body). Write 3 short form cues per move. Mark squat jump and burpee-type moves highImpact.
2. Generator (src/engine): a pure function generate(tile, length, level, timing, seed) returning Step[]. Follow the PRD tables exactly: format by length, mix by tile, rules 1 to 9, timing defaults. Tests: total time within +/-60s of the length; no repeated moves; mix shares within 10%; each block ends with a core move; editing timing changes block count, not length; same seed gives the same workout.
3. Screens: Home picker (8 tiles, Repeat last, streak), length sheet (15/30/45/60), Your workout (summary, Go, folded move list, swap, Shuffle, Timing editor with steppers and Save as default), Done (3-way rating), History, Settings.
4. Player: timestamp-based timer, Wake Lock, 3-2-1 beeps, switch-sides beep, optional voice for the next move, vibration, pause/skip/back/end, ring colours (work accent, rest grey, water blue), tier chip red/yellow/green, Next up during rest.
5. Visuals: SVG stick figure with default 2-3 keyframe poses per movement pattern; moves can override. Highlight target muscles.
6. PWA: installable, works offline, dark mode default, large type, one-handed use.

Keep components small. Ask me before adding any dependency not listed.
```

## Decisions, content rights and roadmap

Rep Coach is a personal tool, built with Claude Code, so the rights notes below are guardrails, not blockers. They only matter if you ever share or sell it.

Content rights

- Exercise names, muscle groups and interval timings are generic facts that anyone can use. A specific creator’s videos, thumbnails, branding and exact routines are not.
- Don’t download or re-host his YouTube videos. That breaks YouTube’s terms and his copyright.
- Don’t use “DanielPT” in the app name or store listing without a written agreement.
- Opportunity: he already sells a HomeGym subscription and remote coaching (danielptfitness.com/homegym). A licensed “official companion app” pitch to him is a realistic route to his move list, brand and audience.

Roadmap

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| v1 MVP | 90-move library, two-choice generator, timing editor, player with SVG figures, history, offline PWA | You complete 10 sessions without opening YouTube |
| v1.1 | Progression from ratings, weight log per move, swap suggestions | Next session adapts to last rating |
| v1.5 | Lottie or filmed move loops, voice coach, Apple Health / Google Fit export | Visuals rated clear on all 40 moves |
| v2 | Accounts and sync (Supabase), kettlebell and band libraries, saved programmes (4-week plans) | Multi-device use |
| v2+ | Native wrapper (Capacitor), subscription, possible creator licensing deal | Store-ready |

Decisions

| Topic | Decision |
| --- | --- |
| App name | Rep Coach |
| Audience | Personal use only |
| Build tool | Claude Code |
| Rest and work times | DanielPT defaults per length, editable per session in the Timing editor, savable as your default |
| Inputs before a workout | Body part and length only; everything else has a default |
| Lengths | 15, 30, 45, 60 min |

Open questions

- Pull his exact move lists? I can read the transcripts of his dumbbell videos through your vidIQ connection and map his moves into the library. It costs 5 vidIQ credits per video (about 100 credits for 20 videos).
- Is “programme” one workout at a time (the v1 design) or a multi-week plan, e.g. 4 weeks of 3 sessions with rising difficulty? A plan would be v1.1: it reuses the same generator with a weekly schedule on top.

Sources:Fit&Well, 40-min DanielPT workout · Fit&Well, 30-min DanielPT HIRT session · 35 min Compact Full Body description · 30 min Chest and Biceps description · 30 min Build and Burn description


