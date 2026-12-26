// The page: wires the controls to a phrase and draws it, every frame while it plays.
//
// One stage serves three modes. The practice library plays a scene and says
// where it was noted. The base postures show one fencer in one posture at a
// time, in words as well as lines, and let a person change a posture's numbers
// for their own device. The Creator makes new scenes.
//
// The page has three tabs. Live knowledge and Book knowledge are sections, each
// with a practice library and base postures of its own; the Creator is the third.
// Book knowledge has the chapters of its book as well, to read in the stage's place.
import { MAX_BACKUP, backupName, makeBackup, notesHere, readBackup } from "./backup.js";
import { placeNotes } from "./marks.js";
import { BASE_BLADE, BASE_SECTIONS, BOOK_CAMERA, FIGURE_NOTE, MARK_PLACES, basePhrase, basesOf, postureScene } from "./bases.js";
import { sectionNumber, sectionPlace } from "./book.js";
import { BOOKS, BOOK_IDS, partsOf } from "./books.js";
import { COMPARISONS, TOPICS } from "./compare.js";
import { CAMERA_LIMIT, DEFAULT_FRAME, bladePaths, floorPath, frameFrom, frameOf, groundPath, handFrame, planFigure, planFloorPath, planFrame, stickFigure } from "./figure.js";
import { HANDLES, jointsOf, placeOf, shareOf, solve, stagePoint } from "./handles.js";
import { JOINTS, POSE_NAMES, POSES, PRESETS, SECTIONS, TABS } from "./library.js";
import {
  TEXT_KEYS,
  TEXT_LIMITS,
  buildTimeline,
  clearAdjustments,
  clearJoint,
  clip,
  clone,
  editSpec,
  insertStep,
  isPlainObject,
  newPhrase,
  parsePhrase,
  phraseToText,
  playOn,
  poseAt,
  readingPace,
  removeStep,
  resolvePose,
  samePose,
  setJoint,
  setMeta,
  setPose,
  setSolo,
  setStepField,
} from "./phrase.js";
import {
  POSTURES_KEY,
  POSTURE_JOINTS,
  differingVersions,
  givenBy,
  hasVersion,
  mergeVersions,
  moveJoint,
  numbersOf,
  numbersText,
  putJointBack,
  putPostureBack,
  readVersions,
  saveVersions,
  useVersions,
  versionOf,
  versionedPostures,
  versionsInUse,
} from "./postures.js";
import { PRACTICE_KEY, clearTicks, differingNotes, forgetNote, postureNoteKey, readPractice, restorePractice, sceneNoteKey, setNote, setTick } from "./practice.js";
import { keepLayout, readLayout } from "./reading.js";
import { milestoneLabel, moveTime, pauseTime, recordNote } from "./record.js";
import { createMotion } from "./motion.js";
import { STORAGE_KEY, deleteScene, readSaved, referenceUrl, restoreScenes, saveScene, sceneSummary } from "./scenes.js";
import { makeTurnable, wrapCamera } from "./turn.js";

const SVG_NS = "http://www.w3.org/2000/svg";
// Four motion ghosts, each this far behind the one before.
const GHOSTS = [1, 2, 3, 4];
const GHOST_GAP_MS = 45;
// What a fencer who has not moved leaves behind.
const NO_GHOST = { body: "", blade: "" };
// The most one frame may advance, so a tab coming back does not leap ahead.
const MAX_FRAME_MS = 64;
const MODE_NAMES = { library: "Practice library", base: "Base postures", read: "Chapters", compare: "Compare the books", creator: "Creator" };
const TAB_NAMES = Object.fromEntries(TABS.map(({ id, name }) => [id, name]));
// The tab each section is in.
const TAB_OF = Object.fromEntries(SECTIONS.map(({ id, tab }) => [id, tab]));

// The tabs, and the buttons that choose between a section's practice library, its base postures and its chapters.
const tabButtons = document.querySelectorAll("[data-tab]");
const modeButtons = document.querySelectorAll("[data-mode]");
const viewSwitchEl = document.getElementById("view-switch");
const foldButton = document.getElementById("fold-menu");
const foldLabelEl = document.getElementById("fold-menu-label");
// Every panel that belongs to some modes only, with the modes it belongs to.
const modePanels = [...document.querySelectorAll("[data-modes]")].map((el) => ({ el, modes: el.dataset.modes.split(" ") }));
// The base postures of each section, in the order they are shown.
const sectionBases = Object.fromEntries(SECTIONS.map(({ id }) => [id, basesOf(id)]));

const workspaceEl = document.getElementById("main");
const stagePanelEl = document.getElementById("stage-panel");
const stageEl = document.getElementById("stage");
const frameEl = document.getElementById("stage-frame");
const handlesEl = document.getElementById("handles");
// In the base postures, the numbered notes on the parts of the fencer that the posture's points speak of.
const marksEl = document.getElementById("marks");
// The plan: the fencers from above, under the stage, with the dots of the parts that turn toward or away from you.
const planEl = document.getElementById("plan");
const planFrameEl = document.getElementById("plan-frame");
const planViewEl = document.getElementById("plan-view");
const planHandlesEl = document.getElementById("plan-handles");
const planFloorEl = document.getElementById("plan-floor");
const planPaths = {
  A: { shoes: document.getElementById("plan-shoes-a"), body: document.getElementById("plan-body-a"), blade: document.getElementById("plan-blade-a") },
  B: { shoes: document.getElementById("plan-shoes-b"), body: document.getElementById("plan-body-b"), blade: document.getElementById("plan-blade-b") },
};
const canvas3dEl = document.getElementById("stage-3d");
const stageNoteEl = document.getElementById("stage-note");
const versionsNoteEl = document.getElementById("versions-note");
const recordNoteEl = document.getElementById("record-note");
const stepCountEl = document.getElementById("step-count");
const stepLabelEl = document.getElementById("step-label");
const stepLabelRoomEl = document.getElementById("step-label-room");
const timecodeEl = document.getElementById("timecode");
const floorEl = document.getElementById("floor");
const ghostsEl = document.getElementById("ghosts");
const inkEl = document.getElementById("ink");
const trailsEl = document.getElementById("trails");
const trailEls = {
  fullA: document.getElementById("trail-full-a"),
  fullB: document.getElementById("trail-full-b"),
  doneA: document.getElementById("trail-done-a"),
  doneB: document.getElementById("trail-done-b"),
};
const prevButton = document.getElementById("prev-button");
const playButton = document.getElementById("play-button");
const nextButton = document.getElementById("next-button");
const playIconEl = document.getElementById("play-icon");
const pauseIconEl = document.getElementById("pause-icon");
const speedButtons = document.querySelectorAll("[data-speed]");
const toggleButtons = document.querySelectorAll("[data-toggle]");
const cameraEl = document.getElementById("camera");
const cameraValueEl = document.getElementById("camera-value");
const cameraResetEl = document.getElementById("camera-reset");
const timelineEl = document.getElementById("timeline");
const stepsEl = document.getElementById("steps");
const announcerEl = document.getElementById("announcer");

// The practice library.
const scenesBuiltinEl = document.getElementById("scenes-builtin");
const scenesSavedEl = document.getElementById("scenes-saved");
const scenesEmptyEl = document.getElementById("scenes-empty");
const backupSaveButton = document.getElementById("backup-save");
const backupRestoreButton = document.getElementById("backup-restore");
const backupFileEl = document.getElementById("backup-file");
const backupStatusEl = document.getElementById("backup-status");
const sceneTitleEl = document.getElementById("scene-title");
const sceneKindEl = document.getElementById("scene-kind");
const sceneSourceEl = document.getElementById("scene-source");
const sceneEventEl = document.getElementById("scene-event");
const sceneReferenceEl = document.getElementById("scene-reference");
const sceneNoteEl = document.getElementById("scene-note");
const sceneEditButton = document.getElementById("scene-edit");
const sceneDeleteButton = document.getElementById("scene-delete");

// The base postures.
const baseListEl = document.getElementById("base-list");
const basesIntroEl = document.getElementById("bases-intro");
const basesNoteEl = document.getElementById("bases-note");
const baseNameEl = document.getElementById("base-name");
const baseGroupEl = document.getElementById("base-group");
const baseTextEl = document.getElementById("base-text");
const basePointsEl = document.getElementById("base-points");
// Check yourself: how many of the posture's points are ticked as right, and the button that takes the ticks away.
const checkCountEl = document.getElementById("check-count");
const checkClearButton = document.getElementById("check-clear");
const checkStatusEl = document.getElementById("check-status");
const baseKeyEl = document.getElementById("base-key");
const baseVersionEl = document.getElementById("base-version");
const figuresPanelEl = document.getElementById("figures-panel");
const baseFiguresEl = document.getElementById("base-figures");

// The chapters of the book.
const skipLinkEl = document.getElementById("skip-link");
const chaptersIntroEl = document.getElementById("chapters-intro");
const chapterListEl = document.getElementById("chapter-list");
const readPanelEl = document.getElementById("read-panel");
const readPlaceEl = document.getElementById("read-place");
const readTitleEl = document.getElementById("read-title");
const readHungarianEl = document.getElementById("read-hungarian");
const readBodyEl = document.getElementById("read-body");
const readVersionsNoteEl = document.getElementById("read-versions-note");
const readFiguresEl = document.getElementById("read-figures");
const readPrevButton = document.getElementById("read-prev");
const readNextButton = document.getElementById("read-next");

// The books to choose from, and two of them side by side.
const bookPickerEl = document.getElementById("book-picker");
const topicListEl = document.getElementById("topic-list");
const comparePanelEl = document.getElementById("compare-panel");
const comparePlaceEl = document.getElementById("compare-place");
const compareTitleEl = document.getElementById("compare-title");
const compareSummaryEl = document.getElementById("compare-summary");
const compareSidesEl = document.getElementById("compare-sides");
const compareVersionsNoteEl = document.getElementById("compare-versions-note");
const compareCountEl = document.getElementById("compare-count");
const compareRowsEl = document.getElementById("compare-rows");
const comparePrevButton = document.getElementById("compare-prev");
const compareNextButton = document.getElementById("compare-next");

// The person's own notes on the scene or the posture on show.
const notesTextEl = document.getElementById("notes-text");
const notesHintEl = document.getElementById("notes-hint");
const notesStatusEl = document.getElementById("notes-status");

// A posture's numbers, to change for this device.
const postureEditButton = document.getElementById("posture-edit");
const postureCreatorButton = document.getElementById("posture-creator");
const posturePanelEl = document.getElementById("posture-panel");
const postureTargetEl = document.getElementById("posture-target");
const postureDoneButton = document.getElementById("posture-done");
const postureGuardEl = document.getElementById("posture-guard");
const postureJointsEl = document.getElementById("posture-joints");
const postureResetButton = document.getElementById("posture-reset");
const postureCopyButton = document.getElementById("posture-copy");
const postureStatusEl = document.getElementById("posture-status");
const postureDetailsEl = document.getElementById("posture-details");
const postureNumbersEl = document.getElementById("posture-numbers");

// The Creator.
const metaInputs = {
  name: document.getElementById("meta-name"),
  source: document.getElementById("meta-source"),
  event: document.getElementById("meta-event"),
  reference: document.getElementById("meta-reference"),
  note: document.getElementById("meta-note"),
};
// The sources the scenes in the library already name, offered as the source is typed, so they are spelt alike.
const sourceListEl = document.getElementById("source-list");
const metaSoloEl = document.getElementById("meta-solo");
const referenceHintEl = document.getElementById("reference-hint");
const saveStatusEl = document.getElementById("save-status");
const sceneSaveButton = document.getElementById("scene-save");
const sceneSaveCopyButton = document.getElementById("scene-save-copy");
const sceneNewButton = document.getElementById("scene-new");
const stepNameEl = document.getElementById("step-name");
const stepMsEl = document.getElementById("step-ms");
const stepHoldEl = document.getElementById("step-hold");
const stepEaseEl = document.getElementById("step-ease");
const stepHintEl = document.getElementById("step-hint");
const stepAddButton = document.getElementById("step-add");
const stepRemoveButton = document.getElementById("step-remove");
const phraseStatusEl = document.getElementById("phrase-status");
const phraseTextEl = document.getElementById("phrase-text");
const editTitleEl = document.getElementById("edit-title");
const fencerButtons = { A: document.getElementById("fencer-a"), B: document.getElementById("fencer-b") };
const jointsEl = document.getElementById("joints");
const resetStepButton = document.getElementById("reset-step");
const posesEl = document.getElementById("poses");

// ---------- State ----------

const state = {
  mode: "library",
  // The section that is open: live knowledge, or one of the books (SECTIONS in library.js). With the Creator on show it is
  // the one it was opened from, and with two books side by side the one that was open last.
  section: "live",
  // The scene on stage in the practice library, by key, and the posture on
  // stage in the base postures, by number within its section.
  scene: PRESETS[0].id,
  base: 0,
  // The part of the book on show in the chapters, by its id, and what the books are compared on, by the topic's.
  read: "",
  topic: TOPICS[0].id,
  // How both are laid out: whether the menu beside them is folded away, and whether their motions are shown large.
  folded: false,
  large: false,
  phrase: null,
  time: 0,
  playing: false,
  speed: 0.5,
  loop: true,
  ghosts: true,
  trail: true,
  ink: true,
  // A close-up of the sword hand, from outside the arm.
  closeUp: false,
  // In the base postures, the numbered notes on the figure, one on each part the posture's points speak of.
  marks: true,
  // The point of the posture on show that is open, by its name, so its words are shown: "" for none. A posture opens on its first.
  point: "",
  // In the Creator, the dots on the stage that parts of the fencers are dragged by.
  handles: true,
  // In the Creator, the fencers seen from above, under the stage, with dots of their own.
  plan: true,
  // In the Creator, recording: each part of a fencer let go of after a drag makes a milestone, a step after the one the drag
  // began from, which takes as long as the drag did.
  record: false,
  camera: 0,
  fencer: "A",
  // The step on show while paused on one; null when the time decides.
  pin: null,
  phraseText: "",
  phraseError: "",
  // The Creator's scene: the saved scene it came from, if any; its text and
  // camera angle as they were last saved or opened, which unsaved changes are
  // measured from; and what saving it last said.
  editing: null,
  baseline: "",
  baselineCamera: 0,
  saveMessage: "",
  saveTone: "",
  // Whether the numbers of the posture on show are open to change, and what keeping the person's version of it last said.
  editPosture: false,
  postureMessage: "",
  postureTone: "",
  // What keeping a tick or a note last said, when this device would not keep it.
  checkMessage: "",
  noteMessage: "",
  // What backing up or restoring last said, in the practice library.
  backupMessage: "",
  backupTone: "",
};
// state.phrase laid out in time, and its blade paths for one camera angle.
let timeline = buildTimeline(null);
let trails = null;
// Where the stage looks, worked out once for each timeline.
let framed = { timeline: null, frame: DEFAULT_FRAME };
// What the Creator had on stage while another mode has the stage.
let parked = null;

// What each section last showed, for when its tab is opened again: its practice
// library, its base postures or its chapters, and the scene, the posture and the
// part of the book it was on. A section with no scenes of its own opens on its postures.
const views = Object.fromEntries(SECTIONS.map(({ id }) => [id, { mode: "library", base: 0, scene: null, read: partsOf(id)[0]?.id ?? "" }]));
// Which section each tab was last on, its first to begin with, and whether the books were being compared there.
const tabs = Object.fromEntries(TABS.map(({ id }) => [id, { section: SECTIONS.find(({ tab }) => tab === id).id, comparing: false }]));

// The scenes saved on this device, and every scene the library shows: the
// built-in ones, then the saved ones. `libraryVersion` says when to redraw its list.
let saved = [];
let scenes = [];
let libraryVersion = 0;

// What the person keeps while practising, as this page last read it or changed it: the points of each posture they have
// ticked as right, and their notes. A change this device would not keep still holds here until the page is left.
let practice = { ticks: {}, notes: {} };

// The browser's local storage, or null where it will not give the page any.
function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function setSaved(list) {
  saved = list;
  scenes = [
    ...PRESETS.map(({ id, section, group, readable, phrase }) => ({ key: id, builtin: true, section, group, readable, phrase })),
    // A saved scene has no section of its own yet, so it stays in the practice library of live knowledge, where it always was.
    ...saved.map(({ id, phrase }) => ({ key: `saved:${id}`, id, builtin: false, section: "live", phrase })),
  ];
  libraryVersion++;
}

