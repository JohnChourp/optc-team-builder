import '@angular/compiler';
import { signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type LocalCharacterOverride } from '../../core/models/optc.models';
import { BrowserStoragePersistenceError } from '../../core/services/browser-storage-error.utils';
import { ErrorLogService } from '../../core/services/error-log.service';
import { UserDataTransferService } from '../../core/services/user-data-transfer.service';
import {
  captureJsonDownloads,
  readJsonDownloadPayload,
  restoreJsonDownloadCapture,
} from '../../testing/download-capture';
import { APP_VERSION } from '../../core/data/app-version.data';
import { InventoryCaptureImportError } from './inventory-capture.utils';
import { SettingsPage } from './settings.page';

vi.mock('@ionic/angular', () => ({
  IonSelect: class {},
  IonToggle: class {},
}));
vi.mock('@ionic/angular/ion-button', () => ({
  IonButton: class {},
}));
vi.mock('@ionic/angular/ion-buttons', () => ({
  IonButtons: class {},
}));
vi.mock('@ionic/angular/ion-content', () => ({
  IonContent: class {},
}));
vi.mock('@ionic/angular/ion-header', () => ({
  IonHeader: class {},
}));
vi.mock('@ionic/angular/ion-label', () => ({
  IonLabel: class {},
}));
vi.mock('@ionic/angular/ion-menu-button', () => ({
  IonMenuButton: class {},
}));
vi.mock('@ionic/angular/ion-select-option', () => ({
  IonSelectOption: class {},
}));
vi.mock('@ionic/angular/ion-spinner', () => ({
  IonSpinner: class {},
}));
vi.mock('@ionic/angular/ion-title', () => ({
  IonTitle: class {},
}));
vi.mock('@ionic/angular/ion-toolbar', () => ({
  IonToolbar: class {},
}));

