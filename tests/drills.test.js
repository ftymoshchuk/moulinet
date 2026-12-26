// The blades in the drills from the classes, as the page draws them: they may meet and pass each other, never go through
// each other.
import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt } from "../site/js/phrase.js";
import { asDrawn, bladeOf, crossing } from "./contact.js";

test("in no drill from a class for two does one blade go through the other, at any moment that anyone moves", () => {
  const drills = PRESETS.filter(({ id, phrase }) => id.startsWith("class-") && !phrase.solo);
  assert.ok(drills.length >= 6, `${drills.length} drills`);
  const through = [];
  for (const { id, phrase } of drills) {
    const timeline = asDrawn(buildTimeline(phrase));
    for (const step of timeline.steps.slice(1)) {
      let before = null;
      for (let ms = step.start; ms <= step.holdStart; ms++) {
        const now = poseAt(timeline, ms);
        const passing = crossing(bladeOf("A", now.A), bladeOf("B", now.B));
        // Crossed, seen from where they are nearest, and the other blade is now on the other side of this one.
        if (passing.cross && before?.cross && passing.side !== before.side) through.push(`${id} at ${ms} ms, ${step.label}`);
        before = passing;
      }
    }
  }
  assert.deepEqual(through, []);
});