// The scenes in a section's practice library.
function scenesOf(section) {
  return scenes.filter((scene) => scene.section === section);
}

// The scene a section opens on: the one it last had on stage, if it is still there, or its first. Null if it has none.
function sceneFor(section) {
  const own = scenesOf(section);
  return own.find((scene) => scene.key === views[section].scene) ?? own[0] ?? null;
}

// The tab that is open: a section's, or the Creator's.
function openTab() {
  return state.mode === "creator" ? "creator" : TAB_OF[state.section];
}

// The scene with its sword arms planned, where there are 3D figures to have them.
const withArms = (scene) => stage3d?.plan(scene) ?? scene;

function usePhrase(phrase) {
  state.phrase = phrase;
  timeline = withArms(buildTimeline(phrase));
  trails = null;
}

function currentIndex() {
  return state.pin !== null && state.pin < timeline.steps.length ? state.pin : poseAt(timeline, state.time).index;
}

// A solo phrase has no fencer B, so edits go to A.
function editingFencer() {
  return state.fencer === "B" && !timeline.solo ? "B" : "A";
}

// A camera angle held to the camera's range, a half turn either way, which a pasted phrase is held to as well.
function clampCamera(value) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(-CAMERA_LIMIT, Math.min(CAMERA_LIMIT, value)) : 0;
}

// What a scene says in words under `key`; anything that is not text says nothing.
function metaText(phrase, key) {
  const value = isPlainObject(phrase) ? phrase[key] : undefined;
  return typeof value === "string" ? value : "";
}

// What a scene says under `key` as the page shows it: no more than the field allows.
function sceneText(phrase, key) {
  return clip(metaText(phrase, key).trim(), TEXT_LIMITS[key]);
}

function sceneName(phrase) {
  return sceneText(phrase, "name") || "Untitled scene";
}

function announce(text) {
  announcerEl.textContent = text;
}

// ---------- Modes ----------

// The Creator's view of a scene, as it is parked and picked up again.
function creatorView(phrase) {
  return { phrase, phraseText: phraseToText(phrase), phraseError: "", pin: 0, fencer: "A", camera: clampCamera(phrase.camera) };
}

// A scene from the library, at its start and paused: nothing on the page plays until Play is pressed.
function showScene(key) {
  const scene = scenes.find((candidate) => candidate.key === key) ?? scenes[0];
  const phrase = clone(scene.phrase);
  usePhrase(phrase);
  Object.assign(state, {
    mode: "library",
    section: scene.section,
    scene: scene.key,
    time: 0,
    pin: null,
    playing: false,
    camera: clampCamera(phrase.camera),
    fencer: "A",
    phraseText: phraseToText(phrase),
    phraseError: "",
    backupMessage: "",
  });
  update();
}

// The base postures of the open section, paused on posture `index`.
function showBase(index) {
  const phrase = basePhrase(state.section);
  usePhrase(phrase);
  const at = Math.max(0, Math.min(timeline.steps.length - 1, index));
  Object.assign(state, {
    mode: "base",
    base: at,
    time: timeline.steps[at].holdStart,
    pin: at,
    playing: false,
    camera: clampCamera(phrase.camera),
    fencer: "A",
    phraseText: "",
    phraseError: "",
    postureMessage: "",
  });
  update();
}

// The chapters of the open section's book, at the part `id`. They take the stage's place, so nothing plays behind them.
function showChapter(id) {
  Object.assign(state, { mode: "read", read: id, playing: false });
  update();
}

// What two books say of one thing, side by side. It takes the stage's place, as the chapters do.
function showTopic(id) {
  Object.assign(state, { mode: "compare", topic: id, playing: false });
  update();
}

// Folds the menu beside the chapters and the comparison away, or brings it back.
function foldMenu(folded) {
  state.folded = folded;
  keepLayout(getStorage(), state);
  keepReadingPlace(update);
}

// The words are laid out anew at another width, so what the window begins with is put back where it was. Where the panel
// begins in the window, there is nothing to put back.
function keepReadingPlace(change) {
  const panel = state.mode === "read" ? readPanelEl : comparePanelEl;
  if (panel.getBoundingClientRect().top >= 0) return change();
  const parts = [...panel.querySelectorAll(".reading__head, .passage > :not(.passage__side), .compare-side > *, .compare-table__row, .reading__turn")];
  const first = parts.find((el) => el.getBoundingClientRect().bottom > 0) ?? panel;
  const { top } = first.getBoundingClientRect();
  change();
  window.scrollBy(0, first.getBoundingClientRect().top - top);
}

// The Creator, with the scene it had when another mode took the stage.
function showCreator() {
  const view = parked;
  usePhrase(view.phrase);
  const at = view.pin < timeline.steps.length ? view.pin : 0;
  Object.assign(state, {
    mode: "creator",
    time: timeline.steps[at].holdStart,
    pin: at,
    playing: false,
    camera: view.camera,
    fencer: view.fencer,
    phraseText: view.phraseText,
    phraseError: view.phraseError,
  });
  update();
}

function leaveMode() {
  if (state.mode !== "creator") tabs[TAB_OF[state.section]] = { section: state.section, comparing: state.mode === "compare" };
  if (state.mode === "base") {
    state.base = currentIndex();
    views[state.section] = { ...views[state.section], mode: "base", base: state.base };
    // The numbers of a posture are open to change only while the postures are on show.
    state.editPosture = false;
  } else if (state.mode === "library") {
    views[state.section] = { ...views[state.section], mode: "library", scene: state.scene };
  } else if (state.mode === "read") {
    views[state.section] = { ...views[state.section], mode: "read", read: state.read };
  } else if (state.mode === "creator") {
    parked = {
      phrase: state.phrase,
      phraseText: state.phraseText,
      phraseError: state.phraseError,
      pin: currentIndex(),
      fencer: state.fencer,
      camera: state.camera,
    };
  }
}

// Chooses what the open section shows, its practice library, its base postures or its chapters, or opens the Creator.
function pickMode(mode) {
  if (mode === state.mode) return;
  leaveMode();
  // A section with no scenes has no library to show, so the library is the first section's that has one.
  if (mode === "library") showScene((sceneFor(state.section) ?? scenes[0]).key);
  else if (mode === "base") showBase(views[state.section].base);
  else if (mode === "read") showChapter(views[state.section].read);
  else showCreator();
  announce(MODE_NAMES[mode]);
}

// Opens a tab: the section it was last on, as it was then, or the Creator.
function pickTab(tab) {
  if (tab === "creator") return pickMode("creator");
  if (tab === openTab()) return;
  leaveMode();
  const { section, comparing } = tabs[tab];
  // The comparison is of all the books, but it is in their tab, with the book that was open before it.
  state.section = section;
  if (comparing) showTopic(state.topic);
  else openSection(section);
  announce(TAB_NAMES[tab]);
}

// A section, on the view it last had.
function openSection(section) {
  state.section = section;
  const { mode, read, base } = views[section];
  const scene = mode === "library" ? sceneFor(section) : null;
  if (scene) showScene(scene.key);
  else if (mode === "read") showChapter(read);
  else showBase(base);
}

// Opens a book, as it was when it was last on show.
function pickBook(id) {
  if (state.mode !== "compare" && id === state.section) return;
  leaveMode();
  openSection(id);
  announce(bookName(id));
}

function pickComparison() {
  if (state.mode === "compare") return;
  leaveMode();
  showTopic(state.topic);
  announce(MODE_NAMES.compare);
}

const bookName = (id) => `${BOOKS[id].author}, ${BOOKS[id].title}, ${BOOKS[id].year}`;

// Turns to a part of the book, and says which. One long part may leave the page scrolled past the start of the next.
function turnTo(id) {
  showChapter(id);
  bringBack(readPanelEl);
  announce(readTitleEl.textContent);
}

// Turns to another topic that the books are compared on, and says which.
function compareOn(id) {
  showTopic(id);
  bringBack(comparePanelEl);
  announce(compareTitleEl.textContent);
}

// From the comparison to a part of one of the books. The heading takes the focus, as the button it was opened by is gone.
function readInBook(section, id) {
  leaveMode();
  state.section = section;
  turnTo(id);
  readTitleEl.focus({ preventScroll: true });
}

// From a book to the stage: a posture, a movement or an exercise that a part of it speaks of. Of a scene that the page showed
// some steps of, `part`, the stage opens on the first of them. Two books may share a posture, which opens in `book`, the one it
// was seen in.
function openFromBook({ book, pose, scene, part }) {
  leaveMode();
  if (pose) {
    state.section = [book, ...SECTIONS.map(({ id }) => id)].find((id) => sectionBases[id]?.some((base) => base.pose === pose));
    showBase(sectionBases[state.section].findIndex((base) => base.pose === pose));
  } else {
    showScene(scene);
    if (part) jumpTo(part[0]);
  }
  bringBack(stagePanelEl);
  announce(pose ? POSE_NAMES[pose] : sceneTitleEl.textContent);
}

// Scrolls back to the start of a panel that begins above the window, or far down it.
function bringBack(panel) {
  const { top } = panel.getBoundingClientRect();
  if (top < 0 || top > window.innerHeight / 2) panel.scrollIntoView({ block: "start" });
}

// The Creator's scene has changes that are not saved: in its text, or in the
// angle of the camera, which a saved scene keeps.
function unsaved() {
  const view = state.mode === "creator" ? state : parked;
  return view.phraseText !== state.baseline || view.camera !== state.baselineCamera;
}

// Whether the Creator's scene may be replaced: it may if it is saved, or if the person says so.
function confirmReplace() {
  return !unsaved() || window.confirm("The scene in the Creator has changes that are not saved. Replace it?");
}

// Puts a scene in the Creator, as a new one or as one saved earlier (`editing`).
function openInCreator(phrase, editing) {
  parked = creatorView(phrase);
  Object.assign(state, { editing, baseline: parked.phraseText, baselineCamera: parked.camera, saveMessage: "", saveTone: "" });
  if (state.mode === "creator") showCreator();
  else pickMode("creator");
}

// ---------- Actions ----------

function jumpTo(index) {
  const step = timeline.steps[index];
  if (!step) return;
  Object.assign(state, { pin: index, playing: false, time: step.holdStart, postureMessage: "" });
  update();
  announce(`${state.mode === "base" ? "Posture" : "Step"} ${index + 1} of ${timeline.steps.length}: ${step.label}`);
}

function stepBy(delta) {
  jumpTo(Math.max(0, Math.min(timeline.steps.length - 1, currentIndex() + delta)));
}

function togglePlay() {
  if (state.playing) {
    state.playing = false;
  } else {
    const pinned = state.pin !== null ? timeline.steps[state.pin] : null;
    let time = pinned ? pinned.holdStart : state.time;
    if (time >= timeline.duration - 1) time = 0;
    Object.assign(state, { playing: true, pin: null, time });
  }
  update();
}

// Puts an edited phrase on stage, paused on step `index`. While the data is text
// that is not a phrase yet the fields are on hold (see renderCreator), and a
// change that reaches here anyway is dropped: it would put the last good phrase
// over what is being typed.
function applyEdit(phrase, index) {
  if (state.phraseError) return update();
  usePhrase(phrase);
  const step = timeline.steps[index];
  Object.assign(state, {
    playing: false,
    pin: index,
    time: step ? step.holdStart : 0,
    phraseText: phraseToText(phrase),
    phraseError: "",
    saveMessage: "",
  });
  update();
}

// Changes the edited fencer at the current step, then stays paused on it.
function editCurrent(change) {
  const index = currentIndex();
  const phrase = editSpec(state.phrase, timeline, index, editingFencer(), change);
  if (phrase) applyEdit(phrase, index);
}

// Changes one setting of the current step, such as its label or its timing. A
// value that cannot be used leaves the phrase alone, and the field goes back to it.
function editStep(key, value) {
  const index = currentIndex();
  const phrase = setStepField(state.phrase, index, key, value);
  if (phrase) applyEdit(phrase, index);
  else update();
}

function addStep() {
  const added = insertStep(state.phrase, timeline, currentIndex());
  if (added) applyEdit(added.phrase, added.index);
}

function removeCurrentStep() {
  const index = currentIndex();
  const phrase = removeStep(state.phrase, timeline, index);
  if (phrase) applyEdit(phrase, Math.min(index, phrase.steps.length - 1));
}

// Changes what the scene says about itself. The stage stays as it is: typing a
// name does not pause the scene or move it to another step.
function editScene(phrase) {
  if (!phrase) return;
  if (state.phraseError) return update();
  usePhrase(phrase);
  Object.assign(state, { phraseText: phraseToText(phrase), phraseError: "", saveMessage: "" });
  update();
}

// Applies the phrase text as it is typed; text that is not a phrase yet is
// kept as typed and the last good phrase stays on stage.
function readPhraseText() {
  const text = phraseTextEl.value;
  state.phraseText = text;
  state.saveMessage = "";
  try {
    const phrase = parsePhrase(text);
    const camera = phrase.camera;
    const cameraChanged = typeof camera === "number" && camera !== state.phrase?.camera;
    usePhrase(phrase);
    Object.assign(state, {
      phraseError: "",
      pin: null,
      time: Math.min(state.time, timeline.duration),
      camera: cameraChanged ? clampCamera(camera) : state.camera,
    });
  } catch (error) {
    state.phraseError = String(error?.message || error);
  }
  update();
}

function say(message, tone = "ok") {
  Object.assign(state, { saveMessage: message, saveTone: tone });
  update();
}

// What a scene's texts are called when one is too long.
const TEXT_NAMES = { name: "name", source: "source", event: "event", reference: "reference link", note: "note" };

// The first of the scene's texts, or a step's label, that is longer than it may be: the field to
// take the cursor to (and the step to show, for a label), and what to say.
function tooLong(phrase) {
  for (const key of TEXT_KEYS) {
    const length = metaText(phrase, key).length;
    if (length > TEXT_LIMITS[key]) {
      return { field: metaInputs[key], message: `The ${TEXT_NAMES[key]} can be up to ${TEXT_LIMITS[key]} characters, and this one has ${length}.` };
    }
  }
  const at = phrase.steps.findIndex((step) => isPlainObject(step) && typeof step.label === "string" && step.label.length > TEXT_LIMITS.label);
  if (at < 0) return null;
  return { step: at, field: stepNameEl, message: `The label of step ${at + 1} can be up to ${TEXT_LIMITS.label} characters, and this one has ${phrase.steps[at].label.length}.` };
}

// What the page says when the saved scenes could not be changed.
const STORE_ERRORS = {
  storage: "This browser would not keep the scene, so it was not saved.",
  newer: "The scenes on this device were saved by a newer version of this page, so this one leaves them alone. Reload the page to update it.",
};

// Keeps the Creator's scene in the practice library: as the scene it came from,
// or, with `asCopy`, as a new one.
function save(asCopy) {
  if (state.phraseError) return say("Fix the phrase data first: it is not applied yet.", "error");
  const phrase = clone(state.phrase);
  for (const key of TEXT_KEYS) {
    const text = metaText(phrase, key).trim();
    if (text) phrase[key] = text;
    else delete phrase[key];
  }
  if (!phrase.name) {
    metaInputs.name.focus();
    return say("Give the scene a name first.", "error");
  }
  const long = tooLong(phrase);
  if (long) {
    // A step's label is shown with its step.
    if (long.step !== undefined) jumpTo(long.step);
    long.field.focus();
    return say(long.message, "error");
  }
  if (phrase.reference && !referenceUrl(phrase.reference)) {
    metaInputs.reference.focus();
    return say("The reference link has to be a web address, starting with http:// or https://.", "error");
  }
  phrase.camera = state.camera;

  // The scene this one came from may have been changed, or deleted, in another
  // tab since it was opened. Saving over it would lose that work, so this is
  // kept as a new scene beside it.
  let target = asCopy ? null : state.editing;
  let news = state.section === "live" ? "Saved to the practice library on this device." : `Saved to the practice library of ${TAB_NAMES.live} on this device.`;
  if (target !== null) {
    const stored = readSaved(getStorage()).find((scene) => scene.id === target);
    if (!stored) {
      target = null;
      news = "The saved scene was deleted in another tab, so this is saved as a new scene.";
    } else if (phraseToText(stored.phrase) !== state.baseline) {
      target = null;
      news = "The saved scene was changed in another tab, so this is saved as a new scene beside it, and theirs is kept.";
    }
  }
  const result = saveScene(getStorage(), phrase, target);
  if (result.error) return say(STORE_ERRORS[result.error], "error");
  setSaved(result.scenes);
  usePhrase(phrase);
  const text = phraseToText(phrase);
  Object.assign(state, { editing: result.id, baseline: text, baselineCamera: state.camera, phraseText: text });
  askToKeep();
  return say(news);
}

