// The air cuts of Leszák Károly's Kardvívás (1906), and the parry swings that go before them, as solo scenes for the practice
// library: §15 and §16 of the translation in sources/kardvivas-1906. An air cut is one of the sabre swings (§10, in
// movements.js), started from a sabre position and made with a lunge at an opponent who is not there. Here too is where each
// cut lands, which the pair exercises (pairs.js) share.
//
// The book lists which cuts are made from which position, and with which swing. It says that they are "identical with the
// sabre swings described above", and gives no times; the times here are this page's own.

import { COUNTERS, COVERED, FOOT, HALF_COUNTERS, INVITATIONS, LUNGE, PRIME_ON_THE_WAY, STANCE, inTheBook, named, solo } from "./movements.js";

// Where each cut lands, in the lunge: on the opponent of the pair exercises, who stands a lunge away. The hand is as the book
// has it at the end of the swing to each target (§10): the edge down for the head, out to the right for the outer face, up and
// to the right for the side, down and to the left for the chest, and for the belly, which the book gives no swing of its own,
// as for the chest. To the inner face it is turned a step further than the book's, to the fourth, so that the edge lands flat
// on the cheek.
export const LANDING = {
  head: { ...LUNGE, lean: 12, turn: 77, arm: 20, armYaw: 1, fore: 20, foreYaw: 2, blade: 28, yaw: 3, hand: 0 },
  side: { ...LUNGE, lean: 9, turn: 72, arm: -2, armYaw: 3, fore: 4, foreYaw: 5, blade: -2, yaw: 11, hand: -135 },
  outerFace: { ...LUNGE, lean: 5, turn: 72, arm: 15, fore: 15, blade: 15, yaw: 8, hand: -90 },
  innerFace: { ...LUNGE, lean: 10, turn: 69, arm: 12, armYaw: 2, fore: 16, foreYaw: 3, blade: 25, yaw: -3, hand: 90 },
  chest: { ...LUNGE, lean: 14, turn: 65, arm: 2, fore: 6, foreYaw: 1, blade: 17, yaw: -4, hand: 45 },
  belly: { ...LUNGE, lean: 12, turn: 63, arm: -3, armYaw: -1, fore: 0, foreYaw: -5, blade: -7, yaw: -4, hand: 45 },
};
const TARGETS = { head: "head", side: "side", outerFace: "outer-face", innerFace: "inner-face", chest: "chest", belly: "belly" };

