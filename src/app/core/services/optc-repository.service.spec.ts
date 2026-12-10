import '@angular/compiler';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { normalizeCharacterSearchText } from '../grammar/character-search-text';
import { type DatasetManifest, type LocalCharacterOverride } from '../models/optc.models';
import {
  CHARACTER_CLASS_LIKE_CLAUSE,
  CHARACTER_FORM_CLASS_LIKE_CLAUSE,
  CHARACTER_TYPE_LIKE_CLAUSE,
  evaluateSqlLikePattern,
} from './character-facet-filter.utils';
import { compareCharacterNamesNoCase } from './character-name-order.utils';

import {
  CHARACTER_SEARCH_LITERAL_LIKE_CLAUSE,
  CHARACTER_SEARCH_TEXT_LIKE_CLAUSE,
  OptcRepositoryService,
} from './optc-repository.service';

interface TestSqlRow {
  [key: string]: string | number | null;
}

interface SeedCharacterDetail {
  characterId: number;
  detail: {
    builderAbilities?: unknown;
  };
}

describe('OptcRepositoryService', () => {
  it('keeps generated dataset character details ready with builder ability arrays', () => {
    const seedDetails = extractCharacterDetailsFromSeed(
      readFileSync(resolve(process.cwd(), 'public/assets/data/optc-seed.sql'), 'utf8'),
    );
    const preview = JSON.parse(
      readFileSync(resolve(process.cwd(), 'public/assets/data/optc-preview.json'), 'utf8'),
    ) as {
      characters?: Array<{
        id?: unknown;
        detail?: {
          builderAbilities?: unknown;
        };
      }>;
    };

    expect(seedDetails.length).toBeGreaterThan(0);
    expect(
      seedDetails
        .filter(({ detail }) => !Array.isArray(detail.builderAbilities))
        .map(({ characterId }) => characterId),
    ).toEqual([]);
    expect(Array.isArray(preview.characters)).toBe(true);
    expect(
      (preview.characters ?? [])
        .filter((character) => !Array.isArray(character.detail?.builderAbilities))
        .map((character) => character.id),
    ).toEqual([]);
  });

  it('keeps a locked favorite candidate even when it sits below the default recent limit', async () => {
    const recentFavoriteRows = Array.from({ length: 1200 }, (_, index) =>
      createCharacterRow({
        id: 5000 - index,
        type: 'DEX',
      }),
    );
    const lockedFavoriteRow = createCharacterRow({
      id: 2700,
      name: 'Kaido - The Strongest Creature Alive',
      type: 'DEX',
    });
    const service = createRepositoryService([...recentFavoriteRows, lockedFavoriteRow]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      allowedCharacterIds: [...recentFavoriteRows.map((row) => Number(row['id'])), 2700],
      lockedCharacterIds: [2700],
    });

    expect(result).toHaveLength(1201);
    expect(result.some((record) => record.id === 2700)).toBe(true);
  });

  it('filters favorites before applying the candidate limit', async () => {
    const nonFavoriteRows = Array.from({ length: 1200 }, (_, index) =>
      createCharacterRow({
        id: 5200 - index,
        type: index % 2 === 0 ? 'DEX' : 'PSY',
      }),
    );
    const favoriteRows = [
      createCharacterRow({ id: 3200, type: 'DEX' }),
      createCharacterRow({
        id: 2700,
        name: 'Kaido - The Strongest Creature Alive',
        type: 'DEX',
      }),
    ];
    const service = createRepositoryService([...nonFavoriteRows, ...favoriteRows]);

    const result = await service.getAutoBuilderCandidates(['DEX', 'STR', 'QCK', 'PSY'], 1200, {
      allowedCharacterIds: [3200, 2700],
      lockedCharacterIds: [2700],
    });

    expect(result.map((record) => record.id)).toEqual([3200, 2700]);
  });

  it('preserves normalized Super Tandem criteria on character details', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 4490,
        detail: {
          superTandemData: {
            requirement:
              'Your crew must consist of any 2 of the following, excluding supports and counting only 1 per unit: Roronoa Zoro, Nami.',
            levels: [
              {
                level: 5,
                effect: 'Boosts Tandem ATK of Free Spirit and Cerebral characters by 3x.',
              },
            ],
            criteria: {
              rawText:
                'Your crew must consist of any 2 of the following, excluding supports and counting only 1 per unit: Roronoa Zoro, Nami.',
              requiresCaptain: false,
              excludesSelf: false,
              rosterBranches: [
                {
                  branchType: 'character_count_any',
                  requiredCount: 2,
                  matchMode: 'unique_options',
                  options: [
                    { label: 'Roronoa Zoro', acceptedKeys: ['roronoa zoro', 'zoro'] },
                    { label: 'Nami', acceptedKeys: ['nami'] },
                  ],
                },
              ],
              hasNonRosterBranches: false,
              parserStatus: 'roster_only',
            },
          },
        },
      }),
    ]);

    const result = await service.getCharacterById(4490);

    expect(result?.detail.superTandemData).toMatchObject({
      requirement:
        'Your crew must consist of any 2 of the following, excluding supports and counting only 1 per unit: Roronoa Zoro, Nami.',
      levels: [
        {
          level: 5,
          effect: 'Boosts Tandem ATK of Free Spirit and Cerebral characters by 3x.',
        },
      ],
      criteria: {
        parserStatus: 'roster_only',
        rosterBranches: [
          {
            branchType: 'character_count_any',
            requiredCount: 2,
          },
        ],
      },
    });
  });

  it('returns the full filtered pool when the candidate limit is null', async () => {
    const rows = Array.from({ length: 1202 }, (_, index) =>
      createCharacterRow({
        id: 6000 - index,
        type: 'DEX',
      }),
    );
    const service = createRepositoryService(rows);

    const result = await service.getAutoBuilderCandidates(['DEX'], null);

    expect(result).toHaveLength(1202);
    expect(result[0]?.id).toBe(6000);
    expect(result.at(-1)?.id).toBe(4799);
  });

  it('prefers thumbnailLocal for list images while keeping exactLocal for detail images', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 900001,
        name: 'Manual Pair',
        type: 'STR',
      }),
    ]);
    const selectAllMock = service['selectAll'] as ReturnType<typeof vi.fn>;
    selectAllMock.mockImplementation((query: string) =>
      Promise.resolve(
        query.includes('FROM ships')
          ? []
          : [
              createCharacterRow({
                id: 900001,
                name: 'Manual Pair',
                type: 'STR',
                assets: {
                  exactLocal: 'assets/exact-character-images/900001.png',
                  thumbnailLocal: 'assets/exact-character-images/900001-thumb.jpg',
                  thumbnailGlobal: null,
                  thumbnailJapan: null,
                },
              }),
            ],
      ),
    );

    const record = await service.getCharacterById(900001);

    expect(record?.imageUrl).toBe('assets/exact-character-images/900001-thumb.jpg');
    expect(record?.detailImageUrl).toBe('assets/exact-character-images/900001.png');
  });

  it('returns the full character catalog in canonical list order', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4101, stars: 5 }),
      createCharacterRow({ id: 4105, stars: 6 }),
      createCharacterRow({ id: 4103, stars: 6 }),
    ]);

    const result = await service.getAllCharacters();

    expect(result.map((record) => record.id)).toEqual([4105, 4103, 4101]);
  });

  it('returns only usable rumble records for the Rumble builder', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 4101,
        detail: {
          rumbleData: null,
        },
      }),
      createCharacterRow({
        id: 4102,
        detail: {
          rumbleData: {
            id: 4102,
          },
        },
      }),
      createCharacterRow({
        id: 4103,
        detail: {
          rumbleData: {
            id: 4103,
            stats: {
              rumbleType: 'ATK',
              def: 140,
              spd: 130,
            },
          },
        },
      }),
      createCharacterRow({
        id: 4104,
        detail: {
          rumbleData: {
            id: 4104,
            basedOn: 4103,
          },
        },
      }),
      createCharacterRow({
        id: 4105,
        detail: {
          rumbleData: {
            id: 4105,
            ability: [
              {
                effects: [
                  {
                    attributes: ['ATK'],
                    effect: 'buff',
                    level: 5,
                    targeting: { targets: ['crew'] },
                  },
                ],
              },
            ],
            stats: {
              rumbleType: 'ATK',
              def: 140,
              spd: 130,
            },
          },
        },
      }),
    ]);

    const result = await service.getRumbleBuilderCandidates();

    expect(result.map((record) => record.id)).toEqual([4105, 4104]);
  });

  it('reuses full detailed catalog consumers until the override revision changes', async () => {
    let overrideRevision = 0;
    const service = createRepositoryService(
      [
        createCharacterRow({
          id: 4104,
          detail: {
            characterTags: ['Boosts Orbs', 'Slasher'],
            rumbleData: { ability: [{ effects: ['buff'] }] },
          },
        }),
        createCharacterRow({
          id: 4105,
          detail: {
            characterTags: [' boosts   orbs '],
            rumbleData: null,
          },
        }),
      ],
      { overrideRevision: () => overrideRevision },
    );
    const selectAllMock = service['selectAll'] as ReturnType<typeof vi.fn>;

    await expect(service.getDetailedCharacterCatalog()).resolves.toHaveLength(2);
    await expect(service.getDetailedCharacterCatalog()).resolves.toHaveLength(2);
    await expect(service.getRumbleBuilderCandidates()).resolves.toEqual([
      expect.objectContaining({ id: 4104 }),
    ]);
    await expect(service.getRumbleBuilderCandidates()).resolves.toEqual([
      expect.objectContaining({ id: 4104 }),
    ]);
    await expect(service.getAvailableCharacterTags()).resolves.toEqual(['boosts orbs', 'Slasher']);
    await expect(service.getAvailableCharacterTags()).resolves.toEqual(['boosts orbs', 'Slasher']);
    // 869f63gv6. The forms of dual and VS units are read once per database, by their own query.
    expect(countCharacterQueries(selectAllMock)).toBe(1);

    overrideRevision = 1;
    await expect(service.getDetailedCharacterCatalog()).resolves.toHaveLength(2);
    expect(countCharacterQueries(selectAllMock)).toBe(2);
  });

  it('memoizes the character tag match index per override revision', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4104, detail: { characterTags: ['Boosts Orbs', 'Slasher'] } }),
      createCharacterRow({ id: 4105, detail: { characterTags: ['Boosts Orbs'] } }),
    ]);
    const getDetailedCharacterCatalogSpy = vi.spyOn(service, 'getDetailedCharacterCatalog');

    const first = await service.getCharacterTagMatchIndex();
    const second = await service.getCharacterTagMatchIndex();

    expect(second).toBe(first);
    expect(getDetailedCharacterCatalogSpy).toHaveBeenCalledTimes(1);
    expect([...first.get('boosts orbs')!].sort()).toEqual([4104, 4105]);
    expect([...first.get('slasher')!]).toEqual([4104]);
  });

  it('rebuilds the character tag match index after the override revision changes', async () => {
    let overrideRevision = 0;
    const service = createRepositoryService(
      [createCharacterRow({ id: 4104, detail: { characterTags: ['Boosts Orbs'] } })],
      { overrideRevision: () => overrideRevision },
    );
    const getDetailedCharacterCatalogSpy = vi.spyOn(service, 'getDetailedCharacterCatalog');

    const first = await service.getCharacterTagMatchIndex();
    expect(getDetailedCharacterCatalogSpy).toHaveBeenCalledTimes(1);

    overrideRevision = 1;
    const second = await service.getCharacterTagMatchIndex();

    expect(second).not.toBe(first);
    expect(getDetailedCharacterCatalogSpy).toHaveBeenCalledTimes(2);
    expect([...second.get('boosts orbs')!]).toEqual([4104]);
  });

  it('clears the character tag match index memo when the detailed catalog load rejects', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4104, detail: { characterTags: ['Boosts Orbs'] } }),
    ]);
    const getDetailedCharacterCatalogSpy = vi
      .spyOn(service, 'getDetailedCharacterCatalog')
      .mockRejectedValueOnce(new Error('catalog unavailable'));

    await expect(service.getCharacterTagMatchIndex()).rejects.toThrow('catalog unavailable');
    expect(service['characterTagMatchIndexPromise']).toBeUndefined();

    const retried = await service.getCharacterTagMatchIndex();

    expect(getDetailedCharacterCatalogSpy).toHaveBeenCalledTimes(2);
    expect([...retried.get('boosts orbs')!]).toEqual([4104]);
  });

  it('lower-cases and collapses character tag index keys while the catalog keeps its casing', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4104, detail: { characterTags: ['  Boosts   Orbs ', 'Slasher'] } }),
      createCharacterRow({ id: 4105, detail: { characterTags: ['boosts orbs', '   '] } }),
    ]);

    const index = await service.getCharacterTagMatchIndex();

    expect([...index.keys()].sort()).toEqual(['boosts orbs', 'slasher']);
    expect([...index.get('boosts orbs')!].sort()).toEqual([4104, 4105]);
    expect(index.has('')).toBe(false);
    // The catalog sweep visits 4105 first, so the raw catalog casing it carries wins.
    await expect(service.getAvailableCharacterTags()).resolves.toEqual(['boosts orbs', 'Slasher']);
  });

  it('matches linked variants by shared canonical id in detailed character search', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 4529,
        name: 'Clashing Blades Roronoa Zoro',
        type: 'DEX',
        primaryClass: 'Free Spirit',
        secondaryClass: 'Slasher',
        classes: ['Free Spirit', 'Slasher'],
        searchText: 'clashing blades roronoa zoro dex free spirit slasher 4529',
      }),
      createCharacterRow({
        id: 900005,
        name: 'Clashing Blades St. Ethanbaron V. Nusjuro',
        type: 'STR',
        primaryClass: 'Cerebral',
        secondaryClass: 'Slasher',
        classes: ['Cerebral', 'Slasher'],
        searchText:
          'clashing blades st. ethanbaron v. nusjuro str cerebral slasher 900005 4529 st ethanbaron v nusjuro',
      }),
    ]);

    const result = await service.searchDetailedCharacters({
      searchTerm: '4529',
      selectedTypes: [],
      selectedClasses: [],
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([900005, 4529]);
  });

  it('filters detailed character search results by cost range', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4111, cost: 65 }),
      createCharacterRow({ id: 4110, cost: 40 }),
      createCharacterRow({ id: 4109, cost: 10 }),
    ]);

    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      costRange: { min: 20, max: 50 },
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4110]);
  });

  it('applies local override names, types, and classes to detailed search filtering', async () => {
    const service = createRepositoryService([createCharacterRow({ id: 4101, type: 'DEX' })], {
      overrides: [
        createOverride({
          characterId: 4101,
          name: 'Edited Ace',
          type: 'PSY',
          classes: ['Shooter', 'Free Spirit'],
        }),
      ],
    });

    const result = await service.searchDetailedCharacters({
      searchTerm: 'edited',
      selectedTypes: ['PSY'],
      selectedClasses: ['Shooter'],
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4101]);
    expect(result[0]).toMatchObject({
      name: 'Edited Ace',
      type: 'PSY',
      primaryClass: 'Shooter',
      secondaryClass: 'Free Spirit',
    });
  });

  it('filters overridden detailed character records by override cost range', async () => {
    const service = createRepositoryService(
      [
        createCharacterRow({ id: 4103, cost: 70 }),
        createCharacterRow({ id: 4102, cost: 40 }),
        createCharacterRow({ id: 4101, cost: 10 }),
      ],
      {
        overrides: [createOverride({ characterId: 4103, cost: 45 })],
      },
    );

    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      costRange: { min: 20, max: 50 },
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4103, 4102]);
  });

  it('sorts overridden detailed character records by the local override name', async () => {
    const service = createRepositoryService(
      [
        createCharacterRow({ id: 4101, name: 'Dataset Ace', type: 'DEX' }),
        createCharacterRow({ id: 4102, name: 'Dataset Zoro', type: 'DEX' }),
      ],
      {
        overrides: [
          createOverride({ characterId: 4101, name: 'Zoro Local' }),
          createOverride({ characterId: 4102, name: 'Ace Local' }),
        ],
      },
    );

    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'nameAsc',
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4102, 4101]);
  });

  it('uses local override types and classes for auto-builder candidate filtering', async () => {
    const service = createRepositoryService([createCharacterRow({ id: 4101, type: 'DEX' })], {
      overrides: [
        createOverride({
          characterId: 4101,
          type: 'PSY',
          classes: ['Shooter', 'Free Spirit'],
        }),
      ],
    });

    const result = await service.getAutoBuilderCandidates(['PSY'], 1200, {
      selectedClasses: ['Shooter'],
    });

    expect(result.map((record) => record.id)).toEqual([4101]);
  });

  it('prefers local override images over dataset assets for list and detail views', async () => {
    const service = createRepositoryService([createCharacterRow({ id: 4101, type: 'DEX' })], {
      overrides: [
        createOverride({
          characterId: 4101,
          images: {
            thumbnailDataUrl: 'data:image/jpeg;base64,dGh1bWI=',
            detailDataUrl: 'data:image/jpeg;base64,ZGV0YWls',
          },
        }),
      ],
    });

    const [listRecord] = await service.getAllCharacters();
    const detailRecord = await service.getCharacterById(4101);

    expect(listRecord?.imageUrl).toBe('data:image/jpeg;base64,dGh1bWI=');
    expect(detailRecord?.detailImageUrl).toBe('data:image/jpeg;base64,ZGV0YWls');
  });

  /*
   * 1amndjnv1az (6.19). Settings lists what each Local edit changed by comparing it with this read.
   * With the edit applied the row matched itself, and the list said every edit matched the data.
   */
  it('reads characters by id with the local edit applied, or as the dataset ships them', async () => {
    const service = createRepositoryService(
      [createCharacterRow({ id: 4101, name: 'Dataset Luffy', cost: 40 })],
      {
        overrides: [
          createOverride({ characterId: 4101, name: 'My Luffy', cost: 55, maxAtk: 2500 }),
        ],
      },
    );

    const [edited] = await service.getCharactersByIds([4101]);
    const [shipped] = await service.getCharactersByIds([4101], { withOverrides: false });

    expect(edited).toMatchObject({ name: 'My Luffy', cost: 55 });
    expect(edited?.stats?.max?.atk).toBe(2500);
    expect(shipped).toMatchObject({ name: 'Dataset Luffy', cost: 40 });
    expect(shipped?.stats?.max?.atk).not.toBe(2500);
  });

  it('keeps local override fields after a dataset refresh while retaining refreshed dataset assets', async () => {
    const override = createOverride({
      characterId: 4101,
      name: 'Local Ace',
      type: 'PSY',
      classes: ['Shooter', 'Free Spirit'],
      detail: {
        characterId: 4101,
        captainAbility: 'Local captain text.',
        captainAbilityVariants: [],
        captainNotes: null,
        specialName: 'Local Flame Emperor',
        specialText: 'Local special text.',
        specialNotes: null,
        superSpecialText: null,
        superSpecialCriteriaText: null,
        superSpecialNotes: null,
        superSpecialCriteria: null,
        partyConflictKeys: [],
        characterTags: ['local-override'],
        builderAbilities: [],
        sailorAbilities: [],
        sailorNotes: null,
        potentialAbilities: [],
        supportData: [],
        swapData: null,
        vsSpecial: null,
        superType: null,
        superTandemData: null,
        finalTapData: null,
        rushSugoSpecialData: null,
        superClass: null,
        rumbleData: null,
      },
      images: {
        thumbnailDataUrl: 'data:image/jpeg;base64,bG9jYWwtdGh1bWI=',
        detailDataUrl: 'data:image/jpeg;base64,bG9jYWwtZGV0YWls',
      },
    });

    const beforeImportService = createRepositoryService(
      [
        createCharacterRow({
          id: 4101,
          name: 'Imported Ace v1',
          type: 'DEX',
          primaryClass: 'Fighter',
          secondaryClass: 'Slasher',
          classes: ['Fighter', 'Slasher'],
          assets: {
            exactLocal: 'assets/exact-character-images/4101-v1.png',
            thumbnailLocal: null,
            thumbnailGlobal: 'assets/offline-packs/thumbnails-glo/4101-v1.png',
            thumbnailJapan: null,
          },
        }),
      ],
      { overrides: [override] },
    );
    const afterImportService = createRepositoryService(
      [
        createCharacterRow({
          id: 4101,
          name: 'Imported Ace v2',
          type: 'STR',
          primaryClass: 'Driven',
          secondaryClass: 'Powerhouse',
          classes: ['Driven', 'Powerhouse'],
          assets: {
            exactLocal: 'assets/exact-character-images/4101-v2.png',
            thumbnailLocal: null,
            thumbnailGlobal: 'assets/offline-packs/thumbnails-glo/4101-v2.png',
            thumbnailJapan: 'assets/offline-packs/thumbnails-jap/4101-v2.png',
          },
        }),
      ],
      { overrides: [override] },
    );

    const beforeImportRecord = await beforeImportService.getCharacterById(4101);
    const afterImportRecord = await afterImportService.getCharacterById(4101);

    expect(beforeImportRecord).toMatchObject({
      name: 'Local Ace',
      type: 'PSY',
      primaryClass: 'Shooter',
      secondaryClass: 'Free Spirit',
      imageUrl: 'data:image/jpeg;base64,bG9jYWwtdGh1bWI=',
      detailImageUrl: 'data:image/jpeg;base64,bG9jYWwtZGV0YWls',
      detail: {
        specialName: 'Local Flame Emperor',
        specialText: 'Local special text.',
        characterTags: ['local-override'],
      },
      assets: {
        exactLocal: 'assets/exact-character-images/4101-v1.png',
        thumbnailGlobal: 'assets/offline-packs/thumbnails-glo/4101-v1.png',
      },
    });
    expect(afterImportRecord).toMatchObject({
      name: 'Local Ace',
      type: 'PSY',
      primaryClass: 'Shooter',
      secondaryClass: 'Free Spirit',
      imageUrl: 'data:image/jpeg;base64,bG9jYWwtdGh1bWI=',
      detailImageUrl: 'data:image/jpeg;base64,bG9jYWwtZGV0YWls',
      detail: {
        captainAbility: 'Local captain text.',
        specialName: 'Local Flame Emperor',
        specialText: 'Local special text.',
        characterTags: ['local-override'],
      },
      assets: {
        exactLocal: 'assets/exact-character-images/4101-v2.png',
        thumbnailGlobal: 'assets/offline-packs/thumbnails-glo/4101-v2.png',
        thumbnailJapan: 'assets/offline-packs/thumbnails-jap/4101-v2.png',
      },
    });
  });

  it('applies app-local overrides on top of manual/custom dataset records', async () => {
    const service = createRepositoryService(
      [
        createCharacterRow({
          id: 900000,
          name: 'Manual Ace',
          type: 'DEX',
          primaryClass: 'Fighter',
          secondaryClass: 'Free Spirit',
          classes: ['Fighter', 'Free Spirit'],
          assets: {
            exactLocal: 'assets/exact-character-images/900000.png',
            thumbnailLocal: 'assets/exact-character-images/900000-thumb.png',
            thumbnailGlobal: null,
            thumbnailJapan: null,
          },
        }),
      ],
      {
        overrides: [
          createOverride({
            characterId: 900000,
            name: 'Manual Ace Local Edit',
            type: 'PSY',
            classes: ['Shooter', 'Free Spirit'],
            detail: {
              characterId: 900000,
              captainAbility: null,
              captainAbilityVariants: [],
              captainNotes: null,
              specialName: 'Locally Edited Manual Special',
              specialText: 'Local manual override text.',
              specialNotes: null,
              superSpecialText: null,
              superSpecialCriteriaText: null,
              superSpecialNotes: null,
              superSpecialCriteria: null,
              partyConflictKeys: [],
              characterTags: ['manual-local-override'],
              builderAbilities: [],
              sailorAbilities: [],
              sailorNotes: null,
              potentialAbilities: [],
              supportData: [],
              swapData: null,
              vsSpecial: null,
              superType: null,
              superTandemData: null,
              finalTapData: null,
              rushSugoSpecialData: null,
              superClass: null,
              rumbleData: null,
            },
            images: {
              thumbnailDataUrl: 'data:image/jpeg;base64,bWFudWFsLXRodW1i',
              detailDataUrl: 'data:image/jpeg;base64,bWFudWFsLWRldGFpbA==',
            },
          }),
        ],
      },
    );

    const record = await service.getCharacterById(900000);

    expect(record).toMatchObject({
      id: 900000,
      name: 'Manual Ace Local Edit',
      type: 'PSY',
      primaryClass: 'Shooter',
      secondaryClass: 'Free Spirit',
      imageUrl: 'data:image/jpeg;base64,bWFudWFsLXRodW1i',
      detailImageUrl: 'data:image/jpeg;base64,bWFudWFsLWRldGFpbA==',
      detail: {
        specialName: 'Locally Edited Manual Special',
        specialText: 'Local manual override text.',
        characterTags: ['manual-local-override'],
      },
      assets: {
        exactLocal: 'assets/exact-character-images/900000.png',
        thumbnailLocal: 'assets/exact-character-images/900000-thumb.png',
      },
    });
  });

  it('only keeps locked candidates beyond the main limit when a finite limit is applied', async () => {
    const rows = Array.from({ length: 1202 }, (_, index) =>
      createCharacterRow({
        id: 7000 - index,
        type: 'DEX',
      }),
    );
    const lockedCandidateId = 5799;
    const service = createRepositoryService(rows);

    const limitedResult = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      lockedCharacterIds: [lockedCandidateId],
    });
    const unlimitedResult = await service.getAutoBuilderCandidates(['DEX'], null, {
      lockedCharacterIds: [lockedCandidateId],
    });

    expect(limitedResult).toHaveLength(1201);
    expect(limitedResult.some((record) => record.id === lockedCandidateId)).toBe(true);
    expect(unlimitedResult).toHaveLength(1202);
  });

  it('uses token-based type matching so dual-type rows can match a single selected type', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 4100,
        type: 'DEX,INT',
      }),
    ]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200);
    expect(result[0]?.type).toBe('DEX,INT');
  });

  it('adds any-match selected class filtering to auto-builder candidate queries', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4102, type: 'DEX', primaryClass: 'Fighter' }),
      createCharacterRow({ id: 4101, type: 'DEX', primaryClass: 'Slasher' }),
    ]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      selectedClasses: ['Fighter', 'Slasher'],
    });

    expect(result.map((record) => record.id)).toEqual([4102, 4101]);
  });

  it('keeps locked candidates even when class and favorite filters would otherwise exclude them', async () => {
    const service = createRepositoryService([]);
    const selectAllMock = service['selectAll'] as ReturnType<typeof vi.fn>;
    const favoriteMatchRow = createCharacterRow({ id: 4101, type: 'DEX', primaryClass: 'Fighter' });
    const lockedOffClassRow = createCharacterRow({
      id: 4102,
      type: 'DEX',
      primaryClass: 'Shooter',
    });

    selectAllMock.mockResolvedValueOnce([favoriteMatchRow, lockedOffClassRow]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      selectedClasses: ['Fighter'],
      allowedCharacterIds: [4101],
      lockedCharacterIds: [4102],
    });

    expect(result.map((record) => record.id)).toEqual([4102, 4101]);
  });

  it('applies cost range filters to auto candidates while keeping locked candidates available', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4111, type: 'DEX', cost: 65 }),
      createCharacterRow({ id: 4110, type: 'DEX', cost: 40 }),
      createCharacterRow({ id: 4109, type: 'DEX', cost: 10 }),
    ]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      lockedCharacterIds: [4111],
      costRange: { min: 20, max: 50 },
    });

    expect(result.map((record) => record.id)).toEqual([4111, 4110]);
  });

  it('lets exclusions override favorite and locked candidate inclusion', async () => {
    const service = createRepositoryService([]);
    const selectAllMock = service['selectAll'] as ReturnType<typeof vi.fn>;
    const favoriteMatchRow = createCharacterRow({ id: 4101, type: 'DEX', primaryClass: 'Fighter' });
    const lockedOffClassRow = createCharacterRow({
      id: 4102,
      type: 'DEX',
      primaryClass: 'Shooter',
    });

    selectAllMock.mockResolvedValueOnce([favoriteMatchRow, lockedOffClassRow]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      selectedClasses: ['Fighter'],
      allowedCharacterIds: [4101],
      lockedCharacterIds: [4102],
      excludedCharacterIds: [4101, 4102],
    });

    expect(result).toEqual([]);
  });

  it('filters excluded character ids out of the candidate pool before the final limit', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4102, type: 'DEX' }),
      createCharacterRow({ id: 4101, type: 'DEX' }),
    ]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200, {
      excludedCharacterIds: [4102],
    });

    expect(result.map((record) => record.id)).toEqual([4101]);
  });

  it('uses the default catalog sort for detailed character search when no explicit sort mode is provided', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4102, type: 'DEX', stars: 5 }),
      createCharacterRow({ id: 4101, type: 'DEX', stars: 6 }),
    ]);

    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4102, 4101]);
  });

  it('uses oldest-first ID order for default detailed character search when requested', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4102, type: 'DEX', stars: 5 }),
      createCharacterRow({ id: 4101, type: 'DEX', stars: 6 }),
    ]);

    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'catalog',
      idOrder: 'oldest',
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4101, 4102]);
  });

  it('uses newest-first sort for detailed character search when the picker requests it', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4101, type: 'DEX' }),
      createCharacterRow({ id: 4102, type: 'DEX' }),
    ]);

    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'newest',
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4102, 4101]);
  });

  it('uses newest-first sort when the picker requests power-first ordering', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 4101, type: 'DEX', cost: 55 }),
      createCharacterRow({ id: 4104, type: 'DEX', cost: 99 }),
      createCharacterRow({ id: 4102, type: 'DEX', cost: 65 }),
      createCharacterRow({ id: 4103, type: 'DEX', cost: 60 }),
    ]);
    const result = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'powerFirst',
      limit: 10,
      offset: 0,
    });

    expect(result.map((record) => record.id)).toEqual([4104, 4103, 4102, 4101]);
  });

  it('sorts detailed character search by captain boost metrics', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 4101,
        captainHpBoost: 1.5,
        captainAtkBoost: 5,
        captainAverageBoost: 3.25,
      }),
      createCharacterRow({
        id: 4103,
        captainHpBoost: 1.2,
        captainAtkBoost: 6,
        captainAverageBoost: 3.6,
      }),
      createCharacterRow({
        id: 4102,
        captainHpBoost: 1.8,
        captainAtkBoost: 4,
        captainAverageBoost: 2.9,
      }),
      createCharacterRow({
        id: 4104,
        captainHpBoost: 1.8,
        captainAtkBoost: 4,
        captainAverageBoost: 2.9,
      }),
    ]);
    const baseQuery = {
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      limit: 10,
      offset: 0,
    };

    expect(
      (await service.searchDetailedCharacters({ ...baseQuery, sortMode: 'captainHpBoost' })).map(
        (record) => record.id,
      ),
    ).toEqual([4104, 4102, 4101, 4103]);
    expect(
      (
        await service.searchDetailedCharacters({
          ...baseQuery,
          sortMode: 'captainHpBoost',
          idOrder: 'oldest',
        })
      ).map((record) => record.id),
    ).toEqual([4102, 4104, 4101, 4103]);
    expect(
      (await service.searchDetailedCharacters({ ...baseQuery, sortMode: 'captainAtkBoost' })).map(
        (record) => record.id,
      ),
    ).toEqual([4103, 4101, 4104, 4102]);
    expect(
      (
        await service.searchDetailedCharacters({
          ...baseQuery,
          sortMode: 'captainAverageBoost',
        })
      ).map((record) => record.id),
    ).toEqual([4103, 4101, 4104, 4102]);
  });

  it('sorts detailed character search by name and id before applying pagination', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 300, name: 'Zoro', type: 'DEX' }),
      createCharacterRow({ id: 100, name: 'Luffy', type: 'DEX' }),
      createCharacterRow({ id: 200, name: 'Ace', type: 'DEX' }),
      createCharacterRow({ id: 400, name: 'Brook', type: 'DEX' }),
    ]);

    const nameAscPage = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'nameAsc',
      limit: 2,
      offset: 1,
    });
    const nameDesc = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'nameDesc',
      limit: 10,
      offset: 0,
    });
    const idAsc = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'idAsc',
      limit: 10,
      offset: 0,
    });
    const idDesc = await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'idDesc',
      limit: 10,
      offset: 0,
    });

    expect(nameAscPage.map((record) => record.id)).toEqual([400, 100]);
    expect(nameDesc.map((record) => record.id)).toEqual([300, 100, 400, 200]);
    expect(idAsc.map((record) => record.id)).toEqual([100, 200, 300, 400]);
    expect(idDesc.map((record) => record.id)).toEqual([400, 300, 200, 100]);
  });

  it('uses selected ID order as the name sort tie-breaker', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 300, name: 'Luffy', type: 'DEX' }),
      createCharacterRow({ id: 100, name: 'Luffy', type: 'DEX' }),
      createCharacterRow({ id: 200, name: 'Ace', type: 'DEX' }),
    ]);
    const baseQuery = {
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: [],
      sortMode: 'nameAsc' as const,
      limit: 10,
      offset: 0,
    };

    expect((await service.searchDetailedCharacters(baseQuery)).map((record) => record.id)).toEqual([
      200, 300, 100,
    ]);
    expect(
      (
        await service.searchDetailedCharacters({
          ...baseQuery,
          idOrder: 'oldest',
        })
      ).map((record) => record.id),
    ).toEqual([200, 100, 300]);
  });

  it('queries detailed search directly without materializing the full catalog when no overrides exist', async () => {
    const service = createRepositoryService([createCharacterRow({ id: 4101, type: 'DEX' })]);
    const getDetailedCharacterCatalogSpy = vi
      .spyOn(service, 'getDetailedCharacterCatalog')
      .mockRejectedValue(
        new Error('searchDetailedCharacters should not materialize the full catalog'),
      );

    await expect(
      service.searchDetailedCharacters({
        searchTerm: '',
        selectedTypes: [],
        selectedClasses: [],
        sortMode: 'powerFirst',
        limit: 10,
        offset: 0,
      }),
    ).resolves.toEqual([expect.objectContaining({ id: 4101 })]);
    expect(getDetailedCharacterCatalogSpy).not.toHaveBeenCalled();
  });

  it('orders auto-builder candidates by newest character id regardless of cost', async () => {
    const service = createRepositoryService([
      createCharacterRow({ id: 5101, type: 'DEX', cost: 55 }),
      createCharacterRow({ id: 5104, type: 'DEX', cost: 99 }),
      createCharacterRow({ id: 5102, type: 'DEX', cost: 65 }),
      createCharacterRow({ id: 5105, type: 'DEX', cost: 65 }),
      createCharacterRow({ id: 5106, type: 'DEX', cost: 70 }),
      createCharacterRow({ id: 5103, type: 'DEX', cost: 60 }),
    ]);

    const result = await service.getAutoBuilderCandidates(['DEX'], 1200);

    expect(result.map((record) => record.id)).toEqual([5106, 5105, 5104, 5103, 5102, 5101]);
  });

  it('queries auto-builder candidates directly without materializing the full catalog when no overrides exist', async () => {
    const service = createRepositoryService([createCharacterRow({ id: 5101, type: 'DEX' })]);
    const getDetailedCharacterCatalogSpy = vi
      .spyOn(service, 'getDetailedCharacterCatalog')
      .mockRejectedValue(
        new Error('getAutoBuilderCandidates should not materialize the full catalog'),
      );

    await expect(service.getAutoBuilderCandidates(['DEX'], 1200)).resolves.toEqual([
      expect.objectContaining({ id: 5101 }),
    ]);
    expect(getDetailedCharacterCatalogSpy).not.toHaveBeenCalled();
  });

  it('returns precomputed builder abilities from detail_json for auto-builder candidates', async () => {
    const service = createRepositoryService([
      createCharacterRow({
        id: 5101,
        type: 'DEX',
        detail: {
          builderAbilities: [
            {
              key: 'remove_bind',
              label: 'Remove Bind',
              minTurns: 5,
              isCompleteRemoval: false,
              slotTokens: [],
              source: 'specialText',
              coverageMode: 'explicit',
            },
          ],
        },
      }),
    ]);

    const [candidate] = await service.getAutoBuilderCandidates(['DEX'], 1200);

    expect(candidate?.detail.builderAbilities).toEqual([
      expect.objectContaining({
        key: 'remove_bind',
        minTurns: 5,
        source: 'specialText',
      }),
    ]);
  });

  it('resolves ship thumbnail urls when the ship offline pack is installed', async () => {
    const service = createRepositoryService([], {
      manifest: createManifest({
        packs: [
          createPack({
            key: 'shipThumbnails',
            id: 'ship-thumbnails',
            installed: true,
          }),
        ],
      }),
      shipRows: [
        createShipRow({
          id: 9001,
          name: 'Going Merry',
          thumb: 'ship_0001_t2.png',
        }),
      ],
    });

    const result = await service.getShips();

    expect(result).toEqual([
      {
        id: 9001,
        name: 'Going Merry',
        thumb: 'ship_0001_t2.png',
        thumbUrl: 'assets/offline-packs/ship-thumbnails/ship_0001_t2.png',
        description: 'Boosts ATK by 1.5x.',
      },
    ]);
  });

  it('keeps ship thumbnail urls null when the ship offline pack is missing', async () => {
    const service = createRepositoryService([], {
      shipRows: [
        createShipRow({
          id: 9001,
          name: 'Going Merry',
          thumb: 'ship_0001_t2.png',
        }),
      ],
    });

    const result = await service.getShips();

    expect(result).toEqual([
      {
        id: 9001,
        name: 'Going Merry',
        thumb: 'ship_0001_t2.png',
        thumbUrl: null,
        description: 'Boosts ATK by 1.5x.',
      },
    ]);
  });
});