function editSelectedScene() {
  const scene = scenes.find((candidate) => candidate.key === state.scene);
  if (scene && confirmReplace()) openInCreator(clone(scene.phrase), scene.builtin ? null : scene.id);
}

function deleteSelectedScene() {
  const scene = scenes.find((candidate) => candidate.key === state.scene);
  if (!scene || scene.builtin || !window.confirm(`Delete "${sceneName(scene.phrase)}" from this device?`)) return;
  const result = deleteScene(getStorage(), scene.id);
  if (result.error) return announce(result.error === "newer" ? STORE_ERRORS.newer : "This browser would not keep the change, so the scene was not deleted.");
  setSaved(result.scenes);
  // The person's note on it goes with it.
  forgetNote(getStorage(), sceneNoteKey(scene.key));
  delete practice.notes[sceneNoteKey(scene.key)];
  // The Creator's copy of it is no longer the saved scene.
  if (state.editing === scene.id) state.editing = null;
  showScene(PRESETS[0].id);
  announce(`Deleted ${sceneName(scene.phrase)}.`);
}

// ---------- Backing up what is kept on this device, and restoring it ----------

// Asks the browser to keep what the page stores, rather than clear it when it is short of room or the page goes unvisited.
// Asked when the person keeps something, once a visit; the browser decides, and may ask them.
let keepAsked = false;
function askToKeep() {
  if (keepAsked) return;
  keepAsked = true;
  navigator.storage?.persist?.().catch(() => {});
}

function backupSay(message, tone = "") {
  Object.assign(state, { backupMessage: message, backupTone: tone });
  update();
}

// "3 scenes, your versions of Guard (tierce) and Parry 3, ticks on 5 postures, and 4 notes".
function whatIsIn(sceneCount, postures, tickedCount, noteCount) {
  const parts = [];
  if (sceneCount) parts.push(sceneCount === 1 ? "1 scene" : `${sceneCount} scenes`);
  if (postures.length) parts.push(`your ${postures.length === 1 ? "version" : "versions"} of ${andList.format(postures.map(postureName))}`);
  if (tickedCount) parts.push(tickedCount === 1 ? "ticks on 1 posture" : `ticks on ${tickedCount} postures`);
  if (noteCount) parts.push(noteCount === 1 ? "1 note" : `${noteCount} notes`);
  return andList.format(parts);
}

// What the notes under `keys` are on, for a sentence: "Guard (tierce) and "First drill"", or how many when they are many.
function notedThings(keys) {
  if (keys.length > 4) return `${keys.length} postures and scenes`;
  const posture = postureNoteKey("");
  const names = keys.map((key) => {
    if (key.startsWith(posture)) return postureName(key.slice(posture.length));
    const scene = scenes.find((one) => sceneNoteKey(one.key) === key);
    return scene ? `"${sceneName(scene.phrase)}"` : "a scene this page no longer has";
  });
  return andList.format(names);
}

const BACKUP_ERRORS = {
  empty: "Nothing is kept on this device yet: no saved scenes, no versions of the postures, no ticks and no notes, so there is nothing to back up.",
  newer: "What is kept on this device was saved by a newer version of this page, which this one cannot read whole, so it does not back it up. Reload the page to update it.",
};
const RESTORE_ERRORS = {
  file: "That file is not a backup of this page, so nothing was restored.",
  newer: "That backup was made by a newer version of this page, so this one does not restore it. Reload the page to update it.",
  storage: "This browser would not keep the scenes, so nothing was restored.",
  read: "This browser could not read that file, so nothing was restored.",
};
// What the page says when the backup's versions of the postures could not be kept: they hold until the page is left.
const RESTORED_VERSION_ERRORS = {
  storage: "This browser would not keep the versions of the postures, so they last only until you leave the page.",
  newer: "The versions of the postures on this device were saved by a newer version of this page, so this one leaves them alone, and the backup's last only until you leave the page. Reload the page to update it.",
};

// And when the backup's ticks and notes could not be: they are not taken, and are still in the file.
const RESTORED_PRACTICE_ERRORS = {
  storage: "This browser would not keep the ticks and the notes, so they were not restored.",
  newer: "The ticks and the notes on this device were kept by a newer version of this page, so this one leaves them alone, and the backup's were not restored. Reload the page to update it.",
};

