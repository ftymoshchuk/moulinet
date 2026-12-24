// How the sword arm holds the sabre: given where the sabre is and which way its edge faces, how the hand lies on the grip, how
// the wrist bends, how far the forearm is turned and where the elbow goes.
//
// The sabre is where the pose has it, always, and the hand never lets go of it. What gives is what gives in an arm. The elbow
// swings round the line from the shoulder to the wrist. The grip lies more or less across the palm, as the fingers close on it
// or open: across it in a fist, along it as the arm is stretched out, and past square as the point falls behind the hand in a
// moulinet; and it rolls a little in the fingers, so that the edge is not always where the knuckles are. Of all the ways to
// hold the sabre these allow, this takes the most comfortable: each joint near the middle of what it can do, the elbow near
// where the pose has it, and the arm outside the body.
//
// Several ways can be as good as each other, and which is best can change from one moment to the next. So it is not the best
// that is taken but the mean of all of them, each weighted by how good it is, which moves smoothly as the sabre does and needs
// nothing of the moment before. That is not enough for the elbow, which can be as well off hanging down as raised out to the
// side: in a scene it would jump from the one to the other. So a scene's elbow is planned before it is drawn (`planArms`): how
// far round it is at each step, so that it goes smoothly from step to step and is comfortable on the way.

const RAD = Math.PI / 180;

// Which ways are tried: the elbow round the line from the shoulder to the wrist, how the grip lies in the hand, and how far it
// is rolled in the fingers (degrees). Those nearest the middle come first, since most of the rest are then soon given up.
const SWING_STEP = 12;
const SWINGS = Array.from({ length: 360 / SWING_STEP }, (_, i) => i * SWING_STEP);
const LAYS = [30, 45, 15, 60, 0, 70, -15];
const ROLLS = [0, 16, -16];
// How the grip lies in an easy fist, turned this far from the line of the knuckles toward the fingers (degrees).
export const EASY_LAY = 40;
// Of each joint: the middle of what is comfortable, how far either way from there it goes before it is strained (degrees), and
// what that much counts for. Past it, it counts more and more. The turn of the forearm is more with the palm turned away from
// the bend of the elbow, the bend of the wrist more toward the palm, and its tilt more toward the little finger. The upper arm
// is lifted from hanging down, and turned about itself outward from having the forearm in front; how far it reaches across the
// chest is the sine of that angle.
const COMFORT = {
  lift: { middle: 45, reach: 60, counts: 0.5 },
  spin: { middle: 20, reach: 75, counts: 0.7 },
  cross: { middle: -0.1, reach: 0.75, counts: 0.4 },
  turn: { middle: 5, reach: 80, counts: 1 },
  bend: { middle: 0, reach: 55, counts: 1.3 },
  tilt: { middle: 5, reach: 30, counts: 0.8 },
  lay: { middle: 35, reach: 30, counts: 0.7 },
  roll: { middle: 0, reach: 16, counts: 0.35 },
};
const PAST = 50;
// How far the elbow may be from where the pose has it before that counts as much as a joint at the end of its reach (cm), and
// how much it counts at most, so that an elbow which must go elsewhere is free to.
const ELBOW_NEAR = 15;
const ELBOW_MOST = 4;
// The trunk, which the arm stays out of: half as wide across the shoulders and half as deep as this, the arm's own thickness
// with it, up to this far over the middle of the chest, and the head's radius (cm); and what being a centimetre inside either
// counts for.
const TRUNK = { wide: 18, deep: 15, high: 22 };
const HEAD = 14;
const INSIDE = 0.09;
// How much worse than the best a way of holding the sabre has to be to count for a third as much. With an arm that is strained
// whatever it does, small moves make great differences, so there it is more, by EVENER of the strain over EASY.
const EVEN = 0.2;
const [EASY, EVENER] = [1, 0.3];
const evenAt = (least) => EVEN + EVENER * Math.max(0, least - EASY);
// And how many times as much worse it has to be to count for nothing.
const GIVEN_UP = 14;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (p, a, k) => [p[0] + a[0] * k, p[1] + a[1] * k, p[2] + a[2] * k];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function strain({ middle, reach, counts }, value) {
  const x = (value - middle) / reach;
  const past = Math.abs(x) - 1;
  return counts * (x * x + (past > 0 ? PAST * past * past : 0));
}

