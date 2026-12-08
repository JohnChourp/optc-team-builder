import '@angular/compiler';
import { describe, expect, it, vi } from 'vitest';

import { type AutoBuildInput } from '../models/auto-team-builder.models';
import { type CharacterDetailRecord } from '../models/optc.models';
import { AutoTeamBuilderService } from './auto-team-builder.service';
import {
  buildAutoTeamResult,
  createAutoTeamRosterPassMemo,
  prepareAutoTeamBuildContext,
  type AutoTeamRosterPassMemo,
} from './auto-team-builder.utils';

/*
 * 1amndjnud7b. Crew Forge's "Build teams" builds every team a roster can field, one
 * `buildRosterPassTeam` call per team, and shares one leader-match memo across the whole pass
 * (`AutoTeamRosterPassMemo`). These specs watch every call of a real pass: each team must come out
 * exactly as it does with no memo at all, and the memo must really be shared - one per pass, one
 * entry per leader set rather than per team.
 *
 * The roster mixes Captains whose scopes disagree about the same sub (STR only, Fighter only, every
 * character, INT only, only itself), so a memo shared between two different leader sets fields a
 * team it should refuse, or the reverse, and the first spec fails. The every-character Captain and
 * the self-only one derive the same empty scope, so only the leaders in the key tell them apart.
 *
 * The per-team build is a private method, watched the way the service spec watches `createWorker`:
 * the Angular unit-test builder refuses `vi.mock` of a relative import.
 */
interface RosterPassTeamBuilder {
  buildRosterPassTeam(
    teamRecords: CharacterDetailRecord[],
    input: AutoBuildInput,
    rosterPassMemo: AutoTeamRosterPassMemo,
  ): ReturnType<typeof buildAutoTeamResult>;
}

const ROSTER_IDS = [9101, 9102, 9103, 9104, 9105, 9106, 9107, 9108];

/** A service over the test roster, with every team of its passes watched. */
function createRosterPass() {
  const repository = {
    getAutoBuilderCandidates: vi.fn().mockResolvedValue(createRosterRecords()),
  };
  const service = new AutoTeamBuilderService(repository as never);
  const buildTeam = vi.spyOn(service as unknown as RosterPassTeamBuilder, 'buildRosterPassTeam');
  const run = (executionOptions: { signal?: AbortSignal } = {}) =>
    service.buildRankedTeamsFromRoster(
      {
        rosterCharacterIds: ROSTER_IDS,
        captainCharacterId: null,
        friendCaptainCharacterId: null,
        resultLimit: 50,
        requireUniqueBaseCharacterNames: true,
      },
      executionOptions,
    );

  return { buildTeam, run };
}

async function runRosterPass(executionOptions: { signal?: AbortSignal } = {}): Promise<{
  calls: Parameters<RosterPassTeamBuilder['buildRosterPassTeam']>[];
  results: ReturnType<typeof buildAutoTeamResult>[];
}> {
  const pass = createRosterPass();

  await pass.run(executionOptions);

  return {
    calls: pass.buildTeam.mock.calls,
    results: pass.buildTeam.mock.results.map((result) => result.value),
  };
}