describe('OptcRepositoryService character facet filtering', () => {
  const FACET_ROWS = [
    createCharacterRow({
      id: 8001,
      type: 'STR,QCK',
      primaryClass: 'Fighter',
      secondaryClass: 'Slasher',
      classes: ['Fighter', 'Slasher'],
    }),
    // Same pair, the OTHER stored order — the dataset ships both.
    createCharacterRow({
      id: 8002,
      type: 'QCK,STR',
      primaryClass: 'Slasher',
      secondaryClass: 'Fighter',
      classes: ['Slasher', 'Fighter'],
    }),
    createCharacterRow({
      id: 8003,
      type: 'QCK',
      primaryClass: 'Free Spirit',
      secondaryClass: null,
      // Mixed case on purpose: SQLite LIKE folds ASCII case, so JS must too.
      classes: ['free spirit'],
    }),
    createCharacterRow({
      id: 8004,
      type: 'INT,PSY',
      primaryClass: 'Cerebral',
      secondaryClass: 'Shooter',
      classes: ['Cerebral', 'Shooter'],
    }),
  ];

  const FACET_CASES: Array<{
    selectedTypes: string[];
    selectedTypesMatchMode: 'all' | 'any';
    selectedClasses: string[];
    selectedClassesMatchMode: 'all' | 'any';
  }> = [
    { selectedTypes: [], selectedTypesMatchMode: 'any', selectedClasses: [], selectedClassesMatchMode: 'any' },
    { selectedTypes: ['QCK'], selectedTypesMatchMode: 'any', selectedClasses: [], selectedClassesMatchMode: 'any' },
    { selectedTypes: ['STR', 'QCK'], selectedTypesMatchMode: 'all', selectedClasses: [], selectedClassesMatchMode: 'any' },
    { selectedTypes: ['STR', 'INT'], selectedTypesMatchMode: 'all', selectedClasses: [], selectedClassesMatchMode: 'any' },
    { selectedTypes: ['STR', 'INT'], selectedTypesMatchMode: 'any', selectedClasses: [], selectedClassesMatchMode: 'any' },
    { selectedTypes: [], selectedTypesMatchMode: 'any', selectedClasses: ['Free Spirit'], selectedClassesMatchMode: 'any' },
    { selectedTypes: [], selectedTypesMatchMode: 'any', selectedClasses: ['Fighter', 'Slasher'], selectedClassesMatchMode: 'all' },
    { selectedTypes: [], selectedTypesMatchMode: 'any', selectedClasses: ['Fighter', 'Cerebral'], selectedClassesMatchMode: 'all' },
    { selectedTypes: ['QCK'], selectedTypesMatchMode: 'any', selectedClasses: ['Fighter'], selectedClassesMatchMode: 'any' },
  ];

  it('returns identical ids from the SQL and in-memory branches for every type and class selection', async () => {
    // A single no-op override flips searchDetailedCharacters onto the in-memory
    // branch without changing any facet-relevant field.
    const inMemoryService = createRepositoryService(FACET_ROWS, {
      overrides: [
        createOverride({
          characterId: 8004,
          name: 'Unit 8004',
          type: 'INT,PSY',
          classes: ['Cerebral', 'Shooter'],
        }),
      ],
    });
    const sqlService = createRepositoryService(FACET_ROWS);

    for (const facets of FACET_CASES) {
      const query = { searchTerm: '', ...facets, limit: 50, offset: 0 };
      const sqlIds = (await sqlService.searchDetailedCharacters(query)).map((record) => record.id);
      const inMemoryIds = (await inMemoryService.searchDetailedCharacters(query)).map(
        (record) => record.id,
      );

      expect({ facets, ids: inMemoryIds }).toEqual({ facets, ids: sqlIds });
    }
  });

  it('keeps AND semantics for a two-value all-mode selection', async () => {
    // Regression for the fake-driver trap: if the driver stops detecting the
    // AND joiner, this returns the OR set (8001, 8002, 8003) and stays green.
    const service = createRepositoryService(FACET_ROWS);

    expect(
      (
        await service.searchDetailedCharacters({
          searchTerm: '',
          selectedTypes: ['STR', 'QCK'],
          selectedTypesMatchMode: 'all',
          selectedClasses: [],
          limit: 50,
          offset: 0,
        })
      ).map((record) => record.id),
    ).toEqual([8002, 8001]);
    expect(
      (
        await service.searchDetailedCharacters({
          searchTerm: '',
          selectedTypes: [],
          selectedClasses: ['Fighter', 'Cerebral'],
          selectedClassesMatchMode: 'all',
          limit: 50,
          offset: 0,
        })
      ).map((record) => record.id),
    ).toEqual([]);
  });

  it('escapes wildcard characters in selected class names', async () => {
    const service = createRepositoryService(FACET_ROWS);
    const selectAllMock = service['selectAll'] as ReturnType<typeof vi.fn>;

    await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: [],
      selectedClasses: ['Fig%ter'],
      selectedClassesMatchMode: 'any',
      limit: 50,
      offset: 0,
    });

    const [emittedQuery, emittedParams] = lastCharacterQueryCall(selectAllMock);

    expect(emittedQuery).toContain(CHARACTER_CLASS_LIKE_CLAUSE);
    expect(emittedParams[0]).toBe('%"Fig\\%ter"%');
  });

  it('emits the exported clause constants so the fake driver and the repository cannot drift', async () => {
    const service = createRepositoryService(FACET_ROWS);
    const selectAllMock = service['selectAll'] as ReturnType<typeof vi.fn>;

    await service.searchDetailedCharacters({
      searchTerm: '',
      selectedTypes: ['STR', 'QCK'],
      selectedTypesMatchMode: 'all',
      selectedClasses: [],
      limit: 50,
      offset: 0,
    });

    const [emittedQuery] = lastCharacterQueryCall(selectAllMock);

    expect(emittedQuery).toContain(
      `${CHARACTER_TYPE_LIKE_CLAUSE} AND ${CHARACTER_TYPE_LIKE_CLAUSE}`,
    );
  });
});