/**
 * The hand on the grip. `a` is the way the blade points and `s` the way the palm faces, as gripFrame has them, and `lay` how the
 * grip lies in the hand: the way the fingers' roots point from the wrist (`out`), the way across the knuckles from the
 * forefinger to the little finger, and the palm's.
 */
export function handOn(a, s, lay) {
  // Square to the blade in the plane of the palm.
  const q = cross(a, s);
  const [c, n] = [Math.cos(lay * RAD), Math.sin(lay * RAD)];
  return {
    out: [a[0] * n + q[0] * c, a[1] * n + q[1] * c, a[2] * n + q[2] * c],
    across: [q[0] * n - a[0] * c, q[1] * n - a[1] * c, q[2] * n - a[2] * c],
    palm: s,
  };
}

/** The way the palm faces with the grip, which points `a`, rolled `roll` degrees in the fingers. */
function rolled(a, s, roll) {
  const [c, n] = [Math.cos(roll * RAD), Math.sin(roll * RAD)];
  const b = cross(a, s);
  return [s[0] * c + b[0] * n, s[1] * c + b[1] * n, s[2] * c + b[2] * n];
}

/** Where the wrist is for a hand that pinches the grip at `pinch`; `wrist` is where it is from there, in the hand's own directions. */
const wristOf = (hand, pinch, wrist) => along(along(along(pinch, hand.out, wrist[0]), hand.across, wrist[1]), hand.palm, wrist[2]);

/**
 * How far each joint is bent (degrees): the forearm's turn, and the wrist's bend and tilt, for a hand on a forearm that points
 * `f` from an elbow that bends about `hinge`.
 */
export function bendsOf({ out, across, palm }, f, hinge) {
  // The side of the forearm the elbow bends toward, and the thumb's side of the hand, square to the forearm.
  const pit = cross(hinge, f);
  const k = dot(across, f);
  const thumb = [k * f[0] - across[0], k * f[1] - across[1], k * f[2] - across[2]];
  const [fo, fp] = [dot(f, out), dot(f, palm)];
  return {
    turn: Math.atan2(dot(cross(pit, thumb), f), dot(pit, thumb)) / RAD,
    bend: Math.atan2(-fp, fo) / RAD,
    tilt: Math.atan2(-k, Math.hypot(fo, fp)) / RAD,
  };
}

// The circle the elbow can swing round for a wrist at `wrist`: its middle, how far from it the elbow is, the way from the
// shoulder to the wrist, two ways square to that, the first of them down, and how far out of reach the wrist is.
function swingOf({ upper, lower }, shoulder, wrist) {
  const to = minus(wrist, shoulder);
  const far = Math.hypot(...to);
  const u = unit(to);
  const len = Math.min(far, upper + lower - 1e-3);
  const middle = (upper * upper + len * len - lower * lower) / (2 * len);
  // Down and a little back, which an arm never lies along.
  const drop = unit(along([-0.35, -1, 0], u, 0.35 * u[0] + u[1]));
  return { centre: along(shoulder, u, middle), radius: Math.sqrt(Math.max(0, upper * upper - middle * middle)), u, drop, side: cross(u, drop), over: Math.max(0, far - upper - lower) };
}

