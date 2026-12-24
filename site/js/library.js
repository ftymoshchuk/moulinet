// The poses, the built-in phrases, and the joints the sliders move.
//
// A pose is a handful of numbers for one fencer, seen side on, facing the
// opponent, with the back foot at 0. Lengths are centimetres and angles are
// degrees, where 0 points at the opponent and 90 straight up:
//   hipX, hipY    the middle of the hips, forward of the back foot, and its height
//   footF         front foot reach; liftF and liftB lift a foot off the floor
//   toeBack       how far the toe of the foot behind is turned back from pointing
//                 straight at the camera: 0 makes an exact L with the foot in front
//   kneeOut       how far the knee of the leg behind is turned out toward the camera
//                 from bending straight back with the hips as far forward as in the
//                 guard, and further as they sit back over the foot: 0 is flat
//   lean          torso lean, forward positive
//   turn          how far the shoulders are turned toward the camera, 0 side on
//   arm, fore     sword arm: upper arm and forearm, how high each points
//   armYaw,       how far each is turned out of the plane of the sword shoulder, toward
//   foreYaw       the camera, which is across the chest from the sword side: 0 keeps the
//                 arm in that plane, as in the guard, and more brings the hand across
//   blade         the sabre; yaw turns it toward the camera
//   hand          how far the sword hand is turned about the blade, in the hand
//                 positions of the old sabre books: 0 is the third, thumb up and the
//                 edge down; -90 the second, palm down and the edge out; -180 the
//                 first, thumb down and the edge up; 90 the fourth, palm up and the
//                 edge in; and the halves between them, -45 the 2/3
//   rArm, rFore   rear arm, hand on the hip
// A pose fills in whatever it leaves out from the guard.
//
// "The camera" here, and in figure.js and rig.js, is the one the skeleton is worked
// out for, on the side of the piste the chest turns to. The page's own camera is on
// that side for the postures and on the other side for the scenes (see `viewCamera`
// in app.js), so for a scene "toward the camera" is away from you.
//
// The guard is the plates' classic stance: wide, the feet 84 cm apart, and both
// knees bent, each over its own foot, so both shins stand upright. Each leg starts
// from a hip of its own, the front one 6 cm forward of the middle of the hips and
// the back one 6 cm behind it. A thigh being 44 cm and the knee 54 cm up, with the
// hips at 77 the front knee is where the thigh reaches, 37 cm on from its hip,
// over the front foot. The knee of the leg behind is turned out toward the camera
// over its foot, which points that way: a little in the guard, so side on it is
// seen bent back over the foot, as the plates draw it, and further as the weight
// sits back over that foot. The poses that move the weight from there keep the
// knees over the feet to within a few centimetres. In the lunges the leg behind
// is straight from its hip to its foot, and the body stays nearly upright over the
// front leg. The parries with the weight back keep the feet where the guard has
// them and sit back over the bent back leg, the front leg straight, as the plates
// draw them seen from the front. Face protection stands up, the front foot drawn
// back toward the back foot, the hand low in front of the chest and the blade
// slanting forward across the line to the face, as the plate of an outside face
// cut draws it.
//
// The hand holds the sabre in the guard half way between the second position and
// the third, the 2/3, so the edge faces down and out, and turns it to meet each
// action with the edge: to the third for the cuts to the head, where the edge comes
// down; to the fourth for the cut to the chest, so the edge comes across into it;
// to the second for the parries that meet a cut from the outside, parry 3 and face
// protection; and right over, to the first, for parry 5, so the edge faces up at a
// cut to the head.
export const POSES = {
  guard: { hipX: 41, hipY: 77, footF: 84, liftF: 0, liftB: 0, lean: 0, turn: 58, arm: -52, fore: 26, armYaw: 0, foreYaw: 0, blade: 80, yaw: 0, hand: -45, rArm: -140, rFore: -28, toeBack: 14, kneeOut: 40 },
  advLift: { hipX: 44, hipY: 79, footF: 103, liftF: 4 },
  advLand: { hipX: 52.5, hipY: 79, footF: 114 },
  prep: { hipX: 42, lean: 1, arm: 15, fore: 30, blade: 85, hand: 0 },
  lungeFly: { hipX: 60, hipY: 70, footF: 124, liftF: 5, lean: 6, arm: 16, fore: 16, blade: 30, hand: 0 },
  lungeHead: { hipX: 83.1, hipY: 54.6, footF: 133, lean: 6, arm: 18, fore: 16, blade: 20, hand: 0 },
  lungeChest: { hipX: 83.1, hipY: 54.6, footF: 133, lean: 15, arm: 2, fore: 2, blade: 10, hand: 90 },
  parry3: { hipX: 38, hipY: 78, lean: -3, arm: -110, fore: -4, blade: 95, hand: -90 },
  parry3Back: { hipX: 24, hipY: 80, lean: -6, arm: -110, fore: -4, blade: 95, hand: -90 },
  faceParry: { hipX: 30, hipY: 82, footF: 56, lean: 0, arm: -97, fore: 8, blade: 53, hand: -90 },
  parry5: { hipX: 38, hipY: 78, lean: -4, arm: 20, fore: 112, blade: 6, yaw: 70, hand: -180 },
  parry5Back: { hipX: 24, hipY: 80, lean: -7, arm: 20, fore: 112, blade: 6, yaw: 70, hand: -180 },
  riposte: { hipX: 50, hipY: 77, footF: 100, lean: 8, arm: 0, fore: 0, blade: -6, hand: 0 },
  extend: { hipX: 42, lean: 1, arm: 4, fore: 4, blade: 14, hand: 0 },

  // The postures of Leszák Károly's Kardvívás (1906), the base chapters, in the
  // translation in sources/kardvivas-1906. The nine sabre positions are held in
  // the guard's stance, as the book's photographs show them, so each sets only the
  // arm, the blade and the hand. The book's hand positions are the ones the hand
  // slider names: its 6th attitude is the 2/3, its 5th the 3/4. Where the book
  // puts the hand across the body (prime, quarte, low quarte 1, sixte), the arm is
  // turned out of the plane of its shoulder (armYaw, foreYaw).
  basicStance: { hipX: 6, hipY: 97, footF: 12, toeBack: 0, turn: 45, arm: 0, fore: 0, blade: 0, yaw: 12, hand: -90 },
  atEase: { hipX: 17, hipY: 94, footF: 34, turn: 45, arm: -90, fore: -90, blade: -58, hand: -90, rArm: -100, rFore: -95 },
  tierce: { arm: -41, fore: 2, blade: 27, hand: -45 },
  seconde: { arm: -46, fore: 27, blade: -30, yaw: -6, hand: -135 },
  prime: { arm: -87, armYaw: 7, fore: 90, foreYaw: 50, blade: -57, yaw: 30, hand: 90 },
  quinte: { arm: -24, fore: 89, blade: 18, yaw: 62, hand: -180 },
  quarte: { arm: -95, fore: 0, foreYaw: 45, blade: 60, yaw: 42, hand: 45 },
  lowTierce: { arm: -95, fore: -20, blade: 51, yaw: -10, hand: -90 },
  lowQuarte1: { arm: -95, fore: -76, foreYaw: 65, blade: 61, yaw: 30, hand: 45 },
  lowQuarte2: { arm: -95, fore: -35, blade: 0, yaw: 80, hand: 0 },
  sixte: { arm: -6, armYaw: 79, fore: 77, foreYaw: -9, blade: 77, yaw: -64, hand: 90 },
  septime: { arm: 105, fore: 20, blade: -85, yaw: -28, hand: -90 },
};