describe('SettingsPage', () => {
  afterEach(() => {
    restoreJsonDownloadCapture();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the App and data card with a way into the FAQ', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/settings/settings.page.html'),
      'utf8',
    );

    expect(template).toContain('data-test="settings-about"');
    expect(template).toContain("t('about.title')");
    expect(template).toContain("t('about.appVersion')");
    expect(template).toContain("t('about.dataVersion')");
    expect(template).toContain("t('about.dataGenerated')");
    expect(template).toContain("t('about.characterCount')");
    expect(template).toContain("[routerLink]=\"['/tabs/faq']\"");
    // Every dataset fact falls back rather than printing an empty cell.
    expect(template.match(/t\('about\.unknown'\)/gu)).toHaveLength(3);
  });

  it('reports the version this build actually ships as', () => {
    const { page } = createPage();
    const packageVersion = (
      JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as {
        version: string;
      }
    ).version;

    expect(page.appVersion).toBe(APP_VERSION);
    expect(page.appVersion).toBe(packageVersion);
  });

  it('fills the dataset facts from the manifest on init', async () => {
    const { page, repository } = createPage();

    repository.getDatasetManifest.mockResolvedValue({
      schemaVersion: 1,
      generatedAt: '2026-09-11T22:49:45.997Z',
      sourceVersion: '36',
      characterCount: 4618,
      packs: [],
    });

    expect(page.datasetSummary()).toBeNull();

    await page.ngOnInit();

    expect(page.datasetSummary()).toEqual({
      sourceVersion: '36',
      generatedOn: '2026-09-11',
      characterCount: 4618,
    });
  });

  it('survives a manifest that cannot be loaded, leaving the rest of Settings up', async () => {
    const { page, repository } = createPage();

    repository.getDatasetManifest.mockRejectedValue(new Error('offline'));

    await expect(page.ngOnInit()).resolves.toBeUndefined();
    expect(page.datasetSummary()).toBeNull();
  });

  it('renders settings data management actions in the template', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/settings/settings.page.html'),
      'utf8',
    );

    expect(template).not.toContain("t('language.label')");
    expect(template).not.toContain("t('language.helper')");
    expect(template).not.toContain('[value]="activeLanguage()"');
    expect(template).not.toContain('(ionChange)="onLanguageChange($event)"');
    expect(template).not.toContain("'common.languages.' + language.id");
    expect(template).not.toContain('availableLanguages');
    expect(template).toContain("t('performance.title')");
    expect(template).toContain("t('performance.mode.label')");
    expect(template).toContain("t('performance.manualCount.label')");
    expect(template).toContain("t('performance.runtime.manualSelection'");
    expect(template).toContain("t('performance.runtime.manualCap'");
    expect(template).toContain("t('analytics.title')");
    expect(template).toContain("t('analytics.statusLabel')");
    expect(template).toContain("t('analytics.actions.accept')");
    expect(template).toContain("t('analytics.actions.reject')");
    expect(template).toContain("t('analytics.links.privacy')");
    expect(template).toContain("t('analytics.links.cookies')");
    expect(template).not.toContain("t('driveSync.title')");
    expect(template).not.toContain("t('driveSync.actions.openPage')");
    expect(template).not.toContain('[routerLink]="[\'/tabs/drive-sync\']"');
    expect(template).not.toContain("t('driveSync.actions.signIn')");
    expect(template).not.toContain("t('driveSync.actions.syncNow')");
    expect(template).not.toContain("t('driveSync.actions.signOut')");
    expect(template).not.toContain("t('driveSync.summary.localTitle')");
    expect(template).not.toContain("t('driveSync.summary.remoteTitle')");
    expect(template).not.toContain("t('driveSync.prompt.actions.uploadLocal')");
    expect(template).not.toContain("t('driveSync.prompt.actions.replaceCloud')");
    expect(template).not.toContain("t('driveSync.prompt.actions.replaceLocal')");
    expect(template).not.toContain("t('driveSync.prompt.actions.cancel')");
    expect(template).not.toContain('driveSync.account');
    expect(template).not.toContain("t('driveSync.scope')");
    expect(template).not.toContain("t('driveSync.localOnly')");
    expect(template).not.toContain("t('driveSync.actions.refresh')");
    expect(template).not.toContain("t('driveSync.actions.restore')");
    expect(template).not.toContain("t('driveSync.actions.openInDrive')");
    expect(template).toContain("t('sections.dataManagement')");
    expect(template).toContain("t('management.allData.export')");
    expect(template).toContain("t('management.allData.import')");
    expect(template).toContain("t('management.favorites.export')");
    expect(template).toContain("t('management.favorites.import')");
    expect(template).toContain("t('management.favorites.deleteAll')");
    expect(template).toContain("t('management.inventoryCapture.title')");
    expect(template).toContain("t('management.inventoryCapture.importOptcbx')");
    expect(template).toContain("t('management.inventoryCapture.importScreenshot')");
    expect(template).toContain("t('management.inventoryCapture.commit')");
    expect(template).toContain("t('management.favoriteShips.export')");
    expect(template).toContain("t('management.favoriteShips.import')");
    expect(template).toContain("t('management.favoriteShips.deleteAll')");
    expect(template).toContain("t('management.savedTeams.export')");
    expect(template).toContain("t('management.savedTeams.import')");
    expect(template).toContain("t('management.savedTeams.deleteAll')");
    expect(template).toContain("t('management.characterBoxes.export')");
    expect(template).toContain("t('management.characterBoxes.import')");
    expect(template).toContain("t('management.characterBoxes.deleteAll')");
    expect(template).toContain("t('management.savedEnemies.export')");
    expect(template).toContain("t('management.savedEnemies.import')");
    expect(template).toContain("t('management.savedEnemies.deleteAll')");
    expect(template).not.toContain("t('sections.commands')");
    expect(template).not.toContain("t('sections.packStatus')");
    expect(template).not.toContain('manifest()?.packs');
    expect(template).not.toContain('packState.installed');
    expect(template).not.toContain('npm run data:import:all');
  });

  it('exports all favorites through the shared OPTCbx payload helper', async () => {
    const { page, repository } = createPage();
    const downloads = captureJsonDownloads();

    await page.exportFavorites();

    expect(repository.getCharactersByIds).toHaveBeenCalledWith([1001, 1002]);
    await expect(readJsonDownloadPayload(downloads)).resolves.toEqual({
      characters: [
        { number: 1001, name: 'Luffy' },
        { number: 1002, name: 'Zoro' },
      ],
    });
  });

  it('exports all favorite ships from settings', async () => {
    const { page, repository } = createPage();
    const downloads = captureJsonDownloads();

    await page.exportFavoriteShips();

    expect(repository.getShips).toHaveBeenCalledOnce();
    await expect(readJsonDownloadPayload(downloads)).resolves.toMatchObject({
      schemaVersion: 1,
      source: 'favorite-ships',
      ships: [
        { id: 9001, name: 'Going Merry' },
        { id: 9002, name: 'Thousand Sunny' },
      ],
    });
  });

  it('exports all saved teams from offline management', async () => {
    const { page } = createPage();
    const downloads = captureJsonDownloads();

    page.exportSavedTeams();

    await expect(readJsonDownloadPayload(downloads)).resolves.toMatchObject({
      schemaVersion: 1,
      source: 'saved-teams',
      teams: expect.arrayContaining([
        expect.objectContaining({ id: 'team-1' }),
        expect.objectContaining({ id: 'team-2' }),
      ]),
    });
  });

  it('exports all character boxes from offline management', async () => {
    const { page } = createPage();
    const downloads = captureJsonDownloads();

    page.exportCharacterBoxes();

    await expect(readJsonDownloadPayload(downloads)).resolves.toMatchObject({
      schemaVersion: 1,
      source: 'character-boxes',
      boxes: expect.arrayContaining([
        expect.objectContaining({ id: 'box-1' }),
        expect.objectContaining({ id: 'box-2' }),
      ]),
    });
  });

  it('exports all saved enemies from offline management', async () => {
    const { page } = createPage();
    const downloads = captureJsonDownloads();

    page.exportSavedEnemies();

    await expect(readJsonDownloadPayload(downloads)).resolves.toMatchObject({
      schemaVersion: 1,
      source: 'saved-enemies',
      enemies: expect.arrayContaining([
        expect.objectContaining({ id: 'enemy-1' }),
        expect.objectContaining({ id: 'enemy-2' }),
      ]),
    });
  });

  it('exports all local data through the nested bundle helper', async () => {
    const { page, repository } = createPage();
    const downloads = captureJsonDownloads();

    await page.exportAll();

    expect(repository.getCharactersByIds).toHaveBeenCalledWith([1001, 1002]);
    expect(repository.getShips).toHaveBeenCalledOnce();
    await expect(readJsonDownloadPayload(downloads)).resolves.toMatchObject({
      schemaVersion: 1,
      source: 'all-data',
      favorites: {
        characters: [
          { number: 1001, name: 'Luffy' },
          { number: 1002, name: 'Zoro' },
        ],
      },
      favoriteShips: expect.objectContaining({
        source: 'favorite-ships',
        ships: [
          { id: 9001, name: 'Going Merry' },
          { id: 9002, name: 'Thousand Sunny' },
        ],
      }),
      characterBoxes: expect.objectContaining({
        source: 'character-boxes',
        boxes: expect.arrayContaining([
          expect.objectContaining({ id: 'box-1' }),
          expect.objectContaining({ id: 'box-2' }),
        ]),
      }),
      savedTeams: expect.objectContaining({
        source: 'saved-teams',
      }),
      savedRumbleTeams: expect.objectContaining({
        source: 'saved-rumble-teams',
      }),
      savedEnemies: expect.objectContaining({
        source: 'saved-enemies',
      }),
    });
  });

  it('imports favorites directly from offline management', async () => {
    const { page, optcbxImport, userState } = createPage();

    optcbxImport.buildMergeImportResult.mockResolvedValue({
      matchedIds: [1003, 1004],
      unmatchedIds: [9999],
      duplicatesRemoved: 1,
      addedCount: 2,
      alreadyFavoritedCount: 0,
    });
    optcbxImport.mergeFavoriteIds.mockReturnValue([1003, 1004, 1001, 1002]);

    await page.onFavoritesFileSelected(
      createFileEvent(
        buildFile(
          'favorites.json',
          JSON.stringify({
            characters: [
              { number: 1003, name: 'Nami' },
              { number: 1004, name: 'Sanji' },
            ],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.setFavoriteCharacterIds).toHaveBeenCalledWith([1003, 1004, 1001, 1002]);
    expect(page.favoritesFeedback()).toMatchObject({
      tone: 'warning',
    });
  });

  it('builds an inventory preview from an OPTCbx file without mutating state', async () => {
    const { page, inventoryCaptureImport, userState } = createPage();

    inventoryCaptureImport.buildPreviewFromOptcbxFile.mockResolvedValue({
      capturedAt: '2026-04-21T10:00:00.000Z',
      duplicateCharacterCount: 0,
      duplicateShipCount: 0,
      fileName: 'inventory.json',
      invalidCharacterCount: 0,
      invalidShipCount: 0,
      matchedCharacters: [],
      matchedShips: [],
      payload: {
        schemaVersion: 1,
        source: 'inventory-capture',
        capturedAt: '2026-04-21T10:00:00.000Z',
        characterIds: [1003, 1004],
        shipIds: [9003],
        unmatchedEntries: ['Ghost Ship'],
      },
      portraits: [],
      sourceKind: 'optcbx-json',
      suggestedBoxName: 'Imported Box',
    });

    await page.onInventoryOptcbxFileSelected(createFileEvent(buildFile('inventory.json', '{}')), {
      value: '',
    } as HTMLInputElement);

    expect(inventoryCaptureImport.buildPreviewFromOptcbxFile).toHaveBeenCalledOnce();
    expect(page.inventoryCapturePreview()).toMatchObject({
      sourceKind: 'optcbx-json',
      payload: {
        characterIds: [1003, 1004],
        shipIds: [9003],
      },
    });
    expect(page.inventoryCaptureBoxName()).toBe('Imported Box');
    expect(userState.saveCharacterBox).not.toHaveBeenCalled();
    expect(userState.setFavoriteShipIds).not.toHaveBeenCalled();
  });

  it('commits an inventory preview through the shared import service', async () => {
    const { page, inventoryCaptureImport } = createPage();

    page.inventoryCapturePreview.set({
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
        characterIds: [1001],
        shipIds: [9002],
        unmatchedEntries: [],
      },
      portraits: [],
      sourceKind: 'screenshot',
      suggestedBoxName: 'Screenshot Box',
    });
    page.inventoryCaptureBoxSelection.set('new');
    page.inventoryCaptureBoxName.set('Screenshot Box');
    inventoryCaptureImport.applyPreview.mockResolvedValue({
      addedShipCount: 1,
      alreadyFavoritedShipCount: 0,
      alreadyInBoxCount: 0,
      boxAction: 'created',
      boxName: 'Screenshot Box',
      matchedCharacterCount: 1,
      matchedShipCount: 1,
      unmatchedCount: 0,
    });

    await page.commitInventoryCapture();

    expect(inventoryCaptureImport.applyPreview).toHaveBeenCalledWith(
      expect.objectContaining({
        fileName: 'inventory.png',
      }),
      {
        boxName: 'Screenshot Box',
        boxSelection: 'new',
      },
    );
    expect(page.inventoryCapturePreview()).toBeNull();
    expect(page.inventoryCaptureFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('says the app could not load its portraits instead of blaming the screenshot', async () => {
    const { page, inventoryCaptureImport } = createPage();

    const failWith = async (key: string) => {
      inventoryCaptureImport.buildPreviewFromScreenshotFile.mockRejectedValueOnce(
        new InventoryCaptureImportError(`management.inventoryCapture.errors.${key}`),
      );
      await page.onInventoryScreenshotFileSelected(createFileEvent(buildFile('box.png', 'x')), {
        value: '',
      } as HTMLInputElement);

      return page.inventoryCaptureFeedback()?.details.join(' ') ?? '';
    };

    const missingThumbnails = await failWith('thumbnailsUnavailable');

    expect(missingThumbnails).toContain('loadFailed');
    expect(missingThumbnails).not.toContain('recognitionFailed');
    expect(await failWith('noPortraits')).toContain('recognitionFailed');
    expect(page.inventoryCaptureProgress()).toBeNull();
  });

  it('applies the choice of a portrait to the preview', () => {
    const { page, inventoryCaptureImport } = createPage();
    const preview = { fileName: 'box.png', payload: { characterIds: [], shipIds: [], unmatchedEntries: ['#1'] } };
    const chosen = { ...preview, payload: { characterIds: [1001], shipIds: [], unmatchedEntries: [] } };

    page.inventoryCapturePreview.set(preview as never);
    inventoryCaptureImport.selectPortraitCharacter.mockReturnValue(chosen);
    page.onInventoryCapturePortraitChange(1, 1001);

    expect(inventoryCaptureImport.selectPortraitCharacter).toHaveBeenCalledWith(preview, 1, 1001);
    expect(page.inventoryCapturePreview()).toBe(chosen);
    expect(page.inventoryCaptureFeedback()).toMatchObject({ tone: 'success' });

    page.onInventoryCapturePortraitChange(1, null);

    expect(inventoryCaptureImport.selectPortraitCharacter).toHaveBeenLastCalledWith(chosen, 1, null);
  });

  it('imports favorite ships from settings and ignores duplicate or unknown ids', async () => {
    const { page, repository, userState } = createPage();

    await page.onFavoriteShipsFileSelected(
      createFileEvent(
        buildFile(
          'favorite-ships.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'favorite-ships',
            exportedAt: '2026-04-12T09:00:00.000Z',
            ships: [
              { id: 9002, name: 'Thousand Sunny' },
              { id: 9999, name: 'Ghost Ship' },
              { id: 9002, name: 'Duplicate Thousand Sunny' },
              { id: 9003, name: 'Shark Superb' },
            ],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(repository.getShips).toHaveBeenCalledOnce();
    expect(userState.setFavoriteShipIds).toHaveBeenCalledWith([9002, 9003, 9001]);
    expect(page.favoriteShipsFeedback()).toMatchObject({
      tone: 'warning',
    });
  });

  it('imports saved teams from offline management and sanitizes unknown slots', async () => {
    const { page, repository, userState } = createPage();

    await page.onSavedTeamsFileSelected(
      createFileEvent(
        buildFile(
          'saved-teams.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'saved-teams',
            exportedAt: '2026-04-12T09:00:00.000Z',
            teams: [
              {
                id: 'team-imported',
                name: 'Imported Team',
                notes: '',
                shipId: null,
                slots: [1001, 999999, null, null, null, null],
                createdAt: '2026-04-12T09:00:00.000Z',
                updatedAt: '2026-04-12T09:00:00.000Z',
              },
            ],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(repository.getCharactersByIds).toHaveBeenCalledWith([1001, 999999]);
    expect(userState.mergeImportedTeams).toHaveBeenCalledWith([
      expect.objectContaining({
        id: 'team-imported',
        slots: [1001, null, null, null, null, null],
      }),
    ]);
    expect(page.savedTeamsFeedback()).toMatchObject({
      tone: 'warning',
    });
  });

  it('shows safe saved-team import diagnostics from offline management failures', async () => {
    const { page } = createPage();

    await page.onSavedTeamsFileSelected(
      createFileEvent(buildFile('saved-teams.json', '{"schemaVersion":')),
      { value: '' } as HTMLInputElement,
    );

    expect(page.savedTeamsFeedback()).toEqual({
      tone: 'error',
      title: 'Import failed',
      details: [
        'what.invalidFile',
        'The selected file is not valid JSON.',
        'Diagnostic code: SAVED_TEAMS_INVALID_JSON.',
        'Recovery for import.recovery.invalidJson',
        'safety.safe',
        'action.invalidFile',
      ],
    });
  });

  it('shows storage diagnostics when browser quota blocks offline saved-team import', async () => {
    const { page, userState } = createPage();

    userState.mergeImportedTeams.mockRejectedValueOnce(
      new BrowserStoragePersistenceError('BROWSER_STORAGE_QUOTA_EXCEEDED'),
    );

    await page.onSavedTeamsFileSelected(
      createFileEvent(
        buildFile(
          'saved-teams.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'saved-teams',
            exportedAt: '2026-04-12T09:00:00.000Z',
            teams: [createTeam('team-imported', [1001, null, null, null, null, null])],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(page.savedTeamsFeedback()).toEqual({
      tone: 'error',
      title: 'Import failed',
      details: [
        'what.storageQuota',
        'Browser storage is full.',
        'Diagnostic code: BROWSER_STORAGE_QUOTA_EXCEEDED.',
        'Recovery for storageFailures.recovery.quota',
        'safety.lost',
        'action.storageQuota',
      ],
    });
  });

  it('imports character boxes from settings and sanitizes unknown character ids', async () => {
    const { page, repository, userState } = createPage();

    await page.onCharacterBoxesFileSelected(
      createFileEvent(
        buildFile(
          'character-boxes.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'character-boxes',
            exportedAt: '2026-04-12T09:00:00.000Z',
            boxes: [
              {
                id: 'box-imported',
                name: 'Imported Box',
                characterIds: [1001, 999999, 1002],
                createdAt: '2026-04-12T09:00:00.000Z',
                updatedAt: '2026-04-12T09:00:00.000Z',
              },
            ],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(repository.getCharactersByIds).toHaveBeenCalledWith([1001, 999999, 1002]);
    expect(userState.mergeImportedCharacterBoxes).toHaveBeenCalledWith([
      expect.objectContaining({
        id: 'box-imported',
        characterIds: [1001, 1002],
      }),
    ]);
    expect(page.characterBoxesFeedback()).toMatchObject({
      tone: 'warning',
    });
  });

  it('imports saved enemies from offline management', async () => {
    const { page, userState } = createPage();

    await page.onSavedEnemiesFileSelected(
      createFileEvent(
        buildFile(
          'saved-enemies.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'saved-enemies',
            exportedAt: '2026-04-12T09:00:00.000Z',
            enemies: [
              {
                id: 'enemy-imported',
                name: 'Imported Enemy',
                notes: '',
                rawEnemyText: '',
                imageDataUrl: null,
                selectedTypes: ['DEX'],
                selectedClasses: ['Fighter'],
                requiredAbilities: [],
                enemyMechanics: [],
                requireAllSelectedTypesInTeam: false,
                requireAllSelectedClassesPerCharacter: false,
                createdAt: '2026-04-12T09:00:00.000Z',
                updatedAt: '2026-04-12T09:00:00.000Z',
              },
            ],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.mergeImportedEnemies).toHaveBeenCalledWith([
      expect.objectContaining({
        id: 'enemy-imported',
      }),
    ]);
    expect(page.savedEnemiesFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('imports a full all-data bundle from settings', async () => {
    const { page, optcbxImport, userState } = createPage();

    optcbxImport.buildMergeImportResult.mockResolvedValue({
      matchedIds: [1003],
      unmatchedIds: [],
      duplicatesRemoved: 0,
      addedCount: 1,
      alreadyFavoritedCount: 0,
    });
    optcbxImport.mergeFavoriteIds.mockReturnValue([1003, 1001, 1002]);

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'all-data.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'all-data',
            exportedAt: '2026-04-12T09:00:00.000Z',
            favorites: {
              characters: [{ number: 1003, name: 'Nami' }],
            },
            favoriteShips: {
              schemaVersion: 1,
              source: 'favorite-ships',
              exportedAt: '2026-04-12T09:00:00.000Z',
              ships: [{ id: 9003, name: 'Shark Superb' }],
            },
            characterBoxes: {
              schemaVersion: 1,
              source: 'character-boxes',
              exportedAt: '2026-04-12T09:00:00.000Z',
              boxes: [createBox('box-imported', [1001, 1002])],
            },
            savedTeams: {
              schemaVersion: 1,
              source: 'saved-teams',
              exportedAt: '2026-04-12T09:00:00.000Z',
              teams: [createTeam('team-imported', [1001, null, null, null, null, null])],
            },
            savedEnemies: {
              schemaVersion: 1,
              source: 'saved-enemies',
              exportedAt: '2026-04-12T09:00:00.000Z',
              enemies: [createEnemy('enemy-imported')],
            },
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.setFavoriteCharacterIds).toHaveBeenCalledWith([1003, 1001, 1002]);
    expect(userState.setFavoriteShipIds).toHaveBeenCalledWith([9003, 9001, 9002]);
    expect(userState.mergeImportedCharacterBoxes).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'box-imported' }),
    ]);
    expect(userState.mergeImportedTeams).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'team-imported' }),
    ]);
    expect(userState.mergeImportedEnemies).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'enemy-imported' }),
    ]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('imports a raw favorites export through import all', async () => {
    const { page, optcbxImport, userState } = createPage();

    optcbxImport.buildMergeImportResult.mockResolvedValue({
      matchedIds: [1004],
      unmatchedIds: [],
      duplicatesRemoved: 0,
      addedCount: 1,
      alreadyFavoritedCount: 0,
    });
    optcbxImport.mergeFavoriteIds.mockReturnValue([1004, 1001, 1002]);

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'favorites.json',
          JSON.stringify({
            characters: [{ number: 1004, name: 'Sanji' }],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.setFavoriteCharacterIds).toHaveBeenCalledWith([1004, 1001, 1002]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('imports a favorite ships export through import all', async () => {
    const { page, userState } = createPage();

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'favorite-ships.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'favorite-ships',
            exportedAt: '2026-04-12T09:00:00.000Z',
            ships: [{ id: 9003, name: 'Shark Superb' }],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.setFavoriteShipIds).toHaveBeenCalledWith([9003, 9001, 9002]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('imports a single saved team export through import all', async () => {
    const { page, userState } = createPage();

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'saved-team.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'saved-teams',
            exportedAt: '2026-04-12T09:00:00.000Z',
            teams: [createTeam('team-single', [1001, null, null, null, null, null])],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.mergeImportedTeams).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'team-single' }),
    ]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('shows storage diagnostics when import all detects a saved-team persistence failure', async () => {
    const { page, userState } = createPage();

    userState.mergeImportedTeams.mockRejectedValueOnce(
      new BrowserStoragePersistenceError('BROWSER_STORAGE_QUOTA_EXCEEDED'),
    );

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'saved-team.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'saved-teams',
            exportedAt: '2026-04-12T09:00:00.000Z',
            teams: [createTeam('team-single', [1001, null, null, null, null, null])],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(page.allDataFeedback()).toEqual({
      tone: 'error',
      title: 'All data import failed',
      details: [
        'what.storageQuota',
        'Browser storage is full.',
        'Diagnostic code: BROWSER_STORAGE_QUOTA_EXCEEDED.',
        'Recovery for storageFailures.recovery.quota',
        'safety.lost',
        'action.storageQuota',
      ],
    });
  });

  it('imports a single character boxes export through import all', async () => {
    const { page, userState } = createPage();

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'character-boxes.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'character-boxes',
            exportedAt: '2026-04-12T09:00:00.000Z',
            boxes: [createBox('box-single', [1001, 1002])],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.mergeImportedCharacterBoxes).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'box-single' }),
    ]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('imports a single saved enemy export through import all', async () => {
    const { page, userState } = createPage();

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'saved-enemy.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'saved-enemies',
            exportedAt: '2026-04-12T09:00:00.000Z',
            enemies: [createEnemy('enemy-single')],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.mergeImportedEnemies).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'enemy-single' }),
    ]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'success',
    });
  });

  it('keeps importing valid sections when a bundle has warnings', async () => {
    const { page, userState } = createPage();

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'all-data-warning.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'all-data',
            exportedAt: '2026-04-12T09:00:00.000Z',
            favoriteShips: {
              schemaVersion: 1,
              source: 'favorite-ships',
              exportedAt: '2026-04-12T09:00:00.000Z',
              ships: [
                { id: 9003, name: 'Shark Superb' },
                { id: 9999, name: 'Ghost Ship' },
              ],
            },
            savedTeams: {
              schemaVersion: 1,
              source: 'saved-teams',
              exportedAt: '2026-04-12T09:00:00.000Z',
              teams: [createTeam('team-warning', [1001, null, null, null, null, null])],
            },
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.setFavoriteShipIds).toHaveBeenCalledWith([9003, 9001, 9002]);
    expect(userState.mergeImportedTeams).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'team-warning' }),
    ]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'warning',
    });
  });

  it('continues importing valid sections when one bundle section fails', async () => {
    const { page, userState } = createPage();

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'all-data-partial-failure.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'all-data',
            exportedAt: '2026-04-12T09:00:00.000Z',
            favoriteShips: 42,
            savedEnemies: {
              schemaVersion: 1,
              source: 'saved-enemies',
              exportedAt: '2026-04-12T09:00:00.000Z',
              enemies: [createEnemy('enemy-valid')],
            },
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(userState.mergeImportedEnemies).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'enemy-valid' }),
    ]);
    expect(page.allDataFeedback()).toMatchObject({
      tone: 'warning',
    });
  });

  it('shows storage diagnostics when all-data saved teams fail persistence', async () => {
    const { page, userState } = createPage();

    userState.mergeImportedTeams.mockRejectedValueOnce(
      new BrowserStoragePersistenceError('BROWSER_STORAGE_QUOTA_EXCEEDED'),
    );

    await page.onAllDataFileSelected(
      createFileEvent(
        buildFile(
          'all-data-storage-failure.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'all-data',
            exportedAt: '2026-04-12T09:00:00.000Z',
            savedTeams: {
              schemaVersion: 1,
              source: 'saved-teams',
              exportedAt: '2026-04-12T09:00:00.000Z',
              teams: [createTeam('team-quota', [1001, null, null, null, null, null])],
            },
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(page.allDataFeedback()).toEqual({
      tone: 'error',
      title: 'All data import failed',
      details: [
        'Loaded from all-data-storage-failure.json.',
        'Saved Teams: Browser storage is full.',
        'Saved Teams: Diagnostic code: BROWSER_STORAGE_QUOTA_EXCEEDED.',
        'Saved Teams: Recovery for storageFailures.recovery.quota',
      ],
    });
  });

  it('confirms before deleting all favorite ships', async () => {
    const confirmSpy = vi.fn().mockReturnValue(true);
    vi.stubGlobal('confirm', confirmSpy);
    const { page, userState } = createPage();

    await page.deleteAllFavoriteShips();

    expect(confirmSpy).toHaveBeenCalledOnce();
    expect(userState.clearAllFavoriteShipIds).toHaveBeenCalledOnce();
  });

  it('confirms before deleting all saved teams', async () => {
    const confirmSpy = vi.fn().mockReturnValue(true);
    vi.stubGlobal('confirm', confirmSpy);
    const { page, userState } = createPage();

    await page.deleteAllSavedTeams();

    expect(confirmSpy).toHaveBeenCalledOnce();
    expect(userState.clearAllSavedTeams).toHaveBeenCalledOnce();
  });

  it('lists every locally edited character with what the edit changed', async () => {
    const { page, characterOverrideState } = createPage();

    characterOverrideState.overrides.set([
      createOverride(1001, { name: 'My Luffy', updatedAt: '2026-05-01T10:00:00.000Z' }),
      createOverride(1002, { maxAtk: 1400, updatedAt: '2026-05-02T10:00:00.000Z' }),
    ]);
    await page.refreshCharacterOverrideDiffs();

    const diffs = page.characterOverrideDiffs();

    // Newest edit first.
    expect(diffs.map((diff) => diff.characterId)).toEqual([1002, 1001]);
    expect(diffs[1].changes).toContainEqual({ field: 'name', from: 'Luffy', to: 'My Luffy' });
    expect(diffs[0].changes).toContainEqual({ field: 'maxAtk', from: '\u2014', to: '1400' });
  });

  /*
   * 1amndjnv1az (6.18). Until the dataset rows are read, an edit's character is unknown. The card
   * used to list every edit as "no longer in the app data" for about 600 ms, then jump.
   */
  it('waits for the dataset rows before listing edits, and then lists them', async () => {
    const { page, repository, characterOverrideState } = createPage();
    let releaseRead: () => void = () => undefined;
    const readHeld = new Promise<void>((resolve) => {
      releaseRead = resolve;
    });
    const readRows = repository.getCharactersByIds.getMockImplementation();

    repository.getCharactersByIds.mockImplementation(async (...args: [number[]]) => {
      await readHeld;

      return readRows?.(...args) ?? [];
    });
    characterOverrideState.overrides.set([createOverride(1002, { maxAtk: 1400 })]);

    expect(page.characterOverrideDiffsLoading()).toBe(true);

    const refreshed = page.refreshCharacterOverrideDiffs();

    expect(page.characterOverrideDiffsLoading()).toBe(true);
    // The edit keeps its row while it waits, so the card does not change shape when the rows arrive.
    expect([...page.characterOverridePendingIds()]).toEqual([1002]);
    expect(page.characterOverrideDiffs().map((diff) => diff.characterId)).toEqual([1002]);

    releaseRead();
    await refreshed;

    expect(page.characterOverrideDiffsLoading()).toBe(false);
    expect(page.characterOverridePendingIds().size).toBe(0);
    expect(page.characterOverrideDiffs()[0]).toMatchObject({
      characterId: 1002,
      datasetMissing: false,
    });
  });

  it('says per row that an edit is being compared, not that its character is gone', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/settings/settings.page.html'),
      'utf8',
    );
    const row = template.match(
      /@for \(diff of characterOverrideDiffs\(\)[\s\S]*?<\/li>/u,
    )?.[0] ?? '';

    expect(template).toContain('[attr.aria-busy]="characterOverrideDiffsLoading()"');
    expect(template).toMatch(
      /<p class="visually-hidden" role="status">\s*@if \(characterOverrideDiffsLoading\(\)\)/u,
    );
    expect(row.indexOf('characterOverridePendingIds().has(diff.characterId)')).toBeGreaterThan(-1);
    expect(row.indexOf('characterOverridePendingIds().has(diff.characterId)')).toBeLessThan(
      row.indexOf('diff.datasetMissing'),
    );
  });

  it('stops waiting when the dataset read fails, and lists the edits without it', async () => {
    const { page, repository, characterOverrideState } = createPage();

    repository.getCharactersByIds.mockRejectedValue(new Error('read failed'));
    characterOverrideState.overrides.set([createOverride(1002, { maxAtk: 1400 })]);
    await page.refreshCharacterOverrideDiffs();

    expect(page.characterOverrideDiffsLoading()).toBe(false);
    expect(page.characterOverrideDiffs()[0]).toMatchObject({ datasetMissing: true });
  });

  /*
   * 1amndjnv1az (6.19). The real repository applies a Local edit to every row it reads unless asked
   * not to. Read that way the edit is compared with itself, and the list says nothing changed.
   */
  it('compares each edit with the dataset as shipped, not with the edited row', async () => {
    const { page, repository, characterOverrideState } = createPage();
    const override = createOverride(1002, { maxAtk: 1400 });

    repository.getCharactersByIds.mockImplementation(
      async (ids: number[], options?: { withOverrides?: boolean }) =>
        ids.map((id) => ({
          id,
          name: 'Zoro',
          stats: {
            max: { atk: options?.withOverrides === false ? 1200 : override.maxAtk },
          },
        })),
    );
    characterOverrideState.overrides.set([override]);
    await page.refreshCharacterOverrideDiffs();

    expect(repository.getCharactersByIds).toHaveBeenCalledWith([1002], { withOverrides: false });
    expect(page.characterOverrideDiffs()[0]?.changes).toContainEqual({
      field: 'maxAtk',
      from: '1200',
      to: '1400',
    });
  });

  /*
   * The dataset map is fetched, so an override whose row was never looked up
   * is indistinguishable from one whose character is genuinely gone. Both
   * import paths refresh; this proves the single-card one does.
   */
  it('refreshes the dataset comparison after importing character overrides', async () => {
    const { page, repository, userDataTransfer, characterOverrideState } = createPage();

    vi.spyOn(userDataTransfer, 'importCharacterOverridesPayload').mockImplementation(async () => {
      characterOverrideState.overrides.set([createOverride(1002, { name: 'My Zoro' })]);

      return {
        addedCount: 1,
        duplicateCharacterIdCount: 0,
        invalidOverrideCount: 0,
        unknownCharacterIdCount: 0,
        updatedCount: 0,
      };
    });
    repository.getCharactersByIds.mockClear();

    await page.onCharacterOverridesFileSelected(
      createFileEvent(
        buildFile(
          'overrides.json',
          JSON.stringify({
            schemaVersion: 1,
            source: 'character-overrides',
            exportedAt: '2026-05-02T10:00:00.000Z',
            overrides: [createOverride(1002, { name: 'My Zoro' })],
          }),
        ),
      ),
      { value: '' } as HTMLInputElement,
    );

    expect(repository.getCharactersByIds).toHaveBeenCalledWith([1002], { withOverrides: false });
    expect(page.characterOverrideDiffs()[0]).toMatchObject({
      characterId: 1002,
      datasetMissing: false,
    });
  });

  it('keeps an override whose character left the dataset, and says so', async () => {
    const { page, characterOverrideState } = createPage();

    characterOverrideState.overrides.set([createOverride(999999, { name: 'Retired unit' })]);
    await page.refreshCharacterOverrideDiffs();

    expect(page.characterOverrideDiffs()).toEqual([
      {
        characterId: 999999,
        name: 'Retired unit',
        updatedAt: '2026-05-01T10:00:00.000Z',
        changes: [],
        datasetMissing: true,
      },
    ]);
  });

  it('confirms before reverting a single character override', async () => {
    const confirmSpy = vi.fn().mockReturnValue(true);
    vi.stubGlobal('confirm', confirmSpy);
    const { page, characterOverrideState } = createPage();

    characterOverrideState.overrides.set([
      createOverride(1001, { name: 'My Luffy' }),
      createOverride(1002, { name: 'My Zoro' }),
    ]);
    await page.refreshCharacterOverrideDiffs();
    await page.revertCharacterOverride(1001);

    expect(confirmSpy).toHaveBeenCalledOnce();
    expect(characterOverrideState.deleteOverride).toHaveBeenCalledWith(1001);
    expect(page.characterOverrideDiffs().map((diff) => diff.characterId)).toEqual([1002]);
  });

  it('reverts nothing when the confirmation is declined', async () => {
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false));
    const { page, characterOverrideState } = createPage();

    characterOverrideState.overrides.set([createOverride(1001, { name: 'My Luffy' })]);
    await page.refreshCharacterOverrideDiffs();
    await page.revertCharacterOverride(1001);

    expect(characterOverrideState.deleteOverride).not.toHaveBeenCalled();
    expect(page.characterOverrideDiffs()).toHaveLength(1);
  });

  it('empties the list when every override is reverted at once', async () => {
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
    const { page, characterOverrideState } = createPage();

    characterOverrideState.overrides.set([
      createOverride(1001, { name: 'My Luffy' }),
      createOverride(1002, { name: 'My Zoro' }),
    ]);
    await page.refreshCharacterOverrideDiffs();
    await page.deleteAllCharacterOverrides();

    expect(characterOverrideState.clearAllOverrides).toHaveBeenCalledOnce();
    expect(page.characterOverrideDiffs()).toEqual([]);
  });

  it('confirms before deleting all character boxes', async () => {
    const confirmSpy = vi.fn().mockReturnValue(true);
    vi.stubGlobal('confirm', confirmSpy);
    const { page, userState } = createPage();

    await page.deleteAllCharacterBoxes();

    expect(confirmSpy).toHaveBeenCalledOnce();
    expect(userState.clearAllCharacterBoxes).toHaveBeenCalledOnce();
  });

  it('updates the auto team builder worker mode from settings', async () => {
    const { page, userState } = createPage();

    await page.onAutoTeamBuilderWorkerModeChange({ detail: { value: 'manual' } } as CustomEvent<{
      value?: 'auto' | 'manual' | null;
    }>);

    expect(userState.setAutoTeamBuilderWorkerPreference).toHaveBeenCalledWith({
      mode: 'manual',
      manualCount: 7,
    });
  });

  it('updates the manual worker count from settings', async () => {
    const { page, userState } = createPage();

    await page.onAutoTeamBuilderManualWorkerCountChange({ detail: { value: 4 } } as CustomEvent<{
      value?: number | string | null;
    }>);

    expect(userState.setAutoTeamBuilderWorkerPreference).toHaveBeenCalledWith({
      mode: 'auto',
      manualCount: 4,
    });
  });

  it('limits manual worker options to the live 65% device cap', () => {
    const { page } = createPage();

    expect(page.autoTeamBuilderAvailableWorkerCounts()).toEqual([1, 2, 3, 4, 5]);
  });

  it('accepts analytics consent from settings', async () => {
    const { page, analyticsConsentService } = createPage();

    await page.acceptAnalyticsConsent();

    expect(analyticsConsentService.accept).toHaveBeenCalledOnce();
  });

  it('rejects analytics consent from settings', async () => {
    const { page, analyticsConsentService } = createPage();

    await page.rejectAnalyticsConsent();

    expect(analyticsConsentService.reject).toHaveBeenCalledOnce();
  });
});

