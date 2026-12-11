import { Injectable } from '@angular/core';

import {
  type CharacterListItem,
  type ShipRecord,
} from '../models/optc.models';
import { BoxScreenshotRecognitionService } from './box-screenshot-recognition.service';
import { OptcbxImportService } from './optcbx-import.service';
import { OptcRepositoryService } from './optc-repository.service';
import { UserStateService } from './user-state.service';
import {
  buildInventoryCapturePayload,
  sanitizeInventoryCapturePayload,
  type InventoryCapturePayload,
} from '../../pages/settings/inventory-capture.utils';

interface CatalogCaches {
  characters: CharacterListItem[];
  charactersById: Map<number, CharacterListItem>;
}

/** One portrait of the screenshot: the characters it can be, and the one that will be imported. */
export interface InventoryCapturePortrait {
  position: number;
  cropDataUrl: string;
  candidates: CharacterListItem[];
  selectedId: number | null;
}

export interface InventoryCapturePreview {
  capturedAt: string;
  duplicateCharacterCount: number;
  duplicateShipCount: number;
  fileName: string;
  invalidCharacterCount: number;
  invalidShipCount: number;
  matchedCharacters: CharacterListItem[];
  matchedShips: ShipRecord[];
  payload: InventoryCapturePayload;
  /** Empty for an OPTCbx file, which names its characters by id. */
  portraits: InventoryCapturePortrait[];
  sourceKind: 'optcbx-json' | 'screenshot';
  suggestedBoxName: string;
}

export interface InventoryCaptureApplyOptions {
  boxName: string;
  boxSelection: string | 'new';
}

export interface InventoryCaptureApplySummary {
  addedShipCount: number;
  alreadyFavoritedShipCount: number;
  alreadyInBoxCount: number;
  boxAction: 'created' | 'skipped' | 'updated';
  boxName: string | null;
  matchedCharacterCount: number;
  matchedShipCount: number;
  unmatchedCount: number;
}

@Injectable({ providedIn: 'root' })
export class InventoryCaptureImportService {
  private catalogPromise: Promise<CatalogCaches> | null = null;

  public constructor(
    private readonly repository: OptcRepositoryService,
    private readonly optcbxImport: OptcbxImportService,
    private readonly userState: UserStateService,
    private readonly boxScreenshot: BoxScreenshotRecognitionService,
  ) {}

  public async buildPreviewFromOptcbxFile(file: File): Promise<InventoryCapturePreview> {
    const rawContent = await file.text();
    const parsedImport = this.optcbxImport.parseExport(rawContent);
    const catalogs = await this.getCatalogs();
    const matchedCharacters = await this.repository.getCharactersByIds(parsedImport.importedNumbers);
    const matchedIdSet = new Set(matchedCharacters.map((character) => character.id));
    const unmatchedEntries = parsedImport.importedNumbers
      .filter((characterId) => !matchedIdSet.has(characterId))
      .map((characterId) => String(characterId));
    const sanitized = sanitizeInventoryCapturePayload(
      buildInventoryCapturePayload(
        {
          characterIds: matchedCharacters.map((character) => character.id),
          shipIds: [],
          unmatchedEntries,
        },
        new Date().toISOString(),
      ),
    );

    return {
      capturedAt: sanitized.payload.capturedAt,
      duplicateCharacterCount: parsedImport.duplicatesRemoved + sanitized.duplicateCharacterCount,
      duplicateShipCount: sanitized.duplicateShipCount,
      fileName: file.name,
      invalidCharacterCount: sanitized.invalidCharacterCount,
      invalidShipCount: sanitized.invalidShipCount,
      matchedCharacters: sanitized.payload.characterIds
        .map((characterId) => catalogs.charactersById.get(characterId) ?? null)
        .filter((character): character is CharacterListItem => Boolean(character)),
      matchedShips: [],
      payload: sanitized.payload,
      portraits: [],
      sourceKind: 'optcbx-json',
      suggestedBoxName: this.buildSuggestedBoxName(file.name, 'Imported OPTCbx Box'),
    };
  }

