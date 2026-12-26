// No blade goes through a guard: every scene for two in the practice library, as the page draws it. assertClear (contact.js)
// takes the middle of a blade at every 4th centimetre, which the rim of a guard can pass between, and is not run on every
// scene. This takes the blade's edge, middle and back against the sheet of the guard itself, and takes every scene there is.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt } from "../site/js/phrase.js";
import { asDrawn, bladeOf, throughGuard } from "./contact.js";

// The first moment of a scene at which a blade is through a guard, in words, or nothing if there is none.
function firstThrough(id, timeline) {
  const drawn = asDrawn(timeline);
  for (let ms = 0; ms <= timeline.duration; ms += 2) {
    const now = poseAt(drawn, ms);
    const [a, b] = [bladeOf("A", now.A), bladeOf("B", now.B)];
    const who = (throughGuard(a, b) && "A") || (throughGuard(b, a) && "B");
    if (who) return `${id} at ${ms} ms, ${timeline.steps[now.index].label}: ${who}'s blade is through the other's guard`;
  }
}

test("in no scene for two does a blade go through the other fencer's guard, at any moment", () => {
  const through = PRESETS.map(({ id, phrase }) => [id, buildTimeline(phrase)])
    .filter(([, timeline]) => !timeline.solo)
    .map(([id, timeline]) => firstThrough(id, timeline))
    .filter(Boolean);
  assert.deepEqual(through, []);
});
