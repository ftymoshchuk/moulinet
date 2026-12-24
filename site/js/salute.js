// The salute of Leszák Károly's Kardvívás (1906), as solo scenes for the practice library: §18 of the translation in
// sources/kardvivas-1906, which begins the school fencing in pairs.
//
// The book gives it in six steps, from the word "Position", which in its commands means tierce position, and says that the
// upper body and the eyes turn with the sabre as it swings to the left and to the right (`turn` and `look`). It does not say
// how the feet stand; here they are in the fencing stance, which is what "Position" is taken in. Nor does it say which of the
// inner swings ends the salute: here it is the one that goes to the side, since it ends nearest to seconde. The times are this
// page's own.

import { CIRCULAR, givingWith } from "./aircuts.js";
import { inTheBook, solo } from "./movements.js";

const AT = 90;
const held = (adj) => ({ pose: "tierce", x: AT, adj });
// The arm out in front at the height of the shoulder and the sabre level: the sabre in the line, and the hand in the fourth.
const FOURTH = { arm: 1, armYaw: 0, fore: 3, foreYaw: 0, blade: 0, yaw: 0, hand: 90, turn: 64 };
// Out to the left across the chest, and out to the right.
const LEFT = { ...FOURTH, arm: -2, armYaw: 63, fore: 1, foreYaw: 67, blade: -1, yaw: 85, turn: 88, look: 50 };
const RIGHT = { ...FOURTH, arm: 0, armYaw: -52, fore: 0, foreYaw: -62, blade: -1, yaw: -76, turn: 16, look: -55, hand: -90 };

const innerSwing = (first) =>
  CIRCULAR.inner.side.map(([label, ms, adj], i) => ({ label: i ? label.split(/, (?:and )?the /)[0] : `${first} ${label[0].toLowerCase()}${label.slice(1)}`, ms: ms + 60, A: held({ ...adj, turn: 58 + givingWith(adj) }) }));

const opening = [
  { label: "“Position”: tierce position", hold: 800, A: { pose: "tierce", x: AT } },
  { label: "1. The sabre goes into the 4th attitude, the arm out", ms: 520, hold: 450, A: held(FOURTH) },
  { label: "2. The forearm bends back toward the right shoulder, and the elbow rises", ms: 340, A: held({ ...FOURTH, arm: 14, armYaw: -6, fore: 72, foreYaw: -6, blade: 66, yaw: -4 }) },
  { label: "The sabre goes back past the upright", ms: 320, hold: 450, A: held({ ...FOURTH, arm: 24, armYaw: -14, fore: 142, foreYaw: -14, blade: 112, yaw: -6, turn: 60 }) },
  { label: "3. The forearm comes forward again", ms: 300, A: held({ ...FOURTH, arm: 14, armYaw: -6, fore: 72, foreYaw: -6, blade: 66, yaw: -4 }) },
  { label: "The sabre is back in the 4th attitude", ms: 320, hold: 450, A: held(FOURTH) },
];
const toTheGuest = [
  { label: "4. The arm stretched out, the sabre swings level to the left, the body and the eyes with it", ms: 640, hold: 350, A: held(LEFT) },
  { label: "5. There it turns into the 2nd attitude", ms: 360, hold: 200, A: held({ ...LEFT, hand: -90 }) },
  { label: "Level, back past the front", ms: 460, A: held({ ...FOURTH, hand: -90, turn: 56 }) },
  { label: "All the way out to the right, the body and the eyes with it", ms: 460, hold: 400, A: held(RIGHT) },
  { label: "6. The sabre comes forward", ms: 360, A: held({ arm: -4, armYaw: -8, fore: 2, foreYaw: -10, blade: 24, yaw: -16, hand: -30, turn: 50 }) },
];
const ending = [{ label: "It arrives in seconde position", ms: 320, hold: 900, A: { pose: "seconde", x: AT } }];

const GROUP = "The salute";
/** The salute as the book has it, and without the two steps that it leaves out when there is no guest. */
export const SALUTES = [
  solo(
    GROUP,
    "book-salute",
    "The salute",
    inTheBook(18, "p. 21"),
    "One fencer alone: how the pupil salutes before school fencing begins, in the book's six steps. The sabre goes into the fourth attitude; the forearm bends back toward the right shoulder, past the upright, the elbow rising, and comes back; with the arm out the sabre swings level to the left, turns there into the second attitude and swings all the way to the right, the upper body and the eyes turning with it; and an inner swing ends in seconde position. The book does not say how the feet stand, nor which inner swing it is; the fencing stance, the swing to the side and the timing are this page's choice.",
    145,
    [...opening, ...toTheGuest, ...innerSwing("The inner swing:"), ...ending],
  ),
  solo(
    GROUP,
    "book-salute-no-guest",
    "The salute when there is no guest",
    inTheBook(18, "p. 21"),
    "One fencer alone: the salute without its fourth and fifth steps, the swings to the left and to the right, which the book leaves out when there is no guest. From the fourth attitude the inner swing follows straight on, and ends in seconde position. The feet, the kind of inner swing and the timing are this page's choice, as in the whole salute.",
    145,
    [...opening, ...innerSwing("6. The inner swing:"), ...ending],
  ),
];
