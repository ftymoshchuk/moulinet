import assert from "node:assert/strict";
import { test } from "node:test";

import { AIR_CUTS } from "../site/js/aircuts.js";
import { BASE_BLADE, basePhrase } from "../site/js/bases.js";
import { BOUND_EXERCISES } from "../site/js/binds.js";
import { CAMERA_LIMIT, DEFAULT_FRAME, PIVOT, SHOE, bladePaths, bladeTip, floorPath, footDirections, frameFrom, frameOf, gripFrame, groundPath, handFrame, knee, knee3, kneeBehind, lightsFor, planFigure, planFloorPath, planFrame, projector, skeleton, stickFigure, topProjector } from "../site/js/figure.js";
import { POSES, PRESETS } from "../site/js/library.js";
import { buildTimeline, poseAt, resolvePose } from "../site/js/phrase.js";
import { SALUTES } from "../site/js/salute.js";
import { boxOf, readPath } from "./path-data.js";
import { RETIRED } from "./retired-scenes.js";

const BAD_NUMBER = /NaN|Infinity|undefined/;
// The scenes the library lists and the ones it no longer does, which the tests keep for the longer runs of poses.
const SCENES = [...PRESETS, ...RETIRED];
const retired = (id) => RETIRED.find((scene) => scene.id === id).phrase;

function near(actual, expected, tolerance, message = "") {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message} ${actual} is not within ${tolerance} of ${expected}`);
}

test("every phrase and every base posture draws clean ghosts, floor marks and blade points at every moment, from every camera angle", () => {
  for (const phrase of [...SCENES.map((scene) => scene.phrase), basePhrase()]) {
    const timeline = buildTimeline(phrase);
    // From side on, turned either way, and from the other side of the piste, as the close-up looks.
    for (const camera of [-60, -25, 0, 28, 60, 155, 180, 205]) {
      for (let t = 0; t <= timeline.duration; t += 37) {
        const { A, B } = poseAt(timeline, t);
        const drawn = [stickFigure(A, 1, camera), stickFigure(B, -1, camera)].flatMap((figure) => [figure.body, figure.blade]);
        drawn.push(groundPath(A, 1, camera), groundPath(B, -1, camera), bladeTip(A, 1, camera), bladeTip(B, -1, camera));
        for (const d of drawn) assert.doesNotMatch(d, BAD_NUMBER, `${phrase.name} at ${t} ms, camera ${camera}`);
      }
    }
  }
});

test("the marks on the floor run under each planted foot as the camera sees it: along the shoe in front, across the one behind", () => {
  for (const dir of [1, -1]) {
    for (const name of ["guard", "lungeChest", "parry3"]) {
      const pose = resolvePose({ pose: name });
      const J = skeleton(pose);
      const W = projector(pose, dir, 0);
      const strokes = readPath(groundPath(pose, dir, 0));
      // Three strokes under each foot, below the floor and tapering to points.
      assert.equal(strokes.length, 6, `${name}, facing ${dir}`);
      for (const stroke of strokes) {
        assert.ok(stroke.closed && stroke.points.every(([, y]) => y > 0), `${name}: below the floor`);
      }
      const [front, back] = [boxOf(strokes.slice(0, 3)), boxOf(strokes.slice(3))];
      // The shoe in front is seen from the side, as long as a foot; the one behind, turned across, end on.
      assert.ok(front.maxX - front.minX > 35, `${name}: along the shoe in front (${front.maxX - front.minX})`);
      assert.ok(back.maxX - back.minX < (front.maxX - front.minX) * 0.8, `${name}: across the shoe behind (${back.maxX - back.minX})`);
      for (const [box, ankle] of [[front, J.ankF], [back, J.ankB]]) {
        const x = W(ankle)[0];
        assert.ok(box.minX < x - 5 && box.maxX > x + 5, `${name}: round the ankle`);
      }
    }
  }
});

test("a foot lifted clear of the floor leaves no marks, and one lifted a little leaves shorter ones", () => {
  const marks = (adj) => readPath(groundPath(resolvePose({ pose: "guard", adj }), 1, 0));
  assert.equal(marks({}).length, 6);
  assert.equal(marks({ liftF: 20, liftB: 20 }).length, 0);
  const lifted = marks({ liftF: 3 });
  assert.equal(lifted.length, 6);
  const width = (strokes) => boxOf(strokes).maxX - boxOf(strokes).minX;
  assert.ok(width(lifted.slice(0, 3)) < width(marks({}).slice(0, 3)), "the front foot's marks shrink as it lifts");
});

test("the knee keeps thigh and shin lengths and bends forward", () => {
  const [kx, ky] = knee(33, 84, 68, 8);
  assert.ok(Math.abs(Math.hypot(kx - 33, ky - 84) - 44) < 1e-9);
  assert.ok(Math.abs(Math.hypot(kx - 68, ky - 8) - 46) < 1e-9);
  // Forward of the straight line from hip to ankle.
  const side = (68 - 33) * (ky - 84) - (8 - 84) * (kx - 33);
  assert.ok(side > 0);
});

test("the knee can bend the other way: the same lengths, on the far side of the line from hip to ankle", () => {
  const side = (hx, hy, ax, ay, [kx, ky]) => (ax - hx) * (ky - hy) - (ay - hy) * (kx - hx);
  const [fx, fy] = knee(41, 80, 0, 8);
  const [bx, by] = knee(41, 80, 0, 8, -1);
  assert.ok(Math.abs(Math.hypot(bx - 41, by - 80) - 44) < 1e-9 && Math.abs(Math.hypot(bx - 0, by - 8) - 46) < 1e-9, "the thigh and shin are as long");
  assert.ok(side(41, 80, 0, 8, [fx, fy]) * side(41, 80, 0, 8, [bx, by]) < 0, "on the other side of the line");
  // A leg that cannot bend does not care which way it was asked to.
  assert.deepEqual(knee(0, 200, 0, 8, -1), knee(0, 200, 0, 8, 1));
});

test("a knee in depth keeps thigh and shin their lengths, bends the way it is told, and turns out toward the camera", () => {
  const hip = [40, 76, 5];
  const ankle = [0, 8, 0];
  const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [side, out] of [[1, 0], [-1, 0], [-1, 60]]) {
    const k = knee3(hip, ankle, side, out);
    near(length(k, hip), 44, 1e-9, `${side}, ${out}°: the thigh`);
    near(length(k, ankle), 46, 1e-9, `${side}, ${out}°: the shin`);
  }
  // In the plane of the piste it is the knee of the flat leg.
  const flat = knee3([40, 76, 0], ankle, -1, 0);
  const [x, y] = knee(40, 76, 0, 8, -1);
  near(flat[0], x, 1e-9);
  near(flat[1], y, 1e-9);
  near(flat[2], 0, 1e-9);
  // Turned out, it comes toward the camera.
  assert.ok(knee3(hip, ankle, -1, 60)[2] > knee3(hip, ankle, -1, 0)[2] + 10);
  // Too short to reach, it goes straight toward the foot.
  const straight = knee3([0, 200, 0], [0, 8, 0], 1, 30);
  near(straight[0], 0, 1e-9);
  near(straight[2], 0, 1e-9);
});

test("the leg behind bends back at the knee, as the plates draw it, and the leg in front bends forward", () => {
  for (const name of ["guard", "advLand", "parry3", "extend"]) {
    const J = skeleton(resolvePose({ pose: name }));
    // Which side of the line from a leg's own hip to its ankle the knee is on.
    const line = (hip, a, k) => (a[0] - hip[0]) * (k[1] - hip[1]) - (a[1] - hip[1]) * (k[0] - hip[0]);
    assert.ok(line(J.hipB, J.ankB, J.kB) < 0, `${name}: the rear knee bends back`);
    assert.ok(J.kB[0] < J.hipB[0], `${name}: and is behind its hip`);
    // (Landing from an advance, the front leg is straight, and bends neither way.)
    if (name !== "advLand") assert.ok(line(J.hipF, J.ankF, J.kF) > 0, `${name}: the front knee bends forward`);
  }
  // A lunge has the leg behind straight, so which way it bends makes no difference.
  const lunge = skeleton(resolvePose({ pose: "lungeChest" }));
  const straight = Math.hypot(lunge.hipB[0] - lunge.ankB[0], lunge.hipB[1] - lunge.ankB[1], lunge.hipB[2]);
  assert.ok(Math.abs(straight - 90) < 1.5, "the rear leg is straight in the lunge");
});

test("the hips are turned toward the camera with the shoulders: the leg behind starts on the near side and back, the leg in front on the far side and forward", () => {
  for (const name of ["guard", "lungeChest", "parry5"]) {
    const J = skeleton(resolvePose({ pose: name }));
    assert.ok(J.hipB[0] < J.hip[0] && J.hipF[0] > J.hip[0], `${name}: apart along the piste`);
    assert.ok(J.hipB[2] > 0 && J.hipF[2] < 0, `${name}: either side of the body in depth`);
    near(J.hipB[0] + J.hipF[0], 2 * J.hip[0], 1e-9, `${name}: evenly either side of the middle of the hips`);
    near(Math.hypot(J.hipF[0] - J.hipB[0], J.hipF[2] - J.hipB[2]), 16, 1e-9, `${name}: a pelvis's width apart`);
  }
  // Side on, the hips are square to the camera, one behind the other.
  const side = skeleton(resolvePose({ pose: "guard", adj: { turn: 0 } }));
  near(side.hipB[0], side.hipF[0], 1e-9);
});

