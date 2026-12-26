// The exercises of Leszák Károly's Útmutatás a kardvívás csoporttanításához (1913) as scenes for the practice library: what a
// class does on command, one fencer alone, and the feints of the lessons in pairs, from the translation in
// sources/utmutatas-1913. In the pairs A is the pupil and B the master.
//
// The book is a course of lessons and describes no movement that the author's book of 1906 has described already, so the steps,
// the swings, the invitations and the places where the cuts and the thrusts land are the ones made from that book
// (movements.js, aircuts.js, pairs.js and binds.js). What is new is how the lessons put them together. The book gives no times
// and says little of the way of the sabre in between; both are this page's own.

import { LANDING, SHORT, inInvitation, inPosition, recover, stepForward, swing } from "./aircuts.js";
import { DISENGAGE_THRUSTS, lands, reachingFor, thrustsHome } from "./binds.js";
import { BOOK, FOOT, INVITATIONS, LUNGE, STANCE, givingWith, named } from "./movements.js";
import { DIRECT_CUTS, comeBack, master, pupil, sabre } from "./pairs.js";

const inTheLesson = (lessons, pages) => `Leszák Károly, Útmutatás a kardvívás csoporttanításához (1913), ${lessons}, ${pages}`;
const COMMANDED = "One fencer alone, as one of a class.";
const solo = (id, name, event, note, camera, steps) => ({ id: `lesson-${id}`, section: "lessons", group: "On command", phrase: { name, source: BOOK, event, note: `${COMMANDED} ${note}`, camera, solo: true, steps } });
const SLOWED = "At ½× and ¼× it is slowed further, so that each step can be read.";
const pair = (group, id, name, event, note, steps) => ({ id: `lesson-${id}`, section: "lessons", group: `Pair exercises: ${group}`, readable: true, phrase: { name, source: BOOK, event, note: `A is the pupil and B the master. ${note} ${SLOWED}`, camera: 0, steps } });

// ---------- The feints, Lessons 30 to 33, 63 and 64 ----------
//
// A feint is the cut it looks like, made with the arm out and a step forward, and not finished. It draws the master's parry,
// which ends in the invitation of the same name, and the sabre goes round that while it is still coming, so that the blades do
// not meet; it lands where the parry leaves the master open, as the direct cuts and the disengage thrusts of the 1906 book do
// at that invitation.
//
// `shown` is the arm and the sabre of a feint. `ends` are where it can finish, by the parry it has drawn: the sabre as it goes
// round the parry, and how the arm and the blade are off where the attack lands as the arm goes out: [upper arm, forearm,
// blade up, blade across]. They are found so that no blade goes through a blade, a basket, an arm or a body.
const FEINTS = {
  head: {
    at: "the head",
    shown: sabre(8, 0, 12, 2, 34, 4, 0),
    ends: {
      quinte: {
        side: [sabre(-30, -4, -8, -18, 4, -4, -69), [-8, -12, -23, 13]],
        chest: [sabre(-20, 0, 5, 0, 18, -10, 0), [0, 0, 8, -12]],
        thrustBelow: [sabre(-24, 0, -3, 4, -4, 14, -90), [-2, -2, -5, 8]],
      },
    },
  },
  side: {
    at: "the side",
    shown: sabre(-8, 2, -4, 5, -8, 12, -135),
    ends: {
      seconde: {
        outerFace: [sabre(-13, 2, 8, 0, 11, 7, -72), [-13, 2, 19, 28]],
        head: [sabre(-14, 0, 14, 0, 40, 4, -20), [0, 0, 24, 0]],
        thrustAbove: [sabre(-12, 16, 1, 1, -22, 4, -93), [0, 0, -3, 0]],
      },
    },
  },
  chest: {
    at: "the chest",
    shown: sabre(-2, 0, 4, 0, 16, -8, 45),
    ends: {
      quarte: {
        outerFace: [sabre(-30, -19, -28, -10, -20, 13, -44), [0, 0, 3, 26]],
        head: [sabre(-29, -20, -34, -32, -15, 13, -70), [0, 0, 24, 6]],
      },
    },
  },
  outerFace: {
    at: "the outer face",
    shown: sabre(6, 0, 8, 2, 14, 12, -90),
    ends: {
      tierce: {
        side: [sabre(-28, 7, -2, -13, -37, 22, -107), [1, 0, -30, 9]],
        chest: [sabre(-45, -21, -36, -8, -44, 18, -96), [5, -2, 8, 2]],
      },
      quinte: {
        side: [sabre(-19, -2, 9, 7, 21, -4, -69), [0, 0, -27, 15]],
        chest: [sabre(-20, 0, 6, 0, 18, -10, 0), [0, 0, 8, -12]],
        thrustBelow: [sabre(-18, 0, 2, 4, 0, 14, -90), [-2, -2, -5, 8]],
      },
    },
  },
};
// The sabre between the two feints of a double feint, going round the first parry.
const BETWEEN = { "head side": sabre(-35, 4, -1, -2, 4, 2, -26), "side outerFace": sabre(-13, 2, 8, 0, 11, 7, -72) };
const THRUSTS = { thrustBelow: DISENGAGE_THRUSTS.quinte, thrustAbove: DISENGAGE_THRUSTS.seconde };
// The master back from the parry into the position the phrase starts from, where the short way runs through the pupil's sabre.
const HOME = { tierce: sabre(-63, 0, 2, 22, -1, 9, 15), quarte: sabre(-68, 0, 1, 22, -3, 6, 13) };

