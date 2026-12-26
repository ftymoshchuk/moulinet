// Lovag Arlow Gusztáv's A kardvívás (1902) in Book knowledge, held to the translation in sources/arlow-1902/en: its chapters
// and figures, the postures taken from it, and its movements. As with the first book, the page tells it in its own words, so
// what is compared is what must not differ: the sections, the pages, the commands and the figures. Lengths are centimetres on
// the skeleton the stage draws, in the fencer's own frame: x toward the opponent, y up, and z to the fencer's left.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { ARLOW_MOVEMENTS } from "../site/js/arlow-movements.js";
import { BOOK_SECTIONS, CHAPTERS, FIGURES, FIGURE_DIR, SCENE_FIGURES } from "../site/js/arlow.js";
import { BASE_SECTIONS, basesOf } from "../site/js/bases.js";
import { sectionPlace } from "../site/js/book.js";
import { gripFrame, skeleton } from "../site/js/figure.js";
import { HAND_POSITIONS, PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt, resolvePose } from "../site/js/phrase.js";
import { asDrawn, bladeOf, ownBody, touch } from "./contact.js";

const SOURCE = new URL("../sources/arlow-1902/", import.meta.url);
const SOURCE_FIGURES = new URL("figures/", SOURCE);
const SITE_FIGURES = new URL(`../site/${FIGURE_DIR}`, import.meta.url);

