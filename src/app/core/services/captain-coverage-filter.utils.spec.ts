import { describe, expect, it } from 'vitest';

import { type NormalizedBuilderAbility } from '../models/auto-team-builder-ability.models';
import {
  type CharacterCaptainAbilityCoverage,
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
  type CharacterListItem,
} from '../models/optc.models';
import {
  createCaptainCoverageFilterState,
  getCaptainCoverageAvailableTierNumbers,
  hasCaptainCoverageSuperTandemData,
  hasCaptainCoverageSuperTypesClassesData,
  matchesCaptainCoverageRequiredAbilityCharacterIds,
  matchesCaptainCoverageRequiredTiers,
  resolveCaptainAllTierCoverage,
  resolveCaptainCoverageFilterResult,
  summarizeCaptainCoverageTarget,
  targetMatchesAnyApplicableCaptainCoverageTier,
} from './captain-coverage-filter.utils';

describe('captain coverage filter model', () => {
  const blackbeardEmperorCaptainAbility =
    'Launches the following effect at start of fight: reduces Special Cooldown of [Blackbeard Pirates], [Four Emperors] and [Worst Generation] characters by 5 turns, reduces Special Cooldown of [QCK] and Free Spirit characters by 2 turns. Boosts ATK of [QCK] and Free Spirit characters by 6x, boosts HP of [QCK] and Free Spirit characters by 1.3x. If your crew has 6+ Free Spirit characters and field has Territory: [QCK], boosts ATK of Free Spirit characters by 7x instead.';

  it('uses Captain Coverage by default while optional data filters pass missing values', () => {
    const captain = createCharacter({
      id: 1001,
      captainAbility: 'Boosts ATK of [DEX] characters by 5x.',
    });
    const coveredTarget = createCharacter({ id: 2001, type: 'DEX' });
    const uncoveredTarget = createCharacter({ id: 2002, type: 'QCK' });

    const coveredResult = resolveCaptainCoverageFilterResult(captain, {
      character: coveredTarget,
      detail: coveredTarget,
    });
    const uncoveredResult = resolveCaptainCoverageFilterResult(captain, {
      character: uncoveredTarget,
      detail: uncoveredTarget,
    });

    expect(coveredResult.coverageMode).toBe('simpleBoostScope');
    expect(coveredResult.matches).toBe(true);
    expect(coveredResult.matchesSuperTandem).toBe(true);
    expect(coveredResult.matchesSuperTypesClasses).toBe(true);
    expect(uncoveredResult.matches).toBe(false);
    expect(uncoveredResult.matchesCaptainCoverage).toBe(false);
  });

  it('can bypass Captain Coverage matching without disabling coverage resolution', () => {
    const captain = createCharacter({
      id: 1001,
      captainAbility: 'Boosts ATK of [DEX] characters by 5x.',
    });
    const uncoveredTarget = createCharacter({ id: 2001, type: 'QCK' });

    const result = resolveCaptainCoverageFilterResult(
      captain,
      {
        character: uncoveredTarget,
        detail: uncoveredTarget,
      },
      createCaptainCoverageFilterState({ requireCaptainCoverage: false }),
    );

    expect(result.coverage.matches).toBe(false);
    expect(result.matchesCaptainCoverage).toBe(true);
    expect(result.matches).toBe(true);
  });

  it('matches ability filters against the resolved tag-set character index', () => {
    const requiredAbilityCharacterIds = new Set([2001]);

    expect(
      matchesCaptainCoverageRequiredAbilityCharacterIds(2001, requiredAbilityCharacterIds),
    ).toBe(true);
    expect(
      matchesCaptainCoverageRequiredAbilityCharacterIds(2002, requiredAbilityCharacterIds),
    ).toBe(false);
    // No ability filter at all: every character passes.
    expect(matchesCaptainCoverageRequiredAbilityCharacterIds(2002, null)).toBe(true);
    // An active filter that resolved to nothing must exclude everything.
    expect(matchesCaptainCoverageRequiredAbilityCharacterIds(2001, new Set())).toBe(false);
  });

  it('keeps the filter result path in step with the resolved ability index', () => {
    const captain = createCharacter({
      id: 1001,
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const matchedTarget = createCharacter({ id: 2001 });
    const unmatchedTarget = createCharacter({ id: 2002 });
    const state = createCaptainCoverageFilterState({
      requiredAbilityCharacterIds: new Set([2001]),
    });

    const matchedResult = resolveCaptainCoverageFilterResult(
      captain,
      { character: matchedTarget, detail: matchedTarget },
      state,
    );
    const unmatchedResult = resolveCaptainCoverageFilterResult(
      captain,
      { character: unmatchedTarget, detail: unmatchedTarget },
      state,
    );

    expect(matchedResult.matchesRequiredAbilityFilters).toBe(true);
    expect(matchedResult.matches).toBe(true);
    expect(unmatchedResult.matchesRequiredAbilityFilters).toBe(false);
    expect(unmatchedResult.matches).toBe(false);
  });

  it('requires structured Super Tandem data only when the Super Tandem filter is enabled', () => {
    const captain = createCharacter({
      id: 1001,
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const noSuperTandem = createCharacter({ id: 2001 });
    const withSuperTandem = createCharacter({
      id: 2002,
      superTandemData: {
        requirement: 'On the last stage',
        levels: [{ level: 5, effect: 'Boosts Tandem ATK by 2.5x.' }],
        criteria: null,
      },
    });
    const state = createCaptainCoverageFilterState({ requireSuperTandem: true });

    expect(hasCaptainCoverageSuperTandemData(noSuperTandem)).toBe(false);
    expect(hasCaptainCoverageSuperTandemData(withSuperTandem)).toBe(true);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: noSuperTandem,
          detail: noSuperTandem,
        },
        state,
      ).matches,
    ).toBe(false);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: withSuperTandem,
          detail: withSuperTandem,
        },
        state,
      ).matches,
    ).toBe(true);
  });

  it('requires Super Type or Super Class data when the Super Types/Classes filter is enabled', () => {
    const captain = createCharacter({
      id: 1001,
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const noSuperTypesClasses = createCharacter({ id: 2001 });
    const withSuperType = createCharacter({
      id: 2002,
      superType: { specialEffect: 'Changes DEX characters to Super DEX.' },
    });
    const withSuperClass = createCharacter({
      id: 2003,
      superClass: { specialEffect: 'Transforms Fighter characters into Super Fighter characters.' },
    });
    const state = createCaptainCoverageFilterState({ requireSuperTypesClasses: true });

    expect(hasCaptainCoverageSuperTypesClassesData(noSuperTypesClasses)).toBe(false);
    expect(hasCaptainCoverageSuperTypesClassesData(withSuperType)).toBe(true);
    expect(hasCaptainCoverageSuperTypesClassesData(withSuperClass)).toBe(true);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: noSuperTypesClasses,
          detail: noSuperTypesClasses,
        },
        state,
      ).matches,
    ).toBe(false);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: withSuperType,
          detail: withSuperType,
        },
        state,
      ).matches,
    ).toBe(true);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: withSuperClass,
          detail: withSuperClass,
        },
        state,
      ).matches,
    ).toBe(true);
  });

  it('requires both Super Tandem and Super Types/Classes data when both filters are enabled', () => {
    const captain = createCharacter({
      id: 1001,
      captainAbility: 'Boosts ATK of all characters by 5x.',
    });
    const onlySuperTandem = createCharacter({
      id: 2001,
      superTandemData: {
        requirement: 'On the last stage',
        levels: [{ level: 5, effect: 'Boosts Tandem ATK by 2.5x.' }],
        criteria: null,
      },
    });
    const onlySuperType = createCharacter({
      id: 2002,
      superType: { specialEffect: 'Changes DEX characters to Super DEX.' },
    });
    const bothSuperCapabilities = createCharacter({
      id: 2003,
      superType: { specialEffect: 'Changes DEX characters to Super DEX.' },
      superTandemData: {
        requirement: 'On the last stage',
        levels: [{ level: 5, effect: 'Boosts Tandem ATK by 2.5x.' }],
        criteria: null,
      },
    });
    const state = createCaptainCoverageFilterState({
      requireSuperTandem: true,
      requireSuperTypesClasses: true,
    });

    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: onlySuperTandem,
          detail: onlySuperTandem,
        },
        state,
      ).matches,
    ).toBe(false);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: onlySuperType,
          detail: onlySuperType,
        },
        state,
      ).matches,
    ).toBe(false);
    expect(
      resolveCaptainCoverageFilterResult(
        captain,
        {
          character: bothSuperCapabilities,
          detail: bothSuperCapabilities,
        },
        state,
      ).matches,
    ).toBe(true);
  });

  it('reads available tier numbers from captain coverage entries', () => {
    const captain = createCharacter({
      id: 4571,
      captainAbilityCoverage: buildImuCoverage(),
    });
    expect(getCaptainCoverageAvailableTierNumbers(captain)).toEqual([1, 2, 3]);
  });

  it('returns no tiers for a captain without coverage data', () => {
    const captain = createCharacter({ id: 7000 });
    expect(getCaptainCoverageAvailableTierNumbers(captain)).toEqual([]);
  });

  it('passes any target when requiredTiers is empty (default permissive behaviour)', () => {
    const captain = createCharacter({
      id: 4571,
      captainAbilityCoverage: buildImuCoverage(),
    });
    const anyTarget = createCharacter({ id: 9001, cost: 30 });
    expect(matchesCaptainCoverageRequiredTiers(captain, anyTarget, [])).toBe(true);
  });

  it('requires the target to match at least one of the requested tiers', () => {
    const captain = createCharacter({
      id: 4571,
      captainAbilityCoverage: buildImuCoverage(),
    });
    const cost70Target = createCharacter({ id: 9001, cost: 70 });
    const cost30Target = createCharacter({ id: 9002, cost: 30 });

    // Tier 2 = Cost 70+
    expect(matchesCaptainCoverageRequiredTiers(captain, cost70Target, [2])).toBe(true);
    expect(matchesCaptainCoverageRequiredTiers(captain, cost30Target, [2])).toBe(false);

    // Tier 1 = baseline (fallback-other): matches anyone NOT in subset tier
    expect(matchesCaptainCoverageRequiredTiers(captain, cost70Target, [1])).toBe(false);
    expect(matchesCaptainCoverageRequiredTiers(captain, cost30Target, [1])).toBe(true);

    // Selecting both tiers passes both targets
    expect(matchesCaptainCoverageRequiredTiers(captain, cost70Target, [1, 2])).toBe(true);
    expect(matchesCaptainCoverageRequiredTiers(captain, cost30Target, [1, 2])).toBe(true);
  });

  /*
   * 869exmkcm. Captain Coverage's result pass hands the matcher a list item plus a summary, and a
   * list item has no `detail` - where the tier matcher used to read tags. 77 tag-scoped tiers in
   * the shipped data listed nobody, e.g. #4379 Saturn's [Five Elders] tier.
   */
  it('matches a tag-scoped tier from the summary when the target is a list item', () => {
    const captain = createCharacter({ id: 4379, captainAbilityCoverage: buildTagTierCoverage() });
    const fiveElder = createCharacter({ id: 4410, characterTags: ['Five Elders'] });
    const { detail: _detail, ...fiveElderListItem } = fiveElder;
    const outsider = createCharacter({ id: 4411, characterTags: ['Navy'] });
    const state = createCaptainCoverageFilterState({
      requireCaptainCoverage: false,
      requiredTiers: [1],
    });

    const resolveTier = (target: CharacterDetailRecord, character: CharacterListItem) =>
      resolveCaptainCoverageFilterResult(
        captain,
        { character, summary: summarizeCaptainCoverageTarget(target) },
        state,
      ).matchesRequiredTiers;

    expect(resolveTier(fiveElder, fiveElderListItem as CharacterListItem)).toBe(true);
    expect(resolveTier(outsider, outsider)).toBe(false);
    // A detail-bearing target still reads its own tags when no list is given.
    expect(matchesCaptainCoverageRequiredTiers(captain, fiveElder, [1])).toBe(true);
  });

  /*
   * 869exmkcm. #4110/#4111 Tier 2: "boosts ATK of Driven and Slasher characters by 6x if they
   * are a Cost 40 or less character". The cost narrows the classes; OR-ing it listed every
   * cost <= 40 character, 2,714 of whom get no boost.
   */
  it('reads a cost range on a class-scoped tier as a restriction, not an alternative', () => {
    const captain = createCharacter({
      id: 4110,
      captainAbilityCoverage: buildClassCostTierCoverage(),
    });

    const qualifies = (classes: string[], cost: number) =>
      matchesCaptainCoverageRequiredTiers(
        captain,
        createCharacter({ id: 9100, classes, cost }),
        [2],
      );

    expect(qualifies(['Slasher', 'Fighter'], 30)).toBe(true);
    expect(qualifies(['Driven'], 40)).toBe(true);
    expect(qualifies(['Fighter'], 1)).toBe(false);
    expect(qualifies(['Driven'], 50)).toBe(false);
    // A cost-only tier keeps treating the cost as the whole condition.
    const costOnlyCaptain = createCharacter({
      id: 4572,
      captainAbilityCoverage: buildCostOnlyCoverage(),
    });
    expect(
      matchesCaptainCoverageRequiredTiers(
        costOnlyCaptain,
        createCharacter({ id: 9101, cost: 20 }),
        [1],
      ),
    ).toBe(true);
  });

  /*
   * The same restriction reaches Auto Team Builder's full captain-ability coverage, which counts
   * a tier as covered only when some member of the team qualifies. #4111 costs 55, so it no
   * longer covers its own Tier 2 - it does not get that boost - and the team needs a Driven or
   * Slasher member of Cost 40 or less, which is what the ability says.
   */
  it('counts a class-and-cost tier as covered only by a member inside both limits', () => {
    const captain = createCharacter({
      id: 4111,
      classes: ['Driven', 'Slasher'],
      cost: 55,
      captainAbilityCoverage: buildClassCostTierCoverage(),
    });
    const cheapFighter = createCharacter({ id: 9200, classes: ['Fighter'], cost: 30 });
    const cheapSlasher = createCharacter({ id: 9201, classes: ['Slasher'], cost: 30 });

    expect(
      resolveCaptainAllTierCoverage(captain, [{ character: captain }, { character: cheapFighter }])
        .matches,
    ).toBe(false);
    expect(
      resolveCaptainAllTierCoverage(captain, [{ character: captain }, { character: cheapSlasher }])
        .matches,
    ).toBe(true);
  });

  /*
   * 1amndjnucfk. The Auto Team Builder reads the normal Captain ability (owner, 2026-12-07), so a
   * tier built from a "Boosted Ability:" neither counts as a tier the team must cover nor makes a
   * unit count as boosted. Captain Coverage still offers it as a tier of its own.
   */
  it('leaves the Boosted Ability tiers out of the Auto Team Builder tier coverage', () => {
    const captain = createCharacter({
      id: 3370,
      classes: ['Free Spirit'],
      captainAbilityCoverage: buildNormalAndBoostedCoverage(),
    });
    const freeSpirit = createCharacter({ id: 9300, classes: ['Free Spirit'] });
    const slasher = createCharacter({ id: 9301, classes: ['Slasher'] });

    expect(getCaptainCoverageAvailableTierNumbers(captain)).toEqual([1, 2]);
    expect(resolveCaptainAllTierCoverage(captain, [{ character: captain }, { character: slasher }])).toEqual(
      expect.objectContaining({ totalTierCount: 1, applicableTierCount: 1, matches: true }),
    );
    expect(targetMatchesAnyApplicableCaptainCoverageTier(captain, freeSpirit)).toBe(true);
    expect(targetMatchesAnyApplicableCaptainCoverageTier(captain, slasher)).toBe(false);
  });

  // Only the "Boosted Ability" state is left out: a tier of another Captain state still counts.
  it('still counts a tier of another Captain state, such as "Powered Up Captain:"', () => {
    const coverage = buildNormalAndBoostedCoverage();
    const [normal, boosted] = coverage.entries[0].tiers;
    coverage.entries[0].tiers.push({
      ...boosted,
      tier: 3,
      scope: 'subset',
      characterConditions: { ...normal.characterConditions, classes: ['Slasher'] },
      triggerConditions: [
        {
          kind: 'captain-branch-state',
          branchLabel: 'Powered Up Captain',
          rawClause: 'Powered Up Captain:',
        },
      ],
      clauses: ['Boosts ATK of Slasher characters by 4x'],
      atkBoost: 4,
    });
    const captain = createCharacter({
      id: 3370,
      classes: ['Free Spirit'],
      captainAbilityCoverage: coverage,
    });
    const slasher = createCharacter({ id: 9301, classes: ['Slasher'] });

    expect(resolveCaptainAllTierCoverage(captain, [{ character: captain }, { character: slasher }])).toEqual(
      expect.objectContaining({ totalTierCount: 2 }),
    );
    expect(targetMatchesAnyApplicableCaptainCoverageTier(captain, slasher)).toBe(true);
  });

  it('uses parsed tier metadata when text coverage has no targetable cost clauses', () => {
    const captain = createCharacter({
      id: 4572,
      captainAbilityCoverage: buildCostOnlyCoverage(),
    });
    const lowCostTarget = createCharacter({ id: 9003, cost: 20 });
    const highCostTarget = createCharacter({ id: 9004, cost: 55 });

    expect(targetMatchesAnyApplicableCaptainCoverageTier(captain, lowCostTarget)).toBe(true);
    expect(targetMatchesAnyApplicableCaptainCoverageTier(captain, highCostTarget)).toBe(false);
  });

  it('integrates requiredTiers filter into the overall match result', () => {
    const captain = createCharacter({
      id: 4571,
      captainAbilityCoverage: buildImuCoverage(),
      captainAbility:
        'Boosts ATK of Cost 70 or more characters by 6x, boosts ATK of all other characters by 4x, boosts HP of all characters by 1.5x.',
    });
    const cost70Target = createCharacter({ id: 9001, cost: 70 });
    const cost30Target = createCharacter({ id: 9002, cost: 30 });

    const stateRequireTier2 = createCaptainCoverageFilterState({
      requireCaptainCoverage: false,
      requiredTiers: [2],
    });

    const cost70Result = resolveCaptainCoverageFilterResult(
      captain,
      { character: cost70Target, detail: cost70Target },
      stateRequireTier2,
    );
    const cost30Result = resolveCaptainCoverageFilterResult(
      captain,
      { character: cost30Target, detail: cost30Target },
      stateRequireTier2,
    );

    expect(cost70Result.matchesRequiredTiers).toBe(true);
    expect(cost70Result.matches).toBe(true);
    expect(cost30Result.matchesRequiredTiers).toBe(false);
    expect(cost30Result.matches).toBe(false);
  });

  it('switches the all-clauses toggle to the stricter Captain Ability coverage mode', () => {
    const captain = createCharacter({
      id: 4561,
      captainAbility: blackbeardEmperorCaptainAbility,
      type: 'QCK',
      classes: ['Free Spirit', 'Driven'],
      characterTags: ['Blackbeard Pirates', 'Four Emperors'],
    });
    const qckTaggedNonFreeSpiritTarget = createCharacter({
      id: 456103,
      type: 'QCK',
      classes: ['Driven', 'Powerhouse'],
      characterTags: ['Blackbeard Pirates'],
    });

    const simpleResult = resolveCaptainCoverageFilterResult(captain, {
      character: qckTaggedNonFreeSpiritTarget,
      detail: qckTaggedNonFreeSpiritTarget,
    });
    const fullResult = resolveCaptainCoverageFilterResult(
      captain,
      {
        character: qckTaggedNonFreeSpiritTarget,
        detail: qckTaggedNonFreeSpiritTarget,
      },
      createCaptainCoverageFilterState({ requireFullCoverage: true }),
    );

    expect(simpleResult.coverageMode).toBe('simpleBoostScope');
    expect(simpleResult.matches).toBe(true);
    expect(fullResult.coverageMode).toBe('fullAbilityCoverage');
    expect(fullResult.matches).toBe(false);
    expect(fullResult.matchesCaptainCoverage).toBe(false);
  });
});

