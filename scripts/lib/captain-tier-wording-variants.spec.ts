import { describe, expect, it } from 'vitest';

import {
  normalizeCaptainBoostWordingVariants,
  resolveCaptainBoosts,
} from '../../src/app/core/grammar/captain-boost-grammar.ts';
import { buildCaptainAbilityCoverage } from './captain-ability-coverage.mjs';
import { normalizeHtmlToText } from './html-text.mjs';

/*
 * 1amndjnqk7g. Captains whose ATK boost is written a way the tier reader did not know got no
 * captain tier at all, so Captain Coverage and the Auto Team Builder never offered them. The texts
 * below are the shipped ones (dataset v36, upstream 54dcb6a5).
 */
const LAW_2001 =
  "Boosts Slasher and Free Spirit character's ATK by 2.5x, by 3.5x after 3 consecutive PERFECTs, by 4x after 5 consecutive PERFECTs. Recovers 1,000 HP at the end of each turn.";
const ZORO_2096 =
  "Boosts Slasher and Driven character's ATK by 2.25x, by 2.5x after 2 consecutive PERFECTs, by 2.75x after 5 consecutive PERFECTs.";
const ZORO_2097 =
  "Boosts Slasher and Driven character's ATK by 2.75x and their HP by 1.2x, by 3x after 2 consecutive PERFECTs, by 3.3x after 5 consecutive PERFECTs.";
const SUKIYAKI_4044 =
  'Boosts ATK of [QCK], Slasher, and Free Spirit characters 3.25x and reduces Bind duration by 1 turn.';
const VEGAPUNK_4261 =
  'Changes all orbs into [BOMB] orbs at the start of the fight, reduces Special Cooldown of all characters by 1 turn at the start of the fight, boosts ATK of all character by 4x, boosts HP of all character by 1.25x, makes [BOMB] and [S. BOMB] orbs beneficial for all characters, and restores Special Cooldown of all characters by 2 turns when they are rewinded.';
const NAMI_1366 =
  'Boosts RCV of Cerebral characters by 1.5x and their ATK by 1.5x, by 2.75x instead if they have a beneficial orb';
const SENGOKU_459 =
  'Reduces Special Cooldown of all characters by 2 turns at the start of the fight, boosts ATK of Cost 54 or 20 or less characters by 3x.';
const TASHIGI_4244 =
  'Boosts ATK of all characters 4x, boosts HP of all characters by 1.2x, and makes [QCK] orbs beneficial for all characters. Boosts ATK of all characters by an additive 0.1x after each PERFECT in a row, up to 4.5x.';
const EMET_4493 =
  "Reduces Special Cooldown of all characters by 2 turns at the start of the fight, boosts ATK of [STR], [INT], Powerhouse and Free Spirit characters by 5.5x, boosts HP of [STR], [INT], Powerhouse and Free Spirit characters by 1.25x, boosts HP of [Egghead Arc] characters 1.5x, increases boost effects of Chain Lock buffs by +0.5x, and increases duration of any Chain Lock buffs applied by specials by 3 turns. If your crew has 4+ [Egghead Arc] characters, reduces damage received by 25%, and [BOMB] and [SUPERBOMB] orbs will deal 90% less damage to the crew. Up to 1 time per adventure, when Monkey D. Luffy uses a special as crewmate, ignores Debuff Protection and delays all enemies by 1 turn, reduces enemies' positive buffs duration by 1 turn, reduces damage received by 100% for 1 turn, reduces any damage received above 1,000 HP by 100% for 1 turn, and activates HP Guard of 100% effect for 1 turn.";
const BUGGY_DELIVERY_3399 =
  'Reduces Special Cooldown of all characters by 1 turn at the start of the fight, boosts ATK of Cost 50 or 30 or less characters by 3x, boosts their HP by 1.2x and gives chance of duplicating a drop upon completion of the island.';

// 1amndjnucfk. "by approximately Nx" hid #4139's [INT] and Cerebral boost and #4034's Boosted Ability.
const BONNEY_4139 =
  "Boosts [INT] and Cerebral characters' ATK by approximately 4.75x, by 5.25x instead if they have [RCV] orbs, boosts ATK of all other characters by 4.25x and makes [RCV] orbs beneficial for all characters. Characters who attack with a Type advantage will gain a [RCV] orb after attacking.";
// Its "approximately" is a reduction, not a boost, and stays out of the boosts.
const CAPTAIN_2421 =
  "Boosts ATK of Driven and Powerhouse characters by 2.75x, reduces crew's current HP by 5% at the end of each turn, reduces own ATK multiplier by approximately 0.06x at the end of each turn";

// 1amndjnudcf. "X characters' ATK by Nx and HP by Mx" names nobody a later "their ATK" can mean.
const HAWKINS_4116 =
  "Boosts [STR], Cerebral and Driven characters' ATK by 3.75x and HP by 1.25x, boosts their ATK by approximately 4.5x when they have [TND] or [WANO] orbs, and boosts damage dealt to enemies inflicted with Increase Damage Taken, delay, Poison, Venom, progressive Poison, DEF Down, or Paralysis by 1.2x";

