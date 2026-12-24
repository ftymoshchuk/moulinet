// Turning a view of the fencers (turn.js): the angles. The dragging itself is tried in the browser tests.
import assert from "node:assert/strict";
import { test } from "node:test";

import { CAMERA_LIMIT } from "../site/js/figure.js";
import { wrapCamera } from "../site/js/turn.js";

test("an angle past half a turn is the same view from the other way round, within the camera's range", () => {
  for (const [angle, same] of [[0, 0], [-60, -60], [179, 179], [181, -179], [250, -110], [-181, 179], [-260, 100], [360, 0], [-720, 0], [540, -180]]) {
    assert.equal(wrapCamera(angle), same, `${angle}°`);
  }
  for (let angle = -1000; angle <= 1000; angle += 7) {
    const turned = wrapCamera(angle);
    assert.ok(Math.abs(turned) <= CAMERA_LIMIT && Math.abs((turned - angle) % 360) === 0, `${angle}° is ${turned}°`);
  }
});
