// The movements of Lovag Arlow Gusztáv's A kardvívás (1902), as solo scenes for the practice library: the salute, the fencing
// stance and the foot movements (§3), the swing exercises A) to G) (§4) and the invitations (§5), from the translation in
// sources/arlow-1902.
//
// The steps are poses as library.js has them (see there for what each number means), in the book's order and named with its
// words. The book gives the swing exercises in two counts and photographs the end of the first (Figs. 11 to 15), which is held
// here for as long; how long anything takes is this page's own.

import { FOOT, LUNGE, STANCE, givingWith } from "./movements.js";

const inTheBook = (section, pages) => `Arlow Gusztáv, A kardvívás (1902), §${section}, ${pages}`;
const solo = (group, id, name, event, note, camera, steps) => ({ id: `arlow-${id}`, section: "arlow", group, phrase: { name, source: "Book", event, note, camera, solo: true, steps } });
const [FEET, SWINGS, INVITATIONS] = ["The stance and the foot movements", "Swing exercises", "The invitations"];

// ---------- The salute and the fencing stance, §3 ----------

const AT = 90;
const first = () => ({ pose: "firstPosition", x: AT });
// The left hand holds the mask against the chest all through the salute, as in the first position.
const saluting = (adj) => ({ pose: "highLine", x: AT, adj: { rArm: -80, rFore: 45, ...adj } });
const UPRIGHT = { arm: -33, armYaw: -16, fore: 93, foreYaw: 15, blade: 88, yaw: 0, hand: 90 };
const LEVEL = { arm: 0, armYaw: -5, fore: 0, foreYaw: -5, blade: 0, yaw: 4, hand: 90 };
const OUT_LEFT = { arm: -2, armYaw: 52, fore: 1, foreYaw: 60, blade: -1, yaw: 78, hand: 90, turn: 62, look: 40 };
const OUT_RIGHT = { arm: 0, armYaw: -46, fore: 0, foreYaw: -56, blade: -1, yaw: -70, hand: -90, turn: 26, look: -45 };

const SALUTE = [
  { label: "First position", hold: 800, A: first() },
  { label: "1. The sabre is raised level to the height of the shoulder: the high line", ms: 700, hold: 500, A: saluting() },
  { label: "2. The arm bends, the sabre upright, its edge to the left, the basket right of the right eye", ms: 650, hold: 500, A: saluting(UPRIGHT) },
  { label: "3. The sabre is lowered again, the arm stretched out level", ms: 650, hold: 500, A: saluting(LEVEL) },
];
const saluteEnd = (label) => [
  { label, ms: 300, A: saluting({ arm: -14, armYaw: -5, fore: -14, foreYaw: -5, blade: -8, yaw: 4, hand: -60 }) },
  { label: "First position again", ms: 600, hold: 900, A: first() },
];

const guard = (x, adj) => (adj ? { pose: "tierceGuard", x, adj } : { pose: "tierceGuard", x });
const high = (adj) => (adj ? { pose: "highLine", x: AT, adj } : { pose: "highLine", x: AT });

// ---------- The foot movements, §3 ----------
//
// The hand stays where the tierce guard has it, and the body as it is: the book has the foot movements practised without a
// sabre at first, then with the right hand held out as if there were a sabre in it in the tierce guard, and asks every time
// that the bearing of the upper body does not change. A foot is 28 cm, as the shoe is drawn. The lunge is the one the rest of
// the page has, 49 cm: the book says "about two feet".
//
// `x` is where the left foot stands, and the right foot is `footF` in front of it.
const LUNGE_STEP = LUNGE.footF - STANCE;
const inGuard = (x) => ({ label: "Fencing stance: the tierce guard", hold: 700, A: guard(x) });

