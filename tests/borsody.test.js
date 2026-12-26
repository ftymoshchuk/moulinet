// The technique of the Borsody school, in the steps it is taught in: the cut to the head and the cut to the glove, five steps
// each, and the cut to the outside of the glove as the partner's palm turns. The blade goes very close to the target; the
// fingers cut; the cup turns back to protection with the arm still out; and the arm comes back. The postures are Leszák's: his
// tierce, and the arm out as he has it. Each step is held to do what it says and nothing else, and each cut to land with the
// tip of the blade where the opponent cannot hit the arm, on the bodies as the page draws them.
import assert from "node:assert/strict";
import { test } from "node:test";

import { Vector3 } from "../site/vendor/three.module.min.js";
import { BORSODY } from "../site/js/borsody.js";
import { skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { INVITATIONS } from "../site/js/movements.js";
import { inPair } from "../site/js/pairs.js";
import { buildTimeline, poseAt, resolvePose } from "../site/js/phrase.js";
import { asDrawn, assertClear, bladeOf, bodySurface, elbowOf, guarded, throughGuard, touch, withinReach } from "./contact.js";

// What each cut lands on, of the partner's body.
const ON = { head: ({ bone }) => bone === "head", glove: ({ glove }) => glove };
const CUTS = Object.entries(ON).map(([target, on]) => {
  const { phrase } = PRESETS.find(({ id }) => id === `borsody-${target}-cut-five-steps`);
  const timeline = buildTimeline(phrase);
  const body = bodySurface("B", asDrawn(timeline).steps[0].B);
  return { target, phrase, timeline, drawn: asDrawn(timeline), body, places: body.filter(on) };
});
const [HEAD, GLOVE] = CUTS;
// The cut to the outside of the glove has a step of the partner's before the fencer's own.
const PALM = (() => {
  const { phrase } = PRESETS.find(({ id }) => id === "borsody-outside-glove-cut");
  const timeline = buildTimeline(phrase);
  const drawn = asDrawn(timeline);
  return { phrase, timeline, drawn, body: bodySurface("B", drawn.steps[1].B) };
})();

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
  assert.deepEqual(BORSODY.map(({ phrase }) => phrase), [...CUTS.map(({ phrase }) => phrase), PALM.phrase]);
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
  assert.deepEqual(changed(...GLOVE.timeline.steps), ["blade", "hand", "yaw"], "and for the glove the blade comes down to it");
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
    assert.ok(handOf(two)[0] > handOf(one)[0] && apart(handOf(two), handOf(one)) > 15, `${target}: the arm goes out`);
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
      if (target !== "head") continue;
      const { straight, all } = guarded(A, B);
      assert.ok(straight > 0.9, `${label}: the cup is in the way of ${(100 * straight).toFixed(0)}% of a cut straight at the sleeve`);
      assert.ok(all > 0.4, `${label}: and of ${(100 * all).toFixed(0)}% of those from all round`);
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

test("to the glove the arm moves to the outer side and the blade comes back across from it, so that only the tip reaches and the opponent cannot hit the arm", () => {
  const { timeline, drawn } = GLOVE;
  const [tierce] = timeline.steps;
  for (const i of [2, 3, 4]) {
    const { A, B, label } = drawn.steps[i];
    const J = skeleton(timeline.steps[i].A);
    assert.ok(handOf(tierce)[2] - J.hn[2] > 12, `${label}: the hand is ${(handOf(tierce)[2] - J.hn[2]).toFixed(0)} cm further to the outer side than in tierce`);
    // The line between the two is from the one sword shoulder to the other; the cup reaches 11 cm from the middle of the hand.
    const [mine, theirs] = [J.sh, skeleton(timeline.steps[i].B).sh];
    const opposite = [timeline.steps[i].B.x - theirs[0], -theirs[2]];
    const line = mine[2] + ((opposite[1] - mine[2]) * (J.hn[0] - mine[0])) / (opposite[0] - mine[0]);
    assert.ok(line - J.hn[2] > 15, `${label}: the hand and the cup are off the line between them`);
    const across = Math.atan2(J.at(1)[2] - J.at(0)[2], J.at(1)[0] - J.at(0)[0]) * (180 / Math.PI);
    assert.ok(across > 20, `${label}: the blade goes back across at ${across.toFixed(0)}°`);
    assert.ok(withinReach(A, B) < 0.02, `${label}: B, whose hand is where it was, reaches ${(100 * withinReach(A, B)).toFixed(0)}% of the arm`);
  }
});

test("four and five: the cup turns back to protection with the arm still out, the blade coming off, and only then does the arm come back", () => {
  for (const { target, timeline, drawn, places } of CUTS) {
    const [tierce, , , three, four, five] = timeline.steps;
    assert.deepEqual(changed(three, four), ["blade", "hand"], target);
    assert.equal(four.A.hand, tierce.A.hand, `${target}: the cup is as tierce has it`);
    assert.ok(apart(handOf(three), handOf(four)) < 1e-9, `${target}: the hand is still out`);
    assert.ok(offTheTarget(drawn.steps[4].A, places) > 4, `${target}: the blade is off the target`);
    assert.ok(!changed(four, five).includes("hand"), `${target}: the cup does not turn again`);
    assert.ok(apart(handOf(four), handOf(five)) > 15, `${target}: the arm comes back`);
  }
});

test("as B turns the palm to the left the outside of the glove opens: the same cut would go into the cup if B had not", () => {
  const [guard, turned] = PALM.timeline.steps;
  assert.deepEqual([guard.A, guard.B], [resolvePose(inPair("tierce", 0)), resolvePose(inPair("tierce", guard.B.x))], "both are in tierce");
  assert.deepEqual(Object.keys(turned.B).filter((key) => turned.B[key] !== guard.B[key]), ["hand"], "nothing else of B moves");
  assert.deepEqual([guard.B.hand, turned.B.hand], [-45, 45]);
  assert.deepEqual(turned.A, guard.A, "and A waits for it");
  const { A, B } = PALM.drawn.steps[5];
  assert.ok(!throughGuard(bladeOf("A", A), bladeOf("B", B)));
  assert.ok(throughGuard(bladeOf("A", A), bladeOf("B", { ...B, hand: guard.B.hand })));
});

test("to the outside of the glove A lowers only the tip, to the level of the glove, and cuts with the fingers from the side; then the cup turns back, and then the arm", () => {
  const { steps } = PALM.timeline;
  const [guard, , low, level, close, cut, back, home, end] = steps;
  assert.deepEqual(steps.map(({ label }) => label.split(/[: ]/)[0]), ["En", "B", "One", "The", "Two", "Three", "Four", "Five", "Back"]);
  for (const step of [low, level]) assert.ok(apart(handOf(step), handOf(guard)) < 1e-9, `${step.label}: the hand stays in guard`);
  const glove = PALM.body.filter(ON.glove);
  const heights = glove.map(({ p }) => p.y);
  const tip = bladeOf("A", PALM.drawn.steps[3].A).middle(88);
  assert.ok(tip.y > Math.min(...heights) && tip.y < Math.max(...heights), `the tip is level with the glove, at ${tip.y.toFixed(0)} cm`);
  assert.ok(tip.z > Math.max(...glove.filter(({ p }) => p.x < tip.x + 12).map(({ p }) => p.z)) - 1, "and to the outside of it");
  const off = offTheTarget(PALM.drawn.steps[4].A, glove);
  assert.ok(off > 4 && off < 13, `then it is close beside the glove, ${off.toFixed(1)} cm off`);

  assert.deepEqual(changed(close, cut), ["yaw"], "the fingers alone cut, from the side");
  assert.ok(apart(handOf(close), handOf(cut)) < 1e-9);
  const blade = bladeOf("A", PALM.drawn.steps[5].A);
  const { edge, deepest } = touch(blade, PALM.body);
  assert.ok(edge.glove && edge.n.z > 0.9, `squarely on the outside of the glove (${edge.n.z.toFixed(2)})`);
  assert.ok(edge.signed > -0.1 && edge.signed < 0.6 && deepest > -0.1, `the edge touches it, ${edge.signed.toFixed(2)} cm off`);
  assert.ok(edge.k >= 83, `with the tip, ${edge.k} cm out on a blade of 88`);
  assert.ok(blade.edge.dot(edge.n) < -0.8, "edge first");

  assert.deepEqual(changed(cut, back), ["hand", "yaw"]);
  assert.equal(back.A.hand, guard.A.hand, "the cup turns back to protection");
  assert.ok(apart(handOf(back), handOf(cut)) < 1e-9, "with the arm still out");
  assert.ok(apart(handOf(back), handOf(home)) > 15, "and then the arm comes back");
  assert.deepEqual([end.A, end.B], [guard.A, guard.B]);
  for (const { A, B, label } of PALM.drawn.steps) assert.ok(withinReach(A, B) < 0.02, `${label}: B does not reach A's arm`);
});

test("the fencer who cuts does not lean into the partner's point", () => {
  for (const { target, drawn } of [...CUTS, { target: "outside", drawn: PALM.drawn }]) {
    for (const { A, B, label } of drawn.steps) {
      const point = bladeOf("B", B).edgeAt(88);
      const off = Math.min(...bodySurface("A", A).filter(ON.head).map(({ p }) => point.distanceTo(p)));
      assert.ok(off > 30, `${target}, ${label}: the point is ${off.toFixed(0)} cm from the face`);
    }
  }
});

test("no blade goes into anyone, into a basket or through the other blade, at any moment of the cuts", () => {
  for (const { phrase, timeline, drawn } of [...CUTS, PALM]) {
    assertClear(timeline, phrase.name);
    // Each lands just behind the cup, over its rim, so here every place along the blade counts and not only one in four.
    for (let ms = 0; ms <= timeline.duration; ms += 5) {
      const now = poseAt(drawn, ms);
      const [a, b] = [bladeOf("A", now.A), bladeOf("B", now.B)];
      assert.ok(!throughGuard(a, b) && !throughGuard(b, a), `${phrase.name} at ${ms} ms: a blade goes through a cup`);
    }
  }
});