test("in the guard each knee is over its own foot: the front shin is upright, the knee behind is turned out over the foot behind", () => {
  // How far in front of its ankle each knee is on the page: the front leg's, and the back leg's.
  const over = (name) => {
    const J = skeleton(resolvePose({ pose: name }));
    return [J.kF[0] - J.ankF[0], J.kB[0] - J.ankB[0]];
  };
  const [front, back] = over("guard");
  assert.ok(Math.abs(front) < 2, `the front shin is upright in the guard (${front})`);
  // The knee behind is over the back foot too, so both shins stand upright, as the classic stance has them, and side on
  // the leg behind is seen bent at the knee, its thigh sloping back from the hip.
  const J = skeleton(resolvePose({ pose: "guard" }));
  const degrees = (dx, dy) => (Math.atan2(dx, dy) * 180) / Math.PI;
  const shin = degrees(back, J.kB[1] - 8);
  const thigh = degrees(J.hipB[0] - J.kB[0], J.hipB[1] - J.kB[1]);
  assert.ok(Math.abs(shin) < 6, `the shin behind stands upright (${shin})`);
  assert.ok(thigh > 30, `and the thigh behind slopes back from the hip to the knee (${thigh})`);
  // A wide stance: the feet nearly as far apart as a leg is long.
  assert.ok(J.ankF[0] - J.ankB[0] > 80, `the feet are ${J.ankF[0] - J.ankB[0]} cm apart`);
  // The poses that move the weight from there keep the knees over the feet to within a few centimetres.
  for (const name of ["prep", "extend", "parry3", "parry5"]) {
    const [f, b] = over(name);
    assert.ok(Math.abs(f) < 5 && Math.abs(b) < 5, `${name}: the knees stay over the feet (${f}, ${b})`);
  }
  for (const name of ["lungeHead", "lungeChest"]) assert.ok(Math.abs(over(name)[0]) < 0.5, `${name}: the front knee is over the front ankle`);
});

test("a parry with the weight back sits over the bent back leg, the front leg straight, the arm and blade as in the parry", () => {
  const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] ?? 0) - (b[2] ?? 0));
  for (const [back, parry] of [["parry3Back", "parry3"], ["parry5Back", "parry5"]]) {
    const pose = resolvePose({ pose: back });
    const J = skeleton(pose);
    const plain = skeleton(resolvePose({ pose: parry }));
    assert.equal(pose.footF, POSES.guard.footF, `${back}: the feet are where the guard has them; only the weight moves`);
    assert.ok(J.hip[0] < plain.hip[0] - 10, `${back}: the hips go back (${J.hip[0]} against ${plain.hip[0]})`);
    assert.ok(Math.abs(J.kB[0] - J.ankB[0]) < 4, `${back}: the back knee is over the back foot (${J.kB[0] - J.ankB[0]})`);
    assert.ok(length(J.hipB, J.ankB) < 80, `${back}: and bent, taking the weight`);
    assert.ok(length(J.hipF, J.ankF) >= 89.9, `${back}: the front leg is straight`);
    assert.ok(pose.lean < 0, `${back}: the body is upright or a little back`);
    for (const key of ["arm", "fore", "blade", "yaw"]) assert.equal(pose[key], resolvePose({ pose: parry })[key], `${back}: the ${key} is the parry's`);
  }
});

test("face protection holds the hand low in front and slants the blade forward across the line to the face", () => {
  const pose = resolvePose({ pose: "faceParry" });
  const J = skeleton(pose);
  const guard = skeleton(resolvePose({ pose: "guard" }));
  assert.ok(J.hn[1] < J.sh[1] - 15 && J.hn[1] > J.hip[1] + 15, `the hand is in front of the chest, below the shoulder (${J.hn[1]})`);
  assert.ok(J.hn[0] - J.hip[0] > 35, `and well in front of the body (${J.hn[0] - J.hip[0]})`);
  assert.ok(J.el[1] < J.hn[1] && J.el[0] < J.hn[0], "the elbow down and back, under the line of the forearm");
  assert.ok(pose.blade > 40 && pose.blade < 65 && pose.yaw === 0, "the blade slants forward and up, halfway between level and upright");
  // At the height of the face, the blade is well in front of it.
  const k = (J.hd[1] - J.hn[1]) / Math.sin((pose.blade * Math.PI) / 180);
  assert.ok(J.at(k)[0] > J.hd[0] + 30, `across the line to the face, ${J.at(k)[0] - J.hd[0]} cm in front of it`);
  // Standing up: the feet closer than in guard, the front foot drawn back, and the hips higher.
  assert.ok(pose.footF < POSES.guard.footF - 15 && J.hip[1] > guard.hip[1], "standing up, the front foot drawn back");
});

test("in the outside face cut, the cut crosses the parrying blade on its forte, and the point comes to the face", () => {
  const phrase = retired("outside-face-cut-face-protection");
  const timeline = buildTimeline(phrase);
  const step = timeline.steps.find((s) => s.B.blade === POSES.faceParry.blade);
  assert.ok(step, "B takes face protection");
  const blade = (pose, dir) => {
    const J = skeleton(pose);
    const W = projector(pose, dir, phrase.camera);
    return { J, W, from: W(J.at(1.6)), to: W(J.tip) };
  };
  const a = blade(step.A, 1);
  const b = blade(step.B, -1);
  // Where the two blades cross on the page, as how far along each.
  const [p, r, q, v] = [a.from, [a.to[0] - a.from[0], a.to[1] - a.from[1]], b.from, [b.to[0] - b.from[0], b.to[1] - b.from[1]]];
  const d = r[0] * v[1] - r[1] * v[0];
  const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / d;
  const u = ((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]) / d;
  assert.ok(t > 0 && t < 1 && u > 0 && u < 1, "the blades cross");
  const onB = u * Math.hypot(...v);
  assert.ok(onB > 15 && onB < 35, `on the forte of B's blade, ${onB} cm out from the guard`);
  // The point, as the plate draws it, comes to the face: in front of the middle of the head (B faces left), no further
  // than just past the tip of the nose, and between the chin and the eyes.
  const head = b.W(b.J.hd);
  const ahead = head[0] - a.to[0];
  assert.ok(ahead > 0 && ahead < 17, `the point is at the face (${ahead} cm in front of the middle of the head)`);
  assert.ok(a.to[1] - head[1] > 0 && a.to[1] - head[1] < 12, `below the eyes and above the chin (${a.to[1] - head[1]} cm under the middle of the head)`);
});

test("at each parry the blades meet in three dimensions, not only from the side: within 2 cm, on the forte of the parrying blade", () => {
  // Each sword arm lies in a plane of its own, about 12 cm to one side of the line between the fencers, so blades that
  // cross on the page from the side can still pass each other in depth. At each parry the scene turns them (`yaw`)
  // toward that line until they touch where they cross.
  const PARRIES = [
    ["chest-cut-parry-3", "parry3"],
    ["head-attack-parry-5", "parry5"],
    ["outside-face-cut-face-protection", "faceParry"],
  ];
  // A blade as a line of points from just off the hand to the tip, a quarter of a centimetre apart, placed on the
  // piste: along it and up as the camera sees them from the side, and across it as it sees them from the end.
  const SAMPLES = 350;
  const line = (pose, dir) => {
    const J = skeleton(pose);
    const [side, end] = [projector(pose, dir, 0), projector(pose, dir, 90)];
    const [from, to] = [J.at(1.6), J.tip];
    return Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const q = from.map((v, k) => v + ((to[k] - v) * i) / SAMPLES);
      const [x, y] = side(q);
      return [x, -y, end(q)[0] - PIVOT];
    });
  };
  const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  // Which side of the line from o to p the point q is on, seen from the side.
  const orientation = (o, p, q) => Math.sign((p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]));

  for (const [id, parry] of PARRIES) {
    const phrase = retired(id);
    const step = buildTimeline(phrase).steps.find((s) => s.specB.pose === parry);
    assert.ok(step, `${id}: B takes ${parry}`);
    const [a, b] = [line(step.A, 1), line(step.B, -1)];
    let nearest = { distance: Infinity };
    for (const p of a) {
      for (const [j, q] of b.entries()) {
        const distance = apart(p, q);
        if (distance < nearest.distance) nearest = { distance, j };
      }
    }
    assert.ok(nearest.distance < 2, `${id}: the blades come within 2 cm of each other (${nearest.distance} cm)`);
    const out = apart(b[0], b[nearest.j]);
    assert.ok(out < 35, `${id}: they meet on the forte of B's blade, not toward its point (${out} cm out)`);
    // And from the side, where they meet is where they cross.
    const [a0, a1, b0, b1] = [a[0], a.at(-1), b[0], b.at(-1)];
    assert.ok(orientation(a0, a1, b0) !== orientation(a0, a1, b1) && orientation(b0, b1, a0) !== orientation(b0, b1, a1), `${id}: the blades cross from the side`);
  }
});

