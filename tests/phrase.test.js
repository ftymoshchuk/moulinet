import assert from "node:assert/strict";
import { test } from "node:test";

import { AIR_CUTS } from "../site/js/aircuts.js";
import { ARLOW_MOVEMENTS } from "../site/js/arlow-movements.js";
import { LESSON_SCENES } from "../site/js/lesson-scenes.js";
import { HAND_POSITIONS, JOINTS, POSES, PRESETS } from "../site/js/library.js";
import { MOVEMENTS } from "../site/js/movements.js";
import {
  MAX_STEP_MS,
  TEXT_KEYS,
  TEXT_LIMITS,
  buildTimeline,
  clearAdjustments,
  clearJoint,
  clip,
  clone,
  ease,
  editSpec,
  insertStep,
  mixPoses,
  newPhrase,
  parsePhrase,
  phraseToText,
  playOn,
  poseAt,
  readingPace,
  removeStep,
  resolvePose,
  samePose,
  setJoint,
  setMeta,
  setPose,
  setSolo,
  setStepField,
} from "../site/js/phrase.js";
import { SALUTES } from "../site/js/salute.js";
import { RETIRED } from "./retired-scenes.js";

// The scenes the library lists, and the ones it no longer does, which the tests keep for the longer runs of poses.
const LIBRARY = [...PRESETS, ...RETIRED];
const retired = (id) => RETIRED.find((scene) => scene.id === id).phrase;

const spans = (timeline) => timeline.steps.map((step) => [step.start, step.holdStart, step.end]);

