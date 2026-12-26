// The bind and the thrusts made from the book: §20, §22 and §23 of Leszák Károly's Kardvívás (1906), as
// sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md has them. A is the pupil and B the master. Which thrust goes
// with which invitation or bind is held to the book's tables, and the movements to its words; where the strong of one blade
// works on the weak of the other, and where a thrust arrives, to the blades and the bodies as the page draws them. The cuts
// from the bind (§§24 to 26) are in bindcuts.test.js.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { INVITATIONS } from "../site/js/movements.js";
import { inPair } from "../site/js/pairs.js";
import { buildTimeline, poseAt, resolvePose, samePose } from "../site/js/phrase.js";
import { assertClear, bladeOf, bodySurface, crossing } from "./contact.js";

const BINDS = ["tierce", "seconde", "prime", "quarte", "quinte"];
const timelineOf = (id) => buildTimeline(PRESETS.find((preset) => preset.id === `book-${id}`).phrase);
const CHAPTER = readFileSync(new URL("../sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md", import.meta.url), "utf8");
const between = (from, to) => CHAPTER.slice(CHAPTER.indexOf(from), CHAPTER.indexOf(to));
const elbow = (p) => {
  const { sh, el, hn } = skeleton(p);
  const [u, v] = [el.map((q, i) => q - sh[i]), hn.map((q, i) => q - el[i])];
  return 180 - (Math.acos(Math.min(1, u.reduce((sum, q, i) => sum + q * v[i], 0) / Math.hypot(...u) / Math.hypot(...v))) * 180) / Math.PI;
};
// The strong is the third of the blade next to the basket, the weak the third next to the point (§3).
const [STRONG, WEAK] = [88 / 3, (2 * 88) / 3];

// ---------- The thrusts, §20 and §23 ----------

