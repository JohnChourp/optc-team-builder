import {
  AUTO_TEAM_BUILDER_TYPES,
  type AutoBuildCaptainAbilityCoverageMode,
  type AutoTeamBuilderType,
} from '../models/auto-team-builder.models';
import { BOOSTED_ABILITY_BRANCH_LABEL, captainValueInRange } from '../grammar/captain-boost-grammar';
import {
  type CaptainCoverageTeamCondition,
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
  type CharacterForm,
  type CharacterListItem,
} from '../models/optc.models';
import {
  type CaptainBoostScopeCache,
  type CaptainCoverageResult,
  resolveCaptainCoverage,
} from './captain-coverage.utils';

export interface CaptainCoverageFilterState {
  /**
   * Character ids the ability tag-set selection resolves to, or `null` when no
   * ability filter is active. The caller resolves the whole AND/OR formula once
   * with `resolveTagSetSelectionMatchingCharacterIds` and hands the index down,
   * so this per-character path and the page-level one cannot drift apart.
   */
  requiredAbilityCharacterIds: ReadonlySet<number> | null;
  requireSuperTandem: boolean;
  requireSuperTypesClasses: boolean;
  requireCaptainCoverage: boolean;
  requireFullCoverage: boolean;
  requiredTiers: number[];
}

/**
 * The ONLY three things this module reads out of a target's full detail record.
 *
 * It exists so a caller that cannot hold 4614 `CharacterDetailRecord`s can
 * still be filtered: the Captain Coverage worker receives this projection at
 * init instead of the records themselves, which is the difference between
 * structured-cloning a few hundred kilobytes and cloning the whole catalog into
 * a second heap.
 */
export interface CaptainCoverageTargetSummary {
  characterTags: readonly string[];
  hasSuperTandemData: boolean;
  hasSuperTypesClassesData: boolean;
}

export interface CaptainCoverageFilterTarget {
  character: CharacterListItem;
  /** Set when the target is one concrete state. Null denotes the combined form. */
  form?: CharacterForm | null;
  detail?: CharacterDetailRecord | null;
  /**
   * Supplied INSTEAD of `detail` by callers that only have the projection.
   * When both are absent the target simply has no tags and no super data,
   * which is what an unknown character has always meant here.
   */
  summary?: CaptainCoverageTargetSummary;
}

export function summarizeCaptainCoverageTarget(
  detail: CharacterDetailRecord | null | undefined,
): CaptainCoverageTargetSummary {
  return {
    characterTags: detail?.detail.characterTags ?? [],
    hasSuperTandemData: hasCaptainCoverageSuperTandemData(detail),
    hasSuperTypesClassesData: hasCaptainCoverageSuperTypesClassesData(detail),
  };
}

/*
 * One resolution point, so `detail` and `summary` can never disagree about the
 * same character.
 */
function resolveCaptainCoverageTargetSummary(
  target: CaptainCoverageFilterTarget,
): CaptainCoverageTargetSummary {
  return target.summary ?? summarizeCaptainCoverageTarget(target.detail);
}

export interface CaptainCoverageFilterResult {
  coverage: CaptainCoverageResult;
  coverageMode: AutoBuildCaptainAbilityCoverageMode;
  matches: boolean;
  matchesCaptainCoverage: boolean;
  matchesRequiredAbilityFilters: boolean;
  matchesSuperTandem: boolean;
  matchesSuperTypesClasses: boolean;
  matchesRequiredTiers: boolean;
}

const DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE: CaptainCoverageFilterState = {
  requiredAbilityCharacterIds: null,
  requireSuperTandem: false,
  requireSuperTypesClasses: false,
  requireCaptainCoverage: true,
  requireFullCoverage: false,
  requiredTiers: [],
};

export function createCaptainCoverageFilterState(
  overrides: Partial<CaptainCoverageFilterState> = {},
): CaptainCoverageFilterState {
  return {
    // Deliberately kept by reference while every other field is copied: this is a
    // read-only id index that can hold thousands of entries, and
    // `resolveCaptainCoverageFilterResult` rebuilds the state once per character.
    requiredAbilityCharacterIds:
      overrides.requiredAbilityCharacterIds ??
      DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE.requiredAbilityCharacterIds,
    requireSuperTandem:
      overrides.requireSuperTandem ?? DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE.requireSuperTandem,
    requireSuperTypesClasses:
      overrides.requireSuperTypesClasses ??
      DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE.requireSuperTypesClasses,
    requireCaptainCoverage:
      overrides.requireCaptainCoverage ??
      DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE.requireCaptainCoverage,
    requireFullCoverage:
      overrides.requireFullCoverage ?? DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE.requireFullCoverage,
    requiredTiers: [
      ...(overrides.requiredTiers ?? DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE.requiredTiers),
    ],
  };
}

