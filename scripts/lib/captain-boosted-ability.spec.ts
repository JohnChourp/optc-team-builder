import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
  type CharacterListItem,
} from '../../src/app/core/models/optc.models';
import { splitBoostedCaptainAbility } from '../../src/app/core/grammar/captain-boost-grammar';
import { resolveCaptainCoverage } from '../../src/app/core/services/captain-coverage.utils';
import { enrichCharactersWithBuilderAbilities } from '../auto-team-builder-ability-parser.mjs';
import { loadBuilderAbilityCorrections } from './builder-ability-corrections.mjs';
import { extractCoverageTiers } from './captain-ability-coverage.mjs';
import { buildDatasetDatabaseBytes, loadSqlJs } from './dataset-binary.mjs';
import { resolveCharacterCaptainBoosts } from './optc-dataset.mjs';

/**
 * 1amndjnucfk. "Boosted Ability:" starts a second, stronger copy of a Captain ability: "Boosts ATK
 * of all characters by 3x and their HP by 1.2x. Boosted Ability: Boosts ATK of all characters by
 * 5x and their HP by 1.3x." (#3445). No reader knew the label, so the build put the Boosted
 * numbers in Tier 1 for 40 Captains, the boost columns held them for 45, and Captain Coverage read
 * them on every card.
 *
 * The owner's rules: Tier 1 is the normal ability and the Boosted Ability is a tier of its own
 * (2026-12-05); the boost columns, the Auto Team Builder and the coverage (2026-12-07) and the
 * ability tags (2026-12-24) read the normal ability. This spec checks them over the WHOLE shipped
 * dataset, cutting each text at the label itself rather than through the grammar it checks.
 */

const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SEED_PATH = path.join(APP_ROOT, 'public/assets/data/optc-seed.sql');
const CORRECTIONS_PATH = path.join(APP_ROOT, 'scripts/data/builder-ability-corrections.json');
const LABEL = 'Boosted Ability:';

interface BoostedCaptain {
  record: CharacterDetailRecord;
  shipped: { hp: number; atk: number; average: number };
}

let boostedCaptains: BoostedCaptain[] = [];

beforeAll(async () => {
  const SQL = await loadSqlJs();
  const database = new SQL.Database(
    buildDatasetDatabaseBytes(SQL, readFileSync(SEED_PATH, 'utf8')),
  );

  try {
    const details = new Map(
      (database.exec('SELECT character_id, detail_json FROM character_details')[0]?.values ?? []).map(
        ([characterId, detailJson]) => [Number(characterId), JSON.parse(String(detailJson))],
      ),
    );
    const result = database.exec(
      `SELECT id, name, type, classes_json, captain_hp_boost, captain_atk_boost, captain_average_boost
         FROM characters ORDER BY id`,
    )[0];

    boostedCaptains = (result?.values ?? []).flatMap((values) => {
      const row = Object.fromEntries(result!.columns.map((column, index) => [column, values[index]]));
      const id = Number(row['id']);
      const detail = details.get(id);
      if (!textsOf(detail).some((text) => text.includes(LABEL))) {
        return [];
      }
      const classes = JSON.parse(String(row['classes_json'])) as string[];
      return [
        {
          record: {
            id,
            name: String(row['name']),
            type: String(row['type']),
            classes,
            primaryClass: classes[0] ?? '',
            secondaryClass: classes[1] ?? null,
            detail,
          } as CharacterDetailRecord,
          shipped: {
            hp: Number(row['captain_hp_boost']),
            atk: Number(row['captain_atk_boost']),
            average: Number(row['captain_average_boost']),
          },
        },
      ];
    });
  } finally {
    database.close();
  }
}, 60_000);

function textsOf(detail: CharacterDetailRecord['detail'] | undefined): string[] {
  return [
    detail?.captainAbility ?? '',
    ...(detail?.captainAbilityVariants ?? []).map((variant) => variant.text ?? ''),
  ];
}

function normalPart(text: string): string {
  const at = text.indexOf(LABEL);
  return at < 0 ? text : text.slice(0, at).trim();
}

function boostedPart(text: string): string {
  const at = text.indexOf(LABEL);
  return at < 0 ? '' : text.slice(at + LABEL.length).trim();
}