export const POSE_NAMES = {
  guard: "Guard (tierce)",
  advLift: "Advance, lift",
  advLand: "Advance, land",
  prep: "Blade up",
  lungeFly: "Lunge, flight",
  lungeHead: "Lunge, head cut",
  lungeChest: "Lunge, chest cut",
  parry3: "Parry 3",
  parry3Back: "Parry 3, weight back",
  faceParry: "Face protection",
  parry5: "Parry 5",
  parry5Back: "Parry 5, weight back",
  riposte: "Riposte, head",
  extend: "Arm extended",
  basicStance: "Basic stance",
  atEase: "At ease",
  tierce: "Tierce",
  seconde: "Seconde",
  prime: "Prime",
  quinte: "Quinte",
  quarte: "Quarte",
  lowTierce: "Low tierce",
  lowQuarte1: "Low quarte (1)",
  lowQuarte2: "Low quarte (2)",
  sixte: "Sixte",
  septime: "Septime",
};

// The drills from the classes, as they were taught there. Those of 15 November come first: A attacks and B defends.
//
// All three open with the same cut, corrected from what the page had and recorded in
// the Creator step by step, with the times the steps took: B holds his blade out
// level and lowers the point and the hand, A brings his blade down from upright to
// level and reaches out, and B lowers his elbow. The first drill stops there, before
// B's riposte to the top of the glove, which is still to be recorded. In the other
// two A then raises the point, so that the bell over the fist covers the top and the
// hand in the 3/4 shows B the outside of the glove: B goes round to the outside of the
// hand and cuts in onto it, level. Or, as B comes round, A turns the guard out over
// that side, the hand where it was, which is tierce, and B goes on under the hand and
// cuts up into the underside of the glove: the Hungarian cut. Both recover to where
// they began.
//
// B's sword arm lies in a plane of its own, a hand's breadth nearer the camera than
// A's (see below). His blade can come in level onto the outside of the glove because
// A's raised point stands the fist upright, and it goes round and under the hand in
// front of A's raised blade, never through it. Every cut lands edge first, on the
// middle or the foible, clear of A's bell and knuckle bow.
const LIVE = "Live learning";
const NOV_CLASS = "Warsaw advanced sabre, 15 Nov 2026";
const extendTo = (x, adj) => ({ pose: "extend", x, adj });
// The cut as it was recorded: each fencer in the guard, with what was moved from it. A's blade is upright and B's out level
// to begin with, and the steps are named for what they do.
const fencerA = (adj) => ({ pose: "guard", x: 0, adj });
const fencerB = (adj) => ({ pose: "guard", x: 310, adj });
const cutA = () => fencerA({ yaw: 1, blade: 81 });
const cutB = () => fencerB({ blade: 2, arm: -5, fore: -5, yaw: 22 });
const correctedCut = () => [
  { label: "En garde", hold: 600, A: cutA(), B: cutB() },
  { label: "B lowers the point", ms: 1610, hold: 2000, A: fencerA({ yaw: 1, blade: 81 }), B: fencerB({ blade: -20, arm: -5, fore: -5, yaw: 22 }) },
  { label: "B lowers the hand", ms: 5000, hold: 2000, A: fencerA({ yaw: 1, blade: 81 }), B: fencerB({ blade: -20, arm: -24, fore: -24, yaw: 22 }) },
  { label: "B raises the hand a little", ms: 2590, hold: 2000, A: fencerA({ yaw: 1, blade: 81 }), B: fencerB({ blade: -20, arm: -21, fore: -21, yaw: 22 }) },
  { label: "A brings his blade down", ms: 2270, hold: 1610, A: fencerA({ yaw: 1, blade: 9 }), B: fencerB({ blade: -20, arm: -21, fore: -21, yaw: 22 }) },
  { label: "A reaches out", ms: 3020, hold: 2000, A: fencerA({ yaw: 1, blade: 9, arm: -18, fore: -18 }), B: fencerB({ blade: -20, arm: -21, fore: -21, yaw: 22 }) },
  { label: "A raises the hand a little", ms: 1310, hold: 2000, A: fencerA({ yaw: 1, blade: 9, arm: -17, fore: -17 }), B: fencerB({ blade: -20, arm: -21, fore: -21, yaw: 22 }) },
  { label: "B lowers his elbow", ms: 2130, hold: 200, A: fencerA({ yaw: 1, blade: 9, arm: -17, fore: -17 }), B: fencerB({ blade: -20, arm: -24, fore: -21, yaw: 22 }) },
];
// A raises the point, the arm held out and the hand turned to the 3/4, so the outside of the glove is open.
const pointUp = () => ({ label: "B's guard holds; A raises the point, side open", ms: 160, hold: 80, A: extendTo(0, { arm: -15, fore: 5, blade: 75, yaw: -5, hand: 45 }) });
// B's riposte, standing 3 cm higher than he does in the guard, in a shallower bend, as every step of it does, so that he does
// not bob within it.
const olderTo = (pose, adj) => ({ pose, x: 310, adj: { hipY: 80, ...adj } });
// To the outside of A's hand: the point up, round in front of A's raised blade and out past the hand, then down beside
// it, level, at the height of the fist.
const roundOutside = () => [
  { label: "B lifts the point", ms: 110, B: olderTo("prep", { lean: 5, turn: 64, arm: 0, fore: 40, blade: 70, yaw: 6, hand: -45 }) },
  { label: "B goes round to the outside of A's hand", ms: 120, B: olderTo("extend", { lean: 6, turn: 72, arm: 0, fore: 25, blade: 45, yaw: 40, hand: -90 }) },
];
const downOutside = () => olderTo("extend", { lean: 6, turn: 76, arm: -22, fore: 2, blade: -3, yaw: 40, hand: -90 });
// Both come back to where they began: A to his guard and B with his point up, and then B lowers it to level, which he cannot
// do in one move without his blade passing through A's glove.
const bothRecover = () => [
  { label: "Both recover, B's point up", ms: 400, A: cutA(), B: fencerB({ blade: 60, arm: -5, fore: -5, yaw: 22 }) },
  { label: "B lowers the point to level", ms: 300, hold: 500, B: cutB() },
];

