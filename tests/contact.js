// Where a blade touches a body: the two bodies as the page bakes them, skinned for a pose as it draws them, and the blades as
// it draws those, all on the piste, so that a test can say where a cut lands, with the edge or not, and whether a blade goes
// into anything on the way.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

import { Vector3 } from "../site/vendor/three.module.min.js";
import { readBodies } from "../site/js/bodies.js";
import { gripFrame, skeleton } from "../site/js/figure.js";
import { bladeSection, createFigure, poseRig } from "../site/js/rig.js";

export const bufferOf = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
export const bodies = readBodies(bufferOf(gunzipSync(readFileSync(new URL("../site/models/fencers.bin", import.meta.url)))));
export const figures = { A: createFigure(bodies, "A"), B: createFigure(bodies, "B") };
export const DIR = { A: 1, B: -1 };

const boneOf = (v) => bodies.bones[bodies.skinIndex[4 * v]].name;
const garmentOf = (who, v) => bodies.garments[bodies.figures[who].garment[v]];
const numbered = (keep) => Array.from({ length: bodies.vertices }, (_, v) => v).filter(keep);

// The sword arm's glove and sleeve below the elbow.
const SWORD_ARM = /^(lowerarm|wrist|finger).*\.L$/;
const arms = Object.fromEntries(["A", "B"].map((who) => [who, numbered((v) => ["glove", "jacket"].includes(garmentOf(who, v)) && SWORD_ARM.test(boneOf(v)))]));
// Everything above the legs, which is all that the book, and sabre, lets a fencer cut.
const LEGS = /leg|foot/;
const upper = numbered((v) => !LEGS.test(boneOf(v)));

const OWN_ARM = /(clavicle|upperarm|lowerarm|wrist|metacarpal|finger)[^.]*\.L$/;
const notSwordArm = numbered((v) => !OWN_ARM.test(boneOf(v)));

// The points `which` of a body, skinned as the page draws them, on the piste, each with the way the surface faces there, the
// bone it moves with most and whether it is on the glove.
function surface(who, p, which) {
  const { q, at } = poseRig(figures[who].rig, p);
  const { heads, position } = bodies.figures[who];
  const normal = figures[who].mesh.geometry.getAttribute("normal").array;
  const d = DIR[who];
  const [rested, faced, P, N] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  return which.map((v) => {
    P.set(0, 0, 0);
    N.set(0, 0, 0);
    for (let j = 0; j < 4; j++) {
      const w = bodies.skinWeight[4 * v + j] / 255;
      if (!w) continue;
      const b = bodies.skinIndex[4 * v + j];
      rested.set(position[3 * v] - heads[b][0], position[3 * v + 1] - heads[b][1], position[3 * v + 2] - heads[b][2]);
      P.addScaledVector(rested.applyQuaternion(q[b]).add(at[b]), w);
      N.addScaledVector(faced.set(normal[3 * v], normal[3 * v + 1], normal[3 * v + 2]).applyQuaternion(q[b]), w);
    }
    return { p: new Vector3(p.x + d * P.x, P.y, d * P.z), n: new Vector3(d * N.x, N.y, d * N.z).normalize(), bone: boneOf(v), glove: garmentOf(who, v) === "glove" };
  });
}

/** The sword arm's glove and sleeve below the elbow. */
export const armSurface = (who, p) => surface(who, p, arms[who]);

/** All of a body but its sword arm, which is what a fencer's own blade must keep clear of. */
export const ownBody = (who, p) => surface(who, p, notSwordArm);

/** The whole of a body above the legs. */
export const bodySurface = (who, p) => surface(who, p, upper);

// A blade as the page draws it, on the piste: its middle k cm out from the hand, its edge and its back, and the way the
// edge faces; moved with a hand that falls short.
export function bladeOf(who, p) {
  const J = skeleton(p);
  const { short } = poseRig(figures[who].rig, p);
  const d = DIR[who];
  const G = gripFrame(J);
  const middle = (k) => {
    const q = J.at(k);
    return new Vector3(p.x + d * (q[0] + short.x), q[1] + short.y, d * (q[2] + short.z));
  };
  const edge = new Vector3(d * G.e[0], G.e[1], d * G.e[2]);
  const along = (k, y) => middle(k).addScaledVector(edge, y);
  return { middle, edge, edgeAt: (k) => along(k, bladeSection(k).edge), backAt: (k) => along(k, bladeSection(k).back) };
}

/**
 * Where a blade comes nearest a surface: how far its edge is from it (negative inside it), which way the surface faces there,
 * how far out along the blade, the bone there and whether that is the glove; and the deepest any part goes, which is Infinity
 * where the blade is nowhere near. It looks every `step` cm along the blade.
 */
export function touch(blade, points, step = 1) {
  const samples = [];
  const lo = new Vector3(Infinity, Infinity, Infinity);
  const hi = new Vector3(-Infinity, -Infinity, -Infinity);
  for (let k = 3; k <= 88; k += step) {
    for (const [line, x] of [["edge", blade.edgeAt(k)], ["middle", blade.middle(k)], ["back", blade.backAt(k)]]) {
      samples.push([k, line, x]);
      lo.min(x);
      hi.max(x);
    }
  }
  lo.subScalar(4);
  hi.addScalar(4);
  const close = points.filter(({ p }) => p.x > lo.x && p.y > lo.y && p.z > lo.z && p.x < hi.x && p.y < hi.y && p.z < hi.z);
  let edge = null;
  let deepest = Infinity;
  for (const [k, line, x] of samples) {
    let near = null;
    let nd = 16;
    for (const s of close) {
      const d = x.distanceToSquared(s.p);
      if (d < nd) [nd, near] = [d, s];
    }
    if (!near) continue;
    const signed = (x.x - near.p.x) * near.n.x + (x.y - near.p.y) * near.n.y + (x.z - near.p.z) * near.n.z;
    deepest = Math.min(deepest, signed);
    if (line === "edge" && (!edge || nd < edge.nd)) edge = { nd, k, signed, p: near.p, n: near.n, bone: near.bone, glove: near.glove };
  }
  return { edge, deepest };
}
