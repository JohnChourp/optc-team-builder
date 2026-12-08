import '@angular/compiler';
import { signal } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';

import { AutoTeamBuildCancelledError } from '../../core/services/auto-team-builder.engine';
import { CrewForgePage } from './crew-forge.page';

vi.mock('@ionic/angular', () => ({
  IonIcon: class {},
  IonInput: class {},
  IonModal: class {},
  IonSearchbar: class {},
  IonSelect: class {},
}));
vi.mock('@ionic/angular/ion-button', () => ({ IonButton: class {} }));
vi.mock('@ionic/angular/ion-buttons', () => ({ IonButtons: class {} }));
vi.mock('@ionic/angular/ion-content', () => ({ IonContent: class {} }));
vi.mock('@ionic/angular/ion-footer', () => ({ IonFooter: class {} }));
vi.mock('@ionic/angular/ion-header', () => ({ IonHeader: class {} }));
vi.mock('@ionic/angular/ion-menu-button', () => ({ IonMenuButton: class {} }));
vi.mock('@ionic/angular/ion-select-option', () => ({ IonSelectOption: class {} }));
vi.mock('@ionic/angular/ion-spinner', () => ({ IonSpinner: class {} }));
vi.mock('@ionic/angular/ion-title', () => ({ IonTitle: class {} }));
vi.mock('@ionic/angular/ion-toolbar', () => ({ IonToolbar: class {} }));

/*
 * 869f6td1j. A build publishes teams only for the roster still on screen.
 *
 * Replace is deliberately NOT disabled while a build runs, and neither is correcting a slot. So a
 * build started from screenshot A could finish after the reader had replaced it with B, and its
 * teams - made entirely of A's units - landed under B's roster: "5 of 5 units in the shown team
 * are NOT in the screenshot on screen", measured on the real page. A build whose roster changed
 * while it ran is now dropped, and the reader builds again for what they see.
 *
 * The build is held open by hand, the way a real one takes seconds (on the main thread, in short
 * tasks: this path has no worker), so each case can act in the middle of it. Like the real service,
 * a held build rejects with `AutoTeamBuildCancelledError` when its signal aborts. The rest of the
 * page lives in `crew-forge.page.spec.ts`; this harness is a trimmed copy on purpose (a new topic
 * gets its own file).
 */
describe('Crew Forge build that outlives its roster', () => {
  const SCREENSHOT_A = [101, 102, 103, 104, 105];
  const SCREENSHOT_B = [111, 112, 113, 114, 115];

  it('drops teams built from a screenshot the reader replaced mid-build', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    expect(page.building()).toBe(true);

    await importScreenshot(SCREENSHOT_B);
    // 1amndjnud7b. Stopped as soon as the new roster settled, not left to run to its end.
    expect(builds.signals[0]?.aborted).toBe(true);
    await build;

    expect(page.recognizedRosterCharacterIds()).toEqual(SCREENSHOT_B);
    expect(page.results()).toEqual([]);
    expect(page.building()).toBe(false);
    // Nothing failed: the reader is not told "no teams" for a roster nobody built from.
    expect(page.errorMessage()).toBe('');
    expect(page.emptyStateVisible()).toBe(true);

    // Building again answers for the screenshot on screen.
    const rebuild = page.buildTeams();

    builds.finish(1);
    await rebuild;

    expect(builds.rosters).toEqual([SCREENSHOT_A, SCREENSHOT_B]);
    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_B);
  });

  it('drops teams built before a slot was corrected mid-build', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    page.applyRecognitionCandidate('sub-1', 120, 1);
    expect(builds.signals[0]?.aborted).toBe(true);
    await build;

    expect(page.recognizedRosterCharacterIds()).toEqual([101, 102, 120, 104, 105]);
    expect(page.results()).toEqual([]);
    expect(page.building()).toBe(false);
  });

  it('keeps the teams when nothing on screen changed while it built', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    builds.finish(0);
    await build;

    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_A);
    expect(page.building()).toBe(false);
  });

  it('keeps the teams when the replacement shows the same units in another order', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    await importScreenshot([105, 104, 103, 102, 101]);
    // The same units are the same roster: its build carries on.
    expect(builds.signals[0]?.aborted).toBe(false);
    builds.finish(0);
    await build;

    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_A);
  });

  it('keeps the build when a slot is picked again with the unit it already has', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    // Picking the same unit again is how a reader confirms a slot: the roster has not changed.
    page.applyRecognitionCandidate('sub-1', 103, 1);
    expect(builds.signals[0]?.aborted).toBe(false);
    builds.finish(0);
    await build;

    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_A);
  });

  it('does not say "no teams" for a replaced screenshot when the old build found none', async () => {
    const { page, builds, importScreenshot, holdImport, crewForgeImageImport } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();
    // 1amndjnud7b. A replaced roster now stops its build, so the old build can only still end, and
    // find nothing, while the next screenshot loads. That one matches no profile, so nothing after
    // it would clear a "no teams" message the old build left behind.
    const releaseImport = holdImport();

    crewForgeImageImport.resolveProfile.mockReturnValueOnce(null);
    const importing = importScreenshot(SCREENSHOT_B);

    builds.finishEmpty(0);
    await build;

    expect(page.errorMessage()).toBe('');
    releaseImport();
    await importing;

    expect(page.errorMessage()).toBe('');
    expect(page.noResultStateVisible()).toBe(false);
  });

  it('drops a build that ends while the next screenshot is still loading', async () => {
    const { page, builds, importScreenshot, holdImport } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();
    const releaseImport = holdImport();
    const importing = importScreenshot(SCREENSHOT_B);

    // The old roster leaves the screen at once; the build ends before the new one is read.
    builds.finish(0);
    await build;

    expect(page.results()).toEqual([]);
    expect(page.errorMessage()).toBe('');

    releaseImport();
    await importing;

    expect(page.results()).toEqual([]);
  });

  it('stops the build when the next screenshot matches no profile', async () => {
    const { page, builds, importScreenshot, crewForgeImageImport } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    crewForgeImageImport.resolveProfile.mockReturnValueOnce(null);
    await importScreenshot(SCREENSHOT_B);

    expect(builds.signals[0]?.aborted).toBe(true);
    await build;
    expect(page.building()).toBe(false);
    expect(page.results()).toEqual([]);
  });
});

