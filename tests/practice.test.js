import assert from "node:assert/strict";
import { test } from "node:test";

import { NOTE_LIMIT, PRACTICE_KEY, clearTicks, forgetNote, noteOf, postureNoteKey, readPractice, sceneNoteKey, setNote, setTick, tickedPoints } from "../site/js/practice.js";

// Browser storage, in memory: the two calls the page makes of it.
function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (key) => (data.has(key) ? data.get(key) : null), setItem: (key, value) => data.set(key, String(value)) };
}

// A browser that will not keep anything: full, or in a mode that forbids it.
const refusingStorage = { getItem: () => null, setItem: () => { throw new DOMException("full", "QuotaExceededError"); } };

const kept = (storage) => JSON.parse(storage.data.get(PRACTICE_KEY));

test("a point ticked as right is kept for its posture, and taking the tick away forgets it", () => {
  const storage = memoryStorage();
  assert.deepEqual(tickedPoints(storage, "guard"), [], "nothing is ticked at first");
  assert.deepEqual(setTick(storage, "guard", "Feet", true), { ticked: ["Feet"] });
  assert.deepEqual(setTick(storage, "guard", "Blade", true), { ticked: ["Feet", "Blade"] });
  assert.deepEqual(setTick(storage, "guard", "Feet", true), { ticked: ["Feet", "Blade"] }, "a point is ticked once");
  assert.deepEqual(setTick(storage, "parry3", "Hand", true), { ticked: ["Hand"] }, "each posture has ticks of its own");
  assert.deepEqual(tickedPoints(storage, "guard"), ["Feet", "Blade"]);
  assert.deepEqual(setTick(storage, "guard", "Feet", false), { ticked: ["Blade"] });
  assert.deepEqual(setTick(storage, "guard", "Blade", false), { ticked: [] });
  assert.deepEqual(kept(storage).ticks, { parry3: ["Hand"] }, "a posture with no ticks is not kept at all");
});

test("clearing the ticks of a posture leaves the other postures' and the notes alone", () => {
  const storage = memoryStorage();
  setTick(storage, "guard", "Feet", true);
  setTick(storage, "parry3", "Hand", true);
  setNote(storage, postureNoteKey("guard"), "Weight on the back leg.");
  assert.deepEqual(clearTicks(storage, "guard"), { ticked: [] });
  assert.deepEqual(readPractice(storage), { ticks: { parry3: ["Hand"] }, notes: { "posture:guard": "Weight on the back leg." } });
});

test("a note is kept under its posture or its scene, and a note of nothing but spaces is forgotten", () => {
  const storage = memoryStorage();
  assert.equal(postureNoteKey("guard"), "posture:guard");
  assert.equal(sceneNoteKey("saved:abc"), "scene:saved:abc");
  assert.equal(noteOf(storage, postureNoteKey("guard")), "", "no note at first");
  assert.deepEqual(setNote(storage, postureNoteKey("guard"), "Elbow in."), { note: "Elbow in." });
  assert.deepEqual(setNote(storage, sceneNoteKey("cut-head"), "  Step first.\n"), { note: "  Step first.\n" }, "kept as typed");
  assert.equal(noteOf(storage, postureNoteKey("guard")), "Elbow in.");
  assert.deepEqual(setNote(storage, postureNoteKey("guard"), "  \n "), { note: "" });
  assert.deepEqual(kept(storage).notes, { "scene:cut-head": "  Step first.\n" });
  assert.deepEqual(forgetNote(storage, sceneNoteKey("cut-head")), {});
  assert.deepEqual(kept(storage).notes, {});
  assert.deepEqual(forgetNote(storage, sceneNoteKey("never")), {}, "forgetting a note there is not is nothing");
});

test("a note longer than the box allows is cut to it", () => {
  const storage = memoryStorage();
  assert.equal(setNote(storage, "posture:guard", "x".repeat(NOTE_LIMIT + 50)).note.length, NOTE_LIMIT);
  // One written longer by hand is read cut too.
  const long = memoryStorage({ [PRACTICE_KEY]: JSON.stringify({ version: 1, ticks: {}, notes: { "posture:guard": "y".repeat(NOTE_LIMIT * 2) } }) });
  assert.equal(noteOf(long, "posture:guard").length, NOTE_LIMIT);
});

test("every change reads what is kept afresh, so a tick or a note made in another tab is not lost", () => {
  const storage = memoryStorage();
  setTick(storage, "guard", "Feet", true);
  // Another tab ticks a point and writes a note.
  storage.setItem(PRACTICE_KEY, JSON.stringify({ version: 1, ticks: { guard: ["Feet", "Legs"] }, notes: { "posture:guard": "From the other tab." } }));
  assert.deepEqual(setTick(storage, "guard", "Hand", true), { ticked: ["Feet", "Legs", "Hand"] });
  assert.equal(noteOf(storage, "posture:guard"), "From the other tab.");
});

test("what this page cannot read is left out, and what it does not know is written back as it was", () => {
  const storage = memoryStorage({
    [PRACTICE_KEY]: JSON.stringify({
      version: 1,
      ticks: { guard: ["Feet", 3, "", "Feet", null], parry3: "Hand", sixte: [] },
      notes: { "posture:guard": "Kept.", "posture:sixte": 12, "scene:x": "   " },
      streak: 4,
    }),
  });
  assert.deepEqual(readPractice(storage), { ticks: { guard: ["Feet"] }, notes: { "posture:guard": "Kept." } });
  setTick(storage, "sixte", "Hand", true);
  assert.equal(kept(storage).streak, 4, "a setting this page does not know is kept");
  assert.equal(kept(storage).version, 1);
  for (const bad of ["not json", "null", "[]", '"text"', JSON.stringify({ version: 1, ticks: [], notes: "x" })]) {
    assert.deepEqual(readPractice(memoryStorage({ [PRACTICE_KEY]: bad })), { ticks: {}, notes: {} }, bad);
  }
});

test("what a newer version of the page kept is never written over", () => {
  const newer = JSON.stringify({ version: 2, ticks: { guard: ["Feet"] }, notes: {} });
  const storage = memoryStorage({ [PRACTICE_KEY]: newer });
  assert.deepEqual(readPractice(storage), { ticks: {}, notes: {} }, "this page cannot read it");
  assert.deepEqual(setTick(storage, "guard", "Hand", true), { error: "newer" });
  assert.deepEqual(clearTicks(storage, "guard"), { error: "newer" });
  assert.deepEqual(setNote(storage, "posture:guard", "x"), { error: "newer" });
  assert.equal(storage.data.get(PRACTICE_KEY), newer);
});

test("a browser that will not keep anything, or gives no storage, is told so, and nothing breaks", () => {
  assert.deepEqual(setTick(refusingStorage, "guard", "Feet", true), { error: "storage" });
  assert.deepEqual(setNote(refusingStorage, "posture:guard", "x"), { error: "storage" });
  assert.deepEqual(setTick(null, "guard", "Feet", true), { error: "storage" });
  assert.deepEqual(readPractice(null), { ticks: {}, notes: {} });
  assert.equal(noteOf(null, "posture:guard"), "");
});
