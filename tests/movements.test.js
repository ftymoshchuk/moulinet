// The movements one fencer practises alone, made from the book: the sabre swings (§10), the parry swings (§12) and the foot
// and body movements (§14) of Leszák Károly's Kardvívás (1906), as sources/kardvivas-1906/en has them. Each is held to the
// book's words: where a swing passes and where it ends, which way a circle starts, which foot moves first; and the blade is
// kept clear of the fencer's own body as the page draws it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { gripFrame, skeleton } from "../site/js/figure.js";
import { PRESETS } from "../site/js/library.js";
import { INVITATIONS, MOVEMENTS } from "../site/js/movements.js";
import { buildTimeline, poseAt, resolvePose, samePose } from "../site/js/phrase.js";
import { asDrawn, bladeOf, ownBody, touch } from "./contact.js";

const translation = (file, from, to) => {
  const text = readFileSync(new URL(`../sources/kardvivas-1906/en/${file}`, import.meta.url), "utf8");
  return text.slice(text.indexOf(`## ${from}.`), text.indexOf(`## ${to}.`)).replaceAll("*", "");
};
const PARRIES = translation("03-chapter-1-basic-stance.md", 12, 13);
const FOOTWORK = translation("04-chapter-2-fencing-stance.md", 14, 15);

const POSITIONS = ["tierce", "seconde", "prime", "quarte", "quinte"];
const timelineOf = (name) => buildTimeline(MOVEMENTS.find(({ id }) => id === `book-${name}`).phrase);
/** The figure at every moment from one time to another. */
const during = (timeline, from, to, every = 10) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => poseAt(timeline, from + i * every).A);
/** How long a step is held once it is reached. */
const held = ({ holdStart, end }) => end - holdStart;
const minus = (a, b) => a.map((v, i) => v - b[i]);
const angle = (a, b) => (Math.acos(a.reduce((sum, v, i) => sum + v * b[i], 0) / Math.hypot(...a) / Math.hypot(...b)) * 180) / Math.PI;
const elbow = (J) => angle(minus(J.sh, J.el), minus(J.hn, J.el));
const armToBlade = (J) => angle(minus(J.el, J.hn), minus(J.tip, J.hn));
// In the fencer's own frame x is toward the opponent, y up, and z to the left of a right-handed fencer.
const [X, Y, Z] = [0, 1, 2];

function within(value, low, high, message) {
  assert.ok(value >= low && value <= high, `${message}: ${value.toFixed(1)} is not from ${low} to ${high}`);
}

test("the movements come first, then the air cuts, the salute and the pair exercises, in the book's order and under a heading for each kind, and one fencer makes them", () => {
  const book = PRESETS.filter(({ section }) => section === "leszak");
  assert.deepEqual(book.slice(0, MOVEMENTS.length), MOVEMENTS);
  assert.deepEqual(book.map(({ id }) => id.replace("book-", "")), [
    ...["inner-swings", "outer-swings", "short-swings"],
    ...POSITIONS.map((from) => `parry-swings-${from}`),
    ...["counter-parry-swings", "half-counter-parry-swings"],
    ...["steps", "lunges", "jumps", "footwork-combined", "knees-and-lean"],
    ...POSITIONS.flatMap((from) => [`air-cuts-${from}-circular`, `air-cuts-${from}-short`]),
    ...["seconde", "simple", "counter-1", "counter-2", "half-counter", "with-a-step"].map((name) => `parry-cuts-${name}`),
    ...["salute", "salute-no-guest"],
    ...[...POSITIONS, "commands"].map((name) => `simple-thrust-${name}`),
    ...POSITIONS.map((invitation) => `direct-cuts-${invitation}`),
    ...["binds-own", "binds-opponent"],
    ...[...POSITIONS, "forward"].map((name) => `disengage-thrust-${name}`),
    ...["disengage-cuts", "swung-cuts"].flatMap((cuts) => POSITIONS.map((bind) => `${cuts}-${bind}`)),
    ...["tierce", "quarte", "seconde", "prime"].map((bind) => `angle-cuts-${bind}`),
  ]);
  const PAIRS = ["simple thrusts", "direct cuts", "binds", "disengage thrusts", "disengage cuts", "swung cuts", "angle cuts (coupé)"];
  // Each group is one run in the list, so that its heading stands over all of it.
  const runs = book.map(({ group }) => group).filter((group, i, all) => group !== all[i - 1]);
  assert.deepEqual(runs, ["Sabre swings", "Parry swings", "Foot and body movements", "Air cuts", "Parry swings with cuts", "The salute", ...PAIRS.map((kind) => `Pair exercises: ${kind}`)]);
  for (const { id, phrase } of MOVEMENTS) assert.equal(buildTimeline(phrase).solo, true, id);
  // The swings are made in the basic stance, and all the rest in the fencing stance, on two feet that stand still unless it is
  // the feet that are practised.
  for (const { id, group, phrase } of MOVEMENTS) {
    const { steps } = buildTimeline(phrase);
    const stance = resolvePose({ pose: group === "Sabre swings" ? "basicStance" : "tierce" });
    if (group === "Foot and body movements") assert.equal(steps[0].A.footF, stance.footF, id);
    else for (const { A, label } of steps) for (const joint of ["footF", "hipX", "hipY"]) assert.equal(A[joint], stance[joint], `${id}, ${label}: ${joint}`);
  }
});