test("the drills of 15 November that go on to a riposte end with both fencers where they began, and B stands 3 cm higher than in the guard in every step of his riposte", () => {
  const riposting = PRESETS.filter(({ id, phrase }) => phrase.event === "Warsaw advanced sabre, 15 Nov 2026" && id !== "class-light-cut-top-of-glove");
  assert.equal(riposting.length, 2, "the other two drills");
  for (const { id, phrase } of riposting) {
    const timeline = buildTimeline(phrase);
    // Both recover to the poses they began in, so that the scene loops without a jump.
    const [first, last] = [timeline.steps[0], timeline.steps.at(-1)];
    assert.deepEqual([last.A, last.B], [first.A, first.B], `${id}: both recover to where they began`);
    assert.deepEqual(timeline.steps.slice(-2).map(({ label }) => label), ["Both recover, B's point up", "B lowers the point to level"]);
    // His riposte is from a height of his own: his hips 3 cm above the guard's, in a shallower bend, in every step of it, so that
    // he does not bob within it.
    const riposte = timeline.steps.filter((step) => step.specB.pose !== "guard");
    assert.ok(riposte.length >= 5, `${id}: a riposte of ${riposte.length} steps`);
    for (const step of riposte) assert.equal(step.B.hipY, POSES.guard.hipY + 3, `${id}, ${step.label}: his hips`);
    // He is in the guard for the opening, and not above it.
    for (const step of timeline.steps.slice(0, 8)) assert.equal(step.specB.pose, "guard", `${id}, ${step.label}`);
  }
});

// The class of 6 December. The master's note: every circular move is made from the elbow and in front of the body; and
// when the circle is complete, the hand pushes forward to finish the cut.
const december = (id) => PRESETS.find((preset) => preset.id === id).phrase;
const EXERCISE = ["class-palm-in-cut-to-glove", "class-palm-in-cut-again", "class-palm-in-quinte-circular-cut"];
// How far a joint turns from one value to the next, the short way round, as the timeline turns it.
const turned = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;
const apart3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

// Every 5 ms from the start of one step to the end of another, a fencer's circle: the upper arm and the shoulders where they
// were before it, so the elbow stays where it was; the hand well in front of the sword shoulder; the blade turned out to the
// inside, toward the chest; and the blade turning one way only, point first. Gives how far it turned in all.
function circleOf(timeline, who, from, to) {
  const [first, last] = [timeline.steps.findIndex(({ label }) => label === from), timeline.steps.findIndex(({ label }) => label === to)];
  assert.ok(first > 0 && last >= first, `${from} to ${to}`);
  const before = timeline.steps[first - 1][who];
  const elbow = skeleton(before).el;
  let round = 0;
  let blade = before.blade;
  for (let t = timeline.steps[first].start; t <= timeline.steps[last].end; t += 5) {
    const p = poseAt(timeline, t)[who];
    const J = skeleton(p);
    assert.equal(p.arm, before.arm, `${who} at ${t} ms: the upper arm`);
    assert.ok(apart3(J.el, elbow) < 1e-9, `${who} at ${t} ms: the elbow stays where it was`);
    assert.ok(J.hn[0] - J.sh[0] > 40, `${who} at ${t} ms: the hand is ${(J.hn[0] - J.sh[0]).toFixed(0)} cm in front of the shoulder`);
    assert.ok(p.yaw >= 0, `${who} at ${t} ms: the blade is on the inside`);
    const step = turned(blade, p.blade);
    assert.ok(step <= 0, `${who} at ${t} ms: the blade turns back on itself`);
    [round, blade] = [round - step, p.blade];
  }
  return { round, start: timeline.steps[first - 1], end: timeline.steps[last] };
}

test("the internal moulinet goes all the way round from the elbow, inside the arm and in front of the body, and then the hand pushes forward to finish the cut on the head", () => {
  const timeline = buildTimeline(december("class-internal-moulinet-head-cut"));
  assert.ok(timeline.solo, "one fencer alone");
  const { round, end } = circleOf(timeline, "A", "The point drops forward", "Over the top: the circle is complete");
  // From upright in the guard round to upright over the hand again.
  assert.ok(round > 330 && round < 360, `the blade goes round ${round}°`);
  assert.equal(end.A.hand, 0, "in the third, so the edge leads all the way round");
  // Then the push: the hand comes forward and the upper arm with it, and the blade, edge down, comes down level at the height
  // of a head, the fencer's own.
  const cut = timeline.steps[timeline.steps.indexOf(end) + 1];
  assert.equal(cut.label, "The hand pushes forward: the cut lands on the head");
  const [over, push] = [skeleton(end.A), skeleton(cut.A)];
  assert.ok(push.hn[0] - over.hn[0] > 10, `the hand pushes ${(push.hn[0] - over.hn[0]).toFixed(0)} cm forward`);
  assert.ok(cut.A.arm - end.A.arm > 45, "the upper arm comes up with it");
  assert.ok(turned(end.A.blade, cut.A.blade) < 0, "the blade goes on the way it went round");
  assert.equal(cut.A.hand, 0, "the edge down");
  assert.ok(Math.abs(cut.A.blade) <= 15, "the blade level");
  assert.ok(Math.abs(push.at(70)[1] - push.hd[1]) < 15, `the foible at the height of a head: ${push.at(70)[1].toFixed(0)} cm`);
  assert.ok(cut.end > cut.holdStart, "and it is held");
});

test("in the exercise, B's circular cut is made the same way: from the elbow, in front of his body, round, and the hand pushed forward when the circle is complete", () => {
  const timeline = buildTimeline(december("class-palm-in-quinte-circular-cut"));
  const { round, start, end } = circleOf(timeline, "B", "B's point drops forward", "Up inside the hand");
  // Round from where it came off A's glove to pointing up and back inside the hand, and on round to where it cuts.
  const cut = timeline.steps.find(({ label }) => label === "B cuts in onto the outside of A's raised forearm");
  const all = round - turned(end.B.blade, cut.B.blade);
  assert.ok(round > 240, `round inside the hand: ${round}°`);
  assert.ok(all > 330 && all < 360, `and on to the cut, nearly a whole turn: ${all}°`);
  const [up, push] = [skeleton(end.B), skeleton(cut.B)];
  assert.ok(push.hn[0] - up.hn[0] > 10, `the hand pushes ${(push.hn[0] - up.hn[0]).toFixed(0)} cm forward`);
  assert.ok(cut.B.arm > start.B.arm + 30, "the upper arm comes up with it");
  // B stays in the lunge for it, as A steps back and raises the arm.
  for (const step of timeline.steps.slice(timeline.steps.indexOf(start), timeline.steps.indexOf(cut) + 1)) assert.equal(step.specB.pose, "lungeHead", step.label);
  const [stepped, raised] = ["A steps back", "A's front foot follows; he pushes the arm up, the blade as for quinte"].map((label) => timeline.steps.find((step) => step.label === label));
  assert.ok(raised.A.x < 0 && stepped.A.x === raised.A.x, "A has stepped back");
  assert.equal(stepped.A.footF + stepped.A.x, POSES.guard.footF, "the back foot first, the front foot where it was");
  const J = skeleton(raised.A);
  assert.ok(Math.abs(J.hn[0] - J.el[0]) < 5 && J.hn[1] - J.el[1] > 30, "A's forearm upright");
  assert.ok(J.hn[1] > J.hd[1] + 10, "the hand above the head");
  assert.ok(raised.A.yaw > 45 && Math.abs(raised.A.blade) < 20, "the blade across, over the head, as for quinte");
});

test("each length of the exercise starts with both in guard and ends with them there again, so that it loops", () => {
  for (const id of EXERCISE) {
    const { steps } = buildTimeline(december(id));
    const [first, last] = [steps[0], steps.at(-1)];
    assert.deepEqual([first.A, first.B], [resolvePose({ pose: "guard", x: 0 }), resolvePose({ pose: "guard", x: 300 })], id);
    assert.deepEqual([last.A, last.B], [first.A, first.B], id);
    // A turns the palm in, to the 3/4, as for a parry on his inside, and keeps it there for B's cuts to the glove.
    assert.equal(steps[1].A.hand, 45, id);
  }
});

test("in the exercise the blades pass each other, never through each other: B's goes out to the outside of A's glove and back in front of A's blade", () => {
  // Each blade from 5 cm off the hand to the point, on the piste.
  const blade = (p, dir) => {
    const J = skeleton(p);
    return [5, 88].map((k) => J.at(k)).map((q) => [p.x + dir * q[0], q[1], dir * q[2]]);
  };
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (const id of EXERCISE) {
    const timeline = buildTimeline(december(id));
    let before = null;
    let nearest = Infinity;
    for (let t = 0; t <= timeline.duration; t += 2) {
      const now = poseAt(timeline, t);
      const [[p0, p1], [q0, q1]] = [blade(now.A, 1), blade(now.B, -1)];
      // Where the lines of the two blades come nearest, along each, and which side of the one the other passes.
      const [u, v, w] = [sub(p1, p0), sub(q1, q0), sub(p0, q0)];
      const [a, b, c, d, e] = [dot(u, u), dot(u, v), dot(v, v), dot(u, w), dot(v, w)];
      const s = (b * e - c * d) / (a * c - b * b);
      const r = (a * e - b * d) / (a * c - b * b);
      const n = cross(u, v);
      const side = dot(n, sub(q0, p0));
      const within = s > 0 && s < 1 && r > 0 && r < 1;
      if (within) nearest = Math.min(nearest, Math.abs(side) / Math.hypot(...n));
      if (before?.within && within) assert.equal(Math.sign(side), Math.sign(before.side), `${id} at ${t} ms: one blade goes through the other`);
      before = { side, within };
    }
    assert.ok(nearest > 3, `${id}: the blades pass ${nearest.toFixed(1)} cm apart at the nearest`);
  }
});

