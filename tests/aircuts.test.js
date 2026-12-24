// The air cuts made from the book, §15 of Leszák Károly's Kardvívás (1906), and the parry swings that go before them, §16, as
// sources/kardvivas-1906/en has them: one fencer alone. Which cuts are made from which position, with which swing and on which
// command is held to the book's lists and examples; the swings to its words; where the cuts land to the pair exercises, whose
// own tests hold that to the opponent's body; and the blade is kept clear of the fencer's own body as the page draws it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { AIR_CUTS } from "../site/js/aircuts.js";
import { gripFrame, skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { INVITATIONS } from "../site/js/movements.js";
import { buildTimeline, poseAt, resolvePose, samePose } from "../site/js/phrase.js";
import { asDrawn, bladeOf, ownBody, touch } from "./contact.js";

const CHAPTER = readFileSync(new URL("../sources/kardvivas-1906/en/04-chapter-2-fencing-stance.md", import.meta.url), "utf8").replaceAll("\\*", "").replaceAll("*", "");
const LISTS = CHAPTER.slice(CHAPTER.indexOf("## 15."), CHAPTER.indexOf("## 16."));
const PARRY_CUTS = CHAPTER.slice(CHAPTER.indexOf("## 16."));
const commandsIn = (text) => [...text.matchAll(/"(\w[^"]+!)"/g)].map((m) => m[1]);
const rowsIn = (text) => text.split("\n").filter((line) => /^\|(?!---)/.test(line)).slice(1).map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));

const POSITIONS = ["tierce", "seconde", "prime", "quarte", "quinte"];
const FOOT = 28;
const SCENES = AIR_CUTS.map(({ id, phrase }) => ({ name: id.replace("book-", ""), timeline: buildTimeline(phrase) }));
const timelineOf = (name) => SCENES.find((scene) => scene.name === name).timeline;
const commandOf = ({ label }) => label.match(/^“([^”]+!)”/)?.[1];
const commandsOf = (timeline) => timeline.steps.map(commandOf).filter(Boolean);
const invited = (position) => resolvePose({ pose: position, adj: INVITATIONS[position] });
const placed = (position) => resolvePose({ pose: position });
/** Whether two poses are the same wherever on the piste they are. */
const alike = (a, b) => samePose({ ...a, x: 0 }, { ...b, x: 0 });
const LANDS = /^(\S+) cut, in the lunge: /;
const targetOf = ({ label }) => label.match(LANDS)?.[1].toLowerCase().replace("-", " ");
const [X, Y, Z] = [0, 1, 2];

// Every cut of a scene: the command it is made on and the step before that; the steps from where the sabre starts to swing at
// the target, which is after the parry swing or the step forward if there is one (“Straight on”), to where it lands; and those
// that bring the fencer back.
const cutsOf = ({ name, timeline: { steps }, timeline }) =>
  steps.flatMap((end, last) => {
    if (!targetOf(end)) return [];
    const given = steps.findLastIndex((step, i) => i < last && commandOf(step));
    const straightOn = steps.findLastIndex(({ label }, i) => i < last && /^Straight on(:|, with)/.test(label));
    const start = Math.max(given, straightOn);
    const command = commandOf(steps[given]);
    const [, kind] = steps[start].label.match(/^Straight on, with (\w+) swing:/) ?? command.match(/with (\w+) swing/i);
    // The way back ends with the first step that is held.
    const back = steps.findIndex((step, i) => i > last && step.end > step.holdStart);
    return [{ name, where: `${name}, “${command}”`, timeline, command, kind, target: targetOf(end), before: steps[given - 1], ready: steps[start - 1], steps: steps.slice(start, last + 1), end, after: steps.slice(last + 1, back + 1) }];
  });
const CUTS = SCENES.flatMap(cutsOf);
const during = (timeline, from, to, every = 10) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => poseAt(timeline, from + i * every).A);

