import '@angular/compiler';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  type CaptainCoverageTierKind,
  type CharacterCaptainAbilityCoverage,
  type CharacterDetailRecord,
} from '../../core/models/optc.models';
import { TeamCoverageSummaryComponent } from './team-coverage-summary.component';

/**
 * 869f1zxuy. Which tiers a team covers is decided by `resolveTeamCoverageSummary`, which has its own
 * spec. This pins the shell around it: that its three inputs reach that computation and move it,
 * when the card shows at all, and which words each tier is labelled with.
 *
 * No TestBed, like every component spec here (docs/suite-environments.json): the component is built
 * with `new`, its inputs are set the way a host binds them, and the keys it picks are resolved
 * against the real copy the way the template's `t()` resolves them.
 */

const template = readFileSync(
  resolve(process.cwd(), 'src/app/shared/team-coverage-summary/team-coverage-summary.component.html'),
  'utf8',
);
const copy = {
  en: JSON.parse(readFileSync(resolve(process.cwd(), 'public/i18n/team-coverage-summary/en.json'), 'utf8')),
  el: JSON.parse(readFileSync(resolve(process.cwd(), 'public/i18n/team-coverage-summary/el.json'), 'utf8')),
};

function shown(language: keyof typeof copy, key: string): unknown {
  return key
    .split('.')
    .reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), copy[language]);
}

/** One tier: every character of Cost 70 or more - the shape the utils spec proves both ways. */
const costSeventyCoverage: CharacterCaptainAbilityCoverage = {
  entries: [
    {
      key: 'captain',
      label: 'Captain Ability',
      tiers: [
        {
          tier: 1,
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
          clauses: ['Boosts ATK of Cost 70 or more characters by 6x'],
          atkBoost: 6,
        },
      ],
    },
  ],
};

function createCharacter(id: number, cost: number, captainAbilityCoverage?: CharacterCaptainAbilityCoverage): CharacterDetailRecord {
  return {
    id,
    name: `Character ${id}`,
    searchText: '',
    isIncomplete: false,
    type: 'DEX',
    classes: ['Fighter'],
    primaryClass: 'Fighter',
    secondaryClass: null,
    stars: 5,
    cost,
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
      captainAbility: null,
      captainAbilityVariants: [],
      captainAbilityCoverage,
      captainNotes: null,
      specialName: null,
      specialText: null,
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
      captainShiftData: null,
      rumbleData: null,
    },
  } satisfies CharacterDetailRecord;
}

const captain = createCharacter(4571, 70, costSeventyCoverage);
const otherCaptain = createCharacter(4572, 70, costSeventyCoverage);
const leaderWithoutTiers = createCharacter(1, 70);
const team = (cost: number) => Array.from({ length: 6 }, (_, index) => createCharacter(9001 + index, cost));

function render(inputs: { captain: CharacterDetailRecord | null; friendCaptain: CharacterDetailRecord | null; cost: number; members?: number }) {
  const component = new TeamCoverageSummaryComponent();
  component.captain = inputs.captain;
  component.friendCaptain = inputs.friendCaptain;
  component.members = team(inputs.cost).slice(0, inputs.members ?? 6);

  return component;
}

