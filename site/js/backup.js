// A backup of what a person keeps on this device: the scenes they saved, their versions of the postures, the points they
// ticked and their notes, in one file. All of it is kept in the browser's own storage, which is on this device only and
// which a browser may clear, so the file is how it is kept safe, or taken to another browser, and restored there.
//
// The file is JSON, and says what it is, which version of it this is and when it was made:
//
//   {
//     "kind": "moulinet-backup",
//     "version": 2,
//     "made": "2026-12-08T10:00:00.000Z",
//     "scenes": [
//       {"id": "…", "phrase": {…}},
//       …
//     ],
//     "postures": {"guard": {"arm": -30}},
//     "ticks": {"guard": ["Feet", "Legs"]},
//     "notes": {
//       "posture:guard": "…",
//       "scene:saved:…": "…"
//     }
//   }
//
// The scenes are as saved, newest first, a phrase each as the Creator's phrase data shows it, one to a line; the postures
// are the joints of each version; the ticks are the points of each posture ticked as right; the notes are one to a line, by
// what they are on (practice.js). Restoring takes what the file holds as the page takes anything typed or pasted in: only
// scenes with steps, versions of postures the library has, their joints held to the sliders' ranges, and ticks on points it has.
//
// Version 1 had no ticks and no notes, and is still read. It was not enough to add them to it: a page that knows only
// version 1 would have left them out of what it restored without a word, where it says that it cannot read version 2.
import { BASES } from "./bases.js";
import { isPlainObject } from "./phrase.js";
import { cleanVersions, readVersions, versionsByNewer } from "./postures.js";
import { cleanNotes, cleanTicks, practiceByNewer, readPractice, sceneNoteKey } from "./practice.js";
import { readSaved, readable, savedByNewer } from "./scenes.js";

export const BACKUP_KIND = "moulinet-backup";
const VERSION = 2;
const READS = [1, 2];
// The largest file taken as a backup, in characters: more than the browser's storage holds.
export const MAX_BACKUP = 10 * 1024 * 1024;

/** The name a backup made on `date` is offered under, with the date as the person's clock has it: moulinet-backup-2026-12-08.json. */
export function backupName(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `moulinet-backup-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}.json`;
}

/**
 * The backup of what is kept in `storage`: `{ text, scenes, postures, ticks, notes }`, the file's text and what it holds. Or `{ error }`:
 * "empty" with nothing kept to back up, "newer" when what is kept was written by a newer version of the page, which this
 * one cannot read whole and so would leave out of the file.
 */
export function makeBackup(storage, made = new Date()) {
  if (savedByNewer(storage) || versionsByNewer(storage) || practiceByNewer(storage)) return { error: "newer" };
  const scenes = readSaved(storage);
  const postures = readVersions(storage);
  const { ticks, notes } = readPractice(storage);
  if (scenes.length === 0 && [postures, ticks, notes].every((kept) => Object.keys(kept).length === 0)) return { error: "empty" };
  const head = [`"kind": ${JSON.stringify(BACKUP_KIND)}`, `"version": ${VERSION}`, `"made": ${JSON.stringify(made.toISOString())}`];
  const onLines = (open, lines, close) => (lines.length ? `${open}\n    ${lines.join(",\n    ")}\n  ${close}` : open + close);
  const body = [
    `"scenes": ${onLines("[", scenes.map((scene) => JSON.stringify(scene)), "]")}`,
    `"postures": ${JSON.stringify(postures)}`,
    `"ticks": ${JSON.stringify(ticks)}`,
    `"notes": ${onLines("{", Object.entries(notes).map(([key, note]) => `${JSON.stringify(key)}: ${JSON.stringify(note)}`), "}")}`,
  ];
  return { text: `{\n  ${[...head, ...body].join(",\n  ")}\n}\n`, scenes, postures, ticks, notes };
}

// The points each posture of the library has, which are what can be ticked.
const POINTS = new Map(BASES.map(({ pose, points }) => [pose, points.map(([what]) => what)]));

function ticksInLibrary(raw) {
  const ticks = Object.entries(cleanTicks(raw)).map(([pose, names]) => [pose, names.filter((name) => POINTS.get(pose)?.includes(name))]);
  return Object.fromEntries(ticks.filter(([, names]) => names.length > 0));
}

const SAVED = sceneNoteKey("saved:");

/**
 * What the text of a backup file holds, as the page can use it: `{ scenes, postures, ticks, notes, made, left }`, the scenes
 * as `{ id, phrase }` in the file's order, the versions of the postures, the points ticked and the notes, both as
 * readPractice gives them, when it was made (a Date, or null if it does not say) and how many of its scenes could not be read
 * and are left out, their notes with them. Or `{ error }`: "file" for a file that is not a backup of this page, "newer" for
 * one made by a newer version of it.
 */
export function readBackup(text) {
  if (typeof text !== "string" || text.length > MAX_BACKUP) return { error: "file" };
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { error: "file" };
  }
  if (!isPlainObject(data) || data.kind !== BACKUP_KIND) return { error: "file" };
  if (!READS.includes(data.version)) return { error: typeof data.version === "number" && data.version > VERSION ? "newer" : "file" };
  const listed = Array.isArray(data.scenes) ? data.scenes : [];
  const ids = new Set();
  const scenes = [];
  for (const entry of listed) {
    if (!readable(entry) || ids.has(entry.id)) continue;
    ids.add(entry.id);
    scenes.push({ id: entry.id, phrase: entry.phrase });
  }
  const made = typeof data.made === "string" ? new Date(data.made) : null;
  const onSomething = ([key]) => (key.startsWith(SAVED) ? ids.has(key.slice(SAVED.length)) : /^(posture|scene):./.test(key));
  return {
    scenes,
    postures: cleanVersions(data.postures),
    ticks: ticksInLibrary(data.ticks),
    notes: Object.fromEntries(Object.entries(cleanNotes(data.notes)).filter(onSomething)),
    made: made && !Number.isNaN(made.getTime()) ? made : null,
    left: listed.length - scenes.length,
  };
}

/**
 * The notes of a backup as [key, text], each under the key it has on this device: a note on a saved scene goes with the scene,
 * which may have another id here (`ids`, as restoreScenes gives them).
 */
export function notesHere(notes, ids) {
  return Object.entries(notes).map(([key, text]) => [key.startsWith(SAVED) ? SAVED + ids.get(key.slice(SAVED.length)) : key, text]);
}