function near(actual, expected, tolerance, message = "") {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message} ${actual} is not within ${tolerance} of ${expected}`);
}

test("each step moves for its ms, then holds; the first step does not move", () => {
  const timeline = buildTimeline({
    steps: [
      { label: "One", ms: 999, hold: 100 },
      { label: "Two", ms: 200, hold: 50 },
      { label: "Three", ms: 300 },
    ],
  });
  assert.deepEqual(spans(timeline), [
    [0, 0, 100],
    [100, 300, 350],
    [350, 650, 650],
  ]);
  assert.equal(timeline.duration, 650);
});

test("times that are missing, negative or not numbers count as zero", () => {
  const timeline = buildTimeline({
    steps: [{ hold: "soon" }, { ms: -50, hold: 20 }, { ms: "30" }, { ms: 1e400, hold: null }],
  });
  assert.deepEqual(spans(timeline), [
    [0, 0, 0],
    [0, 0, 20],
    [20, 50, 50],
    [50, 50, 50],
  ]);
});

test("the built-in phrases have the lengths the page reports", () => {
  const lengths = PRESETS.map(({ phrase }) => {
    const timeline = buildTimeline(phrase);
    return [timeline.steps.length, timeline.duration];
  });
  assert.deepEqual(lengths, [
    [8, 30340],
    [17, 33210],
    [17, 33230],
    [8, 2590],
    [6, 3140],
    [10, 4760],
    [20, 7140],
    [6, 5560],
    [6, 5560],
    [9, 6660],
    [23, 11020],
    [23, 11220],
    [23, 14900],
    [9, 8220],
    [9, 8220],
    [9, 8220],
    [9, 8220],
    [9, 8220],
    [36, 13710],
    [16, 8590],
    [11, 5580],
    [21, 10950],
    [10, 3780],
    [32, 14060],
    [15, 12840],
    [57, 19680],
    [32, 11610],
    [49, 16990],
    [28, 9500],
    [66, 21480],
    [17, 6200],
    [17, 6060],
    [42, 16150],
    [49, 16990],
    [28, 9500],
    [55, 19770],
    [49, 20130],
    [44, 13420],
    [44, 13430],
    [47, 16750],
    [38, 13980],
    [17, 9590],
    [12, 6360],
    [8, 4920],
    [8, 4920],
    [8, 4920],
    [8, 4920],
    [8, 4920],
    [39, 21730],
    [26, 11690],
    [20, 9590],
    [23, 9970],
    [17, 7870],
    [22, 9840],
    [31, 13200],
    [31, 13200],
    [12, 5020],
    [12, 5020],
    [14, 5340],
    [12, 5020],
    [12, 5020],
    [15, 6380],
    [46, 18400],
    [32, 13530],
    [24, 9550],
    [23, 9360],
    [23, 9340],
    [59, 20740],
    [41, 15090],
    [43, 15190],
    [16, 5600],
    [56, 20140],
    [40, 15040],
    [53, 19860],
    [25, 9840],
    [27, 10110],
    [6, 6100],
    [11, 10870],
    [7, 6910],
    [11, 5340],
    [17, 9110],
    [16, 6280],
    [11, 7320],
    [17, 8640],
    [15, 8460],
    [15, 7900],
    [15, 7900],
    [15, 8000],
    [15, 9220],
    [11, 13200],
    [15, 10300],
    [41, 13260],
    [16, 7000],
    [46, 16750],
    [15, 7200],
    [24, 10430],
    [15, 7100],
    [27, 14100],
    [27, 14110],
    [20, 9830],
    [20, 9820],
    [33, 16030],
    [33, 16020],
  ]);
});

test("each built-in scene says where it is from: live learning and which class or school, in the order of the classes, and then the books and which pages, each in its own order", () => {
  const SOURCES = { live: "Live learning", leszak: "Book", arlow: "Book", lessons: "Book" };
  for (const { id, section, phrase } of PRESETS) assert.equal(phrase.source, SOURCES[section], id);
  assert.deepEqual(PRESETS.map(({ phrase }) => phrase.event), [
    ...Array(3).fill("Warsaw advanced sabre, 15 Nov 2026"),
    ...Array(4).fill("Warsaw advanced sabre, 6 Dec 2026"),
    ...Array(3).fill("Borsody fencing school"),
    ...[
      ...["§10, p. 5", "§10, pp. 5–6", "§10, pp. 6–7"],
      ...[...Array(5).fill("§12, p. 12"), "§12, p. 13", "§12, p. 13"],
      ...["§14, p. 15", "§14, pp. 15–16", "§14, p. 16", "§14, p. 16", "§14, p. 16"],
      ...["p. 17", "p. 17", "pp. 17–18", "p. 18", "p. 18"].flatMap((pages) => Array(2).fill(`§15, ${pages}`)),
      ...["§16, p. 19", "§16, p. 18", ...Array(4).fill("§16, p. 19")],
      ...["§18, p. 21", "§18, p. 21"],
      ...[...Array(5).fill("§20, pp. 21–22"), "§20, p. 22"],
      ...["§21, p. 23", "§21, pp. 23–24", "§21, p. 24", "§21, p. 25", "§21, pp. 25–26"],
      ...["§22, pp. 26–27", "§22, pp. 26–27"],
      ...[...Array(6).fill("§23, p. 27"), ...Array(5).fill("§24, pp. 27–28"), ...Array(5).fill("§25, p. 28"), ...Array(4).fill("§26, p. 29")],
    ].map((where) => `Leszák Károly, Kardvívás (1906), ${where}`),
    ...[
      ...["§3, pp. 10–11", "§3, p. 11", "§3, pp. 11–13", "§3, pp. 13–15", "§3, pp. 14–17", "§3, pp. 15–16"],
      ...["§4 A, pp. 21–22", "§4 B, p. 22", "§4 C, p. 23", "§4 D, p. 23", "§4 E, pp. 23–24", "§4 F, p. 24", "§4 G, p. 24"],
      "§5, pp. 26–28",
    ].map((where) => `Arlow Gusztáv, A kardvívás (1902), ${where}`),
    ...[
      ...["Lesson 4, p. 9", "Lessons 8 and 9, p. 10", "Lesson 14, p. 12", "Lessons 15 to 17, pp. 13–14", "Lesson 19, p. 15", "Lesson 21, p. 16", "Lesson 22, p. 16"],
      ...["Lesson 30, p. 20", "Lesson 31, p. 21", "Lesson 32, p. 21", "Lesson 33, p. 22", "Lesson 63, p. 41", "Lesson 64, p. 41"],
    ].map((where) => `Leszák Károly, Útmutatás a kardvívás csoporttanításához (1913), ${where}`),
  ]);
});

test("every built-in scene can be opened and saved in the Creator: its texts fit, and it comes back from its own text as it was", () => {
  for (const { id, phrase } of PRESETS) {
    for (const key of TEXT_KEYS) assert.ok((phrase[key] ?? "").length <= TEXT_LIMITS[key], `${id}: the ${key} is ${phrase[key]?.length} characters`);
    for (const { label, ms = 0, hold = 0 } of phrase.steps) {
      assert.ok(label.length <= TEXT_LIMITS.label, `${id}: "${label}"`);
      assert.ok(ms <= MAX_STEP_MS && hold <= MAX_STEP_MS, `${id}: ${label}`);
    }
    assert.deepEqual(parsePhrase(phraseToText(phrase)), phrase, id);
  }
});

test("the built-in phrases, and the retired ones kept as test data, use only library poses, and only the moulinets and the books' movements, air cuts, salutes and commands are solo", () => {
  const moulinets = ["Moulinet to the head", "Internal moulinet, the hand pushed forward to finish the cut on the head"];
  const movements = [...MOVEMENTS, ...AIR_CUTS, ...SALUTES, ...ARLOW_MOVEMENTS, ...LESSON_SCENES.filter(({ group }) => group === "On command")].map(({ phrase }) => phrase.name);
  for (const { phrase } of LIBRARY) {
    const timeline = buildTimeline(phrase);
    assert.deepEqual(timeline.unknown, [], phrase.name);
    assert.equal(timeline.solo, [...moulinets, ...movements].includes(phrase.name), phrase.name);
  }
});

test("a fencer a step leaves out keeps the spec from the step before", () => {
  const timeline = buildTimeline({
    steps: [
      { A: { pose: "guard", x: 10 }, B: { pose: "parry3", x: 200 } },
      { ms: 100, A: { pose: "lungeHead", x: 10 } },
    ],
  });
  assert.equal(timeline.steps[1].specB, timeline.steps[0].specB);
  assert.deepEqual(timeline.steps[1].B, { ...POSES.guard, ...POSES.parry3, x: 200 });
});

test("fencers start in guard, A at 0 and B at 310, until a phrase places them", () => {
  const [step] = buildTimeline({ steps: [{ label: "Nothing yet" }] }).steps;
  assert.deepEqual(step.A, { ...POSES.guard, x: 0 });
  assert.deepEqual(step.B, { ...POSES.guard, x: 310 });
});

test("steps without a label are numbered, and an empty phrase still shows one step", () => {
  const timeline = buildTimeline({ steps: [{}, null, 7, { label: "Fourth" }] });
  assert.deepEqual(
    timeline.steps.map((step) => step.label),
    ["Step 1", "Step 2", "Step 3", "Fourth"],
  );
  const empty = buildTimeline({ steps: [] });
  assert.equal(empty.steps.length, 1);
  assert.equal(empty.steps[0].label, "Empty phrase");
  assert.equal(empty.duration, 1);
  assert.equal(buildTimeline(null).steps.length, 1);
});

test("a pose the library lacks is drawn as the guard and reported once", () => {
  const timeline = buildTimeline({
    steps: [
      { A: { pose: "flunge" }, B: { pose: "toString" } },
      { ms: 100, A: { pose: "flunge" } },
    ],
  });
  assert.deepEqual(timeline.unknown, ["flunge", "toString"]);
  assert.deepEqual(timeline.steps[1].A, { ...POSES.guard, x: 0 });
});

test("adjustments override the pose, except unknown keys and values that are not numbers", () => {
  const pose = resolvePose({ pose: "riposte", x: 12, adj: { arm: 20, blade: "40", fore: "far", hipx: 50, x: 99, lean: 1e400 } });
  assert.deepEqual(pose, { ...POSES.guard, ...POSES.riposte, arm: 20, blade: 40, x: 12 });
});

test("a position that is missing or not a finite number is 0", () => {
  assert.equal(resolvePose({ x: "left" }).x, 0);
  assert.equal(resolvePose({ x: 1e400 }).x, 0);
  assert.equal(resolvePose({}).x, 0);
  assert.equal(resolvePose("guard").x, 0);
});

test("between steps the pose eases from one keyframe to the next, then holds", () => {
  const timeline = buildTimeline({
    steps: [
      { hold: 100, A: { pose: "guard", x: 0 } },
      { ms: 200, hold: 100, ease: "linear", A: { pose: "guard", x: 100 } },
    ],
  });
  assert.equal(poseAt(timeline, 50).A.x, 0);
  assert.equal(poseAt(timeline, 50).index, 0);
  assert.equal(poseAt(timeline, 150).A.x, 25);
  assert.equal(poseAt(timeline, 150).index, 1);
  assert.equal(poseAt(timeline, 300).A, timeline.steps[1].A);
  assert.equal(poseAt(timeline, 9999).A, timeline.steps[1].A);
});

test("easing curves", () => {
  assert.equal(ease(0.5, "linear"), 0.5);
  assert.equal(ease(0.5, "snap"), 0.875);
  assert.ok(Math.abs(ease(0.5) - 0.5) < 1e-12);
  assert.ok(Math.abs(ease(0.25) - (0.5 - 0.5 * Math.cos(Math.PI / 4))) < 1e-12);
  for (const kind of ["linear", "snap", undefined]) {
    assert.equal(ease(-1, kind), 0);
    assert.equal(ease(2, kind), 1);
  }
});

test("angles take the short way round; lengths go straight", () => {
  const halfway = mixPoses({ blade: 170, hipX: 10 }, { blade: -170, hipX: 20 }, 0.5);
  assert.equal(halfway.blade, 180);
  assert.equal(halfway.hipX, 15);
  assert.equal(mixPoses({ arm: -170 }, { arm: 170 }, 0.25).arm, -175);
});

test("two poses are the same when every joint is, so a fencer who is not moving has no ghosts", () => {
  const guard = resolvePose({ pose: "guard", x: 5 });
  assert.equal(samePose(guard, resolvePose({ pose: "guard", x: 5 })), true);
  assert.equal(samePose(guard, resolvePose({ pose: "guard", x: 6 })), false, "a position");
  assert.equal(samePose(guard, resolvePose({ pose: "guard", x: 5, adj: { turn: 57 } })), false, "a joint");
  assert.equal(samePose(guard, { ...guard, extra: 1 }), false, "or a joint more");
  // A fencer a step leaves alone is mixed with himself on the way, and comes out the same.
  const timeline = buildTimeline({ steps: [{ A: { pose: "guard", x: 0 }, B: { pose: "guard", x: 300 } }, { ms: 200, A: { pose: "lungeHead", x: 0 } }] });
  const during = poseAt(timeline, timeline.steps[1].start + 90);
  assert.equal(samePose(during.B, timeline.steps[1].B), true, "B has not moved");
  assert.equal(samePose(during.A, timeline.steps[1].A), false, "A is on the way");
  assert.equal(samePose(poseAt(timeline, timeline.steps[1].start + 40).B, during.B), true, "at any moment of the move");
});

// Where each foot of a fencer is on the piste, behind and in front, and which way the fencer faces.
const FACING = { A: 1, B: -1 };
const feetOf = (pose, who) => [pose.x, pose.x + FACING[who] * pose.footF];
// How far a value read from fencer `who` moves in the millisecond round `t`.
const speedAt = (timeline, t, who, read) => read(poseAt(timeline, t + 0.5)[who]) - read(poseAt(timeline, t - 0.5)[who]);

test("a step with no hold is passed through: the body runs on through it, and comes to rest only at a step it holds", () => {
  const arm = (degrees) => ({ pose: "guard", x: 0, adj: { arm: degrees } });
  const through = buildTimeline({ steps: [{ hold: 100, A: arm(0) }, { ms: 200, A: arm(30) }, { ms: 200, hold: 100, A: arm(60) }] });
  const held = buildTimeline({ steps: [{ hold: 100, A: arm(0) }, { ms: 200, hold: 1, A: arm(30) }, { ms: 200, hold: 100, A: arm(60) }] });
  const read = (pose) => pose.arm;
  // 30 degrees in 200 ms on either side of the step: it goes through at 0.15 degrees a millisecond.
  near(speedAt(through, through.steps[1].holdStart, "A", read), 0.15, 0.003, "through the step it does not stop");
  near(speedAt(held, held.steps[1].holdStart - 0.5, "A", read), 0, 0.003, "at a step it holds, it stops");
  near(speedAt(through, through.steps[2].holdStart - 0.5, "A", read), 0, 0.003, "and at the end it comes to rest");
  near(speedAt(through, through.steps[0].holdStart + 0.5, "A", read), 0, 0.003, "as it started from rest");
  // On the way it goes only forward, from one step to the next.
  let last = -Infinity;
  for (let t = 0; t <= through.duration; t += 2) {
    const now = poseAt(through, t).A.arm;
    assert.ok(now >= last - 1e-9 && now >= 0 && now <= 60, `${now} at ${t} ms`);
    last = now;
  }
  // In the first scene the lunge in flight runs on into the landing, and the advance's lifted foot into its landing.
  const scene = buildTimeline(retired("advance-lunge-head-cut"));
  const hips = (pose) => pose.x + pose.hipX;
  for (const label of ["Lunge", "Advance: front foot lifts", "Advance: front foot lands"]) {
    const step = scene.steps.find((s) => s.label === label);
    assert.ok(speedAt(scene, step.holdStart, "A", hips) > 0.02, `${label}: the hips go on through it`);
  }
});

test("at a slow speed a scene can be slowed until each step's title can be read: a movement as one, and a step that is long enough not at all", () => {
  const arm = (value) => ({ pose: "tierce", adj: { arm: value } });
  // Two letters take 390 ms to read, which at half speed is 195 ms of the scene's own time; twenty-two take 1290, which is 645.
  const [short, long] = ["AB", "A title of 22 letters."];
  const scene = buildTimeline({
    steps: [
      { label: short, hold: 400, A: arm(0) },
      { label: short, ms: 100, A: arm(30) },
      { label: long, ms: 215, A: arm(60) },
      { label: short, ms: 100, hold: 50, A: arm(90) },
      { label: long, ms: 300, hold: 69, A: arm(0) },
    ],
  });
  const pace = readingPace(scene);
  assert.deepEqual(pace.map(({ until }) => until), [0, 400, 815, 865, 1165, 1234], "a movement through its steps is one stretch, and so is each stop");
  near(pace[1].slower, 1, 1e-9, "a step that is long enough");
  near(pace[2].slower, 3, 1e-9, "the movement, as much as its shortest step needs, 645 ms in 215");
  near(pace[3].slower, 1, 1e-9, "the stop it ends in, which is on show for long enough as it moves in");
  near(pace[4].slower, 645 / 369, 1e-9, "a move and its stop alike");
  near(pace[5].slower, 645 / 369, 1e-9);
  // Played at that pace, the time each step is on show at half speed is at least what its title takes to read.
  near(playOn(pace, 0, 400), 400, 1e-9);
  near(playOn(pace, 400, 300), 500, 1e-9, "the first step passed through is on show for 300");
  near(playOn(pace, 350, 350), 500, 1e-9, "and a frame that crosses into it is slowed only from there");
  near(playOn(pace, 1200, 10_000), 1234 + 10_000 - 34 * (645 / 369), 1e-9, "past the end it runs on, for the loop to take up");
  assert.equal(playOn([], 350, 350), 700, "with no pace it plays as it is");
  assert.deepEqual(readingPace(buildTimeline({ steps: [] })).filter(({ slower }) => !Number.isFinite(slower)), [], "an empty scene");
});

test("a joint that turns back at a step it passes through stops there, and nothing goes past the steps either side of a move", () => {
  const timeline = buildTimeline({
    steps: [
      { A: { pose: "guard", x: 0, adj: { blade: 30, hipY: 77 } } },
      { ms: 150, A: { pose: "guard", x: 0, adj: { blade: 80, hipY: 70 } } },
      { ms: 120, hold: 100, A: { pose: "guard", x: 0, adj: { blade: 40, hipY: 55 } } },
    ],
  });
  near(speedAt(timeline, timeline.steps[1].holdStart, "A", (pose) => pose.blade), 0, 0.003, "the blade turns back, so it stops");
  assert.ok(speedAt(timeline, timeline.steps[1].holdStart, "A", (pose) => pose.hipY) < -0.05, "the hips go on down through the step");
  let low = Infinity;
  for (let t = 0; t <= timeline.duration; t += 1) {
    const { blade, hipY } = poseAt(timeline, t).A;
    assert.ok(blade >= 30 - 1e-9 && blade <= 80 + 1e-9, `the blade at ${blade} at ${t} ms`);
    assert.ok(hipY <= low + 1e-9 && hipY >= 55 - 1e-9, `the hips at ${hipY} at ${t} ms`);
    low = hipY;
  }
});

test("between two steps it holds, a move eases as it always has", () => {
  const phrase = {
    steps: [
      { hold: 100, A: { pose: "guard", x: 20 }, B: { pose: "guard", x: 300 } },
      { ms: 200, hold: 100, ease: "snap", A: { pose: "parry3", x: 20 }, B: { pose: "parry5", x: 300 } },
      { ms: 200, hold: 100, ease: "linear", A: { pose: "parry5", x: 20 }, B: { pose: "extend", x: 300 } },
      { ms: 200, hold: 100, A: { pose: "extend", x: 20 }, B: { pose: "parry3", x: 300 } },
    ],
  };
  const timeline = buildTimeline(phrase);
  for (let i = 1; i < timeline.steps.length; i++) {
    const [from, to] = [timeline.steps[i - 1], timeline.steps[i]];
    for (const u of [0.1, 0.25, 0.5, 0.8, 0.95]) {
      const at = poseAt(timeline, to.start + u * (to.holdStart - to.start));
      for (const who of ["A", "B"]) {
        const expected = mixPoses(from[who], to[who], ease(u, phrase.steps[i].ease));
        for (const key of Object.keys(expected)) near(at[who][key], expected[key], 1e-9, `${who} ${key} at ${u} of step ${i + 1}`);
      }
    }
  }
});

test("a foot that stays where it is from one step to the next stays there, however the body moves through the steps round it", () => {
  for (const { phrase } of LIBRARY) {
    const timeline = buildTimeline(phrase);
    for (let i = 1; i < timeline.steps.length; i++) {
      const [from, to] = [timeline.steps[i - 1], timeline.steps[i]];
      for (const who of ["A", "B"]) {
        const [before, after] = [feetOf(from[who], who), feetOf(to[who], who)];
        for (const [foot, lift] of [[0, "liftB"], [1, "liftF"]]) {
          if (Math.abs(before[foot] - after[foot]) > 1e-9) continue;
          for (let t = to.start; t < to.holdStart; t += 3) {
            const pose = poseAt(timeline, t)[who];
            near(feetOf(pose, who)[foot], before[foot], 1e-9, `${phrase.name}, ${who}, ${lift === "liftB" ? "back" : "front"} foot at ${t} ms`);
            if (from[who][lift] === 0 && to[who][lift] === 0) assert.equal(pose[lift], 0, `and it stays on the floor at ${t} ms`);
          }
        }
      }
    }
  }
});

test("a foot that travels along the floor while the other stays is lifted on the way, and set down where it is going", () => {
  // The most each foot is lifted over the move into `label`, and its lift at either end of the move.
  const lifted = (timeline, label, who, lift) => {
    const step = timeline.steps.find((s) => s.label === label);
    let most = 0;
    for (let t = step.start; t < step.holdStart; t += 1) most = Math.max(most, poseAt(timeline, t)[who][lift]);
    return { most, ends: [poseAt(timeline, step.start)[who][lift], step[who][lift]] };
  };
  const first = buildTimeline(retired("advance-lunge-head-cut"));
  // The recovery brings the front foot back 49 cm; the advance brings the back foot up 30 cm.
  const recovery = lifted(first, "Recover to guard", "A", "liftF");
  near(recovery.most, 4, 0.01, "lifted, but no higher than the advance lifts it");
  assert.deepEqual(recovery.ends, [0, 0], "and on the floor at both ends");
  near(lifted(first, "Advance: back foot follows", "A", "liftB").most, 3, 0.01, "a tenth as high as it travels");
  assert.equal(lifted(first, "Advance: back foot follows", "A", "liftF").most, 0, "while the foot in front stays down");
  // A step that lifts the foot itself keeps its own lift, and nothing is added to it.
  const own = lifted(first, "Advance: front foot lifts", "A", "liftF").most;
  assert.ok(own <= POSES.advLift.liftF + 1e-9 && own > POSES.advLift.liftF - 0.01, `the advance lifts the foot as it says: ${own}`);
  // B faces the other way: he draws his front foot back 28 cm for face protection.
  const face = buildTimeline(retired("outside-face-cut-face-protection"));
  near(lifted(face, "A cuts at the face, B takes face protection", "B", "liftF").most, 2.8, 0.01, "B steps too");
  // A foot that moves less than 2 cm is only slid, and when both feet travel the fencer glides.
  const move = (adjA, xA = 0) => buildTimeline({ steps: [{ A: { pose: "guard", x: 0 } }, { ms: 200, hold: 100, A: { pose: "guard", x: xA, adj: adjA } }] });
  const most = (timeline, lift) => Math.max(...Array.from({ length: 200 }, (_, t) => poseAt(timeline, t).A[lift]));
  assert.equal(most(move({ footF: 85.5 }), "liftF"), 0, "a shuffle");
  assert.equal(most(move({}, 30), "liftF") + most(move({}, 30), "liftB"), 0, "a glide");
  assert.ok(most(move({ footF: 104 }), "liftF") > 1.9, "a step forward");
});

test("how far the shoulders are turned is an angle like the others: a phrase can set it, and it eases between steps", () => {
  assert.equal(POSES.guard.turn, 58, "the guard has the shoulders turned toward the camera");
  assert.equal(resolvePose({ pose: "guard", adj: { turn: 20 } }).turn, 20);
  assert.equal(resolvePose({ pose: "lungeChest" }).turn, 58, "a pose that leaves it out keeps the guard's");
  const timeline = buildTimeline({
    steps: [
      { hold: 100, A: { pose: "guard", x: 0 } },
      { ms: 200, hold: 100, ease: "linear", A: { pose: "guard", x: 0, adj: { turn: 18 } } },
    ],
  });
  assert.equal(poseAt(timeline, 200).A.turn, 38, "halfway from 58 to 18");
  assert.equal(mixPoses({ turn: 170 }, { turn: -170 }, 0.5).turn, 180, "the short way round");
});

test("the turns of the foot and the knee behind are angles like the others: the guard has them as the plates do, a phrase can set them, and they ease between steps", () => {
  assert.equal(POSES.guard.toeBack, 14, "the toe behind is turned back a little from straight at the camera");
  assert.equal(POSES.guard.kneeOut, 40, "and the knee behind is turned out toward it");
  assert.ok(POSES.guard.toeBack > 0 && POSES.guard.toeBack < 30, "turned back from the camera a little, as in the plates, and not away from it");
  // Only the stances with the heels together set either of their own, the basic stance of the 1906 book and the two of the
  // 1902 one: their feet make a right angle, the foot behind square across, which no fencing stance has. Every other pose
  // leaves them out and keeps the guard's.
  const setsOwn = Object.keys(POSES).filter((name) => name !== "guard" && ("toeBack" in POSES[name] || "kneeOut" in POSES[name]));
  assert.deepEqual(setsOwn, ["basicStance", "firstPosition", "highLine"]);
  for (const [name, own] of Object.entries(POSES)) {
    const pose = resolvePose({ pose: name });
    assert.equal(pose.toeBack, own.toeBack ?? 14, `${name}: a pose that leaves them out keeps the guard's`);
    assert.equal(pose.kneeOut, own.kneeOut ?? 40, name);
  }
  for (const name of setsOwn) assert.equal(POSES[name].toeBack, 0, `${name} has the feet at a right angle, an exact L`);
  const set = resolvePose({ pose: "lungeChest", adj: { toeBack: 20, kneeOut: 60 } });
  assert.deepEqual([set.toeBack, set.kneeOut], [20, 60]);
  // Phrase text keeps them, and reads back the same.
  const phrase = { steps: [{ A: { pose: "guard", adj: { toeBack: 20, kneeOut: 60 } } }] };
  assert.ok(phraseToText(phrase).includes('"toeBack":20') && phraseToText(phrase).includes('"kneeOut":60'));
  assert.deepEqual(parsePhrase(phraseToText(phrase)), phrase);
  const timeline = buildTimeline({
    steps: [
      { hold: 100, A: { pose: "guard", x: 0 } },
      { ms: 200, hold: 100, ease: "linear", A: { pose: "guard", x: 0, adj: { toeBack: 34, kneeOut: 60 } } },
    ],
  });
  const halfway = poseAt(timeline, 200).A;
  assert.equal(halfway.toeBack, 24, "halfway from 14 to 34");
  assert.equal(halfway.kneeOut, 50, "and from 40 to 60");
  assert.equal(mixPoses({ kneeOut: 350 }, { kneeOut: 10 }, 0.5).kneeOut, 360, "the short way round");
});

