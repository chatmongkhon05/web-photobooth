import assert from "node:assert/strict";
import test from "node:test";
import { applyPixelFilterToBuffer } from "./filterPixels";
import {
  CARTOON_STICKER_PRESETS,
  DEFAULT_ADJUSTMENTS,
  FILTERS,
  FRAMES,
  LAYOUTS,
  OVERLAY_PRESETS,
  STICKER_PRESETS,
} from "./presets";
import { getLayoutGeometry } from "./renderer";

test("applyPixelFilterToBuffer leaves pixels unchanged on natural no-op", () => {
  const buf = new Uint8ClampedArray([120, 80, 200, 255, 45, 90, 15, 255]);
  const snapshot = new Uint8ClampedArray(buf);
  const natural = FILTERS.find((f) => f.id === "natural")!;

  applyPixelFilterToBuffer(buf, natural.pixel, DEFAULT_ADJUSTMENTS);
  assert.deepEqual(buf, snapshot);
});

test("applyPixelFilterToBuffer converts to monochrome on noir-bw", () => {
  const buf = new Uint8ClampedArray([200, 100, 50, 255]);
  const noir = FILTERS.find((f) => f.id === "noir-bw")!;

  applyPixelFilterToBuffer(buf, noir.pixel, DEFAULT_ADJUSTMENTS);
  assert.equal(buf[0], buf[1]);
  assert.equal(buf[1], buf[2]);
  assert.equal(buf[3], 255);
});

test("applyPixelFilterToBuffer applies warmth and clamps to 0..255", () => {
  const buf = new Uint8ClampedArray([250, 128, 10, 255]);
  const natural = FILTERS.find((f) => f.id === "natural")!;

  applyPixelFilterToBuffer(buf, natural.pixel, {
    ...DEFAULT_ADJUSTMENTS,
    warmth: 24,
  });
  assert.equal(buf[0], 255); // clamped at 255
  assert.ok(buf[1] > 128);
  assert.equal(buf[2], 0); // 10 - 24 clamped at 0
});

test("getLayoutGeometry returns accurate slot counts and aspect bounds", () => {
  const s3 = getLayoutGeometry("strip-3", "portrait");
  assert.equal(s3.slots.length, 3);
  assert.ok(s3.slots[0].height > s3.slots[0].width);

  const s4 = getLayoutGeometry("strip-4", "landscape");
  assert.equal(s4.slots.length, 4);
  assert.ok(s4.slots[0].width > s4.slots[0].height);

  const grid = getLayoutGeometry("grid-2x2", "portrait");
  assert.equal(grid.slots.length, 4);
  assert.equal(grid.slots[0].y, grid.slots[1].y);
  assert.equal(grid.slots[2].y, grid.slots[3].y);
  assert.ok(grid.slots[2].y > grid.slots[0].y);

  const pol = getLayoutGeometry("polaroid", "portrait");
  assert.equal(pol.slots.length, 1);
  assert.ok(pol.footerCenterY > pol.slots[0].y + pol.slots[0].height);
});

test("preset collections have unique ids", () => {
  const assertUnique = (ids: string[]) => {
    assert.equal(new Set(ids).size, ids.length);
  };
  assertUnique(LAYOUTS.map((l) => l.id));
  assertUnique(FILTERS.map((f) => f.id));
  assertUnique(FRAMES.map((f) => f.id));
  assertUnique(OVERLAY_PRESETS.map((o) => o.id));
  assertUnique(STICKER_PRESETS.map((s) => s.id));
  for (const c of CARTOON_STICKER_PRESETS) {
    assert.ok(c.svgDataUrl?.startsWith("data:image/svg+xml;utf8,"));
  }
});