test("the knee behind is turned out toward the camera over the foot, with thigh and shin as long as ever", () => {
  for (const name of ["guard", "parry3", "advLift", "lungeFly", "riposte"]) {
    const J = skeleton(resolvePose({ pose: name }));
    const [kx, ky, kz] = J.kB;
    const hip = J.hipB;
    assert.ok(Math.abs(Math.hypot(kx - hip[0], ky - hip[1], kz - hip[2]) - 44) < 1e-9, `${name}: the thigh is 44 cm`);
    assert.ok(Math.abs(Math.hypot(kx - J.ankB[0], ky - J.ankB[1], kz) - 46) < 1e-9, `${name}: and the shin 46`);
    assert.ok(kz > hip[2] + 5, `${name}: toward the camera, over a foot that points there`);
    const front = J.kF;
    assert.ok(Math.abs(Math.hypot(front[0] - J.hipF[0], front[1] - J.hipF[1], front[2] - J.hipF[2]) - 44) < 1e-9, `${name}: the thigh in front is 44 cm too`);
    assert.ok(Math.abs(Math.hypot(front[0] - J.ankF[0], front[1] - J.ankF[1], front[2]) - 46) < 1e-9, `${name}: and its shin 46`);
    // Turned out, the leg is seen shorter than its bones, and the knee is not as far back as it bends.
    const bent = knee(hip[0], hip[1], J.ankB[0], J.ankB[1], -1);
    assert.ok(Math.hypot(kx - hip[0], ky - hip[1]) < 44 - 0.5, `${name}: the thigh is seen foreshortened`);
    const side = (k) => (J.ankB[0] - hip[0]) * (k[1] - hip[1]) - (J.ankB[1] - hip[1]) * (k[0] - hip[0]);
    assert.ok(side([kx, ky]) * side(bent) > 0 && Math.abs(side([kx, ky])) < Math.abs(side(bent)), `${name}: still bending back, but not as far as it would side on`);
  }
  // A leg that is straight has nowhere to turn: its knee is on the line from the hip to the foot.
  const lunge = skeleton(resolvePose({ pose: "lungeChest" }));
  const [h, a, k] = [lunge.hipB, [...lunge.ankB, 0], lunge.kB];
  const t = ((k[0] - h[0]) * (a[0] - h[0]) + (k[1] - h[1]) * (a[1] - h[1]) + (k[2] - h[2]) * (a[2] - h[2])) / ((a[0] - h[0]) ** 2 + (a[1] - h[1]) ** 2 + (a[2] - h[2]) ** 2);
  assert.ok(Math.hypot(...[0, 1, 2].map((i) => h[i] + (a[i] - h[i]) * t - k[i])) < 0.5, "the back leg in a lunge is straight, and its knee faces no way");
  // The same drawing for a foot lifted off the floor.
  const lifted = skeleton(resolvePose({ pose: "guard", adj: { liftB: 12 } })).kB;
  assert.ok(lifted[2] > 5 && lifted.every(Number.isFinite));
});

test("how far the knee behind is turned out is the pose's: 0 is the flat knee, and the more, the more of its offset is toward the camera", () => {
  const turns = [0, 20, 40, 70, 90];
  const poses = turns.map((kneeOut) => skeleton(resolvePose({ pose: "guard", adj: { kneeOut } })));
  // The knee is turned about the line from its hip to the ankle: how far off the line it is, and how much of that is depth.
  const aboutLine = (J) => {
    const [hx, hy, hz] = J.hipB;
    const ankle = [J.ankB[0], J.ankB[1], 0];
    const line = [ankle[0] - hx, ankle[1] - hy, ankle[2] - hz];
    const length = Math.hypot(...line);
    const knee = [J.kB[0] - hx, J.kB[1] - hy, J.kB[2] - hz];
    const along = (knee[0] * line[0] + knee[1] * line[1] + knee[2] * line[2]) / length;
    const off = knee.map((v, i) => v - (along * line[i]) / length);
    return { thigh: Math.hypot(...knee), shin: Math.hypot(J.kB[0] - ankle[0], J.kB[1] - ankle[1], J.kB[2] - ankle[2]), off: Math.hypot(...off), depth: Math.abs(off[2]) / Math.hypot(...off) };
  };
  const measured = poses.map(aboutLine);
  // At 0 the knee is flat: as near the plane of the piste as the leg lets it be.
  const [flat] = poses;
  assert.deepEqual(flat.kB, knee3(flat.hipB, [flat.ankB[0], flat.ankB[1], 0], -1, 0));
  assert.ok(measured[0].depth < 1e-9, "none of its offset from the line is depth");
  measured.reduce((before, now, i) => {
    assert.ok(now.depth > before.depth, `${turns[i]}°: more of its offset is toward the camera than at the turn before`);
    return now;
  });
  assert.ok(measured.at(-1).depth > 0.99, "at 90° it points straight at the camera");
  // However far it is turned, thigh and shin are as long as ever, and the knee keeps its distance from the line.
  measured.forEach((now, i) => {
    assert.ok(Math.abs(now.thigh - 44) < 1e-9, `${turns[i]}°: the thigh is 44 cm`);
    assert.ok(Math.abs(now.shin - 46) < 1e-9, `${turns[i]}°: and the shin 46`);
    assert.ok(Math.abs(now.off - measured[0].off) < 1e-9, `${turns[i]}°: and the knee is as far off the line from hip to ankle`);
  });
});

test("the knee behind turns out as far as the pose's kneeOut with the hips forward, and further, in proportion, as they sit back over the foot", () => {
  const at = (hx, kneeOut) => kneeBehind(hx, 77, 0, 8, 5, kneeOut);
  const turned = (hx, out) => knee3([hx, 77, 5], [0, 8, 0], -1, out);
  // The plates' rule: 40° with the hip 35 cm or more forward of the foot, 80° with it right over the foot, and between, as far as it is back.
  assert.deepEqual(at(41, 40), turned(41, 40), "in the guard");
  assert.deepEqual(at(35, 40), turned(35, 40), "with the hip as far forward as the guard has it");
  assert.deepEqual(at(17.5, 40), turned(17.5, 60), "halfway back");
  assert.deepEqual(at(0, 40), turned(0, 80), "right over the foot");
  assert.deepEqual(at(-10, 40), turned(-10, 80), "and no further for a hip behind it");
  // The pose's own turn scales that, so 0 is a flat knee however far back the hips are.
  assert.deepEqual(at(41, 20), turned(41, 20));
  assert.deepEqual(at(0, 20), turned(0, 40), "half as far, right over the foot too");
  assert.deepEqual(at(41, 0), turned(41, 0));
  assert.deepEqual(at(0, 0), turned(0, 0), "flat with the weight back, too");
  // Never past straight at the camera, nor turned the other way.
  assert.deepEqual(at(0, 90), turned(0, 90));
  assert.deepEqual(at(41, 120), turned(41, 90));
  assert.deepEqual(at(41, -30), turned(41, 0));
  // So the poses with the weight back turn the knee out further than the guard does, as they were drawn.
  const guard = skeleton(resolvePose({ pose: "guard" })).hipB[0];
  assert.ok(skeleton(resolvePose({ pose: "parry3Back" })).hipB[0] < guard - 10, "the hip is back");
  assert.ok(skeleton(resolvePose({ pose: "parry3" })).kB[2] < skeleton(resolvePose({ pose: "parry3Back" })).kB[2], "and the knee is nearer the camera");
});

test("the motion ghosts use the knee the pose turns, as the drawing does", () => {
  const ghost = (kneeOut, camera) => stickFigure(resolvePose({ pose: "guard", adj: { kneeOut } }), 1, camera).body;
  for (const camera of [0, 30, -60]) assert.notEqual(ghost(0, camera), ghost(40, camera), `${camera}°: the ghost's knee turns with the pose`);
});

test("the marks on the floor follow the foot behind as it turns, and not the knee", () => {
  const marks = (adj) => groundPath(resolvePose({ pose: "guard", adj }), 1, 28);
  assert.notEqual(marks({ toeBack: 40 }), marks({}), "the foot turns, and the marks go round it");
  assert.equal(marks({ kneeOut: 70 }), marks({}), "the knee turns, and they stay");
});

test("an advance lands the front foot where the next guard has it, so no foot slides when the back foot follows", () => {
  const { steps } = buildTimeline(retired("advance-lunge-head-cut"));
  const step = (text) => steps.find((s) => s.label.includes(text));
  const front = (s) => s.A.x + s.A.footF;
  const [guard, lifted, landed, followed] = [steps[0], step("front foot lifts"), step("front foot lands"), step("back foot follows")];
  assert.ok(front(guard) < front(lifted) && front(lifted) < front(landed), "the front foot goes forward");
  assert.equal(front(landed), front(followed), "and stays where it landed while the back foot comes up to it");
  // The leg that lands is straight, as a foot comes down on its heel.
  const J = skeleton(landed.A);
  assert.ok(Math.hypot(J.hipF[0] - J.ankF[0], J.hipF[1] - J.ankF[1], J.hipF[2]) >= 89.95, "on a straight leg");
});