const forward = (x, command = "“Forward!”") => [
  { label: `${command} The right foot goes about a foot-length forward`, ms: 190, A: guard(x, { hipX: 46, footF: STANCE + 18, liftF: 5 }) },
  { label: "It is put down on the heel", ms: 120, hold: 60, A: guard(x, { hipX: 53, footF: STANCE + FOOT }) },
  { label: "The left foot steps after it by as much, with a light stamp, and takes the weight", ms: 230, hold: 600, A: guard(x + FOOT) },
];
const back = (x) => [
  { label: "“Back!” The left foot goes a foot-length back", ms: 240, hold: 60, A: guard(x - FOOT, { hipX: 53, footF: STANCE + FOOT }) },
  { label: "The right foot comes back by as much, with a light stamp of the heel", ms: 220, hold: 600, A: guard(x - FOOT) },
];
const lunge = (x, label = "“Lunge!” The left knee stretches, and the right foot goes out") => [
  { label, ms: 200, A: guard(x, { hipX: 62, hipY: 67, footF: 114, liftF: 5 }) },
  { label: "In the lunge: on the heel, the right shin upright, the body as it was", ms: 170, hold: 700, A: guard(x, { ...LUNGE }) },
];
const recover = (x) => [
  { label: "At once back: the right heel is the brake, and the left thigh pulls the body", ms: 260, A: guard(x, { hipX: 62, hipY: 67, footF: 118, liftF: 4 }) },
  { label: "The right foot is in its place again, with a light stamp: fencing stance", ms: 240, hold: 700, A: guard(x) },
];
const lungeBack = (x) => [
  { label: "“Echappez!” The left foot goes back, and the right stays where it is", ms: 260, A: guard(x - FOOT, { hipX: 66, hipY: 66, footF: STANCE + FOOT, liftB: 4 }) },
  { label: "The left knee is stretched: the position of the lunge", ms: 180, hold: 700, A: guard(x - LUNGE_STEP, { ...LUNGE }) },
];
const lungeAgain = (x) => [
  { label: "Up forward, not back: the left foot is drawn after the right", ms: 260, A: guard(x + FOOT, { hipX: 52, hipY: 68, footF: LUNGE.footF - FOOT, liftB: 4 }) },
  { label: "Where it belongs in the fencing stance", ms: 160, hold: 40, A: guard(x + LUNGE_STEP) },
  ...lunge(x + LUNGE_STEP, "And at once another lunge"),
];
const jumpRush = (x) => [
  { label: "“Jump-rush!” The jump, with both feet at once", ms: 200, A: guard(x, { hipX: 36, hipY: 74, footF: 90, liftF: 7 }) },
  { label: "Both feet are in the air, the body as it was", ms: 150, A: guard(x + 18, { hipX: 47, hipY: 79, footF: 102, liftF: 9, liftB: 5 }) },
  { label: "The right foot touches the ground a moment earlier", ms: 120, A: guard(x + 37, { hipX: 46, footF: 96, liftB: 4 }) },
  { label: "The left foot lands and stamps", ms: 80, A: guard(x + LUNGE_STEP, { hipY: 74 }) },
  ...lunge(x + LUNGE_STEP, "And stretches springily at once, into the full lunge"),
];

// ---------- The swing exercises, §4 ----------
//
// From the high line, the hand in the third position, on the feet of the first position, as the book's photographs have them.
// The wrist is held stiff, and the sabre goes by the forearm from the elbow and by the turning of the upper arm. The shoulders
// give with the arm a few degrees, as in the other book's swings (movements.js).
const THIRD = { arm: 0, armYaw: -5, fore: 0, foreYaw: -5, blade: 0, yaw: 4, hand: 0 };
const swung = (adj) => high({ turn: givingWith(adj), ...adj });
const passing = ([label, ms, adj]) => ({ label, ms, A: swung(adj) });
const start = (label, hold = 700) => ({ label, hold, A: high(THIRD) });

