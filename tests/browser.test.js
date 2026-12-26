// The page in a real browser: headless Chrome or Chromium loads it from a
// local server, runs it, and hands back the DOM it ended up with.
//
// Skipped when no browser is found (set CHROME_BIN to point at one). CI sets
// REQUIRE_BROWSER=1, so there a missing browser fails instead.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { accessSync, constants, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

import { backupName } from "../site/js/backup.js";
import { BASE_BLADE, BASE_CAMERA, BASE_SECTIONS, BASE_X, BOOK_CAMERA, FIGURE_NOTE, basePhrase, basesOf, postureScene } from "../site/js/bases.js";
import { sectionNumber, sectionPlace } from "../site/js/book.js";
import { BOOKS, BOOK_IDS, partsOf } from "../site/js/books.js";
import { COMPARISONS, TOPICS } from "../site/js/compare.js";
import { DEFAULT_FRAME, floorPath, frameFrom, frameOf, handFrame, planFloorPath, planFrame } from "../site/js/figure.js";
import { HANDLES, jointsOf, placeOf, shareOf } from "../site/js/handles.js";
import { JOINTS, POSE_NAMES, POSES, PRESETS, SECTIONS } from "../site/js/library.js";
import { buildTimeline, parsePhrase, poseAt, resolvePose } from "../site/js/phrase.js";
import { POSTURE_JOINTS, numbersText } from "../site/js/postures.js";
import { recordNote } from "../site/js/record.js";
import { sceneSummary } from "../site/js/scenes.js";
import { siteHandler } from "../scripts/serve.js";

const run = promisify(execFile);
const BROWSERS = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"];
const DRIVER = readFileSync(new URL("./drive.html", import.meta.url));
// The scenes of each section's practice library. The page opens on live knowledge's, which are the first, and Book knowledge on
// Leszák's book of 1906. The long page goes through that one, and Arlow's and the lessons have pages of their own (driveBooks
// and driveLessons).
const [LIVE_SCENES, BOOK_SCENES, ARLOW_SCENES, LESSON_SCENES] = ["live", "leszak", "arlow", "lessons"].map((id) => PRESETS.filter(({ section }) => section === id));
const BOOK_SECTIONS = partsOf("leszak");
const { chapters: CHAPTERS } = BOOKS.leszak;

function findBrowser() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    for (const name of BROWSERS) {
      try {
        accessSync(join(dir, name), constants.X_OK);
        return join(dir, name);
      } catch {
        // Not here; keep looking.
      }
    }
  }
  return null;
}

// How much of its virtual clock the browser gives a page before it dumps the DOM (ms). The clock jumps over every wait, so the
// page costs the same real time however much there is, but one that does its work in the real time of a slow machine can
// spend a small budget on waiting before the work is done, and then the driver is cut off partway.
const VIRTUAL_TIME = 120_000;
// The clock stands still while a request is open. The driver opens this one while the browser reads a file, which the clock would
// not wait for, and closes it when it has what it waited for. One that is never closed is answered in the end (ms of real time),
// so that the driver is cut off and says so.
const HELD = "/held";
const HELD_AT_MOST = 30_000;

const browser = findBrowser();
const skip = !browser && process.env.REQUIRE_BROWSER !== "1" && "no Chrome or Chromium found; set CHROME_BIN to run it";

/**
 * Opens `path` in the browser, served with the site, and returns the DOM the
 * page ended with and every line it logged to the console.
 */
async function openInBrowser(path, flags = []) {
  assert.ok(browser, "REQUIRE_BROWSER=1, but no Chrome or Chromium was found; set CHROME_BIN");
  const site = siteHandler();
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    if (pathname === HELD) return void setTimeout(() => response.writeHead(204).end(), HELD_AT_MOST).unref();
    if (pathname !== "/drive.html") return site(request, response);
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(DRIVER);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const profile = await mkdtemp(join(tmpdir(), "moulinet-browser-"));
  try {
    const { stdout, stderr } = await run(
      browser,
      [
        "--headless",
        "--no-sandbox",
        "--disable-gpu",
        "--no-first-run",
        `--user-data-dir=${profile}`,
        "--enable-logging=stderr",
        `--virtual-time-budget=${VIRTUAL_TIME}`,
        ...flags,
        "--dump-dom",
        `http://127.0.0.1:${server.address().port}${path}`,
      ],
      { maxBuffer: 64 * 1024 * 1024, timeout: 90_000 },
    );
    // The page logs nothing, so any console line is a problem: an uncaught
    // error, a failed load, something the security policy refused. A browser
    // with no graphics card draws the 3D figures in software and says how slow
    // that is; those notes are the browser's, not the page's.
    const notes = /GL Driver Message|Automatic fallback to software WebGL/;
    return { dom: stdout, consoleLines: stderr.split("\n").filter((line) => line.includes(":CONSOLE") && !notes.test(line)) };
  } finally {
    server.close();
    await rm(profile, { recursive: true, force: true });
  }
}

let driven = null;

/**
 * Runs the driver page, once however many tests read it, and returns what it
 * saw, any error it hit, and what the browser logged to the console.
 */
function drive() {
  driven ??= openInBrowser("/drive.html").then(resultsOf);
  return driven;
}

/** What the driver saw, out of the DOM it left, with what the browser logged. */
function resultsOf({ dom, consoleLines }) {
  const json = dom.match(/<pre id="results">([^<]*)<\/pre>/)?.[1];
  assert.ok(json, "the driver did not finish");
  const results = JSON.parse(json.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&"));
  return { ...results, consoleLines };
}

const CONTROLS = ["#play-button", ".speed", "#timeline", "#steps", "#timecode", "[data-toggle=ghosts]", "[data-toggle=trail]", "[data-toggle=ink]", "[data-toggle=loop]", "[data-toggle=closeUp]", "#camera"];
const two = (n) => String(n).padStart(2, "0");
/** What the page prints under a picture of the book's. */
const figureCaption = ({ n, caption, page }) => `Fig. ${n}. ${caption} Book p. ${page}.`;

test("in a browser, the page opens on the practice library and builds its controls", { skip, timeout: 120_000 }, async () => {
  const { dom, consoleLines } = await openInBrowser("/");
  assert.deepEqual(consoleLines, []);
  const count = (pattern) => (dom.match(pattern) ?? []).length;
  assert.equal(count(/class="mode-button"/g), 3, "tabs");
  assert.match(dom, /<button[^>]*data-tab="live"[^>]*aria-pressed="true"[^>]*>Live knowledge</);
  assert.match(dom, /<button[^>]*data-mode="library"[^>]*aria-pressed="true"[^>]*>Practice library</);
  assert.equal(count(/class="scene-button"/g), LIVE_SCENES.length, "scenes in the library");
  assert.match(dom, /id="scene-title"[^>]*>Light cut on the blade, riposte to the top of the glove</);
  assert.equal(count(/class="step-button"/g), 8, "step buttons");
  assert.equal(count(/class="pose-button"/g), Object.keys(POSE_NAMES).length, "pose buttons");
  // A section's postures are listed when they are shown, not before.
  assert.equal(count(/class="base-button"/g), 0, "posture buttons");
  // The fencers are drawn in 3D on a canvas over the stage, with a stick figure for each to stand in where they cannot be.
  assert.match(dom, /<canvas id="stage-3d" class="stage__3d[^"]*" aria-hidden="true"/);
  assert.equal(count(/class="stick( fencer-b)?"/g), 2, "a stick figure for each fencer");
  assert.equal(count(/<input type="range" id="joint-/g), JOINTS.length, "joint sliders");
  // A posture's numbers have sliders of their own for every joint but where the fencer stands, in a panel that starts closed.
  assert.equal(count(/<input type="range" id="posture-joint-/g), JOINTS.length - 1, "sliders for a posture's numbers");
  assert.match(dom, /class="panel panel--posture hidden"/);
  // Nothing plays on its own: the page is at the first step, and Play is what it offers.
  assert.match(dom, /id="step-count"[^>]*>01 \/ 08</);
  assert.match(dom, /id="play-button"[^>]*aria-label="Play"/);
  // The panels of the other modes are there, and out of sight.
  assert.match(dom, /class="panel panel--poses hidden"/);
  assert.doesNotMatch(dom, /class="panel panel--library hidden"/);
  const paths = [...dom.matchAll(/<path\b[^>]*?\sd="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(paths.filter(Boolean).length > 10, `only ${paths.filter(Boolean).length} paths drawn`);
  assert.match(dom, /id="ground-a" class="ground" d="M/, "the marks on the floor round A's feet");
  for (const d of paths) assert.doesNotMatch(d, /NaN|Infinity|undefined/);
});

test("in a browser, working every control logs nothing and draws no broken path", { skip, timeout: 120_000 }, async () => {
  const { errors, seen, consoleLines } = await drive();
  assert.deepEqual(consoleLines, []);
  assert.deepEqual(errors, []);
  assert.equal(seen.badPaths, 0, "paths with NaN, Infinity or undefined");
});

// What a library card and the scene beside it say of where a scene comes from: the drills are live learning.
const LIVE = { source: "Live learning", sourceFact: "Live learning" };
// How the browser says the stage is turned: flipped across the page and not otherwise.
const MIRRORED = "matrix(-1, 0, 0, 1, 0, 0)";

test("in a browser, the page opens paused on the first scene, and nothing plays until Play is pressed", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  assert.deepEqual(seen.opening, { title: PRESETS[0].phrase.name, play: "Play", pauseHidden: true, playShown: true, count: "01 / 08", time: "0.00 / 30.34 s" });
});

test("in a browser, the stage is shown in a mirror in every mode, so the fencers are right-handed", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // The skeleton has the sabre in the left hand of both fencers; flipped across the page they hold it in the right, in the
  // library, the postures and the Creator alike.
  assert.deepEqual(seen.mirror, { library: MIRRORED, base: MIRRORED, creator: MIRRORED });
});

test("in a browser, the scenes and the Creator are seen from the other side of the piste, facing B, and the postures from the side they always were", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // The mirror alone puts A on the right. The camera goes round to the side B faces, which puts him back on the left, with his
  // back and his sword arm toward you and B's chest toward you. The floor is drawn for the camera it is seen from, so which
  // way round its ticks run says which side that is.
  assert.deepEqual(seen.floors, { library: floorPath(180), creator: floorPath(180), base: floorPath(25) });
});

test("in a browser, the camera can be turned all the way round, to the other side of the piste, and the stage goes round with it", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // The slider goes a half turn either way, and its ends are the same view. A scene starts on B's side, at 180, so a half
  // turn takes it round to the original side, at 360: A on the right with his chest toward you, as before, with the floor
  // and the box the stage looks at as they are for the camera at 0, and a quarter turn takes it end on, with the box
  // centred on the pivot.
  assert.deepEqual(seen.round.range, ["-180", "180"]);
  const box = frameOf(buildTimeline(PRESETS[0].phrase));
  const at = (angle, total) => ({ shown: `${angle}°`, floor: floorPath(total), view: frameFrom(box, total) });
  const looked = (got, want, what) => {
    assert.equal(got.shown, want.shown, `${what}: the slider`);
    assert.equal(got.floor, want.floor, `${what}: the floor`);
    const view = got.view.split(" ").map(Number);
    view.forEach((value, i) => assert.ok(Math.abs(value - want.view[i]) <= 0.1 + 1e-9, `${what}: the stage looks at ${got.view}, not ${want.view.join(" ")}`));
  };
  looked(seen.round[90], at(90, 270), "a quarter turn from B's side");
  looked(seen.round[180], at(180, 360), "a half turn: the original side");
  looked(seen.round[-180], at(-180, 0), "a half turn the other way: the same view");
  assert.equal(seen.round[180].floor, seen.round[-180].floor, "the ends of the slider are one view");
  assert.equal(seen.round[180].view, seen.round[-180].view);
});

test("in a browser, the practice library holds the drills from the classes and the Borsody school's, shows each one paused, and says what it is", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // The drills from the classes say what kind of learning they come from, on the card and beside the scene. Choosing one
  // does not play it.
  assert.deepEqual(seen.scenes, [
    { title: "Light cut on the blade, riposte to the top of the glove", pressed: "true", card: "Pair · 8 steps · 30.3 s", ...LIVE, play: "Play", count: "01 / 08", solo: false, camera: "0", time: "0.00 / 30.34 s", scrubbedTo: "08 / 08" },
    { title: "Light cut on the blade, riposte to the side of the glove", pressed: "true", card: "Pair · 17 steps · 33.2 s", ...LIVE, play: "Play", count: "01 / 17", solo: false, camera: "0", time: "0.00 / 33.21 s", scrubbedTo: "17 / 17" },
    { title: "Light cut on the blade, tierce, Hungarian cut under the glove", pressed: "true", card: "Pair · 17 steps · 33.2 s", ...LIVE, play: "Play", count: "01 / 17", solo: false, camera: "0", time: "0.00 / 33.23 s", scrubbedTo: "17 / 17" },
    { title: "Internal moulinet, the hand pushed forward to finish the cut on the head", pressed: "true", card: "Solo · 8 steps · 2.6 s", ...LIVE, play: "Play", count: "01 / 08", solo: true, camera: "145", time: "0.00 / 2.59 s", scrubbedTo: "08 / 08" },
    { title: "Palm turned in, level cut to the outside of the glove", pressed: "true", card: "Pair · 6 steps · 3.1 s", ...LIVE, play: "Play", count: "01 / 06", solo: false, camera: "0", time: "0.00 / 3.14 s", scrubbedTo: "06 / 06" },
    { title: "Palm turned in, cut to the glove, arm drawn back, cut again", pressed: "true", card: "Pair · 10 steps · 4.8 s", ...LIVE, play: "Play", count: "01 / 10", solo: false, camera: "0", time: "0.00 / 4.76 s", scrubbedTo: "10 / 10" },
    { title: "Palm turned in, two cuts to the glove, step back to quinte, circular cut to the arm", pressed: "true", card: "Pair · 20 steps · 7.1 s", ...LIVE, play: "Play", count: "01 / 20", solo: false, camera: "0", time: "0.00 / 7.14 s", scrubbedTo: "20 / 20" },
    { title: "Cut to the head in five steps", pressed: "true", card: "Pair · 6 steps · 5.6 s", ...LIVE, play: "Play", count: "01 / 06", solo: false, camera: "0", time: "0.00 / 5.56 s", scrubbedTo: "06 / 06" },
    { title: "Cut to the glove in five steps", pressed: "true", card: "Pair · 6 steps · 5.6 s", ...LIVE, play: "Play", count: "01 / 06", solo: false, camera: "40", time: "0.00 / 5.56 s", scrubbedTo: "06 / 06" },
    { title: "Cut to the outside of the glove, as the palm turns", pressed: "true", card: "Pair · 9 steps · 6.7 s", ...LIVE, play: "Play", count: "01 / 09", solo: false, camera: "150", time: "0.00 / 6.66 s", scrubbedTo: "09 / 09" },
  ]);
  // A built-in scene says which class it was learned in, has no link to give, and cannot be deleted.
  assert.deepEqual(seen.builtIn, {
    title: "Light cut on the blade, riposte to the side of the glove",
    kind: "Built in",
    source: "Live learning",
    sourceNone: false,
    event: "Warsaw advanced sabre, 15 Nov 2026",
    eventNone: false,
    reference: "No link yet",
    links: 0,
    note: PRESETS[1].phrase.note,
    edit: "Edit a copy in the Creator",
    deleteHidden: true,
    savedEmpty: true,
  });
  assert.deepEqual(seen.libraryShows, { chosen: ["library"], panels: ["library", "stage", "detail", "notes"], controls: CONTROLS });

  assert.deepEqual(seen.stepped, {
    count: "03 / 08",
    label: "B lowers the hand",
    play: "Play",
    announced: "Step 3 of 8: B lowers the hand",
    // B has just moved his hand and has all four ghosts, a body and a blade each; A holds the guard and has none.
    ghosts: { A: 0, B: 8 },
  });
  // (The notes on the figure in the base postures start on, and are not one of the four; nor is the close-up of the hand, which
  // starts off; the Creator's dots to drag start on, and are not either.)
  assert.deepEqual(seen.toggledOff, { pressed: ["false", "false", "false", "false", "true", "false", "true", "true", "false"], ghostsHidden: true, trailsHidden: true, inkFilter: null });
  assert.equal(seen.inkFilter, "url(#ink-texture)");
  assert.deepEqual(seen.camera, { shown: "-40°", floorTurned: true });
  assert.deepEqual(seen.speed, ["true", "false", "false"]);
  assert.equal(seen.playing, "Pause");
  assert.equal(seen.paused, "Play");
});

test("in a browser, a scene is looked at with its whole blades in view, and the postures with most of the blade", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // Worked out in the browser as in Node, to the tenth it is rounded to.
  const lookedAt = (actual, expected, what) => {
    const got = actual.split(" ").map(Number);
    assert.equal(got.length, 4, `${what}: ${actual}`);
    got.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) <= 0.1 + 1e-9, `${what}: the stage looks at ${actual}, not ${expected.join(" ")}`));
  };
  // The box is worked out for the camera at 0 and goes round with it. The scenes start on the other side of the piste, facing
  // B, at 180 from the angle each one gives, so their box is across the page; the postures start at 0 and are turned a little,
  // as they always were.
  assert.equal(seen.sceneViews.length, LIVE_SCENES.length);
  LIVE_SCENES.forEach(({ phrase }, i) => lookedAt(seen.sceneViews[i], frameFrom(frameOf(buildTimeline(phrase)), phrase.camera + 180), phrase.name));
  assert.equal(seen.bookScenes.length, BOOK_SCENES.length);
  BOOK_SCENES.forEach(({ phrase }, i) => lookedAt(seen.bookScenes[i].view, frameFrom(frameOf(buildTimeline(phrase)), phrase.camera + 180), phrase.name));
  lookedAt(seen.baseView, frameFrom(frameOf(buildTimeline(basePhrase("live")), BASE_BLADE), BASE_CAMERA), "the postures");
  lookedAt(seen.creatorView, frameFrom(DEFAULT_FRAME, 180), "the Creator");

  // The close-up looks at A's sword hand from outside the arm, round on the other side of the piste, wherever the hand
  // is and however the camera is turned; turned off, the stage looks at the scene again.
  const posture = (i) => buildTimeline(basePhrase("live")).steps[i].A;
  assert.equal(seen.closeUp.pressed, "true");
  assert.equal(seen.closeUp.floorTurned, true, "the piste turns round with the camera");
  lookedAt(seen.closeUp.guard, handFrame(posture(0), 1, 25 + 180), "the hand in guard");
  lookedAt(seen.closeUp.parry5, handFrame(posture(11), 1, 25 + 180), "the hand in parry 5");
  lookedAt(seen.closeUp.turned, handFrame(posture(11), 1, -20 + 180), "the hand with the camera turned");
  // A scene opens with the camera it was seen from, side on for this one.
  lookedAt(seen.closeUp.library.view, handFrame(resolvePose(PRESETS[0].phrase.steps[0].A), 1, PRESETS[0].phrase.camera + 180), "the hand in a scene");
  assert.equal(seen.closeUp.library.pressed, "true", "it stays on from mode to mode");
  lookedAt(seen.closeUp.off.view, frameFrom(frameOf(buildTimeline(PRESETS[0].phrase)), 180), "the scene again");
  assert.equal(seen.closeUp.off.pressed, "false");
});

