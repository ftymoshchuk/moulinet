import assert from "node:assert/strict";
import { test } from "node:test";

import { BASES } from "../site/js/bases.js";
import { BACKUP_KIND, MAX_BACKUP, backupName, makeBackup, notesHere, readBackup } from "../site/js/backup.js";
import { JOINTS } from "../site/js/library.js";
import { newPhrase, phraseToText } from "../site/js/phrase.js";
import { POSTURES_KEY, differingVersions, mergeVersions, readVersions, saveVersions } from "../site/js/postures.js";
import { NOTE_LIMIT, PRACTICE_KEY, differingNotes, readPractice, restorePractice } from "../site/js/practice.js";
import { STORAGE_KEY, readSaved, restoreScenes } from "../site/js/scenes.js";

// Browser storage, in memory: the calls the page makes of it.
function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

const refusing = () => {
  throw new DOMException("full", "QuotaExceededError");
};

const scene = (id, name = id) => ({ id, phrase: { ...newPhrase(), name } });
const scenesText = (scenes, version = 1) => JSON.stringify({ version, scenes });
const posturesText = (postures, version = 1) => JSON.stringify({ version, postures });
const practiceText = (ticks, notes, version = 1) => JSON.stringify({ version, ticks, notes });
const MADE = new Date("2026-12-08T10:30:00.000Z");
const TICKS = { guard: ["Feet", "Legs"], parry3: ["Hand"] };
const NOTES = { "posture:guard": "Weight on the back leg.\nElbow in.", "scene:saved:a": "Smaller circles.", "scene:class-light-cut-side-of-glove": "Wait for it." };

// A device with two saved scenes, versions of two postures, ticks on two postures and three notes.
function device() {
  return memoryStorage({
    [STORAGE_KEY]: scenesText([scene("b", "Parry 3, riposte"), scene("a", "Circular cut")]),
    [POSTURES_KEY]: posturesText({ guard: { arm: -30 }, parry5: { yaw: 80 } }),
    [PRACTICE_KEY]: practiceText(TICKS, NOTES),
  });
}

// Everything a backup's file holds put into `to`, as the page does it: `replace` and `both` are the answers to what it asks.
function restoreAll(to, text, { replace = false, both = false } = {}) {
  const backup = readBackup(text);
  const { ids } = restoreScenes(to, backup.scenes);
  saveVersions(to, mergeVersions(readVersions(to), backup.postures, replace).versions);
  return restorePractice(to, { ticks: backup.ticks, notes: notesHere(backup.notes, ids) }, both ? "From the backup:" : null);
}

test("a backup is named for the day it is made, as the person's clock has it", () => {
  assert.equal(backupName(new Date(2026, 11, 8, 23, 59)), "moulinet-backup-2026-12-08.json");
  assert.equal(backupName(new Date(2027, 0, 3, 0, 0)), "moulinet-backup-2027-01-03.json");
});

test("a backup holds every saved scene, every version of a posture, every tick and every note, and says what it is and when it was made", () => {
  const backup = makeBackup(device(), MADE);
  const data = JSON.parse(backup.text);
  assert.deepEqual(Object.keys(data), ["kind", "version", "made", "scenes", "postures", "ticks", "notes"]);
  assert.equal(data.kind, BACKUP_KIND);
  assert.equal(data.version, 2);
  assert.equal(data.made, "2026-12-08T10:30:00.000Z");
  assert.deepEqual(data.scenes.map(({ id }) => id), ["b", "a"], "newest first, as saved");
  assert.deepEqual(data.postures, { guard: { arm: -30 }, parry5: { yaw: 80 } });
  assert.deepEqual(backup.scenes, data.scenes);
  assert.deepEqual(backup.postures, data.postures);
  assert.deepEqual(data.ticks, TICKS);
  assert.deepEqual(data.notes, NOTES);
  assert.deepEqual([backup.ticks, backup.notes], [TICKS, NOTES]);
  // One scene and one note to a line, so that a backup kept under version control shows a changed one as a changed line.
  const lines = backup.text.split("\n");
  for (const [key, note] of Object.entries(NOTES)) assert.ok(lines.some((line) => line.replace(/,$/, "") === `    ${JSON.stringify(key)}: ${JSON.stringify(note)}`), key);
  for (const entry of data.scenes) assert.ok(lines.includes(`    ${JSON.stringify(entry)},`) || lines.includes(`    ${JSON.stringify(entry)}`), entry.id);
});