// Offers everything that is kept on this device as one file to download.
function backUp() {
  const backup = makeBackup(getStorage());
  if (backup.error) return backupSay(BACKUP_ERRORS[backup.error], backup.error === "empty" ? "warn" : "error");
  const name = backupName(new Date());
  const url = URL.createObjectURL(new Blob([backup.text], { type: "application/json" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  // Taken back once the browser has had time to start the download.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  askToKeep();
  backupSay(`Backed up ${whatIsIn(backup.scenes.length, Object.keys(backup.postures), Object.keys(backup.ticks).length, Object.keys(backup.notes).length)} to ${name}. Keep it somewhere safe: Restore from a file brings it back, here or in another browser.`);
}

// Adds what a backup file holds to what is kept here. Scenes that are here already are not added twice, and nothing here
// is taken away. A posture with a version here and another in the backup keeps the one here unless the person says to
// take the backup's, and what has a note here and another in the backup keeps both if they say so, or else the one here.
async function restoreFrom(file) {
  if (file.size > MAX_BACKUP) return backupSay(RESTORE_ERRORS.file, "error");
  let text;
  try {
    text = await file.text();
  } catch {
    return backupSay(RESTORE_ERRORS.read, "error");
  }
  const backup = readBackup(text);
  if (backup.error) return backupSay(RESTORE_ERRORS[backup.error], "error");
  const differ = differingVersions(versionsInUse(), backup.postures);
  const replace =
    differ.length > 0 &&
    window.confirm(`Your ${differ.length === 1 ? "version" : "versions"} of ${andList.format(differ.map(postureName))} on this device ${differ.length === 1 ? "is" : "are"} not the one in the backup. Replace ${differ.length === 1 ? "it" : "them"} with the backup's? Cancel keeps yours.`);
  const result = restoreScenes(getStorage(), backup.scenes);
  if (result.error) return backupSay(result.error === "newer" ? STORE_ERRORS.newer : RESTORE_ERRORS.storage, "error");
  setSaved(result.scenes);
  const { versions, took } = mergeVersions(versionsInUse(), backup.postures, replace);
  let versionError = null;
  if (took.length > 0) {
    useVersions(versions);
    versionError = saveVersions(getStorage(), versionsInUse()).error ?? null;
    usePhrase(state.phrase);
  }
  const made = backup.made ? ` of ${new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(backup.made)}` : "";
  const notes = notesHere(backup.notes, result.ids);
  const others = differingNotes(getStorage(), notes);
  const both =
    others.length > 0 &&
    window.confirm(`Your ${others.length === 1 ? "note" : "notes"} on ${notedThings(others)} on this device ${others.length === 1 ? "is" : "are"} not the ${others.length === 1 ? "one" : "ones"} in the backup. Add the backup's below yours? Cancel keeps only yours.`);
  const { ticked = [], noted = [], room = [], error: practiceError = null } = restorePractice(getStorage(), { ticks: backup.ticks, notes }, both ? `From the backup${made}:` : null);
  if (ticked.length || noted.length) {
    practice = readPractice(getStorage());
    noteShown = null;
  }
  askToKeep();
  const said = [];
  if (result.added || took.length || ticked.length || noted.length) {
    said.push(`Restored ${whatIsIn(result.added, took, ticked.length, noted.length)} from the backup${made}.`);
    if (result.already) said.push(`${result.already === 1 ? "1 of its scenes was" : `${result.already} of its scenes were`} here already.`);
    // Saved scenes are listed in one section's practice library.
    if (result.added && state.section !== "live") said.push(`Saved scenes are in the practice library of ${TAB_NAMES.live}.`);
  } else said.push(differ.length || others.length || practiceError ? `Nothing new was restored from the backup${made}.` : `Everything in the backup${made} is here already.`);
  if (differ.length && !replace) said.push(`Your own ${differ.length === 1 ? "version" : "versions"} of ${andList.format(differ.map(postureName))} ${differ.length === 1 ? "is" : "are"} kept.`);
  if (others.length && !both) said.push(`Your own ${others.length === 1 ? "note" : "notes"} on ${notedThings(others)} ${others.length === 1 ? "is" : "are"} kept.`);
  if (room.length) said.push(`There is no room for both notes on ${notedThings(room)}, so only yours ${room.length === 1 ? "is" : "are"} kept, and the backup's ${room.length === 1 ? "is" : "are"} still in the file.`);
  if (backup.left) said.push(`${backup.left === 1 ? "1 scene in it" : `${backup.left} scenes in it`} could not be read and ${backup.left === 1 ? "was" : "were"} left out.`);
  if (versionError) said.push(RESTORED_VERSION_ERRORS[versionError]);
  if (practiceError) said.push(RESTORED_PRACTICE_ERRORS[practiceError]);
  backupSay(said.join(" "), versionError || practiceError || room.length ? "warn" : "");
}

// ---------- The person's versions of the postures ----------

// What the page says when a version could not be kept.
const POSTURE_ERRORS = {
  storage: "This browser would not keep your version, so it lasts only until you leave the page.",
  newer: "The versions on this device were saved by a newer version of this page, so this one leaves them alone. Yours lasts only until you leave the page. Reload the page to update it.",
};

function postureName(name) {
  return POSE_NAMES[name] || name;
}

// Names in a sentence: "Guard (tierce) and Parry 3".
const andList = new Intl.ListFormat("en", { type: "conjunction" });

// The posture on show among the base postures, by the name of its pose.
function currentPosture() {
  return sectionBases[state.section][currentIndex()].pose;
}

// Puts `versions` in force and keeps them on this device, then works every pose out again with them: the postures, the
// scene on show and the Creator's scene all use the postures by name. A version the browser would not keep still holds
// until the page is left.
function changeVersions(versions, said) {
  useVersions(versions);
  const result = saveVersions(getStorage(), versionsInUse());
  Object.assign(state, result.error ? { postureMessage: POSTURE_ERRORS[result.error], postureTone: "error" } : { postureMessage: said, postureTone: "" });
  usePhrase(state.phrase);
  update();
}

function moveJointOfPosture(key, value) {
  const next = moveJoint(versionsInUse(), currentPosture(), key, value);
  if (next) changeVersions(next, "Saved on this device.");
}

// Several joints of the posture at once, as a drag of one of its parts moves them: one version, kept once.
function moveJointsOfPosture(joints) {
  let next = versionsInUse();
  for (const [key, value] of joints) next = moveJoint(next, currentPosture(), key, value) ?? next;
  changeVersions(next, "Saved on this device.");
}

function putJointOfPostureBack(key) {
  changeVersions(putJointBack(versionsInUse(), currentPosture(), key), "Saved on this device.");
}

// All of the posture's changes at once, which asks first: they may be a lot of careful work.
function putPostureBackToBuiltIn() {
  const name = currentPosture();
  if (!hasVersion(name) || !window.confirm(`Put the built-in numbers back on ${postureName(name)}? Your changes to it are lost.`)) return;
  changeVersions(putPostureBack(versionsInUse(), name), "Back to the built-in numbers.");
}

// Copies the numbers of every posture the person has made a version of, to send on. A browser that will not copy
// leaves them selected in their box, to be copied by hand.
async function copyNumbers() {
  const have = versionedPostures();
  if (have.length === 0) return;
  let copied = true;
  try {
    await navigator.clipboard.writeText(numbersText(versionsInUse()));
  } catch {
    copied = false;
  }
  if (!copied) {
    postureDetailsEl.open = true;
    postureNumbersEl.focus();
    postureNumbersEl.select();
  }
  const which = `${have.length === 1 ? "one posture" : `${have.length} postures`}: ${andList.format(have.map(postureName))}`;
  Object.assign(state, copied ? { postureMessage: `Copied the numbers of ${which}.`, postureTone: "" } : { postureMessage: "This browser would not copy them, so they are selected below: copy them yourself.", postureTone: "warn" });
  update();
}

// Opens the numbers of the posture on show to change, or closes them.
function openPosture(open) {
  Object.assign(state, { editPosture: open, postureMessage: "" });
  // The button that was pressed is where the person is, so it keeps the focus when the panel it belongs to goes.
  if (!open) postureEditButton.focus();
  update();
  if (open) postureControls[0].input.focus();
  announce(open ? `Editing the numbers of ${postureName(currentPosture())}.` : "Done editing.");
}

// Opens the posture on show in the Creator as a scene of its own, a copy to correct by dragging its parts, from the side and
// from above, which is looked at from the side of the piste the postures were looked at from, at the angle the person had
// turned the camera to.
function editPostureInCreator() {
  if (!confirmReplace()) return;
  openInCreator(postureScene(currentPosture(), sceneCamera(state.camera)), null);
}

// ---------- Clock ----------

let frame = 0;
let lastTick = null;

// ---------- The 3D figures ----------

// The fencers are 3D figures, which load as the page opens: the drawing code, then
// the bodies. The stage waits a moment for them; if they take longer, or this
// browser cannot draw them, it shows the fencers as stick figures meanwhile.
let stage3d = null;
let waitFor3d = 0;
const WAIT_FOR_3D_MS = 1500;

// Whether this browser can draw them, before anything is fetched for them: they
// need WebGL 2, and a way to uncompress the bodies.
function canDraw3d() {
  if (typeof DecompressionStream !== "function") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

// Says under the stage why the fencers are stick figures.
function noteStickFigures(why) {
  setText(stageNoteEl, `The fencers are drawn as stick figures, as ${why}.`);
  stageNoteEl.classList.remove("hidden");
}

function start3d() {
  waitFor3d = performance.now() + WAIT_FOR_3D_MS;
  setTimeout(update, WAIT_FOR_3D_MS);
  Promise.resolve()
    .then(() => {
      if (!canDraw3d()) throw Object.assign(new Error("no WebGL 2"), { why: "this browser cannot draw them in 3D, having no WebGL 2" });
      return import("./stage3d.js");
    })
    .then(({ createStage3d }) => createStage3d(canvas3dEl))
    .then((stage) => {
      stage3d = stage;
      timeline = withArms(timeline);
    })
    .catch((error) => noteStickFigures(error.why ?? `their 3D figures could not be loaded (${error.message})`))
    .finally(() => {
      waitFor3d = 0;
      update();
    });
}

// Whether the stage shows the 3D figures now. A browser can take the drawing
// away, as when a graphics card is reset, and then the stick figures stand in.
function showing3d() {
  if (stage3d?.lost) {
    stage3d = null;
    noteStickFigures("the browser took the 3D figures' drawing away");
  }
  return Boolean(stage3d);
}

function update() {
  render();
  if (state.playing && !frame) {
    lastTick = null;
    frame = requestAnimationFrame(tick);
  }
}

// How the scene on stage is slowed below full speed: a readable one from the library, until its steps' titles can be read;
// any other, and every scene in the Creator, where times are being set, not at all.
let paced = { timeline: null, pace: [] };
function paceNow() {
  if (state.speed >= 1 || state.mode !== "library" || !scenes.find(({ key }) => key === state.scene)?.readable) return [];
  if (paced.timeline !== timeline) paced = { timeline, pace: readingPace(timeline) };
  return paced.pace;
}

function tick(now) {
  frame = 0;
  if (!state.playing) return;
  if (lastTick !== null) {
    const time = playOn(paceNow(), state.time, Math.min(MAX_FRAME_MS, now - lastTick) * state.speed);
    if (time < timeline.duration) {
      state.time = time;
    } else if (state.loop) {
      state.time = time % timeline.duration;
    } else {
      state.time = timeline.duration;
      state.playing = false;
    }
  }
  lastTick = now;
  render();
  if (state.playing) frame = requestAnimationFrame(tick);
}

// ---------- Building the page ----------

function svgPath(parent, className) {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("class", className);
  parent.append(path);
  return path;
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createFencer(id) {
  const ghosts = document.getElementById(`ghosts-${id}`);
  const ghostBodies = {};
  const ghostBlades = {};
  // Oldest first, so the newest ghost is drawn on top.
  for (const k of [...GHOSTS].reverse()) ghostBodies[k] = svgPath(ghosts, `ghost ghost--${k}`);
  for (const k of [...GHOSTS].reverse()) ghostBlades[k] = svgPath(ghosts, `ghost-blade ghost-blade--${k}`);
  return {
    ground: document.getElementById(`ground-${id}`),
    stick: document.getElementById(`stick-${id}`),
    ghostBodies,
    ghostBlades,
  };
}

const fencers = { A: createFencer("a"), B: createFencer("b") };

// The slider of one joint, with its value and, where there is something to go back to, a Reset of its own. The Creator
// has one for each joint of the step being reshaped, and the postures have one for each joint of a posture being edited,
// so `idPrefix` keeps their ids apart. `change` is told the value the slider is moved to; `putBack` is what Reset does.
function jointControl(joint, parent, { idPrefix, goesBackTo, change, putBack }) {
  const id = `${idPrefix}-${joint.key}`;
  const wrapper = element("div", "joint");
  const row = element("div", "joint__row");
  const label = element("label", "", joint.label);
  label.htmlFor = id;
  const value = element("span", "joint__value");
  const input = element("input");
  input.type = "range";
  input.id = id;
  input.min = String(joint.min);
  input.max = String(joint.max);
  input.step = String(joint.step ?? 1);
  input.addEventListener("input", () => change(Math.round(Number(input.value))));
  // A joint that has been moved can be put back on its own, without touching the others. The position is where the
  // fencer stands, not a joint of the pose, so it has nothing to go back to.
  let reset = null;
  if (joint.key !== "x") {
    reset = element("button", "joint__reset", "Reset");
    reset.type = "button";
    setAttr(reset, "aria-label", `Reset ${joint.label.toLowerCase()} to ${goesBackTo}`);
    reset.addEventListener("click", () => {
      putBack();
      // The button goes away with the change, so the slider it belonged to keeps the focus.
      input.focus();
    });
  }
  row.append(label, value);
  // The position has no Reset, but keeps its place, so that the values line up down the column.
  if (reset) {
    row.append(reset);
  } else {
    const spacer = element("span", "joint__spacer");
    setAttr(spacer, "aria-hidden", "true");
    row.append(spacer);
  }
  wrapper.append(row, input);
  parent.append(wrapper);
  return { joint, input, value, reset };
}

const jointControls = JOINTS.map((joint) =>
  jointControl(joint, jointsEl, {
    idPrefix: "joint",
    goesBackTo: "the pose",
    change: (v) => editCurrent((spec) => setJoint(spec, joint.key, v)),
    putBack: () => editCurrent((spec) => clearJoint(spec, joint.key)),
  }),
);

// The same sliders for the numbers of a posture, in the base postures: every joint but where the fencer stands.
const postureControls = POSTURE_JOINTS.map((joint) =>
  jointControl(joint, postureJointsEl, {
    idPrefix: "posture-joint",
    goesBackTo: "the built-in",
    change: (v) => moveJointOfPosture(joint.key, v),
    putBack: () => putJointOfPostureBack(joint.key),
  }),
);

// ---------- Dragging the parts of a fencer ----------

// There are two views to drag in: the stage, from the side, where a part goes along the piste and up, and the plan, from
// above, where it goes along the piste and toward or away from you. Each has a box that is mirrored, the dots laid over it.
const surfaces = {
  side: { frame: frameEl, dots: handlesEl },
  plan: { frame: planFrameEl, dots: planHandlesEl },
};

// The dot on each part of each fencer in each view that has the part, made once and put where the part is each time the
// stage is drawn. Taking hold of one makes its fencer the one being edited.
const dots = ["A", "B"].flatMap((who) =>
  HANDLES.flatMap((part) =>
    ["side", "plan"]
      .filter((view) => jointsOf(part, view).length > 0)
      .map((view) => {
        const el = element("div", `handle handle--${who.toLowerCase()}${view === "plan" ? " handle--plan" : ""}`);
        setAttr(el, "title", view === "plan" ? `Drag to move ${who}'s ${part.name}, seen from above` : `Drag to move ${who}'s ${part.name}`);
        el.addEventListener("pointerdown", (event) => startDrag(event, who, part, el, view));
        surfaces[view].dots.append(el);
        return { who, part, view, el };
      }),
  ),
);

// The joints a posture has: every one the sliders have but where the fencer stands.
const POSTURE_KEYS = new Set(POSTURE_JOINTS.map(({ key }) => key));
// What each view looks at, as it was last drawn, which is what a point of the page is placed against.
const looking = { side: DEFAULT_FRAME, plan: planFrame([], 180) };
// The drag in progress: the pointer that began it, whose part it is, in which view, the view's box as it was when it took
// hold, and how far the pointer was from the part then, so that the part does not jump to the pointer.
let drag = null;
// The recording in progress: how many milestones it has made, and the last of them, as the step it made, when the drag that
// made it last changed anything (ms, on the page's clock) and the scene's text as it left it, so that a milestone that follows
// on from it can tell nothing else has been done to the scene since.
let recording = { count: 0, last: null };
let wasRecording = false;

// Whether the dots are on the stage: in the Creator, while the stage shows a step's own pose, which is what changing it
// changes, and not a moment between two, and no text is waiting to be made a phrase of. A step picked is its own pose; so
// is a moment stopped in a step's hold, which is where pasting a phrase, pausing and moving along the timeline can leave
// the stage. Nothing is dragged while a scene plays.
function handlesShown() {
  // In the base postures the posture on show is always a step's own, and its dots are there while its numbers are open to change.
  if (state.mode === "base") return state.editPosture;
  if (state.mode !== "creator" || !state.handles || state.phraseError !== "" || state.playing) return false;
  if (state.pin !== null) return state.pin < timeline.steps.length;
  const at = poseAt(timeline, state.time);
  const step = timeline.steps[at.index];
  return at.A === step.A && at.B === step.B;
}

// Puts each dot of a view on its part of the fencer, by how far across and down the view it is, as it is drawn. A part that
// is off the view, as most are in the close-up of a hand, has no dot, and in the close-up only the hand of the fencer being
// reshaped is looked at, so only that fencer has dots.
function drawDots(view, now, camera, box) {
  const show = handlesShown();
  surfaces[view].dots.classList.toggle("hidden", !show);
  if (!show) return;
  const editing = editingFencer();
  for (const { who, part, view: dotView, el } of dots) {
    if (dotView !== view) continue;
    const [across, down] = shareOf(placeOf(now[who], who === "A" ? 1 : -1, camera, part, view), box);
    // A scene of one fencer has no dots on the other. The one being dragged stays, whether or not the part has gone beyond what
    // the view holds, which a view that holds still for the drag, as the plan does, lets it do.
    const outside = across < -0.01 || across > 1.01 || down < -0.01 || down > 1.01;
    // A posture has no say in where the fencer stands, so in the postures a part that is moved by it has no dot.
    const placed = state.mode !== "base" || jointsOf(part, view).every((key) => POSTURE_KEYS.has(key));
    const gone = !placed || (who === "B" && timeline.solo) || (view === "side" && state.closeUp && who !== editing) || (outside && drag?.el !== el);
    el.classList.toggle("hidden", gone);
    if (gone) continue;
    el.style.left = `${(across * 100).toFixed(2)}%`;
    el.style.top = `${(down * 100).toFixed(2)}%`;
    el.classList.toggle("is-other", who !== editing);
  }
}

// Which side of the piste the plan looks from: the one the stage looks from, as near as it goes, so that the two have A on
// the same side. Unlike the stage it does not turn with the camera, a plan being easiest to read with the piste across it.
function planCamera() {
  return Math.cos(((state.camera + sideOf()) * Math.PI) / 180) < 0 ? 180 : 0;
}

// What the plan looks at: every pose of the scene in it, so that it keeps one view as the scene is reshaped; and while a
// part is dragged in it, the view it had when the part was taken hold of, so that the part stays under the pointer.
let planned = { timeline: null, camera: null, frame: looking.plan };
function planBox(camera) {
  if (drag?.view === "plan") return drag.frame;
  if (planned.timeline !== timeline || planned.camera !== camera) {
    const fencers = timeline.steps.flatMap((step) => [[step.A, 1], ...(timeline.solo ? [] : [[step.B, -1]])]);
    planned = { timeline, camera, frame: planFrame(fencers, camera) };
  }
  return planned.frame;
}

// The plan, in the Creator: the fencers from above, and the dots.
function drawPlan(now) {
  // In the Creator when it is turned on, in the base postures while the posture's numbers are open to change.
  const show = (state.mode === "creator" && state.plan) || (state.mode === "base" && state.editPosture);
  planEl.classList.toggle("hidden", !show);
  if (!show) return;
  const camera = planCamera();
  const box = planBox(camera);
  looking.plan = box;
  setAttr(planViewEl, "viewBox", box.join(" "));
  setAttr(planFloorEl, "d", planFloorPath(camera));
  for (const [who, dir] of [["A", 1], ["B", -1]]) {
    const figure = planFigure(now[who], dir, camera);
    setAttr(planPaths[who].shoes, "d", figure.shoes);
    setAttr(planPaths[who].body, "d", figure.body);
    setAttr(planPaths[who].blade, "d", figure.blade);
  }
  drawDots("plan", now, camera, box);
}

// Where on a view, in its units, a pointer is. The views are shown in a mirror, which the page's own coordinates know nothing of.
function viewAt(event, view) {
  const el = surfaces[view].frame;
  const mirrored = new DOMMatrixReadOnly(getComputedStyle(el).transform).a < 0;
  return stagePoint([event.clientX, event.clientY], el.getBoundingClientRect(), looking[view], mirrored);
}

// The camera a view is looked at from.
const cameraOf = (view) => (view === "plan" ? planCamera() : viewCamera());

function startDrag(event, who, part, el, view) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (drag) {
    // Another finger is not heard. The same pointer pressing again says the last drag never saw it lifted, so that one is over.
    if (drag.pointer !== event.pointerId) return;
    stopDrag();
  }
  // Not a text selection, and on a touch screen not a scroll.
  event.preventDefault();
  state.fencer = who;
  const pose = timeline.steps[currentIndex()][who];
  const point = placeOf(pose, who === "A" ? 1 : -1, cameraOf(view), part, view);
  const grabbed = viewAt(event, view);
  drag = { pointer: event.pointerId, who, part, el, view, frame: looking[view], offset: [grabbed[0] - point[0], grabbed[1] - point[1]] };
  el.classList.add("is-dragging");
  window.addEventListener("pointermove", dragTo);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  update();
}

// Moves the part toward the pointer: the joints that move it take the values that put it nearest, as the view sees it, and
// only those that change are written to the step.
function dragTo(event) {
  if (!drag || event.pointerId !== drag.pointer) return;
  // A mouse button let go outside the page leaves no word of it.
  if (event.pointerType === "mouse" && event.buttons === 0) return endDrag(event);
  const { who, part, view, offset } = drag;
  const pointer = viewAt(event, view);
  const pose = timeline.steps[currentIndex()][who];
  // Whole numbers, except in the close-up of a hand, where a degree of the arm is a long way on the stage, so tenths.
  const values = solve(pose, who === "A" ? 1 : -1, cameraOf(view), part, [pointer[0] - offset[0], pointer[1] - offset[1]], view === "side" && state.closeUp ? 0.1 : 1, view);
  const changed = Object.entries(values).filter(([key, value]) => value !== pose[key]);
  if (changed.length === 0) return;
  // In the base postures what is changed is the posture itself, as the person's own version of it, as the sliders change it.
  if (state.mode === "base") return moveJointsOfPosture(changed);
  // Recording, the first change a drag makes begins a milestone, which the drag then reshapes.
  if (state.record && drag.milestone === undefined) beginMilestone();
  editCurrent((spec) => {
    const given = resolvePose({ pose: spec.pose });
    for (const [key, value] of changed) {
      // A joint taken back to what the pose gives it is no longer an adjustment.
      if (key !== "x" && value === given[key]) clearJoint(spec, key);
      else setJoint(spec, key, value);
    }
  });
  drag.movedUntil = performance.now();
}

// Begins a milestone: a step after the one the drag began from, as that one stands, named for the part. It is the step on
// show from then on, so the drag reshapes it and the step it began from is left as it was. It follows on from the last
// milestone if it was begun from that one and the scene is as that one left it, with nothing done to it since.
function beginMilestone() {
  const base = currentIndex();
  const added = insertStep(state.phrase, timeline, base);
  if (!added) return;
  const last = recording.last;
  const followsOn = Boolean(last) && last.index === base && last.text === state.phraseText;
  const named = setStepField(added.phrase, added.index, "label", milestoneLabel(drag.who, drag.part.name)) ?? added.phrase;
  Object.assign(drag, { milestone: added.index, base, followsOn, movedFrom: performance.now() });
  applyEdit(named, added.index);
}

// Ends the milestone a drag made: the move into it takes as long as the drag did, from its first change to its last, and the
// step it followed on from, if it did, is held for the pause between the two.
function finishMilestone() {
  const { milestone, base, followsOn, movedFrom, movedUntil = movedFrom } = drag;
  if (milestone === undefined) return;
  let phrase = setStepField(state.phrase, milestone, "ms", moveTime(movedUntil - movedFrom)) ?? state.phrase;
  if (followsOn) phrase = setStepField(phrase, base, "hold", pauseTime(movedFrom - recording.last.endedAt)) ?? phrase;
  const count = recording.count + 1;
  applyEdit(phrase, milestone);
  recording = { count, last: { index: milestone, endedAt: movedUntil, text: state.phraseText } };
  announce(`Milestone ${count}: step ${milestone + 1} of ${timeline.steps.length}`);
}

function stopDrag() {
  finishMilestone();
  drag.el.classList.remove("is-dragging");
  drag = null;
  window.removeEventListener("pointermove", dragTo);
  window.removeEventListener("pointerup", endDrag);
  window.removeEventListener("pointercancel", endDrag);
  // A close-up held still for the drag goes back to following the hand.
  update();
}

function endDrag(event) {
  if (drag && event.pointerId === drag.pointer) stopDrag();
}

// ---------- Turning the stage (turn.js) ----------

// The angle the camera goes back to: the one the scene or the posture on stage opens with.
function homeCamera() {
  return state.mode === "creator" ? state.baselineCamera : clampCamera(state.phrase?.camera);
}

// Anywhere but on a dot or a note, which are taken by themselves.
makeTurnable(frameEl, {
  camera: () => state.camera,
  turn(angle) {
    state.camera = angle;
    // A scene that plays is drawn at the next frame anyway.
    if (!state.playing) update();
  },
  free: (event) => !drag && !event.target.closest("#handles, #marks"),
});

// The poses, in groups as the sections of the page keep their base postures: each section's postures are its own poses. Those
// that a section shares with another are listed there.
const poseGroups = SECTIONS.filter(({ id }) => !BASE_SECTIONS[id].shares).map(({ id, name }) => ({ name, keys: sectionBases[id].map(({ pose }) => pose) }));
const grouped = new Set(poseGroups.flatMap(({ keys }) => keys));
const loose = Object.keys(POSES).filter((key) => !grouped.has(key));
if (loose.length) poseGroups.push({ name: "Other", keys: loose });
const poseButtons = [];
for (const { name: groupName, keys } of poseGroups) {
  const row = element("div", "poses");
  for (const key of keys) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pose-button";
    const name = document.createElement("span");
    name.textContent = POSE_NAMES[key] || key;
    const code = document.createElement("span");
    code.className = "pose-button__key";
    code.textContent = key;
    button.append(name, code);
    button.addEventListener("click", () => editCurrent((spec) => setPose(spec, key)));
    row.append(button);
    poseButtons.push({ key, button });
  }
  const group = element("div", "list-group");
  group.append(element("h3", "list-group__title", groupName), row);
  posesEl.append(group);
}

// Every control that edits the phrase, which wait while the data has an error.
const editors = [
  ...Object.values(metaInputs),
  metaSoloEl,
  stepNameEl,
  stepHoldEl,
  stepEaseEl,
  stepAddButton,
  resetStepButton,
  ...jointControls.map(({ input }) => input),
  ...jointControls.map(({ reset }) => reset).filter(Boolean),
  ...poseButtons.map(({ button }) => button),
];

// The base postures of the section on show, grouped as the section groups them. The
// buttons are numbered in the order the postures are learned, which is the order of
// the steps; the list is rebuilt when the section changes.
let baseButtons = [];
// Each button says, while it is shown, that the person has made a version of its posture, and has a drawing of it.
let baseMarks = [];
let baseThumbs = [];
let baseListShown = "";

function renderBaseList() {
  if (baseListShown === state.section) return;
  baseListShown = state.section;
  const { groups, intro, note } = BASE_SECTIONS[state.section];
  baseButtons = [];
  baseMarks = [];
  baseThumbs = [];
  thumbsDrawn.base = null;
  baseListEl.replaceChildren(
    ...groups.map((group) => {
      const row = element("div", "base-buttons");
      sectionBases[state.section].forEach((base, i) => {
        if (base.group !== group) return;
        const button = element("button", "base-button");
        button.type = "button";
        const mark = element("span", "base-button__mine hidden", "edited");
        const thumb = createThumb("base-button__thumb");
        const words = element("span", "base-button__text");
        words.append(element("span", "step-button__number", twoDigits(i + 1)), element("span", "base-button__name", POSE_NAMES[base.pose] || base.pose), mark);
        button.append(thumb.svg, words);
        button.addEventListener("click", () => jumpTo(i));
        row.append(button);
        baseButtons[i] = button;
        baseMarks[i] = mark;
        baseThumbs[i] = thumb;
      });
      const list = element("div", "list-group");
      list.append(element("h3", "list-group__title", group), row);
      return list;
    }),
  );
  setText(basesIntroEl, intro);
  setText(basesNoteEl, note ?? "");
  basesNoteEl.classList.toggle("hidden", !note);
}

// What the library says where no scene is saved: in live knowledge what the page's own text says, and in another section, which
// never lists any, where they are.
const NOTHING_SAVED = scenesEmptyEl.textContent;

// The library's list follows the scenes, so it is rebuilt when they change.
let sceneButtons = [];
let listShown = "";

function renderSceneList() {
  sceneButtons = scenesOf(state.section).map((scene) => {
    const button = element("button", "scene-button");
    button.type = "button";
    button.append(element("span", "scene-button__title", sceneName(scene.phrase)));
    const source = sceneText(scene.phrase, "source");
    if (source) button.append(element("span", "scene-button__source", source));
    button.append(element("span", "scene-button__meta", sceneSummary(scene.phrase)));
    const event = sceneText(scene.phrase, "event");
    if (event) button.append(element("span", "scene-button__event", event));
    button.addEventListener("click", () => showScene(scene.key));
    return { key: scene.key, builtin: scene.builtin, group: scene.group, button };
  });
  // Where the scenes come in groups, each group has its heading over its first.
  const builtin = sceneButtons.filter((scene) => scene.builtin);
  scenesBuiltinEl.replaceChildren(
    ...builtin.flatMap(({ group, button }, i) => (group && group !== builtin[i - 1]?.group ? [element("h4", "scene-list__group", group), button] : [button])),
  );
  scenesSavedEl.replaceChildren(...sceneButtons.filter((scene) => !scene.builtin).map((scene) => scene.button));
  scenesEmptyEl.classList.toggle("hidden", sceneButtons.some((scene) => !scene.builtin));
  setText(scenesEmptyEl, state.section === "live" ? NOTHING_SAVED : `The scenes you save are in the practice library of ${TAB_NAMES.live}.`);
  const sources = [...new Set(scenes.map((scene) => sceneText(scene.phrase, "source")).filter(Boolean))].sort();
  sourceListEl.replaceChildren(...sources.map((source) => Object.assign(document.createElement("option"), { value: source })));
}

// The titles of all the steps, unseen under the one on show, which keep its place as tall as the tallest of them needs.
let roomFor = null;
function renderLabelRoom() {
  if (roomFor === timeline) return;
  roomFor = timeline;
  stepLabelRoomEl.replaceChildren(...[...new Set(timeline.steps.map(({ label }) => label))].map((label) => element("span", "", label)));
}

// The step buttons follow the phrase, so they are rebuilt when its steps change. Each has a drawing of the fencers in the
// step, its number, who moves into it, when it is reached, and its label; its words are its number and its label.
let stepButtons = [];
let stepsShown = null;

function renderSteps(index) {
  const labels = JSON.stringify(timeline.steps.map((step) => step.label));
  if (labels !== stepsShown) {
    stepsShown = labels;
    thumbsDrawn.steps = null;
    stepButtons = timeline.steps.map((step, i) => {
      const button = element("button", "step-button");
      button.type = "button";
      const thumb = createThumb("step-button__thumb");
      const top = element("span", "step-button__top");
      const who = element("span", "step-button__who");
      const time = element("span", "step-button__time");
      top.append(element("span", "step-button__number", twoDigits(i + 1)), who, time);
      button.append(thumb.svg, top, element("span", "step-button__label", step.label));
      button.addEventListener("click", () => jumpTo(i));
      return { button, thumb, who, time };
    });
    stepsEl.replaceChildren(...stepButtons.map(({ button }) => button));
  }
  stepButtons.forEach(({ button }, i) => setPressed(button, i === index));
  // The drawings, who moves and when follow the steps' poses and times, and the drawings the camera too.
  // The steps are not on show with the base postures, which have drawings of their own.
  const camera = thumbCamera();
  if (state.mode !== "base" && !sameDrawing(thumbsDrawn.steps, camera)) {
    thumbsDrawn.steps = { timeline, camera };
    const fencers = timeline.solo ? [["A", 1]] : [["A", 1], ["B", -1]];
    const frame = boxRound(timeline.steps.flatMap((step) => fencers.map(([who, dir]) => stickFigure(step[who], dir, camera))), 3 / 2);
    timeline.steps.forEach((step, i) => {
      const { thumb, who, time } = stepButtons[i];
      drawThumb(thumb, step, camera, frame);
      setAttr(who, "data-who", movers(i).join(" "));
      setAttr(time, "data-time", `${seconds(step.holdStart)} s`);
    });
  }
}

// Who moves into step `index`: whoever is in another pose than in the step before. Both are there at the start, and a scene
// of one fencer has only A.
function movers(index) {
  const steps = timeline.steps;
  const fencers = timeline.solo ? ["A"] : ["A", "B"];
  if (index === 0) return fencers;
  return fencers.filter((who) => !samePose(steps[index - 1][who], steps[index][who]));
}

// ---------- The small drawings of the fencers ----------
//
// The steps and the base postures each have a drawing of the fencers as they are in them: the floor, their shadows and their
// stick figures, looked at as the stage looks at them when it is not close up, and shown in a mirror as it is.

// What the drawings of the steps and of the postures were last drawn for: the timeline and the camera.
const thumbsDrawn = { steps: null, base: null };

function sameDrawing(drawn, camera) {
  return drawn !== null && drawn.timeline === timeline && drawn.camera === camera;
}

function thumbCamera() {
  return state.camera + sideOf();
}

// Room round the figures in a drawing, enough for a head, whose path is drawn from its side.
const THUMB_ROOM = 14;

// The box round `sticks`, stick figures as `stickFigure` gives them, and the floor under them, with room round them, made
// `aspect` wide for each high about its middle. A drawing of each step of a scene, or of each posture, in the one box keeps
// them to one scale, so a lunge is as long as it is beside a guard, and the box holds no more than they need, so they are as
// large as the drawing allows.
function boxRound(sticks, aspect) {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, 0];
  for (const { body, blade } of sticks) {
    for (const [, x, y] of `${body}${blade}`.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)) {
      left = Math.min(left, Number(x));
      right = Math.max(right, Number(x));
      top = Math.min(top, Number(y));
      bottom = Math.max(bottom, Number(y));
    }
  }
  if (!Number.isFinite(left)) return DEFAULT_FRAME;
  let [x, y, w, h] = [left - THUMB_ROOM, top - THUMB_ROOM, right - left + 2 * THUMB_ROOM, bottom - top + 2 * THUMB_ROOM];
  if (w / h < aspect) {
    x -= (h * aspect - w) / 2;
    w = h * aspect;
  } else {
    y -= (w / aspect - h) / 2;
    h = w / aspect;
  }
  return [x, y, w, h].map((n) => Math.round(n * 10) / 10);
}

function createThumb(className) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const floor = svgPath(svg, "thumb__floor");
  const fencersOf = (who) => ({ ground: svgPath(svg, "thumb__ground"), figure: svgPath(svg, `thumb__figure thumb__figure--${who.toLowerCase()}`) });
  // B is drawn first, so that A, nearer the camera at the start, is over him.
  const B = fencersOf("B");
  const A = fencersOf("A");
  return { svg, floor, A, B };
}

