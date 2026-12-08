// A backup of what a person keeps on this device: the scenes they saved and their versions of the postures, in one file.
// Both are kept in the browser's own storage, which is on this device only and which a browser may clear, so the file
// is how they are kept safe, or taken to another browser, and restored there.
//
// The file is JSON, and says what it is, which version of it this is and when it was made:
//
//   {
//     "kind": "moulinet-backup",
//     "version": 1,
//     "made": "2026-12-08T10:00:00.000Z",
//     "scenes": [
//       {"id": "…", "phrase": {…}},
//       …
//     ],
//     "postures": {"guard": {"arm": -30}}
//   }
//
// The scenes are as saved, newest first, a phrase each as the Creator's phrase data shows it, one to a line; the postures
// are the joints of each version. Restoring takes what the file holds as the page takes anything typed or pasted in: only
// scenes with steps and versions of postures the library has, their joints held to the sliders' ranges.
import { isPlainObject } from "./phrase.js";
import { cleanVersions, readVersions, versionsByNewer } from "./postures.js";
import { readSaved, readable, savedByNewer } from "./scenes.js";

export const BACKUP_KIND = "moulinet-backup";
const VERSION = 1;
// The largest file taken as a backup, in characters: more than the browser's storage holds.
export const MAX_BACKUP = 10 * 1024 * 1024;

/** The name a backup made on `date` is offered under, with the date as the person's clock has it: moulinet-backup-2026-12-08.json. */
export function backupName(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `moulinet-backup-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}.json`;
}

/**
 * The backup of what is kept in `storage`: `{ text, scenes, postures }`, the file's text and what it holds. Or `{ error }`:
 * "empty" with nothing kept to back up, "newer" when what is kept was written by a newer version of the page, which this
 * one cannot read whole and so would leave out of the file.
 */
export function makeBackup(storage, made = new Date()) {
  if (savedByNewer(storage) || versionsByNewer(storage)) return { error: "newer" };
  const scenes = readSaved(storage);
  const postures = readVersions(storage);
  if (scenes.length === 0 && Object.keys(postures).length === 0) return { error: "empty" };
  const head = [`"kind": ${JSON.stringify(BACKUP_KIND)}`, `"version": ${VERSION}`, `"made": ${JSON.stringify(made.toISOString())}`];
  const lines = scenes.map((scene) => `    ${JSON.stringify(scene)}`);
  const list = lines.length ? `[\n${lines.join(",\n")}\n  ]` : "[]";
  const text = `{\n  ${head.join(",\n  ")},\n  "scenes": ${list},\n  "postures": ${JSON.stringify(postures)}\n}\n`;
  return { text, scenes, postures };
}

/**
 * What the text of a backup file holds, as the page can use it: `{ scenes, postures, made, left }`, the scenes as
 * `{ id, phrase }` in the file's order, the versions of the postures, when it was made (a Date, or null if it does not say)
 * and how many of its scenes could not be read and are left out. Or `{ error }`: "file" for a file that is not a backup of
 * this page, "newer" for one made by a newer version of it.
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
  if (data.version !== VERSION) return { error: typeof data.version === "number" && data.version > VERSION ? "newer" : "file" };
  const listed = Array.isArray(data.scenes) ? data.scenes : [];
  const ids = new Set();
  const scenes = [];
  for (const entry of listed) {
    if (!readable(entry) || ids.has(entry.id)) continue;
    ids.add(entry.id);
    scenes.push({ id: entry.id, phrase: entry.phrase });
  }
  const made = typeof data.made === "string" ? new Date(data.made) : null;
  return { scenes, postures: cleanVersions(data.postures), made: made && !Number.isNaN(made.getTime()) ? made : null, left: listed.length - scenes.length };
}
