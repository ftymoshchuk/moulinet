// The movements one fencer practises alone in Leszák Károly's Kardvívás (1906), as solo scenes for the practice library: the
// sabre swings (§10), the parry swings (§12) and the foot and body movements (§14), from the translation in
// sources/kardvivas-1906. Here too is what these scenes share with the air cuts (aircuts.js) and with the book's pair
// exercises (pairs.js and binds.js): the lunge, the sabre positions with the point outside the line, and the circles of the parry swings.
//
// The steps are poses as library.js has them (see there for what each number means), in the book's order and named with its
// words. The book describes each movement without saying how long it takes; the times here are this page's own.

export const BOOK = "Book";
export const inTheBook = (section, pages) => `Leszák Károly, Kardvívás (1906), §${section}, ${pages}`;

export const LUNGE = { hipX: 83.1, hipY: 54.6, footF: 133 };

// The five sabre positions with the point outside the line, each set over the pose of the position. It is how the sabre is
// held for an invitation (§19), and where a parry swing takes it: a swing is a parry swing because the point goes further out
// of the line than in the position (§12). The arm is held as the book's photographs of the invitations have it (Figs. 18 to
// 23): further out than in the position for seconde, prime and quinte.
export const INVITATIONS = {
  tierce: { arm: -32, fore: 6, blade: 40, yaw: -24 },
  seconde: { arm: 0, armYaw: -8, fore: -10, foreYaw: 7, blade: -20, yaw: -22 },
  prime: { arm: -38, armYaw: 20, fore: 8, foreYaw: 26, blade: -55, yaw: 40 },
  quarte: { yaw: 50 },
  quinte: { arm: -20, fore: 66, blade: 20, yaw: 66 },
};

// Between prime position and any other the forearm, folded across in front of the chest, opens as the hand goes forward, and the
// blade hangs all the while: the hand goes round by the left on the way, there and back, or the wrist would have to bend too far.
export const PRIME_ON_THE_WAY = { arm: -12, armYaw: 15, fore: -6, foreYaw: 46, blade: -80, yaw: 69, hand: -180 };

export const named = (word) => word[0].toUpperCase() + word.slice(1);
// The kinds of movement, as the practice library has them under headings.
const [SWINGS, PARRY_SWINGS, FOOTWORK] = ["Sabre swings", "Parry swings", "Foot and body movements"];
export const solo = (group, id, name, event, note, camera, steps) => ({ id, section: "leszak", group, phrase: { name, source: BOOK, event, note, camera, solo: true, steps } });

// ---------- The sabre swings, §10 ----------
//
// All from the basic stance, by the forearm from the elbow and the upper arm from the shoulder: the blade keeps much the same
// angle to the forearm, and the hand turns with it so that the edge leads as the sabre comes forward. The elbow folds as the
// sabre goes back, and the point is behind the body for a moment. An inner swing goes round on the left, across the body; an
// outer swing on the right, where the body arches (`lean`) to help it.
//
// Each step is the blade and the arm at one point of the swing: passed through without stopping, but for the end. A blade
// that swings round level (to the face, to the chest) goes by way of straight out to the side, where `blade` turns through a
// right angle or more while the blade itself hardly moves.
//
// The shoulders give with the arm, a few degrees: the sword shoulder comes forward as the sabre goes round by the left, and
// goes back as it goes round by the right. The book does not say so; a body quite rigid behind the arm looks like a doll's.
const SWING_AT = 90;
// `SHOULDERS` is how far they are turned in the basic stance (its `turn`).
const SHOULDERS = 45;
export const givingWith = ({ armYaw = 0, foreYaw = 0 }) => Math.round(SHOULDERS + Math.min(10, Math.max(-10, 0.4 * armYaw + 0.15 * foreYaw)));
const upright = (adj) => (adj ? { pose: "basicStance", x: SWING_AT, adj: { turn: givingWith(adj), ...adj } } : { pose: "basicStance", x: SWING_AT });
const through = (label, ms, adj) => ({ label, ms, A: upright(adj) });
const swingEnds = (label, ms, adj) => ({ label, ms, hold: 900, A: upright(adj) });
const inBasicStance = () => ({ label: "Basic stance", hold: 700, A: upright() });
const backInBasicStance = () => ({ label: "Back in basic stance", ms: 600, hold: 700, A: upright() });
// Where the swings end: the arm out, the basket level with the shoulder, and the hand as the book has it for each target.
const AT_HEAD = { blade: 42, yaw: 0, hand: 0 };
const AT_SIDE = { blade: -33, yaw: 0, hand: -135 };
const AT_CHEST = { blade: 4, yaw: -28, hand: 45 };
const AT_FACE_FROM_LEFT = { arm: 10, fore: 12, blade: 0, yaw: 0, hand: -90 };
const AT_FACE_FROM_RIGHT = { arm: 14, fore: 16, blade: 8, yaw: -26, hand: 45 };