test("a backup of scenes alone, or of versions, ticks or notes alone, is still a backup", () => {
  const scenesOnly = makeBackup(memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")]) }), MADE);
  assert.deepEqual(JSON.parse(scenesOnly.text).postures, {});
  const versionsOnly = makeBackup(memoryStorage({ [POSTURES_KEY]: posturesText({ guard: { arm: -30 } }) }), MADE);
  assert.deepEqual(JSON.parse(versionsOnly.text).scenes, []);
  assert.deepEqual(readBackup(versionsOnly.text).postures, { guard: { arm: -30 } });
  const ticksOnly = makeBackup(memoryStorage({ [PRACTICE_KEY]: practiceText({ guard: ["Feet"] }, {}) }), MADE);
  assert.deepEqual(readBackup(ticksOnly.text).ticks, { guard: ["Feet"] });
  const notesOnly = makeBackup(memoryStorage({ [PRACTICE_KEY]: practiceText({}, { "posture:guard": "Elbow in." }) }), MADE);
  assert.deepEqual(readBackup(notesOnly.text).notes, { "posture:guard": "Elbow in." });
});

test("with nothing kept there is nothing to back up", () => {
  assert.deepEqual(makeBackup(memoryStorage()), { error: "empty" });
  assert.deepEqual(makeBackup(null), { error: "empty" }, "a browser that gives the page no storage");
  assert.deepEqual(makeBackup(memoryStorage({ [STORAGE_KEY]: "{oops", [POSTURES_KEY]: "[]", [PRACTICE_KEY]: practiceText({ guard: [] }, { "posture:guard": "  " }) })), { error: "empty" });
});

test("what a newer version of the page kept is not backed up in part", () => {
  const newerScenes = memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")], 2), [POSTURES_KEY]: posturesText({ guard: { arm: -30 } }) });
  assert.deepEqual(makeBackup(newerScenes), { error: "newer" });
  const newerVersions = memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")]), [POSTURES_KEY]: posturesText({ guard: { arm: -30 } }, 2) });
  assert.deepEqual(makeBackup(newerVersions), { error: "newer" });
  const newerPractice = memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")]), [PRACTICE_KEY]: practiceText({ guard: ["Feet"] }, {}, 2) });
  assert.deepEqual(makeBackup(newerPractice), { error: "newer" });
});

test("a backup reads back as what was backed up", () => {
  const storage = device();
  const read = readBackup(makeBackup(storage, MADE).text);
  assert.deepEqual(read.scenes, readSaved(storage));
  assert.deepEqual(read.postures, readVersions(storage));
  assert.deepEqual({ ticks: read.ticks, notes: read.notes }, readPractice(storage));
  assert.equal(read.made.toISOString(), MADE.toISOString());
  assert.equal(read.left, 0);
});

test("a file that is not a backup of this page is refused", () => {
  const cases = {
    "not JSON": "{oops",
    "not an object": "[]",
    null: "null",
    "a scene's phrase data": phraseToText(newPhrase()),
    "the scenes' store": scenesText([scene("a")]),
    "no kind": JSON.stringify({ version: 1, scenes: [] }),
    "another kind": JSON.stringify({ kind: "something-else", version: 1, scenes: [] }),
    "no version": JSON.stringify({ kind: BACKUP_KIND, scenes: [] }),
    "version as text": JSON.stringify({ kind: BACKUP_KIND, version: "1", scenes: [] }),
    "version 0": JSON.stringify({ kind: BACKUP_KIND, version: 0, scenes: [] }),
    "too long": JSON.stringify({ kind: BACKUP_KIND, version: 1, scenes: [], pad: "x".repeat(MAX_BACKUP) }),
  };
  for (const [what, text] of Object.entries(cases)) assert.deepEqual(readBackup(text), { error: "file" }, what);
  for (const value of [undefined, null, 7, {}]) assert.deepEqual(readBackup(value), { error: "file" }, String(value));
});

test("a backup made by a newer version of the page is not restored by this one", () => {
  for (const version of [3, 2.5, 99]) {
    assert.deepEqual(readBackup(JSON.stringify({ kind: BACKUP_KIND, version, scenes: [scene("a")] })), { error: "newer" }, `version ${version}`);
  }
});

test("of a backup, only what the page can use is taken: scenes with steps, once each, and versions held to the sliders", () => {
  const arm = JOINTS.find(({ key }) => key === "arm");
  const text = JSON.stringify({
    kind: BACKUP_KIND,
    version: 1,
    made: "not a date",
    scenes: [scene("a"), { id: "b", phrase: { name: "no steps", steps: [] } }, "a scene?", scene("a", "again"), { phrase: newPhrase() }, scene("c")],
    postures: { guard: { arm: arm.min - 50, nope: 3 }, "no such pose": { arm: 3 }, parry3: { blade: "100" }, parry5: { yaw: 80 } },
  });
  const read = readBackup(text);
  assert.deepEqual(read.scenes, [scene("a"), scene("c")]);
  assert.equal(read.left, 4, "the scene with no steps, the text, the second with its id and the one with none");
  assert.deepEqual(read.postures, { guard: { arm: arm.min }, parry5: { yaw: 80 } });
  assert.equal(read.made, null, "a date it cannot read is no date");
  // With no scenes or postures listed, there are none.
  assert.deepEqual(readBackup(JSON.stringify({ kind: BACKUP_KIND, version: 1 })), { scenes: [], postures: {}, ticks: {}, notes: {}, made: null, left: 0 });
});

test("a version 1 file, from before the ticks and the notes were in it, still restores as it did", () => {
  const data = JSON.parse(makeBackup(device(), MADE).text);
  const old = JSON.stringify({ kind: BACKUP_KIND, version: 1, made: data.made, scenes: data.scenes, postures: data.postures });
  const to = memoryStorage({ [PRACTICE_KEY]: practiceText({ guard: ["Hand"] }, { "posture:guard": "Mine." }) });
  assert.deepEqual(restoreAll(to, old), { ticked: [], noted: [], room: [] });
  assert.deepEqual(readSaved(to), data.scenes);
  assert.deepEqual(readVersions(to), data.postures);
  assert.deepEqual(readPractice(to), { ticks: { guard: ["Hand"] }, notes: { "posture:guard": "Mine." } }, "the ticks and the notes here are left as they are");
});

test("of a backup's ticks and notes, only what the page can use is taken: points the library has, and notes on something", () => {
  const text = JSON.stringify({
    kind: BACKUP_KIND,
    version: 2,
    scenes: [scene("a"), { id: "b", phrase: { name: "no steps", steps: [] } }],
    ticks: { guard: ["Feet", "Wings", "Feet", 3], "no such pose": ["Feet"], parry3: "Hand", sixte: [] },
    notes: { "posture:guard": "x".repeat(NOTE_LIMIT + 9), "posture:parry3": "  ", "posture:": "of nothing", other: "of nothing", "scene:saved:a": "Kept.", "scene:saved:b": "Its scene is not read.", "scene:saved:c": "Its scene is not in the file.", "scene:retired": "On a scene the library had once.", "scene:x": 7 },
  });
  const read = readBackup(text);
  assert.deepEqual(read.ticks, { guard: ["Feet"] });
  assert.deepEqual(read.notes, { "posture:guard": "x".repeat(NOTE_LIMIT), "scene:saved:a": "Kept.", "scene:retired": "On a scene the library had once." });
  for (const bad of [[], "x", 7, null]) assert.deepEqual([readBackup(JSON.stringify({ kind: BACKUP_KIND, version: 2, ticks: bad, notes: bad }))].map(({ ticks, notes }) => [ticks, notes]), [[{}, {}]]);
  // Every point of every posture can be ticked, and comes back.
  const all = Object.fromEntries(BASES.map(({ pose, points }) => [pose, points.map(([what]) => what)]));
  assert.deepEqual(readBackup(makeBackup(memoryStorage({ [PRACTICE_KEY]: practiceText(all, {}) }), MADE).text).ticks, all);
});

test("restoring puts the backup's scenes on top, in its order, and changes nothing saved here", () => {
  const storage = memoryStorage({ [STORAGE_KEY]: scenesText([scene("here")]) });
  const result = restoreScenes(storage, [scene("x"), scene("y")]);
  assert.equal(result.added, 2);
  assert.equal(result.already, 0);
  assert.deepEqual([...result.ids], [["x", "x"], ["y", "y"]]);
  assert.deepEqual(result.scenes.map(({ id }) => id), ["x", "y", "here"]);
  assert.deepEqual(readSaved(storage), result.scenes);
});

test("restoring the same backup twice adds nothing the second time, and does not write", () => {
  const storage = device();
  const backup = readBackup(makeBackup(storage, MADE).text);
  const before = storage.data.get(STORAGE_KEY);
  storage.setItem = () => assert.fail("nothing to write");
  const again = restoreScenes(storage, backup.scenes);
  assert.deepEqual(again, { scenes: readSaved(storage), added: 0, already: 2, ids: new Map([["b", "b"], ["a", "a"]]) });
  assert.deepEqual(differingNotes(storage, notesHere(backup.notes, again.ids)), []);
  assert.deepEqual(restorePractice(storage, { ticks: backup.ticks, notes: notesHere(backup.notes, again.ids) }), { ticked: [], noted: [], room: [] });
  assert.equal(storage.data.get(STORAGE_KEY), before);
});

test("a scene that is here already, under another id, is not added again; one whose id is taken here gets a new id", () => {
  const storage = memoryStorage({ [STORAGE_KEY]: scenesText([scene("mine", "Same"), scene("taken", "Mine")]) });
  const result = restoreScenes(storage, [scene("theirs", "Same"), scene("taken", "Theirs"), scene("new", "New")]);
  assert.equal(result.added, 2);
  assert.equal(result.already, 1);
  const names = result.scenes.map(({ phrase }) => phrase.name);
  assert.deepEqual(names, ["Theirs", "New", "Same", "Mine"]);
  const ids = result.scenes.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length, "every id once");
  assert.notEqual(ids[0], "taken", "theirs has a new id");
  assert.equal(ids[3], "taken", "and mine keeps its own");
  assert.deepEqual([...result.ids], [["theirs", "mine"], ["taken", ids[0]], ["new", "new"]], "and it says which scene here each of them is");
  // The same scene twice in what is restored is added once.
  assert.equal(restoreScenes(memoryStorage(), [scene("p", "Twice"), scene("q", "Twice")]).added, 1);
});

