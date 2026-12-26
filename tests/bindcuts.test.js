// The cuts the pupil makes from the master's bind: the disengage cut, the swung cut and the angle cut or coupé, §§24 to 26 of
// Leszák Károly's Kardvívás (1906), as sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md has them. Which cuts
// go with which bind is held to the book's tables, where they land to the bodies as the page draws them, and the way each goes
// to what the book says sets the three apart: round the basket, round with a swing, or back past the blade. The bind itself is
// in binds.test.js.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { PRESETS } from "../site/js/library.js";
import { INVITATIONS } from "../site/js/movements.js";
import { inPair } from "../site/js/pairs.js";
import { buildTimeline, poseAt, resolvePose, samePose } from "../site/js/phrase.js";
import { asDrawn, assertClear, assertLands, bladeOf, crossing, ownBody, touch } from "./contact.js";

const BINDS = ["tierce", "seconde", "prime", "quarte", "quinte"];
const KINDS = { "disengage-cuts": ["## 24.", "## 25."], "swung-cuts": ["## 25.", "## 26."], "angle-cuts": ["## 26.", null] };
const CHAPTER = readFileSync(new URL("../sources/kardvivas-1906/en/05-chapter-3-school-fencing-in-pairs.md", import.meta.url), "utf8");

const SCENES = PRESETS.flatMap(({ id, phrase }) => {
  const [, kind, bind] = id.match(/^book-(disengage-cuts|swung-cuts|angle-cuts)-(\w+)$/) ?? [];
  return kind ? [{ kind, bind, id, timeline: buildTimeline(phrase) }] : [];
});
// The attacks of a scene: from the bind, or the return to tierce position, to the lunge.
const attacksIn = ({ steps }) =>
  steps.flatMap((landing, i) => {
    if (!landing.label.startsWith("A lunges")) return [];
    const from = steps.findLastIndex(({ label }, j) => j < i && label.endsWith(" bind"));
    return [{ landing, bound: steps[from], way: steps.slice(from + 1, i), after: steps.slice(i + 1) }];
  });

// The words of the tables, and of the steps.
const NAMES = {
  "arm (inside)": "the arm, on the inside",
  "arm (below)": "the arm, from below",
  "arm above": "the arm, from above",
  "arm (above)": "the arm, from above",
  "arm (outside)": "the arm, on the outside",
  // §25 has only "arm" at the prime bind: from below, as §24 has it there.
  arm: "the arm, from below",
};
function tableOf([from, to]) {
  const text = CHAPTER.slice(CHAPTER.indexOf(from), to ? CHAPTER.indexOf(to) : undefined);
  return Object.fromEntries(
    text.split("\n").flatMap((line) => {
      const row = line.match(/^\|.*?(\w+) bind \| (.+) \|$/);
      if (!row) return [];
      const cells = row[2].replace(/\[\*sic\*\]|\\\*|\((?:with a swing|coupé)\)|a cut at the| cut\b/g, "").split("·");
      return [[row[1].toLowerCase(), cells.map((cell) => cell.trim()).map((cell) => (cell === "thrust below" ? cell : (NAMES[cell] ?? `the ${cell}`)))]];
    }),
  );
}

test("the cuts from the bind are the book's three tables (§§24–26), row by row: at each bind its cuts in its order", () => {
  for (const [kind, where] of Object.entries(KINDS)) {
    const table = tableOf(where);
    const scenes = SCENES.filter((scene) => scene.kind === kind);
    assert.deepEqual(scenes.map(({ bind }) => bind), Object.keys(table), `${kind}: the binds, in the book's order`);
    for (const { bind, timeline } of scenes) {
      const cuts = attacksIn(timeline).map(({ landing }) => landing.label.replace(/^A lunges: (?:cut to )?/, ""));
      assert.deepEqual(cuts, table[bind], `${kind} at the ${bind} bind`);
    }
  }
  assert.deepEqual(Object.keys(tableOf(KINDS["swung-cuts"])), BINDS);
});

test("each cut from the bind starts with the pupil's blade bound in the master's invitation, is made while the master stands still, and “Position!” is tierce again", () => {
  for (const { id, bind, timeline } of SCENES) {
    for (const { landing, bound, way, after } of attacksIn(timeline)) {
      const where = `${id}: ${landing.label}`;
      assert.equal(bound.label, `B is in the ${bind} invitation: ${bind} bind`);
      const held = resolvePose({ pose: bind, x: bound.B.x, adj: INVITATIONS[bind] });
      for (const step of [bound, ...way, landing]) assert.ok(samePose(step.B, held), `${where}, ${step.label}: the master holds the bind`);
      const { cross, apart } = crossing(bladeOf("A", bound.A), bladeOf("B", bound.B));
      assert.ok(cross && apart < 1.7, `${where}: the blades are in contact, ${apart.toFixed(2)} cm apart`);
      assert.ok(landing.end - landing.holdStart >= 400, `${where}: held to be looked at`);
      const back = after.find(({ label }) => label.startsWith("“Position!”"));
      assert.ok(samePose(back.A, resolvePose(inPair("tierce", 0))), `${where}: back in tierce position`);
    }
    const [first, last] = [timeline.steps[0], timeline.steps.at(-1)];
    assert.ok(samePose(first.A, last.A) && samePose(first.B, last.B), `${id}: it ends as it began, to be played again`);
  }
});

