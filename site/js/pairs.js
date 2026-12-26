// The pair exercises of Leszák Károly's Kardvívás (1906) in which the blades do not meet, as scenes for the practice library:
// the simple thrust (§20) and the direct cuts (§21), from the translation in sources/kardvivas-1906. A is the pupil and B the
// master. Here too is what they share with the binds and the attacks made from them (binds.js): where the two stand, where
// each cut lands and how the blade comes off it again.
//
// The numbers are poses as library.js has them. The book says what is done and not how long it takes; the times are this
// page's own.

import { LANDING } from "./aircuts.js";
import { BOOK, FOOT, INVITATIONS, LUNGE, PRIME_ON_THE_WAY, STANCE, inTheBook } from "./movements.js";

// The master stands a lunge away from the pupil.
export const MASTER_AT = 300;
const SHORT_LUNGE = { hipX: 60, hipY: 67, footF: 106 };
// The arm goes out first: the hips follow it forward, and the front foot has not left yet.
export const REACHING = { hipX: 50, hipY: 73, footF: STANCE };
/** The arm and the sabre: the upper arm, the forearm and the blade, each up and across, and how the hand is turned. */
export const sabre = (arm, armYaw, fore, foreYaw, blade, yaw, hand) => ({ arm, armYaw, fore, foreYaw, blade, yaw, hand });
// The two stand so near that their blades overlap for most of their length. With the points as far in across the line as the
// book's photographs of one fencer alone have them (Figs. 7 and 8), the one blade would go through the other or into its
// basket, so in a pair each holds the point more to the side of the hand. The arm and all else is the position's.
export const FACING = { tierce: { yaw: 8 }, seconde: { yaw: 4 } };
/** A fencer at `x` in a sabre position, as one of a pair holds it, with `adj` over it. */
export const inPair = (position, x, adj) => {
  const held = { ...FACING[position], ...adj };
  return Object.keys(held).length ? { pose: position, x, adj: held } : { pose: position, x };
};
export const pupil = (adj, x = 0) => inPair("tierce", x, adj && { yaw: 0, ...adj });
export const master = (position, adj, x = MASTER_AT) => inPair(position, x, adj);
/** What the master does for the length of a scene: gives an invitation, `steps` happen, and the master takes it back. */
const during = (invitation, x, first, steps) => {
  // How long the move into the invitation and back out of it takes, and the step it goes through where it has one.
  const ms = invitation === "prime" ? 220 : 380;
  const onTheWay = (label) => (invitation === "prime" ? [{ label, ms, B: master("prime", PRIME_ON_THE_WAY, x) }] : []);
  return [
    { label: first, hold: 500, A: pupil(), B: master(invitation, null, x) },
    ...onTheWay("B takes the hand out in front"),
    { label: "B gives the invitation: the point goes outside the line", ms, hold: 400, B: master(invitation, INVITATIONS[invitation], x) },
    ...steps,
    ...onTheWay("B takes the hand back"),
    { label: `B is back in ${invitation} position`, ms, hold: 400, B: master(invitation, null, x) },
  ];
};
const SLOWED = "At ½× and ¼× it is slowed further, so that each step can be read.";
/** A scene for two from the book, under the heading of its kind. */
export const pair = (group, id, name, event, note, steps) => ({
  id,
  section: "leszak",
  group: `Pair exercises: ${group}`,
  readable: true,
  phrase: { name, source: BOOK, event, note: `${note} ${SLOWED}`, camera: 0, steps },
});

