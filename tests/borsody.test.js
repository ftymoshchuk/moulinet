// The technique of the Borsody school, in the steps it is taught in. The cut to the head: the cup turns, the blade goes to the
// target, very close to the mask, the fingers cut, the hand comes back almost to guard, and the cup turns back as the hand
// comes home. Each step is held to do what it says and nothing else, on the bodies as the page draws them.
import assert from "node:assert/strict";
import { test } from "node:test";

import { BORSODY } from "../site/js/borsody.js";
import { skeleton } from "../site/js/figure.js";
import { POSES, PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt } from "../site/js/phrase.js";
import { asDrawn, assertClear, bladeOf, bodySurface, touch } from "./contact.js";

const { phrase } = PRESETS.find(({ id }) => id === "borsody-head-cut-five-steps");
const timeline = buildTimeline(phrase);
const [guard, cup, target, cut, back, home] = timeline.steps;
const handOf = ({ A }) => skeleton(A).hn;
const apart = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
// What a step changes of the fencer's joints from the step before.
const changed = (from, to) => Object.keys(to.A).filter((key) => to.A[key] !== from.A[key]);
// How far the edge is from the nearest of the partner's head, looking at every centimetre of the outer half of the blade.
const HEAD = bodySurface("B", timeline.steps[0].B).filter(({ bone }) => bone === "head");
const offTheHead = (A) => {
  const blade = bladeOf("A", A);
  let least = Infinity;
  for (let k = 44; k <= 88; k++) for (const { p } of HEAD) least = Math.min(least, blade.edgeAt(k).distanceTo(p));
  return least;
};

test("the school's scenes are in Live knowledge, under a heading of their own after the drills from the classes", () => {
  const live = PRESETS.filter(({ section }) => section === "live");
  assert.deepEqual(live.filter(({ group }) => group === "Borsody school"), BORSODY);
  assert.deepEqual(live.slice(-BORSODY.length), BORSODY);
});

test("the cut to the head is taught in five steps from guard, counted out, and the partner stands still in guard", () => {
  assert.deepEqual(timeline.steps.map(({ label }) => label.split(":")[0]), ["En garde", "One", "Two", "Three", "Four", "Five"]);
  for (const step of timeline.steps) {
    assert.deepEqual(step.B, { ...POSES.guard, x: guard.B.x }, step.label);
    assert.ok(step.end - step.holdStart >= 500, `${step.label}: each is held, to be looked at`);
    assert.deepEqual([step.A.x, step.A.footF, step.A.liftF], [0, POSES.guard.footF, 0], `${step.label}: the feet stay where they are`);
  }
  assert.deepEqual(guard.A, { ...POSES.guard, x: 0 });
});

test("one: only the cup turns, until the edge faces the target; it stays turned until the last step", () => {
  assert.deepEqual(changed(guard, cup), ["hand"]);
  for (const step of [cup, target, cut, back]) assert.equal(step.A.hand, 0, step.label);
  const facing = (step) => bladeOf("A", asDrawn(timeline).steps[timeline.steps.indexOf(step)].A).edge.x;
  assert.ok(facing(guard) < 0.8, `in guard the edge faces out as well (${facing(guard).toFixed(2)})`);
  assert.ok(facing(cup) > 0.95, `and then at the opponent (${facing(cup).toFixed(2)})`);
});

test("two: the arm takes the blade onto the target, very close to the head and not touching it", () => {
  const drawn = asDrawn(timeline);
  assert.ok(handOf(target)[0] - handOf(cup)[0] > 15, "the hand goes forward");
  const off = offTheHead(drawn.steps[2].A);
  assert.ok(off > 4 && off < 12, `the edge is ${off.toFixed(1)} cm from the head`);
  for (let ms = target.start; ms <= target.holdStart; ms += 10) assert.ok(offTheHead(poseAt(drawn, ms).A) > off - 0.5, `at ${ms} ms it is no nearer than where it stops`);
});

test("three: the fingers alone cut, the arm and the hand staying where they are, and the edge lands on top of the head", () => {
  assert.deepEqual(changed(target, cut), ["blade"]);
  assert.ok(apart(handOf(target), handOf(cut)) < 1e-9, "the hand does not move");
  const { A, B } = asDrawn(timeline).steps[3];
  const blade = bladeOf("A", A);
  const { edge, deepest } = touch(blade, bodySurface("B", B));
  assert.equal(edge.bone, "head");
  assert.ok(edge.n.y > 0.8, `on top of it, the surface facing up (${edge.n.y.toFixed(2)})`);
  assert.ok(edge.signed > -0.1 && edge.signed < 0.6, `the edge touches it, ${edge.signed.toFixed(2)} cm off`);
  assert.ok(deepest > -0.1, `and nothing goes into it (${deepest.toFixed(2)})`);
  assert.ok(edge.k > 60 && edge.k < 86, `with the outer part of the blade, ${edge.k} cm out`);
  assert.ok(blade.edge.dot(edge.n) < -0.8, "edge first");
});

test("four and five: the hand comes back very close to guard with the cup still turned, and then the cup turns back as it comes home", () => {
  const [far, near] = [apart(handOf(cut), handOf(guard)), apart(handOf(back), handOf(guard))];
  assert.ok(near > 3 && near < 10, `the hand stops ${near.toFixed(1)} cm short of guard`);
  assert.ok(near < far / 3, `most of the way back from ${far.toFixed(0)} cm`);
  assert.ok(changed(back, home).includes("hand"), "the cup turns back");
  assert.deepEqual(home.A, guard.A, "to the guard it began in");
});

test("no blade goes into anyone, or through the other blade, at any moment of it", () => {
  assertClear(timeline, phrase.name);
});