function isBoostedTier(tier: CharacterCaptainAbilityCoverageTier): boolean {
  return tier.triggerConditions.some(
    (condition) =>
      condition.kind === 'captain-branch-state' && condition.branchLabel === 'Boosted Ability',
  );
}

function boostsOf(tiers: readonly CharacterCaptainAbilityCoverageTier[]) {
  return tiers.map((tier) => ({ kind: tier.kind, hp: tier.hpBoost, atk: tier.atkBoost }));
}

/** Each variant with a Boosted Ability, beside the coverage entry the build made from it. */
function boostedEntries() {
  return boostedCaptains.flatMap(({ record }) =>
    (record.detail.captainAbilityVariants ?? []).flatMap((variant) => {
      const text = variant.text ?? '';
      const entry = record.detail.captainAbilityCoverage?.entries.find(
        (candidate) => candidate.key === variant.key,
      );
      return text.includes(LABEL) && entry ? [{ id: record.id, text, tiers: entry.tiers }] : [];
    }),
  );
}

function withNormalTexts(record: CharacterDetailRecord): CharacterDetailRecord {
  return {
    ...record,
    detail: {
      ...record.detail,
      captainAbility:
        record.detail.captainAbility === null ? null : normalPart(record.detail.captainAbility),
      captainAbilityVariants: record.detail.captainAbilityVariants.map((variant) => ({
        ...variant,
        text: normalPart(variant.text ?? ''),
      })),
    },
  };
}

describe('splitBoostedCaptainAbility (1amndjnucfk)', () => {
  it.each([
    ['A. Boosted Ability: B.', { normal: 'A.', boosted: 'B.' }],
    ['A. Boosted Ability : B.', { normal: 'A.', boosted: 'B.' }],
    ['A. boosted ability: B.', { normal: 'A.', boosted: 'B.' }],
    ['Boosts ATK of all characters by 3x.', { normal: 'Boosts ATK of all characters by 3x.', boosted: null }],
    // Only ships number their Boosted Abilities, and a ship is not a Captain.
    ['Boosted Ability 1: A. Boosted Ability 2: B.', { normal: 'Boosted Ability 1: A. Boosted Ability 2: B.', boosted: null }],
    [null, { normal: '', boosted: null }],
  ])('splits %j', (text, parts) => {
    expect(splitBoostedCaptainAbility(text)).toEqual(parts);
  });
});

/** The Captain ability tags the parser derives from a detail's texts alone, no stored tag merged in. */
async function captainTagsOf(
  detail: Partial<CharacterDetailRecord['detail']>,
  { id = 1, abilityCorrections = new Map() } = {},
) {
  const character = { id, detail: { ...structuredClone(detail), builderAbilities: [] } };
  await enrichCharactersWithBuilderAbilities([character], { abilityCorrections, logger: null });
  return captainTags(character.detail.builderAbilities);
}

function captainTags(abilities: CharacterDetailRecord['detail']['builderAbilities']) {
  return abilities.filter((ability) => ability.source === 'captainAbility');
}

// 1amndjnudce. The tags feed the ability filters, and the Auto Team Builder's Captain requirements.
describe('ability tags with a Boosted Ability (1amndjnudce)', () => {
  // #2996, whose normal ability only boosts ATK.
  const text =
    'Boosts ATK of [STR], [DEX] and [INT] characters by 2.5x. Boosted Ability: Boosts ATK of all characters by 5x, ' +
    'reduces damage received by 20% and reduces Paralysis and Special Bind duration by 1 turn.';

  it('gives no tag that only the Boosted Ability has', async () => {
    expect(await captainTagsOf({ captainAbility: text })).toEqual([]);
    expect(
      await captainTagsOf({ captainAbility: text, captainAbilityVariants: [{ key: 'base', label: 'Base', text }] }),
    ).toEqual([]);
  });

  it('keeps the normal value when both parts have the effect', async () => {
    const tags = await captainTagsOf({
      captainAbility:
        'Boosts ATK of Striker characters by 3.5x and reduces damage received by 20%. ' +
        'Boosted Ability: Boosts ATK of Striker characters by 5.25x and reduces damage received by 30%.',
    });

    expect(tags.map(({ key, minEffectValue }) => ({ key, minEffectValue }))).toEqual([
      { key: 'reduce_damage', minEffectValue: 20 },
    ]);
  });

  it('still reads every other state of a Captain', async () => {
    const tags = await captainTagsOf({
      captainAbility:
        'Standard Captain: Boosts ATK of all characters by 2.5x. ' +
        'Powered Up Captain: Boosts ATK of all characters by 3x and reduces damage received by 20%.',
    });

    expect(tags.map(({ key }) => key)).toEqual(['reduce_damage']);
  });
});

