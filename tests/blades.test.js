// No blade goes through the other: every scene for two in the practice library, as the page draws it. Blades may meet, bind
// and pass each other, but never go through each other. assertClear (contact.js) looks for this too, but is not run on every
// scene.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt } from "../site/js/phrase.js";
import { asDrawn, bladeOf, crossing } from "./contact.js";

// The first moment of a scene at which one blade goes through the other, in words, or nothing if there is none. It looks at
// every millisecond of every move.
function firstThrough(id, timeline) {
  const drawn = asDrawn(timeline);
  // Kept from one step to the next, so that a step that jumps to its poses is looked at too.
  let before = null;
  for (const step of timeline.steps) {
    for (let ms = step.start; ms <= step.holdStart; ms++) {
      const now = poseAt(drawn, ms);
      const passing = crossing(bladeOf("A", now.A), bladeOf("B", now.B));
      // Crossed, seen from where they are nearest, and the other blade is now on the other side of this one.
      if (passing.cross && before?.cross && passing.side !== before.side) return `${id} at ${ms} ms, ${step.label}`;
      before = passing;
    }
  }
}

test("in no scene for two does one blade go through the other, at any moment", () => {
  const through = PRESETS.map(({ id, phrase }) => [id, buildTimeline(phrase)])
    .filter(([, timeline]) => !timeline.solo)
    .map(([id, timeline]) => firstThrough(id, timeline))
    .filter(Boolean);
  assert.deepEqual(through, []);
});