const INNER_SWINGS = [
  { label: "To the head: the hand turns to the 1st attitude, the edge up", ms: 350, hold: 200, A: upright({ yaw: 5, hand: -180 }) },
  through("The point sinks", 260, { arm: -3, armYaw: -7, fore: -17, foreYaw: 32, blade: -58, yaw: 38, hand: -147 }),
  through("Round in front of the left hip, the elbow bending", 200, { arm: -10, armYaw: 14, fore: -95, foreYaw: 43, blade: -131, yaw: 58, hand: 165 }),
  through("Past the chest, the point behind the body", 180, { arm: -2, armYaw: 20, fore: -179, foreYaw: 40, blade: 178, yaw: 59, hand: 30 }),
  through("Up past the face", 160, { arm: 5, armYaw: 10, fore: 120, foreYaw: 43, blade: 124, yaw: 38, hand: -15 }),
  through("Over and forward, the edge leading", 130, { arm: 15, fore: 48, foreYaw: 4, blade: 85, yaw: 11, hand: 1 }),
  swingEnds("Inner swing to the head: the arm out, the edge forward, the blade at an obtuse angle", 140, AT_HEAD),
  backInBasicStance(),
  through("To the side: the point rises and comes back toward the fencer", 260, { arm: 6, armYaw: 25, fore: 9, foreYaw: 28, blade: 80, yaw: 22, hand: 15 }),
  through("Past the face", 200, { arm: 4, armYaw: 45, fore: 8, foreYaw: 49, blade: 140, yaw: 42, hand: 45 }),
  through("Past the left shoulder, the point behind the body", 170, { arm: 2, armYaw: 12, fore: 174, foreYaw: 49, blade: -168, yaw: 46, hand: 75 }),
  through("Down past the left hip", 150, { arm: -5, armYaw: 12, fore: -79, foreYaw: 66, blade: -112, yaw: 56, hand: 150 }),
  through("Forward and up", 130, { fore: -29, foreYaw: 23, blade: -62, yaw: 24, hand: -165 }),
  swingEnds("Inner swing to the side: the edge up to the right, the point level with the right hip", 140, AT_SIDE),
  backInBasicStance(),
  through("To the face from the left: the point rises and comes back", 260, { arm: 12, armYaw: 16, fore: 16, foreYaw: 24, blade: 60, yaw: 28, hand: -15 }),
  through("Past the face", 200, { arm: 11, armYaw: 14, fore: 60, foreYaw: 50, blade: 135, yaw: 41, hand: 30 }),
  through("Past the left shoulder, the point behind the body", 170, { arm: 5, armYaw: 10, fore: 176, foreYaw: 48, blade: 178, yaw: 44, hand: 40 }),
  through("Round by the left, at the height of the shoulder", 150, { arm: 5, armYaw: 9, fore: 60, foreYaw: 80, blade: 90, yaw: 82, hand: 30 }),
  through("Forward, level", 130, { arm: 8, armYaw: 5, fore: 8, foreYaw: 34, blade: 4, yaw: 46, hand: -150 }),
  swingEnds("Inner swing to the face from the left: the basket at chin height, the edge to the right", 140, AT_FACE_FROM_LEFT),
  backInBasicStance(),
];

