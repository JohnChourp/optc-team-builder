import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  type CharacterCaptainAbilityCoverage,
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
} from '../models/optc.models';
import { BOOSTED_ABILITY_BRANCH_LABEL } from '../grammar/captain-boost-grammar';
import { countCoveredLeaderTiers, resolveTeamCoverageSummary } from './team-coverage-summary.utils';

describe('resolveTeamCoverageSummary', () => {
  it('returns isComplete=false when the team has fewer than 6 members', () => {
    const captain = createCharacter({ id: 4571, captainAbilityCoverage: buildImuCoverage() });
    const summary = resolveTeamCoverageSummary({
      captain,
      friendCaptain: captain,
      members: [createCharacter({ id: 9001, cost: 70 })],
    });
    expect(summary.isComplete).toBe(false);
    expect(summary.leaders.map((leader) => leader.tiers.map((tier) => tier.covered))).toEqual([
      [false, false, false],
    ]);
  });

  it('marks Tier 2 as covered in the list of each leader when all 6 team members are Cost 70+', () => {
    const captain = createCharacter({ id: 4571, captainAbilityCoverage: buildImuCoverage() });
    const friend = createCharacter({ id: 4572, captainAbilityCoverage: buildImuCoverage() });
    const team = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 9001 + index, cost: 70 }),
    );

    const summary = resolveTeamCoverageSummary({ captain, friendCaptain: friend, members: team });

    expect(summary.isComplete).toBe(true);
    // Tier 1 is the "all other" fallback — when every member qualifies for Tier 2, no one matches
    // the fallback, so Tier 1 is not covered. Tier 3 has the same character conditions as Tier 2
    // (Cost 70+); the trigger is in-fight only and not blocking from a team-composition perspective.
    // It also asks "this character is your Captain", which the Friend Captain never is.
    expect(coveredBySeat(summary)).toEqual({
      captain: { 1: false, 2: true, 3: true },
      friend: { 1: false, 2: true, 3: false },
    });
  });

  it('marks Tier 1 as covered when all 6 members fall in the fallback-other tier', () => {
    const captain = createCharacter({ id: 4571, captainAbilityCoverage: buildImuCoverage() });
    const team = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 9001 + index, cost: 30 }),
    );
    const summary = resolveTeamCoverageSummary({
      captain,
      friendCaptain: captain,
      members: team,
    });

    expect(coveredBySeat(summary)).toEqual({ both: { 1: true, 2: false, 3: false } });
  });

  it('lists only the Captain when the Friend Captain has no tier data', () => {
    const captain = createCharacter({ id: 4571, captainAbilityCoverage: buildImuCoverage() });
    const friendWithoutCoverage = createCharacter({ id: 1 });
    const team = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 9001 + index, cost: 70 }),
    );
    const summary = resolveTeamCoverageSummary({
      captain,
      friendCaptain: friendWithoutCoverage,
      members: team,
    });
    expect(coveredBySeat(summary)).toEqual({ captain: { 1: false, 2: true, 3: true } });
  });

  it('respects crew-composition team conditions when checking a tier', () => {
    const captain = createCharacter({
      id: 9999,
      captainAbilityCoverage: {
        entries: [
          {
            key: 'captain',
            label: 'Captain Ability',
            tiers: [
              {
                tier: 1,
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
                clauses: ['boosts ATK of all characters by 1.5x'],
                atkBoost: 1.5,
              },
              {
                tier: 2,
                kind: 'conditional',
                scope: 'subset',
                characterConditions: {
                  universal: false,
                  fallbackOther: false,
                  selfOnly: false,
                  types: [],
                  classes: ['Free Spirit'],
                  characterTags: [],
                },
                teamConditions: [
                  {
                    kind: 'crew-composition',
                    minCount: 4,
                    classes: ['Free Spirit'],
                    rawClause: 'crew has 4+ Free Spirit characters',
                  },
                ],
                fieldConditions: [],
                triggerConditions: [],
                clauses: ['boosts ATK of Free Spirit characters by 3x'],
                atkBoost: 3,
              },
            ],
          },
        ],
      },
    });
    const team4FreeSpirit = [
      ...Array.from({ length: 4 }, (_, i) =>
        createCharacter({ id: 8000 + i, classes: ['Free Spirit'] }),
      ),
      createCharacter({ id: 8004, classes: ['Fighter'] }),
      createCharacter({ id: 8005, classes: ['Fighter'] }),
    ];
    const summary = resolveTeamCoverageSummary({
      captain,
      friendCaptain: captain,
      members: team4FreeSpirit,
    });
    // Tier 2 character condition is "Free Spirit class" — only 4 of 6 members satisfy it.
    // Even though team composition (4+ FS) holds, not every member qualifies → tier 2 = none.
    expect(coveredBySeat(summary)).toEqual({ both: { 1: true, 2: false } });

    const team6FreeSpirit = Array.from({ length: 6 }, (_, i) =>
      createCharacter({ id: 8100 + i, classes: ['Free Spirit'] }),
    );
    const summary2 = resolveTeamCoverageSummary({
      captain,
      friendCaptain: captain,
      members: team6FreeSpirit,
    });
    expect(coveredBySeat(summary2)).toEqual({ both: { 1: true, 2: true } });
  });

  it('covers team-only conditional tiers when their crew condition is satisfied', () => {
    const captain = createCharacter({
      id: 4561,
      captainAbilityCoverage: buildTeamOnlyFreeSpiritCoverage(),
    });
    const fullFreeSpiritTeam = Array.from({ length: 6 }, (_, i) =>
      createCharacter({ id: 8400 + i, classes: ['Free Spirit'] }),
    );
    const partialFreeSpiritTeam = [
      ...Array.from({ length: 3 }, (_, i) =>
        createCharacter({ id: 8500 + i, classes: ['Free Spirit'] }),
      ),
      ...Array.from({ length: 3 }, (_, i) =>
        createCharacter({ id: 8510 + i, classes: ['Fighter'] }),
      ),
    ];

    const coveredSummary = resolveTeamCoverageSummary({
      captain,
      friendCaptain: captain,
      members: fullFreeSpiritTeam,
    });
    const coveredTier = coveredSummary.leaders[0]?.tiers.find((tier) => tier.tier === 2);

    expect(coveredTier).toMatchObject({
      kind: 'conditional',
      scopeLabel: 'Tier 2',
      /*
       * Structured, not the raw clause. The crew branch used to be dead code -
       * a rawClause check ran first and fired for all 240 crew conditions in the
       * dataset - so this line used to echo the parser's prose. It now renders
       * from minCount and classes, which is what the fixture actually carries.
       */
      conditionLines: ['Team: crew has 4+ Free Spirit'],
      effectsSummary: ['reduces Special Use Limit duration by 10 turns'],
      covered: true,
    });

    const uncoveredTier = resolveTeamCoverageSummary({
      captain,
      friendCaptain: captain,
      members: partialFreeSpiritTeam,
    }).leaders[0]?.tiers.find((tier) => tier.tier === 2);

    expect(uncoveredTier?.covered).toBe(false);
  });

  it('requires all slots to share one type for Dominant Type target coverage', () => {
    const captain = createCharacter({
      id: 4574,
      type: 'INT',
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
                  dominantType: true,
                  types: [],
                  classes: [],
                  characterTags: [],
                },
                teamConditions: [
                  {
                    kind: 'crew-composition',
                    minCount: 4,
                    sameType: true,
                    rawClause: 'your crew has 4+ characters of the same Type',
                  },
                ],
                fieldConditions: [],
                triggerConditions: [],
                clauses: [
                  'boosts ATK of the Dominant Type characters by 4.5x',
                  'Boosts HP of all characters by 1.25x',
                ],
                atkBoost: 4.5,
                hpBoost: 1.25,
              },
            ],
          },
        ],
      },
    });
    const mixedDominantTeam = [
      ...Array.from({ length: 4 }, (_, index) =>
        createCharacter({ id: 8200 + index, type: 'INT' }),
      ),
      createCharacter({ id: 8204, type: 'DEX' }),
      createCharacter({ id: 8205, type: 'DEX' }),
    ];
    const fullDominantTeam = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 8300 + index, type: 'INT' }),
    );

    expect(
      resolveTeamCoverageSummary({
        captain,
        friendCaptain: captain,
        members: mixedDominantTeam,
      }).leaders[0]?.tiers[0]?.covered,
    ).toBe(false);
    expect(
      resolveTeamCoverageSummary({
        captain,
        friendCaptain: captain,
        members: fullDominantTeam,
      }).leaders[0]?.tiers[0]?.covered,
    ).toBe(true);
  });

  /*
   * 1amndjnudcd. A tier number is a position inside one Captain Ability, so the panel never lines two
   * different leaders up by it. It used to: Imu as Captain with Kid as Friend Captain read
   * "Tier 2 · Cost 70+ · ATK 6x: Friend", Imu's text beside a mark that was about Kid's Tier 2.
   */
  it('lists two different leaders apart, each tier with its own text and its own answer', () => {
    const imu = createCharacter({
      id: 4571,
      name: 'Imu',
      cost: 99,
      classes: ['Driven'],
      captainAbilityCoverage: buildImuCoverage(),
    });
    // Cost 65, so the team misses Imu's Cost 70+ tier while everyone is Driven for Kid's.
    const kid = createCharacter({
      id: 4549,
      name: 'Kid',
      cost: 65,
      classes: ['Driven'],
      captainAbilityCoverage: buildDrivenCoverage(),
    });
    const subs = Array.from({ length: 4 }, (_, index) =>
      createCharacter({ id: 9001 + index, cost: 99, classes: ['Driven'] }),
    );

    const summary = resolveTeamCoverageSummary({
      captain: imu,
      friendCaptain: kid,
      members: [imu, kid, ...subs],
    });

    expect(
      summary.leaders.map(({ seat, name, tiers }) => ({
        seat,
        name,
        tiers: tiers.map(({ tier, effectsSummary, covered }) => [tier, effectsSummary[0], covered]),
      })),
    ).toEqual([
      {
        seat: 'captain',
        name: 'Imu',
        tiers: [
          [1, 'boosts ATK of all other characters by 4x', false],
          [2, 'Boosts ATK of Cost 70 or more characters by 6x', false],
          [3, 'boosts ATK of Cost 70 or more characters by 6.5x', false],
        ],
      },
      {
        seat: 'friend',
        name: 'Kid',
        tiers: [
          [1, 'boosts ATK of Driven characters by 5x', true],
          [2, 'boosts ATK of Driven characters by 6x', true],
        ],
      },
    ]);
  });

  it('keeps one list when the same character holds both leader seats', () => {
    const imu = createCharacter({ id: 4571, cost: 99, captainAbilityCoverage: buildImuCoverage() });
    const summary = resolveTeamCoverageSummary({
      captain: imu,
      // The hosts can hold two copies of one record, so the id decides, not the object.
      friendCaptain: { ...imu },
      members: Array.from({ length: 6 }, (_, index) => createCharacter({ id: 9001 + index, cost: 70 })),
    });

    expect(coveredBySeat(summary)).toEqual({ both: { 1: false, 2: true, 3: true } });
  });

  /*
   * 1amndjnxp63 (owner, 2026-12-24). The game writes "your Captain or Friend Captain" where the
   * Friend Captain counts too, and specials already read "your Captain" as that one seat.
   */
  it('counts a tier for "your Captain" from the Captain seat only', () => {
    const imu = createCharacter({ id: 4571, cost: 99, captainAbilityCoverage: buildImuCoverage() });
    const members = Array.from({ length: 6 }, (_, index) => createCharacter({ id: 9001 + index, cost: 70 }));
    const asCaptain = resolveTeamCoverageSummary({ captain: imu, friendCaptain: null, members });
    const asFriend = resolveTeamCoverageSummary({ captain: null, friendCaptain: imu, members });
    const twice = resolveTeamCoverageSummary({ captain: imu, friendCaptain: imu, members });

    expect(coveredBySeat(asCaptain)).toEqual({ captain: { 1: false, 2: true, 3: true } });
    expect(coveredBySeat(asFriend)).toEqual({ friend: { 1: false, 2: true, 3: false } });
    expect(twice.leaders[0]?.tiers.map((tier) => tier.captainSeatOnly)).toEqual([false, false, true]);

    expect(countCoveredLeaderTiers(asCaptain)).toBe(2);
    expect(countCoveredLeaderTiers(asFriend)).toBe(1);
    expect(countCoveredLeaderTiers(twice)).toBe(3);
  });

  it('keeps a Boosted Ability tier in the list, marked, and leaves it out of the count', () => {
    const robin = createCharacter({ id: 3445, captainAbilityCoverage: buildBoostedCoverage() });
    const kid = createCharacter({
      id: 4549,
      classes: ['Fighter', 'Driven'],
      captainAbilityCoverage: buildDrivenCoverage(),
    });
    const members = Array.from({ length: 6 }, (_, index) =>
      createCharacter({ id: 9001 + index, classes: ['Driven'] }),
    );
    const count = (captain: CharacterDetailRecord | null, friendCaptain: CharacterDetailRecord | null) =>
      countCoveredLeaderTiers(resolveTeamCoverageSummary({ captain, friendCaptain, members }));

    const [leader] = resolveTeamCoverageSummary({ captain: robin, friendCaptain: null, members }).leaders;
    expect(leader?.tiers.map(({ tier, boosted, covered }) => ({ tier, boosted, covered }))).toEqual([
      { tier: 1, boosted: false, covered: true },
      { tier: 2, boosted: true, covered: true },
    ]);

    expect(count(robin, null)).toBe(1);
    expect(count(kid, null)).toBe(2);
    // Each leader counts its own tiers, not the numbers the two happen to share.
    expect(count(robin, kid)).toBe(3);
    // The same character in both seats boosts twice, so its tiers count twice.
    expect(count(kid, kid)).toBe(4);
    expect(count(robin, robin)).toBe(2);
    expect(count(null, null)).toBe(0);
  });

  it('renders tier kind and tier condition lines in the shared summary panel', () => {
    const template = readFileSync(
      resolve(
        process.cwd(),
        'src/app/shared/team-coverage-summary/team-coverage-summary.component.html',
      ),
      'utf8',
    );
    const englishTranslations = JSON.parse(
      readFileSync(resolve(process.cwd(), 'public/i18n/team-coverage-summary/en.json'), 'utf8'),
    ) as { tierKinds?: Record<string, string> };
    const greekTranslations = JSON.parse(
      readFileSync(resolve(process.cwd(), 'public/i18n/team-coverage-summary/el.json'), 'utf8'),
    ) as { tierKinds?: Record<string, string> };

    expect(template).toContain("t('tierKinds.' + tier.kind)");
    expect(template).toContain('tier.conditionLines');
    expect(template).toContain('team-coverage-summary__conditions');
    expect(englishTranslations.tierKinds?.['conditional']).toBe('Conditional');
    expect(greekTranslations.tierKinds?.['conditional']).toBe('Υπό συνθήκη');
  });
});

