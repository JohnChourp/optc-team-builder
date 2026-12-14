import {
  AUTO_TEAM_BUILDER_CLASSES,
  AUTO_TEAM_BUILDER_TYPES,
  type AutoBuildCaptainAbilityCoverageMode,
  type AutoBuildCaptainBranchMode,
  type AutoTeamBuilderType,
} from '../models/auto-team-builder.models';
import {
  CAPTAIN_COVERAGE_CLAUSE_SEPARATOR,
  captainValueInRange,
  hasCaptainCostOrRarityScope,
  normalizeCaptainBoostWordingVariants,
  readCaptainClauseRanges,
  resolveTheirStatRiders,
  splitBoostedCaptainAbility,
} from '../grammar/captain-boost-grammar';
import {
  type CharacterCaptainAbilityVariant,
  type CharacterDetailRecord,
  type CharacterForm,
  type CharacterListItem,
} from '../models/optc.models';
import {
  normalizeCaptainTagKey,
  parseCaptainTagConditionBranches,
} from './captain-tag-conditions.utils';
import { normalizeHtmlToText } from './html-text.utils';

type CaptainCoverageChipKind = 'class' | 'tag' | 'type';

interface CaptainCoverageChip {
  kind: CaptainCoverageChipKind;
  label: string;
  /**
   * 869f63gv6. On a class chip only: the forms of a dual or VS unit that hold the class, when the
   * clause covers the unit only through them - its classes after a swap. Absent otherwise.
   */
  forms?: string[];
}

interface CaptainCoverageClauseResult {
  text: string;
  status: 'covered' | 'neutral' | 'uncovered';
  chips: CaptainCoverageChip[];
}

export interface CaptainCoverageBoosts {
  hp: number;
  atk: number;
}

export interface CaptainCoverageResult {
  boosts: CaptainCoverageBoosts;
  captainText: string;
  chips: CaptainCoverageChip[];
  clauses: CaptainCoverageClauseResult[];
  coveredClauses: string[];
  matches: boolean;
  neutralNotes: string[];
  targetableClauseCount: number;
  uncoveredClauses: string[];
}

export interface CaptainBoostScopeSummary {
  clauses: string[];
  allCharacters: boolean;
  allowedClasses: string[];
  allowedTypes: AutoTeamBuilderType[];
  allowedCharacterTags: string[];
  dominantType: boolean;
}

export interface CaptainCoverageOptions {
  /** An explicit target state selects its own ability when this card is also the leader. */
  targetForm?: CharacterForm | null;
  coverageMode?: AutoBuildCaptainAbilityCoverageMode;
  branchMode?: AutoBuildCaptainBranchMode | null;
  targetCharacterTags?: readonly string[];
  includeTeamTagClauses?: boolean;
  /**
   * Optional per-pass memo for the captain-text parse. Pass one when the SAME
   * captain is resolved against many targets in a row - see
   * {@link CaptainBoostScopeCache} for why it is caller-owned.
   */
  scopeCache?: CaptainBoostScopeCache;
}

export interface CaptainCoverageBranchText {
  key: string;
  label: string;
  text: string;
}

type CaptainCoverageSingleBranchMode = Exclude<AutoBuildCaptainBranchMode, 'both'>;

export interface CaptainCoverageBranchOption extends CaptainCoverageBranchText {
  mode: CaptainCoverageSingleBranchMode;
  displayName: string;
}