  public async buildPreviewFromScreenshotFile(
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<InventoryCapturePreview> {
    const catalogs = await this.getCatalogs();
    const recognized = await this.boxScreenshot.recognize(file, catalogs.characters, onProgress);
    const portraits = recognized.map((portrait): InventoryCapturePortrait => {
      const candidates = portrait.candidateIds
        .map((characterId) => catalogs.charactersById.get(characterId) ?? null)
        .filter((character): character is CharacterListItem => Boolean(character));

      return {
        position: portrait.position,
        cropDataUrl: portrait.cropDataUrl,
        candidates,
        // Several candidates share the same art, so the choice is the player's.
        selectedId: candidates.length === 1 ? (candidates[0]?.id ?? null) : null,
      };
    });

    return this.buildScreenshotPreview(file.name, new Date().toISOString(), portraits);
  }

  /** The same preview with another choice for one portrait; `null` leaves that portrait out. */
  public selectPortraitCharacter(
    preview: InventoryCapturePreview,
    position: number,
    characterId: number | null,
  ): InventoryCapturePreview {
    return this.buildScreenshotPreview(
      preview.fileName,
      preview.capturedAt,
      preview.portraits.map((portrait) =>
        portrait.position === position ? { ...portrait, selectedId: characterId } : portrait,
      ),
    );
  }

  public async applyPreview(
    preview: InventoryCapturePreview,
    options: InventoryCaptureApplyOptions,
  ): Promise<InventoryCaptureApplySummary> {
    await this.userState.ready();

    const currentFavoriteShipIds = this.userState.favoriteShipIds();
    const importedShipIds = preview.payload.shipIds;
    const mergedShipIds = this.mergeShipIds(importedShipIds, currentFavoriteShipIds);
    const alreadyFavoritedShipCount = importedShipIds.filter((shipId) =>
      currentFavoriteShipIds.includes(shipId),
    ).length;

    if (mergedShipIds.length !== currentFavoriteShipIds.length) {
      await this.userState.setFavoriteShipIds(mergedShipIds);
    }

    const boxResult = await this.applyCharacterBoxPreview(preview, options);

    return {
      addedShipCount: importedShipIds.length - alreadyFavoritedShipCount,
      alreadyFavoritedShipCount,
      alreadyInBoxCount: boxResult.alreadyInBoxCount,
      boxAction: boxResult.action,
      boxName: boxResult.name,
      matchedCharacterCount: preview.payload.characterIds.length,
      matchedShipCount: importedShipIds.length,
      unmatchedCount: preview.payload.unmatchedEntries.length,
    };
  }

  private buildScreenshotPreview(
    fileName: string,
    capturedAt: string,
    portraits: InventoryCapturePortrait[],
  ): InventoryCapturePreview {
    const selected = new Map(
      portraits
        .flatMap(({ candidates, selectedId }) => candidates.filter(({ id }) => id === selectedId))
        .map((character) => [character.id, character] as const),
    );
    const sanitized = sanitizeInventoryCapturePayload(
      buildInventoryCapturePayload(
        {
          characterIds: portraits
            .map(({ selectedId }) => selectedId)
            .filter((characterId): characterId is number => characterId !== null),
          unmatchedEntries: portraits
            .filter(({ selectedId }) => selectedId === null)
            .map(({ position }) => `#${position}`),
        },
        capturedAt,
      ),
    );

    return {
      capturedAt: sanitized.payload.capturedAt,
      duplicateCharacterCount: sanitized.duplicateCharacterCount,
      duplicateShipCount: sanitized.duplicateShipCount,
      fileName,
      invalidCharacterCount: sanitized.invalidCharacterCount,
      invalidShipCount: sanitized.invalidShipCount,
      matchedCharacters: [...selected.values()],
      matchedShips: [],
      payload: sanitized.payload,
      portraits,
      sourceKind: 'screenshot',
      suggestedBoxName: this.buildSuggestedBoxName(fileName, 'Screenshot Import Box'),
    };
  }

  private async applyCharacterBoxPreview(
    preview: InventoryCapturePreview,
    options: InventoryCaptureApplyOptions,
  ): Promise<{ action: 'created' | 'skipped' | 'updated'; alreadyInBoxCount: number; name: string | null }> {
    if (!preview.payload.characterIds.length) {
      return {
        action: 'skipped',
        alreadyInBoxCount: 0,
        name: null,
      };
    }

    const normalizedBoxName = options.boxName.trim() || preview.suggestedBoxName;

    if (options.boxSelection !== 'new') {
      const existingBox = this.userState.getCharacterBoxById(options.boxSelection);

      if (existingBox) {
        const existingIds = new Set(existingBox.characterIds);
        const mergedCharacterIds = [
          ...existingBox.characterIds,
          ...preview.payload.characterIds.filter((characterId) => !existingIds.has(characterId)),
        ];

        await this.userState.saveCharacterBox({
          id: existingBox.id,
          name: existingBox.name,
          characterIds: mergedCharacterIds,
        });

        return {
          action: 'updated',
          alreadyInBoxCount: preview.payload.characterIds.filter((characterId) =>
            existingIds.has(characterId),
          ).length,
          name: existingBox.name,
        };
      }
    }

    await this.userState.saveCharacterBox({
      name: normalizedBoxName,
      characterIds: preview.payload.characterIds,
    });

    return {
      action: 'created',
      alreadyInBoxCount: 0,
      name: normalizedBoxName,
    };
  }

  private mergeShipIds(importedShipIds: number[], currentFavoriteShipIds: number[]): number[] {
    const nextFavoriteShipIds: number[] = [];
    const seenShipIds = new Set<number>();

    [...importedShipIds, ...currentFavoriteShipIds].forEach((shipId) => {
      if (!Number.isInteger(shipId) || shipId <= 0 || seenShipIds.has(shipId)) {
        return;
      }

      seenShipIds.add(shipId);
      nextFavoriteShipIds.push(shipId);
    });

    return nextFavoriteShipIds;
  }

  private async getCatalogs(): Promise<CatalogCaches> {
    this.catalogPromise ??= this.repository.getAllCharacters().then((characters) => ({
      characters,
      charactersById: new Map(characters.map((character) => [character.id, character] as const)),
    }));

    return this.catalogPromise;
  }

  private buildSuggestedBoxName(fileName: string, fallback: string): string {
    const fileStem = fileName.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim();

    if (!fileStem.length) {
      return fallback;
    }

    return fileStem
      .split(' ')
      .filter((part) => part.length > 0)
      .map((part) => part[0]!.toUpperCase() + part.slice(1))
      .join(' ');
  }
}