// Draws `poses`, a step's `{ A, B }`, in `thumb`, from `camera`, in the box `frame`. In a scene of one fencer B is left out.
function drawThumb(thumb, poses, camera, frame) {
  setAttr(thumb.svg, "viewBox", frame.join(" "));
  setAttr(thumb.floor, "d", floorPath(camera));
  for (const [who, dir] of [["A", 1], ["B", -1]]) {
    const gone = who === "B" && timeline.solo;
    const stick = gone ? NO_GHOST : stickFigure(poses[who], dir, camera);
    setAttr(thumb[who].figure, "d", stick.body + stick.blade);
    setAttr(thumb[who].ground, "d", gone ? "" : groundPath(poses[who], dir, camera));
  }
}

// The books of the Book knowledge tab, the oldest first, and the button that sets them side by side.
const bookButtons = BOOK_IDS.map((id) => {
  const { author, title, year } = BOOKS[id];
  const button = element("button", "book-button");
  button.type = "button";
  button.append(element("span", "mono book-button__year", String(year)), element("span", "book-button__author", author), element("span", "book-button__title", title));
  button.addEventListener("click", () => pickBook(id));
  return { id, button };
});
const compareButton = element("button", "book-button book-button--compare", MODE_NAMES.compare);
compareButton.type = "button";
compareButton.addEventListener("click", pickComparison);
bookPickerEl.append(...bookButtons.map(({ button }) => button), compareButton);

for (const button of tabButtons) button.addEventListener("click", () => pickTab(button.dataset.tab));
for (const button of modeButtons) button.addEventListener("click", () => pickMode(button.dataset.mode));
foldButton.addEventListener("click", () => foldMenu(!state.folded));

// The part before and the one after. The heading takes the focus, so that a reader starts at the top of the part.
for (const [button, by] of [[readPrevButton, -1], [readNextButton, 1]]) {
  button.addEventListener("click", () => {
    const parts = partsOf(state.section);
    const part = parts[parts.findIndex(({ id }) => id === state.read) + by];
    if (!part) return;
    turnTo(part.id);
    readTitleEl.focus({ preventScroll: true });
  });
}

// And the topic before and the one after, as the books are compared.
for (const [button, by] of [[comparePrevButton, -1], [compareNextButton, 1]]) {
  button.addEventListener("click", () => {
    const topic = TOPICS[TOPICS.findIndex(({ id }) => id === state.topic) + by];
    if (!topic) return;
    compareOn(topic.id);
    compareTitleEl.focus({ preventScroll: true });
  });
}

prevButton.addEventListener("click", () => stepBy(-1));
nextButton.addEventListener("click", () => stepBy(1));
playButton.addEventListener("click", togglePlay);

for (const button of speedButtons) {
  button.addEventListener("click", () => {
    state.speed = Number(button.dataset.speed);
    update();
  });
}

for (const button of toggleButtons) {
  button.addEventListener("click", () => {
    const key = button.dataset.toggle;
    state[key] = !state[key];
    update();
  });
}

cameraEl.addEventListener("input", () => {
  state.camera = Number(cameraEl.value);
  update();
});

cameraResetEl.addEventListener("click", () => {
  state.camera = homeCamera();
  update();
});

timelineEl.addEventListener("input", () => {
  Object.assign(state, { time: Number(timelineEl.value), playing: false, pin: null });
  update();
});

for (const [fencer, button] of Object.entries(fencerButtons)) {
  button.addEventListener("click", () => {
    state.fencer = fencer;
    update();
  });
}

resetStepButton.addEventListener("click", () => editCurrent(clearAdjustments));
phraseTextEl.addEventListener("input", readPhraseText);

sceneEditButton.addEventListener("click", editSelectedScene);
sceneDeleteButton.addEventListener("click", deleteSelectedScene);

backupSaveButton.addEventListener("click", backUp);
// The file input has no place on the page of its own: the button opens it.
backupRestoreButton.addEventListener("click", () => backupFileEl.click());
backupFileEl.addEventListener("change", () => {
  const [file] = backupFileEl.files;
  // Emptied, so that choosing the same file again restores it again.
  backupFileEl.value = "";
  if (file) restoreFrom(file);
});

postureEditButton.addEventListener("click", () => openPosture(!state.editPosture));
postureCreatorButton.addEventListener("click", editPostureInCreator);
postureDoneButton.addEventListener("click", () => openPosture(false));
postureResetButton.addEventListener("click", putPostureBackToBuiltIn);
postureCopyButton.addEventListener("click", copyNumbers);

checkClearButton.addEventListener("click", clearTheTicks);
notesTextEl.addEventListener("input", keepNote);

for (const key of TEXT_KEYS) {
  metaInputs[key].addEventListener("input", () => editScene(setMeta(state.phrase, key, metaInputs[key].value)));
}
metaSoloEl.addEventListener("change", () => editScene(setSolo(state.phrase, metaSoloEl.checked)));
sceneSaveButton.addEventListener("click", () => save(false));
sceneSaveCopyButton.addEventListener("click", () => save(true));
sceneNewButton.addEventListener("click", () => {
  if (confirmReplace()) openInCreator(newPhrase(), null);
});

stepNameEl.addEventListener("input", () => editStep("label", stepNameEl.value));
stepMsEl.addEventListener("input", () => editStep("ms", stepMsEl.value));
stepHoldEl.addEventListener("input", () => editStep("hold", stepHoldEl.value));
stepEaseEl.addEventListener("change", () => editStep("ease", stepEaseEl.value));
stepAddButton.addEventListener("click", addStep);
stepRemoveButton.addEventListener("click", removeCurrentStep);

// Leaving the page with a scene that is not saved asks first, as replacing it does.
window.addEventListener("beforeunload", (event) => {
  if (!unsaved()) return;
  event.preventDefault();
  event.returnValue = "";
});

// Scenes saved in another tab appear here, and one deleted there leaves. A scene
// on stage that was changed there is loaded again, and the Creator's scene, if it
// was deleted there, is a new scene from here on. The versions of the postures that
// another tab made or took back are drawn here too.
window.addEventListener("storage", (event) => {
  // Ticks and notes made in another tab are shown here, except over a note that is being typed here.
  if (event.key === null || event.key === PRACTICE_KEY) {
    practice = readPractice(getStorage());
    if (document.activeElement !== notesTextEl) noteShown = null;
    if (event.key !== null) return update();
  }
  const postures = event.key === null || event.key === POSTURES_KEY;
  const scenesToo = event.key === null || event.key === STORAGE_KEY;
  if (!postures && !scenesToo) return;
  if (postures) {
    useVersions(readVersions(getStorage()));
    usePhrase(state.phrase);
    // The motions in the chapters are in the postures too.
    if (partShown) leaveChapter();
    if (!scenesToo) return update();
  }
  setSaved(readSaved(getStorage()));
  if (state.editing !== null && !saved.some((scene) => scene.id === state.editing)) {
    state.editing = null;
    state.saveMessage = "The saved scene was deleted in another tab, so saving now keeps this as a new scene.";
    state.saveTone = "";
  }
  const scene = scenes.find((candidate) => candidate.key === state.scene);
  if (state.mode !== "library") update();
  else if (!scene) showScene(PRESETS[0].id);
  else if (phraseToText(scene.phrase) !== state.phraseText) showScene(scene.key);
  else update();
});

