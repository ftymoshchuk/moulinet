// The direct cuts at the five invitations made from the book, §21 of Leszák Károly's Kardvívás (1906), as
// sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md has it. A is the pupil and B the master. Which cuts go
// with which invitation is held to the book's table, the invitations and the movement to its words, and where each cut lands
// to the bodies as the page draws them. That a step of any pair exercise can be read as it is played is also held to here.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { skeleton } from "../site/js/figure.js";
import { POSES, PRESETS } from "../site/js/library.js";
import { inPair, master, pupil } from "../site/js/pairs.js";
import { buildTimeline, playOn, poseAt, readingPace, resolvePose, samePose } from "../site/js/phrase.js";
import { assertClear, assertLands, bodySurface } from "./contact.js";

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

test("at half speed every step of the pair exercises, and of the Borsody school's, is on show long enough for its title to be read, and at a quarter for twice that", () => {
  const readable = PRESETS.filter((preset) => preset.readable);
  assert.deepEqual(readable, PRESETS.filter(({ group }) => group === "Borsody school" || group?.startsWith("Pair exercises")), "those, and no other scene");
  const FRAME = 1000 / 60;
  for (const { id, phrase } of readable) {
    const timeline = buildTimeline(phrase);
    const pace = readingPace(timeline);
    // Played as the page plays it, a frame at a time.
    const shown = timeline.steps.map(() => 0);
    let now = 0;
    for (let time = 0; time < timeline.duration; time = playOn(pace, time, FRAME * 0.5)) {
      while (time >= timeline.steps[now].end) now += 1;
      shown[now] += FRAME;
    }
    for (const [i, { label }] of timeline.steps.entries()) {
      assert.ok(shown[i] >= 1000, `${id}, "${label}": ${Math.round(shown[i])} ms`);
      assert.ok(shown[i] >= 300 + 45 * label.length - 2 * FRAME, `${id}, "${label}": ${Math.round(shown[i])} ms for ${label.length} letters`);
    }
  }
});

test("in a pair each position is the book's, held with the point more to the side of the hand and nothing else changed", () => {
  for (const position of INVITATIONS) {
    const [alone, facing] = [resolvePose({ pose: position, x: 0 }), resolvePose(inPair(position, 0))];
    for (const joint of Object.keys(alone)) if (joint !== "yaw") assert.equal(facing[joint], alone[joint], `${position}: ${joint}`);
    // Tierce and seconde are held on the right, which is where z is less.
    const [tip, inPlace] = [facing, alone].map((p) => skeleton(p).tip[2]);
    if (["tierce", "seconde"].includes(position)) assert.ok(tip < inPlace && tip > inPlace - 15, `${position}: ${(inPlace - tip).toFixed(0)} cm further out`);
    else assert.equal(tip, inPlace, position);
  }
});

test("an invitation is the position of the same name with the point outside the line (§19): further to the side than the shoulders, and no part of the stance changed", () => {
  // Across the piste, in the fencer's own frame, the sword shoulder is on one side of the middle and the rear one on the other.
  const { sh, rs } = skeleton(resolvePose({ pose: "tierce" }));
  // Tierce and seconde guard the outside, so the point goes out beyond the sword shoulder; the others the inside.
  const outside = { tierce: true, seconde: true, prime: false, quarte: false, quinte: false };
  for (const { invitation, timeline, given } of EXERCISES) {
    const [position, held] = [resolvePose(master(invitation)), given.B];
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
  const tierce = resolvePose(pupil());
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

// The hand each target is cut with, where the book says how the edge faces at the end of the swing to it (§10); the chest and
// the belly share one. The page turns the hand further for the inner face, which is said in pairs.js.
const HANDS = { "the head": 0, "the outer face": -90, "the side": -135, "the chest": 45, "the belly": 45 };

const seen = new Set();
for (const { invitation, timeline, landing } of EXERCISES) {
  test(`at the ${invitation} invitation each cut lands edge first on what it is named for, and no blade goes into a body or through the other blade at any moment`, () => {
    for (const cut of landing) {
      const where = `${invitation}: ${cut.label}`;
      const target = assertLands(timeline, cut, where);
      if (target in HANDS) assert.equal(cut.A.hand, HANDS[target], `${where}, the hand`);
    }

    assertClear(timeline, `the direct cuts at the ${invitation} invitation`, seen);
  });
}
