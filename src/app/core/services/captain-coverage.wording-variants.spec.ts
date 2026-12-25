import { describe, expect, it } from 'vitest';

import {
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
} from '../models/optc.models';
import { captainValueInRange, readCaptainClauseRanges } from '../grammar/captain-boost-grammar';
import { matchesCaptainCoverageTier } from './captain-coverage-filter.utils';
import { buildCaptainCoverageTierView } from './captain-coverage-tier-view.utils';
import { parseCaptainTagConditionBranches } from './captain-tag-conditions.utils';
import {
  createCaptainBoostScopeCache,
  resolveCaptainBoostScope,
  resolveCaptainCoverage,
} from './captain-coverage.utils';
import { normalizeCaptainAbilityCoverage } from './optc-repository.service';

/*
 * 1amndjnqk7g. The app reads a Captain's coverage from its text with the same wording rewrite the
 * build applies before it writes the tiers, so Captain Coverage now finds who these Captains
 * boost. The texts are the shipped ones (dataset v36).
 */
const LAW_2001 =
  "Boosts Slasher and Free Spirit character's ATK by 2.5x, by 3.5x after 3 consecutive PERFECTs, by 4x after 5 consecutive PERFECTs. Recovers 1,000 HP at the end of each turn.";
const ZORO_2097 =
  "Boosts Slasher and Driven character's ATK by 2.75x and their HP by 1.2x, by 3x after 2 consecutive PERFECTs, by 3.3x after 5 consecutive PERFECTs.";
const ZORO_2096 =
  "Boosts Slasher and Driven character's ATK by 2.25x, by 2.5x after 2 consecutive PERFECTs, by 2.75x after 5 consecutive PERFECTs.";
const SUKIYAKI_4044 =
  'Boosts ATK of [QCK], Slasher, and Free Spirit characters 3.25x and reduces Bind duration by 1 turn.';
const VEGAPUNK_4261 =
  'Changes all orbs into [BOMB] orbs at the start of the fight, reduces Special Cooldown of all characters by 1 turn at the start of the fight, boosts ATK of all character by 4x, boosts HP of all character by 1.25x, makes [BOMB] and [S. BOMB] orbs beneficial for all characters, and restores Special Cooldown of all characters by 2 turns when they are rewinded.';
const NAMI_1366 =
  'Boosts RCV of Cerebral characters by 1.5x and their ATK by 1.5x, by 2.75x instead if they have a beneficial orb';
const SENGOKU_459 =
  'Reduces Special Cooldown of all characters by 2 turns at the start of the fight, boosts ATK of Cost 54 or 20 or less characters by 3x.';
// 1amndjnudcf. The ×4.5 needs [TND] or [WANO] orbs, so the card keeps the ×3.75 that needs nothing.
const HAWKINS_4116 =
  "Boosts [STR], Cerebral and Driven characters' ATK by 3.75x and HP by 1.25x, boosts their ATK by approximately 4.5x when they have [TND] or [WANO] orbs, and boosts damage dealt to enemies inflicted with Increase Damage Taken, delay, Poison, Venom, progressive Poison, DEF Down, or Paralysis by 1.2x";
// 1amndjnxpr9. The wording upstream uses since 2026-12-25: conditions in brackets after the boosts.
const STRAW_HATS_4698 =
  "Reduces crew's Special charge time by 2 turns and VS Effect gauge and Switch Effect by 2 at start of quest, boosts crew's ATK by approximately 5.75x when slots match (5.5x otherwise), HP and RCV by 1.3x, nullifies the application of enemy's Territory 1 time, and reduces crew's Special Reverse by 10 turns [If field has any applicable type Territory for the crew] Boosts that type's ATK by 1.2x [If 6 Fighter characters or 6 Striker characters are on the crew] Makes character's [STR][DEX][QCK][PSY][INT][RCV][TND] slots have matching slot effects, and makes character's normal attacks effective against all enemy types [If 3 or more [Four Emperors] [Royalty] [Mythical Zoan-type] [Paramythia-type] [Zoan-type] characters are on the crew and character is a Captain (Friend/Helper Captain does not count) and performs EXCELLENT for the Action Special] Boosts Striker characters' ATK by 1.25x for 1 turn";
// The combined form of the dual unit.
const SHAMROCK_4701 =
  "Boosts [STR], [PSY], and Striker characters' ATK by 7x, makes crew's [STR][PSY][TND] slots have matching slot effects, and tapping on this character with a [STR][PSY][TND] slot will apply -20% Striker Resistance to all enemies for 1 turn [If 4 or more [World Government] [Holy Knights] [Elbaph Arc] [Celestial Dragon] [Paramythia-type] characters are on the crew] Launches the following effect at start of quest: \"Reduces crew's VS Effect gauge and Switch Effect by 2\", and boosts [World Government] [Holy Knights] [Elbaph Arc] [Celestial Dragon] [Paramythia-type] characters' ATK by 1.2x";