export function resolveCaptainCoverageFilterResult(
  captain: CharacterDetailRecord,
  target: CaptainCoverageFilterTarget,
  state: CaptainCoverageFilterState = DEFAULT_CAPTAIN_COVERAGE_FILTER_STATE,
  /**
   * Optional per-pass memo. Callers resolving ONE captain against many targets
   * pass one and skip re-parsing that captain's ability text per target; the
   * auto builder, which sees a different text every call, passes nothing.
   */
  scopeCache?: CaptainBoostScopeCache,
): CaptainCoverageFilterResult {
  const filterState = createCaptainCoverageFilterState(state);
  const coverageMode = resolveCaptainCoverageFilterCoverageMode(filterState);
  const targetSummary = resolveCaptainCoverageTargetSummary(target);
  const coverage = resolveCaptainCoverage(captain, target.character, {
    coverageMode,
    includeTeamTagClauses: filterState.requireFullCoverage,
    targetCharacterTags: targetSummary.characterTags,
    targetForm: target.form,
    scopeCache,
  });
  const matchesCaptainCoverage = filterState.requireCaptainCoverage ? coverage.matches : true;
  const matchesRequiredAbilityFilters = matchesCaptainCoverageRequiredAbilityCharacterIds(
    target.character.id,
    filterState.requiredAbilityCharacterIds,
  );
  const matchesSuperTandem = !filterState.requireSuperTandem || targetSummary.hasSuperTandemData;
  const matchesSuperTypesClasses =
    !filterState.requireSuperTypesClasses || targetSummary.hasSuperTypesClassesData;
  const matchesRequiredTiers = matchesCaptainCoverageRequiredTiers(
    captain,
    target.character,
    filterState.requiredTiers,
    targetSummary.characterTags,
  );

  return {
    coverage,
    coverageMode,
    matches:
      matchesCaptainCoverage &&
      matchesRequiredAbilityFilters &&
      matchesSuperTandem &&
      matchesSuperTypesClasses &&
      matchesRequiredTiers,
    matchesCaptainCoverage,
    matchesRequiredAbilityFilters,
    matchesSuperTandem,
    matchesSuperTypesClasses,
    matchesRequiredTiers,
  };
}

export function getCaptainCoverageTiers(
  captain: CharacterDetailRecord | null | undefined,
): CharacterCaptainAbilityCoverageTier[] {
  if (!captain) {
    return [];
  }
  const entries = captain.detail.captainAbilityCoverage?.entries ?? [];
  if (entries.length === 0) {
    return [];
  }
  // Use the first variant's tiers — dual-base captains are handled by their respective entries
  // but the tier toggle UI operates on the canonical first variant.
  return entries[0]?.tiers ?? [];
}

/**
 * 1amndjnucfk. A tier the build made from a "Boosted Ability:" part. Captain Coverage offers it as
 * a tier of its own; the Auto Team Builder reads the normal ability only (owner, 2026-12-07).
 */
export function isBoostedAbilityCoverageTier(tier: CharacterCaptainAbilityCoverageTier): boolean {
  return tier.triggerConditions.some(
    (condition) =>
      condition.kind === 'captain-branch-state' &&
      condition.branchLabel === BOOSTED_ABILITY_BRANCH_LABEL,
  );
}

/** The Captain's tiers without its Boosted Ability ones, for the Auto Team Builder. */
function getNormalCaptainCoverageTiers(
  captain: CharacterDetailRecord | null | undefined,
): CharacterCaptainAbilityCoverageTier[] {
  return getCaptainCoverageTiers(captain).filter((tier) => !isBoostedAbilityCoverageTier(tier));
}

export function getCaptainCoverageAvailableTierNumbers(
  captain: CharacterDetailRecord | null | undefined,
): number[] {
  return getCaptainCoverageTiers(captain).map((tier) => tier.tier);
}

