import '@angular/compiler';
import { signal } from '@angular/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { InventoryCaptureImportService } from './inventory-capture-import.service';

describe('InventoryCaptureImportService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const screenshot = new File(['image-data'], 'inventory.png', { type: 'image/png' });
  const portrait = (position: number, candidateIds: number[]) => ({
    position,
    candidateIds,
    cropDataUrl: `crop-${position}`,
  });

  it('builds a screenshot preview from the recognised portraits', async () => {
    const { service, boxScreenshot } = createService();

    boxScreenshot.recognize.mockResolvedValue([portrait(1, [1002]), portrait(2, []), portrait(3, [1002])]);

    const preview = await service.buildPreviewFromScreenshotFile(screenshot);

    expect(preview.sourceKind).toBe('screenshot');
    expect(preview.payload.characterIds).toEqual([1002]);
    expect(preview.duplicateCharacterCount).toBe(1);
    expect(preview.payload.shipIds).toEqual([]);
    expect(preview.payload.unmatchedEntries).toEqual(['#2']);
    expect(preview.matchedCharacters.map((character) => character.id)).toEqual([1002]);
    expect(preview.portraits.map(({ selectedId }) => selectedId)).toEqual([1002, null, 1002]);
  });

  it('leaves the choice to the player when characters share the same art', async () => {
    const { service, boxScreenshot } = createService();

    boxScreenshot.recognize.mockResolvedValue([portrait(1, [1001, 1002])]);

    const preview = await service.buildPreviewFromScreenshotFile(screenshot);

    expect(preview.payload.characterIds).toEqual([]);
    expect(preview.portraits[0]?.candidates.map(({ id }) => id)).toEqual([1001, 1002]);

    const chosen = service.selectPortraitCharacter(preview, 1, 1001);

    expect(chosen.payload.characterIds).toEqual([1001]);
    expect(chosen.payload.unmatchedEntries).toEqual([]);

    const leftOut = service.selectPortraitCharacter(chosen, 1, null);

    expect(leftOut.payload.characterIds).toEqual([]);
    expect(leftOut.payload.unmatchedEntries).toEqual(['#1']);
  });

  it('builds an OPTCbx preview with unmatched ids kept for manual review', async () => {
    const { service } = createService({
      optcbxImport: {
        parseExport: vi.fn().mockReturnValue({
          importedNumbers: [1001, 9999],
          duplicatesRemoved: 1,
        }),
      },
    });
    const preview = await service.buildPreviewFromOptcbxFile(
      new File(['{}'], 'favorites.json', { type: 'application/json' }),
    );

    expect(preview.sourceKind).toBe('optcbx-json');
    expect(preview.payload.characterIds).toEqual([1001]);
    expect(preview.payload.unmatchedEntries).toEqual(['9999']);
    expect(preview.duplicateCharacterCount).toBe(1);
  });

  it('applies a preview by updating an existing box and merging favorite ships', async () => {
    const { service, userState } = createService({
      userState: {
        favoriteShipIds: signal([9001]),
        characterBoxes: signal([
          {
            id: 'box-1',
            name: 'Main Box',
            characterIds: [1001],
            createdAt: '2026-04-20T10:00:00.000Z',
            updatedAt: '2026-04-20T10:00:00.000Z',
          },
        ]),
        getCharacterBoxById: vi.fn().mockReturnValue({
          id: 'box-1',
          name: 'Main Box',
          characterIds: [1001],
          createdAt: '2026-04-20T10:00:00.000Z',
          updatedAt: '2026-04-20T10:00:00.000Z',
        }),
      },
    });

    const summary = await service.applyPreview(
      {
        capturedAt: '2026-04-21T10:00:00.000Z',
        duplicateCharacterCount: 0,
        duplicateShipCount: 0,
        fileName: 'inventory.png',
        invalidCharacterCount: 0,
        invalidShipCount: 0,
        matchedCharacters: [],
        matchedShips: [],
        payload: {
          schemaVersion: 1,
          source: 'inventory-capture',
          capturedAt: '2026-04-21T10:00:00.000Z',
          characterIds: [1001, 1002],
          shipIds: [9002],
          unmatchedEntries: ['Ghost Boat'],
        },
        portraits: [],
        sourceKind: 'screenshot',
        suggestedBoxName: 'Inventory',
      },
      {
        boxName: 'Inventory',
        boxSelection: 'box-1',
      },
    );

    expect(userState.saveCharacterBox).toHaveBeenCalledWith({
      id: 'box-1',
      name: 'Main Box',
      characterIds: [1001, 1002],
    });
    expect(userState.setFavoriteShipIds).toHaveBeenCalledWith([9002, 9001]);
    expect(summary).toMatchObject({
      boxAction: 'updated',
      alreadyInBoxCount: 1,
      addedShipCount: 1,
      alreadyFavoritedShipCount: 0,
      unmatchedCount: 1,
    });
  });
});

function createService(overrides: {
  optcbxImport?: Partial<{
    parseExport: ReturnType<typeof vi.fn>;
  }>;
  repository?: Partial<{
    getAllCharacters: ReturnType<typeof vi.fn>;
    getCharactersByIds: ReturnType<typeof vi.fn>;
    getShips: ReturnType<typeof vi.fn>;
  }>;
  userState?: Partial<{
    ready: ReturnType<typeof vi.fn>;
    favoriteShipIds: ReturnType<typeof signal<number[]>>;
    characterBoxes: ReturnType<typeof signal<any[]>>;
    getCharacterBoxById: ReturnType<typeof vi.fn>;
    saveCharacterBox: ReturnType<typeof vi.fn>;
    setFavoriteShipIds: ReturnType<typeof vi.fn>;
  }>;
} = {}) {
  const repository = {
    getAllCharacters: vi.fn().mockResolvedValue([
      {
        id: 1001,
        name: 'Monkey D. Luffy',
        imageUrl: 'luffy.png',
      },
      {
        id: 1002,
        name: 'Roronoa Zoro',
        imageUrl: 'zoro.png',
      },
    ]),
    getCharactersByIds: vi.fn().mockImplementation(async (ids: number[]) =>
      [
        {
          id: 1001,
          name: 'Monkey D. Luffy',
          imageUrl: 'luffy.png',
        },
        {
          id: 1002,
          name: 'Roronoa Zoro',
          imageUrl: 'zoro.png',
        },
      ].filter((character) => ids.includes(character.id)),
    ),
    getShips: vi.fn().mockResolvedValue([
      {
        id: 9001,
        name: 'Going Merry',
      },
      {
        id: 9002,
        name: 'Thousand Sunny',
      },
    ]),
    ...overrides.repository,
  };
  const optcbxImport = {
    parseExport: vi.fn().mockReturnValue({
      importedNumbers: [1001],
      duplicatesRemoved: 0,
    }),
    ...overrides.optcbxImport,
  };
  const userState = {
    ready: vi.fn().mockResolvedValue(undefined),
    favoriteShipIds: signal([9001]),
    characterBoxes: signal([]),
    getCharacterBoxById: vi.fn().mockReturnValue(null),
    saveCharacterBox: vi.fn().mockResolvedValue(undefined),
    setFavoriteShipIds: vi.fn().mockResolvedValue(undefined),
    ...overrides.userState,
  };
  const boxScreenshot = { recognize: vi.fn() };
  const service = new InventoryCaptureImportService(
    repository as never,
    optcbxImport as never,
    userState as never,
    boxScreenshot as never,
  );

  return {
    service,
    boxScreenshot,
    repository,
    optcbxImport,
    userState,
  };
}
