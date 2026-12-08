import {
  type AutoBuildAbilityCoverageBreakdown,
  type AutoBuildAbilityCoverageBreakdownItem,
  type AutoBuildAttemptProgressSnapshot,
  AUTO_BUILD_MANUAL_SUB_SLOT_ROLES,
  AUTO_TEAM_BUILDER_CLASSES,
  AUTO_TEAM_BUILDER_TYPES,
  type AutoBuildCaptainAbilityCoverageMode,
  type AutoBuildCaptainBranchMode,
  type AutoBuildCaptainBranchSelection,
  type AutoBuildAbilityCoverageState,
  type AutoBuildBurstRole,
  type AutoBuildCandidate,
  type AutoBuildConsistencyRole,
  type AutoBuildCoreResult,
  type AutoBuildCoverageSummary,
  type AutoBuildFriendCaptainAlternative,
  type AutoBuildEffectTags,
  type AutoBuildInput,
  type AutoBuildLeaderCriteriaSummary,
  type AutoBuildLeaderSlotRole,
  type AutoBuildLeaderTagConditionBranch,
  type AutoBuildLeaderTagConditionSet,
  type AutoBuildManualSlotRole,
  type AutoBuildManualSlotSelection,
  type AutoBuildProgressExclusionCounts,
  type AutoBuildRejectedCandidateExplanation,
  type AutoBuildRejectedCandidateReason,
  type AutoBuildSpecialScope,
  type AutoBuildSlot,
  type AutoBuildSlotExplanation,
  type AutoBuildSlotExplanationReason,
  type AutoBuildUtilityRole,
  type AutoTeamBuilderType,
  resolveAutoBuildAvoidMode,
} from '../models/auto-team-builder.models';
import {
  normalizeAbilityEffectTargetScope,
  normalizeAbilityRequirementEffectValue,
  normalizeAbilityRequirementSourceScope,
  normalizeAbilityRequirementSlotScope,
  normalizeAbilityTagSetOperator,
  type AbilityTagSetOperator,
  type AutoBuildAbilityRequirement,
  type AutoBuildBattleRequirement,
  type AutoBuildRequiredCharacterGroup,
  type NormalizedBuilderAbility,
} from '../models/auto-team-builder-ability.models';
import {
  type CharacterDetailRecord,
  type NormalizedSuperSpecialCriteria,
  type SuperCriteriaBranch,
} from '../models/optc.models';
import {
  type CaptainBoosts,
  resolveCaptainBoosts,
  splitBoostedCaptainAbility,
} from '../grammar/captain-boost-grammar';
import {
  normalizePartyConflictKey,
  resolveCharacterPartyConflictKeys,
  resolveCharacterSameCharacterKeys,
} from './character-party-conflict-keys.utils';
import { matchesAbilityRequirement } from './auto-team-builder-ability-match.utils';
import { isCaptainConditionMet } from './captain-condition-abilities.utils';
import {
  captainTagBranchesSatisfied,
  countCaptainTagBranchMatches,
  normalizeCaptainTagKey,
  parseCaptainTagConditionBranches,
} from './captain-tag-conditions.utils';
import {
  hasSelfOnlyCaptainCoverageText,
  prefersCaptainCoverageSideByDefault,
  resolveCaptainBoostScope,
  resolveCaptainCoverageBranchDisplay,
  resolveCaptainCoverageBranchOptions,
  resolveCaptainCoverage,
  resolveRequiredCaptainCoverageBranchTexts,
} from './captain-coverage.utils';
import {
  resolveCaptainAllTierCoverage,
  targetMatchesAnyApplicableCaptainCoverageTier,
} from './captain-coverage-filter.utils';
import { normalizeHtmlToText } from './html-text.utils';
import { cloneRequiredCharacterGroup } from './required-character-groups.utils';
import { cloneBattleRequirements } from './auto-team-builder-battle.utils';

const SCOPE_CLAUSE_PATTERN = /\b(?:of|for)\s+([^.;]{1,160}?)\s+(?:characters|units)\b/g;
const DOMINANT_TYPE_SCOPE_PATTERN = /\b(?:the\s+)?Dominant Type\b/i;
const SAME_TYPE_CREW_CONDITION_PATTERN =
  /\b(?:(?:your\s+)?crew\s+has|you\s+have)\s+\d+\s*(?:\+|or\s+more)?\s+characters?\s+(?:of|with)\s+the\s+same\s+Type\b/i;
const SUPER_EFFECT_SCOPE_CLAUSE_PATTERN =
  /\b(?:changes?|transforms?)\s+([^.;]{1,160}?)\s+(?:characters|units)\s+(?:to|into)\s+(?:a\s+|an\s+)?super\b/gi;
const COST_UPPER_BOUND_PATTERN = /\bcost\s+(\d+)\s+or\s+(?:less|lower)\b/i;
const TYPE_MATCH_PATTERNS = {
  DEX: ['[dex]', ' dex ', 'dex characters', 'dex units'],
  STR: ['[str]', ' str ', 'str characters', 'str units'],
  QCK: ['[qck]', ' qck ', 'qck characters', 'qck units'],
  PSY: ['[psy]', ' psy ', 'psy characters', 'psy units'],
  INT: ['[int]', ' int ', 'int characters', 'int units'],
} as const;

const CHIP_LABELS = {
  atkBoost: 'ATK boost',
  atkDown: 'ATK Down clear',
  bind: 'Bind clear',
  chainBoost: 'Chain boost',
  colorAffinity: 'Color affinity',
  conditional: 'Conditional damage',
  cooldownReduction: 'Cooldown help',
  damageReduction: 'Damage reduction clear',
  defenseDown: 'Defense down',
  despair: 'Despair clear',
  matchingOrbs: 'Matching orbs',
  matchesClass: 'Class fit',
  orbBoost: 'Orb boost',
  orbChange: 'Orb control',
  paralysis: 'Paralysis clear',
  threshold: 'Threshold clear',
} as const;
const TEAM_SUB_SLOT_COUNT = 4;
const REJECTED_CANDIDATE_EXPLANATION_LIMIT = 3;
const AUTO_FILL_LEADER_OPTION_LIMIT = 8;
const AUTO_BUILD_ATTEMPT_PROGRESS_EMIT_INTERVAL = 64;
const MANUAL_PICK_REASON_CHIP = 'Manual pick';
const EXTRA_DROP_LEADER_ABILITY_KEY_SET = new Set(['extra_drop_any', 'extra_drop_guaranteed']);
interface TeamCoverageState {
  burst: Set<AutoBuildBurstRole>;
  consistency: Set<AutoBuildConsistencyRole>;
  utility: Set<AutoBuildUtilityRole>;
  selectedClasses: Set<string>;
  selectedTypes: Set<AutoTeamBuilderType>;
  selectedCharacterTags: Set<string>;
  selectedCharacterNames: Set<string>;
}

interface ActiveLeaderCriteria extends Omit<
  AutoBuildLeaderCriteriaSummary,
  | 'matchingSlots'
  | 'totalSlots'
  | 'allSlotsMatch'
  | 'leaderTierCoverages'
  | 'allLeaderTiersCovered'
> {
  leaders: ActiveLeaderCriteriaLeader[];
}

interface ActiveLeaderCriteriaLeader {
  role: AutoBuildLeaderSlotRole;
  candidate: AutoBuildCandidate;
  branchMode: AutoBuildCaptainBranchMode | null;
  branchSource: AutoBuildCaptainBranchSelection['source'] | null;
}

interface ActiveLeaderSuperEffectScope {
  derivedAllowedClasses: string[];
  derivedAllowedTypes: AutoTeamBuilderType[];
  hasClassRestriction: boolean;
  hasTypeRestriction: boolean;
  isParseable: boolean;
  hasSuperEffects: boolean;
}

interface LeaderPairOption {
  captain: AutoBuildCandidate;
  captainIndex: number;
  friendCaptain: AutoBuildCandidate;
  friendCaptainIndex: number;
}

type BattleRequirementAssignmentMode = 'strict' | 'flexible';

interface AutoTeamBuildAttemptOptions {
  requireLeadersWithoutSuperEffects?: boolean;
  friendCaptainRecords?: CharacterDetailRecord[];
  friendCaptainContext?: PreparedAutoTeamBuildContext;
  autoFillCharacterIds?: number[];
  leaderAutoFillCharacterIds?: number[];
  subAutoFillCharacterIds?: number[];
  battleRequirementAssignmentMode?: BattleRequirementAssignmentMode;
  onProgress?: (progress: AutoBuildAttemptProgressSnapshot) => void;
  /** 1amndjnud7b. Shares the leader-match memo across one roster pass; see its note. */
  rosterPassMemo?: AutoTeamRosterPassMemo;
}

type AutoBuildLeaderPairProgress = Pick<
  AutoBuildAttemptProgressSnapshot,
  | 'currentCaptainId'
  | 'currentCaptainName'
  | 'currentFriendCaptainId'
  | 'currentFriendCaptainName'
  | 'leaderPairIndex'
  | 'totalLeaderPairs'
>;

export interface SubAbilityDemandContext {
  requirements: AutoBuildAbilityRequirement[];
  /** The Captain and the Friend Captain, for effects a sub gets only with them (869fhvfva). */
  crew: AutoBuildCandidate[];
  battleRequirements: AutoBuildBattleRequirement[];
  leaderTagConditionSets: ActiveLeaderCriteria['tagConditionSets'];
  leaderTagConditionPrefix: AutoBuildCandidate[];
  battleAssignmentMode: BattleRequirementAssignmentMode;
}

interface PreparedAutoBuildEffectFacts {
  captainScope: Pick<
    AutoBuildEffectTags['captainScope'],
    | 'allCharacters'
    | 'allowedClasses'
    | 'allowedTypes'
    | 'allowedCharacterTags'
    | 'hasCostRestriction'
    | 'maxAllowedCost'
    | 'hasClassRestriction'
    | 'hasTypeRestriction'
    | 'hasCharacterTagRestriction'
  >;
  specialScope: AutoBuildSpecialScope;
  burstRoles: AutoBuildBurstRole[];
  consistencyRoles: AutoBuildConsistencyRole[];
  utilityRoles: AutoBuildUtilityRole[];
  captainAtkMultiplier: number;
  captainHpMultiplier: number;
  readableCaptainText: boolean;
  hasCaptainCoverageTier: boolean;
  readableSpecialText: boolean;
  readableSailorText: boolean;
}

interface PreparedAutoBuildRecord {
  record: CharacterDetailRecord;
  index: number;
  total: number;
  captainText: string;
  specialText: string;
  sailorText: string;
  combinedText: string;
  classKeys: string[];
  /**
   * 869f63gv6. The class sets the unit can hold, one at a time: `classKeys`, then each form's of a
   * dual or VS unit. Read by the selected-class filter alone - avoid/prefer and super criteria keep
   * the unit's own classes.
   */
  classStateKeys: string[][];
  typeTokens: AutoTeamBuilderType[];
  characterTagKeys: string[];
  demandTagKeys: string[];
  sameCharacterKeys: string[];
  superCriteriaKeys: string[];
  superEffectTexts: string[];
  effectFacts: PreparedAutoBuildEffectFacts;
}

export interface PreparedAutoTeamBuildContext {
  records: PreparedAutoBuildRecord[];
  recordById: Map<number, PreparedAutoBuildRecord>;
}

/*
 * Exported with the two functions below for the parity spec: a rejected sub's preference reason is
 * only honest while it walks the comparator's own order, and nothing else can hold them together.
 */
export interface AutoBuildSubCandidateRank {
  strictBattleGroupPreferenceScore: number;
  demandScore: number;
  leaderTagConditionScore: number;
  strictBattleGroupSpreadScore: number;
  coverageRoleScore: number;
  leaderCriteriaCoveragePreferenceScore: number;
  selectedFilterScore: number;
}

export interface RankedAutoBuildSubCandidate {
  candidate: AutoBuildCandidate;
  rank: AutoBuildSubCandidateRank;
}

interface AutoBuildSubSelectionResult {
  selected: AutoBuildCandidate[];
  rejectedCandidatesByCharacterId: Map<number, AutoBuildRejectedCandidateExplanation[]>;
}

interface BuildSlotExplanationOptions {
  role: AutoBuildSlot['role'];
  input: AutoBuildInput;
  isManualPick: boolean;
  leaderCriteria: ActiveLeaderCriteria;
  leaderSlots: AutoBuildCandidate[];
  battleRequirementAssignmentMode: BattleRequirementAssignmentMode;
  rejectedCandidates?: AutoBuildRejectedCandidateExplanation[];
}

const PREPARED_RECORD_BY_CANDIDATE = new WeakMap<AutoBuildCandidate, PreparedAutoBuildRecord>();

/**
 * 869f63gma. Whether a candidate carries one of the input's avoided or preferred types or classes.
 * Worked out once, when the candidate is built for an attempt's input, because the ranking reads it
 * on every comparison; a candidate built anywhere else is worked out on demand.
 */
interface AvoidPreferCandidateMatch {
  avoided: boolean;
  preferred: boolean;
}

const NO_AVOID_PREFER_MATCH: AvoidPreferCandidateMatch = { avoided: false, preferred: false };
const AVOID_PREFER_MATCH_BY_CANDIDATE = new WeakMap<AutoBuildCandidate, AvoidPreferCandidateMatch>();

function createProgressExclusionCounts(): AutoBuildProgressExclusionCounts {
  return {
    total: 0,
    alreadyUsed: 0,
    duplicateBaseCharacter: 0,
    leaderScope: 0,
    costBudget: 0,
    missingRequiredGroup: 0,
  };
}

function incrementProgressExclusionCount(
  counts: AutoBuildProgressExclusionCounts,
  key: Exclude<keyof AutoBuildProgressExclusionCounts, 'total'>,
  amount = 1,
): void {
  if (amount <= 0) {
    return;
  }

  counts[key] += amount;
  counts.total += amount;
}

function cloneProgressExclusionCounts(
  counts: AutoBuildProgressExclusionCounts,
): AutoBuildProgressExclusionCounts {
  return { ...counts };
}

function emitAttemptProgress(
  onProgress: AutoTeamBuildAttemptOptions['onProgress'] | undefined,
  progress: AutoBuildAttemptProgressSnapshot,
  force = false,
): void {
  if (!onProgress) {
    return;
  }

  if (
    force ||
    progress.completedWorkUnits === 0 ||
    progress.completedWorkUnits >= progress.totalWorkUnits ||
    progress.completedWorkUnits % AUTO_BUILD_ATTEMPT_PROGRESS_EMIT_INTERVAL === 0
  ) {
    const normalizedProgress: AutoBuildAttemptProgressSnapshot = {
      ...progress,
      completedWorkUnits: Math.max(0, progress.completedWorkUnits),
      totalWorkUnits: Math.max(1, progress.totalWorkUnits),
    };

    if (typeof progress.checkedCandidates === 'number') {
      normalizedProgress.checkedCandidates = Math.max(0, progress.checkedCandidates);
    }

    if (typeof progress.totalCandidatesToCheck === 'number') {
      normalizedProgress.totalCandidatesToCheck = Math.max(1, progress.totalCandidatesToCheck);
    }

    if (progress.permanentExclusionCounts) {
      normalizedProgress.permanentExclusionCounts = cloneProgressExclusionCounts(
        progress.permanentExclusionCounts,
      );
    }

    if (progress.currentExclusionCounts) {
      normalizedProgress.currentExclusionCounts = cloneProgressExclusionCounts(
        progress.currentExclusionCounts,
      );
    }

    onProgress(normalizedProgress);
  }
}

function resolvePowerScoreCostBucket(cost: number): number {
  return cost >= 1 && cost <= 65 ? 0 : 1;
}

function compareCharactersByNewestId(
  left: Pick<CharacterDetailRecord, 'id'>,
  right: Pick<CharacterDetailRecord, 'id'>,
): number {
  return right.id - left.id;
}

function compareCandidatesByNewestId(left: AutoBuildCandidate, right: AutoBuildCandidate): number {
  return compareCharactersByNewestId(left.character, right.character);
}

function compareCandidatesByHighestCost(
  left: AutoBuildCandidate,
  right: AutoBuildCandidate,
): number {
  return right.character.cost - left.character.cost;
}

function resolveCaptainAbilityCoverageMode(
  input: Pick<
    AutoBuildInput,
    'requireFullCaptainAbilityCoverage' | 'requireBothLeadersFullCaptainAbilityCoverage'
  >,
): AutoBuildCaptainAbilityCoverageMode {
  return input.requireFullCaptainAbilityCoverage ||
    input.requireBothLeadersFullCaptainAbilityCoverage
    ? 'fullAbilityCoverage'
    : 'simpleBoostScope';
}

function resolveAutoBuildCharacterPowerPreferenceScore(
  character: Pick<CharacterDetailRecord, 'cost' | 'id'>,
): number {
  const { cost, id } = character;

  if (resolvePowerScoreCostBucket(cost) === 0) {
    return cost + id / 1_000_000;
  }

  return -Math.max(cost - 65, 1) + id / 1_000_000;
}

export function resolveAutoBuildTeamPowerPreferenceScore(
  characters: Array<Pick<CharacterDetailRecord, 'cost' | 'id'>>,
): number {
  return characters.reduce(
    (total, character) => total + resolveAutoBuildCharacterPowerPreferenceScore(character),
    0,
  );
}

/**
 * `crew` is the Captain and the Friend Captain, in that order, when the team is known (869fhvfva):
 * then a special effect that needs a captain also counts when that crew meets it - Cora's 20-turn
 * Despair cure under a Corazon captain. Without a crew only `builderAbilities` count, as before.
 */
function candidateMatchesAbilityRequirement(
  candidate: AutoBuildCandidate,
  requirement: AutoBuildAbilityRequirement,
  crew?: readonly AutoBuildCandidate[],
): boolean {
  const sourceScope = normalizeAbilityRequirementSourceScope(requirement.sourceScope);
  const matches = (ability: NormalizedBuilderAbility) =>
    !sourceScope && ability.source === 'captainAbility'
      ? false
      : matchesAbilityRequirement(ability, requirement);

  if (candidate.character.detail.builderAbilities.some(matches)) {
    return true;
  }

  const conditional = candidate.character.detail.conditionalBuilderAbilities;

  if (!conditional?.length || !crew?.length) {
    return false;
  }

  const seats = [crew[0]?.character, crew[1]?.character];
  const leaderSeat = seats.findIndex((seat) => seat?.id === candidate.character.id);
  const seatIndex = leaderSeat >= 0 ? leaderSeat : 2;

  if (seatIndex === 2) {
    seats.push(candidate.character);
  }

  return conditional.some(
    (ability) =>
      matches(ability) && isCaptainConditionMet(ability.captainCondition, seats, seatIndex),
  );
}

function cloneRequiredCharacterGroupsForCoverage(
  groups: AutoBuildRequiredCharacterGroup[],
): AutoBuildRequiredCharacterGroup[] {
  return groups.map((group) => cloneRequiredCharacterGroup(group));
}

function cloneAbilityRequirement(
  requirement: AutoBuildAbilityRequirement,
): AutoBuildAbilityRequirement {
  const slotScope = normalizeAbilityRequirementSlotScope(requirement.slotScope);
  const sourceScope = normalizeAbilityRequirementSourceScope(requirement.sourceScope);
  const minEffectValue = normalizeAbilityRequirementEffectValue(requirement.minEffectValue);
  const effectTargetScope = normalizeAbilityEffectTargetScope(requirement.effectTargetScope);
  const nextRequirement: AutoBuildAbilityRequirement = {
    ...requirement,
    slotTokens: [...requirement.slotTokens],
  };

  if (slotScope === 'any') {
    delete nextRequirement.slotScope;
  } else {
    nextRequirement.slotScope = slotScope;
  }

  if (sourceScope) {
    nextRequirement.sourceScope = sourceScope;
  } else {
    delete nextRequirement.sourceScope;
  }

  if (minEffectValue !== null) {
    nextRequirement.minEffectValue = minEffectValue;
  } else {
    delete nextRequirement.minEffectValue;
  }

  if (effectTargetScope !== 'any') {
    nextRequirement.effectTargetScope = effectTargetScope;
  } else {
    delete nextRequirement.effectTargetScope;
  }

  return nextRequirement;
}

/**
 * `crewAbilities`, one list per character in the same order, are the abilities each has in this
 * crew (869fhvfva: a captain-conditional effect the crew meets included); without it, a
 * character's own `builderAbilities`.
 */
export function buildAutoBuildAbilityCoverageBreakdown(
  characters: CharacterDetailRecord[],
  crewAbilities?: readonly (readonly NormalizedBuilderAbility[])[],
): AutoBuildAbilityCoverageBreakdown {
  const abilityMap = new Map<string, AutoBuildAbilityCoverageBreakdownItem>();

  characters.forEach((character, characterIndex) => {
    (crewAbilities?.[characterIndex] ?? character.detail.builderAbilities)
      .filter((ability) => ability.source !== 'captainAbility')
      .forEach((ability) => {
        const existing = abilityMap.get(ability.key);

        if (existing) {
          if (!existing.characterIds.includes(character.id)) {
            existing.characterIds.push(character.id);
            existing.count += 1;
          }
          return;
        }

        abilityMap.set(ability.key, {
          key: ability.key,
          label: ability.label,
          count: 1,
          characterIds: [character.id],
        });
      });
  });

  const sortedAbilities = [...abilityMap.values()].sort((left, right) => {
    if (right.count !== left.count) {
      return right.count - left.count;
    }

    return left.label.localeCompare(right.label);
  });

  return {
    distinctAbilityCount: sortedAbilities.length,
    allAbilities: sortedAbilities,
    uniqueAbilities: sortedAbilities.filter((ability) => ability.count === 1),
    duplicateAbilities: sortedAbilities.filter((ability) => ability.count > 1),
  };
}

export { resolveCharacterPartyConflictKeys };

function resolveCandidateSameCharacterKeys(candidate: AutoBuildCandidate): string[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.sameCharacterKeys ??
    resolveCharacterSameCharacterKeys(candidate.character)
  );
}

export function normalizeAutoBuildCharacterMatchKey(value: string): string {
  return normalizePartyConflictKey(
    value
      .replace(/^\[([^\]]+)\]$/, '$1')
      .replace(/\bcharacters?\b$/i, '')
      .replace(/\bunits?\b$/i, ''),
  );
}

function normalizeSuperCriteriaKey(value: string): string {
  return normalizeAutoBuildCharacterMatchKey(value);
}

function resolveCharacterSuperCriteriaKeys(character: CharacterDetailRecord): string[] {
  const characterTags = Array.isArray(character.detail.characterTags)
    ? character.detail.characterTags
    : [];
  const searchableText = [
    character.name,
    character.searchText ?? '',
    character.primaryClass,
    character.secondaryClass ?? '',
    character.type,
    ...character.classes,
    ...characterTags,
  ];

  return [
    ...new Set(
      [...resolveCharacterPartyConflictKeys(character), ...searchableText]
        .flatMap((value) =>
          String(value ?? '')
            .split(',')
            .map((entry) => normalizeSuperCriteriaKey(entry)),
        )
        .filter((value) => value.length > 0),
    ),
  ];
}

function resolveCandidateSuperCriteriaKeys(candidate: AutoBuildCandidate): string[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.superCriteriaKeys ??
    resolveCharacterSuperCriteriaKeys(candidate.character)
  );
}

function resolveCandidateTypeTokens(candidate: AutoBuildCandidate): AutoTeamBuilderType[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.typeTokens ??
    resolveCharacterTypeTokens(candidate.character.type)
  );
}

function resolveCandidateClassKeys(candidate: AutoBuildCandidate): string[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.classKeys ??
    candidate.character.classes.map((characterClass) => characterClass.toLowerCase())
  );
}

function resolveCandidateCharacterTagKeys(candidate: AutoBuildCandidate): string[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.characterTagKeys ??
    (candidate.character.detail.characterTags ?? []).map((tag) => normalizeCaptainTagKey(tag))
  );
}

function resolveCandidateDemandTagKeys(candidate: AutoBuildCandidate): string[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.demandTagKeys ??
    (candidate.character.detail.characterTags ?? []).map((tag) => normalizeTagKeyForDemand(tag))
  );
}

function candidateMatchesSuperCriteriaCharacterOption(
  candidate: AutoBuildCandidate,
  option: { acceptedKeys: string[] },
): boolean {
  const candidateKeys = resolveCandidateSuperCriteriaKeys(candidate);

  return option.acceptedKeys.some((acceptedKey) => {
    const normalizedAcceptedKey = normalizeSuperCriteriaKey(acceptedKey);

    return candidateKeys.some(
      (candidateKey) =>
        candidateKey === normalizedAcceptedKey || candidateKey.includes(normalizedAcceptedKey),
    );
  });
}

function candidateMatchesSuperCriteriaClassOrTypeBranch(
  candidate: AutoBuildCandidate,
  branch: {
    allowedClasses?: string[];
    allowedTypes?: string[];
    requiredClasses?: string[];
    requiredTypes?: string[];
  },
): boolean {
  const allowedClasses = branch.allowedClasses ?? branch.requiredClasses ?? [];
  const allowedTypes = branch.allowedTypes ?? branch.requiredTypes ?? [];
  const classKeys = resolveCandidateClassKeys(candidate);
  const matchesClass =
    allowedClasses.length > 0 &&
    allowedClasses.some((allowedClass) =>
      classKeys.includes(allowedClass.toLowerCase()),
    );
  const characterTypes = resolveCandidateTypeTokens(candidate);
  const matchesType =
    allowedTypes.length > 0
      ? characterTypes.some((type) =>
          allowedTypes.some((allowedType) => allowedType.toLowerCase() === type.toLowerCase()),
        )
      : false;

  return matchesClass || matchesType;
}

function countSatisfiedCharacterOptions(
  candidates: AutoBuildCandidate[],
  branch: Extract<SuperCriteriaBranch, { branchType: 'character_count_any' }>,
): number {
  const options = branch.options;

  if (branch.matchMode === 'any_candidate') {
    return candidates.filter((candidate) =>
      options.some((option) => candidateMatchesSuperCriteriaCharacterOption(candidate, option)),
    ).length;
  }

  const remainingOptions = [...options];
  let matches = 0;

  for (const candidate of candidates) {
    const matchIndex = remainingOptions.findIndex((option) =>
      candidateMatchesSuperCriteriaCharacterOption(candidate, option),
    );

    if (matchIndex === -1) {
      continue;
    }

    remainingOptions.splice(matchIndex, 1);
    matches += 1;
  }

  return matches;
}

function countMatchingSuperCriteriaBranchCandidates(
  candidates: AutoBuildCandidate[],
  branch: Extract<SuperCriteriaBranch, { branchType: 'class_or_type_count_any' }>,
): number {
  return candidates.filter((candidate) =>
    candidateMatchesSuperCriteriaClassOrTypeBranch(candidate, branch),
  ).length;
}

function countSatisfiedPresenceRequirements(
  candidates: AutoBuildCandidate[],
  branch: Extract<SuperCriteriaBranch, { branchType: 'class_or_type_presence_all' }>,
): number {
  const satisfiedClasses = new Set<string>();
  const satisfiedTypes = new Set<string>();

  candidates.forEach((candidate) => {
    resolveCandidateClassKeys(candidate).forEach((characterClassKey) => {
      if (
        branch.requiredClasses.some(
          (requiredClass) => requiredClass.toLowerCase() === characterClassKey,
        )
      ) {
        satisfiedClasses.add(characterClassKey);
      }
    });
    resolveCandidateTypeTokens(candidate).forEach((type) => {
      if (
        branch.requiredTypes.some(
          (requiredType) => requiredType.toLowerCase() === type.toLowerCase(),
        )
      ) {
        satisfiedTypes.add(type.toLowerCase());
      }
    });
  });

  const matchedClassCount = branch.requiredClasses.filter((requiredClass) =>
    satisfiedClasses.has(requiredClass.toLowerCase()),
  ).length;
  const matchedTypeCount = branch.requiredTypes.filter((requiredType) =>
    satisfiedTypes.has(requiredType.toLowerCase()),
  ).length;

  return matchedClassCount + matchedTypeCount;
}

function branchSatisfiedByCandidates(
  branch: SuperCriteriaBranch,
  candidates: AutoBuildCandidate[],
): boolean {
  if (branch.branchType === 'character_count_any') {
    return countSatisfiedCharacterOptions(candidates, branch) >= branch.requiredCount;
  }

  if (branch.branchType === 'class_or_type_count_any') {
    return countMatchingSuperCriteriaBranchCandidates(candidates, branch) >= branch.requiredCount;
  }

  return (
    countSatisfiedPresenceRequirements(candidates, branch) >=
    branch.requiredClasses.length + branch.requiredTypes.length
  );
}