export function matchesCaptainCoverageRequiredTiers(
  captain: CharacterDetailRecord,
  target: CharacterListItem,
  requiredTiers: readonly number[],
  targetCharacterTags?: readonly string[],
): boolean {
  if (!requiredTiers.length) {
    return true;
  }
  const tiers = getCaptainCoverageTiers(captain);
  if (!tiers.length) {
    // Leader has no tier data — keep behaviour unchanged (no extra restriction).
    return true;
  }
  const subsetTiers = filterSubsetCaptainCoverageTiers(tiers);
  return requiredTiers.some((tierNumber) => {
    const tier = tiers.find((entry) => entry.tier === tierNumber);
    if (!tier) {
      return false;
    }
    return matchesCaptainCoverageTier(tier, target, subsetTiers, targetCharacterTags);
  });
}

export function targetMatchesAnyApplicableCaptainCoverageTier(
  captain: CharacterDetailRecord | null | undefined,
  target: CharacterListItem,
): boolean {
  const tiers = getNormalCaptainCoverageTiers(captain);
  if (!tiers.length) {
    return true;
  }
  const subsetTiers = filterSubsetCaptainCoverageTiers(tiers);
  const applicableTiers = tiers.filter(
    (tier) => !isCaptainCoverageTierNotApplicableForTeamCoverage(tier),
  );
  if (!applicableTiers.length) {
    return true;
  }
  return applicableTiers.some((tier) => matchesCaptainCoverageTier(tier, target, subsetTiers));
}

interface CaptainAllTierCoverageTierResult {
  tier: CharacterCaptainAbilityCoverageTier;
  matchingCandidateCount: number;
  matches: boolean;
  // True when the tier cannot be covered by any team slot (e.g. self-only tiers that only the
  // captain itself satisfies) — these are treated as not-applicable for team coverage purposes.
  notApplicable: boolean;
}

export interface CaptainAllTierCoverageResult {
  matches: boolean;
  totalTierCount: number;
  matchedTierCount: number;
  applicableTierCount: number;
  tierResults: CaptainAllTierCoverageTierResult[];
  uncoveredTierLabels: string[];
}

export function resolveCaptainAllTierCoverage(
  captain: CharacterDetailRecord | null | undefined,
  candidates: readonly { character: CharacterListItem }[],
): CaptainAllTierCoverageResult {
  const tiers = getNormalCaptainCoverageTiers(captain);
  if (tiers.length === 0) {
    return {
      matches: true,
      totalTierCount: 0,
      matchedTierCount: 0,
      applicableTierCount: 0,
      tierResults: [],
      uncoveredTierLabels: [],
    };
  }
  const subsetTiers = filterSubsetCaptainCoverageTiers(tiers);
  const members = candidates.map((candidate) => candidate.character);
  const tierResults = tiers.map<CaptainAllTierCoverageTierResult>((tier) => {
    if (isCaptainCoverageTierNotApplicableForTeamCoverage(tier)) {
      return {
        tier,
        matchingCandidateCount: 0,
        matches: true,
        notApplicable: true,
      };
    }
    if (!teamSatisfiesCaptainCoverageTeamConditions(tier.teamConditions, members)) {
      return {
        tier,
        matchingCandidateCount: 0,
        matches: false,
        notApplicable: false,
      };
    }
    const matchingCandidateCount = candidates.filter((candidate) =>
      matchesCaptainCoverageTier(tier, candidate.character, subsetTiers),
    ).length;
    return {
      tier,
      matchingCandidateCount,
      matches: matchingCandidateCount > 0,
      notApplicable: false,
    };
  });
  const applicableResults = tierResults.filter((result) => !result.notApplicable);
  const matchedTierCount = applicableResults.filter((result) => result.matches).length;
  const uncoveredTierLabels = applicableResults
    .filter((result) => !result.matches)
    .map((result) => `Tier ${result.tier.tier}`);
  return {
    matches: matchedTierCount === applicableResults.length,
    totalTierCount: tierResults.length,
    matchedTierCount,
    applicableTierCount: applicableResults.length,
    tierResults,
    uncoveredTierLabels,
  };
}

