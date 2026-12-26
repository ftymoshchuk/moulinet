// The bind of Leszák Károly's Kardvívás (1906), and the attacks the pupil makes from the master's bind, as scenes for the
// practice library: §§22 to 26 of the translation in sources/kardvivas-1906. A is the pupil and B the master.
//
// The book says what is done, from which bind and to which target; the ways of the sabre in between, and the times, are this
// page's own. They are found so that the strong of the one blade meets the weak of the other and pushes it, and so that after
// that no blade goes through a blade, a basket, an arm or a body: tests/binds.test.js and tests/bindcuts.test.js hold them to it.

import { CIRCULAR, SHORT, givingWith } from "./aircuts.js";
import { FOOT, INVITATIONS, LUNGE, STANCE, inTheBook } from "./movements.js";
import { DIRECT_CUTS, MASTER_AT, REACHING, beside, comeBack, master, pair, pupil, sabre } from "./pairs.js";

// ---------- The bind, §22 ----------
//
// In a bind the one who makes it pushes the other's sabre, held in the line, out of the line, and arrives in an invitation:
// that is why the five binds end in the poses of the five invitations. The strong of the blade works on the weak.
//
// `inLine` is the sabre held in the line, which is what there is to bind; `lays` the binder's sabre as it meets it, `pushes`
// on the way, and `gives` and `bound` the other's as it is pushed half way and all the way out. To push a sabre out to one side
// the binder has to come to it from the other: `from` is the position that starts it on that side. The book tells the ways
// to a bind in §27, which is not translated yet, so which position each one starts from here is this page's choice.
// To quarte the sabre is pushed across the binder's body, and the one who is bound leans in a little to be within reach.
const BINDS = {
  tierce: {
    from: "quarte",
    inLine: sabre(-36, -12, 18, 6, -5, 5, -90),
    lays: sabre(-71, 6, 16, 35, 44, -18, 30),
    pushes: sabre(-44, 6, 11, 13, 41, -19, 15),
    gives: sabre(-36, -18, 18, 14, 6, 22, -90),
    bound: sabre(-42, -27, 14, 26, 15, 34, -90),
    leaves: sabre(-63, 0, 2, 22, -1, 9, 15),
  },
  seconde: {
    from: "quarte",
    inLine: sabre(-36, -12, 18, 6, -5, 5, -90),
    lays: sabre(-53, -3, 5, 44, 31, -4, -15),
    pushes: sabre(-44, -10, 9, 15, 4, -6, -75),
    gives: sabre(-29, -21, 9, 15, -9, 24, -150),
    bound: sabre(-35, -27, 19, 17, -6.5, 30, -90),
    leaves: sabre(-63, 0, 6, 22, -4, 8, -45),
  },
  prime: {
    from: "tierce",
    inLine: sabre(-36, -12, 18, 6, -5, 5, -90),
    lays: sabre(-13, 1, 6, 27, -52, 15, -165),
    pushes: sabre(-25, 13, 6, 27, -54, 33, -165),
    gives: sabre(-36, 0, 18, -2, -12, -8, -119),
    bound: sabre(-38, 1, 11, -3, -7, -10, -59),
    leaves: sabre(-35, 10, 8, 12, -14, 4, -105),
  },
  quarte: {
    from: "tierce",
    inLine: sabre(-28, -4, 19, 3, -6, 5, -90),
    lays: sabre(-80, -8, 18, 37, 42, -5, 45),
    pushes: sabre(-87, -4, 9, 41, 51, 23, 36),
    gives: sabre(-26, 0, 17, 0, -8, -5, -90),
    bound: sabre(-23, 0, 14, 0, -11, -13, -90), reach: { hipX: 47, hipY: 76, lean: 7 },
    leaves: sabre(-68, 0, 1, 22, -3, 6, 13),
  },
  quinte: {
    from: "seconde",
    inLine: sabre(-36, -12, 18, 6, -5, 5, -90),
    lays: sabre(-56, -19, 21, 40, -1, 51, -120),
    pushes: sabre(-34, 6, 45, 4, -2, 59, -120),
    gives: sabre(-34, -20, 13, 14, 15, 8, -60),
    bound: sabre(-39, -16, 11, 19, 28, 3, 15),
    leaves: sabre(-33, 0, 47, 0, 5, 30, -105),
  },
};
const inBind = (bind, x = MASTER_AT) => master(bind, INVITATIONS[bind], x);
const isBound = (bind) => pupil({ ...BINDS[bind].reach, ...BINDS[bind].bound });