test("the neck takes only part of the body's lean, so the head is held up however the body leans", () => {
  const upright = skeleton(resolvePose({ pose: "guard", adj: { lean: 0 } }));
  const leaning = skeleton(resolvePose({ pose: "guard", adj: { lean: 30 } }));
  const angle = ([x, y]) => (Math.atan2(x, y) * 180) / Math.PI;
  near(angle(upright.nu), 0, 1e-9, "upright, the neck is upright");
  assert.ok(angle(leaning.nu) > 3 && angle(leaning.nu) < 15, `leaning 30°, the neck leans ${angle(leaning.nu)}°`);
  // The head is on the neck, so it stays well up over the base of the neck: higher than it would be on a neck that leant
  // all the way with the body.
  const rise = (J) => J.hd[1] - J.nk[1];
  const [up, forward] = [upright.hd[1] - upright.nk[1], upright.hd[0] - upright.nk[0]];
  const tipped = up * Math.cos(Math.PI / 6) - forward * Math.sin(Math.PI / 6);
  assert.ok(rise(leaning) > tipped + 2, `the head is still held up over it (${rise(leaning)} against ${tipped})`);
  near(Math.hypot(leaning.hd[0] - leaning.nk[0], leaning.hd[1] - leaning.nk[1]), Math.hypot(upright.hd[0] - upright.nk[0], upright.hd[1] - upright.nk[1]), 1e-9, "on a neck as long");
});

test("the sword arm is set on the shoulder turned away, at the front of the chest, and is as long as an arm", () => {
  const side = skeleton(resolvePose({ pose: "guard", adj: { turn: 0 } }));
  const turned = skeleton(resolvePose({ pose: "guard", adj: { turn: 58 } }));
  const spine = (J) => J.T(52, 0)[0];
  assert.ok(Math.abs(side.sh[0] - side.T(50, 0)[0]) < 1e-9, "side on, the shoulder is over the spine");
  assert.ok(turned.sh[0] - turned.T(50, 0)[0] > 12, "turned, it is well forward of it");
  assert.ok(turned.sh[0] - spine(turned) > 12 && spine(turned) - turned.rs[0] > 12, "and the other shoulder well behind");
  for (const J of [side, turned]) {
    const upper = Math.hypot(J.el[0] - J.sh[0], J.el[1] - J.sh[1]);
    const fore = Math.hypot(J.hn[0] - J.el[0], J.hn[1] - J.el[1]);
    assert.ok(Math.abs(upper - 32) < 1e-9 && Math.abs(fore - 37) < 1e-9, "shoulder to elbow, and elbow to the grip");
  }
  // From the shoulder the hand reaches the length of the arm, so the guard hand is well ahead of the chest.
  assert.ok(turned.hn[0] - turned.sh[0] > 40);
});

test("a leg too short to reach the foot goes straight toward it", () => {
  const [kx, ky] = knee(0, 200, 0, 8);
  assert.ok(Math.abs(kx) < 1e-9);
  assert.ok(Math.abs(ky - (200 - 44 * (192 / 90))) < 1e-9);
});

test("the blade tip is 88 cm from the hand", () => {
  for (const name of ["guard", "parry5", "riposte"]) {
    const J = skeleton(resolvePose({ pose: name }));
    const [x, y, z] = J.tip;
    assert.ok(Math.abs(Math.hypot(x - J.hn[0], y - J.hn[1], z - J.hn[2]) - 88) < 1e-9, name);
  }
});

test("seen square on, a fencer facing left mirrors one facing right", () => {
  const pose = { x: 100 };
  assert.deepEqual(projector(pose, 1, 0)([10, 20, 5]), [110, -20]);
  assert.deepEqual(projector(pose, -1, 0)([10, 20, 5]), [90, -20]);
});

test("turning the camera swings the piste around the pivot and brings depth into view", () => {
  const atPivot = projector({ x: PIVOT }, 1, 90)([0, 0, 10]);
  assert.ok(Math.abs(atPivot[0] - (PIVOT + 10)) < 1e-9);
  const farAlong = projector({ x: PIVOT + 100 }, 1, 60)([0, 0, 0]);
  assert.ok(Math.abs(farAlong[0] - (PIVOT + 50)) < 1e-9);
});

test("a shape worked out as the camera sees it is set across the page and up, and the projector knows its camera", () => {
  for (const camera of [-60, 0, 25, 60]) {
    const c = Math.cos((camera * Math.PI) / 180);
    for (const dir of [1, -1]) {
      const W = projector({ x: 140 }, dir, camera);
      assert.equal(W.camera, camera);
      const [x, y] = W.flat([20, 35]);
      assert.ok(Math.abs(x - ((140 - PIVOT) * c + PIVOT + dir * 20)) < 1e-9, `across, facing ${dir} from ${camera}°`);
      assert.equal(y, -35);
    }
  }
});

test("the shoulders turn toward the camera by the pose's turn: the two arms lie in planes either side of the body", () => {
  const side = skeleton(resolvePose({ pose: "guard", adj: { turn: 0 } }));
  const turned = skeleton(resolvePose({ pose: "guard", adj: { turn: 58 } }));
  assert.ok(Math.abs(side.sh[2] + 22) < 1e-9 && Math.abs(side.rs[2] - 22) < 1e-9, "side on, a shoulder's width either side");
  assert.ok(Math.abs(turned.sh[2] + 22 * Math.cos((58 * Math.PI) / 180)) < 1e-9, "turned, nearer the line of sight");
  assert.ok(Math.abs(turned.rs[2] + turned.sh[2]) < 1e-9, "evenly either side");
  assert.ok(turned.sh[0] !== side.sh[0] || turned.rs[0] !== side.rs[0], "and the rear shoulder is set back");
  assert.ok(Math.abs(turned.rs[0] - turned.T(48, 0)[0]) > 5, "well behind the spine");
});

test("the stage looks where the fencers are: everyone, at every step, is in a frame the shape of the page", () => {
  const shape = DEFAULT_FRAME[2] / DEFAULT_FRAME[3];
  // The library's frames hold the whole blade, the postures' as much of it as BASE_BLADE says.
  for (const [phrase, blade] of [...SCENES.map((scene) => [scene.phrase, undefined]), [basePhrase(), BASE_BLADE]]) {
    const timeline = buildTimeline(phrase);
    const [x, y, w, h] = frameOf(timeline, blade);
    assert.ok(Math.abs(w / h - shape) < 0.01, `${phrase.name} is in the shape of the page`);
    assert.ok(w >= DEFAULT_FRAME[2] * 0.72 - 0.1 && w <= DEFAULT_FRAME[2] * 1.3 + 0.1, `${phrase.name} is no closer than a third of the way in, nor further than a third out (${w})`);
    assert.ok(y < 0 && y + h > 8, "the floor is in it, with room under it for the strokes at the feet");
    for (const step of timeline.steps) {
      for (const [who, dir] of timeline.solo ? [["A", 1]] : [["A", 1], ["B", -1]]) {
        const J = skeleton(step[who]);
        const W = projector(step[who], dir, 0);
        const counted = blade === undefined ? J.tip : J.at(blade);
        for (const [name, q] of Object.entries({ head: J.hd, hand: J.hn, blade: counted, back: J.ankB, front: J.ankF })) {
          const [px, py] = W(q);
          assert.ok(px >= x && px <= x + w && py >= y && py <= y + h, `${phrase.name}: ${who}'s ${name} is on the stage`);
        }
      }
    }
  }
});

test("the stage goes round with the camera: its box keeps its size and slides as the fencers do, and everyone stays in view all the way round", () => {
  const frame = [-80, -236, 420, 254];
  assert.deepEqual(frameFrom(frame), frame, "with the camera at 0, as it was worked out");
  assert.deepEqual(frameFrom(frame, 180), [-110, -236, 420, 254], "on the other side, as far from the pivot on the other side");
  assert.deepEqual(frameFrom(frame, 90), [-95, -236, 420, 254], "end on, centred on the pivot");
  assert.deepEqual(frameFrom(frameFrom(frame, 180), 180), frame, "and back again");
  for (const camera of [-180, -120, -60, -25, 0, 25, 60, 120, 180]) {
    const [x, y, w, h] = frameFrom(frame, camera);
    assert.deepEqual([y, w, h], [-236, 420, 254], `camera ${camera}°: it never zooms`);
    assert.deepEqual(frameFrom(frame, -camera), [x, y, w, h], `camera ${camera}°: the same either way round`);
    // The middle of it is where the middle of what it holds goes: toward the pivot as the camera turns from side on.
    near(x + w / 2 - PIVOT, (frame[0] + frame[2] / 2 - PIVOT) * Math.cos((camera * Math.PI) / 180), 0.06, `camera ${camera}°: its middle`);
  }
  // Everything the phrase holds stays in the frame, at every step, however far round the camera goes.
  for (const [phrase, blade] of [...SCENES.map((scene) => [scene.phrase, undefined]), [basePhrase(), BASE_BLADE]]) {
    const timeline = buildTimeline(phrase);
    const base = frameOf(timeline, blade);
    for (let camera = -180; camera <= 180; camera += 15) {
      const [x, y, w, h] = frameFrom(base, camera);
      for (const step of timeline.steps) {
        for (const [who, dir] of timeline.solo ? [["A", 1]] : [["A", 1], ["B", -1]]) {
          const J = skeleton(step[who]);
          const W = projector(step[who], dir, camera);
          const counted = blade === undefined ? J.tip : J.at(blade);
          for (const [name, q] of Object.entries({ head: J.hd, hand: J.hn, blade: counted, back: J.ankB, front: J.ankF })) {
            const [px, py] = W(q);
            assert.ok(px >= x && px <= x + w && py >= y && py <= y + h, `${phrase.name}, camera ${camera}°: ${who}'s ${name} is on the stage`);
          }
        }
      }
    }
  }
});