/**
 * 869f63gv6. The one query that reads every form of the dual and VS units. A character query can
 * name `character_forms` too, inside its class clause's EXISTS, so the table name alone is not it.
 */
function isFormsQuery(query: string): boolean {
  return /^\s*SELECT\s+character_id,\s*form_key\b/u.test(query);
}

/** Calls that read characters, leaving out the one query that reads the forms of dual units. */
function countCharacterQueries(selectAllMock: ReturnType<typeof vi.fn>): number {
  return selectAllMock.mock.calls.filter(([query]) => !isFormsQuery(String(query))).length;
}

/** The last character query - the forms are read after it, while its rows are decorated. */
function lastCharacterQueryCall(
  selectAllMock: ReturnType<typeof vi.fn>,
): [string, Array<string | number>] {
  return selectAllMock.mock.calls.filter(([query]) => !isFormsQuery(String(query))).at(-1) as [
    string,
    Array<string | number>,
  ];
}

function createRepositoryService(
  rows: TestSqlRow[],
  options: {
    manifest?: DatasetManifest;
    overrides?: LocalCharacterOverride[];
    overrideRevision?: number | (() => number);
    shipRows?: TestSqlRow[];
    formRows?: TestSqlRow[];
  } = {},
): OptcRepositoryService {
  const service = Object.create(OptcRepositoryService.prototype) as OptcRepositoryService;
  const overridesByCharacterId = new Map(
    (options.overrides ?? []).map((override) => [override.characterId, override] as const),
  );
  // 869f63gv6. The fake SQL driver reads a character's forms off its own row, so the class
  // clause's EXISTS half sees exactly the form rows the forms query returns.
  const formRows = options.formRows ?? [];
  const characterRows = formRows.length
    ? rows.map((row) => ({
        ...row,
        forms_classes_json: JSON.stringify(
          formRows
            .filter((formRow) => Number(formRow['character_id']) === Number(row['id']))
            .map((formRow) => String(formRow['classes_json'] ?? '[]')),
        ),
      }))
    : rows;

  Object.assign(service, {
    /*
     * 869f13282. The repository reads the reader's active region filter for any query that does
     * not name one. `all` here keeps every existing case measuring what it always measured; the
     * region behaviour has its own tests in character-region.utils.spec.ts and
     * character-catalog-cache.service.spec.ts.
     */
    userState: { activeRegionFilter: vi.fn(() => 'all' as const) },
    characterOverrides: {
      ready: vi.fn().mockResolvedValue(undefined),
      revision: vi.fn(() =>
        typeof options.overrideRevision === 'function'
          ? options.overrideRevision()
          : (options.overrideRevision ?? 0),
      ),
      overridesByCharacterId: vi.fn(() => overridesByCharacterId),
    },
    getDatasetManifest: vi.fn().mockResolvedValue(options.manifest ?? createManifest()),
    selectAll: vi
      .fn()
      .mockImplementation((query: string, params: Array<string | number> = []) =>
        Promise.resolve(
          query.includes('FROM ships')
            ? (options.shipRows ?? [])
            : isFormsQuery(query)
              ? formRows
              : filterCharacterRowsForQuery(characterRows, query, params),
        ),
      ),
  });

  return service;
}

