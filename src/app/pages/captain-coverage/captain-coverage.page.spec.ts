import '@angular/compiler';
import { signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CaptainCoverageFilterRunnerService } from '../../core/services/captain-coverage-filter-runner.service';
import {
  buildCaptainCoverageResultPassDataset,
  type CaptainCoverageResultPassOutcome,
  runCaptainCoverageResultPass,
} from '../../core/services/captain-coverage-result-pass.utils';

import {
  type AbilityFilterTagSetSelection,
  type AbilityTagSetOperator,
  type AutoBuildAbilityCatalog,
  type AutoBuildAbilityCatalogItem,
  type AutoBuildAbilityRequirement,
  type AutoBuildAbilitySource,
  type NormalizedBuilderAbility,
} from '../../core/models/auto-team-builder-ability.models';
import {
  type CharacterBox,
  type CharacterDetailRecord,
  type CharacterListItem,
  type CharacterTagSetSelection,
} from '../../core/models/optc.models';
import { createCharacterTagSet } from '../../core/services/character-tag-set.utils';
import { CaptainCoveragePage } from './captain-coverage.page';

vi.mock('@ionic/angular', () => ({
  AlertController: class {},
  IonIcon: class {},
  IonInput: class {},
  IonModal: class {},
  IonSearchbar: class {},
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
vi.mock('@ionic/angular/ion-footer', () => ({
  IonFooter: class {},
}));
vi.mock('@ionic/angular/ion-header', () => ({
  IonHeader: class {},
}));
vi.mock('@ionic/angular/ion-menu-button', () => ({
  IonMenuButton: class {},
}));
vi.mock('@ionic/angular/ion-progress-bar', () => ({
  IonProgressBar: class {},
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

describe('CaptainCoveragePage', () => {
  afterEach(() => {
    // The page parks an in-progress team in session storage so it survives a
    // trip to a character page. Without this, one case's draft is restored by
    // the next case's ngOnInit.
    try {
      globalThis.sessionStorage?.clear();
    } catch {
      // No storage in this environment; nothing to clear.
    }
  });

  it('loads captain candidates and keeps every character after selecting the Captain slot', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Alpha',
      captainAbility:
        'Boosts ATK of [DEX] characters by 5x and boosts HP of Fighter characters by 1.3x.',
    });
    const coveredCharacter = createCharacter({
      id: 2001,
      name: 'Covered Dex Fighter',
      type: 'DEX',
      classes: ['Fighter', 'Slasher'],
      captainHpBoost: 9,
      captainAtkBoost: 9,
      captainAverageBoost: 9,
    });
    const rejectedCharacter = createCharacter({
      id: 2002,
      name: 'Rejected Dex Shooter',
      type: 'DEX',
      classes: ['Shooter', 'Free Spirit'],
    });
    const { page, repository, characterCatalogCache } = createPage({
      captains: [leader],
      characters: [leader, coveredCharacter, rejectedCharacter],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(characterCatalogCache.ensureLoaded).toHaveBeenCalled();
    expect(repository.searchDetailedCharacters).toHaveBeenCalledWith({
      searchTerm: '',
      selectedTypes: [],
      selectedTypesMatchMode: 'any',
      selectedClasses: [],
      selectedClassesMatchMode: 'any',
      sortMode: 'catalog',
      idOrder: 'newest',
      limit: 12000,
      offset: 0,
    });
    expect(page.selectedCaptainDetail()?.id).toBe(1001);
    // The Captain no longer hides anybody: the uncovered character stays in the
    // list and is told apart by `captainBoosted` rather than by disappearing.
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Rejected Dex Shooter',
      'Covered Dex Fighter',
      'Leader Alpha',
      // The Captain now stays in its own result list: the same character may
      // hold both leader seats, so removing it would make that unreachable.
    ]);
    expect(page.visibleResultCards().map((card) => [card.character.name, card.captainBoosted])).toEqual([
      ['Rejected Dex Shooter', false],
      ['Covered Dex Fighter', true],
      ['Leader Alpha', true],
    ]);
    expect(page.captainCoverageFilterState().requireCaptainCoverage).toBe(false);
    expect(page.visibleResultCards().find((card) => card.character.id === 2001)?.coverage?.boosts).toEqual(
      {
        hp: 1.3,
        atk: 5,
      },
    );
    expect(page.totalMatchingCharacters()).toBe(3);
    expect(page.boostedMatchingCharacters()).toBe(2);
    expect(page.showsCoverageCount()).toBe(true);
  });

  it('renders simple boost-scope results for Kid Aimed Damned Punk after selecting him as Captain', async () => {
    const kidCaptainAbility =
      'Reduces Special Cooldown of all characters by 1 turn and reduces Special Cooldown of this character by 4 turns at the start of the fight, boosts ATK of [STR], Striker and Driven characters by 5x, boosts HP of [STR], Striker and Driven characters by 1.3x, and makes [STR] and [INT] orbs beneficial for all characters. If HP is below 50% at the start of the turn, boosts ATK of [STR], Striker and Driven characters by 6x instead, and reduces damage received by 25%. If your crew has 4+ [Kid Pirates], [Worst Generation] or [Land of Wano Arc] characters or your crew has 6 [Kid Pirates], [Worst Generation] or [Egghead Arc] characters, reduces Despair duration by 10 turns, and boosts base ATK of [Paramythia-type] characters by 500.';
    const kid = createCharacter({
      id: 4549,
      name: 'Eustass "Captain" Kid - Aimed Damned Punk',
      captainAbility: kidCaptainAbility,
      type: 'STR',
      classes: ['Striker', 'Driven'],
    });
    const coveredStrCharacter = createCharacter({
      id: 4550,
      name: 'Covered STR Candidate',
      type: 'STR',
      classes: ['Shooter', 'Free Spirit'],
      characterTags: ['Land of Wano Arc'],
    });
    const coveredDrivenCharacter = createCharacter({
      id: 4551,
      name: 'Covered Driven Candidate',
      type: 'QCK',
      classes: ['Driven', 'Shooter'],
      characterTags: ['Kid Pirates'],
    });
    const rejectedUntaggedStrCharacter = createCharacter({
      id: 4553,
      name: 'Rejected Untagged STR Candidate',
      type: 'STR',
      classes: ['Shooter', 'Free Spirit'],
    });
    const rejectedTaggedUnboostedCharacter = createCharacter({
      id: 4554,
      name: 'Rejected Tagged Unboosted Candidate',
      type: 'QCK',
      classes: ['Shooter', 'Free Spirit'],
      characterTags: ['Worst Generation'],
    });
    const rejectedCharacter = createCharacter({
      id: 4552,
      name: 'Rejected Candidate',
      type: 'QCK',
      classes: ['Shooter', 'Free Spirit'],
    });
    const { page } = createPage({
      captains: [kid],
      characters: [
        kid,
        coveredStrCharacter,
        coveredDrivenCharacter,
        rejectedUntaggedStrCharacter,
        rejectedTaggedUnboostedCharacter,
        rejectedCharacter,
      ],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, kid);

    // Every candidate stays listed; only `captainBoosted` separates them now.
    expect(page.visibleResultCards().map((card) => [card.character.name, card.captainBoosted])).toEqual([
      ['Rejected Tagged Unboosted Candidate', false],
      ['Rejected Untagged STR Candidate', true],
      ['Rejected Candidate', false],
      ['Covered Driven Candidate', true],
      ['Covered STR Candidate', true],
      ['Eustass "Captain" Kid - Aimed Damned Punk', true],
    ]);
    expect(page.totalMatchingCharacters()).toBe(6);
    expect(page.boostedMatchingCharacters()).toBe(4);
  });

  it('never hides uncovered characters and reports coverage per card instead', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Captain Coverage Scope',
      type: 'STR',
      captainAbility: 'Boosts ATK of [DEX] characters by 5x.',
    });
    const coveredCharacter = createCharacter({
      id: 2001,
      name: 'Covered DEX Candidate',
      type: 'DEX',
    });
    const uncoveredCharacter = createCharacter({
      id: 2002,
      name: 'Uncovered QCK Candidate',
      type: 'QCK',
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, coveredCharacter, uncoveredCharacter],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.captainCoverageFilterState().requireCaptainCoverage).toBe(false);
    expect(page.visibleResultCards().map((card) => [card.character.name, card.captainBoosted])).toEqual([
      ['Uncovered QCK Candidate', false],
      ['Covered DEX Candidate', true],
      ['Leader Captain Coverage Scope', false],
    ]);
    expect(page.totalMatchingCharacters()).toBe(3);
    expect(page.boostedMatchingCharacters()).toBe(1);
  });

  it('fills Captain, then Friend Captain, then replaces the Captain from a result card', async () => {
    const leaderOne = createCharacter({
      id: 1001,
      name: 'Leader One',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const leaderTwo = createCharacter({
      id: 1002,
      name: 'Leader Two',
      captainAbility: 'Boosts ATK of all characters by 4x.',
    });
    const leaderThree = createCharacter({
      id: 1003,
      name: 'Leader Three',
      captainAbility: 'Boosts ATK of all characters by 3x.',
    });
    const { page } = createPage({
      captains: [leaderOne, leaderTwo, leaderThree],
      characters: [leaderOne, leaderTwo, leaderThree],
    });

    await page.ngOnInit();

    // Both seats are always offered, and both are empty to begin with.
    expect(
      page.leaderSlotOptions(leaderOne).map((option) => [option.index, option.occupantName]),
    ).toEqual([
      [0, null],
      [1, null],
    ]);

    const first = page.visibleResultCards().find((card) => card.character.id === 1001);
    await page.assignLeaderFromResult(first!, 0);

    expect(page.selectedTeamSlots()[0]?.id).toBe(1001);
    expect(page.selectedCaptainDetail()?.id).toBe(1001);

    const second = page.visibleResultCards().find((card) => card.character.id === 1002);
    await page.assignLeaderFromResult(second!, 1);

    expect(page.selectedTeamSlots()[1]?.id).toBe(1002);

    // With both seats taken the alert says what each press would replace, so a
    // finished team can be re-led without emptying a slot first.
    expect(
      page.leaderSlotOptions(leaderThree).map((option) => [option.index, option.occupantName]),
    ).toEqual([
      [0, 'Leader One'],
      [1, 'Leader Two'],
    ]);

    const third = page.visibleResultCards().find((card) => card.character.id === 1003);
    await page.assignLeaderFromResult(third!, 0);

    expect(page.selectedTeamSlots()[0]?.id).toBe(1003);
    expect(page.selectedTeamSlots()[1]?.id).toBe(1002);
    expect(page.selectedCaptainDetail()?.id).toBe(1003);
  });

  it('lets the same character hold both leader seats', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Double Duty Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();

    const card = page.visibleResultCards().find((entry) => entry.character.id === 1001);
    await page.assignLeaderFromResult(card!, 0);

    // The Captain is still on screen: in the game the Friend Captain is
    // borrowed from another crew, so the same unit may hold both seats.
    expect(page.visibleResultCards().map((entry) => entry.character.id)).toEqual([1001]);
    expect(page.leaderSlotOptions(leader)[0]?.isSameCharacter).toBe(true);

    const again = page.visibleResultCards().find((entry) => entry.character.id === 1001);
    await page.assignLeaderFromResult(again!, 1);

    expect(page.selectedTeamSlots()[0]?.id).toBe(1001);
    expect(page.selectedTeamSlots()[1]?.id).toBe(1001);
  });

  it('refuses the leader button for characters with no Captain Ability or over budget', async () => {
    const subs = [3001, 3002, 3003, 3004].map((id) =>
      createCharacter({ id, name: `Sub ${id}`, cost: 10 }),
    );
    const noCaptainAbility = createCharacter({ id: 2001, name: 'No Captain Ability', cost: 10 });
    const expensiveLeader = createCharacter({
      id: 2002,
      name: 'Expensive Leader',
      captainAbility: 'Boosts ATK of all characters by 2x.',
      cost: 90,
    });
    const { page } = createPage({
      captains: [expensiveLeader],
      characters: [...subs, noCaptainAbility, expensiveLeader],
    });

    await page.ngOnInit();
    page.onMaxTotalCostChange({ detail: { value: '50' } } as CustomEvent<{ value: string }>);

    // Fill every sub slot: that is the state where cost no longer hides cards,
    // so an unaffordable leader is actually on screen and its button must say
    // why it is dead instead of silently doing nothing.
    for (const sub of subs) {
      const card = page.visibleResultCards().find((entry) => entry.character.id === sub.id);
      page.assignCharacterFromResult(card!);
    }

    expect(page.selectedTeamSlots().slice(2).every(Boolean)).toBe(true);

    const plainCard = page.visibleResultCards().find((card) => card.character.id === 2001);
    const expensiveCard = page.visibleResultCards().find((card) => card.character.id === 2002);

    expect(plainCard?.canBeLeader).toBe(false);
    expect(expensiveCard?.canBeLeader).toBe(true);
    // The Captain seat counts cost and refuses; the Friend Captain seat never
    // counts it, so that half of the alert stays open.
    expect(
      page.leaderSlotOptions(expensiveLeader).map((option) => [option.index, option.disabled]),
    ).toEqual([
      [0, true],
      [1, false],
    ]);

    await page.assignLeaderFromResult(plainCard!, 0);
    await page.assignLeaderFromResult(expensiveCard!, 0);

    expect(page.selectedTeamSlots()[0]).toBeNull();
  });

  it('keeps every card once the sub slots are full and dies only on the sub button', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Full Team Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const subs = [2001, 2002, 2003, 2004].map((id) => createCharacter({ id, name: `Sub ${id}` }));
    const spare = createCharacter({ id: 2005, name: 'Spare Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, ...subs, spare],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    for (const sub of subs) {
      const card = page.visibleResultCards().find((entry) => entry.character.id === sub.id);
      page.assignCharacterFromResult(card!);
    }

    expect(page.selectedTeamSlots().slice(2).every(Boolean)).toBe(true);
    const spareCard = page.visibleResultCards().find((card) => card.character.id === 2005);
    expect(spareCard).toBeDefined();
    expect(spareCard?.assignableSlotIndex).toBeNull();
    expect(spareCard?.canBeLeader).toBe(false);
  });

  it('keeps cost-blocked and conflicting characters listed and kills only their sub button', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Monkey D. Luffy Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      cost: 60,
      partyConflictKeys: ['luffy'],
    });
    const fitting = createCharacter({ id: 2001, name: 'Fitting Candidate', cost: 40 });
    const expensive = createCharacter({ id: 2002, name: 'Expensive Candidate', cost: 41 });
    const conflicting = createCharacter({
      id: 2003,
      name: 'Another Luffy',
      cost: 20,
      partyConflictKeys: ['luffy'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, fitting, expensive, conflicting],
    });

    await page.ngOnInit();
    page.onMaxTotalCostChange({ detail: { value: '100' } } as CustomEvent<{ value: string }>);
    await page.setTeamSlotCharacter(0, leader);

    // Nobody is removed any more. The game's rules still apply, but they apply
    // to the buttons: a conflicting or unaffordable character keeps its card so
    // it stays reachable for the two leader seats.
    const byName = new Map(page.visibleResultCards().map((card) => [card.character.name, card]));

    expect([...byName.keys()].sort()).toEqual([
      'Another Luffy',
      'Expensive Candidate',
      'Fitting Candidate',
      'Monkey D. Luffy Leader',
    ]);
    expect(byName.get('Fitting Candidate')?.assignableSlotIndex).toBe(2);
    expect(byName.get('Expensive Candidate')?.assignableSlotIndex).toBeNull();
    expect(byName.get('Another Luffy')?.assignableSlotIndex).toBeNull();
    // The Captain itself: no sub seat, but still a legal Friend Captain.
    expect(byName.get('Monkey D. Luffy Leader')?.assignableSlotIndex).toBeNull();
    expect(byName.get('Monkey D. Luffy Leader')?.canBeLeader).toBe(true);
  });

  it('shows a cost on every card, including while no Captain is picked', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Cost',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      cost: 55,
    });
    const zeroCost = createCharacter({ id: 2001, name: 'Zero Cost Unit', cost: 0 });
    const { page } = createPage({ captains: [leader], characters: [leader, zeroCost] });

    await page.ngOnInit();

    // No Captain yet, so `coverage` is null on every card - which is exactly
    // the state the cost has to survive.
    expect(page.visibleResultCards().every((card) => card.coverage === null)).toBe(true);
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.cost)
        .sort(),
    ).toEqual([0, 55]);
  });

  it('holds the boost numbers back until a tier is pressed', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Boost Gate Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const other = createCharacter({ id: 2001, name: 'Boost Gate Candidate' });
    const { page } = createPage({ captains: [leader], characters: [leader, other] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    // A Captain alone says nothing yet: every card looks the same.
    expect(page.showCaptainBoosts()).toBe(false);

    await page.onTierCoverageToggle(1, true);

    // Only a tier this Captain actually has counts, so an unavailable one
    // leaves the cards exactly as they were.
    expect(page.showCaptainBoosts()).toBe(page.isTierCoverageAvailable(1));
  });

  it.each([3370, 3371, 3372, 3418])('prints the selected tier bonus for Captain #%i', async (id) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const target = createCharacter({ id: 2001, classes: ['Free Spirit'] });
    const other = createCharacter({ id: 2002, classes: ['Slasher'] });
    const friend = createCharacter({
      id: 2003,
      captainAbility: 'Boosts ATK of all characters by 2x.',
    });

    const leader = readShippedCaptain(seed, id);
    const { page } = createPage({
      captains: [leader, friend],
      characters: [leader, friend, target, other],
    });
    const card = (targetId: number) =>
      page.visibleResultCards().find((item) => item.character.id === targetId);

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    expect(page.showCaptainBoosts()).toBe(false);
    await page.onTierCoverageToggle(1, true);
    expect(card(target.id)?.leaderBoosts).toEqual({ hp: 1.2, atk: 3 });
    expect(card(other.id)).toBeUndefined();
    await page.setTeamSlotCharacter(1, friend);
    expect(card(target.id)?.leaderBoosts).toEqual({ hp: 1.2, atk: 6 });
    await page.setTeamSlotCharacter(1, leader);
    expect(card(target.id)?.leaderBoosts).toEqual({ hp: 1.44, atk: 9 });
    // The same Captain in both seats gives its Boosted tier twice.
    await page.onTierCoverageToggle(2, true);
    expect(card(target.id)?.leaderBoosts).toEqual({ hp: 1.3 * 1.3, atk: 25 });
    await page.onTierCoverageToggle(2, false);
    await page.clearTeamSlot(1);
    await page.onTierCoverageToggle(2, true);
    expect(card(target.id)?.leaderBoosts).toEqual({ hp: 1.3, atk: 5 });
    expect(card(other.id)?.leaderBoosts).toEqual({ hp: 1.3, atk: 5 });
    await page.onTierCoverageToggle(1, false);
    expect(card(target.id)?.leaderBoosts).toEqual({ hp: 1.3, atk: 5 });
  });

  // 1amndjnucfk. Every Captain with a "Boosted Ability:" shows the tier you press, not only the four
  // once listed by id: Tier 1 is the normal ability, the Boosted tier the stronger numbers.
  it.each([
    { id: 3445, type: 'DEX', tier1: { hp: 1.2, atk: 3 }, boosted: { hp: 1.3, atk: 5 } },
    { id: 2996, type: 'DEX', tier1: { hp: 0, atk: 2.5 }, boosted: { hp: 0, atk: 5 } },
    // "by approximately 5.25x" reads as 5.25.
    { id: 4034, type: 'INT', tier1: { hp: 1.25, atk: 4.5 }, boosted: { hp: 1.25, atk: 5.25 } },
  ])('prints the normal Tier 1 and the Boosted Tier 2 of Captain #$id', async ({
    id, type, tier1, boosted,
  }) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const leader = readShippedCaptain(seed, id);
    const target = createCharacter({ id: 2001, type, classes: ['Free Spirit'] });
    const { page } = createPage({ captains: [leader], characters: [leader, target] });
    const boosts = () =>
      page.visibleResultCards().find((card) => card.character.id === target.id)?.leaderBoosts;

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(1, true);
    expect(boosts()).toEqual(tier1);
    await page.onTierCoverageToggle(2, true);
    expect(boosts()).toEqual(boosted);
    await page.onTierCoverageToggle(1, false);
    expect(boosts()).toEqual(boosted);
  });

  it('shows the strongest pressed tier, not the highest-numbered one', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    // #2996: Tier 2 is the Boosted ATK ×5, Tier 3 the normal ×3 with a beneficial orb.
    const leader = readShippedCaptain(seed, 2996);
    const target = createCharacter({ id: 2001, type: 'DEX', classes: ['Free Spirit'] });
    const { page } = createPage({ captains: [leader], characters: [leader, target] });
    const boosts = () =>
      page.visibleResultCards().find((card) => card.character.id === target.id)?.leaderBoosts;

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(3, true);
    expect(boosts()).toEqual({ hp: 0, atk: 3 });
    await page.onTierCoverageToggle(2, true);
    expect(boosts()).toEqual({ hp: 0, atk: 5 });
  });

  it('keeps the higher HP when two pressed tiers have the same ATK', async () => {
    const universalTier = (tier: number, hpBoost: number, boosted: boolean) => ({
      tier,
      kind: boosted ? ('conditional' as const) : ('baseline' as const),
      scope: 'crew-wide' as const,
      characterConditions: {
        universal: true,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: boosted
        ? [{ kind: 'captain-branch-state' as const, branchLabel: 'Boosted Ability', rawClause: 'Boosted Ability:' }]
        : [],
      clauses: [`Boosts ATK of all characters by 3x and their HP by ${hpBoost}x`],
      atkBoost: 3,
      hpBoost,
    });
    const leader = createCharacter({
      id: 9101,
      captainAbility:
        'Boosts ATK of all characters by 3x and their HP by 1.2x. Boosted Ability: Boosts ATK of all characters by 3x and their HP by 1.5x.',
    });
    leader.detail.captainAbilityCoverage = {
      entries: [
        {
          key: 'captain',
          label: 'Captain Ability',
          tiers: [universalTier(1, 1.2, false), universalTier(2, 1.5, true)],
        },
      ],
    };
    const target = createCharacter({ id: 2001 });
    const { page } = createPage({ captains: [leader], characters: [leader, target] });
    const boosts = () =>
      page.visibleResultCards().find((card) => card.character.id === target.id)?.leaderBoosts;

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(1, true);
    expect(boosts()).toEqual({ hp: 1.2, atk: 3 });
    await page.onTierCoverageToggle(2, true);
    expect(boosts()).toEqual({ hp: 1.5, atk: 3 });
  });

  it.each([
    { captainId: 3370, friendId: 3371, targetClass: 'Free Spirit', hp: 1.44, atk: 9 },
    { captainId: 3372, friendId: 3418, targetClass: 'Free Spirit', hp: 1.44, atk: 9 },
    { captainId: 3418, friendId: 3370, targetClass: 'Fighter', hp: 1.2, atk: 3 },
  ])('applies each selected tier for #$captainId and Friend Captain #$friendId on a $targetClass card', async ({
    captainId, friendId, targetClass, hp, atk,
  }) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const captain = readShippedCaptain(seed, captainId);
    const friend = readShippedCaptain(seed, friendId);
    const target = createCharacter({ id: 2001, classes: [targetClass] });
    const { page } = createPage({ captains: [captain, friend], characters: [captain, friend, target] });
    const boosts = () =>
      page.visibleResultCards().find((card) => card.character.id === target.id)?.leaderBoosts;

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, captain);
    await page.setTeamSlotCharacter(1, friend);
    expect(page.showCaptainBoosts()).toBe(false);

    await page.onTierCoverageToggle(1, true);
    expect(boosts()).toEqual({ hp, atk });
    await page.onTierCoverageToggle(2, true);
    expect(boosts()).toEqual({ hp: 1.3 * 1.3, atk: 25 });
    await page.onTierCoverageToggle(1, false);
    expect(boosts()).toEqual({ hp: 1.3 * 1.3, atk: 25 });
  });

  it.each([
    { friendAbility: 'Arlong', tier1Atk: 3, tier2Atk: 10, tier1Hp: 1.2, tier2Hp: 1.3 },
    { friendAbility: 'Boosts ATK of [QCK] characters by 4x.', tier1Atk: 3, tier2Atk: 20, tier1Hp: 1.2, tier2Hp: 1.3 },
    { friendAbility: 'Boosts ATK of Fighter characters by 2x.', tier1Atk: 6, tier2Atk: 10, tier1Hp: 1.2, tier2Hp: 1.3 },
    {
      friendAbility: 'Boosts ATK of Slasher characters by 2x. Boosts HP of Free Spirit characters by 2x.',
      tier1Atk: 3, tier2Atk: 10, tier1Hp: 2.4, tier2Hp: 1.3,
    },
    { friendAbility: 'Boosts HP of Free Spirit characters by 2x.', tier1Atk: 3, tier2Atk: 5, tier1Hp: 2.4, tier2Hp: 2.6 },
  ])('combines bonuses on the same form of Luffy & Law with $friendAbility', async ({
    friendAbility, tier1Atk, tier2Atk, tier1Hp, tier2Hp,
  }) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const robin = readShippedCaptain(seed, 3370);
    const friend = friendAbility === 'Arlong'
      ? readShippedCaptain(seed, 65)
      : createCharacter({ id: 2003, captainAbility: friendAbility });
    const target = createCharacter({ id: 2533, type: 'DEX,QCK', classes: ['Fighter', 'Slasher'] });
    target.forms = [
      { key: '1', name: 'Monkey D. Luffy', type: 'DEX', classes: ['Fighter', 'Free Spirit'], combo: 4, stats: target.stats },
      { key: '2', name: 'Trafalgar Law', type: 'QCK', classes: ['Slasher', 'Cerebral'], combo: 4, stats: target.stats },
    ];
    const { page } = createPage({ captains: [robin, friend], characters: [robin, friend, target] });
    const boosts = () =>
      page.visibleResultCards().find((card) => card.character.id === target.id)?.leaderBoosts;

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, robin);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(1, true);
    expect(boosts()).toEqual({ hp: tier1Hp, atk: tier1Atk });

    await page.onTierCoverageToggle(2, true);
    expect(boosts()).toEqual({ hp: tier2Hp, atk: tier2Atk });
    await page.onTierCoverageToggle(1, false);
    expect(boosts()).toEqual({ hp: tier2Hp, atk: tier2Atk });
  });

  it('uses the eligible VS side’s own ability on the Friend Captain card', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const robin = readShippedCaptain(seed, 3370);
    const friend = createCharacter({ id: 3253, name: 'Ace VS Akainu', type: 'STR,QCK', classes: [] });
    friend.detail = readShippedCaptain(seed, 3253).detail;
    // Branch identity comes from the shipped form key, independent of display order.
    friend.forms = [
      { key: '2', name: 'Akainu', type: 'QCK', classes: ['Driven', 'Powerhouse'], combo: 4, stats: friend.stats },
      { key: '1', name: 'Portgas D. Ace', type: 'STR', classes: ['Shooter', 'Free Spirit'], combo: 4, stats: friend.stats },
    ];
    const { page } = createPage({ captains: [robin, friend], characters: [robin, friend] });
    const card = () => page.visibleResultCards().find((item) => item.character.id === friend.id);

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, robin);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(1, true);
    expect(card()?.leaderBoosts).toEqual({ hp: 1.2 * 1.3, atk: 15 });
    expect(card()?.bonusForms).toEqual(['Portgas D. Ace']);
    await page.onTierCoverageToggle(2, true);
    expect(card()?.leaderBoosts).toEqual({ hp: 1.3 * 1.5, atk: 25 });
    expect(card()?.bonusForms).toEqual(['Akainu']);
  });

  it('uses the combined ability only when the dual Friend Captain is in the combined form', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const robin = readShippedCaptain(seed, 3370);
    const friend = createCharacter({ id: 2533, name: 'Luffy & Law', type: 'DEX,QCK', classes: ['Fighter', 'Slasher'] });
    friend.detail = readShippedCaptain(seed, 2533).detail;
    friend.forms = [
      { key: '1', name: 'Luffy', type: 'DEX', classes: ['Fighter', 'Free Spirit'], combo: 4, stats: friend.stats },
      { key: '2', name: 'Law', type: 'QCK', classes: ['Slasher', 'Cerebral'], combo: 4, stats: friend.stats },
    ];
    const { page } = createPage({ captains: [robin, friend], characters: [robin, friend] });
    const card = () => page.visibleResultCards().find((item) => item.character.id === friend.id);

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, robin);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(1, true);
    expect(card()?.leaderBoosts).toEqual({ hp: 1.5, atk: 10.5 });
    expect(card()?.bonusForms).toEqual(['Luffy']);
    await page.onTierCoverageToggle(2, true);
    expect(card()?.leaderBoosts).toEqual({ hp: 1.625, atk: 22.5 });
    expect(card()?.bonusForms).toEqual([null]);
  });

  it('keeps the combined form of a dual unit whose ability mentions the VS Gauge', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const robin = readShippedCaptain(seed, 3370);
    const friend = createCharacter({
      id: 4597,
      name: 'Van Ogre & Catarina Devon',
      type: 'INT,QCK',
      classes: ['Free Spirit', 'Shooter'],
    });
    friend.detail = readShippedCaptain(seed, 4597).detail;
    friend.forms = [
      { key: '1', name: 'Van Ogre', type: 'INT', classes: ['Free Spirit', 'Shooter'], combo: 4, stats: friend.stats },
      { key: '2', name: 'Catarina Devon', type: 'QCK', classes: ['Free Spirit', 'Slasher'], combo: 4, stats: friend.stats },
    ];
    const { page } = createPage({ captains: [robin, friend], characters: [robin, friend] });
    const card = () => page.visibleResultCards().find((item) => item.character.id === friend.id);

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, robin);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(1, true);
    expect(card()?.bonusForms).toEqual([null]);
    expect(card()?.leaderBoosts?.atk).toBeGreaterThan(3 * 5.25);
  });

  it('keeps a form-only class filter separate from the forms that earn the selected bonus', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const robin = readShippedCaptain(seed, 3370);
    const caesar = readShippedCaptain(seed, 837);
    const target = createCharacter({ id: 4062, type: 'DEX,QCK', classes: ['Slasher', 'Free Spirit'] });
    target.forms = [
      { key: '1', name: 'Roronoa Zoro', type: 'DEX', classes: ['Slasher', 'Driven'], combo: 4, stats: target.stats },
      { key: '2', name: 'Sanji', type: 'QCK', classes: ['Free Spirit', 'Fighter'], combo: 4, stats: target.stats },
    ];
    const { page } = createPage({ captains: [robin, caesar], characters: [robin, caesar, target] });
    const card = () => page.visibleResultCards().find((item) => item.character.id === target.id);

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, robin);
    await page.setTeamSlotCharacter(1, caesar);
    await page.onTierCoverageToggle(1, true);
    expect(card()?.leaderBoosts).toEqual({ hp: 1.2, atk: 3 });
    expect(card()?.formClassMatch).toBeNull();
    expect(card()?.bonusForms).toEqual([null, 'Sanji']);
    await page.onClassFacetChange({ values: ['Driven'], matchMode: 'any' });
    expect(card()?.formClassMatch).toEqual({ classes: ['Driven'], forms: ['Roronoa Zoro'] });
    expect(card()?.bonusForms).toEqual([null, 'Sanji']);
    await page.onTierCoverageToggle(2, true);
    expect(card()?.leaderBoosts).toEqual({ hp: 1.3, atk: 10 });
    expect(card()?.bonusForms).toEqual(['Roronoa Zoro']);
  });

  // 1amndjnucfk. Without a pressed tier of its own, a Boosted Friend Captain gives its normal
  // ability (ATK ×3, HP ×1.2 for Free Spirit), no longer the Boosted ×5 / ×1.3.
  it('keeps a Boosted friend’s normal bonus when the primary Captain has no Boosted tiers', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const captain = readShippedCaptain(seed, 3); // ATK ×1.5 for everyone.
    const friend = readShippedCaptain(seed, 3371);
    const target = createCharacter({ id: 2001, classes: ['Free Spirit'] });
    const { page } = createPage({ captains: [captain, friend], characters: [captain, friend, target] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, captain);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(1, true);

    const card = page.visibleResultCards().find((entry) => entry.character.id === target.id);
    expect(page.showCaptainBoosts()).toBe(true);
    expect(card?.leaderBoosts).toEqual({ hp: 1.2, atk: 4.5 });
  });

  /*
   * 1amndjnucfk (owner, 2026-12-08: the same state). The Friend Captain follows the state of the
   * Captain's tier, not its number: #4034's Tier 4 is Boosted, and #3445 has no Tier 4, so it
   * gives its own Boosted x5 there. Before, it fell back to its normal x3 and the card read x17.25.
   * Tiers 3 and 4 hold only their ATK; the HP x1.25 of their part still applies.
   */
  it.each([
    { tier: 1, hp: 1.25 * 1.2, atk: 4.5 * 3 },
    { tier: 2, hp: 1.25 * 1.3, atk: 5.25 * 5 },
    { tier: 3, hp: 1.25 * 1.2, atk: 5 * 3 },
    { tier: 4, hp: 1.25 * 1.3, atk: 5.75 * 5 },
  ])('gives Friend Captain #3445 the state of #4034’s Tier $tier', async ({ tier, hp, atk }) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const captain = readShippedCaptain(seed, 4034);
    const friend = readShippedCaptain(seed, 3445);
    const target = createCharacter({ id: 2001, type: 'INT', classes: ['Driven'] });
    const { page } = createPage({ captains: [captain, friend], characters: [captain, friend, target] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, captain);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(tier, true);

    const card = page.visibleResultCards().find((entry) => entry.character.id === target.id);
    expect(card?.leaderBoosts?.atk).toBeCloseTo(atk, 10);
    expect(card?.leaderBoosts?.hp).toBeCloseTo(hp, 10);
  });

  /*
   * 1amndjnucfk (owner, 2026-12-08). A tier read from "by 5x instead if ..." holds only its ATK,
   * so the card takes the HP of the same state's tier without a condition: x1.25 for #4034 and
   * x1.5 for #4075 on every tier, as the live site showed before tiers were read.
   */
  it.each([
    { id: 4034, type: 'INT', classes: ['Driven'], tier: 3, hp: 1.25, atk: 5 },
    { id: 4034, type: 'INT', classes: ['Driven'], tier: 4, hp: 1.25, atk: 5.75 },
    { id: 4075, type: 'STR', classes: ['Fighter'], tier: 3, hp: 1.5, atk: 4.25 },
    { id: 4075, type: 'STR', classes: ['Fighter'], tier: 4, hp: 1.5, atk: 5.75 },
  ])('keeps the Captain HP on #$id Tier $tier, which holds only its ATK', async ({
    id, type, classes, tier, hp, atk,
  }) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const leader = readShippedCaptain(seed, id);
    const target = createCharacter({ id: 2001, type, classes });
    const { page } = createPage({ captains: [leader], characters: [leader, target] });
    const boosts = () =>
      page.visibleResultCards().find((card) => card.character.id === target.id)?.leaderBoosts;

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(tier, true);
    expect(boosts()).toEqual({ hp, atk });
    // In both seats, the same tier twice.
    await page.setTeamSlotCharacter(1, leader);
    expect(boosts()?.hp).toBeCloseTo(hp * hp, 10);
    expect(boosts()?.atk).toBeCloseTo(atk * atk, 10);
  });

  /*
   * 1amndjnucfk (owner, 2026-12-08). The missing HP comes from the tier of the SAME state without a
   * condition, and only when that tier covers the card. A made-up Captain whose two states have
   * different HP and scopes, since #4034 and #4075 cannot tell these apart.
   */
  it.each([
    { tier: 3, classes: ['Slasher'], hp: 1.2, atk: 3.5 },
    { tier: 4, classes: ['Slasher'], hp: 1.5, atk: 5.5 },
    // Tier 1 boosts Slashers only, so a Striker gets no HP from it.
    { tier: 3, classes: ['Striker'], hp: 0, atk: 3.5 },
  ])('lends Tier $tier the HP of its own state’s tier without a condition ($classes)', async ({
    tier, classes, hp, atk,
  }) => {
    const subsetTier = (
      tierNumber: number,
      boosted: boolean,
      orb: boolean,
      tierClasses: string[],
      atkBoost: number,
      hpBoost?: number,
    ) => ({
      tier: tierNumber,
      kind: tierNumber === 1 ? ('baseline' as const) : ('conditional' as const),
      scope: 'subset' as const,
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: tierClasses,
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [
        ...(boosted
          ? [{ kind: 'captain-branch-state' as const, branchLabel: 'Boosted Ability', rawClause: 'Boosted Ability:' }]
          : []),
        ...(orb ? [{ kind: 'other' as const, rawClause: 'if they have a beneficial orb' }] : []),
      ],
      clauses: [`Boosts ATK of ${tierClasses.join(' and ')} characters by ${atkBoost}x`],
      atkBoost,
      ...(hpBoost === undefined ? {} : { hpBoost }),
    });
    const leader = createCharacter({
      id: 9201,
      captainAbility: 'Normal ability. Boosted Ability: Boosted ability.',
    });
    leader.detail.captainAbilityCoverage = {
      entries: [
        {
          key: 'captain',
          label: 'Captain Ability',
          tiers: [
            subsetTier(1, false, false, ['Slasher'], 3, 1.2),
            subsetTier(2, true, false, ['Slasher', 'Striker'], 5, 1.5),
            subsetTier(3, false, true, ['Slasher', 'Striker'], 3.5),
            subsetTier(4, true, true, ['Slasher', 'Striker'], 5.5),
          ],
        },
      ],
    };
    const target = createCharacter({ id: 2001, classes });
    const { page } = createPage({ captains: [leader], characters: [leader, target] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(tier, true);

    const card = page.visibleResultCards().find((entry) => entry.character.id === target.id);
    expect(card?.leaderBoosts).toEqual({ hp, atk });
  });

  /*
   * 1amndjnucfk. In the Boosted state the Friend Captain gives its first Boosted tier that covers
   * the card: #3097's Boosted tiers do not cover a [STR] Slasher, so it gives nothing there, and
   * #4034's first one is Tier 2 (x5.25), not its stronger Tier 4 (x5.75 with a beneficial orb).
   * #2881's Boosted Ability boosts [STR], [QCK] and [PSY] only, so a [DEX] Cerebral card gets
   * nothing from it in that state, though its normal ability boosts Cerebral (a known limit).
   */
  it.each([
    { friendId: 3097, type: 'STR', classes: ['Slasher'], hp: 1.3, atk: 5 },
    { friendId: 4034, type: 'INT', classes: ['Driven'], hp: 1.3 * 1.25, atk: 5 * 5.25 },
    { friendId: 2881, type: 'DEX', classes: ['Cerebral'], hp: 1.3, atk: 5 },
  ])('gives #3445’s Boosted Tier 2 the first covering Boosted tier of Friend Captain #$friendId', async ({
    friendId, type, classes, hp, atk,
  }) => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const captain = readShippedCaptain(seed, 3445);
    const friend = readShippedCaptain(seed, friendId);
    const target = createCharacter({ id: 2001, type, classes });
    const { page } = createPage({ captains: [captain, friend], characters: [captain, friend, target] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, captain);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(2, true);

    const card = page.visibleResultCards().find((entry) => entry.character.id === target.id);
    expect(card?.leaderBoosts?.atk).toBeCloseTo(atk, 10);
    expect(card?.leaderBoosts?.hp).toBeCloseTo(hp, 10);
  });

  // 1amndjnucfk. The strongest pressed tier is chosen with the Friend Captain's boost included:
  // #2881's Tier 1 alone is the stronger Captain tier here, but its Tier 2 with #3445's Boosted x5
  // is the stronger total.
  it('chooses the strongest pressed tier with the Friend Captain boost included', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const captain = readShippedCaptain(seed, 2881);
    const friend = readShippedCaptain(seed, 3445);
    const target = createCharacter({ id: 2001, type: 'STR', classes: ['Cerebral'] });
    const { page } = createPage({ captains: [captain, friend], characters: [captain, friend, target] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, captain);
    await page.setTeamSlotCharacter(1, friend);
    await page.onTierCoverageToggle(1, true);
    await page.onTierCoverageToggle(2, true);

    const card = page.visibleResultCards().find((entry) => entry.character.id === target.id);
    expect(card?.leaderBoosts?.atk).toBeCloseTo(11.25, 10);
    expect(card?.leaderBoosts?.hp).toBeCloseTo(1.3, 10);
  });

  // 1amndjnucfk. Only a Captain with a Boosted tier takes the pressed-tier path: #2073's tiers are
  // Gear states, so its card keeps the numbers it always had and names no form.
  it('keeps the usual numbers for a Captain whose tiers are other states (#2073)', async () => {
    const seed = readFileSync(resolve('public/assets/data/optc-seed.sql'), 'utf8');
    const leader = readShippedCaptain(seed, 2073);
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(1, true);

    const card = page.visibleResultCards().find((entry) => entry.character.id === leader.id);
    expect(card?.leaderBoosts).toEqual({ hp: 1.25, atk: 4 });
    expect(card?.bonusForms).toBeNull();
  });

  it('opens one cost hint at a time and closes it on a second press', async () => {
    const { page } = createPage();

    expect(page.openResultCostHint()).toBeNull();

    page.toggleResultCostHint(2001);
    expect(page.openResultCostHint()).toBe(2001);

    page.toggleResultCostHint(2002);
    expect(page.openResultCostHint()).toBe(2002);

    page.toggleResultCostHint(2002);
    expect(page.openResultCostHint()).toBeNull();
  });

  it('labels each leader seat with what pressing it would do', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Seat Label Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const other = createCharacter({
      id: 1002,
      name: 'Other Leader',
      captainAbility: 'Boosts ATK of all characters by 4x.',
    });
    const { page } = createPage({
      captains: [leader, other],
      characters: [leader, other],
    });

    await page.ngOnInit();

    const [emptyCaptainSeat] = page.leaderSlotOptions(leader);

    expect(page.leaderSlotOptionLabel(emptyCaptainSeat!)).toContain('leaderSlotPicker.empty');

    await page.setTeamSlotCharacter(0, leader);

    const [ownSeat] = page.leaderSlotOptions(leader);
    const [replaceSeat] = page.leaderSlotOptions(other);

    expect(page.leaderSlotOptionLabel(ownSeat!)).toContain('leaderSlotPicker.alreadyHere');
    expect(page.leaderSlotOptionLabel(replaceSeat!)).toContain('leaderSlotPicker.replaces');
  });

  it('parks the in-progress team so opening a character does not lose it', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Draft Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const sub = createCharacter({ id: 2001, name: 'Draft Sub' });
    const { page } = createPage({ captains: [leader], characters: [leader, sub] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.setTeamSlotCharacter(2, sub);

    // A second page instance is what coming back from /characters/:id gives us.
    const { page: returned } = createPage({ captains: [leader], characters: [leader, sub] });

    await returned.ngOnInit();

    expect(returned.selectedTeamSlots()[0]?.id).toBe(1001);
    expect(returned.selectedTeamSlots()[2]?.id).toBe(2001);
    expect(returned.selectedCaptainDetail()?.id).toBe(1001);
  });

  it('drops the parked team once every slot is cleared', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Cleared Draft Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.clearTeamSlot(0);

    const { page: returned } = createPage({ captains: [leader], characters: [leader] });

    await returned.ngOnInit();

    expect(returned.selectedTeamSlots().every((slot) => slot === null)).toBe(true);
  });

  it('keeps the typed search when the Captain is set or cleared', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Search Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const other = createCharacter({ id: 2001, name: 'Search Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, other],
    });

    await page.ngOnInit();
    await page.onSearchChange({ detail: { value: 'Search' } } as CustomEvent<{ value: string }>);

    await page.setTeamSlotCharacter(0, leader);
    expect(page.searchTerm()).toBe('Search');

    await page.clearTeamSlot(0);
    expect(page.searchTerm()).toBe('Search');
  });

  it('filters covered character results by search text and favorite state', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Beta',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const favoriteCharacter = createCharacter({ id: 2001, name: 'Ace Candidate' });
    const hiddenCharacter = createCharacter({ id: 2002, name: 'Luffy Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, favoriteCharacter, hiddenCharacter],
      favoriteIds: [2001],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onSearchChange({ detail: { value: 'luffy' } } as CustomEvent<{ value?: string | null }>);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Luffy Candidate']);

    await page.onSearchChange({ detail: { value: '' } } as CustomEvent<{ value?: string | null }>);
    await page.onFavoritesOnlyFilterChange(true);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Ace Candidate']);

    await page.onHideFavoritesFilterChange(true);
    expect(page.favoritesOnly()).toBe(false);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Luffy Candidate',
      'Leader Beta',
    ]);
  });

  it('filters covered character results by type, class, and individual cost range', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Result Filters',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const dexFighter = createCharacter({
      id: 2001,
      name: 'DEX Fighter Candidate',
      type: 'DEX',
      classes: ['Fighter', 'Slasher'],
      cost: 20,
    });
    const strFighter = createCharacter({
      id: 2002,
      name: 'STR Fighter Candidate',
      type: 'STR',
      classes: ['Fighter', 'Slasher'],
      cost: 20,
    });
    const dexShooter = createCharacter({
      id: 2003,
      name: 'DEX Shooter Candidate',
      type: 'DEX',
      classes: ['Shooter', 'Cerebral'],
      cost: 20,
    });
    const expensiveDexFighter = createCharacter({
      id: 2004,
      name: 'Expensive DEX Fighter Candidate',
      type: 'DEX',
      classes: ['Fighter', 'Slasher'],
      cost: 60,
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, dexFighter, strFighter, dexShooter, expensiveDexFighter],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTypeFacetChange({ values: ['DEX'], matchMode: 'any' });
    await page.onClassFacetChange({ values: ['Fighter'], matchMode: 'any' });
    await page.onCoverageCostRangeChange('min', '10');
    await page.onCoverageCostRangeChange('max', '30');

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'DEX Fighter Candidate',
    ]);

    // The facet control's own Clear button emits an empty selection: that is
    // this page's only clear path for type/class.
    await page.onTypeFacetChange({ values: [], matchMode: 'any' });
    await page.onClassFacetChange({ values: [], matchMode: 'any' });
    await page.onCoverageCostRangeChange('min', null);
    await page.onCoverageCostRangeChange('max', null);

    expect(page.typeFacet()).toEqual({ values: [], matchMode: 'any' });
    expect(page.classFacet()).toEqual({ values: [], matchMode: 'any' });
    expect(page.coverageCostRange()).toEqual({ min: null, max: null });
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(
      expect.arrayContaining([
        'DEX Fighter Candidate',
        'STR Fighter Candidate',
        'DEX Shooter Candidate',
        'Expensive DEX Fighter Candidate',
      ]),
    );
  });

  it('treats a two-value class facet in all mode as an intersection, not a union', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Class Facet',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const both = createCharacter({
      id: 2001,
      name: 'Fighter Slasher',
      classes: ['Fighter', 'Slasher'],
    });
    const fighterOnly = createCharacter({
      id: 2002,
      name: 'Fighter Shooter',
      classes: ['Fighter', 'Shooter'],
    });
    const slasherOnly = createCharacter({
      id: 2003,
      name: 'Slasher Striker',
      classes: ['Slasher', 'Striker'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, both, fighterOnly, slasherOnly],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    await page.onClassFacetChange({ values: ['Fighter', 'Slasher'], matchMode: 'any' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['Fighter Shooter', 'Fighter Slasher', 'Leader Class Facet', 'Slasher Striker']);

    await page.onClassFacetChange({ values: ['Fighter', 'Slasher'], matchMode: 'all' });
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Fighter Slasher',
      'Leader Class Facet',
    ]);
  });

  it('finds a dual-type character by either of its types regardless of stored order', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Dual Type',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    // The dataset stores the same pair in BOTH orders, so an exact-string
    // comparison on `type` would find one of these two and miss the other.
    const intPsy = createCharacter({ id: 2001, name: 'INT PSY Candidate', type: 'INT,PSY' });
    const psyInt = createCharacter({ id: 2002, name: 'PSY INT Candidate', type: 'PSY,INT' });
    const strOnly = createCharacter({ id: 2003, name: 'STR Candidate', type: 'STR' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, intPsy, psyInt, strOnly],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    await page.onTypeFacetChange({ values: ['PSY'], matchMode: 'any' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['INT PSY Candidate', 'PSY INT Candidate']);

    await page.onTypeFacetChange({ values: ['INT'], matchMode: 'any' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['INT PSY Candidate', 'PSY INT Candidate']);

    // A dual-type character really does hold both, so `all` over the pair is a
    // satisfiable query on this facet — not a degenerate one.
    await page.onTypeFacetChange({ values: ['INT', 'PSY'], matchMode: 'all' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['INT PSY Candidate', 'PSY INT Candidate']);
  });

  it('applies no type or class gate while both facets are empty', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Empty Facets',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const dex = createCharacter({ id: 2001, name: 'DEX Candidate', type: 'DEX' });
    const qck = createCharacter({
      id: 2002,
      name: 'QCK Candidate',
      type: 'QCK',
      classes: ['Cerebral'],
    });
    const { page } = createPage({ captains: [leader], characters: [leader, dex, qck] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.typeFacet()).toEqual({ values: [], matchMode: 'any' });
    expect(page.classFacet()).toEqual({ values: [], matchMode: 'any' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['DEX Candidate', 'Leader Empty Facets', 'QCK Candidate']);

    // An empty selection whose mode happens to be `all` is still no filter.
    await page.onTypeFacetChange({ values: [], matchMode: 'all' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['DEX Candidate', 'Leader Empty Facets', 'QCK Candidate']);
  });

  it('supplies a live per-facet match count from the loaded catalog', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Match Count',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      type: 'STR',
      classes: ['Striker'],
    });
    const dexFighter = createCharacter({
      id: 2001,
      name: 'DEX Fighter',
      type: 'DEX',
      classes: ['Fighter', 'Slasher'],
    });
    const dexShooter = createCharacter({
      id: 2002,
      name: 'DEX Shooter',
      type: 'DEX',
      classes: ['Shooter'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, dexFighter, dexShooter],
    });

    await page.ngOnInit();

    // No selection => the count is the whole catalog, so the control never
    // renders a misleading zero before the user has chosen anything.
    expect(page.typeFacetMatchCount()).toBe(3);
    expect(page.classFacetMatchCount()).toBe(3);

    await page.onTypeFacetChange({ values: ['DEX'], matchMode: 'any' });
    expect(page.typeFacetMatchCount()).toBe(2);

    await page.onClassFacetChange({ values: ['Fighter', 'Slasher'], matchMode: 'all' });
    expect(page.classFacetMatchCount()).toBe(1);

    // A satisfiable `all` pair that simply matches nothing: a real query, and
    // the evidence the control needs before it may claim disjointness.
    await page.onClassFacetChange({ values: ['Fighter', 'Striker'], matchMode: 'all' });
    expect(page.classFacetMatchCount()).toBe(0);
  });

  it('restores every result card when the facet controls emit their cleared selection', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Facet Clear',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const dexFighter = createCharacter({
      id: 2001,
      name: 'DEX Fighter Clearable',
      type: 'DEX',
      classes: ['Fighter'],
    });
    const qckShooter = createCharacter({
      id: 2002,
      name: 'QCK Shooter Clearable',
      type: 'QCK',
      classes: ['Shooter'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, dexFighter, qckShooter],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    await page.onTypeFacetChange({ values: ['DEX'], matchMode: 'any' });
    await page.onClassFacetChange({ values: ['Fighter'], matchMode: 'any' });
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'DEX Fighter Clearable',
      'Leader Facet Clear',
    ]);

    // This page has no clear-all button; `clear()` inside each control is the
    // only reset path, and it arrives here as an empty selection.
    await page.onTypeFacetChange({ values: [], matchMode: 'any' });
    await page.onClassFacetChange({ values: [], matchMode: 'any' });

    expect(page.typeFacet()).toEqual({ values: [], matchMode: 'any' });
    expect(page.classFacet()).toEqual({ values: [], matchMode: 'any' });
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['DEX Fighter Clearable', 'Leader Facet Clear', 'QCK Shooter Clearable']);
  });

  it('filters result characters by selected character tags (matches any selected tag)', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Filter',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const strawHat = createCharacter({
      id: 2001,
      name: 'Straw Hat Candidate',
      characterTags: ['Straw Hat Pirates'],
    });
    const worstGen = createCharacter({
      id: 2002,
      name: 'Worst Generation Candidate',
      characterTags: ['Worst Generation'],
    });
    const untagged = createCharacter({
      id: 2003,
      name: 'Untagged Candidate',
      characterTags: [],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, strawHat, worstGen, untagged],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.availableCharacterTags()).toEqual(['Straw Hat Pirates', 'Worst Generation']);

    await page.saveCharacterTagSetSelection(
      createSelection([createCharacterTagSet(['Straw Hat Pirates'], 'any', 'set-1')]),
    );
    expect(page.selectedCharacterTags()).toEqual(['Straw Hat Pirates']);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Straw Hat Candidate']);

    await page.saveCharacterTagSetSelection(
      createSelection([
        createCharacterTagSet(['Straw Hat Pirates', 'Worst Generation'], 'any', 'set-1'),
      ]),
    );
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['Straw Hat Candidate', 'Worst Generation Candidate']);

    await page.saveCharacterTagSetSelection(
      createSelection([createCharacterTagSet(['Worst Generation'], 'any', 'set-1')]),
    );
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Worst Generation Candidate',
    ]);

    await page.clearSelectedCharacterTags();
    expect(page.selectedCharacterTags()).toEqual([]);
    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual([
      'Leader Tag Filter',
      'Straw Hat Candidate',
      'Untagged Candidate',
      'Worst Generation Candidate',
    ]);
  });

  it('ANDs character tag groups while ORing the tags inside one group', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Groups',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const strawHatInDressrosa = createCharacter({
      id: 2001,
      name: 'Straw Hat In Dressrosa',
      characterTags: ['Straw Hat Pirates', 'Dressrosa'],
    });
    const heartPirateInDressrosa = createCharacter({
      id: 2002,
      name: 'Heart Pirate In Dressrosa',
      characterTags: ['Heart Pirates', 'Dressrosa'],
    });
    const strawHatElsewhere = createCharacter({
      id: 2003,
      name: 'Straw Hat Elsewhere',
      characterTags: ['Straw Hat Pirates', 'Land of Wano Arc'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, strawHatInDressrosa, heartPirateInDressrosa, strawHatElsewhere],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    // (Straw Hat Pirates OR Heart Pirates) AND (Dressrosa)
    await page.saveCharacterTagSetSelection(
      createSelection([
        createCharacterTagSet(['Straw Hat Pirates', 'Heart Pirates'], 'any', 'crew'),
        createCharacterTagSet(['Dressrosa'], 'any', 'arc'),
      ]),
    );

    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['Heart Pirate In Dressrosa', 'Straw Hat In Dressrosa']);

    // Loosening the cross-group join to OR re-admits the Wano Straw Hat.
    await page.saveCharacterTagSetSelection(
      createSelection(
        [
          createCharacterTagSet(['Straw Hat Pirates', 'Heart Pirates'], 'any', 'crew'),
          createCharacterTagSet(['Dressrosa'], 'any', 'arc'),
        ],
        'any',
      ),
    );

    expect(
      page
        .visibleResultCards()
        .map((card) => card.character.name)
        .sort(),
    ).toEqual(['Heart Pirate In Dressrosa', 'Straw Hat Elsewhere', 'Straw Hat In Dressrosa']);
  });

  it('requires every tag in a group when that group uses the all operator', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag All',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const bothTags = createCharacter({
      id: 2001,
      name: 'Both Tags Candidate',
      characterTags: ['Straw Hat Pirates', 'Worst Generation'],
    });
    const oneTag = createCharacter({
      id: 2002,
      name: 'One Tag Candidate',
      characterTags: ['Straw Hat Pirates'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, bothTags, oneTag],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    await page.saveCharacterTagSetSelection(
      createSelection([
        createCharacterTagSet(['Straw Hat Pirates', 'Worst Generation'], 'all', 'set-1'),
      ]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Both Tags Candidate']);
  });

  it('matches character tags case-insensitively without rewriting the stored casing', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Case',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const strawHat = createCharacter({
      id: 2001,
      name: 'Straw Hat Candidate',
      characterTags: ['Straw Hat Pirates'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, strawHat],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    await page.saveCharacterTagSetSelection(
      createSelection([createCharacterTagSet(['  straw hat pirates '], 'any', 'set-1')]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Straw Hat Candidate']);
    // Trimmed, but never case-folded: persisted user tags must not shift.
    expect(page.selectedCharacterTags()).toEqual(['straw hat pirates']);
    expect(page.characterTagSetSelection().sets[0]?.tags).toEqual(['straw hat pirates']);
  });

  it('keeps the tag groups in the modal and reports them only through the trigger label', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Chips',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const strawHat = createCharacter({
      id: 2001,
      name: 'Straw Hat Candidate',
      characterTags: ['Straw Hat Pirates', 'Dressrosa'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, strawHat],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.hasSelectedCharacterTags()).toBe(false);
    expect(page.characterTagFilterTriggerLabel()).toBe('Choose character tags');
    expect(page.characterTagFilterSupportText()).toBe('Group tags with OR inside a group.');

    await page.saveCharacterTagSetSelection(
      createSelection([
        createCharacterTagSet(['Straw Hat Pirates', 'Heart Pirates'], 'any', 'crew'),
        createCharacterTagSet(['Dressrosa'], 'all', 'arc'),
      ]),
    );

    expect(page.hasSelectedCharacterTags()).toBe(true);
    // The page no longer echoes the groups as chips; the trigger label is the
    // only on-page trace, and the groups themselves live inside the modal.
    expect(page.characterTagFilterTriggerLabel()).toBe('3 tag(s) in 2 group(s)');
    expect(page.characterTagFilterSupportText()).toBe('Matches every tag group.');
    expect(page.characterTagSetSelection().sets.map((set) => set.id)).toEqual(['crew', 'arc']);

    // Dropping one group is now a save from the modal, not a chip press.
    await page.saveCharacterTagSetSelection(
      createSelection([createCharacterTagSet(['Dressrosa'], 'all', 'arc')]),
    );

    expect(page.characterTagSetSelection().sets.map((set) => set.id)).toEqual(['arc']);
    expect(page.characterTagFilterTriggerLabel()).toBe('1 tag(s) in 1 group(s)');
    expect(page.selectedCharacterTags()).toEqual(['Dressrosa']);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Straw Hat Candidate']);
  });

  it('opens the tag-set picker only once the dataset actually has tags', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Picker',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const untagged = createCharacter({ id: 2001, name: 'Untagged Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, untagged],
    });

    await page.ngOnInit();

    expect(page.availableCharacterTags()).toEqual([]);

    page.openCharacterTagSetPicker();
    expect(page.characterTagSetPickerOpen()).toBe(false);

    page.availableCharacterTags.set(['Straw Hat Pirates']);
    page.openCharacterTagSetPicker();
    expect(page.characterTagSetPickerOpen()).toBe(true);

    page.closeCharacterTagSetPicker();
    expect(page.characterTagSetPickerOpen()).toBe(false);
  });

  it('indexes character ids per tag so the picker can preview match counts', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Index',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      characterTags: ['Straw Hat Pirates'],
    });
    const strawHat = createCharacter({
      id: 2001,
      name: 'Straw Hat Candidate',
      characterTags: ['Straw Hat Pirates', '  Dressrosa  '],
    });
    const untagged = createCharacter({ id: 2002, name: 'Untagged Candidate', characterTags: [''] });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, strawHat, untagged],
    });

    await page.ngOnInit();

    const matchIndex = page.characterTagMatchIndex();

    expect(matchIndex.get('straw hat pirates')).toEqual([1001, 2001]);
    expect(matchIndex.get('dressrosa')).toEqual([2001]);
    expect(matchIndex.has('')).toBe(false);
  });

  it('preloads both tag-set picker scopes before either modal can open', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Scope',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const { page, i18n } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();

    expect(i18n.preloadScope).toHaveBeenCalledWith('character-tag-sets');
    // The page renders both pickers, so skipping either scope leaves that
    // modal rendering raw i18n keys on first open.
    expect(i18n.preloadScope).toHaveBeenCalledWith('ability-tag-sets');
  });

  it('degrades to no character tags when the repository tag lookup rejects', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Reject',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      characterTags: ['Straw Hat Pirates'],
    });
    const { page, repository } = createPage({
      captains: [leader],
      characters: [leader],
    });
    repository.getAvailableCharacterTags.mockRejectedValueOnce(new Error('tag lookup failed'));

    await expect(page.ngOnInit()).resolves.toBeUndefined();

    expect(page.availableCharacterTags()).toEqual([]);
    expect(page.loading()).toBe(false);
  });

  it('degrades to no character tags when the repository lacks a tag lookup method', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Missing',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      characterTags: ['Straw Hat Pirates'],
    });
    const { page, repository } = createPage({
      captains: [leader],
      characters: [leader],
    });
    (repository as { getAvailableCharacterTags?: unknown }).getAvailableCharacterTags = undefined;

    await expect(page.ngOnInit()).resolves.toBeUndefined();

    expect(page.availableCharacterTags()).toEqual([]);
  });

  it('limits covered character results to the selected character box', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Box Scope',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const inBoxCharacter = createCharacter({ id: 2001, name: 'In Box Candidate' });
    const outsideBoxCharacter = createCharacter({ id: 2002, name: 'Outside Box Candidate' });
    const { page, userState } = createPage({
      captains: [leader],
      characters: [leader, inBoxCharacter, outsideBoxCharacter],
      characterBoxes: [createCharacterBox('box-1', 'Coverage Box', [2001])],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(userState.readyCharacterBoxes).toHaveBeenCalledOnce();
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Outside Box Candidate',
      'In Box Candidate',
      'Leader Box Scope',
    ]);

    await page.onCharacterBoxChange({
      detail: { value: 'box-1' },
    } as CustomEvent<{ value?: string | null }>);

    expect(page.selectedCharacterBox()?.name).toBe('Coverage Box');
    expect(page.selectedCharacterBoxIds()).toEqual([2001]);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['In Box Candidate']);
    expect(selectedCharacterBoxSupportText(page)).toBe(
      'captain-coverage.filters.characterBox.support.withCount',
    );
  });

  it('intersects favorites-only results with the selected character box', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Favorite Box',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const favoriteInBox = createCharacter({ id: 2001, name: 'Favorite Candidate' });
    const nonFavoriteInBox = createCharacter({ id: 2002, name: 'Plain Candidate' });
    const favoriteOutsideBox = createCharacter({ id: 2003, name: 'Outside Favorite' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, favoriteInBox, nonFavoriteInBox, favoriteOutsideBox],
      favoriteIds: [2001, 2003],
      characterBoxes: [createCharacterBox('box-1', 'Favorite Box', [2001, 2002])],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onCharacterBoxChange({
      detail: { value: 'box-1' },
    } as CustomEvent<{ value?: string | null }>);
    await page.onFavoritesOnlyFilterChange(true);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Favorite Candidate']);
    // The support line under the box select is the rendered readout of the
    // favourite count, and `characterBoxFilterOptions` is the member that
    // reaches it - `app-character-filter-row` prints the selected option's
    // `supportText` (character-filter-row.component.ts).
    expect(selectedCharacterBoxSupportText(page)).toBe(
      'captain-coverage.filters.characterBox.support.withFavorites',
    );
  });

  it('returns no covered results when the selected character box is empty', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Empty Box',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const coveredCharacter = createCharacter({ id: 2001, name: 'Covered Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, coveredCharacter],
      characterBoxes: [createCharacterBox('empty-box', 'Empty Box', [])],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards()).toHaveLength(2);

    await page.onCharacterBoxChange({
      detail: { value: 'empty-box' },
    } as CustomEvent<{ value?: string | null }>);

    expect(page.selectedCharacterBox()?.name).toBe('Empty Box');
    expect(page.visibleResultCards()).toEqual([]);
    expect(page.totalMatchingCharacters()).toBe(0);
  });

  /*
   * 869exmktc. The empty state blamed "team slots, cost budget, search, favorites, and ability
   * filters" whatever emptied the list, and offered no way back.
   */
  it('names the filters that emptied the list, and clears them all from there', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Empty Box',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const coveredCharacter = createCharacter({ id: 2001, name: 'Covered Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, coveredCharacter],
      characterBoxes: [createCharacterBox('empty-box', 'Empty Box', [])],
    });
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/captain-coverage/captain-coverage.page.html'),
      'utf8',
    );
    const emptyState = template.indexOf("t('empty.noResults.title')");
    const resultList = template.indexOf('class="captain-result-list"');

    // One clear-all, and it lives in the empty state only.
    expect(template.split('clearAllFilters()')).toHaveLength(2);
    expect(template.indexOf('clearAllFilters()')).toBeGreaterThan(emptyState);
    expect(template.indexOf('clearAllFilters()')).toBeLessThan(resultList);

    await page.ngOnInit();
    expect(page.activeFilterLabels()).toEqual([]);
    expect(page.emptyResultsCopy()).toBe('captain-coverage.empty.noResults.noFilters');

    await page.onCharacterBoxChange({
      detail: { value: 'empty-box' },
    } as CustomEvent<{ value?: string | null }>);
    await page.onRequireSuperTandemPresenceChange({
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);

    expect(page.totalMatchingCharacters()).toBe(0);
    expect(page.activeFilterLabels()).toEqual([
      'captain-coverage.filters.characterBox.label',
      'Super Tandem',
    ]);
    expect(page.emptyResultsCopy()).toBe(
      'No character matches these filters: captain-coverage.filters.characterBox.label, Super Tandem.',
    );

    await page.clearAllFilters();

    expect(page.selectedCharacterBox()).toBeNull();
    expect(page.requireSuperTandemPresence()).toBe(false);
    expect(page.activeFilterLabels()).toEqual([]);
    expect(page.totalMatchingCharacters()).toBe(2);
  });

  it('clears missing selected character box ids when character boxes are loaded', async () => {
    const { page } = createPage({
      characterBoxes: [createCharacterBox('box-1', 'Available Box', [2001])],
    });

    page.selectedCharacterBoxId.set('deleted-box');

    await page.ngOnInit();

    expect(page.selectedCharacterBoxId()).toBeNull();
    expect(page.selectedCharacterBox()).toBeNull();
  });

  it('lists characters that conflict with the team or miss the budget, with no sub seat', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Gamma',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      cost: 60,
      partyConflictKeys: ['gamma-leader'],
    });
    const fittingCharacter = createCharacter({ id: 2001, name: 'Fitting Candidate', cost: 40 });
    const expensiveCharacter = createCharacter({
      id: 2002,
      name: 'Expensive Candidate',
      cost: 41,
    });
    const conflictingCharacter = createCharacter({
      id: 2003,
      name: 'Conflict Candidate',
      cost: 20,
      partyConflictKeys: ['gamma-leader'],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, fittingCharacter, expensiveCharacter, conflictingCharacter],
    });

    await page.ngOnInit();
    page.onMaxTotalCostChange({ detail: { value: '100' } } as CustomEvent<{ value: string }>);
    await page.setTeamSlotCharacter(0, leader);

    const byName = new Map(page.visibleResultCards().map((card) => [card.character.name, card]));

    expect([...byName.keys()].sort()).toEqual([
      'Conflict Candidate',
      'Expensive Candidate',
      'Fitting Candidate',
      'Leader Gamma',
    ]);
    expect(byName.get('Fitting Candidate')?.assignableSlotIndex).toBe(2);
    expect(byName.get('Expensive Candidate')?.assignableSlotIndex).toBeNull();
    expect(byName.get('Conflict Candidate')?.assignableSlotIndex).toBeNull();
  });

  it('filters captain coverage results to characters matching any selected ability', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Delta',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const bindReducer = createCharacter({
      id: 2001,
      name: 'Bind Reducer',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const orbBooster = createCharacter({
      id: 2002,
      name: 'Orb Booster',
      builderAbilities: [createBuilderAbility('boost_orb', 'Boost Orb Effects', 'specialText')],
    });
    const unmatchedCharacter = createCharacter({ id: 2003, name: 'No Utility' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, bindReducer, orbBooster, unmatchedCharacter],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001]),
        createAbilityCatalogItem('boost_orb', 'Boost Orb Effects', 'special', [2002]),
      ]),
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'No Utility',
      'Orb Booster',
      'Bind Reducer',
      'Leader Delta',
    ]);

    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind', 'boost_orb'] }]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Orb Booster',
      'Bind Reducer',
    ]);
    expect(page.visibleResultCards().map((card) => card.abilityMatchCount)).toEqual([1, 1]);
    expect(page.hasSelectedAbilityTags()).toBe(true);
    expect(page.tagSetSelection().sets).toHaveLength(1);
  });

  it('ANDs separate tag sets and ORs the tags inside one set', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Tag Sets',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const bothMatcher = createCharacter({ id: 2001, name: 'Both Matcher' });
    const bindOnly = createCharacter({ id: 2002, name: 'Bind Only' });
    const orbOnly = createCharacter({ id: 2003, name: 'Orb Only' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, bothMatcher, bindOnly, orbOnly],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001, 2002]),
        createAbilityCatalogItem('boost_orb', 'Boost Orb Effects', 'special', [2001, 2003]),
      ]),
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind', 'boost_orb'] }]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Orb Only',
      'Bind Only',
      'Both Matcher',
    ]);

    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind'] }, { abilityKeys: ['boost_orb'] }]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Both Matcher']);

    await page.saveAbilityTagSetSelection(
      createTagSetSelection(
        [{ abilityKeys: ['remove_bind'] }, { abilityKeys: ['boost_orb'] }],
        'any',
      ),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Orb Only',
      'Bind Only',
      'Both Matcher',
    ]);
  });

  it('requires every tag of a set when that set uses the all operator', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Set Operator',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const bothMatcher = createCharacter({ id: 2001, name: 'Both Matcher' });
    const bindOnly = createCharacter({ id: 2002, name: 'Bind Only' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, bothMatcher, bindOnly],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001, 2002]),
        createAbilityCatalogItem('boost_orb', 'Boost Orb Effects', 'special', [2001]),
      ]),
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind', 'boost_orb'], operator: 'all' }]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Both Matcher']);
  });

  it('filters covered results to characters with Super Tandem data when enabled', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Super Tandem Filter',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const superTandemCandidate = createCharacter({
      id: 2001,
      name: 'Structured Super Tandem',
      superTandemData: {
        requirement: 'On the last stage',
        levels: [{ level: 5, effect: 'Boosts Tandem ATK by 2.5x.' }],
        criteria: null,
      },
    });
    const noSuperTandemCandidate = createCharacter({
      id: 2002,
      name: 'No Super Tandem',
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, superTandemCandidate, noSuperTandemCandidate],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'No Super Tandem',
      'Structured Super Tandem',
      'Leader Super Tandem Filter',
    ]);

    await page.onRequireSuperTandemPresenceChange({
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Structured Super Tandem',
    ]);
  });

  it('filters covered results to characters with Super Type or Super Class data when enabled', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Super Types Classes Filter',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const superTypeCandidate = createCharacter({
      id: 2001,
      name: 'Structured Super Type',
      superType: { specialEffect: 'Changes DEX characters to Super DEX.' },
    });
    const superClassCandidate = createCharacter({
      id: 2002,
      name: 'Structured Super Class',
      superClass: { specialEffect: 'Transforms Fighter characters into Super Fighter characters.' },
    });
    const noSuperTypesClassesCandidate = createCharacter({
      id: 2003,
      name: 'No Super Types Classes',
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, superTypeCandidate, superClassCandidate, noSuperTypesClassesCandidate],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'No Super Types Classes',
      'Structured Super Class',
      'Structured Super Type',
      'Leader Super Types Classes Filter',
    ]);

    await page.onRequireSuperTypesClassesPresenceChange({
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Structured Super Class',
      'Structured Super Type',
    ]);
  });

  it('shows all assignable characters before selecting a Captain', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Free Browse',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const firstCandidate = createCharacter({ id: 2001, name: 'First Browse Candidate' });
    const secondCandidate = createCharacter({ id: 2002, name: 'Second Browse Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [firstCandidate, secondCandidate],
    });

    await page.ngOnInit();

    expect(page.selectedCaptainDetail()).toBeNull();
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Second Browse Candidate',
      'First Browse Candidate',
    ]);
    expect(page.visibleResultCards().map((card) => card.coverage)).toEqual([null, null]);
    expect(page.totalMatchingCharacters()).toBe(2);
  });

  it('adds a no-Captain result to the first compatible empty sub slot', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Free Assign',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const firstCandidate = createCharacter({ id: 2001, name: 'First Assign Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [firstCandidate],
    });

    await page.ngOnInit();
    page.assignCharacterFromResult(page.visibleResultCards()[0]!);

    expect(page.selectedCaptainDetail()).toBeNull();
    expect(page.selectedTeamSlots()[0] ?? null).toBeNull();
    expect(page.selectedTeamSlots()[2]?.id).toBe(2001);
  });

  it('filters no-Captain results by Super Tandem and Super Types/Classes presence', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Free Super Filters',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const tandemOnly = createCharacter({
      id: 2001,
      name: 'Tandem Only',
      superTandemData: {
        requirement: 'On the last stage',
        levels: [{ level: 5, effect: 'Boosts Tandem ATK by 2.5x.' }],
        criteria: null,
      },
    });
    const superTypeOnly = createCharacter({
      id: 2002,
      name: 'Super Type Only',
      superType: { specialEffect: 'Changes DEX characters to Super DEX.' },
    });
    const bothCapabilities = createCharacter({
      id: 2003,
      name: 'Both Super Capabilities',
      superType: { specialEffect: 'Changes DEX characters to Super DEX.' },
      superTandemData: {
        requirement: 'On the last stage',
        levels: [{ level: 5, effect: 'Boosts Tandem ATK by 2.5x.' }],
        criteria: null,
      },
    });
    const noSuperCapabilities = createCharacter({
      id: 2004,
      name: 'No Super Capabilities',
    });
    const { page } = createPage({
      captains: [leader],
      characters: [tandemOnly, superTypeOnly, bothCapabilities, noSuperCapabilities],
    });

    await page.ngOnInit();

    await page.onRequireSuperTandemPresenceChange({
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Both Super Capabilities',
      'Tandem Only',
    ]);

    await page.onRequireSuperTypesClassesPresenceChange({
      detail: { checked: true },
    } as CustomEvent<{ checked: boolean }>);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Both Super Capabilities',
    ]);

    await page.onRequireSuperTandemPresenceChange({
      detail: { checked: false },
    } as CustomEvent<{ checked: boolean }>);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Both Super Capabilities',
      'Super Type Only',
    ]);
  });

  it('builds every ability section and opens or clears the one tag-set picker', async () => {
    const { page } = createPage({
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem(
          'remove_despair',
          'Remove Despair',
          'special',
          [2001],
          ['captainAbility'],
        ),
      ]),
    });

    await page.ngOnInit();

    expect(page.abilityTagSetPickerSections().map((section) => section.category)).toEqual([
      'captainAbility',
      'special',
      'crewmate',
      'potential',
      'support',
    ]);
    expect(page.abilityTagSetPickerSections()[0]).toMatchObject({
      category: 'captainAbility',
      label: 'Required',
      captainAbility: true,
    });
    expect(page.hasAbilityFilterSections()).toBe(true);
    expect(page.hasSelectedAbilityTags()).toBe(false);
    expect(page.abilityFilterTriggerLabel()).toBe(
      'captain-coverage.filters.abilityTagSets.trigger.empty',
    );

    page.openAbilityTagSetPicker();
    expect(page.abilityTagSetPickerOpen()).toBe(true);

    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_despair'], captainAbility: true }]),
    );
    expect(page.abilityTagSetPickerOpen()).toBe(false);
    expect(page.tagSetSelection().sets).toHaveLength(1);
    expect(page.tagSetSelection().sets).toHaveLength(1);
    expect(page.abilityFilterTriggerLabel()).toBe(
      'captain-coverage.filters.abilityTagSets.trigger.active',
    );

    await page.clearSelectedAbilityTags();
    expect(page.tagSetSelection().sets).toEqual([]);
    expect(page.tagSetSelection().sets).toEqual([]);
    expect(page.hasSelectedAbilityTags()).toBe(false);
  });

  it('drops one whole group when the modal saves without it, and leaves the rest', async () => {
    const { page } = createPage({
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001]),
        createAbilityCatalogItem('reduce_bind', 'Reduce Bind', 'potential', [2002]),
      ]),
    });

    await page.ngOnInit();
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([
        { abilityKeys: ['remove_bind', 'reduce_bind'] },
        { abilityKeys: ['reduce_bind'] },
      ]),
    );

    expect(page.tagSetSelection().sets.map((set) => set.id)).toEqual(['set-1', 'set-2']);

    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind', 'reduce_bind'] }]),
    );

    expect(page.tagSetSelection().sets.map((set) => set.id)).toEqual(['set-1']);
    expect(page.tagSetSelection().sets).toHaveLength(1);
    expect(page.tagSetSelection().sets[0]?.requirements.map((item) => item.abilityKey)).toEqual([
      'remove_bind',
      'reduce_bind',
    ]);
  });

  it('applies Required Captain Ability filters to each character own Captain Ability tags', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Captain Ability Filter',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const captainBindReducer = createCharacter({
      id: 2001,
      name: 'Captain Bind Reducer',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'captainAbility')],
    });
    const specialBindReducer = createCharacter({
      id: 2002,
      name: 'Special Bind Reducer',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, captainBindReducer, specialBindReducer],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem(
          'remove_bind',
          'Remove Bind',
          'special',
          [2001, 2002],
          ['captainAbility', 'specialText'],
          [2001],
        ),
      ]),
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind'], captainAbility: true }]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Captain Bind Reducer']);
    expect(page.visibleResultCards()[0]?.matchedAbilityBadges.map((badge) => badge.label)).toEqual([
      'Captain: Remove Bind',
    ]);
  });

  it('treats selected Required Captain Ability filters as source-scoped OR matches', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Captain Ability Or',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const captainBindReducer = createCharacter({
      id: 2001,
      name: 'Captain Bind Reducer',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'captainAbility')],
    });
    const captainDespairReducer = createCharacter({
      id: 2002,
      name: 'Captain Despair Reducer',
      builderAbilities: [
        createBuilderAbility('remove_despair', 'Remove Despair', 'captainAbility'),
      ],
    });
    const specialBindReducer = createCharacter({
      id: 2003,
      name: 'Special Bind Reducer',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, captainBindReducer, captainDespairReducer, specialBindReducer],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem(
          'remove_bind',
          'Remove Bind',
          'special',
          [2001, 2003],
          ['captainAbility', 'specialText'],
          [2001],
        ),
        createAbilityCatalogItem(
          'remove_despair',
          'Remove Despair',
          'special',
          [2002],
          ['captainAbility'],
          [2002],
        ),
      ]),
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([
        { abilityKeys: ['remove_bind', 'remove_despair'], captainAbility: true },
      ]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Captain Despair Reducer',
      'Captain Bind Reducer',
    ]);
  });

  it('ANDs a Required Captain Ability set with a non-captain ability set', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Captain Ability And',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const bothMatcher = createCharacter({
      id: 2001,
      name: 'Both Matcher',
      builderAbilities: [
        createBuilderAbility('remove_bind', 'Remove Bind', 'specialText'),
        createBuilderAbility('remove_despair', 'Remove Despair', 'captainAbility'),
      ],
    });
    const specialOnly = createCharacter({
      id: 2002,
      name: 'Special Only',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const captainOnly = createCharacter({
      id: 2003,
      name: 'Captain Only',
      builderAbilities: [
        createBuilderAbility('remove_despair', 'Remove Despair', 'captainAbility'),
      ],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, bothMatcher, specialOnly, captainOnly],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem(
          'remove_bind',
          'Remove Bind',
          'special',
          [2001, 2002],
          ['specialText'],
        ),
        createAbilityCatalogItem(
          'remove_despair',
          'Remove Despair',
          'special',
          [2001, 2003],
          ['captainAbility'],
          [2001, 2003],
        ),
      ]),
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([
        { abilityKeys: ['remove_bind'] },
        { abilityKeys: ['remove_despair'], captainAbility: true },
      ]),
    );

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Both Matcher']);
    expect(page.visibleResultCards()[0]?.abilityMatchCount).toBe(2);
    expect(page.visibleResultCards()[0]?.selectedAbilityCount).toBe(2);
    expect(page.visibleResultCards()[0]?.matchedAbilityBadges.map((badge) => badge.label)).toEqual([
      'Special: Remove Bind',
      'Captain: Remove Despair',
    ]);
  });

  it('returns characters matching any selected ability across special, potential, and support', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Multi',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const specialMatcher = createCharacter({
      id: 2001,
      name: 'Special Matcher',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const potentialMatcher = createCharacter({
      id: 2002,
      name: 'Potential Matcher',
      builderAbilities: [createBuilderAbility('reduce_bind', 'Reduce Bind', 'potentialAbilities')],
    });
    const supportMatcher = createCharacter({
      id: 2003,
      name: 'Support Matcher',
      builderAbilities: [
        createBuilderAbility('support_remove_bind', 'Support Remove Bind', 'supportData'),
      ],
    });
    const unmatchedCharacter = createCharacter({ id: 2004, name: 'Unmatched Utility' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, specialMatcher, potentialMatcher, supportMatcher, unmatchedCharacter],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001]),
        createAbilityCatalogItem('reduce_bind', 'Reduce Bind', 'potential', [2002]),
        createAbilityCatalogItem('support_remove_bind', 'Support Remove Bind', 'support', [2003]),
      ]),
    });

    await page.ngOnInit();
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([
        { abilityKeys: ['remove_bind', 'reduce_bind', 'support_remove_bind'] },
      ]),
    );
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Support Matcher',
      'Potential Matcher',
      'Special Matcher',
    ]);
    expect(page.visibleResultCards().map((card) => card.selectedAbilityCount)).toEqual([3, 3, 3]);
  });

  it('counts selected ability matches per card, without reordering the list', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Ranking',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const fullMatch = createCharacter({
      id: 2001,
      name: 'Full Match',
      builderAbilities: [
        createBuilderAbility('remove_bind', 'Remove Bind', 'specialText'),
        createBuilderAbility('boost_orb', 'Boost Orb Effects', 'specialText'),
        createBuilderAbility('reduce_bind', 'Reduce Bind', 'potentialAbilities'),
      ],
    });
    const partialMatch = createCharacter({
      id: 2002,
      name: 'Partial Match',
      builderAbilities: [
        createBuilderAbility('remove_bind', 'Remove Bind', 'specialText'),
        createBuilderAbility('reduce_bind', 'Reduce Bind', 'potentialAbilities'),
      ],
    });
    const singleMatch = createCharacter({
      id: 2003,
      name: 'Single Match',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, fullMatch, partialMatch, singleMatch],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001, 2002, 2003]),
        createAbilityCatalogItem('boost_orb', 'Boost Orb Effects', 'special', [2001]),
        createAbilityCatalogItem('reduce_bind', 'Reduce Bind', 'potential', [2001, 2002]),
      ]),
    });

    await page.ngOnInit();
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind', 'boost_orb', 'reduce_bind'] }]),
    );
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Single Match',
      'Partial Match',
      'Full Match',
    ]);

    // The ability-match ranking toggle is gone, so the order is the catalogue's
    // own and the per-card match counts are what carry the ranking information.
    expect(page.visibleResultCards().map((card) => card.abilityMatchCount)).toEqual([1, 2, 3]);
  });

  it('allows ability filters before selecting a Captain and keeps them for later results', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Before Filters',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const bindReducer = createCharacter({
      id: 2001,
      name: 'Early Bind Reducer',
      builderAbilities: [createBuilderAbility('remove_bind', 'Remove Bind', 'specialText')],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, bindReducer],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001]),
      ]),
    });

    await page.ngOnInit();

    expect(page.selectedCaptainDetail()).toBeNull();
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual([
      'Early Bind Reducer',
      'Leader Before Filters',
    ]);
    expect(page.hasAbilityFilterSections()).toBe(true);

    page.openAbilityTagSetPicker();
    expect(page.abilityTagSetPickerOpen()).toBe(true);

    await page.saveAbilityTagSetSelection(createTagSetSelection([{ abilityKeys: ['remove_bind'] }]));
    expect(page.selectedAbilityRequirementCount()).toBe(1);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Early Bind Reducer']);

    await page.setTeamSlotCharacter(0, leader);

    expect(page.selectedAbilityRequirementCount()).toBe(1);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Early Bind Reducer']);
  });

  it('shows compact badges only for selected abilities matched by each result', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Badge',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const utilityCharacter = createCharacter({
      id: 2001,
      name: 'Utility Candidate',
      builderAbilities: [
        createBuilderAbility('remove_bind', 'Remove Bind', 'specialText'),
        createBuilderAbility('reduce_bind', 'Reduce Bind', 'potentialAbilities'),
        createBuilderAbility('boost_orb', 'Boost Orb Effects', 'specialText'),
      ],
    });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, utilityCharacter],
      abilityCatalog: createAbilityCatalog([
        createAbilityCatalogItem('remove_bind', 'Remove Bind', 'special', [2001]),
        createAbilityCatalogItem('reduce_bind', 'Reduce Bind', 'potential', [2001]),
        createAbilityCatalogItem('boost_orb', 'Boost Orb Effects', 'special', [2001]),
      ]),
    });

    await page.ngOnInit();
    await page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind', 'reduce_bind'] }]),
    );
    await page.setTeamSlotCharacter(0, leader);

    expect(page.visibleResultCards()[0]?.matchedAbilityBadges.map((badge) => badge.label)).toEqual([
      'Special: Remove Bind',
      'Potential: Reduce Bind',
    ]);
  });

  it('adds a covered character result to the first compatible empty sub slot', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Epsilon',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const firstCandidate = createCharacter({ id: 2001, name: 'First Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, firstCandidate],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    page.assignCharacterFromResult(page.visibleResultCards()[0]);

    expect(page.selectedTeamSlots()[2]?.id).toBe(2001);
  });

  it('defaults result ordering to newest ID and lets ID order switch to oldest', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Zeta',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const newestCharacter = createCharacter({ id: 2003, name: 'Newest Candidate' });
    const oldestCharacter = createCharacter({ id: 2001, name: 'Oldest Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, oldestCharacter, newestCharacter],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.selectedSortMode()).toBe('catalog');
    expect(page.selectedIdOrder()).toBe('newest');
    expect(page.visibleResultCards().map((card) => card.character.id)).toEqual([2003, 2001, 1001]);

    await page.onIdOrderChange({ detail: { value: 'oldest' } } as CustomEvent<{
      value?: string | null;
    }>);

    expect(page.selectedIdOrder()).toBe('oldest');
    expect(page.visibleResultCards().map((card) => card.character.id)).toEqual([1001, 2001, 2003]);
  });

  it('limits captain and sub selections by the max total team cost', async () => {
    const cheapLeader = createCharacter({
      id: 1001,
      name: 'Cheap Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      cost: 80,
    });
    const expensiveLeader = createCharacter({
      id: 1002,
      name: 'Expensive Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
      cost: 101,
    });
    const fittingSub = createCharacter({ id: 2002, name: 'Fitting Sub', cost: 20 });
    const expensiveSub = createCharacter({ id: 2003, name: 'Expensive Sub', cost: 21 });
    const { page } = createPage({
      captains: [cheapLeader, expensiveLeader],
      characters: [cheapLeader, expensiveLeader, fittingSub, expensiveSub],
    });

    await page.ngOnInit();
    page.onMaxTotalCostChange({ detail: { value: '100' } } as CustomEvent<{ value: string }>);

    await page.setTeamSlotCharacter(0, expensiveLeader);
    expect(page.selectedTeamSlots()[0] ?? null).toBeNull();

    await page.setTeamSlotCharacter(0, cheapLeader);
    expect(page.selectedTeamSlots()[0]?.id).toBe(1001);

    // Friend Captain cost is never counted, so the budget cannot block slot 1.
    await page.setTeamSlotCharacter(1, expensiveLeader);
    expect(page.selectedTeamSlots()[1]?.id).toBe(1002);

    // 100 minus the Captain's 80 leaves 20 for the subs.
    await page.setTeamSlotCharacter(2, expensiveSub);
    expect(page.selectedTeamSlots()[2]).toBeNull();

    await page.setTeamSlotCharacter(2, fittingSub);
    expect(page.selectedTeamSlots()[2]?.id).toBe(2002);
  });

  it('survives a slot tap before the results section is attached', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Scroll Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();

    // No modal to open any more, and no view attached in this harness: the slot
    // tap must stay a no-op instead of throwing on a missing element.
    expect(() => page.scrollToResults()).not.toThrow();
  });

  it('formats captain boost values without multiplier suffixes', () => {
    const { page } = createPage();

    expect(page.formatBoost(1.4)).toBe('1.4');
    expect(page.formatBoost(5.25)).toBe('5.25');
    expect(page.formatBoost(0)).toBe('-');
  });

  it('reports captain condition status for a complete selected coverage team', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const friendCaptain = createCharacter({
      id: 1002,
      name: 'Friend Captain',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const subs = [2001, 2002, 2003, 2004].map((id) => createCharacter({ id }));
    const { page } = createPage({
      captains: [leader, friendCaptain],
      characters: [leader, friendCaptain, ...subs],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.setTeamSlotCharacter(1, friendCaptain);

    expect(page.teamConditionStatus()?.state).toBe('pending');

    for (const [index, sub] of subs.entries()) {
      await page.setTeamSlotCharacter(index + 2, sub);
    }

    expect(page.teamConditionStatus()?.state).toBe('full');
    expect(page.teamConditionStatus()?.passedLeaderLabels).toEqual([
      'captain-coverage.team.slots.captain',
      'captain-coverage.team.slots.friendCaptain',
    ]);
  });

  // A team needs no Friend Captain (owner, 2026-09-08).
  it('reads a Captain plus four subs with no Friend Captain as complete', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const subs = [2001, 2002, 2003, 2004].map((id) => createCharacter({ id }));
    const { page } = createPage({
      captains: [leader],
      characters: [leader, ...subs],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    for (const [index, sub] of subs.entries()) {
      await page.setTeamSlotCharacter(index + 2, sub);
    }

    expect(page.teamConditionStatus()?.isComplete).toBe(true);
    expect(page.teamConditionStatus()?.state).toBe('full');
  });

  it('records an empty Friend Captain seat as empty, not as the Captain', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Coverage Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const subs = [2001, 2002, 2003, 2004].map((id) => createCharacter({ id }));
    const { page, userState } = createPage({
      captains: [leader],
      characters: [leader, ...subs],
    });

    await page.ngOnInit();
    page.onTeamNameChange({ detail: { value: 'Captain Coverage Crew' } } as CustomEvent<{
      value?: string | null;
    }>);
    await page.setTeamSlotCharacter(0, leader);

    for (const [index, sub] of subs.entries()) {
      await page.setTeamSlotCharacter(index + 2, sub);
    }

    await page.saveTeam();

    /*
     * `null`, not `1001`. This used to write the Captain's own id into seat 1
     * whenever the seat was empty, and on reload that is indistinguishable from
     * a reader who deliberately put the same character in both leader seats -
     * which is legal, and whose boost counts twice. See the round-trip test
     * below for what that cost the reader.
     *
     * Owner-confirmed 2026-09-08: the game does not require a Friend Captain,
     * so an empty seat contributes x1.
     */
    expect(userState.saveTeam).toHaveBeenCalledWith({
      id: undefined,
      name: 'Captain Coverage Crew',
      notes: '',
      shipId: null,
      slots: [1001, null, 2001, 2002, 2003, 2004],
    });
    expect(page.currentTeamId()).toBe('saved-captain-coverage-team');
    expect(page.saveUiLocked()).toBe(false);
    expect(page.saveFeedbackError()).toBe('');

    await page.clearTeamSlot(4);
    expect(page.currentTeamId()).toBeNull();
  });

  it('prints the same boost before and after a save with no Friend Captain', async () => {
    /*
     * The defect this guards, end to end. Save a team with an empty Friend
     * Captain seat, reload it, and every printed multiplier was SQUARED: seat 1
     * came back holding the Captain's own id, `combineLeaderCaptainCoverageBoosts`
     * multiplies the two leader seats, and a card that read `ATK:5` before
     * saving read `ATK:25` after. Same team, same screen, a different number.
     *
     * This test owns the FOLD half: it builds the stored shape by hand, so it
     * proves that a null seat 1 is loaded as empty and folded once. The record
     * half - that `buildSavedTeamSlots` actually writes null - is owned by
     * 'records an empty Friend Captain seat as empty', which is the test the
     * `?? captainId` mutation kills. Neither alone covers the defect.
     */
    const leader = createCharacter({
      id: 1001,
      name: 'Solo Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const candidate = createCharacter({ id: 2001, name: 'Solo Candidate' });
    const { page } = createPage({ captains: [leader], characters: [leader, candidate] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    const beforeSave = page.visibleResultCards()[0]?.leaderBoosts?.atk;

    expect(beforeSave).toBeGreaterThan(0);

    // What a save would record, then what reloading that record produces.
    const reloaded = createPage({
      routeTeamId: 'team-solo',
      savedTeams: [
        createSavedTeam({
          id: 'team-solo',
          name: 'Solo Crew',
          slots: [1001, null, null, null, null, null],
        }),
      ],
      captains: [leader],
      characters: [leader, candidate],
    });

    await reloaded.page.ngOnInit();

    expect(reloaded.page.selectedTeamSlots()[1] ?? null).toBeNull();
    expect(reloaded.page.visibleResultCards()[0]?.leaderBoosts?.atk).toBe(beforeSave);
  });

  it('loads a saved team route as a captain coverage draft and preserves Friend Captain', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Saved Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const friendCaptain = createCharacter({
      id: 1002,
      name: 'Saved Friend Captain',
      captainAbility: 'Boosts HP of all characters by 1.3x.',
    });
    const subs = [2001, 2002, 2003, 2004].map((id) => createCharacter({ id }));
    const { page, router, userState } = createPage({
      routeTeamId: 'team-1',
      savedTeams: [
        createSavedTeam({
          id: 'team-1',
          name: 'Coverage Import',
          slots: [1001, 1002, 2001, 2002, 2003, 2004],
        }),
      ],
      captains: [leader, friendCaptain],
      characters: [leader, friendCaptain, ...subs],
    });

    await page.ngOnInit();

    expect(userState.readySavedTeams).toHaveBeenCalledOnce();
    expect(page.selectedTeamSlots().map((slot) => slot?.id ?? null)).toEqual([
      1001, 1002, 2001, 2002, 2003, 2004,
    ]);
    expect(page.selectedCaptainDetail()?.id).toBe(1001);
    expect(page.teamName()).toBe('Coverage Import');
    expect(page.currentTeamId()).toBeNull();
    expect(page.saveFeedbackError()).toBe('');
    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.any(Object),
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });

  /*
   * 869exmkcm. The team slots are list items, which carry no character tags, so the Team
   * coverage summary read every tag-scoped tier as uncovered. It gets detail records now, and a
   * slot whose detail is not loaded yet falls back to its list item instead of reading empty.
   */
  it('feeds the team coverage summary detail records, falling back to a list item until its detail loads', () => {
    const tagged = createCharacter({ id: 1001, name: 'Tagged Member' });
    const notLoaded = createCharacter({ id: 1002, name: 'Detail Not Loaded' });
    const { page } = createPage({ characters: [tagged, notLoaded] });
    const { detail: _detail, ...taggedListItem } = tagged;

    page.allCharacterDetailsById.set(new Map([[tagged.id, tagged]]));
    page.selectedTeamSlots.set([
      taggedListItem as CharacterListItem,
      null,
      notLoaded,
      null,
      null,
      null,
    ]);

    const [first, second, third] = page.teamCoverageMembers();

    expect(first).toBe(tagged);
    expect(second).toBeNull();
    expect(third).toBe(notLoaded);
    expect(
      readFileSync(
        resolve(process.cwd(), 'src/app/pages/captain-coverage/captain-coverage.page.html'),
        'utf8',
      ),
    ).toContain('[members]="teamCoverageMembers()"');
  });

  it('clears an unknown saved team route id without replacing the captain coverage draft', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Existing Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const { page, router } = createPage({
      routeTeamId: 'missing-team',
      captains: [leader],
      characters: [leader],
    });

    page.teamName.set('Existing Coverage Draft');
    page.selectedTeamSlots.set([leader, null, null, null, null, null]);
    page.selectedCaptainDetail.set(leader);

    await page.ngOnInit();

    expect(page.teamName()).toBe('Existing Coverage Draft');
    expect(page.selectedTeamSlots().map((slot) => slot?.id ?? null)).toEqual([
      1001,
      null,
      null,
      null,
      null,
      null,
    ]);
    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.any(Object),
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });

  it('keeps the slot, ability filter, and result surfaces wired in the template', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/captain-coverage/captain-coverage.page.html'),
      'utf8',
    );

    // Team slots no longer open a picker: characters come from the result list
    // only, and tapping a slot just moves the user down to it.
    expect(template).not.toContain('<app-character-image-picker');
    expect(template).not.toContain('openTeamSlotPicker');
    expect(template).not.toContain('saveTeamSlotSelection');
    expect(template).not.toContain("t('team.picker.");
    expect(template).toContain('class="coverage-team-slot__pick"');
    expect(template).toContain('(click)="scrollToResults()"');
    expect(template).toContain('<section class="results-panel glass-card" #resultsPanel>');
    expect(template).toContain('class="results-toolbar__heading"');
    expect(template).not.toContain('<app-ability-filter-rail');
    expect(template).toContain('data-testid="captain-coverage-ability-filter-trigger"');
    expect(template).toContain('abilityFilterTriggerLabel()');
    // Selected groups are not echoed on the page; they live inside the modal.
    expect(template).not.toContain('removeAbilityTagSet(chip.id)');
    expect(template).not.toContain('abilityTagSetChips()');
    expect(template).not.toContain('selected-value-chip');
    expect(template).toContain('clearSelectedAbilityTags()');
    expect(template).toContain('abilityFilterSupportText()');
    expect(template).toContain('class="results-toolbar__toggle-grid"');
    expect(template).toContain('[disabled]="loading()"');
    expect(template).toContain('openAbilityTagSetPicker()');
    // The "best ability matches first" toggle is gone for good: the owner never
    // used it and asked for it out, so the ranking branch left the sort too.
    expect(template).not.toContain('abilityMatchRankingEnabled()');
    expect(template).not.toContain('abilityMatchRankingDisabled()');
    expect(template).not.toContain('onAbilityMatchRankingChange($event)');
    expect(template).not.toContain("t('filters.bestAbilityMatchesFirst')");
    // The old bypass toggle stays gone: coverage no longer gates the list, so
    // there is nothing left to bypass.
    expect(template).not.toContain('requireCaptainCoverage()');
    // One crown, rendered only for a character that can actually lead, opening
    // an alert that asks which of the two leader seats to fill.
    expect(template).toContain('data-test="captain-result-set-leader"');
    expect(template).toContain('@if (card.canBeLeader) {');
    expect(template).toContain('(click)="openLeaderSlotPicker(card)"');
    expect(template).toContain('[icon]="leaderIcon"');
    /*
     * And a character that CANNOT lead says so, rather than showing an absence
     * the reader cannot tell from a broken page. 359 of the catalogue's 4,614
     * characters have no Captain Ability.
     *
     * The title has to sit on the wrapper, not the button: Ionic sets
     * `pointer-events: none` on `:host(.button-disabled)`, so a disabled
     * ion-button is never hit-tested and would never paint a tooltip.
     */
    expect(template).toContain('data-test="captain-result-leader-unavailable"');
    expect(template).toContain("[attr.title]=\"t('team.actions.leaderUnavailable')\"");
    expect(template).toContain("[attr.aria-label]=\"t('team.actions.leaderUnavailable')\"");
    expect(template).toContain('class="captain-result__leader-wrap"');
    expect(template).not.toContain('leaderButtonLabel()');
    expect(template).not.toContain('card.leaderFitsBudget');
    // Cost on the card, and the Selected Captain row gone from the team panel.
    expect(template).toContain('data-test="captain-result-cost"');
    expect(template).toContain('{{ card.character.cost }}');
    expect(template).not.toContain('class="selected-target"');
    expect(template).not.toContain('selectedCaptainSubtitle()');
    // The filled slot: portrait and name link out, the rest still jumps down.
    expect(template).toContain('class="coverage-team-slot__detail-target"');
    expect(template).toContain('class="coverage-team-slot__name-link"');
    expect(template).toContain('class="coverage-team-slot__surface"');
    /*
     * No per-card boosted badge. Until a tier is pressed the page makes no
     * claim about who a Captain boosts, so labelling some cards and not others
     * only read as noise; a pressed tier then narrows the list to the
     * qualifying characters, which is where the answer actually lives.
     */
    expect(template).not.toContain('data-test="captain-result-not-boosted"');
    expect(template).not.toContain("t('results.notBoostedBadge')");
    expect(template).not.toContain('card.captainBoosted');
    // HP and ATK follow the same rule: they appear once a tier is pressed.
    expect(template).toContain('@if (showCaptainBoosts() && card.leaderBoosts) {');
    expect(template).toContain("t('results.titleWithCoverage'");
    expect(template).toContain('showsCoverageCount()');
    expect(template).toContain('[debounce]="500"');
    expect(template).toContain('[costDebounce]="500"');
    expect(template).not.toContain("t('filters.captainCoverage.toggle')");
    expect(template).not.toContain('captainCoverageSupportLabel()');
    expect(template).not.toContain('onRequireCaptainCoverageChange($event)');
    expect(template).not.toContain('requireFullCaptainAbilityCoverage()');
    expect(template).not.toContain("t('filters.captainAbilityCoverage.toggle')");
    expect(template).not.toContain('onRequireFullCaptainAbilityCoverageChange($event)');
    expect(template).toContain("t('filters.tierCoverage.toggle')");
    expect(template).toContain('requireSuperTandemPresence()');
    expect(template).toContain("t('filters.superTandemPresence.toggle')");
    expect(template).toContain('onRequireSuperTandemPresenceChange($event)');
    expect(template).toContain('requireSuperTypesClassesPresence()');
    expect(template).toContain("t('filters.superTypesClassesPresence.toggle')");
    expect(template).toContain('onRequireSuperTypesClassesPresenceChange($event)');
    expect(template).toContain('<app-ability-tag-set-picker');
    expect(template).toContain('[isOpen]="abilityTagSetPickerOpen()"');
    expect(template).toContain('[title]="t(\'filters.abilityTagSetsTitle\')"');
    expect(template).toContain('[sections]="abilityTagSetPickerSections()"');
    expect(template).toContain('[selection]="tagSetSelection()"');
    expect(template).toContain('(dismiss)="closeAbilityTagSetPicker()"');
    expect(template).toContain('(saveSelection)="saveAbilityTagSetSelection($event)"');
    expect(template).toContain('modalScopeClass="captain-coverage-ability-modal"');
    expect(template).toContain('[collapsibleTileCounts]="true"');
    expect(template).toContain('[captainScopedTileCounts]="true"');
    expect(template).toContain('[showHelp]="true"');
    expect(template).toContain('[scopeMarkers]="true"');
    expect(template).toContain('@for (card of visibleResultCards(); track');
    expect(template).toContain('data-testid="captain-coverage-load-more"');
    expect(template).not.toContain('<app-ability-requirement-picker');
    expect(template).not.toContain('<app-special-ability-picker');
    expect(template).not.toContain('captainAbilityDrafts()');
    expect(template).not.toContain('specialAbilityDrafts()');
    expect(template).not.toContain('crewmateAbilityDrafts()');
    expect(template).not.toContain('potentialAbilityDrafts()');
    expect(template).not.toContain('supportAbilityDrafts()');
    /*
     * Named explicitly, not as the substring 'resultCards()' this used to
     * assert - that string is also inside 'visibleResultCards()', so it passed
     * whether or not the empty state existed at all.
     */
    expect(template).toContain('@for (card of visibleResultCards(); track');
    expect(template).toContain('@else if (!totalMatchingCharacters()) {');
    expect(template).toContain('<app-character-filter-row');
    expect(template).toContain('<app-character-facet-filter');
    expect(template).toContain('kind="type"');
    expect(template).toContain('kind="class"');
    expect(template).toContain('presentation="chips"');
    expect(template).toContain('presentation="select"');
    expect(template).toContain('testIdPrefix="captain-coverage"');
    expect(template).toContain('[selection]="typeFacet()"');
    expect(template).toContain('[selection]="classFacet()"');
    expect(template).toContain('[options]="availableTypes()"');
    expect(template).toContain('[options]="availableClasses()"');
    expect(template).toContain('[matchCount]="typeFacetMatchCount()"');
    expect(template).toContain('[matchCount]="classFacetMatchCount()"');
    expect(template).toContain('(selectionChange)="onTypeFacetChange($event)"');
    expect(template).toContain('(selectionChange)="onClassFacetChange($event)"');
    expect(template).toContain("t('filters.type.label')");
    expect(template).toContain("t('filters.class.label')");
    expect(template).toContain("t('filters.type.placeholder')");
    expect(template).toContain("t('filters.class.placeholder')");
    // The retired typeahead surface is gone from the filter row on this page.
    expect(template).not.toContain('[showTypeFilter]');
    expect(template).not.toContain('[showClassFilter]');
    expect(template).not.toContain('[typeQuery]');
    expect(template).not.toContain('[classQuery]');
    expect(template).not.toContain('[selectedType]');
    expect(template).not.toContain('[selectedClass]');
    expect(template).not.toContain('(typeSelected)');
    expect(template).not.toContain('(classSelected)');
    expect(template).not.toContain('(typeCleared)');
    expect(template).not.toContain('(classCleared)');
    expect(template).toContain("t('filters.cost.from')");
    expect(template).toContain("t('filters.cost.to')");
    expect(template).toContain('onFavoritesOnlyFilterChange($event)');
    expect(template).toContain('onHideFavoritesFilterChange($event)');
    expect(template).toContain("t('filters.characterBox.label')");
    expect(template).toContain('selectedCharacterBoxId()');
    expect(template).toContain('characterBoxFilterOptions()');
    expect(template).toContain('onCharacterBoxChange($event)');
    expect(template).toContain('onMaxTotalCostChange($event)');
    expect(template).toContain('<app-captain-team-condition-status');
    expect(template).toContain('teamConditionStatus()');
    expect(template).toContain('captain-condition-panel--full');
    expect(template).toContain('assignCharacterFromResult(card)');
    expect(template).toContain('teamName()');
    expect(template).toContain('onTeamNameChange($event)');
    expect(template).toContain('(click)="saveTeam()"');
    expect(template).toContain('saveDisabled()');
    expect(template).toContain('currentTeamId()');
    expect(template).toContain('[routerLink]="[\'/tabs/saved-teams\']"');
    // The Selected Captain row is gone; the Captain slot itself links out now.
    expect(template).not.toContain('class="selected-target"');
    expect(template).toContain('[routerLink]="[\'/characters\', slot.id]"');
    expect(template).toContain('class="captain-result__boosts"');
    // `leaderBoosts`, not `coverage.boosts`: the printed number folds the
    // Captain's multiplier together with the Friend Captain's.
    expect(template).toContain('@if (showCaptainBoosts() && card.leaderBoosts)');
    expect(template).toContain('HP:{{ formatBoost(card.leaderBoosts.hp) }}');
    expect(template).toContain('ATK:{{ formatBoost(card.leaderBoosts.atk) }}');
    expect(template).not.toContain('card.coverage.boosts');
    expect(template).toContain('card.matchedAbilityBadges.length');
    expect(template).toContain('class="captain-result__ability-badge"');
    expect(template).toContain('selectedIdOrder()');
    expect(template).toContain('onIdOrderChange($event)');
    expect(template).not.toContain('saveTargetSelection');
    expect(template).not.toContain('selectedTarget');
    expect(template).not.toContain('target-panel glass-card');
    expect(template).not.toContain('value="idDesc"');
    expect(template).not.toContain('value="idAsc"');
    expect(template).not.toContain('view-toggle');
    expect(template).not.toContain('setDisplayMode');
    expect(template).not.toContain('isCompactDisplayMode');
    expect(template).not.toContain('character-meta-grid');
    expect(template).not.toContain('results.meta');
    expect(template).not.toContain('card.coverage.captainText');
    expect(template).not.toContain('neutralNotes');
    expect(template).not.toContain('neutral-note');
    expect(template).not.toContain('card.character.name }}</a>');
    expect(template).not.toContain('card.subtitle');
    // The name stays out of the card's VISIBLE text (B10/B11), but it is the
    // only thing that tells one card's link from another's, so it belongs in
    // the accessible name. Every card used to announce the same six words.
    expect(template).not.toContain('{{ card.character.name }}');
    expect(template).toContain(
      '[attr.aria-label]="t(\'results.openCharacterDetailsFor\', { name: card.character.name })"',
    );
    expect(template).not.toContain('card.coverage.chips');
    expect(template).not.toContain('coverage-chip');
    expect(template).toContain('class="coverage-tag-filter"');
    expect(template).toContain("t('filters.characterTags.label')");
    // 869f13gaw. The label moved INTO the content. A static aria-label would override
    // name-from-content, so the trigger would announce "Character Tags" while the screen read
    // "5 tag(s) in 2 group(s)" - and aria-describedby cannot fix it, because Ionic moves that
    // attribute into the shadow root where its IDREF cannot resolve.
    expect(template).not.toContain('[attr.aria-label]="t(\'filters.characterTags.label\')"');
    expect(template).toContain(
      '<span class="visually-hidden">{{ t(\'filters.characterTags.label\') }}: </span>',
    );
    expect(template).toContain(
      '<span class="visually-hidden">{{ t(\'filters.abilityTagSets.label\') }}: </span>',
    );
    expect(template).not.toContain('[attr.aria-label]="t(\'filters.abilityTagSets.label\')"');
    expect(template).toContain('hasSelectedCharacterTags()');
    expect(template).toContain('(click)="clearSelectedCharacterTags()"');
    expect(template).toContain('data-testid="captain-coverage-character-tag-trigger"');
    expect(template).toContain('[disabled]="loading() || !availableCharacterTags().length"');
    expect(template).toContain('(click)="openCharacterTagSetPicker()"');
    expect(template).toContain('characterTagFilterTriggerLabel()');
    expect(template).not.toContain('characterTagSetChips()');
    expect(template).not.toContain('(click)="removeCharacterTagSet(chip.id)"');
    // The Class facet's own chip row is the third one on this page, so it goes too.
    expect(template).toContain('[showSelectedChips]="false"');
    expect(template).toContain('characterTagFilterSupportText()');
    expect(template).toContain('<app-character-tag-set-picker');
    expect(template).toContain('[isOpen]="characterTagSetPickerOpen()"');
    expect(template).toContain('[availableTags]="availableCharacterTags()"');
    expect(template).toContain('[selection]="characterTagSetSelection()"');
    expect(template).toContain('[tagCharacterIds]="characterTagMatchIndex()"');
    expect(template).toContain('(dismiss)="closeCharacterTagSetPicker()"');
    expect(template).toContain('(saveSelection)="saveCharacterTagSetSelection($event)"');
    // The inline combobox is gone: every tag now flows through the modal.
    expect(template).not.toContain('character-tag-search');
    expect(template).not.toContain('character-tag-suggestion');
    expect(template).not.toContain('addSelectedCharacterTag');
  });

  it('keeps the result title from sharing the desktop auto column with filters', () => {
    const tierStyles = readFileSync(
      resolve(
        process.cwd(),
        'src/app/pages/captain-coverage/captain-coverage-tier-panel.component.scss',
      ),
      'utf8',
    ).replace(/\r\n/g, '\n');
    const responsiveStyles = readFileSync(
      resolve(
        process.cwd(),
        'src/app/pages/captain-coverage/captain-coverage-responsive-panel.component.scss',
      ),
      'utf8',
    ).replace(/\r\n/g, '\n');

    expect(tierStyles).toContain('.results-toolbar__heading,\n.coverage-ability-filters');
    expect(responsiveStyles).toContain('.results-toolbar__heading,\n  .coverage-ability-filters');
    expect(tierStyles).toContain('.results-toolbar__toggle-grid');
    expect(tierStyles).toContain(
      'grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));',
    );
    expect(responsiveStyles).toContain('grid-column: 1 / -1;');
  });

  /*
   * Layout pass. The tier explanation used to be a permanently mounted section
   * inside `.results-toolbar__toggle-grid`. Grid rows stretch to their tallest
   * cell, so that one panel padded every toggle card in its row with empty
   * space. It now opens from a help button on the chip it explains.
   */
  it('moves the tier explanation into a per-chip help popover', () => {
    const template = readCaptainCoverageTemplate();

    expect(template).not.toContain('captain-tier-breakdown--inline');
    expect(template).not.toContain("t('filters.tierCoverage.panelEyebrow')");
    expect(template).not.toContain("t('filters.tierCoverage.panelTitle')");
    expect(template).toContain('class="tier-chip"');
    expect(template).toContain("'tier-coverage-help-' + tier");
    expect(template).toContain("'tier-coverage-popover-' + tier");
    expect(template).toContain('(click)="toggleTierHelp(tier)"');
    expect(template).toContain('@if (tierHelpView(tier); as help)');
    expect(template).toContain('[title]="tierCoverageChipTitle(tier)"');
    // The popover still renders the same clause lists the section used to.
    expect(template).toContain('captain-tier-breakdown__conditions');
    expect(template).toContain('captain-tier-breakdown__effects');
  });

  it('pairs the two filter triggers and drops the search bar to its own last row', () => {
    const template = readCaptainCoverageTemplate();
    const pairIndex = template.indexOf('<div class="coverage-filter-pair">');
    const abilityIndex = template.indexOf('coverage-tag-filter coverage-ability-filters');
    const tagTriggerIndex = template.indexOf(
      'data-testid="captain-coverage-character-tag-trigger"',
    );
    const controlsIndex = template.indexOf('<div class="results-controls">');
    const searchIndex = template.indexOf('<ion-searchbar');
    const filterRowIndex = template.indexOf('<app-character-filter-row');

    expect(pairIndex).toBeGreaterThan(-1);
    // Both group filters live inside the pair, above the toggle grid.
    expect(abilityIndex).toBeGreaterThan(pairIndex);
    expect(tagTriggerIndex).toBeGreaterThan(pairIndex);
    expect(tagTriggerIndex).toBeLessThan(controlsIndex);
    // Search is the last control, immediately above the result grid.
    expect(searchIndex).toBeGreaterThan(controlsIndex);
    expect(searchIndex).toBeGreaterThan(filterRowIndex);
  });

  it('moves each filter support sentence inside its own modal', () => {
    const template = readCaptainCoverageTemplate();

    expect(template).not.toContain('coverage-tag-filter__support');
    expect(template).toContain('[supportText]="abilityFilterSupportText()"');
    expect(template).toContain('[supportText]="characterTagFilterSupportText()"');
  });

  it('gives the tier row a full grid row and both triggers the same tap-target floor', () => {
    const tierStyles = readCaptainCoverageStyles('captain-coverage-tier-panel');
    const filterStyles = readCaptainCoverageStyles('captain-coverage-filter-panel');
    const teamStyles = readCaptainCoverageStyles('captain-coverage-team-panel');

    /*
     * The three filter cards flow in one auto-fit row and wrap only when a
     * track would fall under the readable minimum. `align-items: start` is the
     * load-bearing half: without it the tall tier card pads its neighbours with
     * exactly the empty space this pass removed.
     */
    expect(tierStyles).toContain('align-items: start;');
    expect(tierStyles).not.toContain('grid-column: 1 / -1;');
    // The floor is no longer scoped to the ability trigger alone.
    expect(filterStyles).toContain('.coverage-tag-filter .character-tag-combobox ion-button');
    expect(filterStyles).not.toContain(
      '.coverage-ability-filters .character-tag-combobox ion-button',
    );
    expect(filterStyles).toContain('.coverage-filter-pair {');
    /*
     * Caught in the live sweep: `.coverage-ability-filters` still carries the
     * toolbar's own `grid-column: 1 / -1`, so inside the pair it spanned every
     * column and pushed the tag block onto a second line.
     */
    expect(filterStyles).toContain(
      '.coverage-filter-pair > .coverage-tag-filter {\n  grid-column: auto;',
    );
    // Search spans the whole controls line rather than sharing it with a facet.
    expect(filterStyles).toContain('flex: 1 1 100%;\n  min-width: 0;\n  padding: 0;');
    // The budget cap shares its row with the sentence that explains it.
    expect(teamStyles).toContain(
      '.team-budget-controls {\n  display: grid;\n  grid-template-columns:',
    );
    // The crown is the only text-free control on a card, so it carries the
    // 44px tap floor on its own. Measured live at 320/390/1440 before this
    // was pinned: 38x36 until `width`/`height` were set explicitly.
    expect(readCaptainCoverageStyles('captain-coverage-result-badges-panel')).toContain(
      '.captain-result__leader {',
    );
    expect(readCaptainCoverageStyles('captain-coverage-result-badges-panel')).toContain(
      '  width: 44px;\n  height: 44px;',
    );
    // It overlays the card's own top-right corner, so the action row keeps its
    // single line - which needs the card to be the positioned ancestor.
    expect(readCaptainCoverageStyles('captain-coverage-result-badges-panel')).toContain(
      '.captain-result__leader {\n  position: absolute;\n  top: 8px;\n  right: 8px;',
    );
    // The crown is no longer positioned against the CARD: it shares one origin
    // with the add button and the cost chip, all three anchored to the portrait.
    expect(readCaptainCoverageStyles('captain-coverage-result-list-panel')).toContain(
      '.captain-result__portrait {\n  position: relative;',
    );
    // No outline, the page's own navy-to-cyan fill, a gloss pass, and a hover
    // that grows it. Measured live: 44x44 at rest, 49.28x49.28 on hover.
    const badgeStyles = readCaptainCoverageStyles('captain-coverage-result-badges-panel');

    expect(badgeStyles).toContain('--border-width: 0;');
    expect(badgeStyles).toContain(
      '--background: linear-gradient(140deg, #0d1324 0%, #16305c 48%, #4cc9f0 100%);',
    );
    expect(badgeStyles).toContain('.captain-result__leader::after {');
    /*
     * The host needs a real `border-radius`, not only Ionic's custom property:
     * `--border-radius` reaches `.button-native` alone, so the gloss `::after`
     * inheriting from this host was a square whose corners hung outside the
     * circle as translucent triangles. Reported live after the round crown
     * shipped in v0.2.0.
     */
    expect(badgeStyles).toContain('--border-radius: 999px;\n  border-radius: 999px;');
    expect(badgeStyles).toContain('border-radius: inherit;');
    expect(badgeStyles).toContain('transform: scale(1.12);');
    // The pair replaced `.coverage-ability-filters` as the toolbar's own child,
    // so it has to claim the full desktop row the ability block used to claim.
    expect(readCaptainCoverageStyles('captain-coverage-responsive-panel')).toContain(
      '.coverage-ability-filters,\n  .coverage-filter-pair,',
    );
  });

  it('names the no-Captain tier state instead of blaming a Captain nobody picked', () => {
    const { page } = createPage();

    expect(page.tierCoverageChipTitle(1)).toContain('tierCoverage.chipNoCaptain');

    page.selectedCaptainDetail.set(createCharacter({ id: 1 }));

    expect(page.tierCoverageChipTitle(1)).toContain('tierCoverage.chipUnavailable');
  });

  it('opens one tier help popover at a time and closes it on a second press', () => {
    const { page } = createPage();

    expect(page.openTierHelp()).toBeNull();

    page.toggleTierHelp(2);
    expect(page.openTierHelp()).toBe(2);

    page.toggleTierHelp(3);
    expect(page.openTierHelp()).toBe(3);

    page.toggleTierHelp(3);
    expect(page.openTierHelp()).toBeNull();
  });

  /*
   * 869euu6fj decision 2. The popover is hand-rolled, not an ion-popover, so it
   * inherits no dismissal at all. Escape is bound on the `.tier-chip` wrapper,
   * which already contains the focused "?" trigger, so the key bubbles to it
   * without a document listener.
   */
  it('closes the tier help popover on Escape', () => {
    const { page } = createPage();

    page.toggleTierHelp(2);
    expect(page.openTierHelp()).toBe(2);

    page.closeTierHelp();
    expect(page.openTierHelp()).toBeNull();
  });

  it('closes the result cost hint on Escape', () => {
    const { page } = createPage();

    page.toggleResultCostHint(4242);
    expect(page.openResultCostHint()).toBe(4242);

    page.closeResultCostHint();
    expect(page.openResultCostHint()).toBeNull();
  });

  it('binds Escape to both hand-rolled popovers and drops the unkept dialog role', () => {
    const template = readCaptainCoverageTemplate();

    // Attribute-level, not whole-tag: the cost-wrap tag was 101 characters
    // against Prettier's printWidth of 100, so a format run would reflow it and
    // fail an assertion that had nothing to say about the reflow.
    expect(template).toContain('class="tier-chip" (keydown.escape)="closeTierHelp()"');
    expect(template).toContain('class="captain-result__cost-wrap"');
    expect(template).toContain('(keydown.escape)="closeResultCostHint()"');
    // Clicking a non-focusable popover body would send focus to <body> and kill
    // Escape for the rest of the visit; tabindex keeps focus inside the wrapper.
    expect(template).toContain('tabindex="-1"');
    // A disclosure, not a dialog: focus never enters the panel.
    expect(template).not.toContain('role="dialog"');
    expect(template).toContain('[attr.aria-controls]="\'tier-coverage-popover-\' + tier"');
  });

  /*
   * 869euu6fj decision 5 + B12. `.coverage-team-slot strong, small` clamped every
   * label AND the cost to one ellipsised line. The slot grid sits on its 180px
   * floor at 820px and 1024px just as readily as at 390px, so this was never a
   * narrow-screen defect and the fix is unconditional.
   */
  it('lets every team slot label and cost wrap instead of ellipsising', () => {
    const slotStyles = readCaptainCoverageStyles('captain-coverage-save-panel');

    expect(slotStyles).not.toContain('text-overflow: ellipsis;');
    expect(slotStyles).not.toContain('white-space: nowrap;');
    expect(slotStyles).toContain('white-space: normal;');
    expect(slotStyles).toContain('overflow-wrap: anywhere;');
    // The seat name is a label, not the headline: it used to out-size the
    // character name under it at 1rem bold against 0.82rem.
    expect(slotStyles).toContain('font-size: 0.74rem;');
  });

  /*
   * 869euu6fj decision 4. scrollIntoView is correct - ion-content slots its
   * children inside its own shadow scroller - but [fullscreen]="true" means
   * block:'start' parks the heading under the toolbar.
   */
  it('keeps the results jump target clear of the fullscreen toolbar', () => {
    const tierStyles = readCaptainCoverageStyles('captain-coverage-tier-panel');

    expect(tierStyles).toContain('scroll-margin-top: calc(var(--ion-safe-area-top, 0px) + 60px);');
  });

  /*
   * The cap decides who fits a seat, so a draft that restored the team without
   * it restored a team whose slots refuse characters for an invisible reason.
   */
  it('parks the cost budget with the team draft and restores it', async () => {
    const leader = createCharacter({
      id: 7001,
      name: 'Draft Leader',
      captainAbility: 'Boosts ATK of [DEX] characters by 2x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    page.onMaxTotalCostChange({ detail: { value: 42 } } as CustomEvent<{
      value?: string | number | null;
    }>);

    const raw = globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft');
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw ?? '{}').maxTotalCost).toBe(42);

    const { page: reopened } = createPage({ captains: [leader], characters: [leader] });
    await reopened.ngOnInit();

    expect(reopened.maxTotalCost()).toBe(42);
  });

  it('ignores a draft written before the cost budget was stored', async () => {
    const leader = createCharacter({
      id: 7002,
      name: 'Legacy Draft Leader',
      captainAbility: 'Boosts ATK of [DEX] characters by 2x.',
    });
    globalThis.sessionStorage?.setItem(
      'optc.captainCoverage.teamDraft',
      JSON.stringify({ slots: [7002, null, null, null, null, null], teamName: 'Legacy' }),
    );

    const { page } = createPage({ captains: [leader], characters: [leader] });
    await page.ngOnInit();

    expect(page.maxTotalCost()).toBeNull();
    expect(page.teamName()).toBe('Legacy');
  });

  /*
   * 869f127c9. The team survived the trip to a character's detail page and the filter set did not,
   * on the page whose filter pass was expensive enough to earn its own Web Worker.
   */
  it('parks the filter set in the same key as the team and restores it', async () => {
    const leader = createCharacter({
      id: 7101,
      name: 'Filter Draft Leader',
      captainAbility: 'Boosts ATK of [DEX] characters by 2x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();
    await page.onTypeFacetChange({ values: ['STR'], matchMode: 'any' });
    await page.onFavoritesOnlyFilterChange(true);

    const raw = globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft');

    expect(raw).toBeTruthy();
    expect(JSON.parse(raw ?? '{}').filters).toMatchObject({
      typeFacet: { values: ['STR'], matchMode: 'any' },
      favoritesOnly: true,
    });

    const { page: reopened } = createPage({ captains: [leader], characters: [leader] });

    await reopened.ngOnInit();

    expect(reopened.typeFacet()).toEqual({ values: ['STR'], matchMode: 'any' });
    expect(reopened.favoritesOnly()).toBe(true);
  });

  it('restores the filters even when the draft carries no team', async () => {
    // The early returns below used to be about the team and threw the filters away with them.
    globalThis.sessionStorage?.setItem(
      'optc.captainCoverage.teamDraft',
      JSON.stringify({ filters: { favoritesOnly: true, searchTerm: 'zoro' } }),
    );

    const { page } = createPage();

    await page.ngOnInit();

    expect(page.favoritesOnly()).toBe(true);
    expect(page.searchTerm()).toBe('zoro');
  });

  it('keeps the readable half of a draft one of whose filters it cannot read', async () => {
    globalThis.sessionStorage?.setItem(
      'optc.captainCoverage.teamDraft',
      JSON.stringify({
        filters: {
          searchTerm: 'nami',
          typeFacet: { values: ['QCK'], matchMode: 'all' },
          // Written by a build this one does not share.
          characterTagSetSelection: { sets: [{ id: 'x' }], operator: 'all' },
        },
      }),
    );

    const { page } = createPage();

    await page.ngOnInit();

    expect(page.searchTerm()).toBe('nami');
    expect(page.typeFacet()).toEqual({ values: ['QCK'], matchMode: 'all' });
    expect(page.characterTagSetSelection().sets).toEqual([]);
  });

  it('parks nothing for a page nobody has touched', async () => {
    const { page } = createPage();

    await page.ngOnInit();

    expect(globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft')).toBeNull();
  });

  it('clears the parked filters when the reader clears them all', async () => {
    const { page } = createPage();

    await page.ngOnInit();
    await page.onFavoritesOnlyFilterChange(true);

    expect(globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft')).toBeTruthy();

    await page.clearAllFilters();

    expect(globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft')).toBeNull();
  });

  /*
   * The crown alert has always explained its refusal; the sub button just went
   * grey for three different reasons at once.
   */
  it('names each reason the Add to team button is refused', () => {
    const { page } = createPage();
    const card = { subSlotBlockedReason: null } as Parameters<typeof page.addToTeamBlockedLabel>[0];

    expect(page.addToTeamBlockedLabel(card)).toContain('team.actions.addToTeam');

    for (const [reason, key] of [
      ['conflict', 'team.actions.subConflict'],
      ['budget', 'team.actions.subOverBudget'],
      ['full', 'team.actions.subSlotsFull'],
    ] as const) {
      const blocked = { subSlotBlockedReason: reason } as Parameters<
        typeof page.addToTeamBlockedLabel
      >[0];

      expect(page.addToTeamBlockedLabel(blocked)).toContain(key);
    }
  });

  /*
   * Ionic sets `pointer-events: none` on `:host(.button-disabled)`
   * (@ionic/core button.md.css:110-114), so a disabled ion-button is never
   * hit-tested and the browser cannot paint its own tooltip. The title has to
   * hang on a wrapper that is still hit-tested, or the sentence never reaches a
   * mouse user at all.
   */
  it('hangs the refusal tooltip on a wrapper, not on the disabled button', () => {
    const template = readCaptainCoverageTemplate();

    expect(template).toContain('class="captain-result__add-wrap"');
    // ATTRIBUTE binding, not property: `[title]` sets el.title, and el.title =
    // null renders the literal string "null", so every ENABLED button was
    // tooltipping the word null. `[attr.title]` removes the attribute instead.
    expect(template).toContain('[attr.title]="addToTeamBlockedTitle(card)"');
    expect(template).not.toContain('[title]="addToTeamBlockedTitle(card)"');
    expect(template).toContain('[attr.aria-label]="addToTeamAccessibleLabel(card)"');
    expect(template).not.toContain('[title]="addToTeamBlockedLabel(card)"');
  });

  it('tooltips only the refused button, and keeps the visible label in the accessible name', () => {
    const { page } = createPage();
    const free = { subSlotBlockedReason: null } as Parameters<typeof page.addToTeamBlockedTitle>[0];
    const blocked = { subSlotBlockedReason: 'full' } as Parameters<
      typeof page.addToTeamBlockedTitle
    >[0];

    expect(page.addToTeamBlockedTitle(free)).toBeNull();
    expect(page.addToTeamBlockedTitle(blocked)).toContain('team.actions.subSlotsFull');

    // WCAG 2.5.3 Label in Name: the accessible name must still carry the label.
    expect(page.addToTeamAccessibleLabel(free)).toContain('team.actions.addToTeam');
    expect(page.addToTeamAccessibleLabel(blocked)).toContain('team.actions.addToTeam');
    expect(page.addToTeamAccessibleLabel(blocked)).toContain('team.actions.subSlotsFull');
  });

  it('keeps a cost budget typed before any character is picked', async () => {
    const leader = createCharacter({
      id: 7003,
      name: 'Budget First Leader',
      captainAbility: 'Boosts ATK of [DEX] characters by 2x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();
    // The budget panel sits above the results, so this is the natural order.
    page.onMaxTotalCostChange({ detail: { value: 33 } } as CustomEvent<{
      value?: string | number | null;
    }>);

    const raw = globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft');
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw ?? '{}').maxTotalCost).toBe(33);

    const { page: reopened } = createPage({ captains: [leader], characters: [leader] });
    await reopened.ngOnInit();

    expect(reopened.maxTotalCost()).toBe(33);
    expect(reopened.selectedTeamSlots().some(Boolean)).toBe(false);
  });

  it('still forgets a draft that has neither a team nor a budget', async () => {
    const leader = createCharacter({
      id: 7004,
      name: 'Nothing Leader',
      captainAbility: 'Boosts ATK of [DEX] characters by 2x.',
    });
    globalThis.sessionStorage?.setItem('optc.captainCoverage.teamDraft', '{"slots":[1,null]}');

    const { page } = createPage({ captains: [leader], characters: [leader] });
    await page.ngOnInit();
    page.onMaxTotalCostChange({ detail: { value: null } } as CustomEvent<{
      value?: string | number | null;
    }>);

    expect(globalThis.sessionStorage?.getItem('optc.captainCoverage.teamDraft')).toBeNull();
  });

  /*
   * 869evyn6j - the nine findings the 869euu6fj audit left out of scope.
   */
  it('stops labelling a toggle card that labels nothing', () => {
    const template = readCaptainCoverageTemplate();

    // ion-toggle is shadow-encapsulated, so a custom element is not a labelable
    // control: the <label> wrapper had no labelled control and clicking the card
    // never did anything. The toggle keeps its own aria-label.
    expect(template).not.toContain('<label');
    expect(template).not.toContain('</label>');
    expect(template).toContain('class="ability-rank-toggle"');
    expect(template).toContain("t('filters.superTandemPresence.toggle')");
  });

  it('gives every slot button a name that says which seat it is', () => {
    const template = readCaptainCoverageTemplate();

    expect(template).toContain("t('team.showResultsForSlot', { slot: teamSlotLabel(index) })");
    expect(template).toContain("t('team.pickForSlot', { slot: teamSlotLabel(index) })");
    // Six identically named buttons was the defect.
    expect(template).not.toContain('[attr.aria-label]="t(\'team.pickFromResults\')"');
  });

  it('drops every accessible name ARIA would never announce from a generic div', () => {
    const template = readCaptainCoverageTemplate();

    // role=generic forbids an accessible name, so this was untranslated AND unread.
    expect(template).not.toContain('aria-label="Captain boosts"');
    expect(template).toContain('class="captain-result__boosts"');
    // The tier popover was the same construct and was missed the first time: a
    // plain div, named. tabindex does not give it a role that permits a name.
    // The help string now appears ONCE - on the "?" button, which is a real
    // widget and may carry a name - and no longer on the panel it opens, whose
    // relationship is already carried by aria-expanded/aria-controls.
    const helpLabels =
      template.match(/\[attr\.aria-label\]="t\('filters\.tierCoverage\.help'/gu) ?? [];

    expect(helpLabels).toHaveLength(1);
    expect(template).toContain('[attr.aria-controls]="\'tier-coverage-popover-\' + tier"');
    // The panel keeps its id and tabindex, but carries no name of its own.
    expect(template).toContain(
      'class="tier-chip__popover"\n                          tabindex="-1"',
    );
  });

  it('puts the crown first in the DOM, where it is painted', () => {
    const template = readCaptainCoverageTemplate();
    const article = template.indexOf('<article class="captain-result">');
    const crown = template.indexOf('captain-result-set-leader');
    const addToTeam = template.indexOf('addToTeamBlockedTitle');

    expect(article).toBeGreaterThan(-1);
    expect(crown).toBeGreaterThan(article);
    // It paints in the card's top-right corner, so it must not tab last.
    expect(crown).toBeLessThan(addToTeam);
  });

  it('bounds the tier popover by the chip row it can never overflow', () => {
    const help = readCaptainCoverageStyles('captain-coverage-tier-help-panel');
    const details = readCaptainCoverageStyles('captain-coverage-tier-details-panel');

    // The row is the positioning context now; the chip is not.
    expect(details).toContain('.ability-rank-toggle__chip-row {\n  position: relative;');
    expect(help).not.toContain('.tier-chip {\n  position: relative;');
    expect(help).toContain('right: 0;');
    expect(help).toContain('max-width: 100%;');
    expect(help).not.toContain('width: max-content;');
  });

  it('gives each overlay button exactly one shadow, never two that disagree', () => {
    const badges = readCaptainCoverageStyles('captain-coverage-result-badges-panel');
    const declarations = badges.match(/--box-shadow:/gu) ?? [];

    /*
     * Three, and each in its own selector: the crown's resting shadow, the add
     * button's, and the add button's disabled state clearing its own. The rule
     * this pins is one declaration PER selector - the original defect was two
     * inside `.captain-result__leader` describing opposite intents.
     */
    expect(declarations).toHaveLength(3);
    expect(badges).toContain('--box-shadow: 0 6px 16px rgba(3, 7, 18, 0.55), 0 0 0 1px rgba(76, 201, 240, 0.28);');
    expect(badges).toContain('--box-shadow: 0 6px 16px rgba(3, 7, 18, 0.55), 0 0 0 1px rgba(248, 211, 107, 0.32);');
    expect(badges).toContain('.captain-result__add.button-disabled {');
  });

  it('gives the add button the crown\'s circle contract, host radius included', () => {
    const badges = readCaptainCoverageStyles('captain-coverage-result-badges-panel');
    const addBlock = badges.slice(badges.indexOf('.captain-result__add {'));

    // Same size as the crown - the owner asked for the two to match.
    expect(addBlock).toContain('  width: 44px;\n  height: 44px;');
    /*
     * The guard that stops the square-corner regression recurring: an Ionic
     * custom property never reaches the host, so a gloss `::after` inheriting
     * `border-radius` from this host would paint a square over a round button.
     */
    expect(addBlock).toContain('--border-radius: 999px;\n  border-radius: 999px;');
    expect(badges).toContain('.captain-result__add::after {');
    // A different fill from the crown, so the two circles read as two actions.
    expect(badges).not.toContain(
      '.captain-result__add {\n  --background: linear-gradient(140deg, #0d1324',
    );
  });

  it('leaves no styling hook on the leader alert for a contrast patch to land on', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/pages/captain-coverage/captain-coverage.page.ts'),
      'utf8',
    );

    // The overlay-contrast rule forbids scoping overlay colour to a cssClass; a
    // dangling hook is exactly where the next complaint gets wrongly patched.
    expect(source).not.toContain('captain-coverage-leader-slot-alert');
  });

  it('drops the stylesheet for a combobox that no longer exists, and keeps the one that does', () => {
    const filters = readCaptainCoverageStyles('captain-coverage-filter-panel');
    const template = readCaptainCoverageTemplate();

    expect(filters).not.toContain('.coverage-tag-filter .character-tag-search {');
    expect(filters).not.toContain('.character-tag-suggestion {');
    expect(filters).not.toContain('.coverage-tag-filter__support {');
    // Still rendered, so its rule stays.
    expect(template).toContain('class="character-tag-combobox"');
    expect(filters).toContain('.coverage-tag-filter .character-tag-combobox {');
  });

  it('has no tier help to show for a Captain with no tiers', () => {
    const { page } = createPage();

    page.selectedCaptainDetail.set(createCharacter({ id: 1 }));

    expect(page.tierHelpView(1)).toBeNull();
  });

  it('keeps Captain Coverage filter labels exact in English and Greek', () => {
    for (const locale of ['en', 'el']) {
      const translations = JSON.parse(
        readFileSync(resolve(process.cwd(), `public/i18n/captain-coverage/${locale}.json`), 'utf8'),
      );

      expect([
        translations.filters.captainAbilityEyebrow,
        translations.filters.superTandemPresence.toggle,
        translations.filters.superTypesClassesPresence.toggle,
        translations.filters.tierCoverage.toggle,
      ]).toEqual(['Required', 'Super Tandem', 'Super Types/Classes', 'Tier Coverage']);
    }
  });

  /*
   * Measured on 2026-09-02 against a local production build: opening the
   * ability modal with all 4,613 cards painted cost 2,675 ms on a 4x
   * CPU-throttled phone, against 249 ms with 61 painted and 275 ms with none.
   * The cap is the fix for that, so it has to hold - and it has to reset, or a
   * search that narrows the list still pays for the slots a previous "show
   * more" opened.
   */
  it('paints one page of results, shows the rest on demand, and resets when the filters move', async () => {
    const { page } = createPage({
      characters: Array.from({ length: 250 }, (_, index) =>
        createCharacter({ id: 3000 + index, name: `Crew ${index}` }),
      ),
    });

    await page.ngOnInit();

    expect(page.totalMatchingCharacters()).toBe(250);
    expect(page.visibleResultCards()).toHaveLength(100);
    expect(page.hasMoreResults()).toBe(true);
    expect(page.remainingResultCount()).toBe(150);

    page.loadMoreResults();
    expect(page.visibleResultCards()).toHaveLength(200);

    page.loadMoreResults();
    expect(page.visibleResultCards()).toHaveLength(250);
    expect(page.hasMoreResults()).toBe(false);
    expect(page.remainingResultCount()).toBe(0);

    // A narrower list starts at page one again.
    await page.onSearchChange({ detail: { value: 'Crew 1' } } as CustomEvent<{ value?: string | null }>);
    expect(page.totalMatchingCharacters()).toBeLessThan(250);
    expect(page.visibleResultCards().length).toBeLessThanOrEqual(100);

    // Coming back to the identical list restores where the user was, because
    // the page is keyed on which characters matched, not on when they matched.
    await page.onSearchChange({ detail: { value: '' } } as CustomEvent<{ value?: string | null }>);
    expect(page.totalMatchingCharacters()).toBe(250);
    expect(page.visibleResultCards()).toHaveLength(250);
  });

  /*
   * The regression the first cut of this feature shipped: the page position was
   * keyed on the identity of the resultCards array, and `resultCards` reads the
   * team slots for each card's leader/sub-slot state. Every add-to-team then
   * silently collapsed the painted list back to the first page, throwing the
   * user's scroll position away at the moment they acted on a card.
   */
  it('keeps the paged position when a result is assigned to the team', async () => {
    const { page } = createPage({
      characters: Array.from({ length: 250 }, (_, index) =>
        createCharacter({ id: 3000 + index, name: `Crew ${index}` }),
      ),
    });

    await page.ngOnInit();
    page.loadMoreResults();
    const paged = page.visibleResultCards().length;
    expect(paged).toBe(200);

    const target = page.visibleResultCards().at(-1);
    expect(target?.assignableSlotIndex).not.toBeNull();

    page.assignCharacterFromResult(target!);

    expect(page.selectedTeamSlots().some((slot) => slot !== null)).toBe(true);
    // The assigned character drops out of the list, but the user's position in
    // it does not: the page is re-anchored across the team write.
    expect(page.visibleResultCards().length).toBe(paged);

    const filledSlot = page.selectedTeamSlots().findIndex((slot) => slot !== null);
    await page.clearTeamSlot(filledSlot);

    expect(page.selectedTeamSlots().every((slot) => slot === null)).toBe(true);
    expect(page.visibleResultCards().length).toBe(paged);

    // A real filter change still starts over.
    await page.onSearchChange({ detail: { value: 'Crew 1' } } as CustomEvent<{ value?: string | null }>);
    expect(page.visibleResultCards().length).toBeLessThanOrEqual(100);
  });


  /*
   * The page no longer computes results itself: it asks
   * `CaptainCoverageFilterRunnerService`, which answers from a Worker where the
   * browser has one and from `runCaptainCoverageResultPass` where it does not -
   * including here, since this file builds the page class directly in an
   * environment with no `Worker` at all.
   *
   * These four tests pin the WIRING rather than the algorithm: that the page
   * hands the pass exactly the parameters its own signals say it should, and
   * publishes exactly what came back. They were written before the page
   * depended on the extracted function, when they proved the extraction was
   * faithful; they earn their place now by failing if a filter input is ever
   * added to the page and forgotten in `buildResultPassParams`.
   */
  it('reproduces the page result order exactly, with no captain selected', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Extraction Leader',
      captainAbility: 'Boosts ATK of all characters by 2x.',
    });
    const alpha = createCharacter({ id: 2001, name: 'Alpha Candidate' });
    const beta = createCharacter({ id: 2002, name: 'Beta Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, alpha, beta],
    });

    await page.ngOnInit();

    expect(runExtractedPass(page).ids).toEqual([...page.resultCardIds()]);
  });

  it('reproduces the page result order and boosted count with a captain selected', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Extraction Leader',
      captainAbility: 'Boosts ATK of STR characters by 2x.',
    });
    const inScope = createCharacter({ id: 2001, name: 'In Scope', type: 'STR' });
    const outOfScope = createCharacter({ id: 2002, name: 'Out Of Scope', type: 'QCK' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, inScope, outOfScope],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    const extracted = runExtractedPass(page);

    expect(extracted.ids).toEqual([...page.resultCardIds()]);
    expect(extracted.boostedCount).toBe(page.boostedMatchingCharacters());
  });

  it('reproduces the page result order under every sort mode and id order', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Zeta Leader',
      captainAbility: 'Boosts ATK of all characters by 2x.',
    });
    const alpha = createCharacter({ id: 2001, name: 'alpha lowercase' });
    const beta = createCharacter({ id: 2002, name: 'Beta Uppercase' });
    const gamma = createCharacter({ id: 3001, name: 'Gamma Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, alpha, beta, gamma],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    for (const sortMode of [
      'catalog',
      'captainAtkBoost',
      'captainAverageBoost',
      'captainHpBoost',
      'nameAsc',
      'nameDesc',
    ]) {
      for (const idOrder of ['newest', 'oldest']) {
        await page.onSortModeChange(sortMode);
        await page.onIdOrderChange(idOrder);

        expect(runExtractedPass(page).ids, `sortMode=${sortMode} idOrder=${idOrder}`).toEqual([
          ...page.resultCardIds(),
        ]);
      }
    }
  });

  it('reproduces the page result order under each filter the pass owns', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Filtered Leader',
      captainAbility: 'Boosts ATK of all characters by 2x.',
      cost: 30,
    });
    const favorite = createCharacter({ id: 2001, name: 'Favorite One', type: 'STR', cost: 10 });
    const plain = createCharacter({ id: 2002, name: 'Plain Two', type: 'QCK', cost: 55 });
    const third = createCharacter({ id: 2003, name: 'Third Three', type: 'STR', cost: 40 });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, favorite, plain, third],
      favoriteIds: [2001],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    const expectMatch = (label: string): void => {
      expect(runExtractedPass(page).ids, label).toEqual([...page.resultCardIds()]);
    };

    expectMatch('unfiltered');

    await page.onFavoritesOnlyFilterChange(true);
    expectMatch('favorites only');

    await page.onHideFavoritesFilterChange(true);
    expectMatch('hide favorites');

    await page.onHideFavoritesFilterChange(false);
    await page.onTypeFacetChange({ values: ['STR'], matchMode: 'any' });
    expectMatch('type facet');

    await page.onTypeFacetChange({ values: [], matchMode: 'any' });
    await page.onCoverageCostRangeChange('min', 20);
    await page.onCoverageCostRangeChange('max', 45);
    expectMatch('cost range');

    await page.onCoverageCostRangeChange('min', null);
    await page.onCoverageCostRangeChange('max', null);
    await page.onSearchChange({ detail: { value: 'three' } } as CustomEvent<{ value?: string | null }>);
    expectMatch('search term');
  });


  /*
   * The pass may be answered by a Worker, so two presses in quick succession
   * can come back out of order. Whichever press was LAST is the one the reader
   * is waiting on, and an older reply landing afterwards must not overwrite it.
   *
   * This is the failure mode a synchronous computed made impossible and an
   * async pass reintroduces, so it is pinned here rather than left to review.
   */
  it('discards a pass reply that a newer press has already superseded', async () => {
    const first = createDeferred<CaptainCoverageResultPassOutcome>();
    const second = createDeferred<CaptainCoverageResultPassOutcome>();
    const answers = [first, second];
    const filterRunnerOverride = {
      run: vi.fn(() => answers.shift()!.promise),
    } as unknown as CaptainCoverageFilterRunnerService;
    const leader = createCharacter({ id: 1001, name: 'Race Leader' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, createCharacter({ id: 2001, name: 'Race Candidate' })],
      filterRunnerOverride,
    });

    // ngOnInit takes the first deferred; settle it so the page starts clean.
    const initialised = page.ngOnInit();

    first.resolve({ ids: [1001], boostedCount: 0 });
    await initialised;
    expect([...page.resultCardIds()]).toEqual([1001]);

    // Two presses, answered out of order.
    const third = createDeferred<CaptainCoverageResultPassOutcome>();

    answers.push(third);

    const stale = page.onSearchChange({ detail: { value: 'a' } } as CustomEvent<{
      value?: string | null;
    }>);
    const current = page.onSearchChange({ detail: { value: 'ab' } } as CustomEvent<{
      value?: string | null;
    }>);

    third.resolve({ ids: [2001], boostedCount: 0 });
    await current;
    second.resolve({ ids: [9999], boostedCount: 7 });
    await stale;

    // The newer press wins, and the older reply is dropped entirely - including
    // its boosted count, which is published from the same outcome.
    expect([...page.resultCardIds()]).toEqual([2001]);
    expect(page.boostedMatchingCharacters()).toBe(0);
  });

  it('re-runs the pass on tab entry, because favorites change on other screens', async () => {
    const leader = createCharacter({ id: 1001, name: 'Entry Leader' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, createCharacter({ id: 2001, name: 'Entry Candidate' })],
    });

    await page.ngOnInit();

    const before = [...page.resultCardIds()];

    // Favorites are owned by UserStateService and toggled from the character
    // screens; when the pass was a computed it picked that up by itself.
    page.favoritesOnly.set(true);
    await page.ionViewWillEnter();

    expect([...page.resultCardIds()]).not.toEqual(before);
    expect([...page.resultCardIds()]).toEqual([]);
  });

  it('folds the Friend Captain into the printed HP and ATK, multiplicatively', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Leader Multiplier',
      captainAbility: 'Boosts ATK of all characters by 2x and their HP by 1.5x.',
    });
    const friend = createCharacter({
      id: 1002,
      name: 'Friend Multiplier',
      captainAbility: 'Boosts ATK of all characters by 2x and their HP by 1.5x.',
    });
    const candidate = createCharacter({ id: 2001, name: 'Crew Candidate' });
    const { page } = createPage({
      captains: [leader, friend],
      characters: [leader, friend, candidate],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(1, true);

    const captainOnly = page.visibleResultCards().find((card) => card.character.id === 2001);

    expect(captainOnly?.leaderBoosts).toEqual({ hp: 1.5, atk: 2 });

    await page.setTeamSlotCharacter(1, friend);

    const bothLeaders = page.visibleResultCards().find((card) => card.character.id === 2001);

    /*
     * 1.5 x 1.5 and 2 x 2, not 1.5 + 1.5 and 2 + 2: OPTC combines the two
     * leader abilities multiplicatively. Owner-confirmed for ClickUp 869exeh57.
     */
    expect(bothLeaders?.leaderBoosts).toEqual({ hp: 2.25, atk: 4 });
  });

  it('doubles the boost when the same character holds both leader seats', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Solo Leader',
      captainAbility: 'Boosts ATK of all characters by 2x and their HP by 1.5x.',
    });
    const candidate = createCharacter({ id: 2001, name: 'Crew Candidate' });
    const { page } = createPage({ captains: [leader], characters: [leader, candidate] });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    await page.onTierCoverageToggle(1, true);
    // The same character in both seats is legal in this game, so the two seats
    // are never deduplicated by id.
    await page.setTeamSlotCharacter(1, leader);

    expect(
      page.visibleResultCards().find((card) => card.character.id === 2001)?.leaderBoosts,
    ).toEqual({ hp: 2.25, atk: 4 });
  });

  it('leaves list membership to the Captain alone when a Friend Captain is picked', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Scoped Leader',
      captainAbility: 'Boosts ATK of STR characters by 2x.',
    });
    const friend = createCharacter({
      id: 1002,
      name: 'Other Scoped Leader',
      captainAbility: 'Boosts ATK of QCK characters by 2x.',
    });
    const candidate = createCharacter({ id: 2001, name: 'Crew Candidate' });
    const { page } = createPage({
      captains: [leader, friend],
      characters: [leader, friend, candidate],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    const before = page.visibleResultCards().map((card) => card.character.id);

    await page.setTeamSlotCharacter(1, friend);

    // Picking a Friend Captain changes the numbers on the cards and nothing
    // else - no character appears or disappears because of it.
    expect(page.visibleResultCards().map((card) => card.character.id)).toEqual(before);
  });

  it('empties the results and shows the loader before applying a favorites filter', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Pending Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const favorite = createCharacter({ id: 2001, name: 'Favorite Candidate' });
    const plain = createCharacter({ id: 2002, name: 'Plain Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, favorite, plain],
      favoriteIds: [2001],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);
    expect(page.resultsPending()).toBe(false);

    const settledIds = [...page.resultCardIds()];
    const applied = page.onFavoritesOnlyFilterChange(true);

    /*
     * Synchronously, before the pass has answered: the loader is up and the
     * published result list has not moved yet. That is the whole point - the
     * owner reported the page looking frozen, not slow.
     *
     * The filter signal itself IS already written; it is the pass input, and
     * writing it changes nothing a reader can see until the pass publishes new
     * ids. An earlier version of this test asserted the write was deferred,
     * which pinned an implementation detail rather than the behaviour.
     */
    expect(page.resultsPending()).toBe(true);
    expect(page.resultsPendingReason()).toBe('favorites');
    expect(page.resultsPendingLabel()).toBe('captain-coverage.results.pending.favorites');
    expect([...page.resultCardIds()]).toEqual(settledIds);

    await applied;

    expect(page.resultsPending()).toBe(false);
    expect(page.resultsPendingProgress()).toBe(1);
    expect(page.favoritesOnly()).toBe(true);
    expect(page.visibleResultCards().map((card) => card.character.name)).toEqual(['Favorite Candidate']);
  });

  it('clears the loader when a quiet pass supersedes a loud one', async () => {
    /*
     * The regression this guards. The loader was raised behind `if (reason)`
     * and cleared behind the SAME `if (reason)`, while 16 of the 17
     * `runResultPass` call sites pass null. So: press a filter (loader up),
     * then let any quiet pass overtake it - `ionViewWillEnter` on returning to
     * the tab, or a favourite toggled from a character screen - and the loud
     * pass returned at the generation check without clearing, while the quiet
     * pass never entered the branch that clears. `resultsPending()` stayed true
     * and the spinner replaced the result list for the rest of the visit.
     *
     * Mutation check: revert the clear to `if (reason)` and this fails on the
     * last assertion with `resultsPending()` still true.
     */
    const leader = createCharacter({
      id: 1001,
      name: 'Supersede Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const candidate = createCharacter({ id: 2001, name: 'Supersede Candidate' });
    const { page } = createPage({
      captains: [leader],
      characters: [leader, candidate],
      favoriteIds: [2001],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    // Loud pass: raises the loader, then yields a frame before doing the work.
    const loud = page.onFavoritesOnlyFilterChange(true);

    expect(page.resultsPending()).toBe(true);

    // A quiet pass overtakes it while it is still in flight. `ionViewWillEnter`
    // is the real one; it passes no reason, so it used to leave the loader up.
    const quiet = page.ionViewWillEnter();

    await Promise.all([loud, quiet]);

    expect(page.resultsPending()).toBe(false);
    expect(page.resultsPendingReason()).toBeNull();
  });

  it('closes a tag-set modal first, then loads, so the press is acknowledged', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Modal Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const { page } = createPage({ captains: [leader], characters: [leader] });

    await page.ngOnInit();
    page.openAbilityTagSetPicker();

    const applied = page.saveAbilityTagSetSelection(
      createTagSetSelection([{ abilityKeys: ['remove_bind'] }]),
    );

    expect(page.abilityTagSetPickerOpen()).toBe(false);
    expect(page.resultsPendingReason()).toBe('abilityTags');

    await applied;

    expect(page.resultsPending()).toBe(false);
  });

  it('reserves the clear button row height so nothing shifts when Clear appears', () => {
    /*
     * Ionic sizes a small button from `:host(.button-small) { min-height: 2.1em }`
     * at `font-size: 0.8125rem` = 1.70625rem, which overshot the old 24px floor.
     * The row now reserves the taller value whether or not Clear is rendered.
     */
    expect(readCaptainCoverageStyles('captain-coverage-filter-panel')).toContain(
      '.coverage-tag-filter__header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  min-height: 1.75rem;\n}',
    );
    expect(readCaptainCoverageStyles('captain-coverage-filter-panel')).not.toContain(
      'min-height: 24px;',
    );
  });

  it('carries the captain count on the results header and no intro card', () => {
    const template = readCaptainCoverageTemplate();

    // The intro card and both of its catalog-wide chips are gone.
    expect(template).not.toContain('class="coverage-summary glass-card"');
    expect(template).not.toContain("t('hero.title')");
    expect(template).not.toContain("t('hero.captainsCount'");
    // Its <h1> was the page's only one, so the Team panel heading carries it now.
    expect(template).toContain("<h1>{{ t('team.title') }}</h1>");
    expect(template.match(/<h1>/gu) ?? []).toHaveLength(1);
    // And the count that replaced the chip is over the FILTERED results.
    expect(template).toContain("t('results.captainCount', { count: matchingCaptainCount() })");
  });

  it('counts only the matching characters that can actually lead', async () => {
    const leader = createCharacter({
      id: 1001,
      name: 'Counting Leader',
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const otherLeader = createCharacter({
      id: 1002,
      name: 'Second Leader',
      captainAbility: 'Boosts HP of all characters by 2x.',
    });
    const plain = createCharacter({ id: 2001, name: 'Plain Candidate' });
    const { page } = createPage({
      captains: [leader, otherLeader],
      characters: [leader, otherLeader, plain],
    });

    await page.ngOnInit();
    await page.setTeamSlotCharacter(0, leader);

    expect(page.totalMatchingCharacters()).toBe(3);
    expect(page.matchingCaptainCount()).toBe(2);
  });

  it('shows a determinate progress bar in the pending block, never an indeterminate one', () => {
    const template = readCaptainCoverageTemplate();

    expect(template).toContain('@else if (resultsPending()) {');
    expect(template).toContain('<ion-progress-bar');
    expect(template).toContain('type="determinate"');
    expect(template).not.toContain('type="indeterminate"');
    // ion-progress-bar renders role and aria-valuenow but no accessible name.
    expect(template).toContain("[attr.aria-label]=\"t('results.pending.progressLabel')\"");
    expect(template).toContain('{{ resultsPendingLabel() }}');
  });

  it('says nothing at all when there are no character boxes', () => {
    const { page } = createPage();

    expect(selectedCharacterBoxSupportText(page)).toBe(
      'captain-coverage.filters.characterBox.support.noBoxes',
    );
  });

  it('drops the helper line that only restated the All characters option', async () => {
    /*
     * This used to call `createPage()` with no boxes and no `ngOnInit()`, so
     * the helper returned at its FIRST branch (`noBoxes`) and the test asserted
     * that instead of the branch in its own title. The `return ''` for the All
     * option - the line the owner had removed as meaningless (869exeh57) - was
     * reachable by no test at all, so restoring it would have gone unnoticed.
     */
    const { page } = createPage({
      characterBoxes: [createCharacterBox('box-1', 'Some Box', [2001])],
    });

    await page.ngOnInit();

    const allOption = page.characterBoxFilterOptions().find((option) => option.value === '');

    expect(allOption?.label).toBe('captain-coverage.filters.characterBox.options.all');
    expect(allOption?.supportText).toBe('');
  });
});

/**
 * The support line the box select actually shows.
 *
 * `app-character-filter-row` renders the SELECTED option's `supportText`
 * (character-filter-row.component.ts), so `characterBoxFilterOptions` is the
 * member on the page that reaches the user. The page used to carry a second,
 * unrendered `characterBoxSupportLabel` computed that these tests probed
 * instead; it was deleted, and they now read the live path.
 */
function selectedCharacterBoxSupportText(page: CaptainCoveragePage): string {
  const selectedValue = page.selectedCharacterBoxId() ?? '';

  return (
    page.characterBoxFilterOptions().find((option) => option.value === selectedValue)
      ?.supportText ?? ''
  );
}

function readCaptainCoverageTemplate(): string {
  return readFileSync(
    resolve(process.cwd(), 'src/app/pages/captain-coverage/captain-coverage.page.html'),
    'utf8',
  ).replace(/\r\n/g, '\n');
}

function readCaptainCoverageStyles(panel: string): string {
  return readFileSync(
    resolve(process.cwd(), `src/app/pages/captain-coverage/${panel}.component.scss`),
    'utf8',
  ).replace(/\r\n/g, '\n');
}


/**
 * Runs the extracted pure pass against exactly the inputs the page's own
 * `resultCards` computed reads, so the two can be compared directly.
 */
function runExtractedPass(page: CaptainCoveragePage): { ids: number[]; boostedCount: number } {
  return runCaptainCoverageResultPass(
    buildCaptainCoverageResultPassDataset(page.allCharacters(), page.allCharacterDetailsById()),
    {
      captain: page.selectedCaptainDetail(),
      filterState: page.captainCoverageFilterState(),
      characterBoxIds: page.selectedCharacterBox() ? page.selectedCharacterBoxIds() : null,
      typeFacet: page.typeFacet(),
      classFacet: page.classFacet(),
      costRange: page.coverageCostRange(),
      favoritesOnly: page.favoritesOnly(),
      hideFavorites: page.hideFavorites(),
      favoriteIds: page.favoriteIds(),
      characterTagSetSelection: page.characterTagSetSelection(),
      requireSuperTandemPresence: page.requireSuperTandemPresence(),
      requireSuperTypesClassesPresence: page.requireSuperTypesClassesPresence(),
      searchTerm: page.searchTerm().trim().toLowerCase(),
      sortMode: page.selectedSortMode(),
      idOrder: page.selectedIdOrder(),
    },
  );
}


/** A promise whose settlement the test controls, for out-of-order pass replies. */
function createDeferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolveFn) => {
    resolve = resolveFn;
  });

  return { promise, resolve };
}