test("in no movement does the blade touch the fencer's own body, as the page draws it, at any moment", () => {
  for (const { id, phrase } of MOVEMENTS) {
    const timeline = buildTimeline(phrase);
    for (const { start, holdStart, label } of timeline.steps) {
      // Up to where the step is reached: while it is held nothing moves.
      for (let t = start; t <= holdStart; t += 20) {
        const { A } = poseAt(asDrawn(timeline), t);
        const { deepest } = touch(bladeOf("A", A), ownBody("A", A), 4);
        assert.ok(deepest > 2, `${id}, ${label}, at ${t} ms: the blade is ${deepest.toFixed(1)} cm from the body`);
      }
    }
  }
});

// ---------- §10 ----------

// The swings of a scene: each from the stance it starts in to the step it ends on.
const swingsOf = (name) => {
  const timeline = timelineOf(name);
  return timeline.steps
    .filter(({ label }) => /^(Inner|Outer|Short) swing to the /.test(label))
    .map((end) => {
      const last = timeline.steps.indexOf(end);
      const first = timeline.steps.findLastIndex(({ label }, i) => i < last && /basic stance/i.test(label));
      return { to: end.label.match(/swing to the (\w+)/)[1], timeline, end, steps: timeline.steps.slice(first + 1, last + 1), way: during(timeline, timeline.steps[first].end, end.holdStart).map(skeleton) };
    });
};
const [INNER, OUTER, SHORT] = ["inner-swings", "outer-swings", "short-swings"].map(swingsOf);

