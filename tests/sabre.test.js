// The sabre and the glove as they are drawn: the parts they are made of, the guard round the fist, and the cuff over the sleeve.
import assert from "node:assert/strict";
import { test } from "node:test";

import { Vector3 } from "../site/vendor/three.module.min.js";
import { gripFrame, skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt, resolvePose } from "../site/js/phrase.js";
import { poseRig } from "../site/js/rig.js";
import { bladeSection, makeSabre } from "../site/js/sabre.js";
import { DIR, armSurface, asDrawn, atGuard, bladeOf, bodies, figures } from "./contact.js";

const POSITIONS = ["tierce", "seconde", "prime", "quinte", "quarte", "lowTierce", "lowQuarte1", "lowQuarte2", "sixte", "septime", "guard"];
const sabre = makeSabre();
const placesOf = (name) => sabre.children.filter((part) => part.name === name).flatMap(({ geometry: { attributes } }) => Array.from({ length: attributes.position.count }, (_, i) => new Vector3().fromBufferAttribute(attributes.position, i)));
const span = (places, axis) => [Math.min(...places.map((p) => p[axis])), Math.max(...places.map((p) => p[axis]))];

test("the sabre is a blade with its fuller and its edge, a guard with its rim and its inside, a grip and a pommel", () => {
  assert.deepEqual([...new Set(sabre.children.map(({ name }) => name))], ["blade", "fuller", "edge", "guard", "lining", "rim", "grip", "pommel"]);
  for (const { name, geometry } of sabre.children) assert.ok(geometry.attributes.position.array.every(Number.isFinite), name);
});

test("the edge is ground from a hand's breadth over the hand to the point, and lies where the blade's section has it; the fuller runs out well before the point", () => {
  const edge = placesOf("edge");
  assert.deepEqual(span(edge, "x").map(Math.round), [6, 88]);
  for (const p of edge) {
    const { edge: far, ground } = bladeSection(p.x);
    assert.ok(p.y <= far + 1e-4 && p.y >= ground - 1e-4, `at ${p.x.toFixed(1)}`);
  }
  assert.ok(span(placesOf("fuller"), "x")[1] < 66);
});

test("the guard is one sheet of steel, broad where the blade comes out of it, from a curl behind the thumb round the fingers into the end of the grip", () => {
  const guard = placesOf("guard");
  const near = (x, y, reach) => guard.filter((p) => Math.hypot(p.x - x, p.y - y) < reach);
  const wide = (places) => span(places, "z")[1] - span(places, "z")[0];
  assert.ok(wide(guard) > 10.5 && wide(guard) < 13, `${wide(guard).toFixed(1)} cm wide`);
  const blade = placesOf("blade");
  assert.ok(span(guard, "x")[1] > span(blade, "x")[0], "the blade comes out of it");
  // The curl is behind the back of the blade, and small.
  const [back] = span(guard, "y");
  assert.ok(back < span(blade, "y")[0] - 6 && wide(guard.filter((p) => p.y < back + 0.5)) < 2);
  // The bow is narrow, goes round the fingers, and comes to the pommel.
  const bow = guard.filter((p) => p.x < -6);
  assert.ok(wide(bow) < 4 && bow.every((p) => p.y > 0));
  const [end] = span(placesOf("pommel"), "x");
  assert.ok(near(end + 1.5, 1.2, 1.2).length > 0, "it ends at the pommel");
});

test("the hand is behind the guard: no part of the glove comes through it, in the positions or in a movement", () => {
  const moments = POSITIONS.map((name) => [name, "A", resolvePose({ pose: name })]);
  for (const id of ["class-internal-moulinet-head-cut", "book-inner-swings", "book-parry-swings-prime", "book-binds-own", "arlow-swing-head-outside"]) {
    const timeline = asDrawn(buildTimeline(PRESETS.find((scene) => scene.id === id).phrase));
    for (let ms = 0; ms <= timeline.duration && ms <= 9000; ms += 300) moments.push([`${id} at ${ms} ms`, "A", poseAt(timeline, ms).A]);
  }
  for (const [where, who, p] of moments) {
    const blade = bladeOf(who, p);
    for (const place of armSurface(who, p)) {
      const { off, out, rim, at } = atGuard(blade, place.p);
      // At the end of the grip the bow comes down to the heel of the hand.
      if (out && !rim && at.x > -9 && at.distanceTo(new Vector3(-3.8, 1.6, 0)) < 8) assert.ok(off < 0.4, `${where}: ${off.toFixed(1)} cm through it at ${at.toArray().map((v) => v.toFixed(1))}, ${place.bone}`);
    }
  }
});