test("restoring keeps what this page cannot read in the store, and refuses a store from a newer page", () => {
  const later = { id: "z", phrase: { shiny: true } };
  const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, settings: { sort: "name" }, scenes: [scene("a"), later] }) });
  restoreScenes(storage, [scene("b")]);
  const now = JSON.parse(storage.data.get(STORAGE_KEY));
  assert.deepEqual(now.scenes.map(({ id }) => id), ["b", "a", "z"]);
  assert.deepEqual(now.settings, { sort: "name" });
  // A scene from the backup whose id only an unreadable entry here has still gets a new id.
  restoreScenes(storage, [scene("z", "From the backup")]);
  const ids = JSON.parse(storage.data.get(STORAGE_KEY)).scenes.map(({ id }) => id);
  assert.equal(ids.filter((id) => id === "z").length, 1);

  const text = scenesText([scene("a")], 2);
  const newer = memoryStorage({ [STORAGE_KEY]: text });
  assert.deepEqual(restoreScenes(newer, [scene("b")]), { error: "newer" });
  assert.equal(newer.data.get(STORAGE_KEY), text, "left exactly as it was");
});

test("a browser that will not keep the restored scenes says so, and keeps what it had", () => {
  const storage = memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")]) });
  storage.setItem = refusing;
  assert.deepEqual(restoreScenes(storage, [scene("b")]), { error: "storage" });
  assert.deepEqual(readSaved(storage), [scene("a")]);
  assert.deepEqual(restoreScenes(null, [scene("b")]), { error: "storage" });
});