/**
 * What the page says of each posture of a section, as the driver saw it: the postures are numbered within their
 * section, and the book's section has a panel of the book's photographs beside the stage, which live knowledge does not.
 */
const described = (bases, inBook) =>
  bases.map((base, i) => ({
    name: POSE_NAMES[base.pose],
    group: base.group,
    key: base.pose,
    text: base.text,
    points: base.points,
    label: POSE_NAMES[base.pose],
    count: `${two(i + 1)} / ${two(bases.length)}`,
    pressed: 1,
    pressedIs: i,
    figuresPanel: inBook
      ? {
          figures: (base.figures ?? []).map(({ n, dir, file, caption, page, width, height }) => ({
            src: `${dir}${file}`,
            alt: `Photograph from the book: ${caption}`,
            width: String(width),
            height: String(height),
            caption: figureCaption({ n, caption, page }),
          })),
          note: base.figures?.length ? FIGURE_NOTE : null,
          empty: base.figures?.length ? null : "The book has no photograph of this posture.",
        }
      : null,
  }));

test("in a browser, the base postures of live knowledge show one fencer, not a pair, and describe each posture", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  const live = basesOf("live");
  assert.deepEqual(seen.baseShows, { chosen: ["base"], panels: ["bases", "stage", "detail", "notes"], controls: ["[data-toggle=ink]", "[data-toggle=closeUp]", "#camera"] });
  assert.deepEqual(seen.baseStage, {
    label: "Guard (tierce)",
    count: `01 / ${two(live.length)}`,
    solo: true,
    stickA: "inline",
    stickB: "none",
    groundB: "none",
    legend: "none",
    ghostsHidden: true,
    trailsHidden: true,
    ghostToggle: "true",
    camera: String(BASE_CAMERA),
    prev: "Previous posture",
    next: "Next posture",
  });
  assert.deepEqual(seen.postures, described(live));
  assert.deepEqual(seen.groups, BASE_SECTIONS.live.groups);
  assert.deepEqual(seen.liveBase, { tabs: ["live"], switchShown: true, intro: BASE_SECTIONS.live.intro, noteShown: false, listed: live.length });
  assert.deepEqual(seen.arrows, {
    atStart: `01 / ${two(live.length)}`,
    third: "Advance, land",
    announced: `Posture 3 of ${live.length}: Advance, land`,
    atEnd: `${two(live.length)} / ${two(live.length)}`,
    cameraTurned: true,
    inkOff: null,
  });
  assert.deepEqual(seen.baseKept, { count: `05 / ${two(live.length)}`, label: "Blade up" });
});

/** What the page says of a scene of a book, as the driver saw it. */
const sceneShown = ({ id, section, phrase }) => ({
  title: phrase.name,
  card: sceneSummary(phrase),
  source: "Book",
  event: phrase.event,
  note: phrase.note,
  play: "Play",
  count: `01 / ${two(phrase.steps.length)}`,
  figures: (BOOKS[section].sceneFigures[id] ?? []).map(figureCaption),
});
/** The names of a section's scenes as its list has them, each kind under its heading. */
const headed = (scenes) => scenes.flatMap(({ group, phrase }, i) => (group === scenes[i - 1]?.group ? [phrase.name] : [`# ${group}`, phrase.name]));

test("in a browser, book knowledge opens on the pair exercises made from the book, each saying where in the book it is, and has no saved scenes", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  assert.deepEqual(seen.bookLibrary, {
    chosen: ["library"],
    // The book has no photographs of the first scene, so there is no panel for them.
    panels: ["library", "stage", "detail", "notes"],
    controls: CONTROLS,
    tabs: ["book"],
    switchShown: true,
    title: BOOK_SCENES[0].phrase.name,
    saved: 0,
    savedSays: "The scenes you save are in the practice library of Live knowledge.",
  });
  assert.deepEqual(
    seen.bookScenes.map(({ view, ...scene }) => scene),
    BOOK_SCENES.map(sceneShown),
  );
  // Each kind has its heading in the list, over the first of its scenes; in live knowledge the drills from the classes have none, and the
  // Borsody school's come after them under its own.
  assert.deepEqual(seen.bookList, headed(BOOK_SCENES));
  assert.deepEqual(seen.liveList, headed(LIVE_SCENES));
  assert.deepEqual(seen.liveList.slice(-4), ["# Borsody school", "Cut to the head in five steps", "Cut to the glove in five steps", "Cut to the outside of the glove, as the palm turns"]);
  // What is said under the photographs is about the ones there: one fencer's swings, or a master and a pupil.
  assert.match(seen.figureNotes.solo, /^As printed in the book\. Each photograph is the first movement of its swing/);
  assert.match(seen.figureNotes.pair, /master/);
});

test("in a browser, the book's postures are behind its switch, with the book's photographs, and each tab keeps its place", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  const book = basesOf("leszak");
  const live = basesOf("live");
  // The postures are one side of the switch, and the exercises the other.
  assert.deepEqual(seen.bookShows, {
    chosen: ["base"],
    panels: ["bases", "stage", "detail", "figures", "notes"],
    controls: ["[data-toggle=ink]", "[data-toggle=closeUp]", "#camera"],
    tabs: ["book"],
    switchShown: true,
  });
  assert.deepEqual(seen.bookStage, {
    label: POSE_NAMES[book[0].pose],
    count: `01 / ${two(book.length)}`,
    intro: BASE_SECTIONS.leszak.intro,
    note: BASE_SECTIONS.leszak.note,
    noteShown: true,
    // Seen from where the book's photographs were taken, nearly in front of the fencer.
    camera: String(BOOK_CAMERA),
  });
  assert.deepEqual(seen.bookPostures, described(book, true));
  // Each posture's photographs load at the size the page says: the twelve of them are the book's figures, and At ease has none.
  assert.deepEqual(
    seen.figuresLoaded,
    book.map((base) => (base.figures ?? []).map(() => true)),
  );
  assert.equal(seen.figuresLoaded.flat().length, 12);
  // In the chapters, all twenty-three load, each in its own part.
  assert.deepEqual(
    seen.chapterFiguresLoaded,
    BOOK_SECTIONS.map(({ figures = [] }) => figures.map(() => true)),
  );
  assert.equal(seen.chapterFiguresLoaded.flat().length, 23);
  assert.deepEqual(seen.bookGroups, BASE_SECTIONS.leszak.groups);
  assert.deepEqual(seen.bookArrows, { atStart: `01 / ${two(book.length)}`, atEnd: `${two(book.length)} / ${two(book.length)}` });
  // The Creator is a tab of its own: no switch, and its tab takes the focus from the posture button it hid.
  assert.deepEqual(seen.bookToCreator, { tabs: ["creator"], switchShown: false, chosen: ["creator"], focus: "creator" });
  // Each section is as it was left: the book on its fourth posture, live knowledge on its fifth, with its switch.
  assert.deepEqual(seen.bookKept, { count: `04 / ${two(book.length)}`, label: POSE_NAMES[book[3].pose], tabs: ["book"] });
  assert.deepEqual(seen.liveKept, { count: `05 / ${two(live.length)}`, label: "Blade up", tabs: ["live"], switchShown: true, chosen: ["base"] });
  // The switch brings live knowledge's scenes back, all of them and only its own.
  assert.deepEqual(seen.liveLibrary, { tabs: ["live"], cards: LIVE_SCENES.length, chosen: ["library"] });
  // And each section goes back to the scene it had on stage: the book to its third, live knowledge to its second.
  assert.deepEqual(seen.bookLibraryKept, { tabs: ["book"], chosen: ["library"], title: BOOK_SCENES[2].phrase.name });
  assert.deepEqual(seen.liveLibraryKept, { tabs: ["live"], chosen: ["library"], title: LIVE_SCENES[1].phrase.name });
});

/** What a motion in the chapters says it is: a posture's name, or a scene's. */
const motionTitle = ({ pose, scene }) => (pose ? POSE_NAMES[pose] : PRESETS.find(({ id }) => id === scene).phrase.name);
/** What a motion shows as it is opened: the names to pick by, if it has more than one thing to show, and the first of them. */
const motionShown = (targets) => {
  const picks = targets.length > 1 ? targets.map(({ pose, name }) => name ?? POSE_NAMES[pose]) : [];
  return { picks, pressed: picks.slice(0, 1), title: motionTitle(targets[0]), plays: !targets[0].pose };
};
/** What the page says of a part of a book that is open to read, as the driver saw it. */
const partShown = (section) => ({
  place: sectionPlace(section),
  title: section.title,
  pressed: [section.title],
  hungarian: section.hungarian,
  blocks: section.body.filter((block) => !block.motions).length,
  tables: section.body.filter(({ table }) => table).length,
  commands: section.body.flatMap(({ commands }) => commands ?? []).length,
  figures: (section.figures ?? []).map(figureCaption),
  alts: (section.figures ?? []).map(({ kind, caption }) => `${kind} from the book: ${caption}`),
  motions: section.body.filter((block) => block.motions).map(({ motions }) => motionShown(motions)),
  fits: true,
});

test("in a browser, the book can be read section by section, with its pictures and its motions beside the words, which open on the stage", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  const { parts, ...chapters } = seen.chapters;
  const first = BOOK_SECTIONS[0];
  assert.deepEqual(chapters, {
    chosen: ["read"],
    panels: ["chapters", "reading"],
    controls: [],
    tabs: ["book"],
    at: { place: "Book pp. VII–VIII", title: first.title, pressed: [first.title] },
    beside: [`Next: ${BOOK_SECTIONS[1].title}`],
    skipTo: "#read-panel",
    groups: CHAPTERS.map(({ title }) => title),
    atEnd: [`Previous: ${BOOK_SECTIONS.at(-2).title}`],
  });
  assert.deepEqual(parts, BOOK_SECTIONS.map(partShown));
  const last = BOOK_SECTIONS.at(-2);
  assert.deepEqual(seen.chapterTurned, { place: sectionPlace(last), title: last.title, pressed: [last.title], focus: "read-title", announced: last.title });
  assert.deepEqual(seen.chapterToPosture, { chosen: ["base"], name: "Tierce", announced: "Tierce", skipTo: "#stage-panel" });
  // The scene opens paused, though one was playing when the book was opened.
  assert.deepEqual(seen.chapterToScene, { kept: "The fencing stance", chosen: ["library"], title: "Direct cuts at the quarte invitation", play: "Play" });
  assert.equal(seen.liveHasNoChapters, true);
  assert.deepEqual(seen.chaptersKept, { chosen: ["read"], title: "Cuts, and the direct cut" });
});

test("in a browser, the Creator edits a copy of a scene the way the page always has", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  assert.deepEqual(seen.copied, {
    showing: { chosen: ["creator"], panels: ["stage", "scene", "phrase", "step", "adjust", "poses"], controls: CONTROLS },
    name: "Light cut on the blade, riposte to the top of the glove",
    note: "Recorded in the Creator,",
    // The copy keeps where the drill comes from.
    source: "Live learning",
    event: "Warsaw advanced sabre, 15 Nov 2026",
    save: "Save to library",
    copyHidden: true,
    status: "Applied: 8 steps, 30.34 s",
    count: "01 / 08",
    asked: 0,
    // The button that was pressed went away with the mode; focus went to the mode's button.
    focus: "creator",
  });
  // The third step of the drill, with fencer B given a pose of the library: A's part of it is as the drill has it.
  const third = `    {"label":"B lowers the hand","ms":5000,"hold":2000,"A":{"pose":"guard","x":0,"adj":{"yaw":1,"blade":81}},`;
  assert.deepEqual(seen.posed, {
    line: `${third}"B":{"pose":"parry3","x":310}},`,
    pressed: ["Parry 3parry3"],
    editing: "Step 3: B lowers the hand. Fencer B.",
  });
  assert.deepEqual(seen.adjusted, {
    line: `${third}"B":{"pose":"parry3","x":200,"adj":{"blade":100}}},`,
    said: "100°",
  });
  // One joint at a time. Parry 3 gives the blade 92° and the hips 78 cm. A joint that has been moved says so and offers to go
  // back, and says to what; one that has not keeps the place of its button, but does not show it; the position has no pose to
  // go back to, so no button.
  const idle = (said, title, label) => ({ said, adjusted: false, reset: { shown: false, title, label } });
  const moved = (said, title, label) => ({ said, adjusted: true, reset: { shown: true, title, label } });
  const blade = (said, was) => (was ? moved : idle)(said, "Back to the pose: 92°", "Reset blade angle to the pose");
  const hips = (said, was) => (was ? moved : idle)(said, "Back to the pose: 78 cm", "Reset hip height to the pose");
  assert.deepEqual(seen.joints.moved, {
    blade: blade("100°", true),
    hipY: hips("70 cm", true),
    lean: idle("-3°", "Back to the pose: -3°", "Reset torso lean to the pose"),
    x: { said: "200 cm", adjusted: false, reset: null },
  });
  // Putting one back leaves the other where it was, and the focus on the slider it belonged to.
  assert.deepEqual(seen.joints.putBack, {
    line: `${third}"B":{"pose":"parry3","x":200,"adj":{"hipY":70}}},`,
    blade: blade("92°", false),
    hipY: hips("70 cm", true),
    slider: "92",
    focus: "joint-blade",
  });
  assert.deepEqual(seen.joints.allBack, { line: `${third}"B":{"pose":"parry3","x":200}},`, hipY: hips("78 cm", false) }, "the last one takes the adjustments with it");
  assert.equal(seen.reset, `${third}"B":{"pose":"parry3","x":200}},`);
  assert.deepEqual(seen.joints.resetAll, { blade: blade("92°", false), hipY: hips("78 cm", false) }, "resetting the step puts back what is left");

  assert.match(seen.broken.status, /^Not applied: /);
  assert.equal(seen.broken.isError, true);
  assert.equal(seen.broken.kept, '{"steps": [', "the text stays as typed");
  assert.equal(seen.broken.count, "03 / 08", "the last good phrase stays on stage");
  assert.deepEqual(seen.unknown, {
    status: "Applied. Unknown pose flunge shown as guard",
    isWarning: true,
    count: "02 / 02",
    camera: "180",
    labels: ["01Feint", "02<b>Cut</b>"],
    markup: 0,
  });
  assert.deepEqual(seen.solo, { solo: true, canEditB: false, editing: "Step 1: Alone. Fencer A.", status: "Applied: 1 step, 0.00 s", soloBox: true });
});

test("in a browser, the Creator makes a new scene, and asks before it throws one away", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // The scene on show had changes, so "New scene" asked; no kept it, yes replaced it.
  assert.deepEqual(seen.keptOnNo, { name: "", text: '{"solo": true, "', asked: 1 });
  assert.deepEqual(seen.fresh, {
    asked: 2,
    status: "Applied: 1 step, 0.60 s",
    name: "",
    text: '{  "camera": 0,  "steps": [    {"label":"En garde","hold":600,"A":{"pose":"guard","x":0},"B":{"pose":"guard","x":310}}  ]}',
    save: "Save to library",
    copyHidden: true,
    count: "01 / 01",
    solo: false,
    soloBox: false,
  });
  assert.deepEqual(seen.freshAgain, { asked: 2 }, "a scene nobody has changed is replaced without asking");

  // The scene's words go into the data in their own order, whatever order they were typed in.
  assert.deepEqual(seen.words.head, [
    "{",
    '  "name": "Lunge to the head",',
    '  "event": "Club night, October",',
    '  "reference": "https://example.com/watch?v=abc",',
    '  "note": "Arm first.",',
    '  "camera": 0,',
    '  "steps": [',
  ]);
  assert.deepEqual(seen.nameBlanked, { line: '  "event": "Club night, October",', field: "" }, "spaces alone are no name");
  assert.deepEqual(seen.typed, { name: "From the data", event: "", note: "Typed here" }, "typing into the data fills in the fields");

  // What cannot be saved says why, puts the cursor where it is wanted, and saves nothing.
  assert.deepEqual(seen.noName, { status: "Give the scene a name first.", isError: true, focus: "meta-name", saved: 0 });
  assert.deepEqual(seen.badLink, { hint: "That is not a web address: it has to start with http:// or https://.", hintIsError: true });
  assert.deepEqual(seen.badLinkSave, { status: "The reference link has to be a web address, starting with http:// or https://.", focus: "meta-reference", saved: 0 });
  assert.deepEqual(seen.goodLink, { hint: "" });
  assert.deepEqual(seen.brokenSave, { status: "Fix the phrase data first: it is not applied yet.", saved: 0 });

  assert.deepEqual(seen.firstStep, { moveOff: true, hint: "The first step is where the scene starts, so it has no move time.", removeOff: true, placeholder: "Step 1", label: "En garde", hold: "" });
  assert.deepEqual(seen.added, {
    count: "02 / 02",
    line: '    {"ms":300,"hold":200,"A":{"pose":"guard","x":0},"B":{"pose":"guard","x":245}}',
    label: "",
    placeholder: "Step 2",
    moveOff: false,
    move: "300",
    hold: "200",
    hint: "",
    removeOff: false,
    paused: "Play",
  });
  assert.deepEqual(seen.timed, {
    line: '    {"label":"Lunge","ms":150,"hold":400,"ease":"snap","A":{"pose":"lungeHead","x":0},"B":{"pose":"guard","x":245}}',
    button: "02Lunge",
    ease: "snap",
    status: "Applied: 2 steps, 0.55 s",
  });
  assert.deepEqual(seen.negative, { field: "150", line: seen.timed.line }, "a time that is not one changes nothing, and the field goes back");
  assert.deepEqual(seen.cleared, { line: '    {"A":{"pose":"lungeHead","x":0},"B":{"pose":"guard","x":245}}', label: "", button: "02Step 2" });
  assert.deepEqual(seen.between, { labels: ["01En garde", "02Between", "03Lunge"], count: "02 / 03" });
  assert.deepEqual(seen.noHold, { hint: "" }, "the step after it jumps, so there is nothing to run on into");
  assert.deepEqual(seen.passedThrough, {
    hint: "With no time to stay on it, the move runs on through this step into the next without stopping.",
    line: '    {"label":"Between","ms":300,"A":{"pose":"guard","x":0},"B":{"pose":"guard","x":245}},',
  });
  assert.deepEqual(seen.removed, { labels: ["01En garde", "02Lunge"], count: "02 / 02", editing: "Step 2: Lunge. Fencer A." });
  assert.deepEqual(seen.alone, { line: '  "solo": true,', solo: true, stickB: "none", canEditB: false });
  assert.deepEqual(seen.together, { line: false, solo: false, stickB: "inline" });
});