/** The master makes a bind on the pupil's sabre in the line, each from where the scene has them: in their positions. */
const makesBind = (bind) => {
  const { inLine, lays, pushes, gives, reach } = BINDS[bind];
  return [
    { label: "A holds the sabre in the line", ms: 380, hold: 200, A: pupil({ ...reach, ...inLine }) },
    { label: "The strong of B's blade meets the weak of A's", ms: 280, B: master(bind, lays) },
    { label: "B pushes it out of the line", ms: 170, A: pupil({ ...reach, ...gives }), B: master(bind, pushes) },
    { label: `B is in the ${bind} invitation: ${bind} bind`, ms: 190, hold: 350, A: isBound(bind), B: inBind(bind) },
  ];
};
/** The master back from the bind to where it starts, the sabre drawn past the point of the pupil's, who is in tierce again. */
const leavesBind = (bind) => [
  { label: "B draws the sabre back", ms: 260, B: master(bind, BINDS[bind].leaves) },
  { label: `B is back in ${BINDS[bind].from} position`, ms: 300, hold: 250, B: master(BINDS[bind].from) },
];
const startsFrom = (bind) => ({ label: `A in tierce position, B in ${BINDS[bind].from} position, a lunge apart`, hold: 500, A: pupil(), B: master(BINDS[bind].from) });