function createPage({
  captains = [],
  characters = [],
  favoriteIds = [],
  abilityCatalog = createAbilityCatalog(),
  routeTeamId = null,
  savedTeams = [],
  characterBoxes = [],
  filterRunnerOverride,
}: {
  captains?: CharacterDetailRecord[];
  characters?: Array<CharacterDetailRecord & CharacterListItem>;
  favoriteIds?: number[];
  abilityCatalog?: AutoBuildAbilityCatalog;
  routeTeamId?: string | null;
  savedTeams?: Array<ReturnType<typeof createSavedTeam>>;
  characterBoxes?: CharacterBox[];
  filterRunnerOverride?: CaptainCoverageFilterRunnerService;
} = {}): {
  page: CaptainCoveragePage;
  repository: {
    getAutoBuilderAbilityCatalog: ReturnType<typeof vi.fn>;
    getDatasetManifest: ReturnType<typeof vi.fn>;
    getCharacterById: ReturnType<typeof vi.fn>;
    searchDetailedCharacters: ReturnType<typeof vi.fn>;
    getAvailableCharacterTags: ReturnType<typeof vi.fn>;
  };
  characterCatalogCache: {
    catalog: ReturnType<typeof signal<CharacterListItem[]>>;
    ensureLoaded: ReturnType<typeof vi.fn>;
  };
  userState: {
    characterBoxes: ReturnType<typeof signal<CharacterBox[]>>;
    favoriteCharacterIds: ReturnType<typeof signal<number[]>>;
    getSavedTeamById: ReturnType<typeof vi.fn>;
    ready: ReturnType<typeof vi.fn>;
    readyCharacterBoxes: ReturnType<typeof vi.fn>;
    readySavedTeams: ReturnType<typeof vi.fn>;
    saveTeam: ReturnType<typeof vi.fn>;
  };
  route: { snapshot: { queryParamMap: { get: ReturnType<typeof vi.fn> } } };
  router: { navigate: ReturnType<typeof vi.fn> };
  alertController: { create: ReturnType<typeof vi.fn> };
  presentedAlerts: Array<Record<string, unknown>>;
  i18n: {
    preloadScope: ReturnType<typeof vi.fn>;
    translate: ReturnType<typeof vi.fn>;
  };
} {
  const charactersById = new Map(
    [...captains, ...characters].map((character) => [character.id, character]),
  );
  const availableCharacterTags = [
    ...new Set(
      [...charactersById.values()].flatMap((character) => character.detail.characterTags ?? []),
    ),
  ].sort((left, right) => left.localeCompare(right));
  const repository = {
    getAutoBuilderAbilityCatalog: vi.fn().mockResolvedValue(abilityCatalog),
    getDatasetManifest: vi.fn().mockResolvedValue({
      schemaVersion: 1,
      characterCount: characters.length,
    }),
    getCharacterById: vi.fn((characterId: number) =>
      Promise.resolve(charactersById.get(characterId) ?? null),
    ),
    searchDetailedCharacters: vi.fn().mockResolvedValue([...charactersById.values()]),
    getAvailableCharacterTags: vi.fn().mockResolvedValue(availableCharacterTags),
  };
  const characterCatalogCache = {
    catalog: signal<CharacterListItem[]>(characters),
    ensureLoaded: vi.fn().mockResolvedValue(undefined),
  };
  const userState = {
    characterBoxes: signal(characterBoxes),
    favoriteCharacterIds: signal(favoriteIds),
    getSavedTeamById: vi.fn(
      (teamId: string) => savedTeams.find((team) => team.id === teamId) ?? null,
    ),
    ready: vi.fn().mockResolvedValue(undefined),
    readyCharacterBoxes: vi.fn().mockResolvedValue(undefined),
    readyFavoriteCharacterIds: vi.fn().mockResolvedValue(undefined),
    readySavedTeams: vi.fn().mockResolvedValue(undefined),
    saveTeam: vi.fn().mockResolvedValue({ id: 'saved-captain-coverage-team' }),
  };
  const i18n = {
    preloadScope: vi.fn().mockResolvedValue(undefined),
    translate: vi.fn((key: string, params?: Record<string, string | number>) =>
      formatTranslation(key, params),
    ),
  };
  const presentedAlerts: Array<Record<string, unknown>> = [];
  const alertController = {
    create: vi.fn(async (options: Record<string, unknown>) => {
      presentedAlerts.push(options);

      return { present: vi.fn(async () => undefined) };
    }),
  };
  const route = {
    snapshot: {
      queryParamMap: {
        get: vi.fn((key: string) => (key === 'teamId' ? routeTeamId : null)),
      },
    },
  };
  const router = {
    navigate: vi.fn().mockResolvedValue(true),
  };

  // No Worker exists in this environment, so the real runner answers every call
  // in-thread with the very same function the worker would have run. A test can
  // pass its own to control when a pass resolves.
  const filterRunner = filterRunnerOverride ?? new CaptainCoverageFilterRunnerService();

  return {
    page: new CaptainCoveragePage(
      repository as never,
      characterCatalogCache as never,
      userState as never,
      i18n as never,
      route as never,
      router as never,
      alertController as never,
      filterRunner as never,
    ),
    repository,
    characterCatalogCache,
    route,
    router,
    userState,
    alertController,
    presentedAlerts,
    i18n,
  };
}