test("in a browser, scenes are saved on this device, listed in the library with their link, and deleted", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  assert.deepEqual(seen.saved, {
    status: "Saved to the practice library on this device.",
    save: "Save changes",
    copyHidden: false,
    count: 1,
    // Kept with the camera angle it was seen from.
    phrase: {
      name: "Lunge to the head",
      event: "Club night, October",
      reference: "https://example.com/watch?v=abc",
      note: "Arm first.",
      steps: [
        { label: "En garde", hold: 600, A: { pose: "guard", x: 0 }, B: { pose: "guard", x: 245 } },
        { label: "Lunge", ms: 150, A: { pose: "lungeHead", x: 0 } },
      ],
      camera: 33,
    },
    text: ["{", '  "name": "Lunge to the head",', '  "event": "Club night, October",', '  "reference": "https://example.com/watch?v=abc",', '  "note": "Arm first.",', '  "camera": 33,', '  "steps": ['],
  });
  assert.deepEqual(seen.editedAfter, { status: "" }, "a change takes back the news that it was saved");
  assert.deepEqual(seen.copy, { count: 2, names: ["Lunge to the head", "Lunge to the head"], notes: ["Arm first, then legs.", "Arm first."], ids: 2 });
  assert.deepEqual(seen.again, { count: 2 }, "saving a scene again changes it, and does not add one");
  assert.deepEqual(seen.full, { status: "This browser would not keep the scene, so it was not saved.", isError: true, count: 2 });
  assert.deepEqual(seen.kept, { event: "Kept while away", count: "02 / 02", showing: ["stage", "scene", "phrase", "step", "adjust", "poses"] }, "the Creator is as it was left");

  const card = "Lunge to the headPair · 2 steps · 0.8 sClub night, October";
  assert.deepEqual(seen.listed, { saved: [card, card], builtIn: LIVE_SCENES.length, emptyHidden: true, pressed: 1 });
  assert.deepEqual(seen.savedDetail, {
    title: "Lunge to the head",
    kind: "Saved on this device",
    event: "Club night, October",
    eventNone: false,
    note: "Arm first, then legs.",
    linkText: "https://example.com/watch?v=abc",
    href: "https://example.com/watch?v=abc",
    target: "_blank",
    rel: "noopener noreferrer",
    said: " (opens in a new tab)",
    edit: "Edit in the Creator",
    deleteHidden: false,
    count: "01 / 02",
    camera: "33",
    // The first saved card comes after the built-in scenes.
    saved: LIVE_SCENES.length,
  });

  // What is stored is not to be trusted: the link that is a script is no link, and markup is only words.
  assert.deepEqual(seen.hostile, {
    cards: 3,
    title: "<b>Evil</b>",
    links: 0,
    reference: "Not shown: it is not a web address.",
    referenceNone: true,
    event: "<img src=x onerror=alert(1)>",
    markup: 0,
  });

  // The Creator still had a change when the first was opened, so that one asked.
  assert.deepEqual(seen.editSaved, { asked: 1, name: "Lunge to the head", save: "Save changes", copyHidden: false, showing: ["creator"] });
  assert.deepEqual(seen.declined, { asked: 2, mode: ["library"], note: "Changed in the Creator", title: "Lunge to the head" });
  assert.deepEqual(seen.accepted, { asked: 3, mode: ["creator"], name: "Lunge to the head", note: "Arm first." });
  // Three scenes, and the one with no steps, which the page cannot show and so keeps as it was.
  assert.deepEqual(seen.overwrote, { count: 4, status: "Saved to the practice library on this device." });
  // Closing the page asks only while the scene has changes that are not saved.
  assert.deepEqual(seen.leaving, { saved: false, unsaved: true, backToSaved: false });
  assert.deepEqual(seen.cleanEdit, { asked: 0, mode: ["creator"] });

  assert.deepEqual(seen.deleteDeclined, { cards: 3, asked: 'Delete "<b>Evil</b>" from this device?' });
  assert.deepEqual(seen.deleted, { cards: 2, stored: 3, title: PRESETS[0].phrase.name, focus: "library" });
  assert.deepEqual(seen.allDeleted, { cards: 0, stored: 1, emptyShown: true, builtIn: LIVE_SCENES.length }, "all that is left is the entry it cannot show");
  assert.deepEqual(seen.elsewhere, { cards: 0, title: PRESETS[0].phrase.name }, "a scene deleted in another tab leaves this one's list");
  const replace = "The scene in the Creator has changes that are not saved. Replace it?";
  assert.deepEqual(seen.asked, [replace, replace, replace, replace, replace, 'Delete "<b>Evil</b>" from this device?', 'Delete "<b>Evil</b>" from this device?', 'Delete "Lunge to the head" from this device?', 'Delete "Lunge to the head" from this device?']);
});

test("in a browser, text that is not a phrase yet keeps the fields still, and what was typed is not lost", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // The controls that edit a scene: twelve fields and buttons for the scene and its step, a slider for each joint, a Reset
  // for each joint but the position, and a button for each pose.
  const EDITORS = 13 + JOINTS.length + (JOINTS.length - 1) + Object.keys(POSE_NAMES).length;
  // A new scene: every control that edits it is on, but for the move time of its first step and removing its only one.
  assert.deepEqual(seen.fieldsOn, { total: EDITORS, off: 2 });
  assert.match(seen.onHold.status, /^Not applied: .+\. The fields are on hold until it is\.$/);
  assert.deepEqual({ ...seen.onHold, status: "" }, {
    total: EDITORS,
    off: EDITORS,
    status: "",
    note: "On hold: the phrase data is not applied yet.",
    noteIsWarning: true,
    focus: "phrase-text",
  }, "all of them are off, and the one that had the focus gave it to the text");
  assert.deepEqual({ ...seen.keptOnHold, status: "" }, { text: '{"name": "Mine", "steps": [', name: "Kept name", count: "01 / 01", same: true, status: "" }, "a change that gets through anyway is dropped");
  assert.match(seen.keptOnHold.status, /^Not applied: /);
  assert.deepEqual(seen.holdSave, { status: "Fix the phrase data first: it is not applied yet.", saved: 0 });
  assert.deepEqual(seen.resumed, { total: EDITORS, off: 0, status: "Applied: 2 steps, 0.00 s", note: "", name: "Mine", steps: 2 }, "once it is a phrase they are on again, showing it");
  assert.deepEqual(seen.resumedEdit, { name: '  "name": "Mine, renamed",', text: ["{", '  "name": "Mine, renamed",', '  "steps": ['] });
});

test("in a browser, text longer than a field allows is not saved, and longer text already saved is shown cut short", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  const refused = (status, focus) => ({ status, isError: true, focus, added: 0 });
  assert.deepEqual(seen.longName, refused("The name can be up to 100 characters, and this one has 101.", "meta-name"));
  assert.deepEqual(seen.longSource, refused("The source can be up to 40 characters, and this one has 41.", "meta-source"));
  assert.deepEqual(seen.longEvent, refused("The event can be up to 160 characters, and this one has 161.", "meta-event"));
  assert.deepEqual(seen.longNote, refused("The note can be up to 1000 characters, and this one has 1001.", "meta-note"));
  assert.deepEqual(seen.longLink, refused("The reference link can be up to 2000 characters, and this one has 2010.", "meta-reference"));
  assert.deepEqual(seen.longLabel, refused("The label of step 2 can be up to 100 characters, and this one has 101.", "step-name"));
  // As long as each may be is saved.
  assert.deepEqual({ status: seen.longest.status, isError: seen.longest.isError, added: seen.longest.added }, { status: "Saved to the practice library on this device.", isError: false, added: 1 });
  // Thirty thousand characters of each, written into storage behind the page's back.
  assert.deepEqual(seen.huge, { card: 100, cardSource: 40, cardEvent: 160, title: 100, titleEnd: "…", source: 40, event: 160, note: 1000, stage: 100, stepButton: 102, other: "02Two" });
});

test("in a browser, scenes saved by a newer version of the page are left alone", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  assert.deepEqual(seen.newer, {
    cards: 0,
    status: "The scenes on this device were saved by a newer version of this page, so this one leaves them alone. Reload the page to update it.",
    isError: true,
    untouched: true,
  });
});

test("in a browser, two tabs never write over each other's scenes", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  // Another tab changed the scene while this one had it open: this one's is kept beside it.
  assert.deepEqual(seen.conflict, {
    status: "The saved scene was changed in another tab, so this is saved as a new scene beside it, and theirs is kept.",
    names: ["Shared, renamed", "Shared"],
    notes: ["v1", "v2"],
    save: "Save changes",
  });
  assert.deepEqual(seen.afterConflict, { notes: ["v3", "v2"], status: "Saved to the practice library on this device." }, "saved again, it changes its own copy and not theirs");
  // Deleted there: a new scene from here on.
  assert.deepEqual(seen.deletedElsewhere, {
    save: "Save to library",
    copyHidden: true,
    status: "The saved scene was deleted in another tab, so saving now keeps this as a new scene.",
  });
  assert.deepEqual(seen.deletedThenSaved, { count: 1, status: "Saved to the practice library on this device.", save: "Save changes" });
  assert.deepEqual(seen.deletedUnseen, { count: 1, status: "The saved scene was deleted in another tab, so this is saved as a new scene.", idChanged: true }, "even when this tab was not told");
  // On stage in the library.
  assert.deepEqual(seen.unchangedElsewhere, { count: "02 / 02", cards: 2 }, "a scene that did not change stays on its step");
  assert.deepEqual(seen.changedElsewhere, { count: "01 / 03", title: "Live, changed", steps: 3, label: "One" }, "one that did is loaded again");
});

test("in a browser, the camera angle is a change that is not saved, and removing a step leaves the focus on the step", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  assert.deepEqual(seen.cameraUnsaved, { opened: false, turned: true, declined: { asked: 1, name: "Camera" }, backAgain: false });
  assert.deepEqual(seen.cameraSaved, { camera: 10, unsaved: false }, "the new angle is the one that is kept");
  assert.deepEqual(seen.removeFocus, { count: "01 / 01", removeOff: true, focus: "step-name" });
});

// ---------- The numbers of a posture ----------

const GUARD = POSE_NAMES.guard;
const STORED = (postures) => ({ version: 1, postures });
// What the row of a slider says: its value, whether it has been moved, and so has a Reset to press, what Reset goes back to,
// and where the slider is.
const said = (value, slider, { moved = false, back = value } = {}) => ({ value, moved, idle: !moved, hint: `Back to: ${back}`, slider });
// What the note under the stage says in the library and the Creator, of one posture and of two.
const NOTE_ONE = "Your own version of Guard (tierce) is in use here, not the built-in one. It is on this device only. To go back to the built-in one, use Edit this posture, in the base postures.";
const NOTE_TWO = "Your own versions of Guard (tierce) and Parry 3 are in use here, not the built-in ones. They are on this device only. To go back to the built-in ones, use Edit this posture, in the base postures.";

test("in a browser, a posture's numbers stay closed until Edit this posture opens them, with a slider for every joint but where the fencer stands", { skip, timeout: 120_000 }, async () => {
  const { seen } = await drive();
  const { posture } = seen;
  assert.equal(POSTURE_JOINTS.length, JOINTS.length - 1);
  assert.ok(!POSTURE_JOINTS.some(({ key }) => key === "x"), "where the fencer stands is not a joint of a posture");
  assert.deepEqual(posture.closed, { open: false, button: "Edit this posture", expanded: "false", target: GUARD, tag: false, marked: [], status: "", stage: false, note: false, stored: null });
  // Opened, the panel comes up beside the postures with the first slider ready, and the stage is kept in view beside it.
  assert.deepEqual(posture.open, {
    open: true,
    button: "Done editing",
    expanded: "true",
    target: GUARD,
    tag: false,
    marked: [],
    status: "",
    panels: ["bases", "stage", "detail", "posture", "notes"],
    title: GUARD,
    guardNote: true,
    sliders: POSTURE_JOINTS.map(({ key, min, max, step }) => [`posture-joint-${key}`, String(min), String(max), String(step ?? 1), String(POSES.guard[key])]),
    labels: POSTURE_JOINTS.map(({ key, label }) => [`posture-joint-${key}`, label]),
    resets: POSTURE_JOINTS.length,
    idle: POSTURE_JOINTS.length,
    moved: 0,
    resetOff: true,
    copyOff: true,
    focus: `posture-joint-${POSTURE_JOINTS[0].key}`,
    stage: true,
    pinned: "sticky",
    announced: `Editing the numbers of ${GUARD}.`,
    boxOpen: false,
    numbers: "",
    sliderIds: 0,
  });
  assert.deepEqual(posture.guard, { hip: said("77 cm", "77"), arm: said(`${POSES.guard.arm}°`, String(POSES.guard.arm)), hand: said("-45° (2/3)", "-45") }, "the sliders show the posture as built in, with nothing to put back");
  assert.deepEqual(posture.closedAgain, { open: false, button: "Edit this posture", expanded: "false", target: GUARD, tag: false, marked: [], status: "", stage: false, focus: "posture-edit" }, "the same button closes it, and keeps the focus");
});

test("in a browser, moving a slider makes the person's own version of the posture, kept as it moves, with a Reset of its own, and drawn on the stage", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drive()).seen;
  const guard = { footF: 100, hipY: 68, arm: -70 };
  assert.deepEqual(posture.moved, {
    open: true,
    button: "Done editing",
    expanded: "true",
    target: GUARD,
    tag: true,
    marked: [0],
    status: "Saved on this device.",
    arm: said("-70°", "-70", { moved: true, back: `${POSES.guard.arm}°` }),
    hipY: said("68 cm", "68", { moved: true, back: "77 cm" }),
    footF: said("100 cm", "100", { moved: true, back: "84 cm" }),
    blade: said(`${POSES.guard.blade}°`, String(POSES.guard.blade)),
    kept: STORED({ guard }),
    feetFollow: true,
    resetOff: false,
    copyOff: false,
    moved: 3,
    visibleResets: 3,
    numbers: numbersText({ guard }),
    stage: true,
  });
  // Another posture, while the numbers are open: the panel goes with it. One that takes its arm from the guard has the guard's,
  // as changed, and no version of its own until it is given one; put back, its arm goes back to the guard's.
  assert.deepEqual(posture.advance, {
    open: true,
    button: "Done editing",
    expanded: "true",
    target: POSE_NAMES.advLand,
    tag: false,
    marked: [0],
    status: "",
    title: POSE_NAMES.advLand,
    guardNote: false,
    arm: said("-70°", "-70"),
    footF: said("114 cm", "114"),
    hipY: said("79 cm", "79"),
    resetOff: true,
  });
  assert.deepEqual(posture.advanceOwn, { arm: said("-10°", "-10", { moved: true, back: "-70°" }), kept: STORED({ guard, advLand: { arm: -10 } }), marked: [0, 2] });
  assert.deepEqual(posture.advanceBack, { arm: said("-70°", "-70"), kept: STORED({ guard }), marked: [0], focus: "posture-joint-arm" }, "the slider keeps the focus when its Reset goes");
  // One joint of the guard is put back on its own and the others stay; a joint moved back to what the posture has is not a version.
  assert.deepEqual(posture.armBack, { arm: said(`${POSES.guard.arm}°`, String(POSES.guard.arm)), kept: STORED({ guard: { footF: 100, hipY: 68 } }), focus: "posture-joint-arm", hipY: said("68 cm", "68", { moved: true, back: "77 cm" }) });
  assert.deepEqual(posture.hipBack, { hipY: said("77 cm", "77"), kept: STORED({ guard: { footF: 100 } }) });
});

test("in a browser, a version is used wherever the page uses the posture, and the library and the Creator say so", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drive()).seen;
  // The Creator has the guard as the person made it: its slider shows it and says what it goes back to, and it is no adjustment.
  assert.deepEqual(posture.creator, {
    open: false,
    stage: false,
    foot: { value: "100", text: "100 cm", adjusted: false, hint: "Back to the pose: 100 cm" },
    hip: "66 cm",
    note: NOTE_ONE,
    noteInStage: true,
  });
  assert.deepEqual(posture.library, { note: NOTE_ONE, showing: ["library", "stage", "detail", "notes"] });
  assert.deepEqual(posture.libraryScene, { title: PRESETS[0].phrase.name, note: true });
  assert.deepEqual(posture.libraryTwo, { note: NOTE_TWO });
  // Among the postures themselves it is marked on the posture and on its button, not in a note.
  assert.deepEqual(posture.back, { open: false, button: "Edit this posture", expanded: "false", target: GUARD, tag: true, marked: [0], status: "", note: false, stage: false });
});

test("in a browser, all of a posture's changes are put back at once, after asking", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drive()).seen;
  assert.deepEqual(posture.reopened, { open: true, button: "Done editing", expanded: "true", target: GUARD, tag: true, marked: [0], status: "", moved: 2 });
  assert.deepEqual(
    posture.declined,
    { asked: `Put the built-in numbers back on ${GUARD}? Your changes to it are lost.`, kept: STORED({ guard: { footF: 100, hipY: 66 } }), moved: 2 },
    "it asks first, and a no changes nothing",
  );
  assert.deepEqual(posture.reset, {
    open: true,
    button: "Done editing",
    expanded: "true",
    target: GUARD,
    tag: false,
    marked: [],
    status: "Back to the built-in numbers.",
    kept: null,
    moved: 0,
    focus: "posture-joint-footF",
    resetOff: true,
    copyOff: true,
    numbers: "",
    footF: said("84 cm", "84"),
    asked: 2,
    feetBack: true,
  });
});

test("in a browser, the numbers of the person's versions are copied to send on, or left selected where the browser will not copy", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drive()).seen;
  const numbers = numbersText({ guard: { arm: -30 }, parry3: { blade: 100 } });
  // All the versions' at once, whichever posture is on show.
  assert.deepEqual(posture.wontCopy, {
    status: "This browser would not copy them, so they are selected below: copy them yourself.",
    warns: true,
    boxOpen: true,
    selected: [0, numbers.length, numbers.length],
    focus: "posture-numbers",
    numbers,
  });
  assert.deepEqual(posture.copied, { copied: [numbers], same: true, status: "Copied the numbers of 2 postures: Guard (tierce) and Parry 3.", warns: false });
});