const LOKI_4702 =
  "Reduces [PSY], Striker, and Driven characters' Special charge time by 2 turns and VS Effect gauge and Switch Effect by 2 at start of quest, boosts their ATK by 6x, HP by 1.65x, and crew cannot be blown away by attack [If field has \"Territory: Striker class\"] Boosts Striker characters' ATK by approximately 7x [If 6 Striker characters are on the crew] When crew launches Specials to boost damage dealt to enemies with a certain status effect, increases that effect by +0.25 (stackable with other further raising effects) [If 4 or more [Elbaph Arc] [Giant] [Ancient Giant] [Royalty] characters are on the crew and character is a Captain (Friend/Helper Captain does not count) and performs EXCELLENT for the Action Special] Boosts Striker characters' ATK by a further 1.25x for 1 turn";
const YAMATO_4709 =
  "Boosts [STR], Striker, and Free Spirit characters' ATK by 5.5x, boosts their ATK by approximately 5.75x when they have [WANO] slots, boosts their HP by 1.3x, changes crew's [STR] slots into [WANO] slots, and reduces damage taken by 15% [If 3 or more [Land of Wano Arc] [Mythical Zoan-type] characters are on the crew] Boosts [STR] characters' ATK by a further 1.1x";

describe('Captain Coverage reads the wording variants of a Captain boost', () => {
  it('finds the class a "character\'s ATK" Captain boosts (#2096)', () => {
    expect(matches(ZORO_2096, { classes: ['Slasher', 'Fighter'] })).toBe(true);
    expect(matches(ZORO_2096, { classes: ['Shooter', 'Cerebral'] })).toBe(false);
  });

  it('finds the classes a "character\'s ATK" Captain boosts (#2001)', () => {
    expect(matches(LAW_2001, { classes: ['Free Spirit', 'Shooter'] })).toBe(true);
    expect(matches(LAW_2001, { classes: ['Shooter', 'Cerebral'] })).toBe(false);
  });

  it('reads #2097\'s PERFECT alternatives as ATK and its HP rider as HP 1.2x', () => {
    expect(coverageOf(ZORO_2097, { classes: ['Driven', 'Fighter'] })).toEqual({
      matches: true,
      boosts: { hp: 1.2, atk: 3.3 },
    });
    expect(matches(ZORO_2097, { classes: ['Shooter', 'Cerebral'] })).toBe(false);
  });

  it('reads the same clauses from a scope cache, keyed before the rewrite', () => {
    const cache = createCaptainBoostScopeCache();
    const first = resolveCaptainBoostScope(ZORO_2096, 'simpleBoostScope', cache);
    const second = resolveCaptainBoostScope(ZORO_2096, 'simpleBoostScope', cache);
    expect(second).toBe(first);
    expect(first.allowedClasses).toEqual(expect.arrayContaining(['Slasher', 'Driven']));
    expect(resolveCaptainBoostScope(ZORO_2096, 'simpleBoostScope')).toEqual(first);
  });

  it('finds who a boost with no "by" covers (#4044)', () => {
    expect(matches(SUKIYAKI_4044, { type: 'QCK', classes: ['Shooter', 'Cerebral'] })).toBe(true);
    expect(matches(SUKIYAKI_4044, { type: 'STR', classes: ['Free Spirit', 'Cerebral'] })).toBe(true);
    expect(matches(SUKIYAKI_4044, { type: 'STR', classes: ['Shooter', 'Cerebral'] })).toBe(false);
  });

  it('reads "all character" as everyone (#4261)', () => {
    expect(matches(VEGAPUNK_4261, { type: 'INT', classes: ['Shooter', 'Cerebral'] })).toBe(true);
  });

  it('finds the class an ATK-after-RCV Captain boosts (#1366)', () => {
    expect(matches(NAMI_1366, { classes: ['Cerebral', 'Striker'] })).toBe(true);
    expect(matches(NAMI_1366, { classes: ['Shooter', 'Fighter'] })).toBe(false);
  });

  it('leaves a boost that needs [TND] or [WANO] orbs out of the card (#4116)', () => {
    const boosted = { matches: true, boosts: { hp: 1.25, atk: 3.75 } };
    expect(coverageOf(HAWKINS_4116, { type: 'STR', classes: ['Shooter', 'Slasher'] })).toEqual(boosted);
    expect(coverageOf(HAWKINS_4116, { type: 'DEX', classes: ['Driven', 'Slasher'] })).toEqual(boosted);
    expect(matches(HAWKINS_4116, { type: 'DEX', classes: ['Shooter', 'Slasher'] })).toBe(false);
  });

  it('boosts everyone with "crew\'s ATK", without the ×5.75 that needs matching slots (#4698)', () => {
    const boosted = { matches: true, boosts: { hp: 1.3, atk: 5.5 } };
    expect(coverageOf(STRAW_HATS_4698, { classes: ['Shooter', 'Cerebral'] })).toEqual(boosted);
    expect(coverageOf(STRAW_HATS_4698, { classes: ['Striker', 'Cerebral'] })).toEqual(boosted);
  });

  it('finds who "their ATK" means after a Special charge time cut (#4702)', () => {
    const boosted = { matches: true, boosts: { hp: 1.65, atk: 6 } };
    expect(coverageOf(LOKI_4702, { type: 'PSY' })).toEqual(boosted);
    expect(coverageOf(LOKI_4702, { classes: ['Driven', 'Slasher'] })).toEqual(boosted);
    expect(matches(LOKI_4702, { type: 'DEX', classes: ['Shooter', 'Slasher'] })).toBe(false);
  });

  it('reads the HP of "their HP" after "X characters\' ATK by Nx" (#4709)', () => {
    expect(coverageOf(YAMATO_4709, { type: 'STR' })).toEqual({ matches: true, boosts: { hp: 1.3, atk: 5.5 } });
  });

  it('does not boost a tag whose boost needs 4 such characters (#4701)', () => {
    expect(matches(SHAMROCK_4701, { type: 'DEX', characterTags: ['Holy Knights'] })).toBe(false);
    expect(matches(SHAMROCK_4701, { type: 'PSY' })).toBe(true);
  });

  it('reads the crew a bracketed condition asks for (#4698, #4701, #4709)', () => {
    const crewOf = (text: string) =>
      parseCaptainTagConditionBranches(text).map(({ requiredCount, labels }) => ({ requiredCount, labels }));
    expect(crewOf(SHAMROCK_4701)).toEqual([
      {
        requiredCount: 4,
        labels: ['World Government', 'Holy Knights', 'Elbaph Arc', 'Celestial Dragon', 'Paramythia-type'],
      },
    ]);
    expect(crewOf(STRAW_HATS_4698)).toEqual([
      {
        requiredCount: 3,
        labels: ['Four Emperors', 'Royalty', 'Mythical Zoan-type', 'Paramythia-type', 'Zoan-type'],
      },
    ]);
    expect(crewOf(YAMATO_4709)).toEqual([
      { requiredCount: 3, labels: ['Land of Wano Arc', 'Mythical Zoan-type'] },
    ]);
  });

  it('boosts cost 54 and cost 20 or less, not the costs between (#459)', () => {
    expect(matches(SENGOKU_459, { cost: 54 })).toBe(true);
    expect(matches(SENGOKU_459, { cost: 20 })).toBe(true);
    expect(matches(SENGOKU_459, { cost: 21 })).toBe(false);
    expect(matches(SENGOKU_459, { cost: 53 })).toBe(false);
    expect(matches(SENGOKU_459, { cost: 55 })).toBe(false);
  });
});