test("the turns of the sword arm across the chest are angles like the others, and ease the short way round", () => {
  assert.equal(POSES.guard.armYaw, 0, "the guard keeps the arm in the plane of its shoulder");
  assert.equal(POSES.guard.foreYaw, 0);
  assert.equal(resolvePose({ pose: "tierce" }).armYaw, 0, "a pose that leaves them out keeps the guard's");
  assert.equal(resolvePose({ pose: "sixte", adj: { armYaw: 20 } }).armYaw, 20, "a phrase can set them");
  assert.equal(mixPoses({ armYaw: 170 }, { armYaw: -170 }, 0.5).armYaw, 180, "the short way round");
  assert.equal(mixPoses({ foreYaw: 0 }, { foreYaw: 50 }, 0.5).foreYaw, 25);
  const phrase = { steps: [{ A: { pose: "guard", adj: { armYaw: 30, foreYaw: -20 } } }] };
  assert.deepEqual(parsePhrase(phraseToText(phrase)), phrase, "phrase text keeps them");
});

test("the hand turns through its positions in order, never the short way round past the fourth to the first", () => {
  // From the fourth, palm up, to the first, thumb down, the hand turns back through the third and the second.
  assert.equal(mixPoses({ hand: 90 }, { hand: -180 }, 0.5).hand, -45, "half way is the 2/3");
  assert.equal(mixPoses({ hand: -45 }, { hand: -180 }, 1 / 3).hand, -90, "from the guard toward parry 5, through the second");
});