test("in a browser, a version the browser will not keep still shows, and versions from another tab or a newer page are handled as scenes are", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drive()).seen;
  const kept = { guard: { arm: -30 }, parry3: { blade: 100 } };
  assert.deepEqual(posture.full, { status: "This browser would not keep your version, so it lasts only until you leave the page.", isError: true, yaw: said("40°", "40", { moved: true, back: "0°" }), kept: STORED(kept) }, "shown, and not kept");
  assert.deepEqual(posture.saveAgain, { status: "Saved on this device.", isError: false, kept: STORED({ guard: kept.guard, parry3: { blade: 100, yaw: 41 } }) }, "and kept again once the browser will");
  // What another tab made comes here, and replaces what this tab had; what it took back goes.
  assert.deepEqual(posture.elsewhere, { marked: [11], tag: false, kept: STORED({ parry5: { yaw: 50 } }) });
  assert.deepEqual(posture.elsewhereParry5, { marked: [11], tag: true, yaw: said("50°", "50", { moved: true, back: "70°" }) });
  assert.deepEqual(posture.elsewhereGone, { marked: [], tag: false, yaw: said("70°", "70") });
  assert.deepEqual(posture.newer, {
    marked: [11],
    tag: true,
    yaw: said("20°", "20", { moved: true, back: "70°" }),
    status: "The versions on this device were saved by a newer version of this page, so this one leaves them alone. Yours lasts only until you leave the page. Reload the page to update it.",
    isError: true,
    untouched: true,
  });
});

test("in a browser, the numbers close when the postures are left, the book's postures can be changed too, and nothing is left on the device", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drive()).seen;
  assert.deepEqual(posture.leftOpen, { open: false, button: "Edit this posture", stage: false });
  assert.deepEqual(posture.bookClosed, { open: false, button: "Edit this posture", stage: false });
  assert.deepEqual(posture.book, { open: true, target: POSE_NAMES.tierce, sliders: POSTURE_JOINTS.length, guardNote: false, stage: true });
  assert.deepEqual(posture.done, { open: false, button: "Edit this posture", expanded: "false", stage: false, focus: "posture-edit" }, "Done closes them and leaves the focus on the button that opened them");
  assert.deepEqual(posture.cleaned, { stored: null, marked: [], note: false });
});

// ---------- Dragging the parts of a fencer ----------

// The parts that have a dot on the stage, and the ones that have a dot on the plan under it, in the order they are made.
const SIDE = HANDLES.filter((part) => jointsOf(part, "side").length > 0);
const PLAN = HANDLES.filter((part) => jointsOf(part, "plan").length > 0);
const PARTS = (who) => SIDE.map(({ name }) => `Drag to move ${who}'s ${name}`);
const part = (looks, title) => looks.dots.find((dot) => dot.title === title);
// The fencers' specs in a phrase as the Creator's data shows it, for one of its steps.
const specsOf = (looks, index = 0) => {
  const step = parsePhrase(looks.phrase).steps[index];
  return { A: step.A, B: step.B };
};
// Where each dot should be across and down the stage's box as the page shows it, mirror and all: on the part of the fencer
// it belongs to, as the stage draws that for the step on show, and the view and camera the phrase was seen with.
function dotsShouldBe(looks) {
  const step = buildTimeline(parsePhrase(looks.phrase)).steps[looks.step];
  const view = looks.view.split(" ").map(Number);
  // The camera the page looks from: the slider's, on the side the Creator looks from, which for a close-up of B's hand is B's own.
  const camera = looks.camera + (looks.closeUp && looks.editing.endsWith("Fencer B.") ? 0 : 180);
  const expected = {};
  for (const [who, dir] of [["A", 1], ["B", -1]]) {
    for (const handle of SIDE) {
      const [across, down] = shareOf(placeOf(step[who], dir, camera, handle), view);
      expected[`Drag to move ${who}'s ${handle.name}`] = [1 - across, down];
    }
  }
  return expected;
}
// Every dot that shows is on its part, to within a few pixels of the stage.
function assertOnTheParts(looks, what) {
  const expected = dotsShouldBe(looks);
  const shown = looks.dots.filter((dot) => dot.shown);
  assert.ok(shown.length > 0, `${what}: no dots`);
  for (const dot of shown) {
    const [across, down] = expected[dot.title];
    assert.ok(Math.abs(dot.across - across) * looks.box[0] < 2.5 && Math.abs(dot.down - down) * looks.box[1] < 2.5, `${what}: ${dot.title} is at ${(dot.across * looks.box[0]).toFixed(1)}, ${(dot.down * looks.box[1]).toFixed(1)} px, not ${(across * looks.box[0]).toFixed(1)}, ${(down * looks.box[1]).toFixed(1)}`);
  }
}
// How far, in pixels of the page, a dot went between two looks.
const movedBy = (before, after, title) => {
  const [a, b] = [part(before, title), part(after, title)];
  return [(b.across - a.across) * after.box[0], (b.down - a.down) * after.box[1]];
};
// Pixels of the page to centimetres of the stage, which is what a joint's value is in.
const cm = (looks) => looks.view.split(" ").map(Number)[2] / looks.box[0];
const near = (actual, expected, by, what) => assert.ok(Math.abs(actual - expected) <= by, `${what}: ${actual}, not within ${by} of ${expected}`);

test("in a browser, the Creator puts a dot on each part of the fencers that can be dragged, where the stage draws that part, and only the Creator does", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  assert.deepEqual(handles.library, { dots: false, toggle: false });
  assert.deepEqual(handles.base, { dots: false, toggle: false });
  const { opening } = handles;
  assert.equal(opening.shown, true);
  assert.deepEqual(opening.toggle, { shown: true, pressed: true, label: "Drag dots" });
  assert.deepEqual(opening.dots.map((dot) => dot.title), [...PARTS("A"), ...PARTS("B")]);
  assert.ok(opening.dots.every((dot) => dot.shown), "both fencers' dots show");
  // The fencer being edited has the dots that are solid; the other's are rings.
  assert.deepEqual(opening.dots.map((dot) => dot.other), [...PARTS("A").map(() => false), ...PARTS("B").map(() => true)]);
  assert.ok(opening.dots.every((dot) => dot.size[0] >= 28 && dot.size[1] >= 28), "large enough for a finger");
  assertOnTheParts(opening, "the pair in guard");
  assert.equal(opening.editing, "Step 1: En garde. Fencer A.");
});

test("in a browser, taking hold of a part and moving the pointer moves the part with it, and the joints that moved it show on the sliders", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  const { opening, hand } = handles;
  assert.deepEqual({ defaultPrevented: hand.defaultPrevented, held: hand.held, stillHeld: hand.stillHeld, letGo: hand.letGo }, { defaultPrevented: true, held: true, stillHeld: true, letGo: true }, "the pointer is the dot's while it is down, and it lets go");
  // The hand went up the page as far as the pointer did, 30 px, and the arm went with it.
  const title = "Drag to move A's sword hand";
  const [across, up] = movedBy(opening, hand.after, title);
  near(across, 0, 2.5, "the hand did not go across");
  near(up, -30, 2.5, "the hand went up with the pointer");
  assertOnTheParts(hand.after, "the arm raised");
  // The joints that moved it are written to the step, and nothing else; the sliders say so.
  const { adj, x } = specsOf(hand.after).A;
  assert.deepEqual(Object.keys(adj).toSorted(), ["arm", "fore"]);
  assert.equal(x, 0);
  assert.deepEqual(hand.sliders, { arm: String(adj.arm), fore: String(adj.fore), blade: String(POSES.guard.blade), x: "0" });
  assert.ok(Number.isInteger(adj.arm) && Number.isInteger(adj.fore), "whole numbers, as the sliders have");
  assert.equal(hand.after.editing, "Step 1: En garde. Fencer A.");
  // The other fencer's dots are rings, and moved nothing.
  assert.deepEqual(specsOf(hand.after).B, specsOf(opening).B);
});

test("in a browser, taking hold of a part of the other fencer makes that fencer the one being edited, and leaves the first as it was", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  const { hand, other } = handles;
  assert.equal(other.before, "Step 1: En garde. Fencer A.");
  assert.equal(other.pressedA, true);
  assert.deepEqual({ held: other.held, stillHeld: other.stillHeld, letGo: other.letGo }, { held: true, stillHeld: true, letGo: true });
  assert.equal(other.after.editing, "Step 1: En garde. Fencer B.");
  assert.equal(other.pressedB, true);
  const [across, up] = movedBy(hand.after, other.after, "Drag to move B's sword hand");
  near(across, 0, 2.5, "B's hand did not go across");
  near(up, -24, 2.5, "B's hand went up with the pointer");
  assert.deepEqual(specsOf(other.after).A, specsOf(hand.after).A, "A is as it was");
  assert.deepEqual(Object.keys(specsOf(other.after).B.adj).toSorted(), ["arm", "fore"]);
  assert.deepEqual(other.sliders, { arm: String(specsOf(other.after).B.adj.arm), fore: String(specsOf(other.after).B.adj.fore) }, "the sliders are B's now");
  // The dots turn over: B's are the ones that are solid, and A's are rings.
  assert.deepEqual(other.after.dots.map((dot) => dot.other), [...PARTS("A").map(() => true), ...PARTS("B").map(() => false)]);
  assertOnTheParts(other.after, "B's arm raised");
});

test("in a browser, a foot moves the fencer along the piste, the head leans the body and brings it back to nothing, and the hips go where they are taken", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  const { foot, lean, hips, other } = handles;
  // The back foot taken 40 px to the right on the page, toward B, carries A that far along the piste: the position slider, not an adjustment.
  near(Number(foot.sliders.x), 40 * cm(foot.after), 1.5, "the fencer went along the piste");
  assert.equal(specsOf(foot.after).A.x, Number(foot.sliders.x));
  assert.deepEqual({ footF: foot.sliders.footF, hipX: foot.sliders.hipX }, { footF: String(POSES.guard.footF), hipX: String(POSES.guard.hipX) }, "the rest of the body went with it");
  assert.equal(foot.after.editing, "Step 1: En garde. Fencer A.", "the pointer took A's foot, so A is edited again");
  assertOnTheParts(foot.after, "A moved along");
  // The head taken forward leans the body; taken back to where it was, the lean is gone and is not left in the step as an adjustment.
  assert.ok(Number(lean.out.lean) > 5, `leaning forward: ${lean.out.lean}`);
  assert.equal(lean.back.lean, "0");
  assert.equal(specsOf(lean.after).A.adj.lean, undefined, "a joint put back to the pose's own is no adjustment");
  assert.deepEqual(Object.keys(specsOf(lean.after).A.adj).toSorted(), ["arm", "fore"], "the others' are kept");
  // The hips taken back 24 px and up 16 on the page: back along the piste and higher.
  near(Number(hips.sliders.hipX), POSES.guard.hipX - 24 * cm(hips.after), 1.5, "the hips went back");
  near(Number(hips.sliders.hipY), POSES.guard.hipY + 16 * cm(hips.after), 1.5, "and up");
  assertOnTheParts(hips.after, "the hips moved");
  assert.deepEqual(specsOf(hips.after).B, specsOf(other.after).B, "and B is as it was while A was edited");
});

test("in a browser, the dots go with the camera, and a part is taken hold of from where the camera sees it", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  const { hips, turned, turnedDrag, round } = handles;
  assert.equal(turned.camera, 60);
  assert.notEqual(turned.view, hips.after.view, "the stage looks somewhere else");
  assertOnTheParts(turned, "the camera turned to 60");
  assertOnTheParts(round, "the camera all the way round");
  // A foot taken 30 px to the left and 10 up, seen from there, goes where the pointer took it, which is not 15 cm along the piste:
  // from there the camera sees along the piste a half as far, and the other way round for the page's mirror.
  const [across, up] = movedBy(turned, turnedDrag.after, "Drag to move A's front foot");
  near(across, -30, 2.5, "across, as the pointer went");
  near(up, -10, 2.5, "up, as the pointer went");
  assertOnTheParts(turnedDrag.after, "the foot taken from the side");
  const seen = Math.cos(((turned.camera + 180) * Math.PI) / 180);
  near(Number(turnedDrag.sliders.footF), POSES.guard.footF + (30 * cm(turned)) / seen, 2, "the reach changed by what the camera sees of it");
  near(Number(turnedDrag.sliders.liftF), 10 * cm(turned), 1.5, "and the foot was lifted");
});

test("in a browser, only a press of the first button begins a drag, only its pointer is heard, and a drag taken far off stops at the ends of the sliders", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  assert.deepEqual(handles.otherButton, { moved: false, held: false });
  assert.deepEqual(handles.letGoOutside, { ended: true, movedAfter: false }, "a mouse button let go where the page cannot see ends it");
  assert.deepEqual(handles.strangerPointer, { moved: false, stillHeld: true }, "another pointer is not heard");
  assert.deepEqual(handles.finished, { held: false });
  assert.deepEqual(handles.pressedAgain, { moved: false, held: true }, "the same pointer pressing again takes hold afresh, where it is, and the part does not jump");
  assert.deepEqual(handles.pressedAgainEnded, { held: false });
  const hips = JOINTS.filter(({ key }) => key === "hipX" || key === "hipY");
  const by = Object.fromEntries(hips.map(({ key, min, max }) => [key, { min, max }]));
  assert.deepEqual(handles.farOff, { sliders: { hipX: String(by.hipX.min), hipY: String(by.hipY.max) }, phrase: false, paths: 0 }, "up and back, as far as the sliders go");
  assert.deepEqual(handles.farOther, { hipX: String(by.hipX.max), hipY: String(by.hipY.min) }, "and down and forward");
});

test("in a browser, a finger drags a part as a mouse does, and at a later step the dots are on that step's poses and a drag changes that step alone", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  const { touch, secondStep } = handles;
  assert.deepEqual({ defaultPrevented: touch.defaultPrevented, held: touch.held, stillHeld: touch.stillHeld, letGo: touch.letGo }, { defaultPrevented: true, held: true, stillHeld: true, letGo: true });
  // The elbow turns the upper arm about the shoulder, so it goes up with the pointer, a little across.
  const [across, up] = movedBy(touch.before, touch.after, "Drag to move A's sword elbow");
  assert.ok(up < -8 && Math.abs(across) < 8, `the elbow went up ${up.toFixed(1)} and across ${across.toFixed(1)} px`);
  assert.notEqual(specsOf(touch.after).A.adj.arm, specsOf(touch.before).A.adj?.arm, "the upper arm turned");
  assertOnTheParts(touch.after, "the elbow taken by a finger");
  // The second step: the dots are on its poses, and taking B's foot there changes that step's B and leaves the first as it was.
  assert.equal(secondStep.before.step, 1);
  assertOnTheParts(secondStep.before, "the second step");
  assert.equal(secondStep.after.step, 1);
  assertOnTheParts(secondStep.after, "the second step, B's foot taken");
  assert.deepEqual(specsOf(secondStep.after, 0), specsOf(secondStep.before, 0), "the first step is as it was");
  assert.deepEqual(specsOf(secondStep.after, 1).A, specsOf(secondStep.before, 1).A, "and so is A at the second");
  const b = specsOf(secondStep.after, 1).B;
  assert.ok(b.adj.footF !== undefined && b.adj.footF !== specsOf(secondStep.before, 0).B.adj?.footF, "B's front foot reaches differently at the second step");
  const [foot] = movedBy(secondStep.before, secondStep.after, "Drag to move B's front foot");
  near(foot, -24, 2.5, "B's foot went across with the pointer");
});

test("in a browser, the dots show while the stage shows a step's own pose, however it was left there, and not while a scene plays, between two steps, over text that is not a phrase yet, or when turned off", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  assert.deepEqual(handles.playing, { shown: false, toggle: true }, "playing");
  // Stopped in a step's hold, the stage shows that step's own pose, so the dots are there: after pausing, along the timeline, and
  // with a phrase pasted in, none of which pick a step. Between two steps the stage shows a moment that no step has.
  assert.deepEqual(handles.paused, { shown: true, time: "0.90 / 1.10 s" }, "paused where it started, which was the picked second step's hold");
  assert.deepEqual(handles.between, { shown: false, time: "0.75 / 1.10 s" }, "in the move into the second step");
  assert.deepEqual({ shown: handles.firstHold.shown, time: handles.firstHold.time }, { shown: true, time: "0.30 / 1.10 s" });
  assert.equal(handles.firstHold.looks.step, 0);
  assertOnTheParts(handles.firstHold.looks, "the timeline in the first hold");
  assert.deepEqual({ shown: handles.secondHold.shown, time: handles.secondHold.time }, { shown: true, time: "1.00 / 1.10 s" });
  assert.equal(handles.secondHold.looks.step, 1, "and in the second");
  assertOnTheParts(handles.secondHold.looks, "the timeline in the second hold");
  assert.deepEqual(handles.stepPicked, { shown: true }, "a step picked");
  assert.deepEqual(handles.off, { shown: false, pressed: false });
  assert.deepEqual(handles.on, { shown: true, pressed: true });
  assert.deepEqual(handles.onHold, { shown: false }, "text that is not a phrase yet");
  assert.deepEqual(handles.resumed, { shown: true }, "and as soon as it is one again, with no step picked");
  assert.equal(handles.pasted.shown, true, "a phrase pasted in");
  assertOnTheParts(handles.pasted, "the pasted phrase");
  assert.deepEqual(specsOf(handles.pasted).B.adj, { arm: -52, blade: 80, fore: 26 });
  assert.equal(handles.pastedThenCamera.camera, 40);
  assert.equal(handles.pastedThenCamera.shown, true, "and the camera turned after it");
  assertOnTheParts(handles.pastedThenCamera, "the pasted phrase from a turned camera");
  assert.deepEqual(handles.solo, { A: SIDE.length, B: 0 });
  assert.deepEqual(handles.pair, { B: SIDE.length });
  assert.deepEqual(handles.left, { shown: false });
  assert.deepEqual(handles.back, { shown: true });
});