// The drills from the class of 6 December. The first is one fencer's: the internal moulinet, the circular cut on the
// inside of the arm. The point drops forward, the blade goes down inside the arm, across in front of the body and up inside
// the hand, and comes over the top; when the circle is complete, the hand pushes forward to finish the cut on the head. The
// master's note was that every circular move is made from the elbow and in front of the body, so through the circle the
// upper arm stays where the guard holds it, and the elbow with it, the forearm and the hand making the circle in front of
// the chest; only the push at the end moves the upper arm. The blade goes round on the inside, toward the camera, turned out
// of the plane of the arm (`yaw`) far enough to pass in front of the body and wide of the head, and the hand is in the
// third, so the edge leads all the way round and comes down onto the head.
//
// The other three are one exercise, each going further than the one before. Both in guard, A turns the palm in, as for a
// parry on his inside, the hand to the 3/4, which opens the outside of his glove, and B cuts it, level, with the edge. In
// the second A then draws the arm back to the body, the palm still turned in, and B lunges and cuts it again. In the third A
// then steps back and pushes the arm up, the forearm upright and the blade across over the head as for quinte, which opens
// the arm, and B, still in the lunge, makes a circular cut on it, from the elbow and in front of his body as the master
// asks, and pushes the hand forward when the circle is complete, to land the edge on the outside of A's raised forearm. Then
// B moves back to guard, and A comes forward to where he began.
//
// B stands 10 cm nearer than in the drills of 15 November, so that from his guard, the arm out, his cut reaches A's glove
// where A's guard holds it, on the middle of the blade. His blade goes out to the outside of A's hand in front of A's
// blade, and comes back the same way, never through it. Each cut lands edge first, the hand in the second so the edge
// faces in, on the middle of the blade.
const DEC_CLASS = "Warsaw advanced sabre, 6 Dec 2026";
const inGuard = (x, adj) => (adj ? { pose: "guard", x, adj } : { pose: "guard", x });
// The moulinet's circle, the upper arm where the guard has it and the hand in the third.
const circleA = (adj) => inGuard(90, { hand: 0, ...adj });
// A shows the targets: the palm turned in; the arm drawn back to the body; and after the step back, the arm up for quinte.
const palmIn = () => inGuard(0, { hand: 45 });
const DRAWN_BACK = { arm: -80, fore: 50, blade: 78, hand: 45 };
const STEP_BACK = -20;
// B cuts: standing, the arm out and the blade level, turned out past the outside of A's glove (`yaw`) and back in onto it;
// and from the lunge, in the hips and feet of the lunge to the head.
const B_AT = 300;
const levelCut = (yaw) => ({ pose: "extend", x: B_AT, adj: { lean: 9, turn: 73, arm: -20, fore: -5, blade: -4, yaw, hand: -90 } });
const lungeB = (adj) => ({ pose: "lungeHead", x: B_AT, adj: { lean: 8, hand: -90, ...adj } });
const lungeCut = (yaw) => lungeB({ turn: 65, arm: -39, fore: 15, blade: 14, yaw });
// B's circle: the hand in the third, and the upper arm and the shoulders as they were for the second cut, so that only the
// forearm and the hand go round.
const circleB = (adj) => lungeB({ turn: 65, arm: -39, hand: 0, ...adj });
const armCut = (yaw) => lungeB({ turn: 76, arm: 10, fore: 8, blade: 21, yaw });
const [OUT, ON_GLOVE, ON_GLOVE_DRAWN, ON_ARM] = [50, 25, 28, 26];
const palmInCut = () => [
  { label: "En garde", hold: 600, A: inGuard(0), B: inGuard(B_AT) },
  { label: "A turns the palm in: the outside of his glove is open", ms: 300, hold: 300, A: palmIn() },
  { label: "B takes his blade down and out, in front of A's", ms: 220, B: levelCut(OUT) },
  { label: "B cuts in, level, onto the outside of A's glove", ms: 140, hold: 500, ease: "snap", B: levelCut(ON_GLOVE) },
  { label: "B's blade comes off, back out in front of A's", ms: 160, B: levelCut(OUT) },
];
const cutAgain = () => [
  { label: "A draws the arm back to the body", ms: 300, hold: 200, A: inGuard(0, DRAWN_BACK) },
  { label: "B lunges, the blade out", ms: 260, B: lungeCut(OUT - 2) },
  { label: "B cuts in again, onto the outside of A's glove", ms: 140, hold: 500, ease: "snap", B: lungeCut(ON_GLOVE_DRAWN) },
  { label: "B's blade comes off", ms: 140, B: lungeCut(OUT - 2) },
];
const backInGuard = (ms) => ({ label: "Both back in guard", ms, hold: 500, A: inGuard(0), B: inGuard(B_AT) });

