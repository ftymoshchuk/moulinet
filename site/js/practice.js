// What a fencer keeps while practising, on this device: the points of a
// posture they have ticked as right in front of a mirror, and their own notes,
// on a posture of the library or on a scene.
//
// `storage` is a browser's localStorage, or null where the browser will not
// give one. As with saved scenes, every call reads what is stored afresh and
// writes it back whole, so a tick made in another tab is not lost to this one's
// older copy; what this page does not understand is written back as it was; and
// a store from a newer version of the page is never written over.
import { isPlainObject } from "./phrase.js";

export const PRACTICE_KEY = "moulinet.practice";
export const NOTE_LIMIT = 2000;
const VERSION = 1;

/** The key a note on the posture `pose` is kept under. */
export function postureNoteKey(pose) {
  return `posture:${pose}`;
}

/** The key a note on the scene `key` (a library scene's key, or "saved:" and a saved scene's id) is kept under. */
export function sceneNoteKey(key) {
  return `scene:${key}`;
}

/** The ticks in `raw` this page can use: for each posture the names of its points, each once. */
export function cleanTicks(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [pose, names] of Object.entries(raw)) {
    if (!Array.isArray(names)) continue;
    const kept = [...new Set(names.filter((name) => typeof name === "string" && name))];
    if (kept.length > 0) out[pose] = kept;
  }
  return out;
}

/** The notes in `raw` this page can use: text under a key, cut to NOTE_LIMIT, and none that is nothing but spaces. */
export function cleanNotes(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [key, text] of Object.entries(raw)) {
    if (typeof text === "string" && text.trim()) out[key] = text.slice(0, NOTE_LIMIT);
  }
  return out;
}

// What is stored: the ticks and notes this page can use, everything else to
// give back with them, and whether a newer version of the page wrote it.
function readStore(storage) {
  let data = null;
  try {
    data = JSON.parse(storage.getItem(PRACTICE_KEY));
  } catch {
    data = null;
  }
  const empty = { ticks: {}, notes: {}, rest: {}, newer: false };
  if (!isPlainObject(data)) return empty;
  if (data.version !== VERSION) return { ...empty, newer: typeof data.version === "number" && data.version > VERSION };
  const rest = { ...data };
  delete rest.version;
  delete rest.ticks;
  delete rest.notes;
  return { ticks: cleanTicks(data.ticks), notes: cleanNotes(data.notes), rest, newer: false };
}

function write(storage, store) {
  if (store.newer) return { error: "newer" };
  try {
    storage.setItem(PRACTICE_KEY, JSON.stringify({ ...store.rest, version: VERSION, ticks: store.ticks, notes: store.notes }));
    return null;
  } catch {
    return { error: "storage" };
  }
}

/** Everything kept: `{ ticks, notes }`, each by its key, as a copy. */
export function readPractice(storage) {
  const { ticks, notes } = readStore(storage);
  return { ticks, notes };
}

/** Whether what is kept here was kept by a newer version of the page, which this one cannot read. */
export function practiceByNewer(storage) {
  return readStore(storage).newer;
}

/** The points of posture `pose` ticked as right, as a list of their names. */
export function tickedPoints(storage, pose) {
  return [...(readStore(storage).ticks[pose] ?? [])];
}

/**
 * Ticks the point `name` of posture `pose` as right, or takes the tick away.
 * Returns the points ticked now, or `{ error }`: "newer" when a newer version of
 * the page keeps the store, "storage" when this device would not keep it.
 */
export function setTick(storage, pose, name, right) {
  const store = readStore(storage);
  const names = new Set(store.ticks[pose] ?? []);
  if (right) names.add(name);
  else names.delete(name);
  if (names.size > 0) store.ticks[pose] = [...names];
  else delete store.ticks[pose];
  return write(storage, store) ?? { ticked: [...names] };
}

/** Takes away every tick on posture `pose`. Returns `{ ticked: [] }`, or `{ error }` as setTick does. */
export function clearTicks(storage, pose) {
  const store = readStore(storage);
  delete store.ticks[pose];
  return write(storage, store) ?? { ticked: [] };
}