function superCriteriaSatisfied(
  superUnit: AutoBuildCandidate,
  candidates: AutoBuildCandidate[],
  isLeader: boolean,
): boolean {
  const criteria = superUnit.character.detail.superSpecialCriteria;

  if (!canCriteriaBeSatisfiedInSlot(criteria, isLeader)) {
    return false;
  }

  if (!criteria) {
    return true;
  }

  const uniqueCandidates = resolveUniqueCandidates(candidates);
  const eligibleCandidates = criteria.excludesSelf
    ? uniqueCandidates.filter((candidate) => candidate.character.id !== superUnit.character.id)
    : uniqueCandidates;

  return criteria.rosterBranches.some((branch) =>
    branchSatisfiedByCandidates(branch, eligibleCandidates),
  );
}

function superTandemCriteriaSatisfied(
  superUnit: AutoBuildCandidate,
  candidates: AutoBuildCandidate[],
  isLeader: boolean,
): boolean {
  const criteria = superUnit.character.detail.superTandemData?.criteria ?? null;

  if (!canCriteriaBeSatisfiedInSlot(criteria, isLeader)) {
    return false;
  }

  if (!criteria) {
    return true;
  }

  const uniqueCandidates = resolveUniqueCandidates(candidates);
  const eligibleCandidates = criteria.excludesSelf
    ? uniqueCandidates.filter((candidate) => candidate.character.id !== superUnit.character.id)
    : uniqueCandidates;

  return criteria.rosterBranches.some((branch) =>
    branchSatisfiedByCandidates(branch, eligibleCandidates),
  );
}

function canCriteriaBeSatisfiedInSlot(
  criteria: NormalizedSuperSpecialCriteria | null | undefined,
  isLeader: boolean,
): boolean {
  if (!criteria) {
    return true;
  }

  if (criteria.parserStatus === 'non_roster_only' || criteria.parserStatus === 'unsupported') {
    return false;
  }

  if (criteria.requiresCaptain && !isLeader) {
    return false;
  }

  return criteria.rosterBranches.length > 0;
}

function canCandidateJoinStrictSuperCriteriaSearch(
  candidate: AutoBuildCandidate,
  leaderSlots: AutoBuildCandidate[],
  enabled: boolean,
): boolean {
  if (!enabled || !hasCandidateSuperSpecialCriteria(candidate)) {
    return true;
  }

  const isLeader = leaderSlots.some((leader) => leader.character.id === candidate.character.id);

  return canCriteriaBeSatisfiedInSlot(candidate.character.detail.superSpecialCriteria, isLeader);
}

function canCandidateJoinStrictSuperTandemCriteriaSearch(
  candidate: AutoBuildCandidate,
  leaderSlots: AutoBuildCandidate[],
  enabled: boolean,
): boolean {
  if (!enabled || !hasCandidateSuperTandemCriteria(candidate)) {
    return true;
  }

  const isLeader = leaderSlots.some((leader) => leader.character.id === candidate.character.id);

  return canCriteriaBeSatisfiedInSlot(
    candidate.character.detail.superTandemData?.criteria,
    isLeader,
  );
}

function canCandidateJoinStrictActivationCriteriaSearch(
  candidate: AutoBuildCandidate,
  leaderSlots: AutoBuildCandidate[],
  input: AutoBuildInput,
): boolean {
  return (
    canCandidateJoinStrictSuperCriteriaSearch(
      candidate,
      leaderSlots,
      input.requireLeaderSuperSpecialCriteria,
    ) &&
    canCandidateJoinStrictSuperTandemCriteriaSearch(
      candidate,
      leaderSlots,
      input.requireSuperTandemCriteria,
    )
  );
}

function areActiveSuperCriteriaSatisfied(
  leaderSlots: AutoBuildCandidate[],
  teamCandidates: AutoBuildCandidate[],
  enabled: boolean,
): boolean {
  if (!enabled) {
    return true;
  }

  const leaderIds = new Set(leaderSlots.map((leader) => leader.character.id));

  return resolveUniqueCandidates(teamCandidates)
    .filter((candidate) => hasCandidateSuperSpecialCriteria(candidate))
    .every((candidate) =>
      superCriteriaSatisfied(candidate, teamCandidates, leaderIds.has(candidate.character.id)),
    );
}

function areActiveSuperTandemCriteriaSatisfied(
  leaderSlots: AutoBuildCandidate[],
  teamCandidates: AutoBuildCandidate[],
  enabled: boolean,
): boolean {
  if (!enabled) {
    return true;
  }

  const leaderIds = new Set(leaderSlots.map((leader) => leader.character.id));

  return resolveUniqueCandidates(teamCandidates)
    .filter((candidate) => hasCandidateSuperTandemCriteria(candidate))
    .every((candidate) =>
      superTandemCriteriaSatisfied(
        candidate,
        teamCandidates,
        leaderIds.has(candidate.character.id),
      ),
    );
}

function areActiveActivationCriteriaSatisfied(
  leaderSlots: AutoBuildCandidate[],
  teamCandidates: AutoBuildCandidate[],
  input: AutoBuildInput,
): boolean {
  return (
    areActiveSuperCriteriaSatisfied(
      leaderSlots,
      teamCandidates,
      input.requireLeaderSuperSpecialCriteria,
    ) &&
    areActiveSuperTandemCriteriaSatisfied(
      leaderSlots,
      teamCandidates,
      input.requireSuperTandemCriteria,
    )
  );
}

/**
 * Whether a finished team actually satisfies the leader super-effect scope the caller asked
 * for. Needed because the fallback planner bakes `requireAllSlotsInLeaderSuperEffectScope:
 * false` into every subset attempt whenever the constraint is relaxable, so the attempt's own
 * input says nothing about whether the constraint was really given up. Reporting from the
 * attempt's permission rather than its outcome told users a scope had been ignored while
 * handing them a team that satisfied it - see the Lane D run 3 finding.
 *
 * Mirrors `resolveUnsatisfiedSuperSpecialCriteriaCharacterNames` in shape: it works from the
 * finished slots, not from internal candidate state.
 */
export function teamMatchesRequestedLeaderSuperEffectScope(
  slots: AutoBuildSlot[],
  input: AutoBuildInput,
): boolean {
  const requiredSlots = resolveRequiredLeaderSuperEffectMatchingSlots(input);

  if (requiredSlots === null) {
    return true;
  }

  const candidates = slots.map((slot, index) =>
    buildAutoBuildCandidate(slot.character, input, index, slots.length),
  );
  const leaderCandidates = candidates.filter((_, index) => slots[index]?.role !== 'sub');
  const leaderSuperEffectScope = resolveActiveLeaderSuperEffectScope(leaderCandidates);

  if (!leaderSuperEffectScope.isParseable) {
    return false;
  }

  return countLeaderSuperEffectScopeMatches(candidates, leaderSuperEffectScope) >= requiredSlots;
}

export function resolveUnsatisfiedSuperSpecialCriteriaCharacterNames(
  slots: AutoBuildSlot[],
  input: AutoBuildInput,
): string[] {
  const candidates = slots.map((slot, index) =>
    buildAutoBuildCandidate(slot.character, input, index, slots.length),
  );
  const leaderIds = new Set(
    slots
      .filter((slot) => slot.role === 'captain' || slot.role === 'friendCaptain')
      .map((slot) => slot.character.id),
  );

  return [
    ...new Set(
      resolveUniqueCandidates(candidates)
        .filter((candidate) => hasCandidateSuperSpecialCriteria(candidate))
        .filter(
          (candidate) =>
            !superCriteriaSatisfied(candidate, candidates, leaderIds.has(candidate.character.id)),
        )
        .map((candidate) => candidate.character.name),
    ),
  ];
}

export function resolveUnsatisfiedSuperTandemCriteriaCharacterNames(
  slots: AutoBuildSlot[],
  input: AutoBuildInput,
): string[] {
  const candidates = slots.map((slot, index) =>
    buildAutoBuildCandidate(slot.character, input, index, slots.length),
  );
  const leaderIds = new Set(
    slots
      .filter((slot) => slot.role === 'captain' || slot.role === 'friendCaptain')
      .map((slot) => slot.character.id),
  );

  return [
    ...new Set(
      resolveUniqueCandidates(candidates)
        .filter((candidate) => hasCandidateSuperTandemCriteria(candidate))
        .filter(
          (candidate) =>
            !superTandemCriteriaSatisfied(
              candidate,
              candidates,
              leaderIds.has(candidate.character.id),
            ),
        )
        .map((candidate) => candidate.character.name),
    ),
  ];
}

function hasAnyPartyConflictKey(
  candidate: AutoBuildCandidate,
  usedPartyConflictKeys: Set<string>,
): boolean {
  return resolveCandidateSameCharacterKeys(candidate).some((key) => usedPartyConflictKeys.has(key));
}

function addCandidatePartyConflictKeys(
  usedPartyConflictKeys: Set<string>,
  candidate: AutoBuildCandidate,
): void {
  resolveCandidateSameCharacterKeys(candidate).forEach((key) => usedPartyConflictKeys.add(key));
}

function isExtraDropLeaderAbilityRequirement(requirement: AutoBuildAbilityRequirement): boolean {
  return EXTRA_DROP_LEADER_ABILITY_KEY_SET.has(requirement.abilityKey);
}

function isIgnoredCaptainAbilityRequirement(requirement: AutoBuildAbilityRequirement): boolean {
  return normalizeAbilityRequirementSourceScope(requirement.sourceScope) === 'captainAbility';
}

function filterIgnoredCaptainAbilityRequirements(
  requirements: AutoBuildAbilityRequirement[],
): AutoBuildAbilityRequirement[] {
  return requirements.filter((requirement) => !isIgnoredCaptainAbilityRequirement(requirement));
}

function filterIgnoredCaptainAbilityRequirementGroups(
  groups: AutoBuildRequiredCharacterGroup[],
): AutoBuildRequiredCharacterGroup[] {
  return groups
    .map((group) => ({
      ...group,
      abilities: filterIgnoredCaptainAbilityRequirements(group.abilities),
    }))
    .filter((group) => group.abilities.length > 0);
}

function filterIgnoredCaptainAbilityBattleRequirements(
  battles: AutoBuildBattleRequirement[] | undefined,
): AutoBuildBattleRequirement[] {
  return cloneBattleRequirements(battles)
    .map((battle) => ({
      ...battle,
      requiredCharacterGroups: filterIgnoredCaptainAbilityRequirementGroups(
        battle.requiredCharacterGroups,
      ),
    }))
    .filter((battle) => battle.requiredCharacterGroups.length > 0);
}

function isLeaderScopedAbilityRequirement(requirement: AutoBuildAbilityRequirement): boolean {
  return (
    normalizeAbilityRequirementSlotScope(requirement.slotScope) === 'leader' ||
    normalizeAbilityRequirementSourceScope(requirement.sourceScope) === 'captainAbility' ||
    isExtraDropLeaderAbilityRequirement(requirement)
  );
}

function resolveAbilityRequirementCandidatePool(
  candidates: AutoBuildCandidate[],
  requirement: AutoBuildAbilityRequirement,
  leaderCandidates: AutoBuildCandidate[],
): AutoBuildCandidate[] {
  if (isLeaderScopedAbilityRequirement(requirement)) {
    return leaderCandidates;
  }

  if (normalizeAbilityRequirementSlotScope(requirement.slotScope) !== 'sub') {
    return candidates;
  }

  return candidates.filter((candidate) => !leaderCandidates.includes(candidate));
}

function candidateCanSatisfyAbilityRequirementInSlot(
  candidate: AutoBuildCandidate,
  requirement: AutoBuildAbilityRequirement,
  leaderCandidates: AutoBuildCandidate[],
): boolean {
  if (!candidateMatchesAbilityRequirement(candidate, requirement, leaderCandidates)) {
    return false;
  }

  const isLeader = leaderCandidates.includes(candidate);

  if (isLeaderScopedAbilityRequirement(requirement)) {
    return isLeader;
  }

  if (normalizeAbilityRequirementSlotScope(requirement.slotScope) === 'sub') {
    return !isLeader;
  }

  return true;
}

function candidateMatchesRequiredCharacterGroup(
  candidate: AutoBuildCandidate,
  group: AutoBuildRequiredCharacterGroup,
  leaderCandidates: AutoBuildCandidate[],
): boolean {
  const abilities = filterIgnoredCaptainAbilityRequirements(group.abilities);

  return (
    abilities.length > 0 &&
    abilities.every((requirement) =>
      candidateCanSatisfyAbilityRequirementInSlot(candidate, requirement, leaderCandidates),
    )
  );
}

function resolveMatchedRequiredCharacterGroupIndexes(
  candidates: AutoBuildCandidate[],
  groups: AutoBuildRequiredCharacterGroup[],
  leaderCandidates: AutoBuildCandidate[],
): Set<number> {
  const groupOrder = groups
    .map((group, index) => ({ group, index }))
    .sort(
      (left, right) =>
        right.group.abilities.length - left.group.abilities.length || left.index - right.index,
    );
  const candidateAssignment = new Map<number, number>();

  const assignGroup = (groupOrderIndex: number, visitedCandidateIndexes: Set<number>): boolean => {
    const groupEntry = groupOrder[groupOrderIndex];

    if (!groupEntry) {
      return false;
    }

    for (let candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
      if (visitedCandidateIndexes.has(candidateIndex)) {
        continue;
      }

      const candidate = candidates[candidateIndex];

      if (
        !candidate ||
        !candidateMatchesRequiredCharacterGroup(candidate, groupEntry.group, leaderCandidates)
      ) {
        continue;
      }

      visitedCandidateIndexes.add(candidateIndex);
      const assignedGroupIndex = candidateAssignment.get(candidateIndex);

      if (
        assignedGroupIndex === undefined ||
        assignGroup(assignedGroupIndex, visitedCandidateIndexes)
      ) {
        candidateAssignment.set(candidateIndex, groupOrderIndex);
        return true;
      }
    }

    return false;
  };

  for (let groupOrderIndex = 0; groupOrderIndex < groupOrder.length; groupOrderIndex += 1) {
    assignGroup(groupOrderIndex, new Set<number>());
  }

  return new Set(
    [...candidateAssignment.values()].map((groupOrderIndex) => groupOrder[groupOrderIndex]!.index),
  );
}

function resolveLeaderScopedAbilityRequirements(
  requirements: AutoBuildAbilityRequirement[],
): AutoBuildAbilityRequirement[] {
  return requirements.filter((requirement) => isLeaderScopedAbilityRequirement(requirement));
}

function leaderSatisfiesAbilityRequirement(
  leader: AutoBuildCandidate,
  requirement: AutoBuildAbilityRequirement,
  crew?: readonly AutoBuildCandidate[],
): boolean {
  return candidateMatchesAbilityRequirement(leader, requirement, crew);
}

function leadersSatisfyAbilityRequirement(
  leaders: AutoBuildCandidate[],
  requirement: AutoBuildAbilityRequirement,
): boolean {
  return (
    leaders.length > 0 &&
    leaders.some((leader) => leaderSatisfiesAbilityRequirement(leader, requirement, leaders))
  );
}

interface AbilityRequirementDemand {
  requirement: AutoBuildAbilityRequirement;
  requirementIndex: number;
  demandIndex: number;
}

function buildAbilityRequirementDemandGroupKey(requirement: AutoBuildAbilityRequirement): string {
  return [
    requirement.abilityKey.trim(),
    normalizeAbilityRequirementSlotScope(requirement.slotScope),
    normalizeAbilityRequirementSourceScope(requirement.sourceScope) ?? 'any',
    normalizeAbilityRequirementEffectValue(requirement.minEffectValue) ?? 'none',
    normalizeAbilityEffectTargetScope(requirement.effectTargetScope),
  ].join('|');
}

function compareAbilityRequirementDemandStrictness(
  left: AbilityRequirementDemand,
  right: AbilityRequirementDemand,
): number {
  const leftTurns = left.requirement.minTurns ?? 0;
  const rightTurns = right.requirement.minTurns ?? 0;

  return (
    rightTurns - leftTurns ||
    (right.requirement.minEffectValue ?? 0) - (left.requirement.minEffectValue ?? 0) ||
    right.requirement.slotTokens.length - left.requirement.slotTokens.length ||
    right.requirement.slotTokens.join(',').localeCompare(left.requirement.slotTokens.join(',')) ||
    left.requirementIndex - right.requirementIndex ||
    left.demandIndex - right.demandIndex
  );
}

function resolveMatchedAbilityDemandIndexes(
  demands: AbilityRequirementDemand[],
  candidates: AutoBuildCandidate[],
  crew?: readonly AutoBuildCandidate[],
): Set<number> {
  const orderedDemands = [...demands].sort(compareAbilityRequirementDemandStrictness);
  const candidateAssignment = new Map<number, number>();

  const assignDemand = (
    demandOrderIndex: number,
    visitedCandidateIndexes: Set<number>,
  ): boolean => {
    const demand = orderedDemands[demandOrderIndex];

    if (!demand) {
      return false;
    }

    for (let candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
      if (visitedCandidateIndexes.has(candidateIndex)) {
        continue;
      }

      const candidate = candidates[candidateIndex];

      if (!candidate || !candidateMatchesAbilityRequirement(candidate, demand.requirement, crew)) {
        continue;
      }

      visitedCandidateIndexes.add(candidateIndex);
      const assignedDemandIndex = candidateAssignment.get(candidateIndex);

      if (
        assignedDemandIndex === undefined ||
        assignDemand(assignedDemandIndex, visitedCandidateIndexes)
      ) {
        candidateAssignment.set(candidateIndex, demandOrderIndex);
        return true;
      }
    }

    return false;
  };

  for (let demandOrderIndex = 0; demandOrderIndex < orderedDemands.length; demandOrderIndex += 1) {
    assignDemand(demandOrderIndex, new Set<number>());
  }

  return new Set(
    [...candidateAssignment.values()].map((demandOrderIndex) => {
      const demand = orderedDemands[demandOrderIndex]!;

      return demand.demandIndex;
    }),
  );
}

function resolveMatchedTeamAbilityRequirementIndexes(
  candidates: AutoBuildCandidate[],
  requirements: AutoBuildAbilityRequirement[],
  leaderCandidates: AutoBuildCandidate[],
): Set<number> {
  const demandGroups = new Map<string, AbilityRequirementDemand[]>();
  let demandIndex = 0;

  requirements.forEach((requirement, requirementIndex) => {
    const groupKey = buildAbilityRequirementDemandGroupKey(requirement);
    const demands = demandGroups.get(groupKey) ?? [];

    for (let index = 0; index < requirement.requiredCharacterCount; index += 1) {
      demands.push({
        requirement,
        requirementIndex,
        demandIndex,
      });
      demandIndex += 1;
    }

    demandGroups.set(groupKey, demands);
  });

  const matchedRequirementIndexes = new Set<number>();

  for (const demands of demandGroups.values()) {
    const [firstDemand] = demands;

    if (!firstDemand) {
      continue;
    }

    const candidatePool = resolveAbilityRequirementCandidatePool(
      candidates,
      firstDemand.requirement,
      leaderCandidates,
    );
    const matchedDemandIndexes = resolveMatchedAbilityDemandIndexes(
      demands,
      candidatePool,
      leaderCandidates,
    );
    const matchedCountsByRequirement = new Map<number, number>();

    for (const demand of demands) {
      if (!matchedDemandIndexes.has(demand.demandIndex)) {
        continue;
      }

      matchedCountsByRequirement.set(
        demand.requirementIndex,
        (matchedCountsByRequirement.get(demand.requirementIndex) ?? 0) + 1,
      );
    }

    for (const demand of demands) {
      if (
        (matchedCountsByRequirement.get(demand.requirementIndex) ?? 0) >=
        demand.requirement.requiredCharacterCount
      ) {
        matchedRequirementIndexes.add(demand.requirementIndex);
      }
    }
  }

  return matchedRequirementIndexes;
}

function resolveAbilityCoverage(
  candidates: AutoBuildCandidate[],
  requirements: AutoBuildAbilityRequirement[],
  leaderCandidates: AutoBuildCandidate[] = [],
): AutoBuildAbilityCoverageState & { matchesAll: boolean } {
  const activeRequirements = requirements;

  if (!activeRequirements.length) {
    return {
      requested: [],
      matched: [],
      missing: [],
      matchesAll: true,
    };
  }

  const teamRequirementIndexes = activeRequirements
    .map((requirement, index) => ({ requirement, index }))
    .filter(({ requirement }) => !isExtraDropLeaderAbilityRequirement(requirement));
  const matchedTeamRequirementIndexes = resolveMatchedTeamAbilityRequirementIndexes(
    candidates,
    teamRequirementIndexes.map(({ requirement }) => requirement),
    leaderCandidates,
  );
  const matchedRequirementIndexes = new Set<number>();

  activeRequirements.forEach((requirement, requirementIndex) => {
    if (isExtraDropLeaderAbilityRequirement(requirement)) {
      if (leadersSatisfyAbilityRequirement(leaderCandidates, requirement)) {
        matchedRequirementIndexes.add(requirementIndex);
      }

      return;
    }

    const teamRequirementIndex = teamRequirementIndexes.findIndex(
      ({ index }) => index === requirementIndex,
    );

    if (matchedTeamRequirementIndexes.has(teamRequirementIndex)) {
      matchedRequirementIndexes.add(requirementIndex);
    }
  });
  const matched = activeRequirements.filter((_, index) => matchedRequirementIndexes.has(index));
  const missing = activeRequirements.filter((_, index) => !matchedRequirementIndexes.has(index));

  return {
    requested: activeRequirements.map((requirement) => cloneAbilityRequirement(requirement)),
    matched: matched.map((requirement) => cloneAbilityRequirement(requirement)),
    missing: missing.map((requirement) => cloneAbilityRequirement(requirement)),
    matchesAll: missing.length === 0,
  };
}

function resolveRequiredCharacterGroupCoverage(
  candidates: AutoBuildCandidate[],
  groups: AutoBuildRequiredCharacterGroup[],
  leaderCandidates: AutoBuildCandidate[] = [],
): AutoBuildCoverageSummary['requiredCharacterGroups'] {
  const activeGroups = filterIgnoredCaptainAbilityRequirementGroups(groups);

  if (!activeGroups.length) {
    return {
      requested: [],
      matched: [],
      missing: [],
      matchesAll: true,
    };
  }

  const matchedIndexes = resolveMatchedRequiredCharacterGroupIndexes(
    candidates,
    activeGroups,
    leaderCandidates,
  );
  const matched = activeGroups.filter((_, index) => matchedIndexes.has(index));
  const missing = activeGroups.filter((_, index) => !matchedIndexes.has(index));

  return {
    requested: cloneRequiredCharacterGroupsForCoverage(activeGroups),
    matched: cloneRequiredCharacterGroupsForCoverage(matched),
    missing: cloneRequiredCharacterGroupsForCoverage(missing),
    matchesAll: missing.length === 0,
  };
}

function canAssignBattleGroups(
  candidates: AutoBuildCandidate[],
  groups: AutoBuildRequiredCharacterGroup[],
  leaderCandidates: AutoBuildCandidate[],
  globallyUsedCandidateIndexes: Set<number>,
  assignmentMode: BattleRequirementAssignmentMode,
): Set<number> | null {
  if (!groups.length) {
    return new Set<number>();
  }

  const orderedGroups = groups
    .map((group, index) => ({ group, index }))
    .sort(
      (left, right) =>
        right.group.abilities.length - left.group.abilities.length || left.index - right.index,
    );

  const assignGroup = (
    groupIndex: number,
    battleUsedCandidateIndexes: Set<number>,
  ): Set<number> | null => {
    const groupEntry = orderedGroups[groupIndex];

    if (!groupEntry) {
      return battleUsedCandidateIndexes;
    }

    for (let candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
      if (
        globallyUsedCandidateIndexes.has(candidateIndex) ||
        (assignmentMode === 'strict' && battleUsedCandidateIndexes.has(candidateIndex))
      ) {
        continue;
      }

      const candidate = candidates[candidateIndex];

      if (
        !candidate ||
        !candidateMatchesRequiredCharacterGroup(candidate, groupEntry.group, leaderCandidates)
      ) {
        continue;
      }

      const nextUsed = new Set(battleUsedCandidateIndexes);
      nextUsed.add(candidateIndex);
      const assigned = assignGroup(groupIndex + 1, nextUsed);

      if (assigned) {
        return assigned;
      }
    }

    return null;
  };

  return assignGroup(0, new Set<number>());
}

function resolveBattleRequirementCoverage(
  candidates: AutoBuildCandidate[],
  battles: AutoBuildBattleRequirement[] | undefined,
  leaderCandidates: AutoBuildCandidate[] = [],
  assignmentMode: BattleRequirementAssignmentMode = 'flexible',
): NonNullable<AutoBuildCoverageSummary['battleRequirements']> {
  const requested = filterIgnoredCaptainAbilityBattleRequirements(battles);

  if (!requested.length) {
    return {
      requested: [],
      matched: [],
      missing: [],
      matchesAll: true,
    };
  }

  const matchedIndexes = new Set<number>();
  const globallyUsedCandidateIndexes = new Set<number>();

  requested.forEach((battle, battleIndex) => {
    const battleUsedIndexes = canAssignBattleGroups(
      candidates,
      battle.requiredCharacterGroups,
      leaderCandidates,
      globallyUsedCandidateIndexes,
      assignmentMode,
    );

    if (!battleUsedIndexes) {
      return;
    }

    matchedIndexes.add(battleIndex);
    battleUsedIndexes.forEach((candidateIndex) => globallyUsedCandidateIndexes.add(candidateIndex));
  });

  const matched = requested.filter((_, index) => matchedIndexes.has(index));
  const missing = requested.filter((_, index) => !matchedIndexes.has(index));

  return {
    requested,
    matched: cloneBattleRequirements(matched),
    missing: cloneBattleRequirements(missing),
    matchesAll: missing.length === 0,
  };
}

export function buildAutoTeamResult(
  records: CharacterDetailRecord[],
  input: AutoBuildInput,
  options: AutoTeamBuildAttemptOptions = {},
): AutoBuildCoreResult | null {
  return buildAutoTeamResultFromPreparedContext(
    prepareAutoTeamBuildContext(records, {
      forceIncludeRecordIds: resolveRequiredManualCharacterIds(input.manualSlots),
      rosterPassMemo: options.rosterPassMemo,
    }),
    input,
    options,
  );
}

export interface PrepareAutoTeamBuildContextOptions {
  forceIncludeRecordIds?: readonly number[];
  /** 1amndjnud7b. Reuses each record's preparation across one roster pass; see its note. */
  rosterPassMemo?: AutoTeamRosterPassMemo;
}

export function prepareAutoTeamBuildContext(
  records: CharacterDetailRecord[],
  options: PrepareAutoTeamBuildContextOptions = {},
): PreparedAutoTeamBuildContext {
  const forceIncludeRecordIds = new Set(options.forceIncludeRecordIds ?? []);
  const preparedRecords = records
    .map((record) =>
      prepareAutoBuildRecordText(record, forceIncludeRecordIds, options.rosterPassMemo),
    )
    .filter((record): record is Omit<PreparedAutoBuildRecord, 'index' | 'total'> => Boolean(record))
    .map((record, index, values) => ({
      ...record,
      index,
      total: values.length,
    }));

  return {
    records: preparedRecords,
    recordById: new Map(preparedRecords.map((record) => [record.record.id, record] as const)),
  };
}

export function resolveRequiredManualCharacterIds(
  manualSlots: readonly AutoBuildManualSlotSelection[],
): number[] {
  return [
    ...new Set(
      manualSlots
        .map((slot) => slot.requiredCharacterId ?? null)
        .filter(
          (characterId): characterId is number =>
            characterId !== null && Number.isInteger(characterId) && characterId > 0,
        ),
    ),
  ];
}