const inTheInvitation = (invitation) => master(invitation, INVITATIONS[invitation]);
const GOING_ROUND = { hipX: 44, hipY: 76, lean: 2 };
/** The arm out and the lunge, and back into tierce position, for each way a feint can finish. */
const finishes = (end, out) => {
  const thrust = THRUSTS[end];
  if (thrust) return [{ label: `The arm stretches forward, ${thrust.side} B's`, ms: 200, A: reachingFor(thrust.point, out) }, ...thrustsHome(thrust)];
  const landing = DIRECT_CUTS[end];
  return [{ label: `The arm goes out toward ${landing.at}`, ms: 200, A: reachingFor(landing.cut, out) }, lands("A lunges", landing), ...comeBack(landing)];
};
/** One phrase: the master gives `invitation`, the pupil feints in turn at `feints` and goes round the `parries` they draw. */
const phrase = (invitation, feints, parries, end) => {
  const last = feints.length - 1;
  return [
    { label: `B gives the ${invitation} invitation`, ms: 380, hold: 400, B: inTheInvitation(invitation) },
    ...feints.flatMap((name, i) => {
      const { at, shown, ends } = FEINTS[name];
      const parry = parries[i];
      const round = i < last ? BETWEEN[`${name} ${feints[i + 1]}`] : ends[parry][end][0];
      const first = i === 0;
      return [
        first
          ? { label: `Feint at ${at}: A's arm goes out, and the front foot steps`, ms: 320, hold: 120, A: pupil({ ...shown, hipX: 53, footF: STANCE + FOOT }, -FOOT) }
          : { label: `Feint at ${at}: A's arm goes out again`, ms: 220, hold: 120, A: pupil(shown) },
        { label: `B parries with the ${parry}, and A's sabre goes round it before the blades meet`, ms: 300, A: pupil({ ...GOING_ROUND, ...round }), B: inTheInvitation(parry) },
      ];
    }),
    ...finishes(end, FEINTS[feints[last]].ends[parries[last]][end][1]),
    { label: "A steps back again", ms: 420, hold: 100, A: pupil(null, -FOOT) },
    ...(HOME[parries[last]] ? [{ label: "B draws the sabre back", ms: 260, B: master(parries[last], HOME[parries[last]]) }] : []),
    { label: `B is back in ${invitation} position`, ms: HOME[parries[last]] ? 300 : 380, hold: 300, B: master(invitation) },
  ];
};
const feintScene = (group, id, name, event, note, invitation, feints, parries) =>
  pair(group, id, name, event, note, [
    { label: `A in tierce position, a foot-length out of lunging distance, B in ${invitation} position`, hold: 500, A: pupil(null, -FOOT), B: master(invitation) },
    ...Object.keys(FEINTS[feints.at(-1)].ends[parries.at(-1)]).flatMap((end) => phrase(invitation, feints, parries, end)),
  ]);