function extractCharacterDetailsFromSeed(sql: string): SeedCharacterDetail[] {
  const marker = 'INSERT INTO character_details (character_id, detail_json)';
  const details: SeedCharacterDetail[] = [];
  let searchIndex = 0;

  while (searchIndex < sql.length) {
    const insertIndex = sql.indexOf(marker, searchIndex);

    if (insertIndex === -1) {
      break;
    }

    const valuesIndex = sql.indexOf('VALUES', insertIndex);
    const tupleStartIndex = sql.indexOf('(', valuesIndex);

    if (valuesIndex === -1 || tupleStartIndex === -1) {
      throw new Error(`Malformed character_details insert near ${insertIndex}.`);
    }

    let currentIndex = tupleStartIndex + 1;

    while (/\s/u.test(sql[currentIndex] ?? '')) {
      currentIndex += 1;
    }

    let characterIdText = '';

    while (/[0-9]/u.test(sql[currentIndex] ?? '')) {
      characterIdText += sql[currentIndex];
      currentIndex += 1;
    }

    const characterId = Number(characterIdText);
    const jsonStartIndex = sql.indexOf("'", currentIndex);

    if (!Number.isInteger(characterId) || characterId <= 0 || jsonStartIndex === -1) {
      throw new Error(`Malformed character_details values near ${insertIndex}.`);
    }

    const parsedString = parseSqlStringLiteral(sql, jsonStartIndex);
    const detail = JSON.parse(parsedString.value) as SeedCharacterDetail['detail'];

    details.push({ characterId, detail });
    searchIndex = parsedString.endIndex + 1;
  }

  return details;
}

