// The fencers as 3D figures: the bodies in models/fencers.bin (bodies.js) on
// skeletons of bones, posed from a pose's numbers so that the ankles, the hands
// and the sabre are where figure.js puts them, and the trunk, the neck and the
// head lie the way its skeleton has them.
//
// Every bone is at rest with no turn of its own, so a pose is worked out as the
// way each bone faces in the body's frame (cm, x toward the opponent, y up, z
// toward the camera for the fencer facing right) and only then made into a turn
// from its parent. Both fencers are posed in that frame, as figure.js has them;
// the fencer facing left is then turned round to face the other way.
import { Bone, BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, Matrix4, Mesh, Quaternion, Skeleton, SkinnedMesh, SphereGeometry, TubeGeometry, Vector3 } from "../vendor/three.module.min.js";
import { EASY_LAY, holdSabre, planElbow, strainRound } from "./arm.js";
import { gripFrame, knee3, kneeBehind, skeleton } from "./figure.js";
import { ease, passThrough, poseAt, samePose } from "./phrase.js";

const RAD = Math.PI / 180;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);

// How far back along the blade from the hand's point on it the middle of an easy fist is (cm), and where the forefinger and
// the thumb pinch the grip, which the hand turns about as the grip comes to lie more or less across it (arm.js).
const FIST = 4.8;
const PINCH = 1.9;
// The thumb lies along the back of the grip, its tip just behind the guard: its knuckle where it leaves the hand, its
// middle joint and its tip, in the frame of the hand on the blade (cm).
const THUMB = [
  [-6.4, -2.8, -1.0],
  [-3.4, -2.3, -0.3],
  [-0.8, -2.05, 0.1],
];
// Where the grip lies in an easy fist: this far behind the knuckles and this far out from the bones of the hand on the side
// of the palm (cm).
const GRIP_BACK = 1.6;
const GRIP_OUT = 2.4;
// How far each joint of a finger bends to close round the grip, from the knuckle out (degrees), the forefinger least;
// the thumb lies along the back of the grip. The rear hand, on the hip, is held loosely closed.
// Each finger closes more or less than that, by as much as this lets it, until it is as far as FINGER from the middle of the
// grip (cm): the grip and half a finger.
// How the grip can lie in the sword hand, from the line of the knuckles toward the fingers (degrees).
const LAID = Array.from({ length: 10 }, (_, i) => -20 + i * 10);
const SWORD_CURL = { 2: [58, 80, 48], 3: [64, 86, 52], 4: [68, 88, 52], 5: [72, 88, 50] };
const CURL_SHARE = [0.55, 1.3];
const FINGER = 1.75;
const REAR_CURL = { 1: [6, 10, 8], 2: [22, 30, 20], 3: [24, 32, 22], 4: [26, 34, 22], 5: [28, 34, 22] };
// How much of the forearm's turn toward the hand each of its two bones takes, the elbow's end first.
const FOREARM_TWIST = [0.2, 0.65];
// How far the shoulder may come forward, turning on the collarbone, to let the hand reach (degrees), and how much of
// the arm's length the reach may take before it does.
const SHOULDER_REACH = 16;
const REACH = 0.985;
// The middle of the trunk, which the sword arm keeps out of, is this far down it from the line of the shoulders (cm).
const CHEST = 14;

const V = (p) => new Vector3(p[0], p[1], p[2] ?? 0);
const unit = (v) => v.clone().normalize();
const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
const mix = (a, b, t) => a.clone().multiplyScalar(1 - t).addScaledVector(b, t).normalize();

function basisOf(dir, ref) {
  const x = unit(dir);
  const y = ref.clone().addScaledVector(x, -ref.dot(x));
  if (y.lengthSq() < 1e-10) y.set(0, 1, 0).addScaledVector(x, -x.y);
  if (y.lengthSq() < 1e-10) y.set(0, 0, 1).addScaledVector(x, -x.z);
  y.normalize();
  return new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y));
}

/** The turn that takes `restDir` to `dir`, and `restRef`, as near as it can square to that, toward `ref`. */
function turnTo(restDir, restRef, dir, ref) {
  return new Quaternion().setFromRotationMatrix(basisOf(dir, ref).multiply(basisOf(restDir, restRef).transpose()));
}

// The axis a joint bends about, from the bone before it and the bone after; `fallback` when they are in line.
function hinge(a, b, c, fallback) {
  const h = new Vector3().crossVectors(b.clone().sub(a), c.clone().sub(b));
  return h.length() > 1e-3 * a.distanceTo(b) * b.distanceTo(c) ? h.normalize() : fallback.clone().normalize();
}