test("the hand position's slider steps onto the positions the books name, and says which it is on", () => {
  const slider = JOINTS.find(({ key }) => key === "hand");
  assert.equal(slider.names, HAND_POSITIONS);
  // The four positions a quarter turn apart, from the first to the fourth, and the halves between them, the last past the
  // fourth. Before the first, the hand turned on the other way about has the edge where the 4/1 and the fourth have it.
  const named = Object.entries(HAND_POSITIONS).map(([value, name]) => [Number(value), name]).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(named, [[-270, "4th"], [-225, "4/1"], [-180, "1st"], [-135, "1/2"], [-90, "2nd"], [-45, "2/3"], [0, "3rd"], [45, "3/4"], [90, "4th"], [135, "4/1"]]);
  for (const [value, name] of Object.entries(HAND_POSITIONS)) {
    assert.ok(Number(value) >= slider.min && Number(value) <= slider.max, `${name} is on the slider`);
    assert.ok(Number(value) % slider.step === 0, `and the slider steps onto ${name}`);
  }
  assert.deepEqual([slider.min, slider.max], [-270, 135], "from the fourth by way of the first to past the fourth");
  // Every pose holds the sabre in a position the books name.
  for (const name of Object.keys(POSES)) assert.ok(HAND_POSITIONS[resolvePose({ pose: name }).hand], `${name}: a named position`);
});