const DRAWN = "The feint is the cut it looks like, with the arm out, and is not finished; B answers it with the parry, which ends in the invitation of the same name.";
const OURS = "The book names the feint, the parry and the ends. That the feint goes with a step forward is how Lesson 19 has it practised on command; the way of the sabre round the parry is this page's.";

const FEINT_SCENES = [
  feintScene("simple feints", "feint-head", "Head feint, round the quinte parry", inTheLesson("Lesson 30", "p. 20"), `${DRAWN} From the quinte parry the side, the chest and the way below the arm are open, and the book ends the phrase in each: side cut, chest cut or thrust below. ${OURS}`, "seconde", ["head"], ["quinte"]),
  feintScene("simple feints", "feint-side", "Side feint, round the seconde parry", inTheLesson("Lesson 31", "p. 21"), `${DRAWN} From the seconde parry the face, the head and the way above the arm are open: outer-face cut, head cut or thrust above. ${OURS}`, "quinte", ["side"], ["seconde"]),
  feintScene("simple feints", "feint-chest", "Chest feint, round the quarte parry", inTheLesson("Lesson 32", "p. 21"), `${DRAWN} From the quarte parry the outside is open: outer-face cut or head cut. The book has a third end, a thrust above, which is not shown. ${OURS}`, "tierce", ["chest"], ["quarte"]),
  feintScene("simple feints", "feint-outer-face", "Outer-face feint, round the tierce parry", inTheLesson("Lesson 33", "p. 22"), `${DRAWN} From the tierce parry the side and the chest are open: side cut or chest cut. The book has a third end, a thrust below, which is not shown. ${OURS}`, "quarte", ["outerFace"], ["tierce"]),
  feintScene("double feints", "double-feint-head-side", "Head feint and side feint, round the quinte and seconde parries", inTheLesson("Lesson 63", "p. 41"), "A feints twice and goes round both parries: the head feint draws the quinte, the side feint the seconde. The book ends the phrase in an outer-face cut, a head cut or a thrust “below”; after the seconde parry the thrust of Lesson 31 goes above, and that is the one shown. The way of the sabre round the parries is this page's.", "seconde", ["head", "side"], ["quinte", "seconde"]),
  feintScene("double feints", "double-feint-side-outer-face", "Side feint and outer-face feint, round the seconde and quinte parries", inTheLesson("Lesson 64", "p. 41"), "A feints twice and goes round both parries: the side feint draws the seconde, the feint at the outer face the quinte. The book ends the phrase in a side cut, a chest cut or a thrust below. The way of the sabre round the parries is this page's.", "quinte", ["side", "outerFace"], ["seconde", "quinte"]),
];

// ---------- On command, Lessons 4 to 22 ----------
//
// The basic stance under a sabre position: the feet together and the body upright, as the pose has it.
const UPRIGHT = { hipX: 6, hipY: 97, footF: 12, toeBack: 0, turn: 45 };
const AT = 60;
const upright = (position, x = AT) => ({ pose: position, x, adj: UPRIGHT });
const command = (words, what) => `“${words}” ${what}`;
/** Steps made for a fencer who stands at 0, with the fencer at `x`. */
const from = (x, steps) => steps.map((step) => ({ ...step, A: { ...step.A, x: step.A.x + x } }));
const stepBack = (x, position, words) => [
  { label: command(words, "The back foot goes a foot-length back"), ms: 240, A: { pose: position, x: x - FOOT, adj: { hipX: 53, footF: STANCE + FOOT } } },
  { label: "The front foot comes back after it", ms: 220, hold: 450, A: inPosition(position, x - FOOT) },
];
const steppedOn = (x, position, words) => {
  const steps = stepForward(x, position, `“${words}”`);
  return [...steps.slice(0, -1), { ...steps.at(-1), hold: 450 }];
};
const start = (position, x = AT) => ({ label: `Fencing stance, the sabre in ${position} position`, hold: 700, A: inPosition(position, x) });