/*
 * 1amndjnud7b. The pass now runs in short tasks, so the page answers while it builds and a build can
 * be stopped. Cancel puts the results panel back the way it was before Build was pressed.
 */
describe('Crew Forge build cancel', () => {
  const SCREENSHOT_A = [101, 102, 103, 104, 105];
  const SCREENSHOT_B = [111, 112, 113, 114, 115];

  it('puts back the teams the panel showed before the build', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const first = page.buildTeams();

    builds.finish(0);
    await first;
    page.visibleResultCount.set(20);
    const shownBefore = page.results();

    const second = page.buildTeams();

    expect(page.building()).toBe(true);
    expect(page.results()).toEqual([]);

    page.cancelBuild();
    await second;

    expect(builds.signals[1]?.aborted).toBe(true);
    expect(page.results()).toBe(shownBefore);
    expect(page.visibleResultCount()).toBe(20);
    expect(page.errorMessage()).toBe('');
    expect(page.building()).toBe(false);
  });

  it('puts back the "no teams" message when that is what the panel showed', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const first = page.buildTeams();

    builds.finishEmpty(0);
    await first;

    const second = page.buildTeams();

    expect(page.errorMessage()).toBe('');
    page.cancelBuild();
    await second;

    expect(page.errorMessage()).toBe('results.empty');
    expect(page.noResultStateVisible()).toBe(true);
  });

  it('goes back to the empty state when the first build is cancelled', async () => {
    const { page, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    page.cancelBuild();
    await build;

    expect(page.results()).toEqual([]);
    expect(page.errorMessage()).toBe('');
    expect(page.emptyStateVisible()).toBe(true);
    expect(page.building()).toBe(false);
  });

  it('lets Build start again right after a cancel', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const cancelled = page.buildTeams();

    page.cancelBuild();
    await cancelled;

    const rebuild = page.buildTeams();

    expect(builds.rosters).toEqual([SCREENSHOT_A, SCREENSHOT_A]);
    expect(builds.signals[1]?.aborted).toBe(false);
    builds.finish(1);
    await rebuild;

    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_A);
  });

  it('does nothing when no build is running', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    builds.finish(0);
    await build;
    page.cancelBuild();

    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_A);
    expect(builds.signals[0]?.aborted).toBe(false);
  });

  it('still reports a failure that is not a cancel, and stops showing the build', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    builds.fail(0, new Error('roster pass failed'));

    await expect(build).rejects.toThrow('roster pass failed');
    expect(page.building()).toBe(false);
  });

  it('does not put back the teams of a roster that is no longer on screen', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const first = page.buildTeams();

    builds.finish(0);
    await first;
    expect(unitsOnShownTeams(page)).toEqual(SCREENSHOT_A);

    const second = page.buildTeams();

    await importScreenshot(SCREENSHOT_B);
    await second;

    expect(builds.signals[1]?.aborted).toBe(true);
    expect(page.results()).toEqual([]);
    expect(page.errorMessage()).toBe('');
  });

  it('starts no second build while one runs, and Cancel stops the one running', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const first = page.buildTeams();
    const second = page.buildTeams();

    expect(builds.rosters).toEqual([SCREENSHOT_A]);
    await second;

    page.cancelBuild();
    await first;

    expect(builds.signals[0]?.aborted).toBe(true);
    expect(page.building()).toBe(false);
  });

  it('keeps Build locked until the stopped pass has really ended', async () => {
    const { page, builds, importScreenshot } = await createPage({ stoppedBuildsEndWhenTold: true });

    await importScreenshot(SCREENSHOT_A);
    const first = page.buildTeams();

    builds.finish(0);
    await first;
    const shownBefore = page.results();
    const second = page.buildTeams();

    page.cancelBuild();
    // The pass stops at its next check, not on the click: until then it is still running.
    expect(builds.signals[1]?.aborted).toBe(true);
    expect(page.building()).toBe(true);
    const third = page.buildTeams();

    expect(builds.rosters).toHaveLength(2);
    await third;

    builds.endStopped(1);
    await second;

    expect(page.building()).toBe(false);
    expect(page.results()).toBe(shownBefore);
  });

  it('stops the build when the page is left', async () => {
    const { page, builds, importScreenshot } = await createPage();

    await importScreenshot(SCREENSHOT_A);
    const build = page.buildTeams();

    page.ngOnDestroy();
    expect(builds.signals[0]?.aborted).toBe(true);
    await build;
  });
});