export function buildAutoTeamResultFromPreparedContext(
  context: PreparedAutoTeamBuildContext,
  input: AutoBuildInput,
  options: AutoTeamBuildAttemptOptions = {},
): AutoBuildCoreResult | null {
  const usableRecords = context.records;

  if (!usableRecords.length) {
    return null;
  }

  emitAttemptProgress(
    options.onProgress,
    {
      completedWorkUnits: 0,
      totalWorkUnits: usableRecords.length,
      checkedCandidates: 0,
      totalCandidatesToCheck: usableRecords.length,
    },
    true,
  );

  const candidates: AutoBuildCandidate[] = [];

  usableRecords.forEach((record, index) => {
    candidates.push(
      buildAutoBuildCandidateFromPreparedRecord(record, input, index, usableRecords.length),
    );
    emitAttemptProgress(options.onProgress, {
      completedWorkUnits: index + 1,
      totalWorkUnits: usableRecords.length,
      checkedCandidates: index + 1,
      totalCandidatesToCheck: usableRecords.length,
    });
  });
  const candidateById = new Map(candidates.map((candidate) => [candidate.character.id, candidate]));
  const manualSlotCandidateMap = resolveManualSlotCandidateMap(input.manualSlots, candidateById);
  const requiredManualSlotCandidateMap = resolveRequiredManualSlotCandidateMap(
    input.manualSlots,
    candidateById,
  );

  if (!requiredManualSlotCandidateMap) {
    return null;
  }

  const manualCharacterIdSet = new Set(input.manualSlots.flatMap((slot) => slot.characterIds));
  const ignoredOverflowLockedCharacterIdSet =
    input.lockedCharacterIds.length > manualCharacterIdSet.size && manualCharacterIdSet.size > 0
      ? new Set(
          input.lockedCharacterIds.filter((characterId) => !manualCharacterIdSet.has(characterId)),
        )
      : input.lockedCharacterIds.length > TEAM_SUB_SLOT_COUNT + 1
        ? new Set(input.lockedCharacterIds.slice(TEAM_SUB_SLOT_COUNT + 1))
        : null;
  const leaderAutoFillCandidateIdSet = options.leaderAutoFillCharacterIds
    ? new Set(options.leaderAutoFillCharacterIds)
    : options.autoFillCharacterIds
      ? new Set(options.autoFillCharacterIds)
      : null;
  const subAutoFillCandidateIdSet = options.subAutoFillCharacterIds
    ? new Set(options.subAutoFillCharacterIds)
    : options.autoFillCharacterIds
      ? new Set(options.autoFillCharacterIds)
      : null;
  /*
   * 869f63gma. A hard avoid takes its units out of the three pools the search fills seats from -
   * the leaders, the subs and the borrowed Friend Captains - and out of nothing else, so a unit the
   * reader picked stays exactly where they put it.
   */
  const leaderAutoFillCandidates = (
    leaderAutoFillCandidateIdSet
      ? candidates.filter((candidate) => leaderAutoFillCandidateIdSet.has(candidate.character.id))
      : candidates
  ).filter(
    (candidate) =>
      !ignoredOverflowLockedCharacterIdSet?.has(candidate.character.id) &&
      !isHardAvoidedCandidate(candidate, input),
  );
  const subAutoFillCandidates = (
    subAutoFillCandidateIdSet
      ? candidates.filter((candidate) => subAutoFillCandidateIdSet.has(candidate.character.id))
      : candidates
  ).filter(
    (candidate) =>
      !ignoredOverflowLockedCharacterIdSet?.has(candidate.character.id) &&
      !isHardAvoidedCandidate(candidate, input),
  );
  const manualFriendCaptainCandidates = manualSlotCandidateMap.get('friendCaptain') ?? [];
  const friendCaptainCandidates = resolveFriendCaptainCandidatePool(
    input,
    leaderAutoFillCandidates,
    options.friendCaptainRecords ?? [],
    options.friendCaptainContext,
    leaderAutoFillCandidateIdSet,
  ).filter((candidate) => !isHardAvoidedCandidate(candidate, input));
  const requiredManualCaptain = requiredManualSlotCandidateMap.get('captain');
  const requiredManualFriendCaptain = requiredManualSlotCandidateMap.get('friendCaptain');
  const captainOptions = resolveLeaderCandidateOptions(
    requiredManualCaptain
      ? [requiredManualCaptain]
      : (manualSlotCandidateMap.get('captain') ?? []),
    leaderAutoFillCandidates,
    input,
    options,
    !requiredManualCaptain,
  );
  const friendCaptainOptions = resolveLeaderCandidateOptions(
    requiredManualFriendCaptain ? [requiredManualFriendCaptain] : manualFriendCaptainCandidates,
    friendCaptainCandidates,
    input,
    input.allowAnyFriendCaptainAutoFill && manualFriendCaptainCandidates.length === 0
      ? {
          ...options,
          leaderAutoFillCharacterIds: friendCaptainCandidates.map(
            (candidate) => candidate.character.id,
          ),
        }
      : options,
    !requiredManualFriendCaptain,
  );

  if (!captainOptions.length || !friendCaptainOptions.length) {
    return null;
  }

  const leaderPairOptions = buildLeaderPairOptions(captainOptions, friendCaptainOptions, {
    preserveCaptainOrder: (manualSlotCandidateMap.get('captain') ?? []).length > 0,
    preserveFriendCaptainOrder: manualFriendCaptainCandidates.length > 0,
  });
  const battleRequirementAssignmentModes = resolveBattleRequirementAssignmentModes(input, options);
  const totalLeaderPairWorkUnits = Math.max(
    1,
    battleRequirementAssignmentModes.length * leaderPairOptions.length,
  );
  let checkedLeaderPairWorkUnits = 0;

  for (const battleRequirementAssignmentMode of battleRequirementAssignmentModes) {
    for (const leaderPair of leaderPairOptions) {
      checkedLeaderPairWorkUnits += 1;
      const currentLeaderPairProgress: AutoBuildLeaderPairProgress = {
        currentCaptainId: leaderPair.captain.character.id,
        currentCaptainName: leaderPair.captain.character.name,
        currentFriendCaptainId: leaderPair.friendCaptain.character.id,
        currentFriendCaptainName: leaderPair.friendCaptain.character.name,
        leaderPairIndex: checkedLeaderPairWorkUnits,
        totalLeaderPairs: totalLeaderPairWorkUnits,
      };
      emitAttemptProgress(
        options.onProgress,
        {
          completedWorkUnits: checkedLeaderPairWorkUnits,
          totalWorkUnits: totalLeaderPairWorkUnits,
          ...currentLeaderPairProgress,
        },
        true,
      );

      const leaderSlots = [leaderPair.captain, leaderPair.friendCaptain];
      const leaders = resolveUniqueCandidates(leaderSlots);
      const leaderCriteria = resolveActiveLeaderCriteria(
        leaderSlots,
        leaderPair.captain.character.id,
        leaderPair.friendCaptain.character.id,
        input,
      );

      if (options.rosterPassMemo) {
        shareRosterPassLeaderMatches(leaderCriteria, options.rosterPassMemo);
      }

      const leaderSuperEffectScope = resolveActiveLeaderSuperEffectScope(leaders);
      const requiredLeaderSuperEffectMatchingSlots =
        resolveRequiredLeaderSuperEffectMatchingSlots(input);

      if (!teamCostWithinBudget(input, leaderPair.captain, [])) {
        continue;
      }

      if (
        requiredLeaderSuperEffectMatchingSlots !== null &&
        (!leaderSuperEffectScope.isParseable ||
          leaders.some((leader) => !matchesLeaderSuperEffectScope(leader, leaderSuperEffectScope)))
      ) {
        continue;
      }

      if (
        !canStillReachLeaderSuperEffectRequirement(
          countLeaderSuperEffectScopeMatches(leaderSlots, leaderSuperEffectScope),
          TEAM_SUB_SLOT_COUNT,
          requiredLeaderSuperEffectMatchingSlots,
        )
      ) {
        continue;
      }

      if (
        shouldEnforceCaptainAbilityCoverage(input) &&
        !canStillReachLeaderTagConditions(leaderSlots, TEAM_SUB_SLOT_COUNT, leaderCriteria)
      ) {
        continue;
      }

      if (
        shouldEnforceCaptainAbilityCoverage(input) &&
        !leaderSlotsMatchLeaderBuildScope(leaderSlots, leaderCriteria, input)
      ) {
        continue;
      }

      const constrainedSubSelectionOptions = resolveConstrainedSubSelectionOptions(
        manualSlotCandidateMap,
        requiredManualSlotCandidateMap,
        leaders,
        leaderSlots,
        input,
        leaderCriteria,
        leaderSuperEffectScope,
      );

      for (const constrainedSubSelections of constrainedSubSelectionOptions) {
        const constrainedSubs = AUTO_BUILD_MANUAL_SUB_SLOT_ROLES.map((role) =>
          constrainedSubSelections.get(role),
        ).filter((candidate): candidate is AutoBuildCandidate => Boolean(candidate));
        const selectedSubResult = selectSubs(
          subAutoFillCandidates,
          leaders,
          leaderSlots,
          input,
          leaderCriteria,
          leaderSuperEffectScope,
          battleRequirementAssignmentMode,
          constrainedSubs,
          currentLeaderPairProgress,
          options.onProgress,
        );
        const selectedSubs = selectedSubResult.selected;

        if (selectedSubs.length < TEAM_SUB_SLOT_COUNT) {
          continue;
        }

        const orderedSubs = orderSelectedSubCandidates(constrainedSubSelections, selectedSubs);
        const teamCandidates = [...leaderSlots, ...orderedSubs];
        const activeSuperEffectScope = resolveActiveLeaderSuperEffectScope(teamCandidates);

        if (
          requiredLeaderSuperEffectMatchingSlots !== null &&
          (!activeSuperEffectScope.isParseable ||
            countLeaderSuperEffectScopeMatches(teamCandidates, activeSuperEffectScope) <
              requiredLeaderSuperEffectMatchingSlots)
        ) {
          continue;
        }

        const coverage = summarizeCoverage(
          teamCandidates,
          input,
          leaderCriteria,
          leaderSlots,
          battleRequirementAssignmentMode,
        );

        if (
          shouldEnforceCaptainAbilityCoverage(input) &&
          !allSubSlotsMatchLeaderBuildScope(teamCandidates, leaderSlots, leaderCriteria)
        ) {
          continue;
        }

        if (
          shouldRequireAllLeaderTiersCovered(input) &&
          !coverage.leaderCriteria.allLeaderTiersCovered
        ) {
          continue;
        }

        if (
          shouldEnforceCaptainAbilityCoverage(input) &&
          !matchesActiveLeaderTagConditions(teamCandidates, leaderCriteria)
        ) {
          continue;
        }

        if (input.requireAllSelectedTypesInTeam && !coverage.coversAllSelectedTypes) {
          continue;
        }

        if (
          input.requireAllSelectedCharacterTagsInTeam &&
          !coverage.coversAllSelectedCharacterTags
        ) {
          continue;
        }

        if (coverage.coversCharacterTagSets === false) {
          continue;
        }

        if (
          input.requireAllSelectedCharacterNamesInTeam &&
          !coverage.coversAllSelectedCharacterNames
        ) {
          continue;
        }

        if (!areActiveActivationCriteriaSatisfied(leaderSlots, teamCandidates, input)) {
          continue;
        }

        if (
          (input.requiredAbilities.length && !coverage.abilityRequirements.matchesAll) ||
          (input.requiredCharacterGroups.length && !coverage.requiredCharacterGroups.matchesAll) ||
          ((input.battleRequirements?.length ?? 0) > 0 && !coverage.battleRequirements?.matchesAll)
        ) {
          continue;
        }

        const slots: AutoBuildSlot[] = [
          {
            role: 'captain',
            character: leaderPair.captain.character,
            reasonChips: resolveSlotReasonChips(
              leaderPair.captain.reasonChips,
              manualCharacterIdSet.has(leaderPair.captain.character.id),
            ),
            explanation: buildSlotExplanation(leaderPair.captain, {
              role: 'captain',
              input,
              isManualPick: manualCharacterIdSet.has(leaderPair.captain.character.id),
              leaderCriteria,
              leaderSlots,
              battleRequirementAssignmentMode,
              rejectedCandidates: buildLeaderRejectedCandidateExplanations(
                leaderPair.captain,
                captainOptions,
                input,
                options,
                teamCandidates,
                manualCharacterIdSet.has(leaderPair.captain.character.id),
              ),
            }),
            captainBranchSelection: resolveLeaderBranchSelection(
              resolveLeaderCriteriaEntryForSlot('captain', leaderPair.captain, input),
              teamCandidates,
              leaderCriteria.coverageMode,
            ),
          },
          {
            role: 'friendCaptain',
            character: leaderPair.friendCaptain.character,
            reasonChips: resolveSlotReasonChips(
              leaderPair.friendCaptain.reasonChips,
              manualCharacterIdSet.has(leaderPair.friendCaptain.character.id),
            ),
            explanation: buildSlotExplanation(leaderPair.friendCaptain, {
              role: 'friendCaptain',
              input,
              isManualPick: manualCharacterIdSet.has(leaderPair.friendCaptain.character.id),
              leaderCriteria,
              leaderSlots,
              battleRequirementAssignmentMode,
              rejectedCandidates: buildLeaderRejectedCandidateExplanations(
                leaderPair.friendCaptain,
                friendCaptainOptions,
                input,
                options,
                teamCandidates,
                manualCharacterIdSet.has(leaderPair.friendCaptain.character.id),
              ),
            }),
            captainBranchSelection: resolveLeaderBranchSelection(
              resolveLeaderCriteriaEntryForSlot('friendCaptain', leaderPair.friendCaptain, input),
              teamCandidates,
              leaderCriteria.coverageMode,
            ),
          },
          ...orderedSubs.map((candidate) => ({
            role: 'sub' as const,
            character: candidate.character,
            reasonChips: resolveSlotReasonChips(
              candidate.reasonChips,
              manualCharacterIdSet.has(candidate.character.id),
            ),
            explanation: buildSlotExplanation(candidate, {
              role: 'sub',
              input,
              isManualPick: manualCharacterIdSet.has(candidate.character.id),
              leaderCriteria,
              leaderSlots,
              battleRequirementAssignmentMode,
              rejectedCandidates:
                selectedSubResult.rejectedCandidatesByCharacterId.get(candidate.character.id) ?? [],
            }),
          })),
        ];

        return {
          input,
          candidateCount: candidates.length,
          slots,
          coverage,
          friendCaptainAlternatives: buildFriendCaptainAlternatives(
            friendCaptainOptions,
            leaderPair.friendCaptain.character.id,
          ),
        };
      }
    }
  }

  return null;
}

/**
 * 869f2608f. The other borrowed leaders this search considered, in the search's own order.
 *
 * `friendCaptainOptions` is already sorted by `compareAutoFillLeaderCandidates` and already
 * filtered to the characters that met every leader rule the search applied. It was computed and
 * then discarded once a pair succeeded. This keeps it.
 *
 * Two things it deliberately does NOT do:
 *
 * - **It does not filter by what the reader owns.** A Friend Captain is borrowed from another
 *   player's crew, so it is never constrained by their box. Filtering this list by the box would
 *   defeat the entire point of the seat.
 * - **It does not claim any of these would work.** They were ranked, not tried - the leader loop
 *   returns on the first success. See `AutoBuildFriendCaptainAlternative` for the wording that
 *   follows from that.
 *
 * The chosen leader is excluded by id. It may legally also be the Captain - the same character in
 * both leader seats is allowed - and excluding by id handles that without a special case.
 */
function buildFriendCaptainAlternatives(
  friendCaptainOptions: AutoBuildCandidate[],
  chosenFriendCaptainId: number,
): AutoBuildFriendCaptainAlternative[] {
  const alternatives: AutoBuildFriendCaptainAlternative[] = [];

  for (const candidate of friendCaptainOptions) {
    if (candidate.character.id === chosenFriendCaptainId) {
      continue;
    }

    alternatives.push({
      characterId: candidate.character.id,
      name: candidate.character.name,
      rank: alternatives.length + 1,
    });
  }

  return alternatives;
}

function resolveBattleRequirementAssignmentModes(
  input: AutoBuildInput,
  options: AutoTeamBuildAttemptOptions,
): BattleRequirementAssignmentMode[] {
  if (options.battleRequirementAssignmentMode) {
    return [options.battleRequirementAssignmentMode];
  }

  const hasMultiGroupBattle = filterIgnoredCaptainAbilityBattleRequirements(
    input.battleRequirements,
  ).some((battle) => battle.requiredCharacterGroups.length > 1);

  return hasMultiGroupBattle ? ['strict', 'flexible'] : ['strict'];
}

function resolveFriendCaptainCandidatePool(
  input: AutoBuildInput,
  candidates: AutoBuildCandidate[],
  friendCaptainRecords: CharacterDetailRecord[],
  friendCaptainContext: PreparedAutoTeamBuildContext | undefined,
  leaderAutoFillCandidateIdSet: Set<number> | null,
): AutoBuildCandidate[] {
  const preparedFriendCaptainRecords =
    friendCaptainContext?.records ?? prepareAutoTeamBuildContext(friendCaptainRecords).records;

  if (!input.allowAnyFriendCaptainAutoFill || preparedFriendCaptainRecords.length === 0) {
    return candidates;
  }

  const usableFriendCaptainRecords = preparedFriendCaptainRecords.filter(
    (record) => !leaderAutoFillCandidateIdSet || leaderAutoFillCandidateIdSet.has(record.record.id),
  );
  const candidateById = new Map<number, AutoBuildCandidate>();

  usableFriendCaptainRecords.forEach((record, index) => {
    candidateById.set(
      record.record.id,
      buildAutoBuildCandidateFromPreparedRecord(
        record,
        input,
        index,
        usableFriendCaptainRecords.length,
      ),
    );
  });
  candidates.forEach((candidate) => {
    if (!candidateById.has(candidate.character.id)) {
      candidateById.set(candidate.character.id, candidate);
    }
  });

  return [...candidateById.values()];
}

function resolveManualSlotCandidateMap(
  manualSlots: AutoBuildManualSlotSelection[],
  candidateById: Map<number, AutoBuildCandidate>,
): Map<AutoBuildManualSlotRole, AutoBuildCandidate[]> {
  const slotCandidateMap = new Map<AutoBuildManualSlotRole, AutoBuildCandidate[]>();

  for (const slot of manualSlots) {
    const candidates = slot.characterIds
      .map((characterId) => candidateById.get(characterId))
      .filter((candidate): candidate is AutoBuildCandidate => Boolean(candidate));

    slotCandidateMap.set(slot.role, candidates);
  }

  return slotCandidateMap;
}

function resolveRequiredManualSlotCandidateMap(
  manualSlots: AutoBuildManualSlotSelection[],
  candidateById: Map<number, AutoBuildCandidate>,
): Map<AutoBuildManualSlotRole, AutoBuildCandidate> | null {
  const requiredCandidateMap = new Map<AutoBuildManualSlotRole, AutoBuildCandidate>();

  for (const slot of manualSlots) {
    if (!slot.requiredCharacterId) {
      continue;
    }

    if (!slot.characterIds.includes(slot.requiredCharacterId)) {
      return null;
    }

    const candidate = candidateById.get(slot.requiredCharacterId);

    if (!candidate) {
      return null;
    }

    requiredCandidateMap.set(slot.role, candidate);
  }

  return requiredCandidateMap;
}

function resolveLeaderCandidateOptions(
  slotCandidates: AutoBuildCandidate[],
  candidates: AutoBuildCandidate[],
  input: AutoBuildInput,
  options: AutoTeamBuildAttemptOptions,
  allowAutoFill = true,
): AutoBuildCandidate[] {
  const manualCandidateIdSet = new Set(slotCandidates.map((candidate) => candidate.character.id));
  const candidateMatchesLeaderConstraints = (
    candidate: AutoBuildCandidate,
    applyAutoFillLeaderRanges: boolean,
  ): boolean =>
    Boolean(
      // Tier-driven leader eligibility (No-Bypass policy, see MANUAL_LEADER_SWEEP_AUDIT.md).
      // Every character has at least one captain ability coverage tier after the normalizer
      // (real tiers for characters with captain text, a trivial scope:'none' baseline tier for
      // characters with no captain ability). `readableCaptainText` stays as a fallback so that
      // synthetic test records that skip the normalizer remain eligible based on text alone.
      (candidate.tags.readableCaptainText || candidate.tags.hasCaptainCoverageTier) &&
      (!applyAutoFillLeaderRanges || candidateMatchesLeaderBoostRanges(candidate, input)) &&
      (!options.requireLeadersWithoutSuperEffects || !hasCandidateSuperEffects(candidate)) &&
      (!input.requireAllSelectedClassesPerCharacter || candidate.matchesAllSelectedClasses),
    );
  const manualCandidatePool = slotCandidates.filter((candidate) =>
    candidateMatchesLeaderConstraints(candidate, false),
  );

  const autoCandidatePool = allowAutoFill
    ? candidates
        .filter((candidate) => !manualCandidateIdSet.has(candidate.character.id))
        .filter((candidate) => candidateMatchesLeaderConstraints(candidate, true))
        .sort((left, right) => compareAutoFillLeaderCandidates(left, right, input, options))
        .slice(0, AUTO_FILL_LEADER_OPTION_LIMIT)
    : [];

  return [...manualCandidatePool, ...autoCandidatePool];
}

function compareAutoFillLeaderCandidates(
  left: AutoBuildCandidate,
  right: AutoBuildCandidate,
  input: AutoBuildInput,
  options: AutoTeamBuildAttemptOptions,
): number {
  const preferredIdDifference = comparePreferredLeaderIdOrder(
    left.character.id,
    right.character.id,
    options.leaderAutoFillCharacterIds,
  );

  if (preferredIdDifference !== 0) {
    return preferredIdDifference;
  }

  const leaderRequirementDifference =
    resolveLeaderRequirementPriorityScore(right, input) -
    resolveLeaderRequirementPriorityScore(left, input);

  if (leaderRequirementDifference !== 0) {
    return leaderRequirementDifference;
  }

  /*
   * 869f1rmuu. The boost sits HERE, and the position is the whole design.
   *
   * Above it are the two things the reader actually asked for - the leaders they preferred by
   * name, and how much of their ability requirements a leader covers. A boost must never beat
   * either: it is a fact about this week, not a request.
   *
   * Below it is `compareCandidatesByNewestId`, which is an arbitrary fallback rather than a
   * preference - "whichever is newer" answers nothing the reader said. Beating that is exactly
   * what a boost should do.
   *
   * It is a comparator STEP here and a score term in the sub path, and that asymmetry is the
   * surrounding code rather than a decision: subs are ranked by a summed score where a boost
   * needs a magnitude, leaders by a sequence of tiebreaks where it needs a position.
   */
  /*
   * 869f63gma. The enemy's avoid and prefer rules, ahead of the boost: they are the reader's request
   * for this fight, and a boost is only a fact about this week. Below the two things they asked for
   * by name, for the same reason the boost is.
   */
  const avoidPreferDifference =
    resolveAvoidPreferRankScore(right, input) - resolveAvoidPreferRankScore(left, input);

  if (avoidPreferDifference !== 0) {
    return avoidPreferDifference;
  }

  const boostedDifference = compareBoostedLeaderOrder(left, right, input.boostedCharacterIds);

  if (boostedDifference !== 0) {
    return boostedDifference;
  }

  const idDifference = compareCandidatesByNewestId(left, right);

  if (idDifference !== 0) {
    return idDifference;
  }

  const costDifference = compareCandidatesByHighestCost(left, right);

  if (costDifference !== 0) {
    return costDifference;
  }

  return left.character.name.localeCompare(right.character.name, undefined, {
    sensitivity: 'base',
  });
}

function resolveLeaderRequirementPriorityScore(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
): number {
  return resolveLeaderScopedAbilityRequirements(input.requiredAbilities).reduce(
    (score, requirement) =>
      // Ranked as the Captain it would be, so an effect it gets by leading counts (869fhvfva).
      leaderSatisfiesAbilityRequirement(candidate, requirement, [candidate])
        ? score + Math.max(1, requirement.requiredCharacterCount)
        : score,
    0,
  );
}

/**
 * 869f1rmuu. A boosted leader ahead of an unboosted one, and nothing else.
 *
 * Boosting both, or neither, is a tie - so this never reorders two leaders the event treats the
 * same, and the comparator falls through to the tiebreaks below it exactly as before.
 */
function compareBoostedLeaderOrder(
  left: AutoBuildCandidate,
  right: AutoBuildCandidate,
  boostedCharacterIds: number[] | undefined,
): number {
  if (!boostedCharacterIds?.length) {
    return 0;
  }

  const leftBoosted = boostedCharacterIds.includes(left.character.id);
  const rightBoosted = boostedCharacterIds.includes(right.character.id);

  if (leftBoosted === rightBoosted) {
    return 0;
  }

  return leftBoosted ? -1 : 1;
}

function comparePreferredLeaderIdOrder(
  leftId: number,
  rightId: number,
  preferredLeaderIds: number[] | undefined,
): number {
  if (!preferredLeaderIds?.length) {
    return 0;
  }

  const leftIndex = preferredLeaderIds.indexOf(leftId);
  const rightIndex = preferredLeaderIds.indexOf(rightId);

  if (leftIndex === -1 && rightIndex === -1) {
    return 0;
  }

  if (leftIndex === -1) {
    return 1;
  }

  if (rightIndex === -1) {
    return -1;
  }

  return leftIndex - rightIndex;
}

function candidateMatchesLeaderBoostRanges(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
): boolean {
  return (
    captainBoostMatchesRange(candidate.character.captainAtkBoost, input.leaderBoostRanges.ATK) &&
    captainBoostMatchesRange(candidate.character.captainHpBoost, input.leaderBoostRanges.HP)
  );
}

function captainBoostMatchesRange(
  boost: number,
  range: { min: number | null; max: number | null },
): boolean {
  const hasActiveRange = range.min !== null || range.max !== null;

  if (!hasActiveRange) {
    return true;
  }

  if (!Number.isFinite(boost) || boost <= 0) {
    return false;
  }

  if (range.min !== null && boost < range.min) {
    return false;
  }

  if (range.max !== null && boost > range.max) {
    return false;
  }

  return true;
}

function buildLeaderPairOptions(
  captainOptions: AutoBuildCandidate[],
  friendCaptainOptions: AutoBuildCandidate[],
  orderOptions: {
    preserveCaptainOrder: boolean;
    preserveFriendCaptainOrder: boolean;
  },
): LeaderPairOption[] {
  const leaderPairs: LeaderPairOption[] = [];

  captainOptions.forEach((captain, captainIndex) => {
    friendCaptainOptions.forEach((friendCaptain, friendCaptainIndex) => {
      leaderPairs.push({
        captain,
        captainIndex,
        friendCaptain,
        friendCaptainIndex,
      });
    });
  });

  return leaderPairs.sort((left, right) => {
    const captainDifference = left.captainIndex - right.captainIndex;

    if (captainDifference !== 0) {
      return captainDifference;
    }

    const friendCaptainDifference = left.friendCaptainIndex - right.friendCaptainIndex;

    if (friendCaptainDifference !== 0) {
      return friendCaptainDifference;
    }

    void orderOptions;

    return 0;
  });
}