test("each slider moves a joint the poses have, and reaches the value every pose gives it", () => {
  const keys = JOINTS.map(({ key }) => key);
  assert.equal(new Set(keys).size, keys.length, "no slider twice");
  for (const { key, min, max } of JOINTS) {
    // The position is the fencer's own, not a joint of the pose.
    if (key === "x") continue;
    assert.ok(key in POSES.guard, `${key} is not a joint of the guard, so the pose would ignore the slider`);
    for (const name of Object.keys(POSES)) {
      const value = resolvePose({ pose: name })[key];
      assert.ok(value >= min && value <= max, `${name}: ${key} is ${value}, outside the slider's ${min} to ${max}`);
    }
  }
});

test("phrase text keeps one setting per line and one step per line, and reads back the same", () => {
  for (const { phrase } of LIBRARY) {
    const text = phraseToText(phrase);
    assert.deepEqual(parsePhrase(text), phrase);
    const lines = text.split("\n");
    assert.equal(lines.length, Object.keys(phrase).length + phrase.steps.length + 3);
    assert.equal(lines.at(-3), `    ${JSON.stringify(phrase.steps.at(-1))}`);
  }
  assert.equal(phraseToText({ steps: [{ label: "Only" }] }), '{\n  "steps": [\n    {"label":"Only"}\n  ]\n}');
});