describe('extractCoverageTiers with a Boosted Ability (1amndjnucfk)', () => {
  const normal =
    'Boosts ATK of [STR] characters by 3x. If your crew has 5 [STR] characters, boosts ATK of [STR] characters by 3.5x instead.';
  const boosted =
    'Boosts ATK of [STR] characters by 5x. If your crew has 5 [STR] characters, boosts ATK of [STR] characters by 5.5x instead.';

  it('puts the normal tiers without a condition first, then the Boosted ones, then the conditional ones', () => {
    const tiers = extractCoverageTiers(`${normal} ${LABEL} ${boosted}`);

    expect(
      tiers.map((tier) => ({
        tier: tier.tier,
        kind: tier.kind,
        atk: tier.atkBoost,
        boosted: isBoostedTier(tier),
        crew: tier.teamConditions.length > 0,
      })),
    ).toEqual([
      { tier: 1, kind: 'baseline', atk: 3, boosted: false, crew: false },
      { tier: 2, kind: 'conditional', atk: 5, boosted: true, crew: false },
      { tier: 3, kind: 'conditional', atk: 3.5, boosted: false, crew: true },
      { tier: 4, kind: 'conditional', atk: 5.5, boosted: true, crew: true },
    ]);
    // The Boosted state comes first among a Boosted tier's triggers, shown as its branch state.
    expect(tiers[1]!.triggerConditions[0]).toEqual({
      kind: 'captain-branch-state',
      branchLabel: 'Boosted Ability',
      rawClause: 'Boosted Ability:',
    });
  });

  // No shipped Boosted part gives these kinds yet. A Boosted tier is never the baseline, but an
  // 'unconditional-top' one still counts among the tiers without a condition, and a
  // 'baseline-and-conditional' one keeps its kind so the tier help can still split its clauses.
  it('places a Boosted unconditional-top tier before the conditional ones', () => {
    const tiers = extractCoverageTiers(
      'Boosts ATK of Slasher characters by 2x, by 2.5x instead if they have a beneficial orb. ' +
        `${LABEL} Boosts ATK of Slasher characters by 4x and boosts ATK of all other characters by 3x.`,
    );

    expect(
      tiers.map((tier) => ({ tier: tier.tier, kind: tier.kind, atk: tier.atkBoost, boosted: isBoostedTier(tier) })),
    ).toEqual([
      { tier: 1, kind: 'baseline', atk: 2, boosted: false },
      { tier: 2, kind: 'conditional', atk: 3, boosted: true },
      { tier: 3, kind: 'conditional', atk: 4, boosted: true },
      { tier: 4, kind: 'conditional', atk: 2.5, boosted: false },
    ]);
  });

  it('keeps a Boosted baseline-and-conditional tier, marked as Boosted', () => {
    const tiers = extractCoverageTiers(
      `Boosts ATK of all characters by 2x. ${LABEL} Boosts HP of all characters by 1.25x. ` +
        'If you have 6 [PSY] characters in your crew, boosts ATK of all characters by 5.25x.',
    );

    expect(
      tiers.map((tier) => ({
        tier: tier.tier,
        kind: tier.kind,
        atk: tier.atkBoost,
        hp: tier.hpBoost,
        boosted: isBoostedTier(tier),
      })),
    ).toEqual([
      { tier: 1, kind: 'baseline', atk: 2, hp: undefined, boosted: false },
      { tier: 2, kind: 'baseline-and-conditional', atk: 5.25, hp: 1.25, boosted: true },
    ]);
  });

  it('reads the normal part exactly as a Captain without a Boosted Ability', () => {
    const tiers = extractCoverageTiers(`${normal} ${LABEL} ${boosted}`);

    expect(tiers.filter((tier) => !isBoostedTier(tier)).map(({ tier: _tier, ...rest }) => rest)).toEqual(
      extractCoverageTiers(normal).map(({ tier: _tier, ...rest }) => rest),
    );
  });
});