function unitsOnShownTeams(page: CrewForgePage): number[] {
  return page.visibleResults().flatMap((result) => result.slots.map((slot) => slot.character.id));
}

/**
 * `stoppedBuildsEndWhenTold`: a stopped build ends only on `builds.endStopped`, the way the real pass
 * ends only at its next check (after its load, or after up to one 40 ms slice and a timer turn).
 */
async function createPage(options: { stoppedBuildsEndWhenTold?: boolean } = {}) {
  const catalog = Array.from({ length: 30 }, (_, index) => ({
    id: 101 + index,
    name: `Character ${101 + index}`,
    imageUrl: `character-${101 + index}.png`,
    type: 'DEX',
    primaryClass: 'Fighter',
    secondaryClass: null,
  }));
  const pending: Array<{
    roster: number[];
    signal: AbortSignal | undefined;
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
  }> = [];
  const builds = {
    get rosters() {
      return pending.map((build) => build.roster);
    },
    get signals() {
      return pending.map((build) => build.signal);
    },
    fail(index: number, error: Error) {
      pending[index]!.reject(error);
    },
    finish(index: number) {
      const build = runningBuild(index);

      build.resolve({ totalResults: 1, limit: 50, results: [createRankedResult(build.roster)] });
    },
    finishEmpty(index: number) {
      runningBuild(index).resolve({ totalResults: 0, limit: 50, results: [] });
    },
    endStopped(index: number) {
      const build = pending[index]!;

      if (!build.signal?.aborted) {
        throw new Error(`build ${index} was not stopped`);
      }

      build.reject(new AutoTeamBuildCancelledError());
    },
  };
  /** A build a case may still end; ending one that was stopped would test nothing. */
  const runningBuild = (index: number) => {
    const build = pending[index]!;

    if (build.signal?.aborted) {
      throw new Error(`build ${index} was already stopped: finishing it tests nothing`);
    }

    return build;
  };
  const autoTeamBuilder = {
    buildRankedTeamsFromRoster: vi.fn(
      (input: { rosterCharacterIds: number[] }, buildOptions?: { signal?: AbortSignal }) =>
        new Promise((resolve, reject) => {
          pending.push({
            roster: [...input.rosterCharacterIds],
            signal: buildOptions?.signal,
            resolve,
            reject,
          });
          buildOptions?.signal?.addEventListener('abort', () => {
            if (!options.stoppedBuildsEndWhenTold) {
              reject(new AutoTeamBuildCancelledError());
            }
          });
        }),
    ),
  };
  let nextRoster: number[] = [];
  let importGate: Promise<void> | null = null;
  const crewForgeImageImport = {
    loadImageFile: vi.fn(async (file: { name: string }) => {
      await importGate;

      return {
        dataUrl: `data:image/png;base64,${file.name}`,
        width: 1080,
        height: 1920,
        name: file.name,
      };
    }),
    resolveProfile: vi.fn(
      (profiles: Array<{ id: string }>): { id: string } | null => profiles[0] ?? null,
    ),
    recognizeImage: vi.fn(async () => createRecognitionResult(nextRoster)),
    applyManualSelection: vi.fn(
      (
        result: ReturnType<typeof createRecognitionResult>,
        slotKey: string,
        characterId: number | null,
      ) => ({
        ...result,
        slots: result.slots.map((slot) =>
          slot.slotKey === slotKey ? { ...slot, characterId, manuallyEdited: true } : slot,
        ),
      }),
    ),
  };
  const userState = {
    readyCrewForgeImageProfiles: vi.fn().mockResolvedValue(undefined),
    crewForgeImageProfiles: signal([createProfile()]),
    crewForgeLastImageProfileId: signal<string | null>('profile-1'),
    setCrewForgeLastImageProfileId: vi.fn().mockResolvedValue(undefined),
  };
  const page = new CrewForgePage(
    {
      ensureLoaded: vi.fn().mockResolvedValue(undefined),
      catalog: signal(catalog),
      getCharactersByIds: vi.fn((ids: number[]) => catalog.filter((item) => ids.includes(item.id))),
    } as never,
    autoTeamBuilder as never,
    userState as never,
    { translate: vi.fn((key: string) => key) } as never,
    crewForgeImageImport as never,
  );
  const input = { value: '', click: vi.fn() };
  let screenshotCount = 0;
  const importScreenshot = async (roster: number[]) => {
    nextRoster = roster;
    screenshotCount += 1;
    await page.onImageImportSelected(
      { target: { files: [{ name: `screenshot-${screenshotCount}.png`, type: 'image/png' }] } } as never,
      input as never,
    );
  };

  /** Holds the next screenshots' loading until the returned function is called. */
  const holdImport = () => {
    let open!: () => void;

    importGate = new Promise<void>((resolve) => {
      open = resolve;
    });

    return () => {
      importGate = null;
      open();
    };
  };

  await page.ngOnInit();

  return { page, builds, importScreenshot, holdImport, crewForgeImageImport };
}

