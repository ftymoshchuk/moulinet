// Where the numbered notes of the postures stand on the stage: beside their parts, clear of what they would hide.
import assert from "node:assert/strict";
import { test } from "node:test";

import { BASE_BLADE, BASES, MARK_PLACES, basePhrase } from "../site/js/bases.js";
import { frameFrom, frameOf, projector, skeleton } from "../site/js/figure.js";
import { SECTIONS } from "../site/js/library.js";
import { placeNotes } from "../site/js/marks.js";
import { buildTimeline } from "../site/js/phrase.js";

// Half as wide as a note is, in the stage's units, on a stage as wide as the page has it on a desktop.
const SIZE = 6;
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test("the notes of every posture stand on the stage, clear of the sword hand, the face and one another, and near their parts", () => {
  for (const { id: section } of SECTIONS) {
    const phrase = basePhrase(section);
    const timeline = buildTimeline(phrase);
    const box = frameFrom(frameOf(timeline, BASE_BLADE), phrase.camera);
    for (const { A } of timeline.steps) {
      const base = BASES.find(({ pose }) => pose === phrase.steps[timeline.steps.findIndex((step) => step.A === A)].A.pose);
      const names = base.points.map(([what]) => what).filter((what) => MARK_PLACES[what]);
      const notes = placeNotes(A, phrase.camera, box, SIZE, names.map((what) => MARK_PLACES[what]));
      const J = skeleton(A);
      const W = projector(A, 1, phrase.camera);
      assert.equal(notes.length, names.length);
      notes.forEach(({ part, note }, i) => {
        const where = `${base.pose}, ${names[i]}`;
        assert.deepEqual(part, W(MARK_PLACES[names[i]](J)), `${where}: its line ends on its part`);
        assert.ok(note[0] > box[0] && note[0] < box[0] + box[2] && note[1] > box[1] && note[1] < box[1] + box[3], `${where}: on the stage`);
        assert.ok(apart(note, W(J.hn)) > SIZE + 5, `${where}: ${apart(note, W(J.hn)).toFixed(1)} from the sword hand`);
        assert.ok(apart(note, W(J.hd)) > SIZE + 6, `${where}: ${apart(note, W(J.hd)).toFixed(1)} from the face`);
        assert.ok(apart(note, part) < 48, `${where}: ${apart(note, part).toFixed(0)} from its part`);
        for (const [j, other] of notes.entries()) if (j < i) assert.ok(apart(note, other.note) > 1.8 * SIZE, `${where}: ${apart(note, other.note).toFixed(1)} from the note on ${names[j]}`);
      });
    }
  }
});

test("a note on a part off the figure, as one on both legs is, stands there and has no line", () => {
  const phrase = basePhrase("live");
  const timeline = buildTimeline(phrase);
  const box = frameFrom(frameOf(timeline, BASE_BLADE), phrase.camera);
  const [feet, hand] = placeNotes(timeline.steps[0].A, phrase.camera, box, SIZE, [MARK_PLACES.Feet, MARK_PLACES.Hand]);
  assert.deepEqual(feet.note, feet.part);
  assert.notDeepEqual(hand.note, hand.part);
});