describe('Boosted Ability over the shipped dataset (1amndjnucfk)', () => {
  it('reads a real set of Boosted Captains, each label once', () => {
    // 49 shipped on 2026-12-07: 47 in the Captain text, #2919 and #3300 in their combined form.
    expect(boostedCaptains.length).toBeGreaterThanOrEqual(45);
    expect(boostedEntries().length).toBeGreaterThanOrEqual(45);
    for (const { text } of boostedEntries()) {
      expect(text.split(LABEL)).toHaveLength(2);
    }
  });

  it('rebuilds every shipped Boosted entry from its full text', () => {
    // The seed is rebuilt only at release; this reads the text again with the code as it is now.
    const drifted = boostedEntries().flatMap(({ id, text, tiers }) =>
      JSON.stringify(extractCoverageTiers(text)) === JSON.stringify(tiers) ? [] : [`#${id}`],
    );

    expect(drifted).toEqual([]);
  });

  it('builds Tier 1 and every unmarked tier from the normal ability alone', () => {
    const drifted = boostedEntries().flatMap(({ id, text, tiers }) => {
      const expected = boostsOf(extractCoverageTiers(normalPart(text)));
      const built = boostsOf(tiers.filter((tier) => !isBoostedTier(tier)));
      const firstIsNormal = expected.length === 0 || !isBoostedTier(tiers[0]!);
      return firstIsNormal && JSON.stringify(built) === JSON.stringify(expected)
        ? []
        : [`#${id} normal ${JSON.stringify(expected)} built ${JSON.stringify(boostsOf(tiers))}`];
    });

    expect(drifted).toEqual([]);
  });

  it('gives the Boosted Ability tiers of its own, each marked as one', () => {
    const drifted = boostedEntries().flatMap(({ id, text, tiers }) => {
      const expected = extractCoverageTiers(boostedPart(text)).map(({ hpBoost, atkBoost }) => ({
        hp: hpBoost,
        atk: atkBoost,
      }));
      const built = tiers.filter(isBoostedTier).map(({ hpBoost, atkBoost }) => ({ hp: hpBoost, atk: atkBoost }));
      return expected.length > 0 && JSON.stringify(built) === JSON.stringify(expected)
        ? []
        : [`#${id} Boosted ${JSON.stringify(expected)} built ${JSON.stringify(built)}`];
    });

    expect(drifted).toEqual([]);
  });

  it('keeps the Boosted Ability out of the boost columns', () => {
    const drifted = boostedCaptains.flatMap(({ record, shipped }) => {
      const normal = resolveCharacterCaptainBoosts(withNormalTexts(record).detail);
      return normal.captainHpBoost === shipped.hp &&
        normal.captainAtkBoost === shipped.atk &&
        normal.captainAverageBoost === shipped.average
        ? []
        : [`#${record.id} shipped ${shipped.hp}/${shipped.atk} normal ${normal.captainHpBoost}/${normal.captainAtkBoost}`];
    });

    expect(drifted).toEqual([]);
  });

  it('keeps the Boosted Ability out of the ability tags (1amndjnudce)', async () => {
    const abilityCorrections = await loadBuilderAbilityCorrections(CORRECTIONS_PATH);
    const drifted: string[] = [];
    for (const { record } of boostedCaptains) {
      const normal = await captainTagsOf(withNormalTexts(record).detail, {
        id: record.id,
        abilityCorrections,
      });
      const shipped = captainTags(record.detail.builderAbilities);
      if (JSON.stringify(shipped) !== JSON.stringify(normal)) {
        const keys = (tags: typeof normal) => tags.map(({ key }) => key).join(', ') || 'none';
        drifted.push(`#${record.id} shipped ${keys(shipped)} | normal ${keys(normal)}`);
      }
    }

    expect(drifted).toEqual([]);
  });

  // Both modes: Captain Coverage reads the full ability, the Auto Team Builder its boost scope.
  it.each(['fullAbilityCoverage', 'simpleBoostScope'] as const)(
    'keeps the Boosted Ability out of the coverage (%s)',
    (coverageMode) => {
      const drifted = boostedCaptains.flatMap(({ record }) => {
        const { detail: _detail, ...target } = record;
        const read = resolveCaptainCoverage(record, target as CharacterListItem, { coverageMode }).boosts;
        const normal = resolveCaptainCoverage(withNormalTexts(record), target as CharacterListItem, {
          coverageMode,
        }).boosts;
        return read.hp === normal.hp && read.atk === normal.atk
          ? []
          : [`#${record.id} read ${read.hp}/${read.atk} normal ${normal.hp}/${normal.atk}`];
      });

      expect(drifted).toEqual([]);
    },
  );

  // #3300 holds its Boosted Ability only in the combined form: "Boosts ATK of Shooter and Driven
  // characters by 5x" there, "of all characters by 5x" after the label. Read whole, the combined
  // form looks crew-wide and the Auto Team Builder falls back to the two halves (x3.75).
  it('reads #3300’s combined form without its Boosted Ability in the Auto Team Builder', () => {
    const captain = boostedCaptains.find(({ record }) => record.id === 3300)!.record;
    const shooter = {
      id: 9001,
      name: 'Shooter',
      type: 'STR',
      classes: ['Shooter', 'Fighter'],
      primaryClass: 'Shooter',
      secondaryClass: 'Fighter',
    } as CharacterListItem;

    expect(resolveCaptainCoverage(captain, shooter, { coverageMode: 'simpleBoostScope' }).boosts).toEqual({
      hp: 1.3,
      atk: 5,
    });
  });

  it('keeps the shipped cases the owner looked at', () => {
    const tiersOf = (id: number) => {
      const captain = boostedCaptains.find(({ record }) => record.id === id);
      const tiers = captain?.record.detail.captainAbilityCoverage?.entries[0]?.tiers ?? [];
      return tiers.map((tier) => ({
        tier: tier.tier,
        hp: tier.hpBoost ?? 0,
        atk: tier.atkBoost ?? 0,
        boosted: isBoostedTier(tier),
      }));
    };
    const columnsOf = (id: number) => {
      const shipped = boostedCaptains.find(({ record }) => record.id === id)?.shipped;
      return shipped && { hp: shipped.hp, atk: shipped.atk };
    };

    expect(tiersOf(3445)).toEqual([
      { tier: 1, hp: 1.2, atk: 3, boosted: false },
      { tier: 2, hp: 1.3, atk: 5, boosted: true },
    ]);
    expect(columnsOf(3445)).toEqual({ hp: 1.2, atk: 3 });
    // The label used to hide the crew condition, so the Boosted ×4.5 became an unconditional Tier 1.
    expect(tiersOf(2735)).toEqual([
      { tier: 1, hp: 0, atk: 2.75, boosted: false },
      { tier: 2, hp: 0, atk: 4.5, boosted: true },
    ]);
    // Normal tiers without a condition, then Boosted ones, then the conditional ones: #2996 keeps
    // the numbers it already had.
    expect(tiersOf(2996)).toEqual([
      { tier: 1, hp: 0, atk: 2.5, boosted: false },
      { tier: 2, hp: 0, atk: 5, boosted: true },
      { tier: 3, hp: 0, atk: 3, boosted: false },
    ]);
    // "by approximately 5.25x" in the Boosted Ability. Tiers 3 and 4 come from "by 5x instead if
    // ...": each also holds the HP of its own state, which has no condition (1amndjnudcc).
    expect(tiersOf(4034)).toEqual([
      { tier: 1, hp: 1.25, atk: 4.5, boosted: false },
      { tier: 2, hp: 1.25, atk: 5.25, boosted: true },
      { tier: 3, hp: 1.25, atk: 5, boosted: false },
      { tier: 4, hp: 1.25, atk: 5.75, boosted: true },
    ]);
  });
});