// The arm out for the thrust, the hand in the second attitude.
const EXTENDED = sabre(2, -1, 3, 0, -2, 2, -90);
const firstCommands = () => {
  const { on, back, hands } = SHORT.head;
  const swung = (held, adj) => pupil({ ...held, ...adj, turn: 58 + (adj?.turn ?? 0) });
  return [
    { label: command("Basic stance!", "The feet together, the arm and the sabre out"), hold: 800, A: { pose: "basicStance", x: AT } },
    { label: command("Tierce – one!", "The sabre goes into tierce, still in the basic stance"), ms: 450, hold: 600, A: upright("tierce") },
    { label: command("Fencing stance – two!", "The front foot goes out, and the knees bend"), ms: 420, hold: 700, A: inPosition("tierce", AT) },
    ...from(AT, [
      { label: command("Arm extended for the thrust – one!", "Only the arm moves"), ms: 380, hold: 600, A: pupil(EXTENDED) },
      { label: command("Lunge – two!", "The front foot goes out close over the floor"), ms: 220, A: pupil({ ...EXTENDED, hipX: 63, hipY: 67, footF: 116, liftF: 5, lean: 6, turn: 66 }) },
      { label: "In the lunge, the arm as it was", ms: 170, hold: 700, A: pupil({ ...EXTENDED, ...LUNGE, lean: 10, turn: 68 }) },
      { label: command("Tierce – one!", "The arm comes back, the feet stay in the lunge"), ms: 380, hold: 600, A: pupil({ yaw: 8, ...LUNGE, lean: 4, turn: 62 }) },
      { label: command("Fencing stance – two!", "The front leg pushes off"), ms: 240, A: pupil({ yaw: 8, hipX: 62, hipY: 67, footF: 118, liftF: 4, lean: 3 }) },
      { label: "In the fencing stance again", ms: 240, hold: 700, A: pupil() },
      { label: command("Swing for the head cut – one!", "The elbow rises, and the forearm bends back"), ms: on[0][1], A: swung(on[0][2]) },
      { label: "The sabre is behind the back, and waits there", ms: back[1], hold: 600, A: swung(back[2]) },
      { label: command("Lunge and head cut – two!", "Forward along the same path"), ms: 200, A: swung({ ...on[0][2], hand: hands[0] }, { hipX: 63, hipY: 67, footF: 116, liftF: 5, lean: 5, turn: 6 }) },
      { label: "Head cut, in the lunge: from above, the edge down", ms: 150, hold: 700, A: pupil(LANDING.head) },
    ]),
    ...recover(AT, "Position!", inPosition("tierce", AT)),
  ];
};

const stepAndCut = () => {
  const x = AT - 40;
  return [
    start("tierce", x),
    ...["head", "side", "chest", "outerFace"].flatMap((target, i) => {
      const at = x + i * FOOT;
      return [...stepForward(at, "tierce", "“One …”"), ...swing(at + FOOT, "short", target, "“… two!”"), ...recover(at + FOOT, "Position!", inPosition("tierce", at + FOOT))];
    }),
  ];
};

// Each swing goes before its step: the sabre is in the new position before a foot moves.
const swingsWithSteps = () => {
  const into = (position, x) => ({ label: command(`${named(position)} and step ${["seconde", "tierce"].includes(position) ? "forward" : "back"} – one!`, "First the sabre"), ms: 320, hold: 80, A: inPosition(position, x) });
  const [near, mid, far] = [AT, AT + FOOT, AT + 2 * FOOT];
  const plain = (steps, label) => steps.map((step, i) => (i ? step : { ...step, label }));
  const onward = (x, position) => plain(steppedOn(x, position, ""), "Then the front foot goes forward");
  const back = (x, position) => plain(stepBack(x, position, ""), "Then the back foot goes a foot-length back");
  return [start("tierce", near), into("seconde", near), ...onward(near, "seconde"), into("tierce", mid), ...onward(mid, "tierce"), into("quinte", far), ...back(far, "quinte"), into("quarte", mid), ...back(mid, "quarte"), { label: "Back in tierce position", ms: 380, hold: 500, A: inPosition("tierce", near) }];
};

