import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { type CharacterDetailRecord, type CharacterListItem } from '../models/optc.models';
import {
  hasOnlyVsCaptainAbilitySides,
  isVsCaptainCoverageBranchCaptain,
  prefersCaptainCoverageSideByDefault,
  resolveCaptainCoverage,
  resolveCaptainCoverageBranchOptions,
} from './captain-coverage.utils';

/*
 * 1amndjnu100. Seven dual units mention the VS Gauge in their Captain ability, so the VS check
 * matched them and the Captain lost its combined ability. A unit with a combined ability is a
 * dual unit, never VS. These tests read the shipped dataset, so they follow it.
 */
const DUAL_UNITS_THAT_MENTION_VS_GAUGE = [4507, 4550, 4551, 4576, 4577, 4597, 4631];

const seed = readFileSync(resolve(process.cwd(), 'public/assets/data/optc-seed.sql'), 'utf8');

function readShippedDetails(): Map<number, CharacterDetailRecord['detail']> {
  const details = new Map<number, CharacterDetailRecord['detail']>();
  const rows =
    /INSERT INTO character_details \(character_id, detail_json\)\s*VALUES \(\s*(\d+),\s*'((?:[^']|'')*)'/gu;

  for (const row of seed.matchAll(rows)) {
    details.set(Number(row[1]), JSON.parse(row[2]!.replace(/''/gu, "'")));
  }

  return details;
}

function readShippedName(id: number): string {
  const row = new RegExp(
    `INSERT INTO characters \\([^)]*\\)\\s*VALUES \\(\\s*${id},\\s*'((?:[^']|'')*)'`,
    'u',
  ).exec(seed);

  return row ? row[1]!.replace(/''/gu, "'") : '';
}

function shippedCaptain(
  id: number,
  detail: CharacterDetailRecord['detail'],
): CharacterDetailRecord {
  return {
    id,
    name: readShippedName(id),
    searchText: '',
    detail,
  } as unknown as CharacterDetailRecord;
}

function target(type: string, classes: string[]): CharacterListItem {
  return {
    id: 900001,
    name: 'Target',
    type,
    classes,
    characterTags: [],
    searchText: '',
  } as unknown as CharacterListItem;
}

describe('dual units whose Captain ability mentions the VS Gauge (1amndjnu100)', () => {
  const details = readShippedDetails();
  const twoSided = [...details.entries()]
    .map(([id, detail]) => shippedCaptain(id, detail))
    .filter((captain) => resolveCaptainCoverageBranchOptions(captain).length === 2);

  it('reads the shipped two-sided Captains', () => {
    expect(twoSided.length).toBeGreaterThan(20);
  });

  it('treats a two-sided Captain as VS only when it has no combined ability', () => {
    const mismatches = twoSided
      .filter(
        (captain) =>
          isVsCaptainCoverageBranchCaptain(captain) !== hasOnlyVsCaptainAbilitySides(captain),
      )
      .map((captain) => captain.id);

    expect(mismatches).toEqual([]);
  });

  it.each(DUAL_UNITS_THAT_MENTION_VS_GAUGE)('treats #%i as a dual unit, not VS', (id) => {
    const captain = shippedCaptain(id, details.get(id)!);

    expect(hasOnlyVsCaptainAbilitySides(captain)).toBe(false);
    expect(isVsCaptainCoverageBranchCaptain(captain)).toBe(false);
    // The builders still start it on its best side, as before the fix.
    expect(prefersCaptainCoverageSideByDefault(captain)).toBe(true);
  });

  it('gives Van Ogre & Catarina Devon (#4597) as Captain its combined ATK on an [INT] unit', () => {
    const captain = shippedCaptain(4597, details.get(4597)!);

    const coverage = resolveCaptainCoverage(captain, target('INT', ['Fighter']), {
      coverageMode: 'simpleBoostScope',
    });

    // Sides: 5x and 5.25x at best. Combined: 5.75x after the 3rd PERFECT in a row.
    expect(coverage.boosts.atk).toBe(5.75);
  });

  it("keeps the builders' number for #4597 with no side chosen (best side, 5.25x)", () => {
    const captain = shippedCaptain(4597, details.get(4597)!);

    const coverage = resolveCaptainCoverage(captain, target('INT', ['Fighter']), {
      coverageMode: 'fullAbilityCoverage',
    });

    expect(coverage.boosts.atk).toBe(5.25);
  });
});