// ---------- The simple thrust, §20 ----------
//
// The book's three movements, from tierce position at each of the five invitations: the sabre into the second attitude and
// with the arm out into the line, the body forward as far as it keeps its balance, and the lunge. The arm and the blade out
// in front reach further than the same blade in a cut, which lands with the part below the point, so the two stand a little
// further apart. `line` and `leaning` are the sabre in the first two movements, already aimed at where the point arrives, and
// `off` how the blade is as the lunge draws it back out.
//
// The book gives each invitation a side to thrust on and does not say what it is measured from; here it is the side of the
// master's arm, as the page says beside the table.
const THRUST_AT = MASTER_AT + 14;
const THRUSTS = {
  tierce: { side: "inside", line: sabre(-2, -1, 3, -5, -4, 2, -90), leaning: sabre(0, 2, -2, 2, -2, -3, -90), point: { ...LUNGE, hipX: 83.2, lean: 11, turn: 60, ...sabre(2, -2, 3, -3, 8, 1, -90) }, off: [6, -8, { arm: 3, armYaw: -4, foreYaw: -6 }] },
  seconde: { side: "above", line: sabre(-1, 2, 4, -1, -2, 5, -90), leaning: sabre(-1, -1, 4, -3, 2, 6, -90), point: { ...LUNGE, hipX: 83.7, lean: 12, turn: 66, ...sabre(22, 0, 25, 4, 4, 2, -90) }, off: [-7, -12] },
  prime: { side: "below", line: sabre(-2, 2, 3, 4, -11, 9, -90), leaning: sabre(1, 3, -1, 1, -12, 10, -90), point: { ...LUNGE, hipX: 82.2, lean: 8, turn: 60, ...sabre(6, 11, 10, 8, -9, 6, -90) }, off: [-11, 15] },
  quarte: { side: "outside", line: sabre(2, -2, 2, -2, -10, 9, -90), leaning: sabre(2, -1, -5, 1, -6, 5, -90), point: { ...LUNGE, hipX: 81, lean: 9, turn: 57, ...sabre(14, 4, 6, -1, -7, 12, -90) }, off: [-1, -3, { arm: 13, armYaw: 13, foreYaw: -5 }] },
  quinte: { side: "below", line: sabre(-4, 1, 3, 2, -12, -1, -90), leaning: sabre(-1, 0, -1, 4, -13, -4, -90), point: { ...LUNGE, hipX: 83.1, lean: 8, turn: 63, ...sabre(1, 4, 4, 2, -7, -5, -90) }, off: [6, -2] },
};
const LEANING = { hipX: 52, hipY: 74, lean: 15, turn: 62 };
/** The sabre a little up and to the side of where an attack lands, the arm as it is there but for `held`. */
export const beside = (land, [up, aside, held]) => ({ ...land, blade: land.blade + up, yaw: land.yaw + aside, ...held });
/** The thrust from wherever the sabre is, the pupil at `x`; `first` is the command it answers. */
const thrust = (invitation, x = 0, first = "") => {
  const { side, line, leaning, point, off } = THRUSTS[invitation];
  return [
    { label: `${first}The sabre into the 2nd attitude, the arm out, the point into the line`, ms: 420, hold: 250, A: pupil(line, x) },
    { label: "The upper body leans forward, and the weight with it", ms: 300, hold: 200, A: pupil({ ...LEANING, ...leaning }, x) },
    { label: `A lunges: thrust ${side}`, ms: 260, hold: 600, A: pupil(point, x) },
    { label: "The front leg pushes off, and the point comes back", ms: 200, A: pupil({ ...beside(point, off), hipX: 70, hipY: 61, footF: 122 }, x) },
  ];
};
const simpleThrust = (invitation, note) =>
  pair("simple thrusts", `book-simple-thrust-${invitation}`, `Simple thrust at the ${invitation} invitation`, inTheBook(20, "pp. 21–22"), note, during(invitation, THRUST_AT, `A in tierce position, B in ${invitation} position, a lunge apart`, [
    ...thrust(invitation),
    { label: "“Position!” A is back in tierce position", ms: 380, hold: 250, A: pupil() },
  ]));

