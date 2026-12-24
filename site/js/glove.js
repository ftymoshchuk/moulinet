// The cuff of the fencing glove, which the bodies do not have: a wide band of leather from the wrist up over the sleeve of the
// sword arm, opening toward the elbow, with a hem round its end.
//
// It is fitted round the forearm of each body as it is at rest, and each round of it goes with the bones as the arm there does, so
// that the arm does not come through it however the forearm turns.
import { BufferAttribute, BufferGeometry, Vector3 } from "../vendor/three.module.min.js";

// Up the forearm from the wrist (cm), and how far off the arm the cuff is there.
const CUFF = [
  [1.2, 0.1],
  [2.6, 0.22],
  [4.4, 0.42],
  [6.2, 0.68],
  [8, 0.98],
  [9, 1.16],
];
// The hem is the part above this place in CUFF.
const HEM = 4;
const ROUND = 28;
// The slice of the arm that is measured for each round of the cuff reaches this far up and down (cm).
const SLICE = 1.6;

// The bones that some places on the arm go with between them, the four that count most, and how much each does, 255 in all.
function bonesOf(bodies, slice) {
  const all = new Map();
  for (const { v } of slice) for (let k = 4 * v; k < 4 * v + 4; k++) all.set(bodies.skinIndex[k], (all.get(bodies.skinIndex[k]) ?? 0) + bodies.skinWeight[k]);
  const most = [...all].sort((a, b) => b[1] - a[1]).slice(0, 4);
  while (most.length < 4) most.push([0, 0]);
  const sum = most.reduce((total, [, weight]) => total + weight, 0);
  const weights = most.map(([, weight]) => Math.round((255 * weight) / sum));
  weights[0] += 255 - weights.reduce((total, weight) => total + weight, 0);
  return { bones: most.map(([bone]) => bone), weights };
}

/**
 * The cuff of the glove on the left arm of `figure`, the sword arm of the bodies: { cuff, hem }, two geometries, each with the
 * bones it goes with. `elbow` and `wrist` are where they are at rest.
 */
export function gloveCuff(bodies, figure, elbow, wrist) {
  const up = elbow.clone().sub(wrist).normalize();
  const side = new Vector3(0, 0, 1).addScaledVector(up, -up.z).normalize();
  const other = new Vector3().crossVectors(up, side);
  // The arm near the wrist: how far up it each vertex is, and where it is from the arm's line.
  const arm = [];
  for (let v = 0; v < bodies.vertices; v++) {
    const from = new Vector3().fromArray(figure.position, 3 * v).sub(wrist);
    const at = from.dot(up);
    if (at > -SLICE && at < 14 && from.addScaledVector(up, -at).length() < 9) arm.push({ v, at, off: from });
  }
  const way = (j) => {
    const turn = (2 * Math.PI * j) / ROUND;
    return side.clone().multiplyScalar(Math.cos(turn)).addScaledVector(other, Math.sin(turn));
  };
  const rounds = CUFF.map(([height, off]) => {
    const slice = arm.filter(({ at }) => Math.abs(at - height) < SLICE);
    const middle = slice.reduce((sum, p) => sum.add(p.off), new Vector3()).multiplyScalar(1 / slice.length);
    // How far the arm reaches each way from its middle, evened out round it.
    const reach = Array.from({ length: ROUND }, (_, j) => Math.max(...slice.map((p) => p.off.clone().sub(middle).dot(way(j)))));
    const places = reach.map((_, j) => {
      const even = (reach.at(j - 1) + 2 * reach[j] + reach[(j + 1) % ROUND]) / 4;
      return middle.clone().addScaledVector(way(j), even + off).addScaledVector(up, height).add(wrist);
    });
    return { places, ...bonesOf(bodies, slice) };
  });
  const band = (some) => {
    const [places, bones, weights, index] = [[], [], [], []];
    some.forEach((round, i) =>
      round.places.forEach((place, j) => {
        places.push(...place.toArray());
        bones.push(...round.bones);
        weights.push(...round.weights);
        if (i + 1 === some.length) return;
        const [a, b] = [i * ROUND + j, i * ROUND + ((j + 1) % ROUND)];
        index.push(a, b, b + ROUND, a, b + ROUND, a + ROUND);
      }),
    );
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
    geometry.setAttribute("skinIndex", new BufferAttribute(new bodies.skinIndex.constructor(bones), 4));
    geometry.setAttribute("skinWeight", new BufferAttribute(new bodies.skinWeight.constructor(weights), 4, true));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return geometry;
  };
  return { cuff: band(rounds.slice(0, HEM + 1)), hem: band(rounds.slice(HEM)) };
}