test("text that is not a phrase is refused with a reason", () => {
  assert.throws(() => parsePhrase('{"steps": ['), SyntaxError);
  for (const text of ["{}", '{"steps": []}', '{"steps": {}}', "[]", "null", "3"]) {
    assert.throws(() => parsePhrase(text), { message: 'it needs a "steps" list with at least one step' }, text);
  }
});

test("an edit to a spec the step only inherits copies it onto that step first", () => {
  const phrase = {
    steps: [
      { A: { pose: "guard", x: 0 }, B: { pose: "parry3", x: 245 } },
      { ms: 100, A: { pose: "lungeChest", x: 0 } },
    ],
  };
  const before = clone(phrase);
  const edited = editSpec(phrase, buildTimeline(phrase), 1, "B", (spec) => setJoint(spec, "arm", 12));
  assert.deepEqual(edited.steps[1].B, { pose: "parry3", x: 245, adj: { arm: 12 } });
  assert.deepEqual(edited.steps[0], phrase.steps[0]);
  assert.deepEqual(phrase, before, "the original phrase is left alone");
});

test("an edit reaches a step that is not an object, and a spec that is not one", () => {
  const phrase = { steps: [{ A: "guard" }, null] };
  const timeline = buildTimeline(phrase);
  assert.deepEqual(editSpec(phrase, timeline, 0, "A", (spec) => setJoint(spec, "x", 30)).steps[0].A, { x: 30 });
  assert.deepEqual(editSpec(phrase, timeline, 1, "A", (spec) => setPose(spec, "prep")).steps[1], { A: { pose: "prep" } });
  assert.equal(editSpec(phrase, timeline, 2, "A", () => {}), null);
  assert.equal(editSpec({ steps: [] }, buildTimeline({ steps: [] }), 0, "A", () => {}), null);
});

test("the position moves directly; every other joint is an adjustment", () => {
  const spec = { pose: "guard", x: 0, adj: { blade: 10 } };
  setJoint(spec, "x", 40);
  setJoint(spec, "arm", -5);
  assert.deepEqual(spec, { pose: "guard", x: 40, adj: { blade: 10, arm: -5 } });
  const bare = { adj: "junk" };
  setJoint(bare, "lean", 3);
  assert.deepEqual(bare, { adj: { lean: 3 } });
});

test("picking a pose or resetting drops the step's adjustments, and keeps its position", () => {
  const picked = { pose: "guard", x: 50, adj: { arm: 1 } };
  setPose(picked, "parry5");
  assert.deepEqual(picked, { pose: "parry5", x: 50 });
  const reset = { pose: "guard", x: 50, adj: { arm: 1 } };
  clearAdjustments(reset);
  assert.deepEqual(reset, { pose: "guard", x: 50 });
});

test("one adjustment can be taken off alone: that joint goes back to its pose, the others stay, and the position is not one", () => {
  const spec = { pose: "guard", x: 50, adj: { arm: 1, blade: 20, lean: 4 } };
  clearJoint(spec, "blade");
  assert.deepEqual(spec, { pose: "guard", x: 50, adj: { arm: 1, lean: 4 } }, "only blade goes");
  clearJoint(spec, "arm");
  clearJoint(spec, "lean");
  assert.deepEqual(spec, { pose: "guard", x: 50 }, "the last one takes the adjustments with it");
  clearJoint(spec, "arm");
  assert.deepEqual(spec, { pose: "guard", x: 50 }, "a joint that was not adjusted is left as it is");
  const placed = { pose: "guard", x: 50, adj: { arm: 1 } };
  clearJoint(placed, "x");
  assert.deepEqual(placed, { pose: "guard", x: 50, adj: { arm: 1 } }, "the position stays");
  const junk = { adj: "junk" };
  clearJoint(junk, "arm");
  assert.deepEqual(junk, { adj: "junk" }, "adjustments that are not a list are not touched");
  // The joint takes the value its pose gives it, not the one that was set.
  const phrase = { steps: [{ A: { pose: "parry3", x: 0, adj: { blade: 100 } } }] };
  assert.equal(buildTimeline(phrase).steps[0].A.blade, 100);
  const reset = editSpec(phrase, buildTimeline(phrase), 0, "A", (s) => clearJoint(s, "blade"));
  assert.equal(buildTimeline(reset).steps[0].A.blade, POSES.parry3.blade, "back to the pose's own");
  assert.deepEqual(phrase.steps[0].A.adj, { blade: 100 }, "the phrase it was given is left alone");
});

test("taking one adjustment off a step that only inherits its fencer copies the fencer onto that step first", () => {
  const phrase = {
    steps: [
      { A: { pose: "guard", x: 0, adj: { blade: 20, lean: 4 } } },
      { ms: 100 },
    ],
  };
  const edited = editSpec(phrase, buildTimeline(phrase), 1, "A", (spec) => clearJoint(spec, "blade"));
  assert.deepEqual(edited.steps[1].A, { pose: "guard", x: 0, adj: { lean: 4 } }, "the step has its own, without blade");
  assert.deepEqual(edited.steps[0], phrase.steps[0], "and the step it came from keeps both");
});