// ---------- The swings ----------
//
// The same ways round as in movements.js, set for the fencing stance and for every position they are made from: what the
// sabre does, how long it takes, and the arm and the blade there. An inner swing goes round by the left and an outer one by
// the right, where the body arches a little (`lean`). In a circular swing the point goes behind the body and comes forward
// again; the foot leaves as it does, so that the cut lands with the lunge.
//
// The book gives the belly no swing of its own in §10: here it is the one to the chest, coming round lower.
export const CIRCULAR = {
  inner: {
    head: [
      ["The point sinks", 240, { arm: -35, armYaw: -4, fore: -13, foreYaw: 84, blade: -63, yaw: 42, hand: 150 }],
      ["Round in front of the left hip", 200, { arm: -1, armYaw: 14, fore: -95, foreYaw: 45, blade: -130, yaw: 66, hand: 150 }],
      ["Past the chest, the point behind the body", 180, { arm: -9, armYaw: 22, fore: 177, foreYaw: 39, blade: 175, yaw: 59, hand: 45 }],
      ["Up past the face", 160, { arm: 2, armYaw: 9, fore: 121, foreYaw: 33, blade: 124, yaw: 39, hand: -30 }],
      ["Over and forward, and the front foot goes out", 140, { arm: 16, armYaw: -1, fore: 45, foreYaw: 4, blade: 88, yaw: 11, hand: -30 }],
    ],
    side: [
      ["The point rises and comes back", 240, { arm: 1, armYaw: 27, fore: 9, foreYaw: 35, blade: 75, yaw: 10, hand: -15 }],
      ["Past the face", 190, { arm: 5, armYaw: 46, fore: 8, foreYaw: 49, blade: 117, yaw: 39, hand: 45 }],
      ["Past the left shoulder, the point behind the body", 170, { arm: 3, armYaw: -11, fore: 123, foreYaw: 50, blade: -165, yaw: 49, hand: 45 }],
      ["Down past the left hip", 150, { arm: -5, armYaw: 11, fore: -76, foreYaw: 78, blade: -109, yaw: 56, hand: 150 }],
      ["Forward and up, and the front foot goes out", 140, { arm: -1, armYaw: -4, fore: -18, foreYaw: 24, blade: -63, yaw: 25, hand: -165 }],
    ],
    outerFace: [
      ["The point rises and comes back", 240, { arm: 5, armYaw: 17, fore: 2, foreYaw: 39, blade: 53, yaw: 28, hand: -15 }],
      ["Past the face", 190, { arm: 14, armYaw: 13, fore: 62, foreYaw: 72, blade: 135, yaw: 41, hand: 30 }],
      ["Past the left shoulder, the point behind the body", 170, { arm: 6, armYaw: 10, fore: 173, foreYaw: 49, blade: 178, yaw: 44, hand: 70 }],
      ["Round by the left, at the height of the shoulder", 150, { arm: 6, armYaw: 9, fore: 62, foreYaw: 76, blade: 97, yaw: 81, hand: -60 }],
      ["Forward, level, and the front foot goes out", 140, { arm: 7, armYaw: 1, fore: -3, foreYaw: 36, blade: 2, yaw: 47, hand: -30 }],
    ],
  },
  outer: {
    head: [
      ["The point goes to the right", 240, { lean: -2, arm: -14, armYaw: 0, fore: 4, foreYaw: -36, blade: -28, yaw: -51, hand: 114 }],
      ["Right and back, the body arching", 190, { lean: -5, arm: -38, armYaw: 24, fore: 124, foreYaw: -69, blade: -124, yaw: -70, hand: -90 }],
      ["The point behind the body", 170, { lean: -7, arm: -24, armYaw: 5, fore: 147, foreYaw: -66, blade: -187, yaw: -53, hand: -75 }],
      ["Up beside the right side of the face", 160, { lean: -5, arm: 14, armYaw: -20, fore: 106, foreYaw: -14, blade: 130, yaw: -26, hand: -30 }],
      ["Over and forward, and the front foot goes out", 140, { arm: 17, armYaw: 1, fore: 38, foreYaw: -8, blade: 88, yaw: -8, hand: -27 }],
    ],
    innerFace: [
      ["The forearm raises the sabre", 250, { lean: -1, arm: 13, armYaw: 8, fore: 17, foreYaw: 3, blade: 80, yaw: 2, hand: -15 }],
      ["To the right temple, the point behind the body", 230, { lean: -5, arm: 7, armYaw: -9, fore: 113, foreYaw: -19, blade: 160, yaw: -36, hand: -15 }],
      ["Outward, the body arching", 190, { lean: -7, arm: 16, armYaw: -18, fore: 96, foreYaw: -45, blade: 144, yaw: -66, hand: 0 }],
      ["Round by the right", 150, { lean: -4, arm: 16, armYaw: -14, fore: 49, foreYaw: -52, blade: 70, yaw: -76, hand: 1 }],
      ["Forward, toward the face, and the front foot goes out", 130, { arm: 14, armYaw: -6, fore: 23, foreYaw: -24, blade: 18, yaw: -52, hand: 90 }],
    ],
    chest: [
      ["The forearm raises the sabre", 250, { lean: -1, arm: 20, armYaw: 12, fore: 10, foreYaw: -17, blade: 75, yaw: 2, hand: -30 }],
      ["To the right temple, the point behind the body", 230, { lean: -5, arm: 2, armYaw: 2, fore: 113, foreYaw: -21, blade: 162, yaw: -39, hand: -15 }],
      ["Outward, the body arching", 190, { lean: -7, arm: 0, armYaw: -12, fore: 94, foreYaw: -45, blade: 159, yaw: -66, hand: -19 }],
      ["Round by the right", 150, { lean: -4, arm: -1, armYaw: -8, fore: 41, foreYaw: -54, blade: 59, yaw: -80, hand: -5 }],
      ["Forward, toward the chest, and the front foot goes out", 130, { arm: 0, armYaw: -7, fore: 11, foreYaw: -24, blade: 12, yaw: -53, hand: 90 }],
    ],
    belly: [
      ["The forearm raises the sabre", 250, { lean: -1, arm: -2, armYaw: 7, fore: 34, foreYaw: 2, blade: 74, yaw: 3, hand: -15 }],
      ["To the right temple, the point behind the body", 230, { lean: -5, arm: -2, armYaw: -2, fore: 113, foreYaw: -18, blade: 166, yaw: -36, hand: -15 }],
      ["Outward, the body arching", 190, { lean: -7, arm: -6, armYaw: -16, fore: 91, foreYaw: -52, blade: 159, yaw: -68, hand: -30 }],
      ["Round by the right, lower", 150, { lean: -4, arm: -7, armYaw: -13, fore: 22, foreYaw: -54, blade: -20, yaw: -78, hand: 105 }],
      ["Forward, toward the belly, and the front foot goes out", 130, { arm: -3, armYaw: -5, fore: 0, foreYaw: -26, blade: -7, yaw: -54, hand: 75 }],
    ],
  },
};
// A short swing goes back and comes forward along the same path, faster, the hand turning as it comes (`hands`). The book
// describes the ones to the head, the side and the outer face (§10). From quarte it also lists short swings to the inner face,
// the chest and the belly (§15 IV), and does not describe them: here they go back past the right temple and come forward from
// there, since those cuts land from the right.
export const SHORT = {
  head: {
    on: [
      ["The elbow rises and the forearm bends back", 240, { arm: 10, armYaw: -4, fore: 58, foreYaw: -3, blade: 89, yaw: -7, hand: -14 }],
    ],
    back: ["The sabre behind the back, the point sinking", 220, { arm: 16, armYaw: -10, fore: 128, foreYaw: 2, blade: -168, yaw: 6, hand: -22 }],
    hands: [-15],
  },
  side: {
    on: [
      ["The forearm swings in across the body", 260, { arm: -15, armYaw: 9, fore: 0, foreYaw: 57, blade: -32, yaw: 52, hand: -165 }],
      ["The blade goes round by the left", 180, { arm: 3, armYaw: 13, fore: 60, foreYaw: 84, blade: 90, yaw: 82, hand: -15 }],
    ],
    back: ["The blade slants across the body, the elbow as high as the shoulder", 200, { arm: 1, armYaw: 10, fore: 179, foreYaw: 46, blade: -155, yaw: 44, hand: 82 }],
    hands: [15, -150],
  },
  outerFace: {
    on: [
      ["The forearm bends in toward the left shoulder", 260, { arm: -14, armYaw: 8, fore: 11, foreYaw: 52, blade: -19, yaw: 53, hand: -120 }],
      ["The blade goes round by the left, level", 180, { arm: 3, armYaw: 4, fore: 60, foreYaw: 84, blade: 89, yaw: 82, hand: 0 }],
    ],
    back: ["Shoulder, elbow and blade in one level plane, the point backward", 200, { arm: 2, armYaw: 7, fore: 177, foreYaw: 46, blade: -180, yaw: 43, hand: 60 }],
    hands: [30, -135],
  },
  innerFace: {
    on: [
      ["The forearm raises the sabre", 240, { arm: 1, armYaw: -15, fore: 40, foreYaw: -32, blade: 83, yaw: -17, hand: -24 }],
    ],
    back: ["Back past the right temple, the point behind the body", 220, { arm: 8, armYaw: -10, fore: 117, foreYaw: -14, blade: 165, yaw: -34, hand: -17 }],
    hands: [-17],
  },
  chest: {
    on: [
      ["The forearm raises the sabre", 240, { arm: 3, armYaw: -2, fore: 53, foreYaw: -3, blade: 81, yaw: -15, hand: 0 }],
    ],
    back: ["Back past the right temple, the point behind the body", 220, { arm: 4, armYaw: -10, fore: 115, foreYaw: -14, blade: 165, yaw: -34, hand: -22 }],
    hands: [-25],
  },
  belly: {
    on: [
      ["The forearm raises the sabre", 240, { arm: 1, armYaw: -2, fore: 47, foreYaw: -5, blade: 75, yaw: -20, hand: 0 }],
    ],
    back: ["Back past the right temple, the point behind the body", 220, { arm: 4, armYaw: -10, fore: 115, foreYaw: -14, blade: 165, yaw: -34, hand: -26 }],
    hands: [-20],
  },
};