// How far off the line from hip to ankle, or shoulder to wrist, the skeleton's knee or elbow must be (cm) for its own
// way of bending to settle which way the limb bends; nearer the line, the more the limb's own way takes over, so that a
// limb passing through straight never turns over. An elbow's own way is out from the body, between the ways the
// skeleton's can bend, down or up; a knee's is its foot's.
// How much nearer the hip the ankle is taken to be, to find which way the skeleton's knee bends (cm).
const KNEE_SHORTER = 6;
const BENT = 10;

/**
 * The middle joint of a limb from `h` to `a`, `l1` and `l2` long, bending toward `toward`, or `fallback` as the limb
 * straightens, and straight if it cannot reach; and the axis it bends about, which keeps its way however straight.
 */
function solveJoint(h, a, l1, l2, toward, fallback) {
  const d = a.clone().sub(h);
  const len = Math.max(1e-6, Math.min(d.length(), l1 + l2 - 1e-4));
  const u = d.clone().normalize();
  const along = (l1 * l1 + len * len - l2 * l2) / (2 * len);
  const r = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const square = (v) => v.clone().addScaledVector(u, -v.dot(u));
  const side = square(toward);
  side.add(square(fallback).multiplyScalar(Math.max(0, BENT - side.length()) / BENT));
  if (side.lengthSq() < 1e-10) side.copy(square(new Vector3(0, 0, 1))).add(square(X));
  side.normalize();
  return { joint: h.clone().addScaledVector(u, along).addScaledVector(side, r), axis: new Vector3().crossVectors(side, u).normalize() };
}

// The turn of `q` about `axis`, a unit step in its own frame, without the rest of it.
function twistOf(q, axis) {
  const p = axis.clone().multiplyScalar(q.x * axis.x + q.y * axis.y + q.z * axis.z);
  const t = new Quaternion(p.x, p.y, p.z, q.w);
  if (t.lengthSq() < 1e-12) return new Quaternion();
  t.normalize();
  if (t.w < 0) t.set(-t.x, -t.y, -t.z, -t.w);
  return t;
}

const part = (geometry, name, matrix) => {
  const mesh = new Mesh(matrix ? geometry.applyMatrix4(matrix) : geometry);
  mesh.name = name;
  return mesh;
};

// The blade, along its length from where it leaves the guard to the point (cm): how far its edge is from the line of the
// hand, how wide it is from the back to the edge, each where it leaves the guard and where the point begins, and how
// thick it is at the back there and at the point.
// Over its last few centimetres the back sweeps down to meet the edge. The part of its width nearest the edge is the
// edge itself, ground thin, and drawn apart from the rest so that the way the edge faces can be seen.
const BLADE = { from: 3, to: 88, out: [1.8, 0.9], wide: [2.6, 1.4], thick: [0.6, 0.24], point: 9, edge: 0.42 };

/**
 * The blade's cross-section at x cm along it from the hand: the back and the edge across it (y, toward the edge),
 * where the edge begins, and how thick the blade is at the back and where the edge begins.
 */
export function bladeSection(x) {
  const start = BLADE.to - BLADE.point;
  const along = Math.min(1, (x - BLADE.from) / (start - BLADE.from));
  const [out, wide] = [BLADE.out, BLADE.wide].map(([from, to]) => from + (to - from) * along);
  const thick = BLADE.thick[0] + ((BLADE.thick[1] - BLADE.thick[0]) * (x - BLADE.from)) / (BLADE.to - BLADE.from);
  const s = Math.max(0, (x - start) / BLADE.point);
  const edge = out * (1 - 0.3 * s);
  const back = out - wide + (edge - out + wide - 0.04) * s ** 1.6;
  const ground = edge - BLADE.edge * (edge - back);
  return { back, edge, ground, thick, groundThick: thick * 0.7 };
}

