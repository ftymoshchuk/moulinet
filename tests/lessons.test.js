// Leszák Károly's Útmutatás a kardvívás csoporttanításához (1913) in Book knowledge, held to the translation in
// sources/utmutatas-1913/en: its chapters, every exercise, and its scenes. As with the other books, the page tells it in its
// own words, so what is compared is what must not differ: the lessons, the pages, the exercises, the commands and the times.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

import { inPosition } from "../site/js/aircuts.js";
import { basesOf } from "../site/js/bases.js";
import { sectionNumber, sectionPlace } from "../site/js/book.js";
import { LESSONS } from "../site/js/lesson-exercises.js";
import { LESSON_SCENES } from "../site/js/lesson-scenes.js";
import { BOOK_SECTIONS, CHAPTERS } from "../site/js/lessons.js";
import { PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt, resolvePose } from "../site/js/phrase.js";
import { asDrawn, assertClear, assertLands, bladeOf, ownBody, touch } from "./contact.js";

const EN = new URL("../sources/utmutatas-1913/en/", import.meta.url);
/** The translation from the foreword on, without the translator's notes. */
const BODY = readdirSync(EN)
  .filter((name) => /^\d\d-.*\.md$/.test(name) && !name.startsWith("00-"))
  .toSorted()
  .map((name) => readFileSync(new URL(name, EN), "utf8").replace(/^>.*$/gm, ""))
  .join("\n");

