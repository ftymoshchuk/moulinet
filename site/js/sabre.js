// The sabre: a light fencing sabre of the books' time as their photographs show it, with a narrow blade, a guard of sheet steel
// that covers the fist and runs round the fingers into the end of the grip, and a ribbed grip with a steel back.
//
// It is made in the frame of the hand on the blade, as figure.js's gripFrame has it: x along the blade toward its point from the
// hand's point on it, y toward the edge, z = x × y; in cm. Its parts are meshes named for what they are, for stage3d.js to
// colour.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, LatheGeometry, Matrix4, Mesh, TubeGeometry, Vector3 } from "../vendor/three.module.min.js";

const part = (geometry, name, matrix) => {
  const mesh = new Mesh(matrix ? geometry.applyMatrix4(matrix) : geometry);
  mesh.name = name;
  return mesh;
};

// The blade, along its length from where it leaves the guard to the point: how far its edge is from the line of the hand, how
// wide it is from the back to the edge, each where it leaves the guard and where the point begins, and how thick it is at the
// back there and at the point.
// Over its last few centimetres the back sweeps down to meet the edge. The part of its width nearest the edge is the
// edge itself, ground thin, and drawn apart from the rest so that the way the edge faces can be seen; next to the guard, as far as
// `blunt`, it is not ground.
const BLADE = { from: 2.8, to: 88, out: [1.8, 0.9], wide: [2.3, 1.25], thick: [0.6, 0.24], point: 9, edge: 0.4, blunt: 6 };
// The fuller, a groove along each side: where it lies between the back and the ground edge, from 0 to 1, how deep it is (as a share
// of half the blade's thickness), and where it begins to run out, and ends.
const FULLER = { across: [0.2, 0.52, 0.84], deep: 0.55, runsOut: [52, 64] };

/**
 * The blade's cross-section at x cm along it from the hand: the back and the edge across it (y, toward the edge),
 * where the edge begins, and how thick the blade is at the back and where the edge begins.
 */
export function bladeSection(x) {
  const start = BLADE.to - BLADE.point;
  const along = Math.min(1, (x - BLADE.from) / (start - BLADE.from));
  const [out, wide] = [BLADE.out, BLADE.wide].map(([from, to]) => from + (to - from) * along);
  const thick = BLADE.thick[0] + ((BLADE.thick[1] - BLADE.thick[0]) * (x - BLADE.from)) / (BLADE.to - BLADE.from);
  const s = Math.max(0, (x - start) / BLADE.point);
  const edge = out * (1 - 0.3 * s);
  const back = out - wide + (edge - out + wide - 0.04) * s ** 1.6;
  const ground = edge - BLADE.edge * (edge - back);
  return { back, edge, ground, thick, groundThick: thick * 0.7 };
}

// Round a cross-section of the blade: down one side from the back to the edge, and up the other; and what each stretch of that
// round is a part of.
function roundBlade(x) {
  const { back, edge, ground, thick, groundThick } = bladeSection(x);
  const [begins, ends] = FULLER.runsOut;
  const deep = FULLER.deep * Math.min(1, Math.max(0, (ends - x) / (ends - begins)));
  const side = [[back, thick / 2]];
  FULLER.across.forEach((share, k) => side.push([back + (ground - back) * share, ((thick + (groundThick - thick) * share) / 2) * (k === 1 ? 1 - deep : 1)]));
  side.push([ground, groundThick / 2], [edge, 0.02]);
  return [...side, ...side.map(([y, z]) => [y, -z]).reverse()].map(([y, z]) => new Vector3(x, y, z));
}
const ROUND = ["blade", "fuller", "fuller", "blade", "edge", "edge", "edge", "blade", "fuller", "fuller", "blade", "blade"];

