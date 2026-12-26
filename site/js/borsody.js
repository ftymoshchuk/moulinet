// The technique of the Borsody school, as it is taught there live, for the practice library of Live knowledge: each action in
// the steps it is taught in. The cut to the head and the cut to the glove, in five steps each.
//
// The steps are the school's: the cup turns, for the glove with the blade aimed at it; the blade goes very close to the
// target; the fingers cut; the cup turns back to protection with the arm still out; and only then does the arm come back.
// So is how a cut is made: with the tip of the blade, and the cut to the head at an angle, so that the opponent cannot hit the
// arm that is out. The arm goes out no higher than the shoulder, the forearm pointing at the opponent's sword shoulder, and
// the blade goes up from the hand to the head. The cup is then in the way of a cut straight at the arm; with the arm and the
// blade in one line up to the head, it would leave the whole of the sleeve open. The arm goes out to the glove as low.
//
// The numbers are poses as library.js has them. How far apart the two stand, how far the cup turns, how steep the angle is
// and the times are this page's own.

const inGuard = (x, adj) => (adj ? { pose: "guard", x, adj } : { pose: "guard", x });
// The cup turned from the 2/3 of the guard, where it protects the arm, to the third, so that the edge faces the target.
const PROTECTING = -45;
const TURNED = 0;
// The arm out to each target, and how high the blade is there: as it stops very close to it, and as it lands. Between the two
// nothing else changes, which is what makes it a cut with the fingers: the arm and the hand stay where they are.
const HEAD = { arm: { hipX: 44, lean: 8, turn: 58, arm: -5, armYaw: 12, fore: 2, foreYaw: 9, yaw: -4 }, close: 34, lands: 27 };
const GLOVE = { arm: { hipX: 44, lean: 5, turn: 60, arm: 2, armYaw: -12, fore: -11, foreYaw: 5, yaw: 15 }, close: 2, lands: -5 };
const out = ({ arm }, blade, hand) => inGuard(0, { ...arm, blade, hand });

// B stands still in guard, so near that the tip of A's blade reaches the target with the arm alone, from the guard, without a
// lunge. `first` is what the first step is called, and what it changes of the guard; `second` and `third` what the next two are called.
const fiveSteps = (target, partnerAt, [first, aimed], second, third) => [
  { label: "En garde", hold: 700, A: inGuard(0), B: inGuard(partnerAt) },
  { label: `One: ${first}`, ms: 400, hold: 500, A: inGuard(0, { ...aimed, hand: TURNED }) },
  { label: `Two: ${second}`, ms: 550, hold: 600, A: out(target, target.close, TURNED) },
  { label: `Three: ${third}`, ms: 110, hold: 600, ease: "snap", A: out(target, target.lands, TURNED) },
  { label: "Four: rotate the cup back to protection, the arm still out", ms: 300, hold: 600, A: out(target, target.close, PROTECTING) },
  { label: "Five: move the arm back to guard", ms: 500, hold: 700, A: inGuard(0) },
];

const WHOSE = "The steps are the school's; the distance, from which the arm reaches without a lunge, and the timing are this page's choice. At ½× and ¼× it is slowed further, so that each step can be read.";
const scene = (id, name, note, steps) => ({
  id,
  section: "live",
  group: "Borsody school",
  readable: true,
  phrase: { name, source: "Live learning", event: "Borsody fencing school", note: `${note} ${WHOSE}`, camera: 0, steps },
});

export const BORSODY = [
  scene(
    "borsody-head-cut-five-steps",
    "Cut to the head in five steps",
    "A cuts from guard; B stands still in guard. One: rotate the cup, so that the edge faces the target. Two: the blade goes onto the target, very close to the mask, without touching it. Three: cut with the fingers; the arm and the hand do not move. Four: rotate the cup back to protection, the arm still out. Five: move the arm back to guard. The cut is made with the tip of the blade, and at an angle: the arm stays as low as the shoulder and the blade goes up from it to the head, so that the cup covers the arm that is out and the opponent cannot hit it.",
    fiveSteps(HEAD, 261, ["rotate the cup", {}], "the blade on the target, very close to the mask", "cut with the fingers, the tip on the head"),
  ),
  scene(
    "borsody-glove-cut-five-steps",
    "Cut to the glove in five steps",
    "A cuts from guard; B stands still in guard. One: rotate the cup, and aim the blade at the glove. Two: get close above the glove, without touching it. Three: cut with the fingers; the arm and the hand do not move. Four: rotate the cup back to protection, the arm still out. Five: move the arm back to guard. The cut is made with the tip of the blade, the arm no higher than the shoulder, behind the cup.",
    fiveSteps(GLOVE, 314, ["rotate the cup, the blade aimed at the glove", { blade: 4, yaw: 10 }], "close above the glove", "cut with the fingers, the tip on the glove"),
  ),
];
