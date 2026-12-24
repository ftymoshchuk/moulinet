import assert from "node:assert/strict";
import { test } from "node:test";

import { READING_KEY, keepLayout, readLayout } from "../site/js/reading.js";

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (key) => (data.has(key) ? data.get(key) : null), setItem: (key, value) => data.set(key, String(value)) };
}

const PLAIN = { folded: false, large: false };

test("how the chapters are laid out is kept: whether the menu is folded away, and whether the motions are large", () => {
  const storage = memoryStorage();
  assert.deepEqual(readLayout(storage), PLAIN, "neither at first");
  for (const layout of [{ folded: true, large: false }, { folded: true, large: true }, { folded: false, large: true }, PLAIN]) {
    keepLayout(storage, { ...layout, mode: "read" });
    assert.deepEqual(readLayout(storage), layout);
    assert.deepEqual(JSON.parse(storage.data.get(READING_KEY)), layout, "nothing else of the page is kept with it");
  }
});

test("a store that is not one, or that cannot be read or written, leaves the chapters as they are laid out at first", () => {
  for (const junk of ["", "{", "null", "[]", "7", '"folded"', '{"folded":"yes","large":1}']) assert.deepEqual(readLayout(memoryStorage({ [READING_KEY]: junk })), PLAIN, junk);
  const refusing = {
    getItem: () => { throw new DOMException("no", "SecurityError"); },
    setItem: () => { throw new DOMException("full", "QuotaExceededError"); },
  };
  for (const storage of [null, refusing]) {
    keepLayout(storage, { folded: true, large: true });
    assert.deepEqual(readLayout(storage), PLAIN);
  }
});