function createSavedTeam(
  overrides: Partial<{
    id: string;
    name: string;
    notes: string;
    shipId: number | null;
    slots: Array<number | null>;
  }> = {},
) {
  return {
    id: overrides.id ?? 'team-1',
    name: overrides.name ?? 'Saved Coverage Team',
    notes: overrides.notes ?? '',
    shipId: overrides.shipId ?? null,
    slots: overrides.slots ?? [1001, 1001, null, null, null, null],
    createdAt: '2026-05-10T10:00:00.000Z',
    updatedAt: '2026-05-10T10:00:00.000Z',
  };
}

function createCharacterBox(id: string, name: string, characterIds: number[]): CharacterBox {
  return {
    id,
    name,
    characterIds,
    createdAt: '2026-05-10T10:00:00.000Z',
    updatedAt: '2026-05-10T10:00:00.000Z',
  };
}

function formatTranslation(key: string, params?: Record<string, string | number>): string {
  const translations: Record<string, string> = {
    'common.defaults.newCrew': 'New Crew',
    'characterAbilityGroups.metadata.turns': '{{count}} turns',
    'characterAbilityGroups.sources.specialText': 'Special',
    'characterAbilityGroups.sources.superSpecialText': 'Super Special',
    'characterAbilityGroups.sources.captainAbility': 'Captain',
    'characterAbilityGroups.sources.sailorAbilities': 'Crewmate',
    'characterAbilityGroups.sources.potentialAbilities': 'Potential',
    'characterAbilityGroups.sources.supportData': 'Support',
    'characterAbilityGroups.sources.superTandemData': 'Super Tandem',
    'characterAbilityGroups.sources.finalTapData': 'Final Tap',
    'characterAbilityGroups.sources.rushSugoSpecialData': 'Rush Sugo',
    'captain-coverage.filters.captainAbilityEyebrow': 'Required',
    'captain-coverage.empty.noResults.copy': 'No character matches these filters: {{filters}}.',
    'captain-coverage.filters.superTandemPresence.toggle': 'Super Tandem',
    'captain-coverage.filters.superTypesClassesPresence.toggle': 'Super Types/Classes',
    'captain-coverage.filters.characterTags.joiners.any': 'or',
    'captain-coverage.filters.characterTags.joiners.all': 'and',
    'captain-coverage.filters.characterTags.removeGroup': 'Remove tag group {{group}}',
    'captain-coverage.filters.characterTags.trigger.empty': 'Choose character tags',
    'captain-coverage.filters.characterTags.trigger.active':
      '{{tags}} tag(s) in {{groups}} group(s)',
    'captain-coverage.filters.characterTags.support.empty': 'Group tags with OR inside a group.',
    'captain-coverage.filters.characterTags.support.all': 'Matches every tag group.',
    'captain-coverage.filters.characterTags.support.any': 'Matches at least one tag group.',
    'captain-coverage.team.actions.setAsCaptain': 'Set as Captain',
    'captain-coverage.team.actions.setAsFriendCaptain': 'Set as Friend Captain',
  };
  const translation = translations[key] ?? key;

  if (!params) {
    return translation;
  }

  return Object.entries(params).reduce(
    (text, [paramKey, value]) => text.replace(`{{${paramKey}}}`, String(value)),
    translation,
  );
}