// The book's commands for the thrust joined to a step, one after another at the tierce invitation. The pupil steps a
// foot-length; the master stands so that the lunge reaches after it, and gives ground or follows where that would not be so.
// The step forward and the step back of §14, `held` the position the sabre is in or goes into: the front foot goes first
// forward and the back foot first back. `other` is where the master steps to at the same time, the other way about.
const invites = (x, adj) => master("tierce", { ...INVITATIONS.tierce, ...adj }, x);
const stepsForward = (x, held, command, from, to) => [
  { label: `${command} The front foot goes forward`, ms: 260, A: inPair(held, x, { hipX: 46, footF: STANCE + 18, liftF: 5 }), ...(to !== from && { B: invites(to, { hipX: 53, footF: STANCE + FOOT }) }) },
  { label: "It comes down a foot-length on, and the back foot follows", ms: 320, hold: 200, A: inPair(held, x + FOOT), ...(to !== from && { B: invites(to) }) },
];
const stepsBack = (x, held, command, from, to) => [
  { label: `${command} The back foot goes a foot-length back`, ms: 280, A: inPair(held, x - FOOT, { hipX: 53, footF: STANCE + FOOT }), ...(to !== from && { B: invites(from, { hipX: 46, footF: STANCE + 18, liftF: 5 }) }) },
  { label: "The front foot comes back after it", ms: 300, hold: 200, A: inPair(held, x - FOOT), ...(to !== from && { B: invites(to) }) },
];
const byPrime = (x, label) => ({ label, ms: 260, A: inPair("prime", x, PRIME_ON_THE_WAY) });
const inThe = (position, x, command) => ({ label: `“${command}” A is in ${position} position`, ms: 420, hold: 400, A: inPair(position, x) });
// Between them they go two foot-lengths up the piste, so the pupil starts further back than in the other scenes: the
// Creator's position slider ends at 340.
const FURTHER_BACK = 30;
const movedBack = (steps, by) => steps.map(({ A, B, ...step }) => ({ ...step, ...(A && { A: { ...A, x: A.x - by } }), ...(B && { B: { ...B, x: B.x - by } }) }));
const thrustsOnCommand = () => {
  const [near, mid, far] = [THRUST_AT, THRUST_AT + FOOT, THRUST_AT + 2 * FOOT];
  return [
    { label: "A in tierce position, a foot-length out of lunging distance", hold: 500, A: pupil(), B: master("tierce", null, mid) },
    { label: "B gives the invitation: the point goes outside the line", ms: 380, hold: 400, B: invites(mid) },
    ...stepsForward(0, "tierce", "“Forward and thrust!”", mid, mid),
    ...thrust("tierce", FOOT),
    inThe("tierce", FOOT, "Position!"),
    ...stepsForward(FOOT, "tierce", "“Forward and thrust!”", mid, far),
    ...thrust("tierce", 2 * FOOT),
    inThe("quinte", 2 * FOOT, "Quinte position!"),
    ...stepsBack(2 * FOOT, "quinte", "“Back and thrust!”", far, mid),
    ...thrust("tierce", FOOT),
    byPrime(FOOT, "“Prime position!” The hand comes back in front, the point hanging"),
    inThe("prime", FOOT, "Prime position!"),
    byPrime(FOOT, "“Seconde, back and thrust!” The hand goes out in front"),
    ...stepsBack(FOOT, "seconde", "The sabre goes into seconde.", mid, near),
    ...thrust("tierce", 0),
    inThe("tierce", 0, "Tierce position!"),
    ...stepsForward(0, "quinte", "“Quinte, forward and thrust!”", near, mid),
    ...thrust("tierce", FOOT),
    inThe("tierce", FOOT, "Position!"),
    { label: "A steps back again", ms: 420, hold: 100, A: pupil() },
    { label: "B is back in tierce position", ms: 380, hold: 400, B: master("tierce", null, mid) },
  ];
};