test("each swing ends as the book says (§10): the arm out, the basket level with the shoulder, and the edge and the point as it has them for each target", () => {
  assert.deepEqual([INNER, OUTER, SHORT].map((swings) => swings.map(({ to }) => to)), [["head", "side", "face"], ["head", "chest", "face"], ["head", "side", "face"]]);
  const ends = (swing) => ({ J: skeleton(swing.end.A), edge: gripFrame(skeleton(swing.end.A)).e, name: swing.end.label });
  for (const swing of [...INNER, ...OUTER, ...SHORT]) {
    const { J, name } = ends(swing);
    within(elbow(J), 175, 180, `${name}: the elbow`);
    assert.ok(held(swing.end) > 0, `${name}: it is held`);
    if (swing.to !== "face") within(J.hn[Y] - J.sh[Y], -2, 2, `${name}: the basket over the right shoulder`);
    // The basket at chin height, or for the swing from the right "higher" than to the chest.
    else within(J.hd[Y] - J.hn[Y], 0, 12, `${name}: the basket under the middle of the head`);
  }
  // To the head: the edge forward and down, the blade up at an obtuse angle to the arm.
  for (const swing of [INNER[0], OUTER[0]]) {
    const { J, edge, name } = ends(swing);
    within(armToBlade(J), 100, 165, `${name}: the arm and the blade`);
    assert.ok(edge[X] > 0.5 && Math.abs(edge[Z]) < 0.1 && J.tip[Y] > J.hn[Y] + 30, name);
  }
  // To the side: the edge up to the right, and in the circular swing the point as high as the right hip.
  for (const swing of [INNER[1], SHORT[1]]) {
    const { J, edge, name } = ends(swing);
    assert.ok(edge[Y] > 0.3 && edge[Z] < -0.3, `${name}: ${edge}`);
    within(J.tip[Y] - J.hip[1], -6, 6, `${name}: the point over the hip`);
  }
  // To the face from the left: the sabre level, the edge to the right, and in the short swing slanting up to the right.
  for (const [swing, up] of [[INNER[2], false], [SHORT[2], true]]) {
    const { J, edge, name } = ends(swing);
    within(J.tip[Y] - J.hn[Y], -2, 2, `${name}: the point over the basket`);
    assert.ok(edge[Z] < -0.6 && (up ? edge[Y] > 0.6 : Math.abs(edge[Y]) < 0.1), `${name}: ${edge}`);
  }
  // To the chest: the edge down to the left, the blade out to the right at an obtuse angle; to the face the same, higher.
  for (const swing of OUTER.slice(1)) {
    const { J, edge, name } = ends(swing);
    within(armToBlade(J), 100, 165, `${name}: the arm and the blade`);
    assert.ok(J.tip[Z] < J.hn[Z] - 20 && edge[Y] < -0.5 && edge[Z] > 0.5, `${name}: ${edge}`);
  }
  assert.ok(ends(OUTER[2]).J.tip[Y] > ends(OUTER[1]).J.tip[Y] + 15, "to the face is higher than to the chest");
  // The short swing to the head goes back to where it began.
  assert.ok(samePose(SHORT[0].steps[0].A, SHORT[0].end.A));
});

test("in every swing the elbow bends and the point goes behind the body, an inner one round by the left and an outer one by the right", () => {
  for (const [swings, side] of [[INNER, 1], [OUTER, -1], [SHORT.slice(1), 1]]) {
    for (const { way, end } of swings) {
      within(Math.min(...way.map(elbow)), 40, 90, `${end.label}: the elbow at its most bent`);
      const behind = way.filter((J) => J.tip[X] < J.rs[X]);
      assert.ok(behind.length > 0, `${end.label}: the point behind the shoulders`);
      for (const J of behind) assert.ok(side * J.tip[Z] > 40, `${end.label}: the point behind the body is ${J.tip[Z].toFixed(0)} cm to the left`);
      const reach = Math.max(...way.map((J) => -side * J.tip[Z]));
      assert.ok(reach < 62, `${end.label}: it does not go round by the other side (${reach.toFixed(0)} cm)`);
    }
  }
  const height = ({ way }, z) => way.filter((J) => J.tip[X] < J.sh[X] + 45 && z * J.tip[Z] > 40).map((J) => J.tip[Y]);
  // Inner to the head: down in front of the left hip first, then up past the chest and the face. To the side: the other way.
  const [head, side, face] = INNER.map((swing) => height(swing, 1));
  assert.ok(head[0] < 105 && head.at(-1) > 170, `to the head: from ${head[0].toFixed(0)} cm up to ${head.at(-1).toFixed(0)}`);
  assert.ok(side[0] > 170 && side.at(-1) < 105, `to the side: from ${side[0].toFixed(0)} cm down to ${side.at(-1).toFixed(0)}`);
  // To the face: all of it at the height of the face and the left shoulder, never under it.
  const { rs } = skeleton(INNER[2].end.A);
  assert.ok(Math.min(...face) > rs[Y] - 5, `to the face: no lower than ${Math.min(...face).toFixed(0)} cm`);
  // To the chest and the face from the right: from the right temple, the forearm at an acute angle and the upper arm level.
  for (const { steps, end } of OUTER.slice(1)) {
    const J = skeleton(steps.find(({ label }) => label.startsWith("To the right temple")).A);
    within(elbow(J), 40, 90, `${end.label}: the elbow at the temple`);
    within(J.el[Y] - J.sh[Y], -6, 6, `${end.label}: the upper arm`);
    assert.ok(J.hn[Z] < 0 && Math.abs(J.hn[Y] - J.hd[Y]) < 20, `${end.label}: the hand is by the right temple`);
  }
  // The body arches for the outer swings, and stays as it is for the inner ones.
  for (const { steps } of OUTER) assert.ok(steps.some(({ A }) => A.lean < -4) && steps.at(-1).A.lean === INNER[0].end.A.lean);
  for (const { steps } of INNER) assert.ok(steps.every(({ A }) => A.lean === steps[0].A.lean));
  // The shoulders give with the arm, no more than a few degrees: the sword shoulder forward as the sabre goes round by the left,
  // back as it goes round by the right, and as in the basic stance when the arm is out.
  const { turn } = resolvePose({ pose: "basicStance" });
  for (const [swings, way] of [[INNER, 1], [OUTER, -1]]) {
    for (const { steps } of swings) {
      const given = steps.map(({ A }) => way * (A.turn - turn));
      assert.ok(Math.max(...given) >= 6 && Math.max(...given) <= 10, `${steps.at(-1).label}: the shoulders give ${Math.max(...given)}°`);
      assert.ok(Math.min(...given) >= -2, `${steps.at(-1).label}: and only that way`);
    }
  }
});