function filterSubsetCaptainCoverageTiers(
  tiers: readonly CharacterCaptainAbilityCoverageTier[],
): CharacterCaptainAbilityCoverageTier[] {
  // Fallback ("all other characters") tiers match a target iff that target does NOT satisfy any
  // more-specific subset tier in the same entry. The reference list must contain only tiers with
  // explicit subset constraints — universal-only conditional tiers (no types/classes/tags/cost/
  // rarity/dominantType) would otherwise return `true` for every target inside
  // `matchesTierCharacterConditionsInner`, making the fallback tier match nothing.
  return tiers.filter((tier) => {
    if (tier.characterConditions.fallbackOther) {
      return false;
    }
    const conditions = tier.characterConditions;
    return (
      conditions.types.length > 0 ||
      conditions.classes.length > 0 ||
      conditions.characterTags.length > 0 ||
      conditions.costRange !== undefined ||
      conditions.rarityRange !== undefined ||
      conditions.dominantType === true
    );
  });
}

function isCaptainCoverageTierNotApplicableForTeamCoverage(
  tier: CharacterCaptainAbilityCoverageTier,
): boolean {
  // Self-only tiers ("Boosts ATK of this character by 12x") only target the captain itself, so
  // they can never be covered by another team slot — treat as not-applicable.
  const conditions = tier.characterConditions;
  const hasSubsetCondition =
    conditions.types.length > 0 ||
    conditions.classes.length > 0 ||
    conditions.characterTags.length > 0 ||
    conditions.costRange !== undefined ||
    conditions.rarityRange !== undefined ||
    conditions.dominantType === true;

  if (
    tier.scope === 'none' &&
    !conditions.universal &&
    !conditions.fallbackOther &&
    !conditions.selfOnly &&
    !hasSubsetCondition
  ) {
    return true;
  }

  return (
    conditions.selfOnly &&
    !conditions.universal &&
    !conditions.fallbackOther &&
    !conditions.dominantType &&
    !hasSubsetCondition
  );
}

/**
 * `targetCharacterTags` exists because the target is often a CharacterListItem, which carries no
 * `detail` - and the tags used to be read from `detail` only. Captain Coverage's result pass
 * works on list items, so every tag-scoped tier listed nobody (77 tiers, e.g. #4379 Saturn's
 * Five Elders tier) until the pass handed its summary's tags in. Callers holding a detail record
 * can leave it out.
 */
export function matchesCaptainCoverageTier(
  tier: CharacterCaptainAbilityCoverageTier,
  target: CharacterListItem,
  subsetTiersInEntry: readonly CharacterCaptainAbilityCoverageTier[],
  targetCharacterTags: readonly string[] = resolveTargetDetailCharacterTags(target),
): boolean {
  const conditions = tier.characterConditions;

  // Negative team conditions ("there are no [PSY] or [INT] characters on your crew") narrow
  // which targets can appear in a team that satisfies this tier — a PSY character cannot share
  // the team with a tier that demands no PSY, so we exclude them up front.
  if (targetMatchesTeamExclusion(tier, target, targetCharacterTags)) {
    return false;
  }

  /*
   * 869f63gv6. A dual or VS unit holds one class set at a time - its own, or one form's after a
   * swap - so it meets the tier when ONE of those states does. That keeps both halves of a unit
   * that is "all other characters" as itself and Driven as its Smoker form: it is in the fallback
   * tier AND in the Driven tier, where a union of its classes would have dropped it from the first.
   * Every state keeps the unit's own type; only classes move.
   */
  return resolveCaptainCoverageTargetStates(target, 'card').some((state) =>
    // Fallback tier: target matches iff it does NOT satisfy any more-specific subset tier in the
    // same entry. This is the natural complement reading of "all other characters".
    conditions.fallbackOther
      ? !subsetTiersInEntry.some((subset) =>
          matchesTierCharacterConditionsInner(subset, state, targetCharacterTags),
        )
      : matchesTierCharacterConditionsInner(tier, state, targetCharacterTags),
  );
}

/** Tier filters use the card's type. A bonus applied after swapping uses that form's type. */
export function resolveCaptainCoverageTargetStates(
  target: CharacterListItem,
  typeSource: 'card' | 'form',
): CharacterListItem[] {
  if (!target.forms?.length) {
    return [target];
  }
  return [
    projectCaptainCoverageForm(target, null, typeSource),
    ...target.forms.map((form) => projectCaptainCoverageForm(target, form, typeSource)),
  ];
}