function tiersOf(text: string) {
  return buildCaptainAbilityCoverage([{ key: 'captain', label: 'Captain Ability', text }]).entries.flatMap(
    (entry) => entry.tiers,
  );
}

function summary(text: string) {
  return tiersOf(text).map((tier) => ({
    atk: tier.atkBoost,
    hp: tier.hpBoost,
    types: tier.characterConditions.types,
    classes: tier.characterConditions.classes,
    universal: tier.characterConditions.universal,
    costRange: tier.characterConditions.costRange,
  }));
}

describe('captain tiers read the wording variants of a Captain boost', () => {
  it('reads "X character\'s ATK" as a class boost (#2001, #2096)', () => {
    expect(summary(LAW_2001)).toEqual([
      { atk: 4, hp: undefined, types: [], classes: ['Free Spirit', 'Slasher'], universal: false, costRange: undefined },
    ]);
    expect(summary(ZORO_2096)).toEqual([
      { atk: 2.75, hp: undefined, types: [], classes: ['Driven', 'Slasher'], universal: false, costRange: undefined },
    ]);
  });

  it('gives the PERFECT alternatives to ATK, not to the HP rider before them (#2097)', () => {
    expect(summary(ZORO_2097)).toEqual([
      { atk: 3.3, hp: 1.2, types: [], classes: ['Driven', 'Slasher'], universal: false, costRange: undefined },
    ]);
  });

  it('reads a boost with no "by" before its multiplier (#4044)', () => {
    expect(summary(SUKIYAKI_4044)).toEqual([
      { atk: 3.25, hp: undefined, types: ['QCK'], classes: ['Free Spirit', 'Slasher'], universal: false, costRange: undefined },
    ]);
  });

  it('reads "all character" as all characters (#4261)', () => {
    expect(summary(VEGAPUNK_4261)).toEqual([
      { atk: 4, hp: 1.25, types: [], classes: [], universal: true, costRange: undefined },
    ]);
  });

  it('reads an ATK boost written after an RCV boost, orb alternative included (#1366)', () => {
    expect(summary(NAMI_1366).map(({ atk, classes }) => ({ atk, classes }))).toEqual([
      { atk: 1.5, classes: ['Cerebral'] },
      { atk: 2.75, classes: ['Cerebral'] },
    ]);
  });

  it('reads "by approximately Nx" as "by Nx" (#4139)', () => {
    expect(summary(BONNEY_4139).map(({ atk, types, classes }) => ({ atk, types, classes }))).toEqual([
      { atk: 4.25, types: [], classes: [] },
      { atk: 4.75, types: ['INT'], classes: ['Cerebral'] },
      { atk: 5.25, types: ['INT'], classes: ['Cerebral'] },
    ]);
    expect(summary(CAPTAIN_2421).map(({ atk }) => atk)).toEqual([2.75]);
  });

  it('reads "their ATK" after "X characters\' ATK by Nx and HP by Mx" as the same characters (#4116)', () => {
    const target = { hp: 1.25, types: ['STR'], classes: ['Cerebral', 'Driven'], universal: false, costRange: undefined };
    expect(summary(HAWKINS_4116)).toEqual([
      { atk: 3.75, ...target },
      { atk: 4.5, ...target },
    ]);
    expect(tiersOf(HAWKINS_4116).map((tier) => tier.triggerConditions)).toEqual([
      [],
      [{ kind: 'other', rawClause: 'when they have [TND] or [WANO] orbs' }],
    ]);
  });

  it('reads "Cost 54 or 20 or less" as cost 54 besides cost 20 or less (#459, #3399)', () => {
    expect(summary(SENGOKU_459)).toEqual([
      { atk: 3, hp: undefined, types: [], classes: [], universal: false, costRange: { max: 20, orValues: [54] } },
    ]);
    expect(summary(BUGGY_DELIVERY_3399).map(({ atk, costRange }) => ({ atk, costRange }))).toEqual([
      { atk: 3, costRange: { max: 30, orValues: [50] } },
    ]);
  });
});