test("the backup's versions of the postures are taken where there is none here, and in place of one here only if asked", () => {
  const here = { guard: { arm: -30 }, parry3: { blade: 100 } };
  const backup = { guard: { arm: -20 }, parry3: { blade: 100 }, parry5: { yaw: 80 } };
  assert.deepEqual(differingVersions(here, backup), ["guard"], "parry3 is the same in both");
  assert.deepEqual(differingVersions(here, { parry5: { yaw: 80 } }), [], "a version only in the backup does not differ");

  const keep = mergeVersions(here, backup, false);
  assert.deepEqual(keep.versions, { guard: { arm: -30 }, parry3: { blade: 100 }, parry5: { yaw: 80 } });
  assert.deepEqual(keep.took, ["parry5"]);

  const replace = mergeVersions(here, backup, true);
  assert.deepEqual(replace.versions, { guard: { arm: -20 }, parry3: { blade: 100 }, parry5: { yaw: 80 } });
  assert.deepEqual(replace.took, ["guard", "parry5"]);

  // A version is taken whole: the joints of one are never mixed with the other's.
  assert.deepEqual(mergeVersions({ guard: { arm: -30, fore: 10 } }, { guard: { arm: -20 } }, true).versions, { guard: { arm: -20 } });
  assert.deepEqual(mergeVersions(here, {}, true), { versions: here, took: [] });
});