// ---------- Drawing ----------

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function setAttr(el, name, value) {
  const text = String(value);
  if (el.getAttribute(name) !== text) el.setAttribute(name, text);
}

function setPressed(el, pressed) {
  setAttr(el, "aria-pressed", pressed ? "true" : "false");
}

function setValue(input, value) {
  const text = String(value);
  if (input.value !== text) input.value = text;
}

// Turns a control off or on. One that has the focus when it goes off hands the
// focus to `fallback` first, or a person on the keyboard is left on nothing.
function setDisabled(el, disabled, fallback) {
  if (el.disabled === disabled) return;
  if (disabled && document.activeElement === el) fallback.focus();
  el.disabled = disabled;
}

function twoDigits(n) {
  return String(n).padStart(2, "0");
}

function seconds(ms) {
  return (ms / 1000).toFixed(2);
}

function polyline(points, count) {
  return count < 2 ? "" : `M${points.slice(0, count).join("L")}`;
}

// The Creator keeps one view as a scene is reshaped; the library looks as close as
// keeps everyone and their whole blades in; the postures, as close as keeps the
// fencer and most of the blade in.
//
// A close-up looks at a sword hand instead, and follows it as it moves: the hand
// of the fencer being reshaped in the Creator, and A's elsewhere. While a part is
// dragged in it the view holds still, so that the part stays under the pointer, and
// goes back to following the hand when the pointer is let go.
//
// The box is worked out once for the camera at 0, and goes round with the camera.
function frameFor(now) {
  // While a part is dragged on the stage the view holds still, so that the part stays under the pointer: the postures' view fits
  // the postures, and a drag that reshapes one would move it, and a close-up follows the hand.
  if (drag?.view === "side") return drag.frame;
  if (state.closeUp) {
    const who = state.mode === "creator" ? editingFencer() : "A";
    return handFrame(now[who], who === "A" ? 1 : -1, viewCamera());
  }
  return frameFrom(wholeFrame(), viewCamera());
}

// The box the stage looks at when it is not close up, with the camera at 0: in the Creator, one that stays the same as the
// scene is reshaped; elsewhere, the one that fits the scene on stage.
function wholeFrame() {
  if (state.mode === "creator") return DEFAULT_FRAME;
  const blade = state.mode === "base" ? BASE_BLADE : undefined;
  if (framed.timeline !== timeline || framed.blade !== blade) framed = { timeline, blade, frame: frameOf(timeline, blade) };
  return framed.frame;
}

// Which side of the piste the camera starts on, as how far round it is before the
// person turns it, which they can do all the way round. Everything is worked out in
// the frame the skeleton has, where the camera at 0 sees A's chest and B's back, and
// the fencers are left-handed. The stage is shown in a mirror (`.stage__frame` in
// styles.css), which makes them right-handed and, seen from 0, puts A on the right.
// The scenes and the Creator start on the other side, 180: the camera faces B, A is
// back on the left with his back and his sword arm toward you, and B's chest is
// toward you. The postures have the one fencer, and start from 0, so that he faces
// left with his chest toward you, as the book's fencer does in its photographs.
const SCENE_SIDE = 180;
const POSTURE_SIDE = 0;
// The camera angle for a scene in the Creator that looks from where the postures' camera, at `postureCamera`, looks from. A
// scene's own is counted from the side the scenes are looked at from.
function sceneCamera(postureCamera) {
  return wrapCamera(postureCamera + POSTURE_SIDE - SCENE_SIDE);
}
function sideOf() {
  return state.mode === "base" ? POSTURE_SIDE : SCENE_SIDE;
}

// Where the camera looks from. The close-up looks from outside the sword arm,
// which is where the old books draw the grip and the hand positions from, whichever
// side the stage is seen from: in the skeleton's frame A's is on the side away from
// 0, so for A it looks from 180, and B's, who is A turned round, is on the side of 0,
// so for B, in the Creator, it looks from there. The camera turns it from there.
function viewCamera() {
  if (!state.closeUp) return state.camera + sideOf();
  const nearSide = state.mode === "creator" && editingFencer() === "B";
  return state.camera + (nearSide ? 0 : 180);
}

function drawStage(now) {
  const camera = viewCamera();
  const view = frameFor(now);
  looking.side = view;
  setAttr(stageEl, "viewBox", view.join(" "));
  // The postures stand still, so they have no motion to show.
  const moving = state.mode !== "base";
  stagePanelEl.classList.toggle("is-solo", timeline.solo);
  setAttr(floorEl, "d", floorPath(camera));
  const in3d = showing3d();
  canvas3dEl.classList.toggle("hidden", !in3d);
  if (in3d) {
    const look = openTab() === "book" ? "book" : "class";
    stage3d.draw({ poses: now, solo: timeline.solo, frame: view, camera, ink: state.ink, look });
    canvas3dEl.dataset.look = look;
    canvas3dEl.dataset.fencers = timeline.solo ? "A" : "A B";
  }
  // Without them, stick figures; as the page opens, the stage waits a moment for them first.
  const sticks = !in3d && performance.now() >= waitFor3d;
  for (const [who, dir] of [["A", 1], ["B", -1]]) {
    const stick = sticks ? stickFigure(now[who], dir, camera) : NO_GHOST;
    setAttr(fencers[who].stick, "d", stick.body + stick.blade);
    setAttr(fencers[who].ground, "d", groundPath(now[who], dir, camera));
  }
  if (state.ink) setAttr(inkEl, "filter", "url(#ink-texture)");
  else inkEl.removeAttribute("filter");

  ghostsEl.classList.toggle("hidden", !state.ghosts || !moving);
  if (state.ghosts && moving) {
    for (const k of GHOSTS) {
      const then = poseAt(timeline, Math.max(0, state.time - k * GHOST_GAP_MS));
      const a = samePose(then.A, now.A) ? NO_GHOST : stickFigure(then.A, 1, camera);
      const b = samePose(then.B, now.B) ? NO_GHOST : stickFigure(then.B, -1, camera);
      setAttr(fencers.A.ghostBodies[k], "d", a.body);
      setAttr(fencers.A.ghostBlades[k], "d", a.blade);
      setAttr(fencers.B.ghostBodies[k], "d", b.body);
      setAttr(fencers.B.ghostBlades[k], "d", b.blade);
    }
  }

  trailsEl.classList.toggle("hidden", !state.trail || !moving);
  if (state.trail && moving) {
    if (!trails || trails.camera !== camera) trails = { camera, ...bladePaths(timeline, camera) };
    let done = 0;
    while (done < trails.times.length && trails.times[done] <= state.time + 0.5) done++;
    setAttr(trailEls.fullA, "d", polyline(trails.a, trails.a.length));
    setAttr(trailEls.fullB, "d", polyline(trails.b, trails.b.length));
    setAttr(trailEls.doneA, "d", polyline(trails.a, done));
    setAttr(trailEls.doneB, "d", polyline(trails.b, done));
  }
  drawDots("side", now, camera, view);
  drawMarks(now, camera, view);
  drawPlan(now);
}

// A link to a reference, which opens in a new tab and tells that page nothing about this one.
function referenceLink(href) {
  const link = element("a", "reference-link", href);
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(element("span", "visually-hidden", " (opens in a new tab)"));
  return link;
}

// A fact's words, or a line saying there are none yet.
function setFact(el, text, none) {
  el.classList.toggle("is-empty", !text);
  setText(el, text || none);
}

// A control that has just been hidden, such as a button that changed the mode,
// cannot keep the focus. The button of what is on show takes it, so a person on
// the keyboard is not sent back to the top of the page: the one that chose the
// practice library or the postures if the section has that choice, or else its tab.
function keepFocus() {
  const focused = document.activeElement;
  // The menu may be folded away as the chapters open from it: the button that brings it back is what is left of it.
  if (workspaceEl.classList.contains("is-folded") && focused?.closest(".workspace__list")) return foldButton.focus();
  if (focused && focused !== document.body && focused.closest(".hidden")) {
    const choice = viewSwitchEl.classList.contains("hidden") ? undefined : [...modeButtons].find((button) => button.dataset.mode === state.mode);
    (choice ?? [...tabButtons].find((button) => button.dataset.tab === openTab()))?.focus();
  }
}

// Which panels and controls the mode shows, and which tab is open. Only a change
// of mode or section, or of the scenes there are, needs it.
let modeShown = null;

function renderMode() {
  const shown = [state.mode, state.section, libraryVersion, state.folded, state.large].join(":");
  if (modeShown === shown) return;
  modeShown = shown;
  for (const { el, modes } of modePanels) el.classList.toggle("hidden", !modes.includes(state.mode));
  // The Creator has nothing to pick from, so its stage and its panels take the whole width.
  workspaceEl.classList.toggle("is-creating", state.mode === "creator");
  // A part of a book takes the stage's room and that of the words beside it, and so do two books side by side.
  const reading = state.mode === "read" || state.mode === "compare";
  workspaceEl.classList.toggle("is-reading", reading);
  // There the menu can be folded away, and the motions shown large.
  workspaceEl.classList.toggle("is-folded", reading && state.folded);
  workspaceEl.classList.toggle("is-large", reading && state.large);
  setText(foldLabelEl, state.folded ? "Show the menu" : "Hide the menu");
  setAttr(foldButton, "title", foldLabelEl.textContent);
  setAttr(skipLinkEl, "href", state.mode === "read" ? "#read-panel" : reading ? "#compare-panel" : "#stage-panel");
  setText(skipLinkEl, reading ? "Skip to the text" : "Skip to the stage");
  // The books are a choice in their tab.
  bookPickerEl.classList.toggle("hidden", openTab() !== "book");
  for (const { id, button } of bookButtons) setPressed(button, state.mode !== "compare" && id === state.section);
  setPressed(compareButton, state.mode === "compare");
  // The library and the postures are a choice only in a section that has both, and the chapters only in one with a book.
  viewSwitchEl.classList.toggle("hidden", state.mode === "creator" || state.mode === "compare" || scenesOf(state.section).length === 0);
  for (const button of modeButtons) if (button.dataset.mode === "read") button.classList.toggle("hidden", partsOf(state.section).length === 0);
  for (const button of tabButtons) setPressed(button, button.dataset.tab === openTab());
  for (const button of modeButtons) setPressed(button, button.dataset.mode === state.mode);
  const unit = state.mode === "base" ? "posture" : "step";
  setAttr(prevButton, "aria-label", `Previous ${unit}`);
  setAttr(nextButton, "aria-label", `Next ${unit}`);
}

let detailShown = null;

function renderLibrary() {
  const list = `${libraryVersion}:${state.section}`;
  if (listShown !== list) {
    listShown = list;
    renderSceneList();
  }
  setText(backupStatusEl, state.backupMessage);
  backupStatusEl.classList.toggle("phrase-status--error", state.backupTone === "error");
  backupStatusEl.classList.toggle("phrase-status--warn", state.backupTone === "warn");
  for (const { key, button } of sceneButtons) setPressed(button, key === state.scene);

  // The facts about the scene change only when the scene or the list does.
  const scene = scenes.find((candidate) => candidate.key === state.scene) ?? scenes[0];
  const shown = `${libraryVersion}:${scene.key}`;
  if (detailShown === shown) return;
  detailShown = shown;
  const { phrase } = scene;
  setText(sceneTitleEl, sceneName(phrase));
  setText(sceneKindEl, scene.builtin ? "Built in" : "Saved on this device");
  setFact(sceneSourceEl, sceneText(phrase, "source"), "Not noted yet");
  setFact(sceneEventEl, sceneText(phrase, "event"), "Not noted yet");
  setFact(sceneNoteEl, sceneText(phrase, "note"), "None");
  const reference = metaText(phrase, "reference").trim();
  const href = referenceUrl(reference);
  sceneReferenceEl.classList.toggle("is-empty", !href);
  if (href) sceneReferenceEl.replaceChildren(referenceLink(href));
  else sceneReferenceEl.replaceChildren(reference ? "Not shown: it is not a web address." : "No link yet");
  setText(sceneEditButton, scene.builtin ? "Edit a copy in the Creator" : "Edit in the Creator");
  sceneDeleteButton.classList.toggle("hidden", scene.builtin);
}

let baseShown = "";

// A picture from the book, with the number and caption it was printed with, and the page.
function figureCard({ n, dir, file, caption, page, width, height, kind }) {
  const card = element("figure", "book-figure");
  const image = element("img", "book-figure__image");
  image.src = `${dir}${file}`;
  image.alt = `${kind} from the book: ${caption}`;
  image.width = width;
  image.height = height;
  image.decoding = "async";
  card.append(image, element("figcaption", "book-figure__caption", `Fig. ${n}. ${caption} Book p. ${page}.`));
  return card;
}

// Said under the photographs of a pair exercise: who is who in them, as they do not all stand as the stage has them.
// Under those of a movement of one fencer it is said which moment of it they are (`movementNote` in books.js).
const EXERCISE_FIGURE_NOTE = "As printed in the book. The master, who gives the invitation, wears the mask, and is B on the stage, on the right. In some of the photographs the master is on the left.";

// The book's photographs of what is on stage, a posture, a movement or an exercise, beside it, and one line under them all about how they
// differ from the stage. A posture of the book's that it has no photograph of says so.
let figuresShown = "";

function renderFigures(index) {
  const bases = state.mode === "base" ? sectionBases[state.section] : [];
  const base = bases[index];
  const figures = (base ? base.figures : state.mode === "library" ? BOOKS[state.section]?.sceneFigures[state.scene] : null) ?? [];
  figuresPanelEl.classList.toggle("hidden", figures.length === 0 && !bases.some((other) => other.figures?.length));
  const shown = `${state.section}:${state.mode}:${base ? base.pose : state.scene}`;
  if (figuresShown === shown) return;
  figuresShown = shown;
  const note = figures.length ? element("p", "book-figures__note", base ? BASE_SECTIONS[state.section].figureNote ?? FIGURE_NOTE : timeline.solo ? BOOKS[state.section].movementNote : EXERCISE_FIGURE_NOTE) : element("p", "panel__intro", "The book has no photograph of this posture.");
  baseFiguresEl.replaceChildren(...figures.map(figureCard), note);
}

// ---------- The chapters ----------
//
// The book, one part at a time: what it says (book.js says what a part is made of), with what of it can be seen in motion
// (motion.js) and its pictures beside the words.

// The parts of the open section's book, a button each under its chapter.
let chapterButtons = [];
let chaptersShown = "";
// The part that is open, or the topic the books are compared on.
let partShown = "";

// A button in a list of parts: its number in the book, if it has one, and its title.
function partButton(part, open) {
  const button = element("button", "chapter-button");
  button.type = "button";
  button.append(element("span", "chapter-button__number", sectionNumber(part)), element("span", "chapter-button__title", part.title));
  button.addEventListener("click", open);
  return button;
}

function renderChapterList() {
  if (chaptersShown === state.section) return;
  chaptersShown = state.section;
  chapterButtons = [];
  setText(chaptersIntroEl, BOOKS[state.section].intro);
  chapterListEl.replaceChildren(
    ...BOOKS[state.section].chapters.map(({ title, sections }) => {
      const row = element("div", "base-buttons");
      for (const part of sections) {
        const button = partButton(part, () => turnTo(part.id));
        row.append(button);
        chapterButtons.push({ id: part.id, button });
      }
      const list = element("div", "list-group");
      list.append(element("h3", "list-group__title", title), row);
      return list;
    }),
  );
}

// A table of the book's. The first cell of each row is its name. One too wide for a phone scrolls sideways.
function bookTable({ head, rows }) {
  const table = element("table", "book-table");
  const top = element("tr");
  for (const cell of head) {
    const th = element("th", "", cell);
    th.scope = "col";
    top.append(th);
  }
  const thead = element("thead");
  thead.append(top);
  const tbody = element("tbody");
  for (const [name, ...cells] of rows) {
    const tr = element("tr");
    const th = element("th", "", name);
    th.scope = "row";
    tr.append(th, ...cells.map((cell) => element("td", "", cell)));
    tbody.append(tr);
  }
  table.append(thead, tbody);
  const box = element("div", "book-table__box");
  if (head.length > 3) {
    box.tabIndex = 0;
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", `Table: ${head.join(", ")}`);
  }
  box.append(table);
  return box;
}

