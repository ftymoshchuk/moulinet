// The chapters of Leszák Károly's Kardvívás (1906) in Book knowledge, held to the translation in sources/kardvivas-1906/en (for
// Arlow's book see arlow.test.js). The page tells the book in its own
// words, so the words themselves cannot be compared; what can be is all that must not differ: which sections there are and on
// which pages, every table, every command, and every figure.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { basesOf } from "../site/js/bases.js";
import { BOOK_SECTIONS, CHAPTERS, FIGURES, FIGURE_DIR, SCENE_FIGURES, sectionNumber, sectionPlace } from "../site/js/book.js";
import { PRESETS } from "../site/js/library.js";

const SOURCE = new URL("../sources/kardvivas-1906/", import.meta.url);
const SOURCE_FIGURES = new URL("figures/", SOURCE);
const SITE_FIGURES = new URL(`../site/${FIGURE_DIR}`, import.meta.url);

/** One of the translation's files, from the first page of the book in it, without the translator's notes. */
function translated(name) {
  const text = readFileSync(new URL(`en/${name}.md`, SOURCE), "utf8");
  return text.slice(text.search(/^\[p\. /m)).replace(/^>.*$/gm, "");
}
const FOREWORD = translated("01-foreword");
// Every file from the introduction on, so that a chapter translated later is missed here until the page has it too.
const BODY = readdirSync(new URL("en/", SOURCE))
  .filter((name) => /^\d\d-.*\.md$/.test(name) && !/^0[01]-/.test(name))
  .toSorted()
  .map((name) => translated(name.replace(/\.md$/, "")))
  .join("\n");

/** Each numbered section of the translation: its number, its text, and the printed pages it begins and ends on. */
const TRANSLATED = (() => {
  const found = [];
  let page = 0;
  let open = null;
  // The headings of the book's parts and chapters, in bold capitals, end the section before them.
  for (const piece of BODY.split(/(\[p\. \d+\]|^## \d+\..*$|^\*\*(?:FIRST PART|SECOND PART|CHAPTER) .*$)/m)) {
    const marker = piece.match(/^\[p\. (\d+)\]$/);
    const heading = piece.match(/^## (\d+)\. (.*)$/);
    if (marker) page = Number(marker[1]);
    else if (heading) found.push((open = { n: Number(heading[1]), heading: heading[2], text: "", first: page, last: page }));
    else if (/^\*\*(?:FIRST PART|SECOND PART|CHAPTER) /.test(piece)) open = null;
    else if (open && piece.trim()) {
      open.text += piece;
      open.last = page;
    }
  }
  return found;
})();
const translation = (n) => TRANSLATED.find((section) => section.n === n);
const part = (id) => BOOK_SECTIONS.find((section) => section.id === id);

/** Every string in a part's blocks. */
const strings = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(strings));
const tablesOf = (id) => part(id).body.flatMap((block) => (block.table ? [block.table] : []));

/** The tables of a section of the translation: the rows of each, its head first. */
function translatedTables(n) {
  const tables = [];
  let open = false;
  for (const line of translation(n).text.split("\n")) {
    // A page may turn at a row, which leaves the row without the bar it begins with.
    const row = line.trim().replace(/^\|\s*/, "");
    if (/^-+\|/.test(row)) continue;
    if (!line.includes(" |")) {
      open = false;
      continue;
    }
    if (!open) tables.push([]);
    open = true;
    tables.at(-1).push(row.replace(/\s*\|$/, "").split("|").map((cell) => cell.trim()));
  }
  return tables;
}

/** What a cell says, without the marks of either: emphasis, notes, quotation marks, brackets and figure numbers. */
const plain = (cell) =>
  cell
    .replace(/\(\*[^*]+\*\)|\[\*?sic\*?\]|\\\*|\*|\(Fig\. \d+\)|\((?:with a swing|coupé|printed "5")\)/g, "")
    .replace(/["“”()]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
const cells = (rows) => rows.map((row) => row.map(plain));

/** The width and height a JPEG says it has, from the first frame header in it. */
function jpegSize(bytes) {
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) {
      at++;
      continue;
    }
    const marker = bytes[at + 1];
    // A start-of-frame marker, not one of the table markers that sit among them.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)];
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  throw new Error("no frame header");
}

test("every section of the book that is translated has its place, once and in order, with its name in Hungarian and its pages", () => {
  assert.deepEqual(TRANSLATED.map(({ n }) => n), Array.from({ length: 26 }, (_, i) => i + 1), "§§1–26 are translated");
  // The swings (§10) are told in two parts, the circular ones and the short ones.
  assert.deepEqual(BOOK_SECTIONS.flatMap(({ sections }) => sections), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, ...Array.from({ length: 16 }, (_, i) => i + 11)]);
  assert.equal(new Set(BOOK_SECTIONS.map(({ id }) => id)).size, BOOK_SECTIONS.length);
  for (const { id, sections, hungarian, title, pages } of BOOK_SECTIONS) {
    assert.ok(title && hungarian, id);
    if (sections.length === 0) continue;
    for (const [i, n] of sections.entries()) {
      const names = hungarian.split("; ");
      const { heading, text } = translation(n);
      const name = names[sections.length > 1 ? i : 0].replace(/: [ab]\) .*/, "").replace(/ \(.*\)$/, "");
      assert.ok(`${heading}${text}`.includes(name), `${id}: ${name} is not in §${n}`);
    }
    if (sections.includes(10)) continue;
    const [first, last] = [translation(sections[0]).first, translation(sections.at(-1)).last];
    assert.equal(pages, first === last ? `${first}` : `${first}–${last}`, `${id}: its pages`);
  }
  assert.equal(translation(10).first, 5);
  assert.equal(translation(10).last, 7);
  assert.deepEqual([part("circular-swings").pages, part("short-swings").pages], ["5–6", "6–7"]);
  // What has no number: the foreword, and the words before §17.
  assert.deepEqual(BOOK_SECTIONS.filter(({ sections }) => sections.length === 0).map(({ id }) => id), ["foreword", "master-and-pupil"]);
  assert.match(FOREWORD, /\[p\. VII\][\s\S]*\[p\. VIII\]/);
  assert.equal(CHAPTERS.length, 5);
  assert.deepEqual(["foreword", "aim", "sabre", "grip"].map((id) => sectionNumber(part(id))), ["", "§§1–2", "§3", "§4"]);
  assert.deepEqual(["foreword", "aim", "grip"].map((id) => sectionPlace(part(id))), ["Book pp. VII–VIII", "§§1–2, book p. 1", "§4, book pp. 1–2"]);
});

test("every figure of the book is in its chapters, once, as the manifest has it, and in the section that prints it", () => {
  const manifest = JSON.parse(readFileSync(new URL("manifest.json", SOURCE_FIGURES), "utf8"));
  assert.deepEqual(Object.keys(FIGURES).map(Number), manifest.figures.map(({ figure }) => figure));
  assert.equal(manifest.figures.length, 23);
  for (const entry of manifest.figures) {
    const figure = FIGURES[entry.figure];
    assert.deepEqual([figure.n, figure.file, figure.page], [entry.figure, entry.file, entry.book_page]);
    assert.equal(`Fig. ${figure.n}. ${figure.caption}`, entry.caption_en);
    assert.equal(figure.kind, figure.n === 3 ? "Drawing" : "Photograph");
    // The site has a copy of its own, so that it can be published without sources/; it must be the same file.
    const copy = readFileSync(new URL(figure.file, SITE_FIGURES));
    assert.ok(copy.equals(readFileSync(new URL(figure.file, SOURCE_FIGURES))), `${figure.file} is the same file as the one in sources`);
    assert.deepEqual([figure.width, figure.height], jpegSize(copy), `${figure.file}: the size the page keeps room for`);
  }
  assert.deepEqual(readdirSync(SITE_FIGURES).filter((name) => name.endsWith(".jpg")).toSorted(), manifest.figures.map(({ file }) => file).toSorted());
  assert.ok(existsSync(new URL("SOURCE.txt", SITE_FIGURES)), "the folder says where its files come from");

  const shown = BOOK_SECTIONS.flatMap(({ figures = [], id, sections }) => figures.map((figure) => ({ id, sections, figure })));
  assert.deepEqual(shown.map(({ figure }) => figure.n), manifest.figures.map(({ figure }) => figure));
  for (const { id, sections, figure } of shown) {
    const { first, last } = translation(sections[0]);
    assert.ok(figure.page >= first && figure.page <= last, `${id}: Fig. ${figure.n} is on p. ${figure.page}, not on pp. ${first}–${last}`);
  }
  // The short swings and the pair exercises show the photographs they are made from, each beside the scene that names it.
  assert.deepEqual(Object.values(SCENE_FIGURES).flat().map(({ n }) => n), [4, 5, 6, 18, 19, 20, 21, 22, 23]);
  for (const [id, figures] of Object.entries(SCENE_FIGURES)) {
    const scene = PRESETS.find((preset) => preset.id === id);
    assert.ok(scene, id);
    for (const { n } of figures) {
      assert.ok(scene.phrase.steps.some(({ label }) => label.includes(`Fig. ${n}`)), `${id}: a step is Fig. ${n}`);
    }
  }
});

test("the tables of the chapters say what the book's say", () => {
  // Those with the book's own rows, cell for cell.
  assert.deepEqual(cells(tablesOf("openings")[1].rows), cells(translatedTables(9)[0].slice(1)), "§9: the words on the drawing");
  assert.deepEqual(cells(tablesOf("parry-swings").at(-1).rows), cells(translatedTables(12)[0].slice(1)), "§12: the half-counter-parry swings");
  const combined = translatedTables(16);
  assert.equal(combined.length, 3);
  for (const [i, table] of tablesOf("parry-swings-and-cuts").entries()) {
    assert.deepEqual(cells(table.rows), cells(combined[i].slice(1)), `§16 ${"ABC"[i]}`);
  }
  // Exercises for two: what the master does, and what the pupil answers.
  const master = (rows) => rows.map(([what, answer]) => [what.replace(/^at the /, "").replace(/^\d\. /, ""), answer]);
  for (const [id, n, at] of [["thrusts", 20, 0], ["thrusts", 20, 1], ["cuts", 21, 0], ["cuts", 21, 1], ["disengage-thrust", 23, 0], ["disengage-cut", 24, 0], ["swung-cut", 25, 0], ["angle-cut", 26, 0]]) {
    let rows = translatedTables(n)[at].slice(1);
    if (n === 26) rows = rows.map((row) => row.slice(1));
    assert.deepEqual(master(cells(tablesOf(id)[at].rows)), master(cells(rows)), `§${n}`);
  }

  // The air cuts (§15): the book has a table for each of five positions, and the page one for them all.
  const [{ head, rows }] = tablesOf("air-cuts");
  const listed = translatedTables(15).map((table) => table.slice(1).map(([, cut, swing, how]) => `${plain(cut).replace(/ cut$/, "").replace("-", " ")}: ${swing === "short" ? "short" : plain(how).replace(/ swing$/, "")}`));
  assert.deepEqual(listed.map(({ length }) => length), [9, 8, 8, 7, 8]);
  assert.deepEqual(head.slice(1), ["From tierce", "From seconde", "From prime", "From quarte", "From quinte"]);
  for (const [i, cuts] of listed.entries()) {
    const ours = rows.flatMap(([cut, ...from]) => from[i].split(", ").map((swing) => `${cut}: ${swing}`));
    assert.deepEqual(ours.toSorted(), cuts.toSorted(), `§15, ${head[i + 1]}`);
  }
});

/** The words of command quoted in a text, in curly quotes on the page and in straight ones in the translation, without their emphasis. */
const quoted = (text, pattern) => [...text.replaceAll("*", "").replace(/\s+/g, " ").matchAll(pattern)].map((m) => m[1]);

test("every command on the page is one of the book's, and every command of the book's is on the page", () => {
  const theirs = new Set(quoted(BODY.replaceAll("\\*", ""), /"([^"]+!)"/g));
  const ours = new Set(BOOK_SECTIONS.flatMap(({ body }) => [...body.flatMap((block) => block.commands ?? []), ...quoted(strings(body).join("\n"), /“([^”]+!)”/g)]));
  assert.ok(ours.size > 60, `${ours.size} commands`);
  assert.deepEqual([...ours].filter((command) => !theirs.has(command)), [], "commands the book does not have");
  assert.deepEqual([...theirs].filter((command) => !ours.has(command)), [], "commands the page leaves out");
});

test("beside the words of the book stand postures, movements and exercises that its tab has, and every one of them does", () => {
  const poses = basesOf("leszak").map(({ pose }) => pose);
  const scenes = PRESETS.filter(({ section }) => section === "leszak").map(({ id }) => id);
  const motions = BOOK_SECTIONS.flatMap(({ id, body, figures }) => body.flatMap((block, i) => (block.motions ? [{ id, figures, targets: block.motions, next: body[i + 1] }] : [])));
  const seen = motions.flatMap(({ targets }) => targets);
  for (const { pose, scene } of seen) assert.ok(pose ? poses.includes(pose) : scenes.includes(scene), pose ?? scene);
  for (const { id, targets, next } of motions) {
    assert.ok(next && !next.motions, `${id}: a motion comes before the passage it goes with`);
    // Where there are more than one, each has a name to pick it by, of its own; a posture has its own name.
    if (targets.length < 2) continue;
    const names = targets.map(({ pose, name }) => pose ?? name);
    assert.ok(names.every(Boolean) && new Set(names).size === names.length, `${id}: ${names.join(", ")}`);
    assert.equal(new Set(targets.map(({ pose }) => Boolean(pose))).size, 1, `${id}: all of them postures, or none`);
  }
  // The pictures of a part go with its motion, so a part that has both has one.
  for (const { id, body, figures } of BOOK_SECTIONS) if (figures) assert.ok(body.filter((block) => block.motions).length <= 1, id);
  // And every one of them can be reached from the part of the book it comes from.
  assert.deepEqual(poses.filter((pose) => !seen.some((target) => target.pose === pose)), []);
  assert.deepEqual(scenes.filter((id) => !seen.some((target) => target.scene === id)), []);
});