// The pair exercises from the book: the direct cuts at the five invitations, §21 of Leszák Károly's Kardvívás (1906), in
// the translation in sources/kardvivas-1906. The book's table gives an invitation to the master and a row of cuts to the
// pupil, and each scene here is one row, with its cuts in the order the book lists them. A is the pupil and B the master.
//
// An invitation is the sabre position of the same name with the point outside the line (§19), so it is set over the
// position's pose. The arm is held as the book's photographs of the invitations have it (Figs. 18 to 23): further out than
// in the position for seconde, prime and quinte.
//
// The pupil starts in tierce position, at the distance from which the lunge reaches, and makes each cut the short way, the
// book's "straight cut": the arm bends a little and the point goes a little out of the line, away from the side it will
// cut from; the arm goes out, and the body after it; and the lunge lands the cut. "Position!" brings the pupil back to
// tierce. `bend` is the first of these, `cut` the last, and `from` how far the blade is off it, up and to the side, as the
// arm goes out. A cut that lands from the outside is taken off the way it came (`off`), or the blade would drag through the
// body on the way back; from under an arm the pupil draws back low first (`low`).
//
// The hand is as the book has it at the end of the swing to each target (§10): the edge down for the head, out to the right
// for the outer face, up and to the right for the side, down and to the left for the chest, and for the belly, which the
// book gives no swing of its own, as for the chest. To the inner face it is turned a step further than the book's, to the
// fourth, so that the edge lands flat on the cheek. The arm is a target the book names without saying how the hand is: from
// above the edge is down and out, from below up and out, and at quarte, where the book gives no side, the cut lands on the outside.
// The arm below and the arm above are nearer than the body, so the lunge for them is a short one.
//
// The master's body stands the same at every invitation, so each cut is the same wherever it is made. Every one lands
// edge first on what it is named for, and no blade goes through an arm, a body or the other blade on the way there or back.
const BOOK = "Book";
const MASTER_AT = 300;
const LUNGE = { hipX: 83.1, hipY: 54.6, footF: 133 };
const SHORT_LUNGE = { hipX: 60, hipY: 67, footF: 106 };
// The arm goes out first: the hips follow it forward, and the front foot has not left yet.
const REACHING = { hipX: 50, hipY: 73, footF: POSES.guard.footF };
const pupil = (adj) => (adj ? { pose: "tierce", x: 0, adj } : { pose: "tierce", x: 0 });
const INVITATIONS = {
  tierce: { arm: -32, fore: 6, blade: 40, yaw: -24 },
  seconde: { arm: -30, fore: 12, blade: -14, yaw: -26 },
  prime: { arm: -30, armYaw: 20, fore: 14, foreYaw: 26, blade: -55, yaw: 40 },
  quarte: { yaw: 50 },
  quinte: { arm: -20, fore: 66, blade: 20, yaw: 66 },
};
// From prime position the forearm, upright in front of the chest, comes down as the hand goes forward, and the blade hangs
// all the while: the hand goes round by the left on the way, there and back, or the wrist would have to bend too far.
const PRIME_ON_THE_WAY = { arm: -70, armYaw: 16, fore: 58, foreYaw: 68, blade: -37, yaw: 40 };
const master = (invitation, adj) => (adj ? { pose: invitation, x: MASTER_AT, adj } : { pose: invitation, x: MASTER_AT });
const DIRECT_CUTS = {
  head: {
    at: "the head",
    bend: { arm: -46, fore: 16, blade: 50, hand: 0 },
    from: [26, 0],
    cut: { ...LUNGE, lean: 12, turn: 77, arm: 20, armYaw: 1, fore: 20, foreYaw: 2, blade: 28, yaw: 3, hand: 0 },
  },
  outerFace: {
    at: "the outer face",
    bend: { arm: -46, fore: 16, blade: 38, yaw: 14, hand: -90 },
    from: [6, 16],
    cut: { ...LUNGE, lean: 5, turn: 72, arm: 15, fore: 15, blade: 15, yaw: 8, hand: -90 },
    off: [6, 16],
  },
  innerFace: {
    at: "the inner face",
    bend: { arm: -40, fore: 5, blade: 23, yaw: -4, hand: 45 },
    from: [-10, -6],
    cut: { ...LUNGE, lean: 10, turn: 69, arm: 12, armYaw: 2, fore: 16, foreYaw: 3, blade: 25, yaw: -3, hand: 90 },
  },
  chest: {
    at: "the chest",
    bend: { arm: -46, fore: 14, blade: 32, yaw: -14, hand: 45 },
    from: [10, -14],
    cut: { ...LUNGE, lean: 14, turn: 65, arm: 2, fore: 6, foreYaw: 1, blade: 17, yaw: -4, hand: 45 },
  },
  belly: {
    at: "the belly",
    bend: { arm: -46, fore: 16, blade: 30, yaw: -14, hand: 45 },
    from: [8, -14],
    cut: { ...LUNGE, lean: 12, turn: 63, arm: 0, fore: 1, foreYaw: -5, blade: -7, yaw: -4, hand: 45 },
  },
  side: {
    at: "the side",
    bend: { arm: -50, fore: 20, blade: 7, yaw: 1, hand: -90 },
    from: [-22, 9],
    cut: { ...LUNGE, lean: 9, turn: 72, arm: -2, armYaw: 3, fore: 4, foreYaw: 5, blade: -2, yaw: 11, hand: -135 },
    low: { hipX: 46, hipY: 74, footF: 100, lean: 2, turn: 72, arm: -46, armYaw: 3, fore: -5, foreYaw: 5, blade: -10, yaw: 9, hand: -90 },
  },
  armAbove: {
    at: "the arm, from above",
    bend: { arm: -46, fore: 16, blade: 50, yaw: 6, hand: -45 },
    from: [22, 0],
    cut: { ...SHORT_LUNGE, lean: 14, turn: 69, arm: 8, armYaw: 2, fore: 9, foreYaw: 2, blade: 6, yaw: 16, hand: -45 },
  },
  armBelow: {
    at: "the arm, from below",
    bend: { arm: -62, fore: 17, blade: 24, yaw: 12, hand: -90 },
    from: [-4, 15],
    cut: { ...SHORT_LUNGE, lean: 9, turn: 71, arm: -15, armYaw: 4, fore: -14, foreYaw: 5, blade: 11, yaw: 2, hand: -135 },
    off: [0, 15],
  },
  armOutside: {
    at: "the arm, on the outside",
    bend: { arm: -46, fore: 16, blade: 30, yaw: 14, hand: -90 },
    from: [4, 16],
    cut: { ...LUNGE, lean: 11, turn: 65, arm: -7, armYaw: 3, fore: -6, foreYaw: 3, blade: 2, yaw: 21, hand: -90 },
    off: [4, 16],
  },
};
const besideCut = (cut, [up, aside]) => ({ ...cut, blade: cut.blade + up, yaw: cut.yaw + aside });
// One cut of a row, `[name, figure]` with the number of the book's photograph of it, if it has one.
const directCut = ([name, figure]) => {
  const { at, bend, from, cut, off, low } = DIRECT_CUTS[name];
  const steps = [
    { label: "A bends the arm a little, the point just out of the line", ms: 180, A: pupil(bend) },
    { label: `The arm goes out toward ${at}, and the body after it`, ms: 170, A: pupil({ ...besideCut(cut, from), ...REACHING, lean: Math.round(cut.lean / 2) }) },
    { label: `A lunges: cut to ${at}${figure ? ` (the book's Fig. ${figure})` : ""}`, ms: 200, hold: 600, ease: "snap", A: pupil(cut) },
  ];
  if (off) steps.push({ label: "A takes the blade off", ms: 130, A: pupil(besideCut(cut, off)) });
  if (low) steps.push({ label: "A draws back low, the blade out from under the arm", ms: 240, A: pupil(low) });
  return [...steps, { label: "“Position!” A is back in tierce position", ms: low ? 330 : 450, hold: 250, A: pupil() }];
};
const atInvitation = (invitation, pages, cuts, note) => {
  // How long the move into the invitation and back out of it takes, and the step it goes through where it has one.
  const ms = invitation === "prime" ? 220 : 380;
  const onTheWay = (label) => (invitation === "prime" ? [{ label, ms, B: master("prime", PRIME_ON_THE_WAY) }] : []);
  return {
    id: `book-direct-cuts-${invitation}`,
    section: "book",
    phrase: {
      name: `Direct cuts at the ${invitation} invitation`,
      source: BOOK,
      event: `Leszák Károly, Kardvívás (1906), §21, ${pages}`,
      note,
      camera: 0,
      steps: [
        { label: `A in tierce position, B in ${invitation} position, a lunge apart`, hold: 500, A: pupil(), B: master(invitation) },
        ...onTheWay("B takes the hand out in front"),
        { label: "B gives the invitation: the point goes outside the line", ms, hold: 400, B: master(invitation, INVITATIONS[invitation]) },
        ...cuts.flatMap(directCut),
        ...onTheWay("B takes the hand back"),
        { label: `B is back in ${invitation} position`, ms, hold: 400, B: master(invitation) },
      ],
    },
  };
};

// A phrase is a list of steps. Each step moves into its poses over `ms`, then
// holds them for `hold`; a fencer a step leaves out keeps the previous spec. A
// step with no hold is passed through: the body runs on through it without
// stopping, as a lunge in flight runs on into the landing.
//
// A sword arm lies in a plane of its own, about 12 cm to one side of the line
// between the fencers, so two blades that cross in the side view can still pass
// each other in depth.
//
// The page keeps what it teaches in two sections, one tab each, and each section
// has its own base postures (see bases.js) and its own scenes. Live knowledge is
// what was learned in person and practised; Book knowledge is what a book teaches,
// taken from its text. The Creator, the third tab, belongs to neither.
export const SECTIONS = [
  { id: "live", name: "Live knowledge" },
  { id: "book", name: "Book knowledge" },
];

// These are the scenes the practice library starts with, each in a `section` of
// the page. Live knowledge has what was learned live: the drills from the classes,
// each saying which class, as a scene may with a `source`, the kind of learning it
// comes from, an `event`, where it was noted, and a `reference` link. Book knowledge
// has the pair exercises made from the book, each saying which section and pages.
// The page opens on the first.
export const PRESETS = [
  {
    id: "class-light-cut-top-of-glove",
    section: "live",
    phrase: {
      name: "Light cut on the blade, riposte to the top of the glove",
      source: LIVE,
      event: NOV_CLASS,
      note: "Recorded in the Creator, step by step, as a corrected version of this drill, and the opening of the other two as well. Both in guard: B holds his blade out level toward A, then lowers the point and the hand. A brings his blade down from upright to level and reaches out. B lowers his elbow. The riposte to the top of the glove is still to be recorded.",
      camera: 0,
      steps: correctedCut(),
    },
  },
  {
    id: "class-light-cut-side-of-glove",
    section: "live",
    phrase: {
      name: "Light cut on the blade, riposte to the side of the glove",
      source: LIVE,
      event: NOV_CLASS,
      note: "Opens as the first drill does: B holds his blade out level and lowers the point and the hand, A brings his blade down from upright to level and reaches out, and B lowers his elbow. Then A raises the point, so the bell covers the top of the hand and the outside of the glove is open. B goes round to the outside of A's hand and cuts in, level, onto the outside of the glove. Both recover to where they began. The hand close-up looks from that side.",
      camera: 0,
      steps: [
        ...correctedCut(),
        pointUp(),
        ...roundOutside(),
        { label: "B brings the blade down outside the hand", ms: 110, B: downOutside() },
        { label: "B cuts in onto the outside of A's glove", ms: 130, hold: 700, ease: "snap", B: olderTo("extend", { lean: 6, turn: 76, arm: -22, fore: 2, blade: -3, yaw: 24, hand: -90 }) },
        { label: "B drops the blade under the hand", ms: 120, B: olderTo("extend", { lean: 4, turn: 70, arm: -40, fore: -12, blade: -4, yaw: 30, hand: -90 }) },
        { label: "B brings it back under the arm", ms: 140, B: olderTo("extend", { lean: 3, turn: 64, arm: -44, fore: -8, blade: -2, yaw: 4, hand: -90 }) },
        ...bothRecover(),
      ],
    },
  },
  {
    id: "class-light-cut-tierce-hungarian-cut",
    section: "live",
    phrase: {
      name: "Light cut on the blade, tierce, Hungarian cut under the glove",
      source: LIVE,
      event: NOV_CLASS,
      note: "As the cut to the side of the glove, but as B comes round to the outside, A turns the guard out over it, the hand where it was: tierce. B goes on under the hand and cuts up into the underside of the glove: the Hungarian cut. Then he draws the blade out from under, and both recover.",
      camera: 0,
      steps: [
        ...correctedCut(),
        pointUp(),
        ...roundOutside(),
        { label: "A turns the guard out to cover: tierce", ms: 110, A: extendTo(0, { arm: -15, fore: 5, blade: 75, yaw: -5, hand: -90 }), B: downOutside() },
        { label: "B goes under the hand", ms: 110, B: olderTo("extend", { lean: 8, turn: 70, arm: -32, fore: -14, blade: -2, yaw: 38, hand: -135 }) },
        { label: "Hungarian cut under A's glove", ms: 140, hold: 700, ease: "snap", B: olderTo("extend", { lean: 8, turn: 63, arm: -20, fore: -20, blade: 6, yaw: 19, hand: -135 }) },
        { label: "B draws the blade out from under", ms: 160, B: olderTo("extend", { lean: 6, turn: 62, arm: -25, fore: -15, blade: -20, yaw: 2, hand: -90 }) },
        ...bothRecover(),
      ],
    },
  },
  {
    id: "class-internal-moulinet-head-cut",
    section: "live",
    phrase: {
      name: "Internal moulinet, the hand pushed forward to finish the cut on the head",
      source: LIVE,
      event: DEC_CLASS,
      note: "One fencer alone. The circular cut on the inside: the point drops forward, the blade goes down inside the arm, across in front of the body and up inside the hand, and comes over the top. When the circle is complete, the hand pushes forward to finish the cut on the head. The master's note: every circular move is made from the elbow and in front of the body, so through the circle the upper arm stays as the guard holds it and the hand stays in front of the chest; only the push at the end moves the upper arm.",
      camera: 145,
      solo: true,
      steps: [
        { label: "En garde", hold: 500, A: inGuard(90) },
        { label: "The point drops forward", ms: 160, A: circleA({ fore: 10, blade: -40, yaw: 20 }) },
        { label: "Down inside the arm", ms: 140, A: circleA({ fore: -8, blade: -105, yaw: 62 }) },
        { label: "Across in front of the body", ms: 140, A: circleA({ fore: 8, blade: -172, yaw: 82 }) },
        { label: "Up inside the hand", ms: 140, A: circleA({ fore: 36, blade: 125, yaw: 70 }) },
        { label: "Over the top: the circle is complete", ms: 140, A: circleA({ fore: 40, blade: 95, yaw: 20 }) },
        { label: "The hand pushes forward: the cut lands on the head", ms: 170, hold: 450, ease: "snap", A: { pose: "extend", x: 90, adj: { blade: 10 } } },
        { label: "Back to guard", ms: 350, hold: 400, A: inGuard(90) },
      ],
    },
  },
  {
    id: "class-palm-in-cut-to-glove",
    section: "live",
    phrase: {
      name: "Palm turned in, level cut to the outside of the glove",
      source: LIVE,
      event: DEC_CLASS,
      note: "Both in guard. A turns the palm in, as for a parry on his inside, so that the outside of his glove is open. B takes his blade down and out in front of A's, and cuts in, level, onto the outside of the glove with the edge. Then both are back in guard.",
      camera: 0,
      steps: [...palmInCut(), backInGuard(420)],
    },
  },
  {
    id: "class-palm-in-cut-again",
    section: "live",
    phrase: {
      name: "Palm turned in, cut to the glove, arm drawn back, cut again",
      source: LIVE,
      event: DEC_CLASS,
      note: "As the level cut to the glove; then A takes the arm back to the body, the palm still turned in, and B lunges and cuts in again, level, onto the outside of the glove. Both recover to guard.",
      camera: 0,
      steps: [...palmInCut(), ...cutAgain(), backInGuard(500)],
    },
  },
  {
    id: "class-palm-in-quinte-circular-cut",
    section: "live",
    phrase: {
      name: "Palm turned in, two cuts to the glove, step back to quinte, circular cut to the arm",
      source: LIVE,
      event: DEC_CLASS,
      note: "As the two cuts to the glove; then A steps back and pushes the arm up, the forearm upright and the blade as for quinte, which opens the arm. B, still in the lunge, makes a circular cut on it: from the elbow and in front of his body, as every circular move is, and when the circle is complete the hand pushes forward, so that the edge lands on the outside of A's raised forearm. Then B moves back to guard, and A comes forward to where he began.",
      camera: 0,
      steps: [
        ...palmInCut(),
        ...cutAgain(),
        { label: "A steps back", ms: 200, A: inGuard(STEP_BACK, { ...DRAWN_BACK, footF: POSES.guard.footF - STEP_BACK }) },
        { label: "A's front foot follows; he pushes the arm up, the blade as for quinte", ms: 260, hold: 200, A: inGuard(STEP_BACK, { arm: 5, fore: 92, blade: 10, yaw: 65, hand: -180 }) },
        { label: "B's point drops forward", ms: 160, B: circleB({ fore: 5, blade: -40, yaw: 30 }) },
        { label: "Down inside B's arm", ms: 140, B: circleB({ fore: -10, blade: -105, yaw: 62 }) },
        { label: "Across in front of his body", ms: 140, B: circleB({ fore: 6, blade: -172, yaw: 82 }) },
        { label: "Up inside the hand", ms: 140, B: circleB({ fore: 34, blade: 125, yaw: 70 }) },
        { label: "B's hand pushes forward, the blade round outside A's arm", ms: 160, B: armCut(OUT) },
        { label: "B cuts in onto the outside of A's raised forearm", ms: 120, hold: 500, ease: "snap", B: armCut(ON_ARM) },
        { label: "B's blade comes off", ms: 140, B: armCut(OUT) },
        { label: "B moves back to guard; A's front foot comes forward", ms: 500, A: inGuard(STEP_BACK, { footF: POSES.guard.footF - STEP_BACK }), B: inGuard(B_AT) },
        { label: "Both in guard where they began", ms: 220, hold: 500, A: inGuard(0) },
      ],
    },
  },
  atInvitation(
    "tierce",
    "p. 23",
    [["side"], ["head"], ["innerFace"], ["chest", 18], ["belly"]],
    "A is the pupil and B the master. B holds the sabre as in tierce position but with the point out to the side, outside the line: the invitation. A makes the book's five cuts at it in turn, each the short way (the “straight cut”): the arm bends a little, the point leaves the line by a small arc, and the cut goes straight into the opening with the lunge. On “Position!” A is back in tierce position. The book photographs the cut to the chest. It lets the pupil start from any sabre position, and make the cut with a circular swing as well; here A always starts from tierce. How far the arm bends, and the timing, are this page's choice.",
  ),
  atInvitation(
    "seconde",
    "pp. 23–24",
    [["armAbove"], ["outerFace"], ["head", 19], ["chest"]],
    "A is the pupil and B the master. B holds the sabre as in seconde position but with the point out to the side, outside the line, and the arm further out, as in the book's photograph: everything above the arm is open. A makes the book's four cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The cut to the arm comes from above, and the arm is near, so the lunge is a short one; that is this page's choice, and so is the timing. The book photographs the cut to the head.",
  ),
  atInvitation(
    "prime",
    "p. 24",
    [["side"], ["armBelow"], ["outerFace"], ["innerFace", 20]],
    "A is the pupil and B the master. B holds the sabre as in prime position, the point hanging and out to the side, outside the line, with the arm out in front as in the book's photograph: the outside is open, and the face over the hand. A makes the book's four cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The cut to the arm comes from below, and the arm is near, so the lunge is a short one; that is this page's choice, and so is the timing. The book photographs the cut to the inner face.",
  ),
  atInvitation(
    "quarte",
    "p. 25",
    [["armOutside"], ["outerFace", 21], ["head"]],
    "A is the pupil and B the master. B holds the sabre as in quarte position, the point further to the side, outside the line: the outside is open, and the head. A makes the book's three cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The book says only “arm” for the first, not on which side; here it lands on the outside, which quarte leaves open. The timing is this page's choice too. The book photographs the cut to the outer face.",
  ),
  atInvitation(
    "quinte",
    "pp. 25–26",
    [["side", 22], ["belly", 23], ["chest"], ["innerFace"]],
    "A is the pupil and B the master. B holds the sabre as in quinte position, with the hand further forward, as in the book's photographs, and the point outside the line: everything below the arm is open. A makes the book's four cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The book photographs the first two, to the side and to the belly. In the commands it gives for these exercises, a step forward comes before the cut (“Forward and belly cut – one!”); here the two already stand a lunge apart. The timing is this page's choice.",
  ),
];

// The hand positions the books name, by how far the hand is turned (see `hand`
// above), so the slider can say which one it is on.
export const HAND_POSITIONS = { "-180": "1st", "-135": "1/2", "-90": "2nd", "-45": "2/3", 0: "3rd", 45: "3/4", 90: "4th" };

// The sliders under "Adjust this moment", in order. `x` is where the fencer
// stands on the piste; every other key overrides a value of the pose. A slider
// moves in steps of `step`, or of one, and says the name in `names` of a value
// that has one. The labels say where a joint turns in terms of the fencer, not of
// the camera: the camera is on the side of the piste the chest turns to in the
// postures, and on the other side in the scenes.
export const JOINTS = [
  { key: "x", label: "Position on the piste", min: -70, max: 340, unit: " cm" },
  { key: "footF", label: "Front foot reach", min: 10, max: 135, unit: " cm" },
  { key: "liftF", label: "Front foot lift", min: 0, max: 30, unit: " cm" },
  { key: "hipX", label: "Hips forward", min: 5, max: 90, unit: " cm" },
  { key: "hipY", label: "Hip height", min: 48, max: 98, unit: " cm" },
  { key: "toeBack", label: "Back foot turned back", min: 0, max: 45, unit: "°" },
  { key: "kneeOut", label: "Back knee turned out", min: 0, max: 90, unit: "°" },
  { key: "lean", label: "Torso lean", min: -25, max: 35, unit: "°" },
  { key: "turn", label: "Shoulder turn from square", min: 0, max: 90, unit: "°" },
  { key: "arm", label: "Upper arm", min: -120, max: 120, unit: "°" },
  { key: "fore", label: "Forearm", min: -100, max: 130, unit: "°" },
  { key: "armYaw", label: "Upper arm across the chest", min: -90, max: 90, unit: "°" },
  { key: "foreYaw", label: "Forearm across the chest", min: -90, max: 90, unit: "°" },
  { key: "blade", label: "Blade angle", min: -180, max: 180, unit: "°" },
  { key: "yaw", label: "Blade across the body", min: -85, max: 85, unit: "°" },
  { key: "hand", label: "Hand position", min: -180, max: 90, step: 15, unit: "°", names: HAND_POSITIONS },
  { key: "rArm", label: "Rear upper arm", min: -180, max: 180, unit: "°" },
  { key: "rFore", label: "Rear forearm", min: -180, max: 180, unit: "°" },
];