test("a short swing comes forward along the path it went back by, faster, from the movement the book photographs", () => {
  for (const [i, { steps, timeline, end }] of SHORT.entries()) {
    const at = steps.findIndex(({ label }) => label.includes(`(the book's Fig. ${4 + i})`));
    const back = steps[at];
    assert.ok(held(back) >= 500, `${end.label}: the photographed movement is held`);
    assert.ok(end.holdStart - back.end < back.holdStart - steps[0].end, `${end.label}: forward is faster`);
    // Every place the point goes through on its way back is near one it goes through on its way forward, until the end.
    const [there, here] = [[steps[0].end, back.holdStart], [back.end, end.holdStart]].map(([from, to]) => during(timeline, from, to, 5).map((p) => skeleton(p).tip));
    const off = Math.max(...there.slice(Math.floor(there.length / 3)).map((p) => Math.min(...here.map((q) => Math.hypot(...minus(p, q))))));
    assert.ok(off < 15, `${end.label}: the way forward is ${off.toFixed(0)} cm from the way back`);
  }
  const [four, five, six] = SHORT.map(({ steps }) => skeleton(steps.find(({ label }) => label.includes("the book's Fig.")).A));
  // Fig. 4: behind the back, the forearm bent at an acute angle, and the point as high as the middle of the left upper arm.
  assert.ok(four.tip[X] < four.rs[X] - 20 && elbow(four) < 90 && four.el[Y] > four.sh[Y] + 5);
  within(four.tip[Y], (four.rs[Y] + four.re[Y]) / 2 - 5, four.rs[Y] + 22, "Fig. 4: the point, by the left upper arm");
  // Fig. 5: the elbow as high as the shoulder, the blade slanting down toward the left.
  within(five.el[Y] - five.sh[Y], -4, 4, "Fig. 5: the elbow and the shoulder");
  assert.ok(five.tip[Y] < five.hn[Y] - 20 && five.tip[Z] > five.hn[Z] + 40);
  // Fig. 6: shoulder, elbow, hand and point in one level plane, and the point backward.
  for (const joint of ["el", "hn", "tip"]) within(six[joint][Y] - six.sh[Y], -4, 4, `Fig. 6: ${joint} and the shoulder`);
  assert.ok(six.tip[X] < six.rs[X] - 20);
});

// ---------- §12 ----------

const invited = (position) => resolvePose({ pose: position, x: 60, adj: INVITATIONS[position] });
const covers = (position) => {
  const [, words] = PARRIES.match(new RegExp(`after (?:the )?"${position}(?: parry swing)?",?(?: our)? (?:the )?([^;,]+?)(?: are protected)?;`));
  return words.replace(/ ones$/, " openings");
};