// The blade as two solids, the body and the edge, in the sabre's frame, with a flat face to each side so the ink
// draws where they turn.
function bladeGeometries() {
  const stations = [];
  for (let i = 0; i <= 40; i++) stations.push(BLADE.from + (BLADE.to - BLADE.from) * (1 - (1 - i / 40) ** 1.3));
  const sections = stations.map((x) => ({ x, ...bladeSection(x) }));
  // Round each cross-section, as [y, z] pairs, for the body and for the edge.
  const body = (c) => [[c.back, c.thick / 2], [c.ground, c.groundThick / 2], [c.ground, -c.groundThick / 2], [c.back, -c.thick / 2]];
  const edge = (c) => [[c.ground, c.groundThick / 2], [c.edge, 0.02], [c.edge, -0.02], [c.ground, -c.groundThick / 2]];
  const solid = (outline) => {
    const out = [];
    const quad = (a, b, c, d) => out.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i + 1 < sections.length; i++) {
      const [p, q] = [sections[i], sections[i + 1]];
      const [P, Q] = [outline(p), outline(q)];
      for (let j = 0; j < P.length; j++) {
        const k = (j + 1) % P.length;
        quad([p.x, ...P[j]], [q.x, ...Q[j]], [q.x, ...Q[k]], [p.x, ...P[k]]);
      }
    }
    // Close the end at the guard, and the point.
    for (const [c, flip] of [[sections[0], true], [sections.at(-1), false]]) {
      const ring = outline(c).map(([y, z]) => [c.x, y, z]);
      if (flip) ring.reverse();
      quad(ring[0], ring[1], ring[2], ring[3]);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(out), 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  return { body: solid(body), edge: solid(edge) };
}

/**
 * The sabre, in the frame of the hand on the blade as gripFrame has it: x along the blade toward its point from the
 * hand's point on it, y toward the edge, z = x × y. Its parts are named for the renderer to colour: the blade and its
 * edge, the bell guard and the knuckle bow round the fist, the grip and the pommel.
 */
function makeSabre() {
  const sabre = new Group();
  sabre.name = "sabre";
  // The blade, from where it comes out of the guard to the point, and its edge.
  const blade = bladeGeometries();
  sabre.add(part(blade.body, "blade"));
  sabre.add(part(blade.edge, "edge"));
  // The bell: a shallow dome over the fist, its crown toward the point, deeper on the side of the edge.
  const bell = new SphereGeometry(6.9, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.47);
  sabre.add(part(bell, "guard", new Matrix4().makeTranslation(-3.8, 1.6, 0).multiply(new Matrix4().makeScale(1, 1, 0.85)).multiply(new Matrix4().makeRotationZ(-Math.PI / 2))));
  // The knuckle bow, a flat bar from the rim of the bell round the fingers into the pommel.
  const bow = new CatmullRomCurve3([
    new Vector3(-3.0, 7.9, 0),
    new Vector3(-5.2, 7.4, 0),
    new Vector3(-8.4, 6.0, 0),
    new Vector3(-10.8, 4.0, 0),
    new Vector3(-12.6, 1.5, 0),
  ]);
  sabre.add(part(new TubeGeometry(bow, 24, 0.38, 8), "guard", new Matrix4().makeScale(1, 1, 2.2)));
  // The grip, and the pommel at its end.
  sabre.add(part(new CylinderGeometry(1.0, 1.1, 11.9, 12), "grip", new Matrix4().makeTranslation(-6.25, 0, 0).multiply(new Matrix4().makeRotationZ(Math.PI / 2))));
  sabre.add(part(new SphereGeometry(1.25, 14, 10), "pommel", new Matrix4().makeTranslation(-12.9, 0, 0)));
  return sabre;
}

/**
 * The rig of one body: its bones at rest, and what posing needs to know of them, worked out once. `figure` is one of
 * readBodies' figures, `bodies` all of it.
 */
function makeRig(bodies, figure) {
  const names = bodies.bones.map((b) => b.name);
  const at = Object.fromEntries(names.map((n, i) => [n, i]));
  const parent = bodies.bones.map((b) => b.parent);
  const heads = figure.heads.map(V);
  const tails = figure.tails.map(V);
  const head = (n) => heads[at[n]];
  const offset = heads.map((h, i) => (parent[i] < 0 ? h.clone() : h.clone().sub(heads[parent[i]])));
  const rest = (a, b) => unit(head(b).clone().sub(head(a)));
  const length = (a, b) => head(a).distanceTo(head(b));

  // How high each ankle is above the sole of its shoe, from the vertices its foot moves most.
  const sole = { L: Infinity, R: Infinity };
  for (let v = 0; v < bodies.vertices; v++) {
    const bone = bodies.skinIndex[4 * v];
    for (const side of ["L", "R"]) if (bone === at[`foot.${side}`]) sole[side] = Math.min(sole[side], figure.position[3 * v + 1]);
  }

  const limb = (side, a, b, c) => ({
    upper: length(`${a}.${side}`, `${b}.${side}`),
    lower: length(`${b}.${side}`, `${c}.${side}`),
    restUpper: rest(`${a}.${side}`, `${b}.${side}`),
    restLower: rest(`${b}.${side}`, `${c}.${side}`),
    restHinge: hinge(head(`${a}.${side}`), head(`${b}.${side}`), head(`${c}.${side}`), X),
  });

  // The open hand at rest: across the knuckles from the forefinger to the little finger, out along the fingers, and
  // the side the palm faces; and the grip across it, which the fingers close round.
  const hand = (side) => {
    const wrist = head(`wrist.${side}`);
    const knuckles = [2, 3, 4, 5].map((f) => head(`finger${f}-1.${side}`));
    const middle = knuckles.reduce((s, k) => s.add(k), new Vector3()).multiplyScalar(1 / knuckles.length);
    const across = unit(knuckles[3].clone().sub(knuckles[0]));
    const out = middle.clone().sub(wrist);
    out.addScaledVector(across, -out.dot(across)).normalize();
    // For a left hand the palm is on this side; for a right hand, the other.
    const palm = new Vector3().crossVectors(across, out).multiplyScalar(side === "L" ? 1 : -1);
    const g = EASY_LAY * RAD;
    const grip = out.clone().multiplyScalar(Math.sin(g)).addScaledVector(across, -Math.cos(g));
    const centre = middle.clone().addScaledVector(out, -GRIP_BACK).addScaledVector(palm, GRIP_OUT);
    return { wrist, across, out, palm, grip, centre };
  };

  // The joints of each finger, from the knuckle out, each with how far it is to the next and the axis it bends on to close.
  const fingersOf = (side, angles) =>
    Object.entries(angles).map(([f, list]) =>
      list.map((angle, j) => {
        const i = at[`finger${f}-${j + 1}.${side}`];
        const next = at[`finger${f}-${j + 2}.${side}`];
        const bone = (next === undefined ? tails[i] : heads[next]).clone().sub(heads[i]);
        return { i, angle: angle * RAD, bone, axis: new Vector3().crossVectors(bone, hands[side].palm).normalize() };
      }),
    );
  const hands = { L: hand("L"), R: hand("R") };
  const swordFingers = fingersOf("L", SWORD_CURL);

  // The way a grip that lies `lay` degrees from the knuckles points, in the sword hand at rest, and the point of it the hand
  // turns about.
  const layWay = (lay) => hands.L.out.clone().multiplyScalar(Math.sin(lay * RAD)).addScaledVector(hands.L.across, -Math.cos(lay * RAD));
  const pinched = hands.L.centre.clone().addScaledVector(hands.L.grip, FIST - PINCH);

  // How much each finger of the sword hand closes, for a grip that lies in it at each of LAID: as far as it can round the grip
  // without going into it, evened out from one to the next so that no finger snaps shut or open as the grip turns in the hand.
  const evened = (rows) => rows.map((row, k) => row.map((share, f) => (rows[Math.max(0, k - 1)][f] + 2 * share + rows[Math.min(rows.length - 1, k + 1)][f]) / 4));
  const closest = LAID.map((lay) => {
    const way = layWay(lay);
    const off = (p) => {
      const v = p.clone().sub(pinched);
      return v.addScaledVector(way, -v.dot(way)).length();
    };
    return swordFingers.map((finger) => {
      let best = { worth: Infinity, share: 1 };
      for (let share = CURL_SHARE[0]; share <= CURL_SHARE[1]; share += 0.025) {
        const turn = new Quaternion();
        const p = heads[finger[0].i].clone();
        let worth = 0;
        finger.forEach(({ bone, axis, angle }, j) => {
          turn.multiply(new Quaternion().setFromAxisAngle(axis, share * angle));
          const step = bone.clone().applyQuaternion(turn);
          for (const k of j ? [0.5, 1] : [0.5]) {
            const d = off(p.clone().addScaledVector(step, k)) - FINGER;
            worth += d < 0 ? 6 * d * d : d * d;
          }
          p.add(step);
        });
        if (worth < best.worth) best = { worth, share };
      }
      return best.share;
    });
  });
  const closed = evened(evened(closest));

  // The sword hand's thumb lies along the back of the grip: each of its bones turns to point at the next of THUMB's
  // joints, the knuckle where it leaves the hand, the middle joint and the tip.
  const thumb = [1, 2, 3].map((j) => {
    const i = at[`finger1-${j}.L`];
    return { i, bone: (j === 3 ? tails[i] : heads[at[`finger1-${j + 1}.L`]]).clone().sub(heads[i]) };
  });
  const thumbAlong = (lay, turns) => {
    const way = layWay(lay);
    const edge = new Vector3().crossVectors(way, hands.L.palm).negate();
    if (edge.dot(hands.L.out) < 0) edge.negate();
    // The turn of the bone before, which at rest is the hand's: none.
    let before = new Quaternion();
    const start = heads[thumb[0].i].clone();
    thumb.forEach(({ i, bone }, j) => {
      const [x, y, z] = THUMB[j];
      const target = pinched.clone().addScaledVector(way, x + PINCH).addScaledVector(edge, y).addScaledVector(hands.L.palm, z);
      const turn = new Quaternion().setFromUnitVectors(unit(bone.clone().applyQuaternion(before)), target.sub(start).normalize()).multiply(before);
      turns.set(i, before.clone().invert().multiply(turn));
      start.add(bone.clone().applyQuaternion(turn));
      before = turn;
    });
  };

  // How each joint of the sword hand turns from its parent to hold a grip that lies `lay` degrees from its knuckles.
  const gripped = (lay) => {
    const turns = new Map();
    const k = Math.max(0, Math.min(LAID.length - 1.001, (lay - LAID[0]) / (LAID[1] - LAID[0])));
    const [from, to] = [closed[Math.floor(k)], closed[Math.floor(k) + 1]];
    swordFingers.forEach((finger, f) => {
      const share = from[f] + (to[f] - from[f]) * (k % 1);
      for (const { i, axis, angle } of finger) turns.set(i, new Quaternion().setFromAxisAngle(axis, share * angle));
    });
    thumbAlong(lay, turns);
    return turns;
  };
  const loose = new Map(fingersOf("R", REAR_CURL).flat().map(({ i, axis, angle }) => [i, new Quaternion().setFromAxisAngle(axis, angle)]));

  // The sword arm as arm.js has it: how long it is, and where the wrist is from the pinch of the grip, out along the hand,
  // across it and on the side of the palm.
  const fromPinch = hands.L.wrist.clone().sub(pinched);
  const swordArm = {
    upper: length("upperarm01.L", "lowerarm01.L"),
    lower: length("lowerarm01.L", "wrist.L"),
    wrist: [hands.L.out, hands.L.across, hands.L.palm].map((way) => fromPinch.dot(way)),
  };

  return {
    names,
    at,
    parent,
    heads,
    tails,
    offset,
    swordArm,
    // What `planArms` found for the postures it has been through.
    known: new Map(),
    ankle: { L: head("foot.L").y - sole.L, R: head("foot.R").y - sole.R },
    legs: { L: limb("L", "upperleg01", "lowerleg01", "foot"), R: limb("R", "upperleg01", "lowerleg01", "foot") },
    arms: { L: limb("L", "upperarm01", "lowerarm01", "wrist"), R: limb("R", "upperarm01", "lowerarm01", "wrist") },
    hands,
    gripped,
    loose,
    restFoot: { L: unit(tails[at["foot.L"]].clone().sub(head("foot.L"))), R: unit(tails[at["foot.R"]].clone().sub(head("foot.R"))) },
    restNeck: unit(tails[at.neck03].clone().sub(head("neck01"))),
  };
}

// The trunk of a skeleton: the way it leans, the way to its left shoulder, and how the bones up to the chest are turned.
function trunkOf(J) {
  const up = V([J.u[0], J.u[1], 0]);
  const shoulderLeft = unit(V(J.sh).sub(V(J.rs)));
  const qPelvis = turnTo(Y, X, Y, unit(V(J.hipF).sub(V(J.hipB))));
  const qChest = turnTo(Y, X, up, shoulderLeft);
  const between = (share) => qPelvis.clone().slerp(qChest, share);
  return { up, shoulderLeft, turns: { root: qPelvis, spine05: qPelvis, spine04: between(0.3), spine03: between(0.6), spine02: between(0.85), spine01: qChest } };
}

// What `holdSabre` asks of a skeleton whose upper arms start at `shoulder`, the sword arm's, and `other`.
const bodyOf = (J, up, shoulder, other) => ({
  shoulder: shoulder.toArray(),
  elbow: J.el,
  chest: mid(shoulder, other).addScaledVector(up, -CHEST).toArray(),
  across: unit(other.clone().sub(shoulder)).toArray(),
  up: up.toArray(),
  head: [...J.hd, 0],
});
const sabreOf = (J, G) => ({ pinch: J.hn.map((v, i) => v - PINCH * G.a[i]), a: G.a, s: G.s });

/**
 * Where every bone of a rig is and which way it faces, in the body's frame, for the pose `p`: world turns `q` and
 * the bones' starts `at`, by bone number, with the hand on the blade, `grip`, as gripFrame has it.
 */
export function poseRig(rig, p) {
  const J = skeleton(p);
  const n = rig.names.length;
  const q = Array.from({ length: n }, () => new Quaternion());
  const at = rig.heads.map((h) => h.clone());
  const fixed = new Uint8Array(n);
  const b = (name) => rig.at[name];
  const set = (name, turn) => {
    q[b(name)].copy(turn);
    fixed[b(name)] = 1;
  };
  // Every bone not given a turn of its own turns with its parent; then each starts where its parent puts it.
  const settle = () => {
    for (let i = 0; i < n; i++) {
      const pa = rig.parent[i];
      if (pa < 0) continue;
      if (!fixed[i]) q[i].copy(q[pa]);
      at[i].copy(rig.offset[i]).applyQuaternion(q[pa]).add(at[pa]);
    }
  };

  // The trunk: the hips square to the line between the hip joints, the chest to the line between the shoulders and
  // leaning with the body, and the spine turning from one to the other.
  const hipF = V(J.hipF);
  const hipB = V(J.hipB);
  const rs = V(J.rs);
  const { up, shoulderLeft, turns } = trunkOf(J);
  for (const [name, turn] of Object.entries(turns)) set(name, turn);
  // The neck leans as the skeleton's does, turning from the shoulders toward the opponent; the head faces the
  // opponent, or as far to the side as the pose's `look` turns it, nodding a little with the lean.
  const look = (p.look ?? 0) * RAD;
  const headLeft = new Vector3(Math.sin(look), 0, -Math.cos(look));
  const qNeck = turnTo(rig.restNeck, X, V([J.nu[0], J.nu[1], 0]), mix(shoulderLeft, headLeft, 0.6));
  for (const name of ["neck01", "neck02", "neck03"]) set(name, qNeck);
  const nod = J.lean * 0.15 * RAD;
  set("head", turnTo(Y, X, new Vector3(Math.sin(nod) * Math.cos(look), Math.cos(nod), Math.sin(nod) * Math.sin(look)), headLeft));
  settle();

  // The middle of the hip joints where the skeleton has the hips.
  const shift = V([...J.hip, 0]).sub(mid(at[b("upperleg01.L")], at[b("upperleg01.R")]));
  for (const point of at) point.add(shift);

  // The legs: the model's left is the leg in front, its right the leg behind. Each ankle goes where the skeleton has
  // it, as far above the floor as the model's ankle is above its sole, the knee bending the way the skeleton's does.
  const tb = (p.toeBack ?? 0) * RAD;
  // Which way each knee bends is the way the skeleton's would with the ankle a little nearer the hip, so that it is
  // settled even where the skeleton's leg is straight and its knee on the line.
  const bentKnee = (hip, ankle, front) => {
    const toward = ankle.clone().sub(hip);
    const a = hip.clone().addScaledVector(toward, 1 - KNEE_SHORTER / toward.length());
    const k = front ? knee3(J.hipF, [a.x, a.y, a.z], 1) : kneeBehind(J.hipB[0], J.hipB[1], a.x, a.y, J.hipB[2], p.kneeOut ?? 40);
    return V(k).sub(mid(hip, a));
  };
  const legs = [
    ["L", hipF, V([...J.ankF, 0]), new Vector3(1, 0, 0)],
    ["R", hipB, V([...J.ankB, 0]), new Vector3(-Math.sin(tb), 0, Math.cos(tb))],
  ];
  for (const [side, h0, a0, foot] of legs) {
    const leg = rig.legs[side];
    const hip = at[b(`upperleg01.${side}`)];
    const ankle = a0.clone().setY(a0.y - 8 + rig.ankle[side]);
    const leftOfFoot = new Vector3().crossVectors(Y, foot).normalize();
    const { joint: knee, axis } = solveJoint(hip, ankle, leg.upper, leg.lower, bentKnee(h0, a0, side === "L"), foot);
    const qThigh = turnTo(leg.restUpper, leg.restHinge, knee.clone().sub(hip), axis);
    set(`upperleg01.${side}`, qThigh);
    set(`upperleg02.${side}`, qThigh);
    const qShin = turnTo(leg.restLower, leg.restHinge, ankle.clone().sub(knee), axis);
    set(`lowerleg01.${side}`, qShin);
    set(`lowerleg02.${side}`, qShin);
    // The foot flat on the floor, its toe the way the skeleton's points, turned up at the toe as it is lifted.
    const restFoot = rig.restFoot[side];
    const pitch = Math.atan2(-restFoot.y, Math.hypot(restFoot.x, restFoot.z));
    const tilt = Math.min(30, Math.max(0, (a0.y - 8) * 2.1)) * RAD;
    const dir = foot.clone().multiplyScalar(Math.cos(pitch - tilt)).add(new Vector3(0, -Math.sin(pitch - tilt), 0));
    set(`foot.${side}`, turnTo(restFoot, X, dir, leftOfFoot));
  }
  settle();

  // If a hand is out of an arm's reach, the shoulder comes forward toward it, turning on the collarbone.
  const comeForward = (side, wrist) => {
    const arm = rig.arms[side];
    const reach = REACH * (arm.upper + arm.lower);
    const pivot = at[b(`clavicle.${side}`)];
    const shoulder = at[b(`upperarm01.${side}`)];
    if (shoulder.distanceTo(wrist) <= reach) return;
    const axis = new Vector3().crossVectors(shoulder.clone().sub(pivot), wrist.clone().sub(pivot));
    if (axis.lengthSq() < 1e-8) return;
    axis.normalize();
    const moved = (angle) => shoulder.clone().sub(pivot).applyAxisAngle(axis, angle).add(pivot);
    let [lo, hi] = [0, SHOULDER_REACH * RAD];
    if (moved(hi).distanceTo(wrist) <= reach) {
      for (let k = 0; k < 20; k++) {
        const m = (lo + hi) / 2;
        if (moved(m).distanceTo(wrist) > reach) lo = m;
        else hi = m;
      }
    }
    set(`clavicle.${side}`, new Quaternion().setFromAxisAngle(axis, hi).multiply(q[b("spine01")]));
    settle();
  };
  // An arm from its shoulder to `wrist` with its elbow at `joint`, bending about `axis`, the hand turned `qWrist` (or along
  // the forearm) and its fingers closed.
  const setArm = (side, wrist, { joint, axis }, qWrist, curls) => {
    const arm = rig.arms[side];
    const qUpper = turnTo(arm.restUpper, arm.restHinge, joint.clone().sub(at[b(`upperarm01.${side}`)]), axis);
    const qFore = turnTo(arm.restLower, arm.restHinge, wrist.clone().sub(joint), axis);
    const qHand = qWrist ?? qFore;
    set(`upperarm01.${side}`, qUpper);
    set(`upperarm02.${side}`, qUpper);
    // The hand's turn about the forearm is shared out along it, so the wrist does not wring.
    const twist = twistOf(qFore.clone().invert().multiply(qHand), arm.restLower);
    set(`lowerarm01.${side}`, qFore.clone().multiply(new Quaternion().slerp(twist, FOREARM_TWIST[0])));
    set(`lowerarm02.${side}`, qFore.clone().multiply(new Quaternion().slerp(twist, FOREARM_TWIST[1])));
    set(`wrist.${side}`, qHand);
    // The fingers close, each joint turning from the one before.
    for (let i = 0; i < n; i++) {
      const turn = curls.get(i);
      if (turn) set(rig.names[i], q[rig.parent[i]].clone().multiply(turn));
      else if (!fixed[i] && rig.parent[i] >= 0) q[i].copy(q[rig.parent[i]]);
    }
    settle();
  };

  // The sword hand, the model's left, holds the grip as gripFrame has the hilt in the hand, the palm the way the hand's
  // frame says, and the arm is the most comfortable one that lets it (arm.js).
  const G = gripFrame(J);
  const hand = rig.hands.L;
  const hold = () => holdSabre(rig.swordArm, sabreOf(J, G), bodyOf(J, up, at[b("upperarm01.L")], at[b("upperarm01.R")]), p.swing);
  for (const side of ["L", "R"]) set(`clavicle.${side}`, q[b("spine01")]);
  settle();
  let held = hold();
  comeForward("L", V(held.wrist));
  if (held.over > 0) held = hold();
  const wrist = V(held.wrist);
  const qHand = new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(V(held.hand.out), V(held.hand.across), V(held.hand.palm)).multiply(new Matrix4().makeBasis(hand.out, hand.across, hand.palm).transpose()),
  );
  setArm("L", wrist, { joint: V(held.elbow), axis: V(held.hinge) }, qHand, rig.gripped(held.lay));

  // The rear hand, the model's right, goes where the skeleton has it, its elbow bending the way the skeleton's does.
  const rear = V(J.rh);
  comeForward("R", rear);
  const bend = V(J.re).sub(mid(rs, rear));
  setArm("R", rear, solveJoint(at[b("upperarm01.R")], rear, rig.arms.R.upper, rig.arms.R.lower, bend, new Vector3(-0.4, -0.3, 1)), null, rig.loose);
  // Where a hand out of reach falls short of where it would hold the sabre: the sabre goes with it.
  const short = at[b("wrist.L")].clone().sub(wrist);
  return { q, at, grip: G, wrists: { L: wrist, R: rear }, short, held };
}