test("the air cuts are the book's five lists (§15): from each position its cuts in its order, each with the swing the list gives it, and its example commands", () => {
  const names = POSITIONS.flatMap((position) => [`air-cuts-${position}-circular`, `air-cuts-${position}-short`]);
  assert.deepEqual(SCENES.map(({ name }) => name).slice(0, names.length), names);
  const parts = LISTS.split("### ").slice(1);
  let listed = 0;
  for (const [i, position] of POSITIONS.entries()) {
    assert.ok(parts[i].includes(`From ${position} position`));
    const list = rowsIn(parts[i]).map(([, cut, swing, how]) => [swing === "short" ? "short" : how.split(" ")[0], cut.replace(/ cut$/, "").replace("-", " ")]);
    listed += list.length;
    const made = CUTS.filter(({ name }) => name.startsWith(`air-cuts-${position}-`));
    // What the scenes have beyond the list are cuts that the book's own examples command: with a step forward, and from tierce the
    // head cut with the outer swing.
    const examples = commandsIn(parts[i]);
    const extra = made.filter(({ command, kind, target }) => command.startsWith("Forward") || !list.some(([swing, cut]) => swing === kind && cut === target));
    assert.deepEqual(made.filter((cut) => !extra.includes(cut)).map(({ kind, target }) => [kind, target]), list, position);
    for (const { command } of extra) assert.ok(examples.includes(command), `${position}: “${command}”`);
    assert.equal(extra.length, position === "tierce" ? 2 : 1, position);
    const ours = ["circular", "short"].flatMap((kind) => commandsOf(timelineOf(`air-cuts-${position}-${kind}`)));
    // The end of the tierce example, which goes for every one of them, is at the end of the last scene.
    assert.deepEqual(examples.filter((command) => !ours.includes(command) && !["Basic stance!", "At ease!"].includes(command)), [], position);
    // Every command says the swing and the target of the cut that is made on it.
    for (const { command, kind, target, where } of made) assert.ok(command.replace("-", " ").toLowerCase().endsWith(`with ${kind} swing, ${target} cut – one!`), where);
  }
  assert.equal(listed, 40);
});

test("the parry swings with a cut are the book's (§16): its example command for command, its columns read across, its half-counters, and the commands it ends with", () => {
  const names = ["seconde", "simple", "counter-1", "counter-2", "half-counter", "with-a-step"].map((name) => `parry-cuts-${name}`);
  assert.deepEqual(SCENES.map(({ name }) => name).slice(2 * POSITIONS.length), names);
  const [, simple, counter, half] = PARRY_CUTS.split("### ");
  const example = commandsIn(simple.slice(simple.indexOf("Example:")));
  assert.equal(example.length, 13);
  assert.deepEqual(commandsOf(timelineOf(names[0])), example);
  assert.deepEqual(commandsOf(timelineOf(names[5])), commandsIn(half.slice(half.indexOf("After practising"), half.indexOf("Footnote"))));

  // Each cut with the parry before it: the invitation or the position it starts from, the one the parry ends in, and the target.
  const parried = (...scenes) =>
    CUTS.filter(({ name }) => scenes.includes(name)).map(({ command, before, ready, target }) => ({
      from: POSITIONS.find((position) => alike(before.A, invited(position)) || alike(before.A, placed(position))),
      into: POSITIONS.find((position) => alike(ready.A, invited(position))),
      target,
      command,
    }));
  const [simpleRows, counterRows, halfRows] = [simple, counter, half].map(rowsIn);
  assert.deepEqual(parried(names[1]).map(({ from, into, target }) => [from, into, target]), simpleRows);
  const counters = parried(names[2], names[3]);
  assert.deepEqual(counters.map(({ target }) => target), counterRows.map(([, , target]) => target));
  assert.deepEqual(counters.slice(0, 5).map(({ from }) => from), counterRows.slice(0, 5).map(([from]) => from));
  for (const { from, into, command } of counters) assert.ok(from === into && command.startsWith(`Counter-${from} and `), command);
  const halves = parried(names[4]);
  assert.deepEqual(halves.map(({ from, into }) => [from, `"half-counter-${into}"`]), halfRows);
  for (const { into, command } of halves) assert.ok(command.startsWith(`Half-counter-${into} and `), command);
  assert.deepEqual(halves.map(({ target }) => target), ["head", "side", "chest", "belly"]);

  // The swing after a parry is one that §15 lists from the position the parry ends in, and the short one if it lists both.
  for (const { name, kind, target, ready, where } of CUTS.filter(({ name }) => name.startsWith("parry-cuts-"))) {
    const into = POSITIONS.find((position) => alike(ready.A, invited(position)));
    assert.ok(into, `${where}: the parry swing ends in an invitation`);
    const swings = CUTS.filter((cut) => cut.name.startsWith(`air-cuts-${into}-`) && !cut.command.startsWith("Forward") && cut.target === target).map((cut) => cut.kind);
    assert.ok(swings.includes(kind) && (kind === "short" || !swings.includes("short")), `${name}, ${where}: ${kind} from ${into}, where the book has ${swings}`);
  }
});