function createSelection(
  sets: CharacterTagSetSelection['sets'],
  operator: CharacterTagSetSelection['operator'] = 'all',
): CharacterTagSetSelection {
  return { operator, sets };
}

function createTagSetRequirement(
  abilityKey: string,
  captainAbility = false,
): AutoBuildAbilityRequirement {
  return {
    abilityKey,
    minTurns: null,
    slotTokens: [],
    requiredCharacterCount: 1,
    slotScope: captainAbility ? 'leader' : 'any',
    ...(captainAbility ? { sourceScope: 'captainAbility' as const } : {}),
  };
}

/** Mirrors what the shared tag-set picker emits: sets, plus the joining operator. */
function createTagSetSelection(
  sets: Array<{
    abilityKeys: string[];
    operator?: AbilityTagSetOperator;
    captainAbility?: boolean;
  }>,
  operator: AbilityTagSetOperator = 'all',
): AbilityFilterTagSetSelection {
  return {
    operator,
    sets: sets.map((set, index) => ({
      id: `set-${index + 1}`,
      operator: set.operator ?? 'any',
      requirements: set.abilityKeys.map((abilityKey) =>
        createTagSetRequirement(abilityKey, set.captainAbility),
      ),
    })),
  };
}

function createAbilityCatalog(
  abilities: AutoBuildAbilityCatalogItem[] = [],
): AutoBuildAbilityCatalog {
  return {
    generatedAt: '2026-05-01T00:00:00.000Z',
    sourceVersion: 'test',
    abilityCount: abilities.length,
    abilities,
  };
}