// The same five binds seen from both sides: in the opponent's bind B binds A, and in your own bind A binds B.
const swapped = (step) => {
  const across = (spec) => spec && { ...spec, x: MASTER_AT - spec.x };
  const { A, B, label, ...rest } = step;
  const names = { "A's": "B's", "B's": "A's", A: "B", B: "A" };
  return { label: label.replace(/\b[AB]\b('s)?/g, (name) => names[name]), ...rest, ...(B && { A: across(B) }), ...(A && { B: across(A) }) };
};
// One bind goes on into the next: the binder takes the sabre back to where the next one starts, and the other brings the
// sabre into the line again. `ONWARD` is what each passes on the way where the short way would run into the other's sabre.
const ONWARD = {
  seconde: { binder: sabre(-35, 0, 15, 0, 7, -9, -15), bound: sabre(-34, -16, 18, 12, -23, 25, -120) },
  prime: { binder: sabre(-36, 10, 8, 13, -14, 2, -120) },
  quarte: { binder: sabre(-71, 0, 13, 21, 15, 1, 15) },
};
const allBinds = () => {
  const binds = Object.keys(BINDS);
  return [
    startsFrom(binds[0]),
    ...binds.flatMap((bind, i) => {
      const last = i === binds.length - 1;
      const next = BINDS[binds[last ? 0 : i + 1]].from;
      const { binder, bound } = ONWARD[bind] ?? {};
      return [
        ...makesBind(bind),
        ...(binder ? [{ label: "B draws the sabre back", ms: 260, B: master(bind, binder) }] : []),
        { label: `B goes into ${next} position`, ms: binder ? 300 : 420, hold: 250, B: master(next) },
        ...(bound ? [{ label: "A brings the sabre round to the front", ms: 260, A: pupil(bound) }] : []),
        ...(last ? [{ label: "A is back in tierce position", ms: 420, hold: 400, A: pupil() }] : []),
      ];
    }),
  ];
};

// ---------- What the attacks share ----------
//
// Where a cut lands is the same as in the direct cuts, but where the master's arm or sabre in the bind is in the way of that:
// OWN has those, and `by`, a pose on the way back into tierce position where the blade has to be led round something.
const OWN = {
  tierce: {
    armInside: { at: "the arm, on the inside", cut: { hipX: 55.7, hipY: 69.2, footF: 101, lean: 6, turn: 76, ...sabre(-8, 1, -17, 4, 6, 3, 90) }, off: [1, -10, { armYaw: 6, foreYaw: 2 }] },
    armBelow: { at: "the arm, from below", cut: { hipX: 59.5, hipY: 67.1, footF: 106, lean: 6, turn: 74, ...sabre(-7, 0, -14, 0, 2, 11, -180) }, by: { hipX: 47.5, hipY: 73.5, footF: 91.7, lean: 2, turn: 64, ...sabre(-23, 0, -7, 0, -5, 7, -60) } },
  },
  prime: {
    chest: { at: "the chest", cut: { ...LUNGE, hipX: 82.4, lean: 13, turn: 72, ...sabre(-2, -1, 2, 0, 14, -8, 45) }, by: { hipX: 43.5, hipY: 75.7, footF: 86.9, lean: 1, turn: 59, ...sabre(-61, -11, 3, 10, 13, -9, 15) } },
    belly: { ...DIRECT_CUTS.belly, by: { hipX: 48, hipY: 73.4, footF: 92, lean: 2, turn: 60, ...sabre(-50, -16, -16, -4, -30, 3, -15) }, low: DIRECT_CUTS.side.low },
  },
  quarte: {
    armAbove: { at: "the arm, from above", cut: { hipX: 66.5, hipY: 63.8, footF: 113, lean: 3, turn: 70, ...sabre(4, -4, -6, -1, -7, 12, 0) }, by: { hipX: 49.7, hipY: 72.4, footF: 94.2, lean: 2, turn: 61, ...sabre(-19, 0, 4, -1, 10, 8, -45) } },
  },
  quinte: {
    armBelow: { at: "the arm, from below", cut: { hipX: 61.2, hipY: 66.2, footF: 108, lean: 5, turn: 64, ...sabre(0, 2, 13, -3, -7, 18, -195) }, by: { hipX: 48.1, hipY: 73.2, footF: 92.4, lean: 2, turn: 60, ...sabre(-20, 0, 1, 0, 6, 8, -45) } },
  },
};
const cutAt = (bind, target) => OWN[bind]?.[target] ?? DIRECT_CUTS[target];

/** The arm out toward where an attack lands, before the front foot has left: [arm, forearm, blade up, blade across] off it, and the arm otherwise as it is there but for `held`. */
export const reachingFor = (land, [arm, fore, up, aside, held]) =>
  pupil({ ...beside(land, [up, aside, held]), arm: land.arm + arm, fore: land.fore + fore, ...REACHING, lean: Math.round(land.lean / 2) });
const toward = ({ at }) => at.replace(/^the arm/, "B's arm");
export const lands = (command, { at, cut }) => ({ label: `${command}: cut to ${at}`, ms: 200, hold: 600, ease: "snap", A: pupil(cut) });
/** The thrust with a lunge from where the arm reaches out for it, and back out into tierce position. */
export const thrustsHome = ({ side, point, off, low }) => [
  { label: `A lunges: thrust ${side}`, ms: 260, hold: 600, A: pupil(point) },
  { label: "The point comes back the way it went in", ms: 160, A: pupil({ ...beside(point, off), hipX: point.hipX - 9, hipY: point.hipY + 3 }) },
  ...comeBack({ low }),
];
/** One scene of attacks from a bind: the bind before each of them, and the master back after it. */
const fromBind = (group, id, name, event, note, bind, attacks) => pair(group, id, name, event, note, [startsFrom(bind), ...attacks.flatMap((attack) => [...makesBind(bind), ...attack, ...leavesBind(bind)])]);

// ---------- The disengage thrust, §23, and the disengage cut, §24 ----------
//
// Both leave the bind round the master's basket: the point goes past the hand, under it or over it, to the other side of
// the arm while the pupil's own arm stretches forward. `round` is the sabre as it goes, and `out` how the arm and the blade
// are off where the attack lands as the arm goes out: [upper arm, forearm, blade up, blade across].
const goesRound = (round) => round.map((held, i) => ({ label: i ? "On past B's hand" : "The point goes round B's basket", ms: i ? 200 : 220, A: pupil({ hipX: 44, hipY: 76, lean: 2, ...held }) }));
export const DISENGAGE_THRUSTS = {
  tierce: { side: "inside", round: [sabre(-20, -1, 11, 10, -22, 18, -105)], out: [0, 0, 0, 0], point: { hipX: 70.8, hipY: 61.1, footF: 119, lean: 10, turn: 63, ...sabre(-3, -1, 0, -2, 6, -2, -90) }, off: [0, 0] },
  seconde: { side: "above", round: [sabre(-12, 17, -1, 5, -18, 6, -120)], out: [0, 0, -3, 0], point: { hipX: 77.1, hipY: 57.7, footF: 126, lean: 4, turn: 66, ...sabre(21, 13, 17, 8, 4, -5, -90) }, off: [2, 0, { armYaw: 16, fore: 18, foreYaw: 6 }] },
  prime: { side: "below", round: [sabre(-7, -8, 3, -17, 22, 17, -90), sabre(-17, 0, 0, -5, -11, 29, -105)], out: [-5, -9, -6, 5, { armYaw: -1, foreYaw: -4 }], point: { hipX: 65.9, hipY: 60, footF: 118, lean: 8, turn: 60, ...sabre(5, -9, -3, -1, -9, 14, -90) }, off: [0, 0], low: DIRECT_CUTS.side.low },
  quarte: { side: "outside", round: [sabre(-11, -3, 9, -5, -27, 3, -135)], out: [0, -7, -4, 3], point: { hipX: 69.8, hipY: 60.9, footF: 119, lean: 8, turn: 60, ...sabre(0, -14, 2, -13, -4, 22, -90) }, off: [-15, 33] },
  quinte: { side: "below", round: [sabre(-18, -1, 7, 15, 30, 30, -45)], out: [-2, -2, -5, 18, { armYaw: -11, foreYaw: -11 }], point: { hipX: 71.4, hipY: 60.6, footF: 120, lean: 4, turn: 62, ...sabre(0, -9, -1, -13, -11, 8, -90) }, off: [1, 0, { arm: -6, armYaw: -7, fore: -5, foreYaw: -14 }] },
};
const disengageThrust = (bind) => {
  const { round, out, point } = DISENGAGE_THRUSTS[bind];
  return [...goesRound(round), { label: "The arm stretches forward", ms: 200, A: reachingFor(point, out) }, ...thrustsHome(DISENGAGE_THRUSTS[bind])];
};
const DISENGAGES = {
  tierce: {
    armInside: { round: [sabre(-5, -19, -17, 10, -27, 30, -75)], out: [-2, 0, -7, 5, { foreYaw: -3, hand: 15 }] },
    outerFace: { round: [sabre(-33, 1, 5, 36, -7, 9, 45), sabre(-65, 7, -8, 11, 12, -3, 0)], out: [0, 2, -8, 23] },
    armBelow: { round: [sabre(-22, -12, 1, 2, -12, 34, -120)], out: [0, 0, -13, 0] },
    side: { round: [sabre(-20, 10, 10, 4, -20, 22, -112)], out: [1, 0, -30, 9] },
  },
  seconde: {
    armAbove: { round: [sabre(-14, 6, -5, 6, -1, 3, -90)], out: [-2, 2, -1, -5, { armYaw: -2, hand: -90 }] },
    outerFace: { round: [sabre(-9, 5, -3, 5, -4, 1, -105)], out: [2, 1, -4, 12, { armYaw: -5, foreYaw: 1 }] },
    head: { round: [sabre(-6, -1, 2, -12, -9, 19, -90)], out: [1, 0, -11, -5, { armYaw: 2, foreYaw: 0, hand: -90 }] },
  },
  prime: {
    armBelow: { round: [sabre(-25, -4, 0, -2, 23, 1, -45)], out: [-1, 0, -6, 8, { foreYaw: 8 }] },
    side: { round: [sabre(-11, -6, 13, -7, 16, 10, -60), sabre(-29, -1, 5, 3, -3, 26, -75)], out: [-1, -1, -26, 13, { foreYaw: 9, hand: -75 }] },
  },
  quarte: {
    armOutside: { round: [sabre(-16, 8, 5, 3, -25, -5, -150)], out: [0, 0, -7, 18] },
    outerFace: { round: [sabre(-4, 9, 7, 5, -27, -6, -150)], out: [0, 0, -19, 20] },
  },
  quinte: {
    armBelow: { round: [sabre(-9, -3, 11, 14, 25, 26, -60)], out: [1, -2, -14, 3, { armYaw: 4, hand: -90 }] },
    side: { round: [sabre(-19, -10, 14, -4, 27, 31, -75)], out: [0, 0, -27, 15] },
  },
};
const disengageCut = (bind) => ([target, { round, out }]) => {
  const landing = cutAt(bind, target);
  return [...goesRound(round), { label: `The arm goes out toward ${toward(landing)}`, ms: 200, A: reachingFor(landing.cut, out) }, lands("A lunges", landing), ...comeBack(landing)];
};

// The disengage thrust with a step forward, from a foot-length further back. The sabre does not leave the master's as the
// pupil steps: the point is lowered and pushed forward along it, and the master's sabre stays where it is. `inLine`, `gives`
// and `bound` are the tierce bind's again, with the arm further out; `along` is the sabre as the front foot comes down, and
// `closer` as the back foot has followed.
const FROM_FURTHER = {
  reach: { hipX: 47, hipY: 76, lean: 7 },
  inLine: sabre(-9, -5, 3, -1, -5, 5, -90),
  gives: sabre(-15, -8, 6, 0, 6, 23, -75),
  bound: sabre(-19, -8, 12, 3, 1, 29, -90),
  along: sabre(-20, -4, 16, 9, -4, 24, -105),
  closer: sabre(-37, -7, 34, 17, -6, 23, -90),
};
const disengageThrustForward = () => {
  const { reach, inLine, gives, bound, along, closer } = FROM_FURTHER;
  const from = BINDS.tierce.from;
  const further = (adj) => pupil(adj, -FOOT);
  const { lays, pushes } = BINDS.tierce;
  return [
    { label: `A in tierce position, a foot-length out of lunging distance, B in ${from} position`, hold: 500, A: further(), B: master(from) },
    { label: "A holds the sabre in the line, the arm well out", ms: 380, hold: 200, A: further({ ...reach, ...inLine }) },
    { label: "The strong of B's blade meets the weak of A's", ms: 280, B: master("tierce", lays) },
    { label: "B pushes it out of the line", ms: 170, A: further({ ...reach, ...gives }), B: master("tierce", pushes) },
    { label: "B is in the tierce invitation: tierce bind", ms: 190, hold: 350, A: further({ ...reach, ...bound }), B: inBind("tierce") },
    { label: "“Forward”: the point sinks and goes forward along B's blade, and the front foot steps", ms: 330, A: further({ hipX: 53, hipY: 77, footF: STANCE + FOOT, ...along }) },
    { label: "The back foot follows; the blades have not parted", ms: 260, hold: 250, A: pupil(closer) },
    ...disengageThrust("tierce"),
    { label: "A steps back again", ms: 420, hold: 100, A: further() },
    ...leavesBind("tierce"),
  ];
};

// ---------- The swung cut, §25, and the coupé, §26 ----------
//
// The swung cut is the direct cut with a circular swing, started from the bind: the swings are those of the air cuts, an
// outer one to the face, the chest and the belly on the inside, and an inner one to the rest. The coupé is, in the book's
// words, "identical with the short-swung cut": its swings are the short ones, and it does not go round the master's basket:
// the sabre is drawn back until its point is clear of the master's blade, or past the point of that, and comes forward on the
// other side. Where the master's sabre is in the way of a swing, `first` is a step that takes the pupil's out from behind
// it, and `instead` has steps of the swing, by their number, that go a little differently.
//
// At the seconde and the prime bind, and to the arm at the quarte bind, a short swing would go through the master's arm or
// basket, so the coupés there have ways of their own, smaller ones: `round` and `out` are as in the disengages.
const OUTWARD = new Set(["innerFace", "chest", "belly"]);
// The air cuts have no swing to the arm: from below it is reached as the side is, and on the inside as the inner face is.
const AS = { armBelow: "side", armInside: "innerFace" };
const circular = (target) => CIRCULAR[OUTWARD.has(target) ? "outer" : "inner"][AS[target] ?? target];
const short = (target) => {
  const { on, back, hands } = SHORT[AS[target] ?? target];
  return [...on, back, ...on.toReversed().map(([, ms, held], i) => [i ? "Straight on" : "Forward along the same path", ms - 60, { ...held, hand: hands[i] }])];
};
// The hips go forward before the last step of a swing, and the front foot is on its way in it.
const swings = (way, landing, { first, instead = {} }, start) => {
  const legs = way.map(() => ({}));
  legs[way.length - 2] = { hipX: 47, hipY: 75 };
  legs[way.length - 1] = { hipX: 60, hipY: 68, footF: Math.min(112, landing.cut.footF), liftF: 5, lean: 5, turn: 64 };
  const given = (held, { turn = 58, ...rest } = {}) => pupil({ ...held, ...rest, turn: turn + givingWith(held) });
  const steps = way.map(([label, ms, held], i) => ({ label: label.split(/, (?:and |at )?the /)[0], ms, A: given({ ...held, ...instead[i] }, legs[i]) }));
  if (first) steps.unshift({ label: "The sabre goes out from behind B's", ms: 200, A: given(first) });
  steps[0].label = `${start}: ${steps[0].label[0].toLowerCase()}${steps[0].label.slice(1)}`;
  return steps;
};
const SWUNG = {
  tierce: {
    innerFace: { first: sabre(-85, 0, -32, -10, 20, 18, -15) },
    chest: { first: sabre(-30, 0, 8, 21, -33, 2, -165) },
    belly: { first: sabre(-80, 22, 27, 21, -20, -14, 0) },
    side: { instead: { 0: sabre(-10, 27, 7, 38, 75, 54, 0), 1: sabre(3, 46, 8, 50, 116, 39, 45) } },
  },
  seconde: {
    head: {},
    innerFace: { instead: { 0: sabre(-18, -11, -25, -11, 13, -43, 15), 1: sabre(7, -9, 114, -19, 160, -38, -15) } },
    chest: { instead: { 0: sabre(-24, -15, -22, 2, 15, -46, 60) } },
  },
  prime: {
    side: { instead: { 0: sabre(3, 18, 10, 30, 79, -1, 30), 1: sabre(3, 46, 8, 50, 116, 39, 45) } },
    outerFace: { instead: { 0: sabre(5, 4, 2, 22, 53, -2, 0), 1: sabre(14, 13, 62, 72, 135, 38, 30), 4: sabre(11, 5, -1, 30, 13, 48, -60) } },
    armBelow: { instead: { 0: sabre(0, 26, 9, 33, 81, -11, 45), 1: sabre(3, 46, 8, 50, 116, 39, 45), 4: sabre(-1, -4, -18, 24, -63, 30, -140) } },
  },
  quarte: {
    outerFace: { first: sabre(-23, 0, 20, -1, -18, -3, -135) },
  },
  quinte: {
    side: { instead: { 0: sabre(1, 27, 9, 35, 75, 10, 30) } },
    innerFace: {},
    chest: {},
    belly: {},
  },
};
const swungCut = (bind) => ([target, how]) => {
  const landing = cutAt(bind, target);
  return [...swings(circular(target), landing, how, "With a swing"), lands("A lunges", landing), ...comeBack(landing)];
};
const COUPES = {
  tierce: {
    head: { first: sabre(-85, 3, -16, 0, 12, 11, -15) },
    outerFace: { instead: { 4: sabre(-12, 16, 2, 57, -21, 58, -150) } },
    armInside: { first: sabre(-84, 0, 13, 1, -2, 17, -75), instead: { 2: sabre(8, 15, 40, -40, 77, -52, -17) } },
  },
  quarte: {
    head: { first: sabre(-37, 0, -7, 0, 9, -18, 0) },
    innerFace: { first: sabre(-36, 0, 20, -1, -5, -15, -30), instead: { 2: sabre(1, -15, 40, -32, 81, -40, -17) } },
    outerFace: { first: sabre(-22, 0, 10, 1, -17, 1, -105), instead: { 4: sabre(-9, 7, 13, 54, -12, 54, -150) } },
    armAbove: { round: [sabre(19, 1, 20, 7, -30, -13, -151), sabre(-21, -23, -6, 23, 9, 5, -89)], out: [6, 14, 3, -7] },
  },
  seconde: {
    side: { round: [sabre(25, 8, 0, 2, -61, 18, -165), sabre(25, 3, -29, 23, -39, 8, -180)], out: [0, -2, -34, 18] },
    thrust: { side: "below", round: [sabre(25, -3, -25, -23, -44, 36, -135), sabre(25, 13, -4, 0, -34, 7, -150)], out: [0, 0, -3, 1], point: { hipX: 72.4, hipY: 60.4, footF: 120, lean: 4, turn: 67, ...sabre(2, 3, -4, 6, -9, -7, -90) }, off: [0, 0] },
  },
  prime: {
    belly: { round: [sabre(-48, -2, 42, -24, 17, 17, -105), sabre(-50, -10, 33, -8, -9, 23, -120)], out: [-16, -2, -2, -6, { armYaw: -4, foreYaw: 1, hand: 15 }] },
    chest: { round: [sabre(-86, -1, 0, -27, -29, -38, -15), sabre(-14, 1, -49, -22, -42, -32, 45)], out: [-2, -22, -16, -17, { armYaw: 13, foreYaw: -6 }] },
  },
};
const coupe = (bind) => ([target, how]) => {
  const landing = target === "thrust" ? how : cutAt(bind, target);
  const goes = how.round
    ? [
        { label: "“Coupé!” The sabre is drawn back, clear of B's", ms: 220, A: pupil(how.round[0]) },
        { label: "It comes forward on the other side", ms: 200, A: pupil(how.round[1]) },
        { label: `The arm goes out ${target === "thrust" ? "under B's" : `toward ${toward(landing)}`}`, ms: 200, A: reachingFor(landing.cut ?? landing.point, how.out) },
      ]
    : swings(short(target), landing, how, "“Coupé!”");
  return [...goes, ...(target === "thrust" ? thrustsHome(how) : [lands("A lunges", landing), ...comeBack(landing)])];
};

const each = (attacks, bind) => Object.entries(attacks[bind]);
const [BIND, DISENGAGE_THRUST, DISENGAGE_CUT, SWUNG_CUT, COUPE] = ["binds", "disengage thrusts", "disengage cuts", "swung cuts", "angle cuts (coupé)"];
// What the notes of the scenes share.
const BOTH = "A is the pupil and B the master.";
const PUSHED = (bind) => `B makes the ${bind} bind: the strong of B's blade pushes the weak of A's, held in the line, out of it.`;
const OURS = "The ways in between and the timing are this page's choice.";
// What there is to say of a row of the book's tables: a target it leaves open to question, or one it does not say enough of.
const DOUBTFUL = "is as the book prints it, though the position should protect it (§12)";
const ABOUT_CUTS = {
  "disengage tierce": ` The outer face ${DOUBTFUL}; it may be a misprint.`,
  "swung prime": " The book says only “arm” for the last, not on which side; here it is cut from below, as in the disengage cut at the same bind.",
  "swung quarte": " It is the one cut in the book's table not marked “with a swing”, which is probably an oversight.",
  "coupé tierce": ` The outer face ${DOUBTFUL}.`,
  "coupé quarte": ` The inner face ${DOUBTFUL}.`,
  "coupé seconde": ` The side ${DOUBTFUL}. The last is a thrust.`,
  "coupé prime": ` The belly ${DOUBTFUL}.`,
};

/** The binds and the attacks from them, in the book's order. */
export const BOUND_EXERCISES = [
  pair(
    BIND,
    "book-binds-own",
    "Your own bind: the five binds, made on the opponent's sabre",
    inTheBook(22, "pp. 26–27"),
    "A is you and B the opponent, who holds the sabre in the line. A lays the strong of the blade, the third next to the basket, on the weak of B's, the third next to the point, and pushes B's sabre out of the line, and so comes into an invitation: tierce, seconde, prime, quarte and quinte bind, one after another. An invitation is made without touching the other blade, and a bind in contact with it. The book describes the ways to a bind in §27, which is not translated yet; the position each one starts from here, and the timing, are this page's choice.",
    allBinds().map(swapped),
  ),
  pair(
    BIND,
    "book-binds-opponent",
    "The opponent's bind: the five binds, made on your sabre",
    inTheBook(22, "pp. 26–27"),
    "A is you and B the opponent. The same five binds from the other side: A holds the sabre in the line, and the strong of B's blade works on the weak of A's and pushes it out. This is the bind that the disengage thrust, the disengage cut, the swung cut and the coupé are made from. The position each bind starts from, and the timing, are this page's choice.",
    allBinds(),
  ),
  ...Object.entries(DISENGAGE_THRUSTS).map(([bind, { side }]) =>
    fromBind(
      DISENGAGE_THRUST,
      `book-disengage-thrust-${bind}`,
      `Disengage thrust at the ${bind} bind`,
      inTheBook(23, "p. 27"),
      `${BOTH} ${PUSHED(bind)} A's point goes in a spiral round B's basket to the other side of the arm while A's own arm stretches forward, and the lunge takes the thrust into the opening: ${side}. The book does not say what “${side}” is measured from; B's arm is this page's reading. ${OURS}`,
      bind,
      [disengageThrust(bind)],
    ),
  ),
  pair(
    DISENGAGE_THRUST,
    "book-disengage-thrust-forward",
    "Disengage thrust with a step forward, at the tierce bind",
    inTheBook(23, "p. 27"),
    `${BOTH} The two stand a foot-length further apart than the lunge reaches. A's sabre does not leave B's during the step: A first lowers the point and pushes it forward along B's blade, without pushing B's sabre out of its place, and only then makes the spiral round the basket and thrusts with a lunge. The book tells this for every bind; the tierce bind and the timing are this page's choice.`,
    disengageThrustForward(),
  ),
  ...Object.keys(DISENGAGES).map((bind) =>
    fromBind(
      DISENGAGE_CUT,
      `book-disengage-cuts-${bind}`,
      `Disengage cuts at the ${bind} bind`,
      inTheBook(24, "pp. 27–28"),
      `${BOTH} ${PUSHED(bind)} A goes round B's basket, as in the disengage thrust, and cuts in on the other side of the blade: the book's cuts at this bind, in its order, each with the lunge.${ABOUT_CUTS[`disengage ${bind}`] ?? ""} ${OURS}`,
      bind,
      each(DISENGAGES, bind).map(disengageCut(bind)),
    ),
  ),
  ...Object.keys(SWUNG).map((bind) =>
    fromBind(
      SWUNG_CUT,
      `book-swung-cuts-${bind}`,
      `Swung cut${each(SWUNG, bind).length > 1 ? "s" : ""} at the ${bind} bind`,
      inTheBook(25, "p. 28"),
      `${BOTH} ${PUSHED(bind)} A leaves it with a circular swing, the point going behind the body, and cuts with the lunge: what the book lists at this bind, in its order. It differs from the disengage cut only in its larger arc.${ABOUT_CUTS[`swung ${bind}`] ?? ""} ${OURS}`,
      bind,
      each(SWUNG, bind).map(swungCut(bind)),
    ),
  ),
  ...Object.keys(COUPES).map((bind) =>
    fromBind(
      COUPE,
      `book-angle-cuts-${bind}`,
      `Angle cuts (coupé) at the ${bind} bind`,
      inTheBook(26, "p. 29"),
      `${BOTH} ${PUSHED(bind)} On “Coupé!” A does not go round B's basket, but draws the sabre back until it is clear of B's blade, and strikes on the other side: what the book lists at this bind, in its order.${ABOUT_CUTS[`coupé ${bind}`] ?? ""} The book says it is the same as the cut with a short swing (§10), but for starting from a bind. ${OURS}`,
      bind,
      each(COUPES, bind).map(coupe(bind)),
    ),
  ),
];