describe('TeamCoverageSummaryComponent', () => {
  it('draws the card only for a complete team whose leaders have tiers', () => {
    expect(template).toMatch(/@if \(summary\(\)\.isComplete && hasAnyTiers\(\)\) \{\s*<section/u);

    const incomplete = render({ captain, friendCaptain: captain, cost: 70, members: 5 });
    expect(incomplete.hasAnyTiers()).toBe(true);
    expect(incomplete.summary().isComplete).toBe(false);

    const noTiers = render({ captain: leaderWithoutTiers, friendCaptain: null, cost: 70 });
    expect(noTiers.summary().isComplete).toBe(true);
    expect(noTiers.hasAnyTiers()).toBe(false);

    const drawn = render({ captain, friendCaptain: captain, cost: 70 });
    expect(drawn.summary().isComplete && drawn.hasAnyTiers()).toBe(true);
  });

  it.each([
    { when: 'the same character leads twice', captainInput: captain, friendInput: captain, cost: 70, seats: ['both'], label: 'Both' },
    { when: 'only the Captain has tiers', captainInput: captain, friendInput: leaderWithoutTiers, cost: 70, seats: ['captain'], label: 'Covered' },
    { when: 'only the Friend Captain has tiers', captainInput: leaderWithoutTiers, friendInput: captain, cost: 70, seats: ['friend'], label: 'Covered' },
    { when: 'two different leaders have tiers', captainInput: captain, friendInput: otherCaptain, cost: 70, seats: ['captain', 'friend'], label: 'Covered' },
    { when: 'the team misses it', captainInput: captain, friendInput: captain, cost: 55, seats: ['both'], label: 'Not covered' },
  ])('labels each tier in the list of its own leader when $when', ({ captainInput, friendInput, cost, seats, label }) => {
    const component = render({ captain: captainInput, friendCaptain: friendInput, cost });
    const { leaders } = component.summary();

    expect(leaders.map((leader) => leader.seat)).toEqual(seats);
    for (const leader of leaders) {
      const key = component.statusKey(leader.tiers[0]!, leader.seat);
      expect(shown('en', key)).toBe(label);
      expect(shown('el', key)).toEqual(expect.any(String));
    }
  });

  it('recomputes when an input changes, rather than keeping the first team it saw', () => {
    const component = render({ captain, friendCaptain: null, cost: 70 });
    expect(component.summary().leaders).toMatchObject([{ seat: 'captain', tiers: [{ covered: true }] }]);

    component.friendCaptain = captain;
    expect(component.summary().leaders).toMatchObject([{ seat: 'both', tiers: [{ covered: true }] }]);

    component.members = team(55);
    expect(component.summary().leaders).toMatchObject([{ seat: 'both', tiers: [{ covered: false }] }]);
  });

  it('names the leader above each list, and leaves the one list of a doubled leader without a name', () => {
    expect(template).toMatch(/@if \(leader\.seat !== 'both'\) \{\s*<h4/u);
    expect(template).toContain("t('leaders.' + leader.seat, { name: leader.name })");
    for (const seat of ['captain', 'friend']) {
      expect(shown('en', `leaders.${seat}`)).toContain('{{name}}');
      expect(shown('el', `leaders.${seat}`)).toContain('{{name}}');
    }
  });

  it('says Captain, not Both, for a tier only the Captain seat gets', () => {
    const component = new TeamCoverageSummaryComponent();
    const status = (covered: boolean, captainSeatOnly: boolean, seat: 'captain' | 'friend' | 'both') =>
      shown('en', component.statusKey({ covered, captainSeatOnly }, seat));

    expect(status(true, true, 'both')).toBe('Captain');
    expect(status(true, false, 'both')).toBe('Both');
    expect(status(true, true, 'captain')).toBe('Covered');
    expect(status(false, true, 'both')).toBe('Not covered');
    expect(shown('el', 'tierStatus.captainOnly')).toBe('Captain');
  });

  it('colours a tier by its own answer, covered or not', () => {
    expect(template).toContain('[class.team-coverage-summary__tier--covered]="tier.covered"');
    expect(template).toContain('[class.team-coverage-summary__tier--none]="!tier.covered"');
  });

  it('has copy in both languages for every key its template builds, every tier kind included', () => {
    const kinds = ['baseline', 'unconditional-top', 'conditional', 'baseline-and-conditional'] as const;
    // A kind added to the model and not here fails to compile, and ng test type-checks this file.
    const everyKind: [Exclude<CaptainCoverageTierKind, (typeof kinds)[number]>] extends [never] ? true : false = true;
    expect(everyKind).toBe(true);

    expect(template).toContain("t('tierKinds.' + tier.kind)");
    expect(template).toContain('t(statusKey(tier, leader.seat))');

    for (const key of ['eyebrow', 'title', 'tierLabel', 'pendingConditions', ...kinds.map((kind) => `tierKinds.${kind}`)]) {
      expect(shown('en', key), `en: ${key}`).toEqual(expect.any(String));
      expect(shown('el', key), `el: ${key}`).toEqual(expect.any(String));
    }
  });
});