// Goes through the ways to hold the sabre with the elbow at each of `swings` (degrees round its circle): how strained each is
// that is not given up, as [worth, which of the swings, lay, roll], and the least there is, of all the swings together, or of
// each on its own (`each`).
function waysToHold(arm, { pinch, a, s }, { shoulder, elbow: pose, chest, across, up, head }, swings, each = false) {
  const front = cross(up, across);
  // The hinge of the elbow of an arm that hangs down with its forearm in front.
  const hung = cross(front, up);
  const turns = swings.map((swing) => [Math.cos(swing * RAD), Math.sin(swing * RAD)]);
  const tried = [];
  const lowest = new Float64Array(each ? swings.length : 1).fill(Infinity);
  // Of each swing on its own, only the best counts, and not what comes near it.
  const near = 1 / (ELBOW_MOST * ELBOW_NEAR * ELBOW_NEAR);
  const most = Float64Array.from(lowest);
  for (const roll of ROLLS) {
    const palm = roll ? rolled(a, s, roll) : s;
    for (const lay of LAYS) {
      const hand = handOn(a, palm, lay);
      const wrist = wristOf(hand, pinch, arm.wrist);
      const { centre, radius, u, drop, side, over } = swingOf(arm, shoulder, wrist);
      const [ox, oy, oz] = hand.out;
      const [ax, ay, az] = hand.across;
      const held = strain(COMFORT.lay, lay) + strain(COMFORT.roll, roll) + over * 0.3;
      // In numbers of their own and not in lists of three, since this is gone through for every way tried, at every moment.
      for (let i = 0; i < turns.length; i++) {
        const own = each ? i : 0;
        const limit = most[own];
        if (held > limit) continue;
        const [c, k] = turns[i];
        const [wx, wy, wz] = [drop[0] * c + side[0] * k, drop[1] * c + side[1] * k, drop[2] * c + side[2] * k];
        const [ex, ey, ez] = [centre[0] + wx * radius, centre[1] + wy * radius, centre[2] + wz * radius];
        const [mx, my, mz] = [ex - pose[0], ey - pose[1], ez - pose[2]];
        const [bx, by, bz] = [(ex - shoulder[0]) / arm.upper, (ey - shoulder[1]) / arm.upper, (ez - shoulder[2]) / arm.upper];
        const high = bx * up[0] + by * up[1] + bz * up[2];
        let worth =
          held +
          ELBOW_MOST * (1 - Math.exp(-(mx * mx + my * my + mz * mz) * near)) +
          strain(COMFORT.lift, Math.acos(Math.max(-1, Math.min(1, -high))) / RAD) +
          strain(COMFORT.cross, bx * across[0] + by * across[1] + bz * across[2]);
        if (worth > limit) continue;
        const [dx, dy, dz] = [wrist[0] - ex, wrist[1] - ey, wrist[2] - ez];
        const l = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
        const [fx, fy, fz] = [dx * l, dy * l, dz * l];
        // The wrist's bend and tilt, as `bendsOf` has them.
        const fa = ax * fx + ay * fy + az * fz;
        const fo = ox * fx + oy * fy + oz * fz;
        const fp = palm[0] * fx + palm[1] * fy + palm[2] * fz;
        worth += strain(COMFORT.bend, Math.atan2(-fp, fo) / RAD) + strain(COMFORT.tilt, Math.atan2(-fa, Math.sqrt(fo * fo + fp * fp)) / RAD);
        if (worth > limit) continue;
        // The hinge, way × u, and from it the pit of the elbow, hinge × f; then the forearm's turn.
        const [hx, hy, hz] = [wy * u[2] - wz * u[1], wz * u[0] - wx * u[2], wx * u[1] - wy * u[0]];
        const [px, py, pz] = [hy * fz - hz * fy, hz * fx - hx * fz, hx * fy - hy * fx];
        const [tx, ty, tz] = [fa * fx - ax, fa * fy - ay, fa * fz - az];
        const turned = (py * tz - pz * ty) * fx + (pz * tx - px * tz) * fy + (px * ty - py * tx) * fz;
        worth += strain(COMFORT.turn, Math.atan2(turned, px * tx + py * ty + pz * tz) / RAD);
        // The hung hinge as lifting the arm the short way brings it, and how far round the arm the hinge is from there. Of an
        // arm straight up there is no short way, and near it this says less and less.
        const k0 = (bx * hung[0] + by * hung[1] + bz * hung[2]) / Math.max(1e-3, 1 - high);
        const [rx, ry, rz] = [hung[0] - k0 * (bx - up[0]), hung[1] - k0 * (by - up[1]), hung[2] - k0 * (bz - up[2])];
        const spun = (rz * hy - ry * hz) * bx + (rx * hz - rz * hx) * by + (ry * hx - rx * hy) * bz;
        worth += strain(COMFORT.spin, Math.atan2(spun, rx * hx + ry * hy + rz * hz) / RAD) * Math.min(1, (1 - high) * 2);
        if (worth > limit) continue;
        // The elbow and the forearm, down to the wrist, outside the trunk and the head.
        for (let share = 0; share < 1.1; share += 0.35) {
          const [x, y, z] = [ex + dx * share, ey + dy * share, ez + dz * share];
          const [cx, cy, cz] = [x - chest[0], y - chest[1], z - chest[2]];
          const above = cx * up[0] + cy * up[1] + cz * up[2];
          if (above < TRUNK.high) {
            const wide = (cx * across[0] + cy * across[1] + cz * across[2]) / TRUNK.wide;
            const deep = (cx * front[0] + cy * front[1] + cz * front[2]) / TRUNK.deep;
            const r = wide * wide + deep * deep;
            if (r < 1) worth += ((1 - Math.sqrt(r)) * TRUNK.deep) ** 2 * INSIDE * Math.min(1, (TRUNK.high - above) / 8);
          }
          const r = (x - head[0]) ** 2 + (y - head[1]) ** 2 + (z - head[2]) ** 2;
          if (r < HEAD * HEAD) worth += (HEAD - Math.sqrt(r)) ** 2 * INSIDE;
        }
        if (worth > limit) continue;
        if (!each) tried.push([worth, i, lay, roll]);
        if (worth < lowest[own]) {
          lowest[own] = worth;
          most[own] = worth + (each ? 0 : GIVEN_UP * evenAt(worth));
        }
      }
    }
  }
  return { tried, lowest };
}