// The beat of these exercises meets no blade: the sabre goes the way it would and stops where it has to.
const BEATS = [
  ["quinte", "seconde", "outerFace"],
  ["tierce", "quarte", "outerFace"],
  ["seconde", "quinte", "side"],
];
const beatsOnCommand = () =>
  BEATS.flatMap(([position, beat, target], i) => {
    const x = AT;
    return [
      i ? { label: `On into ${position} position`, ms: 420, hold: 500, A: inPosition(position, x) } : start(position, x),
      { label: `“One …” ${named(beat)} beat in the air: it stops in ${beat}`, ms: 170, hold: 90, A: inPosition(beat, x) },
      ...stepForward(x, beat, "At once"),
      ...swing(x + FOOT, "short", target, "“… two!”"),
      ...recover(x + FOOT, "Position!", inPosition(beat, x + FOOT)),
      ...stepBack(x + FOOT, beat, "Back!"),
    ];
  }).concat({ label: "Back in quinte position", ms: 300, hold: 500, A: inPosition("quinte", AT) });

/** A feint in the air with a step forward on one command, and the cut with a lunge on the next. */
const feintInTheAir = (x, feint, parry, end, [one, two]) => {
  const { at, shown, ends } = FEINTS[feint];
  const [round, out] = ends[parry][end];
  const landing = DIRECT_CUTS[end];
  return from(x, [
    { label: command(one, `The arm goes out toward ${at}, and the front foot steps`), ms: 300, A: pupil({ ...shown, hipX: 53, footF: STANCE + FOOT }) },
    { label: "The back foot follows: the feint is shown", ms: 240, hold: 500, A: pupil(shown, FOOT) },
    { label: command(two, "The sabre leaves the line"), ms: 200, A: pupil({ ...GOING_ROUND, ...round }, FOOT) },
    ...[reachingFor(landing.cut, out), pupil(landing.cut)].map((A, i) => ({ label: i ? `Cut to ${landing.at}, in the lunge` : `The arm goes out toward ${landing.at}`, ms: i ? 180 : 190, ...(i && { hold: 650 }), A: { ...A, x: FOOT } })),
  ]);
};
const feintsOnCommand = () => [
  start("tierce"),
  ...feintInTheAir(AT, "head", "quinte", "side", ["Head feint and step forward – one!", "Side cut with a lunge – two!"]),
  ...recover(AT + FOOT, "Tierce position!", inPosition("tierce", AT + FOOT)),
  ...feintInTheAir(AT + FOOT, "side", "seconde", "outerFace", ["Side feint and step forward – one!", "Outer-face cut with a lunge – two!"]),
  ...recover(AT + 2 * FOOT, "Tierce position!", inPosition("tierce", AT + 2 * FOOT)),
];

const twoParries = () => {
  const [near, mid, far] = [AT, AT + FOOT, AT + 2 * FOOT];
  const parries = (x, first, second, words) => [
    ...recover(x, words, inInvitation(first, x)).map((step, i, all) => (i < all.length - 1 ? step : { ...step, label: `The ${first} parry swing`, hold: 150 })),
    { label: `And the ${second} parry swing`, ms: 300, hold: 600, A: inInvitation(second, x) },
  ];
  return [
    start("tierce", near),
    ...stepForward(near, "tierce", "“Step forward and side cut – one!”"),
    ...swing(mid, "short", "side", "Straight on:"),
    ...parries(mid, "quinte", "seconde", "Quinte–seconde fencing stance – two!"),
    { label: "“Position!” Tierce position again", ms: 380, hold: 500, A: inPosition("tierce", mid) },
    ...from(mid, [
      { label: "“Side feint and step forward – one!” The arm goes out toward the side", ms: 300, A: pupil({ ...FEINTS.side.shown, hipX: 53, footF: STANCE + FOOT }) },
      { label: "The back foot follows: the feint is shown", ms: 240, hold: 500, A: pupil(FEINTS.side.shown, FOOT) },
    ]),
    ...swing(far, "short", "head", "“With a swing, head cut and lunge – two!”"),
    ...parries(far, "seconde", "quinte", "Seconde–quinte fencing stance – three!"),
    { label: "“Position!” Tierce position again", ms: 380, hold: 500, A: inPosition("tierce", far) },
  ];
};