export function projectCaptainCoverageForm(
  target: CharacterListItem,
  form: CharacterForm | null,
  typeSource: 'card' | 'form',
): CharacterListItem {
  if (!form) {
    return target.forms?.length ? { ...target, forms: [] } : target;
  }
  return {
    ...target,
    type: typeSource === 'form' ? form.type : target.type,
    classes: [...form.classes],
    primaryClass: form.classes[0] ?? '',
    secondaryClass: form.classes[1] ?? null,
    forms: [],
  };
}

function resolveTargetDetailCharacterTags(target: CharacterListItem): readonly string[] {
  return (
    (target as CharacterListItem & { detail?: { characterTags?: string[] } }).detail
      ?.characterTags ?? []
  );
}

export function teamSatisfiesCaptainCoverageTeamConditions(
  teamConditions: readonly CaptainCoverageTeamCondition[],
  members: readonly CharacterListItem[],
): boolean {
  const groupedConditions = new Map<string, CaptainCoverageTeamCondition[]>();
  const ungroupedConditions: CaptainCoverageTeamCondition[] = [];

  for (const condition of teamConditions) {
    const group = condition.conditionGroup?.trim();
    if (!group) {
      ungroupedConditions.push(condition);
      continue;
    }
    groupedConditions.set(group, [...(groupedConditions.get(group) ?? []), condition]);
  }

  return (
    ungroupedConditions.every((condition) =>
      captainCoverageTeamConditionSatisfied(condition, members),
    ) &&
    [...groupedConditions.values()].every((conditions) =>
      conditions.some((condition) => captainCoverageTeamConditionSatisfied(condition, members)),
    )
  );
}

function captainCoverageTeamConditionSatisfied(
  condition: CaptainCoverageTeamCondition,
  members: readonly CharacterListItem[],
): boolean {
  if (condition.kind === 'requires-captain' || condition.kind === 'requires-friend-captain') {
    return true;
  }
  if (condition.kind === 'crew-composition' || condition.kind === 'crew-count') {
    return crewCompositionSatisfied(condition, members);
  }
  if (condition.kind === 'crew-exclusion') {
    return crewExclusionSatisfied(condition, members);
  }
  return true;
}

function crewExclusionSatisfied(
  condition: CaptainCoverageTeamCondition,
  members: readonly CharacterListItem[],
): boolean {
  const excludedTypes = condition.types ?? [];
  const excludedClasses = condition.classes ?? [];
  const excludedTags = condition.characterTags ?? [];
  if (excludedTypes.length + excludedClasses.length + excludedTags.length === 0) {
    return true;
  }
  return !members.some((member) =>
    memberSatisfiesCompositionCondition(member, excludedTypes, excludedClasses, excludedTags),
  );
}

function crewCompositionSatisfied(
  condition: CaptainCoverageTeamCondition,
  members: readonly CharacterListItem[],
): boolean {
  if (condition.sameType) {
    return sameTypeCrewCompositionSatisfied(condition, members);
  }

  const requiredTypes = condition.types ?? [];
  const requiredClasses = condition.classes ?? [];
  const requiredTags = condition.characterTags ?? [];

  if (
    requiredTypes.length > 1 &&
    requiredClasses.length === 0 &&
    requiredTags.length === 0 &&
    condition.minCount === requiredTypes.length &&
    condition.exactCount === undefined &&
    /\bthere\s+is\s+a\b/i.test(condition.rawClause ?? '')
  ) {
    const normalizedRequiredTypes = resolveConditionTypes(requiredTypes);

    return normalizedRequiredTypes.every((requiredType) =>
      members.some((member) => resolveMemberTypes(member).includes(requiredType)),
    );
  }

  const matchCount = members.filter((member) =>
    memberSatisfiesCompositionCondition(member, requiredTypes, requiredClasses, requiredTags),
  ).length;

  if (typeof condition.exactCount === 'number' && condition.exactCount > 0) {
    return matchCount === condition.exactCount;
  }
  if (typeof condition.minCount === 'number' && condition.minCount > 0) {
    return matchCount >= condition.minCount;
  }
  return true;
}