// The blade's parts, each with a flat face wherever it turns, so that the ink and the light find it.
function bladeParts() {
  const stations = [BLADE.blunt];
  for (let i = 0; i <= 40; i++) stations.push(BLADE.from + (BLADE.to - BLADE.from) * (1 - (1 - i / 40) ** 1.3));
  const rounds = stations.sort((a, b) => a - b).map((x) => ({ x, at: roundBlade(x) }));
  const faces = { blade: [], fuller: [], edge: [] };
  const triangle = (name, ...corners) => faces[name].push(...corners.flatMap((p) => p.toArray()));
  for (let i = 0; i + 1 < rounds.length; i++) {
    const [p, q] = [rounds[i], rounds[i + 1]];
    ROUND.forEach((name, j) => {
      const k = (j + 1) % ROUND.length;
      const of = (name === "edge" && p.x < BLADE.blunt) || (name === "fuller" && p.x >= FULLER.runsOut[1]) ? "blade" : name;
      triangle(of, p.at[j], q.at[j], q.at[k]);
      triangle(of, p.at[j], q.at[k], p.at[k]);
    });
  }
  // The end in the guard, which nobody sees, is left open; the point is closed.
  const point = rounds.at(-1).at;
  for (let j = 1; j + 1 < point.length; j++) triangle("blade", point[0], point[j], point[j + 1]);
  return Object.entries(faces).map(([name, places]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
    geometry.computeVertexNormals();
    return part(geometry, name);
  });
}

// The guard is one sheet of steel, bent round the fist. Its middle line lies in the plane of the blade, and the sheet is as wide
// across it as each of these places says, its sides bent back toward the hand: from a small curl behind the thumb, over the back
// of the hand and past the blade, where it is a broad shell, then narrowing round the fingers, as the knuckle bow, into the end of
// the grip. Each is [x, y, half its width, how far its sides are bent back].
const SHEET = [
  [0.8, -7.7, 0.5, 0],
  [0.15, -7.85, 0.7, 0],
  [-0.15, -7.05, 1.0, 0],
  [0.35, -5.75, 1.7, 0.2],
  [1.4, -4.15, 3.2, 1.0],
  [2.5, -2.1, 4.8, 2.6],
  [3.1, 0.6, 5.7, 3.8],
  [2.7, 3.4, 5.7, 3.9],
  [1.2, 6.0, 4.9, 3.0],
  [-1.2, 7.7, 3.6, 1.7],
  [-4.0, 8.0, 2.3, 0.7],
  [-6.9, 7.0, 1.5, 0.3],
  [-9.4, 5.1, 1.05, 0.12],
  [-11.2, 2.9, 0.8, 0.05],
  [-12.1, 1.2, 0.6, 0],
];
// How thick the sheet is drawn, and the round edge its rim is turned over to (cm).
const SHEET_THICK = 0.16;
const RIM = 0.24;
const [ALONG, ACROSS] = [72, 16];

/** The place on the guard's sheet `u` of the way along it, from the curl to the pommel, and `v` of its half width to a side, -1 to 1. */
const guardPlace = (() => {
  const line = new CatmullRomCurve3(SHEET.map(([x, y]) => new Vector3(x, y, 0)));
  const shape = new CatmullRomCurve3(SHEET.map(([, , wide, bent]) => new Vector3(wide, bent, 0)));
  return (u, v) => {
    const t = line.getTangent(u);
    const { x: wide, y: bent } = shape.getPoint(u);
    // Its sides go back as a circle's do: hardly at first, and most at the rim.
    const side = Math.sin(v * 1.25) / Math.sin(1.25);
    const back = (1 - Math.cos(v * 1.25)) / (1 - Math.cos(1.25));
    // Toward the hand from the sheet, square to its middle line.
    return line.getPoint(u).add(new Vector3(t.y, -t.x, 0).multiplyScalar(-Math.max(0, bent) * back)).setZ(wide * side);
  };
})();

