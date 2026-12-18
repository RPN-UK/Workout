import type { Limb, Motion, Pose, Prop } from './kinematics';

const STAND: Pose = { torso: 180, arm: [0, 0], leg: [0, 0] };
const stand = (p: Partial<Pose> = {}): Pose => ({ ...STAND, ...p });
/** On the back, head to the left, knees bent. */
const lying = (arm: Limb, p: Partial<Pose> = {}): Pose => ({ torso: 270, arm, leg: [130, 15], ...p });
/** Face down on the hands, head to the right. */
const plank = (p: Partial<Pose> = {}): Pose => ({ torso: 105, arm: [0, 0], leg: [288, 288], ...p });
/** Hinged forward with soft knees. */
const bent = (arm: Limb, p: Partial<Pose> = {}): Pose => ({ torso: 115, arm, leg: [25, -12], ...p });
const squat = (arm: Limb): Pose => ({ torso: 142, arm, leg: [80, -35] });

const side = (frames: Pose[], weights: Motion['weights'] = 'both', prop?: Prop): Motion => ({ view: 'side', frames, weights, prop });
const front = (frames: Pose[], weights: Motion['weights'] = 'both'): Motion => ({ view: 'front', frames, weights });

const GOBLET: Limb = [30, 155];
const RACK: Limb = [65, 170];
const UP: Limb = [178, 180];
const BENCH: Prop = { under: 'mid', width: 70 };
const SEAT: Prop = { under: 'hip', width: 34 };

const curl = (p: Partial<Pose> = {}) => side([stand(p), stand({ ...p, arm: [5, 150] })]);
const press = front([stand({ arm: [90, 180] }), stand({ arm: [165, 182] })]);
const floorPress = (leg?: Limb) => side([lying([75, 180], leg && { torso: 295, leg }), lying(UP, leg && { torso: 295, leg })]);