// An exercise: what it passes through on the first count (`first`), where that ends (`held`), what it passes through on the
// second (`second`) and where that ends (`end`), each [what is said of it, how long it takes, the arm and the sabre]. It is
// made once in its two counts, and then once in one movement.
const inTwoCounts = ({ first: going, held, second, end }) => [
  ...going.map(passing),
  { ...passing(held), hold: 1100 },
  ...second.map(passing),
  { ...passing(end), hold: 1000 },
];
const inOne = ({ first: going, held, second, end }) => {
  const steps = [...going, [held[0].replace(/^First count: /, "").replace(/ \(Fig\. \d+\)/, ""), held[1], held[2]], ...second.map(([label, ...rest]) => [label.replace(/^Second count: /, ""), ...rest])].map(passing);
  return [...steps.map((step) => ({ ...step, label: sentence(step.label) })), { ...passing(end), hold: 900 }];
};
const sentence = (text) => text[0].toUpperCase() + text.slice(1);
const backToHighLine = (label = "Back into the high line, the edge down") => ({ label, ms: 550, hold: 500, A: high(THIRD) });
const exercise = (swing) => [
  start("The sabre in the high line, the hand in the third position, the edge down"),
  ...inTwoCounts(swing),
  backToHighLine(),
  ...inOne(swing),
  backToHighLine(),
];

// Where the cuts end: the arm stretched out, and the hand as the book has it for each.
const AT_HEAD = { ...THIRD, blade: 24, yaw: 3 };
const AT_OUTER_FACE = { arm: 0, armYaw: -5, fore: 0, foreYaw: -5, blade: 2, yaw: 4, hand: -105 };
const AT_SIDE = { arm: -11, armYaw: -5, fore: -11, foreYaw: -5, blade: -26, yaw: 4, hand: -110 };
const AT_INNER_FACE = { lean: 4, arm: 3, armYaw: -4, fore: 3, foreYaw: -4, blade: 3, yaw: -4, hand: 90 };
const AT_CHEST = { lean: 4, arm: -5, armYaw: -4, fore: -5, foreYaw: -4, blade: -6, yaw: -6, hand: 45 };
const AT_BELLY = { lean: 4, arm: -12, armYaw: -4, fore: -12, foreYaw: -4, blade: -24, yaw: -6, hand: 135 };