describe('Crew Forge roster pass memo (1amndjnud7b)', () => {
  it('builds every team of the pass exactly as it does without the memo', async () => {
    const { calls, results } = await runRosterPass();

    // 8 leaders x 35 sub sets with the same unit as both leaders, 28 pairs x 15 otherwise.
    expect(calls).toHaveLength(8 * 35 + 28 * 15);
    calls.forEach(([records, input], index) => {
      expect(JSON.stringify(results[index])).toBe(
        JSON.stringify(buildAutoTeamResult(records, input)),
      );
    });

    // The roster tests the key only if it fields teams and refuses others, and if two leader sets
    // give opposite answers for the same character: the STR-only Captain refuses the DEX unit
    // 9106 that the every-character Captain takes.
    expect(results.some((result) => result === null)).toBe(true);
    expect(results.some((result) => result !== null)).toBe(true);

    const answersFor9106 = new Set(
      [...calls[0]![2].leaderMatchesByCriteriaKey.values()]
        .map((answers) => answers.get(9106))
        .filter((answer) => answer !== undefined),
    );

    expect(answersFor9106).toEqual(new Set([true, false]));
  });

  it('shares one memo across the pass, one entry per leader set, and a new one per pass', async () => {
    const pass = createRosterPass();

    await pass.run();
    const first = [...pass.buildTeam.mock.calls];
    const firstMemos = new Set(first.map(([, , rosterPassMemo]) => rosterPassMemo));

    expect(firstMemos.size).toBe(1);

    const [firstMemo] = [...firstMemos];

    expect(firstMemo).toBeDefined();
    // 36 leader pairs (Captain and Friend Captain may be the same unit), 700 teams.
    expect(firstMemo!.leaderMatchesByCriteriaKey.size).toBeLessThanOrEqual(36);
    expect(firstMemo!.leaderMatchesByCriteriaKey.size).toBeGreaterThan(1);
    // Every record of the pass was prepared once and kept for the teams after it.
    const passRecords = new Set(first.flatMap(([records]) => records));

    expect(passRecords.size).toBe(ROSTER_IDS.length);
    passRecords.forEach((record) =>
      expect(firstMemo!.preparedRecordByRecord.has(record)).toBe(true),
    );

    // The same service, a second build: a memo of its own.
    await pass.run();
    const second = pass.buildTeam.mock.calls.slice(first.length);
    const secondMemos = new Set(second.map(([, , rosterPassMemo]) => rosterPassMemo));

    expect(second).toHaveLength(first.length);
    expect(secondMemos.size).toBe(1);
    expect(secondMemos.has(firstMemo!)).toBe(false);
  });

  it("keeps each leader set's answers and each prepared record for the whole pass, not per team", async () => {
    const pass = createRosterPass();
    const realBuildTeam = (AutoTeamBuilderService.prototype as unknown as RosterPassTeamBuilder)
      .buildRosterPassTeam;
    const answersWhenFirstSeen = new Map<string, number>();
    let early: {
      answersByKey: Map<string, Map<number, boolean>>;
      preparedByRecord: Map<CharacterDetailRecord, unknown>;
    } | null = null;

    // What the memo held once the first leader set was answered. A memo that is written and never
    // read back gives the same teams, only as slowly as before, so the identities are what count.
    pass.buildTeam.mockImplementation(function (this: unknown, ...args) {
      const result = realBuildTeam.apply(this, args);
      const [records, , rosterPassMemo] = args;

      rosterPassMemo.leaderMatchesByCriteriaKey.forEach((answers, key) => {
        if (!answersWhenFirstSeen.has(key)) {
          answersWhenFirstSeen.set(key, answers.size);
        }
      });

      if (!early && rosterPassMemo.leaderMatchesByCriteriaKey.size > 0) {
        early = {
          answersByKey: new Map(rosterPassMemo.leaderMatchesByCriteriaKey),
          preparedByRecord: new Map(
            records.map((record) => [record, rosterPassMemo.preparedRecordByRecord.get(record)]),
          ),
        };
      }

      return result;
    });

    await pass.run();
    const memo = pass.buildTeam.mock.calls[0]![2];
    const { answersByKey, preparedByRecord } = early!;

    expect(answersByKey.size).toBeGreaterThan(0);
    answersByKey.forEach((answers, key) =>
      expect(memo.leaderMatchesByCriteriaKey.get(key)).toBe(answers),
    );
    // Later teams of a leader set, with other subs, answer into the map their first team made.
    const grewAfterFirstTeam = [...answersWhenFirstSeen].filter(
      ([key, count]) => memo.leaderMatchesByCriteriaKey.get(key)!.size > count,
    );

    expect(grewAfterFirstTeam.length).toBeGreaterThan(0);
    expect(preparedByRecord.size).toBeGreaterThan(0);
    preparedByRecord.forEach((prepared, record) => {
      expect(prepared).toBeDefined();
      expect(memo.preparedRecordByRecord.get(record)).toBe(prepared);
    });
  });

  it('builds each team from the prepared record the memo keeps, not a fresh one', () => {
    const records = createRosterRecords();
    const rosterPassMemo = createAutoTeamRosterPassMemo();
    const first = prepareAutoTeamBuildContext(records, { rosterPassMemo });
    const second = prepareAutoTeamBuildContext(records, { rosterPassMemo });

    expect(first.records).toHaveLength(records.length);
    first.records.forEach((prepared, index) => {
      const kept = rosterPassMemo.preparedRecordByRecord.get(prepared.record);

      expect(kept).toBeDefined();
      expect(prepared.classKeys).toBe(kept!.classKeys);
      expect(second.records[index]!.classKeys).toBe(prepared.classKeys);
    });
  });
});