function* resolveConstrainedSubSelectionOptions(
  manualSlotCandidateMap: Map<AutoBuildManualSlotRole, AutoBuildCandidate[]>,
  requiredManualSlotCandidateMap: Map<AutoBuildManualSlotRole, AutoBuildCandidate>,
  leaders: AutoBuildCandidate[],
  leaderSlots: AutoBuildCandidate[],
  input: AutoBuildInput,
  leaderCriteria: ActiveLeaderCriteria,
  leaderSuperEffectScope: ActiveLeaderSuperEffectScope,
): Generator<Map<AutoBuildManualSlotRole, AutoBuildCandidate>> {
  const leaderCandidates = resolveUniqueCandidates(leaders);
  const requiredLeaderSuperEffectMatchingSlots =
    resolveRequiredLeaderSuperEffectMatchingSlots(input);
  const leaderSuperEffectMatchCount = countLeaderSuperEffectScopeMatches(
    leaderSlots,
    leaderSuperEffectScope,
  );
  const leaderCharacterIdSet = new Set(leaderCandidates.map((candidate) => candidate.character.id));
  const leaderPartyConflictKeySet =
    input.requireUniqueBaseCharacterNames && leaderCandidates[0]
      ? new Set(resolveCandidateSameCharacterKeys(leaderCandidates[0]))
      : new Set<string>();
  const coverage = createTeamCoverageState(leaderCandidates);
  const constrainedRoles = AUTO_BUILD_MANUAL_SUB_SLOT_ROLES.filter(
    (role) =>
      requiredManualSlotCandidateMap.has(role) ||
      (manualSlotCandidateMap.get(role) ?? []).length > 0,
  );

  function* searchSelections(
    roleIndex: number,
    selectedSubMap: Map<AutoBuildManualSlotRole, AutoBuildCandidate>,
    selectedSubs: AutoBuildCandidate[],
    selectedIds: Set<number>,
    selectedPartyConflictKeys: Set<string>,
    currentCoverage: TeamCoverageState,
  ): Generator<Map<AutoBuildManualSlotRole, AutoBuildCandidate>> {
    if (roleIndex >= constrainedRoles.length) {
      yield selectedSubMap;
      return;
    }

    const role = constrainedRoles[roleIndex];

    if (role === undefined) {
      yield selectedSubMap;
      return;
    }

    const requiredCandidate = requiredManualSlotCandidateMap.get(role);
    const slotCandidates = requiredCandidate
      ? [requiredCandidate]
      : (manualSlotCandidateMap.get(role) ?? []);
    const rankedCandidates = slotCandidates
      .map((candidate, index) => ({
        candidate,
        index,
      }))
      .filter(({ candidate }) => {
        const currentMatchedSuperEffectSlots =
          leaderSuperEffectMatchCount +
          countLeaderSuperEffectScopeMatches(selectedSubs, leaderSuperEffectScope);
        const nextMatchedSuperEffectSlots =
          currentMatchedSuperEffectSlots +
          (matchesLeaderSuperEffectScope(candidate, leaderSuperEffectScope) ? 1 : 0);
        const remainingSlotsAfterPick = TEAM_SUB_SLOT_COUNT - (selectedSubs.length + 1);
        const nextTeamPrefix = [...leaderSlots, ...selectedSubs, candidate];

        return !(
          leaderCharacterIdSet.has(candidate.character.id) ||
          selectedIds.has(candidate.character.id) ||
          (input.requireUniqueBaseCharacterNames &&
            (hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) ||
              hasAnyPartyConflictKey(candidate, selectedPartyConflictKeys))) ||
          (input.requireAllSelectedClassesPerCharacter && !candidate.matchesAllSelectedClasses) ||
          !matchesLeaderBuildScopeForAttempt(candidate, leaderCriteria, input) ||
          !canCandidateJoinStrictActivationCriteriaSearch(candidate, leaderSlots, input) ||
          !canAddSubWithinTeamCostBudget(input, leaderSlots[0], selectedSubs, candidate) ||
          !matchesActiveSuperEffectScopePrefix(
            nextTeamPrefix,
            requiredLeaderSuperEffectMatchingSlots,
          ) ||
          !canStillReachLeaderSuperEffectRequirement(
            nextMatchedSuperEffectSlots,
            remainingSlotsAfterPick,
            requiredLeaderSuperEffectMatchingSlots,
          )
        );
      })
      .sort((left, right) => {
        if (input.allowPartialCaptainAbilityCoverage) {
          const leaderCoverageDifference =
            resolveLeaderCriteriaCoveragePreferenceScore(right.candidate, leaderCriteria) -
            resolveLeaderCriteriaCoveragePreferenceScore(left.candidate, leaderCriteria);

          if (leaderCoverageDifference !== 0) {
            return leaderCoverageDifference;
          }
        }

        return compareCandidatesByNewestId(left.candidate, right.candidate);
      });

    for (const { candidate } of rankedCandidates) {
      const nextSelectedSubs = [...selectedSubs, candidate];
      const nextSelectedSubMap = new Map(selectedSubMap);
      const nextSelectedIds = new Set(selectedIds);
      const nextSelectedPartyConflictKeys = new Set(selectedPartyConflictKeys);
      const nextCoverage = cloneTeamCoverageState(currentCoverage);

      nextSelectedSubMap.set(role, candidate);
      nextSelectedIds.add(candidate.character.id);

      if (input.requireUniqueBaseCharacterNames) {
        addCandidatePartyConflictKeys(nextSelectedPartyConflictKeys, candidate);
      }

      applyCandidateCoverage(nextCoverage, candidate);

      yield* searchSelections(
        roleIndex + 1,
        nextSelectedSubMap,
        nextSelectedSubs,
        nextSelectedIds,
        nextSelectedPartyConflictKeys,
        nextCoverage,
      );
    }

    if (!requiredCandidate) {
      yield* searchSelections(
        roleIndex + 1,
        selectedSubMap,
        selectedSubs,
        selectedIds,
        selectedPartyConflictKeys,
        currentCoverage,
      );
    }
  }

  yield* searchSelections(0, new Map(), [], new Set<number>(), new Set<string>(), coverage);
}

function orderSelectedSubCandidates(
  constrainedSubSelections: Map<AutoBuildManualSlotRole, AutoBuildCandidate>,
  selectedSubs: AutoBuildCandidate[],
): AutoBuildCandidate[] {
  const constrainedIds = new Set(
    [...constrainedSubSelections.values()].map((candidate) => candidate.character.id),
  );
  const autoSelectedSubs = selectedSubs.filter(
    (candidate) => !constrainedIds.has(candidate.character.id),
  );

  return AUTO_BUILD_MANUAL_SUB_SLOT_ROLES.map((role) => {
    const constrainedCandidate = constrainedSubSelections.get(role);

    if (constrainedCandidate) {
      return constrainedCandidate;
    }

    const [nextAutoSelectedSub] = autoSelectedSubs.splice(0, 1);

    return nextAutoSelectedSub;
  }).filter((candidate): candidate is AutoBuildCandidate => Boolean(candidate));
}

export function buildAutoBuildCandidate(
  record: CharacterDetailRecord,
  input: AutoBuildInput,
  index: number,
  total: number,
): AutoBuildCandidate {
  return buildAutoBuildCandidateFromPreparedRecord(
    {
      ...prepareAutoBuildRecord(record),
      index,
      total,
    },
    input,
    index,
    total,
  );
}

function prepareAutoBuildRecordText(
  record: CharacterDetailRecord,
  forceIncludeRecordIds: ReadonlySet<number> = new Set(),
  rosterPassMemo?: AutoTeamRosterPassMemo,
): Omit<PreparedAutoBuildRecord, 'index' | 'total'> | null {
  const preparedRecord = rosterPassMemo
    ? resolveRosterPassPreparedRecord(record, rosterPassMemo)
    : prepareAutoBuildRecord(record);

  return preparedRecord.combinedText || forceIncludeRecordIds.has(record.id)
    ? preparedRecord
    : null;
}

function prepareAutoBuildRecord(
  record: CharacterDetailRecord,
): Omit<PreparedAutoBuildRecord, 'index' | 'total'> {
  // 1amndjnucfk. The Auto Team Builder reads the normal ability, never the Boosted Ability.
  const captainText = normalizeText(splitBoostedCaptainAbility(record.detail.captainAbility).normal);
  const specialText = normalizeText(record.detail.specialText);
  const sailorText = normalizeText(record.detail.sailorAbilities.join(' '));
  const combinedText = [captainText, specialText, sailorText].filter(Boolean).join(' ');
  const characterTags = record.detail.characterTags ?? [];
  const partyConflictKeys = resolveCharacterPartyConflictKeys(record);
  const searchableText = [
    record.name,
    record.searchText ?? '',
    record.primaryClass,
    record.secondaryClass ?? '',
    record.type,
    ...record.classes,
    ...characterTags,
  ];

  return {
    record,
    captainText,
    specialText,
    sailorText,
    combinedText,
    classKeys: record.classes.map((characterClass) => characterClass.toLowerCase()),
    classStateKeys: [record.classes, ...(record.forms ?? []).map((form) => form.classes)].map(
      (classes) => classes.map((characterClass) => characterClass.toLowerCase()),
    ),
    typeTokens: resolveCharacterTypeTokens(record.type),
    characterTagKeys: characterTags.map((tag) => normalizeCaptainTagKey(tag)),
    demandTagKeys: characterTags.map((tag) => normalizeTagKeyForDemand(tag)),
    // 869f63grj. The duplicate rule reads upstream's families; super-criteria keep the name keys.
    sameCharacterKeys: resolveCharacterSameCharacterKeys(record),
    superCriteriaKeys: [
      ...new Set(
        [...partyConflictKeys, ...searchableText]
          .flatMap((value) =>
            String(value ?? '')
              .split(',')
              .map((entry) => normalizeSuperCriteriaKey(entry)),
          )
          .filter((value) => value.length > 0),
      ),
    ],
    superEffectTexts: resolveCharacterSuperEffectTexts(record),
    effectFacts: prepareAutoBuildEffectFacts(
      captainText,
      specialText,
      sailorText,
      hasAnyCaptainCoverageTier(record.detail.captainAbilityCoverage),
      // Read from the raw detail exactly as the dataset column is: `captainText` is normalized
      // and lower-cased already, and ignores the captain variants the dataset reads first.
      resolveCaptainBoosts(record.detail, normalizeHtmlToText),
    ),
  };
}

function hasAnyCaptainCoverageTier(
  coverage: CharacterDetailRecord['detail']['captainAbilityCoverage'],
): boolean {
  if (!coverage) {
    return false;
  }
  return coverage.entries.some((entry) => entry.tiers.length > 0);
}

function buildAutoBuildCandidateFromPreparedRecord(
  preparedRecord: PreparedAutoBuildRecord,
  input: AutoBuildInput,
  index = preparedRecord.index,
  total = preparedRecord.total,
): AutoBuildCandidate {
  const { record, captainText, specialText, sailorText, combinedText } = preparedRecord;
  /*
   * 869f63gv6. The selected-class filter counts a dual or VS unit's forms - its classes after a
   * swap - the way the class filters and Captain Coverage do: "any" across every state, "all" in
   * one state, because no unit holds two forms' classes at once.
   */
  const matchedSelectedClasses = resolveMatchedSelectedClassesInAnyState(
    preparedRecord,
    input.selectedClasses,
  );
  const matchesAllSelectedClasses =
    input.selectedClasses.length === 0 ||
    preparedRecord.classStateKeys.some(
      (classKeys) =>
        resolveMatchedSelectedClasses({ classKeys }, input.selectedClasses).length ===
        input.selectedClasses.length,
    );
  const matchedSelectedTypes = resolveMatchedSelectedTypes(preparedRecord, input.types);
  const matchedSelectedCharacterTags = resolveMatchedSelectedCharacterTags(
    preparedRecord,
    input.selectedCharacterTags ?? [],
  );
  const matchedSelectedCharacterNames = resolveMatchedSelectedCharacterNames(
    preparedRecord,
    input.selectedCharacterNames ?? [],
  );
  const tags = buildAutoBuildEffectTags(input, preparedRecord.effectFacts);

  const candidate = {
    character: record,
    captainText,
    specialText,
    sailorText,
    combinedText,
    matchesSelectedClass: matchedSelectedClasses.length > 0,
    matchesAllSelectedClasses,
    matchedSelectedClasses,
    matchedSelectedTypes,
    matchedSelectedCharacterTags,
    matchedSelectedCharacterNames,
    tags,
    reasonChips: buildReasonChips(
      input,
      tags,
      matchedSelectedClasses.length > 0,
      matchedSelectedCharacterTags.length > 0,
      matchedSelectedCharacterNames.length > 0,
    ),
    recencyScore: total <= 1 ? 1 : 1 - index / (total - 1),
  };
  PREPARED_RECORD_BY_CANDIDATE.set(candidate, preparedRecord);

  if (hasAvoidPreferInput(input)) {
    AVOID_PREFER_MATCH_BY_CANDIDATE.set(
      candidate,
      resolveAvoidPreferMatchFromRecord(preparedRecord, input),
    );
  }

  return candidate;
}

function hasAvoidPreferInput(input: AutoBuildInput): boolean {
  return Boolean(
    input.avoidedTypes?.length ||
    input.avoidedClasses?.length ||
    input.preferredTypes?.length ||
    input.preferredClasses?.length,
  );
}

function resolveAvoidPreferMatchFromRecord(
  record: Pick<PreparedAutoBuildRecord, 'typeTokens' | 'classKeys'>,
  input: AutoBuildInput,
): AvoidPreferCandidateMatch {
  return {
    avoided: resolveFacetMatches(record, input.avoidedTypes, input.avoidedClasses).length > 0,
    preferred: resolveFacetMatches(record, input.preferredTypes, input.preferredClasses).length > 0,
  };
}

function resolveCandidateAvoidPreferMatch(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
): AvoidPreferCandidateMatch {
  if (!hasAvoidPreferInput(input)) {
    return NO_AVOID_PREFER_MATCH;
  }

  return (
    AVOID_PREFER_MATCH_BY_CANDIDATE.get(candidate) ??
    resolveAvoidPreferMatchFromRecord(
      {
        typeTokens: resolveCandidateTypeTokens(candidate),
        classKeys: resolveCandidateClassKeys(candidate),
      },
      input,
    )
  );
}

/**
 * 869f63gma. A candidate the search may not place: hard mode, and it carries an avoided type or
 * class. Applied to the seats the search fills - never to the reader's own picks.
 */
function isHardAvoidedCandidate(candidate: AutoBuildCandidate, input: AutoBuildInput): boolean {
  return (
    resolveAutoBuildAvoidMode(input) === 'hard' &&
    resolveCandidateAvoidPreferMatch(candidate, input).avoided
  );
}

/**
 * 869f63gma. The values of `types` and `classes` a record carries, in the order they were given.
 *
 * Matched by the builder's own selected-type and selected-class matching,
 * `resolveMatchedSelectedTypes` and `resolveMatchedSelectedClasses`, over the same tokens: a dual
 * unit's `INT,PSY` is split into both types, so avoiding INT catches it, and a class matches either
 * of the unit's classes, case-folded. No second rule for a dual unit exists anywhere.
 */
function resolveFacetMatches(
  record: Pick<PreparedAutoBuildRecord, 'typeTokens' | 'classKeys'>,
  types: AutoTeamBuilderType[] = [],
  classes: string[] = [],
): string[] {
  return [
    ...resolveMatchedSelectedTypes(record, types),
    ...resolveMatchedSelectedClasses(record, classes),
  ];
}

/** 869f63gma. `resolveFacetMatches` for a character that is not a candidate - a slot, a record. */
export function resolveCharacterFacetMatches(
  character: Pick<CharacterDetailRecord, 'type' | 'classes'>,
  types: AutoTeamBuilderType[] = [],
  classes: string[] = [],
): string[] {
  if (!types.length && !classes.length) {
    return [];
  }

  return resolveFacetMatches(
    {
      typeTokens: resolveCharacterTypeTokens(character.type),
      classKeys: character.classes.map((characterClass) => characterClass.toLowerCase()),
    },
    types,
    classes,
  );
}

/**
 * 869f63gma. The avoided values the team holds in the seats the search filled - what a relaxed
 * hard avoid actually let in. The reader's own picks are theirs and never count.
 */
export function resolveRelaxedAvoidedValues(
  slots: readonly AutoBuildSlot[],
  input: Pick<AutoBuildInput, 'avoidedTypes' | 'avoidedClasses' | 'manualSlots'>,
): string[] {
  const manualCharacterIds = new Set(input.manualSlots.flatMap((slot) => slot.characterIds));
  const held = new Set(
    slots
      .filter((slot) => !manualCharacterIds.has(slot.character.id))
      .flatMap((slot) =>
        resolveCharacterFacetMatches(slot.character, input.avoidedTypes, input.avoidedClasses),
      ),
  );

  return [...(input.avoidedTypes ?? []), ...(input.avoidedClasses ?? [])].filter((value) =>
    held.has(value),
  );
}

export function hasReadableEffectText(record: CharacterDetailRecord): boolean {
  return Boolean(
    normalizeText(record.detail.captainAbility) ||
    normalizeText(record.detail.specialText) ||
    normalizeText(record.detail.sailorAbilities.join(' ')),
  );
}

function countBattleRequiredCharacterGroups(
  battleRequirements: AutoBuildBattleRequirement[],
): number {
  return battleRequirements.reduce(
    (total, battle) => total + battle.requiredCharacterGroups.length,
    0,
  );
}

function selectSubs(
  candidates: AutoBuildCandidate[],
  leaders: AutoBuildCandidate[],
  leaderSlots: AutoBuildCandidate[],
  input: AutoBuildInput,
  leaderCriteria: ActiveLeaderCriteria,
  leaderSuperEffectScope: ActiveLeaderSuperEffectScope,
  battleRequirementAssignmentMode: BattleRequirementAssignmentMode,
  lockedSubs: AutoBuildCandidate[] = [],
  leaderPairProgress: AutoBuildLeaderPairProgress = {},
  onProgress?: AutoTeamBuildAttemptOptions['onProgress'],
): AutoBuildSubSelectionResult {
  const selected = resolveUniqueCandidates(lockedSubs);
  const leaderCandidates = resolveUniqueCandidates(leaders);
  const requiredLeaderSuperEffectMatchingSlots =
    resolveRequiredLeaderSuperEffectMatchingSlots(input);
  const leaderSuperEffectMatchCount = countLeaderSuperEffectScopeMatches(
    leaderSlots,
    leaderSuperEffectScope,
  );
  const leaderCharacterIdSet = new Set(leaderCandidates.map((candidate) => candidate.character.id));
  const leaderPartyConflictKeySet =
    input.requireUniqueBaseCharacterNames && leaderCandidates[0]
      ? new Set(resolveCandidateSameCharacterKeys(leaderCandidates[0]))
      : new Set<string>();
  const createEmptySelectionResult = (): AutoBuildSubSelectionResult => ({
    selected: [],
    rejectedCandidatesByCharacterId: new Map(),
  });

  if (selected.length > TEAM_SUB_SLOT_COUNT) {
    return createEmptySelectionResult();
  }

  if (selected.some((candidate) => leaderCharacterIdSet.has(candidate.character.id))) {
    return createEmptySelectionResult();
  }

  const selectedPartyConflictKeys = new Set<string>();

  if (input.requireUniqueBaseCharacterNames) {
    for (const candidate of selected) {
      if (
        hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) ||
        hasAnyPartyConflictKey(candidate, selectedPartyConflictKeys)
      ) {
        return createEmptySelectionResult();
      }

      addCandidatePartyConflictKeys(selectedPartyConflictKeys, candidate);
    }
  }

  if (
    input.requireAllSelectedClassesPerCharacter &&
    selected.some((candidate) => !candidate.matchesAllSelectedClasses)
  ) {
    return createEmptySelectionResult();
  }

  if (
    selected.some(
      (candidate) => !matchesLeaderBuildScopeForAttempt(candidate, leaderCriteria, input),
    )
  ) {
    return createEmptySelectionResult();
  }

  if (
    selected.some(
      (candidate) => !canCandidateJoinStrictActivationCriteriaSearch(candidate, leaderSlots, input),
    )
  ) {
    return createEmptySelectionResult();
  }

  if (!teamCostWithinBudget(input, leaderSlots[0], selected)) {
    return createEmptySelectionResult();
  }

  if (
    shouldEnforceCaptainAbilityCoverage(input) &&
    !canStillReachLeaderTagConditions(
      [...leaderSlots, ...selected],
      TEAM_SUB_SLOT_COUNT - selected.length,
      leaderCriteria,
    )
  ) {
    return createEmptySelectionResult();
  }

  if (
    !canStillReachLeaderSuperEffectRequirement(
      leaderSuperEffectMatchCount +
        countLeaderSuperEffectScopeMatches(selected, leaderSuperEffectScope),
      TEAM_SUB_SLOT_COUNT - selected.length,
      requiredLeaderSuperEffectMatchingSlots,
    )
  ) {
    return createEmptySelectionResult();
  }

  if (
    !matchesActiveSuperEffectScopePrefix(
      [...leaderSlots, ...selected],
      requiredLeaderSuperEffectMatchingSlots,
    )
  ) {
    return createEmptySelectionResult();
  }

  const activeBattleRequirements = filterIgnoredCaptainAbilityBattleRequirements(
    input.battleRequirements,
  );
  const strictBattleRequiredGroupCount =
    countBattleRequiredCharacterGroups(activeBattleRequirements);

  if (battleRequirementAssignmentMode === 'strict' && strictBattleRequiredGroupCount > 0) {
    const uniqueAssignedCharacterCount = resolveUniqueCandidates([
      ...leaderSlots,
      ...selected,
    ]).length;
    const availableUniqueAssigneeCapacity =
      uniqueAssignedCharacterCount + (TEAM_SUB_SLOT_COUNT - selected.length);

    if (strictBattleRequiredGroupCount > availableUniqueAssigneeCapacity) {
      const currentExclusionCounts = createProgressExclusionCounts();
      incrementProgressExclusionCount(
        currentExclusionCounts,
        'missingRequiredGroup',
        strictBattleRequiredGroupCount - availableUniqueAssigneeCapacity,
      );
      emitAttemptProgress(
        onProgress,
        {
          completedWorkUnits: 0,
          totalWorkUnits: 1,
          checkedCandidates: 0,
          totalCandidatesToCheck: 1,
          currentSlot: Math.min(selected.length + 1, TEAM_SUB_SLOT_COUNT),
          totalSlots: TEAM_SUB_SLOT_COUNT,
          subPoolSize: 0,
          searchNodesVisited: 0,
          currentExclusionCounts,
          ...leaderPairProgress,
        },
        true,
      );
      return createEmptySelectionResult();
    }
  }

  const selectedIds = new Set(selected.map((candidate) => candidate.character.id));
  const subAbilityDemandContext = collectSubAbilityDemandContext(
    input,
    battleRequirementAssignmentMode,
    leaderCriteria,
    [...leaderSlots, ...selected],
    leaderSlots,
  );
  const permanentExclusionCounts = createProgressExclusionCounts();
  const rankedPool = candidates
    .filter((candidate) => {
      if (
        leaderCharacterIdSet.has(candidate.character.id) ||
        selectedIds.has(candidate.character.id)
      ) {
        incrementProgressExclusionCount(permanentExclusionCounts, 'alreadyUsed');
        return false;
      }

      if (
        input.requireUniqueBaseCharacterNames &&
        (hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) ||
          hasAnyPartyConflictKey(candidate, selectedPartyConflictKeys))
      ) {
        incrementProgressExclusionCount(permanentExclusionCounts, 'duplicateBaseCharacter');
        return false;
      }

      if (
        !matchesLeaderBuildScopeForAttempt(candidate, leaderCriteria, input) ||
        !canCandidateJoinStrictActivationCriteriaSearch(candidate, leaderSlots, input) ||
        (shouldEnforceCaptainAbilityCoverage(input) &&
          !canStillReachLeaderTagConditions(
            [...leaderSlots, ...selected, candidate],
            TEAM_SUB_SLOT_COUNT - selected.length - 1,
            leaderCriteria,
          )) ||
        !matchesActiveSuperEffectScopePrefix(
          [...leaderSlots, ...selected, candidate],
          requiredLeaderSuperEffectMatchingSlots,
        ) ||
        (input.requireAllSelectedClassesPerCharacter && !candidate.matchesAllSelectedClasses)
      ) {
        incrementProgressExclusionCount(permanentExclusionCounts, 'leaderScope');
        return false;
      }

      if (!canAddSubWithinTeamCostBudget(input, leaderSlots[0], selected, candidate)) {
        incrementProgressExclusionCount(permanentExclusionCounts, 'costBudget');
        return false;
      }

      return true;
    })
    .map((candidate): RankedAutoBuildSubCandidate => ({
      candidate,
      rank: resolveAutoFillSubCandidateRank(
        candidate,
        input,
        subAbilityDemandContext,
        leaderCriteria,
      ),
    }))
    .sort((left, right) =>
      compareAutoFillSubCandidateRanks(left, right, input, subAbilityDemandContext),
    );
  const pool = rankedPool.map((entry) => entry.candidate);
  let subSearchWorkUnits = 0;
  const currentExclusionCounts = createProgressExclusionCounts();
  const estimatedSubSearchWorkUnits = Math.max(
    1,
    pool.length *
      Math.max(
        1,
        TEAM_SUB_SLOT_COUNT - selected.length,
        battleRequirementAssignmentMode === 'strict' ? strictBattleRequiredGroupCount : 0,
      ),
  );
  const emitSubSearchProgress = (currentSelectionLength: number, force = false): void => {
    const totalWorkUnits = Math.max(
      estimatedSubSearchWorkUnits,
      subSearchWorkUnits + Math.max(1, pool.length),
    );

    emitAttemptProgress(
      onProgress,
      {
        completedWorkUnits: subSearchWorkUnits,
        totalWorkUnits,
        checkedCandidates: Math.min(subSearchWorkUnits, pool.length),
        totalCandidatesToCheck: Math.max(1, pool.length),
        currentSlot: Math.min(currentSelectionLength + 1, TEAM_SUB_SLOT_COUNT),
        totalSlots: TEAM_SUB_SLOT_COUNT,
        subPoolSize: pool.length,
        searchNodesVisited: subSearchWorkUnits,
        permanentExclusionCounts,
        currentExclusionCounts,
        ...leaderPairProgress,
      },
      force,
    );
  };

  emitSubSearchProgress(selected.length, true);

  const isCompleteSelectionValid = (nextSelection: AutoBuildCandidate[]): boolean => {
    const teamCandidates = [...leaderSlots, ...nextSelection];
    const activeSuperEffectScope = resolveActiveLeaderSuperEffectScope(teamCandidates);

    if (
      requiredLeaderSuperEffectMatchingSlots !== null &&
      (!activeSuperEffectScope.isParseable ||
        countLeaderSuperEffectScopeMatches(teamCandidates, activeSuperEffectScope) <
          requiredLeaderSuperEffectMatchingSlots)
    ) {
      return false;
    }

    const nextCoverage = summarizeCoverage(
      teamCandidates,
      input,
      leaderCriteria,
      leaderSlots,
      battleRequirementAssignmentMode,
    );

    if (
      shouldEnforceCaptainAbilityCoverage(input) &&
      !allSubSlotsMatchLeaderBuildScope(teamCandidates, leaderSlots, leaderCriteria)
    ) {
      return false;
    }

    if (
      shouldRequireAllLeaderTiersCovered(input) &&
      !nextCoverage.leaderCriteria.allLeaderTiersCovered
    ) {
      return false;
    }

    if (
      shouldEnforceCaptainAbilityCoverage(input) &&
      !matchesActiveLeaderTagConditions(teamCandidates, leaderCriteria)
    ) {
      return false;
    }

    if (input.requireAllSelectedTypesInTeam && !nextCoverage.coversAllSelectedTypes) {
      return false;
    }

    if (
      input.requireAllSelectedCharacterTagsInTeam &&
      !nextCoverage.coversAllSelectedCharacterTags
    ) {
      return false;
    }

    if (nextCoverage.coversCharacterTagSets === false) {
      return false;
    }

    if (
      input.requireAllSelectedCharacterNamesInTeam &&
      !nextCoverage.coversAllSelectedCharacterNames
    ) {
      return false;
    }

    if (!areActiveActivationCriteriaSatisfied(leaderSlots, teamCandidates, input)) {
      return false;
    }

    if (
      (input.requiredAbilities.length && !nextCoverage.abilityRequirements.matchesAll) ||
      (input.requiredCharacterGroups.length && !nextCoverage.requiredCharacterGroups.matchesAll) ||
      ((input.battleRequirements?.length ?? 0) > 0 && !nextCoverage.battleRequirements?.matchesAll)
    ) {
      return false;
    }

    return true;
  };

  const findNewestValidSelection = (
    startIndex: number,
    currentSelection: AutoBuildCandidate[],
    currentSelectedIds: Set<number>,
    currentPartyConflictKeys: Set<string>,
  ): AutoBuildCandidate[] | null => {
    if (currentSelection.length === TEAM_SUB_SLOT_COUNT) {
      return teamCostWithinBudget(input, leaderSlots[0], currentSelection) &&
        isCompleteSelectionValid(currentSelection)
        ? currentSelection
        : null;
    }

    const remainingSlots = TEAM_SUB_SLOT_COUNT - currentSelection.length;

    if (pool.length - startIndex < remainingSlots) {
      return null;
    }

    for (let index = startIndex; index < pool.length; index += 1) {
      const candidate = pool[index];
      subSearchWorkUnits += 1;
      emitSubSearchProgress(currentSelection.length);

      if (!candidate) {
        continue;
      }

      if (currentSelectedIds.has(candidate.character.id)) {
        incrementProgressExclusionCount(currentExclusionCounts, 'alreadyUsed');
        continue;
      }

      if (
        !canStillReachLeaderSuperEffectRequirement(
          leaderSuperEffectMatchCount +
            countLeaderSuperEffectScopeMatches(currentSelection, leaderSuperEffectScope) +
            (matchesLeaderSuperEffectScope(candidate, leaderSuperEffectScope) ? 1 : 0),
          TEAM_SUB_SLOT_COUNT - (currentSelection.length + 1),
          requiredLeaderSuperEffectMatchingSlots,
        ) ||
        (shouldEnforceCaptainAbilityCoverage(input) &&
          !canStillReachLeaderTagConditions(
            [...leaderSlots, ...currentSelection, candidate],
            TEAM_SUB_SLOT_COUNT - (currentSelection.length + 1),
            leaderCriteria,
          )) ||
        !matchesActiveSuperEffectScopePrefix(
          [...leaderSlots, ...currentSelection, candidate],
          requiredLeaderSuperEffectMatchingSlots,
        ) ||
        !canCandidateJoinStrictActivationCriteriaSearch(candidate, leaderSlots, input)
      ) {
        incrementProgressExclusionCount(currentExclusionCounts, 'leaderScope');
        continue;
      }

      if (!canAddSubWithinTeamCostBudget(input, leaderSlots[0], currentSelection, candidate)) {
        incrementProgressExclusionCount(currentExclusionCounts, 'costBudget');
        continue;
      }

      if (
        input.requireUniqueBaseCharacterNames &&
        (hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) ||
          hasAnyPartyConflictKey(candidate, currentPartyConflictKeys))
      ) {
        incrementProgressExclusionCount(currentExclusionCounts, 'duplicateBaseCharacter');
        continue;
      }

      const nextSelection = [...currentSelection, candidate];
      const nextSelectedIds = new Set(currentSelectedIds);
      const nextPartyConflictKeys = new Set(currentPartyConflictKeys);

      nextSelectedIds.add(candidate.character.id);

      if (input.requireUniqueBaseCharacterNames) {
        addCandidatePartyConflictKeys(nextPartyConflictKeys, candidate);
      }

      const result = findNewestValidSelection(
        index + 1,
        nextSelection,
        nextSelectedIds,
        nextPartyConflictKeys,
      );

      if (result) {
        return result;
      }
    }

    return null;
  };

  const canAddCandidateToSelection = (
    candidate: AutoBuildCandidate,
    currentSelection: AutoBuildCandidate[],
    currentPartyConflictKeys: Set<string>,
  ): boolean => {
    return (
      currentSelection.length < TEAM_SUB_SLOT_COUNT &&
      canStillReachLeaderSuperEffectRequirement(
        leaderSuperEffectMatchCount +
          countLeaderSuperEffectScopeMatches(currentSelection, leaderSuperEffectScope) +
          (matchesLeaderSuperEffectScope(candidate, leaderSuperEffectScope) ? 1 : 0),
        TEAM_SUB_SLOT_COUNT - (currentSelection.length + 1),
        requiredLeaderSuperEffectMatchingSlots,
      ) &&
      (!shouldEnforceCaptainAbilityCoverage(input) ||
        canStillReachLeaderTagConditions(
          [...leaderSlots, ...currentSelection, candidate],
          TEAM_SUB_SLOT_COUNT - (currentSelection.length + 1),
          leaderCriteria,
        )) &&
      matchesActiveSuperEffectScopePrefix(
        [...leaderSlots, ...currentSelection, candidate],
        requiredLeaderSuperEffectMatchingSlots,
      ) &&
      canCandidateJoinStrictActivationCriteriaSearch(candidate, leaderSlots, input) &&
      canAddSubWithinTeamCostBudget(input, leaderSlots[0], currentSelection, candidate) &&
      (!input.requireUniqueBaseCharacterNames ||
        (!hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) &&
          !hasAnyPartyConflictKey(candidate, currentPartyConflictKeys)))
    );
  };

  const appendCandidateToSelection = (
    candidate: AutoBuildCandidate,
    currentSelection: AutoBuildCandidate[],
    currentSelectedIds: Set<number>,
    currentPartyConflictKeys: Set<string>,
  ): {
    partyConflictKeys: Set<string>;
    selectedIds: Set<number>;
    selection: AutoBuildCandidate[];
  } => {
    const nextSelection = [...currentSelection, candidate];
    const nextSelectedIds = new Set(currentSelectedIds);
    const nextPartyConflictKeys = new Set(currentPartyConflictKeys);

    nextSelectedIds.add(candidate.character.id);

    if (input.requireUniqueBaseCharacterNames) {
      addCandidatePartyConflictKeys(nextPartyConflictKeys, candidate);
    }

    return {
      partyConflictKeys: nextPartyConflictKeys,
      selectedIds: nextSelectedIds,
      selection: nextSelection,
    };
  };

  const findCounterAnchoredValidSelection = (): AutoBuildCandidate[] | null => {
    const battleRequirements = activeBattleRequirements;

    if (!battleRequirements.length) {
      return null;
    }

    const battleAssignmentCandidates = resolveUniqueCandidates([
      ...leaderSlots,
      ...selected,
      ...pool,
    ]);
    const matchingCandidatesByBattleGroup = new Map<string, AutoBuildCandidate[]>();
    const resolveMatchingBattleGroupCandidates = (
      battleIndex: number,
      groupIndex: number,
      group: AutoBuildRequiredCharacterGroup,
    ): AutoBuildCandidate[] => {
      const cacheKey = `${battleIndex}:${groupIndex}`;
      const cachedCandidates = matchingCandidatesByBattleGroup.get(cacheKey);

      if (cachedCandidates) {
        return cachedCandidates;
      }

      const matchingCandidates = battleAssignmentCandidates.filter((candidate) =>
        candidateMatchesRequiredCharacterGroup(candidate, group, leaderCandidates),
      );

      matchingCandidatesByBattleGroup.set(cacheKey, matchingCandidates);
      return matchingCandidates;
    };

    const assignBattle = (
      battleIndex: number,
      currentSelection: AutoBuildCandidate[],
      currentSelectedIds: Set<number>,
      currentPartyConflictKeys: Set<string>,
      globallyUsedCharacterIds: Set<number>,
    ): AutoBuildCandidate[] | null => {
      const battle = battleRequirements[battleIndex];

      if (!battle) {
        return findNewestValidSelection(
          0,
          currentSelection,
          currentSelectedIds,
          currentPartyConflictKeys,
        );
      }

      const groups = battle.requiredCharacterGroups
        .map((group, index) => {
          const matchingCandidates = resolveMatchingBattleGroupCandidates(
            battleIndex,
            index,
            group,
          );

          return {
            group,
            index,
            matchingCandidates,
            missingCandidateCount: battleAssignmentCandidates.length - matchingCandidates.length,
          };
        })
        .sort(
          (left, right) =>
            left.matchingCandidates.length - right.matchingCandidates.length ||
            right.group.abilities.length - left.group.abilities.length ||
            left.index - right.index,
        );

      const assignGroup = (
        groupIndex: number,
        battleUsedCharacterIds: Set<number>,
        nextSelection: AutoBuildCandidate[],
        nextSelectedIds: Set<number>,
        nextPartyConflictKeys: Set<string>,
      ): AutoBuildCandidate[] | null => {
        const groupEntry = groups[groupIndex];

        if (!groupEntry) {
          const nextGloballyUsedCharacterIds = new Set(globallyUsedCharacterIds);
          battleUsedCharacterIds.forEach((characterId) =>
            nextGloballyUsedCharacterIds.add(characterId),
          );

          return assignBattle(
            battleIndex + 1,
            nextSelection,
            nextSelectedIds,
            nextPartyConflictKeys,
            nextGloballyUsedCharacterIds,
          );
        }

        if (!groupEntry.matchingCandidates.length) {
          incrementProgressExclusionCount(
            currentExclusionCounts,
            'missingRequiredGroup',
            Math.max(1, groupEntry.missingCandidateCount),
          );
          return null;
        }

        incrementProgressExclusionCount(
          currentExclusionCounts,
          'missingRequiredGroup',
          groupEntry.missingCandidateCount,
        );

        for (const candidate of groupEntry.matchingCandidates) {
          subSearchWorkUnits += 1;
          emitSubSearchProgress(nextSelection.length);

          const characterId = candidate.character.id;

          if (
            globallyUsedCharacterIds.has(characterId) ||
            (battleRequirementAssignmentMode === 'strict' &&
              battleUsedCharacterIds.has(characterId))
          ) {
            incrementProgressExclusionCount(currentExclusionCounts, 'alreadyUsed');
            continue;
          }

          const candidateAlreadyAvailable =
            leaderCharacterIdSet.has(characterId) || nextSelectedIds.has(characterId);

          if (
            !candidateAlreadyAvailable &&
            !canAddCandidateToSelection(candidate, nextSelection, nextPartyConflictKeys)
          ) {
            if (
              input.requireUniqueBaseCharacterNames &&
              (hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) ||
                hasAnyPartyConflictKey(candidate, nextPartyConflictKeys))
            ) {
              incrementProgressExclusionCount(currentExclusionCounts, 'duplicateBaseCharacter');
            } else if (
              !canAddSubWithinTeamCostBudget(input, leaderSlots[0], nextSelection, candidate)
            ) {
              incrementProgressExclusionCount(currentExclusionCounts, 'costBudget');
            } else {
              incrementProgressExclusionCount(currentExclusionCounts, 'leaderScope');
            }
            continue;
          }

          const nextBattleUsedCharacterIds = new Set(battleUsedCharacterIds);
          nextBattleUsedCharacterIds.add(characterId);

          const assignmentState = candidateAlreadyAvailable
            ? {
                partyConflictKeys: nextPartyConflictKeys,
                selectedIds: nextSelectedIds,
                selection: nextSelection,
              }
            : appendCandidateToSelection(
                candidate,
                nextSelection,
                nextSelectedIds,
                nextPartyConflictKeys,
              );
          const result = assignGroup(
            groupIndex + 1,
            nextBattleUsedCharacterIds,
            assignmentState.selection,
            assignmentState.selectedIds,
            assignmentState.partyConflictKeys,
          );

          if (result) {
            return result;
          }
        }

        return null;
      };

      return assignGroup(
        0,
        new Set<number>(),
        currentSelection,
        currentSelectedIds,
        currentPartyConflictKeys,
      );
    };

    return assignBattle(0, selected, selectedIds, selectedPartyConflictKeys, new Set<number>());
  };

  const counterAnchoredSelection = findCounterAnchoredValidSelection();

  if (counterAnchoredSelection) {
    return buildSubSelectionResult(counterAnchoredSelection);
  }

  // Strict mode means "do not fall back to a team that ignores a battle requirement". A battle
  // that carries NO required character groups imposes no requirement, so there is nothing for a
  // team to ignore and nothing to be strict about - but `findCounterAnchoredValidSelection`
  // returns null for it all the same, and without this guard that null becomes an empty team.
  //
  // That is reachable from the UI: `normalizeBattleRequirementsWithLegacyFallback` synthesises a
  // battle whenever any enemy mechanic is set, and fourteen of the catalogue's entries carry
  // `derivedAbilityKey: null` - Immunity, Block Orbs, Orb Shuffle and the rest - so they produce
  // a battle with zero groups. Ticking one used to return NO TEAM AT ALL rather than the team the
  // player would have got without ticking it.
  const hasEnforceableBattleRequirement = (input.battleRequirements ?? []).some(
    (battle) => (battle.requiredCharacterGroups?.length ?? 0) > 0,
  );

  if (hasEnforceableBattleRequirement && battleRequirementAssignmentMode === 'strict') {
    return createEmptySelectionResult();
  }

  return buildSubSelectionResult(
    findNewestValidSelection(0, selected, selectedIds, selectedPartyConflictKeys) ?? selected,
  );

  function buildSubSelectionResult(finalSelection: AutoBuildCandidate[]): AutoBuildSubSelectionResult {
    return {
      selected: finalSelection,
      rejectedCandidatesByCharacterId: buildRejectedSubCandidateExplanationMap(
        finalSelection,
        rankedPool,
        input,
        subAbilityDemandContext,
        leaderCriteria,
        leaderSlots,
        leaderPartyConflictKeySet,
        requiredLeaderSuperEffectMatchingSlots,
        battleRequirementAssignmentMode,
      ),
    };
  }
}

