// The technique of the Borsody school, in the steps it is taught in: the cut to the head and the cut to the glove, five steps
// each. The cup turns; the blade goes very close to the target; the fingers cut; the cup turns back to protection with the arm
// still out; and the arm comes back. The postures are Leszák's: his tierce, and the arm out as he has it. Each step is held to do what it says and nothing else, and each cut to land with the tip
// of the blade while the cup covers the arm, on the bodies as the page draws them.
import assert from "node:assert/strict";
import { test } from "node:test";

import { Vector3 } from "../site/vendor/three.module.min.js";
import { BORSODY } from "../site/js/borsody.js";
import { skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { INVITATIONS } from "../site/js/movements.js";
import { inPair } from "../site/js/pairs.js";
import { buildTimeline, poseAt, resolvePose } from "../site/js/phrase.js";
import { asDrawn, assertClear, bladeOf, bodySurface, elbowOf, guarded, touch } from "./contact.js";

// What each cut lands on, of the partner's body.
const ON = { head: ({ bone }) => bone === "head", glove: ({ glove }) => glove };
const CUTS = Object.entries(ON).map(([target, on]) => {
  const { phrase } = PRESETS.find(({ id }) => id === `borsody-${target}-cut-five-steps`);
  const timeline = buildTimeline(phrase);
  const body = bodySurface("B", asDrawn(timeline).steps[0].B);
  return { target, phrase, timeline, drawn: asDrawn(timeline), body, places: body.filter(on) };
});
const [HEAD, GLOVE] = CUTS;

const handOf = ({ A }) => skeleton(A).hn;
const apart = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
// What a step changes of the fencer's joints from the step before.
const changed = (from, to) => Object.keys(to.A).filter((key) => to.A[key] !== from.A[key]).sort();
// How far the edge is from the nearest of the target, looking at every centimetre of the outer half of the blade.
const offTheTarget = (A, places) => {
  const blade = bladeOf("A", A);
  let least = Infinity;
  for (let k = 44; k <= 88; k++) for (const { p } of places) least = Math.min(least, blade.edgeAt(k).distanceTo(p));
  return least;
};

test("the school's scenes are in Live knowledge, under a heading of their own after the drills from the classes", () => {
  const live = PRESETS.filter(({ section }) => section === "live");
  assert.deepEqual(live.filter(({ group }) => group === "Borsody school"), BORSODY);
  assert.deepEqual(live.slice(-BORSODY.length), BORSODY);
  assert.deepEqual(BORSODY.map(({ phrase }) => phrase), CUTS.map(({ phrase }) => phrase));
});

test("each cut is taught in five steps from Leszák's tierce and back to it, counted out, and the partner stands still: at his tierce invitation for the head, and in tierce for the glove", () => {
  for (const { target, timeline } of CUTS) {
    assert.deepEqual(timeline.steps.map(({ label }) => label.split(":")[0]), ["En garde", "One", "Two", "Three", "Four", "Five"]);
    for (const step of timeline.steps) {
      assert.deepEqual(step.B, resolvePose(inPair("tierce", timeline.steps[0].B.x, target === "head" ? INVITATIONS.tierce : null)), `${target}, ${step.label}`);
      assert.ok(step.end - step.holdStart >= 500, `${target}, ${step.label}: each is held, to be looked at`);
      assert.deepEqual([step.A.x, step.A.footF, step.A.liftF], [0, resolvePose(inPair("tierce", 0)).footF, 0], `${target}, ${step.label}: the feet stay where they are`);
    }
    for (const step of [timeline.steps[0], timeline.steps[5]]) assert.deepEqual(step.A, resolvePose(inPair("tierce", 0)), `${target}, ${step.label}`);
  }
});

test("one: the cup turns until the edge faces the target, the hand staying where it is, and for the glove the blade is aimed at it", () => {
  assert.deepEqual(changed(...HEAD.timeline.steps), ["hand"], "for the head nothing else moves");
  assert.deepEqual(changed(...GLOVE.timeline.steps), ["blade", "hand"], "and for the glove only the blade comes down");
  for (const { target, timeline } of CUTS) {
    const [tierce, one] = timeline.steps;
    assert.equal(one.A.hand, 0, target);
    assert.ok(apart(handOf(tierce), handOf(one)) < 1e-9, `${target}: the hand stays where it is`);
  }
  // From the 6th attitude to the 3rd: in tierce the edge faces out as well as down, and then down on what is in front of it.
  const aside = (step) => Math.abs(bladeOf("A", HEAD.drawn.steps[step].A).edge.z);
  assert.ok(aside(0) > 0.5, `in tierce the edge faces out as well (${aside(0).toFixed(2)})`);
  assert.ok(aside(1) < 0.2, `and then it does not (${aside(1).toFixed(2)})`);
  // The line of the blade goes on to the glove.
  const blade = bladeOf("A", GLOVE.drawn.steps[1].A);
  const [from, along] = [blade.middle(88), blade.middle(1).sub(blade.middle(0)).normalize()];
  const miss = Math.min(...GLOVE.places.map(({ p }) => { const to = p.clone().sub(from); return to.sub(along.clone().multiplyScalar(to.dot(along))).length(); }));
  assert.ok(miss < 8, `the blade points ${miss.toFixed(1)} cm past the glove`);
});

test("two: the arm goes out and the blade comes very close to the target, above it, and does not touch it", () => {
  for (const { target, timeline, drawn, places } of CUTS) {
    const [, one, two] = timeline.steps;
    assert.ok(handOf(two)[0] - handOf(one)[0] > 15, `${target}: the hand goes forward`);
    assert.equal(two.A.hand, 0, `${target}: the cup as it was turned`);
    const off = offTheTarget(drawn.steps[2].A, places);
    assert.ok(off > 4 && off < 10, `${target}: the edge is ${off.toFixed(1)} cm from it`);
    // Leszák's tierce points at the face already, so the two must stand far enough apart for this step to come closer.
    if (target === "head") assert.ok(off < 0.6 * offTheTarget(drawn.steps[1].A, places), "much nearer than it was in tierce");
    for (let ms = two.start; ms <= two.holdStart; ms += 10) assert.ok(offTheTarget(poseAt(drawn, ms).A, places) > 4, `${target}: it touches nothing on the way, at ${ms} ms`);
  }
});

test("three: the fingers alone cut, the arm and the hand staying where they are, and the tip of the blade lands on top of the target, edge first", () => {
  for (const { target, timeline, drawn, body } of CUTS) {
    const [, , two, three] = timeline.steps;
    assert.deepEqual(changed(two, three), ["blade"], target);
    assert.ok(apart(handOf(two), handOf(three)) < 1e-9, `${target}: the hand does not move`);
    const blade = bladeOf("A", drawn.steps[3].A);
    const { edge, deepest } = touch(blade, body);
    assert.ok(ON[target](edge), `${target}: it lands on ${edge.bone}`);
    assert.ok(edge.n.y > 0.6, `${target}: on top of it, the surface facing up (${edge.n.y.toFixed(2)})`);
    assert.ok(edge.signed > -0.1 && edge.signed < 0.6, `${target}: the edge touches it, ${edge.signed.toFixed(2)} cm off`);
    assert.ok(deepest > -0.1, `${target}: and nothing goes into it (${deepest.toFixed(2)})`);
    assert.ok(edge.k >= 83, `${target}: with the tip, ${edge.k} cm out on a blade of 88`);
    assert.ok(blade.edge.dot(edge.n) < -0.8, `${target}: edge first`);
  }
});

test("the arm is out level with the shoulder, as Leszák has it, and the blade goes up from it to the head at an angle, so that the cup covers the arm", () => {
  for (const { target, timeline, drawn } of CUTS) {
    for (const i of [2, 3, 4]) {
      const { A, B, label } = drawn.steps[i];
      const J = skeleton(timeline.steps[i].A);
      assert.ok(J.hn[1] <= J.sh[1] && J.hn[1] > J.sh[1] - 6, `${target}, ${label}: the hand is level with the shoulder, and no higher`);
      assert.ok(elbowOf("A", A) > 140, `${target}, ${label}: and the arm is out`);
      const { straight, all } = guarded(A, B);
      assert.ok(straight > (target === "head" ? 0.9 : 0.7), `${target}, ${label}: the cup is in the way of ${(100 * straight).toFixed(0)}% of a cut straight at the sleeve`);
      assert.ok(all > 0.4, `${target}, ${label}: and of ${(100 * all).toFixed(0)}% of those from all round`);
    }
  }
  const { hn, el, at } = skeleton(HEAD.timeline.steps[3].A);
  const [forearm, blade] = [[el, hn], [at(0), at(1)]].map(([p, q]) => new Vector3(...q).sub(new Vector3(...p)));
  const angle = (forearm.angleTo(blade) * 180) / Math.PI;
  assert.ok(angle > 20, `the blade goes up from the forearm at ${angle.toFixed(0)}°`);
  // With the arm and the blade in one line up to the head, the cup covers none of the sleeve.
  const inLine = asDrawn(buildTimeline({ steps: [{ A: inPair("tierce", 0, { hipX: 44, lean: 5, turn: 74, arm: 18, fore: 18, blade: 14, yaw: 0, hand: 0 }), B: inPair("tierce", 250) }] })).steps[0];
  assert.ok(guarded(inLine.A, inLine.B).straight < 0.1);
});

test("four and five: the cup turns back to protection with the arm still out, the blade coming off, and only then does the arm come back", () => {
  for (const { target, timeline, drawn, places } of CUTS) {
    const [tierce, , , three, four, five] = timeline.steps;
    assert.deepEqual(changed(three, four), ["blade", "hand"], target);
    assert.equal(four.A.hand, tierce.A.hand, `${target}: the cup is as tierce has it`);
    assert.ok(apart(handOf(three), handOf(four)) < 1e-9, `${target}: the hand is still out`);
    assert.ok(offTheTarget(drawn.steps[4].A, places) > 4, `${target}: the blade is off the target`);
    assert.ok(!changed(four, five).includes("hand"), `${target}: the cup does not turn again`);
    assert.ok(handOf(four)[0] - handOf(five)[0] > 15, `${target}: the arm comes back`);
  }
});

test("the fencer who cuts does not lean into the partner's point", () => {
  for (const { target, drawn } of CUTS) {
    for (const { A, B, label } of drawn.steps) {
      const point = bladeOf("B", B).edgeAt(88);
      const off = Math.min(...bodySurface("A", A).filter(ON.head).map(({ p }) => point.distanceTo(p)));
      assert.ok(off > 30, `${target}, ${label}: the point is ${off.toFixed(0)} cm from the face`);
    }
  }
});

test("no blade goes into anyone, into a basket or through the other blade, at any moment of either cut", () => {
  for (const { phrase, timeline } of CUTS) assertClear(timeline, phrase.name);
});