describe('normalizeCaptainBoostWordingVariants', () => {
  it('leaves a self-only "this character\'s ATK" boost self-only', () => {
    const text = "Boosts this character's ATK by 2x";
    expect(normalizeCaptainBoostWordingVariants(text)).toBe(text);
  });

  it('leaves damage dealt from a character\'s ATK alone (#841 has no boost tier)', () => {
    const text =
      "Recovers 3x character's RCV in HP at the end of each turn, deals 3x character's ATK in [PSY] damage to all enemies at the end of each turn";
    expect(normalizeCaptainBoostWordingVariants(text)).toBe(text);
    expect(tiersOf(text)).toEqual([]);
  });

  it('leaves the start-of-chain HP rider shape to the reader that already handles it (#2248)', () => {
    const text =
      'Boosts ATK of Slasher and Powerhouse characters by 2.5x at the start of the chain and their HP by 1.25x, by 2.85x after scoring 3 PERFECTs in a row.';
    expect(normalizeCaptainBoostWordingVariants(text)).toBe(text);
  });

  it('leaves "ATK by Nx and HP by Mx" alone when it is for this character only', () => {
    const text = "Boosts this character's ATK by 2x and HP by 1.5x";
    expect(normalizeCaptainBoostWordingVariants(text)).toBe(text);
  });

  it('reads the same form written "character’s ATK", with a curly apostrophe', () => {
    const text = 'Boosts Slasher character’s ATK by 2x and HP by 1.2x, boosts their ATK by 3x when they have [TND] orbs';
    expect(summary(text).map(({ atk, hp, classes }) => ({ atk, hp, classes }))).toEqual([
      { atk: 2, hp: 1.2, classes: ['Slasher'] },
      { atk: 3, hp: 1.2, classes: ['Slasher'] },
    ]);
  });

  it('leaves a text alone when another stat comes before the possessive ATK', () => {
    const text = "Boosts RCV of Slasher characters and Fighter characters' ATK by 2x and HP by 1.2x";
    expect(normalizeCaptainBoostWordingVariants(text)).toBe(text);
  });

  it('is idempotent', () => {
    for (const text of [
      LAW_2001,
      ZORO_2096,
      ZORO_2097,
      SUKIYAKI_4044,
      VEGAPUNK_4261,
      NAMI_1366,
      BONNEY_4139,
      HAWKINS_4116,
    ]) {
      const once = normalizeCaptainBoostWordingVariants(text);
      expect(normalizeCaptainBoostWordingVariants(once)).toBe(once);
    }
  });
});

/*
 * 1amndjnrqtv. The dataset's `captain_*_boost` columns, a Local edit and the Auto Team Builder read
 * the same wording rule as the tiers. Before it #4044 and #4244 read ATK 0, #2097 read its PERFECT
 * alternatives as HP 3.3, and #4493 missed its HP 1.5x.
 */
function boostsOf(text: string) {
  const boosts = resolveCaptainBoosts(
    { captainAbilityVariants: [{ key: 'captain', text }] },
    normalizeHtmlToText,
  );
  return { hp: boosts.captainHpBoost, atk: boosts.captainAtkBoost };
}

describe('captain boost columns read the wording variants of a Captain boost', () => {
  it('reads an ATK boost written without "by" (#4044, #4244)', () => {
    expect(boostsOf(SUKIYAKI_4044)).toEqual({ hp: 0, atk: 3.25 });
    expect(boostsOf(TASHIGI_4244)).toEqual({ hp: 1.2, atk: 4 });
  });

  it('gives the PERFECT alternatives to ATK, not to the HP rider before them (#2097)', () => {
    expect(boostsOf(ZORO_2097)).toEqual({ hp: 1.2, atk: 3.3 });
  });

  it('reads an HP boost written without "by" (#4493)', () => {
    expect(boostsOf(EMET_4493)).toEqual({ hp: 1.5, atk: 5.5 });
  });

  it('reads "by approximately Nx" as "by Nx" (#4139), and a reduction stays out (#2421)', () => {
    expect(boostsOf(BONNEY_4139)).toEqual({ hp: 0, atk: 4.75 });
    expect(boostsOf(CAPTAIN_2421)).toEqual({ hp: 0, atk: 2.75 });
  });

  it('keeps a boost that needs [TND] or [WANO] orbs out of the columns (#4116)', () => {
    expect(boostsOf(HAWKINS_4116)).toEqual({ hp: 1.25, atk: 3.75 });
  });

  it('reads the possessive wording the same as before (#2001, #2096)', () => {
    expect(boostsOf(LAW_2001)).toEqual({ hp: 0, atk: 4 });
    expect(boostsOf(ZORO_2096)).toEqual({ hp: 0, atk: 2.75 });
  });

  it('keeps a self-only boost out of the columns', () => {
    expect(boostsOf('Boosts ATK of this character by 2x')).toEqual({ hp: 0, atk: 0 });
  });

  // 1amndjntg8d. The owner written before the stat is self-only too. No shipped Captain uses
  // "this character's ATK" today; #1229 is the shipped "own ATK" text.
  it('keeps a "this character\'s ATK" boost out of the columns', () => {
    expect(boostsOf("Boosts this character's ATK by 2x")).toEqual({ hp: 0, atk: 0 });
    expect(boostsOf("Boosts this character's ATK and HP by 2x")).toEqual({ hp: 0, atk: 0 });
    expect(boostsOf("Boosts ATK of Slasher characters by 2x and this character's ATK by 4x")).toEqual({
      hp: 0,
      atk: 2,
    });
  });

  it('keeps an "own ATK" boost out of the columns (#1229)', () => {
    expect(boostsOf('Boosts ATK of Powerhouse characters by 2x and own ATK by 2x.')).toEqual({ hp: 0, atk: 2 });
    expect(boostsOf('Boosts ATK of Powerhouse characters by 2x and own ATK by 4x.')).toEqual({ hp: 0, atk: 2 });
  });
});