function buildLeaderRejectedCandidateExplanations(
  selectedCandidate: AutoBuildCandidate,
  leaderOptions: AutoBuildCandidate[],
  input: AutoBuildInput,
  options: AutoTeamBuildAttemptOptions,
  teamCandidates: AutoBuildCandidate[],
  isManualPick: boolean,
): AutoBuildRejectedCandidateExplanation[] {
  const teamCharacterIds = new Set(teamCandidates.map((candidate) => candidate.character.id));
  const selectedRequirementScore = resolveLeaderRequirementPriorityScore(selectedCandidate, input);
  const rejectedCandidates: AutoBuildRejectedCandidateExplanation[] = [];

  for (const candidate of leaderOptions) {
    if (candidate.character.id === selectedCandidate.character.id) {
      continue;
    }

    const reasons: AutoBuildRejectedCandidateReason[] = [];

    if (isManualPick) {
      pushRejectedCandidateReason(reasons, 'manualSlotLocked');
    }

    if (teamCharacterIds.has(candidate.character.id)) {
      pushRejectedCandidateReason(reasons, 'alreadySelected');
    }

    // Only reasons that hold (869exmmgk). The leader order weighs requirements, then the newest
    // id; it never looks at selected filters, so "matches fewer filters" was never true. Covering
    // fewer leader-scoped requirements is a reason whichever way the order came out - the search
    // does try higher-ranked leaders first and move past the ones whose team does not work.
    if (selectedRequirementScore > resolveLeaderRequirementPriorityScore(candidate, input)) {
      pushRejectedCandidateReason(reasons, 'lowerRequirementDemand');
    } else if (compareAutoFillLeaderCandidates(selectedCandidate, candidate, input, options) < 0) {
      pushRejectedCandidateReason(reasons, 'rankingTieBreak');
    }

    rejectedCandidates.push(buildRejectedCandidateExplanation(candidate, reasons));

    if (rejectedCandidates.length >= REJECTED_CANDIDATE_EXPLANATION_LIMIT) {
      break;
    }
  }

  return rejectedCandidates;
}

function buildRejectedSubCandidateExplanationMap(
  selectedCandidates: AutoBuildCandidate[],
  rankedPool: RankedAutoBuildSubCandidate[],
  input: AutoBuildInput,
  subAbilityDemandContext: SubAbilityDemandContext,
  leaderCriteria: ActiveLeaderCriteria,
  leaderSlots: AutoBuildCandidate[],
  leaderPartyConflictKeySet: Set<string>,
  requiredLeaderSuperEffectMatchingSlots: number | null,
  battleRequirementAssignmentMode: BattleRequirementAssignmentMode,
): Map<number, AutoBuildRejectedCandidateExplanation[]> {
  const rankedPoolByCharacterId = new Map(
    rankedPool.map((entry) => [entry.candidate.character.id, entry] as const),
  );
  const selectedCharacterIds = new Set(
    selectedCandidates.map((candidate) => candidate.character.id),
  );
  const rejectedCandidateMap = new Map<number, AutoBuildRejectedCandidateExplanation[]>();

  for (const selectedCandidate of selectedCandidates) {
    const selectedRankedEntry =
      rankedPoolByCharacterId.get(selectedCandidate.character.id) ??
      createRankedSubCandidate(selectedCandidate, input, subAbilityDemandContext, leaderCriteria);
    const rejectedCandidates: AutoBuildRejectedCandidateExplanation[] = [];
    let includedAlreadySelectedCandidate = false;

    for (const rejectedEntry of rankedPool) {
      const candidate = rejectedEntry.candidate;

      if (candidate.character.id === selectedCandidate.character.id) {
        continue;
      }

      const isAlreadySelected = selectedCharacterIds.has(candidate.character.id);

      if (isAlreadySelected && includedAlreadySelectedCandidate) {
        continue;
      }

      const reasons = resolveRejectedSubCandidateReasons(
        candidate,
        rejectedEntry,
        selectedCandidate,
        selectedRankedEntry,
        selectedCandidates,
        isAlreadySelected,
        rankedPoolByCharacterId,
        input,
        subAbilityDemandContext,
        leaderCriteria,
        leaderSlots,
        leaderPartyConflictKeySet,
        requiredLeaderSuperEffectMatchingSlots,
        battleRequirementAssignmentMode,
      );

      if (isAlreadySelected) {
        includedAlreadySelectedCandidate = true;
      }

      rejectedCandidates.push(buildRejectedCandidateExplanation(candidate, reasons));

      if (rejectedCandidates.length >= REJECTED_CANDIDATE_EXPLANATION_LIMIT) {
        break;
      }
    }

    rejectedCandidateMap.set(selectedCandidate.character.id, rejectedCandidates);
  }

  return rejectedCandidateMap;
}

function resolveRejectedSubCandidateReasons(
  candidate: AutoBuildCandidate,
  rejectedEntry: RankedAutoBuildSubCandidate,
  selectedCandidate: AutoBuildCandidate,
  selectedEntry: RankedAutoBuildSubCandidate,
  selectedCandidates: AutoBuildCandidate[],
  isAlreadySelected: boolean,
  rankedPoolByCharacterId: Map<number, RankedAutoBuildSubCandidate>,
  input: AutoBuildInput,
  subAbilityDemandContext: SubAbilityDemandContext,
  leaderCriteria: ActiveLeaderCriteria,
  leaderSlots: AutoBuildCandidate[],
  leaderPartyConflictKeySet: Set<string>,
  requiredLeaderSuperEffectMatchingSlots: number | null,
  battleRequirementAssignmentMode: BattleRequirementAssignmentMode,
): AutoBuildRejectedCandidateReason[] {
  const reasons: AutoBuildRejectedCandidateReason[] = [];
  const selectedWasManualLocked = !rankedPoolByCharacterId.has(selectedCandidate.character.id);

  if (selectedWasManualLocked) {
    pushRejectedCandidateReason(reasons, 'manualSlotLocked');
  }

  if (isAlreadySelected) {
    pushRejectedCandidateReason(reasons, 'alreadySelected');
  }

  if (!isAlreadySelected) {
    pushRejectedSubConstraintReasons(
      reasons,
      candidate,
      selectedCandidate,
      selectedCandidates,
      input,
      leaderCriteria,
      leaderSlots,
      leaderPartyConflictKeySet,
      requiredLeaderSuperEffectMatchingSlots,
      battleRequirementAssignmentMode,
    );
  }

  // After the hard constraints, the one preference that decided (869exmmgk): a score where the
  // picked sub was merely higher, on a dimension the ranking never compared, is not a reason.
  const decisiveReason = resolveDecisiveSubRankReason(
    selectedEntry,
    rejectedEntry,
    input,
    subAbilityDemandContext,
  );

  if (decisiveReason) {
    pushRejectedCandidateReason(reasons, decisiveReason);
  }

  if (!reasons.length) {
    pushRejectedCandidateReason(reasons, 'rankingTieBreak');
  }

  return reasons;
}

/**
 * The rank dimension that put the picked sub ahead of an alternative, walked in exactly the order
 * compareAutoFillSubCandidateRanks() applies them - or null when the alternative ranks ahead, so
 * the ranking did not decide against it. Keep the two in step.
 */
export function resolveDecisiveSubRankReason(
  selected: RankedAutoBuildSubCandidate,
  rejected: RankedAutoBuildSubCandidate,
  input: AutoBuildInput,
  subAbilityDemandContext: SubAbilityDemandContext,
): AutoBuildRejectedCandidateReason['code'] | null {
  const strictBattleAssignment = subAbilityDemandContext.battleAssignmentMode === 'strict';
  const steps: Array<[number, AutoBuildRejectedCandidateReason['code']]> = [];

  if (
    subAbilityDemandContext.requirements.length > 0 ||
    subAbilityDemandContext.battleRequirements.length > 0 ||
    subAbilityDemandContext.leaderTagConditionSets.length > 0
  ) {
    if (strictBattleAssignment) {
      steps.push([
        selected.rank.strictBattleGroupPreferenceScore -
          rejected.rank.strictBattleGroupPreferenceScore,
        'lowerRequirementDemand',
      ]);
    }

    steps.push([selected.rank.demandScore - rejected.rank.demandScore, 'lowerRequirementDemand']);
    steps.push([
      selected.rank.leaderTagConditionScore - rejected.rank.leaderTagConditionScore,
      'lowerLeaderCoverageScore',
    ]);

    if (strictBattleAssignment) {
      // Lower spread ranks first, so the picked sub wins this one by having less.
      steps.push([
        rejected.rank.strictBattleGroupSpreadScore - selected.rank.strictBattleGroupSpreadScore,
        'lowerRequirementDemand',
      ]);
    }

    steps.push([
      selected.rank.coverageRoleScore - rejected.rank.coverageRoleScore,
      'lowerCoverageContribution',
    ]);
  }

  if (input.allowPartialCaptainAbilityCoverage) {
    steps.push([
      selected.rank.leaderCriteriaCoveragePreferenceScore -
        rejected.rank.leaderCriteriaCoveragePreferenceScore,
      'lowerLeaderCoverageScore',
    ]);
  }

  steps.push([
    selected.rank.selectedFilterScore - rejected.rank.selectedFilterScore,
    'lowerSelectedFilterScore',
  ]);

  for (const [difference, code] of steps) {
    if (difference > 0) {
      return code;
    }

    if (difference < 0) {
      return null;
    }
  }

  return compareCandidatesByNewestId(selected.candidate, rejected.candidate) < 0
    ? 'rankingTieBreak'
    : null;
}

function pushRejectedSubConstraintReasons(
  reasons: AutoBuildRejectedCandidateReason[],
  candidate: AutoBuildCandidate,
  selectedCandidate: AutoBuildCandidate,
  selectedCandidates: AutoBuildCandidate[],
  input: AutoBuildInput,
  leaderCriteria: ActiveLeaderCriteria,
  leaderSlots: AutoBuildCandidate[],
  leaderPartyConflictKeySet: Set<string>,
  requiredLeaderSuperEffectMatchingSlots: number | null,
  battleRequirementAssignmentMode: BattleRequirementAssignmentMode,
): void {
  const replacementSubs = selectedCandidates.map((currentCandidate) =>
    currentCandidate.character.id === selectedCandidate.character.id ? candidate : currentCandidate,
  );
  const otherSubs = selectedCandidates.filter(
    (currentCandidate) => currentCandidate.character.id !== selectedCandidate.character.id,
  );
  const otherSubPartyConflictKeys = new Set<string>();

  if (input.requireUniqueBaseCharacterNames) {
    for (const otherSub of otherSubs) {
      addCandidatePartyConflictKeys(otherSubPartyConflictKeys, otherSub);
    }

    if (
      hasAnyPartyConflictKey(candidate, leaderPartyConflictKeySet) ||
      hasAnyPartyConflictKey(candidate, otherSubPartyConflictKeys)
    ) {
      pushRejectedCandidateReason(reasons, 'duplicateBaseConflict');
    }
  }

  const candidateTeam = [...leaderSlots, ...replacementSubs];
  const shouldCheckLeaderSuperEffectScope = requiredLeaderSuperEffectMatchingSlots !== null;
  const activeSuperEffectScope = shouldCheckLeaderSuperEffectScope
    ? resolveActiveLeaderSuperEffectScope(candidateTeam)
    : null;

  if (
    !matchesLeaderBuildScopeForAttempt(candidate, leaderCriteria, input) ||
    !canCandidateJoinStrictActivationCriteriaSearch(candidate, leaderSlots, input) ||
    (shouldCheckLeaderSuperEffectScope &&
      (!matchesActiveSuperEffectScopePrefix(
        candidateTeam,
        requiredLeaderSuperEffectMatchingSlots,
      ) ||
        !activeSuperEffectScope?.isParseable ||
        countLeaderSuperEffectScopeMatches(candidateTeam, activeSuperEffectScope) <
          requiredLeaderSuperEffectMatchingSlots)) ||
    (input.requireAllSelectedClassesPerCharacter && !candidate.matchesAllSelectedClasses) ||
    (shouldEnforceCaptainAbilityCoverage(input) &&
      (!canStillReachLeaderTagConditions(candidateTeam, 0, leaderCriteria) ||
        !allSubSlotsMatchLeaderBuildScope(candidateTeam, leaderSlots, leaderCriteria) ||
        !matchesActiveLeaderTagConditions(candidateTeam, leaderCriteria)))
  ) {
    pushRejectedCandidateReason(reasons, 'leaderScopeConstraint');
  }

  if (!teamCostWithinBudget(input, leaderSlots[0], replacementSubs)) {
    pushRejectedCandidateReason(reasons, 'costConstraint');
  }

  const missesActivationCriteria =
    (input.requireLeaderSuperSpecialCriteria || input.requireSuperTandemCriteria) &&
    !areActiveActivationCriteriaSatisfied(leaderSlots, candidateTeam, input);
  const shouldCheckRequiredCoverage = shouldEvaluateRejectedSubRequiredCoverage(input);
  const coverage = shouldCheckRequiredCoverage
    ? summarizeCoverage(
        candidateTeam,
        input,
        leaderCriteria,
        leaderSlots,
        battleRequirementAssignmentMode,
      )
    : null;
  const missesRequiredCoverage =
    coverage !== null &&
    ((shouldRequireAllLeaderTiersCovered(input) && !coverage.leaderCriteria.allLeaderTiersCovered) ||
      (input.requireAllSelectedTypesInTeam && !coverage.coversAllSelectedTypes) ||
      (input.requireAllSelectedCharacterTagsInTeam && !coverage.coversAllSelectedCharacterTags) ||
      coverage.coversCharacterTagSets === false ||
      (input.requireAllSelectedCharacterNamesInTeam && !coverage.coversAllSelectedCharacterNames) ||
      (input.requiredAbilities.length && !coverage.abilityRequirements.matchesAll) ||
      (input.requiredCharacterGroups.length && !coverage.requiredCharacterGroups.matchesAll) ||
      ((input.battleRequirements?.length ?? 0) > 0 && !coverage.battleRequirements?.matchesAll));

  if (missesActivationCriteria || missesRequiredCoverage) {
    pushRejectedCandidateReason(reasons, 'requiredConstraint');
  }
}

function shouldEvaluateRejectedSubRequiredCoverage(input: AutoBuildInput): boolean {
  return (
    shouldRequireAllLeaderTiersCovered(input) ||
    input.requireAllSelectedTypesInTeam ||
    input.requireAllSelectedCharacterTagsInTeam ||
    hasActiveCharacterTagSetRequirement(input) ||
    input.requireAllSelectedCharacterNamesInTeam ||
    input.requiredAbilities.length > 0 ||
    input.requiredCharacterGroups.length > 0 ||
    (input.battleRequirements?.length ?? 0) > 0
  );
}

function createRankedSubCandidate(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
  subAbilityDemandContext: SubAbilityDemandContext,
  leaderCriteria: ActiveLeaderCriteria,
): RankedAutoBuildSubCandidate {
  return {
    candidate,
    rank: resolveAutoFillSubCandidateRank(
      candidate,
      input,
      subAbilityDemandContext,
      leaderCriteria,
    ),
  };
}

function buildRejectedCandidateExplanation(
  candidate: AutoBuildCandidate,
  reasons: AutoBuildRejectedCandidateReason[],
): AutoBuildRejectedCandidateExplanation {
  return {
    characterId: candidate.character.id,
    characterName: candidate.character.name,
    reasons: dedupeRejectedCandidateReasons(reasons).slice(0, 3),
  };
}

function pushRejectedCandidateReason(
  reasons: AutoBuildRejectedCandidateReason[],
  code: AutoBuildRejectedCandidateReason['code'],
  params?: AutoBuildRejectedCandidateReason['params'],
): void {
  if (reasons.some((reason) => reason.code === code)) {
    return;
  }

  reasons.push(params ? { code, params } : { code });
}

function dedupeRejectedCandidateReasons(
  reasons: AutoBuildRejectedCandidateReason[],
): AutoBuildRejectedCandidateReason[] {
  const seenCodes = new Set<AutoBuildRejectedCandidateReason['code']>();
  const dedupedReasons: AutoBuildRejectedCandidateReason[] = [];

  for (const reason of reasons) {
    if (seenCodes.has(reason.code)) {
      continue;
    }

    seenCodes.add(reason.code);
    dedupedReasons.push(reason);
  }

  // Nothing was recorded against it: it ranked ahead and the search still moved past it. Saying
  // "lost the tie-break" there would name a tie-break it won (review, 869exmmgk).
  return dedupedReasons.length ? dedupedReasons : [{ code: 'searchRejectedTeam' }];
}