function guardParts() {
  const place = (i, j) => guardPlace(i / ALONG, (2 * j) / ACROSS - 1);
  const grid = [];
  for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ACROSS; j++) grid.push(place(i, j));
  const sheet = (points, flip) => {
    const index = [];
    for (let i = 0; i < ALONG; i++) {
      for (let j = 0; j < ACROSS; j++) {
        const [a, b, c, d] = [i * (ACROSS + 1) + j, i * (ACROSS + 1) + j + 1, (i + 1) * (ACROSS + 1) + j + 1, (i + 1) * (ACROSS + 1) + j];
        index.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(points.flatMap((p) => p.toArray())), 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return geometry;
  };
  const outside = sheet(grid, true);
  // The inside is the same sheet a little nearer the hand.
  const facing = outside.getAttribute("normal");
  const inside = sheet(grid.map((p, i) => p.clone().addScaledVector(new Vector3().fromBufferAttribute(facing, i), -SHEET_THICK)), false);
  const rim = [];
  for (let i = 0; i <= ALONG; i += 2) rim.push(place(i, 0));
  for (let i = ALONG; i >= 0; i -= 2) rim.push(place(i, ACROSS));
  return [part(outside, "guard"), part(inside, "lining"), part(new TubeGeometry(new CatmullRomCurve3(rim, true), 200, RIM, 6, true), "rim")];
}

// Something turned about the grip's middle line: [x, how far from the line] from the guard to the pommel; deeper from the back to
// the edge than it is wide.
const DEEPER = 1.22;
const turned = (outline, name) =>
  part(
    new LatheGeometry(outline.map(([x, r]) => ({ x: r, y: x })), 20),
    name,
    new Matrix4().makeScale(1, DEEPER, 1).multiply(new Matrix4().makeRotationZ(-Math.PI / 2)),
  );

// The grip, bound round with cord so that it is ribbed: from the guard to the pommel, a little fuller in the middle.
const GRIP = { from: 2.6, to: -11.2, ribs: 14, thick: 0.92, fuller: 0.16, rib: 0.09 };
function gripOutline() {
  const outline = [];
  const n = GRIP.ribs * 4;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    outline.push([GRIP.from + (GRIP.to - GRIP.from) * u, GRIP.thick + GRIP.fuller * Math.sin(Math.PI * u) + GRIP.rib * Math.abs(Math.sin(Math.PI * GRIP.ribs * u))]);
  }
  return outline;
}

// The steel back of the grip, on which the thumb lies: a strip bent round its back, [x, half its width, how far it stands out
// from the middle line].
const BACK = [
  [2.4, 0.5, 1.2],
  [-1, 0.62, 1.26],
  [-6, 0.7, 1.42],
  [-11.3, 0.8, 1.3],
];
function backStrap() {
  const line = new CatmullRomCurve3(BACK.map((p) => new Vector3(...p)));
  const [n, m] = [16, 6];
  const [places, index] = [[], []];
  for (let i = 0; i <= n; i++) {
    const { x, y: wide, z: out } = line.getPoint(i / n);
    for (let j = 0; j <= m; j++) {
      const v = (2 * j) / m - 1;
      places.push(x, -out + 0.22 * v * v, wide * v);
      if (i < n && j < m) index.push(...[0, m + 1, 1, 1, m + 1, m + 2].map((k) => i * (m + 1) + j + k));
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return part(geometry, "pommel");
}

// The cap at the end of the grip, and the button that holds the sabre together.
const POMMEL = [
  [-11, 1.0],
  [-11.2, 1.22],
  [-11.65, 1.32],
  [-12.2, 1.16],
  [-12.6, 0.75],
  [-12.7, 0.48],
  [-13, 0.44],
  [-13.15, 0.28],
  [-13.2, 0],
];

/** The sabre, its parts named: "blade", "fuller", "edge", "guard", "lining" (the guard's inside), "rim", "grip" and "pommel". */
export function makeSabre() {
  const sabre = new Group();
  sabre.name = "sabre";
  sabre.add(...bladeParts(), ...guardParts());
  sabre.add(turned(gripOutline(), "grip"), backStrap(), turned(POMMEL, "pommel"));
  return sabre;
}
