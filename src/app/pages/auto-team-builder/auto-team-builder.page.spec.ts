import '@angular/compiler';
import { signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';

import {
  createEmptyAutoBuildCostRange,
  createEmptyAutoBuildLeaderBoostRanges,
  createEmptyAutoBuildManualSlots,
  type AutoBuildManualSlotSelection,
  type AutoBuildProgressSnapshot,
  type AutoBuildResult,
  type AutoTeamBuilderType,
} from '../../core/models/auto-team-builder.models';
import { type CharacterDetailRecord, type DatasetManifest } from '../../core/models/optc.models';
import { AutoTeamBuildCancelledError } from '../../core/services/auto-team-builder.engine';
import { AutoTeamBuildSearchTooLargeError } from '../../core/services/auto-team-builder.service';
import type { AutoTeamBuilderPage } from './auto-team-builder.page';
import { buildAutoTeamBuilderStateFromSavedEnemy } from './auto-team-builder-enemy-preset.utils';
import {
  parseAutoTeamSelectionImportPayload,
  sanitizeAutoTeamSelectionImportPayload,
  buildAutoTeamExportFilename,
  buildAutoTeamExportPayload,
  buildAutoTeamSelectionExportFilename,
  buildAutoTeamSelectionExportPayload,
  downloadAutoTeamExport,
  downloadAutoTeamSelectionExport,
  type AutoTeamSelectionExportPayload,
} from './auto-team-builder-export.utils';

vi.mock('@ionic/angular', () => ({
  AlertController: class {},
  IonCheckbox: class {},
  IonIcon: class {},
  IonInput: class {},
  IonModal: class {},
  IonSearchbar: class {},
  IonSegment: class {},
  IonSelect: class {},
  IonTextarea: class {},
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
vi.mock('@ionic/angular/ion-footer', () => ({
  IonFooter: class {},
}));
vi.mock('@ionic/angular/ion-header', () => ({
  IonHeader: class {},
}));
vi.mock('@ionic/angular/ion-menu-button', () => ({
  IonMenuButton: class {},
}));
vi.mock('@ionic/angular/ion-segment-button', () => ({
  IonSegmentButton: class {},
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


afterEach(() => {
  vi.useRealTimers();
  try {
    globalThis.sessionStorage?.clear();
  } catch {
    // Session storage is only available in browser-like test environments.
  }
});

describe('AutoTeamBuilderPage builder interactions', () => {
  it('keeps runtime auto-builder code independent from the build-time ability parser', () => {
    const runtimeFiles = [
      'src/app/core/services/auto-team-builder.service.ts',
      'src/app/core/services/auto-team-builder.utils.ts',
      'src/app/core/services/auto-team-builder.engine.ts',
      'src/app/core/services/auto-team-builder.worker.ts',
      'src/app/core/services/auto-team-builder-ability-match.utils.ts',
      'src/app/pages/auto-team-builder/auto-team-builder.page.ts',
    ];
    const forbiddenBuildTimeParserReferences = [
      'auto-team-builder-ability-parser',
      'analyzeBuilderAbilityText',
      'enrichCharactersWithBuilderAbilities',
    ];

    expect(
      runtimeFiles.flatMap((filePath) => {
        const source = readFileSync(resolve(process.cwd(), filePath), 'utf8');

        return forbiddenBuildTimeParserReferences
          .filter((reference) => source.includes(reference))
          .map((reference) => `${filePath}: ${reference}`);
      }),
    ).toEqual([]);
  });

  it('passes the resolved worker count to the builder service execution options', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    userState.resolveAutoTeamBuilderWorkerCount.mockReturnValue(4);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.any(Object),
      expect.objectContaining({
        workerCount: 4,
      }),
    );
  });

  it('sends the character tag sets alongside the flat tags the engine relaxes', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.characterTagSets.set({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'any', tags: ['Straw Hat Pirates', 'Heart Pirates'] }],
    });
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        selectedCharacterTags: ['Straw Hat Pirates', 'Heart Pirates'],
        characterTagSets: expect.objectContaining({
          operator: 'all',
          sets: [
            expect.objectContaining({
              operator: 'any',
              tags: ['Straw Hat Pirates', 'Heart Pirates'],
            }),
          ],
        }),
      }),
      expect.any(Object),
    );
  });

  it('keeps guided auto build disabled by default', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.guidedAutoBuildEnabled()).toBe(false);
    expect(page.guidedAutoBuildToggleLabel()).toBe('Guided auto build');
    expect(page.guidedAutoBuildSupportLabel()).toContain('Captain');
  });

  it('keeps the guided auto build toggle unavailable until the page has finished loading', async () => {
    /*
     * `resetPageState()` wipes every filter signal back to its default, and
     * `ngOnInit` runs it only once the dataset resolves - while the filter
     * panel is rendered and interactive from the first paint. A reader who
     * flipped Guided auto build during that window had the press silently
     * undone a moment later, with the toggle switching itself back off.
     *
     * The fix is not to make the class refuse the call - it cannot tell an
     * early press from a late one - but to keep the control unavailable for
     * exactly that window. So this asserts both halves: the signal, and the
     * template binding that consumes it. Without either one the reader is back
     * to a toggle that accepts a press and discards it.
     *
     * Mutation check: drop `|| !pageReady()` from the template and the last
     * assertion fails; drop the `pageReady.set(true)` from `ngOnInit` and the
     * third fails.
     */
    const { page } = await createPage();

    expect(page.pageReady()).toBe(false);

    const loading = page.ngOnInit();

    expect(page.pageReady()).toBe(false);

    await loading;

    expect(page.pageReady()).toBe(true);

    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const toggle = template.slice(template.indexOf('data-testid="guided-auto-build-toggle"'));

    expect(toggle.slice(0, toggle.indexOf('</ion-toggle>'))).toContain(
      '[disabled]="controlsDisabled()"',
    );
  });

  /*
   * The guard above shipped bound to ONE control while its own docstring said
   * "Every filter control is gated on it". `pageReady` appeared exactly once in
   * this template - the guided toggle - and twenty-seven controls bound
   * `[disabled]="building()"` alone, `building()` being false for the whole of
   * the initial load.
   *
   * The three toggles beside guided auto build are the plainest case: favourites
   * only, favourite ships only and allow-any-Friend-Captain reset from the same
   * four adjacent lines of `resetPageState()`, so the mechanism was identical
   * and only one of the four wore the guard.
   *
   * Asserting the absence of the bare form is what makes this hold for controls
   * nobody has written yet: a new `[disabled]="building()"` fails here rather
   * than silently re-opening the window.
   */
  /*
   * `ionViewWillEnter` runs a SECOND `resetPageState()` while `pageReady` is
   * already true, so the initial-load defect survives there in a narrower form.
   * It is deliberately left: lowering `pageReady` around it would grey out all
   * twenty-eight controls on every return to the tab.
   *
   * That trade only holds while the reset is synchronous. If it grows an
   * `await`, the window stops being a signal write and starts spanning real
   * time, and the reasoning at the call site expires - so this fails and makes
   * someone re-read it, rather than the comment quietly becoming untrue.
   */
  it('keeps the re-entry reset synchronous, which is what makes leaving it safe', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.ts'),
      'utf8',
    );
    const start = source.indexOf('private async resetPageState()');

    expect(start).toBeGreaterThan(-1);

    let depth = 0;
    let end = -1;

    for (let index = source.indexOf('{', start); index < source.length; index += 1) {
      if (source[index] === '{') {
        depth += 1;
      } else if (source[index] === '}') {
        depth -= 1;

        if (depth === 0) {
          end = index;
          break;
        }
      }
    }

    expect(end).toBeGreaterThan(start);

    const body = source.slice(start, end + 1);

    expect(body.split('\n').length).toBeGreaterThan(50);
    expect(
      body.match(/\bawait\b/gu) ?? [],
      'resetPageState gained an await, so the re-entry window now spans real time - re-read the note in ionViewWillEnter',
    ).toEqual([]);
  });

  it('lets the manual slot grid fit a phone narrower than one 230px slot card', () => {
    const styles = readFileSync(
      resolve(
        process.cwd(),
        'src/app/pages/auto-team-builder/auto-team-builder-manual-panel.component.scss',
      ),
      'utf8',
    );

    expect(styles).toContain('grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));');
  });

  it('gives every control in the filter panel the same page-ready guard', async () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );

    expect(template).not.toContain('[disabled]="building()"');
    expect(template).not.toContain('[disabled]="building() || !pageReady()"');

    // The four toggles reset from the same four adjacent lines of
    // `resetPageState()`, identified here by the handler each one calls.
    for (const handler of [
      'onFavoritesOnlyToggle',
      'onFavoriteShipsOnlyToggle',
      'onAllowAnyFriendCaptainAutoFillToggle',
      'onGuidedAutoBuildToggle',
    ]) {
      const index = template.indexOf(`${handler}($event)`);

      expect(index, `${handler} is no longer bound in the template`).toBeGreaterThan(-1);

      const opening = template.lastIndexOf('<ion-toggle', index);

      expect(
        template.slice(opening, index),
        `${handler}'s toggle does not wait for the page to finish loading`,
      ).toContain('[disabled]="controlsDisabled()"');
    }
  });

  /*
   * 869exmmf0 / 869exmktu. The guard spec above names four toggles, so a control it did not
   * name could go unguarded - and the Types and Classes selects did, the only two build inputs
   * still live during a build. This derives the list instead: every control whose handler resets
   * the build must wait for it, whatever it is called.
   */
  it('binds the page-ready guard on every form control whose change handler resets the build', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.ts'),
      'utf8',
    );
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const resettingHandlers = new Set<string>();

    for (const match of source.matchAll(
      /\n {2}(?:public |private |protected )?(?:async )?([A-Za-z0-9_]+)\([^)]*\)[^{]*\{/gu,
    )) {
      const bodyStart = match.index + match[0].length;
      let depth = 1;
      let index = bodyStart;

      while (depth > 0 && index < source.length) {
        if (source[index] === '{') {
          depth += 1;
        } else if (source[index] === '}') {
          depth -= 1;
        }

        index += 1;
      }

      const body = source.slice(bodyStart, index);

      if (body.includes('this.resetBuildState()') || body.includes('this.resetPageState()')) {
        resettingHandlers.add(match[1]);
      }
    }

    const guarded: string[] = [];
    const unguarded: string[] = [];

    for (const match of template.matchAll(
      /<(ion-select|ion-toggle|ion-input|ion-checkbox|ion-searchbar|ion-textarea|input|select|textarea)\b[^>]*>/gsu,
    )) {
      const handler = /\((?:ionChange|ionInput|change|input)\)="\s*([A-Za-z0-9_]+)/u.exec(
        match[0],
      )?.[1];

      if (!handler || !resettingHandlers.has(handler)) {
        continue;
      }

      (match[0].includes('[disabled]="controlsDisabled()"') ? guarded : unguarded).push(handler);
    }

    expect(guarded).toEqual(expect.arrayContaining(['onTypeChange', 'onClassChange']));
    expect(unguarded, 'these reset the build but stay usable while it runs').toEqual([]);
  });

  /*
   * 869exmmfq. No character holds more than two classes, so "every unit holds every selected
   * class" asked of three or more could never be met: the fallback had to drop all but two, and
   * with nine of ten selected its attempt cap ran out first and no team was built at all. The
   * owner then settled one or two classes the same way (2026-09-11): a Fighter-and-Slasher
   * captain boosts units of either class, so any selection means "characters of these classes".
   */
  it('reads every class selection as "characters of these classes"', async () => {
    const { page, repository, autoTeamBuilder } = await createPage();
    const allClasses = [
      'Fighter',
      'Slasher',
      'Striker',
      'Shooter',
      'Free Spirit',
      'Cerebral',
      'Powerhouse',
      'Driven',
      'Booster',
      'Evolver',
    ];

    repository.getDatasetManifest.mockResolvedValue({
      ...createManifest(),
      availableClasses: allClasses,
    });
    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);

    for (const selection of [
      ['Fighter'],
      ['Fighter', 'Slasher'],
      ['Fighter', 'Slasher', 'Striker'],
      allClasses.filter((characterClass) => characterClass !== 'Booster'),
    ]) {
      page.selectedClasses.set(selection);
      expect(page.classSupportLabel(), selection.join('+')).toContain(
        'Only characters of the selected classes',
      );
      expect(page.selectedClassSummaryLabel(), selection.join('+')).toContain(
        'the team need not include each one',
      );

      await page.buildTeam();
      expect(autoTeamBuilder.buildTeam).toHaveBeenLastCalledWith(
        selection,
        ['DEX'],
        expect.objectContaining({
          requireAllSelectedClassesPerCharacter: false,
          requireAllSelectedClassesInTeam: false,
        }),
        expect.anything(),
      );
    }

    // 869exmkb4: all ten selected is no filter at all, and the line says so.
    page.selectedClasses.set(allClasses);
    expect(page.classSupportLabel()).toBe('All classes are selected, so any character can join.');
    page.selectedClasses.set([]);
    expect(page.classSupportLabel()).toBe('');
  });

  it('says the rule each type and class selection applies, under its select', async () => {
    const { page } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    expect(page.typeSupportLabel()).toContain('every selected type');
    page.selectedTypes.set([...page.availableTypes]);
    expect(page.typeSupportLabel()).toBe('All types are selected, so the team can be any type.');
    // None selected is not a rule: the reason under Build says what to do instead.
    page.selectedTypes.set([]);
    expect(page.typeSupportLabel()).toBe('');

    expect(template).toContain(
      '<small class="filter-rule-copy">{{ typeSupportLabel() }}</small>',
    );
    expect(template).toContain(
      '<small class="filter-rule-copy">{{ classSupportLabel() }}</small>',
    );
  });

  it('ignores a Types or Classes change that arrives while a build runs', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.building.set(true);

    await page.onTypeChange({ detail: { value: ['PSY'] } } as CustomEvent<{
      value?: AutoTeamBuilderType[];
    }>);
    await page.onClassChange({ detail: { value: ['Slasher'] } } as CustomEvent<{
      value?: string[];
    }>);

    expect(page.selectedTypes()).toEqual(['DEX']);
    expect(page.selectedClasses()).toEqual(['Fighter']);
  });

  it('publishes nothing from a build whose inputs changed while it ran', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const pendingBuild = createDeferred<AutoBuildResult | null>();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX', 'PSY']);
    page.selectedClasses.set(['Fighter']);
    autoTeamBuilder.buildTeam.mockReturnValueOnce(pendingBuild.promise);

    const build = page.buildTeam();

    // The type chips' handler has no guard of its own - it stands in for a control that misses one.
    await page.removeSelectedType('DEX');
    pendingBuild.resolve(createAutoBuildResult());
    await build;

    expect(page.selectedTypes()).toEqual(['PSY']);
    expect(page.result()).toBeNull();
  });

  it('stops a build the moment its inputs change, and shows nothing from it', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const pendingBuild = createDeferred<AutoBuildResult | null>();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX', 'PSY']);
    page.selectedClasses.set(['Fighter']);
    autoTeamBuilder.buildTeam.mockReturnValueOnce(pendingBuild.promise);

    const build = page.buildTeam();
    const { signal } = autoTeamBuilder.buildTeam.mock.calls.at(-1)![3] as { signal: AbortSignal };

    expect(signal.aborted).toBe(false);

    await page.removeSelectedType('DEX');

    expect(signal.aborted).toBe(true);

    pendingBuild.reject(new Error('the stale search failed'));
    await build;

    expect(page.errorMessage()).toBe('');
    expect(page.result()).toBeNull();
    expect(page.building()).toBe(false);
  });

  it('does not restore the team from before the build on cancel once an input changed', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const pendingBuild = createDeferred<AutoBuildResult | null>();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX', 'PSY']);
    page.selectedClasses.set(['Fighter']);
    page.result.set(createAutoBuildResult());
    autoTeamBuilder.buildTeam.mockReturnValueOnce(pendingBuild.promise);

    const build = page.buildTeam();

    await page.removeSelectedType('DEX');
    page.cancelBuild();
    pendingBuild.reject(new AutoTeamBuildCancelledError());
    await build;

    expect(page.result()).toBeNull();
  });

  it('holds every control disabled for exactly the window the reset owns', async () => {
    const { page } = await createPage();

    expect(page.controlsDisabled()).toBe(true);

    const loading = page.ngOnInit();

    expect(page.controlsDisabled()).toBe(true);

    await loading;

    expect(page.controlsDisabled()).toBe(false);

    // And it still tracks `building()` afterwards, which is the other half of
    // what the twenty-seven controls were binding before this existed.
    page.building.set(true);

    expect(page.controlsDisabled()).toBe(true);

    page.building.set(false);

    expect(page.controlsDisabled()).toBe(false);
  });

  /*
   * The owner's rule: a team does not require a Friend Captain, and an empty
   * seat boosts nothing. The corollary is that "the reader picked nobody" is
   * never re-derived by comparing slot 1 to slot 0 - the same character in both
   * leader seats is a legal team somebody may have chosen on purpose, and the
   * two cases are indistinguishable once written down that way.
   *
   * Two places still wrote the Captain into the Friend Captain's place.
   *
   * The built-team export was DEAD code - the engine fills both leader seats, so
   * the `?? slots[0]` branch never ran. It is covered anyway, because the reason
   * it was safe was never the reason recorded for leaving it, and the next
   * person to allow a partially built result would have shipped a wrong label in
   * silence.
   */
  it('exports a team with no Friend Captain seat as having no friend leader', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    page.result.set(
      createAutoBuildResult([
        { role: 'captain', character: createCharacterRecord(301), reasonChips: ['Captain slot'] },
      ]),
    );

    const payload = page.buildTeamExportPayload('2026-09-08T00:00:00.000Z');

    expect(payload?.team[0]?.leaderAssignment).toBe('captain');
    expect(payload?.team[0]?.leaderAssignment).not.toBe('dual');
    expect(payload?.team[0]?.isLeader).toBe(true);
  });

  /*
   * The preset export is the REACHABLE one, and it is the ordinary state: fill
   * the Captain slot, leave the Friend Captain slot empty for the builder to
   * choose, export. `effectiveFriendLeaderId` falls back to the Captain - right
   * for `selectedLeaderIds` and the coverage filter, which both dedupe - so the
   * file recorded `friendCaptainLeaderId: <captainId>` and labelled the Captain
   * 'dual', while `manualSlots` in the same payload correctly showed that seat
   * empty. The file disagreed with itself.
   */
  it('records an unfilled Friend Captain slot as empty in the preset export', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    page.manualSlots.set(createManualSlots({ captain: [101] }));

    expect(page.selectedFriendLeaderId()).toBeNull();
    // The shared accessor keeps its fallback: its two consumers dedupe, and
    // narrowing it would change the candidate pool rather than the record.
    expect(page.effectiveFriendLeaderId()).toBe(101);

    const payload = page.buildSelectionExportPayload('2026-09-08T00:00:00.000Z');

    expect(payload?.manualSelection.friendCaptainLeaderId).toBeNull();
    expect(payload?.manualSelection.captainLeaderId).toBe(101);

    for (const character of payload?.manualSelection.characters ?? []) {
      expect(character.leaderAssignment).not.toBe('dual');
    }
  });

  it('keeps normal auto build behavior when guided mode is disabled', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const result = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockResolvedValue(result);
    await page.ngOnInit();
    await page.buildTeam();

    expect(page.result()).toBe(result);
    expect(page.manualSlots().every((slot) => slot.characterIds.length === 0)).toBe(true);
  });

  /*
   * 869f1k0zv. 869f12xbc measured a completed build writing zero bytes of storage, so the result
   * did not survive a plain reload. These drive the whole round trip through the page.
   */
  it('parks the built result so a later visit can restore it', async () => {
    const { page, autoTeamBuilder, preferences } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    const raw = preferences.store.get('autoTeamBuilderResultV1');

    expect(raw).toBeTruthy();

    const snapshot = JSON.parse(raw!) as { version: number; result: { slots: unknown[] } };

    expect(snapshot.version).toBe(1);
    expect(snapshot.result.slots).toHaveLength(6);
    // Ids, not records: a six-slot result's character details alone average 26 KB.
    expect(raw).not.toContain('detailImageUrl');
  });

  it('restores the built team on a later page load', async () => {
    const first = await createPage();

    first.autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await first.page.ngOnInit();
    await first.page.buildTeam();

    const parked = first.preferences.store.get('autoTeamBuilderResultV1');
    const second = await createPage();

    second.preferences.store.set('autoTeamBuilderResultV1', parked!);
    await second.page.ngOnInit();


    expect(second.page.result()?.slots.map((slot) => slot.character.id)).toEqual([
      101, 102, 103, 104, 105, 106,
    ]);
    expect(second.page.result()?.slots.map((slot) => slot.role)).toEqual([
      'captain',
      'friendCaptain',
      'sub',
      'sub',
      'sub',
      'sub',
    ]);
  });

  it('clears the parked result when the page is reset', async () => {
    const { page, autoTeamBuilder, preferences } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    expect(preferences.store.get('autoTeamBuilderResultV1')).toBeTruthy();

    await page.resetPage();

    expect(preferences.store.get('autoTeamBuilderResultV1')).toBe('');
    expect(page.result()).toBeNull();
  });

  /*
   * Character data moves at every dataset release. A five-member team the builder never produced
   * looks like a result, so the whole snapshot is abandoned and dropped rather than half-restored.
   */
  it('abandons a parked result whose character has left the dataset', async () => {
    const first = await createPage();

    first.autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await first.page.ngOnInit();
    await first.page.buildTeam();

    const parked = first.preferences.store.get('autoTeamBuilderResultV1');
    const second = await createPage();

    second.preferences.store.set('autoTeamBuilderResultV1', parked!);
    second.repository.getDetailedCharactersByIds.mockResolvedValue([]);
    await second.page.ngOnInit();

    expect(second.page.result()).toBeNull();
    expect(second.preferences.store.get('autoTeamBuilderResultV1')).toBe('');
  });

  it('ignores a parked result that is not the shape this build writes', async () => {
    const { page, preferences } = await createPage();

    preferences.store.set('autoTeamBuilderResultV1', JSON.stringify({ version: 99, slots: [] }));
    await page.ngOnInit();

    expect(page.result()).toBeNull();
  });

  it('survives a store that throws instead of losing the page', async () => {
    const { page, autoTeamBuilder, preferences } = await createPage();

    preferences.set.mockRejectedValue(new Error('QuotaExceededError'));
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    // The build still shows. Only the parking failed.
    expect(page.result()?.slots).toHaveLength(6);
  });

  /*
   * 869f1k107. The two cooldown columns are NOT on the builder's records - CharacterProgression is
   * loaded per character on purpose - so the page reads them for the six team members.
   */
  it('builds a charge timeline for the team it just built', async () => {
    const { page, autoTeamBuilder, repository } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    expect(repository.getSpecialCooldownsByIds).toHaveBeenCalledWith([101, 102, 103, 104, 105, 106]);

    const timeline = page.specialChargeTimeline();

    expect(timeline?.entries).toHaveLength(6);
    expect(timeline?.turns).toBe(20);
    // Fastest first: 101 -> 13, 105 -> 12, so 105 leads.
    expect(timeline?.entries[0].maxLevelTurns).toBeLessThanOrEqual(
      timeline!.entries[timeline!.entries.length - 1].maxLevelTurns,
    );
  });

  /*
   * A special that never speeds up read as "with N to spare, at max special level - at level 1 it
   * takes N", which says the same number twice. A live pass caught it; Character Detail already
   * collapses the identical case.
   */
  it('does not claim a special speeds up when its cooldown never changes', async () => {
    const { page, autoTeamBuilder, repository } = await createPage();

    repository.getSpecialCooldownsByIds.mockImplementation(async (ids: number[]) =>
      ids.map((characterId) => ({ characterId, baseTurns: 10, maxLevelTurns: 10 })),
    );
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    const label = page.chargeTimelineEntryLabel(page.specialChargeTimeline()!.entries[0]);

    expect(label).toContain('does not speed up');
    expect(label).not.toContain('At level 1');
  });

  it('still says what levelling buys when the special does speed up', async () => {
    const { page, autoTeamBuilder, repository } = await createPage();

    repository.getSpecialCooldownsByIds.mockImplementation(async (ids: number[]) =>
      ids.map((characterId) => ({ characterId, baseTurns: 25, maxLevelTurns: 18 })),
    );
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    const label = page.chargeTimelineEntryLabel(page.specialChargeTimeline()!.entries[0]);

    expect(label).toContain('At level 1 it takes 25');
    expect(label).not.toContain('does not speed up');
  });

  /*
   * 869f1mcdv. The mode card stays away until the reader asks for one: the app has never had a
   * notion of a game mode, and appearing unasked on every build would claim the mode shaped the
   * result. It did not.
   */
  it('reads no mode until the reader picks one', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    expect(page.selectedGameMode()).toBeNull();
    expect(page.teamModeEffects()).toBeNull();
  });

  it('reads the built team against the mode the reader picked', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const built = createAutoBuildResult();

    built.slots[0].character.detail.specialText =
      "Boosts own ATK by 1.5x for 2 turns. If you are on a Treasure Map, deals 10%-25% of " +
      "enemies' current HP in True damage to all enemies, depending on your Treasure Map Level";
    autoTeamBuilder.buildTeam.mockResolvedValue(built);
    await page.ngOnInit();
    await page.buildTeam();

    page.onGameModeChange({ detail: { value: 'treasureMap' } } as CustomEvent<{ value: string }>);

    const effects = page.teamModeEffects();

    expect(page.selectedGameMode()).toBe('treasureMap');
    // Every member is listed, only one is marked.
    expect(effects?.members).toHaveLength(6);
    expect(effects?.affectedCount).toBe(1);
    expect(effects?.members[0].effect?.clause).toContain('If you are on a Treasure Map');
  });

  it('says plainly when nobody on the team cares about the mode', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();
    page.onGameModeChange({ detail: { value: 'kizunaClash' } } as CustomEvent<{ value: string }>);

    expect(page.teamModeEffects()?.affectedCount).toBe(0);
    expect(page.teamModeEffectsSummaryLabel()).toContain('Nobody on this team');
  });

  it('clears back to no mode, and rejects a value it does not know', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    page.onGameModeChange({ detail: { value: 'treasureMap' } } as CustomEvent<{ value: string }>);
    expect(page.selectedGameMode()).toBe('treasureMap');

    page.onGameModeChange({ detail: { value: null } } as CustomEvent<{ value: null }>);
    expect(page.selectedGameMode()).toBeNull();

    page.onGameModeChange({ detail: { value: 'coliseum' } } as CustomEvent<{ value: string }>);
    expect(page.selectedGameMode()).toBeNull();
  });

  it('does not change what the builder was asked for', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    const askedBefore = autoTeamBuilder.buildTeam.mock.calls.length;

    page.onGameModeChange({ detail: { value: 'treasureMap' } } as CustomEvent<{ value: string }>);

    // Picking a mode re-reads the team; it never re-runs or re-scopes the search.
    expect(autoTeamBuilder.buildTeam.mock.calls).toHaveLength(askedBefore);
    expect(page.result()?.slots).toHaveLength(6);
  });

  /*
   * 869f1rmuu. The page must HYDRATE the boost list, not just read the signal. Without it the
   * signal is empty at build time even when a list is stored, and the build silently runs with no
   * boosts - the stored list read [4551,4520,4408] while the engine got []. Every other test here
   * passed because the stub pre-populates the signal, which is why only a live pass found it.
   */
  it('hydrates the boosted list before a build can read it', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();

    expect(userState.readyBoostedCharacterIds).toHaveBeenCalled();
  });

  it('sends the boosted list to the builder', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();

    userState.boostedCharacterIds.set([101, 102]);
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    // buildTeam(classes, types, constraints, executionOptions) - the constraints are third.
    const constraints = autoTeamBuilder.buildTeam.mock.calls[0]![2] as {
      boostedCharacterIds: number[];
    };

    expect(constraints.boostedCharacterIds).toEqual([101, 102]);
  });

  it('has no timeline before anything is built', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.specialChargeTimeline()).toBeNull();
  });

  it('re-answers the timeline when the reader changes the run length', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    expect(page.specialChargeTimeline()?.readyCount).toBe(6);

    page.onTimelineTurnsChange({ target: { value: '5' } } as unknown as Event);

    expect(page.timelineTurns()).toBe(5);
    expect(page.specialChargeTimeline()?.readyCount).toBe(0);
    expect(page.specialChargeTimeline()?.entries.every((entry) => !entry.chargesInRun)).toBe(true);
  });

  it('clamps a run length the reader cannot mean', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    page.onTimelineTurnsChange({ target: { value: '0' } } as unknown as Event);
    expect(page.timelineTurns()).toBe(1);

    page.onTimelineTurnsChange({ target: { value: '9999' } } as unknown as Event);
    expect(page.timelineTurns()).toBe(99);
  });

  it('keeps the result when the cooldown query fails', async () => {
    const { page, autoTeamBuilder, repository } = await createPage();

    repository.getSpecialCooldownsByIds.mockRejectedValue(new Error('no database'));
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    expect(page.result()?.slots).toHaveLength(6);
    // Every member reads as unknown, which is the truth rather than a silent zero.
    expect(page.specialChargeTimeline()?.entries).toEqual([]);
    expect(page.specialChargeTimeline()?.unknownCharacterNames).toHaveLength(6);
  });

  it('rebuilds the timeline for a restored team', async () => {
    const first = await createPage();

    first.autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await first.page.ngOnInit();
    await first.page.buildTeam();

    const parked = first.preferences.store.get('autoTeamBuilderResultV1');
    const second = await createPage();

    second.preferences.store.set('autoTeamBuilderResultV1', parked!);
    await second.page.ngOnInit();

    expect(second.page.specialChargeTimeline()?.entries).toHaveLength(6);
  });

  it('guided auto build fills and requires only captain on the first run', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    page.onGuidedAutoBuildToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    await page.buildTeam();

    expect(page.result()).toBeNull();
    expect(page.manualSlots()).toMatchObject([
      { role: 'captain', characterIds: [101], requiredCharacterId: 101 },
      { role: 'friendCaptain', characterIds: [], requiredCharacterId: null },
      { role: 'sub1', characterIds: [], requiredCharacterId: null },
      { role: 'sub2', characterIds: [], requiredCharacterId: null },
      { role: 'sub3', characterIds: [], requiredCharacterId: null },
      { role: 'sub4', characterIds: [], requiredCharacterId: null },
    ]);
    expect(page.guidedAutoBuildSupportLabel()).toContain('Sub 1');
  });

  it('guided auto build uses the submit-time mode while the async build resolves', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockImplementation(async () => {
      page.guidedAutoBuildEnabled.set(false);

      return createAutoBuildResult();
    });
    await page.ngOnInit();
    page.guidedAutoBuildEnabled.set(true);
    await page.buildTeam();

    expect(page.result()).toBeNull();
    expect(page.manualSlots().find((slot) => slot.role === 'captain')).toMatchObject({
      role: 'captain',
      characterIds: [101],
      requiredCharacterId: 101,
    });
  });

  it('guided auto build skips filled slots, then validates the locked team when complete', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const result = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockResolvedValue(result);
    await page.ngOnInit();
    page.guidedAutoBuildEnabled.set(true);

    const guidedSteps: Array<[AutoBuildManualSlotSelection['role'], number]> = [
      ['captain', 101],
      ['sub1', 103],
      ['sub2', 104],
      ['sub3', 105],
      ['sub4', 106],
      ['friendCaptain', 102],
    ];

    for (const [role, characterId] of guidedSteps) {
      await page.buildTeam();

      expect(page.manualSlots().find((slot) => slot.role === role)).toMatchObject({
        role,
        characterIds: [characterId],
        requiredCharacterId: characterId,
      });
    }

    expect(page.result()).toBeNull();
    expect(page.manualSlots()).toMatchObject([
      { role: 'captain', characterIds: [101], requiredCharacterId: 101 },
      { role: 'friendCaptain', characterIds: [102], requiredCharacterId: 102 },
      { role: 'sub1', characterIds: [103], requiredCharacterId: 103 },
      { role: 'sub2', characterIds: [104], requiredCharacterId: 104 },
      { role: 'sub3', characterIds: [105], requiredCharacterId: 105 },
      { role: 'sub4', characterIds: [106], requiredCharacterId: 106 },
    ]);
    expect(page.guidedAutoBuildSupportLabel()).toBe(
      'All manual slots are filled. The next build validates the locked team.',
    );

    await page.buildTeam();

    expect(page.result()).toBe(result);
  });

  it('guided auto build copies leader branch selection metadata', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const captain = createBranchCaptainRecord(501, 'Branch Captain', false);
    const result = createAutoBuildResult([
      {
        role: 'captain',
        character: captain,
        reasonChips: ['Captain slot'],
        captainBranchSelection: {
          characterId: captain.id,
          mode: 'character2',
          label: 'Captain Ability (Character 2)',
          displayName: 'Character 2',
          source: 'auto',
        },
      },
      {
        role: 'friendCaptain',
        character: createCharacterRecord(502),
        reasonChips: ['Friend captain slot'],
      },
      { role: 'sub', character: createCharacterRecord(503), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(504), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(505), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(506), reasonChips: [] },
    ]);

    autoTeamBuilder.buildTeam.mockResolvedValue(result);
    await page.ngOnInit();
    page.guidedAutoBuildEnabled.set(true);
    await page.buildTeam();

    expect(page.manualSlots().find((slot) => slot.role === 'captain')).toMatchObject({
      role: 'captain',
      characterIds: [captain.id],
      requiredCharacterId: captain.id,
      branchSelections: [{ characterId: captain.id, mode: 'character2' }],
    });
  });

  it('guided auto build failure leaves manual slots unchanged', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const initialSlots = createManualSlots({ captain: [101] }, { captain: 101 });

    autoTeamBuilder.buildTeam.mockResolvedValue(null);
    await page.ngOnInit();
    page.manualSlots.set(initialSlots);
    page.guidedAutoBuildEnabled.set(true);
    await page.buildTeam();

    expect(page.result()).toBeNull();
    expect(page.manualSlots()).toEqual(initialSlots);
    expect(page.errorMessage()).not.toBe('');
  });

  it('guided auto build rejects fallback results without mutating manual slots', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const initialSlots = createManualSlots();
    const fallbackResult = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...fallbackResult,
      relaxation: {
        ...fallbackResult.relaxation,
        usedFallback: true,
      },
    });
    await page.ngOnInit();
    page.guidedAutoBuildEnabled.set(true);
    await page.buildTeam();

    expect(page.result()).toBeNull();
    expect(page.manualSlots()).toEqual(initialSlots);
    expect(page.errorMessage()).not.toBe('');
  });

  it('guided auto build rejects fallback results during final locked-team validation', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const initialSlots = createManualSlots(
      {
        captain: [101],
        friendCaptain: [102],
        sub1: [103],
        sub2: [104],
        sub3: [105],
        sub4: [106],
      },
      {
        captain: 101,
        friendCaptain: 102,
        sub1: 103,
        sub2: 104,
        sub3: 105,
        sub4: 106,
      },
    );
    const fallbackResult = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...fallbackResult,
      relaxation: {
        ...fallbackResult.relaxation,
        usedFallback: true,
      },
    });
    await page.ngOnInit();
    page.manualSlots.set(initialSlots);
    page.guidedAutoBuildEnabled.set(true);
    await page.buildTeam();

    expect(page.result()).toBeNull();
    expect(page.manualSlots()).toEqual(initialSlots);
    expect(page.errorMessage()).not.toBe('');
  });

  it('guided auto build locks optional prefilled slots before advancing', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ captain: [101] }));
    page.guidedAutoBuildEnabled.set(true);

    expect(page.guidedAutoBuildSupportLabel()).toContain('Captain');

    await page.buildTeam();

    expect(page.result()).toBeNull();
    expect(page.manualSlots().find((slot) => slot.role === 'captain')).toMatchObject({
      role: 'captain',
      characterIds: [101],
      requiredCharacterId: 101,
    });
    expect(page.manualSlots().find((slot) => slot.role === 'sub1')).toMatchObject({
      role: 'sub1',
      characterIds: [],
      requiredCharacterId: null,
    });
    expect(page.guidedAutoBuildSupportLabel()).toContain('Sub 1');
  });

  it('serializes required manual leader slots when building', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.favoritesOnly.set(false);
    page.requireFullCaptainAbilityCoverage.set(false);
    page.requireBothLeadersFullCaptainAbilityCoverage.set(false);
    page.requireSuperSpecialCriteriaCoverage.set(false);
    page.requireSuperTandemCriteriaCoverage.set(false);
    page.manualSlots.set(
      createManualSlots(
        {
          captain: [1],
          friendCaptain: [1],
        },
        {
          captain: 1,
          friendCaptain: 1,
        },
      ),
    );

    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        favoritesOnly: false,
        requireFullCaptainAbilityCoverage: false,
        requireBothLeadersFullCaptainAbilityCoverage: false,
        strictSuperSpecialCriteriaCoverage: false,
        strictSuperTandemCriteriaCoverage: false,
        manualSlots: createManualSlots(
          {
            captain: [1],
            friendCaptain: [1],
          },
          {
            captain: 1,
            friendCaptain: 1,
          },
        ),
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('passes selected character tag and name filters to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'all', tags: ['Straw Hat Pirates'] }],
    });
    page.selectedCharacterNames.set(['zoro', 'luffy']);
    page.requireAllSelectedCharacterNamesInTeam.set(true);

    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        selectedCharacterTags: ['Straw Hat Pirates'],
        selectedCharacterNames: ['zoro', 'luffy'],
        requireAllSelectedCharacterTagsInTeam: true,
        requireAllSelectedCharacterNamesInTeam: true,
      }),
      expect.any(Object),
    );
  });

  it('opens and closes the character tag set picker without touching the selection', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    expect(page.characterTagSetPickerOpen()).toBe(false);

    page.openCharacterTagSetPicker();

    expect(page.characterTagSetPickerOpen()).toBe(true);

    page.closeCharacterTagSetPicker();

    expect(page.characterTagSetPickerOpen()).toBe(false);
    expect(page.selectedCharacterTags()).toEqual([]);
  });

  it('canonicalises saved tag sets against the catalog and drops unknown tags', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [
        { id: 'set-1', operator: 'any', tags: ['straw hat pirates', 'Not A Real Crew'] },
        { id: 'set-2', operator: 'any', tags: ['Nothing Known'] },
      ],
    });

    const sets = page.characterTagSets().sets;

    expect(page.characterTagSetPickerOpen()).toBe(false);
    expect(sets).toHaveLength(1);
    expect(sets[0]?.tags).toEqual(['Straw Hat Pirates']);
    expect(page.selectedCharacterTags()).toEqual(['Straw Hat Pirates']);
  });

  it('flattens every populated set into the flat tag list sent to the builder', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [
        { id: 'set-1', operator: 'any', tags: ['Straw Hat Pirates', 'Minks'] },
        { id: 'set-2', operator: 'any', tags: ['Worst Generation'] },
      ],
    });

    expect(page.selectedCharacterTags()).toEqual([
      'Straw Hat Pirates',
      'Minks',
      'Worst Generation',
    ]);
  });

  it('only demands strict team-wide tag coverage when the selection really means AND', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(false);

    // A single tag is AND and OR at once, so it stays strict on the 'any' default.
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'any', tags: ['Straw Hat Pirates'] }],
    });

    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(true);

    // Two alternatives in one group is a genuine OR: the team need not cover both.
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'any', tags: ['Straw Hat Pirates', 'Minks'] }],
    });

    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(false);

    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'all', tags: ['Straw Hat Pirates', 'Minks'] }],
    });

    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(true);

    // OR across groups cannot be expressed as "cover every tag" either.
    page.saveCharacterTagSetSelection({
      operator: 'any',
      sets: [
        { id: 'set-1', operator: 'all', tags: ['Straw Hat Pirates'] },
        { id: 'set-2', operator: 'all', tags: ['Minks'] },
      ],
    });

    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(false);
  });

  it('summarises tag groups with the operator that joins them', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [
        { id: 'set-1', operator: 'any', tags: ['Straw Hat Pirates', 'Minks'] },
        { id: 'set-2', operator: 'any', tags: ['Worst Generation'] },
      ],
    });

    expect(page.characterTagSetGroups().map((group) => group.label)).toEqual([
      'Straw Hat Pirates or Minks',
      'Worst Generation',
    ]);
    expect(page.characterTagSetSummaryLabel()).toContain('EVERY group');

    page.saveCharacterTagSetSelection({
      operator: 'any',
      sets: [
        { id: 'set-1', operator: 'all', tags: ['Straw Hat Pirates', 'Minks'] },
        { id: 'set-2', operator: 'any', tags: ['Worst Generation'] },
      ],
    });

    expect(page.characterTagSetGroups()[0]?.label).toBe('Straw Hat Pirates and Minks');
    expect(page.characterTagSetSummaryLabel()).toContain('ANY group');
  });

  it('applies ability-derived requirement source tags and names from the modal', async () => {
    const { page, repository } = await createPage();
    const source = createCharacterRecord(990, 'Requirement Source');

    source.detail.superSpecialCriteria = {
      rawText: 'Any 2 of [Straw Hat Pirates] or Roronoa Zoro',
      requiresCaptain: false,
      hasNonRosterBranches: false,
      parserStatus: 'roster_only',
      rosterBranches: [
        {
          branchType: 'character_count_any',
          requiredCount: 2,
          matchMode: 'any_candidate',
          options: [
            { label: '[Straw Hat Pirates]', acceptedKeys: ['straw hat pirates'] },
            { label: 'Roronoa Zoro', acceptedKeys: ['roronoa zoro'] },
          ],
        },
      ],
    };
    repository.searchDetailedCharacters.mockResolvedValue([source]);

    await page.ngOnInit();
    await page.openRequirementSourceModal();

    expect(page.requirementSourceCandidateCards()).toHaveLength(1);
    page.applyRequirementSourceCharacter(source);

    expect(page.selectedCharacterTags()).toEqual(['Straw Hat Pirates']);
    expect(page.selectedCharacterNames()).toEqual(['roronoa zoro']);
    expect(page.requirementSourceModalOpen()).toBe(false);
  });

  it('renders one labelled character tag filter per picker without touching the team-wide gate', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const normalizedTemplate = template.replace(/\s+/g, ' ');

    expect(template.match(/<app-character-tag-filter/g)).toHaveLength(3);
    expect(template).toContain('testIdPrefix="atb-requirement-source"');
    expect(template).toContain('testIdPrefix="atb-manual"');
    expect(template).toContain('testIdPrefix="atb-exclude"');
    expect(normalizedTemplate).toContain('[selection]="requirementSourceTagSelection()"');
    expect(normalizedTemplate).toContain('[selection]="manualPickerTagSelection()"');
    expect(normalizedTemplate).toContain('[selection]="excludePickerTagSelection()"');
    expect(normalizedTemplate).toContain('[disabled]="requirementSourceCandidatesLoading()"');
    expect(normalizedTemplate).toContain('[disabled]="manualCandidatesLoading()"');
    expect(normalizedTemplate).toContain('[disabled]="excludedCandidatesLoading()"');
    expect(normalizedTemplate).toMatch(
      /\(filterChange\)="\s*onRequirementSourceTagFilterChange\(\$event\)\s*"/,
    );
    expect(normalizedTemplate).toMatch(
      /\(filterChange\)="\s*onCharacterPickerTagFilterChange\(\s*'manual',\s*\$event\s*\)\s*"/,
    );
    expect(normalizedTemplate).toMatch(
      /\(filterChange\)="\s*onCharacterPickerTagFilterChange\(\s*'excluded',\s*\$event\s*\)\s*"/,
    );

    // Each per-picker filter carries host copy saying it only narrows the
    // candidate list, so it cannot be read as the team-wide tag requirement.
    expect(normalizedTemplate).toContain("t('manual.tagFilterCaption')");
    expect(normalizedTemplate).toContain("t('exclude.tagFilterCaption')");
    expect(normalizedTemplate).toContain(
      "t( 'filters.characterRequirements.modal.tagFilterCaption' )",
    );
    expect(template.match(/class="picker-tag-filter__caption"/g)).toHaveLength(3);

    // The page-level team gate stays exactly where it was.
    expect(template).toContain('openCharacterTagSetPicker()');
    expect(template).toContain('[selection]="characterTagSets()"');
  });

  it('gates requirement source candidates on its own tag filter and clears it on close', async () => {
    const { page, repository } = await createPage();
    const source = createRequirementSourceCharacter();
    const otherSource = { ...createRequirementSourceCharacter(), id: 992, name: 'Other Source' };

    repository.searchDetailedCharacters.mockResolvedValue([source, otherSource]);

    await page.ngOnInit();
    await page.openRequirementSourceModal();

    // The query is always limited to the characters that can be a source; the tag filter
    // narrows that set further, and until it is used it adds nothing.
    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([
      source.id,
      otherSource.id,
    ]);

    await page.onRequirementSourceTagFilterChange({
      selection: { operator: 'any', sets: [{ id: 'set-1', operator: 'any', tags: ['Minks'] }] },
      matchingCharacterIds: [source.id, 424242],
    });

    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([source.id]);
    expect(page.requirementSourceTagSelection().sets).toHaveLength(1);

    page.closeRequirementSourceModal();

    expect(page.requirementSourceTagSelection().sets).toEqual([]);
    expect(page.requirementSourceTagCharacterIds()).toBeUndefined();
  });

  it('keeps an empty requirement source tag selection inert and gates an empty match set to nothing', async () => {
    const { page, repository } = await createPage();
    const source = createRequirementSourceCharacter();

    repository.searchDetailedCharacters.mockResolvedValue([source]);

    await page.ngOnInit();
    await page.openRequirementSourceModal();

    await page.onRequirementSourceTagFilterChange({
      selection: { operator: 'any', sets: [] },
      matchingCharacterIds: undefined,
    });

    // An empty selection must apply no gate beyond the source set itself.
    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([source.id]);
    expect(page.requirementSourceCandidates().map((character) => character.id)).toEqual([
      source.id,
    ]);

    await page.onRequirementSourceTagFilterChange({
      selection: { operator: 'any', sets: [{ id: 'set-1', operator: 'any', tags: ['Nobody'] }] },
      matchingCharacterIds: [],
    });

    // `[]` is "nothing matches" and must never collapse back into "no filter".
    expect(page.requirementSourceCandidates()).toEqual([]);
  });

  /*
   * 869exmktj (a). The repository yields every 250 rows while decorating, so a slow, broad query
   * started first could land after a narrow one typed later and overwrite it: the list showed
   * every source while the box said "zoro".
   */
  it('ignores a requirement source response that a newer search has replaced', async () => {
    const { page, repository } = await createPage();
    const zoroSource = createRequirementSourceCharacter();
    const otherSource = { ...createRequirementSourceCharacter(), id: 992, name: 'Other Source' };
    const broadResponse = createDeferred<CharacterDetailRecord[]>();

    repository.searchDetailedCharacters.mockResolvedValue([zoroSource, otherSource]);

    await page.ngOnInit();
    await page.openRequirementSourceModal();

    repository.searchDetailedCharacters
      .mockImplementationOnce(() => broadResponse.promise)
      .mockImplementationOnce(() => Promise.resolve([zoroSource]));

    const broad = page.onRequirementSourceSearchChange({ detail: { value: '' } } as CustomEvent<{
      value?: string | null;
    }>);
    const narrow = page.onRequirementSourceSearchChange({
      detail: { value: 'zoro' },
    } as CustomEvent<{ value?: string | null }>);

    await narrow;
    broadResponse.resolve([zoroSource, otherSource]);
    await broad;

    expect(page.requirementSourceSearchTerm()).toBe('zoro');
    expect(page.requirementSourceCandidates().map((character) => character.id)).toEqual([
      zoroSource.id,
    ]);
    expect(page.requirementSourceCandidatesLoading()).toBe(false);
  });

  /*
   * 869exmmfb. Finding the characters that can be a source parses every Captain Ability - about
   * 300 ms on a fast desktop for the whole catalogue - and it ran on every keystroke.
   */
  it('reads the whole catalogue for requirement sources once per opening, not per keystroke', async () => {
    const { page, repository } = await createPage();
    const source = createRequirementSourceCharacter();
    const plainCharacter = createCharacterRecord(993, 'No Requirements');

    repository.searchDetailedCharacters.mockResolvedValue([source, plainCharacter]);

    await page.ngOnInit();
    await page.openRequirementSourceModal();
    await page.onRequirementSourceSearchChange({ detail: { value: 'req' } } as CustomEvent<{
      value?: string | null;
    }>);
    await page.onRequirementSourceSearchChange({ detail: { value: 'requ' } } as CustomEvent<{
      value?: string | null;
    }>);

    const fullReads = repository.searchDetailedCharacters.mock.calls.filter(
      ([query]) => query.allowedCharacterIds === undefined,
    );

    expect(fullReads).toHaveLength(1);
    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([source.id]);

    page.closeRequirementSourceModal();
    await page.openRequirementSourceModal();

    expect(
      repository.searchDetailedCharacters.mock.calls.filter(
        ([query]) => query.allowedCharacterIds === undefined,
      ),
    ).toHaveLength(2);
  });

  it('does not keep a failed requirement source pass, so the next search tries again', async () => {
    const { page, repository } = await createPage();
    const source = createRequirementSourceCharacter();

    await page.ngOnInit();
    repository.searchDetailedCharacters.mockReset();
    repository.searchDetailedCharacters
      .mockRejectedValueOnce(new Error('dataset read failed'))
      .mockResolvedValue([source]);

    await expect(page.openRequirementSourceModal()).rejects.toThrow('dataset read failed');
    expect(page.requirementSourceCandidatesLoading()).toBe(false);

    await page.onRequirementSourceSearchChange({ detail: { value: '' } } as CustomEvent<{
      value?: string | null;
    }>);

    expect(page.requirementSourceCandidates().map((character) => character.id)).toEqual([
      source.id,
    ]);
  });

  it('renders requirement sources a page at a time', async () => {
    const { page, repository } = await createPage();
    const sources = Array.from({ length: 150 }, (_unused, index) => ({
      ...createRequirementSourceCharacter(),
      id: 5000 + index,
      name: `Source ${index}`,
    }));

    repository.searchDetailedCharacters.mockResolvedValue(sources);

    await page.ngOnInit();
    await page.openRequirementSourceModal();

    expect(page.requirementSourceCandidates()).toHaveLength(150);
    expect(page.requirementSourceCandidateCards()).toHaveLength(100);
    expect(page.requirementSourceCandidatesHasMore()).toBe(true);
    expect(page.requirementSourceCandidatesSummaryLabel()).toContain('150');

    page.loadMoreRequirementSourceCandidates();

    expect(page.requirementSourceCandidateCards()).toHaveLength(150);
    expect(page.requirementSourceCandidatesHasMore()).toBe(false);
  });

  it('gates the manual lock picker on its own tag filter, including load more', async () => {
    const { page, repository } = await createPage();

    repository.searchDetailedCharacters.mockResolvedValue(
      Array.from({ length: 100 }, (_unused, index) => createCharacterRecord(2000 + index)),
    );

    await page.ngOnInit();
    await page.openManualPickerModal();

    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toBeUndefined();

    await page.onCharacterPickerTagFilterChange('manual', {
      selection: { operator: 'any', sets: [{ id: 'set-1', operator: 'any', tags: ['Minks'] }] },
      matchingCharacterIds: [2000, 2001],
    });

    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([2000, 2001]);
    // Paging restarts under the new gate rather than keeping ungated rows.
    expect(lastDetailedSearchQuery(repository)?.offset).toBe(0);

    await page.loadMoreManualCharacterCandidates();

    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([2000, 2001]);
    expect(lastDetailedSearchQuery(repository)?.offset).toBe(100);

    // The excludes picker is an independent filter and must stay untouched.
    expect(page.excludePickerTagSelection().sets).toEqual([]);
    expect(page.excludePickerTagCharacterIds()).toBeUndefined();

    page.closeManualPickerModal();

    expect(page.manualPickerTagSelection().sets).toEqual([]);
    expect(page.manualPickerTagCharacterIds()).toBeUndefined();
  });

  it('gates the exclude picker on its own tag filter and clears it on close', async () => {
    const { page, repository } = await createPage();

    repository.searchDetailedCharacters.mockResolvedValue([createCharacterRecord(2100)]);

    await page.ngOnInit();
    await page.openExcludePickerModal();

    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toBeUndefined();

    await page.onCharacterPickerTagFilterChange('excluded', {
      selection: { operator: 'any', sets: [{ id: 'set-1', operator: 'any', tags: ['Minks'] }] },
      matchingCharacterIds: [2100],
    });

    expect(lastDetailedSearchQuery(repository)?.allowedCharacterIds).toEqual([2100]);
    expect(page.manualPickerTagSelection().sets).toEqual([]);

    page.closeExcludePickerModal();

    expect(page.excludePickerTagSelection().sets).toEqual([]);
    expect(page.excludePickerTagCharacterIds()).toBeUndefined();
  });

  it('clears every picker tag filter when the page is reset', async () => {
    const { page, repository } = await createPage();

    repository.searchDetailedCharacters.mockResolvedValue([createCharacterRecord(2200)]);

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.onCharacterPickerTagFilterChange('manual', {
      selection: { operator: 'any', sets: [{ id: 'set-1', operator: 'any', tags: ['Minks'] }] },
      matchingCharacterIds: [2200],
    });
    await page.openExcludePickerModal();
    await page.onCharacterPickerTagFilterChange('excluded', {
      selection: { operator: 'any', sets: [{ id: 'set-2', operator: 'any', tags: ['Minks'] }] },
      matchingCharacterIds: [2200],
    });
    await page.openRequirementSourceModal();
    await page.onRequirementSourceTagFilterChange({
      selection: { operator: 'any', sets: [{ id: 'set-3', operator: 'any', tags: ['Minks'] }] },
      matchingCharacterIds: [2200],
    });

    await page.resetPage();

    expect(page.manualPickerTagSelection().sets).toEqual([]);
    expect(page.manualPickerTagCharacterIds()).toBeUndefined();
    expect(page.excludePickerTagSelection().sets).toEqual([]);
    expect(page.excludePickerTagCharacterIds()).toBeUndefined();
    expect(page.requirementSourceTagSelection().sets).toEqual([]);
    expect(page.requirementSourceTagCharacterIds()).toBeUndefined();
  });

  it('widens an AND group to OR when a requirement source contributes new tags', async () => {
    const { page, repository } = await createPage();
    const source = createRequirementSourceCharacter();

    repository.searchDetailedCharacters.mockResolvedValue([source]);

    await page.ngOnInit();
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'all', tags: ['Minks'] }],
    });

    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(true);

    await page.openRequirementSourceModal();
    page.applyRequirementSourceCharacter(source);

    // Source tags are alternatives, so the group must not demand that one team
    // cover both affiliations at once.
    expect(page.characterTagSets().sets).toEqual([
      { id: 'set-1', operator: 'any', tags: ['Minks', 'Straw Hat Pirates'] },
    ]);
    expect(page.derivedRequireAllSelectedCharacterTagsInTeam()).toBe(false);
  });

  it('keeps the chosen AND operator when a requirement source adds nothing new', async () => {
    const { page, repository } = await createPage();
    const source = createRequirementSourceCharacter();

    repository.searchDetailedCharacters.mockResolvedValue([source]);

    await page.ngOnInit();
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'all', tags: ['Straw Hat Pirates'] }],
    });

    await page.openRequirementSourceModal();
    page.applyRequirementSourceCharacter(source);

    expect(page.characterTagSets().sets).toEqual([
      { id: 'set-1', operator: 'all', tags: ['Straw Hat Pirates'] },
    ]);
  });

  it('passes the selected leader boost filters to the builder and restores empty selections', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    expect(page.leaderBoostFilters()).toEqual(['HP', 'ATK']);

    page.onLeaderBoostFilterChange({ detail: { value: ['HP'] } } as CustomEvent<{
      value: ['HP'];
    }>);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      expect.any(Array),
      expect.any(Array),
      expect.objectContaining({
        leaderBoostFilters: ['HP'],
      }),
      expect.any(Object),
    );

    page.onLeaderBoostFilterChange({ detail: { value: [] } } as CustomEvent<{ value: [] }>);
    expect(page.leaderBoostFilters()).toEqual(['HP', 'ATK']);
  });

  it('passes leader boost ranges to the builder and resets them', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.onLeaderBoostRangeChange('ATK', 'min', {
      detail: { value: '5.25' },
    } as CustomEvent<{ value: string }>);
    page.onLeaderBoostRangeChange('ATK', 'max', {
      detail: { value: '6' },
    } as CustomEvent<{ value: string }>);
    page.onLeaderBoostRangeChange('HP', 'min', {
      detail: { value: '1.3' },
    } as CustomEvent<{ value: string }>);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      expect.any(Array),
      expect.any(Array),
      expect.objectContaining({
        leaderBoostRanges: {
          ATK: { min: 5.25, max: 6 },
          HP: { min: 1.3, max: null },
        },
      }),
      expect.any(Object),
    );

    await page.resetPage();
    expect(page.leaderBoostRanges()).toEqual(createEmptyAutoBuildLeaderBoostRanges());
  });

  it('saves leader boost settings from the Captain Ability picker and summarizes active requirements', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.saveCaptainLeaderBoostSettings({
      filters: ['ATK'],
      ranges: {
        ATK: { min: 5.25, max: 6 },
        HP: { min: 1.3, max: null },
      },
    });

    expect(page.leaderBoostFilters()).toEqual(['ATK']);
    expect(page.leaderBoostRanges()).toEqual({
      ATK: { min: 5.25, max: 6 },
      HP: { min: 1.3, max: null },
    });
    expect(page.captainLeaderBoostSummaryChips().map((chip) => chip.label)).toEqual([
      'Priority: ATK',
      'ATK 5.25-6',
      'HP from 1.3',
    ]);
    expect(page.captainFilterSummaryChips()).toEqual(page.captainLeaderBoostSummaryChips());
  });

  it('clears Captain Ability filters and leader boost settings together', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.captainAbilityDrafts.set([
      {
        draftId: 'captain-bind',
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      },
    ]);
    page.saveCaptainLeaderBoostSettings({
      filters: ['HP'],
      ranges: {
        ATK: { min: null, max: null },
        HP: { min: 1.3, max: 1.5 },
      },
    });

    await page.clearCaptainAbilityFilters();

    expect(page.captainAbilityDrafts()).toEqual([]);
    expect(page.leaderBoostFilters()).toEqual(['HP', 'ATK']);
    expect(page.leaderBoostRanges()).toEqual(createEmptyAutoBuildLeaderBoostRanges());
    expect(page.captainFilterSummaryChips()).toEqual([]);
  });

  it('uses strict leader and criteria coverage by default when building', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);

    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        requireFullCaptainAbilityCoverage: true,
        requireBothLeadersFullCaptainAbilityCoverage: true,
        strictSuperSpecialCriteriaCoverage: true,
        strictSuperTandemCriteriaCoverage: true,
      }),
      expect.any(Object),
    );
  });

  it('always passes strict both-leader tier coverage to the builder (auto-detect handles per-leader)', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    await page.buildTeam();

    expect(page.requireBothLeadersFullCaptainAbilityCoverage()).toBe(true);
    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      expect.any(Array),
      expect.any(Array),
      expect.objectContaining({
        requireBothLeadersFullCaptainAbilityCoverage: true,
      }),
      expect.any(Object),
    );
  });

  it('reports partial tier coverage and exposes result character tags', async () => {
    const { page } = await createPage();
    const captain = createCharacterRecord(200, 'DEX Captain');
    const dexSub = createCharacterRecord(202, 'DEX Sub');
    const psySub = createCharacterRecord(203, 'PSY Sub');

    captain.detail.captainAbility = 'Boosts ATK of [DEX] characters by 5x and HP by 1.3x.';
    captain.detail.characterTags = ['Straw Hat Pirates'];
    dexSub.detail.characterTags = ['Land of Wano'];
    psySub.detail.characterTags = ['Kid Pirates', 'Worst Generation'];
    page.result.set(
      createAutoBuildResult([
        { role: 'captain', character: captain, reasonChips: ['Captain slot'] },
        { role: 'friendCaptain', character: captain, reasonChips: ['Friend captain slot'] },
        { role: 'sub', character: dexSub, reasonChips: ['Covered'] },
        { role: 'sub', character: dexSub, reasonChips: ['Covered'] },
        { role: 'sub', character: dexSub, reasonChips: ['Covered'] },
        { role: 'sub', character: psySub, reasonChips: ['Partial'] },
      ]),
    );

    expect(page.teamSlots()[5]?.characterTags).toEqual(['Kid Pirates', 'Worst Generation']);
    expect(page.captainAbilityCoverageReportLabel()).toBe(
      '10 / 12 tier coverage slot checks covered.',
    );
    expect(page.captainAbilityCoverageMissingLabels()).toEqual([
      'Captain misses Sub 4.',
      'Friend Captain misses Sub 4.',
    ]);
  });

  it('formats slot explanation summaries, details, and missing metadata fallback', async () => {
    const { page } = await createPage();
    const baseline = createAutoBuildResult();

    page.result.set(
      createAutoBuildResult([
        {
          ...baseline.slots[0]!,
          explanation: {
            primaryReason: { code: 'manualPick' },
            reasons: [
              { code: 'manualPick' },
              { code: 'selectedTypeMatch', params: { types: ['DEX'], count: 1 } },
              { code: 'requiredAbilityMatch', params: { abilityKeys: ['remove_bind'], count: 1 } },
            ],
            fallbackReasons: [
              { code: 'fallbackDroppedTypes', params: { types: ['INT'], count: 1 } },
            ],
            rejectedCandidates: [
              {
                characterId: 901,
                characterName: 'Rejected Luffy',
                reasons: [
                  { code: 'lowerRequirementDemand' },
                  { code: 'rankingTieBreak' },
                ],
              },
              {
                characterId: 902,
                characterName: 'Rejected Zoro',
                reasons: [{ code: 'duplicateBaseConflict' }],
              },
            ],
          },
        },
        baseline.slots[1]!,
        ...baseline.slots.slice(2),
      ]),
    );

    const slots = page.teamSlots();

    expect(slots[0]?.hasStructuredExplanation).toBe(true);
    expect(slots[0]?.explanationSummaryLabel).toBe('Locked by a manual slot choice.');
    expect(slots[0]?.explanationDetailLabels).toEqual([
      'Locked by a manual slot choice.',
      'Matches selected type coverage: DEX.',
      'Covers 1 requested ability requirement(s): remove_bind.',
      'Fallback relaxed selected type coverage: INT.',
    ]);
    expect(slots[0]?.rejectedCandidateLabels).toEqual([
      {
        title: 'Rejected Luffy (#901)',
        reasonLabels: [
          'Contributes less to current requirements.',
          'Lost the current ranking tie-break.',
        ],
        groupCode: 'lowerRequirementDemand',
      },
      {
        title: 'Rejected Zoro (#902)',
        reasonLabels: ['Conflicts with unique base-character rules.'],
        groupCode: 'duplicateBaseConflict',
      },
    ]);
    expect(slots[1]?.hasStructuredExplanation).toBe(false);
    expect(slots[1]?.explanationSummaryLabel).toBe(
      'Selection metadata is unavailable for this slot.',
    );
  });

  /*
   * 869f127cc. The provisional team is shown only while a search is running, and is dropped on
   * every exit - including a cancelled or failed one. A team left on screen after the search that
   * produced it has stopped is worse than never showing one.
   */
  it('shows nothing provisional before a search has run', async () => {
    const { page } = await createPage();

    expect(page.previewResult()).toBeNull();
    expect(page.previewSlotNames()).toEqual([]);
  });

  it('names the provisional team slots while one is held', async () => {
    const { page } = await createPage();

    page.previewResult.set(createAutoBuildResult());

    expect(page.previewSlotNames().length).toBeGreaterThan(0);
  });

  it('tracks open explanation details separately from collapsed summaries', async () => {
    const { page } = await createPage();

    page.result.set(createAutoBuildResult());
    const [slot] = page.teamSlots();

    expect(slot).toBeDefined();
    expect(page.isSlotExplanationOpen(slot!.trackKey)).toBe(false);

    page.onSlotExplanationToggle(slot!.trackKey, {
      currentTarget: { open: true },
    } as unknown as Event);

    expect(page.isSlotExplanationOpen(slot!.trackKey)).toBe(true);

    page.onSlotExplanationToggle(slot!.trackKey, {
      currentTarget: { open: false },
    } as unknown as Event);

    expect(page.isSlotExplanationOpen(slot!.trackKey)).toBe(false);
  });

  /*
   * 869f127by. The per-candidate reason already shipped; what a thin result never said is why it
   * was thin AS A WHOLE. These three cover the wiring the pure grouping spec cannot: that the page
   * labels every candidate with the reason that DECIDED, counts them, and narrows on click.
   */
  it('groups the rejected pool by decisive reason, counted and ordered by count', async () => {
    const { page } = await createPage();
    const baseline = createAutoBuildResult();

    page.result.set(
      createAutoBuildResult([
        {
          ...baseline.slots[0]!,
          explanation: {
            primaryReason: { code: 'manualPick' },
            reasons: [],
            fallbackReasons: [],
            rejectedCandidates: [
              {
                characterId: 901,
                characterName: 'Cost One',
                // Blocked by the cap AND ranked lower: only the cap decided.
                reasons: [{ code: 'costConstraint' }, { code: 'lowerCoverageContribution' }],
              },
              {
                characterId: 902,
                characterName: 'Cost Two',
                reasons: [{ code: 'costConstraint' }],
              },
              {
                characterId: 903,
                characterName: 'Crew Conflict',
                reasons: [{ code: 'duplicateBaseConflict' }],
              },
            ],
          },
        },
        ...baseline.slots.slice(1),
      ]),
    );

    const [slot] = page.teamSlots();

    expect(slot?.rejectedCandidateGroups).toEqual([
      {
        code: 'costConstraint',
        count: 2,
        label: 'Would exceed the active cost budget.',
      },
      {
        code: 'duplicateBaseConflict',
        count: 1,
        label: 'Conflicts with unique base-character rules.',
      },
    ]);
    // The counts must account for the whole pool or the summary line contradicts its own chips.
    expect(
      slot!.rejectedCandidateGroups.reduce((sum, group) => sum + group.count, 0),
    ).toBe(slot!.rejectedCandidateLabels.length);
  });

  it('narrows the rejected list to the selected group and restores it on a second click', async () => {
    const { page } = await createPage();
    const baseline = createAutoBuildResult();

    page.result.set(
      createAutoBuildResult([
        {
          ...baseline.slots[0]!,
          explanation: {
            primaryReason: { code: 'manualPick' },
            reasons: [],
            fallbackReasons: [],
            rejectedCandidates: [
              {
                characterId: 901,
                characterName: 'Cost One',
                reasons: [{ code: 'costConstraint' }],
              },
              {
                characterId: 903,
                characterName: 'Crew Conflict',
                reasons: [{ code: 'duplicateBaseConflict' }],
              },
            ],
          },
        },
        ...baseline.slots.slice(1),
      ]),
    );

    const [slot] = page.teamSlots();

    expect(page.visibleRejectedCandidates(slot!)).toHaveLength(2);
    expect(page.isRejectedGroupSelected(slot!.trackKey, 'costConstraint')).toBe(false);

    page.onRejectedGroupToggle(slot!.trackKey, 'costConstraint');

    expect(page.isRejectedGroupSelected(slot!.trackKey, 'costConstraint')).toBe(true);
    expect(page.visibleRejectedCandidates(slot!).map((entry) => entry.title)).toEqual([
      'Cost One (#901)',
    ]);

    page.onRejectedGroupToggle(slot!.trackKey, 'costConstraint');

    expect(page.visibleRejectedCandidates(slot!)).toHaveLength(2);
  });

  it('keeps the narrowing of one slot out of the others', async () => {
    const { page } = await createPage();

    page.result.set(createAutoBuildResult());
    const slots = page.teamSlots();

    // Guard against the assertion below passing on two undefined track keys.
    expect(slots.length).toBeGreaterThan(1);
    expect(slots[0]!.trackKey).not.toBe(slots[1]!.trackKey);

    page.onRejectedGroupToggle(slots[0]!.trackKey, 'costConstraint');

    expect(page.isRejectedGroupSelected(slots[0]!.trackKey, 'costConstraint')).toBe(true);
    expect(page.isRejectedGroupSelected(slots[1]!.trackKey, 'costConstraint')).toBe(false);
  });

  it('formats relaxed Super Special Criteria warnings with character names', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();

    page.result.set({
      ...result,
      relaxation: {
        ...result.relaxation,
        usedFallback: true,
        ignoredLeaderSuperSpecialCriteria: true,
        ignoredSuperSpecialCriteriaCharacterNames: ['Luffy & Bonney'],
      },
    });

    expect(page.resultIgnoredLeaderSuperSpecialCriteria()).toBe(true);
    expect(page.ignoredSuperSpecialCriteriaLabel()).toBe(
      'Super Special will not activate for: Luffy & Bonney',
    );
  });

  it('formats relaxed Super Tandem warnings with character names', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();

    page.result.set({
      ...result,
      relaxation: {
        ...result.relaxation,
        usedFallback: true,
        ignoredSuperTandemCriteria: true,
        ignoredSuperTandemCriteriaCharacterNames: ['Luffy & Bonney'],
      },
    });

    expect(page.resultIgnoredSuperTandemCriteria()).toBe(true);
    expect(page.ignoredSuperTandemCriteriaLabel()).toBe(
      'Super Tandem will not activate for: Luffy & Bonney',
    );
  });

  it('shows passed and not-applicable rows in the final team report for exact builds', async () => {
    const { page } = await createPage();
    const captainAbilityText = 'Boosts ATK of DEX and PSY characters by 5x and HP by 1.3x.';
    const captain = createCharacterRecord(101);
    const friendCaptain = createCharacterRecord(102);
    const sub1 = createCharacterRecord(103);
    const sub2 = createCharacterRecord(104);
    const sub3 = createCharacterRecord(105);
    const sub4 = createCharacterRecord(106);
    captain.detail.captainAbility = captainAbilityText;
    friendCaptain.detail.captainAbility = captainAbilityText;
    captain.detail.captainAbilityVariants = [
      { key: 'base', label: 'Base Captain Ability', text: captainAbilityText },
    ];
    friendCaptain.detail.captainAbilityVariants = [
      { key: 'base', label: 'Base Captain Ability', text: captainAbilityText },
    ];
    const result = createAutoBuildResult([
      { role: 'captain', character: captain, reasonChips: ['Captain slot'] },
      {
        role: 'friendCaptain',
        character: friendCaptain,
        reasonChips: ['Friend captain slot'],
      },
      { role: 'sub', character: sub1, reasonChips: ['Burst'] },
      { role: 'sub', character: sub2, reasonChips: ['Utility'] },
      { role: 'sub', character: sub3, reasonChips: ['Consistency'] },
      { role: 'sub', character: sub4, reasonChips: ['Damage'] },
    ]);

    page.result.set({
      ...result,
      input: {
        ...result.input,
        requireAllSlotsInLeaderSuperEffectScope: true,
        requireFullCaptainAbilityCoverage: true,
        requireLeaderSuperSpecialCriteria: true,
        requireSuperTandemCriteria: true,
      },
      requestedInput: {
        ...result.requestedInput,
        requireAllSlotsInLeaderSuperEffectScope: true,
        requireFullCaptainAbilityCoverage: true,
        requireLeaderSuperSpecialCriteria: true,
        requireSuperTandemCriteria: true,
      },
    });

    const rows = page.finalReportRows();
    const byKey = new Map(rows.map((row) => [row.key, row]));

    expect(byKey.get('types')).toMatchObject({ state: 'passed' });
    expect(byKey.get('classes')).toMatchObject({ state: 'passed' });
    expect(byKey.get('leaderSuperScope')).toMatchObject({ state: 'passed' });
    expect(byKey.get('captainAbility')).toMatchObject({ state: 'passed' });
    expect(byKey.get('superSpecial')).toMatchObject({ state: 'passed' });
    expect(byKey.get('superTandem')).toMatchObject({ state: 'passed' });
    expect(byKey.get('characterTags')).toMatchObject({ state: 'notApplicable' });
    expect(byKey.get('characterNames')).toMatchObject({ state: 'notApplicable' });
  });

  it('reports what "characters of these classes" asked of the team', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();
    const twoClasses = ['Fighter', 'Slasher'];
    const buildWith = (
      requireAllSelectedClassesInTeam: boolean | undefined,
      selectedClassMatches = result.slots.length,
    ) => ({
      ...result,
      input: { ...result.input, selectedClasses: twoClasses, requireAllSelectedClassesInTeam },
      requestedInput: {
        ...result.requestedInput,
        selectedClasses: twoClasses,
        requireAllSelectedClassesPerCharacter: false,
        requireAllSelectedClassesInTeam,
      },
      coverage: { ...result.coverage, selectedClassMatches },
    });
    const classRow = () => page.finalReportRows().find((row) => row.key === 'classes');

    page.result.set(buildWith(false));
    expect(classRow()).toMatchObject({
      state: 'passed',
      detail: 'Every unit holds one of the selected classes: Fighter / Slasher.',
    });

    expect(page.selectedClassSummaryLabel()).toBe('6 / 6 units hold one of the selected classes.');

    // A manual pick or an "Allow any Friend Captain" pick can sit outside the selected classes. That
    // is the player's choice, not a relaxation - the builder's pool only holds those classes.
    page.result.set(buildWith(false, 5));
    expect(classRow()).toMatchObject({
      state: 'passed',
      detail:
        '5 of 6 units hold one of the selected classes: Fighter / Slasher. The rest are your own picks or a Friend Captain from "Allow any Friend Captain".',
    });
    expect(page.selectedClassSummaryLabel()).toBe('5 / 6 units hold one of the selected classes.');

    // A result saved before the flag existed keeps the reading it was built under.
    page.result.set(buildWith(undefined, 5));
    expect(classRow()).toMatchObject({
      state: 'passed',
      detail: expect.stringContaining('Team follows selected class coverage'),
    });
  });

  it('shows relaxed rows in the final team report when fallback ignores synergy rules', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();

    page.result.set({
      ...result,
      input: {
        ...result.input,
        types: ['DEX'],
        selectedClasses: ['Fighter'],
        selectedCharacterTags: [],
        selectedCharacterNames: [],
        requireAllSlotsInLeaderSuperEffectScope: false,
        requireFullCaptainAbilityCoverage: true,
        allowPartialCaptainAbilityCoverage: true,
        requireLeaderSuperSpecialCriteria: false,
        requireSuperTandemCriteria: false,
      },
      requestedInput: {
        ...result.requestedInput,
        types: ['DEX', 'INT'],
        selectedClasses: ['Fighter', 'Shooter'],
        selectedCharacterTags: ['Minks'],
        selectedCharacterNames: ['zoro'],
        requireAllSlotsInLeaderSuperEffectScope: true,
        requireFullCaptainAbilityCoverage: true,
        requireLeaderSuperSpecialCriteria: true,
        requireSuperTandemCriteria: true,
      },
      relaxation: {
        ...result.relaxation,
        usedFallback: true,
        droppedTypes: ['INT'],
        droppedClasses: ['Shooter'],
        droppedCharacterTags: ['Minks'],
        droppedCharacterNames: ['zoro'],
        ignoredLeaderSuperEffectScope: true,
        ignoredCaptainAbilityCoverage: true,
        ignoredLeaderSuperSpecialCriteria: true,
        ignoredSuperSpecialCriteriaCharacterNames: ['Luffy'],
        ignoredSuperTandemCriteria: true,
        ignoredSuperTandemCriteriaCharacterNames: ['Zoro'],
      },
    });

    const byKey = new Map(page.finalReportRows().map((row) => [row.key, row]));

    expect(byKey.get('types')).toMatchObject({
      state: 'relaxed',
      detail: expect.stringContaining('Team does not fully follow selected type coverage'),
    });
    expect(byKey.get('classes')).toMatchObject({ state: 'relaxed' });
    expect(byKey.get('characterTags')).toMatchObject({ state: 'relaxed' });
    expect(byKey.get('characterNames')).toMatchObject({ state: 'relaxed' });
    expect(byKey.get('leaderSuperScope')).toMatchObject({
      state: 'relaxed',
      detail: 'Team does not fully follow Leader Super Type/Class scope.',
    });
    expect(byKey.get('captainAbility')).toMatchObject({
      state: 'relaxed',
      detail: expect.stringContaining('Team does not fully pass Captain Ability tier coverage'),
    });
    expect(byKey.get('superSpecial')).toMatchObject({
      state: 'relaxed',
      detail: 'Super Special will not activate for: Luffy',
    });
    expect(byKey.get('superTandem')).toMatchObject({
      state: 'relaxed',
      detail: 'Super Tandem will not activate for: Zoro',
    });

    /*
     * 869f127c1. Every relaxed rule either says what would un-relax it or declines in the open.
     * This result relaxes all eight, so it is the one place that proves no family was forgotten.
     */
    expect(byKey.get('types')?.remedy).toBe(
      'Remove INT from your selection, or pick characters that carry it.',
    );
    expect(byKey.get('classes')?.remedy).toBe(
      'Remove Shooter from your selection, or pick characters that carry it.',
    );
    expect(byKey.get('characterTags')?.remedy).toBe(
      'Remove Minks from your selection, or pick characters that carry it.',
    );
    expect(byKey.get('characterNames')?.remedy).toBe(
      'Remove zoro from your selection, or pick characters that carry it.',
    );
    expect(byKey.get('leaderSuperScope')?.remedy).toBe(
      'Turn on Allow any Friend Captain, so the search can widen the leader pair.',
    );
    expect(byKey.get('superSpecial')?.remedy).toBe(
      'Meet the activation criteria for Luffy, or remove them from your selection.',
    );
    expect(byKey.get('superTandem')?.remedy).toBe(
      'Meet the activation criteria for Zoro, or remove them from your selection.',
    );
    // Points at the leader pair and counts the gaps, rather than repeating the whole sentences the
    // relaxed detail above it already prints.
    expect(byKey.get('captainAbility')?.remedy).toBe(
      'Pick a Captain or Friend Captain whose ability covers the 2 gap(s) named above.',
    );
  });

  it('prints no remedy on a rule the team kept', async () => {
    const { page } = await createPage();

    page.result.set(createAutoBuildResult());

    for (const row of page.finalReportRows()) {
      if (row.state !== 'relaxed') {
        expect(row.remedy).toBeNull();
      }
    }
  });

  it('disables builds when a leader boost range minimum is greater than maximum', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    expect(page.buildDisabled()).toBe(false);

    page.onLeaderBoostRangeChange('ATK', 'min', {
      detail: { value: '6' },
    } as CustomEvent<{ value: string }>);
    page.onLeaderBoostRangeChange('ATK', 'max', {
      detail: { value: '5' },
    } as CustomEvent<{ value: string }>);

    expect(page.hasInvalidLeaderBoostRanges()).toBe(true);
    expect(page.buildDisabled()).toBe(true);
    expect(page.leaderBoostRangeErrorLabel()).toBe(
      'Leader boost minimum cannot be greater than maximum.',
    );
  });

  it('clears deprecated scoped cost ranges before building and resets them', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.onLeaderCostRangeChange('min', {
      detail: { value: '20' },
    } as CustomEvent<{ value: string }>);
    page.onLeaderCostRangeChange('max', {
      detail: { value: '60' },
    } as CustomEvent<{ value: string }>);
    page.onSubCostRangeChange('min', {
      detail: { value: '20.5' },
    } as CustomEvent<{ value: string }>);
    page.onSubCostRangeChange('min', {
      detail: { value: '10' },
    } as CustomEvent<{ value: string }>);
    page.onSubCostRangeChange('max', {
      detail: { value: '40' },
    } as CustomEvent<{ value: string }>);
    page.onMaxTotalCostChange({
      detail: { value: '300' },
    } as CustomEvent<{ value: string }>);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      expect.any(Array),
      expect.any(Array),
      expect.objectContaining({
        leaderCostRange: createEmptyAutoBuildCostRange(),
        subCostRange: createEmptyAutoBuildCostRange(),
        maxTotalCost: null,
      }),
      expect.any(Object),
    );

    await page.resetPage();
    expect(page.leaderCostRange()).toEqual(createEmptyAutoBuildCostRange());
    expect(page.subCostRange()).toEqual(createEmptyAutoBuildCostRange());
    expect(page.maxTotalCost()).toBeNull();
  });

  it('ignores stale scoped cost range validation when deciding build availability', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    expect(page.buildDisabled()).toBe(false);

    page.onLeaderCostRangeChange('min', {
      detail: { value: '61' },
    } as CustomEvent<{ value: string }>);
    page.onLeaderCostRangeChange('max', {
      detail: { value: '60' },
    } as CustomEvent<{ value: string }>);

    expect(page.hasInvalidLeaderCostRange()).toBe(true);
    expect(page.buildDisabled()).toBe(false);
    expect(page.leaderCostRangeErrorLabel()).toBe(
      'Minimum leader cost cannot be greater than maximum leader cost.',
    );
  });

  it('keeps the build button label stable across selected filters', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    expect(page.buildButtonLabel()).toBe('Auto Team Build');

    page.selectedTypes.set(['DEX', 'STR', 'PSY']);
    page.selectedClasses.set(['Fighter', 'Slasher']);
    page.requireAllSelectedTypesInTeam.set(true);
    page.favoritesOnly.set(true);

    expect(page.buildButtonLabel()).toBe('Auto Team Build');
  });

  it('passes the live worker count resolver to the builder service execution options', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    userState.resolveAutoTeamBuilderWorkerCount.mockReturnValue(5);
    await page.buildTeam();

    const executionOptions = autoTeamBuilder.buildTeam.mock.calls[0]?.[3];

    expect(executionOptions?.getWorkerCount).toBeTypeOf('function');
    expect(executionOptions?.getWorkerCount()).toBe(5);
  });

  it('persists worker mode changes from the live build controls', async () => {
    const { page, userState } = await createPage();

    await page.onAutoTeamBuilderWorkerModeChange({
      detail: { value: 'manual' },
    } as CustomEvent<{ value: 'manual' }>);

    expect(userState.setAutoTeamBuilderWorkerPreference).toHaveBeenCalledWith({
      mode: 'manual',
      manualCount: 7,
    });
    expect(page.autoTeamBuilderWorkerPreference().mode).toBe('manual');
  });

  it('preserves worker mode when the live worker count changes', async () => {
    const { page, userState } = await createPage();

    await page.onAutoTeamBuilderManualWorkerCountChange({
      detail: { value: 3 },
    } as CustomEvent<{ value: number }>);

    expect(userState.setAutoTeamBuilderWorkerPreference).toHaveBeenCalledWith({
      mode: 'auto',
      manualCount: 3,
    });
    expect(page.autoTeamBuilderWorkerPreference()).toEqual({
      mode: 'auto',
      manualCount: 3,
    });
  });

  it('lets the live worker count change while a build is running without cancelling it', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();
    let resolveBuild!: (value: AutoBuildResult | null) => void;

    autoTeamBuilder.buildTeam.mockImplementation(
      () =>
        new Promise<AutoBuildResult | null>((resolve) => {
          resolveBuild = resolve;
        }),
    );

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);

    const buildPromise = page.buildTeam();

    await Promise.resolve();

    expect(page.building()).toBe(true);

    await page.onAutoTeamBuilderManualWorkerCountChange({
      detail: { value: 2 },
    } as CustomEvent<{ value: number }>);

    expect(userState.setAutoTeamBuilderWorkerPreference).toHaveBeenCalledWith({
      mode: 'auto',
      manualCount: 2,
    });
    expect(page.building()).toBe(true);

    resolveBuild(null);
    await buildPromise;

    expect(page.building()).toBe(false);
  });

  it('passes duplicate-character protection to the builder service by default', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        requireUniqueBaseCharacterNames: true,
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('always passes the strict Super Special Criteria coverage flag (auto-detect handles per-leader)', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        strictSuperSpecialCriteriaCoverage: true,
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('always passes the strict Super Tandem coverage flag (auto-detect handles per-leader)', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        strictSuperTandemCriteriaCoverage: true,
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('passes the leader super effect scope toggle to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.onRequireAllSlotsInLeaderSuperEffectScopeToggle({
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        requireAllSlotsInLeaderSuperEffectScope: true,
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('does not pass the removed no-super-leaders filter to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.not.objectContaining({
        requireLeadersWithoutSuperEffects: expect.anything(),
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('uses only leader super effect scope in the strict mode summary', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.requireAllSlotsInLeaderSuperEffectScope.set(true);

    expect(page.strictModeLabel()).toContain('leader super effect scope');
    expect(page.strictModeLabel()).not.toContain('no super leaders');
  });

  it('creates a candidate pool box before build using the exact selected-box scope', async () => {
    const { page, repository, userState } = await createPage();

    repository.getAutoBuilderCandidates.mockResolvedValue([
      createCharacterRecord(201, 'Scoped Candidate'),
      createCharacterRecord(901, 'Locked Outside Scope'),
    ]);

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.favoritesOnly.set(false);
    page.selectedCharacterBoxId.set('box-1');
    page.manualSlots.set(
      createManualSlots({
        captain: [901],
      }),
    );
    page.excludedCharacterIds.set([202]);

    await page.createCandidatePoolBox();

    expect(repository.getAutoBuilderCandidates).toHaveBeenCalledWith(['DEX'], null, {
      selectedClasses: ['Fighter'],
      allowedCharacterIds: [201, 202, 203],
      lockedCharacterIds: [901],
      excludedCharacterIds: [202],
    });
    expect(userState.saveCharacterBox).toHaveBeenCalledWith({
      name: 'Auto Builder Pool 1',
      characterIds: [201, 901],
    });
    expect(page.selectedCharacterBoxId()).toBe('box-3');
    expect(page.candidatePoolBoxFeedback()).toEqual({
      tone: 'success',
      title: 'Auto Builder Pool 1 is ready',
      details: ['2 characters were saved into the new character box.'],
    });
  });

  it('keeps locked manual picks outside favorite scope in the candidate pool box', async () => {
    const { page, repository } = await createPage();

    repository.getAutoBuilderCandidates.mockResolvedValue([
      createCharacterRecord(101, 'Favorite Candidate'),
      createCharacterRecord(700, 'Locked Non Favorite'),
    ]);

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.favoritesOnly.set(true);
    page.manualSlots.set(
      createManualSlots({
        captain: [700],
      }),
    );

    await page.createCandidatePoolBox();

    expect(repository.getAutoBuilderCandidates).toHaveBeenCalledWith(['DEX'], null, {
      selectedClasses: ['Fighter'],
      allowedCharacterIds: [101, 102, 103],
      lockedCharacterIds: [700],
      excludedCharacterIds: [],
    });
  });

  it('creates a candidate pool box from the captain-covered pool instead of the raw repository pool', async () => {
    const { page, repository, userState, autoTeamBuilder } = await createPage();
    const coveredCandidate = createCharacterRecord(301, 'Covered Candidate');
    const uncoveredCandidate = createCharacterRecord(302, 'Uncovered Candidate');
    const captain = createCharacterRecord(901, 'Selected Captain');

    repository.getAutoBuilderCandidates.mockResolvedValue([
      coveredCandidate,
      uncoveredCandidate,
      captain,
    ]);
    autoTeamBuilder.resolveCaptainCoveredCandidateRecords.mockReturnValue([
      coveredCandidate,
      captain,
    ]);

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.manualSlots.set(
      createManualSlots({
        captain: [901],
      }),
    );

    await page.createCandidatePoolBox();

    expect(autoTeamBuilder.resolveCaptainCoveredCandidateRecords).toHaveBeenCalledWith(
      [coveredCandidate, uncoveredCandidate, captain],
      {
        captainCharacterId: 901,
        friendCaptainCharacterId: 901,
        requireFullCaptainAbilityCoverage: true,
        requireBothLeadersFullCaptainAbilityCoverage: true,
      },
    );
    expect(userState.saveCharacterBox).toHaveBeenCalledWith({
      name: 'Auto Builder Pool 1',
      characterIds: [301, 901],
    });
  });

  it('creates a candidate pool box without truncating scopes larger than 1200 candidates', async () => {
    const { page, repository, userState } = await createPage();
    const candidateRecords = Array.from({ length: 1202 }, (_, index) =>
      createCharacterRecord(5000 + index, `Candidate ${index + 1}`),
    );

    repository.getAutoBuilderCandidates.mockResolvedValue(candidateRecords);

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.favoritesOnly.set(false);

    await page.createCandidatePoolBox();

    expect(repository.getAutoBuilderCandidates).toHaveBeenCalledWith(['DEX'], null, {
      selectedClasses: ['Fighter'],
      allowedCharacterIds: undefined,
      lockedCharacterIds: [],
      excludedCharacterIds: [],
    });
    expect(userState.saveCharacterBox).toHaveBeenCalledWith({
      name: 'Auto Builder Pool 1',
      characterIds: candidateRecords.map((candidate) => candidate.id),
    });
  });

  it('does not create a candidate pool box when the resolved pool is empty', async () => {
    const { page, repository, userState } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.selectedCharacterBoxId.set('box-empty');

    await page.createCandidatePoolBox();

    expect(repository.getAutoBuilderCandidates).not.toHaveBeenCalled();
    expect(userState.saveCharacterBox).not.toHaveBeenCalled();
    expect(page.candidatePoolBoxFeedback()).toEqual({
      tone: 'warning',
      title: 'No candidate pool is available',
      details: ['The current builder filters do not produce any searchable characters yet.'],
    });
    expect(page.selectedCharacterBoxId()).toBe('box-empty');
  });

  it('creates a candidate pool box after build without mutating the current result', async () => {
    const { page, repository, autoTeamBuilder } = await createPage();
    const buildResult = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockResolvedValue(buildResult);
    repository.getAutoBuilderCandidates.mockResolvedValue([
      createCharacterRecord(201, 'Candidate 1'),
      createCharacterRecord(202, 'Candidate 2'),
    ]);

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    await page.buildTeam();

    const resultBeforeBoxCreation = page.result();

    await page.createCandidatePoolBox();

    expect(page.result()).toBe(resultBeforeBoxCreation);
  });

  it('passes picker-selected Special requirements to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.saveAbilityPicker([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        requiredAbilities: expect.arrayContaining([
          expect.objectContaining({
            abilityKey: 'remove_bind',
            minTurns: null,
            requiredCharacterCount: 1,
          }),
        ]),
      }),
      expect.any(Object),
    );
  });

  it('keeps picker-selected Special abilities in the manual requirement drafts', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    await page.saveAbilityPicker([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);

    expect(page.requiredAbilityDrafts()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          abilityKey: 'remove_bind',
          minTurns: null,
          slotTokens: [],
          requiredCharacterCount: 1,
        }),
      ]),
    );
    expect(page.requiredAbilitySummaryChips().map((chip) => chip.label)).toContain('Bind');
    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
  });

  it('keeps Special requirements in manual slot filters', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    await page.saveAbilityPicker([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    page.activeManualSlotRole.set('captain');

    expect(page.manualCandidateFilters().requiredAbilities).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
  });

  it('removes extra-drop requirements from manual sub slot filters', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    await page.saveAbilityPicker([
      {
        draftId: 'drop-guaranteed',
        abilityKey: 'extra_drop_guaranteed',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    page.activeManualSlotRole.set('sub1');

    expect(page.manualCandidateFilters().requiredAbilities).toEqual([]);
  });

  it('does not filter manual candidate repository searches by ability requirements', async () => {
    const matchingLeader = createCharacterRecord(401, 'Buggy', [
      {
        key: 'extra_drop_any',
        label: 'Any Extra Drop',
        minTurns: null,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'captainAbility',
      },
      {
        key: 'extra_drop_guaranteed',
        label: 'Guaranteed Extra Drop',
        minTurns: null,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'captainAbility',
      },
    ]);
    const regularLeader = createCharacterRecord(402, 'Sanji');
    const { page, repository } = await createPage();

    repository.searchDetailedCharacters.mockResolvedValue([regularLeader, matchingLeader]);

    await page.ngOnInit();
    await page.openManualPickerModal();
    repository.searchDetailedCharacters.mockClear();
    await page.saveAbilityPicker([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);

    const lastCall =
      repository.searchDetailedCharacters.mock.calls[
        repository.searchDetailedCharacters.mock.calls.length - 1
      ]?.[0];

    expect(lastCall?.allowedCharacterIds).toBeUndefined();
    expect(page.manualCandidateCards().map((card) => card.character.id)).toEqual([402, 401]);
  });

  it('disables favorite-only auto-fill immediately', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.favoritesOnly.set(true);

    page.onFavoritesOnlyToggle({ detail: { checked: false } } as CustomEvent<{
      checked: boolean;
    }>);

    expect(page.favoritesOnly()).toBe(false);
  });

  it('disables favorite ship mode immediately', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.favoriteShipsOnly.set(true);

    page.onFavoriteShipsOnlyToggle({ detail: { checked: false } } as CustomEvent<{
      checked: boolean;
    }>);

    expect(page.favoriteShipsOnly()).toBe(false);
  });

  it('keeps duplicate-character protection enabled without a visible toggle', async () => {
    const { page } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );

    await page.ngOnInit();

    expect(page.requireUniqueBaseCharacterNames()).toBe(true);
    expect(template).not.toContain('onRequireUniqueBaseCharacterNamesToggle');
    expect(template).not.toContain('uniqueBaseCharacterNamesToggleLabel()');
  });

  it('passes configured ability requirements to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.requiredAbilityDrafts.set([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 2,
      },
      {
        draftId: 'barrier-1',
        abilityKey: 'remove_slot_barrier',
        minTurns: 2,
        slotTokens: ['DEX'],
        requiredCharacterCount: 1,
      },
    ]);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        requiredAbilities: [
          {
            abilityKey: 'remove_bind',
            minTurns: null,
            slotTokens: [],
            requiredCharacterCount: 2,
          },
        ],
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('opens and closes the shared ability picker without mutating requirements', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.requiredAbilityDrafts.set([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 2,
      },
    ]);

    page.openAbilityPicker();
    expect(page.abilityPickerOpen()).toBe(true);

    page.closeAbilityPicker();
    expect(page.abilityPickerOpen()).toBe(false);
    expect(page.requiredAbilityDrafts()).toEqual([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 2,
      },
    ]);
  });

  it('opens and closes the enemy mechanic picker without mutating the current drafts', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.enemyMechanicDrafts.set([
      {
        draftId: 'barrier-1',
        mechanicKey: 'enemy_barrier',
        category: 'enemyDefense',
        minTurns: 3,
        requiredCharacterCount: null,
        triggerTags: [],
        responseTags: [],
        conditionTags: [],
        derivedAbilityKey: 'remove_enemy_barrier',
      },
    ]);

    page.openEnemyMechanicPicker();
    expect(page.enemyMechanicPickerOpen()).toBe(true);

    page.closeEnemyMechanicPicker();
    expect(page.enemyMechanicPickerOpen()).toBe(false);
    expect(page.enemyMechanicDrafts()).toHaveLength(1);
  });

  it('applies shared picker drafts and refreshes the manual candidate pool on save', async () => {
    const { page, repository } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.openManualPickerModal();
    await page.openExcludePickerModal();
    repository.searchDetailedCharacters.mockClear();

    await page.saveAbilityPicker([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 2,
      },
    ]);

    expect(page.abilityPickerOpen()).toBe(false);
    expect(page.requiredAbilityDrafts()).toEqual([
      expect.objectContaining({
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 2,
      }),
    ]);
    expect(repository.searchDetailedCharacters).toHaveBeenCalledTimes(2);
  });

  it('preserves duplicate turn requirements from the shared ability picker', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);

    await page.saveAbilityPicker([
      {
        draftId: 'atk-down-5',
        abilityKey: 'remove_atk_down',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
      {
        draftId: 'atk-down-7',
        abilityKey: 'remove_atk_down',
        minTurns: 7,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        requiredAbilities: [
          {
            abilityKey: 'remove_atk_down',
            minTurns: 5,
            slotTokens: [],
            requiredCharacterCount: 1,
          },
          {
            abilityKey: 'remove_atk_down',
            minTurns: 7,
            slotTokens: [],
            requiredCharacterCount: 1,
          },
        ],
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('keeps enemy mechanics out of the Special-only requirement list on save', async () => {
    const { page, repository } = await createPage();

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.openExcludePickerModal();
    repository.searchDetailedCharacters.mockClear();

    await page.saveEnemyMechanicPicker([
      {
        mechanicKey: 'enemy_barrier',
        category: 'enemyDefense',
        minTurns: 3,
        triggerTags: [],
        responseTags: [],
        conditionTags: [],
        derivedAbilityKey: 'remove_enemy_barrier',
      },
    ]);

    expect(page.enemyMechanicPickerOpen()).toBe(false);
    expect(page.pageRequiredAbilities()).toEqual([]);
    expect(repository.searchDetailedCharacters).toHaveBeenCalledTimes(2);
  });

  it('passes the selected manual ship to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.selectManualShip(9001);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        manualShipId: 9001,
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('selects and clears the manual ship override inline', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    page.selectManualShip(9001);
    expect(page.selectedManualShipId()).toBe(9001);

    page.clearManualShipSelection();
    expect(page.selectedManualShipId()).toBeNull();
  });

  it('clears the ship lock on Reset, so the next ship is not locked by a choice made for the last one', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectManualShip(9001);
    page.onRequireManualShipToggle({ detail: { checked: true } } as CustomEvent<{ checked: boolean }>);
    expect(page.requireManualShip()).toBe(true);

    await page.resetPage();

    expect(page.selectedManualShipId()).toBeNull();
    expect(page.requireManualShip()).toBe(false);

    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.selectManualShip(9002);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenLastCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({ manualShipId: 9002, requireManualShip: false }),
      expect.anything(),
    );
  });

  it('opens and closes the compact manual picker modal without changing picker state', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.setShipPickerMode('ships');

    page.openManualPickerModal();

    expect(page.manualPickerModalOpen()).toBe(true);
    expect(page.shipPickerMode()).toBe('ships');
    expect(page.visibleManualShipCandidates()).toHaveLength(2);

    page.closeManualPickerModal();

    expect(page.manualPickerModalOpen()).toBe(false);
  });

  it('opens and closes the compact exclude picker modal without changing picker state', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.setExcludePickerMode('ships');

    page.openExcludePickerModal();

    expect(page.excludePickerModalOpen()).toBe(true);
    expect(page.excludePickerMode()).toBe('ships');
    expect(page.visibleExcludedShipCandidates()).toHaveLength(2);

    page.closeExcludePickerModal();

    expect(page.excludePickerModalOpen()).toBe(false);
  });

  it('keeps the full ship catalog available inline for manual ship selection while marking excluded ships as blocked', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.excludedShipIds.set([9002]);
    page.setShipPickerMode('ships');

    expect(page.manualShipCandidates().map((shipCard) => shipCard.ship.id)).toEqual([9001, 9002]);
    expect(page.manualShipBlockedIds()).toEqual([9002]);
    expect(page.manualShipSupportLabels()[9002]).toBe(
      'This ship is excluded and cannot be confirmed as the manual ship.',
    );
  });

  it('keeps non-favorite ships visible inline for manual ship selection but blocks selecting them when favorite ships only is enabled', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    userState.favoriteShipIds.set([9001]);
    await page.onFavoriteShipsOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    page.setShipPickerMode('ships');

    expect(page.manualShipCandidates().map((shipCard) => shipCard.ship.id)).toEqual([9001, 9002]);
    expect(page.manualShipBlockedIds()).toEqual([9002]);
    expect(page.manualShipSupportLabels()[9002]).toBe(
      'Only favorite ships can be confirmed while favorite ship mode is enabled.',
    );

    page.selectManualShip(9002);

    expect(page.selectedManualShipId()).toBeNull();
  });

  it('shows manual ship candidates 10 at a time and resets the visible count after searching', async () => {
    const { page, repository } = await createPage();

    repository.getShips.mockResolvedValue(createShipCatalog(23));
    await page.ngOnInit();
    page.setShipPickerMode('ships');

    expect(page.manualShipCandidates()).toHaveLength(23);
    expect(page.visibleManualShipCandidates()).toHaveLength(10);

    page.onManualShipListScroll(createShipListScrollEvent());

    expect(page.visibleManualShipCandidates()).toHaveLength(20);

    page.onManualShipSearchChange({ detail: { value: 'Ship' } } as CustomEvent<{
      value?: string | null;
    }>);

    expect(page.visibleManualShipCandidates()).toHaveLength(10);
  });

  it('shows excluded ship candidates 10 at a time and resets the visible count after searching', async () => {
    const { page, repository } = await createPage();

    repository.getShips.mockResolvedValue(createShipCatalog(24));
    await page.ngOnInit();
    page.favoriteShipsOnly.set(false);
    page.setExcludePickerMode('ships');

    expect(page.excludedShipCandidates()).toHaveLength(24);
    expect(page.visibleExcludedShipCandidates()).toHaveLength(10);

    page.onExcludedShipListScroll(createShipListScrollEvent());

    expect(page.visibleExcludedShipCandidates()).toHaveLength(20);

    page.onExcludeShipSearchChange({ detail: { value: 'Ship' } } as CustomEvent<{
      value?: string | null;
    }>);

    expect(page.visibleExcludedShipCandidates()).toHaveLength(10);
  });

  it('keeps all excluded ship candidates visible when favorite ship mode is enabled', async () => {
    const { page, userState } = await createPage();

    userState.favoriteShipIds.set([9001]);
    await page.ngOnInit();
    await page.onFavoriteShipsOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    page.setExcludePickerMode('ships');

    expect(page.excludedShipCandidates().map((shipCard) => shipCard.ship.id)).toEqual([9001, 9002]);
    expect(page.visibleExcludedShipCandidates().map((shipCard) => shipCard.ship.id)).toEqual([
      9001, 9002,
    ]);
  });

  it('passes slot-based OR picks to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.manualSlots.set(
      createManualSlots(
        {
          captain: [101, 102],
          sub1: [103, 104],
        },
        {
          sub1: 104,
        },
      ),
    );
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        manualSlots: createManualSlots(
          {
            captain: [101, 102],
            sub1: [103, 104],
          },
          {
            sub1: 104,
          },
        ),
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('passes excluded characters and ships to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.excludedCharacterIds.set([101, 102]);
    page.excludedShipIds.set([9002]);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        excludedCharacterIds: [101, 102],
        excludedShipIds: [9002],
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('passes the union of individual and character-box excludes to the builder service', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.excludedCharacterIds.set([202, 999]);
    page.selectedExcludeCharacterBoxId.set('box-1');
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        excludedCharacterIds: [202, 999, 201, 203],
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('passes favorite ship filters to the builder service', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();

    await page.ngOnInit();
    userState.favoriteShipIds.set([9002]);
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.onFavoriteShipsOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        favoriteShipsOnly: true,
        favoriteShipIds: [9002],
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('keeps non-leader manual candidates visible and selectable for leader slots', async () => {
    const { page } = await createPage();
    const leaderCandidate = createCharacterRecord(411, 'Leader Candidate');
    const subOnlyCandidate = createCharacterRecord(412, 'Sub Only');

    subOnlyCandidate.detail.captainAbility = '';

    await page.ngOnInit();
    page.manualCandidates.set([leaderCandidate, subOnlyCandidate]);
    page.activeManualSlotRole.set('captain');

    expect(
      page
        .manualCandidateCards()
        .map((candidate: { character: CharacterDetailRecord }) => candidate.character.id),
    ).toEqual([411, 412]);
    expect(page.canAssignCharacterToManualSlot('captain', subOnlyCandidate)).toBe(true);

    page.toggleCharacterInActiveManualSlot(subOnlyCandidate);

    expect(page.manualSlots().find((slot) => slot.role === 'captain')?.characterIds).toEqual([412]);
  });

  it('selects one VS captain branch in manual leader picks and hides Both', async () => {
    const { page } = await createPage();
    const vsCaptain = createBranchCaptainRecord(
      4469,
      'Zoro VS Lucci - Battling Swords and Hand Pistols',
      true,
    );

    await page.ngOnInit();
    page.manualCandidates.set([vsCaptain]);
    page.activeManualSlotRole.set('captain');

    expect(page.manualCandidateCards()[0]?.branchActions.map((action) => action.mode)).toEqual([
      'character1',
      'character2',
    ]);

    page.selectCaptainBranchInActiveManualSlot(vsCaptain, 'character2');

    expect(page.manualSlots().find((slot) => slot.role === 'captain')).toMatchObject({
      characterIds: [4469],
      branchSelections: [{ characterId: 4469, mode: 'character2' }],
    });
    expect(
      page.manualSlotCards().find((slot) => slot.role === 'captain')?.selectedCharacters[0]
        ?.branchLabel,
    ).toBe('Lucci');
    expect(page.manualCandidateCards()[0]?.selectedBranchLabel).toBe('Lucci');
  });

  it('offers Both for non-VS dual captain manual picks', async () => {
    const { page } = await createPage();
    const dualCaptain = createBranchCaptainRecord(4521, 'Garp & Coby - Combined Fists', false);

    await page.ngOnInit();
    page.manualCandidates.set([dualCaptain]);
    page.activeManualSlotRole.set('captain');

    expect(page.manualCandidateCards()[0]?.branchActions.map((action) => action.mode)).toEqual([
      'character1',
      'character2',
      'both',
    ]);

    page.selectCaptainBranchInActiveManualSlot(dualCaptain, 'both');

    expect(page.manualSlots().find((slot) => slot.role === 'captain')).toMatchObject({
      characterIds: [4521],
      branchSelections: [{ characterId: 4521, mode: 'both' }],
    });
  });

  it('copies all manual picks from Captain to Friend Captain', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ captain: [101, 102] }));
    page.lockedCharacterRecords.set({
      101: createCharacterRecord(101),
      102: createCharacterRecord(102),
    });
    page.activeManualSlotRole.set('captain');

    page.openManualCopyModal();
    page.toggleManualCopyTarget('friendCaptain', {
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);
    page.applyManualCopy();

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101, 102],
        friendCaptain: [101, 102],
      }),
    );
    expect(page.manualCopyModalOpen()).toBe(false);
  });

  it('toggles one required manual pick per slot', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ sub1: [301, 302] }));
    page.lockedCharacterRecords.set({
      301: createCharacterRecord(301),
      302: createCharacterRecord(302),
    });

    page.toggleRequiredManualSlotCharacter('sub1', 301);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')?.requiredCharacterId).toBe(301);
    expect(page.manualSlotCards().find((slot) => slot.role === 'sub1')?.selectedCharacters).toEqual(
      [
        expect.objectContaining({ id: 301, isRequiredInManualSlot: true }),
        expect.objectContaining({ id: 302, isRequiredInManualSlot: false }),
      ],
    );

    page.toggleRequiredManualSlotCharacter('sub1', 302);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')?.requiredCharacterId).toBe(302);

    page.toggleRequiredManualSlotCharacter('sub1', 302);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')?.requiredCharacterId).toBeNull();
  });

  it('clears required manual pick when the character or slot is removed', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ sub1: [301, 302] }, { sub1: 301 }));

    page.removeCharacterFromManualSlot('sub1', 301);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')).toMatchObject({
      characterIds: [302],
      requiredCharacterId: null,
    });

    page.toggleRequiredManualSlotCharacter('sub1', 302);
    page.clearManualSlot('sub1');

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')).toMatchObject({
      characterIds: [],
      requiredCharacterId: null,
    });
  });

  it('copy-merges selected manual picks into multiple sub slots while preserving targets', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.manualSlots.set(
      createManualSlots({
        sub1: [301, 302],
        sub2: [303],
      }),
    );
    page.lockedCharacterRecords.set({
      301: createCharacterRecord(301),
      302: createCharacterRecord(302),
      303: createCharacterRecord(303),
    });
    page.activeManualSlotRole.set('sub1');

    page.openManualCopyModal();
    page.toggleManualCopyCharacter(302, {
      detail: { checked: false },
    } as CustomEvent<{ checked: boolean }>);
    page.toggleManualCopyTarget('sub2', {
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);
    page.toggleManualCopyTarget('sub3', {
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);
    page.applyManualCopy();

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        sub1: [301, 302],
        sub2: [303, 301],
        sub3: [301],
      }),
    );
  });

  it('does not duplicate copied manual picks already present in a target slot', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.manualSlots.set(
      createManualSlots({
        captain: [101, 102],
        friendCaptain: [101],
      }),
    );
    page.lockedCharacterRecords.set({
      101: createCharacterRecord(101),
      102: createCharacterRecord(102),
    });
    page.activeManualSlotRole.set('captain');

    page.openManualCopyModal();
    page.toggleManualCopyTarget('friendCaptain', {
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);
    page.applyManualCopy();

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101, 102],
        friendCaptain: [101, 102],
      }),
    );
  });

  it('adds the best similar manual pick as an OR choice in the same slot', async () => {
    const { page, repository } = await createPage();
    const source = createCharacterRecord(301, 'Source Pick', [createBuilderAbility('remove_bind')]);
    const similar = createCharacterRecord(401, 'Similar Pick', [
      createBuilderAbility('remove_bind'),
    ]);
    const unrelated = createCharacterRecord(999, 'Unrelated Pick', [
      createBuilderAbility('remove_slot_barrier'),
    ]);

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ sub1: [301] }));
    page.lockedCharacterRecords.set({ 301: source });
    repository.searchDetailedCharacters.mockResolvedValue([unrelated, similar]);

    await page.addSimilarManualPick('sub1', source);

    expect(page.manualSlots()).toEqual(createManualSlots({ sub1: [301, 401] }));
    expect(page.lockedCharacterRecords()[401]?.name).toBe('Similar Pick');
    expect(page.manualSimilarPickFeedback()).toBe(
      'Added Similar Pick as a similar OR pick for Source Pick.',
    );
  });

  it('ranks exact ability-key matches ahead of newer partial similar manual picks', async () => {
    const { page, repository } = await createPage();
    const source = createCharacterRecord(301, 'Source Pick', [
      createBuilderAbility('remove_bind'),
      createBuilderAbility('remove_slot_barrier'),
    ]);
    const newerPartial = createCharacterRecord(999, 'Newer Partial Pick', [
      createBuilderAbility('remove_bind'),
    ]);
    const olderExact = createCharacterRecord(401, 'Older Exact Pick', [
      createBuilderAbility('remove_bind'),
      createBuilderAbility('remove_slot_barrier'),
    ]);

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ sub1: [301] }));
    page.lockedCharacterRecords.set({ 301: source });
    repository.searchDetailedCharacters.mockResolvedValue([newerPartial, olderExact]);

    await page.addSimilarManualPick('sub1', source);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')?.characterIds).toEqual([
      301, 401,
    ]);
  });

  it('uses newest id as the tie-breaker for equally similar manual picks', async () => {
    const { page, repository } = await createPage();
    const source = createCharacterRecord(301, 'Source Pick', [createBuilderAbility('remove_bind')]);
    const olderExact = createCharacterRecord(401, 'Older Exact Pick', [
      createBuilderAbility('remove_bind'),
    ]);
    const newerExact = createCharacterRecord(701, 'Newer Exact Pick', [
      createBuilderAbility('remove_bind'),
    ]);

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ sub1: [301] }));
    page.lockedCharacterRecords.set({ 301: source });
    repository.searchDetailedCharacters.mockResolvedValue([olderExact, newerExact]);

    await page.addSimilarManualPick('sub1', source);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')?.characterIds).toEqual([
      301, 701,
    ]);
  });

  it('skips selected, excluded, and unique-base invalid similar manual candidates', async () => {
    const { page, repository } = await createPage();
    const source = createCharacterRecord(301, 'Source Pick', [createBuilderAbility('remove_bind')]);
    const alreadySelected = createCharacterRecord(901, 'Already Selected Pick', [
      createBuilderAbility('remove_bind'),
    ]);
    const excluded = createCharacterRecord(902, 'Excluded Pick', [
      createBuilderAbility('remove_bind'),
    ]);
    const conflict = createCharacterRecord(903, 'Conflict Pick', [
      createBuilderAbility('remove_bind'),
    ]);
    const otherSlotConflict = createCharacterRecord(302, 'Other Slot Conflict', [
      createBuilderAbility('remove_slot_barrier'),
    ]);
    const fallback = createCharacterRecord(401, 'Fallback Pick', [
      createBuilderAbility('remove_bind'),
    ]);

    source.detail.partyConflictKeys = ['same-base'];
    alreadySelected.detail.partyConflictKeys = ['same-base'];
    conflict.detail.partyConflictKeys = ['same-base'];
    otherSlotConflict.detail.partyConflictKeys = ['same-base'];
    fallback.detail.partyConflictKeys = ['fallback-base'];

    await page.ngOnInit();
    page.requireUniqueBaseCharacterNames.set(true);
    page.excludedCharacterIds.set([902]);
    page.manualSlots.set(createManualSlots({ sub1: [301, 901], sub2: [302] }));
    page.lockedCharacterRecords.set({
      301: source,
      901: alreadySelected,
      302: otherSlotConflict,
    });
    repository.searchDetailedCharacters.mockResolvedValue([
      alreadySelected,
      excluded,
      conflict,
      fallback,
    ]);

    await page.addSimilarManualPick('sub1', source);

    expect(page.manualSlots().find((slot) => slot.role === 'sub1')?.characterIds).toEqual([
      301, 901, 401,
    ]);
  });

  it('leaves manual slots unchanged and shows feedback when no similar pick exists', async () => {
    const { page, repository } = await createPage();
    const source = createCharacterRecord(301, 'Source Pick', [createBuilderAbility('remove_bind')]);
    const unrelated = createCharacterRecord(999, 'Unrelated Pick', [
      createBuilderAbility('remove_slot_barrier'),
    ]);

    await page.ngOnInit();
    page.manualSlots.set(createManualSlots({ sub1: [301] }));
    page.lockedCharacterRecords.set({ 301: source });
    repository.searchDetailedCharacters.mockResolvedValue([unrelated]);

    await page.addSimilarManualPick('sub1', source);

    expect(page.manualSlots()).toEqual(createManualSlots({ sub1: [301] }));
    expect(page.manualSimilarPickFeedback()).toBe('No similar OR pick was found for Source Pick.');
  });

  it('keeps non-favorite manual candidates visible when favorites-only mode is enabled', async () => {
    const { page, userState } = await createPage();
    const favoriteCandidate = createCharacterRecord(411, 'Favorite Candidate');
    const nonFavoriteCandidate = createCharacterRecord(412, 'Non Favorite Candidate');

    userState.favoriteCharacterIds.set([411]);

    await page.ngOnInit();
    page.manualCandidates.set([favoriteCandidate, nonFavoriteCandidate]);
    page.activeManualSlotRole.set('sub1');
    await page.onFavoritesOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);

    expect(
      page
        .manualCandidateCards()
        .map((candidate: { character: CharacterDetailRecord }) => candidate.character.id),
    ).toEqual([411, 412]);
  });

  it('passes selected character box ids to the builder when a box is selected', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.favoritesOnly.set(false);
    page.onCharacterBoxChange({
      detail: { value: 'box-1' },
    } as CustomEvent<{ value?: string | null }>);
    expect(page.selectedCharacterBox()?.id).toBe('box-1');
    expect(page.buildDisabled()).toBe(false);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        candidateCharacterIds: [201, 202, 203],
      }),
      expect.any(Object),
    );
  });

  describe('1amndjnw5nm full Captain ability coverage switch', () => {
    const toggle = (checked: boolean) =>
      ({ detail: { checked } }) as CustomEvent<{ checked: boolean }>;

    it('starts on and sends both coverage settings as before', async () => {
      const { page, autoTeamBuilder } = await createPage();

      await page.ngOnInit();
      page.selectedClasses.set(['Fighter']);
      page.selectedTypes.set(['DEX']);
      expect(page.fullCaptainAbilityCoverage()).toBe(true);
      await page.buildTeam();

      expect(autoTeamBuilder.buildTeam).toHaveBeenLastCalledWith(
        ['Fighter'],
        ['DEX'],
        expect.objectContaining({
          requireFullCaptainAbilityCoverage: true,
          requireBothLeadersFullCaptainAbilityCoverage: true,
        }),
        expect.any(Object),
      );
    });

    it('switched off, turns off both settings; switched on again, turns both back on', async () => {
      const { page, autoTeamBuilder } = await createPage();

      await page.ngOnInit();
      page.selectedClasses.set(['Fighter']);
      page.selectedTypes.set(['DEX']);

      page.onFullCaptainAbilityCoverageToggle(toggle(false));
      expect(page.fullCaptainAbilityCoverage()).toBe(false);
      await page.buildTeam();
      expect(autoTeamBuilder.buildTeam).toHaveBeenLastCalledWith(
        ['Fighter'],
        ['DEX'],
        expect.objectContaining({
          requireFullCaptainAbilityCoverage: false,
          requireBothLeadersFullCaptainAbilityCoverage: false,
        }),
        expect.any(Object),
      );

      page.onFullCaptainAbilityCoverageToggle(toggle(true));
      expect(page.requireFullCaptainAbilityCoverage()).toBe(true);
      expect(page.requireBothLeadersFullCaptainAbilityCoverage()).toBe(true);
    });

    it('shows on when a preset turned on only one of the two settings', async () => {
      const { page } = await createPage();

      await page.ngOnInit();
      page.requireFullCaptainAbilityCoverage.set(false);
      page.requireBothLeadersFullCaptainAbilityCoverage.set(true);

      expect(page.fullCaptainAbilityCoverage()).toBe(true);
    });

    it('names the coverage in the builder label while it is on, and drops it when off', async () => {
      const { page } = await createPage();

      await page.ngOnInit();
      expect(page.strictModeLabel()).toContain('Captain Ability tier coverage');

      page.onFullCaptainAbilityCoverageToggle(toggle(false));
      expect(page.strictModeLabel()).not.toContain('Captain Ability tier coverage');
    });
  });

  describe('869f63h04 obtainable-only filter', () => {
    it('is off by default and sends no flag; switched on, it sends the flag', async () => {
      const { page, autoTeamBuilder } = await createPage();

      await page.ngOnInit();
      page.selectedClasses.set(['Fighter']);
      page.selectedTypes.set(['DEX']);
      expect(page.obtainableOnly()).toBe(false);
      await page.buildTeam();

      const offConstraints = autoTeamBuilder.buildTeam.mock.calls.at(-1)?.[2];

      expect(offConstraints).toBeDefined();
      expect(offConstraints).not.toHaveProperty('obtainableOnly');

      page.onObtainableOnlyToggle({ detail: { checked: true } } as CustomEvent<{
        checked: boolean;
      }>);
      await page.buildTeam();

      expect(autoTeamBuilder.buildTeam).toHaveBeenLastCalledWith(
        ['Fighter'],
        ['DEX'],
        expect.objectContaining({ obtainableOnly: true }),
        expect.any(Object),
      );
    });

    it('says in the result when the filter shaped the pool, from the result rather than the toggle', async () => {
      const { page } = await createPage();
      const result = createAutoBuildResult();

      await page.ngOnInit();
      page.selectedTypes.set(['DEX', 'PSY']);
      page.result.set({ ...result, input: { ...result.input, obtainableOnly: true } });
      page.obtainableOnly.set(false);

      expect(page.candidatePoolLabel()).toBe(
        'Built from the local pool while targeting DEX / PSY coverage. Auto-fill used only units from farming, shops or the Friend Point banner.',
      );

      page.result.set(result);
      page.obtainableOnly.set(true);

      expect(page.candidatePoolLabel()).toBe(
        'Built from the local pool while targeting DEX / PSY coverage.',
      );
    });

    it('saves as a box only the obtainable units, alone or inside the selected box', async () => {
      const { page, repository } = await createPage();

      repository.getObtainableCharacterIds.mockResolvedValue([202, 203, 777]);
      repository.getAutoBuilderCandidates.mockResolvedValue([createCharacterRecord(202)]);
      await page.ngOnInit();
      page.selectedTypes.set(['DEX']);
      page.selectedClasses.set(['Fighter']);
      page.obtainableOnly.set(true);

      await page.createCandidatePoolBox();

      expect(repository.getAutoBuilderCandidates).toHaveBeenLastCalledWith(['DEX'], null, {
        selectedClasses: ['Fighter'],
        allowedCharacterIds: [202, 203, 777],
        lockedCharacterIds: [],
        excludedCharacterIds: [],
      });

      // box-1 holds 201, 202 and 203: only the two obtainable ones stay.
      page.selectedCharacterBoxId.set('box-1');
      await page.createCandidatePoolBox();

      expect(repository.getAutoBuilderCandidates).toHaveBeenLastCalledWith(['DEX'], null, {
        selectedClasses: ['Fighter'],
        allowedCharacterIds: [202, 203],
        lockedCharacterIds: [],
        excludedCharacterIds: [],
      });
    });

    it('round-trips through the preset file and is cleared by a page reset', async () => {
      const { page } = await createPage();

      await page.ngOnInit();
      page.obtainableOnly.set(true);

      const payload = page.buildSelectionExportPayload('2026-11-27T00:00:00.000Z');

      expect(payload?.filters.obtainableOnly).toBe(true);

      await page['resetPageState']();

      expect(page.obtainableOnly()).toBe(false);

      const { state } = sanitizeAutoTeamSelectionImportPayload(
        parseAutoTeamSelectionImportPayload(JSON.stringify(payload)),
        {
          availableTypes: [],
          availableClasses: [],
          abilityCatalogItems: [],
          availableLockedCharacters: [],
        },
      );

      await page['applySelectionPresetState'](state);

      expect(page.obtainableOnly()).toBe(true);
    });

    it('names the filter when no team is found under it', async () => {
      const { page } = await createPage();

      await page.ngOnInit();
      page.selectedTypes.set(['DEX']);
      page.obtainableOnly.set(true);

      expect(page['resolveBuildFailureMessage']()).toContain(
        'only units from farming, shops or the Friend Point banner',
      );

      page.obtainableOnly.set(false);

      expect(page['resolveBuildFailureMessage']()).not.toContain('Friend Point banner');
    });

    it('adds the filter to the locked-pick messages that list no requirements', async () => {
      const { page, userState } = await createPage();

      userState.favoriteCharacterIds.set([101]);
      await page.ngOnInit();
      page.selectedTypes.set(['DEX']);
      page.manualSlots.set(createManualSlots({ captain: [101] }));
      page.favoritesOnly.set(true);

      const withoutFilter = page['resolveBuildFailureMessage']();

      page.obtainableOnly.set(true);

      expect(page['resolveBuildFailureMessage']()).toBe(
        `${withoutFilter} Only units from farming, shops or the Friend Point banner were searched.`,
      );
    });

    it('adds the filter to a message about what the pool could not supply', async () => {
      const { page } = await createPage();

      await page.ngOnInit();
      page.selectedTypes.set(['DEX']);
      page.obtainableOnly.set(true);
      page['resolveInfeasibilityMessage'] = () =>
        'None of the 40 characters in the pool can do it.';

      expect(page['resolveBuildFailureMessage']()).toBe(
        'None of the 40 characters in the pool can do it. Only units from farming, shops or the Friend Point banner were searched.',
      );
    });
  });

  it('passes the favorite and box intersection when both scopes are active', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();

    userState.favoriteCharacterIds.set([202, 999]);
    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.onCharacterBoxChange({
      detail: { value: 'box-1' },
    } as CustomEvent<{ value?: string | null }>);
    page.favoritesOnly.set(true);
    expect(page.buildDisabled()).toBe(false);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        candidateCharacterIds: [202],
        favoritesOnly: true,
      }),
      expect.any(Object),
    );
  });

  it('passes the any-friend-captain toggle to the builder without changing the selected box scope', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();

    userState.favoriteCharacterIds.set([202, 999]);
    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.onCharacterBoxChange({
      detail: { value: 'box-1' },
    } as CustomEvent<{ value?: string | null }>);
    page.favoritesOnly.set(true);
    page.allowAnyFriendCaptainAutoFill.set(true);

    expect(page.buildDisabled()).toBe(false);
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.objectContaining({
        candidateCharacterIds: [202],
        favoritesOnly: true,
        allowAnyFriendCaptainAutoFill: true,
      }),
      expect.any(Object),
    );
  });

  it('defaults and resets secondary auto build toggles to off', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.allowAnyFriendCaptainAutoFill()).toBe(false);
    expect(page.guidedAutoBuildEnabled()).toBe(false);

    page.allowAnyFriendCaptainAutoFill.set(true);
    page.guidedAutoBuildEnabled.set(true);
    await page['resetPageState']();

    expect(page.allowAnyFriendCaptainAutoFill()).toBe(false);
    expect(page.guidedAutoBuildEnabled()).toBe(false);
  });

  it('blocks builds and surfaces a clear message when the selected box is empty', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedCharacterBoxId.set('box-empty');
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);

    expect(page.buildDisabled()).toBe(true);
    expect(page.characterBoxBlockedMessage()).toBe(
      'Empty Box is empty. Add characters to the box or switch back to all characters.',
    );
  });

  it('blocks assigning excluded characters into manual team slots', async () => {
    const { page } = await createPage();
    const excludedCandidate = createCharacterRecord(413, 'Excluded Candidate');

    await page.ngOnInit();
    page.excludedCharacterIds.set([413]);
    page.manualCandidates.set([excludedCandidate]);
    page.activeManualSlotRole.set('sub1');

    expect(page.canAssignCharacterToManualSlot('sub1', excludedCandidate)).toBe(false);
    expect(page.manualCandidateCards()[0]?.selectionSupportLabel).toBe(
      'Excluded picks cannot be assigned to final team slots.',
    );
  });

  it('blocks assigning characters excluded through the selected exclude box', async () => {
    const { page } = await createPage();
    const boxCandidate = createCharacterRecord(201, 'Box Candidate');

    await page.ngOnInit();
    page.selectedExcludeCharacterBoxId.set('box-1');
    page.manualCandidates.set([boxCandidate]);
    page.activeManualSlotRole.set('sub1');

    expect(page.canAssignCharacterToManualSlot('sub1', boxCandidate)).toBe(false);
    expect(page.manualCandidateCards()[0]?.selectionSupportLabel).toBe(
      'Excluded picks cannot be assigned to final team slots.',
    );
  });

  it('uses the global remove translation for selected manual picks', async () => {
    const { page } = await createPage();
    const selectedCandidate = createCharacterRecord(415, 'Selected Candidate');

    await page.ngOnInit();
    page.manualCandidates.set([selectedCandidate]);
    page.manualSlots.set(
      createManualSlots({
        captain: [415],
      }),
    );
    page.activeManualSlotRole.set('captain');

    expect(page.manualCandidateCards()[0]?.actionLabel).toBe('Remove');
  });

  it('excluding a manual-locked character clears it from manual slots and keeps the exclude', async () => {
    const { page } = await createPage();
    const lockedCandidate = createCharacterRecord(414, 'Locked Candidate');

    await page.ngOnInit();
    page.manualSlots.set(
      createManualSlots({
        captain: [414],
        sub1: [414],
      }),
    );
    page.excludedCandidates.set([lockedCandidate]);

    expect(page.excludedCharacterCards()[0]?.selectionSupportLabel).toBe(
      'Excluding this character will remove it from Captain / Sub 1.',
    );

    page.toggleExcludedCharacter(lockedCandidate);

    expect(page.excludedCharacterIds()).toEqual([414]);
    expect(page.manualSlots()).toEqual(createManualSlots());
  });

  it('uses the global remove translation for excluded character cards', async () => {
    const { page } = await createPage();
    const excludedCandidate = createCharacterRecord(416, 'Excluded Candidate');

    await page.ngOnInit();
    page.excludedCharacterIds.set([416]);
    page.excludedCandidates.set([excludedCandidate]);

    expect(page.excludedCharacterCards()[0]?.actionLabel).toBe('Remove');
  });

  it('does not list exclude-box characters as individual selected exclude chips', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.lockedCharacterRecords.set({
      201: createCharacterRecord(201, 'Box Member'),
      202: createCharacterRecord(202, 'Manual Exclude'),
      203: createCharacterRecord(203, 'Box Member 2'),
    });
    page.selectedExcludeCharacterBoxId.set('box-1');
    page.excludedCharacterIds.set([202]);

    expect(page.excludedCharacters().map((character) => character.id)).toEqual([202]);
    expect(page.effectiveExcludedCharacterIds()).toEqual([202, 201, 203]);
    expect(page.excludedSelectionSummaryLabel()).toBe('3 excluded characters, 0 excluded ships.');
  });

  it('disables excluding a character that is already excluded through the selected box', async () => {
    const { page } = await createPage();
    const boxCandidate = createCharacterRecord(201, 'Box Candidate');

    await page.ngOnInit();
    page.selectedExcludeCharacterBoxId.set('box-1');
    page.excludedCandidates.set([boxCandidate]);

    expect(page.canExcludeCharacter(201)).toBe(false);
    expect(page.excludedCharacterCards()[0]).toMatchObject({
      isExcluded: false,
      isSelectable: false,
      actionLabel: 'Exclude',
      selectionSupportLabel: 'Already excluded by Story Box.',
    });
  });

  it('removes manual picks that belong to the newly selected exclude box', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.manualSlots.set(
      createManualSlots({
        captain: [201],
        sub1: [999, 202],
      }),
    );

    page.onExcludeCharacterBoxChange({
      detail: { value: 'box-1' },
    } as CustomEvent<{ value?: string | null }>);

    expect(page.selectedExcludeCharacterBoxId()).toBe('box-1');
    expect(page.manualSlots()).toEqual(
      createManualSlots({
        sub1: [999],
      }),
    );
  });

  it('keeps individual excludes removable when they overlap the selected exclude box', async () => {
    const { page } = await createPage();
    const overlappingCandidate = createCharacterRecord(201, 'Overlapping Candidate');

    await page.ngOnInit();
    page.selectedExcludeCharacterBoxId.set('box-1');
    page.excludedCharacterIds.set([201]);
    page.excludedCandidates.set([overlappingCandidate]);

    expect(page.canExcludeCharacter(201)).toBe(true);
    expect(page.excludedCharacterCards()[0]).toMatchObject({
      isExcluded: true,
      isSelectable: true,
      actionLabel: 'Remove',
    });

    page.toggleExcludedCharacter(overlappingCandidate);

    expect(page.excludedCharacterIds()).toEqual([]);
    expect(page.effectiveExcludedCharacterIds()).toEqual([201, 202, 203]);
  });

  it('excluding the current manual ship override clears the manual ship and keeps the exclude', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectManualShip(9001);
    page.toggleExcludedShip(9001);

    expect(page.selectedManualShipId()).toBeNull();
    expect(page.excludedShipIds()).toEqual([9001]);
    expect(page.canExcludeShip(9001)).toBe(true);
  });

  it('excluding a generated result character adds it to excludes, removes manual locks, and clears the current result', async () => {
    const { page } = await createPage();
    const currentResult = createAutoBuildResult();

    await page.ngOnInit();
    page.result.set(currentResult);
    page.manualSlots.set(
      createManualSlots({
        captain: [101],
      }),
    );

    page.toggleExcludedCharacter(currentResult.slots[0]!.character);

    expect(page.excludedCharacterIds()).toEqual([101]);
    expect(page.manualSlots()).toEqual(createManualSlots());
    expect(page.result()).toBeNull();
  });

  it('adds a generated captain to the matching manual slot while keeping the result visible', async () => {
    const { page } = await createPage();
    const currentResult = createAutoBuildResult();

    await page.ngOnInit();
    page.result.set(currentResult);
    page.currentTeamId.set('saved-auto-team');
    page.saveFeedbackError.set('Save failed');

    page.addResultCharacterToManualSlot(page.teamSlots()[0]!);

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101],
      }),
    );
    expect(page.lockedCharacterRecords()[101]?.name).toBe(currentResult.slots[0]!.character.name);
    expect(page.result()).toBe(currentResult);
    expect(page.currentTeamId()).toBeNull();
    expect(page.saveFeedbackError()).toBe('');
  });

  it('preserves a generated leader branch when adding the result to manual picks', async () => {
    const { page } = await createPage();
    const captain = createBranchCaptainRecord(
      4469,
      'Zoro VS Lucci - Battling Swords and Hand Pistols',
      true,
    );
    const currentResult = createAutoBuildResult([
      {
        role: 'captain',
        character: captain,
        reasonChips: ['Captain slot'],
        captainBranchSelection: {
          characterId: 4469,
          mode: 'character1',
          label: 'Captain Ability (Character 1)',
          displayName: 'Zoro',
          source: 'auto',
        },
      },
      {
        role: 'friendCaptain',
        character: createCharacterRecord(102),
        reasonChips: ['Friend captain slot'],
      },
      { role: 'sub', character: createCharacterRecord(103), reasonChips: ['Burst'] },
      { role: 'sub', character: createCharacterRecord(104), reasonChips: ['Utility'] },
      { role: 'sub', character: createCharacterRecord(105), reasonChips: ['Consistency'] },
      { role: 'sub', character: createCharacterRecord(106), reasonChips: ['Damage'] },
    ]);

    await page.ngOnInit();
    page.result.set(currentResult);

    page.addResultCharacterToManualSlot(page.teamSlots()[0]!);

    expect(page.manualSlots().find((slot) => slot.role === 'captain')).toMatchObject({
      characterIds: [4469],
      branchSelections: [{ characterId: 4469, mode: 'character1' }],
    });
    expect(
      page.manualSlotCards().find((slot) => slot.role === 'captain')?.selectedCharacters[0],
    ).toMatchObject({ branchLabel: 'Zoro' });
    expect(page.teamSlots()[0]?.captainBranchLabel).toBe('Starts as Zoro');
  });

  it('names a leader built on both sides in the result and in the manual slot (1amndjnu14n)', async () => {
    const { page } = await createPage();
    const captain = createBranchCaptainRecord(4597, 'Dual Captain', false);
    const currentResult = createAutoBuildResult([
      {
        role: 'captain',
        character: captain,
        reasonChips: ['Captain slot'],
        captainBranchSelection: {
          characterId: 4597,
          mode: 'both',
          label: 'Both Captain Ability branches',
          displayName: 'Both',
          source: 'auto',
        },
      },
      {
        role: 'friendCaptain',
        character: createCharacterRecord(102),
        reasonChips: ['Friend captain slot'],
      },
      { role: 'sub', character: createCharacterRecord(103), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(104), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(105), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(106), reasonChips: [] },
    ]);

    await page.ngOnInit();
    page.result.set(currentResult);

    expect(page.teamSlots()[0]?.captainBranchLabel).toBe('Uses both sides');

    page.addResultCharacterToManualSlot(page.teamSlots()[0]!);

    expect(
      page.manualSlotCards().find((slot) => slot.role === 'captain')?.selectedCharacters[0],
    ).toMatchObject({ branchLabel: 'Both sides' });
  });

  it('says when either side was enough for a leader on both sides (1amndjnu1ae)', async () => {
    const { page } = await createPage();
    const atkOnlyText = 'Boosts ATK of [PSY] characters by 3.5x.';
    const captain = createCharacterRecord(2180, 'ATK-only Dual Captain');
    captain.detail.captainAbility = atkOnlyText;
    captain.detail.captainAbilityVariants = [
      { key: 'character1', label: 'Captain Ability (Character 1)', text: atkOnlyText },
      {
        key: 'character2',
        label: 'Captain Ability (Character 2)',
        text: 'Boosts ATK of [PSY] characters by 2.75x.',
      },
    ];
    const currentResult = createAutoBuildResult([
      {
        role: 'captain',
        character: captain,
        reasonChips: ['Captain slot'],
        captainBranchSelection: {
          characterId: 2180,
          mode: 'both',
          label: 'Both Captain Ability branches',
          displayName: 'Both',
          source: 'auto',
        },
      },
      {
        role: 'friendCaptain',
        character: createCharacterRecord(102),
        reasonChips: ['Friend captain slot'],
      },
      { role: 'sub', character: createCharacterRecord(103), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(104), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(105), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(106), reasonChips: [] },
    ]);

    await page.ngOnInit();
    page.result.set(currentResult);

    expect(page.teamSlots()[0]?.captainBranchLabel).toBe('Uses both sides (either side counts)');

    page.result.set({
      ...currentResult,
      input: { ...currentResult.input, requireFullCaptainAbilityCoverage: true },
    });

    expect(page.teamSlots()[0]?.captainBranchLabel).toBe('Uses both sides');

    page.result.set({
      ...currentResult,
      input: { ...currentResult.input, requireBothLeadersFullCaptainAbilityCoverage: true },
    });

    expect(page.teamSlots()[0]?.captainBranchLabel).toBe('Uses both sides');

    // Asked for full coverage, built in the default mode: the label follows the build.
    page.result.set({
      ...currentResult,
      requestedInput: { ...currentResult.requestedInput, requireFullCaptainAbilityCoverage: true },
    });

    expect(page.teamSlots()[0]?.captainBranchLabel).toBe('Uses both sides (either side counts)');
  });

  it('adds generated subs to their matching manual sub slots', async () => {
    const { page } = await createPage();
    const currentResult = createAutoBuildResult();

    await page.ngOnInit();
    page.result.set(currentResult);

    page.addResultCharacterToManualSlot(page.teamSlots()[2]!);
    page.addResultCharacterToManualSlot(page.teamSlots()[5]!);

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        sub1: [103],
        sub4: [106],
      }),
    );
    expect(page.result()).toBe(currentResult);
  });

  it('does not add excluded generated characters to manual slots', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.excludedCharacterIds.set([101]);

    expect(page.canAddResultCharacterToManualSlot(page.teamSlots()[0]!)).toBe(false);

    page.addResultCharacterToManualSlot(page.teamSlots()[0]!);

    expect(page.manualSlots()).toEqual(createManualSlots());
  });

  it('allows generated result characters to become OR picks in another manual slot', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.manualSlots.set(
      createManualSlots({
        sub1: [101],
      }),
    );

    expect(page.canAddResultCharacterToManualSlot(page.teamSlots()[0]!)).toBe(true);

    page.addResultCharacterToManualSlot(page.teamSlots()[0]!);

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101],
        sub1: [101],
      }),
    );
  });

  it('excluding the current result ship recomputes the visible ship selection immediately', async () => {
    const { page } = await createPage();
    const currentResult = createAutoBuildResult();

    await page.ngOnInit();
    page.favoriteShipsOnly.set(false);
    page.selectedManualShipId.set(9001);
    page.result.set({
      ...currentResult,
      input: {
        ...currentResult.input,
        manualShipId: 9001,
      },
      requestedInput: {
        ...currentResult.requestedInput,
        manualShipId: 9001,
      },
      shipSelection: {
        ship: createShipRecord(9001),
        source: 'manual',
        reasonChips: ['Manual ship'],
      },
    });

    page.toggleExcludedShip(9001);

    expect(page.selectedManualShipId()).toBeNull();
    expect(page.excludedShipIds()).toEqual([9001]);
    expect(page.result()?.shipSelection?.ship.id).toBe(9002);
    expect(page.result()?.shipSelection?.source).toBe('recommended');
  });

  it('clears a non-favorite manual ship and recomputes the result ship when favorite ships only is enabled', async () => {
    const { page, userState } = await createPage();
    const currentResult = createAutoBuildResult();

    await page.ngOnInit();
    userState.favoriteShipIds.set([9002]);
    page.selectedManualShipId.set(9001);
    page.result.set({
      ...currentResult,
      input: {
        ...currentResult.input,
        manualShipId: 9001,
      },
      requestedInput: {
        ...currentResult.requestedInput,
        manualShipId: 9001,
      },
      shipSelection: {
        ship: createShipRecord(9001),
        source: 'manual',
        reasonChips: ['Manual ship'],
      },
    });

    await page.onFavoriteShipsOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);

    expect(page.selectedManualShipId()).toBeNull();
    expect(page.result()?.shipSelection?.ship.id).toBe(9002);
    expect(page.result()?.input.favoriteShipsOnly).toBe(true);
    expect(page.result()?.input.favoriteShipIds).toEqual([9002]);
  });

  it('describes favorites mode as favorite auto-fill for open slots in result copy', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX', 'PSY']);
    page.favoritesOnly.set(true);
    page.manualSlots.set(
      createManualSlots({
        captain: [101],
        sub1: [103],
      }),
    );
    page.result.set({
      ...result,
      input: {
        ...result.input,
        favoritesOnly: true,
      },
      requestedInput: {
        ...result.requestedInput,
        favoritesOnly: true,
      },
    });

    expect(page.candidatePoolLabel()).toBe(
      'Built with favorite-only auto-fill for open slots while targeting DEX / PSY coverage.',
    );
  });

  it('formats captain-sourced abilities with a source suffix', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(
      page['formatCharacterAbility']({
        key: 'ignore_normal_attack_only',
        label: 'Ignore Normal Attack Only (NAO)',
        minTurns: null,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'captainAbility',
      }),
    ).toBe('Ignore Normal Attack Only (NAO) • Captain');
  });

  it('returns detail links only for selected characters', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.getCharacterDetailLink({ id: 404 } as never)).toEqual(['/characters', '404']);
    expect(page.getCharacterDetailLink(null)).toBeNull();
  });

  it('formats selectable debuff pain coverage with a dedicated label', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(
      page['formatCharacterAbility']({
        key: 'remove_pain',
        label: 'Remove Pain',
        minTurns: 5,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'specialText',
        coverageMode: 'selectedDebuff',
      }),
    ).toBe('Remove Pain (selectable debuff) (5 turns)');
  });

  it('formats ability requirements with a character-count prefix only when needed', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(
      page.formatAbilityRequirement({
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 2,
      }),
    ).toBe('Bind (>=2 chars • 5 turns)');
    expect(
      page.formatAbilityRequirement({
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      }),
    ).toBe('Bind (5 turns)');
  });

  it('sanitizes empty character counts back to an effective default of 1', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.requiredAbilityDrafts.set([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: null,
      },
    ]);

    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
  });

  it('summarizes mixed pain coverage modes in the ability catalog label', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(
      page.formatAbilityCatalogItemLabel({
        key: 'remove_pain',
        label: 'Remove Pain',
        supportsTurns: true,
        supportsSlotTokens: false,
        availableSlotTokens: [],
        availableSources: ['specialText', 'captainAbility'],
        availableCoverageModes: ['explicit', 'selectedDebuff'],
        matchCount: 6,
        sampleCharacterIds: [2602, 4095],
        sampleTexts: [
          'Reduces 2 selected debuffs duration by 10 turns.',
          'Reduces Pain duration by 5 turns.',
        ],
      }),
    ).toBe('Remove Pain (includes selectable debuff counters)');
  });

  it('renders character detail links on thumbnails and names instead of detail buttons', async () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.ts'),
      'utf8',
    );
    const normalizedTemplate = template.replace(/\s+/g, ' ');

    expect(template).toContain("'common.actions.reset' | transloco");
    expect(template).not.toContain('common.actions.viewDetails');
    expect(template).not.toContain('detail-link-button');
    expect(template.match(/class="character-detail-thumb-link/g)).toHaveLength(4);
    expect(template.match(/class="character-detail-name-link/g)).toHaveLength(4);
    expect(normalizedTemplate).toMatch(
      /\[routerLink\]="\s*getCharacterDetailLink\(\s*candidateCard\.character\s*\)\s*"/,
    );
    expect(normalizedTemplate).toContain('[routerLink]="getCharacterDetailLink(slot.character)"');
    expect(template).toContain('(click)="saveTeam()"');
    expect(template).not.toContain('<ng-lottie');
    expect(template).toContain('[disabled]="saveUiLocked()"');
    expect(template).toContain('{{ saveButtonLabel() }}');
    expect(template).toContain('class="build-submit-button"');
    expect(template).toContain('{{ buildButtonLabel() }}');
    expect(template).toContain('(click)="pauseBuild()"');
    expect(template).toContain('(click)="resumeBuild()"');
    expect(template).toContain('(click)="downloadSelectionJson()"');
    expect(template).not.toContain('(click)="downloadTeamJson()"');
    expect(template).not.toContain('(click)="downloadSavedTeamImportJson()"');
    expect(template).toContain('compare-launch-card');
    expect(template).not.toContain('[disabled]="!canDownloadTeamJson()"');
    expect(normalizedTemplate).toContain(
      '#compareImportInput type="file" hidden accept="application/json,.json"',
    );
    expect(normalizedTemplate).toMatch(
      /@if\s*\(\s*!building\(\)\s*\)\s*\{\s*<section class="glass-card compare-launch-card"/,
    );
    expect(template).toContain("t('compare.guideLink')");
    expect(normalizedTemplate).toMatch(/@if\s*\(\s*result\(\);\s*as current\s*\)/);
    expect(template).not.toContain('slot.abilityChips');
    expect(template).not.toContain('slot.snippet');
    expect(template).toContain('<app-ability-filter-rail');
    expect(template).toContain('requiredCharacterAbilityRailItems(view)');
    expect(source).not.toContain("this.buildRequiredCharacterAbilityRailItem(view, 'captain')");
    expect(template).toContain('captainAbilityFilters.title');
    expect(template).toContain('captainAbilityDrafts()');
    expect(template).toContain('availableCaptainAbilityCatalogItems()');
    expect(template).toContain('captainFilterSummaryChips()');
    expect(template).toContain('[showLeaderBoostControls]="true"');
    expect(template).toContain('[leaderBoostFilters]="leaderBoostFilters()"');
    expect(template).toContain('[leaderBoostRanges]="leaderBoostRanges()"');
    expect(normalizedTemplate).toMatch(
      /\(saveLeaderBoostSettings\)="\s*saveCaptainLeaderBoostSettings\(\$event\)\s*"/,
    );
    expect(template).not.toContain("t('filters.leaderBoost.label')");
    expect(template).not.toContain('(ionChange)="onLeaderBoostFilterChange($event)"');
    expect(template).not.toContain('onRequireFullCaptainAbilityCoverageToggle($event)');
    expect(template).not.toContain('onRequireBothLeadersFullCaptainAbilityCoverageToggle($event)');
    expect(template).not.toContain('onRequireSuperSpecialCriteriaCoverageToggle($event)');
    expect(template).not.toContain('onRequireSuperTandemCriteriaCoverageToggle($event)');
    expect(template).toContain('ignoredSuperTandemCriteriaLabel()');
    expect(template).toContain('captainAbilityCoverageReportLabel()');
    expect(template).toContain('slot.characterTags');
    expect(template).toContain('clearRequiredCharacterAbilityCategory(');
    expect(template).not.toContain('ability-requirements-selected-row');
    expect(template).toContain('<app-ability-requirement-picker');
    expect(template).toContain('<app-character-ability-groups');
    expect(template).toContain('<app-captain-team-condition-status');
    expect(template).toContain('resultTeamConditionStatus()');
    expect(template).toContain('manual-locks-card');
    expect(template).not.toContain('fixedManualTeamConditionStatus()');
    expect(template).not.toContain('fixed-manual-team-card');
    expect(template).toContain('captain-condition-panel--full');
    expect(template).toContain('captain-condition-panel--partial');
    expect(template).not.toContain('<app-enemy-mechanic-picker');
    expect(template).not.toContain('<app-special-ability-picker');
    expect(template).not.toContain('<app-ship-picker');
    expect(template).not.toContain('leaderSuperEffectScopeToggleLabel()');
    expect(template).not.toContain('typeStrictToggleLabel()');
    expect(template).not.toContain('classStrictToggleLabel()');
    expect(template).not.toContain('characterTagStrictToggleLabel()');
    expect(template).not.toContain('characterNameStrictToggleLabel()');
    expect(template).not.toContain('onRequireAllSelectedTypesToggle');
    expect(template).not.toContain('onRequireAllSelectedClassesToggle');
    expect(template).not.toContain('onRequireAllSelectedCharacterNamesToggle');
    // The character tag strictness toggle stays absent, but it is no longer a
    // dead end: the AND/OR the toggle used to hint at is now expressed by the
    // tag-set modal, which the template must host.
    expect(template).not.toContain('onRequireAllSelectedCharacterTagsToggle');
    expect(template).not.toContain('<ion-searchbar class="character-tag-search"');
    expect(template).not.toContain('addSelectedCharacterTag(');
    expect(template).not.toContain('removeSelectedCharacterTag(');
    expect(template).not.toContain('filteredCharacterTagSuggestions()');
    expect(template).toContain('<app-character-tag-set-picker');
    expect(template).toContain('[selection]="characterTagSets()"');
    expect(template).toContain('(saveSelection)="saveCharacterTagSetSelection($event)"');
    expect(template).toContain('characterTagSetSummaryLabel()');
    expect(template).toContain('data-testid="character-tag-set-trigger"');
    expect(template).not.toContain("t('filters.cost.label')");
    expect(template).not.toContain("t('filters.totalCost.label')");
    expect(template).not.toContain('onLeaderCostRangeChange');
    expect(template).not.toContain('onSubCostRangeChange');
    expect(template).not.toContain('onMaxTotalCostChange');
    expect(template).toContain('allowAnyFriendCaptainAutoFillToggleLabel()');
    expect(normalizedTemplate).toMatch(
      /\(ionChange\)="\s*onAllowAnyFriendCaptainAutoFillToggle\(\$event\)\s*"/,
    );
    expect(template).toContain('guidedAutoBuildToggleLabel()');
    expect(template).toContain("t('filters.guidedAutoBuild.guideLink')");
    expect(template).toContain('(ionChange)="onGuidedAutoBuildToggle($event)"');
    expect(template).toContain('favoriteShipsOnlyToggleLabel()');
    expect(template).toContain('[value]="manualShipSearchTerm()"');
    expect(template).toContain('(ionInput)="onManualShipSearchChange($event)"');
    expect(template).toContain('(scroll)="onManualShipListScroll($event)"');
    expect(template).toContain('(scroll)="onExcludedShipListScroll($event)"');
    expect(template).toContain("t('ships.actions.selected')");
    expect(normalizedTemplate).toMatch(
      /\(click\)="\s*toggleShipFavorite\(\s*shipCard\.ship\.id\s*\)\s*"/,
    );
    expect(template).not.toContain('<cdk-virtual-scroll-viewport');
    expect(template).not.toContain('*cdkVirtualFor=');
    expect(template).not.toContain('onManualCharacterListScroll');
    expect(template).not.toContain('onExcludedCharacterListScroll');
    expect(template).toContain('loadMoreManualCharacterCandidates');
    expect(template).toContain('loadMoreExcludedCharacterCandidates');
    expect(template).toContain("t('manual.actions.loadMoreCharacters')");
    expect(template).toContain("t('exclude.actions.loadMoreCharacters')");
    expect(template).toContain('manual-candidate-list--manual-characters');
    expect(template).toContain('manual-candidate-list--exclude-characters');
    expect(template).not.toContain('abilityRequirements.placeholders.selectAbility');
    expect(template).not.toContain('filters.extraDrop');
    expect(template).not.toContain('shipSearchTerm()');
    expect(template).not.toContain('manualCandidatesSummaryLabel()');
    expect(template).not.toContain('manualCandidatePoolSupportLabel()');
    expect(template).not.toContain('excludedCandidatesSummaryLabel()');
    expect(template).not.toContain('excludedCandidatePoolSupportLabel()');
    expect(template).not.toContain('manualFilterAppliedAbilityLabels()');
    expect(template).not.toContain('hasAppliedManualFilters()');
    expect(template).not.toContain('manualShipPickerOpen()');
    expect(normalizedTemplate).toMatch(
      /\[class\.manual-lock-chip--ship-fallback\]="\s*!ship\.thumbUrl\s*"/,
    );
    expect(normalizedTemplate).toMatch(/@if\s*\(\s*ship\.thumbUrl;\s*as thumbUrl\s*\)/);
    expect(normalizedTemplate).toMatch(
      /\[class\.ship-candidate-icon--fallback\]="\s*!shipCard\.ship\.thumbUrl\s*"/,
    );
    expect(normalizedTemplate).toMatch(/@if\s*\(\s*shipCard\.ship\.thumbUrl;\s*as thumbUrl\s*\)/);
    expect(template).toContain('(click)="toggleExcludedShip(shipSelection.ship.id)"');
    expect(template).toContain('(click)="addResultCharacterToManualSlot(slot)"');
    expect(normalizedTemplate).toMatch(
      /\(click\)="\s*addSimilarManualPick\(\s*slotCard\.role,\s*character,\s*\$event\s*\)\s*"/,
    );
    expect(normalizedTemplate).toContain(
      'addSimilarManualPick( activeManualSlotRole(), character, $event )',
    );
    expect(template).toContain('(click)="toggleExcludedCharacter(slot.character)"');
    expect(template).toContain("t('exclude.actions.addShip')");
    expect(template).toContain("t('manual.actions.addResult')");
    expect(normalizedTemplate).toMatch(
      /t\(\s*'manual\.similar\.actions\.addFor',\s*\{\s*name:\s*character\.name,?\s*\}\s*\)/,
    );
    expect(template).toContain("t('exclude.actions.add')");
    expect(normalizedTemplate).toMatch(
      /@if\s*\(\s*current\.shipSelection;\s*as shipSelection\s*\)/,
    );
    expect(template).not.toContain('leaderSuperSpecialCriteriaToggleLabel()');
    expect(template).toContain("t('fallback.allowedLeadersWithSuperEffects')");
    expect(template).toContain('ignoredSuperSpecialCriteriaLabel()');
  });

  it('preserves global Captain ability requirements alongside battle Special requirements', async () => {
    const { page } = await createPage();

    page.abilityCatalog.set({
      generatedAt: '2026-03-25T10:00:00.000Z',
      sourceVersion: 'test',
      abilityCount: 1,
      abilities: [
        {
          key: 'remove_despair',
          label: 'Despair',
          category: 'special',
          groupLabel: 'Reduce Status Effect Duration',
          groupOrder: 6,
          effectOrder: 0,
          supportsTurns: true,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['captainAbility', 'specialText'],
          matchCount: 10,
          matchingCharacterIds: [4549],
          turnMatchingCharacterIds: [{ minTurns: 10, characterIds: [4549] }],
          sampleCharacterIds: [4549],
          sampleTexts: ['Reduces Despair duration by 10 turns'],
        },
        {
          key: 'remove_bind',
          label: 'Bind',
          category: 'special',
          supportsTurns: true,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['captainAbility', 'specialText'],
          matchCount: 10,
          sampleCharacterIds: [101],
          sampleTexts: ['Reduces Bind duration by 5 turns'],
        },
      ],
    });
    page.battleRequirements.set([
      {
        id: 'battle-1',
        title: 'Battle 1',
        enemyMechanics: [],
        requiredCharacterGroups: [
          {
            id: 'group-1',
            abilities: [
              {
                abilityKey: 'remove_bind',
                minTurns: 5,
                slotTokens: [],
                requiredCharacterCount: 1,
              },
            ],
          },
        ],
      },
    ]);

    const groupView = page.requiredBattleViews()[0]!.groupViews[0]!;
    const railItems = page.requiredCharacterAbilityRailItems(groupView);

    expect(railItems.map((item) => item.category)).toEqual([
      'special',
      'crewmate',
      'potential',
      'support',
    ]);
    expect(page.availableCaptainAbilityCatalogItems().map((item) => item.key)).toEqual([
      'remove_despair',
      'remove_bind',
    ]);

    page.openCaptainAbilityPicker();
    expect(page.captainAbilityPickerOpen()).toBe(true);

    await page.saveCaptainAbilityPicker([
      {
        draftId: 'captain-bind',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);

    expect(page.captainAbilityDrafts()).toEqual([
      expect.objectContaining({
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      }),
    ]);
    expect(page.battleRequirements()[0]!.requiredCharacterGroups[0]!.abilities).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      },
      {
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);

    await page.clearRequiredCharacterAbilityCategory('battle-1', 'group-1', 'special');

    expect(page.battleRequirements()[0]!.requiredCharacterGroups[0]!.abilities).toEqual([]);
    expect(page.captainAbilityDrafts()).toEqual([
      expect.objectContaining({
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      }),
    ]);
  });

  it('reports partial captain condition status for generated result teams', async () => {
    const { page } = await createPage();
    const captain = createCharacterRecord(101);
    const friendCaptain = createCharacterRecord(102);

    captain.detail.captainAbility = 'Boosts ATK of all characters by 5x.';
    friendCaptain.detail.captainAbility = 'Boosts HP of [DEX] characters by 1.3x.';
    page.result.set(
      createAutoBuildResult([
        { role: 'captain', character: captain, reasonChips: [] },
        { role: 'friendCaptain', character: friendCaptain, reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(103), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(104), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(105), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(106), reasonChips: [] },
      ]),
    );

    expect(page.resultTeamConditionStatus()?.state).toBe('partial');
    expect(page.resultTeamConditionStatus()?.passedLeaderLabels).toEqual(['Captain']);
    expect(page.resultTeamConditionStatus()?.failedLeaderLabels).toEqual(['Friend Captain']);
  });

  it('resets the full page state through resetPage', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);
    page.saveCharacterTagSetSelection({
      operator: 'all',
      sets: [{ id: 'set-1', operator: 'any', tags: ['Straw Hat Pirates'] }],
    });
    page.selectedCharacterNames.set(['zoro']);
    page.requireAllSelectedCharacterNamesInTeam.set(true);
    page.enemyMechanicDrafts.set([
      {
        draftId: 'barrier-1',
        mechanicKey: 'enemy_barrier',
        category: 'enemyDefense',
        minTurns: 3,
        requiredCharacterCount: null,
        triggerTags: [],
        responseTags: [],
        conditionTags: [],
        derivedAbilityKey: 'remove_enemy_barrier',
      },
    ]);
    page.requiredAbilityDrafts.set([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    page.lockedCharacterRecords.set({
      101: createCharacterRecord(101),
    });
    page.manualSlots.set(createManualSlots({ captain: [101] }));
    page.excludedCharacterIds.set([102]);
    page.activeManualSlotRole.set('sub2');
    page.selectedManualShipId.set(9001);
    page.excludedShipIds.set([9002]);
    page.favoritesOnly.set(true);
    page.favoriteShipsOnly.set(true);
    page.manualSearchTerm.set('Luffy');
    page.manualShipSearchTerm.set('Sunny');
    page.excludeCharacterSearchTerm.set('Kaido');
    page.excludeShipSearchTerm.set('Sunny');
    page.shipPickerMode.set('ships');
    page.excludePickerMode.set('ships');
    page.teamName.set('Auto Crew');
    page.notes.set('Generated');
    page.result.set(createAutoBuildResult());
    page.errorMessage.set('Build failed');
    page.currentTeamId.set('saved-team-1');
    page.saveUiLocked.set(true);
    page.saveFeedbackError.set('Save failed');
    page.presetImportFeedback.set({
      tone: 'success',
      title: 'Loaded',
      details: ['Done'],
    });
    page.loadedEnemyPresetName.set('Forest Boss');

    await page.resetPage();

    expect(page.selectedTypes()).toEqual([...page.availableTypes]);
    expect(page.selectedClasses()).toEqual([...page.availableClasses()]);
    expect(page.selectedCharacterTags()).toEqual([]);
    expect(page.selectedCharacterNames()).toEqual([]);
    expect(page.requireAllSelectedCharacterTagsInTeam()).toBe(false);
    expect(page.requireAllSelectedCharacterNamesInTeam()).toBe(false);
    expect(page.enemyMechanicDrafts()).toEqual([]);
    expect(page.requiredAbilityDrafts()).toEqual([]);
    expect(page.manualSlots()).toEqual(createManualSlots());
    expect(page.lockedCharacterIds()).toEqual([]);
    expect(page.excludedCharacterIds()).toEqual([]);
    expect(page.selectedLeaderIds()).toEqual([]);
    expect(page.effectiveCaptainLeaderId()).toBeNull();
    expect(page.activeManualSlotRole()).toBe('captain');
    expect(page.selectedManualShipId()).toBeNull();
    expect(page.excludedShipIds()).toEqual([]);
    expect(page.requireUniqueBaseCharacterNames()).toBe(true);
    expect(page.favoritesOnly()).toBe(false);
    expect(page.favoriteShipsOnly()).toBe(false);
    expect(page.manualSearchTerm()).toBe('');
    expect(page.manualShipSearchTerm()).toBe('');
    expect(page.excludeCharacterSearchTerm()).toBe('');
    expect(page.excludeShipSearchTerm()).toBe('');
    expect(page.shipPickerMode()).toBe('characters');
    expect(page.excludePickerMode()).toBe('characters');
    expect(page.teamName()).toBe('New Crew');
    expect(page.notes()).toBe('');
    expect(page.result()).toBeNull();
    expect(page.errorMessage()).toBe('');
    expect(page.currentTeamId()).toBeNull();
    expect(page.saveUiLocked()).toBe(false);
    expect(page.saveFeedbackError()).toBe('');
    expect(page.presetImportFeedback()).toBeNull();
    expect(page.loadedEnemyPresetName()).toBeNull();
  });

  it('updates build progress from the service execution callback', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockImplementation(
      async (
        _selectedClasses: string[],
        _selectedTypes: string[],
        _constraints: unknown,
        executionOptions?: { onProgress?: (snapshot: AutoBuildProgressSnapshot) => void },
      ) => {
        executionOptions?.onProgress?.({
          stage: 'exactAttempt',
          candidateCount: 1242,
          completedAttempts: 0,
          totalAttempts: 1,
          attemptCountFinal: false,
          elapsedMs: 25,
          estimatedRemainingMs: null,
          averageFallbackAttemptMs: null,
          completedFallbackAttempts: 0,
          currentDroppedTypes: [],
          currentDroppedClasses: [],
          currentAllowedLeadersWithSuperEffects: false,
          currentIgnoredLeaderSuperSpecialCriteria: false,
          messageKey: 'progress.exactAttempt',
          messageParams: {
            current: 1,
            total: 1,
          },
        });

        return null;
      },
    );

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    await page.buildTeam();

    expect(page.errorMessage()).toContain('DEX');
    expect(page.building()).toBe(false);
    expect(page.buildProgress()).toBeNull();
  });

  /*
   * 869exmktc. A failed build named "unique in-game character identities" every time, which left
   * the plain messages unreachable, and never named the Captain boost range or the class pool -
   * the two rules no fallback relaxes.
   */
  /*
   * 869exmkpw (owner, 2026-09-11): a "How this page works" card on both builders, inline, shown
   * until dismissed - and out of the way when a saved team or enemy is opened here.
   */
  it('shows the intro card until it is dismissed, and not on a handoff', async () => {
    const { page, userState } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );

    expect(template).toContain('@if (introVisible())');
    expect(template).toContain('aria-controls="auto-build-intro-steps"');
    expect(template).toContain("{{ t('intro.steps.three') }}");
    expect(page.introVisible()).toBe(false);

    await page.ngOnInit();

    expect(userState.readyBuilderIntroDismissed).toHaveBeenCalled();
    expect(page.introVisible()).toBe(true);
    expect(page.introExpanded()).toBe(true);

    await page.dismissIntro();

    expect(userState.setBuilderIntroDismissed).toHaveBeenCalledWith('autoTeamBuilder', true);
    expect(page.introExpanded()).toBe(false);

    // Show opens it for this visit without forgetting the dismissal - and only for this visit.
    page.showIntro();
    expect(page.introExpanded()).toBe(true);
    expect(userState.builderIntroDismissed().autoTeamBuilder).toBe(true);
    await page.ionViewWillEnter();
    expect(page.introExpanded()).toBe(false);

    for (const handoff of [{ routeTeamId: 'team-1' }, { routeEnemyId: 'enemy-1' }]) {
      const { page: handoffPage } = await createPage(handoff);

      await handoffPage.ngOnInit();
      await handoffPage.ionViewWillEnter();

      expect(handoffPage.introVisible(), JSON.stringify(handoff)).toBe(false);
    }
  });

  // 869exmkam (owner, 2026-09-11): shortcuts into flows that already exist, on a fresh page only.
  it('offers quick-start shortcuts on a fresh page only', async () => {
    const { page } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const quickStart = template.slice(template.indexOf('@if (quickStartVisible())'));

    expect(quickStart.slice(0, 1600)).toContain('(click)="quickStartFromCaptain()"');
    expect(quickStart.slice(0, 1600)).toContain('routerLink="/tabs/saved-enemies"');
    expect(quickStart.slice(0, 1600)).toContain('(click)="quickStartGuided()"');
    expect(page.quickStartVisible()).toBe(false);

    await page.ngOnInit();
    expect(page.quickStartVisible()).toBe(true);
    // Not while the page is still loading, when every control is disabled.
    page.pageReady.set(false);
    expect(page.quickStartVisible()).toBe(false);
    page.pageReady.set(true);

    // The Captain shortcut opens the Characters list on the Captain slot, whichever slot and tab
    // the player last left the picker on. Choosing a slot and opening a picker change nothing.
    page.selectManualSlot('sub2');
    page.setShipPickerMode('ships');
    await page.quickStartFromCaptain();
    expect(page.activeManualSlotRole()).toBe('captain');
    expect(page.shipPickerMode()).toBe('characters');
    expect(page.manualPickerModalOpen()).toBe(true);
    expect(page.quickStartVisible()).toBe(true);
    page.closeManualPickerModal();

    await page.quickStartGuided();
    expect(page.guidedAutoBuildEnabled()).toBe(true);
    expect(page.quickStartVisible()).toBe(false);

    // Gone with the first change of any kind - not only a pick or a rule - and back after Reset.
    const changes: Array<[string, () => unknown]> = [
      ['a type narrowed', () => page.removeSelectedType('DEX')],
      [
        'a character box',
        () =>
          page.onCharacterBoxChange({ detail: { value: 'box-1' } } as CustomEvent<{
            value?: string | null;
          }>),
      ],
      [
        'favourites only',
        () =>
          page.onFavoritesOnlyToggle({ detail: { checked: true } } as CustomEvent<{
            checked: boolean;
          }>),
      ],
      [
        'a cost cap',
        () =>
          page.onMaxTotalCostChange({ detail: { value: 40 } } as CustomEvent<{
            value?: string | number | null;
          }>),
      ],
      ['guided build', () => page.setGuidedAutoBuildEnabled(true)],
      ['a build started', () => page.buildTeam()],
    ];

    for (const [label, change] of changes) {
      await page.resetPage();
      expect(page.quickStartVisible(), label).toBe(true);
      await change();
      expect(page.quickStartVisible(), label).toBe(false);
    }

    // A first build that was paused - or failed - leaves no result behind, and still no card.
    page.building.set(false);
    page.result.set(null);
    page.buildPaused.set(true);
    expect(page.quickStartVisible()).toBe(false);
    await page.resetPage();
    expect(page.quickStartVisible()).toBe(true);

    // A handoff arrives with intent: even one that leaves the page fresh (an unknown enemy) hides it.
    const { page: handoffPage } = await createPage({ routeEnemyId: 'missing-enemy' });

    await handoffPage.ngOnInit();
    await handoffPage.ionViewWillEnter();
    expect(handoffPage.manualSelectionCount()).toBe(0);
    expect(handoffPage.requiredCharactersSectionEmpty()).toBe(true);
    expect(handoffPage.quickStartVisible()).toBe(false);
  });

  /*
   * The guided quick start leads to Build (869exmkam review): the page bottom can be the Compare
   * panel, and the tapped button unmounts with the card, so Build is scrolled to and focused.
   */
  it('brings Build into view and focuses it after the guided quick start', async () => {
    const { page } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const nativeButton = { focus: vi.fn() };
    const buildButton = {
      focus: vi.fn(),
      scrollIntoView: vi.fn(),
      shadowRoot: { querySelector: vi.fn(() => nativeButton) },
    };

    expect(template).toMatch(/<ion-button\s+#buildSubmitButton\s+data-testid="auto-build-submit"/u);

    await page.ngOnInit();
    (page as unknown as { buildSubmitButton: { nativeElement: unknown } }).buildSubmitButton = {
      nativeElement: buildButton,
    };
    await page.quickStartGuided();

    expect(buildButton.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });
    // ion-button does not delegate focus, so its native button takes it.
    expect(buildButton.shadowRoot.querySelector).toHaveBeenCalledWith('button');
    expect(nativeButton.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(buildButton.focus).not.toHaveBeenCalled();
  });

  // 869exmkr2: ready to build, or the one thing missing, plus the locks - at the top of the page.
  it('says at the top whether Build is ready, and how many slots are locked', async () => {
    const { page } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );

    expect(template).toContain('{{ buildReadinessLabel() }} · {{ lockedSlotsLabel() }}');
    expect(page.buildReadinessLabel()).toBe('');

    await page.ngOnInit();
    expect(page.buildReadinessLabel()).toBe('Ready to build');
    expect(page.lockedSlotsLabel()).toBe('0 / 6 slots locked');

    page.manualSlots.set(createManualSlots({ captain: [101] }));
    expect(page.lockedSlotsLabel()).toBe('1 / 6 slots locked');

    page.selectedTypes.set([]);
    expect(page.buildReadinessLabel()).toBe('Pick a type to build');

    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set([]);
    expect(page.buildReadinessLabel()).toBe('Pick a class to build');

    page.selectedClasses.set(['Fighter']);
    page.leaderBoostRanges.set({
      ...createEmptyAutoBuildLeaderBoostRanges(),
      ATK: { min: 5, max: 2 },
    });
    expect(page.buildReadinessLabel()).toBe('Fix the Captain boost range');

    page.leaderBoostRanges.set(createEmptyAutoBuildLeaderBoostRanges());
    page.selectedCharacterBoxId.set('box-empty');
    expect(page.buildDisabled()).toBe(true);
    expect(page.buildReadinessLabel()).toBe('Not ready: see the warning above Manual picks');

    // Said, not hidden, while a team is being built.
    page.selectedCharacterBoxId.set(null);
    page.building.set(true);
    expect(page.buildReadinessLabel()).toBe('Building a team...');
  });

  /*
   * 869exmkqr (owner, 2026-09-11): the three sections start collapsed only while empty. A section
   * with active rules is never hidden, so it has no toggle at all.
   */
  it('keeps the three sections compact while empty, and never hides active rules', async () => {
    const { page } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );

    for (const section of ['captain-filters', 'required-characters', 'exclude']) {
      expect(template, section).toContain(`data-testid="${section}-details-toggle"`);
    }

    expect(template).toContain('@if (captainFiltersSectionEmpty())');
    expect(template).toContain('@if (requiredCharactersSectionEmpty())');
    expect(template).toContain('@if (excludeSectionEmpty())');
    expect(template).toMatch(
      /@if \(!requiredCharactersSectionExpanded\(\)\) \{\s*<ion-button[^>]*data-testid="required-characters-add-first"[^>]*\(click\)="addFirstRequiredCharacter\(\)"/u,
    );

    await page.ngOnInit();

    expect(page.captainFiltersSectionExpanded()).toBe(false);
    expect(page.requiredCharactersSectionExpanded()).toBe(false);
    expect(page.excludeSectionExpanded()).toBe(false);

    page.toggleEmptySection('captainFilters');
    expect(page.captainFiltersSectionExpanded()).toBe(true);
    page.toggleEmptySection('captainFilters');
    expect(page.captainFiltersSectionExpanded()).toBe(false);

    // Active rules: expanded, with nothing to collapse.
    page.leaderBoostRanges.set({
      ...createEmptyAutoBuildLeaderBoostRanges(),
      ATK: { min: 5, max: null },
    });
    expect(page.captainFiltersSectionEmpty()).toBe(false);
    expect(page.captainFiltersSectionExpanded()).toBe(true);

    // Adding a battle opens the section, so the new battle is never added out of sight.
    await page.addBattleRequirement();
    expect(page.requiredCharactersSectionEmpty()).toBe(true);
    expect(page.requiredCharactersSectionExpanded()).toBe(true);

    page.excludedCharacterIds.set([101]);
    expect(page.excludeSectionExpanded()).toBe(true);

    page.excludedCharacterIds.set([]);
    page.toggleEmptySection('exclude');
    expect(page.excludeSectionExpanded()).toBe(true);

    // Every visit starts from the default again.
    await page.ionViewWillEnter();
    expect(page.excludeSectionExpanded()).toBe(false);
    expect(page.requiredCharactersSectionExpanded()).toBe(false);

    // A battle that holds a character is an active rule: open, with nothing to collapse.
    await page.addRequiredCharacterGroup(page.battleRequirements()[0]!.id);
    expect(page.requiredCharactersSectionEmpty()).toBe(false);
    expect(page.requiredCharactersSectionExpanded()).toBe(true);

    // Emptied by the player, a section stays open instead of closing under the pointer.
    const [battle] = page.battleRequirements();

    await page.removeRequiredCharacterGroup(battle!.id, battle!.requiredCharacterGroups[0]!.id);
    expect(page.requiredCharactersSectionEmpty()).toBe(true);
    expect(page.requiredCharactersSectionExpanded()).toBe(true);

    page.excludedCharacterIds.set([101]);
    page.removeExcludedCharacter(101);
    expect(page.excludeSectionEmpty()).toBe(true);
    expect(page.excludeSectionExpanded()).toBe(true);

    page.leaderBoostRanges.set({
      ...createEmptyAutoBuildLeaderBoostRanges(),
      ATK: { min: 5, max: null },
    });
    await page.clearCaptainAbilityFilters();
    expect(page.captainFiltersSectionEmpty()).toBe(true);
    expect(page.captainFiltersSectionExpanded()).toBe(true);

    // Compact Required characters hides the placeholder battle and its + Character, so the
    // summary row offers the same first step - or a first battle when a handoff left none.
    await page.ionViewWillEnter();
    expect(page.requiredCharactersSectionExpanded()).toBe(false);
    expect(page.canAddFirstRequiredCharacter()).toBe(true);
    await page.addFirstRequiredCharacter();
    expect(page.battleRequirements()[0]!.requiredCharacterGroups).toHaveLength(1);
    expect(page.requiredCharactersSectionExpanded()).toBe(true);

    await page.ionViewWillEnter();
    page.battleRequirements.set([]);
    expect(page.canAddFirstRequiredCharacter()).toBe(true);
    await page.addFirstRequiredCharacter();
    expect(page.battleRequirements()).toHaveLength(1);
    expect(page.requiredCharactersSectionExpanded()).toBe(true);
  });

  it('names only the rules a failed build could not relax', async () => {
    const { page, autoTeamBuilder } = await createPage();

    autoTeamBuilder.buildTeam.mockResolvedValue(null);
    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);

    await page.buildTeam();
    expect(page.errorMessage()).toBe('No team matched DEX even after flexible fallback.');

    page.selectedClasses.set(['Fighter']);
    page.leaderBoostRanges.set({
      ...createEmptyAutoBuildLeaderBoostRanges(),
      ATK: { min: 7, max: null },
    });
    await page.buildTeam();

    expect(page.errorMessage()).toBe(
      'No flexible team matched DEX while keeping the selected classes (Fighter) and the Captain boost range ATK from 7.',
    );
  });

  it('says what Guided auto build would have to relax instead of the generic failure', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const result = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...result,
      input: { ...result.input, types: ['DEX'] },
      relaxation: { ...result.relaxation, usedFallback: true, droppedTypes: ['PSY'] },
    });
    await page.ngOnInit();
    page.guidedAutoBuildEnabled.set(true);
    await page.buildTeam();

    expect(page.errorMessage()).toContain('Guided auto build only locks a slot');
    expect(page.errorMessage()).toContain(
      'The closest team it found relaxes: Selected type coverage (PSY).',
    );
    expect(page.result()).toBeNull();
    expect(page.manualSlots().every((slot) => slot.characterIds.length === 0)).toBe(true);

    // The one relaxation the final report has no row for.
    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...result,
      relaxation: { ...result.relaxation, usedFallback: true, allowedLeadersWithSuperEffects: true },
    });
    await page.buildTeam();
    expect(page.errorMessage()).toContain(
      'The closest team it found relaxes: Allowed leaders with super effects.',
    );

    // A fallback that relaxed nothing visible found a team: never say that no team matched.
    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...result,
      relaxation: { ...result.relaxation, usedFallback: true },
    });
    await page.buildTeam();
    expect(page.errorMessage()).toContain('this team came from a later one');
    expect(page.errorMessage()).not.toContain('No team matched');
    expect(page.manualSlots().every((slot) => slot.characterIds.length === 0)).toBe(true);
  });

  it('says why Build is off, under the button', async () => {
    const { page, userState } = await createPage();
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
    const submit = template.indexOf('data-testid="auto-build-submit"');

    expect(submit).toBeGreaterThan(-1);
    expect(template.slice(submit, submit + 2400)).toMatch(
      /@if \(buildDisabledFix\(\); as fix\)[\s\S]*?\(click\)="applyBuildDisabledFix\(\)"/u,
    );
    // Right under the button, and always mounted: a live region created together with its text
    // is not announced, so only the text changes.
    const reasonMarkup = template.slice(submit, submit + 1200);

    expect(reasonMarkup).toMatch(
      /<p\s+class="build-submit-reason"\s+role="status"\s+\[class\.build-submit-reason--empty\]="!buildDisabledReason\(\)"\s*>\{\{ buildDisabledReason\(\) \}\}<\/p>/u,
    );
    expect(reasonMarkup.slice(0, reasonMarkup.indexOf('build-submit-reason'))).not.toContain(
      '@if (buildDisabledReason())',
    );

    await page.ngOnInit();
    expect(page.buildDisabledReason()).toBe('');

    page.selectedTypes.set([]);
    expect(page.buildDisabled()).toBe(true);
    expect(page.buildDisabledReason()).toBe('Select at least one type to build a team.');
    expect(page.buildDisabledFix()).toBe('types');

    // The one tap beside the reason fixes it, and a second tap before the button goes cannot undo
    // it: the fix only ever selects, where Select all would toggle back to none.
    await page.applyBuildDisabledFix();
    expect(page.buildDisabled()).toBe(false);
    expect(page.buildDisabledFix()).toBeNull();
    await page.applyBuildDisabledFix();
    expect(page.selectedTypes()).toEqual(['DEX', 'STR', 'QCK', 'PSY', 'INT']);

    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set([]);
    expect(page.buildDisabledReason()).toBe('Select at least one class to build a team.');
    expect(page.buildDisabledFix()).toBe('classes');
    await page.applyBuildDisabledFix();
    expect(page.buildDisabledFix()).toBeNull();
    await page.applyBuildDisabledFix();
    expect(page.selectedClasses()).toEqual(page.availableClasses());
    expect(page.selectedClasses().length).toBeGreaterThan(0);

    // No fix where selecting would not make Build ready: a character box that leaves nobody, or
    // favourites-only with no favourites.
    page.selectedTypes.set([]);
    page.selectedCharacterBoxId.set('box-empty');
    expect(page.buildDisabledFix()).toBeNull();
    page.selectedCharacterBoxId.set(null);
    userState.favoriteCharacterIds.set([]);
    page.favoritesOnly.set(true);
    expect(page.buildDisabledFix()).toBeNull();
    page.favoritesOnly.set(false);
    expect(page.buildDisabledFix()).toBe('types');
    page.selectedTypes.set(['DEX']);

    page.selectedClasses.set(['Fighter']);
    page.leaderBoostRanges.set({
      ...createEmptyAutoBuildLeaderBoostRanges(),
      ATK: { min: 5, max: 2 },
    });
    expect(page.buildDisabled()).toBe(true);
    expect(page.buildDisabledReason()).toBe(
      'Leader boost minimum cannot be greater than maximum.',
    );

    // A running build needs no reason, even with the inputs still incomplete - and no fix.
    page.selectedTypes.set([]);
    page.building.set(true);
    expect(page.buildDisabled()).toBe(true);
    expect(page.buildDisabledReason()).toBe('');
    expect(page.buildDisabledFix()).toBeNull();
  });

  it('shows a dedicated manual conflict message for duplicate in-game characters', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.manualSlots.set(
      createManualSlots({
        captain: [3574],
        sub1: [2797],
      }),
    );
    page.lockedCharacterRecords.set({
      2797: createCharacterRecord(2797, 'Tony Tony Chopper - Long-Awaited Present'),
      3574: createCharacterRecord(3574, 'General Franky - Dream Docking'),
    });

    await page.buildTeam();

    expect(page.errorMessage()).toContain('General Franky - Dream Docking');
    expect(page.errorMessage()).toContain('Tony Tony Chopper - Long-Awaited Present');
    expect(page.errorMessage()).toContain('in-game character conflict');
  });

  it('shows a dedicated manual conflict message for General Franky and Law & Chopper', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.manualSlots.set(
      createManualSlots({
        captain: [3574],
        sub1: [3330],
      }),
    );
    page.lockedCharacterRecords.set({
      3330: createCharacterRecord(3330, 'Law & Chopper - Dynamic Doctor Duo'),
      3574: createCharacterRecord(3574, 'General Franky - Dream Docking'),
    });

    await page.buildTeam();

    expect(page.errorMessage()).toContain('General Franky - Dream Docking');
    expect(page.errorMessage()).toContain('Law & Chopper - Dynamic Doctor Duo');
    expect(page.errorMessage()).toContain('in-game character conflict');
  });

  it('exposes stable loading progress rows with placeholder slots', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.buildProgress.set({
      stage: 'fallbackAttempt',
      candidateCount: 1200,
      completedAttempts: 3503,
      totalAttempts: 31744,
      attemptCountFinal: false,
      elapsedMs: 54000,
      estimatedRemainingMs: null,
      averageFallbackAttemptMs: null,
      completedFallbackAttempts: 0,
      currentDroppedTypes: ['STR', 'INT'],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.fallbackAttempt',
      messageParams: {
        current: 3504,
        total: 31744,
      },
    });

    expect(page.loadingProgressRows()).toEqual([
      {
        key: 'message',
        text: 'Fallback attempt 3504 / 31744',
        displayText: 'Fallback attempt 3504 / 31744',
        visible: true,
        tone: 'primary',
      },
      {
        key: 'currentStepElapsed',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'leaderPair',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'leaderScope',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'leaderPairPosition',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'attemptWork',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'candidateChecks',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'subPool',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'searchNodes',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'currentExclusions',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'permanentExclusions',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'activeWorkers',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'secondary',
      },
      {
        key: 'searchPasses',
        text: '31,744 scheduled search passes so far over the same pool of 1,200 candidates',
        displayText: '31,744 scheduled search passes so far over the same pool of 1,200 candidates',
        visible: true,
        tone: 'secondary',
      },
      {
        key: 'workEstimate',
        text: 'Approximate upper-bound scheduled candidate visits so far: 31,744 x 1,200 = ~38,092,800 visits',
        displayText:
          'Approximate upper-bound scheduled candidate visits so far: 31,744 x 1,200 = ~38,092,800 visits',
        visible: true,
        tone: 'secondary',
      },
      {
        key: 'searchMeaning',
        text: 'This is not every 6-slot team combination. Each pass rescans the same pool with exact or relaxed filters.',
        displayText:
          'This is not every 6-slot team combination. Each pass rescans the same pool with exact or relaxed filters.',
        visible: true,
        tone: 'secondary',
      },
      {
        key: 'eta',
        text: '',
        displayText: '\u00A0',
        visible: false,
        tone: 'fallback',
      },
      {
        key: 'candidatePool',
        text: '1200 candidates in the current search pool',
        displayText: '1200 candidates in the current search pool',
        visible: true,
        tone: 'secondary',
      },
      {
        key: 'favoriteScope',
        text: '',
        displayText: ' ',
        visible: false,
        tone: 'secondary',
      },
    ]);
  });

  it('shows the estimated finish row when a service estimate is available', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page['buildProgressNowMs'].set(new Date(2026, 2, 25, 10, 0, 0).getTime());
    page.buildProgress.set({
      stage: 'fallbackAttempt',
      candidateCount: 1200,
      completedAttempts: 3504,
      totalAttempts: 31744,
      attemptCountFinal: false,
      elapsedMs: 91000,
      estimatedRemainingMs: 61000,
      averageFallbackAttemptMs: 15000,
      completedFallbackAttempts: 2,
      currentDroppedTypes: [],
      currentDroppedClasses: ['Fighter'],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.fallbackAttempt',
      messageParams: {
        current: 3505,
        total: 31744,
      },
    });

    expect(page.buildEstimatedFinishLabel()).toBe('Estimated finish: 10:01 (~1m 1s left)');
    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'eta',
          text: 'Estimated finish: 10:01 (~1m 1s left)',
          displayText: 'Estimated finish: 10:01 (~1m 1s left)',
          visible: true,
          tone: 'fallback',
        }),
      ]),
    );
  });

  it('estimates exact attempt finish time from recursive work units', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page['buildProgressNowMs'].set(new Date(2026, 2, 25, 10, 0, 0).getTime());
    page.buildProgress.set({
      stage: 'exactAttempt',
      candidateCount: 1200,
      completedAttempts: 0,
      totalAttempts: 1,
      attemptCountFinal: true,
      elapsedMs: 60_000,
      estimatedRemainingMs: null,
      averageFallbackAttemptMs: null,
      completedFallbackAttempts: 0,
      completedWorkUnits: 60,
      totalWorkUnits: 120,
      currentDroppedTypes: [],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.exactAttempt',
      messageParams: {
        current: 1,
        total: 1,
      },
    });

    expect(page.buildEstimatedFinishLabel()).toBe('Estimated finish: 10:01 (~1m 0s left)');
    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'eta',
          text: 'Estimated finish: 10:01 (~1m 0s left)',
          visible: true,
        }),
      ]),
    );
  });

  it('computes an overall 0-100 progress label for the active search', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.buildProgress.set({
      stage: 'fallbackAttempt',
      candidateCount: 1200,
      completedAttempts: 1,
      totalAttempts: 4,
      attemptCountFinal: false,
      elapsedMs: 91000,
      estimatedRemainingMs: 61000,
      averageFallbackAttemptMs: 15000,
      completedFallbackAttempts: 1,
      completedWorkUnits: 1,
      totalWorkUnits: 1,
      currentDroppedTypes: [],
      currentDroppedClasses: ['Fighter'],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.fallbackAttempt',
      messageParams: {
        current: 2,
        total: 4,
      },
    });

    expect(page.buildOverallProgressPercent()).toBe(50);
    expect(page.buildOverallProgressLabel()).toBe('Overall progress: 50%');
  });

  it('does not show 100 percent while the final fallback attempt is still running', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.buildProgress.set({
      stage: 'fallbackAttempt',
      candidateCount: 1161,
      completedAttempts: 1,
      totalAttempts: 2,
      attemptCountFinal: true,
      elapsedMs: 91_000,
      estimatedRemainingMs: null,
      averageFallbackAttemptMs: null,
      completedFallbackAttempts: 1,
      currentDroppedTypes: [],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.fallbackAttempt',
      messageParams: {
        current: 2,
        total: 2,
      },
    });

    expect(page.buildOverallProgressPercent()).toBe(50);
    expect(page.buildOverallProgressLabel()).toBe('Overall progress: 50%');

    const completedProgress = {
      ...page.buildProgress()!,
      stage: 'completed',
      completedAttempts: 2,
      messageKey: 'progress.completed',
    } satisfies AutoBuildProgressSnapshot;

    delete completedProgress.messageParams;
    page.buildProgress.set(completedProgress);

    expect(page.buildOverallProgressPercent()).toBe(100);
    expect(page.buildOverallProgressLabel()).toBe('Overall progress: 100%');
  });

  it('shows inner attempt progress, active workers, and elapsed step rows', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page['currentBuildStepStartedAtMs'].set(1_000);
    page['buildProgressNowMs'].set(65_000);
    page.buildProgress.set({
      stage: 'fallbackAttempt',
      candidateCount: 1161,
      completedAttempts: 1,
      totalAttempts: 2,
      attemptCountFinal: true,
      elapsedMs: 91_000,
      estimatedRemainingMs: 61_000,
      averageFallbackAttemptMs: 30_500,
      completedFallbackAttempts: 1,
      completedWorkUnits: 32,
      totalWorkUnits: 128,
      checkedCandidates: 32,
      totalCandidatesToCheck: 1161,
      activeWorkerCount: 7,
      currentCaptainId: 4556,
      currentCaptainName: 'Monkey D. Luffy - Future Pirate King',
      currentFriendCaptainId: 4549,
      currentFriendCaptainName: 'Eustass Kid - Whole Quest',
      currentDroppedTypes: [],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.fallbackAttempt',
      messageParams: {
        current: 2,
        total: 2,
      },
    });

    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'currentStepElapsed',
          text: 'Current step live: 1m 4s',
          visible: true,
        }),
        expect.objectContaining({
          key: 'leaderPair',
          text: 'Trying leaders: Captain Monkey D. Luffy - Future Pirate King (#4556) / Friend Eustass Kid - Whole Quest (#4549)',
          visible: true,
        }),
        expect.objectContaining({
          key: 'attemptWork',
          text: 'Current attempt work: 32 / 128 work units',
          visible: true,
        }),
        expect.objectContaining({
          key: 'candidateChecks',
          text: '32 / 1,161 candidate checks in the current attempt',
          visible: true,
        }),
        expect.objectContaining({
          key: 'activeWorkers',
          text: 'Active workers: 7',
          visible: true,
        }),
      ]),
    );
  });

  it('labels favorite-only progress leaders as favorite when the active favorites include them', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    userState.favoriteCharacterIds.set([4574]);
    page.favoritesOnly.set(true);
    page.buildProgress.set(
      createLeaderProgressSnapshot({
        captainId: 4574,
        captainName: 'St. Ethanbaron V. Nusjuro - Approaching Monstrous Horse',
        friendCaptainId: 4574,
        friendCaptainName: 'St. Ethanbaron V. Nusjuro - Approaching Monstrous Horse',
      }),
    );

    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'leaderScope',
          text: 'Leader scope: Captain favorite; Friend favorite',
          tone: 'secondary',
          visible: true,
        }),
        expect.objectContaining({
          key: 'favoriteScope',
          text: 'Favorites scope: 1 favorites active; current search pool 1,236 candidates after filters/exclusions.',
          tone: 'secondary',
          visible: true,
        }),
      ]),
    );
  });

  it('labels non-favorite manual progress leaders as manual outside favorites', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    userState.favoriteCharacterIds.set([101]);
    page.favoritesOnly.set(true);
    page.manualSlots.set(
      createManualSlots({
        captain: [4574],
        friendCaptain: [4575],
      }),
    );
    page.buildProgress.set(
      createLeaderProgressSnapshot({
        captainId: 4574,
        captainName: 'Manual Captain',
        friendCaptainId: 4575,
        friendCaptainName: 'Manual Friend',
      }),
    );

    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'leaderScope',
          text: 'Leader scope: Captain manual outside favorites; Friend manual outside favorites',
          tone: 'secondary',
          visible: true,
        }),
      ]),
    );
  });

  it('warns when favorite-only progress leaders are outside favorites and not manual locked', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    userState.favoriteCharacterIds.set([101]);
    page.favoritesOnly.set(true);
    page.buildProgress.set(
      createLeaderProgressSnapshot({
        captainId: 4574,
        captainName: 'Unexpected Captain',
        friendCaptainId: 4575,
        friendCaptainName: 'Unexpected Friend',
      }),
    );

    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'leaderScope',
          text: 'Leader scope: Captain unexpected outside favorite auto-fill; Friend unexpected outside favorite auto-fill',
          tone: 'warning',
          visible: true,
        }),
      ]),
    );
  });

  it('shows detailed leader pair, sub pool, search node, and exclusion progress rows', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.buildProgress.set({
      stage: 'exactAttempt',
      candidateCount: 1161,
      completedAttempts: 0,
      totalAttempts: 2,
      attemptCountFinal: false,
      elapsedMs: 12_000,
      estimatedRemainingMs: null,
      averageFallbackAttemptMs: null,
      completedFallbackAttempts: 0,
      completedWorkUnits: 32,
      totalWorkUnits: 128,
      checkedCandidates: 32,
      totalCandidatesToCheck: 1161,
      leaderPairIndex: 2,
      totalLeaderPairs: 8,
      subPoolSize: 37,
      searchNodesVisited: 1024,
      currentExclusionCounts: {
        total: 10,
        alreadyUsed: 2,
        duplicateBaseCharacter: 3,
        leaderScope: 4,
        costBudget: 1,
        missingRequiredGroup: 0,
      },
      permanentExclusionCounts: {
        total: 6,
        alreadyUsed: 2,
        duplicateBaseCharacter: 1,
        leaderScope: 2,
        costBudget: 1,
        missingRequiredGroup: 0,
      },
      currentCaptainId: 4478,
      currentCaptainName: 'King - Unleashing Tension',
      currentFriendCaptainId: 4229,
      currentFriendCaptainName: 'S-Snake & S-Hawk & S-Shark',
      currentDroppedTypes: [],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.exactAttempt',
      messageParams: {
        current: 1,
        total: 2,
      },
    });

    expect(page.loadingProgressRows()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'leaderPairPosition',
          text: 'Leader pair 2 / 8 in this attempt',
          visible: true,
        }),
        expect.objectContaining({
          key: 'subPool',
          text: '37 sub candidates after permanent filters',
          visible: true,
        }),
        expect.objectContaining({
          key: 'searchNodes',
          text: '1,024 recursive search nodes visited in this attempt',
          visible: true,
        }),
        expect.objectContaining({
          key: 'currentExclusions',
          text: 'Current search skips: 10 (used 2, duplicate 3, leader scope 4, budget 1, no group 0)',
          visible: true,
        }),
        expect.objectContaining({
          key: 'permanentExclusions',
          text: 'Filtered before DFS: 6 (used 2, duplicate 1, leader scope 2, budget 1, no group 0)',
          visible: true,
        }),
      ]),
    );
  });

  it('keeps displayed progress percent from moving backward when recursive work grows', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    page['handleBuildProgressSnapshot']({
      stage: 'exactAttempt',
      candidateCount: 1200,
      completedAttempts: 0,
      totalAttempts: 1,
      attemptCountFinal: false,
      elapsedMs: 12_000,
      estimatedRemainingMs: null,
      averageFallbackAttemptMs: null,
      completedFallbackAttempts: 0,
      completedWorkUnits: 80,
      totalWorkUnits: 100,
      currentDroppedTypes: [],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.exactAttempt',
      messageParams: {
        current: 1,
        total: 1,
      },
    });

    expect(page.buildOverallProgressPercent()).toBe(80);

    page['handleBuildProgressSnapshot']({
      ...page.buildProgress()!,
      completedWorkUnits: 100,
      totalWorkUnits: 500,
      searchNodesVisited: 500,
    });

    expect(page.buildOverallProgressPercent()).toBe(80);
    expect(page.buildOverallProgressLabel()).toBe('Overall progress: 80%');
  });

  it('formats short, minute, and hour fallback eta durations', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page['formatApproximateDuration'](59_000)).toBe('~59s');
    expect(page['formatApproximateDuration'](61_000)).toBe('~1m 1s');
    expect(page['formatApproximateDuration'](3_600_000)).toBe('~1h 0m');
  });

  it('keeps manual candidates visible when top-level filters change and queries the manual pool without filter constraints', async () => {
    const { page, repository } = await createPage();
    const dexFighter = createCharacterRecord(201, 'DEX Fighter');
    const psySlasher = createCharacterRecord(202, 'PSY Slasher');
    const intShooter = createCharacterRecord(203, 'INT Shooter');

    dexFighter.type = 'DEX';
    dexFighter.classes = ['Fighter'];
    dexFighter.primaryClass = 'Fighter';
    dexFighter.secondaryClass = null;

    psySlasher.type = 'PSY';
    psySlasher.classes = ['Slasher'];
    psySlasher.primaryClass = 'Slasher';
    psySlasher.secondaryClass = null;

    intShooter.type = 'INT';
    intShooter.classes = ['Shooter'];
    intShooter.primaryClass = 'Shooter';
    intShooter.secondaryClass = null;

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery([dexFighter, psySlasher, intShooter], query),
    );

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.openExcludePickerModal();
    repository.searchDetailedCharacters.mockClear();

    await page.onTypeChange({ detail: { value: ['DEX', 'PSY'] } } as CustomEvent<{
      value: AutoTeamBuilderType[];
    }>);

    expect(repository.searchDetailedCharacters).toHaveBeenNthCalledWith(1, {
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'powerFirst',
      limit: 100,
      offset: 0,
    });
    expect(repository.searchDetailedCharacters).toHaveBeenNthCalledWith(2, {
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'powerFirst',
      limit: 100,
      offset: 0,
    });
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [203, 202, 201],
    );
    expect(
      page.excludedCandidates().map((candidate: CharacterDetailRecord) => candidate.id),
    ).toEqual([203, 202, 201]);

    repository.searchDetailedCharacters.mockClear();
    await page.onClassChange({ detail: { value: ['Fighter', 'Slasher'] } } as CustomEvent<{
      value: string[];
    }>);

    expect(repository.searchDetailedCharacters).toHaveBeenNthCalledWith(1, {
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'powerFirst',
      limit: 100,
      offset: 0,
    });
    expect(repository.searchDetailedCharacters).toHaveBeenNthCalledWith(2, {
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'powerFirst',
      limit: 100,
      offset: 0,
    });
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [203, 202, 201],
    );
    expect(
      page.excludedCandidates().map((candidate: CharacterDetailRecord) => candidate.id),
    ).toEqual([203, 202, 201]);
  });

  it('keeps manual candidates visible when top-level ability requirements change and normalizes the build-context requirement count', async () => {
    const { page, repository } = await createPage();
    const bindSpecialist = createCharacterRecord(301, 'Bind Specialist', [
      {
        key: 'remove_bind',
        label: 'Remove Bind',
        minTurns: 5,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'specialText',
      },
    ]);
    const barrierSpecialist = createCharacterRecord(302, 'Barrier Specialist', [
      {
        key: 'remove_slot_barrier',
        label: 'Remove Slot Barrier',
        minTurns: 2,
        isCompleteRemoval: false,
        slotTokens: ['DEX'],
        source: 'specialText',
      },
    ]);

    repository.searchDetailedCharacters.mockResolvedValue([bindSpecialist, barrierSpecialist]);

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.openExcludePickerModal();
    repository.searchDetailedCharacters.mockClear();

    await page.saveAbilityPicker([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 1,
        slotTokens: [],
        requiredCharacterCount: 4,
      },
    ]);

    expect(page.manualCandidateFilters().requiredAbilities).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [301, 302],
    );
    expect(
      page.excludedCandidates().map((candidate: CharacterDetailRecord) => candidate.id),
    ).toEqual([301, 302]);
  });

  it('clears hidden manual candidates without rebuilding them after page reset', async () => {
    const { page, repository } = await createPage();
    const dexFighter = createCharacterRecord(401, 'Reset DEX Fighter');
    const psySlasher = createCharacterRecord(402, 'Reset PSY Slasher');

    dexFighter.type = 'DEX';
    dexFighter.classes = ['Fighter'];
    dexFighter.primaryClass = 'Fighter';
    dexFighter.secondaryClass = null;

    psySlasher.type = 'PSY';
    psySlasher.classes = ['Slasher'];
    psySlasher.primaryClass = 'Slasher';
    psySlasher.secondaryClass = null;

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery([dexFighter, psySlasher], query),
    );

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.onTypeChange({ detail: { value: ['DEX'] } } as CustomEvent<{
      value: AutoTeamBuilderType[];
    }>);

    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [402, 401],
    );

    repository.searchDetailedCharacters.mockClear();
    await page.ionViewWillEnter();

    expect(repository.searchDetailedCharacters).not.toHaveBeenCalled();
    expect(page.manualCandidates()).toEqual([]);
  });

  it('does not load hidden picker matches on initial render and pages them when opened', async () => {
    const { page, repository } = await createPage();
    const records = Array.from({ length: 126 }, (_, index) =>
      createCharacterRecord(600 + index, `Paged Candidate ${index + 1}`),
    );

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery(records, query),
    );

    await page.ngOnInit();
    expect(repository.searchDetailedCharacters).not.toHaveBeenCalled();

    await page.openManualPickerModal();
    await page.openExcludePickerModal();

    const characterPickerCalls = repository.searchDetailedCharacters.mock.calls.filter(
      ([query]) => query.limit === 100,
    );

    expect(characterPickerCalls).toHaveLength(2);
    expect(characterPickerCalls).toEqual([
      [
        expect.objectContaining({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: [],
          sortMode: 'powerFirst',
          limit: 100,
          offset: 0,
        }),
      ],
      [
        expect.objectContaining({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: [],
          sortMode: 'powerFirst',
          limit: 100,
          offset: 0,
        }),
      ],
    ]);
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      records
        .map((record) => record.id)
        .reverse()
        .slice(0, 100),
    );
    expect(
      page.excludedCandidates().map((candidate: CharacterDetailRecord) => candidate.id),
    ).toEqual(
      records
        .map((record) => record.id)
        .reverse()
        .slice(0, 100),
    );
  });

  it('keeps newest picker candidates first regardless of cost', async () => {
    const { page, repository } = await createPage();
    const cost55 = createCharacterRecord(701, 'Cost 55');
    const cost65Older = createCharacterRecord(702, 'Cost 65 Older');
    const cost60 = createCharacterRecord(703, 'Cost 60');
    const cost99 = createCharacterRecord(704, 'Cost 99');
    const cost65Newer = createCharacterRecord(705, 'Cost 65 Newer');
    const cost70 = createCharacterRecord(706, 'Cost 70');

    cost55.cost = 55;
    cost65Older.cost = 65;
    cost60.cost = 60;
    cost99.cost = 99;
    cost65Newer.cost = 65;
    cost70.cost = 70;

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery(
        [cost55, cost65Older, cost60, cost99, cost65Newer, cost70],
        query,
      ),
    );

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.openExcludePickerModal();

    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [706, 705, 704, 703, 702, 701],
    );
    expect(
      page.excludedCandidates().map((candidate: CharacterDetailRecord) => candidate.id),
    ).toEqual([706, 705, 704, 703, 702, 701]);
  });

  it('keeps manual candidates selectable when stale max total cost state is present', async () => {
    const { page } = await createPage();
    const captain = createCharacterRecord(801, 'Budget Captain');
    const cheapSub = createCharacterRecord(802, 'Cheap Sub');
    const expensiveSub = createCharacterRecord(803, 'Expensive Sub');

    captain.cost = 80;
    cheapSub.cost = 20;
    expensiveSub.cost = 21;

    await page.ngOnInit();
    page.onMaxTotalCostChange({
      detail: { value: '100' },
    } as CustomEvent<{ value: string }>);
    page.toggleCharacterInActiveManualSlot(captain);
    page.selectManualSlot('sub1');
    page.manualCandidates.set([cheapSub, expensiveSub]);

    expect(
      page.manualCandidateCards().map((card) => ({
        id: card.character.id,
        selectable: card.isSelectableInActiveSlot,
      })),
    ).toEqual([
      { id: 802, selectable: true },
      { id: 803, selectable: true },
    ]);
  });

  it('loads more manual and excluded candidates in 100-item batches from the picker buttons', async () => {
    const { page, repository } = await createPage();
    const records = Array.from({ length: 226 }, (_, index) =>
      createCharacterRecord(600 + index, `Paged Candidate ${index + 1}`),
    );

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery(records, query),
    );

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.openExcludePickerModal();

    await page.loadMoreManualCharacterCandidates();
    await page.loadMoreExcludedCharacterCandidates();

    const characterPickerCalls = repository.searchDetailedCharacters.mock.calls.filter(
      ([query]) => query.limit === 100,
    );

    expect(characterPickerCalls).toEqual([
      [
        expect.objectContaining({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: [],
          sortMode: 'powerFirst',
          limit: 100,
          offset: 0,
        }),
      ],
      [
        expect.objectContaining({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: [],
          sortMode: 'powerFirst',
          limit: 100,
          offset: 0,
        }),
      ],
      [
        expect.objectContaining({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: [],
          sortMode: 'powerFirst',
          limit: 100,
          offset: 100,
        }),
      ],
      [
        expect.objectContaining({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: [],
          sortMode: 'powerFirst',
          limit: 100,
          offset: 100,
        }),
      ],
    ]);
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      records
        .map((record) => record.id)
        .reverse()
        .slice(0, 200),
    );
    expect(
      page.excludedCandidates().map((candidate: CharacterDetailRecord) => candidate.id),
    ).toEqual(
      records
        .map((record) => record.id)
        .reverse()
        .slice(0, 200),
    );
  });

  it('keeps the character loading-more state active while a manual picker page is pending', async () => {
    const { page, repository } = await createPage();
    const records = Array.from({ length: 120 }, (_, index) =>
      createCharacterRecord(700 + index, `Loading Candidate ${index + 1}`),
    );
    let resolveNextPage: (() => void) | undefined;

    repository.searchDetailedCharacters.mockImplementation((query) => {
      if (query.offset === 100) {
        return new Promise<CharacterDetailRecord[]>((resolve) => {
          resolveNextPage = () => resolve(filterCharactersForManualQuery(records, query));
        });
      }

      return Promise.resolve(filterCharactersForManualQuery(records, query));
    });

    await page.ngOnInit();
    await page.openManualPickerModal();

    const loadPromise = page.loadMoreManualCharacterCandidates();

    expect(page.manualCandidatesLoadingMore()).toBe(true);

    resolveNextPage?.();
    await loadPromise;

    expect(page.manualCandidatesLoadingMore()).toBe(false);
    expect(page.manualCandidates()).toHaveLength(120);
  });

  it('resets manual character paging when the manual picker search changes', async () => {
    const { page, repository } = await createPage();
    const records = Array.from({ length: 126 }, (_, index) =>
      createCharacterRecord(800 + index, `Search Reset Candidate ${index + 1}`),
    );

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery(records, query),
    );

    await page.ngOnInit();
    await page.openManualPickerModal();
    await page.loadMoreManualCharacterCandidates();

    expect(page.manualCandidates()).toHaveLength(126);

    repository.searchDetailedCharacters.mockClear();
    await page.onManualSearchChange({
      detail: { value: 'Candidate 126' },
    } as CustomEvent<{ value: string }>);

    expect(repository.searchDetailedCharacters).toHaveBeenCalledWith(
      expect.objectContaining({
        searchTerm: 'Candidate 126',
        limit: 100,
        offset: 0,
      }),
    );
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [925],
    );
  });

  it('ignores stale manual candidate responses when the search term changes quickly', async () => {
    const { page, repository } = await createPage();

    await page.ngOnInit();
    await page.openManualPickerModal();

    let resolveFirstRequest: ((value: CharacterDetailRecord[]) => void) | undefined;
    let resolveSecondRequest: ((value: CharacterDetailRecord[]) => void) | undefined;

    repository.searchDetailedCharacters.mockReset();
    repository.searchDetailedCharacters
      .mockImplementationOnce(
        () =>
          new Promise<CharacterDetailRecord[]>((resolve) => {
            resolveFirstRequest = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<CharacterDetailRecord[]>((resolve) => {
            resolveSecondRequest = resolve;
          }),
      );

    const firstRefresh = page.onManualSearchChange({ detail: { value: 'first' } } as CustomEvent<{
      value: string;
    }>);
    const secondRefresh = page.onManualSearchChange({ detail: { value: 'second' } } as CustomEvent<{
      value: string;
    }>);

    resolveSecondRequest?.([createCharacterRecord(501, 'Second Result')]);
    resolveFirstRequest?.([createCharacterRecord(502, 'First Result')]);

    await Promise.all([firstRefresh, secondRefresh]);

    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [501],
    );
  });

  it('cancels the active build and restores the previous result', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const previousResult = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockImplementation(
      async (
        _selectedClasses: string[],
        _selectedTypes: string[],
        _constraints: unknown,
        executionOptions?: {
          signal?: AbortSignal;
          onProgress?: (snapshot: AutoBuildProgressSnapshot) => void;
          onExecutionPath?: (path: string) => void;
        },
      ) =>
        new Promise<null>((resolve, reject) => {
          executionOptions?.onExecutionPath?.('pool');
          executionOptions?.onProgress?.({
            stage: 'exactAttempt',
            candidateCount: 64,
            completedAttempts: 0,
            totalAttempts: 2,
            attemptCountFinal: false,
            elapsedMs: 18,
            estimatedRemainingMs: null,
            averageFallbackAttemptMs: null,
            completedFallbackAttempts: 0,
            currentDroppedTypes: [],
            currentDroppedClasses: [],
            currentAllowedLeadersWithSuperEffects: false,
            currentIgnoredLeaderSuperSpecialCriteria: false,
            messageKey: 'progress.exactAttempt',
            messageParams: {
              current: 1,
              total: 2,
            },
          });
          executionOptions?.signal?.addEventListener(
            'abort',
            () => reject(new AutoTeamBuildCancelledError()),
            { once: true },
          );
        }),
    );

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.result.set(previousResult);

    const buildPromise = page.buildTeam();

    expect(page.buildDisabled()).toBe(true);

    page.cancelBuild();
    await buildPromise;

    expect(page.result()).toEqual(previousResult);
    expect(page.errorMessage()).toBe('');
    expect(page.building()).toBe(false);
    // The restored result is the earlier build's, so nothing of the cancelled run describes it.
    expect(page.buildDebugReport().dataQuality).not.toHaveProperty('executionPath');
    expect(page.buildDebugReport()).not.toHaveProperty('performance');
  });

  it('pauses the active build and resumes by starting a fresh run with the same inputs', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const previousResult = createAutoBuildResult();
    const resumedResult = createAutoBuildResult([
      { role: 'captain', character: createCharacterRecord(201), reasonChips: ['Captain slot'] },
      {
        role: 'friendCaptain',
        character: createCharacterRecord(202),
        reasonChips: ['Friend captain slot'],
      },
      { role: 'sub', character: createCharacterRecord(203), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(204), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(205), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(206), reasonChips: [] },
    ]);

    autoTeamBuilder.buildTeam
      .mockImplementationOnce(
        async (
          _selectedClasses: string[],
          _selectedTypes: string[],
          _constraints: unknown,
          executionOptions?: { signal?: AbortSignal },
        ) =>
          new Promise<null>((_resolve, reject) => {
            executionOptions?.signal?.addEventListener(
              'abort',
              () => reject(new AutoTeamBuildCancelledError()),
              { once: true },
            );
          }),
      )
      .mockResolvedValueOnce(resumedResult);

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.result.set(previousResult);

    const buildPromise = page.buildTeam();

    page.pauseBuild();
    await buildPromise;

    expect(page.buildPaused()).toBe(true);
    expect(page.result()).toEqual(previousResult);
    expect(page.building()).toBe(false);

    await page.resumeBuild();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledTimes(2);
    expect(autoTeamBuilder.buildTeam).toHaveBeenLastCalledWith(
      ['Fighter'],
      ['DEX'],
      expect.any(Object),
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
    expect(page.buildPaused()).toBe(false);
    expect(page.result()).toEqual(resumedResult);
  });

  it('cancels the active build before resetPage and does not restore the previous result', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const previousResult = createAutoBuildResult();

    autoTeamBuilder.buildTeam.mockImplementation(
      async (
        _selectedClasses: string[],
        _selectedTypes: string[],
        _constraints: unknown,
        executionOptions?: {
          signal?: AbortSignal;
          onProgress?: (snapshot: AutoBuildProgressSnapshot) => void;
        },
      ) =>
        new Promise<null>((_resolve, reject) => {
          executionOptions?.signal?.addEventListener(
            'abort',
            () => reject(new AutoTeamBuildCancelledError()),
            { once: true },
          );
        }),
    );

    await page.ngOnInit();
    page.selectedClasses.set(['Fighter']);
    page.selectedTypes.set(['DEX']);
    page.result.set(previousResult);
    page.currentTeamId.set('saved-team-before-reset');

    const buildPromise = page.buildTeam();

    await page.resetPage();
    await buildPromise;

    expect(page.result()).toBeNull();
    expect(page.currentTeamId()).toBeNull();
    expect(page.selectedTypes()).toEqual([...page.availableTypes]);
    expect(page.selectedClasses()).toEqual([...page.availableClasses()]);
    expect(page.building()).toBe(false);
  });
});

describe('AutoTeamBuilderPage offline save', () => {
  it('does not save when there is no generated result', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    await page.saveTeam();

    expect(userState.saveTeam).not.toHaveBeenCalled();
  });

  it('saves immediately and unlocks after the save finishes', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    page.teamName.set('Auto Crew');
    page.notes.set('Generated from filters');
    page.result.set({
      ...createAutoBuildResult(),
      shipSelection: {
        ship: createShipRecord(9001),
        source: 'recommended',
        reasonChips: ['Recommended ship'],
      },
    });

    await page.saveTeam();

    expect(userState.saveTeam).toHaveBeenCalledWith({
      id: undefined,
      name: 'Auto Crew',
      notes: 'Generated from filters',
      shipId: 9001,
      slots: [101, 102, 103, 104, 105, 106],
    });
    expect(page.currentTeamId()).toBe('saved-auto-team');
    expect(page.saveUiLocked()).toBe(false);
    expect(page.saveFeedbackError()).toBe('');
  });

  it('reuses the current saved team id when saving the same generated result again', async () => {
    const { page, userState } = await createPage();

    userState.saveTeam
      .mockResolvedValueOnce({ id: 'saved-auto-team' })
      .mockResolvedValueOnce({ id: 'saved-auto-team' });

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());

    await page.saveTeam();

    await page.saveTeam();

    expect(userState.saveTeam).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        id: undefined,
      }),
    );
    expect(userState.saveTeam).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        id: 'saved-auto-team',
      }),
    );
  });

  it('ignores repeated save clicks while the save request is active', async () => {
    const { page, userState } = await createPage();
    let resolveSave: (value: { id: string }) => void = () => undefined;

    userState.saveTeam.mockReturnValueOnce(
      new Promise<{ id: string }>((resolve) => {
        resolveSave = resolve;
      }),
    );

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());

    const firstSavePromise = page.saveTeam();
    await Promise.resolve();

    await page.saveTeam();

    expect(userState.saveTeam).toHaveBeenCalledTimes(1);
    expect(page.saveUiLocked()).toBe(true);

    resolveSave({ id: 'saved-auto-team' });
    await firstSavePromise;

    expect(page.saveUiLocked()).toBe(false);
  });

  it('unlocks immediately and shows inline feedback when save fails', async () => {
    vi.useFakeTimers();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { page, userState } = await createPage();

    userState.saveTeam.mockRejectedValueOnce(new Error('save failed'));

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());

    await page.saveTeam();

    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(page.saveUiLocked()).toBe(false);
    expect(page.saveFeedbackError()).toBe('The team could not be saved. Please try again.');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('clears the current saved team id when the generated team is reset', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.currentTeamId.set('saved-auto-team');

    await page.onClassChange({ detail: { value: ['Fighter'] } } as CustomEvent<{
      value?: string[] | string | null;
    }>);

    expect(page.currentTeamId()).toBeNull();
    expect(page.result()).toBeNull();
  });
});

describe('AutoTeamBuilder compare panel', () => {
  it('opens and closes compare mode without rebuilding the current result', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    autoTeamBuilder.buildTeam.mockClear();

    page.toggleCompareMode();

    expect(page.compareModeOpen()).toBe(true);
    expect(autoTeamBuilder.buildTeam).not.toHaveBeenCalled();
    expect(page.compareDiff()).toMatchObject({
      changedSlotCount: 0,
    });

    page.toggleCompareMode();

    expect(page.compareModeOpen()).toBe(false);
    expect(autoTeamBuilder.buildTeam).not.toHaveBeenCalled();
  });

  it('caches the current compare snapshot until the generated result changes', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());

    const firstSnapshot = page.currentCompareSnapshot();
    const secondSnapshot = page.currentCompareSnapshot();

    expect(firstSnapshot).not.toBeNull();
    expect(secondSnapshot).toBe(firstSnapshot);

    page.result.set(
      createAutoBuildResult([
        { role: 'captain', character: createCharacterRecord(201), reasonChips: [] },
        { role: 'friendCaptain', character: createCharacterRecord(202), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(203), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(204), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(205), reasonChips: [] },
        { role: 'sub', character: createCharacterRecord(206), reasonChips: [] },
      ]),
    );

    expect(page.currentCompareSnapshot()).not.toBe(firstSnapshot);
  });

  it('opens compare mode without a current result and compares saved/imported sources', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    autoTeamBuilder.buildTeam.mockClear();

    page.toggleCompareMode();
    page.onCompareSideSourceChange('a', { detail: { value: 'saved' } } as CustomEvent<{
      value: string;
    }>);
    page.onCompareImportDraftChange(
      'b',
      {
        detail: {
          value: JSON.stringify(
            createSavedTeam('imported-team', {
              shipId: 9002,
              slots: [101, 102, 103, 104, 105, 106],
            }),
          ),
        },
      } as CustomEvent<{ value: string }>,
    );
    await page.applyCompareImportDraft('b');
    await flushAsyncCompareWork();

    expect(page.result()).toBeNull();
    expect(page.compareModeOpen()).toBe(true);
    expect(autoTeamBuilder.buildTeam).not.toHaveBeenCalled();
    expect(page.compareSideSnapshot('a')).toMatchObject({ id: 'team-1' });
    expect(page.compareSideSnapshot('b')).toMatchObject({ label: 'Saved Team imported-team' });
    expect(page.compareDiff()).toMatchObject({ changedSlotCount: 1 });
  });

  it('hydrates saved-team source data and compares it against the current generated team', async () => {
    const { page, repository } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.toggleCompareMode();

    page.onCompareSideSourceChange('b', { detail: { value: 'saved' } } as CustomEvent<{
      value: string;
    }>);
    await flushAsyncCompareWork();

    expect(page.compareSideState('b')).toMatchObject({
      source: 'saved',
      savedTeamId: 'team-1',
    });
    expect(repository.getCharacterById).toHaveBeenCalledWith(101);
    expect(page.compareSideSnapshot('b')).toMatchObject({
      id: 'team-1',
      label: 'Saved Team team-1',
      missingCharacterCount: 0,
    });
    expect(page.compareDiff()?.changedSlotCount).toBe(1);
  });

  it('shows inline import errors for invalid compare payloads', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.toggleCompareMode();

    page.onCompareSideSourceChange('b', { detail: { value: 'imported' } } as CustomEvent<{
      value: string;
    }>);
    page.onCompareImportDraftChange('b', { detail: { value: 'not-json' } } as CustomEvent<{
      value: string;
    }>);
    await page.applyCompareImportDraft('b');

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        source: 'imported',
        importDraft: 'not-json',
        importedRawContent: '',
      },
      seed: null,
      snapshot: null,
      error:
        'This payload is not a supported saved team, share link, preset, or team export. ' +
        'import.diagnosticCode import.recovery.invalidShareJson',
      loading: false,
    });
  });

  it('clears stale imported compare content after an invalid payload replaces it', async () => {
    ensureSessionStorage();

    const { page } = await createPage();
    const validPayload = JSON.stringify(
      createSavedTeam('imported-team', {
        shipId: 9002,
        slots: [101, 102, 103, 104, 105, 106],
      }),
    );

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareImportDraftChange('b', { detail: { value: validPayload } } as CustomEvent<{
      value: string;
    }>);
    await page.applyCompareImportDraft('b');

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        importDraft: '',
        importedRawContent: '',
        importedSeed: {
          label: 'Saved Team imported-team',
          slotIds: [101, 102, 103, 104, 105, 106],
        },
      },
      snapshot: {
        label: 'Saved Team imported-team',
      },
    });

    page.onCompareImportDraftChange('b', { detail: { value: 'not-json' } } as CustomEvent<{
      value: string;
    }>);
    await page.applyCompareImportDraft('b');

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        importDraft: 'not-json',
        importedLabel: '',
        importedRawContent: '',
        importedSeed: null,
      },
      seed: null,
      snapshot: null,
    });
    expect(readCompareSessionState()).toMatchObject({
      sides: {
        b: {
          importDraft: 'not-json',
          importedLabel: '',
          importedRawContent: '',
          importedSeed: null,
        },
      },
    });
  });

  it('persists compact imported compare state instead of raw payload text', async () => {
    ensureSessionStorage();

    const { page } = await createPage();
    const validPayload = JSON.stringify(
      createSavedTeam('imported-team', {
        shipId: 9002,
        slots: [101, 102, 103, 104, 105, 106],
      }),
    );

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareImportDraftChange('b', { detail: { value: validPayload } } as CustomEvent<{
      value: string;
    }>);
    await page.applyCompareImportDraft('b');

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        importDraft: '',
        importedRawContent: '',
        importedSeed: {
          label: 'Saved Team imported-team',
          shipId: 9002,
          slotIds: [101, 102, 103, 104, 105, 106],
        },
      },
      snapshot: {
        label: 'Saved Team imported-team',
      },
    });

    const sessionJson = globalThis.sessionStorage.getItem('autoTeamBuilder.compareState.v1') ?? '';
    expect(sessionJson).not.toContain(validPayload);
    expect(readCompareSessionState()).toMatchObject({
      sides: {
        b: {
          importDraft: '',
          importedRawContent: '',
          importedSeed: {
            label: 'Saved Team imported-team',
            shipId: 9002,
            slotIds: [101, 102, 103, 104, 105, 106],
          },
        },
      },
    });
  });

  it('clears compact imported compare state when switching away from imported source', async () => {
    ensureSessionStorage();

    const { page } = await createPage();
    const validPayload = JSON.stringify(
      createSavedTeam('imported-team', {
        shipId: 9002,
        slots: [101, 102, 103, 104, 105, 106],
      }),
    );

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareImportDraftChange('b', { detail: { value: validPayload } } as CustomEvent<{
      value: string;
    }>);
    await page.applyCompareImportDraft('b');
    page.onCompareSideSourceChange('b', { detail: { value: 'current' } } as CustomEvent<{
      value: string;
    }>);

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        source: 'current',
        importDraft: '',
        importedLabel: '',
        importedRawContent: '',
        importedSeed: null,
      },
      seed: null,
      snapshot: null,
    });
    expect(readCompareSessionState()).toMatchObject({
      sides: {
        b: {
          source: 'current',
          importDraft: '',
          importedLabel: '',
          importedRawContent: '',
          importedSeed: null,
        },
      },
    });
  });

  it('ignores stale saved-team loads after the side source changes', async () => {
    const { page, repository } = await createPage();
    const pendingCharacter = createDeferred<CharacterDetailRecord | null>();

    repository.getCharacterById.mockReturnValue(pendingCharacter.promise);

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareSideSourceChange('b', { detail: { value: 'saved' } } as CustomEvent<{
      value: string;
    }>);
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('b').loading).toBe(true);

    page.onCompareSideSourceChange('b', { detail: { value: 'current' } } as CustomEvent<{
      value: string;
    }>);
    pendingCharacter.resolve(createCharacterRecord(101));
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('b')).toMatchObject({
      state: { source: 'current' },
      snapshot: null,
      error: '',
      loading: false,
    });
  });

  it('ignores stale imported compare loads after the side source changes', async () => {
    const { page, repository } = await createPage();
    const pendingCharacter = createDeferred<CharacterDetailRecord | null>();
    const validPayload = JSON.stringify(
      createSavedTeam('imported-team', {
        shipId: 9002,
        slots: [101, 102, 103, 104, 105, 106],
      }),
    );

    repository.getCharacterById.mockReturnValue(pendingCharacter.promise);

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareImportDraftChange('b', { detail: { value: validPayload } } as CustomEvent<{
      value: string;
    }>);
    const importPromise = page.applyCompareImportDraft('b');
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('b')).toMatchObject({
      state: { source: 'imported', importDraft: validPayload },
      loading: true,
    });

    page.onCompareSideSourceChange('b', { detail: { value: 'current' } } as CustomEvent<{
      value: string;
    }>);
    pendingCharacter.resolve(createCharacterRecord(101));
    await importPromise;

    expect(page.compareSidePayload('b')).toMatchObject({
      state: { source: 'current' },
      snapshot: null,
      error: '',
      loading: false,
    });
  });

  it('clears loading when an imported draft changes during a pending import', async () => {
    const { page, repository } = await createPage();
    const pendingCharacter = createDeferred<CharacterDetailRecord | null>();
    const validPayload = JSON.stringify(
      createSavedTeam('imported-team', {
        shipId: 9002,
        slots: [101, 102, 103, 104, 105, 106],
      }),
    );

    repository.getCharacterById.mockReturnValue(pendingCharacter.promise);

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareImportDraftChange('b', { detail: { value: validPayload } } as CustomEvent<{
      value: string;
    }>);
    const importPromise = page.applyCompareImportDraft('b');
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('b').loading).toBe(true);

    page.onCompareImportDraftChange('b', { detail: { value: 'edited while loading' } } as CustomEvent<{
      value: string;
    }>);
    pendingCharacter.resolve(createCharacterRecord(101));
    await importPromise;

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        source: 'imported',
        importDraft: 'edited while loading',
      },
      snapshot: null,
      loading: false,
    });
  });

  it('restarts compare loads after swapping a pending saved-team side', async () => {
    const { page, repository } = await createPage();
    const pendingCharacter = createDeferred<CharacterDetailRecord | null>();

    repository.getCharacterById.mockReturnValue(pendingCharacter.promise);

    await page.ngOnInit();
    page.toggleCompareMode();
    page.onCompareSideSourceChange('b', { detail: { value: 'saved' } } as CustomEvent<{
      value: string;
    }>);
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('b')).toMatchObject({
      state: { source: 'saved' },
      loading: true,
    });

    page.swapCompareSides();
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('a')).toMatchObject({
      state: { source: 'saved' },
      loading: true,
    });
    expect(page.compareSidePayload('b')).toMatchObject({
      state: { source: 'current' },
      loading: false,
    });

    pendingCharacter.resolve(createCharacterRecord(101));
    await flushAsyncCompareWork();

    expect(page.compareSidePayload('a')).toMatchObject({
      state: { source: 'saved', savedTeamId: 'team-1' },
      snapshot: { id: 'team-1' },
      loading: false,
    });
  });

  it('swaps current and imported compare sides with their loaded state', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.toggleCompareMode();
    page.onCompareImportDraftChange(
      'b',
      {
        detail: {
          value: JSON.stringify(
            createSavedTeam('imported-team', {
              shipId: 9002,
              slots: [101, 102, 103, 104, 105, 106],
            }),
          ),
        },
      } as CustomEvent<{ value: string }>,
    );

    await page.applyCompareImportDraft('b');
    page.swapCompareSides();

    expect(page.compareSideState('a')).toMatchObject({
      source: 'imported',
      importedLabel: 'Saved Team imported-team',
    });
    expect(page.compareSideSnapshot('a')).toMatchObject({
      label: 'Saved Team imported-team',
      ship: { id: 9002 },
    });
    expect(page.compareSideState('b')).toMatchObject({
      source: 'current',
    });
    expect(page.compareDiff()?.changedSlotCount).toBe(0);
  });

  it('restores compare open state and selected sources from session storage', async () => {
    writeCompareSessionState({
      open: true,
      sides: {
        a: {
          source: 'saved',
          savedTeamId: 'team-with-missing-data',
          importDraft: '',
          importedLabel: '',
          importedRawContent: '',
        },
        b: {
          source: 'current',
          savedTeamId: '',
          importDraft: '',
          importedLabel: '',
          importedRawContent: '',
        },
      },
    });
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.compareModeOpen()).toBe(true);
    expect(page.compareSideState('a')).toMatchObject({
      source: 'saved',
      savedTeamId: 'team-with-missing-data',
    });
    expect(page.compareSideSnapshot('a')).toMatchObject({
      id: 'team-with-missing-data',
      missingCharacterCount: 1,
    });
    expect(page.compareSidePayload('a').error).toBe(
      '1 character(s) could not be loaded and are shown as empty.',
    );
  });

  it('restores legacy raw imported compare sessions once and rewrites them compactly', async () => {
    const legacyPayload = JSON.stringify(
      createSavedTeam('legacy-imported-team', {
        shipId: 9002,
        slots: [101, 102, 103, 104, 105, 106],
      }),
    );
    writeCompareSessionState({
      open: true,
      sides: {
        a: {
          source: 'current',
          savedTeamId: '',
          importDraft: '',
          importedLabel: '',
          importedRawContent: '',
        },
        b: {
          source: 'imported',
          savedTeamId: '',
          importDraft: '',
          importedLabel: 'Legacy payload',
          importedRawContent: legacyPayload,
        },
      },
    });
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.compareSidePayload('b')).toMatchObject({
      state: {
        source: 'imported',
        importDraft: '',
        importedRawContent: '',
        importedSeed: {
          label: 'Saved Team legacy-imported-team',
          slotIds: [101, 102, 103, 104, 105, 106],
        },
      },
      snapshot: {
        label: 'Saved Team legacy-imported-team',
      },
    });
    const sessionJson = globalThis.sessionStorage.getItem('autoTeamBuilder.compareState.v1') ?? '';
    expect(sessionJson).not.toContain(legacyPayload);
    expect(readCompareSessionState()).toMatchObject({
      sides: {
        b: {
          importDraft: '',
          importedRawContent: '',
          importedSeed: {
            label: 'Saved Team legacy-imported-team',
          },
        },
      },
    });
  });

  it('clears corrupted compare session storage with visible recovery feedback', async () => {
    ensureSessionStorage();
    globalThis.sessionStorage.setItem('autoTeamBuilder.compareState.v1', '{"open":true,"sides":');
    const { page } = await createPage();

    await page.ngOnInit();

    expect(page.compareModeOpen()).toBe(false);
    expect(globalThis.sessionStorage.getItem('autoTeamBuilder.compareState.v1')).toBeNull();
    expect(page.compareStorageFeedback()).toEqual({
      tone: 'warning',
      title: 'Compare session reset',
      details: [
        'A saved compare draft was corrupted or incomplete and has been cleared.',
        'Diagnostic code: AUTO_TEAM_COMPARE_SESSION_RESET.',
        'Recovery: reselect saved teams or paste the compare payload again.',
      ],
    });
  });

  it('shows compare storage feedback when session restore cannot read browser storage', async () => {
    ensureSessionStorage();
    const storage = globalThis.sessionStorage;

    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true,
      value: {
        get length() {
          return storage.length;
        },
        clear: () => storage.clear(),
        getItem: () => {
          throw new DOMException('Simulated blocked session storage', 'SecurityError');
        },
        key: (index: number) => storage.key(index),
        removeItem: (key: string) => storage.removeItem(key),
        setItem: (key: string, value: string) => storage.setItem(key, value),
      } satisfies Storage,
    });

    try {
      const { page } = await createPage();

      await page.ngOnInit();

      expect(page.compareModeOpen()).toBe(false);
      expect(page.compareStorageFeedback()).toEqual({
        tone: 'warning',
        title: 'Compare session not restored',
        details: [
          'This browser session could not read compare drafts from local session storage, so any stale compare restore state was skipped.',
          'Diagnostic code: BROWSER_STORAGE_UNAVAILABLE.',
          'Recovery: enable site storage for this browser profile or use a normal browser window.',
        ],
      });
    } finally {
      Object.defineProperty(globalThis, 'sessionStorage', {
        configurable: true,
        value: storage,
      });
    }
  });

  it('shows compare storage feedback when session persistence hits browser quota', async () => {
    ensureSessionStorage();
    const storage = globalThis.sessionStorage;

    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true,
      value: {
        get length() {
          return storage.length;
        },
        clear: () => storage.clear(),
        getItem: (key: string) => storage.getItem(key),
        key: (index: number) => storage.key(index),
        removeItem: (key: string) => storage.removeItem(key),
        setItem: () => {
          throw new DOMException('Simulated compare quota pressure', 'QuotaExceededError');
        },
      } satisfies Storage,
    });

    try {
      const { page } = await createPage();

      await page.ngOnInit();
      page.toggleCompareMode();

      expect(page.compareStorageFeedback()).toEqual({
        tone: 'warning',
        title: 'Compare session not saved',
        details: [
          'The compare panel still works, but this browser storage is full so the compare draft may not restore after refresh.',
          'Diagnostic code: BROWSER_STORAGE_QUOTA_EXCEEDED.',
          'Recovery: close unused tabs, clear unneeded site storage, or export important local data before retrying.',
        ],
      });
    } finally {
      Object.defineProperty(globalThis, 'sessionStorage', {
        configurable: true,
        value: storage,
      });
    }
  });

  it('clears compare storage feedback after successful session persistence', async () => {
    ensureSessionStorage();
    globalThis.sessionStorage.setItem('autoTeamBuilder.compareState.v1', '{"open":true,"sides":');
    const { page } = await createPage();

    await page.ngOnInit();
    expect(page.compareStorageFeedback()?.title).toBe('Compare session reset');

    page.toggleCompareMode();

    expect(page.compareStorageFeedback()).toBeNull();
  });
});

describe('AutoTeamBuilder export helpers', () => {
  it('builds the expected export payload for dual leaders with favorite flags', () => {
    const result = createAutoBuildResult();
    const payload = buildAutoTeamExportPayload(
      result,
      [101, 103],
      101,
      102,
      '2026-03-25T10:00:00.000Z',
    );

    expect(payload.exportedAt).toBe('2026-03-25T10:00:00.000Z');
    expect(payload.source).toBe('auto-team-builder');
    expect(payload.requestedInput).toBe(result.requestedInput);
    expect(payload.effectiveInput).toBe(result.input);
    expect(payload.relaxation).toBe(result.relaxation);
    expect(payload.coverage).toBe(result.coverage);
    expect(payload.coverage.leaderCriteria).toEqual(result.coverage.leaderCriteria);
    expect(payload.team).toHaveLength(6);
    expect(payload.team[0]).toMatchObject({
      slotIndex: 0,
      role: 'captain',
      isLeader: true,
      leaderAssignment: 'captain',
      isFavorite: true,
      character: { id: 101 },
    });
    expect(payload.team[1]).toMatchObject({
      slotIndex: 1,
      role: 'friendCaptain',
      isLeader: true,
      leaderAssignment: 'friendCaptain',
      isFavorite: false,
      character: { id: 102 },
    });
    expect(payload.team[2]).toMatchObject({
      slotIndex: 2,
      role: 'sub',
      isLeader: false,
      leaderAssignment: null,
      isFavorite: true,
      character: { id: 103 },
    });
    expect(payload.team.every((slot) => Boolean(slot.character.detail))).toBe(true);
  });

  it('preserves leader cost restrictions in exported coverage', () => {
    const result = createAutoBuildResult();
    result.coverage.leaderCriteria = {
      ...result.coverage.leaderCriteria,
      derivedAllowedClasses: [],
      derivedAllowedTypes: [],
      hasCostRestriction: true,
      maxAllowedCost: 40,
      hasClassRestriction: false,
      hasTypeRestriction: false,
      matchingSlots: 4,
      totalSlots: 6,
      allSlotsMatch: false,
    };

    const payload = buildAutoTeamExportPayload(
      result,
      [2035],
      2035,
      2035,
      '2026-04-13T06:57:25.964Z',
    );

    expect(payload.coverage.leaderCriteria.hasCostRestriction).toBe(true);
    expect(payload.coverage.leaderCriteria.maxAllowedCost).toBe(40);
  });

  it('marks a duplicated single leader as dual on both captain slots', () => {
    const leader = createCharacterRecord(201, 'Solo Leader');
    const result = createAutoBuildResult([
      { role: 'captain', character: leader, reasonChips: ['Captain slot'] },
      { role: 'friendCaptain', character: leader, reasonChips: ['Friend captain slot'] },
      { role: 'sub', character: createCharacterRecord(202), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(203), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(204), reasonChips: [] },
      { role: 'sub', character: createCharacterRecord(205), reasonChips: [] },
    ]);
    const payload = buildAutoTeamExportPayload(result, [201], 201, 201, '2026-03-25T10:00:00.000Z');

    expect(payload.team[0]?.leaderAssignment).toBe('dual');
    expect(payload.team[1]?.leaderAssignment).toBe('dual');
    expect(payload.team[0]?.isLeader).toBe(true);
    expect(payload.team[1]?.isLeader).toBe(true);
  });

  it('does not start a download when the payload is missing', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const urlRef = {
      createObjectURL: vi.fn(),
      revokeObjectURL: vi.fn(),
    };

    downloadAutoTeamExport(null, dom.window.document, urlRef);

    expect(urlRef.createObjectURL).not.toHaveBeenCalled();
    expect(urlRef.revokeObjectURL).not.toHaveBeenCalled();
  });

  it('downloads the current team as json with the expected filename and payload', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const payload = buildAutoTeamExportPayload(
      createAutoBuildResult(),
      [101, 103],
      101,
      102,
      '2026-03-25T10:00:00.000Z',
    );
    const clickSpy = vi
      .spyOn(dom.window.HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const urlRef = {
      createObjectURL: vi.fn((blob: Blob) => {
        downloadedBlob = blob;
        return 'blob:team-json';
      }),
      revokeObjectURL: vi.fn(),
    };
    let downloadedBlob: Blob | null = null;

    downloadAutoTeamExport(payload, dom.window.document, urlRef);

    expect(urlRef.createObjectURL).toHaveBeenCalledOnce();
    expect(clickSpy).toHaveBeenCalledOnce();
    expect(urlRef.revokeObjectURL).toHaveBeenCalledWith('blob:team-json');
    expect(downloadedBlob).not.toBeNull();

    const exportedJson = JSON.parse(await downloadedBlob!.text()) as ReturnType<
      typeof buildAutoTeamExportPayload
    >;

    expect(buildAutoTeamExportFilename(exportedJson.exportedAt)).toBe(
      'auto-team-builder-2026-03-25T10-00-00-000Z.json',
    );
    expect(exportedJson.team).toHaveLength(6);
    expect(exportedJson.team[0]?.leaderAssignment).toBe('captain');
    expect(exportedJson.team[1]?.leaderAssignment).toBe('friendCaptain');
    expect(exportedJson.team[2]?.isFavorite).toBe(true);
    expect(exportedJson.team[0]?.character.detail.characterId).toBe(101);
  });

  it('builds a Settings saved-team import payload from the current result', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.teamName.set('Importable Auto Team');
    page.notes.set('Use on the current quest.');

    expect(page.buildSavedTeamImportPayload('2026-05-05T20:14:45.183Z')).toEqual({
      schemaVersion: 1,
      source: 'saved-teams',
      exportedAt: '2026-05-05T20:14:45.183Z',
      teams: [
        {
          id: 'auto-team-builder-2026-05-05T20-14-45-183Z',
          name: 'Importable Auto Team',
          notes: 'Use on the current quest.',
          shipId: null,
          slots: [101, 102, 103, 104, 105, 106],
          createdAt: '2026-05-05T20:14:45.183Z',
          updatedAt: '2026-05-05T20:14:45.183Z',
        },
      ],
    });
  });
});

describe('AutoTeamBuilderPage leader scope labels', () => {
  it('ignores legacy leader cost restriction fields in the scope summary', async () => {
    const { page } = await createPage();
    const baseResult = createAutoBuildResult();

    await page.ngOnInit();
    page.result.set({
      ...baseResult,
      coverage: {
        ...baseResult.coverage,
        leaderCriteria: {
          ...baseResult.coverage.leaderCriteria,
          derivedAllowedClasses: [],
          derivedAllowedTypes: [],
          hasCostRestriction: true,
          maxAllowedCost: 40,
          hasClassRestriction: false,
          hasTypeRestriction: false,
          matchingSlots: 4,
          totalSlots: 6,
          allSlotsMatch: false,
        },
      },
    });

    expect(page.leaderCriteriaCostLabel()).toBe('Cost 40 or less');
    expect(page.leaderCriteriaScopeSummaryLabel()).toBe(
      'Leader abilities do not restrict class, type, or character tag coverage.',
    );
  });
});

describe('AutoTeamBuilderPage preset export state', () => {
  it('is available even when the page has no selected filters or manual picks', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set([]);
    page.selectedClasses.set([]);
    page.requireUniqueBaseCharacterNames.set(false);
    page.favoritesOnly.set(false);
    page.favoriteShipsOnly.set(false);

    expect(page.canDownloadSelectionJson()).toBe(true);
    expect(page.buildSelectionExportPayload()).toMatchObject({
      source: 'auto-team-builder',
      exportType: 'preset',
      filters: {
        selectedTypes: [],
        selectedClasses: [],
      },
    });
  });

  it('is enabled when the page only has filters, manual picks, or leader state', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    expect(page.canDownloadSelectionJson()).toBe(true);

    await page.ionViewWillEnter();
    page.manualSlots.set(createManualSlots({ sub1: [301] }));
    expect(page.canDownloadSelectionJson()).toBe(true);

    await page.ionViewWillEnter();
    page.manualSlots.set(createManualSlots({ captain: [302] }));
    expect(page.canDownloadSelectionJson()).toBe(true);

    await page.ionViewWillEnter();
    page.excludedCharacterIds.set([303]);
    expect(page.canDownloadSelectionJson()).toBe(true);
  });

  it('keeps preset download available while building and paused', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    page.building.set(true);
    expect(page.canDownloadSelectionJson()).toBe(true);
    expect(page.buildSelectionExportPayload()).not.toBeNull();

    page.building.set(false);
    page.buildPaused.set(true);
    expect(page.canDownloadSelectionJson()).toBe(true);
    expect(page.buildSelectionExportPayload()).not.toBeNull();
  });

  it('builds the preset export payload from the current page selections', async () => {
    const { page, userState } = await createPage();

    await page.ngOnInit();
    userState.favoriteCharacterIds.set([101, 102, 103]);
    userState.favoriteShipIds.set([9001]);
    page.selectedTypes.set(['DEX', 'PSY']);
    page.selectedClasses.set(['Fighter', 'Slasher']);
    page.requiredAbilityDrafts.set([
      {
        draftId: 'bind-1',
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 2,
      },
    ]);
    page.onRequireAllSelectedTypesToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    page.onRequireAllSelectedClassesToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    page.onRequireAllSlotsInLeaderSuperEffectScopeToggle({
      detail: { checked: true },
    } as CustomEvent<{
      checked: boolean;
    }>);
    await page.onFavoritesOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    await page.onAllowAnyFriendCaptainAutoFillToggle({
      detail: { checked: true },
    } as CustomEvent<{
      checked: boolean;
    }>);
    await page.onFavoriteShipsOnlyToggle({ detail: { checked: true } } as CustomEvent<{
      checked: boolean;
    }>);
    page.manualSlots.set(
      createManualSlots({
        captain: [102, 101],
        friendCaptain: [101, 102],
      }),
    );
    page.lockedCharacterRecords.set({
      101: createCharacterRecord(101),
      102: createCharacterRecord(102),
      103: createCharacterRecord(103),
    });
    page.excludedCharacterIds.set([103]);
    page.excludedShipIds.set([9002]);

    const payload = page.buildSelectionExportPayload('2026-03-25T10:00:00.000Z');

    expect(payload).not.toBeNull();
    expect(payload).toMatchObject({
      schemaVersion: 34,
      exportedAt: '2026-03-25T10:00:00.000Z',
      source: 'auto-team-builder',
      exportType: 'preset',
      filters: {
        selectedTypes: ['DEX', 'PSY'],
        selectedClasses: ['Fighter', 'Slasher'],
        selectedCharacterTags: [],
        selectedCharacterNames: [],
        requiredAbilities: [
          {
            abilityKey: 'remove_bind',
            minTurns: null,
            slotTokens: [],
            requiredCharacterCount: 2,
          },
        ],
        requiredCharacterGroups: [],
        enemyMechanics: [],
        requireAllSelectedTypesInTeam: true,
        requireAllSelectedClassesPerCharacter: false,
        requireAllSelectedCharacterTagsInTeam: false,
        requireAllSelectedCharacterNamesInTeam: false,
        requireAllSlotsInLeaderSuperEffectScope: true,
        requireFullCaptainAbilityCoverage: true,
        requireBothLeadersFullCaptainAbilityCoverage: true,
        requireSuperSpecialCriteriaCoverage: true,
        requireSuperTandemCriteriaCoverage: true,
        requireUniqueBaseCharacterNames: true,
        favoritesOnly: true,
        allowAnyFriendCaptainAutoFill: true,
        favoriteCount: 3,
        favoriteShipsOnly: true,
        favoriteShipCount: 1,
        costRange: createEmptyAutoBuildCostRange(),
        leaderCostRange: createEmptyAutoBuildCostRange(),
        subCostRange: createEmptyAutoBuildCostRange(),
      },
      manualSelection: {
        lockedCharacterIds: [102, 101],
        excludedCharacterIds: [103],
        selectedLeaderIds: [102, 101],
        captainLeaderId: 102,
        friendCaptainLeaderId: 101,
        excludedShipIds: [9002],
        manualSlots: createManualSlots({
          captain: [102, 101],
          friendCaptain: [101, 102],
        }),
      },
    });
    expect(payload?.manualSelection.characters).toEqual([
      expect.objectContaining({
        id: 102,
        isLeader: true,
        leaderAssignment: 'captain',
      }),
      expect.objectContaining({
        id: 101,
        isLeader: true,
        leaderAssignment: 'friendCaptain',
      }),
    ]);
    expect(payload?.manualSelection.excludedCharacters).toEqual([
      expect.objectContaining({
        id: 103,
        isLeader: false,
        leaderAssignment: null,
      }),
    ]);
    expect(payload?.manualSelection.excludedShips).toEqual([
      expect.objectContaining({
        id: 9002,
      }),
    ]);
  });

  it('embeds generated team and saved-team import data in the preset export', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.teamName.set('Importable Auto Team');
    page.notes.set('Use on the current quest.');

    const payload = page.buildSelectionExportPayload('2026-05-05T20:14:45.183Z');

    expect(payload?.schemaVersion).toBe(34);
    expect(payload?.generatedTeamExport).toMatchObject({
      source: 'auto-team-builder',
      team: [
        expect.objectContaining({ slotIndex: 0, character: expect.objectContaining({ id: 101 }) }),
        expect.objectContaining({ slotIndex: 1, character: expect.objectContaining({ id: 102 }) }),
        expect.objectContaining({ slotIndex: 2, character: expect.objectContaining({ id: 103 }) }),
        expect.objectContaining({ slotIndex: 3, character: expect.objectContaining({ id: 104 }) }),
        expect.objectContaining({ slotIndex: 4, character: expect.objectContaining({ id: 105 }) }),
        expect.objectContaining({ slotIndex: 5, character: expect.objectContaining({ id: 106 }) }),
      ],
    });
    expect(payload?.savedTeamImport).toMatchObject({
      schemaVersion: 1,
      source: 'saved-teams',
      teams: [
        {
          id: 'auto-team-builder-2026-05-05T20-14-45-183Z',
          name: 'Importable Auto Team',
          notes: 'Use on the current quest.',
          shipId: null,
          slots: [101, 102, 103, 104, 105, 106],
          createdAt: '2026-05-05T20:14:45.183Z',
          updatedAt: '2026-05-05T20:14:45.183Z',
        },
      ],
    });
  });
});

describe('AutoTeamBuilder preset export helpers', () => {
  it('builds the expected preset payload for the current selection snapshot', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX', 'PSY'],
      selectedClasses: ['Fighter', 'Slasher'],
      selectedCharacterTags: [],
      selectedCharacterNames: [],
      requiredAbilities: [],
      requiredCharacterGroups: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSelectedCharacterTagsInTeam: false,
      requireAllSelectedCharacterNamesInTeam: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireFullCaptainAbilityCoverage: false,
      requireBothLeadersFullCaptainAbilityCoverage: false,
      requireSuperSpecialCriteriaCoverage: false,
      requireSuperTandemCriteriaCoverage: true,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: true,
      allowAnyFriendCaptainAutoFill: false,
      favoriteCount: 4,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [102],
      }),
      lockedCharacterIds: [101, 102],
      lockedCharacters: [createCharacterRecord(101), createCharacterRecord(102)],
      selectedLeaderIds: [101, 102],
      captainLeaderId: 101,
      friendCaptainLeaderId: 102,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    expect(payload.filters).toEqual({
      selectedTypes: ['DEX', 'PSY'],
      selectedClasses: ['Fighter', 'Slasher'],
      selectedCharacterTags: [],
      selectedCharacterNames: [],
      requiredAbilities: [],
      requiredCharacterGroups: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSelectedCharacterTagsInTeam: false,
      requireAllSelectedCharacterNamesInTeam: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireFullCaptainAbilityCoverage: false,
      requireBothLeadersFullCaptainAbilityCoverage: false,
      requireSuperSpecialCriteriaCoverage: false,
      requireSuperTandemCriteriaCoverage: true,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: true,
      allowAnyFriendCaptainAutoFill: false,
      favoriteCount: 4,
      favoriteShipsOnly: false,
      favoriteShipCount: 0,
      leaderBoostFilters: ['HP', 'ATK'],
      leaderBoostRanges: createEmptyAutoBuildLeaderBoostRanges(),
      costRange: createEmptyAutoBuildCostRange(),
      leaderCostRange: createEmptyAutoBuildCostRange(),
      subCostRange: createEmptyAutoBuildCostRange(),
      maxTotalCost: null,
    });
    expect(payload.manualSelection.characters).toEqual([
      expect.objectContaining({
        id: 101,
        isLeader: true,
        leaderAssignment: 'captain',
      }),
      expect.objectContaining({
        id: 102,
        isLeader: true,
        leaderAssignment: 'friendCaptain',
      }),
    ]);
  });

  it('round-trips manual leader branch selections through schema 32 presets', () => {
    const captain = createBranchCaptainRecord(
      4469,
      'Zoro VS Lucci - Battling Swords and Hand Pistols',
      true,
    );
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['INT'],
      selectedClasses: ['Slasher'],
      selectedCharacterTags: [],
      selectedCharacterNames: [],
      requiredAbilities: [],
      requiredCharacterGroups: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: [
        {
          role: 'captain',
          characterIds: [4469],
          requiredCharacterId: null,
          branchSelections: [{ characterId: 4469, mode: 'character2' }],
        },
        ...createManualSlots().filter((slot) => slot.role !== 'captain'),
      ],
      lockedCharacterIds: [4469],
      lockedCharacters: [captain],
      selectedLeaderIds: [4469],
      captainLeaderId: 4469,
      friendCaptainLeaderId: 4469,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['INT'],
      availableClasses: ['Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [captain],
    });

    expect(payload.schemaVersion).toBe(34);
    expect(
      payload.manualSelection.manualSlots.find((slot) => slot.role === 'captain'),
    ).toMatchObject({
      characterIds: [4469],
      branchSelections: [{ characterId: 4469, mode: 'character2' }],
    });
    expect(result.state.manualSlots.find((slot) => slot.role === 'captain')).toMatchObject({
      characterIds: [4469],
      branchSelections: [{ characterId: 4469, mode: 'character2' }],
    });
  });

  it('round-trips character tag and name filters through preset export/import', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      selectedCharacterTags: ['Straw Hat Pirates'],
      selectedCharacterNames: ['Zoro', 'luffy'],
      requiredAbilities: [],
      requiredCharacterGroups: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSelectedCharacterTagsInTeam: true,
      requireAllSelectedCharacterNamesInTeam: true,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots(),
      lockedCharacterIds: [],
      lockedCharacters: [],
      selectedLeaderIds: [],
      captainLeaderId: null,
      friendCaptainLeaderId: null,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'PSY'],
      availableClasses: ['Fighter'],
      abilityCatalogItems: [],
      availableLockedCharacters: [],
    });

    expect(payload.schemaVersion).toBe(34);
    expect(payload.filters.selectedCharacterTags).toEqual(['Straw Hat Pirates']);
    expect(payload.filters.selectedCharacterNames).toEqual(['zoro', 'luffy']);
    expect(result.state.selectedCharacterTags).toEqual(['Straw Hat Pirates']);
    expect(result.state.selectedCharacterNames).toEqual(['zoro', 'luffy']);
    // A caller that only passes the flat list still gets a group back, rebuilt
    // from the legacy strict flag rather than losing the operator.
    expect(result.state.characterTagSets).toEqual({
      operator: 'all',
      sets: [{ id: expect.any(String), operator: 'all', tags: ['Straw Hat Pirates'] }],
    });
    expect(result.state.requireAllSelectedCharacterTagsInTeam).toBe(true);
    expect(result.state.requireAllSelectedCharacterNamesInTeam).toBe(false);
  });

  it('defaults missing character tag and name preset fields for legacy imports', () => {
    const legacyPayload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      requiredCharacterGroups: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots(),
      lockedCharacterIds: [],
      lockedCharacters: [],
      selectedLeaderIds: [],
      captainLeaderId: null,
      friendCaptainLeaderId: null,
    });

    legacyPayload.schemaVersion = 29;
    delete legacyPayload.filters.selectedCharacterTags;
    delete legacyPayload.filters.selectedCharacterNames;
    delete legacyPayload.filters.requireAllSelectedCharacterTagsInTeam;
    delete legacyPayload.filters.requireAllSelectedCharacterNamesInTeam;

    const result = sanitizeAutoTeamSelectionImportPayload(legacyPayload, {
      availableTypes: ['DEX', 'PSY'],
      availableClasses: ['Fighter'],
      abilityCatalogItems: [],
      availableLockedCharacters: [],
    });

    expect(result.state.selectedCharacterTags).toEqual([]);
    expect(result.state.selectedCharacterNames).toEqual([]);
    expect(result.state.requireAllSelectedCharacterTagsInTeam).toBe(false);
    expect(result.state.requireAllSelectedCharacterNamesInTeam).toBe(false);
  });

  it('marks a single selected leader as dual in the preset snapshot', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [201],
        friendCaptain: [201],
      }),
      lockedCharacterIds: [201],
      lockedCharacters: [createCharacterRecord(201, 'Solo Leader')],
      selectedLeaderIds: [201],
      captainLeaderId: 201,
      friendCaptainLeaderId: 201,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    expect(payload.manualSelection.characters[0]).toMatchObject({
      id: 201,
      isLeader: true,
      leaderAssignment: 'dual',
    });
  });

  it('exports leader boost, cleared cost ranges, and required manual picks in schema 27 presets', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      leaderBoostRanges: {
        ATK: { min: 5, max: 6 },
        HP: { min: 1.25, max: 1.5 },
      },
      leaderCostRange: { min: 20, max: 60 },
      subCostRange: { min: 10, max: 40 },
      maxTotalCost: 300,
      manualSlots: createManualSlots(
        {
          captain: [201],
          friendCaptain: [201],
        },
        {
          captain: 201,
        },
      ),
      lockedCharacterIds: [201],
      lockedCharacters: [createCharacterRecord(201, 'Solo Leader')],
      selectedLeaderIds: [201],
      captainLeaderId: 201,
      friendCaptainLeaderId: 201,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    expect(payload.schemaVersion).toBe(34);
    expect(payload.filters.leaderBoostRanges).toEqual({
      ATK: { min: 5, max: 6 },
      HP: { min: 1.25, max: 1.5 },
    });
    expect(payload.filters.leaderCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(payload.filters.subCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(payload.filters.maxTotalCost).toBeNull();
    expect(payload.manualSelection.manualSlots.find((slot) => slot.role === 'captain')).toEqual({
      role: 'captain',
      characterIds: [201],
      requiredCharacterId: 201,
    });
  });

  it('does not start a preset download when the payload is missing', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const urlRef = {
      createObjectURL: vi.fn(),
      revokeObjectURL: vi.fn(),
    };

    downloadAutoTeamSelectionExport(null, dom.window.document, urlRef);

    expect(urlRef.createObjectURL).not.toHaveBeenCalled();
    expect(urlRef.revokeObjectURL).not.toHaveBeenCalled();
  });

  it('downloads the preset snapshot as json with the expected filename and payload', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX', 'PSY'],
      selectedClasses: ['Fighter', 'Slasher'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: true,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: true,
      favoriteCount: 2,
      manualSlots: createManualSlots({
        captain: [102],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101, 102],
      lockedCharacters: [createCharacterRecord(101), createCharacterRecord(102)],
      selectedLeaderIds: [102, 101],
      captainLeaderId: 102,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    const clickSpy = vi
      .spyOn(dom.window.HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const urlRef = {
      createObjectURL: vi.fn((blob: Blob) => {
        downloadedBlob = blob;
        return 'blob:preset-json';
      }),
      revokeObjectURL: vi.fn(),
    };
    let downloadedBlob: Blob | null = null;

    downloadAutoTeamSelectionExport(payload, dom.window.document, urlRef);

    expect(urlRef.createObjectURL).toHaveBeenCalledOnce();
    expect(clickSpy).toHaveBeenCalledOnce();
    expect(urlRef.revokeObjectURL).toHaveBeenCalledWith('blob:preset-json');
    expect(downloadedBlob).not.toBeNull();

    const exportedJson = JSON.parse(await downloadedBlob!.text()) as ReturnType<
      typeof buildAutoTeamSelectionExportPayload
    >;

    expect(buildAutoTeamSelectionExportFilename(exportedJson.exportedAt)).toBe(
      'auto-team-builder-preset-2026-03-25T10-00-00-000Z.json',
    );
    expect(exportedJson.filters.favoriteCount).toBe(2);
    expect(exportedJson.filters.favoriteShipsOnly).toBe(false);
    expect(exportedJson.filters.favoriteShipCount).toBe(0);
    expect(exportedJson.manualSelection.characters[0]?.leaderAssignment).toBe('friendCaptain');
    expect(exportedJson.manualSelection.characters[1]?.leaderAssignment).toBe('captain');
  });
});

describe('AutoTeamBuilder preset import helpers', () => {
  it('parses the current preset export schema', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    expect(parseAutoTeamSelectionImportPayload(JSON.stringify(payload))).toEqual(payload);
  });

  it('sanitizes unsupported imported values with warnings', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_slot_barrier',
          minTurns: 3,
          slotTokens: ['DEX'],
          requiredCharacterCount: 2,
        },
      ],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: true,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: true,
      favoriteCount: 2,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    payload.filters.selectedTypes.push('RAINBOW' as never);
    payload.filters.selectedClasses.push('Shooter');
    payload.filters.requiredAbilities.push({
      abilityKey: 'unknown_ability',
      minTurns: 5,
      slotTokens: [],
      requiredCharacterCount: 4,
    });
    payload.manualSelection.lockedCharacterIds.push(999);
    payload.manualSelection.selectedLeaderIds.push(999);

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [
        {
          key: 'remove_slot_barrier',
          label: 'Remove Slot Barrier',
          supportsTurns: true,
          supportsSlotTokens: true,
          availableSlotTokens: ['DEX', 'STR'],
          availableSources: ['specialText'],
          matchCount: 1,
          sampleCharacterIds: [101],
          sampleTexts: [],
        },
      ],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.selectedTypes).toEqual(['DEX']);
    expect(result.state.selectedClasses).toEqual(['Fighter']);
    expect(result.state.requiredAbilities).toEqual([
      {
        abilityKey: 'remove_slot_barrier',
        minTurns: 3,
        slotTokens: ['DEX'],
        requiredCharacterCount: 2,
      },
    ]);
    expect(result.state.lockedCharacterIds).toEqual([101]);
    expect(result.state.selectedLeaderIds).toEqual([101]);
    expect(result.state.captainLeaderId).toBe(101);
    expect(result.state.requireAllSlotsInLeaderSuperEffectScope).toBe(false);
    expect(result.state.requireUniqueBaseCharacterNames).toBe(false);
    expect(result.state.favoriteShipsOnly).toBe(false);
    expect(result.state.manualSlots).toEqual(
      createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
    );
    expect(result.warnings).toEqual([
      { key: 'preset.warnings.unavailableTypes', params: { count: 1 } },
      { key: 'preset.warnings.unavailableClasses', params: { count: 1 } },
      { key: 'preset.warnings.unsupportedAbilities', params: { count: 1 } },
    ]);
  });

  /*
   * 869exmmh1: a negative Captain boost bound used to vanish without a word. Read through the real
   * path - the import parses first, and the schema turns a bound that is not a number at all into
   * a rejected file, so the warning is about the ones that do get through.
   */
  it('says how many invalid Captain boost bounds a preset import ignored', () => {
    const createPayload = (leaderBoostRanges: unknown) => {
      const payload = buildAutoTeamSelectionExportPayload({
        selectedTypes: ['DEX'],
        selectedClasses: ['Fighter'],
        requiredAbilities: [],
        enemyMechanics: [],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        requireAllSlotsInLeaderSuperEffectScope: false,
        requireUniqueBaseCharacterNames: false,
        favoritesOnly: false,
        favoriteCount: 0,
        manualSlots: createManualSlots({}),
        lockedCharacterIds: [],
        lockedCharacters: [],
        selectedLeaderIds: [],
        captainLeaderId: null,
        friendCaptainLeaderId: null,
        exportedAt: '2026-03-25T10:00:00.000Z',
      });

      (payload.filters as { leaderBoostRanges: unknown }).leaderBoostRanges = leaderBoostRanges;

      return JSON.stringify(payload);
    };
    const importPreset = (json: string) =>
      sanitizeAutoTeamSelectionImportPayload(parseAutoTeamSelectionImportPayload(json), {
        availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
        availableClasses: ['Fighter', 'Slasher'],
        abilityCatalogItems: [],
        availableLockedCharacters: [],
      });
    const result = importPreset(
      createPayload({ ATK: { min: -2, max: null }, HP: { min: 1.5, max: null } }),
    );

    expect(result.state.leaderBoostRanges).toEqual({
      ATK: { min: null, max: null },
      HP: { min: 1.5, max: null },
    });
    expect(result.warnings).toContainEqual({
      key: 'preset.warnings.invalidLeaderBoostBounds',
      params: { count: 1 },
    });

    // Zero, a plain number and an absent bound are not invalid ones.
    expect(
      importPreset(
        createPayload({ ATK: { min: 0, max: 4 }, HP: { min: null, max: null } }),
      ).warnings.some((warning) => warning.key === 'preset.warnings.invalidLeaderBoostBounds'),
    ).toBe(false);

    // A bound that is not a number at all never reaches the sanitiser.
    expect(() =>
      parseAutoTeamSelectionImportPayload(
        createPayload({ ATK: { min: 'lots', max: null }, HP: { min: null, max: null } }),
      ),
    ).toThrow('preset.errors.schemaMismatch');
  });

  it('keeps cross-slot manual OR picks when sanitizing imported presets', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101, 102],
        friendCaptain: [101],
        sub1: [102, 103],
        sub2: [103, 104],
      }),
      lockedCharacterIds: [101, 102, 103, 104],
      lockedCharacters: [
        createCharacterRecord(101),
        createCharacterRecord(102),
        createCharacterRecord(103),
        createCharacterRecord(104),
      ],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [
        createCharacterRecord(101),
        createCharacterRecord(102),
        createCharacterRecord(103),
        createCharacterRecord(104),
      ],
    });

    expect(result.state.manualSlots).toEqual(
      createManualSlots({
        captain: [101, 102],
        friendCaptain: [101],
        sub1: [102, 103],
        sub2: [103, 104],
      }),
    );
    expect(result.state.lockedCharacterIds).toEqual([101, 102, 103, 104]);
    expect(result.warnings).toEqual([]);
  });

  it('preserves valid required manual picks and clears invalid required manual picks on import', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots(
        {
          captain: [101],
          sub1: [102],
        },
        {
          captain: 101,
          sub1: 999,
        },
      ),
      lockedCharacterIds: [101, 102],
      lockedCharacters: [createCharacterRecord(101), createCharacterRecord(102)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    payload.manualSelection.manualSlots.find((slot) => slot.role === 'sub1')!.requiredCharacterId =
      999;

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(101), createCharacterRecord(102)],
    });

    expect(result.state.manualSlots.find((slot) => slot.role === 'captain')).toMatchObject({
      characterIds: [101],
      requiredCharacterId: 101,
    });
    expect(result.state.manualSlots.find((slot) => slot.role === 'sub1')).toMatchObject({
      characterIds: [102],
      requiredCharacterId: null,
    });
  });

  it('preserves required manual captain and friend captain picks for 4556 presets', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      selectedClasses: ['Fighter', 'Free Spirit'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: true,
      favoriteCount: 1159,
      manualSlots: createManualSlots(
        {
          captain: [4556],
          friendCaptain: [4556],
        },
        {
          captain: 4556,
          friendCaptain: 4556,
        },
      ),
      lockedCharacterIds: [4556],
      lockedCharacters: [createCharacterRecord(4556)],
      selectedLeaderIds: [4556],
      captainLeaderId: 4556,
      friendCaptainLeaderId: 4556,
      exportedAt: '2026-05-02T11:50:58.655Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Free Spirit'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(4556)],
    });

    expect(result.state.manualSlots.find((slot) => slot.role === 'captain')).toMatchObject({
      characterIds: [4556],
      requiredCharacterId: 4556,
    });
    expect(result.state.manualSlots.find((slot) => slot.role === 'friendCaptain')).toMatchObject({
      characterIds: [4556],
      requiredCharacterId: 4556,
    });
    expect(result.state.captainLeaderId).toBe(4556);
    expect(result.state.selectedLeaderIds).toEqual([4556]);
  });

  it('restores leader boost ranges from imported presets', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      leaderBoostRanges: {
        ATK: { min: 5.25, max: 6 },
        HP: { min: 1.3, max: null },
      },
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.leaderBoostRanges).toEqual({
      ATK: { min: 5.25, max: 6 },
      HP: { min: 1.3, max: null },
    });
  });

  it('clears scoped cost ranges from imported presets', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      leaderCostRange: { min: 20, max: 60 },
      subCostRange: { min: 10, max: 40 },
      maxTotalCost: 300,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.leaderCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(result.state.subCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(result.state.maxTotalCost).toBeNull();
  });

  it('round-trips global captain-source required ability requirements in presets', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_bind',
          minTurns: 5,
          slotTokens: [],
          requiredCharacterCount: 1,
          slotScope: 'leader',
          sourceScope: 'captainAbility',
        },
      ],
      enemyMechanics: [],
      battleRequirements: [
        {
          id: 'battle-1',
          title: 'Battle 1',
          enemyMechanics: [],
          requiredCharacterGroups: [],
        },
      ],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [
        {
          key: 'remove_bind',
          label: 'Bind',
          category: 'special',
          supportsTurns: true,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['captainAbility', 'specialText'],
          matchCount: 10,
          sampleCharacterIds: [101],
          sampleTexts: ['Reduces Bind duration by 5 turns'],
        },
      ],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(payload.schemaVersion).toBe(34);
    expect(result.state.requiredAbilities).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      },
    ]);
    expect(result.state.battleRequirements).toEqual([]);
  });

  it('clears legacy cost range imports instead of restoring hidden constraints', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      costRange: { min: 20, max: 60 },
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    const legacyPayload = {
      ...payload,
      schemaVersion: 19,
      filters: {
        ...payload.filters,
        leaderCostRange: undefined,
        subCostRange: undefined,
      },
    };

    const result = sanitizeAutoTeamSelectionImportPayload(
      legacyPayload as AutoTeamSelectionExportPayload,
      {
        availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
        availableClasses: ['Fighter', 'Slasher'],
        abilityCatalogItems: [],
        availableLockedCharacters: [createCharacterRecord(101)],
      },
    );

    expect(result.state.leaderCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(result.state.subCostRange).toEqual(createEmptyAutoBuildCostRange());
  });

  it('defaults missing legacy preset character counts to 1', () => {
    const legacyPayload = {
      schemaVersion: 1,
      exportedAt: '2026-03-25T10:00:00.000Z',
      source: 'auto-team-builder',
      exportType: 'preset',
      filters: {
        selectedTypes: ['DEX'],
        selectedClasses: ['Fighter'],
        requiredAbilities: [
          {
            abilityKey: 'remove_slot_barrier',
            minTurns: 3,
            slotTokens: ['DEX'],
          },
        ],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        requireAllSlotsInLeaderSuperEffectScope: false,
        favoritesOnly: false,
        favoriteCount: 0,
      },
      manualSelection: {
        lockedCharacterIds: [101],
        selectedLeaderIds: [101],
        captainLeaderId: 101,
        friendCaptainLeaderId: 101,
        characters: [],
      },
    };

    const parsedPayload = parseAutoTeamSelectionImportPayload(JSON.stringify(legacyPayload));
    const result = sanitizeAutoTeamSelectionImportPayload(parsedPayload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [
        {
          key: 'remove_slot_barrier',
          label: 'Remove Slot Barrier',
          supportsTurns: true,
          supportsSlotTokens: true,
          availableSlotTokens: ['DEX', 'STR'],
          availableSources: ['specialText'],
          matchCount: 1,
          sampleCharacterIds: [101],
          sampleTexts: [],
        },
      ],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.requiredAbilities).toEqual([
      {
        abilityKey: 'remove_slot_barrier',
        minTurns: 3,
        slotTokens: ['DEX'],
        requiredCharacterCount: 1,
      },
    ]);
    expect(result.state.requireAllSlotsInLeaderSuperEffectScope).toBe(false);
    expect(result.state.requireBothLeadersFullCaptainAbilityCoverage).toBe(false);
    expect(result.state.allowAnyFriendCaptainAutoFill).toBe(false);
    expect(result.state.favoriteShipsOnly).toBe(false);
    expect(result.state.leaderBoostRanges).toEqual(createEmptyAutoBuildLeaderBoostRanges());
    expect(result.state.leaderCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(result.state.subCostRange).toEqual(createEmptyAutoBuildCostRange());
    expect(result.warnings).toEqual([]);
  });

  it('defaults leader super effect scope to false for schema 12 presets without the legacy flag', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    const schema12Payload = {
      ...payload,
      schemaVersion: 12 as const,
      filters: { ...payload.filters },
    };

    const parsedPayload = parseAutoTeamSelectionImportPayload(JSON.stringify(schema12Payload));
    const result = sanitizeAutoTeamSelectionImportPayload(parsedPayload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.requireAllSlotsInLeaderSuperEffectScope).toBe(false);
  });

  it('maps the legacy no-super-leaders flag into leader super effect scope on import', () => {
    const payload = {
      schemaVersion: 13 as const,
      exportedAt: '2026-03-25T10:00:00.000Z',
      source: 'auto-team-builder' as const,
      exportType: 'preset' as const,
      filters: {
        selectedTypes: ['DEX'],
        selectedClasses: ['Fighter'],
        requiredAbilities: [],
        enemyMechanics: [],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        requireAllSlotsInLeaderSuperEffectScope: true,
        requireLeadersWithoutSuperEffects: true,
        requireUniqueBaseCharacterNames: false,
        favoritesOnly: false,
        favoriteCount: 0,
      },
      manualSelection: {
        manualSlots: createManualSlots({
          captain: [101],
          friendCaptain: [101],
        }),
        lockedCharacterIds: [101],
        excludedCharacterIds: [],
        selectedLeaderIds: [101],
        captainLeaderId: 101,
        friendCaptainLeaderId: 101,
        manualShipId: null,
        excludedShipIds: [],
        ship: null,
        characters: [],
        excludedCharacters: [],
        excludedShips: [],
      },
    };

    const parsedPayload = parseAutoTeamSelectionImportPayload(JSON.stringify(payload));
    const result = sanitizeAutoTeamSelectionImportPayload(parsedPayload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.requireAllSlotsInLeaderSuperEffectScope).toBe(true);
  });

  it('restores imported extra-drop requirements into manual drafts', async () => {
    const { page } = await createPage();

    await page.ngOnInit();

    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'extra_drop_any',
          minTurns: null,
          slotTokens: [],
          requiredCharacterCount: 1,
        },
      ],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createEmptyAutoBuildManualSlots(),
      lockedCharacterIds: [],
      lockedCharacters: [],
      selectedLeaderIds: [],
      captainLeaderId: null,
      friendCaptainLeaderId: null,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: page.availableAbilityCatalogItems(),
      availableLockedCharacters: [],
    });

    await page['applySelectionPresetState'](result.state, []);

    expect(page.requiredAbilityDrafts()).toEqual([]);
    expect(page.requiredAbilitySummaryChips().map((chip) => chip.label)).not.toContain(
      'Any Extra Drop',
    );
  });

  it('keeps the enemy mechanics a Saved Enemy carries, instead of clearing them', async () => {
    /*
     * 869f1935z. `applySelectionPresetState` used to do `enemyMechanicDrafts.set([])`, so opening a
     * Saved Enemy in the builder threw away the mechanics the reader had ticked on it.
     *
     * The mapped ones survived as CONSTRAINTS - the manual/derived split keeps them out of the
     * manual list precisely because the drafts are meant to carry them - but they arrived
     * anonymous, with nothing saying which mechanic they came from. The unmapped ones derive no
     * requirement at all, so they vanished completely: tick Block Orbs on a Saved Enemy, open it
     * here, build, and there was no mention of it anywhere. That is the exact silence the mechanic
     * checklist exists to break, defeated by the main path an enemy takes to this page.
     *
     * Driven through the real state builder rather than a hand-made state, because the bug was in
     * the seam between the two.
     */
    const { page } = await createPage();

    await page['applySelectionPresetState'](
      buildAutoTeamBuilderStateFromSavedEnemy({
        id: 'enemy-1',
        name: 'Forest Boss',
        notes: '',
        rawEnemyText: '',
        imageDataUrl: null,
        selectedTypes: [],
        selectedClasses: [],
        requiredAbilities: [],
        enemyMechanics: [
          {
            mechanicKey: 'crew_despair',
            category: 'crewDebuff',
            minTurns: null,
            requiredCharacterCount: 1,
            triggerTags: [],
            responseTags: [],
            conditionTags: [],
            derivedAbilityKey: 'remove_despair',
          },
          {
            mechanicKey: 'orb_block',
            category: 'orbControl',
            minTurns: null,
            requiredCharacterCount: 1,
            triggerTags: [],
            responseTags: [],
            conditionTags: [],
            derivedAbilityKey: null,
          },
        ],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        createdAt: '2026-09-13T00:00:00.000Z',
        updatedAt: '2026-09-13T00:00:00.000Z',
      } as never),
      [],
    );

    expect(page.pageEnemyMechanics().map((mechanic) => mechanic.mechanicKey)).toEqual([
      'crew_despair',
      'orb_block',
    ]);
  });

  it('carries an UNMAPPED mechanic through, which is the half that used to vanish entirely', async () => {
    // It derives no ability requirement, so the drafts are the only thing that can carry it.
    const { page } = await createPage();

    await page['applySelectionPresetState'](
      buildAutoTeamBuilderStateFromSavedEnemy({
        id: 'enemy-1',
        name: 'Forest Boss',
        notes: '',
        rawEnemyText: '',
        imageDataUrl: null,
        selectedTypes: [],
        selectedClasses: [],
        requiredAbilities: [],
        enemyMechanics: [
          {
            mechanicKey: 'interrupt_special',
            category: 'interrupt',
            minTurns: null,
            requiredCharacterCount: 1,
            triggerTags: [],
            responseTags: [],
            conditionTags: [],
            derivedAbilityKey: null,
          },
        ],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        createdAt: '2026-09-13T00:00:00.000Z',
        updatedAt: '2026-09-13T00:00:00.000Z',
      } as never),
      [],
    );

    expect(page.derivedRequiredAbilities()).toEqual([]);
    expect(page.pageEnemyMechanics().map((mechanic) => mechanic.mechanicKey)).toEqual([
      'interrupt_special',
    ]);
  });

  it('clears the mechanics a preset does NOT carry, so one enemy cannot leak into the next', async () => {
    const { page } = await createPage();

    await page['applySelectionPresetState'](
      buildAutoTeamBuilderStateFromSavedEnemy({
        id: 'enemy-1',
        name: 'Forest Boss',
        notes: '',
        rawEnemyText: '',
        imageDataUrl: null,
        selectedTypes: [],
        selectedClasses: [],
        requiredAbilities: [],
        enemyMechanics: [
          {
            mechanicKey: 'crew_bind',
            category: 'crewDebuff',
            minTurns: null,
            requiredCharacterCount: 1,
            triggerTags: [],
            responseTags: [],
            conditionTags: [],
            derivedAbilityKey: 'remove_bind',
          },
        ],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        createdAt: '2026-09-13T00:00:00.000Z',
        updatedAt: '2026-09-13T00:00:00.000Z',
      } as never),
      [],
    );
    expect(page.pageEnemyMechanics()).toHaveLength(1);

    await page['applySelectionPresetState'](
      buildAutoTeamBuilderStateFromSavedEnemy({
        id: 'enemy-1',
        name: 'Forest Boss',
        notes: '',
        rawEnemyText: '',
        imageDataUrl: null,
        selectedTypes: [],
        selectedClasses: [],
        requiredAbilities: [],
        enemyMechanics: [

        ],
        requireAllSelectedTypesInTeam: false,
        requireAllSelectedClassesPerCharacter: false,
        createdAt: '2026-09-13T00:00:00.000Z',
        updatedAt: '2026-09-13T00:00:00.000Z',
      } as never),
      [],
    );

    expect(page.pageEnemyMechanics()).toEqual([]);
  });

  it('restores leader-scoped captain ability requirements without import warnings', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.abilityCatalog.set({
      ...(page.abilityCatalog() ?? {
        generatedAt: '2026-05-03T07:53:03.922Z',
        sourceVersion: 'test',
        abilityCount: 0,
        abilities: [],
      }),
      abilityCount: (page.abilityCatalog()?.abilityCount ?? 0) + 1,
      abilities: [
        {
          key: 'remove_despair',
          label: 'Despair',
          category: 'special',
          groupLabel: 'Reduce Status Effect Duration',
          groupOrder: 6,
          effectOrder: 0,
          supportsTurns: true,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['captainAbility', 'specialText'],
          matchCount: 10,
          matchingCharacterIds: [4549],
          turnMatchingCharacterIds: [{ minTurns: 10, characterIds: [4549] }],
          sampleCharacterIds: [4549],
          sampleTexts: ['Reduces Despair duration by 10 turns'],
        },
        ...(page.abilityCatalog()?.abilities ?? []),
      ],
    });

    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_despair',
          minTurns: 8,
          slotTokens: [],
          requiredCharacterCount: 1,
          slotScope: 'leader',
          sourceScope: 'captainAbility',
        },
      ],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createEmptyAutoBuildManualSlots(),
      lockedCharacterIds: [],
      lockedCharacters: [],
      selectedLeaderIds: [],
      captainLeaderId: null,
      friendCaptainLeaderId: null,
      exportedAt: '2026-05-03T07:53:03.922Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: page.availableAbilityCatalogItems(),
      availableLockedCharacters: [],
    });

    await page['applySelectionPresetState'](result.state, []);

    expect(result.warnings).toEqual([]);
    expect(page.captainAbilityDrafts()).toEqual([
      expect.objectContaining({
        abilityKey: 'remove_despair',
        minTurns: 8,
        slotTokens: [],
        requiredCharacterCount: 1,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      }),
    ]);
    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_despair',
        minTurns: 8,
        slotTokens: [],
        requiredCharacterCount: 1,
        slotScope: 'leader',
        sourceScope: 'captainAbility',
      },
    ]);
  });

  it('roundtrips enemy mechanics alongside effective required counters', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_enemy_barrier',
          minTurns: 3,
          slotTokens: [],
          requiredCharacterCount: 2,
        },
      ],
      enemyMechanics: [
        {
          mechanicKey: 'enemy_barrier',
          category: 'enemyDefense',
          minTurns: 3,
          requiredCharacterCount: 2,
          triggerTags: [],
          responseTags: [],
          conditionTags: [],
          derivedAbilityKey: 'remove_enemy_barrier',
        },
      ],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [
        {
          key: 'remove_enemy_barrier',
          label: 'Remove Enemy Barrier',
          supportsTurns: true,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['specialText'],
          matchCount: 1,
          sampleCharacterIds: [101],
          sampleTexts: [],
        },
      ],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.enemyMechanics).toEqual([
      {
        mechanicKey: 'enemy_barrier',
        category: 'enemyDefense',
        minTurns: 3,
        requiredCharacterCount: 2,
        triggerTags: [],
        responseTags: [],
        conditionTags: [],
        derivedAbilityKey: 'remove_enemy_barrier',
      },
    ]);
    expect(result.state.requiredAbilities).toEqual([
      {
        abilityKey: 'remove_enemy_barrier',
        minTurns: 3,
        slotTokens: [],
        requiredCharacterCount: 2,
      },
    ]);
  });

  it('preserves duplicate imported ability requirements as separate rows', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_slot_barrier',
          minTurns: 3,
          slotTokens: ['DEX'],
          requiredCharacterCount: 1,
        },
      ],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    payload.filters.requiredAbilities.push({
      abilityKey: 'remove_slot_barrier',
      minTurns: 3,
      slotTokens: ['DEX'],
      requiredCharacterCount: 3,
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [
        {
          key: 'remove_slot_barrier',
          label: 'Remove Slot Barrier',
          supportsTurns: true,
          supportsSlotTokens: true,
          availableSlotTokens: ['DEX', 'STR'],
          availableSources: ['specialText'],
          matchCount: 1,
          sampleCharacterIds: [101],
          sampleTexts: [],
        },
      ],
      availableLockedCharacters: [createCharacterRecord(101)],
    });

    expect(result.state.requiredAbilities).toEqual([
      {
        abilityKey: 'remove_slot_barrier',
        minTurns: 3,
        slotTokens: ['DEX'],
        requiredCharacterCount: 1,
      },
      {
        abilityKey: 'remove_slot_barrier',
        minTurns: 3,
        slotTokens: ['DEX'],
        requiredCharacterCount: 3,
      },
    ]);
  });

  it('drops conflicting imported exclusions and keeps manual picks with warnings', () => {
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      excludedCharacterIds: [101],
      excludedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      manualShipId: 9001,
      manualShip: createShipRecord(9001),
      excludedShipIds: [9001],
      excludedShips: [createShipRecord(9001)],
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    const result = sanitizeAutoTeamSelectionImportPayload(payload, {
      availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
      availableClasses: ['Fighter', 'Slasher'],
      abilityCatalogItems: [],
      availableLockedCharacters: [createCharacterRecord(101)],
      availableShips: [createShipRecord(9001)],
    });

    expect(result.state.manualSlots).toEqual(
      createManualSlots({
        captain: [101],
      }),
    );
    expect(result.state.excludedCharacterIds).toEqual([]);
    expect(result.state.manualShipId).toBe(9001);
    expect(result.state.excludedShipIds).toEqual([]);
    expect(result.warnings).toEqual([
      { key: 'preset.warnings.conflictingExcludedCharacters', params: { count: 1 } },
      { key: 'preset.warnings.conflictingExcludedShips', params: { count: 1 } },
    ]);
  });
});

describe('AutoTeamBuilderPage preset import state', () => {
  it('applies a valid imported preset and clears previous build state', async () => {
    const { page, repository } = await createPage();
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX', 'PSY'],
      selectedClasses: ['Fighter', 'Slasher'],
      requiredAbilities: [
        {
          abilityKey: 'remove_bind',
          minTurns: 5,
          slotTokens: [],
          requiredCharacterCount: 2,
        },
      ],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: true,
      requireAllSlotsInLeaderSuperEffectScope: true,
      requireFullCaptainAbilityCoverage: true,
      requireBothLeadersFullCaptainAbilityCoverage: true,
      requireSuperSpecialCriteriaCoverage: true,
      requireSuperTandemCriteriaCoverage: true,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: true,
      allowAnyFriendCaptainAutoFill: true,
      favoriteCount: 3,
      manualSlots: createManualSlots({
        captain: [102],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101, 102],
      lockedCharacters: [createCharacterRecord(101), createCharacterRecord(102)],
      selectedLeaderIds: [101, 102],
      captainLeaderId: 102,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });
    const importDex = createCharacterRecord(701, 'Imported DEX Fighter', [
      {
        key: 'remove_bind',
        label: 'Remove Bind',
        minTurns: 6,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'specialText',
      },
    ]);
    const importPsy = createCharacterRecord(702, 'Imported PSY Slasher', [
      {
        key: 'remove_bind',
        label: 'Remove Bind',
        minTurns: 5,
        isCompleteRemoval: false,
        slotTokens: [],
        source: 'specialText',
      },
    ]);

    importDex.type = 'DEX';
    importDex.classes = ['Fighter'];
    importDex.primaryClass = 'Fighter';
    importDex.secondaryClass = null;

    importPsy.type = 'PSY';
    importPsy.classes = ['Slasher'];
    importPsy.primaryClass = 'Slasher';
    importPsy.secondaryClass = null;

    repository.searchDetailedCharacters.mockImplementation(async (query) =>
      filterCharactersForManualQuery([importDex, importPsy], query),
    );

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.errorMessage.set('Previous error');
    page.buildProgress.set({
      stage: 'exactAttempt',
      candidateCount: 64,
      completedAttempts: 0,
      totalAttempts: 2,
      attemptCountFinal: false,
      elapsedMs: 18,
      estimatedRemainingMs: null,
      averageFallbackAttemptMs: null,
      completedFallbackAttempts: 0,
      currentDroppedTypes: [],
      currentDroppedClasses: [],
      currentAllowedLeadersWithSuperEffects: false,
      currentIgnoredLeaderSuperSpecialCriteria: false,
      messageKey: 'progress.exactAttempt',
      messageParams: {
        current: 1,
        total: 2,
      },
    });
    await page['importSelectionPreset'](
      new File([JSON.stringify(payload)], 'favorite-preset.json', { type: 'application/json' }),
    );

    expect(page.selectedTypes()).toEqual(['DEX', 'PSY']);
    expect(page.selectedClasses()).toEqual(['Fighter', 'Slasher']);
    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
      {
        abilityKey: 'remove_bind',
        minTurns: null,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    expect(page.lockedCharacterIds()).toEqual([102, 101]);
    expect(page.selectedLeaderIds()).toEqual([102, 101]);
    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [102],
        friendCaptain: [101],
      }),
    );
    expect(page.effectiveCaptainLeaderId()).toBe(102);
    expect(page.effectiveFriendLeaderId()).toBe(101);
    expect(page.requireAllSelectedTypesInTeam()).toBe(false);
    expect(page.requireAllSelectedClassesPerCharacter()).toBe(false);
    expect(page.derivedRequireAllSelectedTypesInTeam()).toBe(true);
    expect(page.requireAllSlotsInLeaderSuperEffectScope()).toBe(true);
    expect(page.requireFullCaptainAbilityCoverage()).toBe(true);
    expect(page.requireBothLeadersFullCaptainAbilityCoverage()).toBe(true);
    expect(page.requireSuperSpecialCriteriaCoverage()).toBe(true);
    expect(page.requireSuperTandemCriteriaCoverage()).toBe(true);
    expect(page.requireUniqueBaseCharacterNames()).toBe(true);
    expect(page.favoritesOnly()).toBe(true);
    expect(page.allowAnyFriendCaptainAutoFill()).toBe(true);
    await page.openManualPickerModal();
    expect(page.manualCandidates().map((candidate: CharacterDetailRecord) => candidate.id)).toEqual(
      [702, 701],
    );
    expect(page.result()).toBeNull();
    expect(page.errorMessage()).toBe('');
    expect(page.buildProgress()).toBeNull();
    expect(page.presetImportFeedback()).toEqual({
      tone: 'warning',
      title: 'Preset applied with warnings.',
      details: [
        'Loaded settings from favorite-preset.json.',
        'Ignored 1 ability requirements with unsupported turns, slot tokens, or character count.',
      ],
    });
  });

  it('warns when an imported favorite-only preset was saved with a different favorite count', async () => {
    const { page, userState } = await createPage();
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: true,
      favoritesOnly: true,
      favoriteCount: 2,
      manualSlots: createManualSlots(),
      lockedCharacterIds: [],
      lockedCharacters: [],
      selectedLeaderIds: [],
      captainLeaderId: null,
      friendCaptainLeaderId: null,
      exportedAt: '2026-05-20T04:10:10.459Z',
    });

    await page.ngOnInit();
    userState.favoriteCharacterIds.set([101, 102, 103, 104]);
    await page['importSelectionPreset'](
      new File([JSON.stringify(payload)], 'favorite-count-preset.json', {
        type: 'application/json',
      }),
    );

    expect(page.presetImportFeedback()).toEqual({
      tone: 'warning',
      title: 'Preset applied with warnings.',
      details: [
        'Loaded settings from favorite-count-preset.json.',
        'Preset was saved with 2 favorite characters, but this device currently has 4. Favorites were not imported; favorite-only auto-fill uses the current local favorites.',
      ],
    });
  });

  it('imports v31 embedded generated team into AutoTeamBuilder slots and restores settings', async () => {
    const { page } = await createPage();
    const exportedAt = '2026-05-05T20:14:45.183Z';
    const result = createAutoBuildResult();
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots(),
      lockedCharacterIds: [],
      lockedCharacters: [],
      selectedLeaderIds: [],
      captainLeaderId: null,
      friendCaptainLeaderId: null,
      generatedTeamExport: buildAutoTeamExportPayload(result, [], 101, 102, exportedAt),
      savedTeamImport: {
        schemaVersion: 1,
        source: 'saved-teams',
        exportedAt,
        teams: [
          {
            id: 'auto-team-builder-2026-05-05T20-14-45-183Z',
            name: 'Imported Auto Team',
            notes: 'Bring these slots back.',
            shipId: 9001,
            slots: [101, 102, 103, 104, 105, 106],
            createdAt: exportedAt,
            updatedAt: exportedAt,
          },
        ],
      },
      exportedAt,
    });

    await page.ngOnInit();
    page.selectedTypes.set(['PSY']);
    page.manualSlots.set(createManualSlots({ captain: [201] }));
    await page['importSelectionPreset'](
      new File([JSON.stringify(payload)], 'team-preset.json', { type: 'application/json' }),
    );

    expect(page.selectedTypes()).toEqual(['DEX']);
    expect(page.selectedClasses()).toEqual(['Fighter']);
    expect(page.requireAllSelectedTypesInTeam()).toBe(false);
    expect(page.derivedRequireAllSelectedTypesInTeam()).toBe(true);
    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101],
        friendCaptain: [102],
        sub1: [103],
        sub2: [104],
        sub3: [105],
        sub4: [106],
      }),
    );
    expect(page.selectedManualShipId()).toBe(9001);
    expect(page.teamName()).toBe('Imported Auto Team');
    expect(page.notes()).toBe('Bring these slots back.');
    expect(page.presetImportFeedback()).toEqual({
      tone: 'success',
      title: 'Preset applied.',
      details: ['Loaded settings from team-preset.json.'],
    });
  });

  it('applies best-effort sanitization warnings when the imported preset contains invalid values', async () => {
    const { page } = await createPage();
    const payload = buildAutoTeamSelectionExportPayload({
      selectedTypes: ['DEX'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_slot_barrier',
          minTurns: 2,
          slotTokens: ['DEX'],
          requiredCharacterCount: 1,
        },
      ],
      enemyMechanics: [],
      requireAllSelectedTypesInTeam: false,
      requireAllSelectedClassesPerCharacter: false,
      requireAllSlotsInLeaderSuperEffectScope: false,
      requireUniqueBaseCharacterNames: false,
      favoritesOnly: false,
      favoriteCount: 0,
      manualSlots: createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
      lockedCharacterIds: [101],
      lockedCharacters: [createCharacterRecord(101)],
      selectedLeaderIds: [101],
      captainLeaderId: 101,
      friendCaptainLeaderId: 101,
      exportedAt: '2026-03-25T10:00:00.000Z',
    });

    payload.filters.selectedTypes.push('RAINBOW' as never);
    payload.filters.selectedClasses.push('Shooter');
    payload.filters.requiredAbilities.push({
      abilityKey: 'unknown_ability',
      minTurns: 4,
      slotTokens: [],
      requiredCharacterCount: 2,
    });
    payload.filters.requiredAbilities[0]!.slotTokens.push('PSY');
    payload.manualSelection.lockedCharacterIds.push(999);
    payload.manualSelection.selectedLeaderIds.push(999);
    payload.manualSelection.captainLeaderId = 999;

    await page.ngOnInit();
    await page['importSelectionPreset'](
      new File([JSON.stringify(payload)], 'mixed-preset.json', { type: 'application/json' }),
    );

    expect(page.selectedTypes()).toEqual(['DEX']);
    expect(page.selectedClasses()).toEqual(['Fighter']);
    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_slot_barrier',
        minTurns: 2,
        slotTokens: ['DEX'],
        requiredCharacterCount: 1,
      },
    ]);
    expect(page.lockedCharacterIds()).toEqual([101]);
    expect(page.selectedLeaderIds()).toEqual([101]);
    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101],
        friendCaptain: [101],
      }),
    );
    expect(page.effectiveCaptainLeaderId()).toBe(101);
    expect(page.presetImportFeedback()).toEqual({
      tone: 'warning',
      title: 'Preset applied with warnings.',
      details: [
        'Loaded settings from mixed-preset.json.',
        'Ignored 1 unavailable imported types from the preset.',
        'Ignored 1 unavailable imported classes from the preset.',
        'Ignored 1 unsupported ability requirements from the preset.',
        'Ignored 1 ability requirements with unsupported turns, slot tokens, or character count.',
      ],
    });
  });

  it('rejects a preset with the wrong schema and keeps the current state intact', async () => {
    const { page } = await createPage();

    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.selectedClasses.set(['Fighter']);

    await page['importSelectionPreset'](
      new File(
        [
          JSON.stringify({
            schemaVersion: 3,
            source: 'auto-team-builder',
            exportType: 'preset',
            filters: {},
            manualSelection: {},
          }),
        ],
        'invalid-preset.json',
        { type: 'application/json' },
      ),
    );

    expect(page.selectedTypes()).toEqual(['DEX']);
    expect(page.selectedClasses()).toEqual(['Fighter']);
    expect(page.presetImportFeedback()).toEqual({
      tone: 'error',
      title: 'Preset import failed.',
      /*
       * 869f135ra. The three sentences every failure now owes the reader - what
       * happened, whether their data is safe, and the one thing to try - with the
       * screen's own diagnostic between the first and the second, so the message
       * still ends on the thing to do.
       */
      details: [
        'what.invalidFile',
        'The selected preset does not match the current export schema.',
        'safety.safe',
        'action.invalidFile',
      ],
    });
  });
});

describe('AutoTeamBuilder saved team preset handoff', () => {
  it('applies a saved team preset from the route, prefers it over enemyId, and clears the transient query param', async () => {
    const { page, router } = await createPage({ routeTeamId: 'team-1', routeEnemyId: 'enemy-1' });

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.currentTeamId.set('saved-team-before-route');

    await page.ionViewWillEnter();

    // 869exmkbe: a saved team carries no filter, so it lands on the neutral ones - every type and
    // class - with Build ready, instead of on a grey Build with nothing selected.
    expect(page.selectedTypes()).toEqual(['DEX', 'STR', 'QCK', 'PSY', 'INT']);
    expect(page.selectedClasses()).toEqual(['Fighter', 'Slasher']);
    expect(page.buildDisabled()).toBe(false);
    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101],
        friendCaptain: [102],
        sub1: [103],
        sub2: [],
        sub3: [105],
        sub4: [106],
      }),
    );
    expect(page.selectedManualShipId()).toBe(9001);
    expect(page.loadedEnemyPresetName()).toBeNull();
    expect(page.result()).toBeNull();
    expect(page.currentTeamId()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.any(Object),
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });

  it('falls back to the enemy preset flow when the route team id is unknown', async () => {
    const { page, router } = await createPage({
      routeTeamId: 'missing-team',
      routeEnemyId: 'enemy-1',
    });

    await page.ngOnInit();
    await page.ionViewWillEnter();

    expect(page.selectedTypes()).toEqual(['DEX', 'PSY']);
    expect(page.selectedClasses()).toEqual(['Fighter']);
    expect(page.loadedEnemyPresetName()).toBe('Forest Boss');
    expect(router.navigate).toHaveBeenNthCalledWith(1, [], {
      relativeTo: expect.any(Object),
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
    expect(router.navigate).toHaveBeenNthCalledWith(2, [], {
      relativeTo: expect.any(Object),
      queryParams: { enemyId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });

  it('ignores missing saved team characters and ship ids during route handoff', async () => {
    const { page, router } = await createPage({ routeTeamId: 'team-with-missing-data' });

    await page.ngOnInit();
    await page.ionViewWillEnter();

    expect(page.manualSlots()).toEqual(
      createManualSlots({
        captain: [101],
        friendCaptain: [],
        sub1: [],
        sub2: [104],
        sub3: [],
        sub4: [],
      }),
    );
    expect(page.selectedManualShipId()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.any(Object),
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });
});

describe('AutoTeamBuilder enemy preset handoff', () => {
  it('applies a saved enemy preset from the route and clears the transient query param', async () => {
    const { page, router } = await createPage({ routeEnemyId: 'enemy-1' });

    await page.ngOnInit();
    page.result.set(createAutoBuildResult());
    page.currentTeamId.set('saved-team-before-enemy');

    await page.ionViewWillEnter();

    expect(page.selectedTypes()).toEqual(['DEX', 'PSY']);
    expect(page.selectedClasses()).toEqual(['Fighter']);
    /*
     * 869f1935z. This asserted `[]` and was pinning a defect: the preset applier cleared the
     * mechanic drafts, so the barrier mechanic this fixture enemy carries arrived as an anonymous
     * ability requirement with nothing saying which mechanic produced it - and an UNMAPPED
     * mechanic would have vanished outright. The required abilities below are unchanged, which is
     * the point: only the mechanic's identity was being lost, never the constraint.
     */
    expect(page.pageEnemyMechanics()).toEqual([
      {
        mechanicKey: 'enemy_barrier',
        category: 'enemyDefense',
        minTurns: 3,
        triggerTags: [],
        responseTags: [],
        conditionTags: [],
        derivedAbilityKey: 'remove_enemy_barrier',
      },
    ]);
    // 869f6td1y. The enemy's own ability first, then the barrier's - the order Saved Enemies uses.
    expect(page.pageRequiredAbilities()).toEqual([
      {
        abilityKey: 'remove_bind',
        minTurns: 5,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
      {
        abilityKey: 'remove_enemy_barrier',
        minTurns: 3,
        slotTokens: [],
        requiredCharacterCount: 1,
      },
    ]);
    expect(page.requireAllSelectedTypesInTeam()).toBe(false);
    expect(page.derivedRequireAllSelectedTypesInTeam()).toBe(true);
    expect(page.requireAllSelectedClassesPerCharacter()).toBe(false);
    expect(page.requireBothLeadersFullCaptainAbilityCoverage()).toBe(true);
    expect(page.requireSuperSpecialCriteriaCoverage()).toBe(true);
    expect(page.requireSuperTandemCriteriaCoverage()).toBe(true);
    expect(page.loadedEnemyPresetName()).toBe('Forest Boss');
    expect(page.result()).toBeNull();
    expect(page.currentTeamId()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.any(Object),
      queryParams: { enemyId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });

  it('ignores an unknown enemy preset id without crashing and keeps default state', async () => {
    const { page, router } = await createPage({ routeEnemyId: 'missing-enemy' });

    await page.ngOnInit();
    await page.ionViewWillEnter();

    expect(page.selectedTypes()).toEqual([...page.availableTypes]);
    expect(page.selectedClasses()).toEqual([...page.availableClasses()]);
    expect(page.loadedEnemyPresetName()).toBeNull();
    expect(router.navigate).toHaveBeenCalledOnce();
  });

  it('uses the prefilled enemy requirements when building after route handoff', async () => {
    const { page, autoTeamBuilder } = await createPage({ routeEnemyId: 'enemy-1' });

    await page.ngOnInit();
    await page.ionViewWillEnter();
    await page.buildTeam();

    expect(autoTeamBuilder.buildTeam).toHaveBeenCalledWith(
      ['Fighter'],
      ['DEX', 'PSY'],
      expect.objectContaining({
        /*
         * 869f1935z. Was `[]`, pinning the same defect as the test above: the mechanic reached the
         * engine only as an anonymous requirement. The `requiredAbilities` below are byte-identical
         * either way, so the search this produces is unchanged - what the engine now also receives
         * is WHICH mechanic asked for it, which is what the checklist reports against.
         */
        enemyMechanics: [
          {
            mechanicKey: 'enemy_barrier',
            category: 'enemyDefense',
            minTurns: 3,
            triggerTags: [],
            responseTags: [],
            conditionTags: [],
            derivedAbilityKey: 'remove_enemy_barrier',
          },
        ],
        // 869f6td1y. The enemy's own ability first, as in the test above.
        requiredAbilities: [
          {
            abilityKey: 'remove_bind',
            minTurns: 5,
            slotTokens: [],
            requiredCharacterCount: 1,
          },
          {
            abilityKey: 'remove_enemy_barrier',
            minTurns: 3,
            slotTokens: [],
            requiredCharacterCount: 1,
          },
        ],
        requireAllSelectedTypesInTeam: true,
        requireAllSelectedClassesPerCharacter: false,
        requireAllSelectedClassesInTeam: false,
        requireBothLeadersFullCaptainAbilityCoverage: true,
        strictSuperSpecialCriteriaCoverage: true,
        strictSuperTandemCriteriaCoverage: true,
      }),
      expect.objectContaining({
        onProgress: expect.any(Function),
        signal: expect.any(AbortSignal),
      }),
    );
  });
});

function flushAsyncCompareWork(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

function createDeferred<T>(): {
  promise: Promise<T>;
  resolve(value: T): void;
  reject(error: unknown): void;
} {
  let resolvePromise: (value: T) => void = () => {};
  let rejectPromise: (error: unknown) => void = () => {};
  const promise = new Promise<T>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  return {
    promise,
    resolve: resolvePromise,
    reject: rejectPromise,
  };
}

function writeCompareSessionState(state: unknown): void {
  ensureSessionStorage();
  globalThis.sessionStorage.setItem('autoTeamBuilder.compareState.v1', JSON.stringify(state));
}

function readCompareSessionState(): unknown {
  ensureSessionStorage();

  return JSON.parse(globalThis.sessionStorage.getItem('autoTeamBuilder.compareState.v1') ?? '{}');
}

function ensureSessionStorage(): void {
  try {
    if (globalThis.sessionStorage) {
      return;
    }
  } catch {
    // Fall through to installing the test shim.
  }

  const store = new Map<string, string>();

  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => [...store.keys()][index] ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value),
    } satisfies Storage,
  });
}

function createBuilderAbility(
  key: string,
): CharacterDetailRecord['detail']['builderAbilities'][number] {
  return {
    key,
    label: key
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' '),
    minTurns: null,
    isCompleteRemoval: false,
    slotTokens: [],
    source: 'specialText',
  };
}

function createCharacterRecord(
  id: number,
  name = `Character ${id}`,
  builderAbilities: CharacterDetailRecord['detail']['builderAbilities'] = [],
): CharacterDetailRecord {
  return {
    id,
    name,
    isIncomplete: false,
    type: id % 2 === 0 ? 'DEX' : 'PSY',
    classes: ['Fighter', 'Slasher'],
    primaryClass: 'Fighter',
    secondaryClass: 'Slasher',
    stars: 6,
    cost: 55,
    combo: 4,
    captainHpBoost: 1.3,
    captainAtkBoost: 5,
    captainAverageBoost: 3.15,
    stats: {
      min: { hp: 1000, atk: 500, rcv: 100 },
      max: { hp: 4200, atk: 1800, rcv: 320 },
      growth: 2.4,
    },
    regionArtwork: {
      exactLocal: true,
      thumbnailGlobal: true,
      thumbnailJapan: false,
    },
    regionRelease: { availableOnGlobal: null },
    assets: {
      exactLocal: `assets/characters/${id}.png`,
      thumbnailGlobal: `assets/characters/${id}-thumb.png`,
      thumbnailJapan: null,
    },
    imageUrl: `assets/characters/${id}-thumb.png`,
    detailImageUrl: `assets/characters/${id}.png`,
    detail: {
      characterId: id,
      captainAbility: `${name} captain ability`,
      captainAbilityVariants: [
        {
          key: 'base',
          label: 'Base Captain Ability',
          text: `${name} captain ability`,
        },
      ],
      captainNotes: null,
      specialName: `${name} special`,
      specialText: `${name} special text`,
      specialNotes: null,
      superSpecialText: null,
      superSpecialCriteriaText: null,
      superSpecialNotes: null,
      superSpecialCriteria: null,
      partyConflictKeys: [],
      characterTags: [],
      builderAbilities,
      sailorAbilities: [`${name} sailor`],
      sailorNotes: null,
      potentialAbilities: [{ Name: `${name} potential`, description: [`${name} potential text`] }],
      supportData: [],
      swapData: null,
      vsSpecial: null,
      superType: null,
      superClass: null,
      rumbleData: null,
    },
  };
}

function createBranchCaptainRecord(
  id: number,
  name: string,
  vsCaptain: boolean,
): CharacterDetailRecord {
  const character1Text = vsCaptain
    ? 'Boosts ATK of [INT], Slasher and Free Spirit characters by 5.5x and boosts HP of [INT], Slasher and Free Spirit characters by 1.35x. Reduces VS Gauge of all characters by 6.'
    : 'Boosts ATK of [QCK], Fighter and Powerhouse characters by 5x and boosts HP of [QCK], Fighter and Powerhouse characters by 1.35x.';
  const character2Text = vsCaptain
    ? 'Boosts ATK of [STR], Driven and Cerebral characters by 5.5x and boosts HP of [STR], Driven and Cerebral characters by 1.35x. Reduces VS Gauge of all characters by 6.'
    : 'Boosts ATK of [DEX], Fighter and Powerhouse characters by 5x and boosts HP of [DEX], Fighter and Powerhouse characters by 1.35x.';
  const character = createCharacterRecord(id, name);

  character.detail.captainAbility = character1Text;
  character.detail.captainAbilityVariants = [
    {
      key: 'character1',
      label: 'Captain Ability (Character 1)',
      text: character1Text,
    },
    {
      key: 'character2',
      label: 'Captain Ability (Character 2)',
      text: character2Text,
    },
  ];

  return character;
}

function filterCharactersForManualQuery(
  records: CharacterDetailRecord[],
  query: {
    searchTerm: string;
    selectedTypes: string[];
    selectedTypesMatchMode?: 'all' | 'any';
    selectedClasses: string[];
    selectedClassesMatchMode?: 'all' | 'any';
    sortMode?: 'catalog' | 'newest' | 'powerFirst';
    limit?: number;
    offset?: number;
  },
): CharacterDetailRecord[] {
  const normalizedSearchTerm = query.searchTerm.trim().toLowerCase();
  const normalizedTypes = query.selectedTypes.map((type) => type.trim()).filter(Boolean);
  const normalizedClasses = query.selectedClasses
    .map((characterClass) => characterClass.trim())
    .filter(Boolean);

  const filteredRecords = records.filter((record) => {
    const matchesSearchTerm =
      !normalizedSearchTerm || record.name.toLowerCase().includes(normalizedSearchTerm);
    const recordTypes = record.type
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const typeMatches =
      !normalizedTypes.length ||
      (query.selectedTypesMatchMode === 'all'
        ? normalizedTypes.every((type) => recordTypes.includes(type))
        : normalizedTypes.some((type) => recordTypes.includes(type)));
    const classMatches =
      !normalizedClasses.length ||
      (query.selectedClassesMatchMode === 'all'
        ? normalizedClasses.every((characterClass) => record.classes.includes(characterClass))
        : normalizedClasses.some((characterClass) => record.classes.includes(characterClass)));

    return matchesSearchTerm && typeMatches && classMatches;
  });

  const sortedRecords =
    query.sortMode === 'newest'
      ? [...filteredRecords].sort((left, right) => right.id - left.id)
      : query.sortMode === 'powerFirst'
        ? [...filteredRecords].sort((left, right) => right.id - left.id)
        : filteredRecords;
  const offset = query.offset ?? 0;
  const limit = query.limit ?? filteredRecords.length;

  return sortedRecords.slice(offset, offset + limit);
}

/** A requirement source whose only contributed character tag is Straw Hat Pirates. */
/** Last `searchDetailedCharacters` query, so a test can read the gate it carried. */
function lastDetailedSearchQuery(repository: {
  searchDetailedCharacters: ReturnType<typeof vi.fn>;
}): { allowedCharacterIds?: number[]; offset?: number } | undefined {
  const calls = repository.searchDetailedCharacters.mock.calls;

  return calls[calls.length - 1]?.[0];
}

function createRequirementSourceCharacter(): CharacterDetailRecord {
  const source = createCharacterRecord(991, 'Requirement Source');

  source.detail.superSpecialCriteria = {
    rawText: 'Any 1 of [Straw Hat Pirates]',
    requiresCaptain: false,
    hasNonRosterBranches: false,
    parserStatus: 'roster_only',
    rosterBranches: [
      {
        branchType: 'character_count_any',
        requiredCount: 1,
        matchMode: 'any_candidate',
        options: [{ label: '[Straw Hat Pirates]', acceptedKeys: ['straw hat pirates'] }],
      },
    ],
  };

  return source;
}

function createManualSlots(
  overrides: Partial<Record<AutoBuildManualSlotSelection['role'], number[]>> = {},
  requiredOverrides: Partial<Record<AutoBuildManualSlotSelection['role'], number | null>> = {},
): AutoBuildManualSlotSelection[] {
  return createEmptyAutoBuildManualSlots().map((slot) => ({
    role: slot.role,
    characterIds: [...(overrides[slot.role] ?? [])],
    requiredCharacterId: requiredOverrides[slot.role] ?? null,
  }));
}

function createLeaderProgressSnapshot(input: {
  captainId: number;
  captainName: string;
  friendCaptainId: number;
  friendCaptainName: string;
}): AutoBuildProgressSnapshot {
  return {
    stage: 'exactAttempt',
    candidateCount: 1236,
    completedAttempts: 0,
    totalAttempts: 1,
    attemptCountFinal: true,
    elapsedMs: 35_000,
    estimatedRemainingMs: null,
    averageFallbackAttemptMs: null,
    completedFallbackAttempts: 0,
    currentCaptainId: input.captainId,
    currentCaptainName: input.captainName,
    currentFriendCaptainId: input.friendCaptainId,
    currentFriendCaptainName: input.friendCaptainName,
    currentDroppedTypes: [],
    currentDroppedClasses: [],
    currentAllowedLeadersWithSuperEffects: false,
    currentIgnoredLeaderSuperSpecialCriteria: false,
    messageKey: 'progress.exactAttempt',
    messageParams: {
      current: 1,
      total: 1,
    },
  };
}

function createAutoBuildResult(
  slots: AutoBuildResult['slots'] = [
    { role: 'captain', character: createCharacterRecord(101), reasonChips: ['Captain slot'] },
    {
      role: 'friendCaptain',
      character: createCharacterRecord(102),
      reasonChips: ['Friend captain slot'],
    },
    { role: 'sub', character: createCharacterRecord(103), reasonChips: ['Burst'] },
    { role: 'sub', character: createCharacterRecord(104), reasonChips: ['Utility'] },
    { role: 'sub', character: createCharacterRecord(105), reasonChips: ['Consistency'] },
    { role: 'sub', character: createCharacterRecord(106), reasonChips: ['Damage'] },
  ],
): AutoBuildResult {
  const input: AutoBuildResult['input'] = {
    types: ['DEX', 'PSY'],
    boostedCharacterIds: [],
    selectedClasses: ['Fighter', 'Slasher'],
    selectedCharacterTags: [],
    selectedCharacterNames: [],
    requiredAbilities: [],
    requiredCharacterGroups: [],
    enemyMechanics: [],
    requireAllSelectedTypesInTeam: false,
    requireAllSelectedClassesPerCharacter: false,
    requireAllSelectedCharacterTagsInTeam: false,
    requireAllSelectedCharacterNamesInTeam: false,
    requireAllSlotsInLeaderSuperEffectScope: false,
    requireFullCaptainAbilityCoverage: false,
    requireBothLeadersFullCaptainAbilityCoverage: false,
    minimumLeaderSuperEffectMatchingSlots: null,
    requireLeaderSuperSpecialCriteria: false,
    strictSuperSpecialCriteriaCoverage: false,
    requireSuperTandemCriteria: false,
    strictSuperTandemCriteriaCoverage: false,
    requireUniqueBaseCharacterNames: false,
    favoritesOnly: false,
    allowAnyFriendCaptainAutoFill: false,
    favoriteShipsOnly: false,
    favoriteShipIds: [],
    leaderBoostFilters: ['HP', 'ATK'],
    leaderBoostRanges: createEmptyAutoBuildLeaderBoostRanges(),
    costRange: createEmptyAutoBuildCostRange(),
    leaderCostRange: createEmptyAutoBuildCostRange(),
    subCostRange: createEmptyAutoBuildCostRange(),
    maxTotalCost: null,
    manualSlots: createManualSlots({
      captain: [101],
      friendCaptain: [102],
      sub1: [103],
      sub2: [104],
      sub3: [105],
      sub4: [106],
    }),
    lockedCharacterIds: [],
    excludedCharacterIds: [],
    captainCharacterId: 101,
    friendCaptainCharacterId: 102,
    manualShipId: null,
    requireManualShip: false,
    excludedShipIds: [],
    candidateLimit: null,
  };

  return {
    input,
    requestedInput: {
      ...input,
      types: [...input.types],
      selectedClasses: [...input.selectedClasses],
      requiredAbilities: input.requiredAbilities.map((requirement) => ({
        ...requirement,
        slotTokens: [...requirement.slotTokens],
      })),
      requiredCharacterGroups: [],
      enemyMechanics: input.enemyMechanics.map((mechanic) => ({
        ...mechanic,
        triggerTags: [...mechanic.triggerTags],
        responseTags: [...mechanic.responseTags],
        conditionTags: [...mechanic.conditionTags],
      })),
      favoriteShipIds: [...input.favoriteShipIds],
      leaderBoostFilters: [...input.leaderBoostFilters],
      leaderBoostRanges: {
        HP: { ...input.leaderBoostRanges.HP },
        ATK: { ...input.leaderBoostRanges.ATK },
      },
      costRange: { ...input.costRange },
      leaderCostRange: { ...input.leaderCostRange },
      subCostRange: { ...input.subCostRange },
      maxTotalCost: input.maxTotalCost,
      manualSlots: input.manualSlots.map((slot) => ({
        role: slot.role,
        characterIds: [...slot.characterIds],
      })),
      lockedCharacterIds: [...input.lockedCharacterIds],
      excludedCharacterIds: [...input.excludedCharacterIds],
      excludedShipIds: [...input.excludedShipIds],
    },
    relaxation: {
      usedFallback: false,
      droppedTypes: [],
      droppedClasses: [],
      droppedCharacterTags: [],
      droppedCharacterNames: [],
      minimumLeaderSuperEffectMatchingSlots: null,
      allowedLeadersWithSuperEffects: false,
      ignoredLeaderSuperEffectScope: false,
      ignoredLeaderSuperSpecialCriteria: false,
      ignoredSuperTandemCriteria: false,
    },
    shipSelection: null,
    candidateCount: 32,
    friendCaptainAlternatives: [],
    coverage: {
      leaderCriteria: {
        source: 'captainAbility',
        coverageMode: 'simpleBoostScope',
        captainLeaderId: 101,
        friendCaptainLeaderId: 102,
        leaderIds: [101, 102],
        leaderNames: ['Character 101', 'Character 102'],
        leaderBranchSelections: [],
        dualLeaderMode: 'intersection',
        derivedAllowedClasses: ['Fighter', 'Slasher'],
        derivedAllowedTypes: ['DEX', 'PSY'],
        derivedAllowedCharacterTags: [],
        dominantTypeRequirements: [],
        hasCostRestriction: false,
        maxAllowedCost: null,
        hasClassRestriction: true,
        hasTypeRestriction: true,
        hasCharacterTagRestriction: false,
        requiresDominantType: false,
        tagConditionSets: [],
        matchingSlots: 6,
        totalSlots: 6,
        allSlotsMatch: true,
        leaderTierCoverages: [],
        allLeaderTiersCovered: true,
      },
      abilityRequirements: {
        requested: [],
        matched: [],
        missing: [],
        matchesAll: true,
      },
      requiredCharacterGroups: {
        requested: [],
        matched: [],
        missing: [],
        matchesAll: true,
      },
      burst: ['ATK boost'],
      consistency: ['Matching orbs'],
      utility: ['Bind clear'],
      coveredSelectedClasses: ['Fighter', 'Slasher'],
      coveredSelectedTypes: ['DEX', 'PSY'],
      coveredSelectedCharacterTags: [],
      coveredSelectedCharacterNames: [],
      coversAllSelectedClasses: true,
      coversAllSelectedTypes: true,
      coversAllSelectedCharacterTags: true,
      coversAllSelectedCharacterNames: true,
      selectedClassMatches: 6,
      selectedTypeMatches: 6,
      selectedCharacterTagMatches: 0,
      selectedCharacterNameMatches: 0,
    },
    slots,
  };
}

async function createPage(
  options: { routeEnemyId?: string | null; routeTeamId?: string | null } = {},
): Promise<{
  page: AutoTeamBuilderPage;
  repository: {
    getDatasetManifest: ReturnType<typeof vi.fn>;
    getAutoBuilderAbilityCatalog: ReturnType<typeof vi.fn>;
    getAutoBuilderCandidates: ReturnType<typeof vi.fn>;
    getObtainableCharacterIds: ReturnType<typeof vi.fn>;
    getAvailableCharacterTags: ReturnType<typeof vi.fn>;
    getShips: ReturnType<typeof vi.fn>;
    getCharacterById: ReturnType<typeof vi.fn>;
    getCharactersByIds: ReturnType<typeof vi.fn>;
    getDetailedCharactersByIds: ReturnType<typeof vi.fn>;
    getSpecialCooldownsByIds: ReturnType<typeof vi.fn>;
    searchDetailedCharacters: ReturnType<typeof vi.fn>;
    searchCharacters: ReturnType<typeof vi.fn>;
  };
  autoTeamBuilder: {
    buildTeam: ReturnType<typeof vi.fn>;
    resolveCaptainCoveredCandidateRecords: ReturnType<typeof vi.fn>;
  };
  preferences: {
    store: Map<string, string>;
    get: ReturnType<typeof vi.fn>;
    set: ReturnType<typeof vi.fn>;
  };
  router: { navigate: ReturnType<typeof vi.fn> };
  route: { snapshot: { queryParamMap: { get: ReturnType<typeof vi.fn> } } };
  userState: {
    /* 869f1q90b. The reader's boosted-unit list, read when a build is assembled. */
    boostedCharacterIds: {
      (): number[];
      set(value: number[]): void;
    };
    toggleBoostedCharacter: ReturnType<typeof vi.fn>;
    clearBoostedCharacterIds: ReturnType<typeof vi.fn>;
    readyBoostedCharacterIds: ReturnType<typeof vi.fn>;
    favoriteCharacterIds: {
      (): number[];
      set(value: number[]): void;
    };
    favoriteShipIds: {
      (): number[];
      set(value: number[]): void;
    };
    savedTeams: {
      (): Array<Record<string, unknown>>;
      set(value: Array<Record<string, unknown>>): void;
    };
    savedEnemies: {
      (): Array<Record<string, unknown>>;
      set(value: Array<Record<string, unknown>>): void;
    };
    getSavedTeamById: ReturnType<typeof vi.fn>;
    getSavedEnemyById: ReturnType<typeof vi.fn>;
    ready: ReturnType<typeof vi.fn>;
    autoTeamBuilderWorkerPreference: {
      (): { mode: 'auto' | 'manual'; manualCount: number };
      set(value: { mode: 'auto' | 'manual'; manualCount: number }): void;
    };
    resolveAutoTeamBuilderWorkerCount: ReturnType<typeof vi.fn>;
    resolveAutoTeamBuilderWorkerPreference: ReturnType<typeof vi.fn>;
    setAutoTeamBuilderWorkerPreference: ReturnType<typeof vi.fn>;
    builderIntroDismissed: {
      (): { autoTeamBuilder: boolean; manualTeamBuilder: boolean };
      set(value: { autoTeamBuilder: boolean; manualTeamBuilder: boolean }): void;
    };
    readyBuilderIntroDismissed: ReturnType<typeof vi.fn>;
    setBuilderIntroDismissed: ReturnType<typeof vi.fn>;
    saveCharacterBox: ReturnType<typeof vi.fn>;
    saveTeam: ReturnType<typeof vi.fn>;
    toggleFavorite: ReturnType<typeof vi.fn>;
    toggleShipFavorite: ReturnType<typeof vi.fn>;
  };
  alertController: { create: ReturnType<typeof vi.fn> };
  characterOverrides: {
    overridesByCharacterId: {
      (): Map<number, unknown>;
      set(value: Map<number, unknown>): void;
    };
  };
}> {
  const { AutoTeamBuilderPage } = await import('./auto-team-builder.page');
  const repository = {
    getDatasetManifest: vi.fn().mockResolvedValue(createManifest()),
    getAutoBuilderAbilityCatalog: vi.fn().mockResolvedValue({
      generatedAt: '2026-03-25T10:00:00.000Z',
      sourceVersion: 'test',
      abilityCount: 4,
      abilities: [
        {
          key: 'extra_drop_any',
          label: 'Any Extra Drop',
          supportsTurns: false,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['captainAbility'],
          matchCount: 26,
          sampleCharacterIds: [1390],
          sampleTexts: ['Guarantees duplicating a drop upon completion of the island.'],
        },
        {
          key: 'extra_drop_guaranteed',
          label: 'Guaranteed Extra Drop',
          supportsTurns: false,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['captainAbility'],
          matchCount: 6,
          sampleCharacterIds: [1390],
          sampleTexts: ['Guarantees duplicating a drop upon completion of the island.'],
        },
        {
          key: 'remove_bind',
          label: 'Bind',
          category: 'special',
          groupLabel: 'Reduce Status Effect Duration',
          groupOrder: 6,
          effectOrder: 1,
          supportsTurns: false,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['specialText'],
          matchCount: 10,
          matchingCharacterIds: [101, 102],
          sampleCharacterIds: [101],
          sampleTexts: ['Reduces Bind duration by 5 turns'],
        },
        {
          key: 'remove_atk_down',
          label: 'ATK Down',
          category: 'special',
          groupLabel: 'Reduce Status Effect Duration',
          groupOrder: 6,
          effectOrder: 2,
          supportsTurns: true,
          supportsSlotTokens: false,
          availableSlotTokens: [],
          availableSources: ['specialText'],
          matchCount: 10,
          matchingCharacterIds: [101, 102],
          turnMatchingCharacterIds: [
            { minTurns: 5, characterIds: [101] },
            { minTurns: 7, characterIds: [102] },
          ],
          sampleCharacterIds: [101],
          sampleTexts: ['Reduces ATK Down duration by 5 turns'],
        },
        {
          key: 'remove_slot_barrier',
          label: 'Remove Slot Barrier',
          category: 'legacy',
          supportsTurns: true,
          supportsSlotTokens: true,
          availableSlotTokens: ['DEX', 'STR'],
          availableSources: ['specialText'],
          matchCount: 6,
          sampleCharacterIds: [102],
          sampleTexts: ['Removes [DEX] Slot Barrier completely'],
        },
      ],
    }),
    getAutoBuilderCandidates: vi.fn().mockResolvedValue([]),
    getObtainableCharacterIds: vi.fn().mockResolvedValue([]),
    getAvailableCharacterTags: vi
      .fn()
      .mockResolvedValue(['Straw Hat Pirates', 'Minks', 'Worst Generation']),
    getShips: vi.fn().mockResolvedValue([createShipRecord(9001), createShipRecord(9002)]),
    getCharacterById: vi.fn().mockImplementation(async (characterId: number) =>
      characterId > 0 && characterId < 900 ? createCharacterRecord(characterId) : null,
    ),
    getCharactersByIds: vi
      .fn()
      .mockImplementation(async (characterIds: number[]) =>
        characterIds
          .filter((characterId) => characterId > 0 && characterId < 900)
          .map((characterId) => createCharacterRecord(characterId)),
      ),
    getDetailedCharactersByIds: vi
      .fn()
      .mockImplementation(async (characterIds: number[]) =>
        characterIds
          .filter((characterId) => characterId > 0 && characterId < 900)
          .map((characterId) => createCharacterRecord(characterId)),
      ),
    getSpecialCooldownsByIds: vi
      .fn()
      .mockImplementation(async (characterIds: number[]) =>
        characterIds.map((characterId) => ({
          characterId,
          baseTurns: 20 + (characterId % 5),
          maxLevelTurns: 12 + (characterId % 5),
        })),
      ),
    searchDetailedCharacters: vi.fn().mockResolvedValue([]),
    searchCharacters: vi.fn().mockResolvedValue([]),
  };
  const autoTeamBuilder = {
    buildTeam: vi.fn().mockResolvedValue(null),
    resolveCaptainCoveredCandidateRecords: vi
      .fn()
      .mockImplementation((records: CharacterDetailRecord[]) => records),
  };
  const savedTeams = signal([
    createSavedTeam('team-1', {
      shipId: 9001,
      slots: [101, 102, 103, null, 105, 106],
    }),
    createSavedTeam('team-with-missing-data', {
      shipId: 9999,
      slots: [101, 999, null, 104, null, null],
    }),
  ]);
  const savedEnemies = signal([
    {
      id: 'enemy-1',
      name: 'Forest Boss',
      notes: 'Needs bind removal',
      imageDataUrl: null,
      selectedTypes: ['DEX', 'PSY'],
      selectedClasses: ['Fighter'],
      requiredAbilities: [
        {
          abilityKey: 'remove_enemy_barrier',
          minTurns: 3,
          slotTokens: [],
          requiredCharacterCount: 1,
        },
        {
          abilityKey: 'remove_bind',
          minTurns: 5,
          slotTokens: [],
          requiredCharacterCount: 1,
        },
      ],
      enemyMechanics: [
        {
          mechanicKey: 'enemy_barrier',
          category: 'enemyDefense',
          minTurns: 3,
          triggerTags: [],
          responseTags: [],
          conditionTags: [],
          derivedAbilityKey: 'remove_enemy_barrier',
        },
      ],
      requireAllSelectedTypesInTeam: true,
      requireAllSelectedClassesPerCharacter: false,
      createdAt: '2026-03-30T10:00:00.000Z',
      updatedAt: '2026-03-30T10:05:00.000Z',
    },
  ]);
  const autoTeamBuilderWorkerPreference = signal<{ mode: 'auto' | 'manual'; manualCount: number }>({
    mode: 'auto',
    manualCount: 7,
  });
  const resolveWorkerRuntime = () => ({
    ...autoTeamBuilderWorkerPreference(),
    detectedCoreCount: 12,
    effectiveCount:
      autoTeamBuilderWorkerPreference().mode === 'manual'
        ? autoTeamBuilderWorkerPreference().manualCount
        : 4,
    manualMaxCount: 7,
    manualMaxPercent: 58,
  });
  const builderIntroDismissed = signal({ autoTeamBuilder: false, manualTeamBuilder: false });
  const userState = {
    boostedCharacterIds: signal<number[]>([]),
    toggleBoostedCharacter: vi.fn().mockResolvedValue(undefined),
    clearBoostedCharacterIds: vi.fn().mockResolvedValue(undefined),
    readyBoostedCharacterIds: vi.fn().mockResolvedValue(undefined),
    favoriteCharacterIds: signal<number[]>([101, 102, 103]),
    favoriteShipIds: signal<number[]>([9001]),
    characterBoxes: signal([
      createCharacterBox('box-1', 'Story Box', [201, 202, 203]),
      createCharacterBox('box-empty', 'Empty Box', []),
    ]),
    savedTeams,
    savedEnemies,
    getSavedTeamById: vi.fn(
      (teamId: string) => savedTeams().find((team) => team.id === teamId) ?? null,
    ),
    getSavedEnemyById: vi.fn(
      (enemyId: string) => savedEnemies().find((enemy) => enemy.id === enemyId) ?? null,
    ),
    ready: vi.fn().mockResolvedValue(undefined),
    readyFavoriteCharacterIds: vi.fn().mockResolvedValue(undefined),
    readyFavoriteShipIds: vi.fn().mockResolvedValue(undefined),
    readyCharacterBoxes: vi.fn().mockResolvedValue(undefined),
    readyAutoTeamBuilderWorkerPreference: vi.fn().mockResolvedValue(undefined),
    readySavedTeams: vi.fn().mockResolvedValue(undefined),
    readySavedEnemies: vi.fn().mockResolvedValue(undefined),
    builderIntroDismissed,
    readyBuilderIntroDismissed: vi.fn().mockResolvedValue(undefined),
    setBuilderIntroDismissed: vi
      .fn()
      .mockImplementation(async (introPage: 'autoTeamBuilder' | 'manualTeamBuilder', dismissed: boolean) => {
        builderIntroDismissed.set({ ...builderIntroDismissed(), [introPage]: dismissed });
      }),
    autoTeamBuilderWorkerPreference,
    resolveAutoTeamBuilderWorkerCount: vi.fn().mockReturnValue(7),
    resolveAutoTeamBuilderWorkerPreference: vi.fn(resolveWorkerRuntime),
    setAutoTeamBuilderWorkerPreference: vi
      .fn()
      .mockImplementation(async (preference: { mode: 'auto' | 'manual'; manualCount: number }) => {
        autoTeamBuilderWorkerPreference.set(preference);
      }),
    saveCharacterBox: vi
      .fn()
      .mockImplementation(async (input: { name: string; characterIds: number[] }) => {
        const nextBox = createCharacterBox(
          `box-${userState.characterBoxes().length + 1}`,
          input.name,
          input.characterIds,
        );

        userState.characterBoxes.set([nextBox, ...userState.characterBoxes()]);

        return nextBox;
      }),
    saveTeam: vi.fn().mockResolvedValue({ id: 'saved-auto-team' }),
    toggleFavorite: vi.fn().mockResolvedValue(undefined),
    toggleShipFavorite: vi.fn().mockResolvedValue(undefined),
  };
  const i18n = createI18nStub('auto-team-builder');
  // Query params the page clears through router.navigate disappear, as they do in the app, so a
  // test reading a handoff after the page cleared it sees nothing.
  const queryParams = new Map<string, string>();

  if (options.routeTeamId) {
    queryParams.set('teamId', options.routeTeamId);
  }

  if (options.routeEnemyId) {
    queryParams.set('enemyId', options.routeEnemyId);
  }

  const route = {
    snapshot: {
      queryParamMap: {
        get: vi.fn((key: string) => queryParams.get(key) ?? null),
      },
    },
  };
  const router = {
    navigate: vi.fn(
      async (_commands: unknown[], extras?: { queryParams?: Record<string, string | null> }) => {
        for (const [key, value] of Object.entries(extras?.queryParams ?? {})) {
          if (value === null) {
            queryParams.delete(key);
          } else {
            queryParams.set(key, value);
          }
        }

        return true;
      },
    ),
  };
  const alertController = {
    create: vi.fn().mockResolvedValue({ present: vi.fn().mockResolvedValue(undefined) }),
  };
  const characterOverrides = {
    overridesByCharacterId: signal(new Map<number, unknown>()),
  };
  /*
   * 869f1k0zv. An in-memory Preferences stand-in, so the result snapshot can be driven without a
   * real store. `get` on an unwritten key returns `{ value: null }`, which is what the adapter does.
   */
  const preferencesStore = new Map<string, string>();
  const preferences = {
    store: preferencesStore,
    get: vi.fn().mockImplementation(async ({ key }: { key: string }) => ({
      value: preferencesStore.get(key) ?? null,
    })),
    set: vi.fn().mockImplementation(async ({ key, value }: { key: string; value: string }) => {
      preferencesStore.set(key, value);
    }),
  };

  return {
    page: new AutoTeamBuilderPage(
      repository as never,
      autoTeamBuilder as never,
      userState as never,
      i18n as never,
      route as never,
      router as never,
      alertController as never,
      characterOverrides as never,
      preferences as never,
    ),
    preferences,
    repository,
    autoTeamBuilder,
    router,
    route,
    userState,
    alertController,
    characterOverrides,
  };
}

function createManifest(): DatasetManifest {
  return {
    schemaVersion: 1,
    generatedAt: '2026-03-25T10:00:00.000Z',
    sourceVersion: 'test',
    characterCount: 10,
    detailCount: 10,
    shipCount: 1,
    rumbleCount: 0,
    availableTypes: ['DEX', 'PSY'],
    availableClasses: ['Fighter', 'Slasher'],
    packs: [],
  };
}

function createCharacterBox(id: string, name: string, characterIds: number[]) {
  return {
    id,
    name,
    characterIds,
    createdAt: '2026-03-30T10:00:00.000Z',
    updatedAt: '2026-03-30T10:05:00.000Z',
  };
}

function createShipRecord(id: number): {
  id: number;
  name: string;
  thumb: null;
  thumbUrl: null;
  description: string;
} {
  return {
    id,
    name: `Ship ${id}`,
    thumb: null,
    thumbUrl: null,
    description: 'Boosts ATK by 1.5x.',
  };
}

function createShipCatalog(
  count: number,
  startId = 9001,
): Array<ReturnType<typeof createShipRecord>> {
  return Array.from({ length: count }, (_value, index) => createShipRecord(startId + index));
}

function createShipListScrollEvent(): Event {
  return {
    target: {
      scrollTop: 760,
      clientHeight: 120,
      scrollHeight: 1000,
    },
  } as unknown as Event;
}

function createSavedTeam(
  id: string,
  overrides: Partial<{
    name: string;
    notes: string;
    shipId: number | null;
    slots: Array<number | null>;
  }> = {},
) {
  return {
    id,
    name: overrides.name ?? `Saved Team ${id}`,
    notes: overrides.notes ?? '',
    shipId: overrides.shipId ?? null,
    slots: overrides.slots ?? [101, 102, 103, 104, 105, 106],
    createdAt: '2026-03-30T10:00:00.000Z',
    updatedAt: '2026-03-30T10:05:00.000Z',
  };
}

function createI18nStub(scope: string) {
  const globalTranslations = loadJson('../../../../public/i18n/en.json');
  const scopedTranslations = loadJson(`../../../../public/i18n/${scope}/en.json`);

  return {
    activeLanguage: signal<'en' | 'el'>('en'),
    availableLanguages: [
      { id: 'en', label: 'English' },
      { id: 'el', label: 'Ελληνικά' },
    ] as const,
    preloadScope: vi.fn().mockResolvedValue(undefined),
    ready: vi.fn().mockResolvedValue(undefined),
    setLanguage: vi.fn().mockResolvedValue(undefined),
    translate: (
      key: string,
      params?: Record<string, string | number | boolean | null | undefined>,
      requestedScope?: string,
    ) => {
      const source = requestedScope ? scopedTranslations : globalTranslations;
      const resolved = resolveTranslationValue(source, key);

      if (typeof resolved !== 'string') {
        return key;
      }

      return resolved.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, paramKey: string) =>
        String(params?.[paramKey] ?? ''),
      );
    },
  };
}

function loadJson(relativePath: string): Record<string, unknown> {
  return JSON.parse(
    readFileSync(
      resolve(process.cwd(), relativePath.replace(/^\.\.\/\.\.\/\.\.\/\.\.\//, '')),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

function resolveTranslationValue(source: Record<string, unknown>, key: string): unknown {
  return key.split('.').reduce<unknown>((current, part) => {
    if (!current || typeof current !== 'object' || Array.isArray(current)) {
      return undefined;
    }

    return (current as Record<string, unknown>)[part];
  }, source);
}

/*
 * 869exmkdp (owner, 2026-09-11): "Copy debug report" with a plain GitHub link, the last build's
 * timings kept for it, an "Edited locally" chip on result slots, and a notice when the ability
 * catalog could not load.
 */
describe('AutoTeamBuilderPage debug report', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const readTemplate = (): string =>
    readFileSync(
      resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
      'utf8',
    );
  const reportJson = (text: string): Record<string, any> =>
    JSON.parse(text.slice(text.indexOf('```json\n') + 8, text.lastIndexOf('\n```')));

  it('copies the last build as a report, without team names, notes or box names', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const packageVersion = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'))
      .version as string;

    vi.stubGlobal('navigator', { clipboard: { writeText } });
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    userState.resolveAutoTeamBuilderWorkerCount.mockReturnValue(5);
    await page.ngOnInit();
    page.teamName.set('My Secret Crew');
    page.notes.set('private notes');
    page.selectedCharacterBoxId.set('box-1');
    expect(page.canCopyDebugReport()).toBe(false);
    await page.copyDebugReport();
    expect(writeText).not.toHaveBeenCalled();

    await page.buildTeam();
    expect(page.canCopyDebugReport()).toBe(true);
    page.building.set(true);
    expect(page.canCopyDebugReport()).toBe(false);
    page.building.set(false);
    await page.copyDebugReport();

    expect(writeText).toHaveBeenCalledTimes(1);
    const text = writeText.mock.calls[0]![0] as string;
    const report = reportJson(text);

    expect(text.startsWith('### Auto Team Builder debug report\n')).toBe(true);
    for (const secret of ['My Secret Crew', 'private notes', 'Story Box', 'box-1']) {
      expect(text, secret).not.toContain(secret);
    }
    expect(report['app']).toEqual({ version: packageVersion, platform: 'web', language: 'en' });
    expect(report['outcome']['status']).toBe('exact');
    expect(report['outcome']['teamKey']).toBe('101,102|103,104,105,106');
    expect(report['context']).toMatchObject({
      candidateSource: 'box',
      candidatePoolSize: 3,
      boxCharacterCount: 3,
      workerCount: 5,
    });
    expect(report['dataset']['abilityCatalogGeneratedAt']).toBe('2026-03-25T10:00:00.000Z');
    expect(report['rules'].map((rule: { key: string }) => rule.key)).toContain('types');
    expect(page.debugReportFeedback()).toEqual({
      tone: 'success',
      title: 'Debug report copied',
      details: [
        'Paste it into your bug report or message. It has your filters, the team and how it was built, but no team names, notes or box names.',
      ],
      manualCopyText: null,
    });

    // The source is read as a build starts: favourites-only is its own, with or without a box.
    userState.favoriteCharacterIds.set([201, 101]);
    page.favoritesOnly.set(true);
    await page.buildTeam();
    expect(page.buildDebugReport().context).toMatchObject({
      candidateSource: 'boxFavorites',
      candidatePoolSize: 1,
    });
    page.selectedCharacterBoxId.set(null);
    await page.buildTeam();
    expect(page.buildDebugReport().context).toMatchObject({
      candidateSource: 'favorites',
      candidatePoolSize: null,
      boxCharacterCount: null,
    });
    page.favoritesOnly.set(false);
    await page.buildTeam();
    expect(page.buildDebugReport().context.candidateSource).toBe('all');

    // Any change to the build's inputs retires the report with the result.
    await page.removeSelectedType('DEX');
    expect(page.canCopyDebugReport()).toBe(false);
    expect(page.debugReportFeedback()).toBeNull();
  });

  it('shows the report to copy by hand when the clipboard refuses it, and focuses it', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const writeText = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
    const textarea = { focus: vi.fn() };
    // A frame and then a task: past the page's deferred focus under jsdom (with
    // requestAnimationFrame) and under plain Node (without it).
    const afterRender = (): Promise<void> =>
      new Promise((done) => {
        if (typeof globalThis.requestAnimationFrame === 'function') {
          globalThis.requestAnimationFrame(() => setTimeout(done, 0));
          return;
        }

        setTimeout(done, 0);
      });

    vi.stubGlobal('navigator', { clipboard: { writeText } });
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    (page as unknown as { debugReportManualCopy: unknown }).debugReportManualCopy = {
      nativeElement: textarea,
    };
    await page.buildTeam();
    await page.copyDebugReport();

    const feedback = page.debugReportFeedback();

    expect(feedback?.tone).toBe('warning');
    expect(feedback?.title).toBe('Could not copy the debug report');
    expect(feedback?.manualCopyText).toBe(writeText.mock.calls[0]![0]);
    expect(feedback?.manualCopyText?.startsWith('### Auto Team Builder debug report')).toBe(true);
    // Focus lands once the textarea has rendered; its focus handler selects the text.
    expect(textarea.focus).not.toHaveBeenCalled();
    await afterRender();
    expect(textarea.focus).toHaveBeenCalledTimes(1);

    // A copy that worked leaves focus where it was.
    writeText.mockResolvedValue(undefined);
    await page.copyDebugReport();
    await afterRender();
    expect(textarea.focus).toHaveBeenCalledTimes(1);
  });

  it('drops the feedback of a copy the player retired by changing the build meanwhile', async () => {
    const { page, autoTeamBuilder } = await createPage();
    let finishWrite: () => void = () => undefined;
    const writeText = vi.fn(
      () =>
        new Promise<void>((done) => {
          finishWrite = done;
        }),
    );

    vi.stubGlobal('navigator', { clipboard: { writeText } });
    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();

    const copying = page.copyDebugReport();

    await page.removeSelectedType('DEX');
    finishWrite();
    await copying;

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(page.debugReportFeedback()).toBeNull();
  });

  it('reports what the player asked for, as the build was started', async () => {
    const { page, autoTeamBuilder, userState } = await createPage();
    const result = createAutoBuildResult();

    // The engine relaxed the types: the report keeps the request, not what the engine settled for.
    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...result,
      input: { ...result.input, types: ['DEX'] },
      requestedInput: { ...result.requestedInput, types: ['DEX', 'PSY', 'STR'] },
    });
    await page.ngOnInit();
    page.selectedExcludeCharacterBoxId.set('box-1');
    (page['i18n'].activeLanguage as unknown as { set(language: 'en' | 'el'): void }).set('el');
    await page.buildTeam();
    page.selectedTypes.set(['QCK']);

    const report = page.buildDebugReport();

    expect(report.request.types).toEqual(['DEX', 'PSY', 'STR']);
    expect(report.app.language).toBe('el');
    expect(report.context).toMatchObject({
      excludeBoxCharacterCount: 3,
      favoriteCharacterCount: 3,
      guidedAutoBuild: false,
    });

    // Starring a character after the build does not reset it, and does not rewrite its report.
    userState.favoriteCharacterIds.set([101, 102, 103, 104, 105]);
    expect(page.buildDebugReport().context.favoriteCharacterCount).toBe(3);
  });

  it('keeps why a build found no team, and its timings, for the report', async () => {
    const { page, autoTeamBuilder } = await createPage();
    const now = vi.spyOn(Date, 'now').mockReturnValue(10_000);
    let statsWhileSearching: unknown = 'unset';

    autoTeamBuilder.buildTeam.mockImplementation(
      async (
        _classes: string[],
        _types: string[],
        _constraints: unknown,
        executionOptions?: { onProgress?: (snapshot: AutoBuildProgressSnapshot) => void },
      ) => {
        executionOptions?.onProgress?.({
          stage: 'exactAttempt',
          candidateCount: 412,
          completedAttempts: 1,
          totalAttempts: 9,
          attemptCountFinal: false,
          elapsedMs: 900,
          estimatedRemainingMs: null,
          averageFallbackAttemptMs: null,
          completedFallbackAttempts: 0,
          currentDroppedTypes: [],
          currentDroppedClasses: [],
          currentAllowedLeadersWithSuperEffects: false,
          currentIgnoredLeaderSuperSpecialCriteria: false,
          messageKey: 'progress.exactAttempt',
        });
        statsWhileSearching = page.lastBuildStats();
        now.mockReturnValue(13_210);
        executionOptions?.onProgress?.({
          stage: 'completed',
          candidateCount: 412,
          completedAttempts: 4,
          totalAttempts: 9,
          attemptCountFinal: true,
          elapsedMs: 2_800,
          estimatedRemainingMs: 0,
          averageFallbackAttemptMs: null,
          completedFallbackAttempts: 3,
          currentDroppedTypes: [],
          currentDroppedClasses: [],
          currentAllowedLeadersWithSuperEffects: false,
          currentIgnoredLeaderSuperSpecialCriteria: false,
          messageKey: 'progress.completed',
          activeWorkerCount: 4,
        });

        return null;
      },
    );
    await page.ngOnInit();
    page.selectedTypes.set(['DEX']);
    page.manualSlots.set(createManualSlots({ captain: [101] }));
    await page.buildTeam();

    expect(page.errorMessage()).not.toBe('');
    expect(page.lastBuildFailure()).toBe('noTeam');
    // Only the completed stage is a build's timing; progress along the way is not.
    expect(statsWhileSearching).toBeNull();
    expect(page.lastBuildStats()).toEqual({
      wallMs: 3_210,
      searchMs: 2_800,
      attemptsCompleted: 4,
      totalAttempts: 9,
      activeWorkers: 4,
    });
    expect(page.canCopyDebugReport()).toBe(true);

    // Read back later, after the page's inputs moved without a reset: still what was sent.
    page.selectedTypes.set(['QCK']);
    const report = page.buildDebugReport('2026-09-11T19:00:00.000Z');

    expect(report.outcome).toEqual({ status: 'noTeam' });
    // No result carries the request, so it is the page's inputs: the ones this build used.
    expect(report.request.types).toEqual(['DEX']);
    expect(report.request.manualSlots).toEqual([{ role: 'captain', characterIds: [101] }]);
    expect(report.request.flags['requireUniqueBaseCharacterNames']).toBe(true);
    expect(report.performance?.wallMs).toBe(3_210);

    // The next change retires both.
    page.setGuidedAutoBuildEnabled(true);
    expect(page.lastBuildFailure()).toBeNull();
    expect(page.lastBuildStats()).toBeNull();
  });

  it('names each way a build can end without a team', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const outcomes: Array<[string, (page: AutoTeamBuilderPage) => unknown]> = [
      ['searchTooLarge', () => Promise.reject(new AutoTeamBuildSearchTooLargeError())],
      ['buildFailed', () => Promise.reject(new Error('worker crashed'))],
      [
        'guidedRelaxedOnly',
        (page) => {
          page.setGuidedAutoBuildEnabled(true);
          const result = createAutoBuildResult();

          return Promise.resolve({
            ...result,
            relaxation: { ...result.relaxation, usedFallback: true },
          });
        },
      ],
      [
        'guidedSlotRejected',
        (page) => {
          // The Captain slot only takes 998 or 999; the team that comes back leads with 101.
          page.setGuidedAutoBuildEnabled(true);
          page.manualSlots.set(createManualSlots({ captain: [998, 999] }));

          return Promise.resolve(createAutoBuildResult());
        },
      ],
    ];

    for (const [code, respond] of outcomes) {
      const { page, autoTeamBuilder } = await createPage();

      await page.ngOnInit();
      const response = respond(page);

      autoTeamBuilder.buildTeam.mockImplementation(() => response);
      await page.buildTeam();

      const report = page.buildDebugReport();

      expect(page.lastBuildFailure(), code).toBe(code);
      expect(report.outcome.status, code).toBe(code);
      expect(page.result(), code).toBeNull();
      // A guided build that found a team it could not use still reports that team.
      expect(report.outcome.teamKey, code).toBe(
        code.startsWith('guided') ? '101,102|103,104,105,106' : undefined,
      );
      expect(report.context.guidedAutoBuild, code).toBe(code.startsWith('guided'));
    }
  });

  // 869exmmh5: a failed worker reruns the build on the main thread silently; the report says so.
  it('reports where the build ran, and forgets it with the build', async () => {
    const { page, autoTeamBuilder } = await createPage();
    let reportPath: ((path: string) => void) | undefined;

    autoTeamBuilder.buildTeam.mockImplementation(
      async (
        _classes: string[],
        _types: string[],
        _constraints: unknown,
        executionOptions?: { onExecutionPath?: (path: string) => void },
      ) => {
        reportPath = executionOptions?.onExecutionPath;
        reportPath?.('pool');
        reportPath?.('mainThreadAfterWorkerFailure');

        return createAutoBuildResult();
      },
    );
    await page.ngOnInit();
    await page.buildTeam();
    expect(page.buildDebugReport().dataQuality.executionPath).toBe('mainThreadAfterWorkerFailure');

    // A change retires the build; a path its search reports late belongs to no build.
    await page.removeSelectedType('DEX');
    reportPath?.('worker');
    expect(page.buildDebugReport().dataQuality).not.toHaveProperty('executionPath');
  });

  it('marks result slots whose character has a local edit, and says so in the report', async () => {
    const { page, autoTeamBuilder, characterOverrides } = await createPage();
    const template = readTemplate();

    autoTeamBuilder.buildTeam.mockResolvedValue(createAutoBuildResult());
    await page.ngOnInit();
    await page.buildTeam();
    expect(page.localOverrideNotice()).toBe('');

    characterOverrides.overridesByCharacterId.set(new Map([[103, {}], [999, {}]]));

    expect(page.teamSlots().map((slot) => slot.hasLocalOverride)).toEqual([
      false,
      false,
      true,
      false,
      false,
      false,
    ]);
    expect(page.localOverrideNotice()).toBe('Characters in this team with your local edits: 1.');
    expect(page.buildDebugReport().dataQuality).toMatchObject({
      localOverrideCount: 2,
      overriddenTeamCharacterIds: [103],
    });
    expect(template).toMatch(
      /@if \(slot\.hasLocalOverride\) \{\s*<small class="coverage-chip local-override-chip">\{\{\s*t\('results\.localOverride\.chip'\)\s*\}\}<\/small>/u,
    );
    expect(template).toContain('data-testid="auto-build-local-override-notice"');
  });

  it('warns once loaded when the ability catalog could not be read', async () => {
    const { page, repository } = await createPage();

    repository.getAutoBuilderAbilityCatalog.mockRejectedValue(new Error('offline'));
    expect(page.abilityCatalogUnavailable()).toBe(false);
    await page.ngOnInit();
    expect(page.abilityCatalogUnavailable()).toBe(true);
    expect(page.buildDebugReport().dataQuality.abilityCatalogLoaded).toBe(false);

    const { page: loaded } = await createPage();

    await loaded.ngOnInit();
    expect(loaded.abilityCatalogUnavailable()).toBe(false);
    expect(readTemplate()).toMatch(
      /@if \(abilityCatalogUnavailable\(\)\) \{[\s\S]{0,400}errors\.abilityCatalogUnavailable\.title/u,
    );
  });

  it('offers the copy under a result and under a failed build, with one status line each', () => {
    const template = readTemplate();
    const coverageActions = template.slice(template.indexOf('<div class="coverage-actions">'));
    const errorCard = template.slice(template.indexOf('@if (!building() && errorMessage())'));
    // The whole failed-build card, however many actions it grows (869f333ey added one).
    const failureCard = errorCard.slice(0, errorCard.indexOf('</section>'));
    const feedback = template.slice(template.indexOf('<ng-template #debugReportFeedbackBlock>'));

    expect(coverageActions.slice(0, 1400)).toContain('(click)="copyDebugReport()"');
    expect(coverageActions.slice(0, 1400)).toContain(
      '<ng-container *ngTemplateOutlet="debugReportFeedbackBlock"></ng-container>',
    );
    expect(failureCard).toContain('@if (canCopyDebugReport())');
    expect(failureCard).toContain('(click)="copyDebugReport()"');
    // The report gets a full row of its own in the failed-build card, so the card's columns
    // cannot squeeze the button, the status line or the textarea (review, 869exmkdp).
    expect(failureCard).toMatch(
      /<div class="build-failure-card__report">\s*<ng-container \*ngTemplateOutlet="debugReportFeedbackBlock"><\/ng-container>\s*<\/div>/u,
    );
    expect(errorCard.slice(0, 400)).toContain(
      'class="loading-card glass-card empty-card build-failure-card"',
    );
    const loadingStyles = readFileSync(
      resolve(
        process.cwd(),
        'src/app/pages/auto-team-builder/auto-team-builder-loading-panel.component.scss',
      ),
      'utf8',
    );

    expect(loadingStyles).toMatch(
      /@media \(min-width: 680px\) \{\s*\.build-failure-card \{\s*grid-template-columns: minmax\(0, 1fr\) auto;/u,
    );
    expect(loadingStyles).toMatch(/\.build-failure-card__report \{\s*grid-column: 1 \/ -1;/u);
    expect(feedback).toMatch(/<textarea\s+#debugReportManualCopy\s+readonly/u);
    expect(feedback).toContain("{{ t('debugReport.manualCopyLabel') }}");
    // The status line is mounted with its card, so the text that lands in it is announced.
    expect(feedback).toMatch(/<div\s+class="debug-report-feedback"\s+role="status"/u);
    expect(feedback.slice(0, feedback.indexOf('role="status"'))).not.toContain('@if');
    expect(feedback).toContain('[href]="debugReportIssueUrl"');
    expect(feedback).toContain('target="_blank"');
    expect(feedback).toContain('rel="noreferrer noopener"');
    expect(feedback).toContain('(focus)="selectDebugReportText($event)"');
  });
});

describe('Build button glow', () => {
  const scss = readFileSync(
    resolve(
      process.cwd(),
      'src/app/pages/auto-team-builder/auto-team-builder-actions-panel.component.scss',
    ),
    'utf8',
  );
  const rule = scss.slice(
    scss.indexOf('.build-submit-button {'),
    scss.indexOf('}', scss.indexOf('.build-submit-button {')),
  );

  /*
   * The glow is declared three times - base, hover, active - as `--box-shadow`,
   * which Ionic paints on `.button-native` INSIDE the shadow root
   * (button.md.css:205). The host carried `overflow: hidden`, so all three were
   * clipped to the host's own box and never reached the screen.
   *
   * The host's overflow was redundant as well as harmful: Ionic already clips
   * the ripple with `overflow: var(--overflow)` on `.button-native`, defaulting
   * to `hidden` (button.md.css:88,209), rounded by `--border-radius`.
   */
  it('does not clip its own glow away', () => {
    expect(rule).not.toMatch(/^\s*overflow:\s*hidden;/mu);
    expect(rule).toContain('--box-shadow:');
  });

  /*
   * CLAUDE.md's rule, in the one place this repo has already been bitten by it:
   * when a rounded Ionic control carries a pseudo-element, backdrop, overflow
   * clip or mask, set the plain CSS property on the host as well as the Ionic
   * custom property, and keep the two adjacent so they cannot drift.
   */
  it('sets the real border-radius on the host, adjacent to the Ionic one', () => {
    expect(rule).toMatch(/--border-radius:\s*18px;\s*\n\s*border-radius:\s*18px;/u);
  });
});

/*
 * 869f333ey - issue #523. A pinned Captain that provably could not lead the crew was replaced by the
 * search: the report says so in its own row with a way back (D4), guided mode names the Captain that
 * works and offers it in one click (D5), and when no Captain works the failure says why (D6).
 */
describe('AutoTeamBuilderPage replaced Captain (869f333ey)', () => {
  const replacedCaptain = {
    fromCharacterId: 999,
    fromName: 'Loki',
    toCharacterId: 101,
    toName: 'Ripley',
  };

  function resultWithReplacedCaptain(): AutoBuildResult {
    const result = createAutoBuildResult();

    return {
      ...result,
      requestedInput: { ...result.requestedInput, manualSlots: createManualSlots({ captain: [999] }) },
      relaxation: { ...result.relaxation, usedFallback: true, replacedCaptain },
    };
  }

  it('reports the replacement as a relaxed Captain row, with a way to restore it', async () => {
    const { page } = await createPage();

    page.result.set(resultWithReplacedCaptain());
    const row = page.finalReportRows().find((entry) => entry.key === 'captain');

    expect(row).toMatchObject({ state: 'relaxed', title: 'Captain' });
    expect(row?.detail).toContain('Loki');
    expect(row?.detail).toContain('Ripley');
    expect(row?.remedy).toContain('Pin Ripley as your Captain');
  });

  it('reports a pinned Captain that leads the team as kept', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();

    page.result.set({
      ...result,
      requestedInput: { ...result.requestedInput, manualSlots: createManualSlots({ captain: [101] }) },
    });

    expect(page.finalReportRows().find((entry) => entry.key === 'captain')).toMatchObject({
      state: 'passed',
      remedy: null,
    });
  });

  it('has nothing to report when no Captain was pinned', async () => {
    const { page } = await createPage();
    const result = createAutoBuildResult();

    page.result.set({
      ...result,
      requestedInput: { ...result.requestedInput, manualSlots: createManualSlots() },
    });

    expect(page.finalReportRows().find((entry) => entry.key === 'captain')).toMatchObject({
      state: 'notApplicable',
    });
  });

  it('explains the change on the slot as a fallback reason', async () => {
    const { page } = await createPage();
    const format = (
      page as unknown as {
        formatSlotExplanationReason(reason: { code: string; params?: Record<string, string> }): string;
      }
    ).formatSlotExplanationReason.bind(page);

    expect(format({ code: 'fallbackReplacedCaptain', params: { from: 'Loki', to: 'Ripley' } })).toBe(
      'Captain changed: Loki could not boost this crew, so Ripley leads it.',
    );
  });

  it('in guided mode, rejects the team but names the Captain and puts it in the slot on request', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.setGuidedAutoBuildEnabled(true);
    page.manualSlots.set(createManualSlots({ captain: [999] }));
    autoTeamBuilder.buildTeam.mockResolvedValue(resultWithReplacedCaptain());
    await page.buildTeam();

    expect(page.lastBuildFailure()).toBe('guidedRelaxedOnly');
    expect(page.errorMessage()).toContain('Use Ripley as Captain');
    expect(page.proposedCaptain()).toEqual(replacedCaptain);

    page.useProposedCaptain();

    expect(page.manualSlots().find((slot) => slot.role === 'captain')?.characterIds).toEqual([101]);
    expect(page.errorMessage()).toBe('');
    expect(page.proposedCaptain()).toBeNull();
  });

  it('offers no Captain after any other kind of failure', async () => {
    const { page, autoTeamBuilder } = await createPage();

    await page.ngOnInit();
    page.setGuidedAutoBuildEnabled(true);
    const result = createAutoBuildResult();
    autoTeamBuilder.buildTeam.mockResolvedValue({
      ...result,
      relaxation: { ...result.relaxation, usedFallback: true, ignoredCaptainAbilityCoverage: true },
    });
    await page.buildTeam();

    expect(page.lastBuildFailure()).toBe('guidedRelaxedOnly');
    expect(page.proposedCaptain()).toBeNull();
  });

  it('says why the pinned Captain could not lead the crew, and that the others were tried', async () => {
    const { page } = await createPage();
    const message = () =>
      (page as unknown as { resolveInfeasibilityMessage(): string | null }).resolveInfeasibilityMessage();

    page.lastBuildInfeasibility.set({
      reasons: [],
      poolSize: 12,
      pinnedCaptain: {
        characterId: 999,
        name: 'Loki',
        impossibility: [{ kind: 'selectedTypeOutsideCaptainScope', types: ['DEX', 'STR'] }],
        alternativeCaptainIds: [101, 102],
      },
    });

    expect(message()).toContain('Loki does not boost any');
    expect(message()).toContain('tried 2 other Captain(s)');

    page.lastBuildInfeasibility.set({
      reasons: [],
      poolSize: 3,
      pinnedCaptain: {
        characterId: 999,
        name: 'Loki',
        impossibility: [{ kind: 'tooFewCoveredCandidates', coveredCandidateCount: 1 }],
        alternativeCaptainIds: [],
      },
    });

    expect(message()).toContain('Loki boosts only 1 character(s)');
    expect(message()).toContain('No other Captain among the same characters');
  });
});