test("the name, source, event, reference and note come first in the text, then the camera and solo", () => {
  const phrase = { steps: [{ label: "Only" }], extra: 1, solo: true, note: "n", camera: 5, reference: "r", name: "N", event: "e", source: "s" };
  assert.deepEqual(
    phraseToText(phrase).split("\n").slice(1, 9).map((line) => line.trim().split(":")[0]),
    ['"name"', '"source"', '"event"', '"reference"', '"note"', '"camera"', '"solo"', '"extra"'],
  );
  assert.deepEqual(parsePhrase(phraseToText(phrase)), phrase, "the order is only how it is shown");
});

test("a new scene is a valid phrase: one step, both fencers in guard, no pose the library lacks", () => {
  const phrase = newPhrase();
  assert.deepEqual(parsePhrase(phraseToText(phrase)), phrase);
  const timeline = buildTimeline(phrase);
  assert.equal(timeline.steps.length, 1);
  assert.deepEqual(timeline.unknown, []);
  assert.deepEqual(timeline.steps[0].A, { ...POSES.guard, x: 0 });
  assert.deepEqual(timeline.steps[0].B, { ...POSES.guard, x: 310 });
  assert.notEqual(newPhrase().steps[0].A, phrase.steps[0].A, "each one is its own copy");
});

test("text keys are set, and removed by empty text or only spaces, and no other key is touched", () => {
  const phrase = { name: "Old", steps: [{}] };
  const before = clone(phrase);
  assert.deepEqual(setMeta(phrase, "event", "Club night").event, "Club night");
  assert.equal(setMeta(phrase, "name", "").name, undefined);
  assert.equal("name" in setMeta(phrase, "name", "   "), false);
  assert.equal("note" in setMeta(phrase, "note", undefined), false);
  assert.equal(setMeta(phrase, "name", "Budapest ").name, "Budapest ", "a space typed at the end is kept");
  assert.deepEqual(phrase, before, "the original phrase is left alone");
  for (const key of ["steps", "camera", "solo", "__proto__", "constructor"]) assert.equal(setMeta(phrase, key, "x"), null, key);
  assert.equal(setMeta(phrase, "source", "Live learning").source, "Live learning", "the source is one of them");
  assert.deepEqual(TEXT_KEYS, ["name", "source", "event", "reference", "note"]);
});

test("solo is switched on and off, and nothing else changes", () => {
  const phrase = { camera: 12, steps: [{ A: { pose: "guard" } }] };
  assert.deepEqual(setSolo(phrase, true), { ...phrase, solo: true });
  assert.deepEqual(setSolo(setSolo(phrase, true), false), phrase);
  assert.deepEqual(phrase, { camera: 12, steps: [{ A: { pose: "guard" } }] });
});

// What a step shows is its fencers' whole poses, whether it says so or inherits them.
const shown = (phrase) => buildTimeline(phrase).steps.map((step) => [step.A, step.B]);

// The built-in scenes never need a step to lean on the one before for a pose it
// was given there, so this one does: B is set in steps 2 and 4, A in 1 and 3.
const LEANING = {
  name: "Leaning",
  steps: [
    { A: { pose: "guard", x: -30 }, B: { pose: "guard", x: 200 } },
    { ms: 100, B: { pose: "parry3", x: 200 } },
    { ms: 100, A: { pose: "lungeChest", x: 0 } },
    { ms: 100, B: { pose: "riposte", x: 220 } },
    { ms: 100 },
  ],
};
const SCENES = [...LIBRARY.map(({ phrase }) => phrase), LEANING];

test("a step added after step i stands as step i does, so nothing else on the page changes", () => {
  for (const phrase of SCENES) {
    const timeline = buildTimeline(phrase);
    for (let i = 0; i < phrase.steps.length; i++) {
      const added = insertStep(phrase, timeline, i);
      assert.equal(added.index, i + 1);
      const after = shown(added.phrase);
      const before = shown(phrase);
      assert.equal(after.length, before.length + 1);
      assert.deepEqual(after.slice(0, i + 1), before.slice(0, i + 1), `${phrase.name}, after step ${i + 1}`);
      assert.deepEqual(after[i + 1], before[i], "the new step is a copy of the one it follows");
      assert.deepEqual(after.slice(i + 2), before.slice(i + 1), `${phrase.name}, steps after it`);
    }
  }
});

test("a new step moves quickly and holds briefly, has no label, and takes both fencers unless the scene is solo", () => {
  const phrase = newPhrase();
  const added = insertStep(phrase, buildTimeline(phrase), 0).phrase.steps[1];
  assert.deepEqual(added, { ms: 300, hold: 200, A: { pose: "guard", x: 0 }, B: { pose: "guard", x: 310 } });
  const solo = setSolo(phrase, true);
  assert.deepEqual(Object.keys(insertStep(solo, buildTimeline(solo), 0).phrase.steps[1]), ["ms", "hold", "A"]);
  const copy = insertStep(phrase, buildTimeline(phrase), 0).phrase;
  copy.steps[1].A.x = 99;
  assert.equal(phrase.steps[0].A.x, 0, "the copy shares nothing with the phrase");
});

test("a step cannot be added after one the phrase does not have", () => {
  const phrase = newPhrase();
  const timeline = buildTimeline(phrase);
  for (const index of [-1, 1, 0.5, NaN, undefined]) assert.equal(insertStep(phrase, timeline, index), null, String(index));
  assert.equal(insertStep({ steps: [] }, buildTimeline({ steps: [] }), 0), null);
});

test("taking out a step leaves every other as it was, even one that only inherited its poses from it", () => {
  for (const phrase of SCENES) {
    const before = shown(phrase);
    const timeline = buildTimeline(phrase);
    for (let i = 0; i < phrase.steps.length; i++) {
      const removed = removeStep(phrase, timeline, i);
      assert.deepEqual(shown(removed), [...before.slice(0, i), ...before.slice(i + 1)], `${phrase.name}, without step ${i + 1}`);
    }
  }
});