// The shoulders give with the arm, as in the sabre swings of movements.js; `SHOULDERS` is how far they are turned in the
// stance.
const SHOULDERS = 58;
export const givingWith = ({ armYaw = 0, foreYaw = 0 }) => Math.round(Math.min(10, Math.max(-10, 0.4 * armYaw + 0.15 * foreYaw)));
const inStance = (x, adj) => ({ pose: "tierce", x, adj });

/** The passing steps of a swing at a target, from wherever the sabre is, and the cut it ends in. */
export const swing = (x, kind, target, first = "") => {
  let way = CIRCULAR[kind]?.[target];
  if (kind === "short") {
    const { on, back, hands } = SHORT[target];
    const forward = on.toReversed().map(([, ms, adj], i) => [i === 0 ? "Forward along the same path, faster" : "Straight on", ms - 60, { ...adj, hand: hands[i] }]);
    forward.at(-1)[0] += ", and the front foot goes out";
    way = [...on, back, ...forward];
  }
  // The hips go forward first, and then the front foot is on its way, as in the lunge.
  const legs = way.map(() => ({}));
  legs[way.length - 2] = { hipX: 47, hipY: 75 };
  legs[way.length - 1] = { hipX: 63, hipY: 67, footF: 116, liftF: 5, lean: 5, turn: SHOULDERS + 6 };
  return [
    ...way.map(([label, ms, adj], i) => {
      const { turn = SHOULDERS, ...rest } = legs[i];
      return { label: i || !first ? label : `${first} ${label}`, ms, A: inStance(x, { ...adj, ...rest, turn: turn + givingWith(adj) }) };
    }),
    { label: `${named(TARGETS[target])} cut, in the lunge: ${EDGE[target]}`, ms: 150, hold: 650, A: inStance(x, LANDING[target]) },
  ];
};
const EDGE = {
  head: "from above, the edge down",
  side: "from the left and below, the edge up to the right",
  outerFace: "from the left, the edge to the right",
  innerFace: "from the right, the edge to the left",
  chest: "from the right, the edge down to the left",
  belly: "from the right, lower, the edge down to the left",
};