test("in a browser, the dots stay in the close-up of a hand, those in view and the fencer's being edited, and the view holds still while one is dragged", { skip, timeout: 120_000 }, async () => {
  const { handles } = (await drive()).seen;
  const { before, during, after } = handles.closeUp;
  const title = "Drag to move A's sword hand";
  const shown = (looks) => looks.dots.filter((dot) => dot.shown);
  // A's hand is looked at: only A's dots, those that are in view, and the hand among them.
  assert.equal(before.closeUp, true);
  assert.ok(shown(before).length >= 1 && shown(before).length < SIDE.length, `${shown(before).length} dots in view`);
  assert.ok(shown(before).every((dot) => dot.title.startsWith("Drag to move A")), "A's");
  assert.ok(shown(before).some((dot) => dot.title === title), "the hand is among them");
  for (const dot of shown(before)) assert.ok(dot.across >= -0.011 && dot.across <= 1.011 && dot.down >= -0.011 && dot.down <= 1.011, `${dot.title} is in view`);
  assertOnTheParts(before, "the close-up of A's hand");
  // Taken hold of and moved 24 px back toward the shoulder and 18 up, the hand goes with the pointer and the view does not move.
  assert.equal(during.view, before.view, "the view holds still");
  assert.equal(part(during, title).dragging, true);
  const [across, up] = movedBy(before, during, title);
  near(across, -24, 3, "the hand went back with the pointer");
  near(up, -18, 3, "and up");
  assertOnTheParts(during, "the hand dragged in the close-up");
  // Let go, the view follows the hand again, and the hand is back in the middle of it where it was, to within a few pixels: the
  // view is centred between the wrist and the forte of the blade, which the turn of the forearm moves a little.
  assert.notEqual(after.view, during.view, "the view follows the hand when it is let go");
  const [backAcross, backUp] = movedBy(before, after, title);
  assert.ok(Math.hypot(backAcross, backUp) < 10, `the hand is ${Math.hypot(backAcross, backUp).toFixed(1)} px from where it was in the view`);
  assertOnTheParts(after, "the close-up after the drag");
  // What was written is in tenths: a drag of a centimetre or two at this size is a few degrees, and whole degrees would move the hand
  // in steps of ten pixels.
  const adj = specsOf(after).A.adj;
  const was = specsOf(before).A.adj ?? {};
  const moved = ["arm", "fore"].filter((key) => adj[key] !== was[key]);
  assert.ok(moved.length >= 1, "the arm moved");
  for (const key of moved) assert.ok(Math.abs(adj[key] * 10 - Math.round(adj[key] * 10)) < 1e-6, `${key} ${adj[key]} is in tenths`);
  assert.ok(moved.some((key) => !Number.isInteger(adj[key])), "and not in whole degrees");
  // B's hand is looked at when B is the one being edited: B's dots.
  const { closeUpB } = handles;
  assert.equal(closeUpB.editing.endsWith("Fencer B."), true);
  assert.ok(shown(closeUpB).length >= 1 && shown(closeUpB).every((dot) => dot.title.startsWith("Drag to move B")), "B's");
  assert.ok(shown(closeUpB).some((dot) => dot.title === "Drag to move B's sword hand"));
  assertOnTheParts(closeUpB, "the close-up of B's hand");
});

// ---------- A base posture corrected by dragging ----------

let corrected = null;

/** Runs the page that corrects a posture by dragging, once however many tests read it: each drag draws the 3D figure again. */
function drivePostureCorrection() {
  corrected ??= openInBrowser("/drive.html?posture").then(resultsOf);
  return corrected;
}

// The parts of the one fencer the postures have a dot for on the stage: all but the one that moves where he stands.
const POSTURE_SIDE_PARTS = SIDE.filter((part) => !jointsOf(part, "side").includes("x"));
// Where each dot should be across and down its box on the page, mirror and all, for the posture on show as it is with the person's
// version of it, looked at from the camera the postures look from: the slider's angle on the postures' side of the piste, or from
// outside the sword arm in the close-up of the hand, as the Creator's is.
function postureDotsShouldBe(looks) {
  const pose = resolvePose({ pose: "guard", x: BASE_X, adj: looks.version?.guard });
  const view = looks.view.split(" ").map(Number);
  const planView = looks.planView.split(" ").map(Number);
  const planCamera = Math.cos((looks.camera * Math.PI) / 180) < 0 ? 180 : 0;
  const stageCamera = looks.camera + (looks.closeUp ? 180 : 0);
  const expected = {};
  for (const part of SIDE) {
    const [across, down] = shareOf(placeOf(pose, 1, stageCamera, part), view);
    expected[`Drag to move A's ${part.name}`] = [1 - across, down];
  }
  for (const part of PLAN) {
    const [across, down] = shareOf(placeOf(pose, 1, planCamera, part, "plan"), planView);
    expected[`Drag to move A's ${part.name}, seen from above`] = [1 - across, down];
  }
  return expected;
}
function assertPostureDotsOnTheParts(looks, what) {
  const expected = postureDotsShouldBe(looks);
  for (const [dots, box] of [[looks.dots, looks.box], [looks.planDots, looks.planBox]]) {
    const shown = dots.filter((dot) => dot.shown);
    assert.ok(shown.length > 0, `${what}: no dots`);
    for (const dot of shown) {
      const [across, down] = expected[dot.title];
      assert.ok(Math.abs(dot.across - across) * box[0] < 2.5 && Math.abs(dot.down - down) * box[1] < 2.5, `${what}: ${dot.title} is at ${(dot.across * box[0]).toFixed(1)}, ${(dot.down * box[1]).toFixed(1)} px, not ${(across * box[0]).toFixed(1)}, ${(down * box[1]).toFixed(1)}`);
    }
  }
}
const shownTitles = (dots) => dots.filter((dot) => dot.shown).map((dot) => dot.title);
const movedPx = (before, after, title, dots = "dots", box = "box") => {
  const [a, b] = [before[dots].find((dot) => dot.title === title), after[dots].find((dot) => dot.title === title)];
  return [(b.across - a.across) * after[box][0], (b.down - a.down) * after[box][1]];
};

test("in a browser, while a posture's numbers are open its figure has dots on the stage and on the plan from above, on its parts, none for where he stands, and not otherwise", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drivePostureCorrection()).seen;
  const { shut, opened } = posture;
  assert.deepEqual({ editing: shut.editing, stage: shut.stageShown, plan: shut.planShown }, { editing: false, stage: false, plan: false }, "no dots, no plan, until the numbers are open");
  assert.deepEqual(shownTitles(shut.dots), []);
  assert.deepEqual({ editing: opened.editing, stage: opened.stageShown, plan: opened.planShown }, { editing: true, stage: true, plan: true });
  // The figure's own parts, A's, the ones that move something but where he stands.
  assert.deepEqual(shownTitles(opened.dots), POSTURE_SIDE_PARTS.map(({ name }) => `Drag to move A's ${name}`));
  assert.ok(!shownTitles(opened.dots).includes("Drag to move A's back foot"), "a posture has no say in where he stands");
  assert.deepEqual(shownTitles(opened.planDots), PLAN.map(({ name }) => `Drag to move A's ${name}, seen from above`));
  assertPostureDotsOnTheParts(opened, "the guard, as built in");
  assert.equal(opened.version, null, "nothing is made by looking");
  // The plan looks from the side of the piste the postures do, with the camera at its angle: seen from there it is the box it was.
  assert.ok(Math.abs(opened.planBox[0] / opened.planBox[1] - 420 / 90) < 0.05);
});

test("in a browser, taking hold of a part of a posture on the stage or on the plan changes the posture's own version, as the sliders do, and the dots go with the parts", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drivePostureCorrection()).seen;
  const { opened, hand, tip, putBack } = posture;
  // The sword hand taken 30 px up the stage: the arm and the forearm go with it, kept as the guard's version on this device.
  const [across, up] = movedPx(opened, hand, "Drag to move A's sword hand");
  assert.ok(Math.abs(across) < 2.5 && Math.abs(up + 30) < 2.5, `the hand went ${across.toFixed(1)} across and ${up.toFixed(1)} up`);
  assert.ok(Number(hand.joints.arm) > -52 && Number(hand.joints.fore) > 26, `${JSON.stringify(hand.joints)}`);
  assert.deepEqual(Object.keys(hand.version.guard).toSorted(), ["arm", "fore"], "the joints the drag moved, and no more");
  assert.deepEqual({ arm: hand.version.guard.arm, fore: hand.version.guard.fore }, { arm: Number(hand.joints.arm), fore: Number(hand.joints.fore) }, "which the sliders say");
  assert.ok(Number.isInteger(hand.version.guard.arm) && Number.isInteger(hand.version.guard.fore), "whole numbers, as the sliders have");
  assert.deepEqual({ tag: hand.tag, marks: hand.marks, status: hand.status }, { tag: true, marks: 1, status: "Saved on this device." });
  assertPostureDotsOnTheParts(hand, "the hand taken up");
  // The point of the blade taken 14 px down the plan, toward you, turns the blade across the body, as it does in the Creator.
  const [tipAlong, tipDeep] = movedPx(hand, tip, "Drag to move A's blade tip, seen from above", "planDots", "planBox");
  assert.ok(Math.abs(tipAlong) < 2.5 && Math.abs(tipDeep - 14) < 2.5, `the tip went ${tipAlong.toFixed(1)} along and ${tipDeep.toFixed(1)} down`);
  assert.ok(tip.version.guard.yaw > 0 && tip.version.guard.yaw === Number(tip.joints.yaw), `${JSON.stringify(tip.version)}`);
  assert.equal(tip.version.guard.arm, hand.version.guard.arm, "the arm is as it was");
  assertPostureDotsOnTheParts(tip, "the blade turned across, from above");
  // Where he stands is not a joint of a posture: nothing of it is written.
  for (const looks of [hand, tip, putBack]) assert.ok(!("x" in looks.version.guard), "no position");
  // One joint put back with its Reset leaves the others, and the dots follow the part.
  assert.equal(putBack.joints.arm, "-52");
  assert.deepEqual(Object.keys(putBack.version.guard).toSorted(), ["fore", "yaw"]);
  assertPostureDotsOnTheParts(putBack, "the arm put back");
});

test("in a browser, a posture's dots and plan go with its numbers, show from the other side of the piste and in the close-up of the hand, in tenths, and in the book's postures too", { skip, timeout: 120_000 }, async () => {
  const { posture } = (await drivePostureCorrection()).seen;
  const { putBack, done, again, hipsHeld, hipsDrag, round, closeUp, closeHeld, closeDrag, builtIn, book, left, library } = posture;
  // Done shuts the numbers and takes the dots and the plan with them; what was made stays, and opened again they are back.
  assert.deepEqual({ editing: done.editing, stage: done.stageShown, plan: done.planShown, tag: done.tag, marks: done.marks }, { editing: false, stage: false, plan: false, tag: true, marks: 1 });
  assert.deepEqual(done.version, putBack.version);
  assert.deepEqual({ editing: again.editing, stage: again.stageShown, plan: again.planShown }, { editing: true, stage: true, plan: true });
  assertPostureDotsOnTheParts(again, "opened again");
  // The postures' view is made to fit the posture, which the hips taken down make shorter; while they are held it holds still, so
  // that they stay under the pointer, and it fits the posture when they are let go.
  const hips = "Drag to move A's hips";
  assert.equal(hipsHeld.view, again.view, "the view holds still while the hips are held");
  assert.equal(hipsHeld.dots.find((dot) => dot.title === hips).dragging, true);
  const [hipsAcross, hipsDown] = movedPx(again, hipsHeld, hips);
  near(hipsAcross, 0, 3, "the hips stayed across");
  near(hipsDown, 20, 3, "and went down with the pointer");
  assertPostureDotsOnTheParts(hipsHeld, "the hips held");
  assert.notEqual(hipsDrag.view, hipsHeld.view, "the view fits the posture again when they are let go");
  assertPostureDotsOnTheParts(hipsDrag, "the hips let go");
  // From the other side of the piste they are on the parts as that side sees them, the plan too.
  assert.equal(round.camera, 180);
  assert.notEqual(round.planView, again.planView, "the plan is looked at from the other side");
  assertPostureDotsOnTheParts(round, "from the other side of the piste");
  // In the close-up of the hand the dots in view stay, the hand's, and the plan keeps all of them.
  const hand = "Drag to move A's sword hand";
  assert.deepEqual(shownTitles(closeUp.dots), [hand]);
  assert.equal(shownTitles(closeUp.planDots).length, PLAN.length);
  assertPostureDotsOnTheParts(closeUp, "the close-up of the hand");
  // Taken hold of and moved 24 px back toward the shoulder and 18 up, the hand goes with the pointer and the view does not move.
  assert.equal(closeHeld.view, closeUp.view, "the view holds still while the hand is held");
  assert.equal(closeHeld.dots.find((dot) => dot.title === hand).dragging, true);
  const [across, up] = movedPx(closeUp, closeHeld, hand);
  near(across, -24, 3, "the hand went back with the pointer");
  near(up, -18, 3, "and up");
  assertPostureDotsOnTheParts(closeHeld, "the hand held in the close-up");
  // Let go, the view follows the hand again, and what was written is in tenths: a drag of a centimetre or two at this size is a few
  // degrees, and whole degrees would move the hand in steps of ten pixels.
  assert.notEqual(closeDrag.view, closeHeld.view, "the view follows the hand when it is let go");
  assertPostureDotsOnTheParts(closeDrag, "the close-up after the drag");
  const [was, now] = [closeUp.version.guard, closeDrag.version.guard];
  const moved = Object.keys(now).filter((key) => now[key] !== was[key]);
  assert.ok(moved.includes("arm") || moved.includes("fore"), `the arm moved: ${JSON.stringify(was)} to ${JSON.stringify(now)}`);
  for (const key of moved) assert.ok(Math.abs(now[key] * 10 - Math.round(now[key] * 10)) < 1e-6, `${key} ${now[key]} is in tenths`);
  assert.ok(moved.some((key) => !Number.isInteger(now[key])), "and not in whole degrees");
  // All the changes put back at once: the built-in guard, and the dots where it has its parts.
  assert.deepEqual({ version: builtIn.version, tag: builtIn.tag, marks: builtIn.marks, arm: builtIn.joints.arm, fore: builtIn.joints.fore, yaw: builtIn.joints.yaw }, { version: null, tag: false, marks: 0, arm: "-52", fore: "26", yaw: "0" });
  assertPostureDotsOnTheParts(builtIn, "back to the built-in guard");
  // The book's postures have the same, and leaving the postures closes them.
  assert.deepEqual({ editing: book.editing, stage: book.stageShown, plan: book.planShown, posture: book.posture }, { editing: true, stage: true, plan: true, posture: "Basic stance" });
  assert.equal(shownTitles(book.planDots).length, PLAN.length);
  assert.deepEqual({ editing: left.editing, stage: left.stageShown, plan: left.planShown }, { editing: false, stage: false, plan: false }, "the numbers are shut when the postures are left");
  assert.deepEqual(library, { stageShown: false, planShown: false });
});

// ---------- A base posture opened in the Creator ----------

test("in a browser, a base posture opens in the Creator as a scene of its own, looked at from where the postures were, after asking if the Creator has unsaved changes", { skip, timeout: 120_000 }, async () => {
  const { postureCreator: opening } = (await drive()).seen;
  const blade = basesOf("live")[4];
  assert.equal(POSE_NAMES[blade.pose], "Blade up");
  // A button beside Edit this posture, which stays as it was.
  assert.deepEqual(opening.buttons, { edit: "Edit this posture", creator: "Edit a copy in the Creator", both: true });
  assert.equal(opening.before.count, "05 / 14");
  // The Creator's scene had changes that were not saved: told no, nothing moved, and the numbers stayed open.
  assert.deepEqual({ tabs: opening.declined.tabs, title: opening.declined.title, floor: opening.declined.floor }, { tabs: ["live"], title: "Blade up", floor: opening.before.floor });
  assert.equal(opening.declined.sliders, true);
  assert.equal(opening.declined.creator, false);
  // Told yes: the posture, alone, in the Creator as a scene named for it, one step, in the pose by name where the postures stand.
  const scene = (camera) => postureScene(blade.pose, camera);
  assert.deepEqual(JSON.parse(opening.opened.phrase), scene(-155));
  assert.deepEqual(scene(-155), { name: "Blade up", camera: -155, solo: true, steps: [{ label: "Blade up", hold: 1000, A: { pose: blade.pose, x: BASE_X } }] });
  assert.deepEqual(opening.opened.tabs, ["creator"]);
  assert.equal(opening.opened.solo, true, "one fencer only");
  assert.equal(opening.opened.name, "Blade up");
  assert.equal(opening.opened.count, "01 / 01");
  assert.equal(opening.opened.editing, "Step 1: Blade up. Fencer A.");
  assert.equal(opening.opened.unsaved, "", "a scene that was only opened has nothing unsaved");
  // The Creator's camera counts from the other side of the piste, so the posture is looked at from the same angle as before: the
  // floor, which is drawn for the angle, is the one the postures had, though the slider says another number.
  assert.equal(opening.before.camera, String(BASE_CAMERA));
  assert.equal(opening.opened.camera, "-155");
  assert.equal(opening.opened.floor, opening.before.floor);
  // The dots of the one fencer, on the stage and on the plan, to drag him with. The stage holds the same view as for any scene,
  // and a blade held up in this posture goes off the top of it, so the point of it has no dot there, as a part off the stage has
  // none; the plan holds all of him.
  assert.ok(opening.opened.dots.length >= SIDE.length - 1 && opening.opened.dots.every((title) => title.startsWith("Drag to move A's ")), `${opening.opened.dots}`);
  assert.ok(opening.opened.dots.includes("Drag to move A's sword hand"));
  assert.ok(!opening.opened.dots.includes("Drag to move A's blade tip"), "off the top of the stage");
  assert.deepEqual(opening.opened.planDots, PLAN.map(({ name }) => `Drag to move A's ${name}, seen from above`));
  // Back on the postures, the numbers are shut, and the posture is where it was.
  assert.deepEqual({ tabs: opening.back.tabs, title: opening.back.title, sliders: opening.back.sliders, button: opening.back.button }, { tabs: ["live"], title: "Blade up", sliders: false, button: "Edit this posture" });
  // From another angle round the piste it is looked at from that angle: the slider's -40 is 140 there, past the end of the slider's
  // range the other way, and the floor is again the one the postures had, and nothing was asked.
  assert.equal(opening.turned.camera, "-40");
  assert.equal(opening.openedTurned.camera, "140");
  assert.equal(opening.openedTurned.floor, opening.turned.floor);
  assert.notEqual(opening.openedTurned.floor, opening.before.floor);
  assert.deepEqual(JSON.parse(opening.openedTurned.phrase), scene(140));
});

// ---------- The plan: the fencers from above ----------