function createAbilityCatalogItem(
  key: string,
  label: string,
  category: AutoBuildAbilityCatalogItem['category'],
  matchingCharacterIds: number[],
  availableSources: AutoBuildAbilitySource[] = ['specialText'],
  captainAbilityMatchingCharacterIds?: number[],
): AutoBuildAbilityCatalogItem {
  return {
    key,
    label,
    category,
    groupLabel: 'Test',
    groupOrder: 1,
    effectOrder: 1,
    supportsTurns: false,
    supportsSlotTokens: false,
    availableSlotTokens: [],
    availableSources,
    matchCount: matchingCharacterIds.length,
    matchingCharacterIds,
    ...(captainAbilityMatchingCharacterIds ? { captainAbilityMatchingCharacterIds } : {}),
    sampleCharacterIds: matchingCharacterIds.slice(0, 3),
    sampleTexts: [],
  };
}

function readShippedCaptain(seed: string, id: number): CharacterDetailRecord {
  const row = new RegExp(
    `INSERT INTO character_details \\(character_id, detail_json\\)\\s*VALUES \\(\\s*${id},\\s*'((?:[^']|'')*)'`,
    'u',
  ).exec(seed);
  expect(row, `shipped detail for #${id}`).toBeTruthy();
  const leader = createCharacter({ id });
  leader.detail = JSON.parse(row![1].replace(/''/gu, "'"));
  return leader;
}