test("the cuff of the glove is round the sleeve and goes with it: the arm does not come through it, however the forearm turns", () => {
  const ROUND = 28;
  for (const who of ["A", "B"]) {
    const figure = figures[who];
    const { heads, at: boneAt } = figure.rig;
    const [elbow, wrist] = [heads[boneAt["lowerarm01.L"]], heads[boneAt["wrist.L"]]];
    const up = elbow.clone().sub(wrist).normalize();
    assert.deepEqual(figure.glove.map(({ name }) => name), ["cuff", "hem"]);
    const bands = figure.glove.map(({ geometry: { attributes } }) => attributes);
    for (const { skinWeight } of bands) for (let i = 0; i < skinWeight.count; i++) assert.equal([0, 1, 2, 3].reduce((sum, k) => sum + skinWeight.array[4 * i + k], 0), 255);
    // Skinned by hand, as three.js does it.
    const skinned = (q, at, position, index, weight, v) => {
      const place = new Vector3();
      for (let k = 4 * v; k < 4 * v + 4; k++) if (weight[k]) place.addScaledVector(new Vector3().fromArray(position, 3 * v).sub(heads[index[k]]).applyQuaternion(q[index[k]]).add(at[index[k]]), weight[k] / 255);
      return place;
    };
    const { position } = bodies.figures[who];
    const arm = [];
    for (let v = 0; v < bodies.vertices; v++) {
      const from = new Vector3().fromArray(position, 3 * v).sub(wrist);
      const height = from.dot(up);
      if (height > 2.8 && height < 8.6 && from.addScaledVector(up, -height).length() < 9) arm.push({ v, height });
    }
    assert.ok(arm.length > 30);
    for (const name of POSITIONS) {
      const { q, at } = poseRig(figure.rig, resolvePose({ pose: name }));
      const rounds = bands.flatMap(({ position: { array, count }, skinIndex, skinWeight }) =>
        Array.from({ length: count / ROUND }, (_, i) => ({
          height: new Vector3().fromArray(array, 3 * i * ROUND).sub(wrist).dot(up),
          places: Array.from({ length: ROUND }, (__, j) => skinned(q, at, array, skinIndex.array, skinWeight.array, i * ROUND + j)),
        })),
      );
      for (const { v, height } of arm) {
        const p = skinned(q, at, position, bodies.skinIndex, bodies.skinWeight, v);
        const k = rounds.findLastIndex((round) => round.height <= height && round !== rounds.at(-1));
        const share = (height - rounds[k].height) / (rounds[k + 1].height - rounds[k].height || 1);
        const ring = rounds[k].places.map((place, j) => place.clone().lerp(rounds[k + 1].places[j], share));
        const middle = ring.reduce((sum, place) => sum.add(place), new Vector3()).divideScalar(ROUND);
        const way = p.clone().sub(middle).normalize();
        const facing = ring.reduce((best, place) => (place.clone().sub(middle).normalize().dot(way) > best.clone().sub(middle).normalize().dot(way) ? place : best));
        const through = p.distanceTo(middle) - facing.distanceTo(middle);
        assert.ok(through < 0.25, `${who} in ${name}: the arm is ${through.toFixed(2)} cm through the cuff, ${height.toFixed(1)} cm up from the wrist`);
      }
    }
  }
});

test("the sabre is drawn where the hand holds it: its frame is the grip's", () => {
  for (const who of ["A", "B"]) {
    const p = resolvePose({ pose: "tierce" });
    figures[who].pose(p, DIR[who]);
    const { a, e } = gripFrame(skeleton(p));
    const [x, y] = [new Vector3(), new Vector3()];
    figures[who].sabre.matrix.extractBasis(x, y, new Vector3());
    assert.ok(x.distanceTo(new Vector3(...a)) < 1e-6 && y.distanceTo(new Vector3(...e)) < 1e-6, who);
  }
});
