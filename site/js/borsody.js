// The technique of the Borsody school, as it is taught there live, for the practice library of Live knowledge: each action in
// the steps it is taught in. The cut to the head and the cut to the glove, in five steps each.
//
// The steps are the school's: the cup turns, for the glove with the blade aimed at it; the blade goes very close to the
// target; the fingers cut; the cup turns back to protection with the arm still out; and only then does the arm come back.
// So is how a cut is made: with the tip of the blade, and the cut to the head at an angle, so that the opponent cannot hit the
// arm that is out. The cup is then in the way of a cut straight at the arm; with the arm and the blade in one line up to the
// head, it would leave the whole of the sleeve open.
//
// The postures are Leszák Károly's, from his Kardvívás (1906), as the school asks: by its own account Borsody was his
// assistant. Both stand in his tierce position (§11, §13, Figs. 7 and 17), the hand and the forearm covered by the basket and
// the sabre in the 6th attitude. For the cut the sabre turns to the 3rd, the edge down, and the arm goes out as his does in
// the swing to the head (§10) and the head cut (Fig. 19): the basket level with the shoulder, and the blade going up from the
// arm at an angle. The head is cut at the tierce invitation, as in his table of direct cuts (§21): the point is outside the
// line (§19), where in the position it would be before the face of whoever leans in to cut. The five steps are not in his book.
//
// The numbers are poses as library.js has them. How far apart the two stand, how steep the angle is and the times are
// this page's own.

import { INVITATIONS } from "./movements.js";
import { inPair } from "./pairs.js";

const inGuard = (x, adj) => inPair("tierce", x, adj);
// The cup turned from Leszák's 6th attitude, as in tierce, where it protects the arm, to his 3rd, so that the edge faces the target.
const PROTECTING = -45;
const TURNED = 0;
// The arm out to each target, and how high the blade is there: as it stops very close to it, and as it lands. Between the two
// nothing else changes, which is what makes it a cut with the fingers: the arm and the hand stay where they are.
const HEAD = { arm: { hipX: 48, lean: 10, turn: 58, arm: -10, armYaw: 8, fore: 5, foreYaw: 12, yaw: -1 }, close: 33, lands: 28 };
const GLOVE = { arm: { hipX: 48, lean: 7, turn: 68, arm: -2, armYaw: -10, fore: -3, foreYaw: 11, yaw: 13 }, close: -2, lands: -8 };
const out = ({ arm }, blade, hand) => inGuard(0, { ...arm, blade, hand });

// B, `partner`, stands still, so near that the tip of A's blade reaches the target with the arm alone, from the guard, without a
// lunge. `first` is what the first step is called, and what it changes of the guard; `second` and `third` what the next two are called.
const fiveSteps = (target, partner, [first, aimed], second, third) => [
  { label: "En garde: tierce position", hold: 700, A: inGuard(0), B: partner },
  { label: `One: ${first}`, ms: 400, hold: 500, A: inGuard(0, { ...aimed, hand: TURNED }) },
  { label: `Two: ${second}`, ms: 550, hold: 600, A: out(target, target.close, TURNED) },
  { label: `Three: ${third}`, ms: 110, hold: 600, ease: "snap", A: out(target, target.lands, TURNED) },
  { label: "Four: rotate the cup back to protection, the arm still out", ms: 300, hold: 600, A: out(target, target.close, PROTECTING) },
  { label: "Five: move the arm back to guard", ms: 500, hold: 700, A: inGuard(0) },
];

const WHOSE = "The steps are the school's, and the postures Leszák Károly's (Kardvívás, 1906), whose assistant Borsody was, by the school's account. The distance and the timing are this page's choice.";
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
    "A cuts from tierce position; B stands still and gives the tierce invitation, the point outside the line. One: rotate the cup, so that the edge faces the target. Two: the blade goes onto the target, very close to the mask, without touching it. Three: cut with the fingers; the arm and the hand do not move. Four: rotate the cup back to protection, the arm still out. Five: move the arm back to guard. The cut is made with the tip of the blade, and at an angle: the arm stays as low as the shoulder and the blade goes up from it to the head, so that the cup covers the arm that is out and the opponent cannot hit it.",
    fiveSteps(HEAD, inGuard(268, INVITATIONS.tierce), ["rotate the cup", {}], "the blade on the target, very close to the mask", "cut with the fingers, the tip on the head"),
  ),
  scene(
    "borsody-glove-cut-five-steps",
    "Cut to the glove in five steps",
    "A cuts from tierce position; B stands still in it. One: rotate the cup, and aim the blade at the glove. Two: get close above the glove, without touching it. Three: cut with the fingers; the arm and the hand do not move. Four: rotate the cup back to protection, the arm still out. Five: move the arm back to guard. The cut is made with the tip of the blade, the arm no higher than the shoulder, behind the cup.",
    fiveSteps(GLOVE, inGuard(324), ["rotate the cup, the blade aimed at the glove", { blade: 2 }], "close above the glove", "cut with the fingers, the tip on the glove"),
  ),
];
