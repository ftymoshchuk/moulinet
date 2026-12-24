// The motions in the chapters of the book: a small stage beside the words, which plays the movement they tell of, or stands
// in the posture. It draws what the page's own stage draws, the floor, the blade's path and the fencers, and leaves the rest,
// the ghosts, the steps and the close-up, to it: a button opens the same there.
import { bladePaths, floorPath, frameFrom, frameOf, groundPath, stickFigure } from "./figure.js";
import { buildTimeline, playOn, poseAt, readingPace } from "./phrase.js";
import { makeTurnable } from "./turn.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_FRAME_MS = 64;
const SPEEDS = [[0.25, "¼×"], [0.5, "½×"], [1, "1×"]];
const ICONS = {
  play: ["M8 5 L19 12 L8 19 Z"],
  pause: ["M8 5 L8 19", "M16 5 L16 19"],
  larger: ["M14 4 H20 V10", "M20 4 L13 11", "M10 20 H4 V14", "M4 20 L11 13"],
  smaller: ["M20 10 H14 V4", "M14 10 L21 3", "M4 14 H10 V20", "M10 14 L3 21"],
};

// The one that plays: another that starts stops it.
let playing = null;

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function draw(tag, className, attributes = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  if (className) el.setAttribute("class", className);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  return el;
}