describe('resolveCaptainAllTierCoverage', () => {
  it('matches when every captain ability tier has at least one team slot covering it', () => {
    const captain = createCharacter({
      id: 9001,
      captainAbilityCoverage: buildTwoTierFighterFallbackCoverage(),
    });
    const fighterSlot = createCharacter({ id: 9101, classes: ['Fighter'], type: 'DEX' });
    const nonFighterSlot = createCharacter({ id: 9102, classes: ['Cerebral'], type: 'QCK' });

    const result = resolveCaptainAllTierCoverage(captain, [
      { character: fighterSlot },
      { character: nonFighterSlot },
    ]);

    expect(result.applicableTierCount).toBe(2);
    expect(result.matchedTierCount).toBe(2);
    expect(result.matches).toBe(true);
    expect(result.uncoveredTierLabels).toEqual([]);
  });

  it('fails when a non-fallback tier has no matching slot', () => {
    const captain = createCharacter({
      id: 9002,
      captainAbilityCoverage: buildTwoTierFighterFallbackCoverage(),
    });
    const cerebralSlot = createCharacter({ id: 9201, classes: ['Cerebral'], type: 'QCK' });

    const result = resolveCaptainAllTierCoverage(captain, [
      { character: cerebralSlot },
      { character: cerebralSlot },
    ]);

    expect(result.matches).toBe(false);
    expect(result.uncoveredTierLabels).toEqual(['Tier 1']);
    expect(result.matchedTierCount).toBe(1);
  });

  it('fails when the fallback tier has no slot that misses the more-specific tier', () => {
    const captain = createCharacter({
      id: 9003,
      captainAbilityCoverage: buildTwoTierFighterFallbackCoverage(),
    });
    const fighterSlot = createCharacter({ id: 9301, classes: ['Fighter'], type: 'DEX' });

    const result = resolveCaptainAllTierCoverage(captain, [
      { character: fighterSlot },
      { character: fighterSlot },
    ]);

    expect(result.matches).toBe(false);
    expect(result.uncoveredTierLabels).toEqual(['Tier 2']);
  });

  it('returns matches=true for captains without tier data', () => {
    const captain = createCharacter({ id: 9004 });
    const slot = createCharacter({ id: 9401 });

    const result = resolveCaptainAllTierCoverage(captain, [{ character: slot }]);

    expect(result.matches).toBe(true);
    expect(result.applicableTierCount).toBe(0);
    expect(result.tierResults).toEqual([]);
  });

  it('ignores self-only tiers that no team slot can satisfy', () => {
    const captain = createCharacter({
      id: 9005,
      captainAbilityCoverage: buildSelfOnlyAndUniversalCoverage(),
    });
    const slot = createCharacter({ id: 9501, classes: ['Fighter'], type: 'DEX' });

    const result = resolveCaptainAllTierCoverage(captain, [{ character: slot }]);

    expect(result.matches).toBe(true);
    expect(result.applicableTierCount).toBe(1);
    expect(result.tierResults).toHaveLength(2);
    expect(result.tierResults[0]?.notApplicable).toBe(true);
  });

  it('ignores non-targeting tiers that do not boost crew slots', () => {
    const captain = createCharacter({
      id: 9006,
      captainAbilityCoverage: buildNoScopeDamageReductionCoverage(),
    });
    const slot = createCharacter({ id: 9601, classes: ['Striker'], type: 'INT' });

    const result = resolveCaptainAllTierCoverage(captain, [{ character: slot }]);

    expect(result.matches).toBe(true);
    expect(result.applicableTierCount).toBe(0);
    expect(result.tierResults).toHaveLength(1);
    expect(result.tierResults[0]?.notApplicable).toBe(true);
  });

  it('requires crew-composition conditions when resolving all tier coverage', () => {
    const captain = createCharacter({
      id: 9007,
      captainAbilityCoverage: buildUniversalClassCompositionCoverage(),
    });
    const allAllowedClasses = [
      'Fighter',
      'Slasher',
      'Shooter',
      'Striker',
      'Fighter',
      'Slasher',
    ].map((characterClass, index) =>
      createCharacter({ id: 9700 + index, classes: [characterClass], type: 'DEX' }),
    );
    const offClassTeam = [
      ...allAllowedClasses.slice(0, 5),
      createCharacter({ id: 9706, classes: ['Cerebral'], type: 'DEX' }),
    ];

    expect(
      resolveCaptainAllTierCoverage(
        captain,
        allAllowedClasses.map((character) => ({ character })),
      ).matches,
    ).toBe(true);
    expect(
      resolveCaptainAllTierCoverage(
        captain,
        offClassTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(false);
  });

  it('treats grouped crew-composition conditions as alternatives', () => {
    const captain = createCharacter({
      id: 9008,
      captainAbilityCoverage: buildGroupedAlternativeCoverage(),
    });
    const landOfWanoTeam = Array.from({ length: 4 }, (_, index) =>
      createCharacter({ id: 9800 + index, characterTags: ['Land of Wano Arc'] }),
    );
    const eggheadTeam = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 9810 + index, characterTags: ['Egghead Arc'] }),
    );
    const uncoveredTeam = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 9820 + index, characterTags: ['Blackbeard Pirates'] }),
    );

    expect(
      resolveCaptainAllTierCoverage(
        captain,
        landOfWanoTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(true);
    expect(
      resolveCaptainAllTierCoverage(
        captain,
        eggheadTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(true);
    expect(
      resolveCaptainAllTierCoverage(
        captain,
        uncoveredTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(false);
  });

  it('allows duplicate types to satisfy count-alternative crew-composition conditions', () => {
    const captain = createCharacter({
      id: 9008,
      captainAbilityCoverage: {
        entries: [
          {
            key: 'captain',
            label: 'Captain Ability',
            tiers: [
              {
                tier: 1,
                kind: 'conditional',
                scope: 'crew-wide',
                characterConditions: {
                  universal: true,
                  fallbackOther: false,
                  selfOnly: false,
                  types: [],
                  classes: [],
                  characterTags: [],
                },
                teamConditions: [
                  {
                    kind: 'crew-composition',
                    types: ['STR', 'DEX'],
                    classes: [],
                    characterTags: [],
                    minCount: 2,
                    rawClause: 'crew has 2+ [STR] or [DEX] characters',
                  },
                ],
                fieldConditions: [],
                triggerConditions: [],
                clauses: ['boosts ATK of all characters by 5x'],
                atkBoost: 5,
              },
            ],
          },
        ],
      },
    });
    const twoStrTeam = Array.from({ length: 2 }, (_, index) =>
      createCharacter({ id: 9880 + index, type: 'STR' }),
    );

    expect(
      resolveCaptainAllTierCoverage(
        captain,
        twoStrTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(true);
  });

  it('requires each listed type for rainbow crew-composition conditions', () => {
    const captain = createCharacter({
      id: 9009,
      captainAbilityCoverage: {
        entries: [
          {
            key: 'captain',
            label: 'Captain Ability',
            tiers: [
              {
                tier: 1,
                kind: 'conditional',
                scope: 'crew-wide',
                characterConditions: {
                  universal: true,
                  fallbackOther: false,
                  selfOnly: false,
                  types: [],
                  classes: [],
                  characterTags: [],
                },
                teamConditions: [
                  {
                    kind: 'crew-composition',
                    types: ['STR', 'DEX', 'QCK', 'PSY', 'INT'],
                    classes: [],
                    characterTags: [],
                    minCount: 5,
                    rawClause:
                      'there is a [STR], [DEX], [QCK], [PSY] and [INT] character in your crew',
                  },
                ],
                fieldConditions: [],
                triggerConditions: [],
                clauses: ['boosts ATK of all characters by 5x'],
                atkBoost: 5,
              },
            ],
          },
        ],
      },
    });
    const rainbowTeam = ['STR', 'DEX', 'QCK', 'PSY', 'INT'].map((type, index) =>
      createCharacter({ id: 9900 + index, type }),
    );
    const duplicateTypeTeam = Array.from({ length: 5 }, (_, index) =>
      createCharacter({ id: 9910 + index, type: 'STR' }),
    );

    expect(
      resolveCaptainAllTierCoverage(
        captain,
        rainbowTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(true);
    expect(
      resolveCaptainAllTierCoverage(
        captain,
        duplicateTypeTeam.map((character) => ({ character })),
      ).matches,
    ).toBe(false);
  });
});

function createCharacter(
  overrides: Partial<CharacterDetailRecord> & {
    builderAbilities?: NormalizedBuilderAbility[];
    captainAbility?: string;
    captainAbilityCoverage?: CharacterCaptainAbilityCoverage;
    characterTags?: string[];
    classes?: string[];
    id: number;
    superClass?: CharacterDetailRecord['detail']['superClass'];
    superTandemData?: CharacterDetailRecord['detail']['superTandemData'];
    superType?: CharacterDetailRecord['detail']['superType'];
    type?: string;
  },
): CharacterDetailRecord {
  const classes = overrides.classes ?? ['Fighter', 'Slasher'];
  const type = overrides.type ?? 'DEX';

  return {
    id: overrides.id,
    name: overrides.name ?? `Character ${overrides.id}`,
    searchText: '',
    isIncomplete: false,
    type,
    classes,
    primaryClass: classes[0] ?? 'Fighter',
    secondaryClass: classes[1] ?? null,
    stars: 5,
    cost: overrides.cost ?? 55,
    combo: 4,
    captainHpBoost: 0,
    captainAtkBoost: 0,
    captainAverageBoost: 0,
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
      captainAbilityCoverage: overrides.captainAbilityCoverage,
      captainNotes: null,
      specialName: null,
      specialText: null,
      specialNotes: null,
      superSpecialText: null,
      superSpecialCriteriaText: null,
      superSpecialNotes: null,
      superSpecialCriteria: null,
      partyConflictKeys: [],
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
  } satisfies CharacterDetailRecord;
}

function buildTwoTierFighterFallbackCoverage(): CharacterCaptainAbilityCoverage {
  const tiers: CharacterCaptainAbilityCoverageTier[] = [
    {
      tier: 1,
      kind: 'conditional',
      scope: 'subset',
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: ['Fighter'],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['boosts ATK of Fighter characters by 3x'],
      atkBoost: 3,
    },
    {
      tier: 2,
      kind: 'baseline',
      scope: 'crew-wide',
      characterConditions: {
        universal: true,
        fallbackOther: true,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['boosts ATK of all other characters by 1.5x'],
      atkBoost: 1.5,
    },
  ];
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers,
      },
    ],
  };
}

/** #3370's shape: Free Spirit 3x, and a Boosted Ability that boosts all characters by 5x. */
function buildNormalAndBoostedCoverage(): CharacterCaptainAbilityCoverage {
  const noConditions = {
    universal: false,
    fallbackOther: false,
    selfOnly: false,
    types: [],
    classes: [],
    characterTags: [],
  };
  const tiers: CharacterCaptainAbilityCoverageTier[] = [
    {
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      characterConditions: { ...noConditions, classes: ['Free Spirit'] },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['Boosts ATK of Free Spirit characters by 3x'],
      atkBoost: 3,
    },
    {
      tier: 2,
      kind: 'conditional',
      scope: 'crew-wide',
      characterConditions: { ...noConditions, universal: true },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [
        {
          kind: 'captain-branch-state',
          branchLabel: 'Boosted Ability',
          rawClause: 'Boosted Ability:',
        },
      ],
      clauses: ['Boosts ATK of all characters by 5x'],
      atkBoost: 5,
    },
  ];
  return { entries: [{ key: 'captain', label: 'Captain Ability', tiers }] };
}

function buildSelfOnlyAndUniversalCoverage(): CharacterCaptainAbilityCoverage {
  const tiers: CharacterCaptainAbilityCoverageTier[] = [
    {
      tier: 1,
      kind: 'baseline',
      scope: 'captain-only',
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: true,
        types: [],
        classes: [],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['boosts ATK of this character by 12x'],
      atkBoost: 12,
    },
    {
      tier: 2,
      kind: 'baseline',
      scope: 'crew-wide',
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
      triggerConditions: [],
      clauses: ['boosts HP of all characters by 1.5x'],
      hpBoost: 1.5,
    },
  ];
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers,
      },
    ],
  };
}

function buildNoScopeDamageReductionCoverage(): CharacterCaptainAbilityCoverage {
  const tiers: CharacterCaptainAbilityCoverageTier[] = [
    {
      tier: 1,
      kind: 'baseline',
      scope: 'none',
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['Reduces damage received from [INT] enemies by 20%'],
    },
  ];
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers,
      },
    ],
  };
}