test("the light is on the camera's side, high, and to the left of what is seen, shared between a light on each side as the camera goes round", () => {
  // In the frame the figures are drawn in, where the stage is then shown in a mirror: to the right.
  const [near_, far] = lightsFor(0);
  assert.deepEqual([near_.at, far.at], [[150, 300, 260], [-150, 300, -260]], "one on the camera's side at 0, one on the other");
  for (let camera = -180; camera <= 180; camera += 5) {
    const [a, b] = lightsFor(camera);
    near(a.weight + b.weight, 1, 1e-9, `camera ${camera}°: the two make one light`);
    assert.ok(a.weight >= 0 && b.weight >= 0, `camera ${camera}°: neither is negative`);
    // Within 60° of side on, the light of that side gives all of it, as the one light did when the camera went no further.
    if (Math.abs(camera) <= 60) assert.equal(a.weight, 1, `camera ${camera}°: all of it from the near side`);
    if (Math.abs(camera) >= 120) assert.equal(b.weight, 1, `camera ${camera}°: all of it from the far side`);
  }
  // It does not jump as the camera passes end on: it changes a little at a time, and is shared evenly at the very turn.
  near(lightsFor(90)[0].weight, 0.5, 1e-9, "shared evenly end on");
  for (let camera = -180; camera < 180; camera += 1) {
    assert.ok(Math.abs(lightsFor(camera + 1)[0].weight - lightsFor(camera)[0].weight) < 0.05, `camera ${camera}°: no jump`);
  }
  assert.deepEqual(lightsFor(180), lightsFor(-180), "the same from either way round");
});

test("from the other side of the piste the pair change places across the page, which the stage's mirror turns back", () => {
  const [a, b] = [resolvePose({ pose: "guard", x: 0 }), resolvePose({ pose: "guard", x: 310 })];
  const across = (camera) => [projector(a, 1, camera)(skeleton(a).hip)[0], projector(b, -1, camera)(skeleton(b).hip)[0]];
  const [fromA, fromB] = [across(0), across(180)];
  assert.ok(fromA[0] < fromA[1], "from the side the skeleton is worked out for, A is on the left");
  assert.ok(fromB[0] > fromB[1], "from the other side A is on the right");
  // The mirror, about the pivot, puts each exactly where it stood when seen from the first side.
  fromB.forEach((x, i) => near(2 * PIVOT - x, fromA[i], 1e-9, `${["A", "B"][i]} turned back by the mirror`));
});

test("the postures are looked at closer than their whole blades allow, with the fencer in view from every camera angle, all the way round", () => {
  const timeline = buildTimeline(basePhrase());
  const whole = frameOf(timeline);
  const base = frameOf(timeline, BASE_BLADE);
  assert.ok(base[3] < whole[3] * 0.95, `the view is closer: ${base[3]} high, against ${whole[3]} for the whole blade`);
  for (const step of timeline.steps) {
    const J = skeleton(step.A);
    // Heel and toe of each foot, on the floor.
    const feet = [-8, 24].flatMap((reach) => [[J.ankB[0] + reach, 0], [J.ankF[0] + reach, 0]]);
    const parts = [["head", [J.hd[0], J.hd[1] + 14]], ["hand", J.hn], ["rear hand", J.rh], ["blade", J.at(BASE_BLADE)], ...feet.map((q) => ["foot", q])];
    // The camera goes as far round either way as the slider allows.
    for (let camera = -CAMERA_LIMIT; camera <= CAMERA_LIMIT; camera += 15) {
      const [x, y, w, h] = frameFrom(base, camera);
      const W = projector(step.A, 1, camera);
      for (const [name, q] of parts) {
        const [px, py] = W(q);
        assert.ok(px >= x && px <= x + w && py >= y && py <= y + h, `${step.label}, camera ${camera}°: the ${name} is on the stage`);
      }
    }
  }
});

test("a close-up looks at the sword hand: the fist, the hilt and the forte of the blade, in the shape of every view", () => {
  const holds = ([x, y, w, h], [px, py]) => px > x && px < x + w && py > y && py < y + h;
  for (const name of Object.keys(POSES)) {
    for (const [dir, camera] of [[1, 180], [1, 205], [1, 120], [-1, 180], [-1, 240]]) {
      const pose = resolvePose({ pose: name, x: dir > 0 ? 0 : 310 });
      const frame = handFrame(pose, dir, camera);
      near(frame[2] / frame[3], DEFAULT_FRAME[2] / DEFAULT_FRAME[3], 0.01, `${name}: the shape of every view`);
      assert.ok(frame[2] < DEFAULT_FRAME[2] / 5, `${name}: close`);
      const J = skeleton(pose);
      const W = projector(pose, dir, camera);
      for (const [what, q] of [["hand", J.hn], ["forte", J.at(14)], ["blade's root", J.at(3)]]) assert.ok(holds(frame, W(q)), `${name} facing ${dir} from ${camera}°: the ${what} is in view`);
    }
  }
});

test("a frame holds the blade only as far as it is told, and all of it unless told less", () => {
  // The blade held up: its point sets how high the stage must reach.
  const timeline = buildTimeline({ solo: true, steps: [{ A: { pose: "prep", x: 60 } }] });
  const pose = timeline.steps[0].A;
  const J = skeleton(pose);
  const W = projector(pose, 1, 0);
  const holds = ([x, y, w, h], q) => {
    const [px, py] = W(q);
    return px >= x && px <= x + w && py >= y && py <= y + h;
  };
  const whole = frameOf(timeline);
  const short = frameOf(timeline, 40);
  assert.ok(holds(whole, J.tip), "all of the blade, unless told less");
  assert.ok(holds(short, J.at(40)) && !holds(short, J.tip), "the first 40 cm, and the point runs off");
  assert.ok(holds(short, J.hn) && holds(short, [J.hd[0], J.hd[1] + 14]), "the hand and the head stay in");
  assert.ok(short[3] < whole[3], "so the view is closer");
  assert.ok(frameOf(timeline, 0)[3] <= short[3], "and the less is counted, the closer it gets");
});

test("a lone fencer is looked at closer than a pair, and the frame is worked out from the phrase alone", () => {
  // A guard with the sword arm low and the blade angled forward, whatever hand the library's own guard holds: the test is of how
  // the frame is worked out, and a blade held upright is taller than the pair's lunge is wide.
  const guard = (x) => ({ pose: "guard", x, adj: { arm: -24, fore: -4, blade: 34 } });
  const lone = frameOf(buildTimeline({ solo: true, steps: [{ A: guard(40) }] }));
  const pair = frameOf(buildTimeline({ steps: [{ A: { pose: "lungeChest", x: 0 }, B: { pose: "parry3", x: 245 } }] }));
  assert.ok(lone[2] < pair[2], `${lone[2]} is closer than ${pair[2]}`);
  assert.deepEqual(frameOf(buildTimeline({ solo: true, steps: [{ A: guard(40) }] })), lone);
  // Where the fencers stand moves the frame across, and does not zoom it.
  const moved = frameOf(buildTimeline({ solo: true, steps: [{ A: guard(340) }] }));
  assert.ok(Math.abs(moved[2] - lone[2]) < 1e-9 && Math.abs(moved[3] - lone[3]) < 1e-9);
  assert.ok(Math.abs(moved[0] - lone[0] - 300) < 0.2, "moved with him");
});

test("the floor has a tick every 50 cm, and a longer one at the centre", () => {
  const d = floorPath(0);
  assert.ok(d.startsWith("M-600.0 0 H900.0"));
  assert.equal(d.match(/ V/g).length, 29);
  assert.ok(d.includes("M100.0 0 V6"));
  assert.ok(d.includes("M50.0 0 V3"));
  assert.ok(floorPath(60).startsWith("M-242.5 0 H507.5"));
});

test("blade paths sample the whole phrase about every 10 ms, at most 700 times", () => {
  const timeline = buildTimeline(retired("advance-lunge-head-cut"));
  const paths = bladePaths(timeline, 0);
  assert.equal(paths.times.length, 340);
  assert.equal(paths.times[0], 0);
  assert.equal(paths.times.at(-1), timeline.duration);
  assert.equal(paths.a[0], bladeTip(timeline.steps[0].A, 1, 0));
  assert.equal(paths.b.at(-1), bladeTip(timeline.steps.at(-1).B, -1, 0));

  const long = buildTimeline({ steps: [{ hold: 60000 }] });
  assert.equal(bladePaths(long, 0).times.length, 701);
});