function resolveAutoFillSubCandidateRank(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
  subAbilityDemandContext: SubAbilityDemandContext,
  leaderCriteria: ActiveLeaderCriteria,
): AutoBuildSubCandidateRank {
  return {
    strictBattleGroupPreferenceScore:
      subAbilityDemandContext.battleAssignmentMode === 'strict'
        ? resolveStrictBattleGroupPreferenceScore(
            candidate,
            subAbilityDemandContext.battleRequirements,
          )
        : 0,
    demandScore: resolveSubAbilityDemandScore(candidate, subAbilityDemandContext),
    leaderTagConditionScore: resolveLeaderTagConditionDemandScore(
      candidate,
      subAbilityDemandContext,
    ),
    strictBattleGroupSpreadScore:
      subAbilityDemandContext.battleAssignmentMode === 'strict'
        ? resolveStrictBattleGroupSpreadScore(candidate, subAbilityDemandContext.battleRequirements)
        : 0,
    coverageRoleScore: resolveSubCoverageRoleScore(candidate),
    leaderCriteriaCoveragePreferenceScore: input.allowPartialCaptainAbilityCoverage
      ? resolveLeaderCriteriaCoveragePreferenceScore(candidate, leaderCriteria)
      : 0,
    selectedFilterScore: resolveSubSelectedFilterScore(candidate, input),
  };
}

export function compareAutoFillSubCandidateRanks(
  left: RankedAutoBuildSubCandidate,
  right: RankedAutoBuildSubCandidate,
  input: AutoBuildInput,
  subAbilityDemandContext: SubAbilityDemandContext,
): number {
  if (
    subAbilityDemandContext.requirements.length > 0 ||
    subAbilityDemandContext.battleRequirements.length > 0 ||
    subAbilityDemandContext.leaderTagConditionSets.length > 0
  ) {
    if (subAbilityDemandContext.battleAssignmentMode === 'strict') {
      const strictGroupPreferenceDifference =
        right.rank.strictBattleGroupPreferenceScore - left.rank.strictBattleGroupPreferenceScore;

      if (strictGroupPreferenceDifference !== 0) {
        return strictGroupPreferenceDifference;
      }
    }

    const demandDifference = right.rank.demandScore - left.rank.demandScore;

    if (demandDifference !== 0) {
      return demandDifference;
    }

    const leaderTagConditionDifference =
      right.rank.leaderTagConditionScore - left.rank.leaderTagConditionScore;

    if (leaderTagConditionDifference !== 0) {
      return leaderTagConditionDifference;
    }

    if (subAbilityDemandContext.battleAssignmentMode === 'strict') {
      const battleGroupSpreadDifference =
        left.rank.strictBattleGroupSpreadScore - right.rank.strictBattleGroupSpreadScore;

      if (battleGroupSpreadDifference !== 0) {
        return battleGroupSpreadDifference;
      }
    }

    const coverageDifference = right.rank.coverageRoleScore - left.rank.coverageRoleScore;

    if (coverageDifference !== 0) {
      return coverageDifference;
    }
  }

  if (input.allowPartialCaptainAbilityCoverage) {
    const leaderCoverageDifference =
      right.rank.leaderCriteriaCoveragePreferenceScore -
      left.rank.leaderCriteriaCoveragePreferenceScore;

    if (leaderCoverageDifference !== 0) {
      return leaderCoverageDifference;
    }
  }

  const selectedFilterDifference = right.rank.selectedFilterScore - left.rank.selectedFilterScore;

  if (selectedFilterDifference !== 0) {
    return selectedFilterDifference;
  }

  return compareCandidatesByNewestId(left.candidate, right.candidate);
}

function collectSubAbilityDemandContext(
  input: AutoBuildInput,
  battleAssignmentMode: BattleRequirementAssignmentMode,
  leaderCriteria: ActiveLeaderCriteria,
  leaderTagConditionPrefix: AutoBuildCandidate[],
  crew: AutoBuildCandidate[],
): SubAbilityDemandContext {
  const requirements = [
    ...filterIgnoredCaptainAbilityRequirements(input.requiredAbilities),
    ...filterIgnoredCaptainAbilityRequirementGroups(input.requiredCharacterGroups).flatMap(
      (group) => group.abilities,
    ),
  ];
  const battleRequirements = filterIgnoredCaptainAbilityBattleRequirements(
    input.battleRequirements,
  );

  return {
    requirements:
      battleAssignmentMode === 'strict'
        ? filterSubAbilityDemands(requirements)
        : filterSubAbilityDemands([
            ...requirements,
            ...battleRequirements.flatMap((battle) =>
              battle.requiredCharacterGroups.flatMap((group) => group.abilities),
            ),
          ]),
    battleRequirements,
    crew,
    leaderTagConditionSets: leaderCriteria.tagConditionSets,
    leaderTagConditionPrefix,
    battleAssignmentMode,
  };
}

function resolveSubAbilityDemandScore(
  candidate: AutoBuildCandidate,
  demandContext: SubAbilityDemandContext,
): number {
  const requirementScore = demandContext.requirements.reduce((score, demand) => {
    if (
      !candidateMatchesAbilityRequirement(candidate, demand, demandContext.crew)
    ) {
      return score;
    }

    return score + Math.max(1, demand.requiredCharacterCount);
  }, 0);

  if (demandContext.battleAssignmentMode !== 'strict') {
    return requirementScore;
  }

  return (
    requirementScore +
    demandContext.battleRequirements.reduce(
      (score, battle) => score + resolveStrictBattleGroupDemandScore(candidate, battle),
      0,
    )
  );
}

function filterSubAbilityDemands(
  requirements: AutoBuildAbilityRequirement[],
): AutoBuildAbilityRequirement[] {
  return requirements.filter(
    (requirement) =>
      normalizeAbilityRequirementSlotScope(requirement.slotScope) !== 'leader' &&
      normalizeAbilityRequirementSourceScope(requirement.sourceScope) !== 'captainAbility',
  );
}

function resolveStrictBattleGroupDemandScore(
  candidate: AutoBuildCandidate,
  battle: AutoBuildBattleRequirement,
): number {
  return battle.requiredCharacterGroups.reduce((bestScore, group) => {
    if (!candidateMatchesRequiredCharacterGroup(candidate, group, [])) {
      return bestScore;
    }

    return Math.max(bestScore, group.abilities.length);
  }, 0);
}

function resolveLeaderTagConditionDemandScore(
  candidate: AutoBuildCandidate,
  demandContext: SubAbilityDemandContext,
): number {
  const prefixCharacters = demandContext.leaderTagConditionPrefix.map(
    (prefixCandidate) => prefixCandidate.character,
  );

  return demandContext.leaderTagConditionSets.reduce((score, set) => {
    if (
      set.branches.some(
        (branch) => countCaptainTagBranchMatches(prefixCharacters, branch) >= branch.requiredCount,
      )
    ) {
      return score;
    }

    return (
      score +
      set.branches.reduce((bestGain, branch) => {
        if (
          !branch.acceptedKeys.some((key) => resolveCandidateDemandTagKeys(candidate).includes(key))
        ) {
          return bestGain;
        }

        const currentMatches = countCaptainTagBranchMatches(prefixCharacters, branch);
        const currentDeficit = Math.max(0, branch.requiredCount - currentMatches);
        const nextDeficit = Math.max(0, branch.requiredCount - currentMatches - 1);

        return Math.max(bestGain, currentDeficit - nextDeficit);
      }, 0)
    );
  }, 0);
}