function bookBlock(block) {
  if (typeof block === "string") return element("p", "reading__text", block);
  if (block.title) return element("h3", "reading__subtitle", block.title);
  if (block.table) return bookTable(block.table);
  if (block.note) {
    const note = element("p", "reading__note");
    note.append(element("strong", "", "Note. "), block.note);
    return note;
  }
  if (block.commands) {
    const list = element("ul", "commands");
    list.setAttribute("aria-label", "Commands");
    list.append(...block.commands.map((command) => element("li", "command", `“${command}”`)));
    return list;
  }
  if (block.steps) {
    const list = element("ol", "reading__steps");
    list.append(...block.steps.map((step) => element("li", "", step)));
    return list;
  }
  const list = element("dl", "reading__list");
  for (const [what, how] of block.list) list.append(element("dt", "", what), element("dd", "", how));
  return list;
}

// The motions of the part that is open.
let motions = [];
const motionSettings = {
  get speed() {
    return state.speed;
  },
  set speed(speed) {
    state.speed = speed;
  },
  get trail() {
    return state.trail;
  },
  get ink() {
    return state.ink;
  },
  get large() {
    return state.large;
  },
  set large(large) {
    state.large = large;
    keepLayout(getStorage(), state);
    renderMode();
  },
};

// The 3D figures for a motion: drawn where the stage's are, which is not on show meanwhile, and copied to its own canvas.
function drawMotionFencers(canvas, view) {
  if (!showing3d()) return performance.now() < waitFor3d ? "waiting" : "none";
  const [width, height] = [canvas.parentElement.clientWidth, canvas.parentElement.clientHeight];
  if (!width || !height) return "waiting";
  stage3d.draw({ ...view, look: "book", size: [width, height] });
  if (canvas.width !== canvas3dEl.width || canvas.height !== canvas3dEl.height) Object.assign(canvas, { width: canvas3dEl.width, height: canvas3dEl.height });
  const page = canvas.getContext("2d");
  page.clearRect(0, 0, canvas.width, canvas.height);
  page.drawImage(canvas3dEl, 0, 0);
  return "drawn";
}

// What a motion shows, looked at as it is on the stage: a posture, by itself, or a scene of the practice library.
// `part` is [first, last], the steps of a scene to show, if not all of it.
// `book` is the book it is seen in.
function motionChoice({ pose, scene, name, part }, book) {
  if (pose) {
    const title = POSE_NAMES[pose];
    return { name: name ?? title, title, phrase: postureScene(pose, BOOK_CAMERA), side: POSTURE_SIDE, blade: BASE_BLADE, target: { book, pose } };
  }
  const { phrase, readable } = scenes.find(({ key }) => key === scene);
  const shown = part ? { ...phrase, steps: phrase.steps.slice(part[0], part[1] + 1) } : phrase;
  return { name, title: sceneName(phrase), phrase: shown, readable, side: SCENE_SIDE, target: { scene, part } };
}

function createBookMotion(targets, book) {
  const motion = createMotion(targets.map((target) => motionChoice(target, book)), {
    settings: motionSettings,
    drawFencers: drawMotionFencers,
    withArms,
    open: openFromBook,
    changed: () => motions.forEach((other) => other.draw()),
  });
  motions.push(motion);
  return motion.el;
}

// A part's words in passages, each with what stands beside it: a motion, or the part's pictures, which go with its motion if
// it has one and with its first passage if not. On a narrow page they come among the words: a motion straight after the
// heading or the first lines of its passage, but after them all where pictures come with it.
function bookPassages(part) {
  const passages = [];
  for (const block of part.body) {
    if (block.motions) passages.push({ motions: block.motions, blocks: [] });
    else if (passages.length) passages.at(-1).blocks.push(block);
    else passages.push({ blocks: [block] });
  }
  const pictured = part.figures && (passages.find((passage) => passage.motions) ?? passages[0]);
  return passages.map((passage) => {
    const el = element("div", "passage");
    const blocks = passage.blocks.map(bookBlock);
    el.append(...blocks);
    // On a wide page each block has a row, and what stands beside them has them all (`.passage` in styles.css).
    el.style.setProperty("--blocks", blocks.length);
    if (!passage.motions && passage !== pictured) return el;
    const side = element("div", "passage__side");
    if (passage.motions) {
      el.classList.add("passage--moves");
      side.append(createBookMotion(passage.motions, state.section));
    }
    if (passage === pictured) {
      side.append(readFiguresEl);
      el.append(side);
    } else {
      side.classList.add("passage__side--follows");
      blocks[0].after(side);
    }
    return el;
  });
}

// The motions stop and go as the chapters, or the comparison, leave the stage's place.
function leaveChapter() {
  for (const motion of motions) motion.stop();
  motions = [];
  partShown = "";
}

function renderChapter() {
  renderChapterList();
  const parts = partsOf(state.section);
  const index = Math.max(0, parts.findIndex(({ id }) => id === state.read));
  const part = parts[index];
  for (const { id, button } of chapterButtons) setPressed(button, id === part.id);
  // As when the 3D figures have loaded. Two books may have a part of the same id.
  const shown = `${state.section}:${part.id}`;
  if (partShown === shown) return motions.forEach((motion) => motion.draw());
  leaveChapter();
  partShown = shown;
  setText(readPlaceEl, sectionPlace(part));
  setText(readTitleEl, part.title);
  setText(readHungarianEl, part.hungarian);
  const figures = part.figures ?? [];
  readFiguresEl.replaceChildren(...figures.map(figureCard));
  readFiguresEl.classList.toggle("hidden", figures.length === 0);
  // More than a few pictures stand two by two.
  readFiguresEl.classList.toggle("book-figures--many", figures.length > 3);
  const passages = bookPassages(part);
  readBodyEl.replaceChildren(...passages, ...(figures.length ? [] : [readFiguresEl]));
  readBodyEl.classList.toggle("reading--beside", figures.length > 0 || motions.length > 0);
  // They are drawn at the size they have, now that they are on the page.
  for (const motion of motions) motion.draw();
  renderMotionVersions(readVersionsNoteEl);
  renderTurn(readPrevButton, parts[index - 1], readNextButton, parts[index + 1]);
}

// Whether any motion may be drawn in the person's own version of a posture, said under them.
function renderMotionVersions(noteEl) {
  const have = motions.length ? versionedPostures() : [];
  noteEl.classList.toggle("hidden", have.length === 0);
  if (have.length) setText(noteEl, versionsNote(have));
}

// The buttons to what comes before and after, which are not there at the two ends.
function renderTurn(prevEl, before, nextEl, after) {
  prevEl.classList.toggle("hidden", !before);
  nextEl.classList.toggle("hidden", !after);
  setText(prevEl, before ? `Previous: ${before.title}` : "");
  setText(nextEl, after ? `Next: ${after.title}` : "");
}

// ---------- Two books side by side ----------
//
// One topic at a time (compare.js): what changed in a few words, what each book teaches of it, in motion and in its pictures,
// and the points one by one, each the same in both books or changed.

let topicButtons = [];

function renderTopicList() {
  if (topicButtons.length) return;
  topicListEl.replaceChildren(
    ...COMPARISONS.map(({ title, topics }) => {
      const row = element("div", "base-buttons");
      for (const topic of topics) {
        const button = element("button", "chapter-button chapter-button--plain");
        button.type = "button";
        button.append(element("span", "chapter-button__title", topic.title));
        button.addEventListener("click", () => compareOn(topic.id));
        row.append(button);
        topicButtons.push({ id: topic.id, button });
      }
      const list = element("div", "list-group");
      list.append(element("h3", "list-group__title", title), row);
      return list;
    }),
  );
}

// What one book has on a topic: its motion, its pictures, and where to read it in the book's own chapters.
function compareSide(section, { at, motions: targets = [], figures = [] }) {
  const { author, title, year, figures: pictures } = BOOKS[section];
  const side = element("section", "compare-side");
  const head = element("h3", "compare-side__title", author);
  head.append(element("span", "compare-side__book", `${title}, ${year}`));
  side.append(head);
  if (targets.length) side.append(createBookMotion(targets, section));
  if (figures.length) {
    const row = element("div", "book-figures compare-side__figures");
    row.append(...figures.map((n) => figureCard(pictures[n])));
    side.append(row);
  }
  const parts = partsOf(section);
  const links = element("div", "compare-side__read");
  links.append(element("p", "compare-side__label", "Read it in the chapters"));
  for (const id of at) links.append(partButton(parts.find((part) => part.id === id), () => readInBook(section, id)));
  side.append(links);
  return side;
}

// What a point of a topic is: the same in both books, changed, or only in one of them.
const ROW_KINDS = { same: "Same", changed: "Changed", gap: "In one book only" };
const rowKind = ({ both, gap }) => (both !== undefined ? "same" : gap ? "gap" : "changed");

// The two books a topic is of, the older first.
const booksOf = ({ sides }) => BOOK_IDS.filter((id) => sides[id]);

// The points of a topic, a row each. One that both books teach alike has one cell for the two. The roles are said, as on a
// phone the rows are laid out as blocks and would lose them.
function compareTable(topic) {
  const books = booksOf(topic);
  const part = (tag, role, className, text) => {
    const el = element(tag, className, text);
    el.setAttribute("role", role);
    return el;
  };
  const table = part("table", "table", "compare-table");
  const top = part("tr", "row", "compare-table__head");
  top.append(...["Point", ...books.map((id) => `${BOOKS[id].author.split(" ")[0]}, ${BOOKS[id].year}`)].map((text) => part("th", "columnheader", "", text)));
  const thead = part("thead", "rowgroup", "");
  thead.append(top);
  const tbody = part("tbody", "rowgroup", "");
  for (const row of topic.rows) {
    const alike = row.both !== undefined;
    const kind = rowKind(row);
    const tr = part("tr", "row", `compare-table__row is-${kind}`);
    const name = part("th", "rowheader", "compare-table__what");
    name.append(element("span", "", row.what), element("span", "compare-table__tag", ROW_KINDS[kind]));
    const cells = alike ? [part("td", "cell", "", row.both)] : books.map((id) => part("td", "cell", "", row[id]));
    if (alike) {
      cells[0].colSpan = books.length;
      cells[0].setAttribute("aria-colspan", books.length);
    }
    tr.append(name, ...cells);
    tbody.append(tr);
  }
  table.append(thead, tbody);
  return table;
}

function renderComparison() {
  renderTopicList();
  for (const { id, button } of topicButtons) setPressed(button, id === state.topic);
  const shown = `compare:${state.topic}`;
  if (partShown === shown) return motions.forEach((motion) => motion.draw());
  leaveChapter();
  partShown = shown;
  const index = TOPICS.findIndex(({ id }) => id === state.topic);
  const topic = TOPICS[index];
  const count = (kind) => topic.rows.filter((row) => rowKind(row) === kind).length;
  setText(comparePlaceEl, COMPARISONS.find(({ topics }) => topics.includes(topic)).title);
  setText(compareTitleEl, topic.title);
  setText(compareSummaryEl, topic.summary);
  const counts = [[count("same"), "the same"], [count("changed"), "changed"], [count("gap"), "in one book only"]].filter(([n]) => n > 0);
  setText(compareCountEl, `${topic.rows.length} points: ${counts.map(([n, what]) => `${n} ${what}`).join(", ")}.`);
  compareSidesEl.replaceChildren(...booksOf(topic).map((id) => compareSide(id, topic.sides[id])));
  compareRowsEl.replaceChildren(compareTable(topic));
  // They are drawn at the size they have, now that they are on the page.
  for (const motion of motions) motion.draw();
  renderMotionVersions(compareVersionsNoteEl);
  renderTurn(comparePrevButton, TOPICS[index - 1], compareNextButton, TOPICS[index + 1]);
}

// What a joint's slider says of a value: the number, its unit and the name of the position it is on, if it has one.
function jointText(joint, v) {
  const name = joint.names?.[v];
  return `${v}${joint.unit}${name ? ` (${name})` : ""}`;
}

// Puts a joint's slider at `number`. `moved` says whether it has been moved from what a Reset would put it back to, which
// it then shows, with a Reset to press; `back` says in the Reset's hint what it goes back to.
function showJoint({ joint, input, value, reset }, number, moved, back) {
  let v = Number(number) || 0;
  // A blade turned past half a circle shows as the same angle within it.
  if (joint.key === "blade" && (v < -180 || v > 180)) v = ((((v + 180) % 360) + 360) % 360) - 180;
  v = Math.round(v);
  const text = jointText(joint, v);
  setValue(input, v);
  setText(value, text);
  setAttr(input, "aria-valuetext", text);
  value.classList.toggle("is-adjusted", moved);
  if (reset) {
    reset.classList.toggle("is-idle", !moved);
    setAttr(reset, "title", back);
  }
}

// The numbers of the posture on show, which can be changed while they are open to change.
function renderPosture(name) {
  const open = state.editPosture;
  posturePanelEl.classList.toggle("hidden", !open);
  workspaceEl.classList.toggle("is-editing-posture", open);
  setAttr(postureEditButton, "aria-expanded", open ? "true" : "false");
  setText(postureEditButton, open ? "Done editing" : "Edit this posture");
  if (!open) return;
  setText(postureTargetEl, postureName(name));
  postureGuardEl.classList.toggle("hidden", name !== "guard");
  const moved = versionOf(name);
  const now = numbersOf(name);
  const given = givenBy(name);
  for (const control of postureControls) {
    const { joint } = control;
    showJoint(control, now[joint.key], Object.hasOwn(moved, joint.key), `Back to: ${jointText(joint, Math.round(Number(given[joint.key]) || 0))}`);
  }
  // A person who was on a button that has nothing to do now is put on the first slider.
  const first = postureControls[0].input;
  setDisabled(postureResetButton, !hasVersion(name), first);
  const have = versionedPostures().length;
  setDisabled(postureCopyButton, have === 0, first);
  // All their versions' numbers are in the box, to copy or to send on.
  const numbers = have === 0 ? "" : numbersText(versionsInUse());
  if (postureNumbersEl.value !== numbers) postureNumbersEl.value = numbers;
  setText(postureStatusEl, state.postureMessage);
  postureStatusEl.classList.toggle("phrase-status--error", state.postureTone === "error");
  postureStatusEl.classList.toggle("phrase-status--warn", state.postureTone === "warn");
}

// Said in the library and the Creator when some postures are drawn as the person made them: that is not how they are
// built in, and not how anyone else sees them.
function renderVersionsNote() {
  const have = versionedPostures();
  const show = state.mode !== "base" && have.length > 0;
  versionsNoteEl.classList.toggle("hidden", !show);
  if (!show) return;
  setText(versionsNoteEl, versionsNote(have));
}

function versionsNote(have) {
  const one = have.length === 1;
  return `Your own ${one ? "version" : "versions"} of ${andList.format(have.map(postureName))} ${one ? "is" : "are"} in use here, not the built-in ${one ? "one" : "ones"}. ${one ? "It is" : "They are"} on this device only. To go back to the built-in ${one ? "one" : "ones"}, use Edit this posture, in the base postures.`;
}

// While recording, in the Creator: what to do, and how many milestones there are, or why nothing can be recorded now.
function renderRecordNote() {
  const show = state.mode === "creator" && state.record;
  recordNoteEl.classList.toggle("hidden", !show);
  if (show) setText(recordNoteEl, recordNote({ ready: handlesShown(), count: recording.count }));
}

function renderBase(index) {
  renderBaseList();
  const bases = sectionBases[state.section];
  const base = bases[index];
  baseButtons.forEach((button, i) => {
    setPressed(button, i === index);
    baseMarks[i].classList.toggle("hidden", !hasVersion(bases[i].pose));
  });
  const camera = thumbCamera();
  if (!sameDrawing(thumbsDrawn.base, camera)) {
    thumbsDrawn.base = { timeline, camera };
    const frame = boxRound(timeline.steps.map((step) => stickFigure(step.A, 1, camera)), 58 / 46);
    baseThumbs.forEach((thumb, i) => drawThumb(thumb, timeline.steps[i], camera, frame));
  }
  baseVersionEl.classList.toggle("hidden", !hasVersion(base.pose));
  renderPosture(base.pose);
  renderChecklist(base);
  const shown = `${state.section}:${index}`;
  if (baseShown === shown) return;
  baseShown = shown;
  setText(baseNameEl, POSE_NAMES[base.pose] || base.pose);
  setText(baseGroupEl, base.group);
  setText(baseTextEl, base.text);
  setText(baseKeyEl, base.pose);
}