const OUTER_SWINGS = [
  { label: "To the head: the hand turns to the 4th attitude, the palm up", ms: 350, hold: 200, A: upright({ yaw: 0, hand: 90 }) },
  through("The elbow bends, and the sabre goes to the right", 240, { lean: -2, arm: -14, armYaw: -5, fore: 6, foreYaw: -37, blade: -30, yaw: -44, hand: 135 }),
  through("Right and back, the body arching", 190, { lean: -5, arm: -47, armYaw: 2, fore: 107, foreYaw: -55, blade: -96, yaw: -67, hand: -105 }),
  through("The point behind the body", 170, { lean: -7, arm: -25, armYaw: -6, fore: 161, foreYaw: -55, blade: -179, yaw: -52, hand: -60 }),
  through("Up in an arc beside the right side of the face", 160, { lean: -5, arm: 15, armYaw: -19, fore: 96, foreYaw: -18, blade: 130, yaw: -26, hand: -5 }),
  through("Over and forward, the edge leading", 130, { lean: -2, arm: 13, armYaw: -3, fore: 40, foreYaw: -7, blade: 86, yaw: -6, hand: -15 }),
  swingEnds("Outer swing to the head: the arm out, the edge forward, the blade at an obtuse angle", 140, AT_HEAD),
  backInBasicStance(),
  through("To the chest: the forearm raises the sabre", 280, { lean: -1, arm: 4, armYaw: -4, fore: 46, foreYaw: -3, blade: 80, yaw: 0, hand: -15 }),
  through("To the right temple, the upper arm level, the point behind the body", 280, { lean: -5, arm: 0, armYaw: -8, fore: 112, foreYaw: -12, blade: 166, yaw: -36, hand: -15 }),
  through("Outward, the body arching", 200, { lean: -7, arm: 0, armYaw: -14, fore: 96, foreYaw: -48, blade: 152, yaw: -66, hand: 0 }),
  through("Round by the right", 150, { lean: -4, arm: 0, armYaw: -12, fore: 40, foreYaw: -54, blade: 60, yaw: -78, hand: 0 }),
  through("Forward, toward the chest", 120, { lean: -1, arm: 0, armYaw: -5, fore: 11, foreYaw: -24, blade: 10, yaw: -54, hand: 105 }),
  swingEnds("Outer swing to the chest: the edge down to the left, the blade out at an obtuse angle", 140, AT_CHEST),
  backInBasicStance(),
  through("To the face from the right: the forearm raises the sabre", 280, { lean: -1, arm: 10, fore: 52, foreYaw: 1, blade: 84, yaw: 0, hand: 0 }),
  through("To the right temple, the point behind the body", 280, { lean: -5, arm: 6, armYaw: -8, fore: 111, foreYaw: -14, blade: 160, yaw: -36, hand: -15 }),
  through("Outward, the body arching", 200, { lean: -7, arm: 16, armYaw: -16, fore: 96, foreYaw: -46, blade: 146, yaw: -66, hand: 0 }),
  through("Round by the right, higher", 150, { lean: -4, arm: 17, armYaw: -15, fore: 46, foreYaw: -52, blade: 70, yaw: -76, hand: 0 }),
  through("Forward, toward the face", 120, { lean: -1, arm: 14, armYaw: -6, fore: 23, foreYaw: -24, blade: 18, yaw: -52, hand: 90 }),
  swingEnds("Outer swing to the face from the right: as to the chest, but higher", 140, AT_FACE_FROM_RIGHT),
  backInBasicStance(),
];

// A short swing goes back and comes forward along the same path, faster: `back` is the swing-back, which the book
// photographs, `on` what it passes through to get there, and it comes forward through the same poses, or the same turned a
// little further into the hand it ends with.
const shortSwing = ({ from, on, back, forward = on, end }) => [
  { ms: 350, hold: 300, ...from },
  ...on,
  { ms: 250, hold: 900, ...back },
  ...forward.toReversed().map((step, i) => ({ ...step, label: i === 0 ? "Forward along the same path, faster" : "Straight on forward", ms: i === 0 ? 150 : 120 })),
  { ms: 130, hold: 900, ...end },
  backInBasicStance(),
];
const SHORT_SWINGS = [
  ...shortSwing({
    from: { label: "To the head: the hand in the 3rd attitude, the edge down", A: upright({ yaw: 0, hand: 0 }) },
    on: [through("The elbow rises and the forearm bends back", 280, { arm: 8, armYaw: -4, fore: 60, foreYaw: -4, blade: 92, yaw: -8, hand: 0 })],
    back: { label: "The sabre behind the back, the point sinking (the book's Fig. 4)", A: upright({ arm: 16, armYaw: -10, fore: 128, foreYaw: 4, blade: -168, yaw: 6, hand: 0 }) },
    end: { label: "Short swing to the head: the sabre is back where it began", A: upright({ yaw: 0, hand: 0 }) },
  }),
  ...shortSwing({
    from: { label: "To the side: the hand in the 2nd attitude, the edge to the right", A: upright({ yaw: 0 }) },
    on: [
      through("The forearm swings in across the body", 230, { arm: -2, armYaw: 4, fore: -2, foreYaw: 40, blade: 0, yaw: 50, hand: -135 }),
      through("The blade goes round by the left", 190, { arm: 0, armYaw: 8, fore: 60, foreYaw: 80, blade: 90, yaw: 82, hand: 10 }),
    ],
    back: { label: "The blade slants across the body, the elbow as high as the shoulder (the book's Fig. 5)", A: upright({ arm: 2, armYaw: 10, fore: 180, foreYaw: 46, blade: -154, yaw: 44, hand: 75 }) },
    forward: [
      through("", 0, { arm: -2, armYaw: 4, fore: -4, foreYaw: 36, blade: -10, yaw: 46, hand: -150 }),
      through("", 0, { arm: 0, armYaw: 8, fore: 60, foreYaw: 80, blade: 90, yaw: 82, hand: 30 }),
    ],
    end: { label: "Short swing to the side: straight forward, the edge up to the right", A: upright(AT_SIDE) },
  }),
  ...shortSwing({
    from: { label: "To the face from the left: the hand in the 2nd attitude again", A: upright({ yaw: 0 }) },
    on: [
      through("The forearm bends in toward the left shoulder", 230, { arm: 0, armYaw: 4, fore: 2, foreYaw: 40, blade: 2, yaw: 50, hand: -135 }),
      through("The blade goes round by the left, level", 190, { arm: 2, armYaw: 8, fore: 60, foreYaw: 80, blade: 90, yaw: 82, hand: 10 }),
    ],
    back: { label: "Shoulder, elbow and blade in one level plane, the point backward (the book's Fig. 6)", A: upright({ arm: 2, armYaw: 10, fore: 178, foreYaw: 46, blade: 180, yaw: 44, hand: 75 }) },
    forward: [
      through("", 0, { arm: 8, armYaw: 4, fore: 10, foreYaw: 36, blade: 4, yaw: 46, hand: -150 }),
      through("", 0, { arm: 4, armYaw: 8, fore: 60, foreYaw: 80, blade: 90, yaw: 82, hand: 30 }),
    ],
    end: { label: "Short swing to the face: from the left, the edge up to the right", A: upright({ ...AT_FACE_FROM_LEFT, hand: -135 }) },
  }),
];