// The side of the piste the plan looks from: the stage's, as near as it goes, so that A is on the same side of both.
const planCameraOf = (looks) => (Math.cos(((looks.camera + 180) * Math.PI) / 180) < 0 ? 180 : 0);
const aboveTitle = (who, name) => `Drag to move ${who}'s ${name}, seen from above`;
const ABOVE = (who) => PLAN.map(({ name }) => aboveTitle(who, name));
// The fencers' poses at every step of the phrase, with the way each faces, which is what the plan is box enough to hold.
function planFencersOf(looks) {
  const timeline = buildTimeline(parsePhrase(looks.phrase));
  return timeline.steps.flatMap((step) => [[step.A, 1], ...(timeline.solo ? [] : [[step.B, -1]])]);
}
// Where each dot of the plan should be across and down its box as the page shows it, mirror and all: on its part of the
// fencer, seen from above, for the step on show.
function planDotsShouldBe(looks) {
  const step = buildTimeline(parsePhrase(looks.phrase)).steps[looks.step];
  const view = looks.view.split(" ").map(Number);
  const expected = {};
  for (const [who, dir] of [["A", 1], ["B", -1]]) {
    for (const handle of PLAN) {
      const [across, down] = shareOf(placeOf(step[who], dir, planCameraOf(looks), handle, "plan"), view);
      expected[aboveTitle(who, handle.name)] = [1 - across, down];
    }
  }
  return expected;
}
function assertOnThePlan(looks, what) {
  const expected = planDotsShouldBe(looks);
  const shown = looks.dots.filter((dot) => dot.shown);
  assert.ok(shown.length > 0, `${what}: no dots`);
  for (const dot of shown) {
    const [across, down] = expected[dot.title];
    assert.ok(Math.abs(dot.across - across) * looks.box[0] < 2.5 && Math.abs(dot.down - down) * looks.box[1] < 2.5, `${what}: ${dot.title} is at ${(dot.across * looks.box[0]).toFixed(1)}, ${(dot.down * looks.box[1]).toFixed(1)} px, not ${(across * looks.box[0]).toFixed(1)}, ${(down * looks.box[1]).toFixed(1)}`);
  }
}

test("in a browser, the Creator has a plan under the stage, the fencers from above in the stage's mirror, with a dot on each part that turns toward or away from you, and only the Creator does", { skip, timeout: 120_000 }, async () => {
  const { plan } = (await drive()).seen;
  assert.deepEqual(plan.library, { plan: false, toggle: false });
  assert.deepEqual(plan.base, { plan: false, toggle: false });
  const { opening } = plan;
  assert.equal(opening.shown, true);
  assert.equal(opening.dotsShown, true);
  assert.deepEqual(opening.toggle, { shown: true, pressed: true, label: "From above" });
  assert.equal(opening.mirror, MIRRORED, "the plan is turned with the stage, so that A is on the same side of both");
  // It looks at the piste through the box that holds the poses, the piste along its middle, and draws it and both fencers.
  assert.equal(opening.view, planFrame(planFencersOf(opening), planCameraOf(opening)).join(" "));
  assert.equal(opening.floor, planFloorPath(180));
  for (const [what, d] of Object.entries(opening.drawn)) {
    assert.match(d, /^M/, what);
    assert.doesNotMatch(d, /NaN|Infinity|undefined/, what);
  }
  assert.ok(Math.abs(opening.box[0] / opening.box[1] - 420 / 90) < 0.05, "in the shape of its view");
  // A dot on the six parts that turn that way, for each fencer, A's solid and B's rings, large enough for a finger.
  assert.deepEqual(opening.dots.map((dot) => dot.title), [...ABOVE("A"), ...ABOVE("B")]);
  assert.deepEqual(PLAN.map(({ id }) => id), ["swordShoulder", "swordElbow", "swordHand", "bladeTip", "backKnee", "backToe"]);
  assert.ok(opening.dots.every((dot) => dot.shown), "both fencers' dots show");
  assert.deepEqual(opening.dots.map((dot) => dot.other), [...ABOVE("A").map(() => false), ...ABOVE("B").map(() => true)]);
  assert.ok(opening.dots.every((dot) => dot.size[0] >= 24 && dot.size[1] >= 24), "large enough for a finger");
  assertOnThePlan(opening, "the pair in guard");
  // Seen from above, A's sword is toward the camera, the bottom of the plan, and B's the other way; both swords' shoulders
  // are nearer the middle of the piste than their rear sides, which the knee and the toe of the foot behind are on.
  const down = (title) => part(opening, title).down;
  assert.ok(down(aboveTitle("A", "sword hand")) > 0.5 && down(aboveTitle("B", "sword hand")) < 0.5, "A's sword hand toward you, B's away");
  assert.ok(down(aboveTitle("A", "back knee")) < 0.5 && down(aboveTitle("B", "back knee")) > 0.5, "and their back legs the other way");
  // A is on the left of the plan, as on the stage.
  assert.ok(part(opening, aboveTitle("A", "sword hand")).across < part(opening, aboveTitle("B", "sword hand")).across);
});

test("in a browser, taking hold of a part on the plan and moving the pointer turns it toward or away from you with the joints the stage cannot show", { skip, timeout: 120_000 }, async () => {
  const { plan } = (await drive()).seen;
  const { opening, tip, other, shoulder, knee, toe } = plan;
  for (const drag of [tip, other, shoulder, knee, toe]) {
    assert.deepEqual({ defaultPrevented: drag.defaultPrevented, held: drag.held, stillHeld: drag.stillHeld, letGo: drag.letGo }, { defaultPrevented: true, held: true, stillHeld: true, letGo: true });
  }
  // A's blade tip taken 20 px down the plan, toward you, turns the blade across the body, one way, and moves nothing else of him.
  const [across, deeper] = movedBy(opening, tip.after, aboveTitle("A", "blade tip"));
  near(across, 0, 2.5, "the tip did not go along the piste");
  near(deeper, 20, 2.5, "the tip went down with the pointer");
  assertOnThePlan(tip.after, "the blade turned across");
  const a = specsOf(tip.after).A;
  assert.deepEqual(Object.keys(a.adj), ["yaw"], "the one joint that turned it");
  near(a.adj.yaw, -(Math.asin((20 * cm(tip.after)) / 88) * 180) / Math.PI, 1.5, "by as much as the pointer took it");
  assert.deepEqual(tip.sliders, { blade: String(POSES.guard.blade), yaw: String(a.adj.yaw), arm: String(POSES.guard.arm), fore: String(POSES.guard.fore), armYaw: "0", foreYaw: "0" });
  assert.equal(tip.after.editing, "Step 1: En garde. Fencer A.");
  // B's sword hand taken 18 px up the plan, away from you: B becomes the one being edited, and his arm and forearm go out of
  // their plane, the way that is away from you for him, who is A turned round. A is as he was.
  assert.equal(other.before, "Step 1: En garde. Fencer A.");
  assert.equal(other.after.editing, "Step 1: En garde. Fencer B.");
  const [bAcross, bDeeper] = movedBy(tip.after, other.after, aboveTitle("B", "sword hand"));
  near(bAcross, 0, 3, "the hand did not go along the piste");
  near(bDeeper, -18, 3, "the hand went up with the pointer");
  assertOnThePlan(other.after, "B's arm turned out");
  assert.ok(Number(other.sliders.armYaw) < -3 && Number(other.sliders.foreYaw) < -3, `${JSON.stringify(other.sliders)}`);
  assert.deepEqual(specsOf(other.after).A, specsOf(tip.after).A, "A is as he was");
  assert.ok(Object.keys(specsOf(other.after).B.adj).every((key) => ["arm", "fore", "armYaw", "foreYaw"].includes(key)), "only the arm's joints");
  // The sword shoulder taken 8 px up, away from you, turns the shoulders more; the knee taken 12 px down, toward you, turns it
  // less; the toe taken 8 px along the piste, toward A's back, turns the foot more.
  near(movedBy(other.after, shoulder.after, aboveTitle("A", "sword shoulder"))[1], -8, 2.5, "the shoulder went up with the pointer");
  assert.ok(Number(shoulder.sliders.turn) > POSES.guard.turn, `turn ${shoulder.sliders.turn}`);
  assert.deepEqual(Object.keys(specsOf(shoulder.after).A.adj).toSorted(), ["turn", "yaw"]);
  near(movedBy(shoulder.after, knee.after, aboveTitle("A", "back knee"))[1], 12, 2.5, "the knee went down with the pointer");
  assert.ok(Number(knee.sliders.kneeOut) < POSES.guard.kneeOut, `kneeOut ${knee.sliders.kneeOut}`);
  assert.equal(toe.sliders.x, "0", "the foot turned and the fencer stayed where he was");
  assert.ok(Number(toe.sliders.toeBack) > POSES.guard.toeBack, `toeBack ${toe.sliders.toeBack}`);
  near(movedBy(knee.after, toe.after, aboveTitle("A", "back toe"))[0], -8, 2.5, "the toe went along with the pointer");
  assertOnThePlan(toe.after, "the shoulder, the knee and the toe turned");
});

test("in a browser, the plan does not turn with the camera, but looks from the same side of the piste as the stage does", { skip, timeout: 120_000 }, async () => {
  const { plan } = (await drive()).seen;
  const { aside, turned, otherSide, back } = plan;
  // Turned 60° round, the stage looks from somewhere else and the plan is as it was; it is read with the piste across it.
  assert.equal(turned.camera, 60);
  assert.equal(turned.view, aside.view);
  assert.deepEqual(turned.dots.map(({ across, down }) => [across, down]), aside.dots.map(({ across, down }) => [across, down]));
  assert.notEqual(turned.stageHand, aside.stageHand, "the stage went round");
  // All the way round to the other side of the piste, both are seen from there: A is on the right of each.
  assert.equal(otherSide.camera, 180);
  assert.notEqual(otherSide.view, aside.view);
  assertOnThePlan(otherSide, "from the other side of the piste");
  assert.ok(aside.stageHand < 0.5 && part(aside, aboveTitle("A", "sword hand")).across < 0.5, "A on the left of both");
  assert.ok(otherSide.stageHand > 0.5 && part(otherSide, aboveTitle("A", "sword hand")).across > 0.5, "A on the right of both, seen from the other side");
  assert.equal(part(otherSide, aboveTitle("A", "sword hand")).down < 0.5, true, "and A's sword is away from the camera, which is on the other side now");
  assertOnThePlan(back, "and back");
  assert.deepEqual(back.dots.map(({ across, down }) => [across, down]), aside.dots.map(({ across, down }) => [across, down]));
  // A part taken hold of on the plan with the camera turned goes where the pointer takes it all the same: the plan is not the
  // stage, and is not seen from where the stage is.
  const { turnedDrag } = plan;
  assert.equal(turnedDrag.before.camera, 60);
  assert.deepEqual({ held: turnedDrag.held, stillHeld: turnedDrag.stillHeld, letGo: turnedDrag.letGo }, { held: true, stillHeld: true, letGo: true });
  const [along, deeper] = movedBy(turnedDrag.before, turnedDrag.after, aboveTitle("A", "blade tip"));
  near(along, 0, 2.5, "the tip did not go along the piste");
  near(deeper, 10, 2.5, "the tip went down with the pointer");
  assertOnThePlan(turnedDrag.after, "the tip taken with the camera turned");
  assert.ok(Number(turnedDrag.sliders.yaw) < Number(back.phrase.match(/"yaw":(-?\d+)/)[1]), "the blade turned further across");
});

test("in a browser, a part taken far across the plan stops at the end of its slider, and the plan holds still while it is dragged and takes in the whole scene when it is let go", { skip, timeout: 120_000 }, async () => {
  const { plan } = (await drive()).seen;
  const { before, during, after, sliders, back, firstStep } = plan.far;
  assert.equal(before.step, 1, "at a second step");
  assert.equal(during.view, before.view, "the view holds still");
  const title = aboveTitle("A", "blade tip");
  assert.equal(part(during, title).dragging, true);
  // The tip went down the page with the pointer, as far as the blade turns across the body, which is not 200 px, and it is still
  // there to be seen, off the box the plan has, for as long as it is held.
  const [, deeper] = movedBy(before, during, title);
  assert.ok(deeper > 100 && deeper < 190, `the tip went down ${deeper.toFixed(0)} px`);
  assert.equal(part(during, title).shown, true, "the dot goes with the pointer past the edge");
  assert.ok(part(during, title).down > 1, "which is past the edge");
  assertOnThePlan(during, "the tip dragged far");
  assert.ok(Number(sliders.yaw) <= -75 && Number(sliders.yaw) >= JOINTS.find(({ key }) => key === "yaw").min, `the blade is turned across as far as it goes: ${sliders.yaw}`);
  // Let go, the box grows to hold the scene's reach, in the same shape, with the piste still along its middle.
  const [, , bw, bh] = before.view.split(" ").map(Number);
  const [, ay, aw, ah] = after.view.split(" ").map(Number);
  assert.ok(aw > bw * 1.5 && ah > bh * 1.5, `${before.view} grew to ${after.view}`);
  assert.ok(Math.abs(aw / ah - bw / bh) < 0.05, "in the shape it had");
  assert.ok(Math.abs(ay + ah / 2) < 0.2, "the piste along the middle");
  assert.equal(after.view, planFrame(planFencersOf(after), planCameraOf(after)).join(" "));
  assertOnThePlan(after, "the plan after the drag");
  for (const dot of after.dots.filter((d) => d.shown)) assert.ok(dot.across >= -0.011 && dot.across <= 1.011 && dot.down >= -0.011 && dot.down <= 1.011, `${dot.title} is in view`);
  // The first step is looked at through the box that holds the whole scene, the second step's reach in it, not through its own.
  assert.equal(firstStep.step, 0);
  assert.notEqual(firstStep.view, before.view, "not the box the first step alone would have");
  assert.equal(firstStep.view, planFrame(planFencersOf(firstStep), planCameraOf(firstStep)).join(" "));
  assertOnThePlan(firstStep, "the first step in the box that holds the second");
  // A part taken hold of in the box it grew to follows the pointer at the size it is now: 30 px up the plan is 30 px, while it is
  // held; let go, the box fits what the scene reaches now.
  assert.equal(back.before.view, after.view);
  assert.equal(back.during.view, after.view, "held still");
  const [backAlong, backUp] = movedBy(back.before, back.during, title);
  near(backAlong, 0, 3, "the tip did not go along the piste");
  near(backUp, -30, 3, "the tip went up with the pointer");
  assert.notEqual(back.after.view, back.during.view, "and the box fits the scene when it is let go");
});

test("in a browser, the plan stays while the dots are put away or a scene plays, goes with its own toggle, and has no dots or figure for a fencer who is not there", { skip, timeout: 120_000 }, async () => {
  const { plan } = (await drive()).seen;
  assert.deepEqual(plan.playing, { plan: true, dots: false }, "the fencers move on it, with nothing to drag");
  assert.deepEqual(plan.off, { plan: false, pressed: false, stageDots: true }, "the toggle puts it away and leaves the stage's dots");
  assert.deepEqual(plan.on, { plan: true, pressed: true, dots: true });
  assert.deepEqual(plan.dotsOff, { plan: true, dots: false, stageDots: false }, "without the dots there is the picture");
  assert.deepEqual(plan.solo, { A: PLAN.length, B: 0, figureB: false, figureA: true });
  assert.deepEqual(plan.pair, { B: PLAN.length, figureB: true });
  assert.deepEqual(plan.onHold, { plan: true, dots: false }, "text that is not a phrase yet");
  assert.deepEqual(plan.left, { plan: false });
  assert.deepEqual(plan.returned, { plan: true, dots: true });
});

// ---------- Recording ----------

let recorded = null;

/**
 * Runs the page that only records, once however many tests read it: every drag draws the 3D figures again, which is slow, so
 * it has a run of its own beside the long one.
 */
function driveRecording() {
  recorded ??= openInBrowser("/drive.html?record").then(resultsOf);
  return recorded;
}

// The scene the Creator opens on: one step, both fencers in guard.
const START_STEP = { label: "En garde", hold: 600, A: { pose: "guard", x: 0 }, B: { pose: "guard", x: 310 } };

test("in a browser, the Creator has a Record toggle, off until it is pressed, which says what to do, starts again from none and stops when the Creator is left", { skip, timeout: 120_000 }, async () => {
  const { seen, errors, consoleLines } = await driveRecording();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  const { before, on, off, again, left, noDots, dotsBack } = seen.record;
  assert.deepEqual(before.toggle, { shown: true, pressed: false, label: "Record" });
  assert.equal(before.note.shown, false, "nothing is said until it is on");
  assert.deepEqual(on.toggle, { shown: true, pressed: true, label: "Record" });
  assert.deepEqual(on.note, { shown: true, text: recordNote({ ready: true, count: 0 }) });
  // Pressed again it stops, and the note goes.
  assert.equal(off.toggle.pressed, false);
  assert.equal(off.note.shown, false);
  // Turned on once more it starts from no milestones, however many the last recording made.
  assert.equal(again.toggle.pressed, true);
  assert.equal(again.note.text, recordNote({ ready: true, count: 0 }));
  // Leaving the Creator turns it off, so it is off when the Creator is back.
  assert.equal(left.toggle.pressed, false);
  assert.equal(left.note.shown, false);
  // With the dots put away there is nothing to take hold of, and the note says so; with them back it is as it was.
  assert.deepEqual(noDots, { shown: true, text: recordNote({ ready: false, count: 0 }) });
  assert.deepEqual(dotsBack, { shown: true, text: recordNote({ ready: true, count: 0 }) });
});