test("every air cut lands in the full lunge, just where the same cut lands on the master in the pair exercises, with the edge leading", () => {
  const { phrase } = PRESETS.find(({ id }) => id === "book-direct-cuts-tierce");
  const exercises = [phrase, ...PRESETS.filter(({ id }) => id.startsWith("book-direct-cuts-")).map((preset) => preset.phrase)].flatMap((one) => buildTimeline(one).steps);
  for (const { where, target, timeline, end, steps } of CUTS) {
    const direct = exercises.find(({ label }) => new RegExp(`^A lunges: cut to the ${target}( \\(|$)`).test(label));
    assert.ok(alike(end.A, direct.A), `${where}: it lands as the direct cut to the ${target}`);
    assert.ok(end.end - end.holdStart >= 500, `${where}: held to be looked at`);
    // The middle of the blade goes the way the edge faces, up to where it lands.
    for (const before of [60, 30, 10]) {
      const [then, now] = [0, 5].map((ms) => poseAt(timeline, end.holdStart - before + ms).A).map((p) => ({ at: skeleton(p).at(70).map((v, i) => v + (i === X ? p.x : 0)), edge: gripFrame(skeleton(p)).e }));
      const way = now.at.map((v, i) => v - then.at[i]);
      const leading = way.reduce((sum, v, i) => sum + v * then.edge[i], 0) / Math.hypot(...way);
      assert.ok(leading > 0.6, `${where}: ${before} ms before it lands the edge leads by ${leading.toFixed(2)}`);
    }
    // The front foot goes out with the last of the swing and lands with the cut; until then both feet stand.
    const stance = placed("tierce");
    assert.deepEqual(steps.map(({ A }) => A.footF > stance.footF), steps.map((_, i) => i >= steps.length - 2), `${where}: when the front foot goes`);
  }
});

test("in a circular swing the point goes behind the body, by the left in an inner one and by the right in an outer one, and a short one comes back by the way it went", () => {
  for (const { where, kind, target, timeline, ready, steps, end } of CUTS) {
    const way = during(timeline, ready.end, end.holdStart, 5).map(skeleton);
    const behind = way.filter((J) => J.tip[X] < J.rs[X]);
    assert.ok(behind.length > 0, `${where}: the point behind the shoulders`);
    // The short swings to the head and to the inner side go back by the right: over the shoulder, and past the right temple.
    const byTheLeft = kind === "inner" || (kind === "short" && ["side", "outer face"].includes(target));
    if (kind !== "short" || target !== "head") for (const J of behind) assert.ok((byTheLeft ? 1 : -1) * J.tip[Z] > 0, `${where}: the point behind the body is ${J.tip[Z].toFixed(0)} cm to the left`);
    if (kind !== "short") continue;
    const back = steps.findIndex(({ label }) => label.startsWith("Forward along the same path")) - 1;
    // As many steps go back as come forward again; from prime the hand comes out in front of the chest before them.
    const first = 2 * back + 2 - steps.length;
    const [out, home] = [[steps[first].holdStart, steps[back].holdStart], [steps[back].end, steps.at(-2).holdStart]].map(([from, to]) => during(timeline, from, to, 4).map((p) => ({ tip: skeleton(p).tip, x: p.hipX })));
    const off = Math.max(...out.map(({ tip }) => Math.min(...home.map((there) => Math.hypot(...tip.map((v, i) => v - there.tip[i] + (i === X ? there.x - 41 : 0)))))));
    assert.ok(off < 22, `${where}: the way forward is ${off.toFixed(0)} cm from the way back`);
    const taking = (some) => some.reduce((sum, { start, holdStart }) => sum + holdStart - start, 0);
    assert.ok(taking(steps.slice(back + 1, -1)) < taking(steps.slice(first, back)), `${where}: forward is faster`);
  }
});