test("the simple parry swings are the book's twenty: from each position into the other four and back, each covering what the book says it covers", () => {
  const made = [];
  for (const from of POSITIONS) {
    const { steps } = timelineOf(`parry-swings-${from}`);
    assert.ok(samePose(steps[0].A, resolvePose({ pose: from, x: 60 })), `${from}: it starts from the position`);
    for (let i = 1; i < steps.length; i += 2) {
      const into = POSITIONS.find((position) => steps[i].label.toLowerCase().startsWith(`${position} parry swing`));
      made.push(`${from} ${into}`);
      assert.ok(steps[i].label.endsWith(`: the ${covers(into).replace(/^the /, "")} ${into === "quinte" ? "is" : "are"} covered`), steps[i].label);
      assert.ok(samePose(steps[i].A, invited(into)), `${from} into ${into}`);
      assert.ok(samePose(steps[i + 1].A, invited(from)), `${from} into ${into}, and back`);
    }
  }
  assert.deepEqual(made.toSorted(), POSITIONS.flatMap((from) => POSITIONS.filter((into) => into !== from).map((into) => `${from} ${into}`)).toSorted());
  // It is a parry swing because the point goes further out of the line than in the position.
  for (const position of POSITIONS) {
    const [placed, swung] = [resolvePose({ pose: position }), invited(position)].map((p) => skeleton(p).tip[Z]);
    assert.ok(["tierce", "seconde"].includes(position) ? swung < placed - 10 : swung > placed, `${position}: ${placed.toFixed(0)} to ${swung.toFixed(0)} cm`);
  }
});

test("a counter-parry swing is one whole circle back into its invitation, started the way the book says, and a half-counter is the first half of one", () => {
  const timeline = timelineOf("counter-parry-swings");
  const list = PARRIES.slice(PARRIES.indexOf("This arc is"), PARRIES.indexOf("### C)"));
  // Which way the words of the book's list go: up and down, in to the left and out to the right, and back toward the fencer.
  const WAYS = { up: [Y, 1], upward: [Y, 1], down: [Y, -1], downward: [Y, -1], inward: [Z, 1], outward: [Z, -1], myself: [X, -1] };
  const circles = {};
  for (const position of POSITIONS) {
    const last = timeline.steps.findIndex(({ label }) => label.startsWith(`Back in the ${position} invitation`));
    const first = timeline.steps.findLastIndex((step, i) => i < last && held(step) > 0);
    const [start, end] = [timeline.steps[first], timeline.steps[last]];
    for (const step of [start, end]) assert.ok(samePose(step.A, invited(position)), `${position}: ${step.label}`);
    const tips = during(timeline, start.end, end.holdStart, 5).map((p) => skeleton(p).tip);
    const ways = list.match(new RegExp(`From ${position}: (.+)`))[1].match(/\w+/g).filter((word) => word in WAYS);
    assert.ok(ways.length === 2, `${position}: ${ways}`);
    // The point goes each of those ways in the first half of the circle, before it goes the other way.
    for (const way of ways) {
      const [axis, sign] = WAYS[way];
      const gone = tips.slice(0, Math.ceil(tips.length / 2)).map((tip) => sign * (tip[axis] - tips[0][axis])).find((d) => Math.abs(d) > 5);
      assert.ok(gone > 0, `${position}: the point goes ${way} first`);
    }
    // Seen along the piste it goes once round its middle, and no more.
    const middle = [Y, Z].map((axis) => (Math.max(...tips.map((tip) => tip[axis])) + Math.min(...tips.map((tip) => tip[axis]))) / 2);
    const turned = tips.map((tip) => Math.atan2(tip[Y] - middle[0], tip[Z] - middle[1]));
    const round = turned.slice(1).reduce((sum, a, i) => sum + Math.atan2(Math.sin(a - turned[i]), Math.cos(a - turned[i])), 0);
    within(Math.abs(round) / (2 * Math.PI), 0.97, 1.03, `${position}: how many times round`);
    circles[position] = { steps: timeline.steps.slice(first + 1, last), round };
  }
  // Down on the outside is the same way round as up on the inside.
  assert.deepEqual(POSITIONS.map((position) => Math.sign(circles[position].round)), [1, -1, 1, -1, -1].map((way) => way * Math.sign(circles.tierce.round)));

  const halves = PARRIES.slice(PARRIES.indexOf("| From | Into |")).split("\n").slice(2, 6).map((row) => row.split("|").slice(1, 3).map((cell) => cell.trim()));
  const { steps } = timelineOf("half-counter-parry-swings");
  const made = [];
  for (const [i, { label }] of steps.entries()) {
    const into = label.match(/^Half-counter-(\w+):/)?.[1];
    if (!into) continue;
    const from = POSITIONS.find((position) => samePose(steps[i - 1].A, invited(position)));
    made.push([from, into]);
    const half = steps.findIndex(({ label }, j) => j > i && label === "Half the circle is made");
    // Its steps are the counter's own, up to about the middle of it.
    steps.slice(i, half).forEach(({ A }, j) => assert.ok(samePose(A, circles[from].steps[j].A), `${from} into ${into}: step ${j + 1}`));
    assert.ok(steps[half + 1].label.startsWith(`The shortest way into ${into}`) && samePose(steps[half + 1].A, invited(into)), `${from} into ${into}`);
  }
  assert.deepEqual(made, halves);
});