test("in a browser, each part let go of while recording makes a milestone: a step after the one the drag began from, named for the part, that takes as long as the drag did", { skip, timeout: 120_000 }, async () => {
  const { before, first, second } = (await driveRecording()).seen.record;
  assert.deepEqual(before.steps, [START_STEP]);
  // A's hand taken up in three moves 300 ms apart: a second step, and the first, which it began from, is as it was.
  assert.equal(first.steps.length, 2);
  assert.deepEqual(first.steps[0], START_STEP);
  const hand = first.steps[1];
  assert.equal(hand.label, "A moves the sword hand");
  assert.deepEqual(Object.keys(hand.A.adj).toSorted(), ["arm", "fore"], "the joints the drag moved, and no more");
  assert.deepEqual(hand.B, START_STEP.B, "B stands as he did");
  near(hand.ms, 600, 60, "the move into it took as long as the drag, from its first change to its last");
  assert.equal(hand.hold, 200, "and it is held as a new step is");
  assert.equal(first.editing, "Step 2: A moves the sword hand. Fencer A.", "it is the step on show, for the drag to reshape");
  assert.equal(first.count, "02 / 02");
  assert.deepEqual(first.buttons, ["01En garde", "02A moves the sword hand"]);
  assert.equal(first.announced, "Milestone 1: step 2 of 2");
  assert.equal(first.note.text, recordNote({ ready: true, count: 1 }));
  // After a pause, A's blade tip taken across the plan in two moves 200 ms apart: a third step, and the second, which it followed
  // on from, is held for the pause, from its last change to this one's first.
  assert.equal(second.steps.length, 3);
  assert.deepEqual(second.steps[0], START_STEP, "the first step is not held for a pause: nothing followed on from it");
  const tip = second.steps[2];
  assert.equal(tip.label, "A moves the blade tip");
  assert.ok(["arm", "fore", "yaw"].every((key) => key in tip.A.adj) && Object.keys(tip.A.adj).every((key) => ["arm", "fore", "blade", "yaw"].includes(key)), "the hand's joints it began with, and the blade's");
  assert.deepEqual({ arm: tip.A.adj.arm, fore: tip.A.adj.fore }, { arm: hand.A.adj.arm, fore: hand.A.adj.fore }, "the hand as the step before had it");
  assert.ok(tip.A.adj.yaw < 0, "turned across the body, toward you");
  near(tip.ms, 200, 60, "the move into it took as long as that drag");
  near(second.steps[1].hold, 900, 60, "the step before is held for the pause");
  assert.equal(tip.hold, 200);
  assert.deepEqual({ ...second.steps[1], hold: 0 }, { ...hand, hold: 0 }, "and is otherwise as it was");
  assert.equal(second.announced, "Milestone 2: step 3 of 3");
  assert.equal(second.note.text, recordNote({ ready: true, count: 2 }));
  assert.deepEqual(second.buttons, ["01En garde", "02A moves the sword hand", "03A moves the blade tip"]);
});

test("in a browser, a press that moves nothing makes no milestone, a drag from an earlier step makes one after that step, and with recording off a drag reshapes the step as it always did", { skip, timeout: 120_000 }, async () => {
  const { second, press, branch, edited } = (await driveRecording()).seen.record;
  // Taking hold of a dot and letting go leaves the steps as they were; it only makes that fencer the one being edited.
  assert.deepEqual(press.steps, second.steps);
  assert.ok(press.editing.endsWith("Fencer B."));
  assert.equal(press.note.text, recordNote({ ready: true, count: 2 }), "and counts none");
  // A drag begun from the first step puts its milestone right after that step, between it and the rest, which are as they were.
  assert.deepEqual(branch.steps.map((step) => step.label), ["En garde", "A moves the hips", "A moves the sword hand", "A moves the blade tip"]);
  assert.deepEqual(branch.steps.slice(2), second.steps.slice(1), "the later steps are as they were");
  assert.equal(branch.steps[0].hold, 600, "the first step is not held for a pause: the drag did not follow on from the last milestone");
  near(branch.steps[1].ms, 100, 60, "a drag that took 100 ms");
  assert.equal(branch.steps[1].hold, 200);
  assert.equal(branch.editing, "Step 2: A moves the hips. Fencer A.");
  assert.equal(branch.announced, "Milestone 3: step 2 of 4");
  // Turned off, the same drag reshapes the step it is on, in place: no step is added, and no other changes.
  assert.equal(edited.steps.length, 4);
  assert.notEqual(edited.steps[1].A.adj.hipX, branch.steps[1].A.adj.hipX, "the hips moved");
  assert.deepEqual(edited.steps.filter((_, i) => i !== 1), branch.steps.filter((_, i) => i !== 1));
  assert.equal(edited.steps[1].label, "A moves the hips");
  assert.equal(edited.steps[1].ms, branch.steps[1].ms, "and the time it took to move into stayed as it was");
});

test("in a browser, a milestone follows on from the one before, and holds it for the pause, only if nothing else was done to the scene in between", { skip, timeout: 120_000 }, async () => {
  const { apart, together } = (await driveRecording()).seen.record;
  // A step added by hand between two drags ends the run: the first of them is held as a new step is, not for the 1.2 s that went by.
  assert.equal(apart.steps[apart.first].label, "A moves the front foot");
  assert.equal(apart.steps[apart.first].hold, 200);
  assert.equal(apart.steps[apart.first + 1].label, "A moves the front foot", "the milestone after it");
  // Done with a drag and nothing else, the pause is the hold: from the last change of one drag to the first of the next.
  assert.equal(together.steps[together.first].label, "A moves the front foot");
  near(together.steps[together.first].hold, 1300, 60, "the pause before the next drag");
  assert.equal(together.steps[together.first + 1].label, "A moves the front foot");
  assert.equal(together.steps[together.first + 1].hold, 200, "the last milestone is held as a new step is, until another follows");
});

test("in a browser, the fencers are 3D figures, one alone and two in a pair, or stick figures with a note saying why", { skip, timeout: 120_000 }, async () => {
  const { seen, errors, consoleLines } = await drive();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  const { figures3d } = seen;
  if (figures3d.loaded.canvas) {
    assert.deepEqual(figures3d.loaded, { canvas: true, sticks: [false, false], note: "" });
    assert.equal(figures3d.pair, "A B");
    assert.equal(figures3d.solo, "A");
    // White in live knowledge, and in Book knowledge as the book's photographs have the fencers.
    assert.deepEqual([figures3d.look, figures3d.bookLook], ["class", "book"]);
    assert.deepEqual(figures3d.motions, [true, true, true, true], "the motions beside the words of a chapter, all of them drawn before any is played");
    assert.equal(figures3d.stageAfter, true);
  } else {
    // A browser that cannot draw them in 3D, such as one with no graphics at all.
    assert.match(figures3d.loaded.note, /^The fencers are drawn as stick figures, as .+\.$/);
    assert.deepEqual(figures3d.loaded.sticks, [true, true]);
  }
});

test("in a browser without WebGL, stick figures stand in for the 3D figures, and a note under the stage says why", { skip, timeout: 120_000 }, async () => {
  const { seen, errors, consoleLines } = resultsOf(await openInBrowser("/drive.html?fallback", ["--disable-3d-apis"]));
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  assert.deepEqual(seen.fallback, {
    canvas: false,
    sticks: [true, true],
    note: "The fencers are drawn as stick figures, as this browser cannot draw them in 3D, having no WebGL 2.",
  });
  // The stick figures stand in the same frame as the 3D ones, which is shown in a mirror.
  assert.equal(seen.fallbackMirror, MIRRORED);
});

// ---------- The stage as the steps go by, and turned with the pointer ----------

let staged = null;

/** Runs the page that goes through every scene's steps and turns the stage, once however many tests read it. */
function driveStage() {
  staged ??= openInBrowser("/drive.html?stage", ["--disable-3d-apis"]).then(resultsOf);
  return staged;
}

test("in a browser, the stage stays where it is and as big as it is at every step of every scene, however long the step's title", { skip, timeout: 120_000 }, async () => {
  const { errors, consoleLines, seen } = await driveStage();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  for (const [width, scenes] of Object.entries(seen.steady)) {
    assert.deepEqual(scenes.map(({ name }) => name), PRESETS.map(({ phrase }) => phrase.name));
    for (const { name, places } of scenes) assert.equal(places.length, 1, `${name}, ${width} px wide: its top, its height and its panel's height go through ${places.join(", ")}`);
    assert.ok(scenes.some(({ titles }) => titles > 1), `${width} px wide: some scene has titles on one line and on more`);
  }
});

test("in a browser, the stage is turned by dragging it, all the way round, and goes back to the scene's own view", { skip, timeout: 120_000 }, async () => {
  const { turn } = (await driveStage()).seen;
  // The slider is not seen, but is still there for the keyboard and for a screen reader.
  assert.deepEqual(turn.slider, { seen: false, named: "Turn the view", tabbable: true });
  assert.equal(turn.hint, "Drag to turn the view");
  const view = (angle, canReset = angle !== 0) => ({ angle: String(angle), shown: `${angle}°`, said: `${angle}°`, canReset });
  const looked = ({ held, letGo, floor, focus, ...got }, want, what) => assert.deepEqual(got, want, what);
  looked(turn.start, view(0), "as the scene opens");
  // Half a degree a pixel, and what is nearest goes with the pointer: to the right on the page as it is seen, in its mirror.
  assert.deepEqual(turn.right, { held: true, letGo: true, ...view(-60), floor: floorPath(120) });
  assert.deepEqual(turn.after, view(-60), "let go, it stays");
  assert.deepEqual(turn.round, { held: true, letGo: true, ...view(100), floor: floorPath(280) }, "past a half turn it goes on round");
  assert.deepEqual(turn.reset, { ...view(0), floor: turn.start.floor, focus: "camera" }, "back to the scene's own view");
  assert.equal(turn.rightButton.held, false);
  looked(turn.rightButton, view(0), "the other mouse button does not turn it");
  looked(turn.finger, view(30), "a finger");
  assert.deepEqual(turn.secondFinger, view(30));
  assert.deepEqual(turn.cancelled, view(30));
  assert.deepEqual(turn.playing, { playing: true, angle: "-20" }, "while the scene plays");
});

test("in a browser, dragging the stage leaves the notes on a posture and the parts of a fencer in the Creator to be taken as they were", { skip, timeout: 120_000 }, async () => {
  const { turn } = (await driveStage()).seen;
  const { posture, creator } = turn;
  assert.deepEqual(posture.start, { angle: String(BOOK_CAMERA), shown: `${BOOK_CAMERA}°`, said: `${BOOK_CAMERA}°`, canReset: false });
  assert.deepEqual([posture.note.held, posture.note.angle], [false, String(BOOK_CAMERA)], "a note on the figure");
  assert.deepEqual([posture.dragged.held, posture.dragged.angle, posture.dragged.canReset], [true, String(BOOK_CAMERA - 30), true], "the figure");
  assert.deepEqual(creator.dot, { angle: "0", shown: "0°", said: "0°", canReset: false, moved: true }, "a dot moves the hand, not the view");
  assert.deepEqual([creator.dragged.held, creator.dragged.angle], [true, "-30"]);
  assert.equal(creator.untouched, true, "turning the view changes nothing of the scene");
});

// ---------- The motions in the chapters ----------

let moved = null;

/** Runs the page that goes through the motions beside the words of the book and uses them, once however many tests read it. */
function driveMotions() {
  moved ??= openInBrowser("/drive.html?motions", ["--disable-3d-apis"]).then(resultsOf);
  return moved;
}

/** That motions on the page, of a width, keep their place and their size at each of their steps. */
function standsStill(motions, width) {
  for (const { title, places, fits, badPaths } of motions) {
    assert.equal(places.length, 1, `${title}, ${width} px wide: ${places.join(", ")}`);
    assert.ok(fits, `${title}, ${width} px wide: the page is wider than the window`);
    assert.equal(badPaths, 0, title);
  }
}

test("in a browser, every motion in the chapters keeps its place and its size as its steps go by, on a wide page and a narrow one", { skip, timeout: 120_000 }, async () => {
  const { errors, consoleLines, seen } = await driveMotions();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  const titles = BOOK_SECTIONS.flatMap(({ body }) => body.flatMap(({ motions = [] }) => motions.map(motionTitle)));
  for (const [width, all] of Object.entries(seen.steady)) {
    assert.deepEqual(all.map(({ title }) => title), titles);
    standsStill(all, width);
  }
});

test("in a browser, a motion plays beside the words of the book, one at a time, at the page's speed", { skip, timeout: 120_000 }, async () => {
  const { seen } = await driveMotions();
  const start = "Fencing stance, the sabre in tierce position";
  assert.deepEqual(seen.opening, { button: "Play", count: "01 / 11", step: start, time: 0, speeds: ["¼×", "½×", "1×"], speed: "0.5" }, "nothing plays until it is asked to");
  assert.deepEqual(seen.playing, { button: "Pause", count: "01 / 11", step: start, moved: true });
  assert.deepEqual(seen.picked, { button: "Pause", title: "Lunge, lunge back and double lunge", soon: true, moved: true }, "one that is picked plays from its start");
  assert.deepEqual(seen.other, { first: "Play", second: "Pause" }, "another that plays stops the first");
  assert.equal(seen.paused, "Play");
  const { phrase } = BOOK_SCENES.find(({ id }) => id === "book-lunges");
  const timeline = buildTimeline(phrase);
  const index = poseAt(timeline, seen.scrubbed.time / 2).index;
  assert.ok(Math.abs(seen.scrubbed.time - timeline.duration) <= 2, "halfway");
  assert.deepEqual([seen.scrubbed.button, seen.scrubbed.count, seen.scrubbed.step], ["Play", `${two(index + 1)} / ${two(timeline.steps.length)}`, timeline.steps[index].label], "scrubbed, it stands where it is put");
  assert.ok(seen.scrubbed.said.startsWith(`${timeline.steps[index].label}, `), seen.scrubbed.said);
  assert.deepEqual(seen.speed, ["1", "1"]);
});

test("in a browser, a motion is turned by dragging it, a press on it plays it, and it opens on the stage", { skip, timeout: 120_000 }, async () => {
  const { seen } = await driveMotions();
  const { turn } = seen;
  // The scenes are looked at from B's side of the piste, and from there each from its own angle.
  const angle = (id) => 180 + BOOK_SCENES.find((scene) => scene.id === id).phrase.camera;
  assert.equal(turn.before, floorPath(angle("book-lunges")), "it opens as the scene does");
  assert.deepEqual(turn.dragged, { floor: floorPath(angle("book-lunges") - 60), button: "Play" }, "a drag turns it and does not play it");
  assert.equal(turn.pressed.button, "Pause", "a press that goes nowhere plays it");
  assert.equal(turn.again.button, "Play");
  assert.equal(turn.other, floorPath(angle("book-footwork-combined")), "each is turned by itself");
  // It was playing as it was opened: the stage opens paused, as from the library, and at the speed that was chosen.
  assert.deepEqual(seen.opened, { title: "Lunge, lunge back and double lunge", play: "Play", focus: "library", speed: "1" });
  assert.deepEqual(seen.back, { title: "Foot and body movements", button: "Play", count: "01 / 11", step: "Fencing stance, the sabre in tierce position" });
  assert.deepEqual(seen.posture, { shown: [], stick: true, floor: floorPath(BOOK_CAMERA) }, "a posture stands still, seen from where the book's photographer stood");
  assert.equal(seen.version.without, "");
  assert.match(seen.version.note, /^Your own version of At ease is in use here, /);
  assert.equal(seen.version.changed, true, "a posture made anew is drawn anew");
});

// ---------- The menu folded away, and the motions large ----------

let laidOut = null;

/** Runs the page that folds the menu and makes the motions large, once however many tests read it. */
function driveLayout() {
  laidOut ??= openInBrowser("/drive.html?layout", ["--disable-3d-apis"]).then(resultsOf);
  return laidOut;
}

test("in a browser, the menu beside the chapters and the comparison folds away and comes back, and the reader's place is kept", { skip, timeout: 120_000 }, async () => {
  const { errors, consoleLines, seen } = await driveLayout();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  assert.deepEqual(seen.outside, [false, false, false], "the lists beside the stage have nothing to fold");
  const menus = { read: ["#book-picker", "#view-switch", "#chapter-list"], compare: ["#book-picker", "#topic-list"] };
  for (const [width, at] of Object.entries(seen.widths)) {
    for (const view of ["read", "compare"]) {
      const [plain, folded, both, large, again] = at[view];
      for (const [look, away] of [[plain, false], [folded, true], [both, true], [large, false], [again, false]]) {
        assert.deepEqual(look.menu, away ? [] : menus[view], `${view} at ${width}`);
        assert.equal(look.fold, away ? "Show the menu" : "Hide the menu");
        assert.equal(look.fits, true, `${view} at ${width} is no wider than the window`);
      }
      assert.deepEqual(again, plain, `${view} at ${width} is as it was`);
      // What the menu leaves goes to the motions too, where it stood beside them.
      if (Number(width) >= 900) assert.ok(folded.picture[0] > plain.picture[0] * 1.2, `${view} at ${width}: ${folded.picture} after ${plain.picture}`);
      else assert.deepEqual(folded.picture, plain.picture);
    }
    const [place, ...after] = at.place;
    assert.ok(place[0], "there are words in the window");
    for (const kept of after) assert.deepEqual(kept, place, `the words stay where they are at ${width}`);
  }
});

test("in a browser, the motions can be made large, as large as the window has room for, and small again", { skip, timeout: 120_000 }, async () => {
  const { seen } = await driveLayout();
  for (const [width, at] of Object.entries(seen.widths)) {
    for (const view of ["read", "compare"]) {
      const [plain, folded, both, large] = at[view];
      for (const look of [plain, folded]) assert.equal(look.size, "Bigger");
      for (const [look, than] of [[both, folded], [large, plain]]) {
        assert.equal(look.size, "Smaller");
        // Where there is little room to begin with, less is gained.
        const gain = Number(width) >= 1200 || (view === "compare" && Number(width) >= 900) ? 1.5 : 1.1;
        assert.ok(look.picture[0] > than.picture[0] * gain, `${view} at ${width}: ${look.picture} after ${than.picture}`);
        assert.ok(look.tall <= 900 - 12, `${view} at ${width}: a motion ${look.tall} tall fits a window of 900`);
        assert.ok(Math.abs(look.picture[0] / look.picture[1] - DEFAULT_FRAME[2] / DEFAULT_FRAME[3]) < 0.02, "it keeps its shape");
      }
    }
    assert.ok(at.steady.length >= 2);
    for (const motion of at.steady) assert.deepEqual(motion, { places: 1, fits: true, badPaths: 0 }, `at ${width}`);
    assert.deepEqual(at.sight, [true, true], `the motion whose button is pressed stays in sight at ${width}`);
  }
});

test("in a browser, the chapters stay laid out as they were left, on the stage and back and when the page is opened anew", { skip, timeout: 120_000 }, async () => {
  const { seen } = await driveLayout();
  assert.deepEqual(seen.kept, { folded: true, large: true });
  assert.deepEqual(seen.stage, { list: true, fold: false }, "the lists beside the stage are there");
  const { menu, fold, size, focus } = seen.again;
  assert.deepEqual({ menu, fold, size, focus }, { menu: [], fold: "Show the menu", size: "Smaller", focus: "fold-menu" });
  assert.deepEqual(seen.anew, { list: true, menu: false, fold: "Show the menu", size: "Smaller" });
});

// ---------- The books, one after the other and side by side ----------

let compared = null;

/** Runs the page that goes from book to book and compares them, once however many tests read it. */
function driveBooks() {
  compared ??= openInBrowser("/drive.html?books", ["--disable-3d-apis"]).then(resultsOf);
  return compared;
}

