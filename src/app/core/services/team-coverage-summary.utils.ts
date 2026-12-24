import {
  type CaptainCoverageTierKind,
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
  type CharacterListItem,
} from '../models/optc.models';
import {
  AUTO_TEAM_BUILDER_TYPES,
  type AutoTeamBuilderType,
} from '../models/auto-team-builder.models';
import {
  getCaptainCoverageTiers,
  isBoostedAbilityCoverageTier,
  matchesCaptainCoverageTier,
  teamSatisfiesCaptainCoverageTeamConditions,
} from './captain-coverage-filter.utils';
import {
  buildCaptainCoverageTierView,
  type CaptainCoverageTierScopeToken,
} from './captain-coverage-tier-view.utils';

/** Whose tiers a list holds. `both`: the same character sits in the two leader seats. */
export type TeamCoverageLeaderSeat = 'captain' | 'friend' | 'both';

export interface TeamTierCoverageStatus {
  tier: number;
  kind: CaptainCoverageTierKind;
  scopeLabel: string;
  scopeLabelTokens: CaptainCoverageTierScopeToken[];
  conditionLines: string[];
  /** The same lines, in pieces, so a template can translate the structural parts. */
  conditionLineTokens: CaptainCoverageTierScopeToken[][];
  effectsSummary: string[];
  /** The complete team meets this tier's conditions, with the leader in the seat of its list. */
  covered: boolean;
  /**
   * The tier asks "this character is your Captain", so the Friend Captain never gives it
   * (1amndjnxp63; owner, 2026-12-24). The game writes "your Captain or Friend Captain" otherwise.
   */
  captainSeatOnly: boolean;
  /** A tier of the leader's "Boosted Ability:". */
  boosted: boolean;
  pendingFieldConditions: string[];
  pendingTriggerConditions: string[];
  pendingTeamConditions: string[];
}

interface TeamLeaderCoverage {
  seat: TeamCoverageLeaderSeat;
  name: string;
  tiers: TeamTierCoverageStatus[];
}

/**
 * 1amndjnudcd. One list per leader, never one list for the two (owner, 2026-12-24). A tier number is
 * a position inside one Captain Ability, so Tier 2 of the Captain and Tier 2 of the Friend Captain
 * are different conditions with different boosts. Joining them by number put the Captain's text
 * beside a mark that was about the Friend Captain's tier.
 */
export interface TeamCoverageSummary {
  isComplete: boolean;
  /** The leaders that have tiers, the Captain first. */
  leaders: TeamLeaderCoverage[];
}

export interface TeamCoverageInput {
  captain: CharacterDetailRecord | null | undefined;
  friendCaptain: CharacterDetailRecord | null | undefined;
  /** The six seats in order - Captain, Friend Captain, then the four subs - empty ones included. */
  members: ReadonlyArray<CharacterListItem | null | undefined>;
}

/**
 * 869f6td4c. A team needs no Friend Captain (owner, 2026-09-08), so Captain + four subs is a
 * complete team - the way the status line already reads it through `optionalSlotIndexes: [1]`.
 * This counted to six instead, and hid the whole panel for that team on Captain Coverage, Manual
 * Team Builder and Saved Teams, and read its tier coverage as 0 in Compare. (An Auto Team Builder
 * result always seats a Friend Captain.)
 */
const TEAM_SEAT_COUNT = 6;
const FRIEND_CAPTAIN_SEAT_INDEX = 1;

export function resolveTeamCoverageSummary(input: TeamCoverageInput): TeamCoverageSummary {
  const nonNullMembers = input.members.filter(
    (member): member is CharacterListItem => member !== null && member !== undefined,
  );
  const isComplete =
    input.members.length === TEAM_SEAT_COUNT &&
    input.members.every(
      (member, seatIndex) =>
        (member !== null && member !== undefined) || seatIndex === FRIEND_CAPTAIN_SEAT_INDEX,
    );

  const { captain, friendCaptain } = input;
  const leaders: Array<[TeamCoverageLeaderSeat, CharacterDetailRecord | null | undefined]> =
    captain && captain.id === friendCaptain?.id
      ? [['both', captain]]
      : [
          ['captain', captain],
          ['friend', friendCaptain],
        ];

  return {
    isComplete,
    leaders: leaders
      .map(([seat, leader]) => ({
        seat,
        name: leader?.name ?? '',
        tiers: resolveLeaderTierStatuses(leader, seat, nonNullMembers, isComplete),
      }))
      .filter((leader) => leader.tiers.length > 0),
  };
}

/**
 * Compare's "Leader tiers": what each leader seat covers, so the same character in both seats
 * counts twice, as its boost does, except for a tier only the Captain seat gives. The Boosted Ability
 * tiers stay out, because the Auto Team Builder reads the normal ability only (owner, 2026-12-07 and
 * 2026-12-24).
 */
