import { describe, expect, it } from 'vitest';

import {
  BOX_COLUMNS,
  detectBoxPortraitSlots,
  pickBoxPortraitCandidates,
  toBoxPortraitFeature,
  type BoxScreenshotPixels,
} from './box-screenshot.utils';

describe('detectBoxPortraitSlots', () => {
  it.each([
    { width: 400, height: 800, start: 16, pitch: 70, top: 250, rows: 5 },
    { width: 540, height: 1200, start: 21, pitch: 94, top: 377, rows: 4 },
  ])('finds the grid of a $width pixel wide screenshot', (grid) => {
    const slots = detectBoxPortraitSlots(paintBox(grid));
    const first = slots.find((slot) => slot.column === 0 && Math.abs(slot.y - grid.top) <= 2);

    expect(slots.length % BOX_COLUMNS).toBe(0);
    expect(first).toBeDefined();
    expect(Math.abs((first?.x ?? 0) - grid.start)).toBeLessThanOrEqual(2);

    const last = slots.find((slot) => slot.row === first?.row && slot.column === BOX_COLUMNS - 1);

    expect(Math.abs((last?.x ?? 0) - (grid.start + 4 * grid.pitch))).toBeLessThanOrEqual(3);
  });

  it('keeps every slot inside the image', () => {
    const pixels = paintBox({ width: 400, height: 830, start: 16, pitch: 70, top: 230, rows: 5 });

    for (const slot of detectBoxPortraitSlots(pixels)) {
      expect(slot.x + slot.size).toBeLessThanOrEqual(pixels.width);
      expect(slot.y + slot.size).toBeLessThanOrEqual(pixels.height);
    }
  });

  it('finds nothing in a blank image or in one too small to hold a row', () => {
    expect(detectBoxPortraitSlots(blank(400, 800))).toEqual([]);
    expect(detectBoxPortraitSlots(blank(120, 300))).toEqual([]);
  });
});

describe('pickBoxPortraitCandidates', () => {
  const portrait = toBoxPortraitFeature(noise(1));

  it('names the character whose art it is, whatever the brightness', () => {
    const brighter = toBoxPortraitFeature(noise(1).map((value) => value * 0.5 + 60));
    const catalog = [
      { characterId: 10, feature: toBoxPortraitFeature(noise(2)) },
      { characterId: 11, feature: portrait },
    ];

    expect(pickBoxPortraitCandidates(brighter, catalog).map((entry) => entry.characterId)).toEqual([11]);
  });

  it('returns every character that shares the same art', () => {
    const catalog = [
      { characterId: 21, feature: portrait },
      { characterId: 20, feature: portrait },
      { characterId: 22, feature: toBoxPortraitFeature(noise(3)) },
    ];

    expect(pickBoxPortraitCandidates(portrait, catalog).map((entry) => entry.characterId)).toEqual([20, 21]);
  });

  it('names nobody when no character is close enough', () => {
    expect(
      pickBoxPortraitCandidates(portrait, [{ characterId: 30, feature: toBoxPortraitFeature(noise(4)) }]),
    ).toEqual([]);
  });

  it('names nobody when different art is almost as close, as on the dark backdrop', () => {
    // 1amndjnudtr: the backdrop above a real box scored 0.76 against one thumbnail and 0.71 against the next.
    const catalog = [
      { characterId: 40, feature: scaled(portrait, 0.78) },
      { characterId: 41, feature: scaled(portrait, 0.71) },
    ];

    expect(pickBoxPortraitCandidates(portrait, catalog)).toEqual([]);
  });

  it('matches a flat crop with nothing', () => {
    const flat = toBoxPortraitFeature(new Array<number>(24 * 24 * 4).fill(90));

    expect(pickBoxPortraitCandidates(flat, [{ characterId: 50, feature: portrait }])).toEqual([]);
  });
});

function blank(width: number, height: number): BoxScreenshotPixels {
  return { data: new Uint8ClampedArray(width * height * 4).fill(40), width, height };
}

/** Bright-framed tiles with a different pattern in each, on a dark background. */
function paintBox(grid: {
  width: number;
  height: number;
  start: number;
  pitch: number;
  top: number;
  rows: number;
}): BoxScreenshotPixels {
  const pixels = blank(grid.width, grid.height);
  const data = pixels.data as Uint8ClampedArray;

  for (let row = 0; row < grid.rows; row += 1) {
    for (let column = 0; column < BOX_COLUMNS; column += 1) {
      for (let y = 0; y < grid.pitch - 1; y += 1) {
        for (let x = 0; x < grid.pitch - 1; x += 1) {
          const onFrame = x < 4 || y < 4 || x >= grid.pitch - 5 || y >= grid.pitch - 5;
          const art = 110 + 50 * Math.sin((x * (column + 2)) / 9) * Math.cos((y * (row + 2)) / 11);
          const offset =
            ((grid.top + row * grid.pitch + y) * grid.width + grid.start + column * grid.pitch + x) * 4;

          data.fill(onFrame ? 235 : art, offset, offset + 3);
        }
      }
    }
  }

  return pixels;
}

function noise(seed: number): number[] {
  let state = seed * 7919;

  return Array.from({ length: 24 * 24 * 4 }, () => {
    state = (state * 48271) % 2147483647;

    return state % 256;
  });
}

function scaled(feature: Float32Array, factor: number): Float32Array {
  return feature.map((value) => value * factor);
}