// Back from the lunge on “Position!”: the front leg pushes off, and the arm comes by way of HOMEWARD into the position or the
// invitation the next cut starts from.
const HOMEWARD = {
  tierce: { arm: 14, armYaw: -2, fore: 14, foreYaw: -4, blade: 50, yaw: 9, hand: 0 },
  seconde: { arm: -14, armYaw: 4, fore: 14, foreYaw: 4, blade: 2, yaw: 18, hand: -80 },
  prime: { arm: -28, armYaw: 10, fore: 16, foreYaw: 32, blade: 31, yaw: 11, hand: -60 },
  quarte: { arm: -13, armYaw: 12, fore: 3, foreYaw: 17, blade: 29, yaw: 44, hand: -45 },
  quinte: { arm: 32, armYaw: 5, fore: 55, foreYaw: 10, blade: 45, yaw: 43, hand: -75 },
};
export const inPosition = (position, x) => ({ pose: position, x });
export const inInvitation = (position, x, adj) => ({ pose: position, x, adj: { ...INVITATIONS[position], ...adj } });
export const recover = (x, command, A) => [
  { label: `“${command}” The front leg pushes off, and the body comes back`, ms: 260, A: inStance(x, { ...HOMEWARD[A.pose], hipX: 62, hipY: 67, footF: 118, liftF: 4, lean: 5, turn: 66 }) },
  ...(A.pose === "prime" ? [{ label: "The hand comes back in front of the chest, the point sinking", ms: 220, A: { pose: "prime", x, adj: PRIME_ON_THE_WAY } }] : []),
  { label: `In the ${A.pose} ${A.adj ? "invitation" : "position"}`, ms: 280, hold: 450, A },
];
// From prime the forearm, folded in front of the chest, first opens as the hand goes forward.
const outOfPrime = (x, command) => ({ label: `${command} The hand comes out in front`, ms: 200, A: { pose: "prime", x, adj: PRIME_ON_THE_WAY } });
// The step forward of §14, the sabre staying in its position.
export const stepForward = (x, position, command) => [
  { label: `${command} The front foot steps forward`, ms: 200, A: { pose: position, x, adj: { hipX: 46, footF: STANCE + 18, liftF: 5 } } },
  { label: "It comes down on the heel, a foot-length on", ms: 130, A: { pose: position, x, adj: { hipX: 53, footF: STANCE + FOOT } } },
  { label: "The back foot follows", ms: 220, A: inPosition(position, x + FOOT) },
];

