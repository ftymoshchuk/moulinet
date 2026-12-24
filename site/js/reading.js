// How the person likes the chapters and the comparison of the books laid out, on this device: whether the menu beside them is
// folded away, and whether the motions are shown large.
//
// `storage` is a browser's localStorage, or null where the browser will not give one. It is a matter of comfort and nothing
// is lost with it, so a store that cannot be read is as good as none, and one that cannot be written is not spoken of.
import { isPlainObject } from "./phrase.js";

export const READING_KEY = "moulinet.reading";

/** The layout kept, `{ folded, large }`: neither, where nothing is. */
export function readLayout(storage) {
  let data = null;
  try {
    data = JSON.parse(storage.getItem(READING_KEY));
  } catch {
    data = null;
  }
  if (!isPlainObject(data)) data = {};
  return { folded: data.folded === true, large: data.large === true };
}

/** Keeps the layout, if this device will. */
export function keepLayout(storage, { folded, large }) {
  try {
    storage.setItem(READING_KEY, JSON.stringify({ folded, large }));
  } catch {
    // It holds until the page is left.
  }
}