function buildTagTierCoverage(): CharacterCaptainAbilityCoverage {
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          {
            tier: 1,
            kind: 'conditional',
            scope: 'subset',
            characterConditions: {
              universal: false,
              fallbackOther: false,
              selfOnly: false,
              types: [],
              classes: [],
              characterTags: ['Five Elders'],
            },
            teamConditions: [],
            fieldConditions: [],
            triggerConditions: [],
            clauses: ['Boosts ATK of [Five Elders] characters by 5x'],
            atkBoost: 5,
          },
        ],
      },
    ],
  };
}

function buildClassCostTierCoverage(): CharacterCaptainAbilityCoverage {
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          {
            tier: 2,
            kind: 'conditional',
            scope: 'subset',
            characterConditions: {
              universal: false,
              fallbackOther: false,
              selfOnly: false,
              types: [],
              classes: ['Driven', 'Slasher'],
              characterTags: [],
              costRange: { max: 40 },
            },
            teamConditions: [],
            fieldConditions: [],
            triggerConditions: [],
            clauses: [
              'Boosts ATK of Driven and Slasher characters by 6x if they are a Cost 40 or less character',
            ],
            atkBoost: 6,
          },
        ],
      },
    ],
  };
}

function buildCostOnlyCoverage(): CharacterCaptainAbilityCoverage {
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          {
            tier: 1,
            kind: 'baseline',
            scope: 'subset',
            characterConditions: {
              universal: false,
              fallbackOther: false,
              selfOnly: false,
              types: [],
              classes: [],
              characterTags: [],
              costRange: { max: 20 },
            },
            teamConditions: [],
            fieldConditions: [],
            triggerConditions: [],
            clauses: ['Boosts ATK of Cost 20 or less characters by 3x'],
            atkBoost: 3,
          },
        ],
      },
    ],
  };
}