function createPage() {
  const favoriteIds = signal([1001, 1002]);
  const favoriteShipIds = signal([9001, 9002]);
  const characterBoxes = signal([createBox('box-1', [1001, 1002]), createBox('box-2', [1002])]);
  const characterOverrides = signal<LocalCharacterOverride[]>([]);
  const savedTeams = signal([
    createTeam('team-1', [1001, 1002, null, null, null, null]),
    createTeam('team-2', [1002, null, null, null, null, null]),
  ]);
  const savedRumbleTeams = signal([]);
  const savedEnemies = signal([createEnemy('enemy-1'), createEnemy('enemy-2')]);
  const autoTeamBuilderWorkerPreference = signal<{ mode: 'auto' | 'manual'; manualCount: number }>({
    mode: 'auto',
    manualCount: 7,
  });
  const analyticsConsent = signal<'accepted' | 'rejected' | 'unknown'>('unknown');
  const userState = {
    ready: vi.fn().mockResolvedValue(undefined),
    favoriteCharacterIds: favoriteIds,
    /* 869f1q90b. The reader's boosted-unit list, read when a build is assembled. */
    boostedCharacterIds: signal<number[]>([]),
    setBoostedCharacterIds: vi.fn().mockResolvedValue(undefined),
    toggleBoostedCharacter: vi.fn().mockResolvedValue(undefined),
    clearBoostedCharacterIds: vi.fn().mockResolvedValue(undefined),
    readyBoostedCharacterIds: vi.fn().mockResolvedValue(undefined),
    favoriteShipIds,
    characterBoxes,
    savedTeams,
    savedRumbleTeams,
    savedEnemies,
    autoTeamBuilderWorkerPreference,
    resolveAutoTeamBuilderWorkerPreference: vi.fn(() => ({
      ...autoTeamBuilderWorkerPreference(),
      detectedCoreCount: 8,
      manualMaxCount: 5,
      manualMaxPercent: 62,
      effectiveCount:
        autoTeamBuilderWorkerPreference().mode === 'manual'
          ? autoTeamBuilderWorkerPreference().manualCount
          : 4,
    })),
    setFavoriteCharacterIds: vi.fn().mockImplementation(async (nextFavoriteIds: number[]) => {
      favoriteIds.set(nextFavoriteIds);
    }),
    setFavoriteShipIds: vi.fn().mockImplementation(async (nextFavoriteShipIds: number[]) => {
      favoriteShipIds.set(nextFavoriteShipIds);
    }),
    clearAllFavoriteCharacterIds: vi.fn().mockImplementation(async () => {
      favoriteIds.set([]);
    }),
    clearAllFavoriteShipIds: vi.fn().mockImplementation(async () => {
      favoriteShipIds.set([]);
    }),
    clearAllCharacterBoxes: vi.fn().mockImplementation(async () => {
      characterBoxes.set([]);
    }),
    getCharacterBoxById: vi.fn().mockImplementation((boxId: string) => {
      return characterBoxes().find((box) => box.id === boxId) ?? null;
    }),
    saveCharacterBox: vi
      .fn()
      .mockImplementation(async (input: { id?: string; name: string; characterIds: number[] }) => {
        const nextBox = {
          id: input.id ?? `box-${characterBoxes().length + 1}`,
          name: input.name,
          characterIds: input.characterIds,
          createdAt: '2026-04-21T10:00:00.000Z',
          updatedAt: '2026-04-21T10:00:00.000Z',
        };
        const existingIndex = characterBoxes().findIndex((box) => box.id === nextBox.id);
        const nextBoxes = [...characterBoxes()];

        if (existingIndex >= 0) {
          nextBoxes.splice(existingIndex, 1, nextBox);
        } else {
          nextBoxes.unshift(nextBox);
        }

        characterBoxes.set(nextBoxes);
        return nextBox;
      }),
    clearAllSavedTeams: vi.fn().mockImplementation(async () => {
      savedTeams.set([]);
    }),
    clearAllSavedEnemies: vi.fn().mockImplementation(async () => {
      savedEnemies.set([]);
    }),
    crewForgeImageProfiles: () => [],
    crewForgeLastImageProfileId: () => null,
    readyCrewForgeImageProfiles: vi.fn().mockResolvedValue(undefined),
    saveCrewForgeImageProfile: vi.fn().mockResolvedValue(null),
    setCrewForgeLastImageProfileId: vi.fn().mockResolvedValue(undefined),
    savedRumbleOpponents: () => [],
    readySavedRumbleOpponents: vi.fn().mockResolvedValue(undefined),
    saveRumbleOpponent: vi.fn().mockResolvedValue(null),
    deleteRumbleOpponent: vi.fn().mockResolvedValue(undefined),
    mergeImportedRumbleOpponents: vi
      .fn()
      .mockResolvedValue({ addedCount: 0, updatedCount: 0, opponents: [] }),
    setAutoTeamBuilderWorkerPreference: vi
      .fn()
      .mockImplementation(
        async (nextPreference: { mode: 'auto' | 'manual'; manualCount: number }) => {
          autoTeamBuilderWorkerPreference.set(nextPreference);
        },
      ),
    mergeImportedTeams: vi.fn().mockResolvedValue({
      addedCount: 1,
      updatedCount: 0,
      teams: [],
    }),
    mergeImportedRumbleTeams: vi.fn().mockResolvedValue({
      addedCount: 1,
      updatedCount: 0,
      rumbleTeams: [],
    }),
    mergeImportedCharacterBoxes: vi.fn().mockResolvedValue({
      addedCount: 1,
      updatedCount: 0,
      boxes: [],
    }),
    mergeImportedEnemies: vi.fn().mockResolvedValue({
      addedCount: 1,
      updatedCount: 0,
      enemies: [],
    }),
  };
  const characterOverrideState = {
    ready: vi.fn().mockResolvedValue(undefined),
    overrides: characterOverrides,
    clearAllOverrides: vi.fn().mockImplementation(async () => {
      characterOverrides.set([]);
    }),
    deleteOverride: vi.fn().mockImplementation(async (characterId: number) => {
      characterOverrides.set(
        characterOverrides().filter((override) => override.characterId !== characterId),
      );
    }),
    mergeImportedOverrides: vi.fn().mockResolvedValue({
      addedCount: 1,
      updatedCount: 0,
      overrides: [],
    }),
  };
  const repository = {
    getDatasetManifest: vi.fn().mockResolvedValue({
      schemaVersion: 1,
      packs: [],
    }),
    getCharactersByIds: vi.fn().mockImplementation(async (ids: number[]) =>
      ids
        .filter((id) => id !== 999999)
        .map((id) => ({
          id,
          name: id === 1001 ? 'Luffy' : id === 1002 ? 'Zoro' : `Character ${id}`,
        })),
    ),
    getShips: vi.fn().mockResolvedValue([
      {
        id: 9001,
        name: 'Going Merry',
        thumb: null,
        thumbUrl: null,
        description: 'A classic ship.',
      },
      {
        id: 9002,
        name: 'Thousand Sunny',
        thumb: null,
        thumbUrl: null,
        description: 'A sunny ship.',
      },
      {
        id: 9003,
        name: 'Shark Superb',
        thumb: null,
        thumbUrl: null,
        description: 'A fast ship.',
      },
    ]),
  };
  const optcbxImport = {
    parseExport: vi.fn().mockReturnValue({
      importedNumbers: [1003, 1004],
      duplicatesRemoved: 1,
    }),
    parseExportPayload: vi.fn().mockReturnValue({
      importedNumbers: [1003, 1004],
      duplicatesRemoved: 0,
    }),
    buildMergeImportResult: vi.fn(),
    mergeFavoriteIds: vi.fn(),
  };
  const i18n = {
    // Settings loads every scope it reads before an import builds a summary.
    preloadScope: vi.fn().mockResolvedValue(undefined),
    setLanguage: vi.fn().mockResolvedValue(undefined),
    translate: vi.fn((key: string, params?: Record<string, string | number>) => {
      if (key === 'management.confirm.deleteSavedTeams') {
        return 'Delete all saved teams?';
      }

      if (key === 'management.confirm.deleteFavoriteShips') {
        return 'Delete all favorite ships?';
      }

      if (key === 'management.confirm.deleteCharacterBoxes') {
        return 'Delete all character boxes?';
      }

      if (key === 'management.favorites.feedback.warningTitle') {
        return 'Favorites import completed with warnings';
      }

      if (key === 'management.favorites.feedback.successTitle') {
        return 'Favorites import completed';
      }

      if (key === 'management.favorites.feedback.errorTitle') {
        return 'Favorites import failed';
      }

      if (key === 'management.favoriteShips.feedback.errorTitle') {
        return 'Favorite ships import failed';
      }

      if (key === 'management.allData.feedback.errorTitle') {
        return 'All data import failed';
      }

      if (key === 'management.allData.feedback.warningTitle') {
        return 'All data import completed with warnings';
      }

      if (key === 'management.allData.feedback.successTitle') {
        return 'All data import completed';
      }

      if (key === 'management.allData.feedback.loadedFromFile') {
        return `Loaded from ${params?.['fileName'] ?? ''}.`;
      }

      if (key === 'management.favoriteShips.feedback.warningTitle') {
        return 'Favorite ships import completed with warnings';
      }

      if (key === 'management.favoriteShips.feedback.successTitle') {
        return 'Favorite ships import completed';
      }

      if (key === 'management.favoriteShips.feedback.loadedFromFile') {
        return `Loaded from ${params?.['fileName'] ?? ''}.`;
      }

      if (key === 'management.favoriteShips.feedback.stats.matched') {
        return `Matched ${params?.['count'] ?? 0} ships.`;
      }

      if (key === 'management.favoriteShips.feedback.stats.added') {
        return `Added ${params?.['count'] ?? 0} ships.`;
      }

      if (key === 'management.favoriteShips.feedback.stats.alreadyFavorited') {
        return `Already favorited ${params?.['count'] ?? 0} ships.`;
      }

      if (key === 'management.favoriteShips.feedback.stats.duplicates') {
        return `Duplicates ${params?.['count'] ?? 0} ships.`;
      }

      if (key === 'management.favoriteShips.feedback.stats.invalid') {
        return `Invalid ${params?.['count'] ?? 0} ships.`;
      }

      if (key === 'management.favoriteShips.feedback.stats.unknown') {
        return `Unknown ${params?.['count'] ?? 0} ships.`;
      }

      if (key.startsWith('management.favoriteShips.errors.')) {
        return key;
      }

      if (key === 'common.defaults.untitledBox') {
        return 'Untitled Box';
      }

      if (key === 'management.favorites.title') {
        return 'Favorites';
      }

      if (key === 'analytics.status.unknown') {
        return 'No choice saved yet';
      }

      if (key === 'management.favoriteShips.title') {
        return 'Favorite Ships';
      }

      if (key === 'management.characterBoxes.title') {
        return 'Character Boxes';
      }

      if (key === 'management.savedTeams.title') {
        return 'Saved Teams';
      }

      if (key === 'management.savedEnemies.title') {
        return 'Saved Enemies';
      }

      if (key.startsWith('management.allData.errors.')) {
        return key;
      }

      if (key === 'import.loadedFromFile' || key === 'bulkImport.loadedFromFile') {
        return `Loaded ${params?.['fileName'] ?? ''}.`;
      }

      if (key === 'import.errorTitle') {
        return 'Import failed';
      }

      if (key === 'import.errors.invalidJson') {
        return 'The selected file is not valid JSON.';
      }

      if (key === 'import.diagnosticCode') {
        return `Diagnostic code: ${params?.['code'] ?? ''}.`;
      }

      if (key.startsWith('import.recovery.')) {
        return `Recovery for ${key}`;
      }

      if (key === 'storageFailures.errors.quota') {
        return 'Browser storage is full.';
      }

      if (key === 'storageFailures.errors.unavailable') {
        return 'Browser storage is unavailable.';
      }

      if (key.startsWith('storageFailures.recovery.')) {
        return `Recovery for ${key}`;
      }

      if (
        key === 'import.warningTitle' ||
        key === 'bulkImport.warningTitle' ||
        key === 'import.successTitle' ||
        key === 'bulkImport.successTitle' ||
        key === 'bulkImport.errorTitle'
      ) {
        return key;
      }

      if (key.endsWith('.added')) {
        return `Added ${params?.['count'] ?? 0}.`;
      }

      if (key.endsWith('.updated')) {
        return `Updated ${params?.['count'] ?? 0}.`;
      }

      if (key.endsWith('.invalid')) {
        return `Invalid ${params?.['count'] ?? 0}.`;
      }

      if (key.endsWith('.duplicates')) {
        return `Duplicates ${params?.['count'] ?? 0}.`;
      }

      if (key.endsWith('.unknownCharacters')) {
        return `Unknown characters ${params?.['count'] ?? 0}.`;
      }

      if (key.endsWith('.unknownSlots')) {
        return `Unknown slots ${params?.['count'] ?? 0}.`;
      }

      if (key === 'import.removedDuplicates') {
        return `Removed ${params?.['count'] ?? 0} duplicates.`;
      }

      if (key.startsWith('management.characterBoxes.errors.')) {
        return key;
      }

      if (key === 'import.stats.matched') {
        return `Matched ${params?.['count'] ?? 0}.`;
      }

      if (key === 'import.stats.alreadyFavorited') {
        return `Already favorited ${params?.['count'] ?? 0}.`;
      }

      if (key === 'import.stats.unknownIds') {
        return `Unknown ids ${params?.['count'] ?? 0}.`;
      }

      return key;
    }),
  };
  const analyticsConsentService = {
    consent: analyticsConsent,
    available: true,
    accept: vi.fn().mockImplementation(async () => {
      analyticsConsent.set('accepted');
    }),
    reject: vi.fn().mockImplementation(async () => {
      analyticsConsent.set('rejected');
    }),
  };
  const userDataTransfer = new UserDataTransferService(
    repository as never,
    i18n as never,
    userState as never,
    characterOverrideState as never,
    optcbxImport as never,
  );
  const inventoryCaptureImport = {
    applyPreview: vi.fn(),
    buildPreviewFromOptcbxFile: vi.fn(),
    buildPreviewFromScreenshotFile: vi.fn(),
    selectPortraitCharacter: vi.fn(),
  };
  // 869f13d6y. The real service over a stub: it holds no dependency beyond a Document,
  // so a stub would only be a second implementation of the message-stripping rule - and
  // that rule is exactly what the Settings tests must not be able to pass while broken.
  const errorLog = new ErrorLogService({ defaultView: null } as unknown as Document);
  const page = new SettingsPage(
    repository as never,
    i18n as never,
    userState as never,
    characterOverrideState as never,
    analyticsConsentService as never,
    optcbxImport as never,
    inventoryCaptureImport as never,
    userDataTransfer as never,
    errorLog,
  );

  return {
    page,
    errorLog,
    repository,
    userState,
    characterOverrideState,
    optcbxImport,
    i18n,
    analyticsConsentService,
    userDataTransfer,
    inventoryCaptureImport,
  };
}