/**
 * How the arm holds the sabre. `arm`: { upper, lower, wrist }, the lengths of the upper arm and the forearm and where the wrist
 * is from the pinch of the grip in the hand's own directions. `sabre`: { pinch, a, s }, where on the grip the pinch is, the way
 * the blade points and the way the palm faces. `body`: { shoulder, elbow, chest, across, up, head }, where the arm hangs, where
 * the pose has the elbow, a point in the middle of the chest, the way from there to the other shoulder and up the trunk, and
 * the middle of the head. `swing`: how far round the elbow is (degrees), where that is planned; else it goes where it is most
 * comfortable.
 *
 * Returns { hand, wrist, elbow, hinge, over, lay, roll, turn, bend, tilt, worth }: the hand as `handOn` has it, where the wrist and
 * the elbow are, the axis the elbow bends about and how far out of reach the wrist is (cm), how the grip lies and is rolled and
 * how far each joint is bent, and how far from comfortable it is, about 1 for a joint at the end of what is easy.
 */
export function holdSabre(arm, sabre, body, swing) {
  const { pinch, a, s } = sabre;
  const swings = Number.isFinite(swing) ? [swing] : SWINGS;
  const { tried, lowest } = waysToHold(arm, sabre, body, swings);
  const least = lowest[0];
  const even = evenAt(least);
  // The mean of them, by how good each is.
  let [sum, x, y, lay, roll] = [0, 0, 0, 0, 0];
  for (const [worth, i, l, r] of tried) {
    const w = Math.exp((least - worth) / even);
    sum += w;
    x += w * Math.cos(swings[i] * RAD);
    y += w * Math.sin(swings[i] * RAD);
    lay += w * l;
    roll += w * r;
  }
  lay /= sum;
  roll /= sum;
  const hand = handOn(a, rolled(a, s, roll), lay);
  const wrist = wristOf(hand, pinch, arm.wrist);
  const { centre, radius, u, drop, side, over } = swingOf(arm, body.shoulder, wrist);
  const way = unit([drop[0] * x + side[0] * y, drop[1] * x + side[1] * y, drop[2] * x + side[2] * y]);
  const elbow = along(centre, way, radius);
  const hinge = cross(way, u);
  return { hand, wrist, elbow, hinge, lay, roll, over, worth: least, ...bendsOf(hand, unit(minus(wrist, elbow)), hinge) };
}

