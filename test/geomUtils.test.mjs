import { test } from "node:test";
import assert from "node:assert/strict";
import {
  degToRad,
  radToDeg,
  mmToM,
  calculateSizePx,
  mapSelectionToPixelSize,
  mapSelectionToBbox,
} from "../src/utils/geom-utils.js";

const selection = {
  center: [24.94, 60.17],
  width: 210,
  height: 297,
  mapScale: 10000,
  pixelScale: 1,
  dpi: 300,
};

test("degree and radian conversions round-trip", () => {
  assert.equal(degToRad(180), Math.PI);
  assert.equal(radToDeg(Math.PI), 180);
  assert.equal(mmToM(1500), 1.5);
});

test("calculateSizePx rounds to whole pixels", () => {
  assert.deepEqual(calculateSizePx([0.21, 0.297], 100), [21, 30]);
});

test("A4 at 300 dpi has the expected pixel size", () => {
  const [w, h] = mapSelectionToPixelSize(selection);
  assert.ok(Math.abs(w - 2518) <= 1, `width ${w}`);
  assert.ok(Math.abs(h - 3561) <= 1, `height ${h}`);
});

test("mapSelectionToBbox is centred on the selection", () => {
  const [[south, west], [north, east]] = mapSelectionToBbox(selection);
  assert.ok(south < 60.17 && north > 60.17);
  assert.ok(west < 24.94 && east > 24.94);
  assert.ok(Math.abs((south + north) / 2 - 60.17) < 1e-9);
});