function parseSqlStringLiteral(
  sql: string,
  startIndex: number,
): { value: string; endIndex: number } {
  let value = '';

  for (let index = startIndex + 1; index < sql.length; index += 1) {
    const character = sql[index];

    if (character !== "'") {
      value += character;
      continue;
    }

    if (sql[index + 1] === "'") {
      value += "'";
      index += 1;
      continue;
    }

    return { value, endIndex: index };
  }

  throw new Error(`Unterminated SQL string literal near ${startIndex}.`);
}

function createManifest(overrides: Partial<DatasetManifest> = {}): DatasetManifest {
  return {
    schemaVersion: 1,
    generatedAt: '2026-03-25T00:00:00.000Z',
    sourceVersion: 'test',
    characterCount: 0,
    detailCount: 0,
    shipCount: 0,
    rumbleCount: 0,
    availableTypes: ['DEX', 'STR', 'QCK', 'PSY', 'INT'],
    availableClasses: ['Fighter', 'Slasher'],
    packs: [],
    ...overrides,
  };
}

function createPack(
  overrides: Partial<DatasetManifest['packs'][number]> = {},
): DatasetManifest['packs'][number] {
  return {
    key: overrides.key ?? 'shipThumbnails',
    id: overrides.id ?? 'ship-thumbnails',
    label: overrides.label ?? 'Ship thumbnails',
    localBasePath: overrides.localBasePath ?? 'assets/offline-packs/ship-thumbnails',
    fileCount: overrides.fileCount ?? 1,
    totalBytes: overrides.totalBytes ?? 1234,
    installed: overrides.installed ?? false,
  };
}