function createRecognitionResult(characterIds: number[]) {
  return {
    profileId: 'profile-1',
    imageWidth: 1080,
    imageHeight: 1920,
    reason: 'matched' as const,
    slots: characterIds.map((characterId, index) => {
      const slotKey = index < 2 ? `leader-${index + 1}` : `sub-${index - 1}`;

      return {
        slotKey,
        label: slotKey,
        role: index < 2 ? 'leader' : 'sub',
        characterId,
        confidence: 0.96,
        status: 'matched',
        cropDataUrl: 'data:image/png;base64,Y3JvcA==',
        candidates: [{ characterId, confidence: 0.96, source: 'catalog' as const }],
        manuallyEdited: false,
      };
    }),
  };
}

/** A team made of exactly the roster it was built from, so a stale one is recognisable. */
function createRankedResult(roster: number[]) {
  return {
    teamKey: `built-from-${roster.join('-')}`,
    candidateCount: roster.length,
    input: {} as never,
    coverage: { utility: [], burst: [], consistency: [] },
    slots: roster.map((id, index) => ({
      role: index === 0 ? 'captain' : index === 1 ? 'friendCaptain' : 'sub',
      reasonChips: [],
      character: { id, name: `Character ${id}`, imageUrl: `character-${id}.png`, detail: { builderAbilities: [] } },
    })),
    abilityBreakdown: {
      distinctAbilityCount: 0,
      allAbilities: [],
      uniqueAbilities: [],
      duplicateAbilities: [],
    },
    ranking: {
      distinctAbilityCount: 0,
      utilityCoverageCount: 0,
      burstCoverageCount: 0,
      consistencyCoverageCount: 0,
      powerScore: 0,
      recencyScore: 0,
    },
  };
}

function createProfile() {
  return {
    id: 'profile-1',
    name: 'Main Profile',
    source: 'user' as const,
    imageWidth: 1080,
    imageHeight: 1920,
    slotDefinitions: [],
    preprocess: {
      fingerprintSize: 16,
      contrast: 1,
      brightness: 0,
      grayscale: true,
      invert: false,
      blurRadius: 0,
      matchThreshold: 0.92,
      emptyVarianceThreshold: 0.005,
    },
    examples: [],
    exemplars: [],
    createdAt: '2026-04-20T10:00:00.000Z',
    updatedAt: '2026-04-20T10:00:00.000Z',
  };
}