// ---------- §14 ----------

// Where the feet are on the piste, and how far off it.
const feet = (p) => ({ back: p.x, front: p.x + p.footF, lifted: { back: p.liftB ?? 0, front: p.liftF ?? 0 } });
const FEET = ["steps", "lunges", "jumps", "footwork-combined", "knees-and-lean"];
const STANCE = resolvePose({ pose: "tierce" });

test("every command of the book's foot and body movements is carried out (§14), in the book's order", () => {
  const commands = [...FOOTWORK.replace(/\s+/g, " ").matchAll(/"(\w[^"]+!)"/g)].map((m) => m[1]);
  const ours = FEET.flatMap((name) => timelineOf(name).steps.map(({ label }) => label)).join(" ").replaceAll(" … … ", " ");
  const missing = [...new Set(commands)].filter((command) => !ours.includes(`“${command}”`));
  assert.ok(commands.length >= 14);
  assert.deepEqual(missing, []);
});

test("a foot that travels is off the floor, and one that stands stays where it is", () => {
  for (const name of FEET) {
    const timeline = timelineOf(name);
    for (let t = 5; t <= timeline.duration; t += 5) {
      const [before, now] = [t - 5, t].map((time) => feet(poseAt(timeline, time).A));
      for (const foot of ["back", "front"]) {
        const travelled = Math.abs(now[foot] - before[foot]);
        // It may slide a little as it lands or leaves, and not more.
        if (travelled > 0.35) assert.ok(Math.max(now.lifted[foot], before.lifted[foot]) > 0.05, `${name} at ${t} ms: the ${foot} foot slides ${travelled.toFixed(2)} cm`);
      }
      assert.ok(now.front - now.back > 60, `${name} at ${t} ms: the feet are ${(now.front - now.back).toFixed(0)} cm apart`);
    }
  }
});

