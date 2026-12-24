import { describe, expect, it } from 'vitest';

import captainContractCases from '../../src/app/core/services/fixtures/captain-contract-cases.json';
import {
  buildCaptainAbilityCoverage,
  extractCoverageTiers,
} from './captain-ability-coverage.mjs';

describe('buildCaptainAbilityCoverage', () => {
  it('emits tier-only entries for each provided captain variant', () => {
    const result = buildCaptainAbilityCoverage([
      {
        key: 'base',
        label: 'Base Captain Ability',
        text: 'Boosts ATK of [DEX] characters by 5x.',
      },
    ]);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0]).toMatchObject({
      key: 'base',
      label: 'Base Captain Ability',
    });
    expect(result.entries[0]).not.toHaveProperty('firstCoverageScope');
    expect(result.entries[0]).not.toHaveProperty('secondCoverageScope');
    expect(result.entries[0]).not.toHaveProperty('firstCoverageClauses');
    expect(result.entries[0]).not.toHaveProperty('secondCoverageClauses');
    expect(result.entries[0].tiers).toHaveLength(1);
    expect(result.entries[0].tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      characterConditions: expect.objectContaining({
        types: ['DEX'],
      }),
      atkBoost: 5,
    });
  });
});

type CaptainContractCase = (typeof captainContractCases.cases)[number];
type CaptainContractCoverageTier = CaptainContractCase['expectedCoverageTiers'][number];

function createCaptainCoverageTierMatcher(tier: CaptainContractCoverageTier) {
  return expect.objectContaining({
    tier: tier.tier,
    kind: tier.kind,
    scope: tier.scope,
    ...(Object.hasOwn(tier, 'atkBoost') ? { atkBoost: tier.atkBoost } : {}),
    ...(Object.hasOwn(tier, 'hpBoost') ? { hpBoost: tier.hpBoost } : {}),
    characterConditions: expect.objectContaining(tier.characterConditions),
    teamConditions: expect.arrayContaining(
      tier.teamConditions.map((condition) => expect.objectContaining(condition)),
    ),
    fieldConditions: expect.arrayContaining(
      tier.fieldConditions.map((condition) => expect.objectContaining(condition)),
    ),
    triggerConditions: expect.arrayContaining(
      tier.triggerConditions.map((condition) => expect.objectContaining(condition)),
    ),
  });
}

