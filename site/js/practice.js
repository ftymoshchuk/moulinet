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

function cleanTicks(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [pose, names] of Object.entries(raw)) {
    if (!Array.isArray(names)) continue;
    const kept = [...new Set(names.filter((name) => typeof name === "string" && name))];
    if (kept.length > 0) out[pose] = kept;
  }
  return out;
}

function cleanNotes(raw) {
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