// ---------- The air cuts, §15 ----------

const [AIR_CUT, PARRY_AND_CUT] = ["Air cuts", "Parry swings with cuts"];
const CUT_AT = 50;
// From a little in front, as the outer swings are seen: from the side, a swing by the left looks like one by the right.
const CUT_CAMERA = 145;
// The book's five lists: its page, the cuts in its order as [swing, target], and the one of them its example commands make with
// a step forward (`onward`), which it says one way from tierce and seconde (`forward`) and another from the rest. `also` is a
// cut its examples command and its list does not have.
const INNER = [["inner", "head"], ["inner", "side"], ["inner", "outerFace"]];
const OUTER = [["outer", "innerFace"], ["outer", "chest"], ["outer", "belly"]];
const LISTS = {
  tierce: { pages: "p. 17", circular: [...INNER, ...OUTER], short: ["head", "outerFace", "side"], also: ["outer", "head"], onward: ["short", "head"], forward: "Forward and" },
  seconde: { pages: "p. 17", circular: [...INNER, ...OUTER], short: ["side", "outerFace"], onward: ["short", "outerFace"], forward: "Forward and" },
  prime: { pages: "pp. 17–18", circular: [...INNER, ...OUTER], short: ["side", "outerFace"], onward: ["outer", "chest"] },
  quarte: { pages: "p. 18", circular: [["inner", "outerFace"], ["inner", "side"]], short: ["head", "outerFace", "innerFace", "chest", "belly"], onward: ["short", "innerFace"] },
  quinte: { pages: "p. 18", circular: [...INNER, ...OUTER], short: ["side", "outerFace"], onward: ["short", "outerFace"] },
};
// Back into the position the cuts are made from: from tierce the book's command is the short one, and from the rest it names them.
const backTo = (position) => (position === "tierce" ? "Position!" : `${named(position)} position!`);
const startsIn = (position, x = CUT_AT) => ({ label: `“${named(position)} position!”`, hold: 700, A: inPosition(position, x) });