const TO_HEAD_STRAIGHT = {
  first: [["First count: the arm bends at the elbow", 260, { arm: -8, armYaw: -14, fore: 50, foreYaw: 6, blade: 58, yaw: 4, hand: -15 }]],
  held: ["First count: the forearm and the sabre upright beside the right temple", 240, { arm: -31, armYaw: -34, fore: 88, foreYaw: 16, blade: 88, yaw: 0, hand: 15 }],
  second: [["Second count: vigorously forward", 130, { arm: -8, armYaw: -14, fore: 46, foreYaw: 6, blade: 60, yaw: 3, hand: 0 }]],
  end: ["The arm stretched out, the edge down: at the head", 130, AT_HEAD],
};
const TO_HEAD_INSIDE = {
  first: [
    ["First count: the hand passes into the first position, the edge up", 300, { ...THIRD, hand: -180 }],
    ["The point and the forearm go down, the elbow rising out to the right", 260, { arm: 5, armYaw: -14, fore: -52, foreYaw: 34, blade: -66, yaw: 27, hand: -165 }],
    ["Round in a circle from the elbow, the edge turning back", 210, { arm: 24, armYaw: -9, fore: -97, foreYaw: 58, blade: -118, yaw: 38, hand: 120 }],
  ],
  held: ["First count: the fist over the left temple, seeing out under the arm (Fig. 12)", 230, { arm: 42, armYaw: -25, fore: 129, foreYaw: 60, blade: -141, yaw: 40, hand: 0 }],
  second: [
    ["Second count: the forearm turns on in its circle", 150, { arm: 36, armYaw: -28, fore: 110, foreYaw: 55, blade: 140, yaw: 36, hand: 0 }],
    ["Over and forward, the elbow in its place", 130, { arm: 22, armYaw: -22, fore: 62, foreYaw: 26, blade: 84, yaw: 11, hand: 0 }],
  ],
  end: ["The arm stretched like a cut, the edge down: at the head", 140, AT_HEAD],
};
const TO_HEAD_OUTSIDE = {
  first: [
    ["First count: the edge turns to the left and up, the 4/1", 320, { ...THIRD, hand: 135 }],
    ["The arm bends, and the point goes down on the outside", 260, { arm: 10, armYaw: -20, fore: -34, foreYaw: -20, blade: -56, yaw: -44, hand: 150 }],
    ["The elbow turns to the right and up", 210, { arm: 4, armYaw: -8, fore: 96, foreYaw: -48, blade: -122, yaw: -40, hand: -75 }],
  ],
  held: ["First count: the edge up, the hand at the right temple (Fig. 11)", 220, { arm: 22, armYaw: -16, fore: 137, foreYaw: 11, blade: -145, yaw: -1, hand: 0 }],
  second: [["Second count: the forearm turns on in its circle, over and forward", 170, { arm: 14, armYaw: -12, fore: 84, foreYaw: 4, blade: 98, yaw: 0, hand: 15 }]],
  end: ["The arm springs out like a cut, the edge down: at the head", 150, AT_HEAD],
};
const TO_OUTER_FACE = {
  first: [
    ["First count: the arm bends, and the elbow rises outward to the right", 260, { arm: 4, armYaw: -22, fore: 3, foreYaw: 44, blade: 2, yaw: 46, hand: -135 }],
    ["The sabre goes round by the left, level", 200, { arm: 12, armYaw: -38, fore: 70, foreYaw: 80, blade: 90, yaw: 80, hand: 0 }],
  ],
  held: ["First count: the forearm and the sabre level, the hand in front of the neck (Fig. 13)", 200, { arm: 19, armYaw: -50, fore: 150, foreYaw: 74, blade: 180, yaw: 63, hand: 30 }],
  second: [
    ["Second count: the elbow stretches springily", 140, { arm: 12, armYaw: -38, fore: 70, foreYaw: 80, blade: 90, yaw: 80, hand: 0 }],
    ["Round by the left and forward, level", 120, { arm: 5, armYaw: -20, fore: 4, foreYaw: 40, blade: 2, yaw: 44, hand: -135 }],
  ],
  end: ["The point in the high line, the edge slightly up: at the outer face", 130, AT_OUTER_FACE],
};
const TO_SIDE = {
  first: [
    ["First count: the arm bends, and the elbow rises outward to the right", 260, { arm: -8, armYaw: -20, fore: -14, foreYaw: 44, blade: -6, yaw: 46, hand: -120 }],
    ["The sabre goes round by the left, lower", 200, { arm: -13, armYaw: -30, fore: -80, foreYaw: 78, blade: -90, yaw: 72, hand: 165 }],
  ],
  held: ["First count: as for the face, but at the height of the breastbone (Fig. 14)", 200, { arm: -17, armYaw: -38, fore: -140, foreYaw: 71, blade: -140, yaw: 62, hand: 120 }],
  second: [
    ["Second count: the elbow stretches", 140, { arm: -13, armYaw: -30, fore: -80, foreYaw: 78, blade: -90, yaw: 72, hand: -180 }],
    ["Round by the left and forward", 120, { arm: -11, armYaw: -18, fore: -18, foreYaw: 40, blade: -26, yaw: 44, hand: -120 }],
  ],
  end: ["The point in the low line, the edge slightly up: at the side", 130, AT_SIDE],
};
// F) and G) have the same first count.
const FROM_THE_RIGHT = {
  first: [["First count: the forearm bends at the elbow, and the elbow turns up", 280, { lean: 0, arm: 6, armYaw: -10, fore: 58, foreYaw: 2, blade: 84, yaw: 2, hand: -15 }]],
  held: ["First count: the hand at the right side of the head (Fig. 15)", 260, { lean: 0, arm: 2, armYaw: -28, fore: 142, foreYaw: 13, blade: -155, yaw: 16, hand: -15 }],
  round: [
    ["Second count: outward and round by the right", 190, { lean: -2, arm: 8, armYaw: -22, fore: 100, foreYaw: -40, blade: 150, yaw: -60, hand: 0 }],
    ["Forward, with a bend of the waist", 130, { lean: 1, arm: 6, armYaw: -14, fore: 48, foreYaw: -50, blade: 70, yaw: -76, hand: -15 }],
  ],
};
const fromTheRight = (last, end) => ({ first: FROM_THE_RIGHT.first, held: FROM_THE_RIGHT.held, second: [...FROM_THE_RIGHT.round, last], end });
const TO_INNER_FACE = fromTheRight(["The arm stretches like a cut", 110, { lean: 3, arm: 5, armYaw: -8, fore: 14, foreYaw: -24, blade: 10, yaw: -48, hand: 105 }], ["The edge to the left, the fourth position: at the inner face", 130, AT_INNER_FACE]);
const TO_CHEST = fromTheRight(["The arm stretches, slanting to the left and down", 110, { lean: 3, arm: 0, armYaw: -8, fore: 6, foreYaw: -24, blade: 4, yaw: -48, hand: 105 }], ["The edge to the left and down, the 3/4: at the chest", 130, AT_CHEST]);
const TO_BELLY = fromTheRight(["The arm stretches, lower, slanting to the left and up", 120, { lean: 3, arm: -6, armYaw: -8, fore: -2, foreYaw: -26, blade: -12, yaw: -50, hand: 105 }], ["The edge to the left and up, the 4/1: at the belly", 140, AT_BELLY]);