test("each cut starts from where it is commanded and goes back there on the next command, and the feet move only with a step or the lunge", () => {
  for (const { name, timeline } of SCENES) {
    const [first, last] = [timeline.steps[0], timeline.steps.at(-1)];
    assert.ok(POSITIONS.some((position) => alike(first.A, placed(position)) || alike(first.A, invited(position))), `${name}: it starts in a position or an invitation`);
    // The cuts from one position end as they began, so that they loop; the commands at the end of §16 end at ease.
    if (name.startsWith("air-cuts-") || name === "parry-cuts-seconde") assert.ok(alike(last.A, first.A), name);
    if (name === "parry-cuts-with-a-step") {
      const [stance, ease] = timeline.steps.slice(-2).map(({ A }) => A);
      assert.ok(alike(stance, placed("basicStance")), "the basic stance");
      for (const joint of ["footF", "hipX", "hipY", "turn", "lean", "blade"]) assert.equal(ease[joint], placed("atEase")[joint], `at ease: ${joint}`);
      assert.ok(Math.abs(skeleton(ease).tip[Y]) < 2, "at ease, the point touches the ground");
    }
    // A foot that travels is off the floor, and one that stands stays where it is, as in the footwork of movements.js.
    for (let t = 5; t <= timeline.duration; t += 5) {
      const [before, now] = [t - 5, t].map((time) => poseAt(timeline, time).A);
      for (const [foot, at, lift] of [["back", (p) => p.x, "liftB"], ["front", (p) => p.x + p.footF, "liftF"]]) {
        const travelled = Math.abs(at(now) - at(before));
        const lifted = Math.max(now[lift] ?? 0, before[lift] ?? 0);
        if (foot === "front" && travelled > 0.35) assert.ok(lifted > 0.05, `${name} at ${t} ms: the front foot slides ${travelled.toFixed(2)} cm`);
      }
    }
  }
  for (const { where, before, ready, end, after } of CUTS) {
    const [off, back] = [after[0], after.at(-1)];
    assert.equal(end.A.x, ready.A.x, `${where}: the back foot stays in the lunge`);
    assert.equal(back.A.x, end.A.x, `${where}: and on the way back`);
    assert.ok(commandOf(off), `${where}: the way back has a command`);
    // “Position!” is where the command found the fencer; any other command names the position it means.
    const [, next] = commandOf(off).match(/^(?:(\w+) )?position!$/i);
    assert.ok(alike(back.A, next ? placed(next.toLowerCase()) : before.A), `${where}, and then “${commandOf(off)}”`);
  }
  // The step forward before a cut, and the step back under a parry swing, are a foot-length.
  for (const position of POSITIONS) {
    const { steps } = SCENES.map(({ timeline }) => timeline).find((timeline) => commandsOf(timeline).some((command) => command.startsWith("Forward")) && alike(timeline.steps[0].A, placed(position)));
    const at = steps.findIndex((step) => commandOf(step)?.startsWith("Forward"));
    assert.equal(steps.at(-1).A.x - steps[at - 1].A.x, FOOT, position);
  }
  const { steps } = timelineOf("parry-cuts-with-a-step");
  const back = steps.flatMap((step, i) => (/back foot goes back/.test(step.label) ? [steps[i + 1].A.x - steps[i - 1].A.x] : []));
  assert.deepEqual(back, [-FOOT, -FOOT]);
});

test("in no air cut does the blade touch the fencer's own body, as the page draws it, at any moment", () => {
  // The scenes share their swings, so most moments come more than once: each is looked at the first time.
  const seen = new Set();
  for (const { name, timeline } of SCENES) {
    for (const { start, holdStart, label } of timeline.steps) {
      for (let t = start; t <= holdStart; t += 20) {
        const { A } = poseAt(asDrawn(timeline), t);
        const key = JSON.stringify({ ...A, x: 0 });
        if (seen.has(key)) continue;
        seen.add(key);
        const { deepest } = touch(bladeOf("A", A), ownBody("A", A), 4);
        assert.ok(deepest > 2, `${name}, ${label}, at ${t} ms: the blade is ${deepest.toFixed(1)} cm from the body`);
      }
    }
  }
});
