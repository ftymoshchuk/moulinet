// Where the numbered notes of a posture stand: each beside the part of the fencer it speaks of, with a line to it, in free
// space as near as there is, so that no number covers the hand, the guard, the face or another number.
import { projector, skeleton } from "./figure.js";

// The fencer as the notes keep clear of him: the lines of the skeleton, how thick he is round each (cm), and how much it
// matters that a note keeps off it. The hand is with its guard.
const BODY = [
  [(J) => [J.hip, J.nk], 15, 2],
  [(J) => [J.hd, J.hd], 13, 5],
  [(J) => [J.sh, J.el], 7, 2],
  [(J) => [J.el, J.hn], 6, 3],
  [(J) => [J.hn, J.hn], 10, 8],
  [(J) => [J.hn, J.tip], 2, 4],
  [(J) => [J.rs, J.re], 7, 2],
  [(J) => [J.re, J.rh], 6, 2],
  [(J) => [J.hipF, J.kF], 9, 2],
  [(J) => [J.kF, J.ankF], 7, 2],
  [(J) => [J.hipB, J.kB], 9, 2],
  [(J) => [J.kB, J.ankB], 7, 2],
];
// The places tried for a note: this many ways round its part, and this far from it beyond its own size (cm).
const WAYS = 24;
const FAR = [5, 10, 16, 23, 31, 40];
// How much a note is worth keeping near its part, and off another note or the edge of the stage, beside the body.
const NEARNESS = 0.7;
const APART = 12;

const lengthOf = (x, y) => Math.hypot(x, y);
// How far the point `p` is from the line from `a` to `b`.
function away(p, [a, b]) {
  const [x, y] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1)));
  return lengthOf(p[0] - a[0] - t * x, p[1] - a[1] - t * y);
}

/**
 * The places of the notes on `parts`, functions from a skeleton to a point of it, for the pose `p` seen from `camera` in
 * the box `box` of the stage, `size` being half as wide as a note is, all in the stage's units: for each, `part`, where the
 * part is, and `note`, where the middle of the note goes, which is the same place when that is off the figure.
 */
export function placeNotes(p, camera, box, size, parts) {
  const J = skeleton(p);
  const W = projector(p, 1, camera);
  const body = BODY.map(([ends, thick, weight]) => ({ line: ends(J).map(W), thick, weight }));
  const points = parts.map((at) => W(at(J)));
  const placed = [];
  const cost = (note, far) => {
    let sum = NEARNESS * far;
    for (const { line, thick, weight } of body) sum += weight * Math.max(0, thick + size - away(note, line));
    for (const other of placed) sum += APART * Math.max(0, 2.2 * size - lengthOf(note[0] - other[0], note[1] - other[1]));
    const [x, y, w, h] = box;
    return sum + APART * Math.max(0, x + size - note[0], note[0] + size - x - w, y + size - note[1], note[1] + size - y - h);
  };
  return points.map((part) => {
    // What a point says of both legs or both feet is about the room between them, and its note stands there, with no line.
    if (!body.some(({ line, thick }) => away(part, line) < thick)) {
      placed.push(part);
      return { part, note: part };
    }
    let best = null;
    for (const far of FAR) {
      for (let i = 0; i < WAYS; i++) {
        const turn = (2 * Math.PI * i) / WAYS;
        const note = [part[0] + (size + far) * Math.cos(turn), part[1] + (size + far) * Math.sin(turn)];
        const price = cost(note, far);
        if (!best || price < best.price) best = { note, price };
      }
    }
    placed.push(best.note);
    return { part, note: best.note };
  });
}