function createRosterRecords(): CharacterDetailRecord[] {
  return [
    createCharacterRecord(9101, 'STR', 'Fighter', {
      captainAbility: 'Boosts ATK of STR characters by 2.5x.',
      specialText: 'Boosts ATK of STR characters by 1.75x for 1 turn.',
    }),
    createCharacterRecord(9102, 'DEX', 'Fighter', {
      captainAbility: 'Boosts ATK of Fighter characters by 2.5x.',
      specialText: 'Changes all orbs into Matching orbs.',
    }),
    createCharacterRecord(9103, 'QCK', 'Slasher', {
      captainAbility: 'Boosts ATK of all characters by 2x.',
      specialText: 'Reduces Special Cooldown of all characters by 1 turn.',
    }),
    createCharacterRecord(9104, 'INT', 'Shooter', {
      captainAbility: 'Boosts ATK of INT characters by 3x.',
      specialText: 'Boosts color affinity of INT characters by 2x for 1 turn.',
    }),
    createCharacterRecord(9105, 'STR', 'Slasher', {
      specialText: 'Reduces Paralysis duration by 5 turns.',
    }),
    createCharacterRecord(9106, 'DEX', 'Shooter', {
      specialText: 'Reduces damage received by 50% for 1 turn.',
    }),
    createCharacterRecord(9107, 'PSY', 'Fighter', {
      specialText: 'Deals 50x character ATK in typeless damage to one enemy.',
    }),
    createCharacterRecord(9108, 'STR', 'Striker', {
      captainAbility: 'Boosts ATK of this character by 3x.',
      specialText: 'Removes all enemy buffs.',
    }),
  ];
}

function createCharacterRecord(
  id: number,
  type: string,
  primaryClass: string,
  detail: { captainAbility?: string; specialText: string },
): CharacterDetailRecord {
  return {
    id,
    name: `Roster Unit ${id}`,
    isIncomplete: false,
    type,
    classes: [primaryClass],
    primaryClass,
    secondaryClass: null,
    stars: 6,
    cost: 55,
    combo: 4,
    captainHpBoost: 1,
    captainAtkBoost: 2.5,
    captainAverageBoost: 1.75,
    stats: {
      min: { hp: 1000, atk: 400, rcv: 120 },
      max: { hp: 3900, atk: 1900, rcv: 340 },
      growth: 3,
    },
    regionArtwork: { exactLocal: true, thumbnailGlobal: true, thumbnailJapan: false },
    regionRelease: { availableOnGlobal: null },
    assets: { exactLocal: null, thumbnailGlobal: null, thumbnailJapan: null },
    imageUrl: 'assets/placeholders/character-card.svg',
    detailImageUrl: 'assets/placeholders/character-card.svg',
    detail: {
      characterId: id,
      captainAbility: detail.captainAbility ?? null,
      captainAbilityVariants: [],
      captainNotes: null,
      specialName: null,
      specialText: detail.specialText,
      specialNotes: null,
      superSpecialText: null,
      superSpecialCriteriaText: null,
      superSpecialNotes: null,
      superSpecialCriteria: null,
      partyConflictKeys: [],
      characterTags: [],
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
      rumbleData: null,
    },
  } as CharacterDetailRecord;
}