export const MOTIONS = {
  floorPress: floorPress(),
  bridgePress: floorPress([108, 0]),
  benchPress: side([lying([60, 180], { leg: [100, 0] }), lying(UP, { leg: [100, 0] })], 'both', BENCH),
  oneArmPress: side([lying(UP, { arm2: [75, 180] }), lying([75, 180], { arm2: UP })]),
  inclinePress: side([{ torso: 235, arm: [40, 180], leg: [85, 0] }, { torso: 235, arm: [165, 178], leg: [85, 0] }], 'both', BENCH),
  // Seen from the side, opening the arms is shown as one going each way.
  fly: side([lying([180, 180]), lying([128, 135], { arm2: [232, 225] })]),
  inclineFly: side([{ torso: 235, arm: [172, 180], leg: [85, 0] }, { torso: 235, arm: [118, 130], arm2: [222, 212], leg: [85, 0] }], 'both', BENCH),
  pullover: side([lying([180, 180]), lying([255, 265])]),
  pushUp: side([plank(), plank({ torso: 92, arm: [285, 15], leg: [272, 272] })]),
  kneePushUp: side([plank({ leg: [0, 270] }), plank({ torso: 92, arm: [285, 15], leg: [322, 270] })]),
  inclinePushUp: side([plank({ torso: 125, leg: [305, 305] }), plank({ torso: 112, arm: [285, 15], leg: [300, 300] })], 'none', { under: 'hand', width: 30 }),
  declinePushUp: side([plank({ torso: 100, leg: [265, 265] }), plank({ torso: 88, arm: [285, 15], leg: [262, 262] })], 'none', { under: 'foot', width: 30 }),
  quadRow: side([plank({ torso: 95, leg: [350, 270], leg2: [268, 268], arm2: [0, 0] }), plank({ torso: 95, arm: [295, 20], leg: [350, 270], leg2: [268, 268], arm2: [0, 0] })]),
  row: side([bent([0, 0]), bent([295, 20])]),
  oneArmRow: side([bent([0, 0], { arm2: [20, 10] }), bent([295, 20], { arm2: [20, 10] })], 'near'),
  alternatingRow: side([bent([295, 20], { arm2: [0, 0] }), bent([0, 0], { arm2: [295, 20] })]),
  deadStopRow: side([bent([0, 0], { torso: 100, leg: [55, -25] }), bent([295, 20], { torso: 100, leg: [55, -25] })]),
  benchRow: side([{ torso: 125, arm: [0, 0], leg: [0, 0] }, { torso: 125, arm: [295, 20], leg: [0, 0] }], 'both', { under: 'mid', width: 24 }),
  renegadeRow: side([plank(), plank({ arm: [295, 25], arm2: [0, 0] })]),
  pronePull: side([
    { torso: 95, arm: [80, 80], leg: [270, 270] },
    { torso: 108, arm: [125, 125], leg: [270, 270] },
    { torso: 108, arm: [95, 60], leg: [270, 270] },
  ]),
  superman: side([{ torso: 90, arm: [90, 90], leg: [270, 270] }, { torso: 110, arm: [115, 115], leg: [252, 252] }]),
  reverseFly: front([stand({ torso: 180, arm: [8, 5] }), stand({ arm: [92, 100] })]),
  shrug: front([stand({ arm: [8, 3] }), stand({ arm: [8, 3], shrug: 9 })]),
  press,
  pushPress: front([stand({ arm: [90, 180], leg: [25, -10] }), stand({ arm: [165, 182] })]),
  oneArmOverheadPress: front([stand({ arm: [90, 180], arm2: [8, 3] }), stand({ arm: [168, 182], arm2: [8, 3] })], 'near'),
  seatedPress: side([{ torso: 180, arm: [70, 180], leg: [90, 0] }, { torso: 180, arm: [172, 182], leg: [90, 0] }], 'both', SEAT),
  floorSeatPress: side([{ torso: 180, arm: [70, 180], leg: [90, 90] }, { torso: 180, arm: [172, 182], leg: [90, 90] }]),
  lateralRaise: front([stand({ arm: [8, 5] }), stand({ arm: [92, 95] })]),
  lRaise: front([stand({ arm: [8, 5] }), stand({ arm: [95, 95] }), stand({ arm: [30, 30] })]),
  frontRaise: side([stand(), stand({ arm: [92, 95] })]),
  uprightRow: front([stand({ arm: [10, -8] }), stand({ arm: [105, -55] })]),
  cubanPress: front([stand({ arm: [90, 0] }), stand({ arm: [90, 180] }), stand({ arm: [165, 182] })]),
  halo: front([
    stand({ arm: [130, 210], arm2: [130, 210] }),
    stand({ arm: [150, 215], arm2: [100, 165] }),
    stand({ arm: [100, 165], arm2: [150, 215] }),
  ], 'near'),
  curl: curl(),
  seatedCurl: side([{ torso: 150, arm: [20, 25], leg: [88, 0] }, { torso: 150, arm: [20, 160], leg: [88, 0] }], 'near', SEAT),
  overheadExtension: side([stand({ arm: [178, 335] }), stand({ arm: [178, 182] })]),
  oneArmExtension: side([stand({ arm: [178, 335], arm2: [0, 0] }), stand({ arm: [178, 182], arm2: [0, 0] })], 'near'),
  skullCrusher: side([lying([185, 280]), lying([180, 180])]),
  tatePress: side([lying([175, 110]), lying([180, 180])]),
  kickback: side([bent([285, 0]), bent([285, 282])]),
  // Hands on the chair behind the hips, legs out in front. The hips drop between the frames while the hands stay put.
  chairDip: side([{ torso: 180, arm: [330, 330], leg: [70, 45] }, { torso: 180, arm: [258, 1], leg: [88, 72] }], 'none', { under: 'hand', width: 30 }),
  gobletSquat: side([stand({ arm: GOBLET }), squat([45, 160])]),
  rackSquat: side([stand({ arm: RACK }), squat([90, 180])]),
  pulseSquat: side([stand({ arm: GOBLET }), squat([45, 160]), { torso: 160, arm: [35, 158], leg: [50, -22] }, squat([45, 160])]),
  sumoSquat: front([stand({ arm: [-8, -8], leg: [22, 8] }), stand({ arm: [-8, -8], leg: [72, -5] })]),
  calfRaise: side([stand(), stand({ lift: 10 })]),
  hinge: side([stand(), bent([0, 0], { torso: 100, leg: [18, -8] })]),
  deadlift: side([stand(), bent([0, 0], { torso: 112, leg: [60, -28] })]),
  oneLegHinge: side([stand(), { torso: 98, arm: [0, 0], leg: [12, -5], leg2: [280, 280] }]),
  hinge2Pull: side([bent([0, 0], { torso: 105 }), stand(), stand({ arm: [300, 45] })]),
  swing: side([bent([325, 320], { torso: 110, leg: [45, -22] }), stand({ arm: [92, 92] })]),
  hipThrust: side([{ torso: 232, arm: [60, 60], leg: [125, 5] }, { torso: 268, arm: [85, 85], leg: [95, 0] }], 'near', { under: 'neck', width: 34 }),
  oneLegBridge: side([lying([90, 90], { leg2: [140, 140] }), lying([90, 90], { torso: 298, leg: [108, 0], leg2: [125, 125] })], 'none'),
  reverseLunge: side([stand(), { torso: 178, arm: [0, 0], leg: [80, 0], leg2: [-8, -82] }]),
  splitSquat: side([
    { torso: 176, arm: [0, 0], leg: [25, -5], leg2: [-30, -75] },
    { torso: 168, arm: [0, 0], leg: [78, -12], leg2: [-12, -105] },
  ], 'both', { under: 'foot2', width: 30 }),
  stepUp: side([{ torso: 165, arm: [0, 0], leg: [78, -5], leg2: [0, 0] }, stand({ lift: 30, dx: 32 })], 'both', { under: 'foot', width: 36 }),
  lateralLunge: front([stand({ arm: [-8, -8], leg: [8, 3] }), stand({ arm: [-8, -8], leg: [68, -5], leg2: [42, 42] })]),
  curtsyLunge: front([stand({ arm: [8, 3] }), stand({ arm: [8, 3], leg: [42, -12], leg2: [-30, -5] })]),
  lungeCurlPress: side([
    stand(),
    { torso: 178, arm: [5, 150], leg: [80, 0], leg2: [-8, -82] },
    stand({ arm: UP }),
  ]),
  march: side([stand({ leg: [75, 0], leg2: [0, 0] }), stand(), stand({ leg: [0, 0], leg2: [75, 0] })]),
  suitcaseHold: front([stand({ arm: [10, 3], arm2: [20, -40] }), stand({ torso: 178, arm: [10, 3], arm2: [20, -40] })], 'near'),
  crunch: side([lying([175, 175]), lying([165, 165], { torso: 238 })], 'near'),
  twist: side([
    { torso: 212, arm: [70, 100], leg: [118, 40] },
    { torso: 222, arm: [15, 60], leg: [118, 40] },
  ], 'near'),
  deadBug: side([
    lying([180, 180], { leg: [180, 90] }),
    lying([180, 180], { leg: [180, 90], arm2: [262, 262], leg2: [100, 95] }),
    lying([180, 180], { leg: [180, 90] }),
    lying([262, 262], { leg: [100, 95], arm2: [180, 180], leg2: [180, 90] }),
  ]),
  vUp: side([lying([262, 265], { leg: [96, 96] }), lying([118, 112], { torso: 230, leg: [138, 138] })], 'near'),
  legRaise: side([lying([180, 180], { leg: [180, 180] }), lying([180, 180], { leg: [100, 100] })], 'near'),
  hollowHold: side([lying([252, 255], { torso: 254, leg: [106, 106] }), lying([246, 250], { torso: 250, leg: [110, 110] })], 'near'),
  sitUpPress: side([lying([60, 180]), { torso: 180, arm: UP, leg: [120, 30] }]),
  plankDrag: side([plank({ arm2: [0, 0] }), plank({ arm: [320, 335], arm2: [0, 0] }), plank({ arm: [35, 30], arm2: [0, 0] })], 'near'),
  sidePlankRow: side([plank({ arm: [20, 20], arm2: [0, 0] }), plank({ arm: [295, 30], arm2: [0, 0] })], 'near'),
  woodchopper: front([
    stand({ arm: [140, 148], arm2: [-140, -148], leg: [18, 5] }),
    stand({ torso: 172, arm: [-35, -40], arm2: [35, 40], leg: [30, -5] }),
  ], 'near'),
  sideBend: front([stand({ arm: [8, 3], arm2: [20, -40] }), stand({ torso: 156, arm: [-5, -5], arm2: [20, -40] })], 'near'),
  thruster: side([squat(RACK), stand({ arm: RACK }), stand({ arm: UP })]),
  cleanPress: side([bent([0, 0], { torso: 108, leg: [60, -28] }), stand({ arm: RACK }), stand({ arm: UP })]),
  snatch: side([bent([0, 0], { torso: 108, leg: [60, -28], arm2: [20, 20] }), stand({ arm: [110, 190], arm2: [0, 0] }), stand({ arm: UP, arm2: [0, 0] })], 'near'),
  burpee: side([stand(), squat([10, 5]), plank()]),
  devilPress: side([plank(), bent([0, 0], { torso: 108, leg: [60, -28] }), stand({ arm: UP })]),
  manMaker: side([plank(), plank({ arm: [295, 25], arm2: [0, 0] }), squat(RACK), stand({ arm: UP })]),
  seatedCalf: side([{ torso: 172, arm: [60, 60], leg: [88, 0] }, { torso: 172, arm: [60, 60], leg: [88, 0], lift: 6 }], 'both', SEAT),
  hydrant: side([plank({ torso: 95, leg: [350, 270], leg2: [268, 268], arm2: [0, 0] }), plank({ torso: 95, leg: [350, 270], leg2: [200, 330], arm2: [0, 0] })], 'none'),
  suitcaseSquat: side([stand(), squat([0, 0])]),
  jumpSquat: side([squat([0, 0]), stand({ lift: 26 })]),
  plankHold: side([plank(), plank({ torso: 101, leg: [286, 286] })], 'none'),
  birdDog: side([plank(), plank({ arm2: [100, 100], leg2: [250, 255] })], 'none'),
  pressOut: side([stand({ arm: GOBLET }), stand({ arm: [92, 95] })]),
  rdlRow: side([bent([0, 0], { torso: 100, leg: [18, -8] }), bent([295, 20], { torso: 100, leg: [18, -8] })]),
  rotation: side([stand({ arm: [5, 90] }), stand({ arm: [5, 20] })], 'near'),
  wristCurl: side([{ torso: 150, arm: [80, 85], leg: [88, 0] }, { torso: 150, arm: [80, 40], leg: [88, 0] }], 'near', SEAT),
  splitSquatFloor: side([
    { torso: 176, arm: [0, 0], leg: [25, -5], leg2: [-30, -75] },
    { torso: 168, arm: [0, 0], leg: [78, -12], leg2: [-12, -105] },
  ]),
  bridge: side([lying([90, 90]), lying([90, 90], { torso: 298, leg: [108, 0] })], 'near'),
  donkeyKick: side([plank(), plank({ leg2: [250, 255] })], 'none'),
  sideLegRaise: side([lying([180, 180], { leg: [95, 95], leg2: [95, 95] }), lying([180, 180], { leg: [95, 95], leg2: [128, 128] })], 'none'),
  windmill: front([stand({ arm: [178, 180], arm2: [8, 3] }), stand({ torso: 152, arm: [178, 180], arm2: [20, 10] })], 'near'),
  cSit: side([{ torso: 212, arm: [60, 70], leg: [118, 40] }, { torso: 222, arm: [95, 100], leg: [118, 40] }], 'near'),
  kneeDrive: side([stand(), { torso: 178, arm: [0, 0], leg: [80, 0], leg2: [-8, -82] }, stand({ leg: [100, -5], leg2: [0, 0] })]),
} satisfies Record<string, Motion>;

export type MotionName = keyof typeof MOTIONS;
