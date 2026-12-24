// The sword arm through a scene, as arm.js plans it: the elbow goes smoothly, the forearm turns no further than one can, and
// nothing of the scene is changed but how far round the elbow is.
import assert from "node:assert/strict";
import { test } from "node:test";

import { postureScene } from "../site/js/bases.js";
import { PRESETS } from "../site/js/library.js";
import { buildTimeline, mixPoses, poseAt } from "../site/js/phrase.js";
import { poseRig } from "../site/js/rig.js";
import { asDrawn, elbowOf, figures } from "./contact.js";

const timelineOf = (id) => buildTimeline(PRESETS.find((scene) => scene.id === id).phrase);
const without = ({ swing, ...pose }) => pose;

test("planning the arms of a scene gives each step how far round the elbow is, and changes nothing else", () => {
  for (const id of ["class-internal-moulinet-head-cut", "book-direct-cuts-quarte"]) {
    const timeline = timelineOf(id);
    const planned = asDrawn(timeline);
    const { solo } = timeline;
    assert.equal(planned.duration, timeline.duration);
    planned.steps.forEach((step, i) => {
      const was = timeline.steps[i];
      assert.deepEqual([step.label, step.start, step.holdStart, step.end], [was.label, was.start, was.holdStart, was.end]);
      assert.ok(Number.isFinite(step.A.swing), `${id}, ${step.label}`);
      assert.equal(Number.isFinite(step.B?.swing), !solo, "a fencer who is not there has no arm to plan");
      assert.deepEqual(without(step.A), without(was.A));
    });
    assert.ok(!timeline.steps.some(({ A }) => "swing" in A), "the scene it was given is as it was");
  }
});

test("the elbow never jumps: in the quickest swings it goes less than a centimetre in a millisecond, even as the arm comes out straight", () => {
  for (const [id, who, from, to] of [
    ["book-direct-cuts-quarte", "A", 5240, 5800],
    ["class-palm-in-quinte-circular-cut", "B", 4860, 5300],
    ["class-internal-moulinet-head-cut", "A", 400, 1700],
    ["book-swung-cuts-tierce", "A", 12260, 13400],
    ["book-parry-swings-prime", "A", 400, 2400],
  ]) {
    const timeline = asDrawn(timelineOf(id));
    const { rig } = figures[who];
    let before = null;
    for (let ms = from; ms <= to; ms += 1) {
      const elbow = poseRig(rig, poseAt(timeline, ms)[who]).at[rig.at["lowerarm01.L"]].clone();
      if (before) assert.ok(elbow.distanceTo(before) < 1, `${id} at ${ms} ms: the elbow goes ${elbow.distanceTo(before).toFixed(2)} cm in a millisecond`);
      before = elbow;
    }
  }
});

test("in every scene the forearm turns no further than a forearm can, and the grip never lies past the fingers or behind the hand", () => {
  let most = 0;
  for (const { id, phrase } of PRESETS) {
    const timeline = asDrawn(buildTimeline(phrase));
    for (let i = 0; i <= 40; i++) {
      const ms = (timeline.duration * i) / 40;
      const now = poseAt(timeline, ms);
      for (const who of timeline.solo ? ["A"] : ["A", "B"]) {
        const { turn, lay } = poseRig(figures[who].rig, now[who]).held;
        most = Math.max(most, Math.abs(turn));
        assert.ok(Math.abs(turn) < 130, `${id} at ${ms.toFixed(0)} ms, ${who}: the forearm is turned ${turn.toFixed(0)}°`);
        assert.ok(lay > -16 && lay < 71, `${id} at ${ms.toFixed(0)} ms, ${who}: the grip lies ${lay.toFixed(0)}° from the knuckles`);
      }
    }
  }
  assert.ok(most > 80, "some do turn it far, or the test would not see one");
});

test("in a movement that runs on through its steps the hand goes the short way, round with the blade; from a position to another it goes through those between", () => {
  assert.equal(mixPoses({ hand: 170 }, { hand: -170 }, 0.5, true).hand, 180);
  assert.equal(mixPoses({ hand: 170 }, { hand: -170 }, 0.5).hand, 0);
});

test("an arm a posture holds out straight is drawn straight, the shoulder drawn back to make room for the hand; a bent one is left bent", () => {
  const drawn = (name) => elbowOf("A", asDrawn(buildTimeline(postureScene(name, 0))).steps[0].A);
  for (const name of ["basicStance", "highLine", "firstPosition", "extend", "lungeHead", "lungeChest", "riposte"]) assert.ok(drawn(name) > 160, `${name}: ${drawn(name).toFixed(0)}°`);
  for (const name of ["guard", "tierce", "quarte", "quinte"]) assert.ok(drawn(name) < 130, `${name}: ${drawn(name).toFixed(0)}°`);
});