test("a backup restored on another device gives it the same scenes and versions", () => {
  const from = device();
  const backup = readBackup(makeBackup(from, MADE).text);
  const to = memoryStorage({ [STORAGE_KEY]: scenesText([scene("theirs", "Theirs")]), [POSTURES_KEY]: posturesText({ parry3: { blade: 100 } }) });
  restoreScenes(to, backup.scenes);
  const { versions } = mergeVersions(readVersions(to), backup.postures, false);
  assert.deepEqual(saveVersions(to, versions), { ok: true });
  assert.deepEqual(readSaved(to).map(({ phrase }) => phrase.name), ["Parry 3, riposte", "Circular cut", "Theirs"]);
  assert.deepEqual(readVersions(to), { guard: { arm: -30 }, parry3: { blade: 100 }, parry5: { yaw: 80 } });
});

test("a backup restored in a browser with nothing kept brings back the scenes, the versions, the ticks and the notes", () => {
  const [from, to] = [device(), memoryStorage()];
  assert.deepEqual(restoreAll(to, makeBackup(from, MADE).text), { ticked: ["guard", "parry3"], noted: Object.keys(NOTES), room: [] });
  for (const read of [readSaved, readVersions, readPractice]) assert.deepEqual(read(to), read(from), read.name);
});

test("the backup's ticks are added to the ones here, and none here is taken away", () => {
  const to = memoryStorage({ [PRACTICE_KEY]: practiceText({ guard: ["Hand", "Feet"], sixte: ["Hand"] }, {}) });
  assert.deepEqual(restoreAll(to, makeBackup(device(), MADE).text).ticked, ["guard", "parry3"]);
  assert.deepEqual(readPractice(to).ticks, { guard: ["Hand", "Feet", "Legs"], sixte: ["Hand"], parry3: ["Hand"] });
});

test("a note on a saved scene follows it: to the new id the scene is given here, or to the same scene here under another id", () => {
  const text = makeBackup(memoryStorage({ [STORAGE_KEY]: scenesText([scene("p", "Theirs"), scene("q", "Same")]), [PRACTICE_KEY]: practiceText({}, { "scene:saved:p": "On theirs.", "scene:saved:q": "On the same." }) }), MADE).text;
  const to = memoryStorage({ [STORAGE_KEY]: scenesText([scene("p", "Mine"), scene("z", "Same")]), [PRACTICE_KEY]: practiceText({}, { "scene:saved:p": "On mine." }) });
  restoreAll(to, text);
  const saved = Object.fromEntries(readSaved(to).map(({ id, phrase }) => [phrase.name, id]));
  assert.notEqual(saved.Theirs, "p");
  assert.deepEqual(readPractice(to).notes, { "scene:saved:p": "On mine.", [`scene:saved:${saved.Theirs}`]: "On theirs.", "scene:saved:z": "On the same." });
});

test("two scenes of the backup that are the same become one here, with the notes of both and nothing to ask", () => {
  const text = makeBackup(memoryStorage({ [STORAGE_KEY]: scenesText([scene("p", "Same"), scene("q", "Same")]), [PRACTICE_KEY]: practiceText({}, { "scene:saved:p": "One.", "scene:saved:q": "Two." }) }), MADE).text;
  const to = memoryStorage();
  const { scenes, notes } = readBackup(text);
  const { ids } = restoreScenes(to, scenes);
  assert.deepEqual([...ids], [["p", "p"], ["q", "p"]]);
  assert.deepEqual(differingNotes(to, notesHere(notes, ids)), []);
  assert.deepEqual(restorePractice(to, { ticks: {}, notes: notesHere(notes, ids) }), { ticked: [], noted: ["scene:saved:p"], room: [] });
  assert.deepEqual(readPractice(to).notes, { "scene:saved:p": "One.\n\nTwo." });
  // Over a note of one's own they are asked about once, and go below it under one heading.
  const mine = memoryStorage({ [STORAGE_KEY]: scenesText([scene("m", "Same")]), [PRACTICE_KEY]: practiceText({}, { "scene:saved:m": "Mine." }) });
  restoreAll(mine, text, { both: true });
  assert.deepEqual(readPractice(mine).notes, { "scene:saved:m": "Mine.\n\nFrom the backup:\nOne.\n\nTwo." });
});

