import assert from "node:assert/strict";
import { test } from "node:test";

import { BACKUP_KIND, MAX_BACKUP, backupName, makeBackup, readBackup } from "../site/js/backup.js";
import { JOINTS } from "../site/js/library.js";
import { newPhrase, phraseToText } from "../site/js/phrase.js";
import { POSTURES_KEY, differingVersions, mergeVersions, readVersions, saveVersions } from "../site/js/postures.js";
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
const MADE = new Date("2026-12-08T10:30:00.000Z");

// A device with two saved scenes and versions of two postures.
function device() {
  return memoryStorage({
    [STORAGE_KEY]: scenesText([scene("b", "Parry 3, riposte"), scene("a", "Circular cut")]),
    [POSTURES_KEY]: posturesText({ guard: { arm: -30 }, parry5: { yaw: 80 } }),
  });
}

test("a backup is named for the day it is made, as the person's clock has it", () => {
  assert.equal(backupName(new Date(2026, 11, 8, 23, 59)), "moulinet-backup-2026-12-08.json");
  assert.equal(backupName(new Date(2027, 0, 3, 0, 0)), "moulinet-backup-2027-01-03.json");
});

test("a backup holds every saved scene and every version of a posture, and says what it is and when it was made", () => {
  const backup = makeBackup(device(), MADE);
  const data = JSON.parse(backup.text);
  assert.deepEqual(Object.keys(data), ["kind", "version", "made", "scenes", "postures"]);
  assert.equal(data.kind, BACKUP_KIND);
  assert.equal(data.version, 1);
  assert.equal(data.made, "2026-12-08T10:30:00.000Z");
  assert.deepEqual(data.scenes.map(({ id }) => id), ["b", "a"], "newest first, as saved");
  assert.deepEqual(data.postures, { guard: { arm: -30 }, parry5: { yaw: 80 } });
  assert.deepEqual(backup.scenes, data.scenes);
  assert.deepEqual(backup.postures, data.postures);
  // One scene to a line, so that a backup kept under version control shows a changed scene as a changed line.
  const lines = backup.text.split("\n");
  for (const entry of data.scenes) assert.ok(lines.includes(`    ${JSON.stringify(entry)},`) || lines.includes(`    ${JSON.stringify(entry)}`), entry.id);
});

test("a backup of scenes alone, or of versions alone, is still a backup", () => {
  const scenesOnly = makeBackup(memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")]) }), MADE);
  assert.deepEqual(JSON.parse(scenesOnly.text).postures, {});
  const versionsOnly = makeBackup(memoryStorage({ [POSTURES_KEY]: posturesText({ guard: { arm: -30 } }) }), MADE);
  assert.deepEqual(JSON.parse(versionsOnly.text).scenes, []);
  assert.deepEqual(readBackup(versionsOnly.text).postures, { guard: { arm: -30 } });
});

test("with nothing kept there is nothing to back up", () => {
  assert.deepEqual(makeBackup(memoryStorage()), { error: "empty" });
  assert.deepEqual(makeBackup(null), { error: "empty" }, "a browser that gives the page no storage");
  assert.deepEqual(makeBackup(memoryStorage({ [STORAGE_KEY]: "{oops", [POSTURES_KEY]: "[]" })), { error: "empty" });
});

test("what a newer version of the page kept is not backed up in part", () => {
  const newerScenes = memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")], 2), [POSTURES_KEY]: posturesText({ guard: { arm: -30 } }) });
  assert.deepEqual(makeBackup(newerScenes), { error: "newer" });
  const newerVersions = memoryStorage({ [STORAGE_KEY]: scenesText([scene("a")]), [POSTURES_KEY]: posturesText({ guard: { arm: -30 } }, 2) });
  assert.deepEqual(makeBackup(newerVersions), { error: "newer" });
});

test("a backup reads back as what was backed up", () => {
  const storage = device();
  const read = readBackup(makeBackup(storage, MADE).text);
  assert.deepEqual(read.scenes, readSaved(storage));
  assert.deepEqual(read.postures, readVersions(storage));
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
  for (const version of [2, 1.5, 99]) {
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
  assert.deepEqual(readBackup(JSON.stringify({ kind: BACKUP_KIND, version: 1 })), { scenes: [], postures: {}, made: null, left: 0 });
});

test("restoring puts the backup's scenes on top, in its order, and changes nothing saved here", () => {
  const storage = memoryStorage({ [STORAGE_KEY]: scenesText([scene("here")]) });
  const result = restoreScenes(storage, [scene("x"), scene("y")]);
  assert.equal(result.added, 2);
  assert.equal(result.already, 0);
  assert.deepEqual(result.scenes.map(({ id }) => id), ["x", "y", "here"]);
  assert.deepEqual(readSaved(storage), result.scenes);
});

test("restoring the same backup twice adds nothing the second time, and does not write", () => {
  const storage = device();
  const backup = readBackup(makeBackup(storage, MADE).text);
  const before = storage.data.get(STORAGE_KEY);
  storage.setItem = () => assert.fail("nothing to write");
  const again = restoreScenes(storage, backup.scenes);
  assert.deepEqual(again, { scenes: readSaved(storage), added: 0, already: 2 });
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