const airCut = (position, [kind, target]) => {
  const command = `“With ${kind} swing, ${TARGETS[target]} cut – one!”`;
  const steps = position === "prime" ? [outOfPrime(CUT_AT, command), ...swing(CUT_AT, kind, target)] : swing(CUT_AT, kind, target, command);
  return [...steps, ...recover(CUT_AT, backTo(position), inPosition(position, CUT_AT))];
};
const airCutForward = (position, [kind, target]) => {
  const x = CUT_AT + FOOT;
  const { forward = "Forward," } = LISTS[position];
  return [
    ...stepForward(CUT_AT, position, `“${forward} with ${kind} swing, ${TARGETS[target]} cut – one!”`),
    ...(position === "prime" ? [outOfPrime(x, "Straight on:")] : []),
    ...swing(x, kind, target, position === "prime" ? "" : "Straight on:"),
    ...recover(x, backTo(position), inPosition(position, x)),
  ];
};
const airCuts = (position) => {
  const { pages, circular, short, also, onward } = LISTS[position];
  const scene = (kind, cuts, note) => {
    const goesOn = (onward[0] === "short") === (kind === "short");
    return solo(
      AIR_CUT,
      `book-air-cuts-${position}-${kind}`,
      `Air cuts from ${position}: ${kind} swings`,
      inTheBook(15, pages),
      [
        `One fencer alone. The cuts the book lists from ${position} with a ${kind} swing, in its order. An air cut is a sabre swing (§10) made with a lunge at an opponent who is not there; “outer” and “inner” in its name are that opponent's.`,
        `Each has its command, made up as the book's examples are, and “${backTo(position)}” after it.`,
        note,
        goesOn ? "The last is the one the book commands with “Forward”: a step forward first." : "",
        "The timing is this page's choice.",
      ].filter(Boolean).join(" "),
      CUT_CAMERA,
      [startsIn(position), ...cuts.flatMap((cut) => airCut(position, cut)), ...(goesOn ? airCutForward(position, onward) : [])],
    );
  };
  const ways = "An inner swing goes round by the left, an outer one by the right, and the front foot goes out as the sabre comes forward.";
  const belly = "The book describes no swing to the belly: here it is the one to the chest, lower.";
  const outerHead = "The list has the head cut with the inner swing only, and the book's example commands it with the outer one: here it comes after the list.";
  const undescribed = "§10 has no short swing to the inner face, the chest or the belly: here the sabre goes back past the right temple for them, since those cuts land from the right.";
  const same = "The sabre goes back, and comes forward again along the same path, faster, and the front foot goes out with it.";
  return [
    scene("circular", [...circular, ...(also ? [also] : [])], [ways, position === "quarte" ? "" : belly, also ? outerHead : ""].filter(Boolean).join(" ")),
    scene("short", short.map((target) => ["short", target]), position === "quarte" ? `${same} ${undescribed}` : same),
  ];
};

// ---------- The parry swings with an air cut, §16 ----------
//
// The parry swing goes out of the line, as in movements.js, and the cut follows from there at once. The book says that the kind
// of swing need not be commanded: here it is one that §15 lists for the position the parry ends in, the short one if it has both.
const straightOn = (kind) => `Straight on, with ${kind} swing:`;
const commanded = (parry, target) => `“${named(parry)} and ${TARGETS[target]} cut – one!”`;
const covers = (position) => `${COVERED[position]} ${position === "quinte" ? "is" : "are"} covered`;
const cutFrom = (x, [kind, target], position) => (position === "prime" ? [outOfPrime(x, straightOn(kind)), ...swing(x, kind, target)] : swing(x, kind, target, straightOn(kind)));
const simple = (into, [kind, target]) => [
  { label: `${commanded(into, target)} The parry swing: ${covers(into)}`, ms: 320, hold: 120, A: inInvitation(into, CUT_AT) },
  ...cutFrom(CUT_AT, [kind, target], into),
];
// The circles of movements.js, their first step under the command given here.
const circling = (x, position, steps, command) =>
  steps.map(([label, ms, adj], i) => ({ label: i ? label : `${command} ${named(label.replace(/^[^:]+: /, ""))}`, ms, A: inInvitation(position, x, adj) }));
