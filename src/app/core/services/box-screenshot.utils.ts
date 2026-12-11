/**
 * Reads the portraits of the game's Character Box screen out of a screenshot.
 *
 * 1amndjnudtr. The box screen prints no names: only portraits, levels and bonus numbers. So text
 * recognition could never name a character there, and it read numbers such as the stamina "230/230"
 * as character ids. These functions find the portrait grid and compare each portrait with the app's
 * own thumbnails. They take plain pixels, so they run in a unit test without a canvas.
 */

/** The shape of a canvas `ImageData`, which is all these functions need. */
export interface BoxScreenshotPixels {
  data: ArrayLike<number>;
  width: number;
  height: number;
}

export interface BoxPortraitSlot {
  row: number;
  column: number;
  x: number;
  y: number;
  size: number;
}

export interface BoxPortraitCandidate {
  characterId: number;
  score: number;
}

/** The box screen always shows five portraits per row. */
export const BOX_COLUMNS = 5;

/** Samples per side of a portrait feature. */
export const BOX_FEATURE_SIZE = 24;

/**
 * The part of a portrait that is compared, as fractions of its side. It leaves out what the box
 * screen draws on top and the thumbnail does not have: type badge, star and bonus above, level,
 * limit break and lock icon below.
 */
export const BOX_FEATURE_REGION = { x: 0.12, y: 0.28, width: 0.7, height: 0.48 } as const;

/**
 * The lowest score that names a character, and how far it must stand from every character with other
 * art. Both are needed: the dark backdrop above the box reaches 0.76, but many thumbnails reach it
 * together. Measured on real screenshots, see `docs/box-screenshot-import.md`.
 */
export const BOX_MATCH_THRESHOLD = 0.7;
export const BOX_MATCH_LEAD = 0.1;

/** Two characters closer than this share the same art, so the player picks between them. */
export const BOX_SAME_ART_MARGIN = 0.05;

/** Portrait pitch as a fraction of the screenshot's width: the range the search covers. */
const MIN_PITCH = 0.14;
const MAX_PITCH = 0.2;
/** A portrait's side as a fraction of the pitch; the rest is the gap to the next one. */
const PORTRAIT_FILL = 0.984;

/** Finds every full portrait position, or an empty list when the image has no such grid. */
export function detectBoxPortraitSlots(pixels: BoxScreenshotPixels): BoxPortraitSlot[] {
  const { width, height } = pixels;

  if (width < 200 || height < width * MIN_PITCH) {
    return [];
  }

  const luminance = toLuminance(pixels);
  const columns = findColumns(normalizeProfile(columnEdges(luminance, width, height)), width);

  if (!columns) {
    return [];
  }

  const { start, pitch } = columns;
  const rowProfile = normalizeProfile(
    rowEdges(luminance, width, height, Math.round(start), Math.round(start + pitch * BOX_COLUMNS)),
  );
  const top = findRowPhase(rowProfile, pitch);
  const size = pitch * PORTRAIT_FILL;
  const slots: BoxPortraitSlot[] = [];

  for (let row = 0; top + row * pitch + size <= height; row += 1) {
    for (let column = 0; column < BOX_COLUMNS; column += 1) {
      slots.push({ row, column, x: start + column * pitch, y: top + row * pitch, size });
    }
  }

  return slots;
}

/** Turns RGBA samples into a vector whose dot product with another one is their correlation. */
export function toBoxPortraitFeature(rgba: ArrayLike<number>): Float32Array {
  const sampleCount = Math.floor(rgba.length / 4);
  const feature = new Float32Array(sampleCount * 3);
  let sum = 0;

  for (let index = 0; index < sampleCount; index += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      const value = rgba[index * 4 + channel] ?? 0;

      feature[index * 3 + channel] = value;
      sum += value;
    }
  }

  const mean = sum / Math.max(1, feature.length);
  let energy = 0;

  for (let index = 0; index < feature.length; index += 1) {
    const centered = (feature[index] ?? 0) - mean;

    feature[index] = centered;
    energy += centered * centered;
  }

  const length = Math.sqrt(energy);

  // A flat image has no direction to compare: leave it at zero, so it matches nothing.
  if (length < 1e-6) {
    return feature.fill(0);
  }

  for (let index = 0; index < feature.length; index += 1) {
    feature[index] = (feature[index] ?? 0) / length;
  }

  return feature;
}