/** One of the translation's files, without the translator's notes. */
const translated = (name) => readFileSync(new URL(`en/${name}`, SOURCE), "utf8").replace(/^>.*$/gm, "");
const FILES = readdirSync(new URL("en/", SOURCE)).filter((name) => /^\d\d-.*\.md$/.test(name) && !name.startsWith("00-")).toSorted();
const BODY = FILES.map(translated).join("\n");
/** The pages of the book that the translation covers, as they are printed, and which numbered item each begins in. */
const PAGES = [...BODY.matchAll(/\[p\. ([IVXL]+|\d+)\]/g)].map((m) => m[1]);
/** The first and the last page of each numbered item. */
const ITEMS = new Map();
{
  let [page, open] = [0, 0];
  for (const piece of BODY.split(/(\[p\. \d+\]|^## \d+\..*$)/m)) {
    if (/^\[p\. /.test(piece)) page = Number(piece.match(/\d+/)[0]);
    else if (/^## /.test(piece)) ITEMS.set((open = Number(piece.match(/\d+/)[0])), [page, page]);
    else if (open && piece.replace(/^\*\*CHAPTER .*$/gm, "").replace(/^#.*$|^\*Book.*$/gm, "").trim()) ITEMS.get(open)[1] = page;
  }
}
const part = (id) => BOOK_SECTIONS.find((section) => section.id === id);
const strings = (value) => (typeof value === "string" ? [value] : Array.isArray(value) || (value && typeof value === "object") ? Object.values(value).flatMap(strings) : []);

const ROMAN = { I: 1, V: 5, X: 10, L: 50 };
const roman = (text) => [...text].reduce((sum, c, i) => sum + (ROMAN[c] < (ROMAN[text[i + 1]] ?? 0) ? -ROMAN[c] : ROMAN[c]), 0);
const pageNumber = (text) => (/^\d+$/.test(text) ? Number(text) : roman(text));
/** The pages a part is on, as printed: "11–13" is 11, 12 and 13. */
function pagesOf({ pages }) {
  const [first, last = first] = pages.split("–");
  const list = PAGES.slice(PAGES.indexOf(first), PAGES.indexOf(last) + 1);
  assert.ok(PAGES.includes(first) && PAGES.includes(last) && list.length > 0, `pp. ${pages} are translated`);
  return list;
}

test("the chapters have all that is translated: every item, every page, in the book's order, each part with its name in Hungarian", () => {
  assert.deepEqual([...ITEMS.keys()], [1, 2, 3, 4, 5], "§§1–5 are translated, and an item translated later is missed here until the page has it too");
  assert.deepEqual([...new Set(BOOK_SECTIONS.flatMap(({ sections }) => sections))], [1, 2, 3, 4, 5]);
  assert.equal(new Set(BOOK_SECTIONS.map(({ id }) => id)).size, BOOK_SECTIONS.length);
  assert.equal(CHAPTERS.length, 6, "the foreword, the introduction and four chapters");
  const covered = new Set();
  let before = -1;
  for (const section of BOOK_SECTIONS) {
    const pages = pagesOf(section);
    for (const page of pages) covered.add(page);
    assert.ok(PAGES.indexOf(pages[0]) >= before, `${section.id}: after the part before it`);
    before = PAGES.indexOf(pages[0]);
    for (const n of section.sections) {
      const [first, last] = ITEMS.get(n);
      assert.ok(pageNumber(pages[0]) >= first && pageNumber(pages.at(-1)) <= last, `${section.id}: §${n} is on pp. ${first}–${last}`);
    }
    // The foreword and the introduction have their names in their headings.
    for (const name of section.hungarian.replace(/, [A-G]\).*/, "").split("; ")) assert.ok(BODY.toLowerCase().includes(name.toLowerCase()), `${section.id}: ${name}`);
  }
  assert.deepEqual(PAGES.filter((page) => !covered.has(page)), [], "pages that no part tells");
  assert.deepEqual([sectionPlace(part("foreword")), sectionPlace(part("fencing-stance"))], ["Book pp. XI–XIV", "§3, book pp. 11–13"]);
});

/** The width and height a JPEG says it has, from the first frame header in it. */
function jpegSize(bytes) {
  let at = 2;
  while (bytes[at + 1] < 0xc0 || bytes[at + 1] > 0xc3) at += 2 + bytes.readUInt16BE(at + 2);
  return [bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)];
}

test("every figure is in the chapters, once, as the manifest has it, and the site's copy is the same file", () => {
  const manifest = JSON.parse(readFileSync(new URL("manifest.json", SOURCE_FIGURES), "utf8"));
  assert.deepEqual(manifest.figures.map(({ figure }) => figure), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.deepEqual(Object.keys(FIGURES).map(Number), manifest.figures.map(({ figure }) => figure));
  for (const entry of manifest.figures) {
    const figure = FIGURES[entry.figure];
    assert.deepEqual([figure.n, figure.dir, figure.file, figure.page], [entry.figure, FIGURE_DIR, entry.file, entry.book_page]);
    assert.equal(`Fig. ${figure.n}. ${figure.caption}`, entry.caption_en);
    const copy = readFileSync(new URL(figure.file, SITE_FIGURES));
    assert.ok(copy.equals(readFileSync(new URL(figure.file, SOURCE_FIGURES))), figure.file);
    assert.deepEqual([figure.width, figure.height], jpegSize(copy), figure.file);
  }
  assert.deepEqual(readdirSync(SITE_FIGURES).filter((name) => name.endsWith(".jpg")).toSorted(), manifest.figures.map(({ file }) => file).toSorted());
  assert.ok(existsSync(new URL("SOURCE.txt", SITE_FIGURES)), "the folder says where its files come from");
  const shown = BOOK_SECTIONS.flatMap(({ figures = [], sections }) => figures.map((figure) => ({ sections, figure })));
  assert.deepEqual(shown.map(({ figure }) => figure.n), manifest.figures.map(({ figure }) => figure));
  for (const { sections, figure } of shown) {
    const [first, last] = ITEMS.get(sections[0]);
    assert.ok(figure.page >= first && figure.page <= last, `Fig. ${figure.n} is in §${sections[0]}`);
  }
  // Beside a scene stand figures the scene's own section of the book has, and those its steps name are among them.
  for (const [id, figures] of Object.entries(SCENE_FIGURES)) {
    const { phrase } = ARLOW_MOVEMENTS.find((scene) => scene.id === id);
    const named = phrase.steps.flatMap(({ label }) => [...label.matchAll(/Fig\. (\d+)/g)].map((m) => Number(m[1])));
    for (const n of named) assert.ok(figures.some((figure) => figure.n === n), `${id}: Fig. ${n}`);
  }
});

const quoted = (text, pattern) => [...text.replaceAll("*", "").replace(/\s+/g, " ").matchAll(pattern)].map((m) => m[1]);

test("every command on the page is one of the book's, and every command of the book's is on the page", () => {
  const theirs = new Set(quoted(BODY, /"([^"]+!)"/g));
  const ours = new Set(BOOK_SECTIONS.flatMap(({ body }) => [...body.flatMap((block) => block.commands ?? []), ...quoted(strings(body).join("\n"), /“([^”]+!)”/g)]));
  assert.ok(ours.size > 45, `${ours.size} commands`);
  assert.deepEqual([...ours].filter((command) => !theirs.has(command)), [], "commands the book does not have");
  assert.deepEqual([...theirs].filter((command) => !ours.has(command)), [], "commands the page leaves out");
  // Those the scenes give are the book's too.
  for (const { id, phrase } of ARLOW_MOVEMENTS) for (const command of quoted(phrase.steps.map(({ label }) => label).join("\n"), /“([^”]+!)”/g)) assert.ok(theirs.has(command), `${id}: ${command}`);
});

test("beside the words of the book stand its postures and movements, and every one of them does", () => {
  const poses = basesOf("arlow").map(({ pose }) => pose);
  const scenes = PRESETS.filter(({ section }) => section === "arlow").map(({ id }) => id);
  assert.deepEqual(scenes, ARLOW_MOVEMENTS.map(({ id }) => id));
  const motions = BOOK_SECTIONS.flatMap(({ id, body, figures }) => body.flatMap((block, i) => (block.motions ? [{ id, figures, targets: block.motions, next: body[i + 1] }] : [])));
  const seen = motions.flatMap(({ targets }) => targets);
  for (const { pose, scene } of seen) assert.ok(pose ? poses.includes(pose) : scenes.includes(scene), pose ?? scene);
  for (const { id, targets, next } of motions) {
    assert.ok(next && !next.motions, `${id}: a motion comes before the passage it goes with`);
    if (targets.length < 2) continue;
    const names = targets.map(({ pose, name }) => name ?? pose);
    assert.ok(names.every(Boolean) && new Set(names).size === names.length, `${id}: ${names.join(", ")}`);
  }
  for (const { id, body, figures } of BOOK_SECTIONS) if (figures) assert.ok(body.filter((block) => block.motions).length <= 1, id);
  assert.deepEqual(poses.filter((pose) => !seen.some((target) => target.pose === pose)), []);
  assert.deepEqual(scenes.filter((id) => !seen.some((target) => target.scene === id)), []);
});

// ---------- The postures ----------

/** A posture as it stands: the skeleton, the way the edge faces and the way the blade points. */
function take(poseOrAdjusted) {
  const pose = typeof poseOrAdjusted === "string" ? resolvePose({ pose: poseOrAdjusted }) : { ...poseOrAdjusted, x: 0 };
  const J = skeleton(pose);
  const { e, a } = gripFrame(J);
  return { pose, J, hand: J.hn, tip: J.tip, edge: e, blade: a };
}
const angle = (a, b) => (Math.acos(Math.max(-1, Math.min(1, a.reduce((sum, v, i) => sum + v * b[i], 0) / Math.hypot(...a) / Math.hypot(...b)))) * 180) / Math.PI;
const minus = (a, b) => a.map((v, i) => v - b[i]);
/** How far the arm is stretched at the elbow, 180 when it is straight. */
const elbow = ({ J }) => angle(minus(J.sh, J.el), minus(J.hn, J.el));
const between = (value, low, high, message) => assert.ok(value >= low && value <= high, `${message}: ${value.toFixed(1)} is not from ${low} to ${high}`);
const [X, Y, Z] = [0, 1, 2];
const SPAN = 22;

test("the postures are the section's own, in the book's order, and each says where in the book it is and shows the figures it cites", () => {
  assert.deepEqual(BASE_SECTIONS.arlow.groups, ["Arlow, 1902"]);
  const bases = basesOf("arlow");
  assert.deepEqual(bases.map(({ pose }) => pose), ["firstPosition", "highLine", "tierceGuard", "secondeGuard", "primeInvitation", "secondeInvitation", "tierceInvitation", "quarteInvitation", "quinteInvitation"]);
  for (const { pose, points, figures } of bases) {
    const [, book] = points.find(([what]) => what === "Book");
    assert.match(book, /^Arlow Gusztáv, A kardvívás \(1902\), §§?\d/, pose);
    const cited = [...book.matchAll(/Figs?\. (\d+)(?: and (\d+))?/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean).map(Number);
    assert.deepEqual(figures.map(({ n }) => n), cited, pose);
    for (const figure of figures) assert.equal(figure, FIGURES[figure.n]);
  }
  assert.deepEqual(bases.flatMap(({ figures }) => figures.map(({ n }) => n)), [5, 6, 7, 8, 9, 10, 16, 17, 18, 19, 20], "each photograph of a posture, once");
});

test("the first position: the heels together, the arm down before the right thigh, the point a span from the ground, the edge right (§3)", () => {
  const { J, tip, edge } = take("firstPosition");
  between(J.ankF[X] - J.ankB[X], 0, 14, "the heels together");
  assert.ok(elbow(take("firstPosition")) > 175, "the arm is stretched");
  between(J.hn[Y] - J.hip[Y], -25, 0, "the hand by the thigh");
  between(tip[Y], SPAN - 6, SPAN + 6, "the point a span from the ground");
  assert.ok(tip[X] > J.ankF[X] + 40, "in front of the right foot");
  assert.ok(edge[Z] < -0.9, "the edge to the right");
});

test("the high line: the arm and the sabre level at the height of the shoulder, the point before the right shoulder (§§3–4)", () => {
  const stand = take("highLine");
  assert.ok(elbow(stand) > 175);
  for (const at of [stand.J.el, stand.hand, stand.tip]) between(at[Y] - stand.J.sh[Y], -4, 4, "level with the shoulder");
  between(stand.tip[Z] - stand.J.sh[Z], -8, 8, "in front of the right shoulder");
  assert.ok(stand.edge[Z] < -0.9, "the edge to the right");
});

test("the two guards: the same stance, the forearm level, the point at the eye with the edge right and down, or at the hip with it right and up (§3)", () => {
  const [tierce, seconde] = ["tierceGuard", "secondeGuard"].map(take);
  for (const joint of ["hipX", "hipY", "footF", "lean", "turn"]) assert.equal(tierce.pose[joint], seconde.pose[joint], joint);
  for (const guard of [tierce, seconde]) between(guard.hand[Y] - guard.J.el[Y], -4, 4, "the forearm is level");
  between(tierce.tip[Y] - tierce.J.hd[Y], -10, 10, "tierce: the point at the height of the eye");
  assert.ok(tierce.edge[Z] < -0.5 && tierce.edge[Y] < -0.5, "the edge right and down");
  between(seconde.tip[Y] - seconde.J.hip[Y], -10, 10, "seconde: the point at the height of the hip");
  assert.ok(seconde.edge[Z] < -0.5 && seconde.edge[Y] > 0.5, "the edge right and up");
  assert.ok(elbow(seconde) > 150 && elbow(seconde) < 178, "the arm lightly bent");
  for (const guard of [tierce, seconde]) between(guard.tip[Z], -SPAN / 2, SPAN / 2, "the point in the line");
  // Figs. 7 and 9, from the front: from the hand on the right the blade slants in.
  for (const guard of [tierce, seconde]) assert.ok(guard.tip[Z] > guard.hand[Z] + 18, "the blade slants in from the hand");
});

test("the five invitations hold hand, point and edge where the book has them (§5)", () => {
  const [prime, seconde, tierce, quarte, quinte] = ["prime", "seconde", "tierce", "quarte", "quinte"].map((name) => take(`${name}Invitation`));
  const position = ({ pose }) => HAND_POSITIONS[pose.hand];
  assert.deepEqual([prime, seconde, tierce, quarte, quinte].map(position), ["4/1", "1/2", "2/3", "3/4", "1st"]);
  // The rear shoulder is the left one.
  assert.ok(prime.hand[Z] > prime.J.rs[Z] - 4 && Math.abs(prime.hand[Y] - prime.J.rs[Y]) < 8, "prime: the fist before the left shoulder");
  assert.ok(prime.J.el[Y] > prime.hand[Y] && elbow(prime) > 135, "the elbow up, the arm almost stretched");
  assert.ok(prime.blade[Y] < -0.6 && prime.edge[Z] > 0.4 && prime.edge[X] > 0.3, "the sabre down, the edge left and forward");
  const guard = take("secondeGuard");
  assert.ok(seconde.hand[Z] < guard.hand[Z] - 8, "seconde: the fist further to the right than in the guard");
  between(seconde.hand[Y] - seconde.J.sh[Y], -20, 0, "at the height of the armpit");
  assert.ok(seconde.blade[Y] < -0.4 && seconde.edge[Z] < -0.5 && seconde.edge[Y] > 0.5, "the sabre down, the edge right and up");
  const inLine = take("tierceGuard");
  assert.deepEqual(tierce.hand, inLine.hand, "tierce: the arm is the guard's");
  between(inLine.tip[Z] - tierce.tip[Z], SPAN - 7, SPAN + 7, "the point a span to the right of where the guard has it");
  between(quarte.hand[Y] - quarte.J.el[Y], -4, 4, "quarte: the forearm level");
  assert.ok(quarte.hand[Z] > quarte.J.rs[Z] && quarte.tip[Z] > quarte.hand[Z], "in front of the left side, the point further left");
  between(quarte.tip[Y] - quarte.J.hd[Y], -10, 10, "at the height of the eye");
  assert.ok(quarte.edge[Z] > 0.4 && quarte.edge[X] > 0.2, "the edge left and forward");
  between(quinte.hand[Y] - quinte.J.hd[Y], -2, 14, "quinte: the fist at the height of the temple");
  assert.ok(quinte.hand[Z] < 0, "on the right");
  assert.ok(Math.abs(quinte.blade[Y]) < 0.2 && quinte.blade[Z] > 0.4 && quinte.blade[X] > 0.2, "the sabre level, its point left and forward");
  assert.ok(quinte.edge[Y] > 0.95, "the edge up");
});

// ---------- The movements ----------

const timelineOf = (name) => buildTimeline(ARLOW_MOVEMENTS.find(({ id }) => id === `arlow-${name}`).phrase);
const held = ({ holdStart, end }) => end - holdStart;

test("the movements stand in three groups, one fencer makes them, and no step passes the blade through the fencer's own body", () => {
  const runs = ARLOW_MOVEMENTS.map(({ group }) => group).filter((group, i, all) => group !== all[i - 1]);
  assert.deepEqual(runs, ["The stance and the foot movements", "Swing exercises", "The invitations"]);
  for (const { id, phrase } of ARLOW_MOVEMENTS) {
    const timeline = buildTimeline(phrase);
    assert.equal(timeline.solo, true, id);
    for (const { start, holdStart, label } of timeline.steps) {
      for (let t = start; t <= holdStart; t += 20) {
        const { A } = poseAt(asDrawn(timeline), t);
        const { deepest } = touch(bladeOf("A", A), ownBody("A", A), 4);
        assert.ok(deepest > 2, `${id}, ${label}, at ${t} ms: the blade is ${deepest.toFixed(1)} cm from the body`);
      }
    }
  }
});

test("the salute begins and ends in the first position, and raises the sabre upright, the edge left, the basket right of the right eye (§3)", () => {
  for (const [name, left, right] of [["salute"], ["salute-audience", 5, 7]]) {
    const { steps } = timelineOf(name);
    for (const step of [steps[0], steps.at(-1)]) assert.equal(step.specA.pose, "firstPosition", name);
    const upright = take(steps[2].A);
    assert.ok(upright.blade[Y] > 0.98 && upright.edge[Z] > 0.9, "upright, the edge to the left");
    assert.ok(upright.hand[Z] < -10 && Math.abs(upright.hand[Y] - upright.J.hd[Y]) < 15, "the basket right of the right eye");
    for (const at of [1, 3]) assert.ok(Math.abs(take(steps[at].A).blade[Y]) < 0.05, "and level before it and after it");
    if (left === undefined) continue;
    assert.ok(take(steps[left].A).tip[Z] > 100 && take(steps[right].A).tip[Z] < -100, "to the left, and then to the right");
    assert.ok(take(steps[right].A).edge[Y] < 0.5 && steps[right].A.hand === -90, "the edge turned to the right for the right side");
  }
});

test("the foot movements go as far as the book says and leave the upper body as it is (§3)", () => {
  const FOOT = 28;
  const guard = resolvePose({ pose: "tierceGuard" });
  for (const name of ["steps", "lunges", "rushes"]) {
    for (const { A, label } of timelineOf(name).steps) for (const joint of ["lean", "turn", "arm", "fore", "blade", "yaw", "hand"]) assert.equal(A[joint], guard[joint], `${name}, ${label}: ${joint}`);
  }
  const standing = (name) => timelineOf(name).steps.filter((step) => step.A.footF === guard.footF && held(step) > 300).map(({ A }) => A.x);
  const by = (list) => list.slice(1).map((x, i) => x - list[i]);
  assert.deepEqual(by(standing("steps")), [FOOT, FOOT, -FOOT, -FOOT], "two steps forward and two back, each a foot-length");
  const lunges = timelineOf("lunges").steps.filter(({ label }) => /^In the lunge|position of the lunge/.test(label));
  assert.equal(lunges.length, 4);
  for (const { A } of lunges) {
    const J = skeleton({ ...A, x: 0 });
    between(A.footF - guard.footF, 1.5 * FOOT, 2.1 * FOOT, "about two feet");
    between(J.kF[X] - J.ankF[X], -5, 5, "the right shin is upright");
  }
  // In the lunge back the right foot stays where it is.
  const { steps } = timelineOf("lunges");
  const at = steps.findIndex(({ label }) => label.includes("Echappez"));
  assert.equal(steps[at + 1].A.x + steps[at + 1].A.footF, steps[at - 1].A.x + steps[at - 1].A.footF);
  // In the jump both feet are in the air, and the right one is down before the left.
  const jump = timelineOf("rushes").steps.filter(({ A }) => A.liftF || A.liftB).map(({ A }) => [A.liftF > 0, A.liftB > 0]);
  const air = jump.findIndex(([front, back]) => front && back);
  assert.ok(air >= 0);
  assert.deepEqual(jump[air + 1], [false, true], "the right foot touches the ground first");
});

test("each swing exercise starts in the high line and the third hand position, stops at the end of its first count, and ends as the book has it (§4)", () => {
  const down = ({ edge }) => edge[Y] < -0.85;
  const ENDS = {
    "head-straight": [(s) => s.blade[Y] > 0.98 && s.hand[Z] < -15 && Math.abs(s.hand[Y] - s.J.hd[Y]) < 12, down],
    // The fist over the left temple, and the arm so high that one sees out under it.
    "head-inside": [(s) => s.hand[Y] > s.J.hd[Y] + 8 && s.hand[Z] > 0 && s.edge[X] < -0.5, down],
    "head-outside": [(s) => s.edge[Y] > 0.75 && s.hand[Z] < -10 && s.J.el[Y] > s.J.sh[Y] + 8, down],
    "outer-face": [(s) => Math.abs(s.blade[Y]) < 0.05 && Math.abs(s.hand[Y] - s.J.el[Y]) < 8 && Math.abs(s.hand[Z]) < 10, ({ edge, tip, J }) => edge[Z] < -0.9 && edge[Y] > 0.1 && Math.abs(tip[Y] - J.sh[Y]) < 8],
    // At the height of the breastbone, under that of the face.
    side: [(s) => s.hand[Y] < s.J.sh[Y] - 10 && Math.abs(s.hand[Z]) < 10, ({ edge, tip, J }) => edge[Z] < -0.85 && edge[Y] > 0.1 && Math.abs(tip[Y] - J.hip[Y]) < 12],
    "inner-face": [(s) => s.hand[Z] < -15 && Math.abs(s.hand[Y] - s.J.hd[Y]) < 12 && s.J.el[Z] < s.J.sh[Z], ({ edge, tip, J }) => edge[Z] > 0.95 && tip[Y] > J.sh[Y]],
  };
  const right = (name, step, [ok]) => assert.ok(ok(take(step.A)), `${name}: ${step.label}`);
  const starts = (name, step) => {
    const stand = take(step.A);
    assert.ok(step.A.hand === 0 && Math.abs(stand.tip[Y] - stand.J.sh[Y]) < 4, `${name} starts in the high line, the edge down`);
  };
  for (const [name, [first, second]] of Object.entries(ENDS)) {
    const { steps } = timelineOf(`swing-${name}`);
    starts(name, steps[0]);
    const stops = steps.filter((step) => held(step) >= 850 && step !== steps[0]);
    assert.equal(stops.length, 3, `${name}: a stop after each count, and at the end of the exercise made in one`);
    assert.match(stops[0].label, /^First count: /);
    right(name, stops[0], [first]);
    right(name, stops[1], [second]);
    right(name, stops[2], [second]);
  }
  const { steps } = timelineOf("swing-chest-and-belly");
  starts("chest and belly", steps[0]);
  const ends = steps.filter(({ label }) => /: at the (chest|belly)$/.test(label)).map(({ A }) => take(A));
  assert.equal(ends.length, 2);
  assert.ok(ends[0].edge[Z] > 0.5 && ends[0].edge[Y] < -0.5, "the chest: left and down");
  assert.ok(ends[1].edge[Z] > 0.5 && ends[1].edge[Y] > 0.5, "the belly: left and up");
  assert.ok(ends[1].tip[Y] < ends[0].tip[Y] - 15, "and lower");
});

test("in the swings the feet stand still, and the body but for the bend of the waist that F and G ask for (§4)", () => {
  const stand = resolvePose({ pose: "highLine" });
  for (const { id, phrase } of ARLOW_MOVEMENTS.filter(({ group }) => group === "Swing exercises")) {
    const waist = /inner-face|chest/.test(id);
    for (const { A, label } of buildTimeline(phrase).steps) {
      for (const joint of ["x", "hipX", "hipY", "footF"]) assert.equal(A[joint], joint === "x" ? 90 : stand[joint], `${id}, ${label}: ${joint}`);
      if (!waist) assert.equal(A.lean, stand.lean, `${id}, ${label}: the body is still`);
    }
  }
});