// ---------- The direct cuts, §21 ----------
//
// The book's table gives an invitation to the master and a row of cuts to the pupil, and each scene here is one row, with its
// cuts in the order the book lists them.
//
// An invitation is the sabre position of the same name with the point outside the line (§19), so it is set over the
// position's pose, as movements.js has it.
//
// The pupil starts in tierce position, at the distance from which the lunge reaches, and makes each cut the short way, the
// book's "straight cut": the arm bends a little and the point goes a little out of the line, away from the side it will
// cut from; the arm goes out, and the body after it; and the lunge lands the cut. "Position!" brings the pupil back to
// tierce. `bend` is the first of these, `cut` the last, and `from` how far the blade is off it, up and to the side, as the
// arm goes out. A cut that lands from the outside is taken off the way it came (`off`), or the blade would drag through the
// body on the way back; from under an arm the pupil draws back low first (`low`).
//
// The six cuts to the body and the head land as the air cuts do (LANDING in aircuts.js, which says how the hand is for each).
// The arm is a target the book names without saying how the hand is: from above the edge is down and out, from below up and
// out, and at quarte, where the book gives no side, the cut lands on the outside. The arm below and the arm above are nearer than the body, so the lunge for them is a short one.
//
// The master's body stands the same at every invitation, so each cut is the same wherever it is made. Every one lands
// edge first on what it is named for, and no blade goes through an arm, a body or the other blade on the way there or back.
export const DIRECT_CUTS = {
  head: {
    at: "the head",
    bend: { arm: -46, fore: 16, blade: 50, hand: 0 },
    from: [26, 0],
    cut: LANDING.head,
  },
  outerFace: {
    at: "the outer face",
    bend: { arm: -46, fore: 16, blade: 38, yaw: 14, hand: -30 },
    from: [6, 16],
    cut: LANDING.outerFace,
    off: [6, 16],
  },
  innerFace: {
    at: "the inner face",
    bend: { arm: -40, fore: 5, blade: 23, yaw: -4, hand: 15 },
    from: [-10, -6],
    cut: LANDING.innerFace,
    off: [2, -9],
  },
  chest: {
    at: "the chest",
    bend: { arm: -46, fore: 14, blade: 32, yaw: -14, hand: 15 },
    from: [10, -14],
    cut: LANDING.chest,
  },
  belly: {
    at: "the belly",
    bend: { arm: -46, fore: 16, blade: 30, yaw: -14, hand: 30 },
    from: [8, -14],
    cut: LANDING.belly,
    off: [4, -12],
  },
  side: {
    at: "the side",
    bend: { arm: -46, armYaw: -3, fore: 3, foreYaw: 6, blade: 8, yaw: -10, hand: -45 },
    from: [-26, 5],
    cut: LANDING.side,
    low: { hipX: 43, hipY: 76, footF: 90, lean: 0, turn: 64, arm: -77, armYaw: -3, fore: -11, foreYaw: 5, blade: 1, yaw: 9, hand: -45 },
  },
  armAbove: {
    at: "the arm, from above",
    bend: { arm: -46, fore: 16, blade: 50, yaw: 6, hand: -15 },
    from: [22, 0],
    cut: { ...SHORT_LUNGE, lean: 14, turn: 69, arm: 11, armYaw: -3, fore: 12, foreYaw: 3, blade: 7, yaw: 12, hand: -15 },
  },
  armBelow: {
    at: "the arm, from below",
    bend: { arm: -62, fore: 17, blade: 24, yaw: 12, hand: -30 },
    from: [-4, 15],
    cut: { ...SHORT_LUNGE, lean: 9, turn: 71, arm: -7, armYaw: 6, fore: -18, foreYaw: 4, blade: 19, yaw: 13, hand: -120 },
    off: [0, 15],
  },
  armOutside: {
    at: "the arm, on the outside",
    bend: { arm: -46, fore: 16, blade: 30, yaw: 14, hand: -30 },
    from: [4, 16],
    cut: { ...LUNGE, lean: 11, turn: 65, arm: -8, armYaw: 4, fore: -5, foreYaw: 3, blade: 2, yaw: 21, hand: -90 },
    off: [4, 16],
  },
};
/** From a cut back into tierce position on “Position!”: the blade off the way it came, by a pose, and low under the arm. */
export const comeBack = ({ cut, off, low, by }) => [
  ...(off ? [{ label: "A takes the blade off", ms: 130, A: pupil(beside(cut, off)) }] : []),
  ...(by ? [{ label: "A leads the blade out past B's arm", ms: 240, A: pupil(by) }] : []),
  ...(low ? [{ label: "A draws back low, under the arm", ms: 240, A: pupil(low) }] : []),
  { label: "“Position!” A is back in tierce position", ms: low || by ? 330 : 450, hold: 250, A: pupil() },
];
// One cut of a row, `[name, figure]` with the number of the book's photograph of it, if it has one.
const directCut = ([name, figure]) => {
  const { at, bend, from, cut } = DIRECT_CUTS[name];
  return [
    { label: "A bends the arm a little", ms: 180, A: pupil(bend) },
    { label: `The arm goes out toward ${at}`, ms: 170, A: pupil({ ...beside(cut, from), ...REACHING, lean: Math.round(cut.lean / 2) }) },
    { label: `A lunges: cut to ${at}${figure ? ` (the book's Fig. ${figure})` : ""}`, ms: 200, hold: 600, ease: "snap", A: pupil(cut) },
    ...comeBack(DIRECT_CUTS[name]),
  ];
};
const directCuts = (invitation, pages, cuts, note) =>
  pair("direct cuts", `book-direct-cuts-${invitation}`, `Direct cuts at the ${invitation} invitation`, inTheBook(21, pages), note, during(invitation, MASTER_AT, `A in tierce position, B in ${invitation} position, a lunge apart`, cuts.flatMap(directCut)));

/** The exercises without a touch of the blades, in the book's order: the simple thrusts, and then the direct cuts. */
export const PAIR_EXERCISES = [
  simpleThrust(
    "tierce",
    "A is the pupil and B the master. The simple thrust in the book's three movements: the sabre goes into the second attitude, the edge outward, and with the arm stretched out into the line, the fist as high as the shoulder and the point aimed between B's armpit and hip; the upper body leans forward, and the weight with it, as far as it keeps its balance; and the lunge takes the point in. B gives the tierce invitation, and the thrust goes in on the inside of B's arm. The book says that nothing else gets a beginner used to a long lunge. The timing is this page's choice.",
  ),
  simpleThrust(
    "seconde",
    "A is the pupil and B the master. The simple thrust in the book's three movements: the sabre into the line with the arm out, the body forward, and the lunge. B gives the seconde invitation, the arm low, and the thrust goes in above it. The book does not say what “above” is measured from; the opponent's arm is this page's reading. The timing is this page's choice.",
  ),
  simpleThrust(
    "prime",
    "A is the pupil and B the master. The simple thrust in the book's three movements: the sabre into the line with the arm out, the body forward, and the lunge. B gives the prime invitation, the hand high and the point hanging, and the thrust goes in below the arm. The book does not say what “below” is measured from; the opponent's arm is this page's reading. The timing is this page's choice.",
  ),
  simpleThrust(
    "quarte",
    "A is the pupil and B the master. The simple thrust in the book's three movements: the sabre into the line with the arm out, the body forward, and the lunge. B gives the quarte invitation, the sabre across the body, and the thrust goes in on the outside of the arm. The book does not say what “outside” is measured from; the opponent's arm is this page's reading. The timing is this page's choice.",
  ),
  simpleThrust(
    "quinte",
    "A is the pupil and B the master. The simple thrust in the book's three movements: the sabre into the line with the arm out, the body forward, and the lunge. B gives the quinte invitation, the sabre up over the head, and the thrust goes in below the arm. The book does not say what “below” is measured from; the opponent's arm is this page's reading. The timing is this page's choice.",
  ),
  pair(
    "simple thrusts",
    "book-simple-thrust-commands",
    "Simple thrusts with a step, on the book's five commands",
    inTheBook(20, "p. 22"),
    "A is the pupil and B the master, who gives the tierce invitation all the while. The book's five commands one after another: twice forward and thrust, back and thrust, and then from seconde with a step back and from quinte with a step forward. After each the pupil comes back into the position that the next word of command names; “Position!” always means tierce. B gives ground or follows, so that the lunge reaches every time. The book gives the commands without saying at which invitation, or what the master does; those and the timing are this page's choice.",
    movedBack(thrustsOnCommand(), FURTHER_BACK),
  ),
  directCuts(
    "tierce",
    "p. 23",
    [["side"], ["head"], ["innerFace"], ["chest", 18], ["belly"]],
    "A is the pupil and B the master. B holds the sabre as in tierce position but with the point out to the side, outside the line: the invitation. A makes the book's five cuts at it in turn, each the short way (the “straight cut”): the arm bends a little, the point leaves the line by a small arc, and the cut goes straight into the opening with the lunge. On “Position!” A is back in tierce position. The book photographs the cut to the chest. It lets the pupil start from any sabre position, and make the cut with a circular swing as well; here A always starts from tierce. How far the arm bends, and the timing, are this page's choice.",
  ),
  directCuts(
    "seconde",
    "pp. 23–24",
    [["armAbove"], ["outerFace"], ["head", 19], ["chest"]],
    "A is the pupil and B the master. B holds the sabre as in seconde position but with the point out to the side, outside the line, and the arm further out, as in the book's photograph: everything above the arm is open. A makes the book's four cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The cut to the arm comes from above, and the arm is near, so the lunge is a short one; that is this page's choice, and so is the timing. The book photographs the cut to the head.",
  ),
  directCuts(
    "prime",
    "p. 24",
    [["side"], ["armBelow"], ["outerFace"], ["innerFace", 20]],
    "A is the pupil and B the master. B holds the sabre as in prime position, the point hanging and out to the side, outside the line, with the arm out in front as in the book's photograph: the outside is open, and the face over the hand. A makes the book's four cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The cut to the arm comes from below, and the arm is near, so the lunge is a short one; that is this page's choice, and so is the timing. The book photographs the cut to the inner face.",
  ),
  directCuts(
    "quarte",
    "p. 25",
    [["armOutside"], ["outerFace", 21], ["head"]],
    "A is the pupil and B the master. B holds the sabre as in quarte position, the point further to the side, outside the line: the outside is open, and the head. A makes the book's three cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The book says only “arm” for the first, not on which side; here it lands on the outside, which quarte leaves open. The timing is this page's choice too. The book photographs the cut to the outer face.",
  ),
  directCuts(
    "quinte",
    "pp. 25–26",
    [["side", 22], ["belly", 23], ["chest"], ["innerFace"]],
    "A is the pupil and B the master. B holds the sabre as in quinte position, with the hand further forward, as in the book's photographs, and the point outside the line: everything below the arm is open. A makes the book's four cuts at it in turn, each the short way and with the lunge, and is back in tierce position on “Position!”. The book photographs the first two, to the side and to the belly. In the commands it gives for these exercises, a step forward comes before the cut (“Forward and belly cut – one!”); here the two already stand a lunge apart. The timing is this page's choice.",
  ),
];
