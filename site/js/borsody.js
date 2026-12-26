// The technique of the Borsody school, as it is taught there live, for the practice library of Live knowledge: each action in
// the steps it is taught in: the cut to the head, the cut to the glove, and the cut to the outside of the glove as it opens.
//
// The steps are the school's: the cup turns, for the glove with the blade aimed at it; the blade goes very close to the
// target; the fingers cut; the cup turns back to protection with the arm still out; and only then does the arm come back.
// So is how a cut is made: with the tip of the blade, and at an angle, so that the opponent cannot hit the arm that is out. To
// the head the blade goes up from the arm, and the cup is in the way of a cut straight at the arm; with the arm and the blade
// in one line, it would leave the whole of the sleeve open. To the glove the arm moves to the outer side and the blade comes
// back across from it: only the tip reaches, and the hand and the cup are off the line of the opponent's blade.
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
const GLOVE = { arm: { hipX: 44, lean: 1, turn: 56, arm: 5, armYaw: -31, fore: -12, foreYaw: 1, yaw: 28 }, close: -3, lands: -9 };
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

// The cut to the outside of the glove. B turns the palm to the left, from the 6th attitude to the 5th, and the cup, which was
// out over that side, goes down from it and in; at the 3rd it would still be in the way of a cut on the side of the glove. A's tip goes down alone, the hand staying in tierce, and across under B's blade to
// the outside, level with the glove; the edge turns to the right for it, Leszák's 2nd attitude. The fingers then cut from the
// side as they do from above in the other two: only the blade moves, by its `yaw`. The tip comes back the way it went.
const PALM_LEFT = 45;
const TO_THE_RIGHT = -90;
const LOW = { blade: -9 };
const OUTSIDE = { hipX: 45, lean: 1, turn: 55, arm: 4, armYaw: 9, fore: -6, foreYaw: 9, blade: -14 };
const beside = (yaw, hand) => inGuard(0, { ...OUTSIDE, yaw, hand });
const asThePalmTurns = (at) => [
  { label: "En garde: tierce position", hold: 700, A: inGuard(0), B: inGuard(at) },
  { label: "B turns the palm to the left: the outside of the glove is open", ms: 400, hold: 500, B: inGuard(at, { hand: PALM_LEFT }) },
  { label: "One: lower only the tip of the blade", ms: 260, A: inGuard(0, { ...LOW, hand: TO_THE_RIGHT }) },
  { label: "The tip goes under B's blade, level with the glove", ms: 240, hold: 500, A: inGuard(0, { blade: 0, yaw: 26, hand: TO_THE_RIGHT }) },
  { label: "Two: the arm goes out, the tip close beside the glove", ms: 450, hold: 600, A: beside(21, TO_THE_RIGHT) },
  { label: "Three: cut with the fingers, the tip on the outside of the glove", ms: 110, hold: 600, ease: "snap", A: beside(15, TO_THE_RIGHT) },
  { label: "Four: rotate the cup back to protection, the arm still out", ms: 300, hold: 600, A: beside(21, PROTECTING) },
  { label: "Five: move the arm back, the tip still low", ms: 300, A: inGuard(0, LOW) },
  { label: "Back in guard: tierce position", ms: 400, hold: 700, A: inGuard(0), B: inGuard(at) },
];

const WHOSE = "The steps are the school's, and the postures Leszák Károly's (Kardvívás, 1906), whose assistant Borsody was, by the school's account. The distance and the timing are this page's choice.";
// `camera` is how far the view is turned as the scene opens: straight from the side it does not show how far out an arm is, nor
// what is on the far side of a glove.
const scene = (id, name, note, steps, camera = 0) => ({
  id,
  section: "live",
  group: "Borsody school",
  readable: true,
  phrase: { name, source: "Live learning", event: "Borsody fencing school", note: `${note} ${WHOSE}`, camera, steps },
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
    "A cuts from tierce position; B stands still in it. One: rotate the cup, and aim the blade at the glove. Two: get close above the glove, without touching it. Three: cut with the fingers; the arm and the hand do not move. Four: rotate the cup back to protection, the arm still out. Five: move the arm back to guard. The cut is made with the tip of the blade, and at an angle: from tierce the arm moves to the outer side, and the blade comes back across from it to the glove, so that only the tip reaches it and the opponent cannot hit the hand.",
    fiveSteps(GLOVE, inGuard(303), ["rotate the cup, the blade aimed at the glove", { blade: 2, yaw: 10 }], "the arm to the outer side, close above the glove", "cut with the fingers, the tip on the glove"),
    40,
  ),
  scene(
    "borsody-outside-glove-cut",
    "Cut to the outside of the glove, as the palm turns",
    "Both are in tierce position. B turns the palm to the left, which opens the outside of the glove, and A cuts there with the edge from the side. One: lower only the tip of the blade, until it is level with the glove; it goes under B's blade to the outside, and the hand stays where it is. Two: the arm goes out, the tip close beside the glove. Three: cut with the fingers; the arm and the hand do not move. Four: rotate the cup back to protection, the arm still out. Five: move the arm back to guard. The view opens from B's sword side, where the outside of the glove can be seen.",
    asThePalmTurns(322),
    150,
  ),
];
