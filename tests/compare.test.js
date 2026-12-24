// The books of Book knowledge, and the comparison of them: that what it shows is there, that it leaves nothing out, and that
// where it says that two postures or movements are the same, the page's own are.
import assert from "node:assert/strict";
import { test } from "node:test";

import { BASE_SECTIONS, basesOf } from "../site/js/bases.js";
import { BOOKS, BOOK_IDS, partsOf } from "../site/js/books.js";
import { COMPARISONS, TOPICS } from "../site/js/compare.js";
import { PRESETS, SECTIONS, TABS } from "../site/js/library.js";
import { buildTimeline } from "../site/js/phrase.js";

test("each book is a section of the Book knowledge tab, with postures, scenes and chapters of its own", () => {
  assert.deepEqual(TABS.map(({ id }) => id), ["live", "book"]);
  for (const { id, tab } of SECTIONS) assert.ok(TABS.some((one) => one.id === tab), id);
  assert.deepEqual(SECTIONS.filter(({ tab }) => tab === "book").map(({ id }) => id).toSorted(), Object.keys(BOOKS).toSorted());
  assert.deepEqual(BOOK_IDS, ["arlow", "leszak"], "the oldest first");
  assert.deepEqual(partsOf("live"), []);
  const files = new Set();
  for (const id of BOOK_IDS) {
    const { author, title, year, intro, movementNote, figures, sceneFigures } = BOOKS[id];
    for (const text of [author, title, intro, movementNote]) assert.ok(text, id);
    assert.ok(intro.includes(String(year)) && intro.includes(title));
    assert.ok(partsOf(id).length > 0 && basesOf(id).length > 0 && PRESETS.some(({ section }) => section === id), id);
    assert.deepEqual(BASE_SECTIONS[id].groups, [SECTIONS.find((section) => section.id === id).name]);
    for (const scene of Object.keys(sceneFigures)) assert.equal(PRESETS.find((preset) => preset.id === scene)?.section, id, scene);
    for (const { dir, file } of Object.values(figures)) files.add(dir + file);
  }
  assert.equal(files.size, BOOK_IDS.reduce((sum, id) => sum + Object.keys(BOOKS[id].figures).length, 0), "no file is two books' figure");
});

test("each topic says what changed, and has for each book where it is from and what can be seen of it", () => {
  assert.equal(new Set(TOPICS.map(({ id }) => id)).size, TOPICS.length);
  assert.equal(new Set(TOPICS.map(({ title }) => title)).size, TOPICS.length);
  assert.deepEqual(COMPARISONS.map(({ title }) => title), ["Holding the sabre", "Stances", "Positions of the sabre", "Swings", "Footwork"]);
  for (const { id, title, summary, sides, rows } of TOPICS) {
    assert.ok(title && summary.length > 60, id);
    assert.deepEqual(Object.keys(sides).toSorted(), BOOK_IDS.toSorted(), id);
    for (const [book, { at, motions = [], figures = [] }] of Object.entries(sides)) {
      assert.ok(at.length > 0, `${id}: where in ${book}`);
      for (const part of at) assert.ok(partsOf(book).some((one) => one.id === part && one.sections.length > 0), `${id}: ${book} has ${part}`);
      for (const n of figures) assert.ok(BOOKS[book].figures[n], `${id}: ${book}, Fig. ${n}`);
      const names = motions.map(({ pose, name }) => name ?? pose);
      assert.ok(names.every(Boolean) && new Set(names).size === names.length, `${id}, ${book}: ${names.join(", ")}`);
      for (const { pose, scene, part } of motions) {
        if (pose) {
          assert.ok(basesOf(book).some((base) => base.pose === pose), `${id}: ${pose} is ${book}'s`);
          continue;
        }
        const preset = PRESETS.find((one) => one.id === scene);
        assert.equal(preset?.section, book, `${id}: ${scene} is ${book}'s`);
        if (!part) continue;
        // Some of a scene's steps, which start and end where the fencer stands still.
        const { steps } = buildTimeline(preset.phrase);
        const [first, last] = part;
        assert.ok(first >= 0 && first < last && last < steps.length, `${id}: ${scene} has steps ${part}`);
        for (const at of part) assert.ok(!steps[at].through, `${id}: ${scene} rests at step ${at}, ${steps[at].label}`);
      }
    }
    assert.ok(rows.length >= 4, `${id}: ${rows.length} points`);
    assert.equal(new Set(rows.map(({ what }) => what)).size, rows.length, id);
    for (const row of rows) {
      if (row.both !== undefined) assert.deepEqual(Object.keys(row).toSorted(), ["both", "what"], `${id}: ${row.what}`);
      else for (const book of BOOK_IDS) assert.ok(row[book], `${id}: ${row.what}, ${book}`);
      // What only one book speaks of is no change, and is not called one.
      if (BOOK_IDS.some((book) => /^Not (said|described)/.test(row[book] ?? ""))) assert.equal(row.gap, true, `${id}: ${row.what}`);
    }
  }
});

test("the comparison leaves out no posture and no movement of the 1902 book, nor the stance, the five positions, the swings and the footwork of the 1906 one", () => {
  const seen = (book) => new Set(TOPICS.flatMap(({ sides }) => (sides[book].motions ?? []).map(({ pose, scene }) => pose ?? scene)));
  const arlow = seen("arlow");
  for (const { pose } of basesOf("arlow")) assert.ok(arlow.has(pose), pose);
  for (const { id, section } of PRESETS) if (section === "arlow") assert.ok(arlow.has(id), id);
  const leszak = seen("leszak");
  for (const pose of ["basicStance", "tierce", "seconde", "prime", "quarte", "quinte"]) assert.ok(leszak.has(pose), pose);
  for (const scene of ["inner-swings", "outer-swings", "short-swings", "steps", "lunges", "jumps", "salute"]) assert.ok(leszak.has(`book-${scene}`), scene);
});