// ---------- The parry swings, §12 ----------
//
// In the fencing stance, with the feet and the body still, as the book has them practised at first. The openings each one
// covers are the book's. A simple one goes the shortest way, which is what the book means by a simple parry (§32). A counter
// goes right round and back into the invitation it left, in the direction the book gives for each; a half-counter goes half
// of that circle, and from there the shortest way into another position.
const PARRY_AT = 60;
// From nearly in front of the fencer, as the book's photographs of the positions are taken: how far out of the line the point
// goes, which is what makes a parry swing, is seen best from there.
const PARRY_CAMERA = 112;
export const COVERED = {
  tierce: "the outer upper openings",
  seconde: "the outer lower openings",
  prime: "the inner lower openings",
  quarte: "the inner upper openings",
  quinte: "the head",
};
const POSITIONS = Object.keys(COVERED);
const swungTo = (position, adj) => ({ pose: position, x: PARRY_AT, adj: { ...INVITATIONS[position], ...adj } });

const simpleParrySwings = (from) =>
  solo(
    PARRY_SWINGS,
    `book-parry-swings-${from}`,
    `Simple parry swings from ${from}`,
    inTheBook(12, "p. 12"),
    `One fencer alone, in the fencing stance, the feet and the body still. From ${from} the sabre swings into each of the other four positions in turn, and back each time along the same path. In a parry swing the point goes further out of the line than in the position, so that it could turn a cut or a thrust aside; each step says which openings are then covered. The book has five sets like this one, one from each position: 5 × 4 = 20 swings. It says of the simple parry (§32) that it goes the shortest way. The timing is this page's choice.`,
    PARRY_CAMERA,
    [
      { label: `${named(from)} position`, hold: 700, A: { pose: from, x: PARRY_AT } },
      ...POSITIONS.filter((into) => into !== from).flatMap((into) => [
        { label: `${named(into)} parry swing: ${COVERED[into]} are covered`.replace("the head are", "the head is"), ms: 340, hold: 700, A: swungTo(into) },
        { label: `Back along the same path into ${from}`, ms: 340, hold: 500, A: swungTo(from) },
      ]),
    ],
  );