function sameTypeCrewCompositionSatisfied(
  condition: CaptainCoverageTeamCondition,
  members: readonly CharacterListItem[],
): boolean {
  const allowedTypes = resolveConditionTypes(condition.types ?? []);
  const counts = new Map<AutoTeamBuilderType, number>();

  for (const member of members) {
    for (const type of resolveMemberTypes(member)) {
      if (allowedTypes.includes(type)) {
        counts.set(type, (counts.get(type) ?? 0) + 1);
      }
    }
  }

  if (typeof condition.exactCount === 'number' && condition.exactCount > 0) {
    const exactCount = condition.exactCount;

    return [...counts.values()].some((count) => count === exactCount);
  }
  if (typeof condition.minCount === 'number' && condition.minCount > 0) {
    const minCount = condition.minCount;

    return [...counts.values()].some((count) => count >= minCount);
  }
  return [...counts.values()].some((count) => count > 0);
}

function resolveConditionTypes(types: readonly string[]): AutoTeamBuilderType[] {
  const normalizedTypes = types
    .map((type) => type.trim().toUpperCase())
    .filter((type): type is AutoTeamBuilderType =>
      AUTO_TEAM_BUILDER_TYPES.includes(type as AutoTeamBuilderType),
    );

  return normalizedTypes.length ? normalizedTypes : [...AUTO_TEAM_BUILDER_TYPES];
}

function memberSatisfiesCompositionCondition(
  member: CharacterListItem,
  requiredTypes: readonly string[],
  requiredClasses: readonly string[],
  requiredTags: readonly string[],
): boolean {
  const memberTypes = resolveMemberTypes(member);
  const normalizedRequiredTypes = requiredTypes.length ? resolveConditionTypes(requiredTypes) : [];
  const typeMatch =
    normalizedRequiredTypes.length === 0
      ? false
      : normalizedRequiredTypes.some((type) => memberTypes.includes(type));
  const classMatch =
    requiredClasses.length === 0
      ? false
      : requiredClasses.some((characterClass) =>
          member.classes.some(
            (memberClass) => memberClass.toLowerCase() === characterClass.toLowerCase(),
          ),
        );
  const detailTags = (member as CharacterListItem & { detail?: { characterTags?: string[] } })
    .detail?.characterTags;
  const tagMatch =
    requiredTags.length === 0
      ? false
      : Array.isArray(detailTags)
        ? requiredTags.some((tag) =>
            detailTags.some((memberTag) => memberTag.toLowerCase() === tag.toLowerCase()),
          )
        : false;

  if (requiredTypes.length + requiredClasses.length + requiredTags.length === 0) {
    return false;
  }

  return typeMatch || classMatch || tagMatch;
}

function resolveMemberTypes(member: CharacterListItem): AutoTeamBuilderType[] {
  return member.type
    .split(',')
    .map((entry) => entry.trim().toUpperCase())
    .filter((entry): entry is AutoTeamBuilderType =>
      AUTO_TEAM_BUILDER_TYPES.includes(entry as AutoTeamBuilderType),
    );
}

function targetMatchesTeamExclusion(
  tier: CharacterCaptainAbilityCoverageTier,
  target: CharacterListItem,
  targetTags: readonly string[],
): boolean {
  const exclusionConditions = tier.teamConditions.filter(
    (condition) => condition.kind === 'crew-exclusion',
  );
  if (exclusionConditions.length === 0) {
    return false;
  }
  const targetTypes = target.type.split(',').map((entry) => entry.trim().toUpperCase());
  return exclusionConditions.some((condition) => {
    const excludedTypes = condition.types ?? [];
    const excludedClasses = condition.classes ?? [];
    const excludedTags = condition.characterTags ?? [];
    if (excludedTypes.some((type) => targetTypes.includes(type.toUpperCase()))) {
      return true;
    }
    if (
      excludedClasses.some((characterClass) =>
        target.classes.some(
          (memberClass) => memberClass.toLowerCase() === characterClass.toLowerCase(),
        ),
      )
    ) {
      return true;
    }
    if (
      excludedTags.some((tag) =>
        targetTags.some((memberTag) => memberTag.toLowerCase() === tag.toLowerCase()),
      )
    ) {
      return true;
    }
    return false;
  });
}

