import { Injectable } from '@angular/core';

import { InventoryCaptureImportError } from '../../pages/settings/inventory-capture.utils';
import { type CharacterListItem } from '../models/optc.models';
import {
  BOX_COLUMNS,
  BOX_FEATURE_REGION,
  BOX_FEATURE_SIZE,
  detectBoxPortraitSlots,
  pickBoxPortraitCandidates,
  toBoxPortraitFeature,
  type BoxPortraitSlot,
} from './box-screenshot.utils';

export interface RecognizedBoxPortrait {
  /** Reading order in the screenshot, from 1. */
  position: number;
  cropDataUrl: string;
  /** One id is a match, several share the same art, none is a portrait nobody recognised. */
  candidateIds: number[];
}

interface CatalogFeature {
  characterId: number;
  feature: Float32Array;
}

const MAX_SCREENSHOT_WIDTH = 1440;
const THUMBNAIL_BATCH_SIZE = 64;
/** With fewer thumbnails than this, a missing character would look like an unknown one. */
const MIN_LOADED_THUMBNAILS = 0.95;
const PLACEHOLDER_IMAGE_PATH = '/placeholders/';

/** Names the characters of a Character Box screenshot by their portraits. 1amndjnudtr. */
@Injectable({ providedIn: 'root' })
export class BoxScreenshotRecognitionService {
  private readonly thumbnailFeatures = new Map<string, Float32Array>();

  public async recognize(
    file: File,
    characters: CharacterListItem[],
    onProgress: (percent: number) => void = () => undefined,
  ): Promise<RecognizedBoxPortrait[]> {
    const screenshot = await this.drawScreenshot(file);
    const slots = detectBoxPortraitSlots(
      this.contextOf(screenshot).getImageData(0, 0, screenshot.width, screenshot.height),
    );

    if (!slots.length) {
      throw new InventoryCaptureImportError('management.inventoryCapture.errors.noPortraits');
    }

    const catalog = await this.loadCatalogFeatures(characters, onProgress);
    const read = slots.map((slot) => ({
      slot,
      candidateIds: pickBoxPortraitCandidates(
        this.featureOf(screenshot, slot.x, slot.y, slot.size, slot.size),
        catalog,
      ).map((candidate) => candidate.characterId),
    }));
    // The grid search repeats its rows over the whole image, header and menu included. Only the
    // rows between the first and the last recognised portrait are the box.
    const boxRows = read.filter((entry) => entry.candidateIds.length).map((entry) => entry.slot.row);

    if (!boxRows.length) {
      throw new InventoryCaptureImportError('management.inventoryCapture.errors.noPortraits');
    }

    const firstRow = Math.min(...boxRows);
    const lastRow = Math.max(...boxRows);

    return read
      .filter(({ slot }) => slot.row >= firstRow && slot.row <= lastRow)
      .map(({ slot, candidateIds }) => ({
        position: (slot.row - firstRow) * BOX_COLUMNS + slot.column + 1,
        cropDataUrl: this.cropOf(screenshot, slot),
        candidateIds,
      }));
  }

  private async loadCatalogFeatures(
    characters: CharacterListItem[],
    onProgress: (percent: number) => void,
  ): Promise<CatalogFeature[]> {
    const withArt = characters.filter(
      (character) => !`/${character.imageUrl}`.includes(PLACEHOLDER_IMAGE_PATH),
    );
    const features: CatalogFeature[] = [];

    onProgress(0);

    for (let start = 0; start < withArt.length; start += THUMBNAIL_BATCH_SIZE) {
      const batch = withArt.slice(start, start + THUMBNAIL_BATCH_SIZE);
      const loaded = await Promise.all(
        batch.map(async (character) => ({
          characterId: character.id,
          feature: await this.loadThumbnailFeature(character.imageUrl),
        })),
      );

      loaded.forEach(({ characterId, feature }) => {
        if (feature) {
          features.push({ characterId, feature });
        }
      });
      onProgress(Math.round(((start + batch.length) / withArt.length) * 100));
    }

    if (!features.length || features.length < withArt.length * MIN_LOADED_THUMBNAILS) {
      throw new InventoryCaptureImportError(
        'management.inventoryCapture.errors.thumbnailsUnavailable',
      );
    }

    return features;
  }

  /** `null` when the picture did not load. Not remembered, so a later try asks for it again. */
  private async loadThumbnailFeature(imageUrl: string): Promise<Float32Array | null> {
    const known = this.thumbnailFeatures.get(imageUrl);

    if (known) {
      return known;
    }

    try {
      const image = await this.loadImage(imageUrl);
      const feature = this.featureOf(image, 0, 0, image.width, image.height);

      this.thumbnailFeatures.set(imageUrl, feature);

      return feature;
    } catch {
      return null;
    }
  }

  private async drawScreenshot(file: File): Promise<HTMLCanvasElement> {
    const objectUrl = URL.createObjectURL(file);

    try {
      const image = await this.loadImage(objectUrl);
      const scale = Math.min(1, MAX_SCREENSHOT_WIDTH / image.width);
      const canvas = this.createCanvas(
        Math.round(image.width * scale),
        Math.round(image.height * scale),
      );

      this.contextOf(canvas).drawImage(image, 0, 0, canvas.width, canvas.height);

      return canvas;
    } catch {
      throw new InventoryCaptureImportError('management.inventoryCapture.errors.invalidImage');
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  private featureOf(
    source: HTMLCanvasElement | HTMLImageElement,
    x: number,
    y: number,
    width: number,
    height: number,
  ): Float32Array {
    const canvas = this.createCanvas(BOX_FEATURE_SIZE, BOX_FEATURE_SIZE);
    const context = this.contextOf(canvas);

    context.drawImage(
      source,
      x + width * BOX_FEATURE_REGION.x,
      y + height * BOX_FEATURE_REGION.y,
      width * BOX_FEATURE_REGION.width,
      height * BOX_FEATURE_REGION.height,
      0,
      0,
      BOX_FEATURE_SIZE,
      BOX_FEATURE_SIZE,
    );

    return toBoxPortraitFeature(
      context.getImageData(0, 0, BOX_FEATURE_SIZE, BOX_FEATURE_SIZE).data,
    );
  }

  private cropOf(screenshot: HTMLCanvasElement, slot: BoxPortraitSlot): string {
    const canvas = this.createCanvas(Math.round(slot.size), Math.round(slot.size));

    this.contextOf(canvas).drawImage(
      screenshot,
      slot.x,
      slot.y,
      slot.size,
      slot.size,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    return canvas.toDataURL('image/jpeg', 0.85);
  }

  private createCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');

    canvas.width = width;
    canvas.height = height;

    return canvas;
  }

  private contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const context = canvas.getContext('2d', { willReadFrequently: true });

    if (!context) {
      throw new Error('Unable to create image canvas.');
    }

    context.imageSmoothingQuality = 'high';

    return context;
  }

  private loadImage(source: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to load image from ${source}.`));
      image.src = source;
    });
  }
}