const parriesAndSwings = () => {
  const inBasicStance = (adj) => ({ pose: "basicStance", x: AT, adj: { turn: givingWith(adj), ...adj } });
  const cut = { head: ["Short swing to the head: the arm out, the edge forward", { blade: 42, yaw: 0, hand: 0 }], side: ["Short swing to the side: the arm out, the edge up to the right", { blade: -33, yaw: 0, hand: -135 }] };
  return [
    { label: "Basic stance, the sabre in tierce position", hold: 700, A: upright("tierce") },
    ...[["seconde", "head"], ["quinte", "side"]].flatMap(([parry, target]) => {
      const { on, back, hands } = SHORT[target];
      const [label, held] = cut[target];
      return [
        { label: command(`${named(parry)} and ${target} – one!`, `The ${parry} parry swing`), ms: 340, hold: 120, A: { pose: parry, x: AT, adj: { ...INVITATIONS[parry], ...UPRIGHT } } },
        ...[...on, back].map(([what, ms, adj]) => ({ label: what, ms, A: inBasicStance(adj) })),
        ...on.toReversed().map(([, ms, adj], i) => ({ label: i ? "Straight on" : "Forward along the same path, faster", ms: ms - 60, A: inBasicStance({ ...adj, hand: hands[i] }) })),
        { label, ms: 140, hold: 700, A: inBasicStance(held) },
        { label: "“Tierce!” Back in tierce position", ms: 500, hold: 600, A: upright("tierce") },
      ];
    }),
  ];
};

const COMMAND_SCENES = [
  solo("first-commands", "The first commands with the sabre: tierce, fencing stance, lunge, head cut", inTheLesson("Lesson 4", "p. 9"), "The commands of the lesson one after another: into tierce and into the fencing stance, the arm and then the lunge, the sabre and then the feet back, and the head cut as a swing and a lunge. The book prints the commands, each in two counts, and leaves out what moves on them; here the sabre moves on “one” and the feet on “two”, and the swing for the head cut waits behind the back.", 180, firstCommands()),
  solo("step-and-cut", "Step forward and cut: head, side, chest and outer face", inTheLesson("Lessons 8 and 9", "p. 10"), "The four cuts with a step forward, from tierce, to the command “one – two”. The step is the first count and the cut with its lunge the second: the book asks that the sabre stay in tierce until the left foot, the back one, touches the ground. The swings are the short ones of the 1906 book, which this page chose; the lessons do not say which swing it is.", 180, stepAndCut()),
  solo("swings-with-steps", "Parry swings with a step: the sabre first, then the feet", inTheLesson("Lesson 14", "p. 12"), "The lesson's four examples in its order: seconde and tierce with a step forward, quinte and quarte with a step back, each to a single command. The book says that the sabre swing goes before the foot exercise, so the sabre has arrived before a foot moves.", 145, swingsWithSteps()),
  solo("beats-in-the-air", "Beats in the air, with a step forward and a cut", inTheLesson("Lessons 15 to 17", "pp. 13–14"), "Three preparatory exercises for the beat: from quinte the seconde beat and an outer-face cut, from tierce the quarte beat and an outer-face cut, from seconde the quinte beat and a side cut. No blade is touched: the book has them practised in the air so that the pupil learns to set a limit to the beat. That each beat stops in the position of its name, and that the step back between them brings the fencer home, are this page's choices.", 145, beatsOnCommand()),
  solo("feints-on-command", "Feints on command: head feint and side cut, side feint and outer-face cut", inTheLesson("Lesson 19", "p. 15"), "The two feint attacks a class practises in a double row: the feint with the step forward on “one”, the cut with the lunge on “two”, and back into tierce. There is no opponent, so the sabre goes round a parry that is only imagined; it goes the way it does in the pair scenes of Lessons 30 and 31.", 180, feintsOnCommand()),
  solo("cut-and-two-parries", "A cut on command, and two parry swings after it", inTheLesson("Lesson 21", "p. 16"), "The two commands of the lesson: step forward and side cut, and back into the fencing stance with quinte and seconde; then a side feint with the step, a head cut with a swing, and back with seconde and quinte. The parry swings end in the invitation of the same name, as in the 1906 book.", 145, twoParries()),
  solo("parry-and-cut-swings", "In the basic stance: a parry swing and a cut swing together", inTheLesson("Lesson 22", "p. 16"), "The lesson's two examples, each to a single command: seconde and head, quinte and side. The feet stay together. The swings are the short ones of the 1906 book, which this page chose.", 145, parriesAndSwings()),
];

/** The scenes of the lessons: what a class does on command, and then the feints in pairs. */
export const LESSON_SCENES = [...COMMAND_SCENES, ...FEINT_SCENES];