/** The note kept under `key`, or "" when there is none. */
export function noteOf(storage, key) {
  return readStore(storage).notes[key] ?? "";
}

/**
 * Keeps `text` as the note under `key`, cut to NOTE_LIMIT characters; a note of
 * nothing but spaces is forgotten. Returns `{ note }` with what was kept, or
 * `{ error }` as setTick does.
 */
export function setNote(storage, key, text) {
  const store = readStore(storage);
  const note = String(text ?? "").slice(0, NOTE_LIMIT);
  if (note.trim()) store.notes[key] = note;
  else delete store.notes[key];
  return write(storage, store) ?? { note: note.trim() ? note : "" };
}

/** Forgets the note under `key`, as when its scene is deleted. Returns `{}`, or `{ error }`. */
export function forgetNote(storage, key) {
  const store = readStore(storage);
  if (!Object.hasOwn(store.notes, key)) return {};
  delete store.notes[key];
  return write(storage, store) ?? {};
}

// ---------- From a backup ----------

// Whether the note `text` has the whole of `other` in it, as lines of its own.
const holds = (text, other) => `\n${text.trim()}\n`.includes(`\n${other.trim()}\n`);

// Lays the notes `incoming`, as [key, text], over the notes `here`. One goes in where there is none here. Where the note here
// says something else, the incoming one goes below it, under `heading`, or, with no heading, is left out: a note here is never
// taken away. Returns the notes, and the keys of those that `took` something, that `differ`, and that had no `room` for both.
function layNotes(here, incoming, heading) {
  const notes = { ...here };
  const [took, differ, room] = [new Set(), new Set(), new Set()];
  for (const [key, text] of incoming) {
    const mine = notes[key] ?? "";
    // Here already, by itself or below another note from the last time.
    if (mine && holds(mine, text)) continue;
    if (here[key]) differ.add(key);
    if (here[key] && heading === null) continue;
    // A note that has all of the one here in it stands for both. Two of the incoming notes on one thing are one below the
    // other, with no second heading.
    const both = !mine || holds(text, mine) ? text : `${mine.trimEnd()}\n\n${took.has(key) ? "" : `${heading}\n`}${text.trim()}`;
    if (both.length > NOTE_LIMIT) {
      room.add(key);
      continue;
    }
    notes[key] = both;
    took.add(key);
  }
  return { notes, took: [...took], differ: [...differ], room: [...room] };
}

/** The keys of the notes `incoming`, as [key, text], that would go where there is a note here that says something else. */
export function differingNotes(storage, incoming) {
  return layNotes(readStore(storage).notes, incoming, null).differ;
}

/**
 * Adds the ticks and the notes of a backup to those kept here, in one write: `ticks` by posture, and `notes` as [key, text],
 * since two in the file can be on one scene here. Nothing here is taken away. Where a note here says something else, the
 * backup's goes below it under the line `heading`, or stays out if that is null. Returns the postures that were `ticked`
 * further, the keys that were `noted`, and those with no `room` for both notes, or `{ error }` as setTick does.
 */
export function restorePractice(storage, { ticks, notes }, heading = null) {
  if (Object.keys(ticks).length === 0 && notes.length === 0) return { ticked: [], noted: [], room: [] };
  const store = readStore(storage);
  if (store.newer) return { error: "newer" };
  const ticked = [];
  for (const [pose, names] of Object.entries(ticks)) {
    const here = store.ticks[pose] ?? [];
    const more = names.filter((name) => !here.includes(name));
    if (more.length === 0) continue;
    store.ticks[pose] = [...here, ...more];
    ticked.push(pose);
  }
  const { notes: laid, took, room } = layNotes(store.notes, notes, heading);
  store.notes = laid;
  const result = { ticked, noted: took, room };
  if (ticked.length === 0 && took.length === 0) return result;
  return write(storage, store) ?? result;
}