// The circles, each a list of passing steps: what the point does, how long it takes, and the arm and the blade there.
const passing = (position) => ([label, ms, adj]) => ({ label, ms, A: swungTo(position, adj) });
export const COUNTERS = {
  tierce: [
    ["Counter-tierce: the point goes outward and down", 170, { arm: -33, fore: 2, foreYaw: -4, blade: 10, yaw: -36, hand: 60 }],
    ["Under", 130, { arm: -39, fore: -11, blade: -9, yaw: -14, hand: 45 }],
    ["Inward", 120, { arm: -40, armYaw: 2, fore: -7, foreYaw: 17, blade: 1, yaw: 16, hand: 7 }],
    ["Up on the inside", 110, { arm: -34, armYaw: 2, fore: 6, foreYaw: 12, blade: 28, yaw: 28, hand: -30 }],
    ["Over, and out again", 110, { fore: 10, foreYaw: 4, blade: 50, yaw: 2, hand: 0 }],
  ],
  seconde: [
    ["Counter-seconde: the point goes up", 170, { arm: -10, fore: 27, foreYaw: -9, blade: 16, yaw: -12, hand: -60 }],
    ["Inward", 130, { armYaw: 2, fore: 19, foreYaw: 10, blade: 39, yaw: -11, hand: 30 }],
    ["Across to the inside", 120, { armYaw: 4, fore: 16, foreYaw: 12, blade: 26, yaw: 24, hand: -60 }],
    ["Down on the inside", 110, { armYaw: 4, fore: 8, foreYaw: 12, blade: -6, yaw: 28, hand: -90 }],
    ["Under, and out again", 110, { fore: 6, foreYaw: 2, blade: -27, yaw: 4, hand: -150 }],
  ],
  prime: [
    ["Counter-prime: the point goes up", 170, { fore: 24, foreYaw: 28, blade: -8, yaw: 38, hand: -120 }],
    ["Outward", 130, { arm: -22, armYaw: 12, fore: 34, foreYaw: 20, blade: 6, yaw: 22, hand: -105 }],
    ["Across to the outside", 120, { arm: -7, armYaw: 15, fore: 9, foreYaw: -2, blade: -15, yaw: -11, hand: -150 }],
    ["Down on the outside", 110, { arm: -27, armYaw: 14, fore: 10, foreYaw: 9, blade: -43, yaw: -15, hand: -180 }],
    ["Under, and in again", 110, { arm: -21, armYaw: 15, fore: 3, foreYaw: 16, blade: -67, yaw: 15, hand: -156 }],
  ],
  quarte: [
    ["Counter-quarte: the point goes down", 170, { fore: -4, foreYaw: 46, blade: 20, yaw: 47, hand: 15 }],
    ["Under, and outward", 130, { fore: -8, foreYaw: 34, blade: -2, yaw: 20, hand: 40 }],
    ["Across to the outside", 120, { arm: -94, fore: -2, foreYaw: 22, blade: 10, yaw: -12, hand: 45 }],
    ["Up on the outside", 110, { arm: -94, fore: 6, foreYaw: 20, blade: 44, yaw: -18, hand: 20 }],
    ["Over, and in again", 110, { fore: 6, foreYaw: 34, blade: 68, yaw: 14, hand: 35 }],
  ],
  quinte: [
    ["Counter-quinte: the point starts toward the fencer", 180, { arm: -57, armYaw: -7, fore: 102, foreYaw: 24, blade: 129, yaw: 84, hand: -67 }],
    ["Down on the inside", 160, { arm: -23, armYaw: 10, fore: 62, foreYaw: 38, blade: -128, yaw: 59, hand: 75 }],
    ["Under", 140, { arm: -31, armYaw: 3, fore: 20, foreYaw: 28, blade: -79, yaw: 16, hand: 135 }],
    ["Across to the outside", 130, { arm: -13, armYaw: -8, fore: 18, foreYaw: 3, blade: -38, yaw: -25, hand: -165 }],
    ["Up on the outside", 120, { arm: 2, armYaw: -21, fore: 24, foreYaw: -21, blade: 9, yaw: -21, hand: -90 }],
    ["Over, and in again", 120, { fore: 61, foreYaw: 1, blade: 41, yaw: 14, hand: -75 }],
  ],
};
const invitation = (position, label) => ({ label, ms: 500, hold: 600, A: swungTo(position) });
const COUNTER_SWINGS = POSITIONS.flatMap((position, i) => [
  i === 0 ? { label: "Tierce invitation", hold: 700, A: swungTo(position) } : invitation(position, `On into the ${position} invitation`),
  ...COUNTERS[position].map(passing(position)),
  { label: `Back in the ${position} invitation: the circle is complete`, ms: 140, hold: 900, A: swungTo(position) },
]);

// Half of a counter: its first `half` steps, named for where they lead, and the shortest way on. `last` is the end of the
// half, where the hand has begun to turn into the position it goes to.
const halfCounter = ({ from, into, half, last }) => [
  ...COUNTERS[from].slice(0, half).map(passing(from)).map((step, i) => (i ? step : { ...step, label: step.label.replace(/^[^:]+/, `Half-counter-${into}`) })),
  { label: "Half the circle is made", ms: 130, A: swungTo(from, last) },
  { label: `The shortest way into ${into}: ${COVERED[into]} are covered`.replace("the head are", "the head is"), ms: 190, hold: 900, A: swungTo(into) },
];
export const HALF_COUNTERS = [
  { from: "tierce", into: "quinte", half: 2, last: { arm: -36, armYaw: -7, fore: 2, foreYaw: 16, blade: 10, yaw: 28, hand: -30 } },
  { from: "tierce", into: "prime", half: 1, last: { arm: -19, armYaw: -6, fore: -20, foreYaw: 5, blade: -21, yaw: 6, hand: -90 } },
  { from: "quarte", into: "seconde", half: 1, last: { armYaw: -13, arm: -60, fore: -6, foreYaw: 26, blade: -7, yaw: 39, hand: -75 } },
  { from: "seconde", into: "quarte", half: 1, last: { armYaw: -10, arm: -46, fore: 13, foreYaw: 10, blade: 45, yaw: -6, hand: 12 } },
];
const [TIERCE_QUINTE, TIERCE_PRIME, QUARTE_SECONDE, SECONDE_QUARTE] = HALF_COUNTERS.map(halfCounter);
const HALF_COUNTER_SWINGS = [
  { label: "Tierce invitation", hold: 700, A: swungTo("tierce") },
  ...TIERCE_QUINTE,
  invitation("tierce", "Back into the tierce invitation"),
  ...TIERCE_PRIME,
  invitation("quarte", "On into the quarte invitation"),
  ...QUARTE_SECONDE,
  ...SECONDE_QUARTE,
];