function createShipRow(
  overrides: Partial<{
    id: number;
    name: string;
    thumb: string | null;
    description: string;
  }> = {},
): TestSqlRow {
  return {
    id: overrides.id ?? 9001,
    name: overrides.name ?? 'Ship 9001',
    thumb: overrides.thumb ?? null,
    description: overrides.description ?? 'Boosts ATK by 1.5x.',
  };
}

function createCharacterRow(
  overrides: Partial<{
    id: number;
    name: string;
    searchText: string;
    type: string;
    primaryClass: string;
    secondaryClass: string | null;
    classes: string[];
    cost: number;
    stars: number;
    captainHpBoost: number;
    captainAtkBoost: number;
    captainAverageBoost: number;
    detail: Partial<LocalCharacterOverride['detail']>;
    assets: {
      exactLocal: string | null;
      thumbnailLocal?: string | null;
      thumbnailGlobal: string | null;
      thumbnailJapan: string | null;
    };
  }> = {},
): TestSqlRow {
  const id = overrides.id ?? 5000;
  const primaryClass = overrides.primaryClass ?? 'Fighter';
  const secondaryClass = overrides.secondaryClass ?? null;

  return {
    id,
    name: overrides.name ?? `Unit ${id}`,
    search_text:
      overrides.searchText ??
      `${overrides.name ?? `Unit ${id}`} ${overrides.type ?? 'DEX'} ${(
        overrides.classes ?? [primaryClass, secondaryClass].filter(Boolean)
      ).join(' ')}`.toLowerCase(),
    type: overrides.type ?? 'DEX',
    primary_class: primaryClass,
    secondary_class: secondaryClass,
    classes_json: JSON.stringify(
      overrides.classes ?? [primaryClass, secondaryClass].filter(Boolean),
    ),
    stars: overrides.stars ?? 6,
    stars_label: String(overrides.stars ?? 6),
    cost: overrides.cost ?? 55,
    combo: 4,
    min_hp: 1000,
    min_atk: 400,
    min_rcv: 120,
    max_hp: 3900,
    max_atk: 1900,
    max_rcv: 340,
    growth: 3,
    captain_hp_boost: overrides.captainHpBoost ?? 0,
    captain_atk_boost: overrides.captainAtkBoost ?? 0,
    captain_average_boost: overrides.captainAverageBoost ?? 0,
    region_json: JSON.stringify({
      exactLocal: true,
      thumbnailGlobal: true,
      thumbnailJapan: false,
    }),
    assets_json: JSON.stringify({
      ...(overrides.assets ?? {
        exactLocal: null,
        thumbnailLocal: null,
        thumbnailGlobal: null,
        thumbnailJapan: null,
      }),
    }),
    detail_json: JSON.stringify({
      ...createCharacterDetail(id),
      ...(overrides.detail ?? {}),
      characterId: id,
    }),
  };
}

