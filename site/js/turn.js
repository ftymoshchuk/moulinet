// Turning a view of the fencers by dragging across it, with a mouse, a finger or a pen, as far round as one likes: what is
// nearest goes with the pointer. The stage is turned so, and so are the motions in the chapters of the book. A finger that
// goes up or down is scrolling the page, which the browser sees to (`touch-action` in styles.css).

const TURN_PER_PIXEL = 0.5;
// A press that moves less than this is no drag (px).
const STILL = 4;

/** An angle of the camera within its range, a half turn either way: past either end is the same view from the other way round. */
export function wrapCamera(angle) {
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}

/**
 * Lets `frame`, which is shown in a mirror, be turned by dragging across it. `camera()` is the angle it is seen from, and
 * `turn(angle)` turns it there. `free(event)`, if given, says whether a press there is one for turning. `tap()`, if given,
 * is called for a press that lets go where it was. Returns a function that lets go of a drag in progress.
 */
export function makeTurnable(frame, { camera, turn, free = () => true, tap = () => {} }) {
  // The drag in progress: the pointer that makes it, where it took hold, the angle then, and whether it has gone anywhere.
  let held = null;

  function start(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!free(event)) return;
    if (held) {
      // Another finger is not heard, and the same pointer again means that the last drag is over, though the page did not hear it end.
      if (held.pointer !== event.pointerId) return;
      letGo();
    }
    held = { pointer: event.pointerId, from: event.clientX, top: event.clientY, camera: camera(), moved: false };
    frame.classList.add("is-turning");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  function move(event) {
    if (event.pointerId !== held?.pointer) return;
    if (event.pointerType === "mouse" && event.buttons === 0) return letGo();
    const across = event.clientX - held.from;
    if (Math.hypot(across, event.clientY - held.top) >= STILL) held.moved = true;
    const angle = wrapCamera(Math.round(held.camera - across * TURN_PER_PIXEL));
    if (angle !== camera()) turn(angle);
  }

  function end(event) {
    if (event.pointerId !== held?.pointer) return;
    const still = event.type === "pointerup" && !held.moved;
    letGo();
    if (still) tap();
  }

  function letGo() {
    held = null;
    frame.classList.remove("is-turning");
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
  }

  frame.addEventListener("pointerdown", start);
  return letGo;
}