function createCharacter(
  overrides: Partial<CharacterDetailRecord> & {
    builderAbilities?: NormalizedBuilderAbility[];
    captainAbility?: string;
    classes?: string[];
    id: number;
    partyConflictKeys?: string[];
    superClass?: CharacterDetailRecord['detail']['superClass'];
    superTandemData?: CharacterDetailRecord['detail']['superTandemData'];
    superType?: CharacterDetailRecord['detail']['superType'];
    type?: string;
    characterTags?: string[];
  },
): CharacterDetailRecord & CharacterListItem {
  const classes = overrides.classes ?? ['Fighter', 'Slasher'];
  const type = overrides.type ?? 'DEX';

  return {
    id: overrides.id,
    name: overrides.name ?? `Unit ${overrides.id}`,
    searchText: '',
    isIncomplete: false,
    type,
    classes,
    primaryClass: classes[0] ?? 'Fighter',
    secondaryClass: classes[1] ?? null,
    stars: 5,
    cost: overrides.cost ?? 55,
    combo: 4,
    captainHpBoost: overrides.captainHpBoost ?? 0,
    captainAtkBoost: overrides.captainAtkBoost ?? 0,
    captainAverageBoost: overrides.captainAverageBoost ?? 0,
    stats: {
      min: { hp: null, atk: null, rcv: null },
      max: { hp: null, atk: null, rcv: null },
      growth: null,
    },
    regionArtwork: {
      exactLocal: false,
      thumbnailGlobal: false,
      thumbnailJapan: false,
    },
    regionRelease: { availableOnGlobal: null },
    assets: {
      exactLocal: null,
      thumbnailGlobal: null,
      thumbnailJapan: null,
    },
    imageUrl: 'assets/placeholders/character-card.svg',
    detailImageUrl: 'assets/placeholders/character-card.svg',
    detail: {
      characterId: overrides.id,
      captainAbility: overrides.captainAbility ?? null,
      captainAbilityVariants: [],
      captainNotes: null,
      specialName: null,
      specialText: null,
      specialNotes: null,
      superSpecialText: null,
      superSpecialCriteriaText: null,
      superSpecialNotes: null,
      superSpecialCriteria: null,
      partyConflictKeys: overrides.partyConflictKeys ?? [],
      characterTags: overrides.characterTags ?? [],
      builderAbilities: overrides.builderAbilities ?? [],
      sailorAbilities: [],
      sailorNotes: null,
      potentialAbilities: [],
      supportData: [],
      swapData: null,
      vsSpecial: null,
      superType: overrides.superType ?? null,
      superTandemData: overrides.superTandemData ?? null,
      superClass: overrides.superClass ?? null,
      captainShiftData: null,
      rumbleData: null,
    },
  };
}

function createBuilderAbility(
  key: string,
  label: string,
  source: AutoBuildAbilitySource,
): NormalizedBuilderAbility {
  return {
    key,
    label,
    minTurns: null,
    isCompleteRemoval: false,
    slotTokens: [],
    source,
  };
}