const swing = (letter, id, name, pages, note, camera, steps) => solo(SWINGS, `swing-${id}`, `${letter}) ${name}`, inTheBook(`4 ${letter}`, pages), note, camera, steps);
const TWICE = "It is made once in its two counts, and then once in one movement. The timing is this page's choice.";

// ---------- The invitations, §5 ----------

const INVITED = [
  ["prime", "The prime invitation: the inner side is covered, the side, the outer face and the arm open"],
  ["seconde", "The seconde invitation: the side is covered, the whole head and the inner side open"],
  ["tierce", "The tierce invitation: the outer side of the head and the arm are covered"],
  ["quarte", "The quarte invitation: the inner side is covered, the head and the whole outer side open"],
  ["quinte", "The quinte invitation: the head is covered from above, the side and the inner openings open"],
];

// ---------- The scenes, in the book's order ----------
export const ARLOW_MOVEMENTS = [
  solo(
    FEET,
    "salute",
    "The simple salute",
    inTheBook(3, "pp. 10–11"),
    "One fencer alone, from the first position: the four movements of the salute that comes before all fencing and every exercise. The sabre is raised level into the high line; the arm bends and brings it upright, the edge to the left and the basket to the right of the right eye; it is lowered again, the arm stretched out level; and with the edge turned to the right again the fencer goes back to the first position. The left hand holds the mask at the left side of the chest, which is not drawn. The timing is this page's choice.",
    145,
    [...SALUTE, ...saluteEnd("4. The edge turns to the right again")],
  ),
  solo(
    FEET,
    "salute-audience",
    "The salute when there is an audience",
    inTheBook(3, "p. 11"),
    "One fencer alone. The salute for the opponent comes first, without its end: after the third movement the sabre is raised again, as in the second, and stretched out to the left; then raised in the same way again and, the edge turning to the right, stretched out to the right; and then the fencer goes back to the first position. The book says nothing of the body and the eyes; here they turn a little with the sabre. The timing is this page's choice.",
    145,
    [
      ...SALUTE,
      { label: "Raised again, as in the second movement", ms: 600, hold: 250, A: saluting(UPRIGHT) },
      { label: "Stretched out to the left", ms: 700, hold: 500, A: saluting(OUT_LEFT) },
      { label: "Raised in the same way again", ms: 700, hold: 250, A: saluting(UPRIGHT) },
      { label: "The edge turning to the right, stretched out toward the right side", ms: 750, hold: 500, A: saluting(OUT_RIGHT) },
      { label: "The sabre comes forward", ms: 520, A: saluting({ arm: -2, armYaw: -14, fore: 4, foreYaw: -20, blade: 6, yaw: -20, hand: -105, turn: 42, look: -8 }) },
      ...saluteEnd("And down"),
    ],
  ),
  solo(
    FEET,
    "fencing-stance",
    "The fencing stance: the tierce guard and the seconde guard",
    inTheBook(3, "pp. 11–13"),
    "One fencer alone. From the first position the fencing stance is taken in two counts: the sabre goes into the high line; then the knees bend until they are over the toes, the right foot goes two foot-lengths straight forward, the bearing of the body unchanged, and is put down with a light stamp of the heel, the signal. In the tierce guard the point is directed at the opponent's right eye, the edge to the right and down. The seconde guard has the same feet and the same body, the edge to the right and up and the point at the opponent's hip. The timing is this page's choice.",
    145,
    [
      { label: "First position", hold: 700, A: first() },
      { label: "One: the sabre into the high line", ms: 650, hold: 500, A: high() },
      { label: "Two: the knees bend until they are over the toes", ms: 420, hold: 60, A: high({ hipX: 12, hipY: 84, kneeOut: 60 }) },
      { label: "The right foot goes two foot-lengths straight forward", ms: 260, A: guard(AT, { hipX: 28, hipY: 80, footF: 56, liftF: 6, arm: -18, blade: 14 }) },
      { label: "Put down with a light stamp of the heel: the tierce guard", ms: 180, hold: 1200, A: guard(AT) },
      { label: "The seconde guard: the edge to the right and up, the point at the opponent's hip", ms: 420, hold: 1200, A: { pose: "secondeGuard", x: AT } },
      { label: "Back into the tierce guard", ms: 420, hold: 900, A: guard(AT) },
    ],
  ),
  solo(
    FEET,
    "steps",
    "Step forward and step back",
    inTheBook(3, "pp. 13–15"),
    "One fencer alone, from the tierce guard: two steps forward and two back, each about a foot-length, though the book lets a step be shorter or longer as it is needed. Forward, the right foot goes first, on the heel, and the left steps after it with a light stamp and takes the weight; back, the left foot goes first, and the right comes back with a light stamp of the heel. The body is held unchanged. The timing is this page's choice.",
    180,
    [inGuard(50), ...forward(50), ...forward(50 + FOOT), ...back(50 + 2 * FOOT), ...back(50 + FOOT)],
  ),
  solo(
    FEET,
    "lunges",
    "Lunge, lunge back and repeated lunge",
    inTheBook(3, "pp. 14–17"),
    "One fencer alone, from the tierce guard. In the lunge the left leg is stretched suddenly at the knee and the right foot steps forward about two feet, on the heel, the bearing of the upper body unchanged; and the fencer goes back into the stance at once. In the lunge back it is the left foot that steps, backward. The repeated lunge follows an opponent who goes far back: the left foot is drawn after the right, and another lunge follows. The hand stays in the tierce guard, as the book has the foot movements practised. The timing is this page's choice.",
    180,
    [inGuard(60), ...lunge(60), ...recover(60), ...lungeBack(60), ...recover(60 - LUNGE_STEP), ...lunge(60 - LUNGE_STEP), ...lungeAgain(60 - LUNGE_STEP), ...recover(60)],
  ),
  solo(
    FEET,
    "rushes",
    "The step-rush and the jump-rush (balestra)",
    inTheBook(3, "pp. 15–16"),
    "One fencer alone, from the tierce guard: the two movements for attacking from the long distance. The step-rush is a step forward and a lunge, the left foot carried quickly after the right and stretched springily together with its stamp. The jump-rush is a jump forward and a lunge: both feet jump at once, the right touches the ground a moment earlier, and the left stretches as soon as it lands. Done well, the book says, it takes no more time than the simple lunge. The timing is this page's choice.",
    180,
    [
      inGuard(50),
      ...forward(50, "“Step-rush!”").map((step, i) => (i === 2 ? { label: "The left foot is carried quickly after it, and stamps", ms: 180, A: step.A } : { ...step, hold: 0 })),
      ...lunge(50 + FOOT, "And stretches springily at once, into the lunge"),
      ...recover(50 + FOOT),
      ...jumpRush(50 + FOOT),
      ...recover(50 + FOOT + LUNGE_STEP),
    ],
  ),
  swing("A", "head-straight", "The head cut with a straight (coupé) swing", "pp. 21–22", `One fencer alone, from the high line, the hand in the third position. The arm bends at the elbow and raises the forearm and the sabre upright beside the right temple; then it is stretched out vigorously, the edge down, at the head of the imagined opponent. The book points to Fig. 11 for the first count, but in the photograph the blade hangs back behind the head, as in exercise C; here the words are followed. ${TWICE}`, 145, exercise(TO_HEAD_STRAIGHT)),
  swing("B", "head-inside", "The head cut with a swing on the inside", "p. 22", `One fencer alone, from the high line. The hand passes into the first position and the point goes down together with the forearm; the elbow rises out to the right, and the forearm describes a circle from it, the edge turning back, until the fist is over the left temple and the fencer sees out under the arm (Fig. 12). Then the forearm turns on in the same circle, and the arm is stretched like a cut at the head of the imagined opponent. ${TWICE}`, 180, exercise(TO_HEAD_INSIDE)),
  swing("C", "head-outside", "The head cut with a swing on the outside", "p. 23", `One fencer alone, from the high line. The edge turns to the left and up, the 4/1; the arm bends and lets the point down on the outside, while the elbow turns to the right and up until the edge faces up and the hand is at the right temple (Fig. 11). Then the forearm turns on in its circle and springs out like a cut at the head. ${TWICE}`, 145, exercise(TO_HEAD_OUTSIDE)),
  swing("D", "outer-face", "The outer-face cut with a swing", "p. 23", `One fencer alone, from the high line. The arm bends and the elbow rises outward to the right, bringing the forearm and the sabre level, the hand in front of the neck (Fig. 13). Then, the upper arm still, the elbow stretches springily and directs the sabre at the outer face, the edge slightly up and the point in the high line. ${TWICE}`, 180, exercise(TO_OUTER_FACE)),
  swing("E", "side", "The side cut with a swing", "pp. 23–24", `One fencer alone, from the high line. As the cut at the outer face, only that the forearm and the sabre are brought to the height of the breastbone (Fig. 14), and stretched out from there at the side, the edge slightly up and the sabre in the low line. In the photograph the blade slopes down toward the left hip, as it does here. ${TWICE}`, 180, exercise(TO_SIDE)),
  swing("F", "inner-face", "The inner-face cut with a swing", "p. 24", `One fencer alone, from the high line. The forearm bends and the elbow turns up, bringing the hand to the right side of the head (Fig. 15). Then the forearm is stretched like a cut at the inner face, with the help of the wrist and a bend of the waist, the edge to the left, the fourth position. The book calls the first count level and has the elbow turned up to the left; the photograph, which is followed here, shows the elbow out on the right and the blade hanging back behind the shoulders. ${TWICE}`, 145, exercise(TO_INNER_FACE)),
  swing("G", "chest-and-belly", "The chest and belly cuts with a swing", "p. 24", "One fencer alone, from the high line. Both are made as the cut at the inner face, with the same first count (Fig. 15); only the direction of the second is another. For the chest the sabre and its edge slant to the left and down, the 3/4; for the belly to the left and up, the 4/1. Each is made in its two counts. The timing is this page's choice.", 145, [
    start("The sabre in the high line, the hand in the third position, the edge down"),
    ...inTwoCounts(TO_CHEST),
    backToHighLine(),
    ...inTwoCounts(TO_BELLY),
    backToHighLine(),
  ]),
  solo(
    INVITATIONS,
    "invitations",
    "The five invitations, each from the tierce guard",
    inTheBook(5, "pp. 26–28"),
    "One fencer alone. From the tierce guard the sabre goes into each of the five invitations and back: prime, seconde, tierce, quarte and quinte. Each covers one part of the body and gives another away on purpose, to draw the opponent's attack there. They are the same positions as the parries; the difference is that in an invitation the sabre rests and waits, while a parry moves in front of a cut or a thrust already begun. The way into each and the timing are this page's choice.",
    112,
    [inGuard(60), ...INVITED.flatMap(([name, label]) => [
      { label, ms: 480, hold: 1200, A: { pose: `${name}Invitation`, x: 60 } },
      { label: "Back into the tierce guard", ms: 420, hold: 400, A: guard(60) },
    ])],
  ),
];