const counter = (x, position, cut) => [
  ...circling(x, position, COUNTERS[position], commanded(`counter-${position}`, cut[1])),
  { label: `The circle is complete: ${covers(position)}`, ms: 140, hold: 120, A: inInvitation(position, x) },
  ...cutFrom(x, cut, position),
];
const halfTheCircle = (x, from, into, command) => {
  const { half, last } = HALF_COUNTERS.find((one) => one.from === from && one.into === into);
  return [...circling(x, from, COUNTERS[from].slice(0, half), command), { label: "Half the circle is made", ms: 130, A: inInvitation(from, x, last) }];
};
const halfCounter = (from, into, cut) => [
  ...halfTheCircle(CUT_AT, from, into, commanded(`half-counter-${into}`, cut[1])),
  { label: `The shortest way into ${into}: ${covers(into)}`, ms: 190, hold: 120, A: inInvitation(into, CUT_AT) },
  ...cutFrom(CUT_AT, cut, into),
];
// A step back under a parry swing: the back foot goes as the sabre does.
const backInto = (x, into, label, ms) => [
  { label, ms, A: inInvitation(into, x - FOOT, { hipX: 53, footF: STANCE + FOOT }) },
  { label: `The front foot comes back: ${covers(into)}`, ms: 230, hold: 120, A: inInvitation(into, x - FOOT) },
];
// The invitation a row starts from: the scene opens in the first, and goes on into the others.
const invited = (position, i) => ({ label: `${named(position)} invitation`, ...(i ? { ms: 450, hold: 500 } : { hold: 700 }), A: inInvitation(position, CUT_AT) });
const again = (A) => recover(A.x, "Position!", A);
const intoPosition = (position, before) => {
  if (position !== "prime" && before !== "prime") return [{ ...startsIn(position), ms: 450, hold: 500 }];
  const command = `“${named(position)} position!”`;
  if (position === "prime") return [{ ...outOfPrime(CUT_AT, command), ms: 380 }, { label: "And in front of the chest", ms: 300, hold: 500, A: inPosition(position, CUT_AT) }];
  return [
    outOfPrime(CUT_AT, command),
    // The hand turns back the way it came, and not on round.
    { label: "The thumb turns up again", ms: 180, A: { pose: position, x: CUT_AT, adj: { arm: -50, armYaw: 8, fore: -4, foreYaw: 46, blade: -10, yaw: 56, hand: -70 } } },
    { label: `In the ${position} position`, ms: 220, hold: 500, A: inPosition(position, CUT_AT) },
  ];
};
const BACK_TWICE = CUT_AT + 2 * FOOT;