test("the steps, the lunges and the jumps are made as the book says (§14): which foot goes first, how far, and how the lunge stands", () => {
  const FOOT = 28;
  const starts = (steps, command) => steps.findIndex(({ label }) => label.includes(command));
  const moved = (before, after) => [after.A.x - before.A.x, after.A.x + after.A.footF - before.A.x - before.A.footF].map(Math.round);

  // Forward: the front foot, and then the back one; back: the other way round. A foot-length each.
  const { steps } = timelineOf("steps");
  const forward = starts(steps, "“Forward – one!”");
  assert.deepEqual([moved(steps[forward - 1], steps[forward + 1]), moved(steps[forward + 1], steps[forward + 2])], [[0, FOOT], [FOOT, 0]]);
  const back = starts(steps, "“Back – one!”");
  assert.deepEqual([moved(steps[back - 1], steps[back]), moved(steps[back], steps[back + 1])], [[-FOOT, 0], [0, -FOOT]]);
  for (const { A, label } of steps) for (const joint of ["lean", "turn", "arm", "fore", "blade", "yaw", "hand"]) assert.equal(A[joint], STANCE[joint], `${label}: ${joint}`);

  // The lunge: the arm goes out first, the front foot steps out, and the back one stays; back, the front one stays.
  const lunges = timelineOf("lunges").steps;
  const lunge = starts(lunges, "“Lunge – one!”");
  assert.deepEqual(moved(lunges[lunge - 1], lunges[lunge]), [0, 0], "the arm goes out before the foot");
  const [step] = moved(lunges[lunge - 1], lunges[lunge + 2]).slice(1);
  assert.deepEqual(moved(lunges[lunge - 1], lunges[lunge + 2]), [0, step]);
  const lungeBack = starts(lunges, "“Lunge back – one!”");
  assert.deepEqual(moved(lunges[lungeBack - 1], lunges[lungeBack + 2]), [-step, 0]);
  const double = starts(lunges, "“Double lunge – one!”");
  const again = lunges.findIndex(({ label }) => label === "Into the fencing stance");
  assert.deepEqual([moved(lunges[double + 2], lunges[again]), moved(lunges[again], lunges[again + 3])], [[step, 0], [0, step]], "the back foot comes up, and the front one goes out again");

  // In a lunge the front knee is at a right angle, the shin upright and the back leg straight; on "Position!" the back foot
  // stays, and the body comes no higher than it is in the fencing stance.
  const height = (p) => skeleton(p).hd[Y];
  for (const name of ["lunges", "footwork-combined", "knees-and-lean"]) {
    const timeline = timelineOf(name);
    for (const [i, { label, A, start, end }] of timeline.steps.entries()) {
      if (/^In the lunge[:,]/.test(label)) {
        const J = skeleton(A);
        within(angle(minus([...J.ankF, 0], [...J.kF, 0]), [0, -1, 0]), 0, 8, `${name}, ${label}: the front shin`);
        within(angle(minus(J.ankF, J.kF), minus(J.hipF ?? J.hip, J.kF)), 80, 105, `${name}, ${label}: the front knee`);
        within(angle(minus(J.ankB, J.kB), minus(J.hipB ?? J.hip, J.kB)), 165, 180, `${name}, ${label}: the back knee`);
      }
      if (label.startsWith("“Position!”")) {
        assert.equal(moved(timeline.steps[i - 1], timeline.steps[i + 1])[0], 0, `${name}, ${label}: the back foot stays`);
        assert.ok(samePose({ ...timeline.steps[i + 1].A, x: 0 }, { ...STANCE, x: 0 }), `${name}: the fencing stance again`);
        for (const p of during(timeline, start, end + 260)) assert.ok(height(p) <= height(STANCE) + 0.5, `${name}: the head rises to ${height(p).toFixed(1)} cm`);
      }
    }
  }

  // The jumps: both feet off the floor at once; forward, the front foot touches the ground before the back one.
  const jumps = timelineOf("jumps");
  const over = (from, to) => during(jumps, from, to, 5).map(feet);
  const jump = starts(jumps.steps, "“Jump forward – one!”");
  const hop = starts(jumps.steps, "“Jump back – one!”");
  for (const at of [jump, hop]) assert.ok(over(jumps.steps[at].start, jumps.steps[at + 3].end).some(({ lifted }) => lifted.back > 2 && lifted.front > 2), jumps.steps[at].label);
  const landing = over(jumps.steps[jump + 1].end, jumps.steps[jump + 3].end);
  assert.ok(landing.findIndex(({ lifted }) => lifted.front === 0) < landing.findIndex(({ lifted }) => lifted.back === 0), "the heel of the front foot lands first");
  assert.ok(jumps.steps[hop].A.hipY < STANCE.hipY, "the knees bend more before the jump back");
  for (const i of [jump + 4, hop + 3]) assert.ok(samePose({ ...jumps.steps[i].A, x: 0 }, { ...STANCE, x: 0 }), "each ends in the fencing stance");
  assert.ok(moved(jumps.steps[jump - 1], jumps.steps[jump + 4])[0] > FOOT && moved(jumps.steps[hop - 1], jumps.steps[hop + 3])[0] < -FOOT);

  // The last two: the knees bend deeply in the stance, and in the lunge the body leans back and forward on legs that stay.
  const { steps: last } = timelineOf("knees-and-lean");
  assert.ok(last.filter(({ A, label }) => label === "“Bend the knees deeply!”" && A.hipY < STANCE.hipY - 10).length === 2);
  const leaning = last.filter(({ label }) => /^(“In the lunge, lean backward …|… and forward!”)$/.test(label));
  assert.deepEqual(leaning.map(({ A }) => Math.sign(A.lean)), [-1, 1, -1, 1]);
  for (const { A } of leaning) for (const joint of ["x", "footF", "hipX", "hipY"]) assert.equal(A[joint], leaning[0].A[joint], joint);
});