function icon(name) {
  const el = draw("svg", `icon icon--${name}`, { width: 18, height: 18, viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" });
  el.append(...ICONS[name].map((d) => draw("path", "", { d })));
  return el;
}

const line = (points) => (points.length < 2 ? "" : `M${points.join("L")}`);
const twoDigits = (n) => String(n).padStart(2, "0");

/**
 * A motion for a passage of the book. `choices` are what it can show, each { name, title, phrase, side, blade, readable, target }:
 * a short name to pick it by, its name in full, its phrase, which side of the piste the camera is counted from, how much
 * of the blade the view must hold, whether slow speeds are slowed further until its steps can be read (`readingPace`), and
 * what `open(target)` opens on the stage. `settings` are the page's own, read as they are and shared: { speed, trail, ink, large },
 * the last whether the motions are shown large, which the page lays out.
 * `drawFencers(canvas, view)` draws the 3D figures on `canvas`, and says "drawn", "waiting" while they load, or "none".
 * `withArms(timeline)` gives a scene back with its sword arms planned, or the scene itself while there are no 3D figures.
 * `changed()` is called when a setting is changed here.
 *
 * Returns { el, draw, stop }: the element, `draw()` to draw it again, and `stop()` for when it leaves the page.
 */
export function createMotion(choices, { settings, drawFencers, withArms, open, changed }) {
  const el = make("figure", "motion");
  // What is shown: which choice, its timeline, where in it, and the angle the person has turned it to.
  let shown = null;
  let frame = 0;
  let last = null;

  // ---------- Its parts ----------

  const picks = choices.map((choice, i) => {
    const button = make("button", "motion__pick", choice.name);
    button.type = "button";
    button.addEventListener("click", () => {
      pick(i);
      play();
    });
    return button;
  });
  if (picks.length > 1) {
    const row = make("div", "motion__picks");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "What to show");
    row.append(...picks);
    el.append(row);
  }

  const frameEl = make("div", "stage__frame stage__frame--turns motion__frame");
  const view = draw("svg", "stage__view", { role: "img" });
  const floor = draw("path", "floor");
  const trails = draw("g", "trails");
  const paths = Object.fromEntries(["B", "A"].flatMap((who) => ["full", "done"].map((part) => [part + who, draw("path", `trail trail--${who.toLowerCase()}${part === "full" ? " trail--full" : ""}`)])));
  trails.append(...Object.values(paths));
  const ink = draw("g", "ink");
  const bodies = Object.fromEntries(["B", "A"].map((who) => [who, { ground: draw("path", "ground"), stick: draw("path", "stick") }]));
  ink.append(...Object.values(bodies).flatMap(({ ground, stick }) => [ground, stick]));
  view.append(floor, trails, ink);
  const canvas = make("canvas", "stage__3d hidden");
  canvas.setAttribute("aria-hidden", "true");
  frameEl.append(view, canvas);

  const count = make("span", "mono motion__count");
  const label = make("p", "motion__label");
  const room = make("div", "motion__label stage__room");
  room.setAttribute("aria-hidden", "true");
  const words = make("div", "stage__title");
  words.append(label, room);
  const step = make("div", "motion__step");
  step.append(count, words);

  const playButton = make("button", "play-button motion__play");
  playButton.type = "button";
  const [playIcon, pauseIcon] = [icon("play"), icon("pause")];
  playButton.append(playIcon, pauseIcon);
  playButton.addEventListener("click", toggle);
  const scrub = make("input", "timeline motion__time");
  Object.assign(scrub, { type: "range", min: 0, step: 1 });
  scrub.setAttribute("aria-label", "Timeline");
  scrub.addEventListener("input", () => {
    // Before it stops, which draws it where it was.
    const time = Number(scrub.value);
    pause();
    shown.time = time;
    redraw();
  });
  const speed = make("select", "field__input motion__speed");
  speed.setAttribute("aria-label", "Speed");
  speed.append(...SPEEDS.map(([value, name]) => Object.assign(make("option", "", name), { value })));
  speed.addEventListener("change", () => {
    settings.speed = Number(speed.value);
    changed();
  });
  const controls = make("div", "motion__controls");
  controls.append(playButton, scrub, speed);

  const title = make("figcaption", "motion__title");
  const openButton = make("button", "text-button motion__open", "Open on the stage");
  openButton.type = "button";
  openButton.addEventListener("click", () => open(shown.choice.target));
  // Large, a motion has the width of the page to itself, and it is all of them that are, so the page is laid out anew: this one
  // stays in sight.
  const sizeButton = make("button", "text-button motion__size");
  sizeButton.type = "button";
  const sizeName = make("span");
  const [largerIcon, smallerIcon] = [icon("larger"), icon("smaller")];
  sizeButton.append(largerIcon, smallerIcon, sizeName);
  sizeButton.addEventListener("click", () => {
    settings.large = !settings.large;
    changed();
    el.scrollIntoView({ block: "nearest" });
  });
  const buttons = make("div", "motion__buttons");
  buttons.append(sizeButton, openButton);
  const foot = make("div", "motion__foot");
  foot.append(make("span", "motion__hint", "Drag to turn the view"), buttons);
  el.append(frameEl, step, controls, title, foot);

  // ---------- What it shows ----------

  function pick(index) {
    pause();
    const choice = choices[index];
    const timeline = buildTimeline(choice.phrase);
    shown = { choice, timeline, time: 0, camera: Number(choice.phrase.camera) || 0, box: frameOf(timeline, choice.blade), pace: choice.readable ? readingPace(timeline) : [], trails: null };
    picks.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    title.textContent = choice.title;
    view.setAttribute("aria-label", choice.title);
    // A posture stands still: it has no steps to name and nothing to play.
    const moves = timeline.steps.length > 1;
    for (const part of [step, controls]) part.classList.toggle("hidden", !moves);
    frameEl.classList.toggle("motion__frame--plays", moves);
    room.replaceChildren(...[...new Set(timeline.steps.map((one) => one.label))].map((text) => make("span", "", text)));
    scrub.max = Math.round(timeline.duration);
    redraw();
  }

  function redraw() {
    if (!shown.armed) {
      const armed = withArms(shown.timeline);
      Object.assign(shown, { timeline: armed, armed: armed !== shown.timeline });
    }
    const { timeline, choice, time, box } = shown;
    const camera = shown.camera + choice.side;
    const now = poseAt(timeline, time);
    const at = frameFrom(box, camera);
    view.setAttribute("viewBox", at.join(" "));
    floor.setAttribute("d", floorPath(camera));

    const trail = settings.trail && timeline.steps.length > 1;
    if (trail && shown.trails?.camera !== camera) {
      shown.trails = { camera, ...bladePaths(timeline, camera) };
      paths.fullA.setAttribute("d", line(shown.trails.a));
      paths.fullB.setAttribute("d", timeline.solo ? "" : line(shown.trails.b));
    }
    trails.classList.toggle("hidden", !trail);
    if (trail) {
      const done = shown.trails.times.filter((t) => t <= time + 0.5).length;
      paths.doneA.setAttribute("d", line(shown.trails.a.slice(0, done)));
      paths.doneB.setAttribute("d", timeline.solo ? "" : line(shown.trails.b.slice(0, done)));
    }

    const fencers = drawFencers(canvas, { poses: now, solo: timeline.solo, frame: at, camera, ink: settings.ink });
    canvas.classList.toggle("hidden", fencers !== "drawn");
    for (const [who, dir] of [["A", 1], ["B", -1]]) {
      const there = who === "A" || !timeline.solo;
      const stick = there && fencers === "none" ? stickFigure(now[who], dir, camera) : { body: "", blade: "" };
      bodies[who].stick.setAttribute("d", stick.body + stick.blade);
      bodies[who].ground.setAttribute("d", there ? groundPath(now[who], dir, camera) : "");
    }

    const name = timeline.steps[now.index].label;
    if (label.textContent !== name) label.textContent = name;
    count.textContent = `${twoDigits(now.index + 1)} / ${twoDigits(timeline.steps.length)}`;
    scrub.value = Math.round(time);
    scrub.setAttribute("aria-valuetext", `${name}, ${(time / 1000).toFixed(1)} of ${(timeline.duration / 1000).toFixed(1)} seconds`);
    speed.value = String(settings.speed);
    sizeName.textContent = settings.large ? "Smaller" : "Bigger";
    largerIcon.classList.toggle("hidden", settings.large);
    smallerIcon.classList.toggle("hidden", !settings.large);
    const plays = playing === motion;
    playButton.setAttribute("aria-label", plays ? "Pause" : "Play");
    playIcon.classList.toggle("hidden", plays);
    pauseIcon.classList.toggle("hidden", !plays);
  }

  // ---------- Playing ----------

  // Round and round, as a picture that moves, until it is stopped.
  function tick(now) {
    frame = 0;
    if (playing !== motion) return;
    if (last !== null) {
      const pace = settings.speed < 1 ? shown.pace : [];
      shown.time = playOn(pace, shown.time, Math.min(MAX_FRAME_MS, now - last) * settings.speed) % shown.timeline.duration;
    }
    last = now;
    redraw();
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (playing === motion || shown.timeline.steps.length < 2) return;
    playing?.pause();
    playing = motion;
    last = null;
    frame = requestAnimationFrame(tick);
    redraw();
  }

  function pause() {
    if (playing !== motion) return;
    playing = null;
    cancelAnimationFrame(frame);
    redraw();
  }

  function toggle() {
    if (playing === motion) pause();
    else play();
  }

  const letGo = makeTurnable(frameEl, {
    camera: () => shown.camera,
    turn(angle) {
      shown.camera = angle;
      if (playing !== motion) redraw();
    },
    tap: toggle,
  });

  // One that is scrolled out of sight stops, and one whose size changes is drawn again, since its canvas has the size it has on the page.
  const sight = new IntersectionObserver((entries) => {
    if (!entries.at(-1).isIntersecting) pause();
  });
  const size = new ResizeObserver(() => redraw());

  const motion = {
    el,
    pause,
    draw: redraw,
    stop() {
      pause();
      letGo();
      sight.disconnect();
      size.disconnect();
    },
  };
  pick(0);
  sight.observe(frameEl);
  size.observe(frameEl);
  return motion;
}