/** Where a thrust arrives: the place on the body nearest the point, and which side of the arm the blade passes, at the hand and at the elbow. */
function arrives({ A, B }) {
  const blade = bladeOf("A", A);
  const tip = blade.middle(88);
  let near = { d: Infinity };
  for (const at of bodySurface("B", B)) if (tip.distanceTo(at.p) < near.d) near = { d: tip.distanceTo(at.p), ...at };
  const J = skeleton(B);
  const from = blade.middle(0);
  // In B's own frame: how far the blade is above the joint and how far to the inside of it, where it passes it.
  const passes = ([x, y, z]) => {
    const at = blade.middle((88 * (B.x - x - from.x)) / (tip.x - from.x));
    return { up: at.y - y, inside: -at.z - z };
  };
  return { near, up: tip.y - B.hipY, armpit: J.sh[1] - B.hipY - 5, hand: passes(J.hn), elbow: passes(J.el) };
}
const SIDES = {
  inside: ({ hand, elbow }) => hand.inside > 10 && elbow.inside > 10,
  outside: ({ hand }) => hand.inside < -7,
  above: ({ hand, elbow }) => hand.up > 5 && elbow.up > 3,
  below: ({ hand, elbow }) => hand.up < -5 && elbow.up < -5,
};
const rowsOf = (text, kind) => BINDS.map((name) => text.split("\n").find((line) => line.startsWith("|") && new RegExp(`"?${name}"? ${kind}`, "i").test(line)).split("|")[2].replace(/[*"\\]/g, "").trim());

test("the thrusts are the book's tables: at each invitation (§20) and at each bind (§23) the side it gives, and the point goes in there on that side of the master's arm", () => {
  const tables = { "simple-thrust": rowsOf(between("## 20.", "## 21."), "invitation"), "disengage-thrust": rowsOf(between("## 23.", "## 24."), "bind") };
  for (const [kind, rows] of Object.entries(tables)) {
    for (const [i, name] of BINDS.entries()) {
      const landing = timelineOf(`${kind}-${name}`).steps.filter(({ label }) => label.startsWith("A lunges"));
      assert.equal(landing.length, 1);
      const side = landing[0].label.match(/^A lunges: thrust (\w+)$/)[1];
      assert.ok(new RegExp(`\\b${side}\\b`, "i").test(rows[i]), `${kind} at ${name}: ${rows[i]}`);
      const where = `${kind} at ${name}, ${side}`;
      const at = arrives(landing[0]);
      assert.ok(at.near.d < 1.7 && /^spine/.test(at.near.bone) && at.near.n.x < -0.55, `${where}: the point is on the front of the trunk, ${at.near.d.toFixed(1)} cm off at ${at.near.bone}`);
      if (side !== "above") assert.ok(at.up > 0 && at.up < at.armpit, `${where}: between the armpit and the hip`);
      assert.ok(SIDES[side](at), `${where}: ${JSON.stringify([at.hand, at.elbow])}`);
      assert.ok(landing[0].end - landing[0].holdStart >= 500, `${where}: held to be looked at`);
      assert.equal(landing[0].A.hand, -90, `${where}: in the second attitude`);
    }
  }
});

test("the simple thrust is the book's three movements (§20): the sabre into the line with the arm out, the body forward on feet that stand, and the lunge", () => {
  for (const name of [...BINDS, "commands"]) {
    const { steps } = timelineOf(`simple-thrust-${name}`);
    const lines = steps.filter(({ label }) => label.includes("into the 2nd attitude, the arm out"));
    assert.equal(lines.length, name === "commands" ? 5 : 1, name);
    for (const line of lines) {
      const [before, , leaning, lunge] = steps.slice(steps.indexOf(line) - 1);
      const [J, N, body] = [skeleton(line.A), skeleton(leaning.A), skeleton(line.B)];
      assert.equal(line.A.hand, -90, `${name}: the second attitude`);
      for (const p of [line.A, leaning.A, lunge.A]) assert.ok(elbow(p) > 165, `${name}: the arm is stretched out, ${elbow(p).toFixed(0)}°`);
      for (const at of [J, N]) assert.ok(Math.abs(at.hn[1] - at.sh[1]) < 7, `${name}: the fist is as high as the shoulder, ${(at.hn[1] - at.sh[1]).toFixed(1)}`);
      // The point is aimed at the master between the armpit and the hip.
      const aim = J.at((line.B.x - line.A.x - 12 - J.hn[0]) / (J.at(1)[0] - J.at(0)[0]))[1];
      assert.ok(aim > body.hip[1] && aim < body.sh[1], `${name}: aimed ${aim.toFixed(0)} cm up`);
      for (const joint of ["footF", "x"]) assert.equal(leaning.A[joint], before.A[joint], `${name}: the feet stand`);
      assert.ok(leaning.A.lean >= 12 && leaning.A.hipX > before.A.hipX + 8, `${name}: the body leans, and the weight goes forward`);
      assert.ok(N.hip[0] < leaning.A.footF && N.hd[0] < leaning.A.footF + 5, `${name}: as far as it keeps its balance`);
      assert.equal(lunge.A.footF, 133, `${name}: a full lunge`);
      assert.equal(lunge.A.hipY, 54.6, name);
    }
  }
});

test("the thrusts with a step follow the book's five commands, each word of command taking the pupil where it says", () => {
  const { steps } = timelineOf("simple-thrust-commands");
  const text = between("## 20.", "## 21.").replaceAll("*", "");
  const rows = [...text.matchAll(/^\|\s*"([^"]+thrust!)"\s*\|\s*"([^"]+!)"/gm)].map(([, command, after]) => [command, after]);
  assert.equal(rows.length, 5);
  const said = steps.flatMap(({ label }) => label.match(/“([^”]+!)”/)?.[1] ?? []).filter((word, i, all) => word !== all[i - 1]);
  // “Forward and thrust!” comes twice, with “Position!” between.
  assert.deepEqual(said, rows.flat());
  const starts = steps.flatMap((step, i) => (/thrust!”/.test(step.label) ? [i] : []));
  for (const [i, [command, after]] of rows.entries()) {
    const line = steps.findIndex(({ label }, j) => j > starts[i] && label.includes("into the 2nd attitude"));
    const [before, ready] = [steps[starts[i] - 1], steps[line - 1]];
    assert.equal(ready.A.x - before.A.x, /forward/i.test(command) ? 28 : -28, `${command}: a foot-length`);
    assert.equal(ready.B.x - ready.A.x, 314, `${command}: the lunge reaches from there`);
    const from = command.match(/^(Seconde|Quinte)/)?.[1].toLowerCase();
    if (from) assert.ok(samePose(ready.A, resolvePose(inPair(from, ready.A.x))), `${command}: in ${from} position`);
    const back = steps.find(({ label }, j) => j > line && label.startsWith(`“${after}”`) && label.includes(" is in "));
    const position = after === "Position!" ? "tierce" : after.split(" ")[0].toLowerCase();
    assert.ok(samePose(back.A, resolvePose(inPair(position, back.A.x))), `${after} is ${position}`);
  }
  // The master gives the invitation from the first command to the last.
  for (const { B, label } of steps.slice(1, -1)) for (const [joint, value] of Object.entries(INVITATIONS.tierce)) assert.equal(B[joint], value, `${label}: ${joint}`);
});

// ---------- The bind, §22 ----------

/** Each bind in a scene: the step where the blades meet, the push and the bind itself; `binder` makes it on `bound`. */
const bindsIn = (timeline, binder = "B") =>
  timeline.steps.flatMap((end, i) => {
    const name = end.label.match(new RegExp(`^${binder} is in the (\\w+) invitation: (\\w+) bind$`));
    return name ? [{ name: name[2], invitation: name[1], end, push: timeline.steps[i - 1], meet: timeline.steps[i - 2], line: timeline.steps[i - 3] }] : [];
  });

test("a bind ends in the invitation of its name (§22): the strong of the binder's blade meets the weak of the other and pushes it out of the line, the two in contact all the way", () => {
  for (const [id, binder, bound] of [["binds-opponent", "B", "A"], ["binds-own", "A", "B"], ["disengage-thrust-forward", "B", "A"]]) {
    const timeline = timelineOf(id);
    const binds = bindsIn(timeline, binder);
    if (id.startsWith("binds")) assert.deepEqual(binds.map(({ name }) => name), BINDS, id);
    for (const { name, invitation, line, meet, end } of binds) {
      const where = `${id}, ${name}`;
      assert.equal(name, invitation);
      assert.ok(samePose(end[binder], resolvePose({ pose: name, x: end[binder].x, adj: INVITATIONS[name] })), `${where}: the invitation`);
      // In the line: the second attitude, the point on the other fencer.
      const [held, body] = [skeleton(line[bound]), skeleton(line[binder])];
      assert.equal(line[bound].hand, -90, where);
      assert.ok(held.tip[1] > body.hip[1] && held.tip[1] < body.nk[1] && Math.abs(held.tip[2]) < 21, `${where}: the point is in the line, ${held.tip.map((q) => q.toFixed(0))}`);
      const out = skeleton(end[bound]).tip;
      assert.ok(Math.hypot(out[1] - held.tip[1], out[2] - held.tip[2]) > 18, `${where}: pushed out of it by ${Math.hypot(out[1] - held.tip[1], out[2] - held.tip[2]).toFixed(0)} cm`);
      const side = crossing(bladeOf(binder, meet[binder]), bladeOf(bound, meet[bound])).side;
      for (let ms = meet.holdStart; ms <= end.end; ms += 10) {
        const now = poseAt(timeline, ms);
        const c = crossing(bladeOf(binder, now[binder]), bladeOf(bound, now[bound]));
        assert.ok(c.cross && c.side === side && c.apart > 0.45 && c.apart < 1.7, `${where} at ${ms} ms: ${c.apart.toFixed(2)} cm apart`);
        assert.ok(c.a < STRONG, `${where} at ${ms} ms: with the strong, ${c.a.toFixed(0)} cm from the basket`);
        // The weak gives a little toward the middle while it is pushed.
        assert.ok(c.b > WEAK - 6, `${where} at ${ms} ms: on the weak, ${c.b.toFixed(0)} cm from the basket`);
        if (ms >= end.holdStart) assert.ok(c.b > WEAK, `${where}: it ends on the weak`);
      }
    }
  }
});

test("your own bind and the opponent's are the same five binds with the two fencers changed about (§22), and an invitation is given without touching the blade", () => {
  const [own, theirs] = [timelineOf("binds-own"), timelineOf("binds-opponent")];
  const across = (p) => ({ ...p, x: 300 - p.x });
  assert.equal(own.steps.length, theirs.steps.length);
  for (const [i, step] of own.steps.entries()) assert.ok(samePose(step.A, across(theirs.steps[i].B)) && samePose(step.B, across(theirs.steps[i].A)), step.label);
  assert.match(own.steps.find(({ label }) => /strong/.test(label)).label, /^The strong of A's blade meets the weak of B's$/);
  for (const name of BINDS) {
    for (const kind of ["simple-thrust", "direct-cuts"]) {
      const given = timelineOf(`${kind}-${name}`).steps.find(({ label }) => label.startsWith("B gives the invitation"));
      const { apart } = crossing(bladeOf("A", given.A), bladeOf("B", given.B));
      assert.ok(apart > 3, `${kind} at ${name}: ${apart.toFixed(1)} cm apart`);
    }
  }
});

// ---------- The disengage thrust, §23 ----------

test("the disengage thrust goes round the master's basket to the other side while the arm stretches forward (§23), and the master's sabre stays in the bind", () => {
  for (const name of [...BINDS, "forward"]) {
    const timeline = timelineOf(`disengage-thrust-${name}`);
    const [{ end }] = bindsIn(timeline);
    const landing = timeline.steps.find(({ label }) => label.startsWith("A lunges"));
    const start = timeline.steps[timeline.steps.findIndex(({ label }) => label.startsWith("The point goes round")) - 1];
    assert.ok(elbow(start.A) < elbow(landing.A) - 10 && elbow(landing.A) > 165, `${name}: the arm stretches from ${elbow(start.A).toFixed(0)}° to ${elbow(landing.A).toFixed(0)}°`);
    let before = null;
    let round = 0;
    for (let ms = start.end; ms <= landing.holdStart; ms += 5) {
      const now = poseAt(timeline, ms);
      assert.ok(samePose(now.B, end.B), `${name}: the master stands still`);
      const c = crossing(bladeOf("A", now.A), bladeOf("B", now.B));
      if (before && before.side !== c.side && Math.abs(c.b) < 200) {
        round += 1;
        assert.ok(c.b < 6, `${name}: past the hand and not past the blade, ${c.b.toFixed(0)}`);
      }
      before = c;
    }
    assert.equal(round % 2, 1, `${name}: it arrives on the other side`);
    // Back in tierce position, and the scene ends as it began.
    assert.ok(samePose(timeline.steps.find(({ label }) => label.startsWith("“Position!”")).A, resolvePose(inPair("tierce", 0))), name);
    const [first, last] = [timeline.steps[0], timeline.steps.at(-1)];
    assert.ok(samePose(first.A, last.A) && samePose(first.B, last.B), name);
  }
});

test("joined to a step forward (§23) the pupil's sabre does not leave the master's: the point sinks and goes forward along it, the master's sabre stays in its place, and only then comes the spiral", () => {
  const timeline = timelineOf("disengage-thrust-forward");
  const [{ end }] = bindsIn(timeline);
  const step = timeline.steps.find(({ label }) => label.startsWith("“Forward”"));
  const followed = timeline.steps[timeline.steps.indexOf(step) + 1];
  assert.equal(followed.A.x - end.A.x, 28, "a foot-length");
  const [from, to] = [skeleton(end.A), skeleton(followed.A)];
  assert.ok(to.tip[0] + 28 > from.tip[0] + 5, "the point goes forward");
  assert.ok(skeleton(step.A).tip[1] < from.tip[1] - 1 && to.tip[1] < from.tip[1] - 2, "and sinks");
  for (let ms = end.holdStart; ms <= followed.end; ms += 10) {
    const now = poseAt(timeline, ms);
    assert.ok(samePose(now.B, end.B), "the master's sabre stays where it is");
    const c = crossing(bladeOf("A", now.A), bladeOf("B", now.B));
    assert.ok(c.cross && c.apart > 0.45 && c.apart < 2, `at ${ms} ms the blades are ${c.apart.toFixed(2)} cm apart`);
  }
  assert.match(timeline.steps[timeline.steps.indexOf(followed) + 1].label, /^The point goes round/);
});

const seen = new Set();
for (const [what, ids] of [
  ["the simple thrusts", [...BINDS, "commands"].map((name) => `simple-thrust-${name}`)],
  ["the binds", ["binds-own", "binds-opponent"]],
  ["the disengage thrusts", [...BINDS, "forward"].map((name) => `disengage-thrust-${name}`)],
]) {
  test(`in ${what} no blade goes into a body or a basket, or through the other blade, at any moment`, () => {
    for (const id of ids) assertClear(timelineOf(id), id, seen);
  });
}