// How many moments of a move are looked at to plan the elbow: one for every so many ms, and no more than so many.
const LOOK_MS = 60;
const LOOKS = 5;
// What was found for a posture is kept, for so many of them, since a scene comes back to the same ones, and the Creator changes
// one step at a time.
const KEPT = 4000;

/**
 * The scene with the elbows of its sword arms planned: every pose of a step with how far round its elbow is, `swing`, which moves
 * from step to step as the joints do. `rigs`: { A, B }, the fencers'.
 */
export function planArms(rigs, timeline) {
  const steps = timeline.steps.map((step) => ({ ...step }));
  for (const who of timeline.solo ? ["A"] : ["A", "B"]) {
    const rig = rigs[who];
    // Where a bone starts, from the middle of the hips, with the trunk's bones turned as `turns` has them and the rest as they are.
    const starts = (i, turns) => {
      const pa = rig.parent[i];
      if (pa < 0) return { at: rig.heads[i].clone(), turn: turns[rig.names[i]] };
      const from = starts(pa, turns);
      return { at: rig.offset[i].clone().applyQuaternion(from.turn).add(from.at), turn: turns[rig.names[i]] ?? from.turn };
    };
    const place = (name, turns) => starts(rig.at[name], turns).at;
    const round = (p) => {
      const key = Object.entries(p).map(([name, value]) => (name === "x" ? "" : value)).join();
      const known = rig.known.get(key);
      if (known) return known;
      const J = skeleton(p);
      const { up, turns } = trunkOf(J);
      const hips = mid(place("upperleg01.L", turns), place("upperleg01.R", turns));
      const [shoulder, other] = ["L", "R"].map((side) => place(`upperarm01.${side}`, turns).sub(hips).add(V([...J.hip, 0])));
      const found = strainRound(rig.swordArm, sabreOf(J, gripFrame(J)), bodyOf(J, up, shoulder, other));
      if (rig.known.size >= KEPT) rig.known.clear();
      rig.known.set(key, found);
      return found;
    };
    // The steps through which the fencer stands still are one.
    const stops = [];
    steps.forEach((step, k) => {
      if (k > 0 && samePose(step[who], steps[k - 1][who])) stops.at(-1).last = k;
      else stops.push({ first: k, last: k });
    });
    const swings = planElbow(
      stops.map(({ first, last }) => {
        const step = timeline.steps[first];
        const ms = first > 0 ? step.holdStart - step.start : 0;
        const looks = ms > 0 ? Math.min(LOOKS, Math.max(1, Math.round(ms / LOOK_MS))) : 0;
        const runs = timeline.steps[first - 1]?.through || step.through;
        const way = Array.from({ length: looks }, (_, i) => {
          const u = (i + 0.5) / looks;
          return { share: runs ? u : ease(u, step.ease), ...round(poseAt(timeline, step.start + u * ms)[who]) };
        });
        return { at: round(step[who]), hold: timeline.steps[last].end - step.holdStart, way, ms };
      }),
    );
    stops.forEach(({ first, last }, i) => {
      for (let k = first; k <= last; k++) steps[k][who] = { ...steps[k][who], swing: swings[i] };
    });
  }
  passThrough(steps);
  return { ...timeline, steps };
}