const parryAndCut = (id, name, pages, note, steps) => solo(PARRY_AND_CUT, `book-parry-cuts-${id}`, name, inTheBook(16, pages), note, CUT_CAMERA, steps);
const THEN = "The cut follows the parry at once. The book leaves the kind of swing open: here it is one that §15 lists for the position the parry ends in. The timing is this page's choice.";
const PARRY_CUTS = [
  parryAndCut(
    "seconde",
    "The seconde parry swing from tierce, and each of the six cuts",
    "p. 19",
    `One fencer alone, from tierce position. The book's own example, word for word: the parry swing into seconde, and after it a cut at the head, the side, the chest, the belly, the outer face and the inner face in turn. After each, “Position!” means tierce position. ${THEN}`,
    [
      startsIn("tierce"),
      ...[["inner", "head"], ["short", "side"], ["outer", "chest"], ["outer", "belly"], ["short", "outerFace"], ["outer", "innerFace"]].flatMap((cut) => [...simple("seconde", cut), ...again(inPosition("tierce", CUT_AT))]),
    ],
  ),
  parryAndCut(
    "simple",
    "Simple parry swings and a cut, from each position",
    "p. 18",
    `One fencer alone. The book prints three lists side by side: the position, the parry swing into another, and the cut after it. It does not say how they go together, and any swing can go with any cut; here they are read straight across, a swing and a cut from each of the five positions. ${THEN}`,
    [["tierce", "seconde", ["inner", "head"]], ["seconde", "prime", ["short", "side"]], ["prime", "quarte", ["short", "chest"]], ["quarte", "quinte", ["outer", "belly"]], ["quinte", "tierce", ["short", "outerFace"]]].flatMap(
      ([from, into, cut], i, rows) => [...(i ? intoPosition(from, rows[i - 1][0]) : [startsIn(from)]), ...simple(into, cut), ...again(inPosition(from, CUT_AT))],
    ),
  ),
  ...[
    ["counter-1", "Counter-parry swings and a cut, from tierce, seconde and prime", "", [["tierce", ["short", "head"]], ["seconde", ["short", "side"]], ["prime", ["outer", "chest"]]]],
    ["counter-2", "Counter-parry swings and a cut, from quarte, quinte and tierce", " The sixth cut, to the inner face, stands alone in the book's list: here it is made from tierce again.", [["quarte", ["short", "belly"]], ["quinte", ["short", "outerFace"]], ["tierce", ["outer", "innerFace"]]]],
  ].map(([id, name, more, rows]) =>
    parryAndCut(
      id,
      name,
      "p. 19",
      `One fencer alone. From an invitation the sabre goes right round in a counter-parry swing and back into it (§12), and then cuts. The book lists the invitations and the cuts side by side, to be put together as with the simple parry swings; here they are read straight across.${more} “Position!” brings the fencer back into the invitation. ${THEN}`,
      rows.flatMap(([from, cut], i) => [invited(from, i), ...counter(CUT_AT, from, cut), ...again(inInvitation(from, CUT_AT))]),
    ),
  ),
  parryAndCut(
    "half-counter",
    "Half-counter-parry swings and a cut",
    "p. 19",
    `One fencer alone. The book's four half-counter-parry swings (§12), half the counter's circle and the shortest way into another position, and a cut after each. Any of the six cuts can follow any of them: here they are the first four of the book's list, at the head, the side, the chest and the belly. “Position!” brings the fencer back into the invitation. ${THEN}`,
    [["tierce", "quinte", ["inner", "head"]], ["tierce", "prime", ["short", "side"]], ["seconde", "quarte", ["short", "chest"]], ["quarte", "seconde", ["outer", "belly"]]].flatMap(([from, into, cut], i) => [
      invited(from, i),
      ...halfCounter(from, into, cut),
      ...again(inInvitation(from, CUT_AT)),
    ]),
  ),
  parryAndCut(
    "with-a-step",
    "Parry swings and cuts with a step back",
    "p. 19",
    `One fencer alone. The commands the book ends the chapter with: the three kinds of parry swing put together, two of them with a step back, and at the end the basic stance and at ease. The back foot goes back as the sabre swings into the parry, and the cut is made from there. ${THEN}`,
    [
      startsIn("tierce", BACK_TWICE),
      ...backInto(BACK_TWICE, "seconde", "“Back, seconde and head cut – one!” The back foot goes back, and the sabre into seconde", 320),
      ...cutFrom(BACK_TWICE - FOOT, ["inner", "head"]),
      ...recover(BACK_TWICE - FOOT, "Quinte position!", inPosition("quinte", BACK_TWICE - FOOT)),
      ...counter(BACK_TWICE - FOOT, "quinte", ["short", "side"]),
      ...recover(BACK_TWICE - FOOT, "Seconde position!", inPosition("seconde", BACK_TWICE - FOOT)),
      ...halfTheCircle(BACK_TWICE - FOOT, "seconde", "quarte", "“Half-counter-quarte, back and head cut – one!”"),
      ...backInto(BACK_TWICE - FOOT, "quarte", "The shortest way into quarte, and the back foot goes back", 260),
      ...cutFrom(CUT_AT, ["short", "head"]),
      ...recover(CUT_AT, "Tierce position!", inPosition("tierce", CUT_AT)),
      { label: "“Basic stance!”", ms: 700, hold: 500, A: { pose: "basicStance", x: CUT_AT } },
      // A little further out to the right than in the posture itself, so that the sabre comes down clear of the leg.
      { label: "“At ease!”", ms: 800, hold: 700, A: { pose: "atEase", x: CUT_AT, adj: { armYaw: -8, foreYaw: -8 } } },
    ],
  ),
];

/** The air cuts from each position, and then the parry swings with a cut, in the book's order. */
export const AIR_CUTS = [...Object.keys(LISTS).flatMap(airCuts), ...PARRY_CUTS];