function createCharacterDetail(characterId: number): LocalCharacterOverride['detail'] {
  return {
    characterId,
    captainAbility: null,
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
    finalTapData: null,
    rushSugoSpecialData: null,
    superClass: null,
    rumbleData: null,
  };
}

function createOverride(
  overrides: Partial<LocalCharacterOverride> & Pick<LocalCharacterOverride, 'characterId'>,
): LocalCharacterOverride {
  return {
    characterId: overrides.characterId,
    name: overrides.name ?? `Override ${overrides.characterId}`,
    isIncomplete: overrides.isIncomplete ?? false,
    type: overrides.type ?? 'DEX',
    classes: overrides.classes ?? ['Fighter'],
    stars: overrides.stars ?? 6,
    cost: overrides.cost ?? 55,
    combo: overrides.combo ?? 4,
    minHp: overrides.minHp ?? 1000,
    minAtk: overrides.minAtk ?? 400,
    minRcv: overrides.minRcv ?? 120,
    maxHp: overrides.maxHp ?? 3900,
    maxAtk: overrides.maxAtk ?? 1900,
    maxRcv: overrides.maxRcv ?? 340,
    growth: overrides.growth ?? 3,
    detail: overrides.detail ?? createCharacterDetail(overrides.characterId),
    images: overrides.images ?? {
      thumbnailDataUrl: null,
      detailDataUrl: null,
    },
    createdAt: overrides.createdAt ?? '2026-04-13T09:15:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-04-13T09:15:00.000Z',
  };
}