const FALLBACK_OTHER_SCOPE_PATTERN = /\ball other (?:characters|units|crewmates)\b/i;
const SELF_SCOPE_PATTERN = /\b(?:this character|own attacks|their own attacks)\b/i;
// 1amndjntg8d. "this character's" or "own" before the stat: the stat match starts after it.
// Twin of the one in captain-boost-grammar.ts; change both together.
const SELF_ONLY_STAT_OWNER_LEAD_IN_PATTERN =
  /\b(?:this\s+character['’]s|own)(?:\s+(?:atk|hp)\s+and)?\s*$/i;
const DOMINANT_TYPE_SCOPE_PATTERN = /\b(?:the\s+)?Dominant Type\b/i;
const SAME_TYPE_CREW_CONDITION_PATTERN =
  /\b(?:(?:your\s+)?crew\s+has|you\s+have)\s+\d+\s*(?:\+|or\s+more)?\s+characters?\s+(?:of|with)\s+the\s+same\s+Type\b/i;
const BRANCH_LABEL_PATTERN =
  /(?<!Special\s)(?<!['’]s\s)\b(?:Always Active|Standard Captain|Powered Up Captain|Rampage Captain|Gear\s+\d+(?:\s*-\s*[A-Za-z]+)?\s+Captain|Captain Swap|Captain Shift|Captain Ability|Base Captain Ability|LLB Base Captain Ability|Limit Break Level \d+ Captain Ability|LLB Level \d+ Captain Ability):/gi;
const CAPTAIN_BRANCH_PATTERN =
  /(?<!Special\s)(?<!['’]s\s)\b(Always Active|Standard Captain|Powered Up Captain|Rampage Captain|Gear\s+\d+(?:\s*-\s*[A-Za-z]+)?\s+Captain|Captain Swap|Captain Shift|Captain Ability|Base Captain Ability|LLB Base Captain Ability|Limit Break Level \d+ Captain Ability|LLB Level \d+ Captain Ability):/gi;
const DEFAULT_CAPTAIN_BRANCH_LABELS = new Set([
  'always active',
  'standard captain',
  'captain ability',
  'base captain ability',
  'llb base captain ability',
]);
const CONDITIONAL_CAPTAIN_BOOST_PREFIX_PATTERN =
  /^(?:(?:and|or|also|additionally|furthermore|then|otherwise)\b,?\s*)*(?:if|when)\b/i;
const INLINE_CAPTAIN_BOOST_CONDITION_PATTERN = /\b(?:if|when)\b/i;
const CAPTAIN_MULTIPLIER_PATTERN =
  /\bby\s+(?:a\s+further\s+|an?\s+additional\s+|another\s+)?\d+(?:\.\d+)?x\b/i;
const CAPTAIN_BASE_STAT_BOOST_PATTERN =
  /\bboosts?\s+base\b[^.;]*\b(?:ATK|HP)\b[^.;]*\bby\s+\d+(?:,\d{3})*\b/i;
const INLINE_CONDITIONAL_BOOST_RIDER_PATTERN =
  /,\s*(?:or\s+)?by\s+\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?\s+instead\b[^,.;]*/gi;
const TRAILING_CAPTAIN_BOOST_ALTERNATIVE_PATTERN =
  /(?:,\s*(?:(?:or|and)\s+)?|\s+and\s+)by\s+(\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?)(?:\s+instead)?\b((?:(?!(?:,\s*(?:(?:or|and)\s+)?|\s+and\s+)by\s+\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?\b)(?!\s+(?:and|but)\s+(?:boosts?|reduces?|cuts?|makes?|changes?|increases?|decreases?|adds?|recovers?|heals?|sets?|guarantees?)\b)[^,;])*)/gi;
const CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN =
  /\bby\s+\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?\b/gi;
const BOOST_INSTEAD_SUFFIX_PATTERN =
  /\bby\s+(\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?)\s+instead\b/gi;
const SELF_ACTIVATION_RIDER_PATTERN =
  /(?:,\s*|\s+and\s+)(?:(?:at|from)\s+(?:the\s+)?start\s+of\s+(?:the\s+)?(?:fight|quest|adventure),?\s+)?this character activates their own special\b[^,.;]*/gi;
/**
 * "at the start of the fight", "from the start of the quest", "at start of fight". Exported for
 * 869f63gm7, whose start-of-quest cooldown cuts are timed by exactly this phrase - one timing
 * grammar rather than a second copy of it.
 */
export const START_OF_FIGHT_EFFECT_PATTERN =
  /\b(?:at|from)\s+(?:the\s+)?start\s+of\s+(?:the\s+)?(?:fight|quest|adventure)\b/i;
const BRACKETED_LABEL_PATTERN = /\[([^\]]+)\]/g;
const BOOST_TARGET_FRAGMENT_PATTERNS = [
  /\b(?:of|for)\s+([^.;]{1,220}?)\s+(?:characters|units)\b/gi,
  /\b(?:of|for)\s+(crew)\b/gi,
  /\bboosts?\s+([^.;]{1,220}?)\s+(?:characters|units)(?:'|’)?\s+(?:atk|hp)\b/gi,
  /\bboosts?\s+(crew)(?:'|’)?s?\s+(?:atk|hp)\b/gi,
] as const;
const SPECIAL_COOLDOWN_TARGET_FRAGMENT_PATTERNS = [
  /\breduces?\s+Special Cooldown\s+of\s+([^.;]{1,220}?)\s+(?:characters|units)\s+by\s+\d+\s+turns?\b/gi,
] as const;
const TEAM_TAG_CONDITION_TARGET_FRAGMENT_PATTERNS = [
  /\bcrew\s+has\s+\d+\s*(?:\+|or\s+more)?\s+(.{1,240}?)\s+(?:characters|units)\b/gi,
  /\bcrew tag condition:\s+(.{1,240}?)\s+(?:characters|units)\b/gi,
] as const;

/**
 * A per-pass memo for {@link resolveCaptainBoostScope}, created by the caller.
 *
 * The parse is pure in `(captainText, coverageMode)` but costs a full regex
 * sweep of the ability text, and Captain Coverage runs it TWICE for every one
 * of the 4614 catalog characters against the SAME captain string - once from
 * `resolveCaptainCoverageForText` and once from `resolveCaptainCoverageBoosts`.
 * Measured on the shipped dataset that redundant re-parse was 73-89% of the
 * whole result pass, which is the multi-second freeze this cache removes.
 *
 * Caller-owned and NOT a module-level singleton, deliberately. The auto team
 * builder calls this once per character with 4614 DIFFERENT texts: a cache can
 * never hit there, so every call would pay for a multi-kilobyte key string and
 * a Map insert to store something nothing will ever read back, and a shared
 * cache would also keep one feature's parses alive inside another's. Making it
 * opt-in means the builder passes nothing and its behaviour is unchanged, while
 * the one caller that resolves a single captain against thousands of targets
 * gets the whole saving.
 */
export type CaptainBoostScopeCache = Map<string, CaptainBoostScopeSummary>;

export function createCaptainBoostScopeCache(): CaptainBoostScopeCache {
  return new Map();
}

export function resolveCaptainBoostScope(
  captainText: string | null | undefined,
  coverageMode: AutoBuildCaptainAbilityCoverageMode = 'fullAbilityCoverage',
  scopeCache?: CaptainBoostScopeCache,
): CaptainBoostScopeSummary {
  const normalizedCaptainText = normalizeHtmlToText(captainText);

  if (!normalizedCaptainText) {
    return createEmptyCaptainBoostScope();
  }

  if (!scopeCache) {
    return resolveCaptainBoostScopeUncached(normalizedCaptainText, coverageMode);
  }

  const cacheKey = `${coverageMode} ${normalizedCaptainText}`;
  const cached = scopeCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  const resolved = resolveCaptainBoostScopeUncached(normalizedCaptainText, coverageMode);

  scopeCache.set(cacheKey, resolved);

  return resolved;
}

function resolveCaptainBoostScopeUncached(
  htmlNormalizedCaptainText: string,
  coverageMode: AutoBuildCaptainAbilityCoverageMode,
): CaptainBoostScopeSummary {
  // 1amndjnqk7g. The wording rewrite the build applies before it writes the tiers; here, after the
  // cache lookup, so a cached Captain is not rewritten again for every target.
  const normalizedCaptainText = normalizeCaptainBoostWordingVariants(htmlNormalizedCaptainText);

  const defaultCaptainText = extractDefaultCaptainBoostText(normalizedCaptainText);
  const defaultBoostClauses = extractDefaultCaptainBoostClauses(defaultCaptainText);
  const clauses =
    coverageMode === 'simpleBoostScope'
      ? resolveSimpleCaptainBoostScopeClauses(normalizedCaptainText, defaultBoostClauses)
      : extractCaptainBoostScopeClauses(normalizedCaptainText, true);

  return clauses.reduce<CaptainBoostScopeSummary>((scope, clause) => {
    const normalizedClause = normalizeCoverageClause(clause);
    const allowedTypes = extractAllowedTypesFromBoostClause(normalizedClause);
    const allowedClasses = extractAllowedClassesFromBoostClause(normalizedClause);
    const allowedCharacterTags = extractAllowedCharacterTagsFromCoverageClause(normalizedClause);
    const dominantType = boostClauseHasDominantTypeScope(normalizedClause);

    return {
      clauses: [...scope.clauses, normalizedClause],
      allCharacters: scope.allCharacters || boostClauseHasUniversalScope(normalizedClause),
      allowedClasses: mergeUniqueValues(scope.allowedClasses, allowedClasses),
      allowedTypes: mergeOrderedValues(AUTO_TEAM_BUILDER_TYPES, scope.allowedTypes, allowedTypes),
      allowedCharacterTags: mergeUniqueValues(scope.allowedCharacterTags, allowedCharacterTags),
      dominantType: scope.dominantType || dominantType,
    };
  }, createEmptyCaptainBoostScope());
}

export function resolveCaptainCoverage(
  captain: CharacterDetailRecord,
  target: CharacterListItem,
  options: CaptainCoverageOptions = {},
): CaptainCoverageResult {
  if (captain.id === target.id && options.targetForm !== undefined) {
    const variants = captain.detail.captainAbilityVariants;
    const key = options.targetForm?.key;
    let ability: string | null = null;
    if (options.targetForm === null) {
      ability = resolveDualCombinedCaptainAbilityVariant(variants)?.text ?? null;
    } else if (key === '1' || key === '2') {
      const side = key === '1' ? 1 : 2;
      ability = normalizeHtmlToText(variants.find((variant) => isDualBaseCaptainAbilityVariant(variant, side))?.text);
    }
    if (ability) {
      return resolveCaptainCoverageForText(ability, target, options);
    }
  }

  const branches = resolveCaptainCoverageBranchTextsForOptions(captain, options);

  if (!branches.length) {
    return createEmptyCoverageResult('');
  }

  const forcedBranch = resolveCaptainCoverageBranchForMode(branches, options.branchMode);

  if (forcedBranch) {
    return resolveCaptainCoverageForText(
      forcedBranch.text,
      resolveCaptainCoverageTargetForBranch(captain, target, branches, forcedBranch),
      options,
    );
  }

  const branchResults = branches.map((branch) =>
    resolveCaptainCoverageForText(
      branch.text,
      resolveCaptainCoverageTargetForBranch(captain, target, branches, branch),
      options,
    ),
  );

  if (branchResults.length === 1) {
    return branchResults[0]!;
  }

  if (
    options.branchMode !== 'both' &&
    shouldUseAlternativeCaptainCoverageBranches(captain, branches)
  ) {
    return mergeCaptainCoverageAlternativeBranchResults(branchResults);
  }

  if (
    options.coverageMode === 'simpleBoostScope' &&
    shouldUseSimpleAlternativeCaptainCoverageBranches(branchResults)
  ) {
    return mergeCaptainCoverageAlternativeBranchResults(branchResults);
  }

  return mergeCaptainCoverageBranchResults(branchResults);
}

function resolveCaptainCoverageForText(
  abilityText: string,
  target: CharacterListItem,
  options: CaptainCoverageOptions = {},
): CaptainCoverageResult {
  // 1amndjnucfk. Who a Captain boosts, and by how much, comes from its normal ability. A Boosted
  // Ability is its own tier (built with the dataset), read like a "Powered Up Captain:" branch.
  const captainText = splitBoostedCaptainAbility(abilityText).normal;
  const coverageMode = options.coverageMode ?? 'fullAbilityCoverage';
  const coverageClauses = [
    ...resolveCaptainBoostScope(captainText, coverageMode, options.scopeCache).clauses,
    ...(coverageMode === 'fullAbilityCoverage' && options.includeTeamTagClauses
      ? extractCaptainTeamTagConditionClauses(captainText)
      : []),
  ];
  const resolvedClauses = coverageClauses.map((clause) =>
    resolveCaptainCoverageClause(target, clause, options),
  );
  const clauses = resolvedClauses;
  const targetableClauses = clauses.filter((clause) => clause.status !== 'neutral');
  const uncoveredClauses = targetableClauses
    .filter((clause) => clause.status === 'uncovered')
    .map((clause) => clause.text);
  const coveredClauses = targetableClauses
    .filter((clause) => clause.status === 'covered')
    .map((clause) => clause.text);

  return {
    boosts: resolveCaptainCoverageBoosts(target, captainText, options),
    captainText,
    chips: dedupeCoverageChips(targetableClauses.flatMap((clause) => clause.chips)),
    clauses,
    coveredClauses,
    matches:
      targetableClauses.length > 0 &&
      (coverageMode === 'simpleBoostScope'
        ? simpleBoostScopeMatches(targetableClauses)
        : uncoveredClauses.length === 0),
    neutralNotes: clauses
      .filter((clause) => clause.status === 'neutral')
      .map((clause) => clause.text),
    targetableClauseCount: targetableClauses.length,
    uncoveredClauses,
  };
}

function simpleBoostScopeMatches(targetableClauses: CaptainCoverageClauseResult[]): boolean {
  const requiredStats = new Set(
    targetableClauses.flatMap((clause) => extractBoostStats(clause.text)),
  );
  const coveredStats = new Set(
    targetableClauses
      .filter((clause) => clause.status === 'covered')
      .flatMap((clause) => extractBoostStats(clause.text)),
  );

  return requiredStats.size > 0 && [...requiredStats].every((stat) => coveredStats.has(stat));
}

function extractBoostStats(clause: string): Array<'atk' | 'hp'> {
  return [
    /\batk\b/i.test(clause) ? 'atk' : null,
    /\bhp\b/i.test(clause) ? 'hp' : null,
  ].filter((stat): stat is 'atk' | 'hp' => stat !== null);
}

export function resolveRequiredCaptainCoverageBranchTexts(
  captain: CharacterDetailRecord,
): CaptainCoverageBranchText[] {
  const dualBaseVariants = resolveDualBaseCaptainAbilityVariants(
    captain.detail.captainAbilityVariants,
  );

  if (dualBaseVariants.length === 2) {
    return dualBaseVariants;
  }

  const captainText = readNormalCaptainAbilityText(captain.detail.captainAbility);

  return captainText
    ? [
        {
          key: 'captain',
          label: 'Captain Ability',
          text: captainText,
        },
      ]
    : [];
}

function resolveCaptainCoverageBranchTextsForOptions(
  captain: CharacterDetailRecord,
  options: CaptainCoverageOptions,
): CaptainCoverageBranchText[] {
  const branches = resolveRequiredCaptainCoverageBranchTexts(captain);

  if (options.coverageMode !== 'simpleBoostScope' || options.branchMode) {
    return branches;
  }

  const combinedBranch = resolveDualCombinedCaptainAbilityVariant(
    captain.detail.captainAbilityVariants,
  );

  return shouldUseSimpleCombinedCaptainCoverageBranch(branches, combinedBranch)
    ? [combinedBranch]
    : branches;
}

export function resolveCaptainCoverageBranchOptions(
  captain: CharacterDetailRecord,
): CaptainCoverageBranchOption[] {
  const branches = resolveDualBaseCaptainAbilityVariants(captain.detail.captainAbilityVariants);

  return branches.map((branch, index) => {
    const mode = index === 0 ? 'character1' : 'character2';

    return {
      ...branch,
      mode,
      displayName: resolveCaptainCoverageBranchDisplayName(captain, mode, branch.label),
    };
  });
}

/** A VS unit has only its two side abilities; a dual unit also has a combined one. */
export function hasOnlyVsCaptainAbilitySides(character: CharacterDetailRecord): boolean {
  const variants = character.detail.captainAbilityVariants;

  return (
    resolveDualBaseCaptainAbilityVariants(variants).length === 2 &&
    resolveDualCombinedCaptainAbilityVariant(variants) === null
  );
}

/**
 * 1amndjnu100. A dual unit with a combined ability is never VS, even when its text mentions the
 * VS Gauge (4507, 4550, 4551, 4576, 4577, 4597, 4631), so the builders offer it "Both".
 */
export function isVsCaptainCoverageBranchCaptain(captain: CharacterDetailRecord): boolean {
  return (
    !resolveDualCombinedCaptainAbilityVariant(captain.detail.captainAbilityVariants) &&
    prefersCaptainCoverageSideByDefault(captain)
  );
}

/**
 * 1amndjnu100. The builders still start these Captains on their best side, as before: their
 * "Both" takes the weaker side, not the combined ability.
 */
export function prefersCaptainCoverageSideByDefault(captain: CharacterDetailRecord): boolean {
  const branches = resolveRequiredCaptainCoverageBranchTexts(captain);

  return shouldUseAlternativeCaptainCoverageBranches(captain, branches);
}

export function resolveCaptainCoverageBranchDisplay(
  captain: CharacterDetailRecord,
  mode: AutoBuildCaptainBranchMode,
): { label: string; displayName: string } {
  if (mode === 'both') {
    return {
      label: 'Both Captain Ability branches',
      displayName: 'Both',
    };
  }

  const branch = resolveCaptainCoverageBranchOptions(captain).find(
    (option) => option.mode === mode,
  );

  return {
    label: branch?.label ?? resolveCaptainCoverageBranchFallbackLabel(mode),
    displayName:
      branch?.displayName ?? resolveCaptainCoverageBranchDisplayName(captain, mode, branch?.label),
  };
}

export function hasSelfOnlyCaptainCoverageText(
  captain: CharacterDetailRecord,
  options: Pick<CaptainCoverageOptions, 'branchMode'> = {},
): boolean {
  const branches = resolveRequiredCaptainCoverageBranchTexts(captain);
  const forcedBranch = resolveCaptainCoverageBranchForMode(branches, options.branchMode);
  const targetBranches = forcedBranch ? [forcedBranch] : branches;

  return targetBranches.some((branch) =>
    splitCaptainEffectClauses(branch.text).some((clause) => {
      const normalizedClause = normalizeCoverageClause(clause);

      return (
        /\bboosts?\b/i.test(normalizedClause) &&
        /\b(?:atk|hp)\b/i.test(normalizedClause) &&
        CAPTAIN_MULTIPLIER_PATTERN.test(normalizedClause) &&
        isSelfOnlyCaptainBoostMatch(normalizedClause)
      );
    }),
  );
}

function resolveDualBaseCaptainAbilityVariants(
  variants: readonly CharacterCaptainAbilityVariant[],
): CaptainCoverageBranchText[] {
  const character1 = variants.find((variant) => isDualBaseCaptainAbilityVariant(variant, 1));
  const character2 = variants.find((variant) => isDualBaseCaptainAbilityVariant(variant, 2));

  if (!character1 || !character2) {
    return [];
  }

  const branches = [character1, character2]
    .map((variant) => ({
      key: variant.key,
      label: variant.label,
      text: readNormalCaptainAbilityText(variant.text),
    }))
    .filter((variant) => variant.text.length > 0);

  return branches.length === 2 ? branches : [];
}

function resolveDualCombinedCaptainAbilityVariant(
  variants: readonly CharacterCaptainAbilityVariant[],
): CaptainCoverageBranchText | null {
  const combinedVariant = variants.find(isDualCombinedCaptainAbilityVariant);
  const text = readNormalCaptainAbilityText(combinedVariant?.text);

  return combinedVariant && text
    ? {
        key: combinedVariant.key,
        label: combinedVariant.label,
        text,
      }
    : null;
}

/** 1amndjnucfk. A Captain text without its "Boosted Ability:" part, as plain text. */
function readNormalCaptainAbilityText(text: string | null | undefined): string {
  return normalizeHtmlToText(splitBoostedCaptainAbility(text).normal);
}

function shouldUseSimpleCombinedCaptainCoverageBranch(
  branches: readonly CaptainCoverageBranchText[],
  combinedBranch: CaptainCoverageBranchText | null,
): combinedBranch is CaptainCoverageBranchText {
  if (branches.length !== 2 || !combinedBranch) {
    return false;
  }

  const combinedScope = resolveCaptainBoostScope(combinedBranch.text, 'simpleBoostScope');

  return (
    !combinedScope.allCharacters &&
    (combinedScope.allowedTypes.length > 0 ||
      combinedScope.allowedClasses.length > 0 ||
      combinedScope.allowedCharacterTags.length > 0 ||
      combinedScope.dominantType)
  );
}

function resolveCaptainCoverageBranchForMode(
  branches: readonly CaptainCoverageBranchText[],
  mode: AutoBuildCaptainBranchMode | null | undefined,
): CaptainCoverageBranchText | null {
  if (!mode || mode === 'both' || branches.length !== 2) {
    return null;
  }

  return branches[mode === 'character1' ? 0 : 1] ?? null;
}

function resolveCaptainCoverageTargetForBranch(
  captain: CharacterDetailRecord,
  target: CharacterListItem,
  branches: readonly CaptainCoverageBranchText[],
  branch: CaptainCoverageBranchText,
): CharacterListItem {
  if (branches.length !== 2 || captain.id !== target.id) {
    return target;
  }

  const branchScope = resolveCaptainBoostScope(branch.text, 'fullAbilityCoverage');
  const branchTypes = branchScope.allowedTypes.length
    ? branchScope.allowedTypes.join(',')
    : target.type;
  const branchClasses = branchScope.allowedClasses.length
    ? [...branchScope.allowedClasses]
    : [...target.classes];
  const branchTarget = {
    ...target,
    type: branchTypes,
    classes: branchClasses,
    primaryClass: branchClasses[0] ?? target.primaryClass,
    secondaryClass: branchClasses[1] ?? null,
    // 869f63gv6. This target IS the branch; its forms would add classes the branch does not have.
    forms: [],
  } as CharacterListItem & { detail?: { characterTags?: string[] } };

  if (branchScope.allowedCharacterTags.length > 0) {
    const existingDetail = (target as CharacterListItem & { detail?: { characterTags?: string[] } })
      .detail;

    branchTarget.detail = {
      ...existingDetail,
      characterTags: mergeUniqueValues(
        existingDetail?.characterTags ?? [],
        branchScope.allowedCharacterTags,
      ),
    };
  }

  return branchTarget;
}

function isDualBaseCaptainAbilityVariant(
  variant: CharacterCaptainAbilityVariant,
  characterNumber: 1 | 2,
): boolean {
  const key = normalizeVariantIdentity(variant.key);
  const label = normalizeVariantIdentity(variant.label);
  const characterToken = `character${characterNumber}`;

  return key === characterToken || label.includes(characterToken);
}

function isDualCombinedCaptainAbilityVariant(variant: CharacterCaptainAbilityVariant): boolean {
  const key = normalizeVariantIdentity(variant.key);
  const label = normalizeVariantIdentity(variant.label);

  return key === 'combined' || key === 'llbcombined' || label.includes('combined');
}

function normalizeVariantIdentity(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function resolveCaptainCoverageBranchDisplayName(
  captain: CharacterDetailRecord,
  mode: CaptainCoverageSingleBranchMode,
  fallbackLabel: string | undefined,
): string {
  const sideNames = resolveCaptainCoverageSideNames(captain);
  const sideName = sideNames[mode === 'character1' ? 0 : 1];

  if (sideName) {
    return sideName;
  }

  return (
    normalizeCaptainCoverageBranchLabel(fallbackLabel) ??
    resolveCaptainCoverageBranchFallbackLabel(mode)
  );
}

function resolveCaptainCoverageSideNames(captain: CharacterDetailRecord): string[] {
  const baseName = captain.name
    .split(/\s+-\s+/)[0]
    ?.trim()
    .replace(/\s+/g, ' ');

  if (!baseName) {
    return [];
  }

  const vsNames = baseName
    .split(/\s+VS\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (vsNames.length === 2) {
    return vsNames;
  }

  const pairedNames = baseName
    .split(/\s+(?:&|\+|\/)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return pairedNames.length === 2 ? pairedNames : [];
}

function normalizeCaptainCoverageBranchLabel(label: string | undefined): string | null {
  if (!label) {
    return null;
  }

  if (/\bcharacter\s*1\b/i.test(label)) {
    return 'Character 1';
  }

  if (/\bcharacter\s*2\b/i.test(label)) {
    return 'Character 2';
  }

  const normalizedLabel = label.trim().replace(/\s+/g, ' ');

  return normalizedLabel || null;
}

function resolveCaptainCoverageBranchFallbackLabel(mode: CaptainCoverageSingleBranchMode): string {
  return mode === 'character1' ? 'Character 1' : 'Character 2';
}

function mergeCaptainCoverageBranchResults(
  branchResults: readonly CaptainCoverageResult[],
): CaptainCoverageResult {
  const clauses = branchResults.flatMap((result) => result.clauses);
  const targetableClauses = clauses.filter((clause) => clause.status !== 'neutral');

  return {
    boosts: mergeCaptainCoverageBranchBoosts(branchResults),
    captainText: branchResults.map((result) => result.captainText).join('. '),
    chips: dedupeCoverageChips(targetableClauses.flatMap((clause) => clause.chips)),
    clauses,
    coveredClauses: branchResults.flatMap((result) => result.coveredClauses),
    matches: branchResults.every((result) => result.matches),
    neutralNotes: branchResults.flatMap((result) => result.neutralNotes),
    targetableClauseCount: targetableClauses.length,
    uncoveredClauses: branchResults.flatMap((result) => result.uncoveredClauses),
  };
}

function mergeCaptainCoverageAlternativeBranchResults(
  branchResults: readonly CaptainCoverageResult[],
): CaptainCoverageResult {
  const matchingBranchResults = branchResults.filter((result) => result.matches);
  const selectedBranchResults = matchingBranchResults.length
    ? matchingBranchResults
    : branchResults;
  const clauses = selectedBranchResults.flatMap((result) => result.clauses);
  const targetableClauses = clauses.filter((clause) => clause.status !== 'neutral');

  return {
    boosts: matchingBranchResults.length
      ? mergeCaptainCoverageAlternativeBranchBoosts(matchingBranchResults)
      : { hp: 0, atk: 0 },
    captainText: branchResults.map((result) => result.captainText).join('. '),
    chips: dedupeCoverageChips(targetableClauses.flatMap((clause) => clause.chips)),
    clauses,
    coveredClauses: selectedBranchResults.flatMap((result) => result.coveredClauses),
    matches: matchingBranchResults.length > 0,
    neutralNotes: selectedBranchResults.flatMap((result) => result.neutralNotes),
    targetableClauseCount: targetableClauses.length,
    uncoveredClauses: matchingBranchResults.length
      ? []
      : selectedBranchResults.flatMap((result) => result.uncoveredClauses),
  };
}

/**
 * 1amndjnu1ae. Whether a dual Captain's "Both sides" counts a member that either side boosts, so
 * the result card can say so. It does only in the simple mode (full Captain ability coverage off;
 * the page starts with it on) when every boost clause of both sides is ATK-only (5f6befb9,
 * 2026-05-23): one side is enough, and the boost is the higher side. Otherwise both sides must
 * boost the member, and the boost is the lower side (d3b579e0).
 * The same test `resolveCaptainCoverage` runs: a clause is neutral or not by its own wording, never
 * by the target, so the Captain itself stands in as the target. A spec checks the two agree.
 */
export function captainBothSidesCountsEitherSide(
  captain: CharacterDetailRecord,
  coverageMode: AutoBuildCaptainAbilityCoverageMode,
): boolean {
  if (coverageMode !== 'simpleBoostScope') {
    return false;
  }

  const options: CaptainCoverageOptions = { coverageMode, branchMode: 'both' };
  const branches = resolveCaptainCoverageBranchTextsForOptions(captain, options);

  return shouldUseSimpleAlternativeCaptainCoverageBranches(
    branches.map((branch) => resolveCaptainCoverageForText(branch.text, captain, options)),
  );
}

function shouldUseSimpleAlternativeCaptainCoverageBranches(
  branchResults: readonly CaptainCoverageResult[],
): boolean {
  if (branchResults.length < 2) {
    return false;
  }

  const targetableClauses = branchResults.flatMap((result) =>
    result.clauses.filter((clause) => clause.status !== 'neutral'),
  );

  return (
    targetableClauses.length > 0 &&
    targetableClauses.every((clause) => {
      const stats = extractBoostStats(clause.text);
      return stats.length > 0 && stats.every((stat) => stat === 'atk');
    })
  );
}

function shouldUseAlternativeCaptainCoverageBranches(
  captain: CharacterDetailRecord,
  branches: readonly CaptainCoverageBranchText[],
): boolean {
  if (branches.length < 2) {
    return false;
  }

  const identityText = [captain.name, captain.searchText, ...branches.map((branch) => branch.text)]
    .filter(Boolean)
    .join(' ');

  return /\bvs\b/i.test(identityText) || /\bVS Gauge\b/i.test(identityText);
}

function mergeCaptainCoverageBranchBoosts(
  branchResults: readonly CaptainCoverageResult[],
): CaptainCoverageBoosts {
  return {
    hp: resolveLowestPositiveBranchBoost(branchResults.map((result) => result.boosts.hp)),
    atk: resolveLowestPositiveBranchBoost(branchResults.map((result) => result.boosts.atk)),
  };
}

function mergeCaptainCoverageAlternativeBranchBoosts(
  branchResults: readonly CaptainCoverageResult[],
): CaptainCoverageBoosts {
  return {
    hp: Math.max(0, ...branchResults.map((result) => result.boosts.hp)),
    atk: Math.max(0, ...branchResults.map((result) => result.boosts.atk)),
  };
}

function resolveLowestPositiveBranchBoost(values: readonly number[]): number {
  return values.length > 0 && values.every((value) => value > 0) ? Math.min(...values) : 0;
}

/**
 * Folds the Captain's and the Friend Captain's own stat multipliers into the
 * single number a result card prints.
 *
 * In One Piece Treasure Cruise the two leader abilities MULTIPLY: two 2x
 * Captains give 4x, two 2.5x Captains give 6.25x, and two 1.5x Captains give
 * 2.25x - not 3. Verified against the OPTC wiki's battle-mechanics formula
 * (`Base ATK x Captain Ability x Chain x Special x Type x Orb - DEF`, every
 * factor multiplicative) and against the community damage calculators, which
 * state a 3.0x + 2.5x tandem as 7.5x. HP works the same way: 1000 base HP under
 * two 1.5x Captains is 1000 x 1.5 x 1.5 = 2250.
 *
 * Owner-confirmed on 2026-09-06 (ClickUp 869exeh57) after the research was put
 * to them. The formula lives here, alone, so reversing that call is one line.
 *
 * A `0` means "this leader does not boost this character at all" rather than
 * "boosts it to zero", so it folds in as the multiplicative identity `1`. When
 * NO leader boosts the stat the result stays `0`, which is what makes
 * `formatBoost` keep printing a dash.
 */
export function combineLeaderCaptainCoverageBoosts(
  leaderBoosts: readonly CaptainCoverageBoosts[],
): CaptainCoverageBoosts {
  return {
    hp: combineLeaderBoostStat(leaderBoosts.map((boosts) => boosts.hp)),
    atk: combineLeaderBoostStat(leaderBoosts.map((boosts) => boosts.atk)),
  };
}

function combineLeaderBoostStat(values: readonly number[]): number {
  const boostingValues = values.filter((value) => value > 0);

  return boostingValues.length
    ? boostingValues.reduce((product, value) => product * value, 1)
    : 0;
}

function resolveCaptainCoverageBoosts(
  target: CharacterListItem,
  captainText: string,
  options: CaptainCoverageOptions = {},
): CaptainCoverageBoosts {
  return resolveCaptainBoostScope(captainText, 'simpleBoostScope', options.scopeCache).clauses.reduce(
    (boosts, clause) => {
      const coverage = resolveCaptainCoverageClause(target, clause, options);

      if (coverage.status !== 'covered') {
        return boosts;
      }

      return {
        hp: Math.max(boosts.hp, extractCaptainBoost(clause, 'hp')),
        atk: Math.max(boosts.atk, extractCaptainBoost(clause, 'atk')),
      };
    },
    { hp: 0, atk: 0 },
  );
}

function resolveTargetCaptainTagKeys(
  target: CharacterListItem,
  options: CaptainCoverageOptions,
): string[] {
  const maybeDetailedTarget = target as CharacterListItem & Partial<CharacterDetailRecord>;
  const tags = options.targetCharacterTags ?? maybeDetailedTarget.detail?.characterTags ?? [];

  return [...new Set(tags.map((tag) => normalizeCaptainTagKey(tag)).filter(Boolean))];
}

function resolveCaptainCoverageClause(
  target: CharacterListItem,
  clause: string,
  options: CaptainCoverageOptions,
): CaptainCoverageClauseResult {
  const normalizedClause = normalizeCoverageClause(clause);
  const chips: CaptainCoverageChip[] = [];

  const isFallbackOther = FALLBACK_OTHER_SCOPE_PATTERN.test(normalizedClause);
  const isUniversal =
    boostClauseHasUniversalScope(normalizedClause) ||
    (options.coverageMode === 'simpleBoostScope' && isFallbackOther);
  const isDominantType = boostClauseHasDominantTypeScope(normalizedClause);
  const matchingTypes = resolveMatchingTypeScopes(normalizedClause, target);
  const matchingClasses = resolveMatchingClassScopes(normalizedClause, target);
  /*
   * 869f63gv6. A dual or VS unit's classes after a swap are its form's classes, so a class scope
   * covers it when its own classes or one form's classes match - and a class only a form holds is
   * named with the form, so the page can say "after swap" instead of claiming the unit as it is.
   */
  const ownMatchingClasses = new Set(
    resolveMatchingClassScopes(normalizedClause, target, { withForms: false }).map(
      (characterClass) => characterClass.toLowerCase(),
    ),
  );
  const matchingTags = resolveMatchingCharacterTagScopes(normalizedClause, target, options);
  const hasTypeScope = extractAllowedTypesFromBoostClause(normalizedClause).length > 0;
  const hasClassScope = extractAllowedClassesFromBoostClause(normalizedClause).length > 0;
  const hasCharacterTagScope =
    extractAllowedCharacterTagsFromCoverageClause(normalizedClause).length > 0;

  matchingTypes.forEach((type) =>
    chips.push({
      kind: 'type',
      label: type,
    }),
  );
  matchingClasses.forEach((characterClass) =>
    chips.push({
      kind: 'class',
      label: characterClass,
      ...(ownMatchingClasses.has(characterClass.toLowerCase())
        ? {}
        : { forms: resolveFormsHoldingClass(target, characterClass) }),
    }),
  );
  matchingTags.forEach((tag) =>
    chips.push({
      kind: 'tag',
      label: tag,
    }),
  );

  /*
   * 869f63gqz. Cost and rarity, read by the same grammar the build reads them with. Accepting the
   * clause was never enough on its own: with no range here a cost-only clause had no scope, went
   * `neutral`, and #458 Sengoku's "Cost 20 or less" Captain listed 2,009 cards as 0 boosted.
   */
  const { costRange, rarityRange } = readCaptainClauseRanges(normalizedClause);
  const hasRangeScope = costRange !== undefined || rarityRange !== undefined;
  const hasCategoryScope = isDominantType || hasTypeScope || hasClassScope || hasCharacterTagScope;
  const hasTargetScope = isUniversal || hasCategoryScope || hasRangeScope;

  if (!hasTargetScope) {
    return {
      text: normalizedClause,
      status: 'neutral',
      chips,
    };
  }

  const typeMatches = hasTypeScope ? matchingTypes.length > 0 : false;
  const classMatches = hasClassScope ? matchingClasses.length > 0 : false;
  const tagMatches = hasCharacterTagScope ? matchingTags.length > 0 : false;
  // A range narrows the characters a clause names and is never an alternative to them - the
  // tier filter's rule (`matchesTierCharacterConditionsInner`). A range-only clause is the range.
  const meetsRanges =
    captainValueInRange(target.cost, costRange) && captainValueInRange(target.stars, rarityRange);
  const coveredWithoutClasses =
    isUniversal ||
    (isDominantType && resolveCharacterTypeTokens(target.type).length > 0) ||
    typeMatches ||
    tagMatches ||
    (hasRangeScope && !hasCategoryScope);
  const covered = meetsRanges && (coveredWithoutClasses || classMatches);
  // 869f63gv6. Only a clause that covers the unit BECAUSE of a form keeps the form on its chips.
  const coveredOnlyThroughForms =
    covered && !coveredWithoutClasses && ownMatchingClasses.size === 0;

  return {
    text: normalizedClause,
    status: covered ? 'covered' : 'uncovered',
    chips: dedupeCoverageChips(
      coveredOnlyThroughForms
        ? chips
        : chips.map(({ forms: _forms, ...chip }) => chip),
    ),
  };
}

function extractDefaultCaptainBoostText(captainText: string): string {
  const branches = extractCaptainBranches(captainText);

  if (!branches.length) {
    return captainText;
  }

  const defaultBranches = branches
    .filter((branch) => DEFAULT_CAPTAIN_BRANCH_LABELS.has(branch.label))
    .map((branch) => branch.text)
    .filter(Boolean);

  return defaultBranches.length ? defaultBranches.join('. ') : (branches[0]?.text ?? captainText);
}

function extractCaptainBranches(text: string): Array<{ label: string; text: string }> {
  const matches = [...text.matchAll(CAPTAIN_BRANCH_PATTERN)];

  return matches
    .map((match, index) => {
      const nextMatch = matches[index + 1] ?? null;
      const start = (match.index ?? 0) + match[0].length;
      const end = nextMatch?.index ?? text.length;

      return {
        label: String(match[1] ?? '').toLowerCase(),
        text: text.slice(start, end).trim(),
      };
    })
    .filter((branch) => branch.text.length > 0);
}

function extractDefaultCaptainBoostClauses(text: string): string[] {
  return extractCaptainBoostScopeClauses(text, false);
}

function resolveSimpleCaptainBoostScopeClauses(
  normalizedCaptainText: string,
  defaultBoostClauses: string[],
): string[] {
  const defaultAtkClauses = defaultBoostClauses.filter((clause) => /\batk\b/i.test(clause));
  const defaultHpClauses = defaultBoostClauses.filter((clause) => /\bhp\b/i.test(clause));
  const dominantTypeClauses = extractDominantTypeCaptainBoostClauses(normalizedCaptainText);
  const fallbackOtherClauses = extractFallbackOtherCaptainBoostClauses(normalizedCaptainText);

  if (
    defaultAtkClauses.length === 0 &&
    defaultHpClauses.length > 0 &&
    dominantTypeClauses.length > 0
  ) {
    return mergeUniqueValues(
      mergeUniqueValues(dominantTypeClauses, defaultHpClauses),
      fallbackOtherClauses,
    );
  }

  return mergeUniqueValues(defaultBoostClauses, fallbackOtherClauses);
}

function extractCaptainBoostScopeClauses(text: string, includeConditional: boolean): string[] {
  const boostClauses = splitCaptainEffectClauses(text.replace(BRANCH_LABEL_PATTERN, '. '))
    .flatMap((clause) => normalizeCaptainBoostScopeClauseCandidates(clause, includeConditional))
    .filter(
      (clause) =>
        (includeConditional || !isConditionGatedCaptainBoostClause(clause)) &&
        isCaptainBoostScopeClause(clause),
    )
    .map(stripInlineConditionSuffix);

  if (!includeConditional) {
    return boostClauses;
  }

  return [...boostClauses, ...extractCaptainStartOfFightCooldownTagClauses(text)];
}

function normalizeCaptainBoostScopeClauseCandidates(
  clause: string,
  includeConditional: boolean,
): string[] {
  const normalizedClause = normalizeCoverageClause(clause);
  const candidates =
    includeConditional && isConditionalCaptainBoostClause(normalizedClause)
      ? extractEffectClausesFromConditionalSentence(normalizedClause)
      : expandTrailingCaptainBoostAlternatives(normalizedClause);

  return candidates
    .map(stripInlineConditionalBoostRiders)
    .map(stripSelfActivationRider)
    .map(stripBoostInsteadSuffix);
}

function extractDominantTypeCaptainBoostClauses(text: string): string[] {
  return splitCaptainEffectClauses(text.replace(BRANCH_LABEL_PATTERN, '. '))
    .map(stripInlineConditionalBoostRiders)
    .map(stripSelfActivationRider)
    .map(stripBoostInsteadSuffix)
    .filter(
      (clause) =>
        isConditionalCaptainBoostClause(clause) &&
        hasDominantTypeCoverageText(clause) &&
        isCaptainBoostScopeClause(clause),
    );
}

function extractFallbackOtherCaptainBoostClauses(text: string): string[] {
  return splitCaptainSentences(text.replace(BRANCH_LABEL_PATTERN, '. '))
    .flatMap((sentence) => sentence.split(CAPTAIN_COVERAGE_CLAUSE_SEPARATOR))
    .map(stripInlineConditionalBoostRiders)
    .map(stripSelfActivationRider)
    .map(stripBoostInsteadSuffix)
    .filter(isFallbackOtherCaptainBoostScopeClause);
}

function isCaptainBoostScopeClause(clause: string): boolean {
  const normalizedClause = normalizeCoverageClause(clause);

  return (
    /\bboosts?\b/i.test(normalizedClause) &&
    /\b(?:atk|hp)\b/i.test(normalizedClause) &&
    (CAPTAIN_MULTIPLIER_PATTERN.test(normalizedClause) ||
      CAPTAIN_BASE_STAT_BOOST_PATTERN.test(normalizedClause)) &&
    !SELF_SCOPE_PATTERN.test(normalizedClause) &&
    !FALLBACK_OTHER_SCOPE_PATTERN.test(normalizedClause) &&
    (boostClauseHasUniversalScope(normalizedClause) ||
      hasCaptainCostOrRarityScope(normalizedClause) ||
      boostClauseHasDominantTypeScope(normalizedClause) ||
      extractAllowedTypesFromBoostClause(normalizedClause).length > 0 ||
      extractAllowedClassesFromBoostClause(normalizedClause).length > 0 ||
      extractAllowedCharacterTagsFromBoostClause(normalizedClause).length > 0)
  );
}

function isFallbackOtherCaptainBoostScopeClause(clause: string): boolean {
  const normalizedClause = normalizeCoverageClause(clause);

  return (
    /\bboosts?\b/i.test(normalizedClause) &&
    /\b(?:atk|hp)\b/i.test(normalizedClause) &&
    (CAPTAIN_MULTIPLIER_PATTERN.test(normalizedClause) ||
      CAPTAIN_BASE_STAT_BOOST_PATTERN.test(normalizedClause)) &&
    !SELF_SCOPE_PATTERN.test(normalizedClause) &&
    FALLBACK_OTHER_SCOPE_PATTERN.test(normalizedClause)
  );
}

function stripInlineConditionalBoostRiders(clause: string): string {
  return normalizeCoverageClause(clause.replace(INLINE_CONDITIONAL_BOOST_RIDER_PATTERN, ''));
}

function stripSelfActivationRider(clause: string): string {
  return normalizeCoverageClause(clause.replace(SELF_ACTIVATION_RIDER_PATTERN, ''));
}

function stripBoostInsteadSuffix(clause: string): string {
  return normalizeCoverageClause(clause.replace(BOOST_INSTEAD_SUFFIX_PATTERN, 'by $1'));
}

function stripInlineConditionSuffix(clause: string): string {
  const conditionText = extractInlineConditionText(clause);
  if (!conditionText || shouldPreserveInlineConditionInTierClause(conditionText)) {
    return normalizeCoverageClause(clause);
  }

  return normalizeCoverageClause(
    clause.replace(conditionText, ''),
  );
}

function extractCaptainStartOfFightCooldownTagClauses(text: string): string[] {
  return [
    ...new Set(
      splitCaptainSentences(text.replace(BRANCH_LABEL_PATTERN, '. '))
        .filter(
          (sentence) =>
            START_OF_FIGHT_EFFECT_PATTERN.test(sentence) && /\bSpecial Cooldown\b/i.test(sentence),
        )
        .flatMap((sentence) => sentence.split(CAPTAIN_COVERAGE_CLAUSE_SEPARATOR))
        .map(stripCooldownClausePrefix)
        .filter(isCaptainCooldownTagScopeClause),
    ),
  ];
}

function extractCaptainTeamTagConditionClauses(text: string): string[] {
  return [
    ...new Set(
      splitCaptainSentences(text.replace(BRANCH_LABEL_PATTERN, '. '))
        .map((sentence) => formatCaptainTeamTagConditionClause(sentence))
        .filter((clause): clause is string => clause !== null),
    ),
  ];
}

function formatCaptainTeamTagConditionClause(sentence: string): string | null {
  const labelMap = new Map<string, string>();

  parseCaptainTagConditionBranches(sentence).forEach((branch) =>
    branch.labels.forEach((label) => {
      const normalizedLabel = normalizeCaptainTagKey(label);

      if (!labelMap.has(normalizedLabel)) {
        labelMap.set(normalizedLabel, label);
      }
    }),
  );

  const labels = [...labelMap.values()];

  return labels.length
    ? `crew tag condition: ${labels.map((label) => `[${label}]`).join(' / ')} characters`
    : null;
}

function stripCooldownClausePrefix(clause: string): string {
  const cooldownStart = clause.search(/\breduces?\s+Special Cooldown\b/i);

  return normalizeCoverageClause(cooldownStart > 0 ? clause.slice(cooldownStart) : clause);
}

function isCaptainCooldownTagScopeClause(clause: string): boolean {
  const normalizedClause = normalizeCoverageClause(clause);

  return (
    /\breduces?\s+Special Cooldown\s+of\b/i.test(normalizedClause) &&
    /\bby\s+\d+\s+turns?\b/i.test(normalizedClause) &&
    extractAllowedCharacterTagsFromCoverageClause(normalizedClause).length > 0
  );
}

function splitCaptainEffectClauses(text: string): string[] {
  return splitCaptainSentences(text)
    .flatMap((clause) =>
      isConditionalCaptainBoostClause(clause)
        ? [clause]
        : resolveTheirStatRiders(
            clause
              .split(CAPTAIN_COVERAGE_CLAUSE_SEPARATOR)
              .flatMap(expandTrailingCaptainBoostAlternatives),
          ),
    )
    .map(normalizeCoverageClause)
    .filter(Boolean);
}

function splitCaptainSentences(text: string): string[] {
  const clauses: string[] = [];
  let current = '';

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const previousCharacter = text[index - 1] ?? '';
    const nextCharacter = text[index + 1] ?? '';
    const isDecimalPoint =
      character === '.' && /\d/.test(previousCharacter) && /\d/.test(nextCharacter);

    if ((character === '.' && !isDecimalPoint) || character === ';') {
      clauses.push(current);
      current = '';
      continue;
    }

    current += character;
  }

  clauses.push(current);

  return clauses;
}

function extractEffectClausesFromConditionalSentence(sentence: string): string[] {
  const effectStartPattern =
    /,\s*(?:for\s+\d+\s+turns?\s+)?(?:boosts?|reduces?|cuts?|makes?|changes?|increases?|decreases?|adds?|recovers?|heals?|sets?|guarantees?|allows?|launches?|deals?|restores?|inflicts?)\b/i;
  const commaLessBoostStartPattern = /\s+(?:for\s+\d+\s+turns?\s+)?boosts?\b/i;
  const effectStartMatch =
    sentence.match(effectStartPattern) ?? sentence.match(commaLessBoostStartPattern);
  if (effectStartMatch === null || effectStartMatch.index === undefined) {
    return [];
  }

  const effectText = sentence
    .slice(effectStartMatch.index)
    .replace(/^\s*,?\s*/i, '')
    .replace(/^\s*for\s+\d+\s+turns?\s+/i, '')
    .trim();

  return resolveTheirStatRiders(
    effectText
      .split(CAPTAIN_COVERAGE_CLAUSE_SEPARATOR)
      .flatMap(expandTrailingCaptainBoostAlternatives),
  )
    .map((clause) => clause.trim())
    .filter(Boolean);
}

function expandTrailingCaptainBoostAlternatives(clause: string): string[] {
  const alternatives = [...clause.matchAll(TRAILING_CAPTAIN_BOOST_ALTERNATIVE_PATTERN)];
  if (alternatives.length === 0) {
    return [clause];
  }

  const firstAlternative = alternatives[0];
  const firstAlternativeIndex = firstAlternative?.index;
  if (firstAlternativeIndex === undefined) {
    return [clause];
  }

  const primaryClause = clause.slice(0, firstAlternativeIndex).trim();
  const primaryMultiplier = resolvePrimaryMultiplierForTrailingAlternative(primaryClause);
  if (primaryMultiplier?.index === undefined) {
    return [clause];
  }

  const sharedBoostPrefix = primaryClause.slice(0, primaryMultiplier.index).trimEnd();
  if (!/\bboosts?\b/i.test(sharedBoostPrefix) || !/\b(?:atk|hp)\b/i.test(sharedBoostPrefix)) {
    return [clause];
  }

  const trailingSharedSuffix = extractTrailingSharedBoostSuffix(clause, alternatives);

  return [
    normalizeCoverageClause(`${primaryClause}${trailingSharedSuffix}`),
    ...alternatives.map((alternative) =>
      normalizeCoverageClause(
        `${sharedBoostPrefix} by ${alternative[1]}${alternative[2] ?? ''}${trailingSharedSuffix}`,
      ),
    ),
  ];
}

function resolvePrimaryMultiplierForTrailingAlternative(
  primaryClause: string,
): RegExpMatchArray | undefined {
  const primaryMultipliers = [...primaryClause.matchAll(CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN)];
  if (
    primaryMultipliers.length > 1 &&
    /\batk\b/i.test(primaryClause) &&
    /\bhp\b/i.test(primaryClause) &&
    /\bstart of the chain\b/i.test(primaryClause)
  ) {
    return primaryMultipliers[0];
  }

  return primaryMultipliers.at(-1);
}

function extractTrailingSharedBoostSuffix(
  clause: string,
  alternatives: readonly RegExpMatchArray[],
): string {
  const finalAlternative = alternatives.at(-1);
  if (finalAlternative?.index === undefined) {
    return '';
  }

  const finalAlternativeEnd = finalAlternative.index + finalAlternative[0].length;
  let suffix = clause.slice(finalAlternativeEnd).replace(/^\s*,\s*/, '').trim();
  if (suffix && !/^(?:and|but)\b/i.test(suffix) && /\b(?:atk|hp)\b/i.test(suffix)) {
    suffix = `and ${suffix}`;
  }
  return suffix ? ` ${suffix}` : '';
}

function isConditionalCaptainBoostClause(clause: string): boolean {
  return CONDITIONAL_CAPTAIN_BOOST_PREFIX_PATTERN.test(clause.trim());
}

function isConditionGatedCaptainBoostClause(clause: string): boolean {
  return isConditionalCaptainBoostClause(clause) || isInlineConditionGatedCaptainBoostClause(clause);
}

function isInlineConditionGatedCaptainBoostClause(clause: string): boolean {
  const normalizedClause = normalizeCoverageClause(clause);
  const conditionIndex = findInlineConditionIndex(normalizedClause);
  const multiplierIndex = normalizedClause.search(CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN);

  return conditionIndex > multiplierIndex && multiplierIndex >= 0;
}

function extractInlineConditionText(clause: string): string {
  const normalizedClause = normalizeCoverageClause(clause);
  const conditionIndex = findInlineConditionIndex(normalizedClause);
  if (conditionIndex === -1) {
    return '';
  }

  let conditionText = normalizedClause.slice(conditionIndex);
  const sharedStatRiderIndex = conditionText.search(
    /\s+(?:,?\s*)?(?:and\s+)?their\s+(?:ATK|HP|RCV)\s+by\b/i,
  );
  if (sharedStatRiderIndex > 0) {
    conditionText = conditionText.slice(0, sharedStatRiderIndex);
  }

  return normalizeCoverageClause(conditionText);
}

function findInlineConditionIndex(clause: string): number {
  const multiplierPattern = new RegExp(CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN);
  const multiplierMatch = multiplierPattern.exec(clause);
  if (multiplierMatch?.index === undefined) {
    return -1;
  }

  const conditionPattern = new RegExp(INLINE_CAPTAIN_BOOST_CONDITION_PATTERN, 'gi');
  let conditionMatch: RegExpExecArray | null;
  while ((conditionMatch = conditionPattern.exec(clause)) !== null) {
    if ((conditionMatch.index ?? -1) > multiplierMatch.index) {
      return conditionMatch.index;
    }
  }

  return -1;
}

function shouldPreserveInlineConditionInTierClause(conditionText: string): boolean {
  return /\b(?:if|when)\s+(?:they|the\s+characters?|characters?|units?|crewmates?)\s+(?:are|is)\s+(?:a\s+)?(?:Cost|Rarity)\b/i.test(
    conditionText,
  );
}

function extractCaptainBoost(clause: string, stat: 'atk' | 'hp'): number {
  const pattern = new RegExp(
    `\\b${stat}\\b[^.;]*?\\bby\\s+(?:a\\s+further\\s+|an?\\s+additional\\s+|another\\s+)?(\\d+(?:\\.\\d+)?)x`,
    'gi',
  );

  return [...clause.matchAll(pattern)].reduce((highest, match) => {
    if (
      isSelfOnlyCaptainBoostMatch(match[0]) ||
      SELF_ONLY_STAT_OWNER_LEAD_IN_PATTERN.test(clause.slice(0, match.index ?? 0))
    ) {
      return highest;
    }

    const value = Number(match[1]);
    return Number.isFinite(value) && value > highest ? value : highest;
  }, 0);
}

function isSelfOnlyCaptainBoostMatch(text: string): boolean {
  return SELF_SCOPE_PATTERN.test(text) && !boostClauseHasUniversalScope(text);
}

function normalizeCoverageClause(clause: string): string {
  return clause
    .replace(/\s+/g, ' ')
    .replace(/^[,.;:\s]+/, '')
    .replace(/[,.;:\s]+$/, '')
    .trim();
}

function resolveMatchingTypeScopes(
  clause: string,
  target: CharacterListItem,
): AutoTeamBuilderType[] {
  const targetTypes = resolveCharacterTypeTokens(target.type);
  const allowedTypes = extractAllowedTypesFromBoostClause(clause);

  if (!targetTypes.length || !targetTypes.every((type) => allowedTypes.includes(type))) {
    return [];
  }

  return AUTO_TEAM_BUILDER_TYPES.filter(
    (type) => targetTypes.includes(type) && allowedTypes.includes(type),
  );
}

function resolveCharacterTypeTokens(typeValue: string): AutoTeamBuilderType[] {
  return [...new Set(typeValue.split(',').map((entry) => entry.trim().toUpperCase()))].filter(
    (entry): entry is AutoTeamBuilderType =>
      AUTO_TEAM_BUILDER_TYPES.includes(entry as AutoTeamBuilderType),
  );
}

function extractAllowedTypesFromBoostClause(clause: string): AutoTeamBuilderType[] {
  const fragments = extractBoostTargetFragments(clause);

  return AUTO_TEAM_BUILDER_TYPES.filter((type) =>
    fragments.some((fragment) => textMatchesTypeScope(fragment, type)),
  );
}

function boostClauseHasDominantTypeScope(clause: string): boolean {
  return extractBoostTargetFragments(clause).some((fragment) =>
    DOMINANT_TYPE_SCOPE_PATTERN.test(fragment),
  );
}

function hasDominantTypeCoverageText(text: string): boolean {
  return DOMINANT_TYPE_SCOPE_PATTERN.test(text) && SAME_TYPE_CREW_CONDITION_PATTERN.test(text);
}

function textMatchesTypeScope(clause: string, type: AutoTeamBuilderType): boolean {
  return new RegExp(`(?:\\[${type}\\]|\\b${type}\\b)`, 'i').test(clause);
}

function resolveMatchingClassScopes(
  clause: string,
  target: CharacterListItem,
  { withForms = true }: { withForms?: boolean } = {},
): string[] {
  // 869f63gv6. The unit's own classes, and - since a clause's classes are OR'd - every form's.
  const targetClasses = [
    ...target.classes,
    ...(withForms ? (target.forms ?? []).flatMap((form) => form.classes) : []),
  ].map((characterClass) => characterClass.toLowerCase());

  return extractAllowedClassesFromBoostClause(clause).filter((characterClass) =>
    targetClasses.includes(characterClass.toLowerCase()),
  );
}

function resolveFormsHoldingClass(target: CharacterListItem, characterClass: string): string[] {
  const key = characterClass.toLowerCase();

  return (target.forms ?? [])
    .filter((form) => form.classes.some((formClass) => formClass.toLowerCase() === key))
    .map((form) => form.name);
}

/**
 * 869f63gv6. The "after swap" marker for a unit a Captain boosts only through its forms: the
 * classes, and the forms that hold them, of every clause that covers it that way. `null` when the
 * unit is covered as it is, or not at all.
 */
export function resolveCaptainCoverageFormOnlyClasses(
  coverage: Pick<CaptainCoverageResult, 'chips'> | null | undefined,
): { classes: string[]; forms: string[] } | null {
  const formChips = (coverage?.chips ?? []).filter(
    (chip) => chip.kind === 'class' && (chip.forms?.length ?? 0) > 0,
  );

  if (!formChips.length) {
    return null;
  }

  return {
    classes: [...new Set(formChips.map((chip) => chip.label))],
    forms: [...new Set(formChips.flatMap((chip) => chip.forms ?? []))],
  };
}

function extractAllowedClassesFromBoostClause(clause: string): string[] {
  const fragments = extractBoostTargetFragments(clause);

  return AUTO_TEAM_BUILDER_CLASSES.filter((characterClass) =>
    fragments.some((fragment) =>
      new RegExp(`\\b${escapeRegExp(characterClass)}\\b`, 'i').test(fragment),
    ),
  );
}

function resolveMatchingCharacterTagScopes(
  clause: string,
  target: CharacterListItem,
  options: CaptainCoverageOptions,
): string[] {
  const targetTagKeys = resolveTargetCaptainTagKeys(target, options);

  return extractAllowedCharacterTagsFromCoverageClause(clause).filter((tag) =>
    targetTagKeys.includes(normalizeCaptainTagKey(tag)),
  );
}

function extractAllowedCharacterTagsFromBoostClause(clause: string): string[] {
  return extractAllowedCharacterTagsFromFragments(extractBoostTargetFragments(clause));
}

function extractAllowedCharacterTagsFromCoverageClause(clause: string): string[] {
  return extractAllowedCharacterTagsFromFragments(extractCoverageTargetFragments(clause));
}

function extractAllowedCharacterTagsFromFragments(fragments: readonly string[]): string[] {
  return [
    ...new Set(
      fragments
        .flatMap((fragment) =>
          [...fragment.matchAll(BRACKETED_LABEL_PATTERN)].map((match) =>
            String(match[1] ?? '').trim(),
          ),
        )
        .filter((label) => label.length > 0)
        .filter(
          (label) =>
            !AUTO_TEAM_BUILDER_TYPES.some(
              (type) => normalizeCaptainTagKey(type) === normalizeCaptainTagKey(label),
            ),
        )
        .filter(
          (label) =>
            !AUTO_TEAM_BUILDER_CLASSES.some(
              (characterClass) =>
                normalizeCaptainTagKey(characterClass) === normalizeCaptainTagKey(label),
            ),
        ),
    ),
  ];
}

function extractCoverageTargetFragments(clause: string): string[] {
  return [
    ...new Set([
      ...extractBoostTargetFragments(clause),
      ...extractSpecialCooldownTargetFragments(clause),
      ...extractTeamTagConditionTargetFragments(clause),
    ]),
  ];
}

function extractBoostTargetFragments(clause: string): string[] {
  return [
    ...new Set(
      BOOST_TARGET_FRAGMENT_PATTERNS.flatMap((pattern) =>
        [...clause.matchAll(pattern)].map((match) => normalizeCoverageClause(match[1] ?? '')),
      ).filter(Boolean),
    ),
  ];
}

function extractSpecialCooldownTargetFragments(clause: string): string[] {
  return [
    ...new Set(
      SPECIAL_COOLDOWN_TARGET_FRAGMENT_PATTERNS.flatMap((pattern) =>
        [...clause.matchAll(pattern)].map((match) => normalizeCoverageClause(match[1] ?? '')),
      ).filter(Boolean),
    ),
  ];
}

function extractTeamTagConditionTargetFragments(clause: string): string[] {
  return [
    ...new Set(
      TEAM_TAG_CONDITION_TARGET_FRAGMENT_PATTERNS.flatMap((pattern) =>
        [...clause.matchAll(pattern)].map((match) => normalizeCoverageClause(match[1] ?? '')),
      ).filter(Boolean),
    ),
  ];
}

function boostClauseHasUniversalScope(clause: string): boolean {
  if (FALLBACK_OTHER_SCOPE_PATTERN.test(clause)) {
    return false;
  }

  return extractBoostTargetFragments(clause).some(isUniversalScopeFragment);
}

function isUniversalScopeFragment(fragment: string): boolean {
  const normalizedFragment = normalizeCoverageClause(fragment)
    .replace(BRACKETED_LABEL_PATTERN, '')
    .trim()
    .toLowerCase();

  return ['all', 'all characters', 'all units', 'all crewmates', 'crew', 'the crew'].includes(
    normalizedFragment,
  );
}

function createEmptyCaptainBoostScope(): CaptainBoostScopeSummary {
  return {
    clauses: [],
    allCharacters: false,
    allowedClasses: [],
    allowedTypes: [],
    allowedCharacterTags: [],
    dominantType: false,
  };
}

function mergeUniqueValues<T extends string>(existing: T[], incoming: readonly T[]): T[] {
  return [...existing, ...incoming].filter(
    (value, index, values) =>
      values.findIndex((candidate) => candidate.toLowerCase() === value.toLowerCase()) === index,
  );
}

function mergeOrderedValues<T extends string>(
  orderedValues: readonly T[],
  existing: T[],
  incoming: readonly T[],
): T[] {
  const selected = new Set([...existing, ...incoming]);

  return orderedValues.filter((value) => selected.has(value));
}

function dedupeCoverageChips(chips: CaptainCoverageChip[]): CaptainCoverageChip[] {
  const byKey = new Map<string, CaptainCoverageChip>();

  for (const chip of chips) {
    const key = `${chip.kind}:${chip.label.toLowerCase()}`;
    const kept = byKey.get(key);

    if (!kept) {
      byKey.set(key, chip);
      continue;
    }

    // 869f63gv6. One clause covering the unit only through a form is enough to say so.
    if (chip.forms?.length) {
      byKey.set(key, { ...kept, forms: [...new Set([...(kept.forms ?? []), ...chip.forms])] });
    }
  }

  return [...byKey.values()];
}

function createEmptyCoverageResult(captainText: string): CaptainCoverageResult {
  return {
    boosts: { hp: 0, atk: 0 },
    captainText,
    chips: [],
    clauses: [],
    coveredClauses: [],
    matches: false,
    neutralNotes: [],
    targetableClauseCount: 0,
    uncoveredClauses: [],
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