// ---------- The foot and body movements, §14 ----------
//
// From the fencing stance, the sabre in tierce position. The book measures a step by the foot, and the lunge and the jump
// forward as "about a step": here a foot is 28 cm, as the shoe is drawn, the lunge is the one the rest of the page has, and
// the jump is as long. "Well back", for the jump backward, is two feet here.
//
// `x` is where the back foot stands, and the front foot is `footF` in front of it, so a foot that stays put while the other
// moves keeps its place on the floor through the step.
export const FOOT = 28;
export const STANCE = 84;
const LUNGE_STEP = LUNGE.footF - STANCE;
const stance = (x, adj) => (adj ? { pose: "tierce", x, adj } : { pose: "tierce", x });
// The arm out for the lunge, the hand as it is in tierce.
const ARM_OUT = { arm: 4, fore: 4, blade: 6, yaw: 0, hand: -45 };
const inLunge = (x, adj) => stance(x, { ...ARM_OUT, ...LUNGE, lean: 12, turn: 72, ...adj });
const start = (x) => ({ label: "Fencing stance, the sabre in tierce position", hold: 700, A: stance(x) });

const forward = (x) => [
  { label: "“Forward – one!” The toe lifts, and the front foot goes forward close over the floor", ms: 200, A: stance(x, { hipX: 46, footF: STANCE + 18, liftF: 5 }) },
  { label: "It comes down on the heel, a foot-length on", ms: 130, hold: 80, A: stance(x, { hipX: 53, footF: STANCE + FOOT }) },
  { label: "The back foot follows, and the weight of the body with it", ms: 260, hold: 600, A: stance(x + FOOT) },
];
const back = (x) => [
  { label: "“Back – one!” The back foot goes a foot-length back, and the weight with it", ms: 260, hold: 80, A: stance(x - FOOT, { hipX: 53, footF: STANCE + FOOT }) },
  { label: "The front foot comes back quickly, and stamps down on the whole sole", ms: 230, hold: 600, A: stance(x - FOOT) },
];
const lunge = (x, command = "“Lunge – one!”") => [
  { label: `${command} The arm goes out, and the body bends forward`, ms: 260, A: stance(x, { ...ARM_OUT, hipX: 47, hipY: 75, lean: 5, turn: 64 }) },
  { label: "The front leg swings out close over the floor, and the back leg straightens", ms: 200, A: stance(x, { ...ARM_OUT, hipX: 63, hipY: 67, footF: 116, liftF: 5, lean: 9, turn: 68 }) },
  { label: "In the lunge: the front shin upright, the back leg straight, its sole flat on the floor", ms: 160, hold: 900, A: inLunge(x) },
];
const position = (x) => [
  { label: "“Position!” The front leg pushes off, and the body comes back", ms: 260, A: stance(x, { arm: -14, fore: 4, blade: 16, hipX: 62, hipY: 67, footF: 118, liftF: 4, lean: 5, turn: 66 }) },
  { label: "The front foot is back in its place: fencing stance", ms: 260, hold: 700, A: stance(x) },
];
const lungeBack = (x, command = "“Lunge back – one!”") => [
  { label: `${command} The arm goes out, the weight on the front leg`, ms: 260, A: stance(x, { ...ARM_OUT, hipX: 47, hipY: 73, lean: 6, turn: 64 }) },
  { label: "The back leg stretches backward", ms: 200, A: stance(x - FOOT, { ...ARM_OUT, hipX: 69, hipY: 65, footF: STANCE + FOOT, liftB: 4, lean: 10, turn: 68 }) },
  { label: "In the lunge, the front foot where it was", ms: 170, hold: 900, A: inLunge(x - LUNGE_STEP) },
];
const jumpForward = (x, command = "“Jump forward – one!”") => [
  { label: `${command} The front foot lifts, the weight on the back foot`, ms: 200, A: stance(x, { hipX: 36, hipY: 74, footF: 90, liftF: 7 }) },
  { label: "The back foot pushes off: both are in the air", ms: 160, A: stance(x + 18, { hipX: 47, hipY: 79, footF: 102, liftF: 9, liftB: 5 }) },
  { label: "The heel of the front foot touches the ground", ms: 130, A: stance(x + 37, { hipX: 46, footF: 96, liftB: 4 }) },
  { label: "And then the back foot", ms: 90, hold: 50, A: stance(x + LUNGE_STEP, { hipY: 74 }) },
];
const jumpBack = (x) => [
  { label: "“Jump back – one!” The knees bend more", ms: 280, hold: 60, A: stance(x, { hipY: 67 }) },
  { label: "Up and well back, both feet at once, the front shin swinging in", ms: 170, A: stance(x - FOOT, { hipX: 39, hipY: 82, footF: 78, liftF: 14, liftB: 9 }) },
  { label: "Both feet land", ms: 170, hold: 50, A: stance(x - 2 * FOOT, { hipY: 73 }) },
];
const upAgain = (x) => ({ label: "In the fencing stance again", ms: 160, hold: 700, A: stance(x) });
// The second half of the double lunge: the back foot comes up into the stance, and the front foot lunges again.
const lungeAgain = (x) => [
  { label: "The back foot comes up closer", ms: 260, A: stance(x + FOOT, { arm: -14, fore: 4, blade: 16, hipX: 52, hipY: 68, footF: LUNGE.footF - FOOT, liftB: 4, lean: 6 }) },
  { label: "Into the fencing stance", ms: 160, hold: 80, A: stance(x + LUNGE_STEP) },
  ...lunge(x + LUNGE_STEP, "And again, forward:"),
];
// A movement that another follows at once is not held at its end.
const straightOn = (steps) => steps.map(({ hold, ...step }, i) => (i === steps.length - 1 || !hold ? step : { ...step, hold }));
const kneesBent = () => [
  { label: "“Bend the knees deeply!”", ms: 700, hold: 300, A: stance(PARRY_AT, { hipY: 58 }) },
  { label: "Up into the stance again", ms: 700, hold: 300, A: stance(PARRY_AT) },
];
const leaning = () => [
  { label: "“In the lunge, lean backward …", ms: 800, hold: 300, A: inLunge(PARRY_AT, { lean: -14, turn: 66 }) },
  { label: "… and forward!”", ms: 900, hold: 300, A: inLunge(PARRY_AT, { lean: 24, turn: 74 }) },
];