test("the hand position turns the hand about the blade: the edge down in the third, out in the second, up in the first, in in the fourth", () => {
  const frame = (hand) => gripFrame(skeleton(resolvePose({ pose: "extend", adj: { hand, blade: 0 } })));
  const G = frame(0);
  // The frame is square: along the blade, the way the edge faces and the way the palm faces.
  for (const [a, b] of [[G.a, G.e], [G.e, G.s], [G.s, G.a]]) near(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], 0, 1e-9, "square");
  near(G.a[0], 1, 1e-9, "the blade points at the opponent");
  // The third position: thumb up, so the edge faces down, and the palm faces in, away from the sword arm (+z).
  near(G.e[1], -1, 1e-9, "third, the edge down");
  near(G.s[2], 1, 1e-9, "third, the palm in");
  // The second: palm down and the edge out.
  near(frame(-90).e[2], -1, 1e-9, "second, the edge out");
  near(frame(-90).s[1], -1, 1e-9, "second, the palm down");
  // The first: turned right over, thumb down and the edge up.
  near(frame(-180).e[1], 1, 1e-9, "first, the edge up");
  // The fourth: palm up and the edge in.
  near(frame(90).e[2], 1, 1e-9, "fourth, the edge in");
  near(frame(90).s[1], 1, 1e-9, "fourth, the palm up");
  // Half way between the second and the third, the edge faces down and out.
  near(frame(-45).e[1], -Math.SQRT1_2, 1e-9, "2/3, the edge half way down");
  // The hand turns, and the blade lies where it did: its point is where the pose puts it.
  assert.equal(bladeTip(resolvePose({ pose: "guard", adj: { hand: -90 } }), 1, 25), bladeTip(resolvePose({ pose: "guard", adj: { hand: 90 } }), 1, 25));
});

test("no scene bends a sword wrist further than a wrist goes, nor passes a blade through its own fencer's head", () => {
  // The bend at the wrist: the angle between the forearm and the blade, in three dimensions. The most any step asks of
  // it is parry 5 turned toward the cut, 104.6°.
  const bend = (pose) => {
    const J = skeleton(pose);
    const fore = [0, 1, 2].map((i) => J.hn[i] - J.el[i]);
    const blade = [0, 1, 2].map((i) => J.at(1)[i] - J.hn[i]);
    return (Math.acos(fore.reduce((sum, v, i) => sum + v * blade[i], 0) / Math.hypot(...fore)) * 180) / Math.PI;
  };
  // Side on, the closest the blade comes to the middle of the head. The books' swings, the circles and its air cuts go round
  // the head and the body and not only past them, and so do the salute and the cuts with a swing from the bind, so side on they
  // cross it: movements.test.js, aircuts.test.js, salute.test.js, bindcuts.test.js and arlow.test.js hold those to the body itself.
  const ARLOW_ROUND = ["head-inside", "head-outside", "outer-face", "inner-face", "chest-and-belly"];
  const ROUND = ["book-inner-swings", "book-outer-swings", "book-short-swings", "book-counter-parry-swings", ...ARLOW_ROUND.map((name) => `arlow-swing-${name}`), ...[...AIR_CUTS, ...SALUTES, ...BOUND_EXERCISES.filter(({ id }) => /-(swung|angle)-cuts-/.test(id))].map(({ id }) => id)];
  const round = new Set(PRESETS.filter(({ id }) => ROUND.includes(id)).map(({ phrase }) => phrase));
  assert.equal(round.size, ROUND.length);
  const clear = (pose) => {
    const J = skeleton(pose);
    return Math.min(...Array.from({ length: 45 }, (_, i) => Math.hypot(J.at(i * 2)[0] - J.hd[0], J.at(i * 2)[1] - J.hd[1])));
  };
  for (const phrase of [...SCENES.map((scene) => scene.phrase), basePhrase()]) {
    const timeline = buildTimeline(phrase);
    for (let t = 0; t <= timeline.duration; t += 5) {
      const at = poseAt(timeline, t);
      for (const who of timeline.solo ? ["A"] : ["A", "B"]) {
        assert.ok(bend(at[who]) <= 105, `${phrase.name}, ${who} at ${t} ms: the wrist bends ${bend(at[who]).toFixed(0)}°`);
        if (!round.has(phrase)) assert.ok(clear(at[who]) >= 25, `${phrase.name}, ${who} at ${t} ms: the blade comes ${clear(at[who]).toFixed(1)} cm from the middle of the head`);
      }
    }
  }
});


test("the sword arm can be turned out of the plane of its shoulder, across the chest; turned by nothing, it stays in that plane", () => {
  const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const plain = skeleton(resolvePose({ pose: "guard" }));
  assert.equal(plain.el[2], plain.sh[2], "the elbow is in the plane of the sword shoulder");
  assert.equal(plain.hn[2], plain.sh[2], "and so is the hand");
  // Every pose that does not turn the arm keeps it there, as before the arm could be turned.
  for (const name of Object.keys(POSES)) {
    if ("armYaw" in POSES[name] || "foreYaw" in POSES[name]) continue;
    const J = skeleton(resolvePose({ pose: name }));
    assert.equal(J.hn[2], J.sh[2], `${name}: the hand stays in the plane`);
  }
  // Turned either way, the upper arm and the forearm are as long as they were.
  for (const adj of [{ armYaw: 40 }, { foreYaw: -50 }, { armYaw: 79, arm: -6, foreYaw: -9, fore: 77 }, { armYaw: -60, foreYaw: 80, fore: -120 }]) {
    const J = skeleton(resolvePose({ pose: "guard", adj }));
    near(length(J.sh, J.el), 32, 1e-9, `${JSON.stringify(adj)}: the upper arm`);
    near(length(J.el, J.hn), 37, 1e-9, `${JSON.stringify(adj)}: the forearm`);
  }
  // Toward the camera is across the chest from the sword side, as the blade's yaw turns it: the elbow goes that way by the
  // sine of the turn, and the forearm, turned by nothing, goes on in the plane the elbow is in.
  const across = skeleton(resolvePose({ pose: "guard", adj: { armYaw: 40 } }));
  near(across.el[2] - across.sh[2], 32 * Math.sin((40 * Math.PI) / 180), 1e-9, "the elbow goes across by the sine of the turn");
  assert.equal(across.hn[2], across.el[2], "the forearm stays level with the elbow");
  near(across.el[0] - across.sh[0], 32 * Math.cos((POSES.guard.arm * Math.PI) / 180) * Math.cos((40 * Math.PI) / 180), 1e-9, "and goes forward as far as the turn leaves it");
  // The forearm turned across takes the hand across, and the turn of each adds.
  const both = skeleton(resolvePose({ pose: "guard", adj: { armYaw: 20, foreYaw: 30 } }));
  near(both.hn[2] - both.sh[2], 32 * Math.sin((20 * Math.PI) / 180) + 37 * Math.sin((30 * Math.PI) / 180), 1e-9, "the hand goes across by both");
  // The sabre goes where the hand does: its point moves with it, and the blade's own direction is not changed.
  const at = (adj) => skeleton(resolvePose({ pose: "guard", adj }));
  const [a, b] = [at({}), at({ armYaw: 40 })];
  near(b.tip[2] - a.tip[2], b.hn[2] - a.hn[2], 1e-9, "the point moves across as far as the hand");
});

// ---------- The plan: the fencers seen from above ----------

// Every point of the skeleton the plan has to hold, as the plan's frame takes them.
const PLAN_POINTS = (J) => [J.hipF, J.hipB, J.kF, J.kB, J.sh, J.rs, J.el, J.hn, J.re, J.rh, J.tip];

test("seen from above, a point is as far across the page as the stage has it, and as far toward the camera as the stage's depth says", () => {
  const pose = resolvePose({ pose: "guard", x: 40, adj: { armYaw: 20, yaw: 12 } });
  const J = skeleton(pose);
  for (const dir of [1, -1]) {
    for (const camera of [-180, -140, -90, -33, 0, 25, 90, 180, 205]) {
      const [W, T] = [projector(pose, dir, camera), topProjector(pose, dir, camera)];
      for (const q of [J.ankB, J.hipF, J.sh, J.el, J.hn, J.tip, J.rs, J.kB]) {
        assert.equal(T(q)[0].toFixed(9), W(q)[0].toFixed(9), `across the page, dir ${dir}, camera ${camera}`);
        // Two points of the body differ in depth by what the stage says a step toward the camera is.
        const step = [3, 0, -7];
        const at = [q[0], q[1], q[2] || 0];
        const moved = at.map((v, i) => v + step[i]);
        near(T(moved)[1] - T(at)[1], W.depth(step), 1e-9, `depth, dir ${dir}, camera ${camera}`);
      }
    }
  }
  // Seen from the side the page starts on (180, with the stage mirrored) the sword side of A is toward the camera and so
  // lower down the page, and B, who is A turned round, has his the other way; seen from the other side (0), the opposite.
  const T = (dir, camera) => topProjector(pose, dir, camera);
  assert.ok(T(1, 180)(J.sh)[1] > 0 && T(1, 180)(J.rs)[1] < 0, "A's sword shoulder toward the camera at 180, the rear one away");
  assert.ok(T(-1, 180)(J.sh)[1] < 0 && T(-1, 180)(J.rs)[1] > 0, "B's the other way");
  assert.ok(T(1, 0)(J.sh)[1] < 0 && T(1, 0)(J.rs)[1] > 0, "and from the other side of the piste, the other way again");
  // The line of the piste, the feet on it, has no depth, on either side; end on it runs down the page.
  for (const camera of [0, 180]) for (const dir of [1, -1]) near(topProjector(pose, dir, camera)([J.ankB[0], 0, 0])[1], 0, 1e-12, `the piste at ${camera}`);
  assert.ok(Math.abs(topProjector(pose, 1, 90)(J.ankF)[1] - topProjector(pose, 1, 90)(J.ankB)[1]) > 50, "end on, the piste runs down the page");
});