/**
 * A fencer as a 3D figure: `group`, to put in a scene, holds the body, a skinned mesh, and the sabre, whose parts are
 * meshes named for what they are. `pose(p, dir)` poses it, dir 1 facing right and -1 facing left.
 */
export function createFigure(bodies, who) {
  const figure = bodies.figures[who];
  const rig = makeRig(bodies, figure);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(figure.position, 3));
  geometry.setAttribute("skinIndex", new BufferAttribute(bodies.skinIndex, 4));
  geometry.setAttribute("skinWeight", new BufferAttribute(bodies.skinWeight, 4, true));
  geometry.setIndex(new BufferAttribute(bodies.index, 1));
  geometry.computeVertexNormals();
  const bones = rig.names.map((name) => Object.assign(new Bone(), { name }));
  bones.forEach((bone, i) => {
    bone.position.copy(rig.offset[i]);
    if (rig.parent[i] >= 0) bones[rig.parent[i]].add(bone);
  });
  const mesh = new SkinnedMesh(geometry);
  mesh.name = `body-${who}`;
  mesh.add(bones[0]);
  mesh.updateMatrixWorld(true);
  mesh.bind(new Skeleton(bones));
  mesh.frustumCulled = false;
  const sabre = makeSabre();
  sabre.matrixAutoUpdate = false;
  const group = new Group();
  group.add(mesh, sabre);

  return {
    group,
    mesh,
    sabre,
    rig,
    pose(p, dir) {
      const { q, at, grip, short } = poseRig(rig, p);
      bones.forEach((bone, i) => {
        const pa = rig.parent[i];
        if (pa < 0) {
          bone.quaternion.copy(q[i]);
          bone.position.copy(at[i]);
        } else {
          bone.quaternion.copy(q[pa]).invert().multiply(q[i]);
        }
      });
      const [a, e] = [V(grip.a), V(grip.e)];
      sabre.matrix.makeBasis(a, e, new Vector3().crossVectors(a, e)).setPosition(V(skeleton(p).hn).add(short));
      group.position.set(p.x, 0, 0);
      group.rotation.set(0, dir < 0 ? Math.PI : 0, 0);
      group.updateMatrixWorld(true);
    },
  };
}