function filterCharacterRowsForQuery(
  rows: TestSqlRow[],
  query: string,
  params: Array<string | number>,
): TestSqlRow[] {
  if (query.includes('WHERE c.id = ?')) {
    return rows.filter((row) => Number(row['id'] ?? 0) === Number(params[0] ?? 0));
  }

  if (query.includes('WHERE id IN (')) {
    const allowedIds = new Set(params.map((value) => Number(value)));

    return rows.filter((row) => allowedIds.has(Number(row['id'] ?? 0)));
  }

  let filteredRows = [...rows];

  let paramIndex = 0;

  // Imported, never re-typed. A hard-coded copy that misses the ESCAPE suffix
  // makes `${token} AND ${token}` never match, silently downgrading every
  // AND-mode assertion in this suite to OR semantics while staying green.
  const typeToken = CHARACTER_TYPE_LIKE_CLAUSE;
  const typeTokenCount = countOccurrences(query, typeToken);

  if (typeTokenCount > 0) {
    const typePatterns = params
      .slice(paramIndex, paramIndex + typeTokenCount)
      .map((value) => String(value));
    const requiresAllTypes = query.includes(`${typeToken} AND ${typeToken}`);

    filteredRows = filteredRows.filter((row) => {
      const normalizedTypeValue = `,${String(row['type'] ?? '')},`;
      const matches = typePatterns.map((pattern) =>
        evaluateSqlLikePattern(normalizedTypeValue, pattern),
      );

      return requiresAllTypes ? matches.every(Boolean) : matches.some(Boolean);
    });
    paramIndex += typeTokenCount;
  }

  const classToken = CHARACTER_CLASS_LIKE_CLAUSE;
  const classTokenCount = countOccurrences(query, classToken);
  // 869f63gv6. The class clause binds every value again for the unit's forms (`f.classes_json`);
  // a fake row carries those as `forms_classes_json`, a JSON list of each form's classes_json.
  const formClassToken = CHARACTER_FORM_CLASS_LIKE_CLAUSE;
  const formClassTokenCount = countOccurrences(query, formClassToken);

  if (classTokenCount > 0) {
    const classPatterns = params
      .slice(paramIndex, paramIndex + classTokenCount)
      .map((value) => String(value));
    const formClassPatterns = params
      .slice(paramIndex + classTokenCount, paramIndex + classTokenCount + formClassTokenCount)
      .map((value) => String(value));
    const requiresAllClasses = query.includes(`${classToken} AND ${classToken}`);
    const matchesClassesJson = (classesJson: string, patterns: readonly string[]) => {
      const matches = patterns.map((pattern) => evaluateSqlLikePattern(classesJson, pattern));

      return requiresAllClasses ? matches.every(Boolean) : matches.some(Boolean);
    };

    filteredRows = filteredRows.filter((row) => {
      const formClassesJson = JSON.parse(String(row['forms_classes_json'] ?? '[]')) as string[];

      return (
        matchesClassesJson(String(row['classes_json'] ?? ''), classPatterns) ||
        (formClassPatterns.length > 0 &&
          formClassesJson.some((classesJson) => matchesClassesJson(classesJson, formClassPatterns)))
      );
    });
    paramIndex += classTokenCount + formClassTokenCount;
  }

  const lockedClauseMatch = query.match(/OR c\.id IN \(([^)]+)\)/);

  if (lockedClauseMatch) {
    paramIndex += countClausePlaceholders(lockedClauseMatch[1] ?? '');
  }

  const allowedClauseMatch = query.match(/AND c\.id IN \(([^)]+)\)/);

  if (allowedClauseMatch) {
    const allowedCount = countClausePlaceholders(allowedClauseMatch[1] ?? '');
    const allowedIds = new Set(
      params.slice(paramIndex, paramIndex + allowedCount).map((value) => Number(value)),
    );

    filteredRows = filteredRows.filter((row) => allowedIds.has(Number(row['id'] ?? 0)));
    paramIndex += allowedCount;
  }

  const excludedClauseMatch = query.match(/AND c\.id NOT IN \(([^)]+)\)/);

  if (excludedClauseMatch) {
    const excludedCount = countClausePlaceholders(excludedClauseMatch[1] ?? '');
    const excludedIds = new Set(
      params.slice(paramIndex, paramIndex + excludedCount).map((value) => Number(value)),
    );

    filteredRows = filteredRows.filter((row) => !excludedIds.has(Number(row['id'] ?? 0)));
    paramIndex += excludedCount;
  }

  if (query.includes('LIMIT ? OFFSET ?') && query.includes('c.cost >= ?')) {
    const minCost = Number(params[paramIndex]);

    filteredRows = filteredRows.filter((row) => Number(row['cost'] ?? 0) >= minCost);
    paramIndex += 1;
  }

  if (query.includes('LIMIT ? OFFSET ?') && query.includes('c.cost <= ?')) {
    const maxCost = Number(params[paramIndex]);

    filteredRows = filteredRows.filter((row) => Number(row['cost'] ?? 0) <= maxCost);
    paramIndex += 1;
  }

  // 869f63gkm. The search clause is the service's LAST, so its parameter is read last. Imported,
  // never re-typed, like the facet clauses above: the normalised clause is what the registered
  // `optc_search_text` function answers in the real database.
  // 869f63gkm. Both clauses read the search text and the community names as one text.
  const searchableText = (row: TestSqlRow) =>
    `${String(row['search_text'] ?? '')} ${String(row['search_aliases'] ?? '')}`;

  if (query.includes(CHARACTER_SEARCH_TEXT_LIKE_CLAUSE)) {
    const searchTerm = String(params[paramIndex] ?? '');

    filteredRows = filteredRows.filter((row) =>
      normalizeCharacterSearchText(searchableText(row)).includes(searchTerm),
    );
  } else if (query.includes(CHARACTER_SEARCH_LITERAL_LIKE_CLAUSE)) {
    const searchTerm = String(params[paramIndex] ?? '')
      .trim()
      .toLowerCase();

    filteredRows = filteredRows.filter((row) =>
      searchableText(row).toLowerCase().includes(searchTerm),
    );
  }

  return applyOrderingAndWindow(filteredRows, query, params);
}

function applyOrderingAndWindow(
  rows: TestSqlRow[],
  query: string,
  params: Array<string | number>,
): TestSqlRow[] {
  let orderedRows = rows;

  if (query.includes('ORDER BY c.id DESC')) {
    orderedRows = [...rows].sort(
      (left, right) => Number(right['id'] ?? 0) - Number(left['id'] ?? 0),
    );
  } else if (query.includes('captain_hp_boost DESC')) {
    orderedRows = sortRowsByBoost(rows, 'captain_hp_boost', resolveSqlIdOrder(query));
  } else if (query.includes('captain_atk_boost DESC')) {
    orderedRows = sortRowsByBoost(rows, 'captain_atk_boost', resolveSqlIdOrder(query));
  } else if (query.includes('captain_average_boost DESC')) {
    orderedRows = sortRowsByBoost(rows, 'captain_average_boost', resolveSqlIdOrder(query));
  } else if (query.includes('ORDER BY c.id ASC')) {
    orderedRows = [...rows].sort(
      (left, right) => Number(left['id'] ?? 0) - Number(right['id'] ?? 0),
    );
  } else if (query.includes('ORDER BY c.name COLLATE NOCASE ASC')) {
    // 869f6td2q. SQLite's NOCASE, not a collator: this fake stands in for the SQL path, and a
    // collator here is exactly the second order that path never had.
    orderedRows = [...rows].sort((left, right) => {
      const nameDifference = compareCharacterNamesNoCase(
        String(left['name'] ?? ''),
        String(right['name'] ?? ''),
      );

      return nameDifference || compareSqlRowIds(left, right, resolveSqlIdOrder(query));
    });
  } else if (query.includes('ORDER BY c.name COLLATE NOCASE DESC')) {
    orderedRows = [...rows].sort((left, right) => {
      const nameDifference = compareCharacterNamesNoCase(
        String(right['name'] ?? ''),
        String(left['name'] ?? ''),
      );

      return nameDifference || compareSqlRowIds(left, right, resolveSqlIdOrder(query));
    });
  } else if (
    query.includes('ORDER BY c.stars DESC, c.id DESC') ||
    query.includes('ORDER BY stars DESC, id DESC')
  ) {
    orderedRows = [...rows].sort((left, right) => {
      const starDifference = Number(right['stars'] ?? 0) - Number(left['stars'] ?? 0);

      if (starDifference !== 0) {
        return starDifference;
      }

      return Number(right['id'] ?? 0) - Number(left['id'] ?? 0);
    });
  }

  if (query.includes('LIMIT ? OFFSET ?')) {
    const limit = Number(params.at(-2) ?? orderedRows.length);
    const offset = Number(params.at(-1) ?? 0);

    return orderedRows.slice(offset, offset + limit);
  }

  return orderedRows;
}

function sortRowsByBoost(
  rows: TestSqlRow[],
  key: string,
  idOrder: 'newest' | 'oldest' = 'newest',
): TestSqlRow[] {
  return [...rows].sort((left, right) => {
    const boostDifference = Number(right[key] ?? 0) - Number(left[key] ?? 0);

    if (boostDifference !== 0) {
      return boostDifference;
    }

    const idDifference = compareSqlRowIds(left, right, idOrder);

    if (idDifference !== 0) {
      return idDifference;
    }

    return Number(right['cost'] ?? 0) - Number(left['cost'] ?? 0);
  });
}

function resolveSqlIdOrder(query: string): 'newest' | 'oldest' {
  return query.includes('c.id ASC') || query.includes('id ASC') ? 'oldest' : 'newest';
}

function compareSqlRowIds(
  left: TestSqlRow,
  right: TestSqlRow,
  idOrder: 'newest' | 'oldest',
): number {
  const leftId = Number(left['id'] ?? 0);
  const rightId = Number(right['id'] ?? 0);

  return idOrder === 'oldest' ? leftId - rightId : rightId - leftId;
}

function countOccurrences(value: string, needle: string): number {
  return value.split(needle).length - 1;
}

function countClausePlaceholders(clause: string): number {
  return countOccurrences(clause, '?');
}