/** What the panel says, by leader seat and tier number. */
function coveredBySeat(summary: ReturnType<typeof resolveTeamCoverageSummary>) {
  return Object.fromEntries(
    summary.leaders.map((leader) => [
      leader.seat,
      Object.fromEntries(leader.tiers.map((tier) => [tier.tier, tier.covered])),
    ]),
  );
}

/** Kid #4549's first two tiers: the same characters, the second only while HP is below 50%. */
function buildDrivenCoverage(): CharacterCaptainAbilityCoverage {
  const driven: CharacterCaptainAbilityCoverageTier = {
    tier: 1,
    kind: 'baseline',
    scope: 'subset',
    characterConditions: {
      universal: false,
      fallbackOther: false,
      selfOnly: false,
      types: [],
      classes: ['Driven'],
      characterTags: [],
    },
    teamConditions: [],
    fieldConditions: [],
    triggerConditions: [],
    clauses: ['boosts ATK of Driven characters by 5x'],
    atkBoost: 5,
  };

  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          driven,
          {
            ...driven,
            tier: 2,
            kind: 'conditional',
            triggerConditions: [{ kind: 'hp-below', hpPercent: 50, rawClause: 'HP is below 50%' }],
            clauses: ['boosts ATK of Driven characters by 6x'],
            atkBoost: 6,
          },
        ],
      },
    ],
  };
}