function buildFile(name: string, content: string): File {
  return {
    name,
    text: vi.fn().mockResolvedValue(content),
  } as unknown as File;
}

function createFileEvent(file: File): Event {
  return {
    target: {
      files: [file],
    },
  } as unknown as Event;
}

function createOverride(
  characterId: number,
  patch: Partial<LocalCharacterOverride> = {},
): LocalCharacterOverride {
  return {
    characterId,
    name: '',
    isIncomplete: false,
    type: '',
    classes: [],
    stars: 0,
    cost: 0,
    combo: 0,
    minHp: null,
    minAtk: null,
    minRcv: null,
    maxHp: null,
    maxAtk: null,
    maxRcv: null,
    growth: null,
    detail: {} as LocalCharacterOverride['detail'],
    images: { thumbnailDataUrl: null, detailDataUrl: null },
    createdAt: '2026-05-01T10:00:00.000Z',
    updatedAt: '2026-05-01T10:00:00.000Z',
    ...patch,
  };
}

function createTeam(id: string, slots: Array<number | null>) {
  return {
    id,
    name: id,
    notes: '',
    shipId: null,
    slots,
    createdAt: '2026-04-12T09:00:00.000Z',
    updatedAt: '2026-04-12T09:00:00.000Z',
  };
}

function createEnemy(id: string) {
  return {
    id,
    name: id,
    notes: '',
    rawEnemyText: '',
    imageDataUrl: null,
    selectedTypes: ['DEX'],
    selectedClasses: ['Fighter'],
    requiredAbilities: [],
    enemyMechanics: [],
    requireAllSelectedTypesInTeam: false,
    requireAllSelectedClassesPerCharacter: false,
    createdAt: '2026-04-12T09:00:00.000Z',
    updatedAt: '2026-04-12T09:00:00.000Z',
  };
}

function createBox(id: string, characterIds: number[]) {
  return {
    id,
    name: id,
    characterIds,
    createdAt: '2026-04-12T09:00:00.000Z',
    updatedAt: '2026-04-12T09:00:00.000Z',
  };
}