// ---------- The scenes, in the book's order ----------
export const MOVEMENTS = [
  solo(
    SWINGS,
    "book-inner-swings",
    "Circular swings, inner: to the head, the side and the face from the left",
    inTheBook(10, "p. 5"),
    "One fencer alone. The three swings that go round on the inside, past the left hip, shoulder and face, each from the basic stance. The sabre goes by the forearm from the elbow and the upper arm from the shoulder, with little movement of the wrist; only bringing it forward takes speed. As it goes back the elbow bends, and the point is behind the body for a moment. The swing to the head goes round downward first, the other two upward first; the one to the face is made at the height of the face and the left shoulder throughout. The book has no picture of the circular swings. The timing is this page's choice.",
    180,
    [inBasicStance(), ...INNER_SWINGS],
  ),
  solo(
    SWINGS,
    "book-outer-swings",
    "Circular swings, outer: to the head, the chest and the face from the right",
    inTheBook(10, "pp. 5–6"),
    "One fencer alone. The three swings that go round on the outside, to the right of the body, each from the basic stance, seen from a little in front. The one to the head goes right and back, and comes up in an arc beside the right side of the face; for the other two the forearm first raises the sabre to the right temple and then swings it outward and forward, to the chest, or higher, to the face. The book says the swings to the head and the chest must be helped by arching the body, and does not say how far: here the body leans back a little. The timing is this page's choice too.",
    145,
    [inBasicStance(), ...OUTER_SWINGS],
  ),
  solo(
    SWINGS,
    "book-short-swings",
    "Short swings: to the head, the side and the face from the left",
    inTheBook(10, "pp. 6–7"),
    "One fencer alone. In a short swing (the book also calls it coupé) the sabre goes back, and comes forward again along the same path, faster. The book photographs the first movement of each, the swing-back; here it is held for a moment, so that it can be compared with the photograph. To the head the sabre goes back over the right shoulder, behind the back; to the side and to the face it goes round by the left, slanting down across the body for the one and level with the shoulder for the other. How long each movement takes is this page's choice.",
    180,
    [inBasicStance(), ...SHORT_SWINGS],
  ),
  ...POSITIONS.map(simpleParrySwings),
  solo(
    PARRY_SWINGS,
    "book-counter-parry-swings",
    "Counter-parry swings: a circle, and back into the same invitation",
    inTheBook(12, "p. 13"),
    "One fencer alone, in the fencing stance. From each of the five invitations the sabre goes round in a circle and comes back into the same invitation. The book gives the way each circle starts: from tierce outward and down, from seconde up and inward, from prime up and outward, from quarte down and outward, and from quinte down, starting toward the fencer. Outward is to the right of a right-handed fencer, the side of the sword arm. How wide the circles are, and the timing, are this page's choice.",
    PARRY_CAMERA,
    COUNTER_SWINGS,
  ),
  solo(
    PARRY_SWINGS,
    "book-half-counter-parry-swings",
    "Half-counter-parry swings: half the circle, then into another position",
    inTheBook(12, "p. 13"),
    "One fencer alone, in the fencing stance. The sabre makes half of the counter-parry's circle, and goes from there the shortest way into another position. The book has four: from tierce into quinte, from tierce into prime, from quarte into seconde and from seconde into quarte. Each is named after the position it ends in. The timing is this page's choice.",
    PARRY_CAMERA,
    HALF_COUNTER_SWINGS,
  ),
  solo(
    FOOTWORK,
    "book-steps",
    "Step forward and step back",
    inTheBook(14, "p. 15"),
    "One fencer alone, from the fencing stance: two steps forward and two back, each a foot-length. Forward, the front foot goes first and comes down on the heel, and the back foot follows with the weight of the body; back, the back foot goes first and the front foot stamps down. The upper body goes with the feet, and stays as it is. The timing is this page's choice.",
    180,
    [start(50), ...forward(50), ...forward(50 + FOOT), ...back(50 + 2 * FOOT), ...back(50 + FOOT)],
  ),
  solo(
    FOOTWORK,
    "book-lunges",
    "Lunge, lunge back and double lunge",
    inTheBook(14, "pp. 15–16"),
    "One fencer alone, from the fencing stance. The lunge forward, and the recovery from it on “Position!”, in which the body does not rise above its height in the stance. The lunge back, in which the back leg stretches backward and the front foot stays where it is; then on “Position!” the back foot stays. And the double lunge: a lunge, the back foot brought up into the fencing stance, and a lunge again. The book says the body is roughly in line with the back leg; its photographs of the lunge show it more upright than that, and so it is here. The timing is this page's choice.",
    180,
    [start(60), ...lunge(60), ...position(60), ...lungeBack(60), ...position(60 - LUNGE_STEP), ...lunge(60 - LUNGE_STEP, "“Double lunge – one!”"), ...lungeAgain(60 - LUNGE_STEP), ...position(60)],
  ),
  solo(
    FOOTWORK,
    "book-jumps",
    "Jump forward and jump back",
    inTheBook(14, "p. 16"),
    "One fencer alone, from the fencing stance. The jump forward goes about a step: the front foot lifts, the back foot pushes off, and the heel of the front foot touches the ground first, then the back foot. For the jump back the knees bend more, and both feet leave the ground at once, up and well back; the front shin swings in toward the thigh to push harder. Both end in the fencing stance. How far back “well back” is, two foot-lengths here, and the timing are this page's choice.",
    180,
    [start(60), ...jumpForward(60), upAgain(60 + LUNGE_STEP), ...jumpBack(60 + LUNGE_STEP), upAgain(60 + LUNGE_STEP - 2 * FOOT)],
  ),
  solo(
    FOOTWORK,
    "book-footwork-combined",
    "Steps and jumps combined with the lunge",
    inTheBook(14, "p. 16"),
    "One fencer alone, from the fencing stance. The book's four combinations, one after another: forward and lunge (patinando), back and lunge, back and lunge back, and jump forward and lunge (ballestra), each followed by “Position!”. The second movement starts as soon as the first is done. The timing is this page's choice.",
    180,
    [
      start(60),
      ...straightOn(forward(60)).map((step, i) => (i ? step : { ...step, label: "“Forward and lunge – one!” The front foot goes forward, close over the floor" })),
      ...lunge(60 + FOOT, "Straight on into the lunge:"),
      ...position(60 + FOOT),
      ...straightOn(back(60 + FOOT)).map((step, i) => (i ? step : { ...step, label: "“Back and lunge – one!” The back foot goes a foot-length back" })),
      ...lunge(60, "Straight on into the lunge:"),
      ...position(60),
      ...straightOn(back(60)).map((step, i) => (i ? step : { ...step, label: "“Back and lunge back – one!” The back foot goes a foot-length back" })),
      ...lungeBack(60 - FOOT, "Straight on into the lunge back:"),
      ...position(60 - FOOT - LUNGE_STEP),
      ...straightOn(jumpForward(60 - FOOT - LUNGE_STEP, "“Jump forward and lunge – one!”")),
      ...lunge(60 - FOOT, "Straight on into the lunge:"),
      ...position(60 - FOOT),
    ],
  ),
  solo(
    FOOTWORK,
    "book-knees-and-lean",
    "Bending the knees deeply, and leaning in the lunge",
    inTheBook(14, "p. 16"),
    "One fencer alone. The last two exercises of the section, each twice: in the fencing stance the knees bend deeply and straighten again; and in the lunge the body leans backward and forward from the hips, the legs staying as they are. The book gives only the commands, and says that these movements occur during fencing, so they can be practised. How far the knees bend and the body leans, and the timing, are this page's choice.",
    180,
    [
      start(PARRY_AT),
      ...kneesBent(),
      ...kneesBent(),
      ...lunge(PARRY_AT),
      ...leaning(),
      ...leaning(),
      { label: "Back in the middle", ms: 500, hold: 300, A: inLunge(PARRY_AT) },
      ...position(PARRY_AT),
    ],
  ),
];