export function compareBoxPortraitFeatures(left: Float32Array, right: Float32Array): number {
  const length = Math.min(left.length, right.length);
  let score = 0;

  for (let index = 0; index < length; index += 1) {
    score += (left[index] ?? 0) * (right[index] ?? 0);
  }

  return score;
}

/** The characters this portrait can be: none, one, or several that share the same art. */
export function pickBoxPortraitCandidates(
  feature: Float32Array,
  catalog: readonly { characterId: number; feature: Float32Array }[],
): BoxPortraitCandidate[] {
  const scored = catalog
    .map((entry) => ({
      characterId: entry.characterId,
      score: compareBoxPortraitFeatures(feature, entry.feature),
    }))
    .sort((left, right) => right.score - left.score || left.characterId - right.characterId);
  const best = scored[0];

  if (!best || best.score < BOX_MATCH_THRESHOLD) {
    return [];
  }

  const sameArt = scored.filter((candidate) => best.score - candidate.score <= BOX_SAME_ART_MARGIN);
  const next = scored[sameArt.length];

  return next && best.score - next.score < BOX_MATCH_LEAD ? [] : sameArt;
}

function toLuminance({ data, width, height }: BoxScreenshotPixels): Float32Array {
  const luminance = new Float32Array(width * height);

  for (let index = 0; index < luminance.length; index += 1) {
    luminance[index] =
      0.299 * (data[index * 4] ?? 0) +
      0.587 * (data[index * 4 + 1] ?? 0) +
      0.114 * (data[index * 4 + 2] ?? 0);
  }

  return luminance;
}

/** How strongly the image changes across each vertical line. */
function columnEdges(luminance: Float32Array, width: number, height: number): Float32Array {
  const profile = new Float32Array(width);

  for (let y = 0; y < height; y += 1) {
    for (let x = 1; x < width; x += 1) {
      profile[x] =
        (profile[x] ?? 0) +
        Math.abs((luminance[y * width + x] ?? 0) - (luminance[y * width + x - 1] ?? 0));
    }
  }

  return profile;
}

/** How strongly the image changes across each horizontal line, inside the grid's columns only. */
function rowEdges(
  luminance: Float32Array,
  width: number,
  height: number,
  fromX: number,
  toX: number,
): Float32Array {
  const profile = new Float32Array(height);

  for (let y = 1; y < height; y += 1) {
    let sum = 0;

    for (let x = Math.max(0, fromX); x < Math.min(width, toX); x += 1) {
      sum += Math.abs((luminance[y * width + x] ?? 0) - (luminance[(y - 1) * width + x] ?? 0));
    }

    profile[y] = sum;
  }

  return profile;
}

function normalizeProfile(profile: Float32Array): Float32Array {
  const mean = profile.reduce((sum, value) => sum + value, 0) / Math.max(1, profile.length);

  return profile.map((value) => (mean > 0 ? value / mean - 1 : 0));
}

function peakAt(profile: Float32Array, position: number): number {
  const center = Math.round(position);

  return Math.max(profile[center - 1] ?? 0, profile[center] ?? 0, profile[center + 1] ?? 0);
}

/** The start and pitch whose six portrait borders fall on the strongest vertical lines. */
function findColumns(
  profile: Float32Array,
  width: number,
): { start: number; pitch: number } | null {
  let best: { start: number; pitch: number; score: number } | null = null;

  for (let pitch = width * MIN_PITCH; pitch <= width * MAX_PITCH; pitch += 0.25) {
    for (let start = 1; start + pitch * BOX_COLUMNS < width; start += 1) {
      let score = 0;

      for (let line = 0; line <= BOX_COLUMNS; line += 1) {
        score += peakAt(profile, start + line * pitch);
      }

      if (!best || score > best.score) {
        best = { start, pitch, score };
      }
    }
  }

  return best && best.score > 0 ? best : null;
}

/** The offset of the first row: the one whose repeats fall on the strongest horizontal lines. */
function findRowPhase(profile: Float32Array, pitch: number): number {
  let best = { phase: 0, score: Number.NEGATIVE_INFINITY };

  for (let phase = 0; phase < pitch; phase += 1) {
    let score = 0;

    for (let y = phase; y < profile.length; y += pitch) {
      score += peakAt(profile, y);
    }

    if (score > best.score) {
      best = { phase, score };
    }
  }

  return best.phase;
}
