// The technique of the Borsody school, as it is taught there live, for the practice library of Live knowledge: each action in
// the steps it is taught in. The first is the cut to the head.
//
// The five steps are the school's: the cup turns, the blade goes to the target, the fingers cut, the hand comes back almost
// to guard, and the cup turns back as the hand comes home. The numbers are poses as library.js has them. How far apart the
// two stand and the times are this page's own.

const SCHOOL = "Borsody fencing school";

// B stands in guard with the head open, so near that A reaches it with the arm alone, from the guard, without a lunge.
const PARTNER_AT = 250;
const inGuard = (x, adj) => (adj ? { pose: "guard", x, adj } : { pose: "guard", x });
// The cup turned from the 2/3 of the guard to the third, so that the edge faces the target: it stays so until the last step.
const TURNED = { hand: 0 };
// The arm out to the head, with the blade as high as the fingers hold it. Between "on the target" and the cut nothing else
// changes, which is what makes it a cut with the fingers: the hand stays where it is.
const atTheHead = (blade) => inGuard(0, { hipX: 44, lean: 5, turn: 74, arm: 18, armYaw: 1, fore: 18, foreYaw: 2, yaw: 2, ...TURNED, blade });
const [ON_TARGET, LANDED] = [23, 14];

const step = (label, ms, hold, A, more) => ({ label, ms, hold, ...more, A });

export const BORSODY = [
  {
    id: "borsody-head-cut-five-steps",
    section: "live",
    group: "Borsody school",
    readable: true,
    phrase: {
      name: "Cut to the head in five steps",
      source: "Live learning",
      event: SCHOOL,
      note: "A cuts from guard; B stands still in guard. One: rotate the cup, so that the edge faces the target; the hand stays where it is. Two: bring the blade onto the target, very close to the opponent's mask, without touching it. Three: cut with the fingers; the arm and the hand do not move. Four: move the hand back, very close to guard but not there yet, the cup still turned. Five: rotate the cup back as the hand returns to guard. The hand close-up shows the cup best. The five steps are the school's; the distance, from which the arm reaches without a lunge, and the timing are this page's choice. At ½× and ¼× it is slowed further, so that each step can be read.",
      camera: 0,
      steps: [
        { label: "En garde", hold: 700, A: inGuard(0), B: inGuard(PARTNER_AT) },
        step("One: rotate the cup", 350, 500, inGuard(0, TURNED)),
        step("Two: the blade on the target, very close to the mask", 550, 600, atTheHead(ON_TARGET)),
        step("Three: cut with the fingers", 110, 700, atTheHead(LANDED), { ease: "snap" }),
        step("Four: the hand back, very close to guard", 500, 500, inGuard(0, { turn: 62, arm: -44, fore: 27, blade: 74, ...TURNED })),
        step("Five: rotate the cup, the hand back in guard", 350, 700, inGuard(0)),
      ],
    },
  },
];
