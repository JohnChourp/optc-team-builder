import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type CharacterListItem } from '../models/optc.models';
import { BoxScreenshotRecognitionService } from './box-screenshot-recognition.service';

const GRID = { width: 400, height: 800, start: 16, pitch: 70, top: 250, rows: 5 };
const THUMBNAILS_UNAVAILABLE = 'management.inventoryCapture.errors.thumbnailsUnavailable';

/** What the service asks of the browser. jsdom has no canvas, so the tests answer instead. */
interface BrowserParts {
  drawScreenshot: () => Promise<unknown>;
  contextOf: () => unknown;
  cropOf: () => string;
  loadImage: (url: string) => Promise<{ url: string; width: number; height: number }>;
  featureOf: (source: { url?: string }, x: number, y: number) => Float32Array;
}

describe('BoxScreenshotRecognitionService', () => {
  const file = new File([], 'box.png');
  let service: BoxScreenshotRecognitionService;
  let browser: BrowserParts;
  /** The character each portrait shows, by the grid's row and column. Others show nobody. */
  let shown: Record<string, number>;

  beforeEach(() => {
    service = new BoxScreenshotRecognitionService();
    browser = service as unknown as BrowserParts;
    shown = {};

    const pixels = paintBox();

    vi.spyOn(browser, 'drawScreenshot').mockResolvedValue({ width: GRID.width, height: GRID.height });
    vi.spyOn(browser, 'contextOf').mockReturnValue({ getImageData: () => pixels });
    vi.spyOn(browser, 'cropOf').mockReturnValue('crop');
    vi.spyOn(browser, 'loadImage').mockImplementation(async (url) => ({ url, width: 1, height: 1 }));
    vi.spyOn(browser, 'featureOf').mockImplementation((source, x, y) => {
      const row = Math.round((y - GRID.top) / GRID.pitch);
      const column = Math.round((x - GRID.start) / GRID.pitch);
      const name = source.url ?? shown[`${row}:${column}`];

      return name === undefined ? new Float32Array(16) : art(Number(name));
    });
  });

  it('numbers the portraits from the first recognised row to the last', async () => {
    shown = { '1:0': 1, '3:4': 2 };

    const portraits = await service.recognize(file, [character(1), character(2)]);

    // Rows 1 to 3: the unrecognised portraits between them stay, the outer rows do not.
    expect(portraits.map(({ position }) => position)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(portraits[0]?.candidateIds).toEqual([1]);
    expect(portraits[14]?.candidateIds).toEqual([2]);
    expect(portraits[7]?.candidateIds).toEqual([]);
  });

  it('says there are no portraits when nobody is recognised', async () => {
    await expect(service.recognize(file, [character(1)])).rejects.toMatchObject({
      key: 'management.inventoryCapture.errors.noPortraits',
    });
  });

  it('asks again for a thumbnail that failed once', async () => {
    shown = { '1:0': 1 };
    vi.mocked(browser.loadImage).mockRejectedValueOnce(new Error('offline'));

    const portraits = await service.recognize(file, [character(1)]);

    expect(portraits[0]?.candidateIds).toEqual([1]);
    expect(browser.loadImage).toHaveBeenCalledTimes(2);
  });

  it('stops when one thumbnail of many is missing, instead of ticking its twin', async () => {
    const twin = { ...character(101), imageUrl: '1' };
    const many = Array.from({ length: 100 }, (_, index) => character(index + 1));

    shown = { '1:0': 1 };
    vi.mocked(browser.loadImage).mockImplementation(async (url) => {
      if (url === '50') {
        throw new Error('missing');
      }

      return { url, width: 1, height: 1 };
    });

    await expect(service.recognize(file, [...many, twin])).rejects.toMatchObject({
      key: THUMBNAILS_UNAVAILABLE,
    });

    // Once it loads, the two that share the art are both offered.
    vi.mocked(browser.loadImage).mockImplementation(async (url) => ({ url, width: 1, height: 1 }));

    const portraits = await service.recognize(file, [...many, twin]);

    expect(portraits[0]?.candidateIds).toEqual([1, 101]);
  });

  it('does not ask for a character that has only the placeholder image', async () => {
    shown = { '1:0': 1 };
    const placeholder = { ...character(2), imageUrl: 'assets/placeholders/character.png' };

    await service.recognize(file, [character(1), placeholder]);

    expect(browser.loadImage).toHaveBeenCalledTimes(1);
  });
});

function character(id: number): CharacterListItem {
  return { id, imageUrl: String(id) } as CharacterListItem;
}

/** A direction of its own for each number, so different numbers do not match. */
function art(seed: number): Float32Array {
  const feature = new Float32Array(128);

  feature[seed] = 1;

  return feature;
}

/** Bright-framed tiles on a dark background, enough for the grid search. */
function paintBox(): { data: Uint8ClampedArray; width: number; height: number } {
  const { width, height, start, pitch, top, rows } = GRID;
  const data = new Uint8ClampedArray(width * height * 4).fill(40);

  for (let y = 0; y < rows * pitch; y += 1) {
    for (let x = 0; x < 5 * pitch; x += 1) {
      const inX = x % pitch;
      const inY = y % pitch;

      if (inX < pitch - 1 && inY < pitch - 1) {
        const onFrame = inX < 4 || inY < 4 || inX >= pitch - 5 || inY >= pitch - 5;
        const offset = ((top + y) * width + start + x) * 4;

        data.fill(onFrame ? 235 : 110, offset, offset + 3);
      }
    }
  }

  return { data, width, height };
}