/** Robin #3445: ATK 3x for everyone, 5x in her Boosted Ability. */
function buildBoostedCoverage(): CharacterCaptainAbilityCoverage {
  const normal: CharacterCaptainAbilityCoverageTier = {
    tier: 1,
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
    clauses: ['Boosts ATK of all characters by 3x'],
    atkBoost: 3,
  };

  return {
    entries: [
      {
        key: 'captain',
        label: 'Captain Ability',
        tiers: [
          normal,
          {
            ...normal,
            tier: 2,
            kind: 'conditional',
            triggerConditions: [
              {
                kind: 'captain-branch-state',
                branchLabel: BOOSTED_ABILITY_BRANCH_LABEL,
                rawClause: `${BOOSTED_ABILITY_BRANCH_LABEL}:`,
              },
            ],
            clauses: ['Boosts ATK of all characters by 5x'],
            atkBoost: 5,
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

function buildTeamOnlyFreeSpiritCoverage(): CharacterCaptainAbilityCoverage {
  const tiers: CharacterCaptainAbilityCoverageTier[] = [
    {
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: false,
        types: ['QCK'],
        classes: ['Free Spirit'],
        characterTags: [],
      },
      teamConditions: [],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['Boosts ATK of [QCK] and Free Spirit characters by 6x'],
      atkBoost: 6,
    },
    {
      tier: 2,
      kind: 'conditional',
      scope: 'none',
      characterConditions: {
        universal: false,
        fallbackOther: false,
        selfOnly: false,
        types: [],
        classes: [],
        characterTags: [],
      },
      teamConditions: [
        {
          kind: 'crew-composition',
          minCount: 4,
          classes: ['Free Spirit'],
          rawClause: 'crew has 4+ Free Spirit characters',
        },
      ],
      fieldConditions: [],
      triggerConditions: [],
      clauses: ['reduces Special Use Limit duration by 10 turns'],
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

function createCharacter(
  overrides: Partial<CharacterDetailRecord> & {
    captainAbilityCoverage?: CharacterCaptainAbilityCoverage;
    characterTags?: string[];
    classes?: string[];
    id: number;
    type?: string;
  },
): CharacterDetailRecord {
  const classes = overrides.classes ?? ['Fighter'];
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
      captainAbility: null,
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
      builderAbilities: [],
      sailorAbilities: [],
      sailorNotes: null,
      potentialAbilities: [],
      supportData: [],
      swapData: null,
      vsSpecial: null,
      superType: null,
      superTandemData: null,
      superClass: null,
      captainShiftData: null,
      rumbleData: null,
    },
  } satisfies CharacterDetailRecord;
}
