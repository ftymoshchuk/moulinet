// The 3D figures: the fencers as people (rig.js) drawn in ink on a canvas laid
// over the stage. The stage's own drawing keeps the floor, the motion ghosts and
// the blade paths under it; the canvas is clear but for the fencers.
//
// The figures are drawn twice, off the page: in the flat colours of what they
// wear, with the face painted on, and as which way each point of them faces and
// how far it is from the camera. Ink is laid where the distance jumps, where the
// way a surface faces turns sharply and where one colour meets another, and the
// side turned from the light is hatched, or takes a darker tone where the cloth
// is dark; the rest takes its flat colour.
import {
  BufferAttribute,
  Color,
  ColorManagement,
  DepthTexture,
  DoubleSide,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshNormalMaterial,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from "../vendor/three.module.min.js";
import { loadBodies } from "./bodies.js";
import { PIVOT, lightsFor } from "./figure.js";
import { createFigure, planArms } from "./rig.js";

const RAD = Math.PI / 180;
// The colours are the page's own, as they are written, with no conversion.
ColorManagement.enabled = false;

const INK = "#1d1b18";
// What each fencer wears, by garment as bake-fencers.js names them. In the scenes from the classes, white, as the stage's
// drawing colours them. In Book knowledge the first fencer is dressed as the book's photographs have them: a dark jersey
// closed high at the neck, dark breeches and stockings, and a pale glove on the sword hand.
const COLOURS = {
  class: {
    A: { jacket: "#f6f3ec", breeches: "#eee9df", stocking: "#f8f6f1", shoe: "#3a332c", glove: "#e6dfcf", skin: "#efdcc6", hair: "#2b2521", eye: "#fbf8f1" },
    B: { jacket: "#e0dacd", breeches: "#cdc6b5", stocking: "#cdc6b5", shoe: "#3a332c", glove: "#e6dfcf", skin: "#ead9c4", hair: "#8d877c", eye: "#fbf8f1" },
  },
  book: {
    A: { jacket: "#46505e", breeches: "#3d4552", stocking: "#3d4552", shoe: "#2a2724", glove: "#f1ead9", skin: "#efd9c1", hair: "#2b2521", eye: "#fbf8f1" },
    B: { jacket: "#e4dece", breeches: "#8a8578", stocking: "#8a8578", shoe: "#2f2a26", glove: "#f1ead9", skin: "#ead9c4", hair: "#5b534a", eye: "#fbf8f1" },
  },
};
// The hem of the glove's cuff is this much darker than the glove, which draws its seam.
const GLOVE_HEM = 0.9;
// The sabre: a steel blade, the guard and pommel bright, the grip dark.
const SABRE = { blade: "#c9c4b8", fuller: "#a39d90", guard: "#dcd9d1", lining: "#8f897d", rim: "#f4f2ec", grip: "#3a352f", pommel: "#e6e3dc" };
// Each fencer's edge in the colour of his blade's path on the stage (--trail-a and --trail-b in the page's styles), so the
// way it faces shows even where the blade is thin on the page.
const EDGE = { A: "#9a3a27", B: "#2f4f7f" };
// The camera stands this far from the pivot of the piste (cm), which only has to be beyond everything it sees.
const DISTANCE = 2000;
// How many pixels the figures are drawn with for each pixel of the page at most, and at least: drawn finer than the
// screen, the lines come out smooth.
const DETAIL = [1.5, 2];
// How thick the lines are, in pixels of the page, and at most how much of the figures they may cover (cm), so that they
// are finer round small figures.
const LINE = 1.5;
const LINE_CM = 0.45;

// The pass in flat colour carries in its alpha what each pixel is of: which fencer, for the hatching to go with him, and
// how much of it is hair, from WHO for none to HAIR more for all; or his sabre, which is HAIR and a little more. The hair
// is drawn over the skin from that, with a smooth line where it grows: the young man's dark, the older man's grey, in
// strokes of the pen.
const WHO = { A: 0.1, B: 0.6 };
const HAIR = 0.2;
const SABRE_OF = 0.3;
// How many places round each pixel the pen looks at, which makes its line smooth.
const RING = 12;

const VERTEX = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
// How much finer the pen is round the sabres than round the bodies.
const SABRE_LINE = 0.7;
const FRAGMENT = `
  #define SABRE_LINE ${SABRE_LINE.toFixed(2)}
  #define RING ${RING}
  uniform sampler2D tColor, tNormal, tDepth;
  uniform vec2 resolution, anchorA, anchorB;
  uniform float detail, range, line, wobble;
  uniform vec3 ink, hairA, hairB, suns[2];
  varying vec2 vUv;
  float depthAt(vec2 uv) { return texture2D(tDepth, uv).x * range; }
  vec3 normalAt(vec2 uv) { return normalize(texture2D(tNormal, uv).xyz * 2.0 - 1.0); }
  bool inside(float d) { return d < 0.999 * range; }
  bool older(float a) { return a > 0.5; }
  float over(float a) { return a - (older(a) ? ${WHO.B.toFixed(2)} : ${WHO.A.toFixed(2)}); }
  bool isSabre(float a) { return over(a) > ${((HAIR + SABRE_OF) / 2).toFixed(3)}; }
  float lightOn(vec3 n) { return max(dot(n, suns[0]), 0.0) + max(dot(n, suns[1]), 0.0); }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float rule(float at, float spacing) {
    return 1.0 - smoothstep(0.3 * detail, 0.9 * detail, abs(mod(at, spacing) - spacing * 0.5));
  }
  void main() {
    vec2 px = 1.0 / resolution;
    // With the ink texture on, the pen wavers a little along its line.
    vec2 at = gl_FragCoord.xy / (44.0 * detail);
    vec2 uv = vUv + wobble * 1.1 * detail * px * vec2(noise(at) - 0.5, noise(at + 31.7) - 0.5);
    float d = depthAt(uv);
    vec3 n = normalAt(uv);
    vec4 c0 = texture2D(tColor, uv);
    bool figure = inside(d);
    float light = figure ? lightOn(n) : 1.0;
    // The line is heavier where the figure turns from the light, as a pen presses on the shadow side, and finer round the
    // sabres than round the bodies: a blade is so narrow that a line as heavy would hide its edge.
    float shade = 0.0;
    float sabre = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 q = uv + vec2(i < 2 ? 1.0 : -1.0, i == 0 || i == 2 ? 1.0 : -1.0) * px * line * detail;
      if (inside(depthAt(q))) {
        shade = max(shade, 1.0 - smoothstep(0.1, 0.6, lightOn(normalAt(q))));
        if (isSabre(texture2D(tColor, q).a)) sabre = 1.0;
      }
    }
    if (figure && isSabre(c0.a)) sabre = 1.0;
    float reach = line * detail * (0.8 + 0.5 * shade) * (1.0 - SABRE_LINE * sabre * 0.75);
    // How much of a ring round here is across an edge, less and less away from it, so the line comes out as wide as the
    // ring, and smooth. The distance is held against the one straight opposite, so that a surface that only slants away,
    // as an elbow does that points at the camera, is not taken for an edge.
    float outline = 0.0;
    float fold = 0.0;
    float seam = 0.0;
    for (int i = 0; i < RING; i++) {
      float turn = 6.2831853 * (float(i) + 0.5) / float(RING);
      vec2 o = vec2(cos(turn), sin(turn)) * px * reach;
      float there = depthAt(uv + o);
      vec4 c = texture2D(tColor, uv + o * 0.6);
      float across = depthAt(uv - o);
      // A blade as far off as a body's line is wide is not to be lined from here: its own line is finer.
      if (sabre < 0.5 && ((inside(there) && isSabre(texture2D(tColor, uv + o).a)) || (inside(across) && isSabre(texture2D(tColor, uv - o).a)))) continue;
      float jump = abs(there + across - 2.0 * d);
      // Within the figure a fold of the cloth is let be, and a limb before the body lined.
      outline += 0.5 * (figure && inside(there) && inside(across) ? smoothstep(2.0, 4.5, jump) : smoothstep(1.5, 3.0, jump));
      if (figure && inside(there)) {
        fold += smoothstep(0.35, 0.6, 1.0 - dot(n, normalAt(uv + o * 0.8)));
        // Where the one steel of a sabre meets the other, no line is drawn.
        seam += smoothstep(0.06, 0.14, length(c.rgb - c0.rgb) - 0.24 * sabre) * step(abs(over(c.a) - over(c0.a)), 0.05);
      }
    }
    float edge = smoothstep(0.03, 0.3, outline / float(RING));
    edge = max(edge, 0.75 * smoothstep(0.12, 0.4, fold / float(RING)));
    edge = max(edge, 0.6 * smoothstep(0.1, 0.4, seam / float(RING)));
    if (!figure) {
      // Outside the figures only the outer half of their outline, on clear canvas.
      gl_FragColor = vec4(ink * edge, edge);
      return;
    }
    // The side turned from the light: ruled with hatching, from a point on each fencer so that it goes with him as he
    // moves; dark cloth, which ruling would not show on, takes a darker tone, and a lighter one where the light is full.
    vec3 colour = c0.rgb;
    bool second = older(c0.a);
    float hair = over(c0.a) / ${HAIR.toFixed(2)};
    vec2 h = gl_FragCoord.xy - (second ? anchorB : anchorA);
    float dark = 1.0 - smoothstep(0.3, 0.55, dot(colour, vec3(0.3, 0.6, 0.1)));
    float lit = smoothstep(0.24, 0.3, light);
    if (isSabre(c0.a)) {
      // Polished steel is dark where it is turned from the light, and gleams where it faces it; the grip does so less.
      float steel = 1.0 - dark;
      colour *= mix(mix(0.82, 0.76, steel), 1.0, lit);
      colour = mix(colour, vec3(1.0), 0.75 * steel * smoothstep(0.8, 0.86, light));
    } else if (hair > 0.5) {
      // The young man's hair dark, with a gleam where the light is on it, the older man's in close strokes, combed back.
      colour = second ? mix(hairB, ink, 0.5 * rule(h.y + 0.35 * h.x, 2.6 * detail)) : hairA * mix(1.0, 1.7, smoothstep(0.78, 0.84, light));
    } else {
      vec3 cloth = colour * mix(0.72, 1.0, lit) + 0.055 * dark * smoothstep(0.7, 0.76, light);
      vec3 ruled = mix(colour, ink, 0.4 * (1.0 - lit) * rule(h.x + h.y, 4.0 * detail)) * mix(0.95, 1.0, lit);
      colour = mix(ruled, cloth, dark);
    }
    gl_FragColor = vec4(mix(colour, ink, edge), 1.0);
  }`;

// The jacket, whose edges are smooth curves so; the seams of the glove; and the face, painted on the head as it is at rest (cm: across the face, up, and forward), since a pen that follows the
// surface can only scratch at features this small: the brows, the lids, the eyes, the nostrils and the mouth; and the
// moustache the book's fencers wear.
const FACE = `
  varying vec3 vRest;
  varying float vJacket;
  uniform float moustache, fringe, hairAlpha;
  uniform vec3 hairColour, jacketColour, wrist, along, across, palm;
  uniform vec4 seams;
  float stroke(float off, float half_) { float aa = max(fwidth(off), 0.02); return 1.0 - smoothstep(half_ - aa, half_ + aa, abs(off)); }
  float between(float v, float lo, float hi) { return smoothstep(lo - 0.25, lo + 0.25, v) * (1.0 - smoothstep(hi - 0.25, hi + 0.25, v)); }
  // The three seams on the back of the glove, from between the knuckles toward the wrist.
  vec4 paintGlove(vec4 on) {
    vec3 p = vRest - wrist;
    float up = dot(p, along);
    float side = dot(p, across);
    if (length(p) > 12.0 || dot(p, palm) > 0.6) return on;
    float line = max(stroke(side - seams.x, 0.07), max(stroke(side - seams.y, 0.07), stroke(side - seams.z, 0.07)));
    return vec4(mix(on.rgb, vec3(0.13, 0.11, 0.10), 0.5 * line * between(up, 2.6, seams.w)), on.a);
  }
  vec4 paintHead(vec4 on) {
    vec3 p = vRest;
    vec3 c = on.rgb;
    float x = abs(p.x);
    // A full head of hair comes down to the forehead, back at the temples, before the ears and over
    // them to the neck.
    if (fringe > 0.5 && p.z <= 5.2 && p.y > mix(80.5, 87.0, smoothstep(-2.0, 3.0, p.z))) on.a = hairAlpha;
    if (fringe > 0.5 && p.z > 5.2) {
      float round_ = degrees(atan(x, p.z - 4.8));
      float grows = 90.8 + 0.7 * smoothstep(4.0, 26.0, round_ + 6.0 * sign(p.x)) - 3.6 * smoothstep(28.0, 58.0, round_) - 5.2 * smoothstep(52.0, 74.0, round_);
      if (p.y > grows + 0.12 * sin(5.0 * p.x)) on.a = hairAlpha;
    }
    if (p.y < 73.0 || p.y > 90.0 || p.z < 8.0) return on;
    vec3 dark = vec3(0.13, 0.11, 0.10);
    float eye = length(vec2((x - 3.0) * 1.0, p.y - 84.55));
    float white = step(0.94, min(c.r, min(c.g, c.b)));
    c = mix(c, dark, white * (1.0 - smoothstep(0.72, 0.9, eye)));
    float lid = 85.35 - 0.16 * (x - 2.9) * (x - 2.9);
    c = mix(c, dark, 0.85 * stroke(p.y - lid, 0.15) * between(x, 1.6, 4.5));
    float brow = 87.0 - 0.13 * (x - 3.4) * (x - 3.4);
    c = mix(c, hairColour, 0.95 * stroke(p.y - brow, 0.34 - 0.05 * x) * between(x, 1.3, 5.0));
    c = mix(c, dark, 0.6 * stroke(p.y - 79.35, 0.2) * between(x, 0.35, 1.05) * step(14.5, p.z));
    c = mix(c, dark, 0.65 * stroke(p.y - 76.95 - 0.05 * x * x, 0.15) * (1.0 - smoothstep(1.5, 2.1, x)));
    float lip = 78.35 - 0.34 * x + 0.13 * x * x;
    c = mix(c, hairColour, moustache * stroke(p.y - lip, 0.72 * (1.0 - smoothstep(0.6, 4.3, x))) * (1.0 - smoothstep(3.9, 4.2, x)));
    return vec4(c, on.a);
  }`;

// Where the seams of the glove are on the sword hand at rest: between one knuckle and the next, across it, and as far as those.
function seamsOf({ hands, heads, at }) {
  const { wrist, out, across, palm } = hands.L;
  const knuckles = [2, 3, 4, 5].map((f) => heads[at[`finger${f}-1.L`]].clone().sub(wrist));
  const between = [0, 1, 2].map((k) => (knuckles[k].dot(across) + knuckles[k + 1].dot(across)) / 2);
  const far = knuckles.reduce((sum, k) => sum + k.dot(out), 0) / knuckles.length;
  return { wrist: { value: wrist }, along: { value: out }, across: { value: across }, palm: { value: palm }, seams: { value: new Vector4(...between, far - 0.4) } };
}

// A flat material that has the jacket, the face and the glove's seams painted on it, by the uniforms `paint`.
function painted(material, paint) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, paint);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float jacket;\nvarying vec3 vRest;\nvarying float vJacket;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position;\nvJacket = jacket;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\n${FACE}`).replace("#include <color_fragment>", "#include <color_fragment>\nif (vJacket > 0.0) diffuseColor.rgb = jacketColour;\nelse diffuseColor = paintGlove(paintHead(diffuseColor));");
  };
  return material;
}

// Which way each vertex faces as the pen takes it: smoothed over the cloth and the face, so that the shade has a clean
// edge and no small hollow of the body is inked; the ears, the shoes and the hands less. How many rounds, by garment.
const SMOOTH = { jacket: 14, breeches: 14, stocking: 12, shoe: 6, glove: 4, skin: 4, hair: 16 };
const FACE_ROUNDS = 12;
function smoothNormals(bodies, garment, normal) {
  const { position } = bodies.figures.A;
  const { first, start, beside } = welded(bodies);
  const rounds = first.map((_, v) => {
    const name = bodies.garments[garment[v]];
    const [x, y] = [Math.abs(position[3 * v]), position[3 * v + 1]];
    if (name === "skin" && y > 70) return x > 6.4 && y > 77 && y < 88 ? 1 : FACE_ROUNDS;
    return SMOOTH[name] ?? 0;
  });
  let from = Float32Array.from(normal);
  smoothShoes(bodies, garment, from);
  const most = Math.max(...Object.values(SMOOTH), FACE_ROUNDS);
  for (let round = 0; round < most; round++) {
    const to = from.slice();
    for (let v = 0; v < rounds.length; v++) {
      if (round >= rounds[v] || first[v] !== v) continue;
      let [x, y, z] = [0, 0, 0];
      const n = start[v + 1] - start[v];
      for (let i = start[v]; i < start[v + 1]; i++) {
        const u = 3 * beside[i];
        x += from[u];
        y += from[u + 1];
        z += from[u + 2];
      }
      x = x / n + from[3 * v];
      y = y / n + from[3 * v + 1];
      z = z / n + from[3 * v + 2];
      const length = Math.sqrt(x * x + y * y + z * z) || 1;
      to[3 * v] = x / length;
      to[3 * v + 1] = y / length;
      to[3 * v + 2] = z / length;
    }
    from = to;
  }
  first.forEach((u, v) => {
    if (u !== v) for (let k = 0; k < 3; k++) from[3 * v + k] = from[3 * u + k];
  });
  return from;
}

// The shoes face as if they were smooth all over, since the bodies' feet have toes in them: each as a rounded box as wide and
// as high as it is there along its length.
function smoothShoes(bodies, garment, normal) {
  const { position } = bodies.figures.A;
  const shoe = bodies.garments.indexOf("shoe");
  const SLICE = 1.5;
  for (const side of [1, -1]) {
    const foot = [];
    for (let v = 0; v < garment.length; v++) if (garment[v] === shoe && side * position[3 * v] > 0) foot.push(v);
    const slices = new Map();
    const widen = (key, v) => {
      const span = slices.get(key) ?? [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
      for (let k = 0; k < 3; k++) {
        span[2 * k] = Math.min(span[2 * k], position[3 * v + k]);
        span[2 * k + 1] = Math.max(span[2 * k + 1], position[3 * v + k]);
      }
      slices.set(key, span);
    };
    const sliceOf = (v) => Math.round(position[3 * v + 2] / SLICE);
    for (const v of foot) for (const key of ["all", sliceOf(v) - 1, sliceOf(v), sliceOf(v) + 1]) widen(key, v);
    const [, , , , heel, toe] = slices.get("all");
    for (const v of foot) {
      const [left, right, low, high] = slices.get(sliceOf(v));
      const off = (k, lo, hi) => (2 * position[3 * v + k] - lo - hi) / (hi - lo);
      const turned = [off(0, left, right) / (right - left), off(1, low, high) / (high - low), off(2, heel, toe) ** 5 / (0.4 * (toe - heel))];
      const length = Math.hypot(...turned) || 1;
      for (let k = 0; k < 3; k++) normal[3 * v + k] = turned[k] / length;
    }
  }
}

// The bodies have two vertices in one place where one garment meets the next. Here they are one, `first`, so that the shade
// runs on from the one garment to the other; the vertices next to the vertex v are those of `beside` from start[v] on. Worked
// out once for both bodies, which have the same places in common.
let weld = null;
function welded(bodies) {
  if (weld) return weld;
  const { position } = bodies.figures.A;
  const places = new Map();
  const first = new Uint16Array(bodies.vertices);
  for (let v = 0; v < bodies.vertices; v++) {
    // The places are in hundredths of a centimetre, within a few metres.
    const place = [0, 1, 2].reduce((sum, k) => sum * 65536 + Math.round(position[3 * v + k] * 100) + 32768, 0);
    if (!places.has(place)) places.set(place, v);
    first[v] = places.get(place);
  }
  const around = Array.from(first, () => new Set());
  neighbours(bodies).forEach((next, v) => {
    for (const u of next) if (first[u] !== first[v]) around[first[v]].add(first[u]);
  });
  const start = new Uint32Array(bodies.vertices + 1);
  around.forEach((next, v) => (start[v + 1] = start[v] + next.size));
  weld = { first, start, beside: Uint16Array.from(around.flatMap((next) => [...next])) };
  return weld;
}

// How much of each vertex is hair, from 0 to 1: the hair as the bodies have it, smoothed over the head a few rounds, so
// that the line where it grows, half way, is a smooth curve rather than the edges of the mesh.
function hairOf(bodies, garment) {
  const [hair, skin] = [bodies.garments.indexOf("hair"), bodies.garments.indexOf("skin")];
  const head = (v) => garment[v] === hair || garment[v] === skin;
  const around = neighbours(bodies);
  let amount = Float32Array.from(garment, (g) => (g === hair ? 1 : 0));
  for (let round = 0; round < 4; round++) {
    const next = amount.slice();
    for (let v = 0; v < amount.length; v++) {
      const beside = head(v) ? [...around[v]].filter(head) : [];
      if (beside.length) next[v] = 0.5 * amount[v] + (0.5 * beside.reduce((sum, u) => sum + amount[u], 0)) / beside.length;
    }
    amount = next;
  }
  return amount;
}

// How far each vertex is inside the edges of the jacket (cm, less than nothing beyond them): its hem at the waist and its
// cuffs, each cut straight across the body and the arm, where the mesh would cut them along its own edges. The glove's
// cuff is turned up over the sleeve, as the book's fencers wear it. The collar rises toward the back of the neck.
const HEM = 20.6;
const CUFF = { L: 5, R: 0.8 };
const COLLAR = { y: 73.4, z: 6.6, up: 0.32 };
function jacketOf(bodies, { garment, position, heads }) {
  const bone = (name) => heads[bodies.bones.findIndex((b) => b.name === name)];
  const cuffs = Object.entries(CUFF).map(([side, up]) => {
    const [elbow, wrist] = [bone(`lowerarm01.${side}`), bone(`wrist.${side}`)];
    const along = elbow.map((c, k) => wrist[k] - c);
    const length = Math.hypot(...along);
    return { x: Math.sign(wrist[0]), inside: (p) => length - up - along.reduce((sum, c, k) => sum + (c * (p[k] - elbow[k])) / length, 0) };
  });
  return Float32Array.from(garment, (_, v) => {
    const p = [position[3 * v], position[3 * v + 1], position[3 * v + 2]];
    if (Math.abs(p[0]) > 30) return cuffs.find(({ x }) => x === Math.sign(p[0])).inside(p);
    if (p[1] < 40) return p[1] - HEM;
    return COLLAR.y + COLLAR.up * (COLLAR.z - p[2]) - p[1];
  });
}

// The vertices next to each vertex, worked out once for both bodies, which share their triangles.
let nextTo = null;
function neighbours({ index, vertices }) {
  if (!nextTo) {
    nextTo = Array.from({ length: vertices }, () => new Set());
    for (let t = 0; t < index.length; t += 3) {
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        nextTo[index[t + a]].add(index[t + b]);
        nextTo[index[t + b]].add(index[t + a]);
      }
    }
  }
  return nextTo;
}

// What is under the jacket's hem, its cuffs and its collar: each of its vertices near them has the garment beyond.
function beyondJacket(bodies, garment) {
  const jacket = bodies.garments.indexOf("jacket");
  const under = Uint8Array.from(garment);
  const around = neighbours(bodies);
  let edge = [...garment.keys()].filter((v) => garment[v] !== jacket);
  for (let round = 0; round < 12; round++) {
    const next = [];
    for (const v of edge) {
      for (const u of around[v]) {
        if (under[u] !== jacket) continue;
        under[u] = under[v];
        next.push(u);
      }
    }
    edge = next;
  }
  return under;
}

/**
 * Sets up the 3D figures on `canvas` and loads their bodies. Resolves to `draw(view)`, which draws the fencers for
 * `view`: { poses: { A, B }, solo, frame: [x, y, w, h] as the stage's viewBox, camera in degrees, ink, whether the pen
 * wavers a little along its lines, look, how they are dressed: "class" or "book", and size, [w, h] in pixels of the page,
 * if it is not the canvas's own }; `lost`, true once the browser has taken the drawing away; and
 * `fencers`, the figures as rig.js makes them.
 */
export async function createStage3d(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: true, stencil: false, preserveDrawingBuffer: false });
  if (!gl) throw new Error("WebGL 2 is not available");
  const bodies = await loadBodies(new URL("../models/fencers.bin", import.meta.url));
  const renderer = new WebGLRenderer({ canvas, context: gl });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const stage = { lost: false, fencers: null };
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    stage.lost = true;
  });

  const scene = new Scene();
  // In flat colour, unblended, so the alpha is kept as it is.
  const flat = (options) => new MeshBasicMaterial({ ...options, blending: NoBlending });
  const normals = new MeshNormalMaterial();
  const bothSides = new MeshNormalMaterial({ side: DoubleSide });
  const smooth = new MeshNormalMaterial();
  smooth.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 drawn;").replace("#include <beginnormal_vertex>", "vec3 objectNormal = drawn;");
  };

  const fencers = {};
  for (const who of ["A", "B"]) {
    const figure = createFigure(bodies, who);
    // The hair has the skin's colour, and says it is hair in the alpha.
    const { garment } = bodies.figures[who];
    const hair = hairOf(bodies, garment);
    const jacket = jacketOf(bodies, bodies.figures[who]);
    const under = beyondJacket(bodies, garment);
    figure.dress = Object.fromEntries(
      Object.entries(COLOURS).map(([look, wears]) => {
        const colours = new Float32Array(bodies.vertices * 4);
        const byGarment = bodies.garments.map((g) => new Color(wears[who][g === "hair" ? "skin" : g] ?? INK));
        for (let v = 0; v < bodies.vertices; v++) {
          const c = byGarment[under[v]];
          colours.set([c.r, c.g, c.b, WHO[who] + HAIR * hair[v]], 4 * v);
        }
        return [look, new BufferAttribute(colours, 4)];
      }),
    );
    figure.mesh.geometry.setAttribute("color", figure.dress.class);
    figure.mesh.geometry.setAttribute("drawn", new BufferAttribute(smoothNormals(bodies, garment, figure.mesh.geometry.getAttribute("normal").array), 3));
    figure.mesh.geometry.setAttribute("jacket", new BufferAttribute(jacket, 1));
    figure.paint = {
      moustache: { value: 0 },
      fringe: { value: 0 },
      hairAlpha: { value: WHO[who] + HAIR },
      hairColour: { value: new Color(COLOURS.class[who].hair) },
      jacketColour: { value: new Color(COLOURS.class[who].jacket) },
      ...seamsOf(figure.rig),
    };
    figure.mesh.userData.flat = painted(flat({ vertexColors: true }), figure.paint);
    figure.mesh.userData.normal = smooth;
    for (const band of figure.glove) {
      band.userData.flat = flat({ opacity: WHO[who], side: DoubleSide });
      band.userData.normal = bothSides;
    }
    for (const part of figure.sabre.children) {
      part.userData.flat = flat({ color: new Color(part.name === "edge" ? EDGE[who] : (SABRE[part.name] ?? INK)), opacity: WHO[who] + SABRE_OF });
      part.userData.normal = normals;
    }
    scene.add(figure.group);
    fencers[who] = figure;
  }
  stage.fencers = fencers;
  /** The scene with its sword arms planned for these fencers, as it is to be drawn. */
  stage.plan = (timeline) => planArms({ A: fencers.A.rig, B: fencers.B.rig }, timeline);
  const meshes = [];
  scene.traverse((o) => {
    if (o.isMesh) meshes.push(o);
  });
  const use = (pass) => {
    for (const mesh of meshes) mesh.material = mesh.userData[pass];
  };

  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, DISTANCE * 2);
  const targets = { color: new WebGLRenderTarget(1, 1), normal: new WebGLRenderTarget(1, 1) };
  targets.normal.depthTexture = new DepthTexture(1, 1);
  const composite = new ShaderMaterial({
    uniforms: {
      tColor: { value: targets.color.texture },
      tNormal: { value: targets.normal.texture },
      tDepth: { value: targets.normal.depthTexture },
      resolution: { value: new Vector2(1, 1) },
      detail: { value: 1 },
      range: { value: camera.far - camera.near },
      line: { value: LINE },
      wobble: { value: 0 },
      anchorA: { value: new Vector2() },
      anchorB: { value: new Vector2() },
      ink: { value: new Color(INK) },
      hairA: { value: new Color(COLOURS.class.A.hair) },
      hairB: { value: new Color(COLOURS.class.B.hair) },
      suns: { value: [new Vector3(), new Vector3()] },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const page = new Scene();
  page.add(new Mesh(new PlaneGeometry(2, 2), composite));
  const flatCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let size = [0, 0];
  let worn = null;
  const toCamera = new Matrix4();

  // Where a point of the piste is on the canvas, in its pixels from the bottom left.
  const onCanvas = (point, out) => {
    const ndc = new Vector3(...point).project(camera);
    return out.set(((ndc.x + 1) / 2) * size[0], ((ndc.y + 1) / 2) * size[1]);
  };

  stage.draw = ({ poses, solo, frame, camera: angle, ink = true, look = "class", size: shown = [canvas.clientWidth, canvas.clientHeight] }) => {
    if (stage.lost) return;
    // As many pixels as it takes on the page, times the detail.
    const detail = Math.min(DETAIL[1], Math.max(DETAIL[0], window.devicePixelRatio || 1));
    const w = Math.max(1, Math.round(shown[0] * detail));
    const h = Math.max(1, Math.round(shown[1] * detail));
    if (w !== size[0] || h !== size[1]) {
      size = [w, h];
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      for (const target of Object.values(targets)) target.setSize(w, h);
      composite.uniforms.resolution.value.set(w, h);
    }
    composite.uniforms.detail.value = detail;

    if (look !== worn) {
      worn = look;
      for (const [who, { mesh, glove, dress, paint }] of Object.entries(fencers)) {
        mesh.geometry.setAttribute("color", dress[look]);
        paint.jacketColour.value.set(COLOURS[look][who].jacket);
        for (const band of glove) band.userData.flat.color.set(COLOURS[look][who].glove).multiplyScalar(band.name === "hem" ? GLOVE_HEM : 1);
        paint.hairColour.value.set(COLOURS[look][who].hair);
        composite.uniforms[`hair${who}`].value.set(COLOURS[look][who].hair);
        paint.moustache.value = look === "book" ? 1 : 0;
        // The older man is balding in the classes, and has his hair in the book.
        paint.fringe.value = who === "A" || look === "book" ? 1 : 0;
      }
    }
    fencers.A.pose(poses.A, 1);
    fencers.B.group.visible = !solo;
    if (!solo) fencers.B.pose(poses.B, -1);

    // The camera looks at the pivot of the piste from `angle` round, and sees just what the stage's view box holds.
    const [fx, fy, fw, fh] = frame;
    camera.left = fx - PIVOT;
    camera.right = fx + fw - PIVOT;
    camera.top = -fy;
    camera.bottom = -(fy + fh);
    camera.position.set(PIVOT - Math.sin(angle * RAD) * DISTANCE, 0, Math.cos(angle * RAD) * DISTANCE);
    camera.lookAt(PIVOT, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // The light, from high in front and to the left of what is seen, whichever side of the piste the camera is on: a light
    // on each side of the piste, which share it between them as the camera goes round (see `lightsFor`). The pen has them as
    // the camera sees them, each as long as its share.
    toCamera.copy(camera.matrixWorldInverse);
    lightsFor(angle).forEach(({ at, weight }, i) => composite.uniforms.suns.value[i].set(...at).transformDirection(toCamera).multiplyScalar(weight));
    const { uniforms } = composite;
    onCanvas([poses.A.x + poses.A.hipX, poses.A.hipY, 0], uniforms.anchorA.value);
    if (!solo) onCanvas([poses.B.x - poses.B.hipX, poses.B.hipY, 0], uniforms.anchorB.value);
    uniforms.wobble.value = ink ? 1 : 0;
    uniforms.line.value = Math.max(0.8, Math.min(LINE, (LINE_CM * w) / detail / fw));

    renderer.setClearColor(0xffffff, 0);
    use("flat");
    renderer.setRenderTarget(targets.color);
    renderer.clear();
    renderer.render(scene, camera);
    use("normal");
    renderer.setRenderTarget(targets.normal);
    renderer.setClearColor(0x8080ff, 1);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(page, flatCamera);
  };
  return stage;
}
