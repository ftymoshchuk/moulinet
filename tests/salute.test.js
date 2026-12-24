// The salute of Leszák Károly's Kardvívás (1906), §18, against the book's six steps, as
// sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md has them.
import assert from "node:assert/strict";
import { test } from "node:test";

import { skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt, resolvePose, samePose } from "../site/js/phrase.js";
import { bladeOf, ownBody, touch } from "./contact.js";

const sceneOf = (id) => PRESETS.find((preset) => preset.id === id).phrase;
const [WHOLE, NO_GUEST] = ["book-salute", "book-salute-no-guest"].map((id) => buildTimeline(sceneOf(id)));
const numberOf = ({ label }) => Number(label.match(/^(\d)\. /)?.[1]);
const step = (n, after = 0) => WHOLE.steps[WHOLE.steps.findIndex((s) => numberOf(s) === n) + after];
const at = (p) => {
  const J = skeleton(p);
  return { ...J, up: J.tip[1] - J.hn[1], ahead: J.tip[0] - J.hn[0], left: J.tip[2] - J.hn[2] };
};

test("the salute is the book's six steps in their order, from tierce position to seconde", () => {
  assert.deepEqual(WHOLE.steps.map(numberOf).filter(Boolean), [1, 2, 3, 4, 5, 6]);
  assert.ok(samePose(WHOLE.steps[0].A, resolvePose({ pose: "tierce", x: WHOLE.steps[0].A.x })));
  assert.ok(samePose(WHOLE.steps.at(-1).A, resolvePose({ pose: "seconde", x: WHOLE.steps[0].A.x })));
  for (const { steps } of [WHOLE, NO_GUEST]) for (const { A, label } of steps) assert.equal(A.footF, steps[0].A.footF, `${label}: the feet stand`);

  const fourth = at(step(1).A);
  assert.equal(step(1).A.hand, 90, "1: the 4th attitude, the edge to the left");
  assert.ok(Math.abs(fourth.up) < 5 && fourth.ahead > 80, "1: the sabre is level, out in front");
  const [bent, back] = [at(step(2).A), at(step(2, 1).A)];
  assert.ok(back.up > 0 && back.ahead < -20, `2: past the upright, ${back.ahead.toFixed(0)}`);
  assert.ok(back.el[1] > fourth.el[1] + 8 && bent.el[1] > fourth.el[1], "2: the elbow rises");
  assert.ok(Math.hypot(back.hn[0] - back.sh[0], back.hn[1] - back.sh[1], back.hn[2] - back.sh[2]) < 45, "2: the forearm is bent back toward the shoulder");
  assert.ok(samePose(step(3, 1).A, step(1).A), "3: back in the 4th attitude");
});

test("when the salute swings level to the left and to the right, the upper body and the eyes turn with the sabre, and it is turned over between the two", () => {
  const front = step(3, 1).A;
  const [left, turned, right] = [step(4).A, step(5).A, step(5, 2).A];
  assert.ok(at(left).left > 60 && at(right).left < -60, `${at(left).left.toFixed(0)}, ${at(right).left.toFixed(0)}`);
  assert.ok(left.turn > front.turn + 15 && left.look > 30, "to the left");
  assert.ok(right.turn < front.turn - 15 && right.look < -30, "to the right");
  // "With extended arm": the shoulder, the elbow and the hand in one line, but for a little.
  for (const [side, p] of Object.entries({ left, right })) {
    const { sh, el, hn } = at(p);
    const length = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    assert.ok(length(sh, hn) > 0.98 * (length(sh, el) + length(el, hn)), `to the ${side} the arm is stretched out`);
  }
  assert.equal(left.hand, 90);
  assert.equal(turned.hand, -90);
  for (const key of ["arm", "armYaw", "fore", "foreYaw", "blade", "yaw", "turn", "look"]) assert.equal(turned[key], left[key], "it turns over where it is");
  for (let ms = step(4).start; ms <= step(5, 2).holdStart; ms += 20) {
    const J = at(poseAt(WHOLE, ms).A);
    assert.ok(Math.abs(J.up) < 9 && Math.abs(J.hn[1] - J.sh[1]) < 9, `level at ${ms} ms: ${J.up.toFixed(1)}, ${(J.hn[1] - J.sh[1]).toFixed(1)}`);
  }
  assert.equal(poseAt(WHOLE, WHOLE.duration).A.look, 0, "and the eyes are to the front again");
});

test("without a guest the fourth and the fifth step are left out, and nothing else", () => {
  assert.deepEqual(NO_GUEST.steps.map(numberOf).filter(Boolean), [1, 2, 3, 6]);
  // The sixth step begins with the sabre coming forward from the right; from the front there is nowhere to come from.
  const swing = (steps) => steps.slice(steps.findIndex(({ label }) => /inner swing/i.test(label))).map(({ A }) => A);
  assert.deepEqual(swing(NO_GUEST.steps), swing(WHOLE.steps));
  const upTo = NO_GUEST.steps.findIndex((s) => numberOf(s) === 6);
  assert.deepEqual(NO_GUEST.steps.slice(0, upTo).map(({ A }) => A), WHOLE.steps.slice(0, upTo).map(({ A }) => A));
  assert.equal(numberOf(WHOLE.steps[upTo]), 4);
});

test("the salute keeps the blade off the one who makes it", () => {
  for (const { steps, duration, ...rest } of [WHOLE, NO_GUEST]) {
    for (let ms = 0; ms <= duration; ms += 40) {
      const { A } = poseAt({ steps, duration, ...rest }, ms);
      const { deepest } = touch(bladeOf("A", A), ownBody("A", A), 4);
      assert.ok(deepest > 2, `at ${ms} ms it is ${deepest.toFixed(1)} cm off`);
    }
  }
});
