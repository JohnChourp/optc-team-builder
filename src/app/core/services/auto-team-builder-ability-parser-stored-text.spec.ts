import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

// Per-topic regression for the parser cleaning stored text a second time (1amndjnrnem). The
// importer stores ability text already normalised, so an upstream "&lt;...&gt;" is stored as
// "<...>"; the parser's own pass then read it as a tag and dropped the clause. These cases go
// through the importer's normalizeCharacterDetail and then enrichCharactersWithBuilderAbilities,
// the path a real import takes.
type BuilderAbility = { key: string; minTurns: number | null };
type Character = { id: number; detail: { builderAbilities?: BuilderAbility[] } };

let normalizeCharacterDetail: (detail: Record<string, unknown>, characterId: number) => object;
let enrichCharactersWithBuilderAbilities: (
  characters: Character[],
  options: { logger: () => void },
) => Promise<unknown>;

beforeAll(async () => {
  ({ normalizeCharacterDetail } = await import(
    pathToFileURL(resolve(process.cwd(), 'scripts/import-optc-data.mjs')).href
  ));
  ({ enrichCharactersWithBuilderAbilities } = await import(
    pathToFileURL(resolve(process.cwd(), 'scripts/auto-team-builder-ability-parser.mjs')).href
  ));
});

async function importedAbilities(upstreamDetail: Record<string, unknown>) {
  const character: Character = { id: 1, detail: normalizeCharacterDetail(upstreamDetail, 1) };
  await enrichCharactersWithBuilderAbilities([character], { logger: () => undefined });

  return character.detail.builderAbilities ?? [];
}

describe('stored ability text is read once', () => {
  it('keeps a special clause written upstream as "&lt;...&gt;"', async () => {
    const special =
      "Deals 200x character's ATK in Typeless Fixed True damage to enemies, &lt;reduces " +
      "enemies' Threshold Damage Reduction duration by 7 turns&gt; and becomes Zoro & Sanji " +
      'for 3 turns.';
    const keys = (await importedAbilities({ special })).map((ability) => ability.key);

    expect(keys).toContain('remove_threshold_damage_reduction');
  });

  it('counts the turns inside a sailor "&lt;...&gt;" clause', async () => {
    const sailor = {
      base:
        'Reduces Special Cooldown of this character by 2 turns at start of quest ' +
        '&lt;or by 4 turns with 3+ Fighter characters&gt;.',
    };
    const turns = (await importedAbilities({ sailor }))
      .filter((ability) => ability.key === 'crewmate_special_charge_start_of_quest')
      .map((ability) => ability.minTurns);

    expect(turns).toEqual([4]);
  });

  it('keeps a captain clause written upstream as "&lt;...&gt;"', async () => {
    // The captain path also runs splitCaptainConditionalAbilityText first.
    const captain =
      'Boosts ATK of all characters by 2.5x &lt;and increase the rate of [PSY] orbs&gt;.';
    const keys = (await importedAbilities({ captain })).map((ability) => ability.key);

    expect(keys).toContain('change_slot_chance');
  });
});