// How a book is written on its button: the year, the author and the title.
const onButton = (id) => [String(BOOKS[id].year), BOOKS[id].author, BOOKS[id].title];
const [SECOND, FIRST, LESSONS] = ["arlow", "leszak", "lessons"].map((id) => onButton(id).join(""));
const COMPARE = "Compare the books";

test("in a browser, Book knowledge asks which book to study, and each book keeps its place while another is open", { skip, timeout: 120_000 }, async () => {
  const { errors, consoleLines, seen } = await driveBooks();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  const { books } = seen;
  assert.equal(books.live, false, "live knowledge has no books to pick");
  assert.deepEqual(books.names, [...BOOK_IDS.map(onButton), []], "the oldest first, and then the comparison");
  assert.deepEqual(books.opened, { shown: true, pressed: [FIRST], switchShown: true, chosen: ["library"], title: BOOK_SCENES[0].phrase.name });
  assert.deepEqual(books.second, { shown: true, pressed: [SECOND], switchShown: true, chosen: ["library"], title: ARLOW_SCENES[0].phrase.name, announced: "Arlow Gusztáv, A kardvívás, 1902" });
  const reading = { pressed: [SECOND], chosen: ["read"], at: partsOf("arlow")[4].title };
  assert.deepEqual(books.kept, [
    { pressed: [FIRST], chosen: ["library"], at: BOOK_SCENES[0].phrase.name },
    reading,
    { shown: false, chosen: ["library"] },
    reading,
  ]);
});

test("in a browser, the second book has its own movements, postures and chapters, with its own photographs", { skip, timeout: 120_000 }, async () => {
  const { books, images, badPaths } = (await driveBooks()).seen;
  assert.equal(badPaths, 0);
  assert.deepEqual(books.scenes.map(({ view, ...scene }) => scene), ARLOW_SCENES.map(sceneShown));
  assert.deepEqual(books.list, headed(ARLOW_SCENES));
  const { intro, note, groups } = BASE_SECTIONS.arlow;
  assert.deepEqual(books.base, { intro, note, camera: String(BOOK_CAMERA) });
  assert.deepEqual(books.postures, described(basesOf("arlow"), true));
  assert.deepEqual(books.groups, groups);
  const parts = partsOf("arlow");
  assert.deepEqual(books.read, {
    panels: ["chapters", "reading"],
    intro: BOOKS.arlow.intro,
    groups: BOOKS.arlow.chapters.map(({ title }) => title),
    at: { place: sectionPlace(parts[0]), title: parts[0].title, pressed: [parts[0].title] },
  });
  assert.deepEqual(books.parts, parts.map(partShown));
  // Every photograph of the postures, of the chapters and of the comparison loads at the size the page keeps for it.
  const inTopics = TOPICS.flatMap(({ sides }) => BOOK_IDS.flatMap((id) => sides[id]?.figures ?? []));
  assert.equal(images.length, 11 + 20 + inTopics.length);
  assert.deepEqual(images.filter((loaded) => !loaded), []);
});

test("in a browser, two of the books are set side by side, a topic at a time: what changed, what each shows, and where to read it", { skip, timeout: 120_000 }, async () => {
  const { compare } = (await driveBooks()).seen;
  assert.deepEqual(compare.opened, { shown: true, pressed: [COMPARE], switchShown: false, chosen: [], panels: ["chapters", "reading"], announced: COMPARE, skipTo: "#compare-panel", tab: ["book"] });
  assert.deepEqual(compare.groups, COMPARISONS.map(({ title }) => title));
  const tag = (row) => (row.both !== undefined ? "Same" : row.gap ? "In one book only" : "Changed");
  assert.deepEqual(
    compare.topics.map(({ count, ...topic }) => topic),
    COMPARISONS.flatMap(({ title: place, topics }) =>
      topics.map((topic) => {
        const at = TOPICS.indexOf(topic);
        const books = BOOK_IDS.filter((id) => topic.sides[id]);
        return {
          place,
          title: topic.title,
          pressed: [topic.title],
          summary: topic.summary,
          sides: books.map((id) => {
            const { at: parts, motions, figures = [] } = topic.sides[id];
            return {
              book: [BOOKS[id].author, `${BOOKS[id].title}, ${BOOKS[id].year}`],
              motions: motions ? [motionShown(motions)] : [],
              figures: figures.map((n) => figureCaption(BOOKS[id].figures[n])),
              read: parts.map((part) => partsOf(id).find((one) => one.id === part).title),
            };
          }),
          head: ["Point", ...books.map((id) => SECTIONS.find((section) => section.id === id).name)],
          rows: topic.rows.map((row) => [row.what, tag(row), ...(row.both !== undefined ? [row.both] : books.map((id) => row[id]))]),
          turn: [...(at > 0 ? [`Previous: ${TOPICS[at - 1].title}`] : []), ...(at < TOPICS.length - 1 ? [`Next: ${TOPICS[at + 1].title}`] : [])],
          fits: true,
        };
      }),
    ),
  );
  // How many points are the same and how many are not is said before them.
  for (const [i, { rows }] of TOPICS.entries()) {
    const n = (kind) => rows.filter((row) => tag(row) === kind).length;
    const counts = [[n("Same"), "the same"], [n("Changed"), "changed"], [n("In one book only"), "in one book only"]].filter(([many]) => many).map(([many, what]) => `${many} ${what}`);
    assert.equal(compare.topics[i].count, `${rows.length} points: ${counts.join(", ")}.`);
  }
  const before = TOPICS.at(-2);
  assert.deepEqual(compare.turned, { place: COMPARISONS.at(-1).title, title: before.title, pressed: [before.title], focus: "compare-title", announced: before.title });
});

test("in a browser, the comparison leads to a book's own words and to the stage, and keeps its topic", { skip, timeout: 120_000 }, async () => {
  const { compare } = (await driveBooks()).seen;
  const lunge = TOPICS.find(({ id }) => id === "lunge");
  const part = partsOf("leszak").find(({ id }) => id === lunge.sides.leszak.at[0]);
  assert.deepEqual(compare.toRead, { shown: true, pressed: [FIRST], switchShown: true, chosen: ["read"], at: { place: sectionPlace(part), title: part.title, pressed: [part.title] }, focus: "read-title" });
  assert.equal(compare.back, lunge.title);
  // Of a scene that is shown in part, the stage opens on the step the part begins with, in the book the scene is from.
  const [{ scene, part: steps }] = lunge.sides.arlow.motions;
  const { phrase } = PRESETS.find(({ id }) => id === scene);
  assert.deepEqual(compare.toStage, { shown: true, pressed: [SECOND], switchShown: true, chosen: ["library"], title: phrase.name, count: `${two((steps?.[0] ?? 0) + 1)} / ${two(phrase.steps.length)}`, play: "Play", announced: phrase.name });
  assert.deepEqual(compare.kept, { shown: true, pressed: [COMPARE], switchShown: false, chosen: [], title: lunge.title });
  assert.equal(compare.version.without, "");
  assert.match(compare.version.note, /^Your own version of .+ is in use here, /);
});

test("in a browser, every motion of the second book and of the comparison keeps its place and its size, on a wide page and a narrow one", { skip, timeout: 120_000 }, async () => {
  const { steady } = (await driveBooks()).seen;
  const chapters = partsOf("arlow").flatMap(({ body }) => body.flatMap(({ motions = [] }) => motions.map(motionTitle)));
  const topics = TOPICS.flatMap(({ sides }) => BOOK_IDS.flatMap((id) => (sides[id]?.motions ?? []).map(motionTitle)));
  assert.deepEqual(Object.keys(steady), ["390", "1280"]);
  for (const [width, all] of Object.entries(steady)) {
    assert.deepEqual(all.chapters.map(({ title }) => title), chapters);
    assert.deepEqual(all.topics.map(({ title }) => title), topics);
    standsStill([...all.chapters, ...all.topics], width);
    assert.deepEqual(all.fits, TOPICS.map(() => true), `${width} px wide: no topic is wider than the window`);
  }
});

// ---------- The book of lessons ----------

let taught = null;

/** Runs the page that goes through the book of lessons, once however many tests read it. */
function driveLessons() {
  taught ??= openInBrowser("/drive.html?lessons", ["--disable-3d-apis"]).then(resultsOf);
  return taught;
}

test("in a browser, the book of lessons has its own scenes and chapters, and the postures of the author's earlier book", { skip, timeout: 120_000 }, async () => {
  const { errors, consoleLines, seen } = await driveLessons();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  assert.equal(seen.badPaths, 0);
  assert.deepEqual(seen.opened, { book: [LESSONS], chosen: ["library"], title: LESSON_SCENES[0].phrase.name, announced: "Leszák Károly, Útmutatás a kardvívás csoporttanításához, 1913" });
  assert.deepEqual(seen.scenes.map(({ view, ...scene }) => scene), LESSON_SCENES.map(sceneShown));
  assert.deepEqual(seen.list, headed(LESSON_SCENES));
  const { intro, note, figureNote } = BASE_SECTIONS.lessons;
  assert.deepEqual(seen.base, { intro, note, camera: String(BOOK_CAMERA) });
  const postures = described(basesOf("lessons"), true);
  // The pictures are the earlier book's, and the words under them say so, here and not there.
  for (const { figuresPanel } of postures) if (figuresPanel?.note) figuresPanel.note = figureNote;
  assert.deepEqual(seen.postures, postures);
  assert.equal(seen.notes.here, figureNote);
  assert.notEqual(seen.notes.there, figureNote);
  assert.equal(seen.notes.name, "Tierce");
  assert.equal(seen.images.length, basesOf("lessons").flatMap(({ figures = [] }) => figures).length);
  assert.deepEqual(seen.images.filter((loaded) => !loaded), []);
  const parts = partsOf("lessons");
  assert.deepEqual(seen.numbers, parts.map(sectionNumber));
  assert.deepEqual(seen.parts, parts.map(partShown));
});

test("in a browser, a posture beside the lessons opens in their book, and a movement of the earlier book in that one", { skip, timeout: 120_000 }, async () => {
  const { seen } = await driveLessons();
  assert.deepEqual(seen.posture, { book: [LESSONS], chosen: ["base"], name: "Seconde" });
  assert.deepEqual(seen.earlier, { book: [FIRST], chosen: ["library"], title: PRESETS.find(({ id }) => id === "book-salute").phrase.name });
  assert.deepEqual(seen.kept, { book: [LESSONS], chosen: ["read"], title: "The positions, the cuts and the salute" });
  const titles = partsOf("lessons").flatMap(({ body }) => body.flatMap(({ motions = [] }) => motions.map(motionTitle)));
  assert.deepEqual(Object.keys(seen.steady), ["390", "1280"]);
  for (const [width, all] of Object.entries(seen.steady)) {
    assert.deepEqual(all.map(({ title }) => title), titles);
    standsStill(all, width);
  }
});

// ---------- Backing up and restoring ----------

let backedUp = null;

/** Runs the page that backs up, clears and restores what is kept on this device, once however many tests read it. */
function driveBackup() {
  backedUp ??= openInBrowser("/drive.html?backup").then(resultsOf);
  return backedUp;
}

const BACKUP_DATE = (made) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(new Date(made));
const BACKED_UP = { ticks: { guard: ["Feet", "Legs"] }, notes: { "posture:guard": "Weight on the back leg.", "scene:saved:one": "Smaller circles." } };
const NOT_A_BACKUP = { text: "That file is not a backup of this page, so nothing was restored.", tone: "error", emptied: true };

test("in a browser, everything kept on this device is backed up to one file, after saying when there is nothing to back up", { skip, timeout: 120_000 }, async () => {
  const { errors, consoleLines, seen } = await driveBackup();
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleLines, []);
  const out = seen.backup;
  assert.deepEqual(out.box, { shown: false, accept: ".json,application/json", type: "file", buttons: [true, true] }, "the file box is opened by its button");
  assert.deepEqual(out.empty, {
    text: "Nothing is kept on this device yet: no saved scenes, no versions of the postures, no ticks and no notes, so there is nothing to back up.",
    tone: "warn",
    offered: 0,
    keepAsked: 0,
  });
  const { file } = out.backedUp;
  assert.equal(out.backedUp.name, backupName(new Date(file.made)), "named for the day it was made");
  assert.deepEqual(out.backedUp, {
    text: `Backed up 2 scenes, your version of Guard (tierce), ticks on 1 posture, and 2 notes to ${out.backedUp.name}. Keep it somewhere safe: Restore from a file brings it back, here or in another browser.`,
    tone: "",
    offered: 1,
    name: out.backedUp.name,
    type: "application/json",
    keepAsked: 1,
    file,
  });
  assert.equal(file.kind, "moulinet-backup");
  assert.equal(file.version, 2);
  assert.deepEqual(file.scenes.map(({ id, phrase }) => [id, phrase.name]), [["two", "Second drill"], ["one", "First drill"]]);
  assert.deepEqual(file.postures, { guard: { arm: -30 } });
  assert.deepEqual({ ticks: file.ticks, notes: file.notes }, BACKED_UP);
  assert.deepEqual(out.again, { offered: 2, keepAsked: 1 }, "the browser is asked to keep the page's storage once a visit");
  assert.equal(out.revoked, true, "the file's address is taken back once the download has had time to start");
});

test("in a browser, a backup restores what a cleared browser lost, and restored again adds nothing", { skip, timeout: 120_000 }, async () => {
  const out = (await driveBackup()).seen.backup;
  const day = BACKUP_DATE(out.backedUp.file.made);
  assert.deepEqual(out.cleared, { names: [], versions: null, practised: { ticks: {}, notes: {} } });
  assert.equal(out.opened, 1, "Restore from a file opens the file box");
  assert.deepEqual(out.restored, {
    text: `Restored 2 scenes, your version of Guard (tierce), ticks on 1 posture, and 2 notes from the backup of ${day}.`,
    tone: "",
    emptied: true,
    names: ["Second drill", "First drill"],
    versions: { guard: { arm: -30 } },
    practised: BACKED_UP,
    asked: 0,
    keepAsked: 1,
    tag: true,
  });
  assert.deepEqual(out.onStage, { title: "Second drill", count: "02 / 02" });
  assert.equal(out.sceneNote, "Smaller circles.", "the first drill's note is beside it");
  assert.deepEqual(out.posture, { title: "Guard (tierce)", checked: out.posture.checked, note: "Weight on the back leg." });
  assert.match(out.posture.checked, /^2 of \d+ right$/, "the guard has its two ticks");
  assert.deepEqual(out.twice, { text: `Everything in the backup of ${day} is here already.`, tone: "", emptied: true, unchanged: true, asked: 0 });
  assert.deepEqual(out.merged, {
    text: `Restored 1 scene and 1 note from the backup of ${day}. 1 of its scenes was here already.`,
    tone: "",
    emptied: true,
    names: ["Second drill", "Mine", "First drill"],
  }, "a scene saved here is never taken away, and one that is here already is not added twice");
});

test("in a browser, restoring asks before a version of a posture here is replaced by the backup's, and keeps it unless told", { skip, timeout: 120_000 }, async () => {
  const out = (await driveBackup()).seen.backup;
  const day = BACKUP_DATE(out.backedUp.file.made);
  assert.deepEqual(out.keepMine, {
    text: `Nothing new was restored from the backup of ${day}. Your own version of Guard (tierce) is kept.`,
    tone: "",
    emptied: true,
    asked: ["Your version of Guard (tierce) on this device is not the one in the backup. Replace it with the backup's? Cancel keeps yours."],
    versions: { guard: { arm: -20 }, parry3: { blade: 100 } },
  });
  assert.deepEqual(out.takeTheirs, {
    text: `Restored your version of Guard (tierce) from the backup of ${day}. 2 of its scenes were here already.`,
    tone: "",
    emptied: true,
    asked: 2,
    versions: { guard: { arm: -30 }, parry3: { blade: 100 } },
  }, "a version only here stays");
});

test("in a browser, restoring asks before a note is added below one here that says something else, and never writes over it", { skip, timeout: 120_000 }, async () => {
  const out = (await driveBackup()).seen.backup;
  const day = BACKUP_DATE(out.backedUp.file.made);
  const asked = ["Your note on Guard (tierce) on this device is not the one in the backup. Add the backup's below yours? Cancel keeps only yours."];
  const ticks = { guard: ["Hand", "Feet", "Legs"] };
  assert.deepEqual(out.keepMyNote, {
    text: `Restored ticks on 1 posture and 1 note from the backup of ${day}. 2 of its scenes were here already. Your own note on Guard (tierce) is kept.`,
    tone: "",
    emptied: true,
    asked,
    practised: { ticks, notes: { "posture:guard": "Look up.", "scene:saved:other": "Smaller circles." } },
  }, "the note on the first drill goes to it under the id it has here");
  const notes = { "posture:guard": `Look up.\n\nFrom the backup of ${day}:\nWeight on the back leg.`, "scene:saved:other": "Smaller circles." };
  assert.deepEqual(out.bothNotes, { text: `Restored 1 note from the backup of ${day}. 2 of its scenes were here already.`, tone: "", emptied: true, asked, practised: { ticks, notes } });
  assert.deepEqual(out.bothAgain, { text: `Everything in the backup of ${day} is here already.`, tone: "", emptied: true, asked: [], practised: { ticks, notes } });
});

test("in a browser, a file that is not a backup, or one from a newer page, restores nothing, and a newer page's scenes are not backed up", { skip, timeout: 120_000 }, async () => {
  const out = (await driveBackup()).seen.backup;
  assert.deepEqual(out.notBackup, NOT_A_BACKUP);
  assert.deepEqual(out.phraseData, NOT_A_BACKUP, "a scene's phrase data is not a backup");
  assert.deepEqual(out.newer, { text: "That backup was made by a newer version of this page, so this one does not restore it. Reload the page to update it.", tone: "error", emptied: true });
  assert.equal(out.untouched, true);
  assert.deepEqual(out.newerNotes, {
    text: `Restored 2 scenes from the backup of ${BACKUP_DATE(out.backedUp.file.made)}. The ticks and the notes on this device were kept by a newer version of this page, so this one leaves them alone, and the backup's were not restored. Reload the page to update it.`,
    tone: "warn",
    emptied: true,
    names: ["Second drill", "First drill"],
    untouched: true,
  });
  assert.deepEqual(out.newerHere, {
    text: "What is kept on this device was saved by a newer version of this page, which this one cannot read whole, so it does not back it up. Reload the page to update it.",
    tone: "error",
    offered: 0,
    restore: { text: "The scenes on this device were saved by a newer version of this page, so this one leaves them alone. Reload the page to update it.", tone: "error", emptied: true },
    untouched: true,
  });
});