export function countCoveredLeaderTiers(summary: TeamCoverageSummary): number {
  return summary.leaders
    .flatMap(({ seat, tiers }) =>
      tiers
        .filter((tier) => tier.covered && !tier.boosted)
        .map((tier) => (seat === 'both' && !tier.captainSeatOnly ? 2 : 1)),
    )
    .reduce<number>((total, seats) => total + seats, 0);
}

function resolveLeaderTierStatuses(
  leader: CharacterDetailRecord | null | undefined,
  seat: TeamCoverageLeaderSeat,
  members: readonly CharacterListItem[],
  isComplete: boolean,
): TeamTierCoverageStatus[] {
  const tiers = getCaptainCoverageTiers(leader);

  return tiers.map((tier) => {
    const view = buildCaptainCoverageTierView(tier);
    const captainSeatOnly = tier.teamConditions.some(
      (condition) => condition.kind === 'requires-captain',
    );

    return {
      tier: tier.tier,
      kind: view.kind,
      scopeLabel: view.scopeLabel,
      scopeLabelTokens: view.scopeLabelTokens,
      conditionLines: view.conditionLines,
      conditionLineTokens: view.conditionLineTokens,
      effectsSummary: view.effectClauses,
      covered:
        !(captainSeatOnly && seat === 'friend') &&
        teamCoversTier(tier, tiers, members, isComplete),
      captainSeatOnly,
      boosted: isBoostedAbilityCoverageTier(tier),
      pendingFieldConditions: tier.fieldConditions
        .map((condition) => condition.rawClause)
        .filter(Boolean),
      pendingTriggerConditions: tier.triggerConditions
        .map((condition) => condition.rawClause)
        .filter(Boolean),
      pendingTeamConditions: tier.teamConditions
        .map((condition) => condition.rawClause)
        .filter(Boolean),
    };
  });
}

function teamCoversTier(
  tier: CharacterCaptainAbilityCoverageTier,
  allTiersInEntry: readonly CharacterCaptainAbilityCoverageTier[],
  members: readonly CharacterListItem[],
  isComplete: boolean,
): boolean {
  if (!isComplete) {
    return false;
  }
  if (
    tier.characterConditions.dominantType &&
    !allMembersShareOneType(resolveDominantConditionTypes(tier), members)
  ) {
    return false;
  }
  if (!teamSatisfiesCaptainCoverageTeamConditions(tier.teamConditions, members)) {
    return false;
  }
  if (tierHasOnlyTeamTargeting(tier)) {
    return true;
  }
  const subsetTiers = allTiersInEntry.filter((entry) => !entry.characterConditions.fallbackOther);
  const everyMemberQualifies = members.every((member) =>
    matchesCaptainCoverageTier(tier, member, subsetTiers),
  );
  if (!everyMemberQualifies) {
    return false;
  }
  return true;
}

function tierHasOnlyTeamTargeting(tier: CharacterCaptainAbilityCoverageTier): boolean {
  const conditions = tier.characterConditions;
  const hasSubsetCondition =
    conditions.types.length > 0 ||
    conditions.classes.length > 0 ||
    conditions.characterTags.length > 0 ||
    conditions.costRange !== undefined ||
    conditions.rarityRange !== undefined ||
    conditions.dominantType === true;

  return (
    tier.teamConditions.length > 0 &&
    tier.scope === 'none' &&
    !conditions.universal &&
    !conditions.fallbackOther &&
    !conditions.selfOnly &&
    !hasSubsetCondition
  );
}

function allMembersShareOneType(
  allowedTypes: readonly AutoTeamBuilderType[],
  members: readonly CharacterListItem[],
): boolean {
  return allowedTypes.some((type) =>
    members.every((member) => resolveMemberTypes(member).includes(type)),
  );
}

function resolveDominantConditionTypes(
  tier: CharacterCaptainAbilityCoverageTier,
): AutoTeamBuilderType[] {
  const explicitTeamTypes = tier.teamConditions
    .filter((condition) => condition.sameType)
    .flatMap((condition) => condition.types ?? []);
  const explicitCharacterTypes = tier.characterConditions.types;

  return resolveConditionTypes([...explicitTeamTypes, ...explicitCharacterTypes]);
}

function resolveConditionTypes(types: readonly string[]): AutoTeamBuilderType[] {
  const normalizedTypes = types
    .map((type) => type.trim().toUpperCase())
    .filter((type): type is AutoTeamBuilderType =>
      AUTO_TEAM_BUILDER_TYPES.includes(type as AutoTeamBuilderType),
    );

  return normalizedTypes.length ? normalizedTypes : [...AUTO_TEAM_BUILDER_TYPES];
}

function resolveMemberTypes(member: CharacterListItem): AutoTeamBuilderType[] {
  return member.type
    .split(',')
    .map((entry) => entry.trim().toUpperCase())
    .filter((type): type is AutoTeamBuilderType =>
      AUTO_TEAM_BUILDER_TYPES.includes(type as AutoTeamBuilderType),
    );
}