test("the plan draws each fencer from above: the legs, shoulders, arms, head and blade of the stage's sticks, and a shoe under each foot", () => {
  const number = "-?\\d+(?:\\.\\d)?";
  for (const camera of [0, 180]) {
    for (const [pose, dir] of [[resolvePose({ pose: "guard", x: 0, adj: { yaw: 18, armYaw: 10 } }), 1], [resolvePose({ pose: "lungeHead", x: 310 }), -1]]) {
      const J = skeleton(pose);
      const T = topProjector(pose, dir, camera);
      const figure = planFigure(pose, dir, camera);
      for (const d of Object.values(figure)) assert.doesNotMatch(d, BAD_NUMBER);
      // The blade is the stage's line, from a little behind the hand to the point, seen from above.
      const [from, to] = [T(J.at(-7)), T(J.tip)];
      assert.equal(figure.blade, `M${from[0].toFixed(1)} ${from[1].toFixed(1)}L${to[0].toFixed(1)} ${to[1].toFixed(1)}`);
      // The head is a circle round the head's place.
      const head = T(J.hd);
      assert.match(figure.body, new RegExp(`M${(head[0] - 10).toFixed(1)} ${head[1].toFixed(1)}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0$`));
      // Every joint is a point of the body's lines, in its place from above.
      for (const q of [J.hipB, J.kB, J.ankB, J.hipF, J.kF, J.ankF, J.sh, J.el, J.hn, J.rs, J.re, J.rh]) {
        const [x, y] = T(q);
        assert.ok(figure.body.includes(`${x.toFixed(1)} ${y.toFixed(1)}`), `${camera}: ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      assert.match(figure.body, new RegExp(`^M${number} ${number}(L${number} ${number})*`));
      // Two shoes, each a shut shape of four corners.
      const shoes = readPath(figure.shoes);
      assert.equal(shoes.length, 2);
      for (const shoe of shoes) assert.ok(shoe.closed && shoe.points.length === 4, "a shoe is four corners");
    }
  }
});

test("a shoe seen from above is 28 cm long and 10 wide: along the piste in front, across it behind, turned back as the foot is", () => {
  for (const toeBack of [0, 14, 30, 45]) {
    const pose = resolvePose({ pose: "guard", x: 0, adj: { toeBack } });
    const J = skeleton(pose);
    const [front, back] = readPath(planFigure(pose, 1, 180).shoes);
    const side = (shoe, a, b) => [shoe.points[b][0] - shoe.points[a][0], shoe.points[b][1] - shoe.points[a][1]];
    // The first side of each is from heel to toe, on one side of the foot (the points go heel, toe, toe, heel).
    const [fx, fy] = side(front, 0, 1);
    near(Math.hypot(fx, fy), SHOE.heel + SHOE.toe, 0.15, "the front shoe's length");
    near(fy, 0, 0.15, "the front shoe lies along the piste");
    const [bx, by] = side(back, 0, 1);
    near(Math.hypot(bx, by), SHOE.heel + SHOE.toe, 0.15, "the back shoe's length");
    // Across the piste, turned back by `toeBack`: toward the camera at 0 and so up the page seen from 180.
    const along = footDirections(pose).back;
    near(bx, -along[0] * (SHOE.heel + SHOE.toe), 0.15, `the back shoe's way along the piste at ${toeBack}`);
    near(by, -along[1] * (SHOE.heel + SHOE.toe), 0.15, `and across it at ${toeBack}`);
    const [wx, wy] = side(front, 1, 2);
    near(Math.hypot(wx, wy), 2 * SHOE.half, 0.15, "the width");
    // Each is a rectangle, the last side as long as the one across from it, and each is under its own foot: the ankle is 7 cm
    // on from the heel and in the middle across.
    const T = topProjector(pose, 1, 180);
    for (const [shoe, ankle] of [[front, J.ankF], [back, J.ankB]]) {
      const [p0, p1, p2, p3] = shoe.points;
      near(p3[0] - p0[0], p2[0] - p1[0], 0.15, "opposite sides of a shoe are as long and as turned");
      near(p3[1] - p0[1], p2[1] - p1[1], 0.15, "across too");
      const along = SHOE.heel / (SHOE.heel + SHOE.toe);
      const [ax, ay] = T(ankle);
      near(ax, p0[0] + (p1[0] - p0[0]) * along + (p3[0] - p0[0]) / 2, 0.15, "the ankle is along the shoe");
      near(ay, p0[1] + (p1[1] - p0[1]) * along + (p3[1] - p0[1]) / 2, 0.15, "and in the middle of it across");
    }
  }
  // The feet's directions: the front at the opponent, the back across the piste and turned back by the pose's toe.
  assert.deepEqual(footDirections({ toeBack: 0 }).front, [1, 0]);
  near(footDirections({ toeBack: 30 }).back[0], -0.5, 1e-12);
  near(footDirections({ toeBack: 30 }).back[1], Math.cos(Math.PI / 6), 1e-12);
  assert.deepEqual(footDirections({}).back, [-0, 1]);
});

test("the piste seen from above is its centre line with a tick every 50 cm, and a longer one at the centre", () => {
  for (const camera of [0, 180]) {
    const d = planFloorPath(camera);
    assert.doesNotMatch(d, BAD_NUMBER);
    const shapes = readPath(d);
    // The line, then a tick at each 50 cm from -550 to 850.
    assert.equal(shapes.length, 1 + 29);
    const [line, ...ticks] = shapes;
    near(Math.abs(line.points[1][0] - line.points[0][0]), 1500, 0.2, "the line is the piste's length");
    near(line.points[0][1], 0, 0.06, "on the piste's line");
    near(line.points[1][1], 0, 0.06);
    // Each tick runs across the line, three cm either side, the one at 100 cm six.
    const lengths = ticks.map((tick) => Math.abs(tick.points[1][1] - tick.points[0][1]));
    for (const [i, length] of lengths.entries()) near(length, -550 + i * 50 === 100 ? 12 : 6, 0.2, `tick ${i}`);
    // The ticks are across the page where the stage's floor has its own: each 50 cm from the pivot, turned for the camera.
    const stage = [...floorPath(camera).matchAll(/M(-?[\d.]+) 0 V/g)].map((m) => m[1]);
    assert.equal(stage.length, ticks.length);
    assert.deepEqual(ticks.map((tick) => tick.points[0][0].toFixed(1)), stage);
  }
});

test("the plan looks at the piste from above through one box, as wide as the stage's, which takes in a pose that reaches far across by growing", () => {
  const guard = resolvePose({ pose: "guard", x: 0 });
  const second = resolvePose({ pose: "guard", x: 310 });
  for (const camera of [180, 0]) {
    const [x, , w] = frameFrom(DEFAULT_FRAME, camera);
    const frame = planFrame([[guard, 1], [second, -1]], camera);
    // The piste is along the middle, and the box is in the stage's shape across the page, and a good deal less tall.
    assert.deepEqual(frame, [x + w / 2 - 210, -45, 420, 90].map((v) => Math.round(v * 10) / 10));
    // Poses that reach little across the piste give the same box, so that it never moves as they are shaped.
    assert.deepEqual(planFrame([[resolvePose({ pose: "guard", x: 20, adj: { yaw: 10, armYaw: 6, kneeOut: 60 } }), 1]], camera), frame);
    // With nobody in it, it is the same box too.
    assert.deepEqual(planFrame([], camera), frame);
    // A blade turned far across the body reaches past it: the box grows, in the same shape, about the same middle.
    const wide = planFrame([[resolvePose({ pose: "guard", x: 0, adj: { yaw: 80 } }), 1]], camera);
    assert.ok(wide[2] > 420 + 20 && wide[3] > 90 + 4, `${wide}`);
    near(wide[2] / wide[3], 420 / 90, 0.05, "the shape");
    near(wide[0] + wide[2] / 2, frame[0] + frame[2] / 2, 0.1, "the same middle across the page");
    near(wide[1] + wide[3] / 2, 0, 0.1, "and the piste still along the middle");
  }
  // Everything of everyone is inside it, with room to spare, in every scene, at every step, from either side.
  for (const phrase of [...SCENES.map((scene) => scene.phrase), basePhrase()]) {
    const timeline = buildTimeline(phrase);
    for (const camera of [180, 0]) {
      const fencers = timeline.steps.flatMap((step) => [[step.A, 1], ...(timeline.solo ? [] : [[step.B, -1]])]);
      const [, y, , h] = planFrame(fencers, camera);
      for (const [pose, dir] of fencers) {
        const T = topProjector(pose, dir, camera);
        for (const q of PLAN_POINTS(skeleton(pose))) assert.ok(T(q)[1] > y + 13.9 && T(q)[1] < y + h - 13.9, `${phrase.name}: ${T(q)[1]} in ${y}..${y + h}`);
      }
    }
  }
});