describe('a tier scoped to "Cost 54 or 20 or less"', () => {
  const tier = loadedTier({ max: 20, orValues: [54] });

  it('keeps the exact cost when the dataset is read', () => {
    expect(tier.characterConditions.costRange).toEqual({ max: 20, orValues: [54] });
  });

  it('admits cost 54 and cost 20 or less', () => {
    expect(matchesCaptainCoverageTier(tier, target({ cost: 54 }), [tier])).toBe(true);
    expect(matchesCaptainCoverageTier(tier, target({ cost: 20 }), [tier])).toBe(true);
    expect(matchesCaptainCoverageTier(tier, target({ cost: 21 }), [tier])).toBe(false);
  });

  it('names both in its scope label', () => {
    const view = buildCaptainCoverageTierView(tier);
    expect(view.scopeLabel).toBe('Cost ≤ 20 · or Cost 54');
    expect(view.scopeLabelTokens).toEqual([
      { key: 'captainTiers.scope.costMax', params: { max: 20 } },
      { key: 'captainTiers.scope.costOrValues', params: { values: '54' } },
    ]);
  });

  it('drops a stored exact cost that is not a number', () => {
    expect(loadedTier({ max: 20, orValues: [null, '', '54', 54] }).characterConditions.costRange).toEqual({
      max: 20,
      orValues: [54],
    });
    expect(loadedTier({ max: 20, orValues: [null] }).characterConditions.costRange).toEqual({ max: 20 });
  });

  it('does not carry the exact cost into a later clause that names its own cost', () => {
    const first = readCaptainClauseRanges('boosts ATK of Cost 54 or 20 or less characters by 3x');
    expect(first.costRange).toEqual({ max: 20, orValues: [54] });
    expect(readCaptainClauseRanges('boosts HP of Cost 30 or less characters by 1.2x', first).costRange).toEqual({
      max: 30,
    });
    expect(readCaptainClauseRanges('boosts HP of Slasher characters by 1.2x', first).costRange).toEqual({
      max: 20,
      orValues: [54],
    });
  });

  it('leaves a plain range as it was', () => {
    expect(captainValueInRange(54, { max: 20 })).toBe(false);
    expect(captainValueInRange(54, { max: 20, orValues: [54] })).toBe(true);
    expect(loadedTier({ max: 20 }).characterConditions.costRange).toEqual({ max: 20 });
  });
});