test("where a note here says something else, both are kept if the person says so, and otherwise the one here: it is never written over", () => {
  const text = makeBackup(device(), MADE).text;
  const mine = { "posture:guard": "Look up.\n", "posture:sixte": "Only here." };
  const here = () => memoryStorage({ [PRACTICE_KEY]: practiceText({}, mine) });
  const { notes } = readBackup(text);
  assert.deepEqual(differingNotes(here(), Object.entries(notes)), ["posture:guard"]);

  const kept = here();
  assert.deepEqual(restoreAll(kept, text).noted, ["scene:saved:a", "scene:class-light-cut-side-of-glove"]);
  assert.deepEqual(readPractice(kept).notes, { ...NOTES, ...mine });

  const added = here();
  restoreAll(added, text, { both: true });
  const both = "Look up.\n\nFrom the backup:\nWeight on the back leg.\nElbow in.";
  assert.deepEqual(readPractice(added).notes, { ...NOTES, ...mine, "posture:guard": both });
  // Restored again there is nothing to ask and nothing to add.
  assert.deepEqual(differingNotes(added, Object.entries(notes)), []);
  assert.deepEqual(restoreAll(added, text, { both: true }).noted, []);
  assert.equal(readPractice(added).notes["posture:guard"], both);
});

test("a note that has the whole of the other in it, line for line, stands for both; a word inside another word is not that", () => {
  const lay = (mine, theirs) => {
    const storage = memoryStorage({ [PRACTICE_KEY]: practiceText({}, { "posture:guard": mine }) });
    const incoming = [["posture:guard", theirs]];
    const asks = differingNotes(storage, incoming).length > 0;
    restorePractice(storage, { ticks: {}, notes: incoming }, "From the backup:");
    return [asks, readPractice(storage).notes["posture:guard"]];
  };
  assert.deepEqual(lay("Elbow in.\nLook up.", " Look up. "), [false, "Elbow in.\nLook up."]);
  assert.deepEqual(lay("Look up.", "Elbow in.\nLook up."), [true, "Elbow in.\nLook up."]);
  assert.deepEqual(lay("Elbows in", "Elbow"), [true, "Elbows in\n\nFrom the backup:\nElbow"]);
});

test("two notes too long to be one leave the one here as it is, and say so", () => {
  const long = "y".repeat(NOTE_LIMIT - 5);
  const storage = memoryStorage({ [PRACTICE_KEY]: practiceText({}, { "posture:guard": long }) });
  assert.deepEqual(restorePractice(storage, { ticks: {}, notes: [["posture:guard", "Look up."]] }, "From the backup:"), { ticked: [], noted: [], room: ["posture:guard"] });
  assert.deepEqual(readPractice(storage).notes, { "posture:guard": long });
});

test("restoring ticks and notes keeps what this page does not know of the store, and leaves one from a newer page, or one it cannot write, as it was", () => {
  const incoming = { ticks: { guard: ["Feet"] }, notes: [["posture:guard", "Look up."]] };
  const storage = memoryStorage({ [PRACTICE_KEY]: JSON.stringify({ version: 1, ticks: {}, notes: {}, streak: 4 }) });
  restorePractice(storage, incoming);
  assert.deepEqual(JSON.parse(storage.data.get(PRACTICE_KEY)), { streak: 4, version: 1, ticks: { guard: ["Feet"] }, notes: { "posture:guard": "Look up." } });

  const text = practiceText({ guard: ["Hand"] }, {}, 2);
  const newer = memoryStorage({ [PRACTICE_KEY]: text });
  assert.deepEqual(restorePractice(newer, incoming), { error: "newer" });
  assert.equal(newer.data.get(PRACTICE_KEY), text);
  assert.deepEqual(restorePractice(newer, { ticks: {}, notes: [] }), { ticked: [], noted: [], room: [] }, "with nothing to add there is nothing to say");

  const full = memoryStorage();
  full.setItem = refusing;
  assert.deepEqual(restorePractice(full, incoming), { error: "storage" });
  assert.deepEqual(restorePractice(null, incoming), { error: "storage" });
});