/** Each lesson of the translation: its text and the printed pages it begins and ends on. And the pages, in their order. */
const TRANSLATED = new Map();
const PAGES = [];
{
  let [page, open] = [0, null];
  for (const piece of BODY.split(/(\[p\. \d+\]|^## .*$|^# .*$)/m)) {
    if (/^\[p\. /.test(piece)) {
      page = Number(piece.match(/\d+/)[0]);
      if (PAGES.at(-1) !== page) PAGES.push(page);
    } else if (/^## Lesson \d+ /.test(piece)) TRANSLATED.set(Number(piece.match(/\d+/)[0]), (open = { heading: piece, text: "", first: page, last: page }));
    else if (/^#/.test(piece)) open = null;
    else if (open && piece.trim()) {
      open.text += piece;
      open.last = page;
    }
  }
}
const ALL = Array.from({ length: 77 }, (_, i) => i + 1);
const part = (id) => BOOK_SECTIONS.find((section) => section.id === id);
const strings = (value) => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : []);

test("the chapters have the whole book: every lesson and every page, once and in order, each part with its name in Hungarian", () => {
  assert.deepEqual([...TRANSLATED.keys()], ALL);
  assert.deepEqual(PAGES, Array.from({ length: 48 }, (_, i) => i + 3), "pp. 3–50");
  assert.deepEqual(BOOK_SECTIONS.flatMap(({ sections }) => sections), ALL);
  assert.equal(new Set(BOOK_SECTIONS.map(({ id }) => id)).size, BOOK_SECTIONS.length);
  assert.equal(CHAPTERS.length, 7);
  const covered = new Set();
  let before = 0;
  for (const { id, sections, title, hungarian, pages } of BOOK_SECTIONS) {
    const [first, last = first] = pages.split("–").map(Number);
    assert.ok(title && first >= before, `${id}: after the part before it`);
    before = first;
    for (let page = first; page <= last; page++) covered.add(page);
    const names = hungarian.split("; ");
    if (sections.length) {
      assert.deepEqual([first, last], [TRANSLATED.get(sections[0]).first, TRANSLATED.get(sections.at(-1)).last], `${id}: its pages`);
      assert.equal(names.shift(), `${sectionNumber({ sections, unit: "Lesson" })}. vívóóra`, id);
      // The heading is in one of the part's own lessons.
      for (const name of names) assert.ok(sections.some((n) => TRANSLATED.get(n).text.replaceAll(".*)", "*)").includes(`(*${name}*)`)), `${id}: ${name}`);
    } else for (const name of names) assert.ok(BODY.includes(`(*${name}*)`), `${id}: ${name}`);
  }
  assert.deepEqual(PAGES.filter((page) => !covered.has(page)), [], "pages that no part tells");
  assert.deepEqual(["foreword", "lesson-1", "lessons-2-3"].map((id) => sectionNumber(part(id))), ["", "1", "2–3"]);
  assert.deepEqual(["foreword", "lesson-1", "lessons-2-3"].map((id) => sectionPlace(part(id))), ["Book pp. 3–4", "Lesson 1, book pp. 7–8", "Lessons 2–3, book p. 8"]);
});

/** A cell of the translation as the page has it: without emphasis and the full stop, in the page's quotation marks. */
const plain = (cell) => cell.trim().replaceAll("*", "").replace(/"([^"]*)"/g, "“$1”").replace(/\.$/, "");

test("the exercises are the translation's, cell for cell, and so are the minutes of foot exercises and of free fencing", () => {
  let [exercises, followed] = [0, 0];
  for (const [n, { text }] of TRANSLATED) {
    const { minutes, free, pupil = [], defender = [], together = [] } = LESSONS[n] ?? {};
    // The rows of a table keep the number of the exercise they go on with, which is printed once.
    const rows = { Master: [], Attacker: [] };
    let head = "";
    for (const line of text.split("\n").filter((one) => one.startsWith("|"))) {
      const [no, one, other] = line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      if (/^-+$/.test(no)) continue;
      if (no === "No.") head = one;
      else rows[head].push([Number(no), plain(one), plain(other)]);
    }
    const ours = (list) => list.map(([no, one, other]) => [no, one, other]);
    const bare = (list) => list.map(([, one, other]) => [one, other]);
    assert.deepEqual(bare(ours(pupil)), bare(rows.Master), `Lesson ${n}, the pupil`);
    assert.deepEqual(bare(ours(defender)), bare(rows.Attacker), `Lesson ${n}, the defender`);
    for (const [list, theirs] of [[pupil, rows.Master], [defender, rows.Attacker]]) {
      for (const [i, [no]] of list.entries()) {
        // A number printed above its table, as a heading of the exercise, is the first row's.
        if (no !== theirs[i][0]) assert.ok(theirs[i][0] === 0 && new RegExp(`^${no}\\. `, "m").test(text), `Lesson ${n}: ${no}`);
        if (!no) followed++;
        else exercises++;
      }
    }
    const lines = [...text.matchAll(/^(\d+)\. (.*)$/gm)].map(([, no, what]) => [Number(no), plain(what)]);
    const fencing = lines.filter(([, what]) => /^Free fencing( for \d+ minutes)?$/.test(what));
    assert.deepEqual(together, lines.filter((line) => !fencing.includes(line)), `Lesson ${n}: across both columns`);
    assert.equal(free, fencing.length ? Number(fencing[0][1].match(/\d+/)?.[0]) || true : undefined, `Lesson ${n}: free fencing`);
    assert.equal(minutes, Number(text.match(/for (\d+) minutes\.\*/)?.[1]) || undefined, `Lesson ${n}: foot exercises`);
  }
  assert.deepEqual([Object.keys(LESSONS).length, followed > 0, exercises > 150], [67, true, true]);
});

test("every exercise stands in the part of its lesson, once, under the lesson's number and its own", () => {
  for (const { id, sections, body } of BOOK_SECTIONS) {
    const tables = body.flatMap(({ table }) => (table?.head[0] === "No." ? [table] : []));
    const rows = (who) => tables.filter(({ head }) => head[1] === who).flatMap((table) => table.rows);
    const theirs = (kind) => sections.flatMap((n) => (LESSONS[n]?.[kind] ?? []).map(([no, one, other]) => [no ? `${n}.${no}` : "then", one, other]));
    assert.deepEqual(rows("The master"), theirs("pupil"), id);
    assert.deepEqual(rows("The attacker"), theirs("defender"), id);
    const listed = body.flatMap(({ list = [] }) => list).filter(([what]) => /^\d+\.\d+$/.test(what));
    assert.deepEqual(listed, sections.flatMap((n) => (LESSONS[n]?.together ?? []).map(([no, what]) => [`${n}.${no}`, `${what}.`])), id);
  }
});

test("each part says how long the foot exercises and the free fencing last in each of its lessons", () => {
  /** What a sentence says of each lesson: “15 minutes in Lessons 47–50, and 10 in Lesson 51”. */
  const said = (sentence, sections) => {
    if (!/ in Lessons? /.test(sentence)) return sections.map((n) => [n, Number(sentence.match(/\d+/)?.[0]) || true]);
    return sentence.split(", and ").flatMap((piece) => {
      const [, time, which] = piece.match(/(\d+|no time given)(?: minutes)? in Lessons? (.*?)\.?$/);
      const [first, last = first] = which.split(/–| and /).map(Number);
      return sections.filter((n) => n >= first && n <= last).map((n) => [n, Number(time) || true]);
    });
  };
  let told = 0;
  for (const { id, sections, body } of BOOK_SECTIONS) {
    const sentence = body.find((block) => typeof block === "string" && block.startsWith("On command, foot exercises"));
    const theirs = (key) => sections.filter((n) => LESSONS[n]?.[key] !== undefined).map((n) => [n, LESSONS[n][key]]);
    if (!sentence) {
      assert.deepEqual([theirs("minutes"), theirs("free")], [[], []], id);
      continue;
    }
    const [feet, free] = sentence.match(/swings: (.*?)\.(?: Free fencing at the end: (.*)\.)?$/).slice(1);
    // The last lesson of all is the competition, and has neither.
    const lessons = sections.filter((n) => n < 77);
    assert.deepEqual(said(feet, lessons), theirs("minutes"), `${id}: ${feet}`);
    assert.deepEqual(free ? said(free, lessons) : [], theirs("free"), `${id}: ${free}`);
    told++;
  }
  assert.ok(told > 15);
});

const quoted = (text, pattern) => [...text.replaceAll("*", "").replace(/\s+/g, " ").matchAll(pattern)].map((m) => m[1]);

test("every command on the page is one of the book's, and every command of the book's is on the page", () => {
  const theirs = new Set(quoted(BODY, /"([^"]+!)"/g));
  const ours = new Set(BOOK_SECTIONS.flatMap(({ body }) => [...body.flatMap((block) => block.commands ?? []), ...quoted(strings(body).join("\n"), /“([^”]+!)”/g)]));
  assert.ok(theirs.size >= 18, `${theirs.size} commands`);
  assert.deepEqual([...ours].filter((command) => !theirs.has(command)), [], "commands the book does not have");
  assert.deepEqual([...theirs].filter((command) => !ours.has(command)), [], "commands the page leaves out");
});

test("beside the words of the book stand all its scenes and postures, and movements of the author's book of 1906, which the part then says", () => {
  const poses = basesOf("lessons").map(({ pose }) => pose);
  const scenes = PRESETS.filter(({ section }) => section === "lessons").map(({ id }) => id);
  assert.deepEqual(scenes, LESSON_SCENES.map(({ id }) => id));
  const earlier = PRESETS.filter(({ section }) => section === "leszak").map(({ id }) => id);
  const seen = [];
  for (const { id, sections, body } of BOOK_SECTIONS) {
    const notes = body.flatMap(({ note = [] }) => note).join(" ");
    for (const [i, { motions }] of body.entries()) {
      if (!motions) continue;
      assert.ok(body[i + 1] && !body[i + 1].motions, `${id}: a motion comes before the passage it goes with`);
      const names = motions.map(({ pose, name }) => name ?? pose);
      if (motions.length > 1) assert.ok(names.every(Boolean) && new Set(names).size === names.length, `${id}: ${names.join(", ")}`);
      for (const { pose, scene } of motions) {
        seen.push(pose ?? scene);
        if (pose) assert.ok(poses.includes(pose), `${id}: ${pose}`);
        else if (earlier.includes(scene)) assert.match(notes, /1906|that book's/, `${id}: ${scene} is the 1906 book's`);
        else {
          assert.ok(scenes.includes(scene), `${id}: ${scene}`);
          // A scene stands beside one of the lessons it is made from.
          const { event } = PRESETS.find((preset) => preset.id === scene).phrase;
          const [first, last = first] = event.match(/Lessons? (\d+)(?: (?:and|to) (\d+))?/).slice(1).map((n) => (n ? Number(n) : undefined));
          assert.ok(sections.some((n) => n >= first && n <= last), `${id}: ${event}`);
        }
      }
    }
  }
  assert.deepEqual([...poses, ...scenes].filter((one) => !seen.includes(one)), []);
});

// ---------- The scenes ----------

const scene = (id) => LESSON_SCENES.find((one) => one.id === `lesson-${id}`).phrase;
const SOLO = LESSON_SCENES.filter(({ group }) => group === "On command");
const PAIRS = LESSON_SCENES.filter(({ group }) => group !== "On command");
const FEET = ["footF", "liftF", "footB", "liftB"];
const sameFeet = (a, b) => FEET.every((key) => (a[key] ?? 0) === (b[key] ?? 0)) && a.x === b.x;

test("each scene says which lesson it is from, on that lesson's pages, and ends as it began, but for the first commands, which end in the fencing stance", () => {
  for (const { id, group, phrase } of LESSON_SCENES) {
    const [, first, last = first, from, to = from] = phrase.event.match(/\(1913\), Lessons? (\d+)(?: (?:and|to) (\d+))?, pp?\. (\d+)(?:–(\d+))?$/).map((m) => m ?? undefined);
    assert.ok(Number(from) >= TRANSLATED.get(Number(first)).first && Number(to) <= TRANSLATED.get(Number(last)).last, `${id}: ${phrase.event}`);
    const { solo, steps } = buildTimeline(phrase);
    assert.equal(solo, group === "On command", id);
    const [begin, end] = [steps[0], steps.at(-1)];
    if (id === "lesson-first-commands") assert.deepEqual(end.A, resolvePose({ pose: "tierce", x: end.A.x }), id);
    else for (const who of solo ? ["A"] : ["A", "B"]) assert.deepEqual({ ...end[who], x: 0 }, { ...begin[who], x: 0 }, `${id}: ${who} ends as at the beginning`);
  }
});

test("in no scene for one does the blade touch the fencer's own body, as the page draws it, at any moment", () => {
  for (const { id, phrase } of SOLO) {
    const timeline = asDrawn(buildTimeline(phrase));
    for (const step of timeline.steps) {
      for (let ms = step.start; ms <= step.holdStart; ms += 20) {
        const { A } = poseAt(timeline, ms);
        const { deepest } = touch(bladeOf("A", A), ownBody("A", A), 4);
        assert.ok(deepest > 0, `${id}, ${step.label}: ${deepest.toFixed(1)} cm at ${ms - step.start} ms`);
      }
    }
  }
});

test("in the step forward and cut the sabre stays in tierce until the left foot is down, as Lesson 8 asks", () => {
  const { steps } = buildTimeline(scene("step-and-cut"));
  const cuts = steps.flatMap(({ label }, i) => (label.startsWith("“… two!”") ? [i] : []));
  assert.equal(cuts.length, 4);
  for (const at of cuts) {
    const begun = steps.findLastIndex(({ label }, i) => i < at && label.startsWith("“One …”"));
    for (let i = begun; i < at; i++) assert.deepEqual(["arm", "fore", "tilt", "yaw", "hand"].map((key) => steps[i].A[key]), ["arm", "fore", "tilt", "yaw", "hand"].map((key) => steps[0].A[key]), steps[i].label);
    const down = steps[at - 1];
    assert.equal(down.A.liftB ?? 0, 0, `${down.label}: the back foot is on the floor`);
  }
  assert.deepEqual(steps.flatMap(({ label }) => label.match(/^(Head|Side|Chest|Outer-face) cut, in the lunge/)?.[1] ?? []), ["Head", "Side", "Chest", "Outer-face"]);
});

test("where a swing is joined to a step the sabre goes first, as Lesson 14 says, and the feet do not move before it is there", () => {
  const { steps } = buildTimeline(scene("swings-with-steps"));
  const given = steps.flatMap(({ label }, i) => (/^“\w+ and step/.test(label) ? [i] : []));
  assert.deepEqual(given.map((i) => steps[i].label.match(/“(.*) – one!”/)[1]), ["Seconde and step forward", "Tierce and step forward", "Quinte and step back", "Quarte and step back"]);
  for (const [k, i] of given.entries()) {
    assert.ok(sameFeet(steps[i].A, steps[i - 1].A), `${steps[i].label}: only the sabre moves`);
    const until = given[k + 1] ?? steps.length - 1;
    const forward = steps[i].label.includes("forward");
    assert.ok(forward ? steps[until - 1].A.x > steps[i].A.x : steps[until - 1].A.x < steps[i].A.x, `${steps[i].label}: then the feet`);
  }
});

test("a beat in the air stops in the position of its name, and the feet go after it", () => {
  const { steps } = buildTimeline(scene("beats-in-the-air"));
  const beats = steps.flatMap(({ label }, i) => (/beat in the air/.test(label) ? [i] : []));
  assert.deepEqual(beats.map((i) => steps[i].label.match(/” (\w+) beat/)[1]), ["Seconde", "Quarte", "Quinte"]);
  for (const i of beats) {
    const position = steps[i].label.match(/it stops in (\w+)/)[1];
    const stands = buildTimeline({ steps: [{ label: "There", A: inPosition(position, steps[i].A.x) }] }).steps[0].A;
    assert.deepEqual(steps[i].A, stands, steps[i].label);
    assert.ok(sameFeet(steps[i].A, steps[i - 1].A), `${steps[i].label}: the feet wait`);
  }
});

// What each feint leads to by the lessons' own tables: the feint and the parry, and where the pupil may finish.
const FEINTS = { "feint-head": 30, "feint-side": 31, "feint-chest": 32, "feint-outer-face": 33, "double-feint-head-side": 63, "double-feint-side-outer-face": 64 };
// The ends that the notes say are not shown, or not where the book prints them.
const UNSHOWN = { 32: ["thrust above"], 33: ["thrust below"] };
const PRINTED = { 63: { "thrust below": "thrust above" } };

test("a pair scene of feints draws the parry and ends in the places that the lesson has for it", () => {
  assert.deepEqual(PAIRS.map(({ id }) => id), Object.keys(FEINTS).map((id) => `lesson-${id}`));
  for (const [id, n] of Object.entries(FEINTS)) {
    const { note, steps } = scene(id);
    const labels = steps.map(({ label }) => label);
    const rows = LESSONS[n].pupil;
    // The first exercise of the lesson that feints and has the parries this scene shows, with the rows that go on with it.
    const parries = [...new Set(labels.flatMap((label) => label.match(/^B parries with the (\w+)/)?.[1] ?? []))];
    const [target] = labels.flatMap((label) => label.match(/^Feint at the ([^:]+):/)?.[1] ?? []);
    const from = rows.findIndex(([no, , pupil]) => no && pupil.toLowerCase().includes(`${target.replace(" ", "-")} feint`));
    assert.ok(from >= 0, `Lesson ${n} has a feint at the ${target}`);
    const next = rows.findIndex(([no], i) => i > from && no);
    const text = rows.slice(from, next < 0 ? undefined : next).flat().join(" ").toLowerCase();
    assert.ok(text.includes(`${parries.join("–")} parry`), `Lesson ${n}: ${parries.join(", ")} in “${text}”`);
    const shown = labels.flatMap((label) => {
      const [, cut, thrust] = label.match(/^A lunges: (?:cut to the (.+)|(thrust \w+))$/) ?? [];
      return cut ? [`${cut.replace(" ", "-")} cut`] : thrust ? [thrust] : [];
    });
    const printed = (PRINTED[n] ? Object.entries(PRINTED[n]) : []).map(([book, page]) => [page, book]);
    for (const end of shown) assert.ok(text.includes(new Map(printed).get(end) ?? end), `Lesson ${n}: ${end} in “${text}”`);
    assert.equal(shown.length, 3 - (UNSHOWN[n]?.length ?? 0), `${id}: ${shown.join(", ")}`);
    for (const end of UNSHOWN[n] ?? []) {
      assert.ok(text.includes(end) && note.includes(end), `${id}: the note says that the ${end} is not shown`);
    }
    if (printed.length) assert.match(note, /below/, `${id}: the note says what the book prints`);
  }
});

const looked = new Set();
for (const { id, phrase } of PAIRS) {
  test(`${phrase.name}: each cut lands edge first on what it is named for, and no blade goes into a body or through the other blade at any moment`, () => {
    const timeline = buildTimeline(phrase);
    const cuts = timeline.steps.filter(({ label }) => label.startsWith("A lunges: cut to "));
    assert.equal(cuts.length, 2);
    for (const cut of cuts) assertLands(timeline, cut, `${id}: ${cut.label}`);
    assertClear(timeline, id, looked);
  });
}