function normalizeTagKeyForDemand(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function resolveStrictBattleGroupSpreadScore(
  candidate: AutoBuildCandidate,
  battles: AutoBuildBattleRequirement[],
): number {
  return battles.reduce(
    (score, battle) =>
      score +
      battle.requiredCharacterGroups.filter((group) =>
        candidateMatchesRequiredCharacterGroup(candidate, group, []),
      ).length,
    0,
  );
}

function resolveStrictBattleGroupPreferenceScore(
  candidate: AutoBuildCandidate,
  battles: AutoBuildBattleRequirement[],
): number {
  const spreadScore = resolveStrictBattleGroupSpreadScore(candidate, battles);

  if (spreadScore === 1) {
    return 2;
  }

  return spreadScore > 1 ? 1 : 0;
}

function resolveSubCoverageRoleScore(candidate: AutoBuildCandidate): number {
  return (
    candidate.tags.burstRoles.length +
    candidate.tags.consistencyRoles.length +
    candidate.tags.utilityRoles.length
  );
}

/**
 * 869f1q90b. What a boosted character is worth when two candidates are otherwise equal.
 *
 * The terms around it are counts - how many of the reader's selected types, classes, tags and
 * names this candidate matches - so this sits in the same small scale deliberately. A boost is a
 * TIEBREAKER, not an override: a character the reader's own filters match twice over still
 * outranks a boosted one that matches nothing, because the filters are what they asked for and
 * the boost is a fact about this week.
 */
export const BOOSTED_CHARACTER_SCORE = 1;

/**
 * 869f63gma. What a preferred and an avoided unit are worth beside those counts - and unlike the
 * boost, these are meant to decide.
 *
 * The reader asked for them outright, so a preferred unit outranks every unit that is not, and an
 * avoided one ranks below every unit that is not, whatever else either matches. The counts they sit
 * beside cannot reach a thousand - two types, two classes, the reader's own tags and names, the
 * all-classes point and a boost - so the order they already give is kept within each group. The
 * penalty is twice the bonus, so a unit that is both still ranks below every unit that is not
 * avoided. Still a rank, not a filter: the demand terms compared before this score are untouched,
 * so an avoided unit the requirements cannot do without is kept. No number reaches the reader.
 */
export const PREFERRED_UNIT_RANK_BONUS = 1000;
export const AVOIDED_UNIT_RANK_PENALTY = 2 * PREFERRED_UNIT_RANK_BONUS;

function resolveAvoidPreferRankScore(candidate: AutoBuildCandidate, input: AutoBuildInput): number {
  const match = resolveCandidateAvoidPreferMatch(candidate, input);

  return (
    (match.preferred ? PREFERRED_UNIT_RANK_BONUS : 0) -
    (match.avoided ? AVOIDED_UNIT_RANK_PENALTY : 0)
  );
}

function resolveSubSelectedFilterScore(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
): number {
  return (
    candidate.matchedSelectedTypes.length +
    candidate.matchedSelectedClasses.length +
    candidate.matchedSelectedCharacterTags.length +
    candidate.matchedSelectedCharacterNames.length +
    (input.requireAllSelectedClassesPerCharacter && candidate.matchesAllSelectedClasses ? 1 : 0) +
    (input.boostedCharacterIds?.includes(candidate.character.id) ? BOOSTED_CHARACTER_SCORE : 0) +
    resolveAvoidPreferRankScore(candidate, input)
  );
}

function teamCostWithinBudget(
  input: Pick<AutoBuildInput, 'maxTotalCost'>,
  captain: AutoBuildCandidate | undefined,
  subs: AutoBuildCandidate[],
): boolean {
  void input;
  void captain;
  void subs;

  return true;
}

function canAddSubWithinTeamCostBudget(
  input: Pick<AutoBuildInput, 'maxTotalCost'>,
  captain: AutoBuildCandidate | undefined,
  selectedSubs: AutoBuildCandidate[],
  candidate: AutoBuildCandidate,
): boolean {
  return teamCostWithinBudget(input, captain, [...selectedSubs, candidate]);
}

function resolveSlotReasonChips(reasonChips: string[], isManualPick: boolean): string[] {
  const nextChips = [...reasonChips];

  if (isManualPick && !nextChips.includes(MANUAL_PICK_REASON_CHIP)) {
    nextChips.unshift(MANUAL_PICK_REASON_CHIP);
  }

  return nextChips.slice(0, 4);
}

function buildSlotExplanation(
  candidate: AutoBuildCandidate,
  options: BuildSlotExplanationOptions,
): AutoBuildSlotExplanation {
  const reasons: AutoBuildSlotExplanationReason[] = [];

  if (options.isManualPick) {
    pushExplanationReason(reasons, 'manualPick');
  }

  pushExplanationReason(
    reasons,
    options.role === 'captain'
      ? 'captainRole'
      : options.role === 'friendCaptain'
        ? 'friendCaptainRole'
        : 'subRole',
  );

  pushMatchedFilterReasons(reasons, candidate);

  // A sub's own Captain Ability plays no part in how subs are ranked, so it is no reason a sub was
  // picked - and it used to become the summary, ahead of the requirement it did cover (869exmmgr).
  if (options.role !== 'sub') {
    pushCaptainScopeReasons(reasons, candidate);
  }

  pushLeaderScopeReason(reasons, candidate, options);
  pushRequirementReasons(reasons, candidate, options);
  pushCoverageRoleReasons(reasons, candidate);

  if (!options.isManualPick) {
    pushRankingReasons(reasons, candidate, options);
  }

  const hasLowerSelectedFilterAlternative =
    options.role === 'sub' &&
    options.rejectedCandidates?.some((candidate) =>
      candidate.reasons.some((reason) => reason.code === 'lowerSelectedFilterScore'),
    );
  const hasPureRankingTieBreakAlternative = options.rejectedCandidates?.some(
    (candidate) =>
      candidate.reasons.length === 1 && candidate.reasons[0]?.code === 'rankingTieBreak',
  );

  // The summary is the strongest reason, not the first one pushed (869exmmgr). A covered
  // requirement outranks fitting a scope, which every eligible character shares; the rest keep
  // the order they are pushed in.
  const primaryReasonPriority: AutoBuildSlotExplanationReason['code'][] = [
    'manualPick',
    'requiredAbilityMatch',
    'battleRequirementMatch',
    'captainUniversalScope',
    'captainTypeScope',
    'captainClassScope',
    'burstRole',
    'consistencyRole',
    'utilityRole',
    // Last of the real reasons: every eligible character fits the leader's scope, so it says the
    // least about why this one was picked.
    'leaderScopeMatch',
    'rankingDemand',
    ...(hasLowerSelectedFilterAlternative ? (['rankingSelectedFilters'] as const) : []),
    ...(hasPureRankingTieBreakAlternative ? (['rankingNewestId'] as const) : []),
  ];
  const primaryReason =
    primaryReasonPriority
      .map((code) => reasons.find((reason) => reason.code === code))
      .find((reason) => reason !== undefined) ?? reasons[0]!;

  return {
    primaryReason,
    reasons,
    fallbackReasons: [],
    rejectedCandidates: options.rejectedCandidates?.slice(0, REJECTED_CANDIDATE_EXPLANATION_LIMIT) ?? [],
  };
}

function pushMatchedFilterReasons(
  reasons: AutoBuildSlotExplanationReason[],
  candidate: AutoBuildCandidate,
): void {
  if (candidate.matchedSelectedTypes.length) {
    pushExplanationReason(reasons, 'selectedTypeMatch', {
      types: candidate.matchedSelectedTypes,
      count: candidate.matchedSelectedTypes.length,
    });
  }

  if (candidate.matchedSelectedClasses.length) {
    pushExplanationReason(reasons, 'selectedClassMatch', {
      classes: candidate.matchedSelectedClasses,
      count: candidate.matchedSelectedClasses.length,
    });
  }

  if (candidate.matchedSelectedCharacterTags.length) {
    pushExplanationReason(reasons, 'selectedCharacterTagMatch', {
      tags: candidate.matchedSelectedCharacterTags,
      count: candidate.matchedSelectedCharacterTags.length,
    });
  }

  if (candidate.matchedSelectedCharacterNames.length) {
    pushExplanationReason(reasons, 'selectedCharacterNameMatch', {
      names: candidate.matchedSelectedCharacterNames,
      count: candidate.matchedSelectedCharacterNames.length,
    });
  }
}

function pushCaptainScopeReasons(
  reasons: AutoBuildSlotExplanationReason[],
  candidate: AutoBuildCandidate,
): void {
  if (candidate.tags.captainScope.allCharacters) {
    pushExplanationReason(reasons, 'captainUniversalScope');
    return;
  }

  if (candidate.tags.captainScope.matchedSelectedTypeCount) {
    pushExplanationReason(reasons, 'captainTypeScope', {
      types: candidate.tags.captainScope.matchedSelectedTypes,
      count: candidate.tags.captainScope.matchedSelectedTypeCount,
    });
  }

  if (candidate.tags.captainScope.matchedSelectedClassCount) {
    pushExplanationReason(reasons, 'captainClassScope', {
      classes: candidate.tags.captainScope.matchedSelectedClasses,
      count: candidate.tags.captainScope.matchedSelectedClassCount,
    });
  }
}

function pushLeaderScopeReason(
  reasons: AutoBuildSlotExplanationReason[],
  candidate: AutoBuildCandidate,
  options: BuildSlotExplanationOptions,
): void {
  if (
    !(
      options.leaderCriteria.hasClassRestriction ||
      options.leaderCriteria.hasTypeRestriction ||
      options.leaderCriteria.hasCharacterTagRestriction ||
      options.leaderCriteria.hasCostRestriction
    )
  ) {
    return;
  }

  if (!matchesLeaderBuildScopeForAttempt(candidate, options.leaderCriteria, options.input)) {
    return;
  }

  pushExplanationReason(reasons, 'leaderScopeMatch', {
    classes: options.leaderCriteria.derivedAllowedClasses,
    types: options.leaderCriteria.derivedAllowedTypes,
    tags: options.leaderCriteria.derivedAllowedCharacterTags,
  });
}

function pushRequirementReasons(
  reasons: AutoBuildSlotExplanationReason[],
  candidate: AutoBuildCandidate,
  options: BuildSlotExplanationOptions,
): void {
  const matchedAbilityKeys = collectMatchedRequiredAbilityKeys(
    candidate,
    options.input,
    options.role,
    options.leaderSlots,
  );

  if (matchedAbilityKeys.length) {
    pushExplanationReason(reasons, 'requiredAbilityMatch', {
      count: matchedAbilityKeys.length,
      abilityKeys: matchedAbilityKeys,
    });
  }

  const battleCoverage = collectMatchedBattleRequirementCoverage(
    candidate,
    options.input,
    options.leaderSlots,
  );

  if (battleCoverage.groupCount > 0) {
    pushExplanationReason(reasons, 'battleRequirementMatch', {
      battleCount: battleCoverage.battleCount,
      groupCount: battleCoverage.groupCount,
      abilityKeys: battleCoverage.abilityKeys,
    });
  }
}

/**
 * What this character actually covers in the seat it took. A requirement scoped to the subs cannot
 * be covered by a leader, and a leader-scoped one cannot be covered by a sub - the coverage summary
 * and the sub demand already read it that way, and the "Why picked?" line must not claim otherwise.
 */
function collectMatchedRequiredAbilityKeys(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
  role: AutoBuildSlot['role'],
  crew?: readonly AutoBuildCandidate[],
): string[] {
  const abilityKeys = [
    ...filterIgnoredCaptainAbilityRequirements(input.requiredAbilities),
    ...filterIgnoredCaptainAbilityRequirementGroups(input.requiredCharacterGroups).flatMap(
      (group) => group.abilities,
    ),
  ]
    .filter((requirement) =>
      role === 'sub'
        ? !isLeaderScopedAbilityRequirement(requirement)
        : normalizeAbilityRequirementSlotScope(requirement.slotScope) !== 'sub',
    )
    .filter((requirement) => candidateMatchesAbilityRequirement(candidate, requirement, crew))
    .map((requirement) => requirement.abilityKey);

  return [...new Set(abilityKeys)].sort((left, right) => left.localeCompare(right));
}

function collectMatchedBattleRequirementCoverage(
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
  leaderSlots: AutoBuildCandidate[],
): { abilityKeys: string[]; battleCount: number; groupCount: number } {
  const abilityKeys = new Set<string>();
  let battleCount = 0;
  let groupCount = 0;

  filterIgnoredCaptainAbilityBattleRequirements(input.battleRequirements).forEach((battle) => {
    let battleMatched = false;

    battle.requiredCharacterGroups.forEach((group) => {
      if (!candidateMatchesRequiredCharacterGroup(candidate, group, leaderSlots)) {
        return;
      }

      battleMatched = true;
      groupCount += 1;
      group.abilities.forEach((ability) => abilityKeys.add(ability.abilityKey));
    });

    if (battleMatched) {
      battleCount += 1;
    }
  });

  return {
    abilityKeys: [...abilityKeys].sort((left, right) => left.localeCompare(right)),
    battleCount,
    groupCount,
  };
}

function pushCoverageRoleReasons(
  reasons: AutoBuildSlotExplanationReason[],
  candidate: AutoBuildCandidate,
): void {
  if (candidate.tags.burstRoles.length) {
    pushExplanationReason(reasons, 'burstRole', {
      roles: candidate.tags.burstRoles,
      count: candidate.tags.burstRoles.length,
    });
  }

  if (candidate.tags.consistencyRoles.length) {
    pushExplanationReason(reasons, 'consistencyRole', {
      roles: candidate.tags.consistencyRoles,
      count: candidate.tags.consistencyRoles.length,
    });
  }

  if (candidate.tags.utilityRoles.length) {
    pushExplanationReason(reasons, 'utilityRole', {
      roles: candidate.tags.utilityRoles,
      count: candidate.tags.utilityRoles.length,
    });
  }
}

function pushRankingReasons(
  reasons: AutoBuildSlotExplanationReason[],
  candidate: AutoBuildCandidate,
  options: BuildSlotExplanationOptions,
): void {
  if (options.role === 'sub') {
    const demandContext = collectSubAbilityDemandContext(
      options.input,
      options.battleRequirementAssignmentMode,
      options.leaderCriteria,
      options.leaderSlots,
      options.leaderSlots,
    );
    const rank = resolveAutoFillSubCandidateRank(
      candidate,
      options.input,
      demandContext,
      options.leaderCriteria,
    );

    if (rank.demandScore > 0 || rank.leaderTagConditionScore > 0) {
      pushExplanationReason(reasons, 'rankingDemand', {
        demandScore: rank.demandScore,
        leaderTagConditionScore: rank.leaderTagConditionScore,
      });
    }

    if (rank.selectedFilterScore > 0) {
      pushExplanationReason(reasons, 'rankingSelectedFilters', {
        score: rank.selectedFilterScore,
      });
    }
  } else {
    const leaderRequirementScore = resolveLeaderRequirementPriorityScore(
      candidate,
      options.input,
    );

    if (leaderRequirementScore > 0) {
      pushExplanationReason(reasons, 'rankingDemand', {
        demandScore: leaderRequirementScore,
      });
    }

    const selectedFilterScore = resolveSubSelectedFilterScore(candidate, options.input);

    if (selectedFilterScore > 0) {
      pushExplanationReason(reasons, 'rankingSelectedFilters', {
        score: selectedFilterScore,
      });
    }
  }

  pushExplanationReason(reasons, 'rankingNewestId', {
    characterId: candidate.character.id,
    recencyScore: Number(candidate.recencyScore.toFixed(4)),
  });
}

function pushExplanationReason(
  reasons: AutoBuildSlotExplanationReason[],
  code: AutoBuildSlotExplanationReason['code'],
  params?: AutoBuildSlotExplanationReason['params'],
): void {
  reasons.push(params ? { code, params } : { code });
}

function resolveSpecialScope(specialText: string): AutoBuildSpecialScope {
  const hasQualifyingEffect = hasQualifyingSpecialEffect(specialText);
  const allCharacters =
    hasQualifyingEffect &&
    (includesAny(specialText, ['all characters', 'all units']) ||
      hasCrewWideSpecialTarget(specialText));
  const allowedClasses =
    allCharacters || !hasQualifyingEffect ? [] : extractAllowedSpecialClasses(specialText);
  const allowedTypes =
    allCharacters || !hasQualifyingEffect ? [] : extractAllowedSpecialTypes(specialText);
  const maxAllowedCost =
    allCharacters || !hasQualifyingEffect ? null : extractScopedMaxAllowedCost(specialText);
  const hasCostRestriction = maxAllowedCost !== null;
  const hasClassRestriction = !allCharacters && allowedClasses.length > 0;
  const hasTypeRestriction = !allCharacters && allowedTypes.length > 0;

  return {
    allCharacters,
    allowedClasses,
    allowedTypes,
    hasCostRestriction,
    maxAllowedCost,
    hasClassRestriction,
    hasTypeRestriction,
    hasExplicitTarget:
      allCharacters || hasClassRestriction || hasTypeRestriction || hasCostRestriction,
    hasQualifyingEffect,
  };
}

function hasQualifyingSpecialEffect(specialText: string): boolean {
  return Boolean(
    specialText.length &&
    (textHasAtkBoost(specialText) ||
      includesAny(specialText, ['orb effects', 'slot effect']) ||
      specialText.includes('color affinity') ||
      includesAny(specialText, [
        'boosts the chain multiplier',
        'boost chain',
        'chain multiplier by +',
      ]) ||
      includesAny(specialText, ['conditional', 'against enemies with', 'if the enemy is']) ||
      specialText.includes('matching orbs') ||
      (specialText.includes('changes') && specialText.includes('orbs'))),
  );
}

function hasCrewWideSpecialTarget(specialText: string): boolean {
  return includesAny(specialText, [
    'changes crew orbs',
    'crew orbs into matching orbs',
    'boosts atk of crew',
    'boosts orb effects of crew',
    'boosts slot effect of crew',
    'boosts color affinity of crew',
    'boosts the chain multiplier of crew',
    'boost chain of crew',
    'conditional boost of crew',
  ]);
}

function prepareAutoBuildEffectFacts(
  captainText: string,
  specialText: string,
  sailorText: string,
  hasCaptainCoverageTier: boolean,
  captainBoosts: CaptainBoosts,
): PreparedAutoBuildEffectFacts {
  const abilityText = [specialText, sailorText].filter(Boolean).join(' ');
  const burstRoles = uniqueRoles<AutoBuildBurstRole>([
    textHasAtkBoost(abilityText) ? 'atkBoost' : null,
    includesAny(abilityText, ['orb effects', 'slot effect']) ? 'orbBoost' : null,
    abilityText.includes('color affinity') ? 'colorAffinity' : null,
    includesAny(abilityText, [
      'boosts the chain multiplier',
      'boost chain',
      'chain multiplier by +',
    ])
      ? 'chainBoost'
      : null,
    includesAny(abilityText, ['conditional', 'against enemies with', 'if the enemy is'])
      ? 'conditional'
      : null,
  ]);
  const consistencyRoles = uniqueRoles<AutoBuildConsistencyRole>([
    abilityText.includes('matching orbs') ? 'matchingOrbs' : null,
    abilityText.includes('changes') && abilityText.includes('orbs') ? 'orbChange' : null,
    abilityText.includes('special cooldown') ? 'cooldownReduction' : null,
  ]);
  const utilityRoles = uniqueRoles<AutoBuildUtilityRole>([
    abilityText.includes('bind') ? 'bind' : null,
    abilityText.includes('despair') ? 'despair' : null,
    abilityText.includes('paralysis') ? 'paralysis' : null,
    abilityText.includes('atk down') ? 'atkDown' : null,
    includesAny(abilityText, ['damage reduction']) ? 'damageReduction' : null,
    includesAny(abilityText, ['threshold damage reduction']) ? 'threshold' : null,
    includesAny(abilityText, ['defense down', 'reduces the defense']) ? 'defenseDown' : null,
  ]);
  const captainBoostScope = resolveCaptainBoostScope(captainText, 'simpleBoostScope');
  const allowedClasses = captainBoostScope.allowedClasses;
  const allowedTypes = captainBoostScope.allowedTypes;
  const allowedCharacterTags = captainBoostScope.allowedCharacterTags;
  const allCharacters = captainBoostScope.allCharacters;
  const hasCostRestriction = false;
  const maxAllowedCost = null;

  return {
    captainScope: {
      allCharacters,
      allowedClasses,
      allowedTypes,
      allowedCharacterTags,
      hasCostRestriction,
      maxAllowedCost,
      hasClassRestriction: !allCharacters && allowedClasses.length > 0,
      hasTypeRestriction: !allCharacters && allowedTypes.length > 0,
      hasCharacterTagRestriction: !allCharacters && allowedCharacterTags.length > 0,
    },
    specialScope: resolveSpecialScope(specialText),
    burstRoles,
    consistencyRoles,
    utilityRoles,
    captainAtkMultiplier: captainBoosts.captainAtkBoost,
    captainHpMultiplier: captainBoosts.captainHpBoost,
    readableCaptainText: captainText.length > 0,
    hasCaptainCoverageTier,
    readableSpecialText: specialText.length > 0,
    readableSailorText: sailorText.length > 0,
  };
}

function buildAutoBuildEffectTags(
  input: AutoBuildInput,
  facts: PreparedAutoBuildEffectFacts,
): AutoBuildEffectTags {
  const selectedClasses = input.selectedClasses;
  const selectedTypes = input.types;
  const {
    allCharacters,
    allowedClasses,
    allowedTypes,
    allowedCharacterTags,
    hasCostRestriction,
    maxAllowedCost,
    hasClassRestriction,
    hasTypeRestriction,
    hasCharacterTagRestriction,
  } = facts.captainScope;
  const matchedSelectedClasses = allCharacters
    ? [...selectedClasses]
    : selectedClasses.filter((selectedClass) =>
        allowedClasses.some(
          (allowedClass) => allowedClass.toLowerCase() === selectedClass.toLowerCase(),
        ),
      );
  const matchedSelectedTypes = allCharacters
    ? [...selectedTypes]
    : selectedTypes.filter((type) => allowedTypes.includes(type));

  return {
    captainScope: {
      allCharacters,
      allowedClasses,
      allowedTypes,
      allowedCharacterTags,
      hasCostRestriction,
      maxAllowedCost,
      hasClassRestriction,
      hasTypeRestriction,
      hasCharacterTagRestriction,
      matchedSelectedClasses,
      matchedSelectedClassCount: matchedSelectedClasses.length,
      coversAllSelectedClasses:
        selectedClasses.length > 0 && matchedSelectedClasses.length === selectedClasses.length,
      matchedSelectedTypes,
      matchedSelectedTypeCount: matchedSelectedTypes.length,
      coversAllSelectedTypes:
        selectedTypes.length > 0 && matchedSelectedTypes.length === selectedTypes.length,
      matchesClass: matchedSelectedClasses.length > 0,
      tagConditionBranches: [],
    },
    specialScope: facts.specialScope,
    burstRoles: facts.burstRoles,
    consistencyRoles: facts.consistencyRoles,
    utilityRoles: facts.utilityRoles,
    captainAtkMultiplier: facts.captainAtkMultiplier,
    captainHpMultiplier: facts.captainHpMultiplier,
    readableCaptainText: facts.readableCaptainText,
    hasCaptainCoverageTier: facts.hasCaptainCoverageTier,
    readableSpecialText: facts.readableSpecialText,
    readableSailorText: facts.readableSailorText,
  };
}

function buildReasonChips(
  input: AutoBuildInput,
  tags: AutoBuildEffectTags,
  matchesSelectedClass: boolean,
  matchesSelectedCharacterTag: boolean,
  matchesSelectedCharacterName: boolean,
): string[] {
  const chips: string[] = [];

  if (matchesSelectedClass) {
    chips.push(CHIP_LABELS.matchesClass);
  }

  if (matchesSelectedCharacterTag) {
    chips.push('Character tag match');
  }

  if (matchesSelectedCharacterName) {
    chips.push('Character name match');
  }

  if (tags.captainScope.allCharacters) {
    chips.push('Universal captain');
  } else if (tags.captainScope.matchedSelectedTypeCount) {
    chips.push(resolveTypeCaptainLabel(input.types, tags.captainScope.matchedSelectedTypes));
  }

  pushChips(chips, tags.burstRoles);
  pushChips(chips, tags.consistencyRoles);
  pushChips(chips, tags.utilityRoles);

  return chips.slice(0, 4);
}

function pushChips(
  chips: string[],
  roles:
    | readonly AutoBuildBurstRole[]
    | readonly AutoBuildConsistencyRole[]
    | readonly AutoBuildUtilityRole[],
): void {
  roles.forEach((role) => {
    const label = CHIP_LABELS[role];

    if (label && !chips.includes(label)) {
      chips.push(label);
    }
  });
}

function summarizeCoverage(
  candidates: AutoBuildCandidate[],
  input: AutoBuildInput,
  leaderCriteria: ActiveLeaderCriteria,
  leaderCandidates: AutoBuildCandidate[],
  battleRequirementAssignmentMode: BattleRequirementAssignmentMode = 'flexible',
): AutoBuildCoverageSummary {
  const burst = new Set<AutoBuildBurstRole>();
  const consistency = new Set<AutoBuildConsistencyRole>();
  const utility = new Set<AutoBuildUtilityRole>();
  const coveredSelectedClasses = new Set<string>();
  const coveredSelectedTypes = new Set<AutoTeamBuilderType>();
  const coveredSelectedCharacterTags = new Set<string>();

  candidates.forEach((candidate) => {
    candidate.tags.burstRoles.forEach((role) => burst.add(role));
    candidate.tags.consistencyRoles.forEach((role) => consistency.add(role));
    candidate.tags.utilityRoles.forEach((role) => utility.add(role));
    candidate.matchedSelectedClasses.forEach((selectedClass) =>
      coveredSelectedClasses.add(selectedClass),
    );
    candidate.matchedSelectedTypes.forEach((type) => coveredSelectedTypes.add(type));
    candidate.matchedSelectedCharacterTags.forEach((tag) => coveredSelectedCharacterTags.add(tag));
  });

  const coveredClassesList = input.selectedClasses.filter((selectedClass) =>
    coveredSelectedClasses.has(selectedClass),
  );
  const coveredTypesList = input.types.filter((type) => coveredSelectedTypes.has(type));
  const selectedCharacterTags = input.selectedCharacterTags ?? [];
  const selectedCharacterNames = input.selectedCharacterNames ?? [];
  const coveredCharacterTagsList = selectedCharacterTags.filter((selectedTag) =>
    coveredSelectedCharacterTags.has(selectedTag),
  );
  const coveredCharacterNamesList = resolveCoveredSelectedCharacterNames(
    candidates,
    selectedCharacterNames,
  );
  const abilityRequirements = resolveAbilityCoverage(
    candidates,
    input.requiredAbilities,
    leaderCandidates,
  );
  const requiredCharacterGroups = resolveRequiredCharacterGroupCoverage(
    candidates,
    input.requiredCharacterGroups,
    leaderCandidates,
  );
  const battleRequirements = resolveBattleRequirementCoverage(
    candidates,
    input.battleRequirements,
    leaderCandidates,
    battleRequirementAssignmentMode,
  );

  return {
    leaderCriteria: summarizeLeaderCriteria(candidates, leaderCriteria),
    abilityRequirements,
    requiredCharacterGroups,
    battleRequirements,
    burst: [...burst].map((role) => CHIP_LABELS[role]),
    consistency: [...consistency].map((role) => CHIP_LABELS[role]),
    utility: [...utility].map((role) => CHIP_LABELS[role]),
    coveredSelectedClasses: coveredClassesList,
    coveredSelectedTypes: coveredTypesList,
    coveredSelectedCharacterTags: coveredCharacterTagsList,
    coveredSelectedCharacterNames: coveredCharacterNamesList,
    coversAllSelectedClasses:
      input.selectedClasses.length === 0 ||
      coveredClassesList.length === input.selectedClasses.length,
    coversAllSelectedTypes:
      input.types.length === 0 || coveredTypesList.length === input.types.length,
    coversAllSelectedCharacterTags:
      selectedCharacterTags.length === 0 ||
      coveredCharacterTagsList.length === selectedCharacterTags.length,
    coversCharacterTagSets: teamCoversCharacterTagSets(candidates, input),
    coversAllSelectedCharacterNames:
      selectedCharacterNames.length === 0 ||
      coveredCharacterNamesList.length === selectedCharacterNames.length,
    selectedClassMatches: candidates.filter((candidate) => candidate.matchesSelectedClass).length,
    selectedTypeMatches: candidates.filter((candidate) => candidate.matchedSelectedTypes.length > 0)
      .length,
    selectedCharacterTagMatches: candidates.filter(
      (candidate) => candidate.matchedSelectedCharacterTags.length > 0,
    ).length,
    selectedCharacterNameMatches: candidates.filter(
      (candidate) => candidate.matchedSelectedCharacterNames.length > 0,
    ).length,
  };
}

function resolveCoveredSelectedCharacterNames(
  candidates: AutoBuildCandidate[],
  selectedCharacterNames: string[],
): string[] {
  if (!selectedCharacterNames.length) {
    return [];
  }

  const candidateIdsBySelectedName = selectedCharacterNames.map((selectedName) =>
    candidates
      .filter((candidate) => candidate.matchedSelectedCharacterNames.includes(selectedName))
      .map((candidate) => candidate.character.id),
  );
  const matchedCandidateByNameIndex = new Map<number, number>();
  const matchedNameByCandidateId = new Map<number, number>();

  const tryAssignName = (nameIndex: number, visitedCandidateIds: Set<number>): boolean => {
    for (const candidateId of candidateIdsBySelectedName[nameIndex] ?? []) {
      if (visitedCandidateIds.has(candidateId)) {
        continue;
      }

      visitedCandidateIds.add(candidateId);
      const currentNameIndex = matchedNameByCandidateId.get(candidateId);

      if (currentNameIndex === undefined || tryAssignName(currentNameIndex, visitedCandidateIds)) {
        matchedNameByCandidateId.set(candidateId, nameIndex);
        matchedCandidateByNameIndex.set(nameIndex, candidateId);
        return true;
      }
    }

    return false;
  };

  selectedCharacterNames.forEach((_selectedName, nameIndex) => {
    tryAssignName(nameIndex, new Set<number>());
  });

  return selectedCharacterNames.filter((_selectedName, nameIndex) =>
    matchedCandidateByNameIndex.has(nameIndex),
  );
}

function resolveTypeCaptainLabel(
  selectedTypes: AutoBuildInput['types'],
  matchedSelectedTypes: AutoTeamBuilderType[],
): string {
  const typesToDisplay = matchedSelectedTypes.length ? matchedSelectedTypes : selectedTypes;
  return `${typesToDisplay.join(' / ')} captain`;
}

function createTeamCoverageState(leaders: AutoBuildCandidate[]): TeamCoverageState {
  const coverage: TeamCoverageState = {
    burst: new Set<AutoBuildBurstRole>(),
    consistency: new Set<AutoBuildConsistencyRole>(),
    utility: new Set<AutoBuildUtilityRole>(),
    selectedClasses: new Set<string>(),
    selectedTypes: new Set<AutoTeamBuilderType>(),
    selectedCharacterTags: new Set<string>(),
    selectedCharacterNames: new Set<string>(),
  };

  leaders.forEach((leader) => applyCandidateCoverage(coverage, leader));
  return coverage;
}

function cloneTeamCoverageState(coverage: TeamCoverageState): TeamCoverageState {
  return {
    burst: new Set(coverage.burst),
    consistency: new Set(coverage.consistency),
    utility: new Set(coverage.utility),
    selectedClasses: new Set(coverage.selectedClasses),
    selectedTypes: new Set(coverage.selectedTypes),
    selectedCharacterTags: new Set(coverage.selectedCharacterTags),
    selectedCharacterNames: new Set(coverage.selectedCharacterNames),
  };
}

function resolveUniqueCandidates(candidates: AutoBuildCandidate[]): AutoBuildCandidate[] {
  return [...new Map(candidates.map((candidate) => [candidate.character.id, candidate])).values()];
}

function applyCandidateCoverage(coverage: TeamCoverageState, candidate: AutoBuildCandidate): void {
  candidate.tags.burstRoles.forEach((role) => coverage.burst.add(role));
  candidate.tags.consistencyRoles.forEach((role) => coverage.consistency.add(role));
  candidate.tags.utilityRoles.forEach((role) => coverage.utility.add(role));
  candidate.matchedSelectedClasses.forEach((selectedClass) =>
    coverage.selectedClasses.add(selectedClass),
  );
  candidate.matchedSelectedTypes.forEach((type) => coverage.selectedTypes.add(type));
  candidate.matchedSelectedCharacterTags.forEach((tag) => coverage.selectedCharacterTags.add(tag));
  candidate.matchedSelectedCharacterNames.forEach((name) =>
    coverage.selectedCharacterNames.add(name),
  );
}

function resolveMatchedSelectedClasses(
  record: Pick<PreparedAutoBuildRecord, 'classKeys'>,
  selectedClasses: string[],
): string[] {
  if (!selectedClasses.length) {
    return [];
  }

  return selectedClasses.filter((selectedClass) =>
    record.classKeys.includes(selectedClass.toLowerCase()),
  );
}

/** 869f63gv6. The selected classes the unit holds as itself or as any one of its forms. */
function resolveMatchedSelectedClassesInAnyState(
  record: Pick<PreparedAutoBuildRecord, 'classStateKeys'>,
  selectedClasses: string[],
): string[] {
  return selectedClasses.filter((selectedClass) =>
    record.classStateKeys.some((classKeys) => classKeys.includes(selectedClass.toLowerCase())),
  );
}

function resolveMatchedSelectedTypes(
  record: Pick<PreparedAutoBuildRecord, 'typeTokens'>,
  selectedTypes: AutoTeamBuilderType[],
): AutoTeamBuilderType[] {
  return selectedTypes.filter((type) => record.typeTokens.includes(type));
}

/**
 * True when the whole TEAM satisfies `input.characterTagSets`.
 *
 * This page filters at team level, not per character: a set is satisfied by the
 * union of every slot's tags, so "(Straw Hat Pirates OR Heart Pirates)" passes
 * when any one slot carries either tag. Within a set the tags join by the set's
 * operator, the sets join by the selection operator, and empty sets are skipped
 * — a selection with no populated set filters nothing and returns `true`.
 *
 * Set tags are first narrowed to those still listed in `selectedCharacterTags`.
 * That flat list is what the fallback planner relaxes one tag at a time, so
 * narrowing is what lets a set weaken (and finally disappear) as its tags are
 * dropped; without it a fallback attempt would keep enforcing the tags it just
 * relaxed and could never widen the search. Callers therefore populate the flat
 * list alongside the sets — the auto-team-builder page derives one from the
 * other, so they cannot drift.
 */
function teamCoversCharacterTagSets(
  candidates: AutoBuildCandidate[],
  input: AutoBuildInput,
): boolean {
  const activeSets = resolveActiveCharacterTagSets(input);

  if (!activeSets.length) {
    return true;
  }

  const teamTagKeys = new Set<string>();

  candidates.forEach((candidate) => {
    resolveCandidateCharacterTagKeys(candidate).forEach((tagKey) => {
      if (tagKey.length) {
        teamTagKeys.add(tagKey);
      }
    });
  });

  const setResults = activeSets.map((set) =>
    set.operator === 'all'
      ? set.tagKeys.every((tagKey) => teamTagKeys.has(tagKey))
      : set.tagKeys.some((tagKey) => teamTagKeys.has(tagKey)),
  );

  return normalizeAbilityTagSetOperator(input.characterTagSets?.operator ?? 'all') === 'any'
    ? setResults.some((matches) => matches)
    : setResults.every((matches) => matches);
}

/**
 * The sets that still constrain the search: tags narrowed to the ones the input
 * still selects, and sets left with no tag dropped entirely.
 */
function resolveActiveCharacterTagSets(
  input: AutoBuildInput,
): { operator: AbilityTagSetOperator; tagKeys: string[] }[] {
  const sets = input.characterTagSets?.sets ?? [];

  if (!sets.length) {
    return [];
  }

  const selectedTagKeys = new Set(
    (input.selectedCharacterTags ?? [])
      .map((selectedTag) => normalizeCaptainTagKey(selectedTag))
      .filter((tagKey) => tagKey.length > 0),
  );

  if (!selectedTagKeys.size) {
    return [];
  }

  const activeSets: { operator: AbilityTagSetOperator; tagKeys: string[] }[] = [];

  sets.forEach((set) => {
    const tagKeys = [
      ...new Set(
        set.tags
          .map((tag) => normalizeCaptainTagKey(tag))
          .filter((tagKey) => tagKey.length > 0 && selectedTagKeys.has(tagKey)),
      ),
    ];

    if (tagKeys.length) {
      activeSets.push({ operator: normalizeAbilityTagSetOperator(set.operator), tagKeys });
    }
  });

  return activeSets;
}

function hasActiveCharacterTagSetRequirement(input: AutoBuildInput): boolean {
  return resolveActiveCharacterTagSets(input).length > 0;
}

function resolveMatchedSelectedCharacterTags(
  record: Pick<PreparedAutoBuildRecord, 'characterTagKeys'>,
  selectedCharacterTags: string[],
): string[] {
  if (!selectedCharacterTags.length) {
    return [];
  }

  return selectedCharacterTags.filter((selectedTag) =>
    record.characterTagKeys.includes(normalizeCaptainTagKey(selectedTag)),
  );
}

function resolveMatchedSelectedCharacterNames(
  record: Pick<PreparedAutoBuildRecord, 'superCriteriaKeys'>,
  selectedCharacterNames: string[],
): string[] {
  if (!selectedCharacterNames.length) {
    return [];
  }

  return selectedCharacterNames.filter((selectedName) => {
    const normalizedSelectedName = normalizeAutoBuildCharacterMatchKey(selectedName);

    return (
      normalizedSelectedName.length > 0 &&
      record.superCriteriaKeys.some(
        (characterKey) =>
          characterKey === normalizedSelectedName || characterKey.includes(normalizedSelectedName),
      )
    );
  });
}

export function resolveCharacterTypeTokens(typeValue: string): AutoTeamBuilderType[] {
  return [...new Set(typeValue.split(',').map((entry) => entry.trim()))].filter(
    (entry): entry is AutoTeamBuilderType =>
      AUTO_TEAM_BUILDER_TYPES.includes(entry as AutoTeamBuilderType),
  );
}

function resolveActiveLeaderCriteria(
  leaderSlots: AutoBuildCandidate[],
  captainLeaderId: number | null,
  friendCaptainLeaderId: number | null,
  input: AutoBuildInput,
): ActiveLeaderCriteria {
  const activeLeaderEntries = resolveActiveLeaderCriteriaEntries(leaderSlots, input);
  const uniqueLeaders = resolveUniqueCandidates(
    activeLeaderEntries.map((entry) => entry.candidate),
  );
  const coverageMode = resolveCaptainAbilityCoverageMode(input);
  const classScope = resolveIntersectedLeaderDimension(
    uniqueLeaders,
    AUTO_TEAM_BUILDER_CLASSES,
    (leader) => leader.tags.captainScope.allowedClasses,
    (leader) => leader.tags.captainScope.hasClassRestriction,
  );
  const typeScope = resolveIntersectedLeaderDimension(
    uniqueLeaders,
    AUTO_TEAM_BUILDER_TYPES,
    (leader) => leader.tags.captainScope.allowedTypes,
    (leader) => leader.tags.captainScope.hasTypeRestriction,
  );
  const dominantTypeScope = resolveDominantTypeLeaderScope(uniqueLeaders);
  const combinedTypeScope = combineLeaderTypeScopes(typeScope, dominantTypeScope);
  const characterTagScope = resolveIntersectedLeaderDimension(
    uniqueLeaders,
    resolveOrderedLeaderCharacterTags(uniqueLeaders),
    (leader) => leader.tags.captainScope.allowedCharacterTags,
    (leader) => leader.tags.captainScope.hasCharacterTagRestriction,
  );
  const tagConditionSets = input.requireBothLeadersFullCaptainAbilityCoverage
    ? resolveLeaderTagConditionSets(activeLeaderEntries)
    : [];

  return {
    source: 'captainAbility',
    coverageMode,
    captainLeaderId,
    friendCaptainLeaderId,
    leaders: activeLeaderEntries,
    leaderIds: uniqueLeaders.map((leader) => leader.character.id),
    leaderNames: uniqueLeaders.map((leader) => leader.character.name),
    leaderBranchSelections: activeLeaderEntries
      .map((entry) => resolveLeaderBranchSelection(entry, [], coverageMode))
      .filter((selection): selection is NonNullable<typeof selection> => Boolean(selection)),
    dualLeaderMode: activeLeaderEntries.length > 1 ? 'intersection' : 'single',
    derivedAllowedClasses: classScope.values,
    derivedAllowedTypes: combinedTypeScope.values,
    derivedAllowedCharacterTags: characterTagScope.values,
    dominantTypeRequirements: dominantTypeScope.values,
    hasCostRestriction: false,
    maxAllowedCost: null,
    hasClassRestriction: classScope.restricted,
    hasTypeRestriction: combinedTypeScope.restricted,
    hasCharacterTagRestriction: characterTagScope.restricted,
    requiresDominantType: dominantTypeScope.restricted,
    tagConditionSets,
  };
}

function resolveDominantTypeLeaderScope(
  leaders: AutoBuildCandidate[],
): { values: AutoTeamBuilderType[]; restricted: boolean } {
  const dominantLeaderTypeSets = leaders
    .filter((leader) => hasDominantTypeCaptainText(leader.captainText))
    .map((leader) => new Set(resolveCandidateTypeTokens(leader)));

  if (!dominantLeaderTypeSets.length) {
    return {
      values: [],
      restricted: false,
    };
  }

  const intersection = AUTO_TEAM_BUILDER_TYPES.filter((type) =>
    dominantLeaderTypeSets.every((types) => types.has(type)),
  );

  // Two dominant-type leaders with incompatible native types (e.g. INT + DEX) produce an empty
  // intersection. Treat this as an unenforceable constraint: keep the type list open so the
  // builder can still propose candidate teams instead of silently rejecting every typed character.
  // Each leader's individual ATK boost will still be governed by its own coverage tier — the
  // dominant-type bonus simply won't apply when the team can't share a single dominant type.
  if (intersection.length === 0) {
    return {
      values: [],
      restricted: false,
    };
  }

  return {
    values: intersection,
    restricted: true,
  };
}

function combineLeaderTypeScopes(
  typeScope: { values: AutoTeamBuilderType[]; restricted: boolean },
  dominantTypeScope: { values: AutoTeamBuilderType[]; restricted: boolean },
): { values: AutoTeamBuilderType[]; restricted: boolean } {
  if (typeScope.restricted && dominantTypeScope.restricted) {
    return {
      values: typeScope.values.filter((type) => dominantTypeScope.values.includes(type)),
      restricted: true,
    };
  }

  return dominantTypeScope.restricted ? dominantTypeScope : typeScope;
}

function hasDominantTypeCaptainText(captainText: string): boolean {
  return (
    DOMINANT_TYPE_SCOPE_PATTERN.test(captainText) &&
    SAME_TYPE_CREW_CONDITION_PATTERN.test(captainText)
  );
}

function resolveActiveLeaderCriteriaEntries(
  leaderSlots: AutoBuildCandidate[],
  input: AutoBuildInput,
): ActiveLeaderCriteriaLeader[] {
  const entries = leaderSlots
    .slice(0, 2)
    .map((candidate, index): ActiveLeaderCriteriaLeader | null => {
      const role: AutoBuildLeaderSlotRole = index === 0 ? 'captain' : 'friendCaptain';
      return resolveLeaderCriteriaEntryForSlot(role, candidate, input);
    })
    .filter((entry): entry is ActiveLeaderCriteriaLeader => entry !== null);

  return input.requireBothLeadersFullCaptainAbilityCoverage
    ? entries
    : dedupeActiveLeaderCriteriaEntriesByCharacter(entries);
}

function dedupeActiveLeaderCriteriaEntriesByCharacter(
  entries: readonly ActiveLeaderCriteriaLeader[],
): ActiveLeaderCriteriaLeader[] {
  const seenIds = new Set<number>();
  const dedupedEntries: ActiveLeaderCriteriaLeader[] = [];

  for (const entry of entries) {
    if (seenIds.has(entry.candidate.character.id)) {
      continue;
    }

    seenIds.add(entry.candidate.character.id);
    dedupedEntries.push(entry);
  }

  return dedupedEntries;
}

function resolveLeaderCriteriaEntryForSlot(
  role: AutoBuildLeaderSlotRole,
  candidate: AutoBuildCandidate,
  input: AutoBuildInput,
): ActiveLeaderCriteriaLeader {
  const branchMode = resolveManualLeaderBranchMode(input.manualSlots, role, candidate.character.id);

  return {
    role,
    candidate,
    branchMode,
    branchSource: branchMode ? 'manual' : null,
  };
}

function resolveManualLeaderBranchMode(
  manualSlots: readonly AutoBuildManualSlotSelection[],
  role: AutoBuildLeaderSlotRole,
  characterId: number,
): AutoBuildCaptainBranchMode | null {
  const slot = manualSlots.find((entry) => entry.role === role);
  const mode = slot?.branchSelections?.find(
    (selection) => selection.characterId === characterId,
  )?.mode;

  return isAutoBuildCaptainBranchMode(mode) ? mode : null;
}

function isAutoBuildCaptainBranchMode(
  value: string | null | undefined,
): value is AutoBuildCaptainBranchMode {
  return value === 'character1' || value === 'character2' || value === 'both';
}

function resolveRequiredCaptainCoverageBranchTextsForMode(
  captain: CharacterDetailRecord,
  branchMode: AutoBuildCaptainBranchMode | null,
) {
  const branches = resolveRequiredCaptainCoverageBranchTexts(captain);

  if ((branchMode === 'character1' || branchMode === 'character2') && branches.length === 2) {
    return [branches[branchMode === 'character1' ? 0 : 1]!];
  }

  return branches;
}

function resolveLeaderBranchSelection(
  leader: ActiveLeaderCriteriaLeader,
  candidates: readonly AutoBuildCandidate[],
  coverageMode: AutoBuildCaptainAbilityCoverageMode,
): (AutoBuildCaptainBranchSelection & { role: AutoBuildLeaderSlotRole }) | null {
  const mode =
    leader.branchMode ??
    resolveAutomaticCaptainBranchMode(leader.candidate.character, candidates, coverageMode);

  if (!mode) {
    return null;
  }

  const display = resolveCaptainCoverageBranchDisplay(leader.candidate.character, mode);

  return {
    role: leader.role,
    characterId: leader.candidate.character.id,
    mode,
    label: display.label,
    displayName: display.displayName,
    source: leader.branchSource ?? 'auto',
  };
}

function resolveAutomaticCaptainBranchMode(
  captain: CharacterDetailRecord,
  candidates: readonly AutoBuildCandidate[],
  coverageMode: AutoBuildCaptainAbilityCoverageMode,
): AutoBuildCaptainBranchMode | null {
  const branchOptions = resolveCaptainCoverageBranchOptions(captain);

  if (branchOptions.length !== 2) {
    return null;
  }

  if (!prefersCaptainCoverageSideByDefault(captain)) {
    return 'both';
  }

  return resolveBestCaptainBranchMode(captain, candidates, coverageMode);
}

/*
 * 869f333ey (D7, second half). A VS Captain's branch is chosen at every search leaf by counting,
 * per branch, how many team members that branch covers - and each count re-parsed the Captain's
 * text once per member. Profiled on the real dataset (Loki pinned, Ripley pinned as Friend Captain,
 * so the alternatives were the VS pairs Luffy & Zoro and Ace & Little Oars Jr.): 177.5 s of a
 * 195 s build was this function. Same shape as the leader-criteria memo above - a pure answer,
 * asked again and again - so the same fix: one memo per Captain record, keyed by coverage mode,
 * branch and member id. The team tag clauses stay excluded, so no team member can change it.
 */
const captainBranchCoverageMemo = new WeakMap<CharacterDetailRecord, Map<string, boolean>>();

function captainBranchCoversCandidate(
  captain: CharacterDetailRecord,
  candidate: AutoBuildCandidate,
  coverageMode: AutoBuildCaptainAbilityCoverageMode,
  branchMode: AutoBuildCaptainBranchMode,
): boolean {
  let memo = captainBranchCoverageMemo.get(captain);

  if (!memo) {
    memo = new Map();
    captainBranchCoverageMemo.set(captain, memo);
  }

  const key = `${coverageMode}|${branchMode}|${candidate.character.id}`;
  const remembered = memo.get(key);

  if (remembered !== undefined) {
    return remembered;
  }

  const matches = resolveCaptainCoverage(captain, candidate.character, {
    coverageMode,
    branchMode,
    targetCharacterTags: candidate.character.detail.characterTags ?? [],
    includeTeamTagClauses: false,
  }).matches;
  memo.set(key, matches);
  return matches;
}

function resolveBestCaptainBranchMode(
  captain: CharacterDetailRecord,
  candidates: readonly AutoBuildCandidate[],
  coverageMode: AutoBuildCaptainAbilityCoverageMode,
): AutoBuildCaptainBranchMode {
  const branchOptions = resolveCaptainCoverageBranchOptions(captain);
  const scoredBranches = branchOptions.map((branch, index) => ({
    mode: branch.mode,
    index,
    matchedSlots: candidates.filter((candidate) =>
      captainBranchCoversCandidate(captain, candidate, coverageMode, branch.mode),
    ).length,
  }));

  return (
    scoredBranches.sort((left, right) => {
      if (left.matchedSlots !== right.matchedSlots) {
        return right.matchedSlots - left.matchedSlots;
      }

      return left.index - right.index;
    })[0]?.mode ?? 'character1'
  );
}

function resolveLeaderTagConditionSets(
  leaders: readonly ActiveLeaderCriteriaLeader[],
): AutoBuildLeaderTagConditionSet[] {
  return leaders
    .map((leader) => {
      const branches = dedupeLeaderTagConditionBranches(
        resolveRequiredCaptainCoverageBranchTextsForMode(
          leader.candidate.character,
          leader.branchMode,
        ).flatMap((branch) => parseCaptainTagConditionBranches(branch.text)),
      );

      return {
        leaderId: leader.candidate.character.id,
        leaderName: leader.candidate.character.name,
        branches,
      };
    })
    .filter((set) => set.branches.length > 0);
}

function dedupeLeaderTagConditionBranches(
  branches: AutoBuildLeaderTagConditionBranch[],
): AutoBuildLeaderTagConditionBranch[] {
  const seen = new Set<string>();

  return branches.filter((branch) => {
    const key = `${branch.requiredCount}:${branch.acceptedKeys.join('|')}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function resolveLeaderSuperEffectScopeFromEffectText(effectText: string): {
  allowedClasses: string[];
  allowedTypes: AutoTeamBuilderType[];
  isParseable: boolean;
} {
  const clauses = extractSuperEffectScopeClauses(effectText);
  const allowedClasses = extractAllowedScopeClassesFromClauses(clauses);
  const allowedTypes = extractAllowedScopeTypesFromClauses(clauses);

  return {
    allowedClasses,
    allowedTypes,
    isParseable: allowedClasses.length > 0 || allowedTypes.length > 0,
  };
}

function resolveCandidateSuperEffectScope(
  candidate: AutoBuildCandidate,
): ActiveLeaderSuperEffectScope {
  const effectTexts = resolveCandidateSuperEffectTexts(candidate);
  const allowedClasses = new Set<string>();
  const allowedTypes = new Set<AutoTeamBuilderType>();
  let isParseable = false;

  if (!effectTexts.length) {
    return {
      derivedAllowedClasses: [],
      derivedAllowedTypes: [],
      hasClassRestriction: false,
      hasTypeRestriction: false,
      isParseable: true,
      hasSuperEffects: false,
    };
  }

  effectTexts.forEach((effectText) => {
    const scope = resolveLeaderSuperEffectScopeFromEffectText(effectText);

    if (!scope.isParseable) {
      return;
    }

    isParseable = true;
    scope.allowedClasses.forEach((characterClass) => allowedClasses.add(characterClass));
    scope.allowedTypes.forEach((type) => allowedTypes.add(type));
  });

  return {
    derivedAllowedClasses: AUTO_TEAM_BUILDER_CLASSES.filter((characterClass) =>
      allowedClasses.has(characterClass),
    ),
    derivedAllowedTypes: AUTO_TEAM_BUILDER_TYPES.filter((type) => allowedTypes.has(type)),
    hasClassRestriction: allowedClasses.size > 0,
    hasTypeRestriction: allowedTypes.size > 0,
    isParseable,
    hasSuperEffects: true,
  };
}

function resolveActiveLeaderSuperEffectScope(
  candidates: AutoBuildCandidate[],
): ActiveLeaderSuperEffectScope {
  const activeSuperScopes = resolveUniqueCandidates(candidates)
    .map((candidate) => resolveCandidateSuperEffectScope(candidate))
    .filter((scope) => scope.hasSuperEffects);

  if (!activeSuperScopes.length) {
    return {
      derivedAllowedClasses: [],
      derivedAllowedTypes: [],
      hasClassRestriction: false,
      hasTypeRestriction: false,
      isParseable: true,
      hasSuperEffects: false,
    };
  }

  if (activeSuperScopes.some((scope) => !scope.isParseable)) {
    return {
      derivedAllowedClasses: [],
      derivedAllowedTypes: [],
      hasClassRestriction: false,
      hasTypeRestriction: false,
      isParseable: false,
      hasSuperEffects: true,
    };
  }

  const classScope = resolveIntersectedLeaderDimension(
    activeSuperScopes,
    AUTO_TEAM_BUILDER_CLASSES,
    (scope) => scope.derivedAllowedClasses,
    (scope) => scope.hasClassRestriction,
  );
  const typeScope = resolveIntersectedLeaderDimension(
    activeSuperScopes,
    AUTO_TEAM_BUILDER_TYPES,
    (scope) => scope.derivedAllowedTypes,
    (scope) => scope.hasTypeRestriction,
  );

  return {
    derivedAllowedClasses: classScope.values,
    derivedAllowedTypes: typeScope.values,
    hasClassRestriction: classScope.restricted,
    hasTypeRestriction: typeScope.restricted,
    isParseable: true,
    hasSuperEffects: true,
  };
}

function resolveRequiredLeaderSuperEffectMatchingSlots(input: AutoBuildInput): number | null {
  if (!input.requireAllSlotsInLeaderSuperEffectScope) {
    return null;
  }

  const requiredSlots = input.minimumLeaderSuperEffectMatchingSlots ?? TEAM_SUB_SLOT_COUNT + 2;
  return Math.max(2, Math.min(TEAM_SUB_SLOT_COUNT + 2, requiredSlots));
}

function resolveIntersectedLeaderDimension<T extends string, TSource>(
  leaders: TSource[],
  orderedValues: readonly T[],
  resolveAllowedValues: (leader: TSource) => readonly T[],
  hasRestriction: (leader: TSource) => boolean,
): { values: T[]; restricted: boolean } {
  const restrictedScopes = leaders
    .filter((leader) => hasRestriction(leader))
    .map((leader) => new Set(resolveAllowedValues(leader)));

  if (!restrictedScopes.length) {
    return {
      values: [],
      restricted: false,
    };
  }

  return {
    values: orderedValues.filter((value) => restrictedScopes.every((scope) => scope.has(value))),
    restricted: true,
  };
}

function resolveOrderedLeaderCharacterTags(leaders: AutoBuildCandidate[]): string[] {
  return leaders
    .flatMap((leader) => leader.tags.captainScope.allowedCharacterTags)
    .filter(
      (tag, index, values) =>
        values.findIndex(
          (candidate) => normalizeCaptainTagKey(candidate) === normalizeCaptainTagKey(tag),
        ) === index,
    );
}

function summarizeLeaderCriteria(
  candidates: AutoBuildCandidate[],
  leaderCriteria: ActiveLeaderCriteria,
): AutoBuildLeaderCriteriaSummary {
  const matchingSlots = candidates.filter((candidate) =>
    matchesActiveLeaderCriteria(candidate, leaderCriteria),
  ).length;
  const leaderBranchSelections = leaderCriteria.leaders
    .map((leader) => resolveLeaderBranchSelection(leader, candidates, leaderCriteria.coverageMode))
    .filter((selection): selection is NonNullable<typeof selection> => Boolean(selection));
  const leaderTierCoverages = leaderCriteria.leaders.map((leader) => {
    const tierCoverage = resolveCaptainAllTierCoverage(leader.candidate.character, candidates);
    return {
      leaderId: leader.candidate.character.id,
      leaderName: leader.candidate.character.name,
      applicableTierCount: tierCoverage.applicableTierCount,
      matchedTierCount: tierCoverage.matchedTierCount,
      uncoveredTierLabels: tierCoverage.uncoveredTierLabels,
      matches: tierCoverage.matches,
    };
  });

  return {
    source: leaderCriteria.source,
    coverageMode: leaderCriteria.coverageMode,
    captainLeaderId: leaderCriteria.captainLeaderId,
    friendCaptainLeaderId: leaderCriteria.friendCaptainLeaderId,
    leaderIds: [...leaderCriteria.leaderIds],
    leaderNames: [...leaderCriteria.leaderNames],
    leaderBranchSelections,
    dualLeaderMode: leaderCriteria.dualLeaderMode,
    derivedAllowedClasses: [...leaderCriteria.derivedAllowedClasses],
    derivedAllowedTypes: [...leaderCriteria.derivedAllowedTypes],
    derivedAllowedCharacterTags: [...leaderCriteria.derivedAllowedCharacterTags],
    dominantTypeRequirements: [...leaderCriteria.dominantTypeRequirements],
    hasCostRestriction: leaderCriteria.hasCostRestriction,
    maxAllowedCost: leaderCriteria.maxAllowedCost,
    hasClassRestriction: leaderCriteria.hasClassRestriction,
    hasTypeRestriction: leaderCriteria.hasTypeRestriction,
    hasCharacterTagRestriction: leaderCriteria.hasCharacterTagRestriction,
    requiresDominantType: leaderCriteria.requiresDominantType,
    tagConditionSets: leaderCriteria.tagConditionSets.map((set) => ({
      ...set,
      branches: set.branches.map((branch) => ({
        ...branch,
        labels: [...branch.labels],
        acceptedKeys: [...branch.acceptedKeys],
      })),
    })),
    matchingSlots,
    totalSlots: candidates.length,
    allSlotsMatch: matchingSlots === candidates.length,
    leaderTierCoverages,
    allLeaderTiersCovered: leaderTierCoverages.every((coverage) => coverage.matches),
  };
}

/*
 * 869f333ey (D7). The answer below is a pure function of the leader pair and the candidate: it reads
 * the two leaders' captain text, the pair's coverage mode and branch modes, and the candidate's own
 * type, classes and character tags - team tag clauses are excluded (`includeTeamTagClauses: false`)
 * precisely so that no team member can change it. Yet the sub search asks it at every leaf, for the
 * same pair and the same few hundred candidates, and every ask re-normalises the captain HTML and
 * re-parses its scope.
 *
 * Measured on the real dataset with the #523 request and no pinned Captain: 186 s, almost all of it
 * here. One memo per `ActiveLeaderCriteria` - which `buildAutoTeamResultFromPreparedContext` creates
 * once per leader pair - keyed by character id. A WeakMap, so a pair's answers die with the pair and
 * nothing is shared across attempts, searches or records that might carry different data.
 */
const leaderCriteriaMatchMemo = new WeakMap<ActiveLeaderCriteria, Map<number, boolean>>();

/**
 * 1amndjnud7b. The memo above, shared across the teams of one roster pass.
 *
 * Crew Forge's "Build teams" calls `buildAutoTeamResult` once per team - 17,820 times for a roster
 * of 12 - and each call builds its `ActiveLeaderCriteria` afresh, so each team started with an
 * empty memo and re-read the same few Captain texts: about 93 % of a team's 40 ms. Measured with the
 * section 3 audit's 12 units in Node: 692 s for the page's call before, 11.5 s with this memo and
 * the prepared records below shared, the results byte for byte the same, and each of the 17,820
 * teams the same as before.
 *
 * The key is every field `matchesActiveLeaderCriteriaUncached` reads from the criteria, so two
 * criteria that share a memo give the same answer by construction; the candidate side stays the
 * character id, as above, and within one pass every id has one record. The caller creates one per
 * pass and drops it after: nothing outlives the pass, and nothing reaches another search.
 */
export interface AutoTeamRosterPassMemo {
  readonly leaderMatchesByCriteriaKey: Map<string, Map<number, boolean>>;
  /**
   * `prepareAutoBuildRecord` is a pure function of the record object, and a pass hands the same
   * dozen records to every team, which re-prepared all six every time - parsing each Captain's
   * scope again, the rest of the pass's cost. Keyed by the record object itself, so a record that
   * changed is a different key; `prepareAutoTeamBuildContext` copies each into a new object with
   * its own index and total, and nothing writes to the prepared fields after.
   */
  readonly preparedRecordByRecord: WeakMap<
    CharacterDetailRecord,
    Omit<PreparedAutoBuildRecord, 'index' | 'total'>
  >;
}

export function createAutoTeamRosterPassMemo(): AutoTeamRosterPassMemo {
  return { leaderMatchesByCriteriaKey: new Map(), preparedRecordByRecord: new WeakMap() };
}

function resolveRosterPassPreparedRecord(
  record: CharacterDetailRecord,
  rosterPassMemo: AutoTeamRosterPassMemo,
): Omit<PreparedAutoBuildRecord, 'index' | 'total'> {
  let preparedRecord = rosterPassMemo.preparedRecordByRecord.get(record);

  if (!preparedRecord) {
    preparedRecord = prepareAutoBuildRecord(record);
    rosterPassMemo.preparedRecordByRecord.set(record, preparedRecord);
  }

  return preparedRecord;
}

function shareRosterPassLeaderMatches(
  leaderCriteria: ActiveLeaderCriteria,
  rosterPassMemo: AutoTeamRosterPassMemo,
): void {
  const criteriaKey = JSON.stringify([
    leaderCriteria.coverageMode,
    leaderCriteria.leaders.map((leader) => [leader.candidate.character.id, leader.branchMode]),
    leaderCriteria.requiresDominantType,
    leaderCriteria.dominantTypeRequirements,
    leaderCriteria.hasClassRestriction,
    leaderCriteria.derivedAllowedClasses,
    leaderCriteria.hasTypeRestriction,
    leaderCriteria.derivedAllowedTypes,
    leaderCriteria.hasCharacterTagRestriction,
    leaderCriteria.derivedAllowedCharacterTags,
  ]);
  let memo = rosterPassMemo.leaderMatchesByCriteriaKey.get(criteriaKey);

  if (!memo) {
    memo = new Map();
    rosterPassMemo.leaderMatchesByCriteriaKey.set(criteriaKey, memo);
  }

  leaderCriteriaMatchMemo.set(leaderCriteria, memo);
}

function matchesActiveLeaderCriteria(
  candidate: AutoBuildCandidate,
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  let memo = leaderCriteriaMatchMemo.get(leaderCriteria);

  if (!memo) {
    memo = new Map();
    leaderCriteriaMatchMemo.set(leaderCriteria, memo);
  }

  const characterId = candidate.character.id;
  const remembered = memo.get(characterId);

  if (remembered !== undefined) {
    return remembered;
  }

  const matches = matchesActiveLeaderCriteriaUncached(candidate, leaderCriteria);
  memo.set(characterId, matches);
  return matches;
}

function matchesActiveLeaderCriteriaUncached(
  candidate: AutoBuildCandidate,
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  const matchesDominantTypeScope = matchesDominantTypeRequirement(candidate, leaderCriteria);
  const branchAwareCoverageResults = leaderCriteria.leaders.map((leader) =>
    resolveCaptainCoverage(leader.candidate.character, candidate.character, {
      coverageMode: leaderCriteria.coverageMode,
      branchMode: leader.branchMode,
      targetCharacterTags: candidate.character.detail.characterTags ?? [],
      includeTeamTagClauses: false,
    }),
  );

  if (leaderCriteria.coverageMode === 'fullAbilityCoverage') {
    return (
      branchAwareCoverageResults.every((coverage, index) => {
        if (coverage.targetableClauseCount > 0) {
          return coverage.matches;
        }
        const leader = leaderCriteria.leaders[index];
        return leader
          ? targetMatchesAnyApplicableCaptainCoverageTier(
              leader.candidate.character,
              candidate.character,
            )
          : false;
      }) && matchesDominantTypeScope
    );
  }

  const simpleCoverageResults = leaderCriteria.leaders.map((leader, index) => ({
    coverage: branchAwareCoverageResults[index]!,
    hasSelfOnlyCoverage: hasSelfOnlyCaptainCoverageText(leader.candidate.character, {
      branchMode: leader.branchMode,
    }),
  }));
  const hasDimensionScope =
    leaderCriteria.hasClassRestriction ||
    leaderCriteria.hasTypeRestriction ||
    leaderCriteria.hasCharacterTagRestriction;

  if (
    !hasDimensionScope &&
    simpleCoverageResults.some((result) => result.hasSelfOnlyCoverage) &&
    simpleCoverageResults.every((result) => result.coverage.targetableClauseCount === 0)
  ) {
    return (
      simpleCoverageResults.every((result, index) => {
        if (!result.hasSelfOnlyCoverage) {
          return true;
        }

        const leader = leaderCriteria.leaders[index];
        if (!leader) {
          return false;
        }

        return (
          leader.candidate.character.id === candidate.character.id ||
          targetMatchesAnyApplicableCaptainCoverageTier(
            leader.candidate.character,
            candidate.character,
          )
        );
      }) && matchesDominantTypeScope
    );
  }

  if (simpleCoverageResults.some((result) => result.coverage.targetableClauseCount > 0)) {
    return (
      simpleCoverageResults.every((result) =>
        result.coverage.targetableClauseCount > 0
          ? result.coverage.matches
          : !result.hasSelfOnlyCoverage,
      ) && matchesDominantTypeScope
    );
  }

  const matchesClassScope = leaderCriteria.hasClassRestriction
    ? leaderCriteria.derivedAllowedClasses.some((allowedClass) =>
        resolveCandidateClassKeys(candidate).includes(allowedClass.toLowerCase()),
      )
    : false;
  const characterTypes = resolveCandidateTypeTokens(candidate);
  const matchesTypeScope = leaderCriteria.hasTypeRestriction
    ? characterTypes.length > 0 &&
      characterTypes.every((type) => leaderCriteria.derivedAllowedTypes.includes(type))
    : false;
  const characterTagKeys = resolveCandidateCharacterTagKeys(candidate);
  const matchesCharacterTagScope = leaderCriteria.hasCharacterTagRestriction
    ? leaderCriteria.derivedAllowedCharacterTags.some((tag) =>
        characterTagKeys.includes(normalizeCaptainTagKey(tag)),
      )
    : false;
  const matchesDimensionScope = hasDimensionScope
    ? matchesClassScope || matchesTypeScope || matchesCharacterTagScope
    : true;

  return matchesDimensionScope && matchesDominantTypeScope;
}

function matchesDominantTypeRequirement(
  candidate: AutoBuildCandidate,
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  if (!leaderCriteria.requiresDominantType) {
    return true;
  }

  const characterTypes = resolveCandidateTypeTokens(candidate);

  return (
    characterTypes.length > 0 &&
    characterTypes.every((type) => leaderCriteria.dominantTypeRequirements.includes(type))
  );
}

function matchesLeaderSuperEffectScope(
  candidate: AutoBuildCandidate,
  leaderSuperEffectScope: ActiveLeaderSuperEffectScope,
): boolean {
  if (!leaderSuperEffectScope.isParseable) {
    return false;
  }

  const matchesClassScope = leaderSuperEffectScope.hasClassRestriction
    ? leaderSuperEffectScope.derivedAllowedClasses.some((allowedClass) =>
        resolveCandidateClassKeys(candidate).includes(allowedClass.toLowerCase()),
      )
    : true;
  const characterTypes = resolveCandidateTypeTokens(candidate);
  const matchesTypeScope = leaderSuperEffectScope.hasTypeRestriction
    ? characterTypes.some((type) => leaderSuperEffectScope.derivedAllowedTypes.includes(type))
    : true;

  return matchesClassScope && matchesTypeScope;
}

function matchesLeaderBuildScope(
  candidate: AutoBuildCandidate,
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  return matchesActiveLeaderCriteria(candidate, leaderCriteria);
}

function leaderSlotsMatchLeaderBuildScope(
  leaderSlots: AutoBuildCandidate[],
  leaderCriteria: ActiveLeaderCriteria,
  input: AutoBuildInput,
): boolean {
  return leaderSlots.every((leader, index) => {
    if (matchesLeaderBuildScope(leader, leaderCriteria)) {
      return true;
    }

    if (!isRequiredManualLeaderSlot(leader, index, input)) {
      return false;
    }

    const distinctOtherLeaders = leaderSlots.filter(
      (otherLeader) => otherLeader.character.id !== leader.character.id,
    );

    if (distinctOtherLeaders.length === 0) {
      return true;
    }

    return matchesLeaderBuildScope(
      leader,
      resolveActiveLeaderCriteria(
        distinctOtherLeaders,
        leaderCriteria.captainLeaderId,
        leaderCriteria.friendCaptainLeaderId,
        input,
      ),
    );
  });
}

function isRequiredManualLeaderSlot(
  candidate: AutoBuildCandidate,
  slotIndex: number,
  input: AutoBuildInput,
): boolean {
  const role: AutoBuildLeaderSlotRole = slotIndex === 0 ? 'captain' : 'friendCaptain';
  const slot = input.manualSlots.find((manualSlot) => manualSlot.role === role);

  return slot?.requiredCharacterId === candidate.character.id;
}

function allSubSlotsMatchLeaderBuildScope(
  candidates: AutoBuildCandidate[],
  leaderSlots: AutoBuildCandidate[],
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  return candidates.every(
    (candidate) =>
      leaderSlots.includes(candidate) || matchesLeaderBuildScope(candidate, leaderCriteria),
  );
}

function matchesLeaderBuildScopeForAttempt(
  candidate: AutoBuildCandidate,
  leaderCriteria: ActiveLeaderCriteria,
  input: AutoBuildInput,
): boolean {
  return input.allowPartialCaptainAbilityCoverage &&
    !input.requireBothLeadersFullCaptainAbilityCoverage
    ? true
    : matchesLeaderBuildScope(candidate, leaderCriteria);
}

function shouldEnforceCaptainAbilityCoverage(input: AutoBuildInput): boolean {
  return (
    input.requireBothLeadersFullCaptainAbilityCoverage || !input.allowPartialCaptainAbilityCoverage
  );
}

function shouldRequireAllLeaderTiersCovered(input: AutoBuildInput): boolean {
  return (
    shouldEnforceCaptainAbilityCoverage(input) &&
    (input.requireFullCaptainAbilityCoverage || input.requireBothLeadersFullCaptainAbilityCoverage)
  );
}

function resolveLeaderCriteriaCoveragePreferenceScore(
  candidate: AutoBuildCandidate,
  leaderCriteria: ActiveLeaderCriteria,
): number {
  return matchesActiveLeaderCriteria(candidate, leaderCriteria) ? 1 : 0;
}

function matchesActiveLeaderTagConditions(
  candidates: readonly AutoBuildCandidate[],
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  return leaderCriteria.tagConditionSets.every((set) =>
    captainTagBranchesSatisfied(
      candidates.map((candidate) => candidate.character),
      set.branches,
    ),
  );
}

function canStillReachLeaderTagConditions(
  candidates: readonly AutoBuildCandidate[],
  remainingSlots: number,
  leaderCriteria: ActiveLeaderCriteria,
): boolean {
  const characters = candidates.map((candidate) => candidate.character);

  return leaderCriteria.tagConditionSets.every((set) =>
    set.branches.some(
      (branch) =>
        countCaptainTagBranchMatches(characters, branch) + remainingSlots >= branch.requiredCount,
    ),
  );
}

function countLeaderSuperEffectScopeMatches(
  candidates: AutoBuildCandidate[],
  leaderSuperEffectScope: ActiveLeaderSuperEffectScope,
): number {
  return candidates.filter((candidate) =>
    matchesLeaderSuperEffectScope(candidate, leaderSuperEffectScope),
  ).length;
}

function canStillReachLeaderSuperEffectRequirement(
  matchedSlots: number,
  remainingSlots: number,
  requiredSlots: number | null,
): boolean {
  return requiredSlots === null || matchedSlots + remainingSlots >= requiredSlots;
}

function matchesActiveSuperEffectScopePrefix(
  candidates: AutoBuildCandidate[],
  requiredSlots: number | null,
): boolean {
  if (requiredSlots === null) {
    return true;
  }

  const activeSuperEffectScope = resolveActiveLeaderSuperEffectScope(candidates);

  return (
    activeSuperEffectScope.isParseable &&
    candidates.every((candidate) =>
      matchesLeaderSuperEffectScope(candidate, activeSuperEffectScope),
    )
  );
}

function extractAllowedSpecialClasses(specialText: string): string[] {
  return extractAllowedScopeClasses(specialText);
}

function extractAllowedSpecialTypes(specialText: string): AutoTeamBuilderType[] {
  return extractAllowedScopeTypes(specialText);
}

function extractAllowedScopeClasses(text: string): string[] {
  return extractAllowedScopeClassesFromClauses(extractScopeClauses(text));
}

function extractAllowedScopeTypes(text: string): AutoTeamBuilderType[] {
  return extractAllowedScopeTypesFromClauses(extractScopeClauses(text));
}

function extractAllowedScopeClassesFromClauses(clauses: string[]): string[] {
  return AUTO_TEAM_BUILDER_CLASSES.filter((characterClass) =>
    clauses.some((clause) => textMatchesClassScope(clause, characterClass)),
  );
}

function extractAllowedScopeTypesFromClauses(clauses: string[]): AutoTeamBuilderType[] {
  return AUTO_TEAM_BUILDER_TYPES.filter((type) =>
    clauses.some((clause) => textMatchesTypeScope(clause, type)),
  );
}

function extractScopedMaxAllowedCost(text: string): number | null {
  const costLimits = extractScopeClauses(text)
    .map((clause) => extractCostUpperBound(clause))
    .filter((value): value is number => value !== null);

  return costLimits.length ? Math.min(...costLimits) : null;
}

function extractScopeClauses(text: string): string[] {
  return [...text.matchAll(SCOPE_CLAUSE_PATTERN)]
    .map((match) => normalizeText(match[1]))
    .filter(Boolean);
}

function extractSuperEffectScopeClauses(text: string): string[] {
  return [...text.matchAll(SUPER_EFFECT_SCOPE_CLAUSE_PATTERN)]
    .map((match) => normalizeText(match[1]))
    .filter(Boolean);
}

function resolveStructuredSuperEffectText(value: Record<string, unknown> | null): string {
  if (!value || typeof value !== 'object') {
    return '';
  }

  const effectText = value['specialEffect'];
  return typeof effectText === 'string' ? effectText.trim() : '';
}

function resolveCharacterSuperEffectTexts(
  character: CharacterDetailRecord,
  normalizedSuperSpecialText = normalizeText(character.detail.superSpecialText),
): string[] {
  const structuredEffectTexts = [
    character.detail.superType,
    character.detail.superClass,
  ]
    .map(resolveStructuredSuperEffectText)
    .filter((text): text is string => text.length > 0);

  return [
    ...structuredEffectTexts,
    ...(normalizedSuperSpecialText && /\bsuper\b/i.test(normalizedSuperSpecialText)
      ? [normalizedSuperSpecialText]
      : []),
  ];
}

function resolveCandidateSuperEffectTexts(candidate: AutoBuildCandidate): string[] {
  return (
    PREPARED_RECORD_BY_CANDIDATE.get(candidate)?.superEffectTexts ??
    resolveCharacterSuperEffectTexts(candidate.character)
  );
}

function hasCandidateSuperEffects(candidate: AutoBuildCandidate): boolean {
  return resolveCandidateSuperEffectTexts(candidate).length > 0;
}

function hasCandidateSuperSpecialCriteria(candidate: AutoBuildCandidate): boolean {
  return candidate.character.detail.superSpecialCriteria !== null;
}

function hasCandidateSuperTandemCriteria(candidate: AutoBuildCandidate): boolean {
  return candidate.character.detail.superTandemData?.criteria != null;
}

function extractCostUpperBound(text: string): number | null {
  const match = normalizeText(text).match(COST_UPPER_BOUND_PATTERN);

  if (!match) {
    return null;
  }

  const maxAllowedCost = Number(match[1]);
  return Number.isFinite(maxAllowedCost) ? maxAllowedCost : null;
}

function textMatchesClassScope(text: string, selectedClass: string): boolean {
  return textHasLabelToken(text, selectedClass);
}

function textHasAtkBoost(text: string): boolean {
  return includesAny(text, ['boosts atk', 'atk by', 'atk of']);
}

function textMatchesTypeScope(text: string, type: AutoTeamBuilderType): boolean {
  const normalizedType = type.toLowerCase();
  const escapedType = normalizedType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  return (
    includesAny(text, [...TYPE_MATCH_PATTERNS[type]]) ||
    new RegExp(`(?:^|[^a-z])${escapedType}(?:[^a-z]|$)`, 'i').test(text)
  );
}

function textHasLabelToken(text: string, value: string): boolean {
  const normalizedValue = normalizeText(value);

  if (!normalizedValue.length) {
    return false;
  }

  const escapedValue = normalizedValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z])${escapedValue}(?:[^a-z]|$)`, 'i').test(text);
}

function uniqueRoles<T extends string>(roles: Array<T | null>): T[] {
  return [...new Set(roles.filter((role): role is T => Boolean(role)))];
}

function includesAny(text: string, patterns: string[]): boolean {
  return patterns.some((pattern) => text.includes(pattern));
}

function normalizeText(value: string | null | undefined): string {
  return normalizeHtmlToText(value).toLowerCase();
}
