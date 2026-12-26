// Where a blade touches a body: the two bodies as the page bakes them, skinned for a pose as it draws them, and the blades as
// it draws those, all on the piste, so that a test can say where a cut lands, with the edge or not, and whether a blade goes
// into anything on the way.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

import { DoubleSide, Line3, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "../site/vendor/three.module.min.js";
import { readBodies } from "../site/js/bodies.js";
import { gripFrame, skeleton } from "../site/js/figure.js";
import { poseAt, samePose } from "../site/js/phrase.js";
import { createFigure, planArms, poseRig } from "../site/js/rig.js";
import { bladeSection } from "../site/js/sabre.js";

export const bufferOf = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
export const bodies = readBodies(bufferOf(gunzipSync(readFileSync(new URL("../site/models/fencers.bin", import.meta.url)))));
export const figures = { A: createFigure(bodies, "A"), B: createFigure(bodies, "B") };
export const DIR = { A: 1, B: -1 };

const planned = new WeakMap();
/** A scene as the page draws it, with the sword arms planned: its poses say where each elbow is, and are else as they were. */
export function asDrawn(timeline) {
  if (!planned.has(timeline)) planned.set(timeline, planArms({ A: figures.A.rig, B: figures.B.rig }, timeline));
  return planned.get(timeline);
}

/** How far the sword arm is bent at the elbow as it is drawn (degrees), 180 when it is straight. */
export function elbowOf(who, p) {
  const { rig } = figures[who];
  const { at } = poseRig(rig, p);
  const [shoulder, elbow, wrist] = ["upperarm01.L", "lowerarm01.L", "wrist.L"].map((name) => at[rig.at[name]]);
  return (shoulder.clone().sub(elbow).angleTo(wrist.clone().sub(elbow)) * 180) / Math.PI;
}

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

// The sheet of the guard as sabre.js makes it, in the sabre's frame: some of its places, the way it faces there, and whether each
// is on its rim.
const SHEET = (() => {
  const { position, normal } = figures.A.sabre.children.find((part) => part.name === "guard").geometry.attributes;
  const across = Array.from({ length: position.count }, (_, i) => i).findIndex((i) => i > 0 && position.getZ(i) < position.getZ(i - 1));
  const along = position.count / across;
  const places = [];
  for (let i = 0; i < position.count; i++) {
    const [k, j] = [Math.floor(i / across), i % across];
    if (k % 3 || j % 2) continue;
    places.push({ p: new Vector3().fromBufferAttribute(position, i), n: new Vector3().fromBufferAttribute(normal, i), rim: [0, across - 1].includes(j) || [0, along - 1].includes(k) });
  }
  return places;
})();
// Half of a blade where it can meet a guard; the middle of the room for the hand behind it, and how far from there that room and
// the guard itself reach.
const HALF_BLADE = 0.3;
const HOLLOW = new Vector3(-3.8, 1.6, 0);
const HOLLOW_REACH = 8;
const GUARD_REACH = 10.7;

/**
 * Where a place is against the guard of the sabre `blade` is of, as { off, out, rim }: how far it is from the nearest of the
 * sheet, whether it is on the outside of the sheet there, and whether that is on the rim; or, when it is further than any of the
 * guard is, just how far.
 */
export function atGuard(blade, place) {
  const along = blade.middle(1).sub(blade.middle(0));
  const from = place.clone().sub(blade.middle(0));
  const at = new Vector3(from.dot(along), from.dot(blade.edge), from.dot(along.clone().cross(blade.edge)));
  const hollow = at.distanceTo(HOLLOW);
  if (hollow > GUARD_REACH + 1) return { off: hollow - GUARD_REACH, out: true, rim: true };
  const near = SHEET.reduce((best, s) => (s.p.distanceToSquared(at) < best.p.distanceToSquared(at) ? s : best));
  // Off over the wrist it is not in the basket either.
  return { off: near.p.distanceTo(at), out: hollow > HOLLOW_REACH || at.clone().sub(near.p).dot(near.n) >= 0, rim: near.rim, at };
}

/** How far a place on the middle of a blade is outside another sabre's guard, negative inside it. */
export function outsideBell(blade, place) {
  const { off, out, rim } = atGuard(blade, place);
  return out || rim ? off - HALF_BLADE : -off;
}

const GUARD = new Mesh(figures.A.sabre.children.find((part) => part.name === "guard").geometry, new MeshBasicMaterial({ side: DoubleSide }));
GUARD.updateMatrixWorld();
// Whether the guard of a sabre is in the way of a straight line from one place to another.
function guardStops(blade) {
  const grip = blade.middle(0);
  const [along, edge] = [blade.middle(1).sub(grip).normalize(), blade.edge.clone().normalize()];
  const axes = [along, edge, along.clone().cross(edge)];
  const inSabre = (p) => new Vector3(...axes.map((axis) => p.clone().sub(grip).dot(axis)));
  const ray = new Raycaster();
  return (from, to) => {
    const start = inSabre(from);
    const line = inSabre(to).sub(start);
    ray.far = line.length() - 0.3;
    ray.set(start, line.normalize());
    return ray.intersectObject(GUARD).length > 0;
  };
}
/** Whether a blade goes through the guard of the other sabre, anywhere along the outer two thirds of it. */
export function throughGuard(blade, other) {
  // One that stays further from the middle of the room behind the guard than the guard reaches, and its own width besides,
  // cannot go through it, and most of the time none comes so near: then there is no need to try it against the sheet.
  const grip = other.middle(0);
  const along = other.middle(1).sub(grip);
  const hollow = grip.clone().addScaledVector(along, HOLLOW.x).addScaledVector(other.edge, HOLLOW.y).addScaledVector(along.clone().cross(other.edge), HOLLOW.z);
  if (new Line3(blade.middle(30), blade.middle(88)).closestPointToPoint(hollow, true, new Vector3()).distanceTo(hollow) > GUARD_REACH + 3) return false;
  const stops = guardStops(other);
  return [blade.edgeAt, blade.middle, blade.backAt].some((line) => stops(line(88), line(30)));
}
// Where the opponent's hand is for a cut at the arm, seen from the opponent's sword shoulder: how far it is turned aside from the arm, and up (degrees).
const STOP_CUTS = { straight: [0, 0], above: [0, 18], below: [0, -18], inside: [18, 0], outside: [-18, 0] };

/**
 * How much of A's sword arm, the sleeve from the glove to the elbow, A's guard is in the way of when B cuts at it, from 0 to 1: `straight`
 * from B's sword shoulder, and `all`, that and from above, below and either side as well. B's blade is taken as straight on from B's hand,
 * which is half or all of the way out.
 */
export function guarded(a, b) {
  const stops = guardStops(bladeOf("A", a));
  const sleeve = armSurface("A", a).filter(({ glove }) => !glove);
  const middle = sleeve.reduce((sum, { p }) => sum.add(p), new Vector3()).divideScalar(sleeve.length);
  const J = skeleton(b);
  const shoulder = new Vector3(b.x - J.sh[0], J.sh[1], -J.sh[2]);
  const toArm = middle.sub(shoulder).normalize();
  const shares = Object.entries(STOP_CUTS).map(([name, [aside, up]]) => {
    const [round, rise] = [Math.atan2(toArm.z, -toArm.x) + (aside * Math.PI) / 180, Math.asin(toArm.y) + (up * Math.PI) / 180];
    const way = new Vector3(-Math.cos(rise) * Math.cos(round), Math.sin(rise), Math.cos(rise) * Math.sin(round));
    const seen = [30, 55].flatMap((reach) => {
      const hand = shoulder.clone().addScaledVector(way, reach);
      return sleeve.filter(({ p, n }, i) => i % 3 === 0 && n.dot(hand.clone().sub(p)) > 0).map(({ p }) => stops(hand, p));
    });
    return [name, seen.filter(Boolean).length / seen.length];
  });
  return { straight: shares[0][1], all: shares.reduce((sum, [, share]) => sum + share, 0) / shares.length };
}

/**
 * How much of A's sword arm, the glove and the sleeve, B's blade reaches past A's guard, from 0 to 1: from B's hand where it is, or
 * `nearer` cm nearer to A's.
 */
export function withinReach(a, b, nearer = 0) {
  const blade = bladeOf("A", a);
  const stops = guardStops(blade);
  const hand = bladeOf("B", b).middle(0);
  hand.addScaledVector(blade.middle(0).sub(hand).normalize(), nearer);
  const arm = armSurface("A", a).filter((_, i) => i % 3 === 0);
  return arm.filter(({ p, n }) => n.dot(hand.clone().sub(p)) > 0 && p.distanceTo(hand) <= 88 && !stops(hand, p)).length / arm.length;
}

/**
 * Where two blades pass each other, each taken as its middle line and that line made longer both ways: how far out along each
 * they are nearest (`a` and `b`, in cm from the hand), on which side of the one the other is, how far apart the blades
 * themselves are, and whether they cross, seen from where the lines are nearest.
 */
export function crossing(first, second) {
  const [p, q] = [first.middle(0), second.middle(0)];
  const [u, v] = [first.middle(1).sub(p), second.middle(1).sub(q)];
  const w = p.clone().sub(q);
  const [uv, uw, vw] = [u.dot(v), u.dot(w), v.dot(w)];
  const across = Math.max(1e-9, 1 - uv * uv);
  const [a, b] = [(uv * vw - uw) / across, (vw - uv * uw) / across];
  const on = (k) => Math.max(0, Math.min(88, k));
  const near = on(uv * on(a) + vw);
  return { a, b, side: Math.sign(u.clone().cross(v).dot(w)), apart: first.middle(on(uv * near - uw)).distanceTo(second.middle(near)), cross: a > 5 && a < 88 && b > 5 && b < 88 };
}

// Whether a blade comes anywhere near a body, by the lines of its skeleton: most of the time it does not, and then the body
// need not be skinned.
function comesNear(blade, who, p) {
  const J = skeleton(p);
  const at = ([x, y, z = 0]) => new Vector3(p.x + DIR[who] * x, y, DIR[who] * z);
  const joints = [J.hip, J.nk, J.hd, J.sh, J.el, J.hn, J.rs, J.re, J.rh].map(at);
  const middles = [[0, 1], [3, 4], [4, 5], [6, 7], [7, 8]].map(([i, j]) => joints[i].clone().lerp(joints[j], 0.5));
  const from = blade.middle(0);
  const along = blade.middle(1).sub(from);
  return [...joints, ...middles].some((q) => q.distanceTo(blade.middle(Math.max(0, Math.min(88, along.dot(q.clone().sub(from)))))) < 32);
}

/**
 * That in a scene for two no blade goes into the other fencer or the other's basket, and no blade through the other blade, at
 * any moment that anyone moves. A move that is made again just as it was is looked at once: `seen` keeps those of every scene
 * it is given for.
 */
export function assertClear(timeline, where, seen = new Set()) {
  const { steps } = timeline;
  const drawn = asDrawn(timeline);
  const still = {};
  const bodyOf = (who, p) => {
    if (!still[who] || !samePose(still[who].p, p)) still[who] = { p, body: bodySurface(who, p) };
    return still[who].body;
  };
  for (const [i, step] of steps.entries()) {
    // What a move looks like depends on the steps before and after it where it runs on through them.
    const move = JSON.stringify(steps.slice(Math.max(0, i - 2), i + 2).map(({ A, B, start, holdStart, end, ease, through }) => [A, B, holdStart - start, end - holdStart, ease, through]));
    if (i === 0 || seen.has(move)) continue;
    seen.add(move);
    let before = null;
    for (let ms = step.start; ms <= step.holdStart; ms += 2) {
      const now = poseAt(drawn, ms);
      const blades = { A: bladeOf("A", now.A), B: bladeOf("B", now.B) };
      const at = `${where} at ${ms} ms, ${step.label}`;
      const passing = crossing(blades.A, blades.B);
      if (passing.cross && before?.cross) assert.equal(passing.side, before.side, `${at}: one blade goes through the other`);
      before = passing;
      if ((ms - step.start) % 10 && ms + 2 <= step.holdStart) continue;
      for (const [who, other] of [["A", "B"], ["B", "A"]]) {
        for (let k = 88; k > 24; k -= 4) assert.ok(outsideBell(blades[other], blades[who].middle(k)) > 0, `${at}: ${who}'s blade is in ${other}'s basket`);
        if (!comesNear(blades[who], other, now[other])) continue;
        const { deepest } = touch(blades[who], bodyOf(other, now[other]), 2);
        assert.ok(deepest > -0.1, `${at}: ${who}'s blade goes ${(-deepest).toFixed(2)} cm into ${other}`);
      }
    }
  }
}

// Where on the master each cut must land: the part of the body, and the side of it. `n` is the way the surface faces in the
// master's own frame, forward, up and toward the chest side, which is the inside; `up` is how far the place is above the hips.
const ARM = /^(upperarm|lowerarm)\d+\.L$/;
const TRUNK = /^(spine|clavicle|root)/;
const LANDS = {
  "the head": ({ bone, n }) => bone === "head" && n.y > 0.45,
  "the outer face": ({ bone, n }) => bone === "head" && n.z < -0.5,
  "the inner face": ({ bone, n }) => bone === "head" && n.z > 0.5,
  "the chest": ({ bone, n, up }) => TRUNK.test(bone) && n.z > 0.35 && up > 30,
  "the belly": ({ bone, n, up }) => TRUNK.test(bone) && n.z > 0.35 && up > 5 && up < 27,
  "the side": ({ bone, n, up }) => TRUNK.test(bone) && n.z < -0.35 && up > 5 && up < 35,
  "the arm, from above": ({ bone, n }) => ARM.test(bone) && n.y > 0.7,
  "the arm, from below": ({ bone, n }) => ARM.test(bone) && n.y < -0.7,
  "the arm, on the inside": ({ bone, n }) => ARM.test(bone) && n.z > 0.7,
  "the arm, on the outside": ({ bone, n }) => ARM.test(bone) && n.z < -0.7,
};

/** That a cut of a scene, at the end of its lunge, lands edge first on what its step names, with the outer part of the blade and without going in; the name of the target is returned. */
export function assertLands(timeline, step, where) {
  const cut = asDrawn(timeline).steps[timeline.steps.indexOf(step)];
  const target = cut.label.match(/^A lunges: cut to (.+?)(?: \(|$)/)[1];
  const blade = bladeOf("A", cut.A);
  const { edge, deepest } = touch(blade, bodySurface("B", cut.B));
  const at = { bone: edge.bone, n: { y: edge.n.y, z: -edge.n.z }, up: edge.p.y - cut.B.hipY };
  assert.ok(LANDS[target](at), `${where}: it lands on ${JSON.stringify(at)}`);
  assert.ok(edge.signed > -0.1 && edge.signed < 0.6, `${where}: the edge touches it, ${edge.signed.toFixed(2)} cm off`);
  assert.ok(deepest > -0.1, `${where}: and nothing goes into it (${deepest.toFixed(2)})`);
  assert.ok(edge.k > 60 && edge.k < 86, `${where}: on the middle of the blade or beyond, ${edge.k} cm out`);
  assert.ok(blade.edge.dot(edge.n) < -0.8, `${where}: edge first (${blade.edge.dot(edge.n).toFixed(2)})`);
  return target;
}