/*
 * 1amndjntg8d. A self-only owner written before the stat is not a boost the covered crewmate gets,
 * so it never raises the Captain's multiplier. The "own ATK" case failed before the fix; the
 * "this character's ATK" case was already right (its clause is uncovered) and guards a regression.
 */
describe('Captain Coverage keeps a self-only boost out of the multiplier', () => {
  it('ignores "own ATK" next to a crew boost', () => {
    expect(
      coverageOf('Boosts ATK of Slasher characters by 2x and own ATK by 4x.', { classes: ['Slasher', 'Fighter'] }),
    ).toEqual({ matches: true, boosts: { hp: 0, atk: 2 } });
  });

  it('ignores "this character\'s ATK" next to a crew boost', () => {
    expect(
      coverageOf("Boosts ATK of Slasher characters by 2x, boosts this character's ATK by 4x", {
        classes: ['Slasher', 'Fighter'],
      }),
    ).toEqual({ matches: true, boosts: { hp: 0, atk: 2 } });
  });
});

interface TargetShape {
  captainAbility?: string;
  characterTags?: string[];
  classes?: string[];
  cost?: number;
  type?: string;
}

function coverageOf(captainAbility: string, shape: TargetShape) {
  const coverage = resolveCaptainCoverage(target({ captainAbility }, 1), target(shape, 2), {
    coverageMode: 'simpleBoostScope',
  });
  return { matches: coverage.matches, boosts: coverage.boosts };
}

function matches(captainAbility: string, shape: TargetShape): boolean {
  return coverageOf(captainAbility, shape).matches;
}

function loadedTier(costRange: Record<string, unknown>): CharacterCaptainAbilityCoverageTier {
  const coverage = normalizeCaptainAbilityCoverage({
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
              costRange,
            },
            teamConditions: [],
            fieldConditions: [],
            triggerConditions: [],
            clauses: ['boosts ATK of Cost 54 or 20 or less characters by 3x'],
            atkBoost: 3,
          },
        ],
      },
    ],
  });
  const loaded = coverage?.entries[0]?.tiers[0];
  if (!loaded) {
    throw new Error('the tier did not load');
  }
  return loaded;
}

function target(shape: TargetShape, id = 2): CharacterDetailRecord {
  const classes = shape.classes ?? ['Shooter', 'Cerebral'];

  return {
    id,
    name: `Character ${id}`,
    searchText: '',
    isIncomplete: false,
    type: shape.type ?? 'QCK',
    classes,
    primaryClass: classes[0] ?? 'Shooter',
    secondaryClass: classes[1] ?? null,
    stars: 5,
    cost: shape.cost ?? 30,
    combo: 4,
    captainHpBoost: 0,
    captainAtkBoost: 0,
    captainAverageBoost: 0,
    stats: {
      min: { hp: null, atk: null, rcv: null },
      max: { hp: null, atk: null, rcv: null },
      growth: null,
    },
    regionArtwork: { exactLocal: false, thumbnailGlobal: false, thumbnailJapan: false },
    regionRelease: { availableOnGlobal: null },
    assets: { exactLocal: null, thumbnailGlobal: null, thumbnailJapan: null },
    imageUrl: 'assets/placeholders/character-card.svg',
    detailImageUrl: 'assets/placeholders/character-card.svg',
    detail: {
      characterId: id,
      captainAbility: shape.captainAbility ?? null,
      captainAbilityVariants: [],
      captainNotes: null,
      specialName: null,
      specialText: null,
      specialNotes: null,
      superSpecialText: null,
      superSpecialCriteriaText: null,
      superSpecialNotes: null,
      superSpecialCriteria: null,
      partyConflictKeys: [],
      characterTags: shape.characterTags ?? [],
      builderAbilities: [],
      sailorAbilities: [],
      sailorNotes: null,
      potentialAbilities: [],
      supportData: [],
      swapData: null,
      vsSpecial: null,
      superType: null,
      superClass: null,
      rumbleData: null,
    },
  } satisfies CharacterDetailRecord;
}