/** How strained the arm is at best with the elbow at each of SWINGS, and how far the elbow then is from the line it goes round. */
export function strainRound(arm, sabre, body) {
  const { lowest } = waysToHold(arm, sabre, body, SWINGS, true);
  const hand = handOn(sabre.a, sabre.s, EASY_LAY);
  return { strains: lowest, radius: swingOf(arm, body.shoulder, wristOf(hand, sabre.pinch, arm.wrist)).radius };
}

// ---------- The elbow through a scene ----------

// What a move costs: the strain on the way, for as long as it lasts (seconds), and the elbow's speed squared, a speed of
// `EASY_SPEED` (cm in a ms) counting as much as a strain of `SPEED_COUNTS`.
const EASY_SPEED = 0.15;
const SPEED_COUNTS = 3;
// A strain counts for no more than this, so that one bad moment does not outweigh all the rest.
const STRAIN_MOST = 250;
// How far round the elbow goes at most in one move, in SWINGS (half way round, either way), and how much of a hold counts (ms).
const ROUND = SWINGS.length / 2;
const HOLD_MOST = 600;
// How finely the elbow's place is settled in the end (degrees).
const FINE = [6, 3, 1.5];

// The strain at any swing, from those at SWINGS on either side of it.
function strainAt(strains, swing) {
  const n = strains.length;
  const x = swing / SWING_STEP;
  const i = Math.floor(x);
  const at = (k) => Math.min(STRAIN_MOST, strains[(((i + k) % n) + n) % n]);
  const f = x - i;
  return at(0) * (1 - f) + at(1) * f;
}

/**
 * How far round the elbow is at each step of a scene (degrees), so that it goes smoothly and the arm is as comfortable as it can
 * be all the way. `steps`: for each, { at, hold, way, ms }: `at` as `strainRound` has it where the step ends, how long it is held
 * (ms), and of the move to it, how long it takes and { share, strains, radius } at moments on the way, `share` of it done.
 */
export function planElbow(steps) {
  const n = SWINGS.length;
  const stay = ({ at, hold }, swing) => (strainAt(at.strains, swing) * (60 + Math.min(HOLD_MOST, hold))) / 1000;
  const move = ({ way, ms }, from, to) => {
    // A step that takes no time is a jump, whatever the elbow does.
    if (!way.length) return 0;
    let [strain, radius] = [0, 0];
    for (const { share, strains, radius: r } of way) {
      strain += strainAt(strains, from + (to - from) * share);
      radius += r;
    }
    const speed = (((radius / way.length) * Math.abs(to - from) * RAD) / ms) / EASY_SPEED;
    return ((strain / way.length + SPEED_COUNTS * speed * speed) * ms) / 1000;
  };
  // The best way to have come to each of SWINGS at each step, and how far round that move goes.
  let cost = SWINGS.map((swing) => stay(steps[0], swing));
  const came = [];
  for (const step of steps.slice(1)) {
    const next = new Array(n).fill(Infinity);
    const by = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let d = 1 - ROUND; d <= ROUND; d++) {
        const j = (i + d + n) % n;
        const c = cost[i] + move(step, SWINGS[i], SWINGS[i] + d * SWING_STEP);
        if (c < next[j]) [next[j], by[j]] = [c, d];
      }
    }
    cost = next.map((c, j) => c + stay(step, SWINGS[j]));
    came.push(by);
  }
  let j = cost.indexOf(Math.min(...cost));
  const swings = [0];
  for (const by of came.reverse()) {
    swings.unshift(swings[0] - by[j] * SWING_STEP);
    j = (j - by[j] + n) % n;
  }
  const first = SWINGS[j] - swings[0];
  const plan = swings.map((swing) => swing + first);
  // Then each a little to and fro, while that is better.
  const around = (k, swing) => stay(steps[k], swing) + (k > 0 ? move(steps[k], plan[k - 1], swing) : 0) + (k < plan.length - 1 ? move(steps[k + 1], swing, plan[k + 1]) : 0);
  for (const by of FINE) {
    for (let round = 0; round < 3; round++) {
      for (let k = 0; k < plan.length; k++) {
        let best = around(k, plan[k]);
        for (const swing of [plan[k] - by, plan[k] + by]) {
          const c = around(k, swing);
          if (c < best) [best, plan[k]] = [c, swing];
        }
      }
    }
  }
  return plan;
}