function buildUniversalClassCompositionCoverage(): CharacterCaptainAbilityCoverage {
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          {
            tier: 1,
            kind: 'conditional',
            scope: 'crew-wide',
            characterConditions: {
              universal: true,
              fallbackOther: false,
              selfOnly: false,
              types: [],
              classes: [],
              characterTags: [],
            },
            teamConditions: [
              {
                kind: 'crew-composition',
                minCount: 6,
                classes: ['Fighter', 'Slasher', 'Shooter', 'Striker'],
                rawClause:
                  'crew has 6 characters with Fighter, Slasher, Shooter or Striker classes',
              },
            ],
            fieldConditions: [],
            triggerConditions: [],
            clauses: ['boosts ATK of all characters by 3x'],
            atkBoost: 3,
          },
        ],
      },
    ],
  };
}

function buildGroupedAlternativeCoverage(): CharacterCaptainAbilityCoverage {
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          {
            tier: 1,
            kind: 'conditional',
            scope: 'crew-wide',
            characterConditions: {
              universal: true,
              fallbackOther: false,
              selfOnly: false,
              types: [],
              classes: [],
              characterTags: [],
            },
            teamConditions: [
              {
                kind: 'crew-composition',
                conditionGroup: 'condition-or-1',
                minCount: 4,
                characterTags: ['Kid Pirates', 'Worst Generation', 'Land of Wano Arc'],
                rawClause:
                  'crew has 4+ [Kid Pirates], [Worst Generation] or [Land of Wano Arc] characters',
              },
              {
                kind: 'crew-composition',
                conditionGroup: 'condition-or-1',
                minCount: 6,
                characterTags: ['Kid Pirates', 'Worst Generation', 'Egghead Arc'],
                rawClause:
                  'crew has 6 [Kid Pirates], [Worst Generation] or [Egghead Arc] characters',
              },
            ],
            fieldConditions: [],
            triggerConditions: [],
            clauses: ['boosts base ATK of [Paramythia-type] characters by 500'],
            atkBoost: 500,
          },
        ],
      },
    ],
  };
}