describe('extractCoverageTiers', () => {
  for (const contractCase of captainContractCases.cases) {
    it(`coverage contract: ${contractCase.id}`, () => {
      const tiers = extractCoverageTiers(contractCase.captainAbility);

      expect(tiers, `${contractCase.id} tier count drifted`).toHaveLength(
        contractCase.expectedCoverageTiers.length,
      );
      expect(tiers, `${contractCase.id} tier semantics drifted`).toEqual(
        expect.arrayContaining(
          contractCase.expectedCoverageTiers.map(createCaptainCoverageTierMatcher),
        ),
      );
    });
  }

  it('strips "but boosts ATK of this character" self-override rider so the crew clause surfaces', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [STR], [DEX] and [QCK] characters by 2.5x, but boosts ATK of this character by 4x',
    );
    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      atkBoost: 2.5,
      characterConditions: expect.objectContaining({
        types: expect.arrayContaining(['STR', 'DEX', 'QCK']),
      }),
    });
    expect(tiers[0].clauses[0]).not.toMatch(/this character/i);
  });

  it('keeps scoped ATK/HP boosts when a later rider only activates this character special', () => {
    const tiers = extractCoverageTiers(
      'Reduces Special Cooldown of [PSY], Fighter and Free Spirit characters by 2 turns at the start of the fight, boosts ATK of [PSY], Fighter and Free Spirit characters by 5x, their HP by 1.3x and at the start of the fight, this character activates their own special.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      atkBoost: 5,
      hpBoost: 1.3,
      characterConditions: expect.objectContaining({
        types: ['PSY'],
        classes: ['Fighter', 'Free Spirit'],
      }),
    });
    expect(tiers[0].clauses).toEqual(
      expect.arrayContaining([
        'boosts ATK of [PSY], Fighter and Free Spirit characters by 5x, their HP by 1.3x',
      ]),
    );
    expect(tiers[0].clauses.join(' ')).not.toMatch(/activates their own special/i);
  });

  it('does not treat possessive Captain Ability removal text as a branch label', () => {
    const tiers = extractCoverageTiers(
      "Boosts ATK of Driven and Powerhouse characters by 4.5x, boosts HP of Driven and Powerhouse characters by 1.75x, increases damage received by 1.5x. If total Damage Taken is 50,000 or more, boosts ATK of Driven and Powerhouse characters by 5.25x instead, recovers 2,000 HP at the end of each turn, reduces damage received by 10% and removes the following effect from this character's Captain Ability: increases damage received by 1.5x.",
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      atkBoost: 4.5,
      hpBoost: 1.75,
      characterConditions: expect.objectContaining({
        classes: ['Driven', 'Powerhouse'],
      }),
      clauses: expect.arrayContaining([
        'Boosts ATK of Driven and Powerhouse characters by 4.5x',
        'boosts HP of Driven and Powerhouse characters by 1.75x',
      ]),
    });
    expect(tiers[1]).toMatchObject({
      tier: 2,
      kind: 'conditional',
      atkBoost: 5.25,
      characterConditions: expect.objectContaining({
        classes: ['Driven', 'Powerhouse'],
      }),
    });
  });

  it('matches plural class names in coverage clause ("Strikers characters")', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Strikers characters by 2.5x if HP is below 30% at the start of the turn',
    );
    expect(tiers.length).toBeGreaterThanOrEqual(1);
    const allClasses = tiers.flatMap((t) => t.characterConditions.classes);
    expect(allClasses).toContain('Striker');
  });

  it('captures exact-cost subset (Cost N characters, no qualifier)', () => {
    const tiers = extractCoverageTiers('Boosts ATK of Cost 40 characters by 2.5x');
    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      atkBoost: 2.5,
      characterConditions: expect.objectContaining({
        costRange: { min: 40, max: 40 },
      }),
    });
  });

  it('captures cost minimum with "or higher" phrasing', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Cost 50 or higher characters by 3x and their HP and RCV by 1.1x',
    );
    expect(tiers).toHaveLength(1);
    expect(tiers[0].characterConditions.costRange).toEqual({ min: 50 });
    expect(tiers[0].atkBoost).toBe(3);
  });

  it('splits tiered-rarity captains into one tier per rarity level', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Rarity 4 or 4+ characters by 1.75x, boosts ATK of Rarity 5 or 5+ characters by 2x and boosts ATK of Rarity 6 or 6+ characters by 2.25x',
    );
    expect(tiers).toHaveLength(3);
    const byRarity = new Map(
      tiers.map((t) => [t.characterConditions.rarityRange?.min, t]),
    );
    expect(byRarity.get(4)?.atkBoost).toBe(1.75);
    expect(byRarity.get(5)?.atkBoost).toBe(2);
    expect(byRarity.get(6)?.atkBoost).toBe(2.25);
    expect(byRarity.get(4)?.characterConditions.rarityRange).toEqual({ min: 4, max: 4 });
    expect(byRarity.get(5)?.characterConditions.rarityRange).toEqual({ min: 5, max: 5 });
    expect(byRarity.get(6)?.characterConditions.rarityRange).toEqual({ min: 6, max: 6 });
  });

  it('does not emit tiers for utility-only captain effects', () => {
    expect(extractCoverageTiers('Boosts chances of getting [RCV] orbs')).toEqual([]);
    expect(extractCoverageTiers('Protects from defeat as long as HP is above 50%')).toEqual([]);
    expect(extractCoverageTiers('Boosts Chain Multiplier Growth Rate by 4x')).toEqual([]);
  });

  it('captures rarity-max subset scope (Rarity N or less characters)', () => {
    const tiers = extractCoverageTiers('Boosts ATK of Rarity 2 or less characters by 2.5x');
    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      atkBoost: 2.5,
      characterConditions: expect.objectContaining({
        rarityRange: { max: 2 },
      }),
    });
  });

  it('captures cost-range subset scope (Cost A-B characters)', () => {
    const tiers = extractCoverageTiers('Boosts ATK of Cost 50-55 characters by 2x');
    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'subset',
      atkBoost: 2,
      characterConditions: expect.objectContaining({
        costRange: { min: 50, max: 55 },
      }),
    });
  });

  it('returns single tier for simple single-layer captains', () => {
    const tiers = extractCoverageTiers('Boosts ATK of all characters by 1.5x');
    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      scope: 'crew-wide',
      characterConditions: expect.objectContaining({ universal: true }),
      atkBoost: 1.5,
    });
    expect(tiers[0].teamConditions).toEqual([]);
    expect(tiers[0].fieldConditions).toEqual([]);
    expect(tiers[0].triggerConditions).toEqual([]);
  });

  it('splits additive base ATK character-tag boosts into their own stat tier', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [INT] and Striker characters by 3.5x, boosts base ATK of [Giant] characters by 750, boosts HP of [INT] and Striker characters by 1.6x, reduces damage received by 10%, and makes [RCV] orbs beneficial for all characters.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      characterConditions: expect.objectContaining({
        types: ['INT'],
        classes: ['Striker'],
        characterTags: [],
      }),
      atkBoost: 3.5,
      hpBoost: 1.6,
      clauses: [
        'Boosts ATK of [INT] and Striker characters by 3.5x',
        'boosts HP of [INT] and Striker characters by 1.6x',
      ],
    });
    expect(tiers[1]).toMatchObject({
      tier: 2,
      characterConditions: expect.objectContaining({
        types: [],
        classes: [],
        characterTags: ['Giant'],
      }),
      clauses: ['boosts base ATK of [Giant] characters by 750'],
    });
  });

  it('does not treat bracketed Crew tags as universal captain scope', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [New Giant Pirate Crew] characters by 1.1x, boosts ATK of [INT] and Striker characters by 4x, boosts base ATK of [Giant] characters by 750, boosts HP of [INT] and Striker characters by 1.6x, reduces damage received by 10%, and makes [INT] and [RCV] orbs beneficial for all characters.',
    );

    expect(tiers).toHaveLength(3);
    expect(tiers[0]).toMatchObject({
      scope: 'subset',
      characterConditions: expect.objectContaining({
        universal: false,
        characterTags: ['New Giant Pirate Crew'],
      }),
      atkBoost: 1.1,
    });
    expect(tiers[2]).toMatchObject({
      characterConditions: expect.objectContaining({
        characterTags: ['Giant'],
      }),
      clauses: ['boosts base ATK of [Giant] characters by 750'],
    });
  });

  it('keeps default tiers limited to ATK/HP boosts when utility extras are present', () => {
    const tiers = extractCoverageTiers(
      'Launches the following effect at start of fight: reduces Special Cooldown of Cost 70 or more characters by 34% of Max Cooldown (rounded down), reduces VS Gauge of all characters by 3. Boosts ATK of Cost 70 or more characters by 6x, boosts ATK of all other characters by 4x, boosts HP of all characters by 1.5x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers.flatMap((tier) => tier.clauses).join(' ')).not.toMatch(
      /Special Cooldown|VS Gauge/i,
    );
  });

  it('produces 3 tiers for Imu-style captain ability', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Cost 70 or more characters by 6x, boosts ATK of all other characters by 4x, boosts HP of all characters by 1.5x. If this character is your Captain and performs EXCELLENT with their Action Special, for 3 turns boosts ATK of Cost 70 or more characters by 6.5x instead.',
    );

    expect(tiers).toHaveLength(3);

    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      atkBoost: 4,
      hpBoost: 1.5,
      characterConditions: expect.objectContaining({ fallbackOther: true, universal: true }),
    });

    expect(tiers[1]).toMatchObject({
      tier: 2,
      kind: 'unconditional-top',
      atkBoost: 6,
      hpBoost: 1.5,
      characterConditions: expect.objectContaining({
        costRange: { min: 70 },
      }),
    });

    expect(tiers[2]).toMatchObject({
      tier: 3,
      kind: 'conditional',
      atkBoost: 6.5,
      characterConditions: expect.objectContaining({
        costRange: { min: 70 },
      }),
      triggerConditions: expect.arrayContaining([
        expect.objectContaining({ kind: 'action-special-excellent', durationTurns: 3 }),
      ]),
      teamConditions: expect.arrayContaining([
        expect.objectContaining({ kind: 'requires-captain' }),
      ]),
    });
  });

  /*
   * 1amndjnudcd. The Team Coverage panel counts a `requires-captain` tier from the Captain seat only,
   * so a text that names both seats needs its own kind. Specials write it; no Captain Ability does yet.
   */
  it.each([
    ['this character is your Captain', 'requires-captain'],
    ['this character is your Captain or Friend Captain', 'requires-friend-captain'],
  ])('reads which leader seats "%s" names', (rawClause, kind) => {
    const tiers = extractCoverageTiers(
      `Boosts ATK of all characters by 3x. If ${rawClause}, boosts ATK of all characters by 5x.`,
    );

    expect(tiers.flatMap((tier) => tier.teamConditions)).toEqual([{ kind, rawClause }]);
  });

  it('drops HP-dependent variable damage reduction clauses from the tier (Coby #5055)', () => {
    const tiers = extractCoverageTiers(
      "Boosts ATK of Fighter characters by 2x, reduces damage received by 0%-30% depending on the crew's current HP",
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline',
      atkBoost: 2,
      characterConditions: expect.objectContaining({
        classes: ['Fighter'],
      }),
    });
    expect(tiers[0]?.clauses).toEqual(['Boosts ATK of Fighter characters by 2x']);
    expect(
      tiers[0]?.clauses.some((clause) => /depending on the crew/i.test(clause)),
    ).toBe(false);
  });

  it('drops flat damage reduction clauses from stat tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [STR] characters by 2x and reduces damage received by 20%',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]?.clauses).toEqual(['Boosts ATK of [STR] characters by 2x']);
  });

  it('does not produce a tier for utility-only captains', () => {
    const tiers = extractCoverageTiers(
      'Reduces Special Cooldown of [Blackbeard Pirates], [Four Emperors] and [Worst Generation] characters by 5 turns, reduces Special Cooldown of [QCK] and Free Spirit characters by 2 turns, and reduces VS Gauge and Switch Effect of [QCK] and Free Spirit characters by 2.',
    );
    expect(tiers).toEqual([]);
  });

  it('produces branch-state tiers for "Powered Up Captain:" / "Gear N Captain:" labels', () => {
    const tiers = extractCoverageTiers(
      'Always Active: Boosts HP of [STR], [DEX] and [QCK] characters by 1.2x. Standard Captain: Boosts ATK of [STR], [DEX] and [QCK] characters by 3.5x. Powered Up Captain: Boosts ATK of [STR], [DEX] and [QCK] characters by 4x and reduces damage received by 15%. Rampage Captain: Boosts ATK of this character by 10x.',
    );

    // Tier 1 = default Always Active + Standard Captain
    expect(tiers[0]).toMatchObject({ tier: 1, kind: 'baseline', atkBoost: 3.5, hpBoost: 1.2 });

    // Powered Up Captain emerges as a branch-state tier
    const poweredUp = tiers.find((tier) =>
      tier.triggerConditions.some(
        (trigger) => trigger.kind === 'captain-branch-state' && /Powered Up/i.test(trigger.branchLabel ?? ''),
      ),
    );
    expect(poweredUp).toBeDefined();
    expect(poweredUp).toMatchObject({
      atkBoost: 4,
      characterConditions: expect.objectContaining({
        types: expect.arrayContaining(['STR', 'DEX', 'QCK']),
      }),
    });

    // Rampage Captain is self-only with no scoped boost → no tier emitted
    expect(
      tiers.some((tier) =>
        tier.triggerConditions.some(
          (trigger) => trigger.kind === 'captain-branch-state' && /Rampage/i.test(trigger.branchLabel ?? ''),
        ),
      ),
    ).toBe(false);
  });

  it('captures consecutive-PERFECTs trigger from "Gear 3 Captain:" branch', () => {
    const tiers = extractCoverageTiers(
      'Always Active: Boosts HP of all characters by 1.25x. Gear 2 Captain: Boosts ATK of all characters by 3x. Gear 3 Captain: Boosts ATK of all characters by 3.5x after 2 consecutive PERFECTs.',
    );
    const gear3 = tiers.find((tier) =>
      tier.triggerConditions.some(
        (trigger) => trigger.kind === 'captain-branch-state' && /Gear 3/i.test(trigger.branchLabel ?? ''),
      ),
    );
    expect(gear3).toBeDefined();
    expect(gear3?.triggerConditions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'captain-branch-state' }),
        expect.objectContaining({ kind: 'consecutive-perfects', perfectStreak: 2 }),
      ]),
    );
    expect(gear3?.atkBoost).toBe(3.5);
  });

  it('does not create conditional tiers for non-boost effects', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of all characters by 1.5x. If your crew has 4+ Free Spirit characters, reduces Special Use Limit duration by 10 turns.',
    );
    expect(tiers).toHaveLength(1);
    expect(tiers[0]?.clauses).toEqual(['Boosts ATK of all characters by 1.5x']);
  });

  it('captures negative crew presence ("there are no [X] or [Y]") team conditions', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [STR] characters by 3x. If there are no [PSY] or [INT] characters on your crew, boosts ATK of [STR] characters by 4x instead.',
    );
    expect(tiers).toHaveLength(2);
    expect(tiers[1]).toMatchObject({
      tier: 2,
      kind: 'conditional',
      atkBoost: 4,
      teamConditions: expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-exclusion',
          types: expect.arrayContaining(['PSY', 'INT']),
        }),
      ]),
    });
  });

  it('captures rainbow ("there is a [STR], [DEX]...") team conditions on conditional tiers', () => {
    const tiers = extractCoverageTiers(
      "If there's a [STR], [DEX], [QCK], [PSY] and [INT] character in your crew, boosts ATK of all characters by 2.25x and their HP by 1.5x",
    );
    expect(tiers).toHaveLength(1);
    expect(tiers[0]?.teamConditions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 5,
          types: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
        }),
      ]),
    );
  });

  it('captures alt-phrasing ("you have N or more X") crew counts', () => {
    const tiers = extractCoverageTiers(
      'If you have 5 or more Slasher characters in your crew, boosts ATK of Slasher characters by 2.5x and their HP by 1.5x',
    );
    expect(tiers).toHaveLength(1);
    expect(tiers[0]?.teamConditions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 5,
          classes: ['Slasher'],
        }),
      ]),
    );
  });

  it('merges default universal HP into the universal-scope conditional ATK tier as baseline-and-conditional (Roger #4573)', () => {
    const captainAbility =
      'Boosts HP of all characters by 1.25x, and makes badly matching orbs beneficial for all characters. If you have 6 [PSY] characters or there is a [STR], [DEX], [QCK], [PSY] and [INT] character in your crew, boosts ATK of all characters by 5.25x, and reduces Bind duration by 6 turns.';
    const tiers = extractCoverageTiers(captainAbility);

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'baseline-and-conditional',
      scope: 'crew-wide',
      atkBoost: 5.25,
      hpBoost: 1.25,
      characterConditions: expect.objectContaining({
        universal: true,
        fallbackOther: false,
      }),
      teamConditions: expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 5,
          types: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
        }),
      ]),
      baselineClauses: ['Boosts HP of all characters by 1.25x'],
      conditionalClauses: ['boosts ATK of all characters by 5.25x'],
    });
  });

  it('does not create ATK/HP stat tiers from RCV-only boosts that mention HP thresholds', () => {
    const tiers = extractCoverageTiers(
      "Boosts RCV of [PSY] characters by 1.5x depending on the crew's current HP.",
    );

    expect(tiers).toHaveLength(0);
  });

  it('keeps comma-less conditional boost clauses in generated tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of all characters by 3x. If you use "Yasakani no Magatama" in this turn boosts ATK of all characters by 5x instead.',
    );

    expect(tiers.some((tier) => tier.atkBoost === 5)).toBe(true);
    expect(tiers.flatMap((tier) => tier.clauses ?? [])).toContain(
      'boosts ATK of all characters by 5x',
    );
  });

  it('keeps trailing comma-less boost alternatives in generated tiers', () => {
    const tiers = extractCoverageTiers(
      "Boosts ATK of all characters by 3.25x. If you use 'Gomu Gomu no King Cobra' for 3 turns, on this Luffy boosts ATK of all characters by 4x at the start of the chain, by 4.25x after 3 PERFECTs in a row.",
    );

    expect(tiers.some((tier) => tier.atkBoost === 4.25)).toBe(true);
    expect(tiers.flatMap((tier) => tier.clauses ?? [])).toContain(
      'boosts ATK of all characters by 4.25x after 3 PERFECTs in a row',
    );
  });

  it('keeps non-conditional captain boost alternatives in generated tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Free Spirit and Fighter characters by 5x, by 5.5x instead if they have a beneficial orb, boosts HP of Fighter and Free Spirit characters by 1.3x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      atkBoost: 5,
      hpBoost: 1.3,
    });
    expect(tiers[0]?.clauses).toEqual(
      expect.arrayContaining([
        'Boosts ATK of Free Spirit and Fighter characters by 5x',
        'boosts HP of Fighter and Free Spirit characters by 1.3x',
      ]),
    );
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 5.5,
      hpBoost: 1.3,
      triggerConditions: [
        {
          kind: 'other',
          rawClause: 'if they have a beneficial orb',
        },
      ],
    });
    expect(tiers[1]?.clauses).toEqual([
      'Boosts ATK of Free Spirit and Fighter characters by 5.5x',
      'boosts HP of Fighter and Free Spirit characters by 1.3x',
    ]);
  });

  it('keeps shared stat riders after expanded captain boost alternatives', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Driven characters by 3.25x, by 3.9x instead if they have a beneficial orb, and their HP by 1.2x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      atkBoost: 3.25,
      hpBoost: 1.2,
    });
    expect(tiers[0]?.clauses).toContain(
      'Boosts ATK of Driven characters by 3.25x and their HP by 1.2x',
    );
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 3.9,
      hpBoost: 1.2,
      triggerConditions: [
        {
          kind: 'other',
          rawClause: 'if they have a beneficial orb',
        },
      ],
    });
    expect(tiers[1]?.clauses).toContain(
      'Boosts ATK of Driven characters by 3.9x and their HP by 1.2x',
    );
  });

  it('normalizes comma-only shared stat riders after expanded alternatives', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [QCK] characters by 2.5x, by 3x instead if they have a beneficial orb, their HP by 1.25x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      atkBoost: 2.5,
      hpBoost: 1.25,
    });
    expect(tiers[0]?.clauses).toContain(
      'Boosts ATK of [QCK] characters by 2.5x and their HP by 1.25x',
    );
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 3,
      hpBoost: 1.25,
      triggerConditions: [
        {
          kind: 'other',
          rawClause: 'if they have a beneficial orb',
        },
      ],
    });
    expect(tiers[1]?.clauses).toContain(
      'Boosts ATK of [QCK] characters by 3x and their HP by 1.25x',
    );
  });

  it('keeps start-of-chain ATK alternatives separate from shared HP riders', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [QCK] characters by 2x and their HP by 1.2x at the start of the chain, by 2.5x after the 4th PERFECT in a row.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      atkBoost: 2.5,
      hpBoost: 1.2,
    });
    expect(tiers[0]?.clauses).toEqual(
      expect.arrayContaining([
        'Boosts ATK of [QCK] characters by 2x and their HP by 1.2x at the start of the chain',
        'Boosts ATK of [QCK] characters by 2.5x after the 4th PERFECT in a row',
      ]),
    );
  });

  it('keeps final "and by" chain alternatives in generated tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Powerhouse characters by 2.75x after the 1st PERFECT in a row, by 3.025x after the 2nd PERFECT in a row, by 3.328x after the 3rd PERFECT in a row, by 3.66x after the 4th PERFECT in a row and by 4.026x after the 5th PERFECT in a row.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      atkBoost: 4.026,
    });
    expect(tiers[0]?.clauses).toContain(
      'Boosts ATK of Powerhouse characters by 4.026x after the 5th PERFECT in a row',
    );
  });

  it('keeps decimal shared HP suffixes intact after alternatives', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Driven characters by 4.5x if they have a beneficial orb, by 3.75x otherwise and their HP by 1.4x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      atkBoost: 3.75,
      hpBoost: 1.4,
    });
    expect(tiers[0]?.clauses).toContain(
      'Boosts ATK of Driven characters by 3.75x otherwise and their HP by 1.4x',
    );
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 4.5,
      triggerConditions: [
        {
          kind: 'other',
          rawClause: 'if they have a beneficial orb',
        },
      ],
    });
    expect(tiers[1]?.hpBoost).toBe(1.4);
    expect(tiers[1]?.clauses).toEqual([
      'Boosts ATK of Driven characters by 4.5x',
      'boosts HP of Driven characters by 1.4x',
    ]);
  });

  it('keeps ranged alternative multipliers intact', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Cerebral characters by 5x-5.5x, by 5.25x-5.775x instead if they have a beneficial orb, boosts HP of Cerebral characters by 1.25x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      atkBoost: 5,
      hpBoost: 1.25,
    });
    expect(tiers[0]?.clauses).toEqual(
      expect.arrayContaining([
        'Boosts ATK of Cerebral characters by 5x-5.5x',
        'boosts HP of Cerebral characters by 1.25x',
      ]),
    );
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 5.25,
      hpBoost: 1.25,
      triggerConditions: [
        {
          kind: 'other',
          rawClause: 'if they have a beneficial orb',
        },
      ],
    });
    expect(tiers[1]?.clauses).toEqual([
      'Boosts ATK of Cerebral characters by 5.25x-5.775x',
      'boosts HP of Cerebral characters by 1.25x',
    ]);
  });

  it('keeps inline alternatives inside prefixed conditions as separate trigger-gated tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts HP of all characters by 1.25x. If there is a [STR], [DEX], [QCK], [PSY] and [INT] character in your crew, boosts ATK of all characters by 2.25x, by 3.9375x instead if they have a beneficial orb.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline-and-conditional',
      atkBoost: 2.25,
      hpBoost: 1.25,
      teamConditions: [
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 5,
          types: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
        }),
      ],
      triggerConditions: [],
    });
    expect(tiers[1]).toMatchObject({
      kind: 'baseline-and-conditional',
      atkBoost: 3.9375,
      hpBoost: 1.25,
      teamConditions: [
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 5,
          types: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
        }),
      ],
      triggerConditions: [
        {
          kind: 'other',
          rawClause: 'if they have a beneficial orb',
        },
      ],
    });
  });

  it('preserves target restrictions on inline conditional tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Driven and Slasher characters by 4x, by 6x instead if they are a Cost 40 or less character.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 6,
      characterConditions: expect.objectContaining({
        classes: ['Driven', 'Slasher'],
        costRange: { max: 40 },
      }),
      triggerConditions: [],
    });
  });

  it('models inline crew-composition gates as team conditions', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of all characters by 3x if you have a Striker, Shooter, Fighter and Slasher on your crew.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      kind: 'conditional',
      atkBoost: 3,
      teamConditions: [
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 4,
          classes: ['Fighter', 'Shooter', 'Slasher', 'Striker'],
        }),
      ],
      triggerConditions: [],
    });
  });

  it('keeps HP threshold triggers when inline alternatives carry shared decimal HP riders', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Driven characters by 3x, by 3.5x instead if HP is above 70% at the start of the turn, their HP by 1.25x.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      atkBoost: 3,
      hpBoost: 1.25,
    });
    expect(tiers[1]).toMatchObject({
      kind: 'conditional',
      atkBoost: 3.5,
      hpBoost: 1.25,
      triggerConditions: [
        {
          kind: 'hp-above',
          hpPercent: 70,
          rawClause: 'HP is above 70%',
        },
      ],
    });
  });

  it('models Dominant Type ATK as a same-type team coverage and keeps shared HP in that tier', () => {
    const captainAbility =
      'Boosts HP of all characters by 1.25x, makes badly matching orbs beneficial for all characters, and reduces Despair duration by 6 turns. If your crew has 4+ characters of the same Type, boosts ATK of the Dominant Type characters by 4.5x.';
    const tiers = extractCoverageTiers(captainAbility);

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'conditional',
      atkBoost: 4.5,
      hpBoost: 1.25,
      characterConditions: expect.objectContaining({
        dominantType: true,
      }),
      teamConditions: [
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 4,
          sameType: true,
        }),
      ],
      clauses: [
        'boosts ATK of the Dominant Type characters by 4.5x',
        'Boosts HP of all characters by 1.25x',
      ],
    });
  });

  it('keeps same-type all-character boosts as team-gated crew-wide coverage', () => {
    const tiers = extractCoverageTiers(
      'If your crew has 4 or more characters of the same Type, boosts ATK of all characters by 3.5x, by 2.75x otherwise and boosts HP of all characters by 1.3x.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      scope: 'crew-wide',
      characterConditions: expect.objectContaining({
        universal: true,
      }),
      teamConditions: [
        expect.objectContaining({
          minCount: 4,
          sameType: true,
        }),
      ],
    });
    expect(tiers[0]?.characterConditions.dominantType).not.toBe(true);
  });

  it('captures team composition conditions on conditional tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of all characters by 1.5x. If your crew has 4+ Free Spirit characters, boosts ATK of Free Spirit characters by 3x instead.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[1]).toMatchObject({
      tier: 2,
      kind: 'conditional',
      teamConditions: expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 4,
          classes: ['Free Spirit'],
        }),
      ]),
    });
  });

  it('captures comma-separated bracketed crew tag lists on conditional tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [STR], Striker and Driven characters by 5x. If your crew has 4+ [Kid Pirates], [Worst Generation] or [Land of Wano Arc] characters or your crew has 6 [Kid Pirates], [Worst Generation] or [Egghead Arc] characters, boosts base ATK of [Paramythia-type] characters by 500.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[1]).toMatchObject({
      tier: 2,
      kind: 'conditional',
      characterConditions: expect.objectContaining({
        characterTags: ['Paramythia-type'],
      }),
      teamConditions: expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          conditionGroup: 'condition-or-1',
          minCount: 4,
          characterTags: ['Kid Pirates', 'Worst Generation', 'Land of Wano Arc'],
        }),
        expect.objectContaining({
          kind: 'crew-composition',
          conditionGroup: 'condition-or-1',
          minCount: 6,
          characterTags: ['Kid Pirates', 'Worst Generation', 'Egghead Arc'],
        }),
      ]),
    });
  });

  it('groups OR team conditions in source order when regex families parse them out of order', () => {
    const tiers = extractCoverageTiers(
      'If your crew has 6 characters with Fighter, Slasher, Shooter or Striker classes or your crew has 4+ [Kid Pirates] characters, boosts ATK of all characters by 3x.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]?.teamConditions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          conditionGroup: 'condition-or-1',
          minCount: 6,
          classes: ['Fighter', 'Shooter', 'Slasher', 'Striker'],
        }),
        expect.objectContaining({
          kind: 'crew-composition',
          conditionGroup: 'condition-or-1',
          minCount: 4,
          characterTags: ['Kid Pirates'],
        }),
      ]),
    );
  });

  it('captures character class composition without swallowing following boost text', () => {
    const tiers = extractCoverageTiers(
      'If your crew has 6 characters with Fighter, Slasher, Shooter or Striker classes, boosts ATK of all characters by 3x and their HP by 1.3x.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'conditional',
      characterConditions: expect.objectContaining({
        universal: true,
      }),
      teamConditions: [
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 6,
          classes: ['Fighter', 'Shooter', 'Slasher', 'Striker'],
          rawClause: 'crew has 6 characters with Fighter, Slasher, Shooter or Striker classes',
        }),
      ],
    });
  });

  it('captures field/territory conditions on conditional tiers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of all characters by 1.5x. If field has Territory: [QCK], boosts ATK of Free Spirit characters by 7x instead.',
    );

    const territoryTier = tiers.find((tier) => tier.fieldConditions.length > 0);
    expect(territoryTier).toBeDefined();
    expect(territoryTier?.fieldConditions[0]).toMatchObject({
      kind: 'territory',
      territories: ['QCK'],
    });
  });

  it('captures HP threshold triggers', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [STR] characters by 5x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 6x instead.',
    );

    expect(tiers).toHaveLength(2);
    expect(tiers[1]).toMatchObject({
      tier: 2,
      kind: 'conditional',
      atkBoost: 6,
      triggerConditions: expect.arrayContaining([
        expect.objectContaining({ kind: 'hp-below', hpPercent: 50 }),
      ]),
    });
  });

  it('drops trigger-only tiers gated solely by "defeated an enemy last turn"', () => {
    const tiers = extractCoverageTiers(
      'If you have 5 or more Slashers characters in your crew, boosts ATK of Slasher characters by 2.5x and their HP by 1.5x. If you defeated an enemy last turn, boosts ATK of Slasher characters by 3x instead and boosts ATK of all other characters by 1.2x',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'conditional',
      teamConditions: expect.arrayContaining([
        expect.objectContaining({
          kind: 'crew-composition',
          minCount: 5,
          classes: ['Slasher'],
        }),
      ]),
    });
    expect(tiers[0].triggerConditions).toEqual([]);
  });

  it('renumbers tiers sequentially when default tier is absent', () => {
    const tiers = extractCoverageTiers(
      "If there's a [STR], [DEX], [QCK], [PSY] and [INT] character in your crew, boosts ATK of all characters by 2.25x and their HP by 1.5x.",
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      tier: 1,
      kind: 'conditional',
      atkBoost: 2.25,
      hpBoost: 1.5,
    });
  });

  it('keeps a ", boosts their HP by" rider on the target of the boost before it (#3101)', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [INT] characters by 4.25x at the start of the chain, boosts their HP by 1.4x, reduces Despair duration by 10 turns',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      characterConditions: { types: ['INT'] },
      atkBoost: 4.25,
      hpBoost: 1.4,
    });
  });

  it('keeps the HP rider after a split "until … otherwise" boost (#3099)', () => {
    const tiers = extractCoverageTiers(
      'Reduces Special Cooldown of all characters by 1 turn at the start of the fight, boosts ATK of [INT] characters by 5x until the first hit other than PERFECT, by 4x otherwise, boosts their HP by 1.3x and reduces Paralysis duration by 5 turns',
    );

    expect(tiers[0]).toMatchObject({ atkBoost: 5, hpBoost: 1.3 });
  });

  it('keeps the HP rider for a cost-scoped captain (#3399)', () => {
    const tiers = extractCoverageTiers(
      'Reduces Special Cooldown of all characters by 1 turn at the start of the fight, boosts ATK of Cost 50 or 30 or less characters by 3x, boosts their HP by 1.2x',
    );

    expect(tiers[0]).toMatchObject({
      characterConditions: { costRange: { max: 30, orValues: [50] } },
      atkBoost: 3,
      hpBoost: 1.2,
    });
  });

  it('keeps the HP rider on the baseline when an "instead" boost sits between them (#3490)', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Driven characters by 3.5x, by 3.75x instead if they have a [STR] orb, boosts their HP by 1.5x and boosts chances of getting [STR] orbs.',
    );

    expect(tiers[0]).toMatchObject({ kind: 'baseline', atkBoost: 3.5, hpBoost: 1.5 });
    expect(tiers[1]).toMatchObject({ kind: 'conditional', atkBoost: 3.75 });
  });

  it('gives the HP rider to the closest boost, not an earlier one (#2657)', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [QCK] characters by 2.5x, boosts their HP by 1.2x and boosts ATK of [STR] and [INT] characters by 2x.',
    );

    expect(tiers[0]).toMatchObject({ characterConditions: { types: ['QCK'] }, hpBoost: 1.2 });
    expect(tiers[1]).toMatchObject({ characterConditions: { types: ['STR', 'INT'] } });
    expect(tiers[1].hpBoost).toBeUndefined();
  });

  it('keeps the condition of an "and boosts their HP by … if" rider (#1431)', () => {
    const tiers = extractCoverageTiers(
      "Boosts ATK of all characters by 2x if there's a [STR], [DEX], [QCK], [PSY] and [INT] character in your crew and boosts their HP by 1.2x if there's a Fighter, Slasher, Shooter, Driven, Free Spirit and Powerhouse character in your crew",
    );

    const hpTier = tiers.find((tier) => tier.hpBoost === 1.2);
    expect(hpTier).toMatchObject({ kind: 'conditional', characterConditions: { universal: true } });
    expect(hpTier?.triggerConditions.length ?? 0).toBeGreaterThan(0);
  });

  it('keeps the HP rider inside a sentence that opens with a condition', () => {
    const tiers = extractCoverageTiers(
      "If there's a [STR] character in your crew, boosts ATK of [STR] characters by 3x, boosts their HP by 1.2x",
    );

    expect(tiers[0]).toMatchObject({
      kind: 'conditional',
      characterConditions: { types: ['STR'] },
      atkBoost: 3,
      hpBoost: 1.2,
    });
  });

  it('keeps a "boosts their ATK and HP by" rider', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [DEX] characters by 2x, boosts their ATK and HP by 1.2x',
    );

    expect(tiers[0]).toMatchObject({ characterConditions: { types: ['DEX'] }, hpBoost: 1.2 });
  });

  it('does not let ", and restores … when they are rewinded" gate the HP before it (#4260)', () => {
    const tiers = extractCoverageTiers(
      'Reduces Special Cooldown of this character by 4 turns at the start of the fight, boosts ATK of all character by 3.5x, boosts HP of all character by 1.25x, and restores Special Cooldown of all characters by 2 turns when they are rewinded.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({ kind: 'baseline', atkBoost: 3.5, hpBoost: 1.25 });
    expect(tiers[0].triggerConditions).toEqual([]);
  });

  it('does not let " and restores … when they are rewinded" gate the ATK before it (#3150)', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of [STR] characters by 3.5x and restores Special Cooldown of all characters by 1 turn when they are rewinded.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({
      kind: 'baseline',
      characterConditions: { types: ['STR'] },
      atkBoost: 3.5,
    });
  });

  it('keeps an HP boost that a later ", restores … when it is rewinded" used to swallow (#4226)', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Shooter and Powerhouse characters by 5x-5.5x based on the timing of the attack of the previous unit in the chain, boosts HP of Shooter and Powerhouse characters by 1.5x, deals 80x the damage taken from enemies in the previous turn in Typeless damage to all enemies at the end of each turn, restores Special Cooldown of this character completely when it is rewinded, removes Burn duration completely.',
    );

    expect(tiers).toHaveLength(1);
    expect(tiers[0]).toMatchObject({ kind: 'baseline', atkBoost: 5, hpBoost: 1.5 });
    expect([...tiers[0].characterConditions.classes].sort()).toEqual(['Powerhouse', 'Shooter']);
  });

  it('leaves a "boosts their HP" rider alone when no earlier boost names a target', () => {
    expect(extractCoverageTiers('Boosts their HP by 1.2x.')).toEqual([]);
  });

  // 1amndjnudcc. The HP of a Captain ability has no condition of its own, so an ATK-only tier shows
  // it too, however its condition is written. A text with a number is a shipped Captain's, some
  // shortened; the others are made up, one per rule.
  describe('HP on a tier that boosts only ATK', () => {
    it.each([
      {
        name: 'a separate "If ..., boosts ATK" sentence',
        text: 'Boosts ATK of Shooter characters by 5x, boosts HP of all characters by 1.3x. If your crew has 6 Shooter characters, boosts ATK of Shooter characters by 6.5x.',
        hpClause: 'boosts HP of all characters by 1.3x',
        hpBoost: 1.3,
      },
      {
        name: 'HP written with the ATK of the first tier (#934)',
        text: 'Boosts ATK of Fighter characters by 2x and their HP by 1.5x. If HP is below 30% at the start of the turn, boosts ATK of Fighter characters by 2.75x instead.',
        hpClause: 'boosts HP of Fighter characters by 1.5x',
        hpBoost: 1.5,
      },
      {
        name: 'HP and RCV written with the ATK of the first tier (#3522)',
        text: 'Boosts ATK of all characters by 4.5x and their HP and RCV by 1.3x. If HP is below 30% at the start of the turn, boosts ATK of all characters by 5x instead.',
        hpClause: 'boosts HP of all characters by 1.3x',
        hpBoost: 1.3,
      },
      {
        name: 'HP written before the ATK of the first tier',
        text: 'Boosts HP of [STR] characters by 1.2x and their ATK by 3x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        hpClause: 'boosts HP of [STR] characters by 1.2x',
        hpBoost: 1.2,
      },
      {
        name: 'HP written before an ATK "by a further" multiplier',
        text: 'Boosts HP of [STR] characters by 1.2x and their ATK by a further 1.5x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        hpClause: 'boosts HP of [STR] characters by 1.2x',
        hpBoost: 1.2,
      },
      {
        name: 'one multiplier for ATK and HP',
        text: 'Boosts ATK and HP of [STR] characters by 1.5x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        hpClause: 'boosts HP of [STR] characters by 1.5x',
        hpBoost: 1.5,
      },
      {
        name: 'HP written after “characters’ ATK”',
        text: "Boosts [STR] characters' ATK by 2x and their HP by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.",
        hpClause: 'boosts HP of [STR] characters by 1.2x',
        hpBoost: 1.2,
      },
      {
        name: 'HP written after ATK and RCV',
        text: 'Boosts ATK and RCV of [STR] characters by 2x and their HP by 1.3x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        hpClause: 'boosts HP of [STR] characters by 1.3x',
        hpBoost: 1.3,
      },
      {
        name: 'other words between the ATK and "their HP"',
        text: 'Boosts ATK of [STR] characters by 2x at the start of the chain and their HP by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        hpClause: 'boosts HP of [STR] characters by 1.2x',
        hpBoost: 1.2,
      },
      {
        name: 'a range with what it depends on',
        text: 'Boosts ATK and HP of [STR] characters by 1.1x-2x depending on how many [STR] characters are in your crew. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        hpClause:
          'boosts HP of [STR] characters by 1.1x-2x depending on how many [STR] characters are in your crew',
        hpBoost: 1.1,
      },
      {
        name: 'HP for "all other characters", as the tier',
        text: 'Boosts ATK of all other characters by 3x, by 4x instead if they have a beneficial orb, boosts HP of all other characters by 1.2x.',
        hpClause: 'boosts HP of all other characters by 1.2x',
        hpBoost: 1.2,
      },
      {
        name: "an HP boost that mentions a character's ATK later (#3983)",
        text: "Boosts ATK of [STR] and Powerhouse characters by 5.5x, by 6x instead if they have a beneficial orb, boosts HP of [STR] and Powerhouse characters by 1.5x, deals 500x character's ATK in [STR] damage to all enemies at the end of each turn.",
        hpClause:
          "boosts HP of [STR] and Powerhouse characters by 1.5x, deals 500x character's ATK in [STR] damage to all enemies at the end of each turn",
        hpBoost: 1.5,
      },
    ])('shows it after $name', ({ text, hpClause, hpBoost }) => {
      const tiers = extractCoverageTiers(text);
      const conditional = tiers.find((tier) => tier.kind === 'conditional');

      expect(tiers).toHaveLength(2);
      expect(conditional?.hpBoost).toBe(hpBoost);
      expect(conditional?.clauses).toHaveLength(2);
      expect(conditional?.clauses[1]).toBe(hpClause);
    });

    it('never widens whom the tier boosts', () => {
      const tiers = extractCoverageTiers(
        'Boosts ATK of [STR] characters by 4x, by 5x instead if they are a Cost 40 or less character, boosts HP of all characters by 1.2x.',
      );

      expect(tiers[1]).toMatchObject({
        atkBoost: 5,
        hpBoost: 1.2,
        scope: 'subset',
        characterConditions: { universal: false, types: ['STR'], costRange: { max: 40 } },
      });
    });

    it('shows it on a tier for some of the characters the HP is for (#3670)', () => {
      const tiers = extractCoverageTiers(
        'Boosts ATK of [DEX] characters by 4.5x, boosts ATK of [PSY] characters by 5.4x, boosts HP of [DEX] and [PSY] characters by 1.25x.',
      );

      expect(tiers.find((tier) => tier.atkBoost === 5.4)).toMatchObject({
        hpBoost: 1.25,
        characterConditions: { types: ['PSY'] },
      });
    });

    it('reads the HP after an ATK boost with no comma between them (#3247)', () => {
      const tiers = extractCoverageTiers(
        'Boosts ATK of [STR] characters by 3.25x, boosts ATK of [DEX] and [QCK] characters by 2.75x boosts HP of [STR], [DEX] and [QCK] characters by 1.2x.',
      );

      expect(tiers.map((tier) => [tier.atkBoost, tier.hpBoost])).toEqual([
        [3.25, 1.2],
        [2.75, 1.2],
      ]);
    });

    it('keeps the HP a tier states itself', () => {
      const tiers = extractCoverageTiers(
        'Boosts ATK of [STR] characters by 3x and their HP by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x and their HP by 1.5x instead.',
      );

      expect(tiers[1]).toMatchObject({ kind: 'conditional', atkBoost: 4, hpBoost: 1.5 });
      expect(tiers[1]?.clauses.join(' ')).not.toContain('1.2x');
    });

    it('gives nothing to a tier without an ATK multiplier', () => {
      const tiers = extractCoverageTiers(
        'Boosts ATK of [STR] characters by 3x, boosts HP of all characters by 1.2x. If your crew has 6 [DEX] characters, boosts base ATK of [DEX] characters by 500.',
      );

      expect(tiers).toHaveLength(2);
      expect(tiers[1]?.atkBoost).toBeUndefined();
      expect(tiers[1]?.hpBoost).toBeUndefined();
    });

    it.each([
      {
        name: 'the HP is for other characters (#2447)',
        text: 'Boosts ATK of Powerhouse characters by 2.25x and boosts ATK of [STR] characters by 1.2x. Boosts HP of Powerhouse characters by 1.2x.',
        atkBoost: 1.2,
      },
      {
        name: 'the HP is for fewer characters than the tier',
        text: 'Boosts ATK of [STR] and [DEX] characters by 3x, by 4x instead if they have a beneficial orb, boosts HP of [STR] characters by 1.2x.',
        atkBoost: 4,
      },
      {
        name: 'the HP has a cost limit the tier does not',
        text: 'Boosts ATK of [STR] characters by 3x, by 4x instead if they have a beneficial orb, boosts HP of [STR] Cost 40 or less characters by 1.2x.',
        atkBoost: 4,
      },
      {
        name: 'the HP has a rarity limit the tier does not',
        text: 'Boosts ATK of [STR] characters by 3x, by 4x instead if they have a beneficial orb, boosts HP of [STR] Rarity 5 or less characters by 1.2x.',
        atkBoost: 4,
      },
      {
        name: 'the HP is for "all [STR] characters" and the tier is not',
        text: 'Boosts HP of all [STR] characters by 1.2x, boosts ATK of [DEX] characters by 2x. If HP is below 50% at the start of the turn, boosts ATK of [DEX] characters by 4x instead.',
        atkBoost: 4,
      },
      {
        name: 'the HP leaves some characters out',
        text: 'Boosts HP of all characters except [DEX] characters by 1.2x, boosts ATK of [DEX] characters by 2x. If HP is below 50% at the start of the turn, boosts ATK of [DEX] characters by 4x instead.',
        atkBoost: 4,
      },
      {
        name: 'the HP is for characters the parser cannot name',
        text: 'Boosts ATK of [STR] characters by 2x boosts HP of top row characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [DEX] characters by 4x.',
        atkBoost: 4,
      },
      {
        name: 'a stat name is left in whom the HP is for',
        text: 'Boosts ATK, base RCV of [STR] characters by 2x and their HP by 1.3x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        atkBoost: 4,
      },
      {
        name: 'the HP is for "all other characters" and the tier is not',
        text: 'Boosts ATK of [PSY] characters by 3x, by 4x instead if they have a beneficial orb, boosts ATK of all other characters by 2x, boosts HP of all other characters by 1.2x.',
        atkBoost: 4,
      },
      {
        name: 'the HP is for the Dominant Type and the tier is not',
        text: 'Boosts ATK of [STR] characters by 3x, by 4x instead if they have a beneficial orb, boosts HP of the Dominant Type characters by 1.2x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts all characters too, not only those the HP is for',
        text: 'Boosts ATK of [STR] characters by 2x, boosts HP of [STR] characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x and boosts ATK of all characters by 1.5x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts the Dominant Type too, not only those the HP is for',
        text: 'Boosts ATK of [STR] characters by 2x, boosts HP of [STR] characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x and boosts ATK of the Dominant Type characters by 1.5x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts "all other characters" too (#4057)',
        text: 'Boosts ATK of [STR] characters by 2x, boosts HP of [STR] characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x and boosts ATK of all other characters by 1.5x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts "all other characters" too, and the HP is only for them',
        text: 'Boosts ATK of [STR] characters by 3x, boosts ATK of all other characters by 2x, boosts HP of all other characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x and boosts ATK of all other characters by 2.5x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts a cost group too, and the HP is only for "all other characters"',
        text: 'Boosts ATK of Cost 40 or less characters by 3x, boosts ATK of all other characters by 2x, boosts HP of all other characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of Cost 40 or less characters by 4x and boosts ATK of all other characters by 2.5x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts a type too, and the HP is only for a cost group',
        text: 'Boosts HP of Cost 40 or less characters by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of Cost 40 or less characters by 2x and boosts ATK of [DEX] characters by 4x.',
        atkBoost: 4,
      },
      {
        name: 'the tier boosts all characters "by a further" multiplier (#4498)',
        text: 'Boosts ATK of Driven and Cerebral characters by 4.25x-6.12x, boosts HP of Driven and Cerebral characters by 1.3x. If your crew has 2+ [Scientist] or [Seraphim] characters, boosts ATK of all characters by a further 1.2x.',
        atkBoost: 1.2,
      },
      {
        name: 'the HP follows two ATK multipliers and cannot be told apart',
        text: 'Boosts ATK of [STR] characters by 2x or by 3x and their HP by 1.2x. If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 4x instead.',
        atkBoost: 4,
      },
      {
        name: 'the tier is for "all other characters" and the HP is not (#4365)',
        text: 'Boosts ATK of [PSY] characters by 6x, boosts ATK of all other characters by 4.5x, by 4.95x instead if they have the applicable tag, boosts HP of [PSY] characters by 1.35x.',
        atkBoost: 4.95,
      },
      {
        name: 'the HP has a condition of its own (#1793)',
        text: 'If there is a [STR], [DEX] and [QCK] character in your crew, boosts ATK of [STR] characters by 2.75x and their HP by 1.3x. If there are no [PSY] or [INT] characters on your crew, boosts ATK of [STR] characters by 3.7125x instead.',
        atkBoost: 3.7125,
      },
      {
        name: 'another state has only a boost with a condition',
        text: 'Standard Captain: Boosts ATK of [STR] characters by 3x, boosts HP of [STR] characters by 1.2x. Powered Up Captain: If HP is below 50% at the start of the turn, boosts ATK of [STR] characters by 5x.',
        atkBoost: 5,
      },
      {
        name: 'the text has other states, and the HP is the first state’s',
        text: 'Standard Captain: Boosts ATK of [STR] characters by 3x, boosts HP of [STR] characters by 1.2x. Powered Up Captain: Boosts ATK of [STR] characters by 4x, by 5x instead if they have a beneficial orb.',
        atkBoost: 5,
      },
    ])('leaves it out when $name', ({ text, atkBoost }) => {
      const tier = extractCoverageTiers(text).find((entry) => entry.atkBoost === atkBoost);

      expect(tier).toBeDefined();
      expect(tier?.hpBoost).toBeUndefined();
      expect(tier?.clauses.join(' ')).not.toMatch(/\bHP\b/);
    });
  });

  it('returns empty tiers for empty captain text', () => {
    expect(extractCoverageTiers('')).toEqual([]);
    expect(extractCoverageTiers(null)).toEqual([]);
    expect(extractCoverageTiers(undefined)).toEqual([]);
  });
});