// How a sabre gets from the one side of the master's to the other: where it changes over, on the line of the master's blade
// (the hand is 0 and the point 88), how far the point travels, and how far beyond the master's hand it still is when it is
// drawn back the furthest.
function wayOf(timeline, bound, landing) {
  const over = [];
  let travelled = 0;
  let furthestBack = Infinity;
  let [before, tip] = [null, null];
  for (let ms = bound.end; ms <= landing.holdStart; ms += 4) {
    const now = poseAt(timeline, ms);
    const blade = bladeOf("A", now.A);
    const theirs = bladeOf("B", now.B);
    const c = crossing(blade, theirs);
    if (before && before.side !== c.side) over.push(c.b);
    const at = blade.middle(88);
    if (tip) travelled += at.distanceTo(tip);
    furthestBack = Math.min(furthestBack, at.x - theirs.middle(0).x);
    [before, tip] = [c, at];
  }
  return { over, travelled, furthestBack };
}

test("the three differ as the book says: the disengage goes round the basket, the coupé draws the sabre back instead, and the swung cut makes the largest arc", () => {
  const travelled = {};
  const drawnBack = {};
  for (const { kind, bind, id, timeline } of SCENES) {
    for (const { landing, bound, way } of attacksIn(timeline)) {
      const where = `${id}: ${landing.label}`;
      const { over, travelled: far, furthestBack } = wayOf(timeline, bound, landing);
      ((drawnBack[kind] ??= {})[bind] ??= []).push(furthestBack);
      ((travelled[kind] ??= {})[bind] ??= []).push(far);
      if (kind === "disengage-cuts") {
        assert.match(way[0].label, /^The point goes round B's basket/, where);
        assert.ok(over.some((b) => b < 6 && b > -200), `${where}: round the hand, ${over.map(Math.round)}`);
        assert.ok(!over.some((b) => b >= 6 && b < 88), `${where}: ${over.map(Math.round)}`);
      } else {
        assert.match(way[0].label, kind === "swung-cuts" ? /^With a swing: / : /^“Coupé!”/, where);
      }
    }
  }
  const [least, most] = [(kind, bind) => Math.min(...travelled[kind][bind]), (kind, bind) => Math.max(...travelled[kind][bind])];
  for (const bind of BINDS) assert.ok(least("swung-cuts", bind) > most("disengage-cuts", bind) * 1.4, `${bind}: ${least("swung-cuts", bind).toFixed(0)} and ${most("disengage-cuts", bind).toFixed(0)} cm`);
  for (const [bind, coupes] of Object.entries(drawnBack["angle-cuts"])) {
    const least = Math.min(...drawnBack["disengage-cuts"][bind]);
    for (const back of coupes) assert.ok(back < least - 10, `${bind}: the point of the coupé comes back to ${back.toFixed(0)} cm, that of the disengage to ${least.toFixed(0)}`);
  }
});

test("a swing goes round the pupil's own body, and the short ones of the coupé too: the blade keeps clear of it", () => {
  for (const { id, timeline } of SCENES) {
    for (const { landing, bound } of attacksIn(timeline)) {
      for (let ms = bound.end; ms <= landing.start; ms += 20) {
        const { A } = poseAt(asDrawn(timeline), ms);
        const { deepest } = touch(bladeOf("A", A), ownBody("A", A), 4);
        assert.ok(deepest > 2, `${id}, ${landing.label}, at ${ms} ms: the blade is ${deepest.toFixed(1)} cm from the body`);
      }
    }
  }
});

const seen = new Set();
for (const [kind, what] of [["disengage-cuts", "the disengage cut"], ["swung-cuts", "the swung cut"], ["angle-cuts", "the angle cut (coupé)"]]) {
  for (const { bind, id, timeline } of SCENES.filter((scene) => scene.kind === kind)) {
    test(`${what} at the ${bind} bind lands edge first on what it is named for, and no blade goes into a body or a basket, or through the other blade, at any moment`, () => {
      for (const { landing } of attacksIn(timeline)) if (landing.label.startsWith("A lunges: cut")) assertLands(timeline, landing, `${id}, ${landing.label}`);
      assertClear(timeline, id, seen);
    });
  }
}