function matchesTierCharacterConditionsInner(
  tier: CharacterCaptainAbilityCoverageTier,
  target: CharacterListItem,
  targetTags: readonly string[],
): boolean {
  const conditions = tier.characterConditions;
  const hasSubsetCondition =
    conditions.types.length > 0 ||
    conditions.classes.length > 0 ||
    conditions.characterTags.length > 0 ||
    conditions.costRange !== undefined ||
    conditions.rarityRange !== undefined ||
    conditions.dominantType === true;

  // When a tier has any explicit subset condition (cost / type / class / tag), characters must
  // satisfy that subset to "fully qualify" for the tier — the tier-defining boost only applies to
  // that subset, even if shared crew-wide effects like HP also live in the same tier. When no
  // subset condition exists and the tier is universal, all targets qualify.
  if (!hasSubsetCondition) {
    if (conditions.universal) {
      return true;
    }
    if (conditions.selfOnly) {
      return false;
    }
    return false;
  }

  const meetsCostRange = captainValueInRange(target.cost, conditions.costRange);
  const meetsRarityRange = captainValueInRange(target.stars, conditions.rarityRange);

  // Cost and rarity narrow the characters a tier names; they are never an alternative to them.
  // #4110/#4111 Tier 2 boosts "Driven and Slasher characters ... if they are a Cost 40 or less
  // character", and reading the cost as one more OR'd option listed every character with cost
  // <= 40 - 2,714 of them get no boost from it. These are the only two tiers in the data that
  // pair a category with cost or rarity; cost-only and rarity-only tiers fall through below.
  const hasCategoryCondition =
    conditions.dominantType === true ||
    conditions.types.length > 0 ||
    conditions.classes.length > 0 ||
    conditions.characterTags.length > 0;

  if (hasCategoryCondition && (!meetsCostRange || !meetsRarityRange)) {
    return false;
  }

  const targetTypes = target.type.split(',').map((entry) => entry.trim().toUpperCase());
  if (
    conditions.dominantType === true &&
    targetTypes.some((type) => ['DEX', 'STR', 'QCK', 'PSY', 'INT'].includes(type.toUpperCase()))
  ) {
    return true;
  }

  if (conditions.types.length > 0 && conditions.types.some((type) => targetTypes.includes(type))) {
    return true;
  }

  if (
    conditions.classes.length > 0 &&
    conditions.classes.some((characterClass) =>
      target.classes.some(
        (targetClass) => targetClass.toLowerCase() === characterClass.toLowerCase(),
      ),
    )
  ) {
    return true;
  }

  if (
    conditions.characterTags.length > 0 &&
    conditions.characterTags.some((tag) =>
      targetTags.some((targetTag) => targetTag.toLowerCase() === tag.toLowerCase()),
    )
  ) {
    return true;
  }

  if (hasCategoryCondition) {
    return false;
  }

  return (
    (conditions.costRange !== undefined && meetsCostRange) ||
    (conditions.rarityRange !== undefined && meetsRarityRange)
  );
}

function resolveCaptainCoverageFilterCoverageMode(
  state: Pick<CaptainCoverageFilterState, 'requireFullCoverage'>,
): AutoBuildCaptainAbilityCoverageMode {
  return state.requireFullCoverage ? 'fullAbilityCoverage' : 'simpleBoostScope';
}

/**
 * Ability filtering is a membership test now: the tag-set resolver has already
 * applied every requirement's own source scope (captain effects resolve through
 * the captain index), so re-reading `builderAbilities` here would second-guess it.
 */
export function matchesCaptainCoverageRequiredAbilityCharacterIds(
  characterId: number,
  requiredAbilityCharacterIds: ReadonlySet<number> | null,
): boolean {
  return requiredAbilityCharacterIds === null || requiredAbilityCharacterIds.has(characterId);
}

export function hasCaptainCoverageSuperTandemData(
  characterDetail: CharacterDetailRecord | null | undefined,
): boolean {
  const superTandemData = characterDetail?.detail.superTandemData;

  return typeof superTandemData === 'object' && superTandemData !== null;
}

export function hasCaptainCoverageSuperTypesClassesData(
  characterDetail: CharacterDetailRecord | null | undefined,
): boolean {
  const superType = characterDetail?.detail.superType;
  const superClass = characterDetail?.detail.superClass;

  return (
    (typeof superType === 'object' && superType !== null) ||
    (typeof superClass === 'object' && superClass !== null)
  );
}