test("taking out a step copies poses onto the next one only where it needs them", () => {
  const phrase = {
    steps: [
      { A: { pose: "guard", x: 0 }, B: { pose: "guard", x: 245 } },
      { ms: 100, A: { pose: "lungeChest", x: 0 }, B: { pose: "parry3", x: 245 } },
      { ms: 100, A: { pose: "guard", x: 0 } },
      { ms: 100, A: { pose: "prep", x: 0 } },
    ],
  };
  const timeline = buildTimeline(phrase);
  // Step 3 leaned on step 2 for B, so it takes B with it; its A is its own.
  assert.deepEqual(removeStep(phrase, timeline, 1).steps[1], { ms: 100, A: { pose: "guard", x: 0 }, B: { pose: "parry3", x: 245 } });
  // Step 4 inherits B from step 3, which is untouched, and A is its own: no copies.
  assert.deepEqual(removeStep(phrase, timeline, 2).steps[2], phrase.steps[3]);
  // Where the step before shows what the removed one did, there is nothing to copy.
  const plain = { steps: [{ A: { pose: "guard", x: 0 }, B: { pose: "guard", x: 245 } }, { ms: 50, A: { pose: "prep", x: 0 } }, { ms: 50, A: { pose: "guard", x: 0 } }] };
  assert.deepEqual(removeStep(plain, buildTimeline(plain), 1).steps[1], plain.steps[2]);
  assert.deepEqual(phrase, clone(phrase), "the original phrase is left alone");
});

test("taking out the first step makes the next the start, with the poses the first had", () => {
  const phrase = {
    steps: [
      { label: "First", A: { pose: "guard", x: -30 }, B: { pose: "guard", x: 200 } },
      { label: "Second", ms: 100, A: { pose: "prep", x: -30 } },
    ],
  };
  const removed = removeStep(phrase, buildTimeline(phrase), 0);
  assert.deepEqual(removed.steps, [{ label: "Second", ms: 100, A: { pose: "prep", x: -30 }, B: { pose: "guard", x: 200 } }]);
  // A start that is what every phrase starts as needs nothing copied, solo or not.
  const solo = { solo: true, steps: [{ A: { pose: "guard", x: 0 } }, { ms: 50, A: { pose: "prep", x: 0 } }] };
  assert.deepEqual(removeStep(solo, buildTimeline(solo), 0).steps, [{ ms: 50, A: { pose: "prep", x: 0 } }]);
});

test("the only step cannot be taken out, nor one that is not there", () => {
  const phrase = newPhrase();
  assert.equal(removeStep(phrase, buildTimeline(phrase), 0), null);
  const two = insertStep(phrase, buildTimeline(phrase), 0).phrase;
  for (const index of [-1, 2, 0.5]) assert.equal(removeStep(two, buildTimeline(two), index), null, String(index));
});

test("a step's label, timing and ease are set, and removed by empty text; the step keeps its keys in order", () => {
  const phrase = { steps: [{ A: { pose: "guard" }, hold: 5 }, { ease: "snap", ms: 90, label: "Two" }] };
  const before = clone(phrase);
  let next = setStepField(phrase, 0, "label", "En garde");
  next = setStepField(next, 0, "ms", "120");
  next = setStepField(next, 0, "ease", "linear");
  assert.deepEqual(Object.keys(next.steps[0]), ["label", "ms", "hold", "ease", "A"]);
  assert.deepEqual(next.steps[0], { label: "En garde", ms: 120, hold: 5, ease: "linear", A: { pose: "guard" } });
  next = setStepField(next, 0, "label", "  ");
  next = setStepField(next, 0, "hold", "");
  next = setStepField(next, 0, "ease", "smooth");
  assert.deepEqual(next.steps[0], { ms: 120, A: { pose: "guard" } });
  assert.deepEqual(setStepField(phrase, 1, "ease", "").steps[1], { ms: 90, label: "Two" });
  assert.deepEqual(phrase, before, "the original phrase is left alone");
});

test("times are whole milliseconds, no longer than the page allows, and a time that is not one changes nothing", () => {
  const phrase = { steps: [{}, {}] };
  assert.equal(setStepField(phrase, 1, "ms", "250.6").steps[1].ms, 251);
  assert.equal(setStepField(phrase, 1, "hold", "0").steps[1].hold, 0);
  assert.equal(setStepField(phrase, 1, "hold", 1e9).steps[1].hold, MAX_STEP_MS);
  assert.equal(setStepField(phrase, 1, "ms", "1e3").steps[1].ms, 1000);
  for (const bad of ["-5", "soon", "Infinity", "NaN"]) assert.equal(setStepField(phrase, 1, "ms", bad), null, bad);
});

test("a setting that is not a step's, and a step that is not there, change nothing", () => {
  const phrase = { steps: [{}] };
  for (const key of ["A", "steps", "__proto__", "x"]) assert.equal(setStepField(phrase, 0, key, "1"), null, key);
  for (const index of [-1, 1, 0.5]) assert.equal(setStepField(phrase, index, "label", "x"), null, String(index));
  assert.equal(setStepField({ steps: {} }, 0, "label", "x"), null);
  assert.deepEqual(setStepField({ steps: [7] }, 0, "label", "x").steps, [{ label: "x" }], "a step that is not an object becomes one");
});

test("text is cut to the limit with an ellipsis, and never in the middle of a character", () => {
  assert.equal(clip("short", 10), "short");
  assert.equal(clip("exactly ten", 11), "exactly ten", "as long as it may be is not cut");
  assert.equal(clip("abcdefghij", 5), "abcd…");
  assert.equal(clip("abcdefghij", 5).length, 5, "the ellipsis counts");
  assert.equal(clip("ab😀cd", 4), "ab…", "a character of two code units is kept whole or not at all");
  assert.equal(clip("ab😀cd", 5), "ab😀…");
  assert.equal(clip("W".repeat(30000), TEXT_LIMITS.name).length, TEXT_LIMITS.name);
  assert.equal(clip("anything", 1), "…");
});

test("each kind of text has a limit, and the fields on the page hold to the same ones", () => {
  assert.deepEqual(TEXT_LIMITS, { name: 100, source: 40, event: 160, reference: 2000, note: 1000, label: 100 });
  for (const key of TEXT_KEYS) assert.ok(Number.isInteger(TEXT_LIMITS[key]) && TEXT_LIMITS[key] > 0, key);
});

test("a step's label is shown no longer than the limit, and the phrase keeps what was written", () => {
  const long = "Q".repeat(5000);
  const phrase = { steps: [{ label: long }, { label: "x".repeat(TEXT_LIMITS.label) }, { label: "Short" }, {}] };
  const labels = buildTimeline(phrase).steps.map((step) => step.label);
  assert.equal(labels[0], `${"Q".repeat(TEXT_LIMITS.label - 1)}…`);
  assert.equal(labels[1], "x".repeat(TEXT_LIMITS.label), "one as long as it may be is not cut");
  assert.deepEqual(labels.slice(2), ["Short", "Step 4"]);
  assert.equal(phrase.steps[0].label, long, "the data is not changed");
});