// ---------- Check yourself ----------
//
// The points of the posture on show, each with a box to tick when it is right in front of a mirror, and its words, which
// open under it, one point at a time. The ticks are kept on this device, for each posture. The figure on the stage has a
// numbered note on each part the points speak of, which opens its point.

// What this page says when a tick or a note could not be kept.
const PRACTICE_ERRORS = {
  storage: "This browser would not keep it, so it lasts only until you leave the page.",
  newer: "What is kept on this device was saved by a newer version of this page, so this one leaves it alone, and this lasts only until you leave the page. Reload the page to update it.",
};

// The rows of the points of the posture on show, and that posture.
let pointRows = [];
let pointsShown = "";

function chevron() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "point__chevron");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svgPath(svg, "").setAttribute("d", "M4 6L8 10L12 6");
  return svg;
}

function pointRow(what, how, i) {
  const row = element("li", "point");
  const tick = element("label", "point__tick");
  const box = element("input");
  box.type = "checkbox";
  box.setAttribute("aria-label", `${what} is right`);
  box.addEventListener("change", () => tickPoint(what, box.checked));
  tick.append(box);
  const body = element("div", "point__body");
  const toggle = element("button", "point__toggle");
  toggle.type = "button";
  const words = element("p", "point__how", how);
  words.id = `point-how-${i + 1}`;
  toggle.setAttribute("aria-controls", words.id);
  toggle.append(element("span", "point__number", String(i + 1)), element("span", "point__what", what), element("span", "point__right", "Right"), chevron());
  toggle.addEventListener("click", () => openPoint(state.point === what ? "" : what));
  body.append(toggle, words);
  row.append(tick, body);
  return { what, row, box, toggle, words };
}

function renderChecklist(base) {
  if (pointsShown !== base.pose) {
    pointsShown = base.pose;
    pointRows = base.points.map(([what, how], i) => pointRow(what, how, i));
    basePointsEl.replaceChildren(...pointRows.map(({ row }) => row));
  }
  const ticked = new Set(practice.ticks[base.pose] ?? []);
  for (const { what, row, box, toggle, words } of pointRows) {
    const right = ticked.has(what);
    const open = what === state.point;
    row.classList.toggle("is-right", right);
    row.classList.toggle("is-open", open);
    if (box.checked !== right) box.checked = right;
    setAttr(toggle, "aria-expanded", open ? "true" : "false");
    if (words.hidden === open) words.hidden = !open;
  }
  const all = pointRows.length;
  const count = pointRows.filter(({ what }) => ticked.has(what)).length;
  setText(checkCountEl, count === all ? `All ${all} right` : `${count} of ${all} right`);
  checkCountEl.classList.toggle("is-all", count === all);
  checkClearButton.classList.toggle("hidden", count === 0);
  setText(checkStatusEl, state.checkMessage);
  checkStatusEl.classList.toggle("hidden", state.checkMessage === "");
}

// A posture opens on its first point, and with nothing said about keeping its ticks. This is worked out before the stage is
// drawn, as the notes on the figure show which point is open.
let pointPose = "";

function followPosture(base) {
  if (pointPose === base.pose) return;
  pointPose = base.pose;
  state.point = base.points[0][0];
  state.checkMessage = "";
}

function openPoint(what) {
  state.point = what;
  update();
}

// Ticks a point of the posture on show as right, or takes the tick away, and keeps it on this device.
function tickPoint(what, right) {
  const pose = currentPosture();
  const result = setTick(getStorage(), pose, what, right);
  if (result.error) {
    const names = new Set(practice.ticks[pose] ?? []);
    if (right) names.add(what);
    else names.delete(what);
    practice.ticks[pose] = [...names];
  } else {
    practice.ticks[pose] = result.ticked;
  }
  state.checkMessage = result.error ? PRACTICE_ERRORS[result.error] : "";
  update();
}

function clearTheTicks() {
  const pose = currentPosture();
  const result = clearTicks(getStorage(), pose);
  delete practice.ticks[pose];
  state.checkMessage = result.error ? PRACTICE_ERRORS[result.error] : "";
  // The button goes with the ticks, so the first box takes the focus.
  pointRows[0]?.box.focus();
  update();
  announce("The ticks are cleared.");
}

// The numbered notes on the figure, one for each point of the posture on show that is about a part of the fencer, by the
// number the point has in the list. They are there while the posture is not being edited, which has dots of its own.
let markEls = [];
let marksShown = "";
// Half as wide as a note is, with a little room round it (px).
const MARK_SIZE = 16;

function drawMarks(now, camera, box) {
  const base = state.mode === "base" ? sectionBases[state.section][currentIndex()] : null;
  const show = base !== null && state.marks && !state.editPosture;
  marksEl.classList.toggle("hidden", !show);
  if (!show) return;
  if (marksShown !== base.pose) {
    marksShown = base.pose;
    markEls = base.points.flatMap(([what], i) => {
      const at = MARK_PLACES[what];
      if (!at) return [];
      const el = element("div", "mark");
      el.title = `${i + 1}. ${what}`;
      const face = element("span", "mark__face");
      face.append(element("span", "mark__number", String(i + 1)), element("span", "mark__tick"));
      const line = element("span", "mark__line");
      el.append(line, face);
      el.addEventListener("click", () => openPoint(what));
      return [{ what, el, line, at }];
    });
    marksEl.replaceChildren(...markEls.map(({ el }) => el));
  }
  const ticked = new Set(practice.ticks[base.pose] ?? []);
  // A part off the stage, as most are in the close-up of the hand, has no note.
  const onStage = markEls.filter(({ el, at }) => {
    const outside = shareOf(placeOf(now.A, 1, camera, { at }), box).some((share) => share < 0 || share > 1);
    el.classList.toggle("hidden", outside);
    return !outside;
  });
  const scale = marksEl.clientWidth / box[2] || 1;
  const places = placeNotes(now.A, camera, box, MARK_SIZE / scale, onStage.map(({ at }) => at));
  for (const [i, { what, el, line }] of onStage.entries()) {
    const { part, note } = places[i];
    const [across, down] = shareOf(note, box);
    const [x, y] = [part[0] - note[0], part[1] - note[1]];
    line.classList.toggle("hidden", x === 0 && y === 0);
    line.style.width = `${(Math.hypot(x, y) * scale).toFixed(1)}px`;
    line.style.transform = `rotate(${((Math.atan2(y, x) * 180) / Math.PI).toFixed(1)}deg)`;
    el.style.left = `${(across * 100).toFixed(2)}%`;
    el.style.top = `${(down * 100).toFixed(2)}%`;
    el.classList.toggle("is-open", what === state.point);
    el.classList.toggle("is-right", ticked.has(what));
  }
}

// ---------- Your notes ----------
//
// The person's own notes on the scene on show in the practice library, or on the posture on show, kept on this device with
// it as they are typed.

const NOTES_HINTS = {
  library: "What to remember about this scene: a correction from your coach, what to work on next. Kept on this device only.",
  base: "What to remember about this posture: what your coach corrects, how it feels when it is right. Kept on this device only.",
};

// The key the note on what is on show is kept under, or null in the Creator, which has no notes.
function noteKey() {
  if (state.mode === "library") return sceneNoteKey(state.scene);
  if (state.mode === "base") return postureNoteKey(currentPosture());
  return null;
}

let noteShown = null;

function renderNotes() {
  const key = noteKey();
  if (key === null) return;
  if (noteShown !== key) {
    noteShown = key;
    notesTextEl.value = practice.notes[key] ?? "";
    state.noteMessage = "";
  }
  setText(notesHintEl, NOTES_HINTS[state.mode]);
  setText(notesStatusEl, state.noteMessage);
  notesStatusEl.classList.toggle("phrase-status--error", state.noteMessage !== "");
}

function keepNote() {
  const key = noteKey();
  if (key === null) return;
  const result = setNote(getStorage(), key, notesTextEl.value);
  const note = result.error ? notesTextEl.value : result.note;
  if (note.trim()) practice.notes[key] = note;
  else delete practice.notes[key];
  state.noteMessage = result.error ? PRACTICE_ERRORS[result.error] : "";
  renderNotes();
}

function renderCreator(index, step) {
  const phrase = state.phrase;
  const fencer = editingFencer();

  // While the data is text that is not a phrase yet, the fields wait: a change
  // to one would put the last good phrase over what is being typed.
  const paused = state.phraseError !== "";
  for (const el of editors) setDisabled(el, paused, phraseTextEl);

  // The scene as a whole.
  for (const key of TEXT_KEYS) setValue(metaInputs[key], metaText(phrase, key));
  if (metaSoloEl.checked !== timeline.solo) metaSoloEl.checked = timeline.solo;
  const reference = metaText(phrase, "reference").trim();
  const badLink = reference !== "" && referenceUrl(reference) === null;
  setText(referenceHintEl, badLink ? "That is not a web address: it has to start with http:// or https://." : "");
  referenceHintEl.classList.toggle("field__hint--error", badLink);
  setText(sceneSaveButton, state.editing ? "Save changes" : "Save to library");
  sceneSaveCopyButton.classList.toggle("hidden", !state.editing);
  setText(saveStatusEl, state.saveMessage || (paused ? "On hold: the phrase data is not applied yet." : ""));
  saveStatusEl.classList.toggle("phrase-status--error", state.saveMessage !== "" && state.saveTone === "error");
  saveStatusEl.classList.toggle("phrase-status--warn", state.saveMessage === "" && paused);

  // This step: what the phrase itself says, not what the page fills in.
  const own = isPlainObject(phrase.steps[index]) ? phrase.steps[index] : {};
  setValue(stepNameEl, typeof own.label === "string" ? own.label : "");
  setAttr(stepNameEl, "placeholder", `Step ${index + 1}`);
  setValue(stepMsEl, typeof own.ms === "number" ? own.ms : "");
  setDisabled(stepMsEl, paused || index === 0, paused ? phraseTextEl : stepHoldEl);
  setValue(stepHoldEl, typeof own.hold === "number" ? own.hold : "");
  setValue(stepEaseEl, own.ease === "snap" || own.ease === "linear" ? own.ease : "");
  // A step with no time to stay on it is passed through, which is worth knowing while timing it.
  let hint = "";
  if (index === 0) hint = "The first step is where the scene starts, so it has no move time.";
  else if (timeline.steps[index].through) hint = "With no time to stay on it, the move runs on through this step into the next without stopping.";
  setText(stepHintEl, hint);
  setDisabled(stepRemoveButton, paused || timeline.steps.length < 2, paused ? phraseTextEl : stepNameEl);

  // Adjust this moment, and the poses.
  setText(editTitleEl, `Step ${index + 1}: ${step.label}. Fencer ${fencer}.`);
  setPressed(fencerButtons.A, fencer === "A");
  setPressed(fencerButtons.B, fencer === "B");
  fencerButtons.B.disabled = timeline.solo;
  const target = step[fencer];
  const spec = step[`spec${fencer}`];
  const pose = isPlainObject(spec) ? spec.pose : undefined;
  // The joints this fencer has been moved on this step, and so can be put back to what the pose gives them.
  const moved = isPlainObject(spec) && isPlainObject(spec.adj) ? spec.adj : {};
  const given = resolvePose({ pose });
  for (const control of jointControls) {
    const { joint, reset } = control;
    // A joint that has been moved says so, and offers to go back to what the pose gives it, which it says.
    const adjusted = reset !== null && Object.hasOwn(moved, joint.key);
    showJoint(control, target[joint.key], adjusted, `Back to the pose: ${jointText(joint, Math.round(Number(given[joint.key]) || 0))}`);
  }
  for (const { key, button } of poseButtons) setPressed(button, pose === key);

  let status = `Applied: ${timeline.steps.length} ${timeline.steps.length === 1 ? "step" : "steps"}, ${seconds(timeline.duration)} s`;
  let tone = "ok";
  if (state.phraseError) {
    status = `Not applied: ${state.phraseError}. The fields are on hold until it is.`;
    tone = "error";
  } else if (timeline.unknown.length) {
    status = `Applied. Unknown pose ${timeline.unknown.join(", ")} shown as guard`;
    tone = "warn";
  }
  setText(phraseStatusEl, status);
  phraseStatusEl.classList.toggle("phrase-status--warn", tone === "warn");
  phraseStatusEl.classList.toggle("phrase-status--error", tone === "error");
  // Only text that came from elsewhere is written back, so typing never
  // loses its place.
  if (phraseTextEl.value !== state.phraseText) phraseTextEl.value = state.phraseText;
}

function render() {
  const steps = timeline.steps;
  const index = currentIndex();
  const step = steps[index];
  const shown = state.pin !== null && state.pin < steps.length ? step : poseAt(timeline, state.time);
  const time = Math.min(state.time, timeline.duration);

  renderMode();
  // Nothing is being edited outside the base postures, and nothing is recorded outside the Creator; a recording that is
  // turned on starts from no milestones.
  if (state.mode !== "base") workspaceEl.classList.remove("is-editing-posture");
  if (state.mode !== "creator") state.record = false;
  if (state.record && !wasRecording) recording = { count: 0, last: null };
  wasRecording = state.record;
  // The chapters and the comparison have no stage to draw.
  if (state.mode === "read" || state.mode === "compare") {
    if (state.mode === "read") renderChapter();
    else renderComparison();
    return keepFocus();
  }
  if (partShown) leaveChapter();
  renderVersionsNote();
  renderRecordNote();
  if (state.mode === "base") followPosture(sectionBases[state.section][index]);
  drawStage(shown);
  setText(stepCountEl, `${twoDigits(index + 1)} / ${twoDigits(steps.length)}`);
  setText(stepLabelEl, step.label);
  renderLabelRoom();
  const length = `${seconds(timeline.duration)} s`;
  setText(timecodeEl, `${seconds(time)} / ${length}`);
  // As wide for the first second as for the last, so that what stands beside it stays where it is.
  timecodeEl.style.minWidth = `${2 * length.length + 1}ch`;

  setAttr(playButton, "aria-label", state.playing ? "Pause" : "Play");
  pauseIconEl.classList.toggle("hidden", !state.playing);
  playIconEl.classList.toggle("hidden", state.playing);
  for (const button of speedButtons) setPressed(button, Number(button.dataset.speed) === state.speed);
  for (const button of toggleButtons) setPressed(button, state[button.dataset.toggle]);
  setValue(cameraEl, state.camera);
  setText(cameraValueEl, `${state.camera}°`);
  setAttr(cameraEl, "aria-valuetext", `${state.camera}°`);
  setDisabled(cameraResetEl, state.camera === homeCamera(), cameraEl);
  // The maximum first, or the browser would clamp the new value to the old one.
  setAttr(timelineEl, "max", Math.round(timeline.duration));
  setValue(timelineEl, Math.round(time));
  setAttr(timelineEl, "aria-valuetext", `${seconds(time)} of ${seconds(timeline.duration)} seconds`);
  renderSteps(index);

  if (state.mode === "library") renderLibrary();
  else if (state.mode === "base") renderBase(index);
  else renderCreator(index, step);
  renderFigures(index);
  renderNotes();
  keepFocus();
}

// The canvas of the 3D figures is drawn at its size on the page, so a change of
// size draws them again, even when nothing is playing.
if (typeof ResizeObserver === "function") {
  new ResizeObserver(() => {
    if (showing3d()) render();
  }).observe(canvas3dEl);
}

start3d();

useVersions(readVersions(getStorage()));
setSaved(readSaved(getStorage()));
practice = readPractice(getStorage());
Object.assign(state, readLayout(getStorage()));
parked = creatorView(newPhrase());
state.baseline = parked.phraseText;
state.baselineCamera = parked.camera;
showScene(PRESETS[0].id);
