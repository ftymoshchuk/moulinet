// The pair exercises made from the book: the direct cuts at the five invitations, §21 of Leszák Károly's Kardvívás (1906), as
// sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md has it. A is the pupil and B the master. Which cuts go
// with which invitation is held to the book's table, the invitations and the movement to its words, and where each cut lands
// to the bodies as the page draws them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { skeleton } from "../site/js/figure.js";
import { POSES, PRESETS } from "../site/js/library.js";
import { buildTimeline, playOn, poseAt, readingPace, resolvePose, samePose } from "../site/js/phrase.js";
import { bladeOf, bodySurface, touch } from "./contact.js";

const INVITATIONS = ["tierce", "seconde", "prime", "quarte", "quinte"];
const EXERCISES = INVITATIONS.map((invitation) => {
  const { phrase } = PRESETS.find(({ id }) => id === `book-direct-cuts-${invitation}`);
  const timeline = buildTimeline(phrase);
  const landing = timeline.steps.filter(({ label }) => label.startsWith("A lunges: cut to "));
  return { invitation, phrase, timeline, landing, given: timeline.steps.find(({ label }) => label.startsWith("B gives the invitation")) };
});

// What the exercises call each target, and how the translation's table has it.
const TARGETS = {
  side: "the side",
  head: "the head",
  "inner face": "the inner face",
  "outer face": "the outer face",
  chest: "the chest",
  belly: "the belly",
  "arm (above)": "the arm, from above",
  "arm (below)": "the arm, from below",
  arm: "the arm, on the outside",
};