function buildImuCoverage(): CharacterCaptainAbilityCoverage {
  const tiers: CharacterCaptainAbilityCoverageTier[] = [
    {
      tier: 1,
      kind: 'baseline',
      scope: 'crew-wide',
      characterConditions: {
        universal: true,
        fallbackOther: true,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['boosts ATK of all other characters by 4x', 'boosts HP of all characters by 1.5x'],
      atkBoost: 4,
      hpBoost: 1.5,
    },
    {
      tier: 2,
      kind: 'unconditional-top',
      scope: 'crew-wide',
      characterConditions: {
        universal: true,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
        costRange: { min: 70 },
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: [
        'Boosts ATK of Cost 70 or more characters by 6x',
        'boosts HP of all characters by 1.5x',
      ],
      atkBoost: 6,
      hpBoost: 1.5,
    },
    {
      tier: 3,
      kind: 'conditional',
      scope: 'subset',
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
        costRange: { min: 70 },
      },
      teamConditions: [{ kind: 'requires-captain', rawClause: 'this character is your Captain' }],
      fieldConditions: [],
      triggerConditions: [
        {
          kind: 'action-special-excellent',
          durationTurns: 3,
          rawClause: 'performs EXCELLENT with their Action Special',
        },
      ],
      clauses: ['boosts ATK of Cost 70 or more characters by 6.5x'],
      atkBoost: 6.5,
    },
  ];
  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers,
      },
    ],
  };
}