test("the exercises are the book's table, row by row: at each invitation its cuts in its order, and the photographed ones with the number of the photograph", () => {
  const translation = readFileSync(new URL("../sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md", import.meta.url), "utf8");
  const table = translation.slice(translation.indexOf("### The direct cut"), translation.indexOf("## 22."));
  assert.deepEqual(PRESETS.filter(({ id }) => id.startsWith("book-direct-cuts-")).map(({ phrase }) => phrase), EXERCISES.map(({ phrase }) => phrase), "one for each invitation, in the book's order");
  for (const { invitation, phrase, landing } of EXERCISES) {
    const row = table.split("\n").find((line) => line.startsWith("|") && new RegExp(`"?${invitation}"? invitation`, "i").test(line));
    const cuts = row.split("|")[2].split("·").map((cell) => cell.trim());
    const named = landing.map(({ label }) => label.match(/^A lunges: cut to (.+?)(?: \(the book's Fig\. (\d+)\))?$/).slice(1));
    assert.deepEqual(named.map(([target]) => target), cuts.map((cell) => TARGETS[cell.replace(/[\\*]/g, "")]), invitation);
    // The book prints the cuts it photographs in italics, and each photograph's caption names the invitation and the cut.
    for (const [i, cell] of cuts.entries()) {
      const figure = named[i][1];
      assert.equal(Boolean(figure), /^\*[^*]+\*$/.test(cell), `${invitation}, ${cell}: whether it is photographed`);
      if (!figure) continue;
      const caption = table.match(new RegExp(`^!\\[Fig\\. ${figure}\\. ([^\\]]+)\\]`, "m"))[1].toLowerCase();
      const cut = cell.replaceAll("*", "").replace(" ", "-");
      assert.ok(caption.includes(`${invitation} invitation`) && caption.includes(`${cut} cut`), `Fig. ${figure}: ${caption}`);
    }
    assert.equal(phrase.name, `Direct cuts at the ${invitation} invitation`);
  }
  assert.equal(EXERCISES.flatMap(({ landing }) => landing).length, 20);
});

test("at half speed every step of the exercises is on show long enough for its title to be read, and at a quarter for twice that", () => {
  assert.deepEqual(PRESETS.filter(({ readable }) => readable).map(({ phrase }) => phrase), EXERCISES.map(({ phrase }) => phrase), "the pair exercises, and no other scene");
  const FRAME = 1000 / 60;
  for (const { invitation, timeline } of EXERCISES) {
    const pace = readingPace(timeline);
    // Played as the page plays it, a frame at a time.
    const shown = timeline.steps.map(() => 0);
    for (let time = 0; time < timeline.duration; time = playOn(pace, time, FRAME * 0.5)) shown[poseAt(timeline, time).index] += FRAME;
    for (const [i, { label }] of timeline.steps.entries()) {
      assert.ok(shown[i] >= 1000, `${invitation}, "${label}": ${Math.round(shown[i])} ms`);
      assert.ok(shown[i] >= 300 + 45 * label.length - 2 * FRAME, `${invitation}, "${label}": ${Math.round(shown[i])} ms for ${label.length} letters`);
    }
  }
});

test("an invitation is the position of the same name with the point outside the line (§19): further to the side than the shoulders, and no part of the stance changed", () => {
  // Across the piste, in the fencer's own frame, the sword shoulder is on one side of the middle and the rear one on the other.
  const { sh, rs } = skeleton(resolvePose({ pose: "tierce" }));
  // Tierce and seconde guard the outside, so the point goes out beyond the sword shoulder; the others the inside.
  const outside = { tierce: true, seconde: true, prime: false, quarte: false, quinte: false };
  for (const { invitation, timeline, given } of EXERCISES) {
    const [position, held] = [resolvePose({ pose: invitation, x: 300 }), given.B];
    assert.ok(samePose(timeline.steps[0].B, position), `${invitation}: it starts from the position`);
    for (const joint of ["x", "footF", "hipX", "hipY", "lean", "turn", "hand"]) assert.equal(held[joint], position[joint], `${invitation}: ${joint}`);
    const [before, tip] = [skeleton(position).tip[2], skeleton(held).tip[2]];
    if (outside[invitation]) assert.ok(tip < sh[2] - 10 && tip < before - 10, `${invitation}: the point is ${(sh[2] - tip).toFixed(0)} cm out beyond the sword shoulder`);
    else assert.ok(tip > rs[2] + 10 && tip > before, `${invitation}: the point is ${(tip - rs[2]).toFixed(0)} cm beyond the other shoulder`);
    // The master holds it while the pupil makes every cut of the row, and then goes back to the position.
    const [first, last] = [timeline.steps.indexOf(given), timeline.steps.findLastIndex(({ label }) => label.startsWith("“Position!”"))];
    for (const step of timeline.steps.slice(first, last + 1)) assert.ok(samePose(step.B, held), `${invitation}, ${step.label}`);
  }
});

test("each cut is the book's straight cut, with the lunge: the arm bends a little, the point leaves the line by a small arc, the arm goes out before the foot, and “Position!” is tierce again", () => {
  const tierce = resolvePose({ pose: "tierce", x: 0 });
  const elbow = (p) => 180 - Math.abs(p.fore - p.arm);
  const apart = (a, b) => Math.hypot(...skeleton(a).tip.map((v, i) => v - skeleton(b).tip[i]));
  for (const { invitation, timeline, landing } of EXERCISES) {
    for (const cut of landing) {
      const where = `${invitation}, ${cut.label}`;
      const at = timeline.steps.indexOf(cut);
      const [ready, bent, out] = timeline.steps.slice(at - 3, at);
      assert.ok(samePose(ready.A, tierce), `${where}: from tierce position`);
      assert.ok(elbow(bent.A) < elbow(tierce) && elbow(bent.A) > 90, `${where}: the elbow bends from ${elbow(tierce)}° to ${elbow(bent.A)}°`);
      assert.ok(apart(bent.A, tierce) < 45, `${where}: the point moves ${apart(bent.A, tierce).toFixed(0)} cm`);
      // Nothing like the circular swing, where the blade goes behind the body: the point stays ahead of the hand throughout.
      for (let t = ready.end; t <= cut.holdStart; t += 10) {
        const J = skeleton(poseAt(timeline, t).A);
        assert.ok(J.tip[0] > J.hn[0] + 10, `${where}: the point is ahead of the hand at ${t} ms`);
      }
      assert.ok(elbow(out.A) > 165 && out.A.footF === tierce.footF && out.A.hipX > tierce.hipX, `${where}: the arm is out and the body follows before the front foot leaves`);
      // A full lunge, but for the arm the master holds out nearest.
      const short = /the arm, from (above|below)/.test(cut.label);
      assert.ok(short ? cut.A.footF > tierce.footF + 15 : cut.A.footF === POSES.lungeHead.footF && cut.A.hipY === POSES.lungeHead.hipY, `${where}: the lunge`);
      assert.ok(cut.end - cut.holdStart >= 500, `${where}: held to be looked at`);
      const back = timeline.steps.slice(at + 1).find(({ label }) => label.startsWith("“Position!”"));
      assert.ok(samePose(back.A, tierce), `${where}: back in tierce position`);
    }
    // It ends as it began, so that it loops.
    const [first, last] = [timeline.steps[0], timeline.steps.at(-1)];
    assert.ok(samePose(first.A, last.A) && samePose(first.B, last.B), invitation);
  }
});

test("a direct cut is made from the distance the lunge reaches (§17): standing, the pupil's arm and blade held out fall short of the master's body", () => {
  const J = skeleton(resolvePose({ pose: "tierce", x: 0 }));
  // The upper arm, the forearm and the hand, and the blade.
  const reach = J.sh[0] + 32 + 37 + 88;
  for (const { invitation, given } of EXERCISES) {
    const chest = Math.min(...bodySurface("B", given.B).filter(({ bone }) => /^(spine|head)/.test(bone)).map(({ p }) => p.x));
    assert.ok(chest - reach > 10, `${invitation}: ${(chest - reach).toFixed(0)} cm short`);
  }
});

// Where on the master each cut must land: the part of the body, and the side of it. `n` is the way the surface faces in the
// master's own frame, forward, up and toward the chest side, which is the inside; `up` is how far the place is above the hips.
const ARM = /^(upperarm|lowerarm)\d+\.L$/;
const TRUNK = /^(spine|clavicle|root)/;
const LANDS = {
  "the head": ({ bone, n }) => bone === "head" && n.y > 0.45,
  "the outer face": ({ bone, n }) => bone === "head" && n.z < -0.5,
  "the inner face": ({ bone, n }) => bone === "head" && n.z > 0.5,
  "the chest": ({ bone, n, up }) => TRUNK.test(bone) && n.z > 0.35 && up > 30,
  "the belly": ({ bone, n, up }) => TRUNK.test(bone) && n.z > 0.35 && up > 5 && up < 27,
  "the side": ({ bone, n, up }) => TRUNK.test(bone) && n.z < -0.35 && up > 5 && up < 35,
  "the arm, from above": ({ bone, n }) => ARM.test(bone) && n.y > 0.7,
  "the arm, from below": ({ bone, n }) => ARM.test(bone) && n.y < -0.7,
  "the arm, on the outside": ({ bone, n }) => ARM.test(bone) && n.z < -0.7,
};

// The hand each target is cut with, where the book says how the edge faces at the end of the swing to it (§10); the chest and
// the belly share one. The page turns the hand further for the inner face, which is said in library.js.
const HANDS = { "the head": 0, "the outer face": -90, "the side": -135, "the chest": 45, "the belly": 45 };

for (const { invitation, timeline, landing } of EXERCISES) {
  test(`at the ${invitation} invitation each cut lands edge first on what it is named for, and no blade goes into a body or through the other blade at any moment`, () => {
    for (const cut of landing) {
      const target = cut.label.match(/^A lunges: cut to (.+?)(?: \(|$)/)[1];
      const where = `${invitation}, ${target}`;
      const blade = bladeOf("A", cut.A);
      const { edge, deepest } = touch(blade, bodySurface("B", cut.B));
      const at = { bone: edge.bone, n: { y: edge.n.y, z: -edge.n.z }, up: edge.p.y - cut.B.hipY };
      assert.ok(LANDS[target](at), `${where}: it lands on ${JSON.stringify(at)}`);
      assert.ok(edge.signed > -0.1 && edge.signed < 0.6, `${where}: the edge touches it, ${edge.signed.toFixed(2)} cm off`);
      assert.ok(deepest > -0.1, `${where}: and nothing goes into it (${deepest.toFixed(2)})`);
      assert.ok(edge.k > 60 && edge.k < 86, `${where}: on the middle of the blade or beyond, ${edge.k} cm out`);
      assert.ok(blade.edge.dot(edge.n) < -0.8, `${where}: edge first (${blade.edge.dot(edge.n).toFixed(2)})`);
      if (target in HANDS) assert.equal(cut.A.hand, HANDS[target], `${where}: the hand`);
    }

    // Every 10 ms that anyone moves, no blade goes into the other fencer. The master is still for most of it.
    let master = null;
    let body = null;
    for (let ms = 0; ms <= timeline.duration; ms += 10) {
      const now = poseAt(timeline, ms);
      const step = timeline.steps[now.index];
      if (ms > step.holdStart && ms < step.end) continue;
      if (!master || !samePose(master, now.B)) [master, body] = [now.B, bodySurface("B", now.B)];
      const { deepest: cut } = touch(bladeOf("A", now.A), body, 2);
      assert.ok(cut > -0.1, `${invitation} at ${ms} ms, ${step.label}: A's blade goes ${(-cut).toFixed(2)} cm into B`);
      const { deepest: back } = touch(bladeOf("B", now.B), bodySurface("A", now.A), 4);
      assert.ok(back > -0.1, `${invitation} at ${ms} ms, ${step.label}: B's blade goes ${(-back).toFixed(2)} cm into A`);
    }

    // Every 2 ms, which side of the one blade the other passes, where they cross: it never changes while they do.
    let before = null;
    for (let ms = 0; ms <= timeline.duration; ms += 2) {
      const now = poseAt(timeline, ms);
      const [a, b] = [bladeOf("A", now.A), bladeOf("B", now.B)];
      const [p, q] = [a.middle(5), b.middle(5)];
      const [u, v] = [a.middle(88).sub(p), b.middle(88).sub(q)];
      const w = p.clone().sub(q);
      const [uu, uv, vv, uw, vw] = [u.dot(u), u.dot(v), v.dot(v), u.dot(w), v.dot(w)];
      const [s, r] = [(uv * vw - vv * uw) / (uu * vv - uv * uv), (uu * vw - uv * uw) / (uu * vv - uv * uv)];
      const crossing = s > 0 && s < 1 && r > 0 && r < 1;
      const side = Math.sign(u.clone().cross(v).dot(w));
      if (crossing && before?.crossing) assert.equal(side, before.side, `${invitation} at ${ms} ms: one blade goes through the other`);
      before = { crossing, side };
    }
  });
}
