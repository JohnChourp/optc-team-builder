import {
  isEmptyCharacterFilterDraft,
  parseCharacterFilterDraft,
  type CharacterFilterDraft,
} from '../../core/services/character-filter-draft.utils';
import {
  Component,
  type ElementRef,
  type OnInit,
  ViewChild,
  computed,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { IonIcon, IonInput, IonSearchbar, IonToggle } from '@ionic/angular';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonMenuButton } from '@ionic/angular/ion-menu-button';
import { IonProgressBar } from '@ionic/angular/ion-progress-bar';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import {
  alertCircleOutline,
  checkmarkCircleOutline,
  funnelOutline,
  personAdd,
  ribbon,
  saveOutline,
  searchOutline,
} from 'ionicons/icons';

import {
  type AbilityFilterTagSetSelection,
  type AutoBuildAbilityCatalog,
  type AutoBuildAbilityCatalogItem,
  type AutoBuildAbilityRequirement,
  type AutoBuildAbilitySource,
  type NormalizedBuilderAbility,
} from '../../core/models/auto-team-builder-ability.models';
import {
  type CaptainCoverageBoosts,
  type CaptainCoverageResult,
  combineLeaderCaptainCoverageBoosts,
  createCaptainBoostScopeCache,
  hasOnlyVsCaptainAbilitySides,
  resolveCaptainCoverageFormOnlyClasses,
} from '../../core/services/captain-coverage.utils';
import { CaptainCoverageFilterRunnerService } from '../../core/services/captain-coverage-filter-runner.service';
import {
  buildCaptainCoverageResultPassDataset,
  type CaptainCoverageResultPassOutcome,
  type CaptainCoverageResultPassParams,
  type CaptainCoverageSortMode,
} from '../../core/services/captain-coverage-result-pass.utils';
import {
  buildCaptainCoverageTierView,
  type CaptainCoverageTierViewModel,
} from '../../core/services/captain-coverage-tier-view.utils';
import {
  createCaptainCoverageFilterState,
  type CaptainCoverageFilterState,
  type CaptainCoverageFilterTarget,
  getCaptainCoverageAvailableTierNumbers,
  getCaptainCoverageTiers,
  isBoostedAbilityCoverageTier,
  matchesCaptainCoverageRequiredTiers,
  resolveCaptainCoverageFilterResult,
  projectCaptainCoverageForm,
} from '../../core/services/captain-coverage-filter.utils';
import {
  resolveCaptainTeamConditionStatus,
  type CaptainTeamConditionStatus,
} from '../../core/services/captain-team-condition-status.utils';
import {
  type CharacterBox,
  type CharacterCaptainAbilityCoverageTier,
  type CharacterDetailRecord,
  type CharacterFacetSelection,
  type CharacterIdOrder,
  type CharacterListItem,
  type CharacterTagSetSelection,
  type DatasetManifest,
  type SavedTeam,
} from '../../core/models/optc.models';
import {
  countCharacterFacetMatches,
  createEmptyCharacterFacetSelection,
  type FormOnlyClassMatch,
  mergeFormOnlyClassMatches,
  resolveFormOnlyClassMatch,
} from '../../core/services/character-facet-filter.utils';
import { OptcRepositoryService } from '../../core/services/optc-repository.service';
import { UserStateService } from '../../core/services/user-state.service';
import { formattingLanguage } from '../../core/i18n/app-locale-format';
import { isSupportOnlyCharacter } from '../../core/grammar/support-only-character';
import { AppI18nService } from '../../core/services/app-i18n.service';
import { CharacterCatalogCacheService } from '../../core/services/character-catalog-cache.service';
import {
  resolveCharacterSameCharacterKeys,
  resolveOccupiedPartyConflictKeys,
  TEAM_FRIEND_CAPTAIN_SLOT_INDEX,
} from '../../core/services/character-party-conflict-keys.utils';
import {
  cloneAbilityFilterTagSetSelection,
  countTagSetRequirements,
  createEmptyAbilityFilterTagSetSelection,
  flattenTagSetsToRequirements,
  resolveTagSetSelectionMatchingCharacterIds,
} from '../../core/services/ability-filter-tag-set.utils';
import {
  buildCharacterTagMatchIndex,
  cloneCharacterTagSetSelection,
  countCharacterTagSetTags,
  countPopulatedCharacterTagSets,
  createEmptyCharacterTagSetSelection,
  expandCharacterTagsToSets,
  flattenCharacterTagSets,
} from '../../core/services/character-tag-set.utils';
import {
  getAbilityCatalogItemsByCategory,
  getCaptainAbilityCatalogItems,
  isCaptainAbilityRequirement,
} from '../../core/services/special-ability-filter.utils';
import {
  buildAbilityRequirementIdentity,
  matchesAbilityRequirement,
  matchesAnyAbilityRequirement,
} from '../../core/services/auto-team-builder-ability-match.utils';
import {
  type AbilityFilterRailCategory,
} from '../../shared/ability-filter-rail/ability-filter-rail.component';
import {
  AbilityTagSetPickerComponent,
  type AbilityTagSetPickerSection,
} from '../../shared/ability-tag-set-picker/ability-tag-set-picker.component';
import {
  CharacterTagSetPickerComponent,
  type CharacterTagMatchIndex,
} from '../../shared/character-tag-set-picker/character-tag-set-picker.component';
import { CharacterFacetFilterComponent } from '../../shared/character-facet-filter/character-facet-filter.component';
import { FormClassMarkerComponent } from '../../shared/character-facet-filter/form-class-marker.component';
import { CaptainTeamConditionStatusComponent } from '../../shared/captain-team-condition-status/captain-team-condition-status.component';
import { TeamCoverageSummaryComponent } from '../../shared/team-coverage-summary/team-coverage-summary.component';
import {
  CharacterFilterRowComponent,
  type CharacterFilterCostBound,
  type CharacterFilterCostRange,
  type CharacterFilterOption,
} from '../../shared/character-filter-row/character-filter-row.component';
import { CaptainCoverageStylePanelsComponent } from './captain-coverage-style-panels.component';

const MAX_CAPTAIN_LOOKUP_COUNT = 12000;
const CAPTAIN_COVERAGE_TEAM_SLOT_COUNT = 6;
/** Slots 0 and 1 are the two leader seats; the subs start here. */
const CAPTAIN_COVERAGE_FIRST_SUB_SLOT_INDEX = 2;
/** Borrowed from another crew, so it constrains nothing on this team. */
/** Where a leftover in-progress team is parked while the reader opens a character. */
const CAPTAIN_COVERAGE_TEAM_DRAFT_KEY = 'optc.captainCoverage.teamDraft';
const CAPTAIN_ABILITY_FILTER_CATEGORY: AbilityFilterRailCategory = 'captainAbility';
/**
 * How many result cards the page paints before the "show more" control.
 *
 * Measured on 2026-09-02 (local production build, headless Chromium): opening
 * the ability modal with all 4,613 cards rendered costs 2,675 ms on a 4x
 * CPU-throttled phone profile, against 249 ms with 61 cards and 275 ms with
 * none - the modal itself is a quarter of a second and the rest is this list
 * being re-evaluated under default change detection. The heading still reports
 * the true total; only the painted slice is capped. Matches the Characters page.
 */
const RESULT_PAGE_SIZE = 100;

/**
 * Whether two result sets hold the same characters in the same order.
 *
 * The paging position must survive anything that rebuilds a card WITHOUT
 * changing which characters matched - assigning a result to the team is the
 * one that bites, because `resultCards` reads the team slots for the per-card
 * leader and sub-slot state. Comparing the array reference would collapse the
 * list back to page one on every add-to-team, set-leader and clear-slot.
 */
function isSameResultSequence(left: readonly number[], right: readonly number[]): boolean {
  if (left === right) {
    return true;
  }

  if (left.length !== right.length) {
    return false;
  }

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return false;
    }
  }

  return true;
}

/** One seat in the crown alert: which leader slot, and why it might refuse. */
export interface CaptainCoverageLeaderSlotOption {
  index: 0 | 1;
  label: string;
  occupantName: string | null;
  isSameCharacter: boolean;
  disabled: boolean;
  disabledReason: string | null;
}

interface CaptainCoverageCardView {
  character: CharacterListItem;
  coverage: CaptainCoverageResult | null;
  /**
   * What the card prints: the Captain's and the Friend Captain's own stat
   * multipliers folded together. Kept beside `coverage` rather than written
   * back into `coverage.boosts`, because that field is a single-captain result
   * with contract fixtures asserting it.
   */
  leaderBoosts: CaptainCoverageBoosts | null;
  /** Winning forms, with null for the combined state. An empty list needs no form hint. */
  bonusForms: Array<string | null> | null;
  detailLink: string[];
  assignableSlotIndex: number | null;
  abilityMatchCount: number;
  selectedAbilityCount: number;
  matchedAbilityBadges: CaptainCoverageAbilityBadgeView[];
  /** Raw coverage verdict, or `null` while no Captain is selected. */
  captainBoosted: boolean | null;
  /** False for the characters that carry no Captain Ability at all. */
  canBeLeader: boolean;
  /**
   * Why `assignableSlotIndex` is null, so the disabled "Add to team" button can
   * say which of the three refusals it is instead of going quiet. Null when the
   * button is enabled.
   */
  subSlotBlockedReason: CaptainCoverageSubSlotBlockedReason | null;
  /**
   * 869f63gv6. The classes this card matches only after a swap into one of its forms - through
   * the class filter or a leader's class-scoped boost - and the forms that hold them. Null when
   * the unit matches as it is.
   */
  formClassMatch: FormOnlyClassMatch | null;
}

/**
 * The distinct reasons a character cannot take a sub slot. `supportOnly` (869f6td4p) is checked
 * first: no crew slot takes such a character, so a free slot or a budget would not help.
 */
type CaptainCoverageSubSlotBlockedReason = 'supportOnly' | 'conflict' | 'budget' | 'full';

/**
 * The filter changes that empty the result list and put a loader in its place,
 * one per sentence the loader can show. Each value is an i18n leaf under
 * `captain-coverage.results.pending`.
 */
type CaptainCoveragePendingReason = 'favorites' | 'abilityTags' | 'characterTags';

interface CaptainCoverageAbilityBadgeView {
  key: string;
  label: string;
}

/** Rail-typed picker section, so chip counts can key off the same category union. */
interface CaptainCoverageAbilityTagSetSection extends AbilityTagSetPickerSection {
  category: AbilityFilterRailCategory;
}

@Component({
  selector: 'app-captain-coverage-page',
  standalone: true,
  imports: [
    AbilityTagSetPickerComponent,
    CaptainTeamConditionStatusComponent,
    CaptainCoverageStylePanelsComponent,
    CharacterFacetFilterComponent,
    FormClassMarkerComponent,
    CharacterTagSetPickerComponent,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonMenuButton,
    IonProgressBar,
    IonSearchbar,
    IonSpinner,
    IonTitle,
    IonToggle,
    IonToolbar,
    RouterLink,
    CharacterFilterRowComponent,
    TeamCoverageSummaryComponent,
    TranslocoDirective,
    TranslocoPipe,
  ],
  templateUrl: './captain-coverage.page.html',
  styleUrl: './captain-coverage.page.scss',
})
export class CaptainCoveragePage implements OnInit {
  public readonly summary = signal<DatasetManifest | null>(null);
  public readonly abilityCatalog = signal<AutoBuildAbilityCatalog | null>(null);
  public readonly allCharacters = signal<CharacterListItem[]>([]);
  public readonly allCharacterDetailsById = signal<ReadonlyMap<number, CharacterDetailRecord>>(
    new Map(),
  );
  public readonly selectedCaptainDetail = signal<CharacterDetailRecord | null>(null);
  public readonly selectedTeamSlots =
    signal<Array<CharacterListItem | null>>(createEmptyTeamSlots());
  public readonly selectedFriendCaptainDetail = computed<CharacterDetailRecord | null>(() => {
    const friendCaptain = this.selectedTeamSlots()[1];

    return friendCaptain ? (this.allCharacterDetailsById().get(friendCaptain.id) ?? null) : null;
  });
  /**
   * The team as the coverage summary needs it. The slots are list items, which carry no
   * character tags, so every tag-scoped tier read as uncovered - Saturn plus four Five Elders
   * "missed" Saturn's Five Elders tier. A slot falls back to its list item until its detail is
   * loaded, so it never reads as empty.
   */
  public readonly teamCoverageMembers = computed<Array<CharacterListItem | null>>(() => {
    const characterDetailsById = this.allCharacterDetailsById();

    return this.selectedTeamSlots().map((slot) =>
      slot ? (characterDetailsById.get(slot.id) ?? slot) : null,
    );
  });
  public readonly teamName = signal('');
  public readonly currentTeamId = signal<string | null>(null);
  public readonly saveUiLocked = signal(false);
  public readonly saveFeedbackError = signal('');
  public readonly maxTotalCost = signal<number | null>(null);
  public readonly allCaptains = signal<CharacterDetailRecord[]>([]);
  public readonly loading = signal(true);
  public readonly searchTerm = signal('');
  /**
   * How far "show more" has paged, tied to the characters it paged through.
   * Any change to which characters match resets the page; a change to how an
   * already-matching card renders does not.
   */
  private readonly loadMoreState = signal<{
    sourceIds: readonly number[];
    count: number;
  } | null>(null);
  public readonly typeFacet = signal<CharacterFacetSelection>(createEmptyCharacterFacetSelection());
  public readonly classFacet = signal<CharacterFacetSelection>(
    createEmptyCharacterFacetSelection(),
  );
  public readonly coverageCostRange = signal<CharacterFilterCostRange>({
    min: null,
    max: null,
  });
  public readonly selectedSortMode = signal<CaptainCoverageSortMode>('catalog');
  public readonly selectedIdOrder = signal<CharacterIdOrder>('newest');
  public readonly requireSuperTandemPresence = signal(false);
  public readonly requireSuperTypesClassesPresence = signal(false);
  public readonly requiredTierNumbers = signal<number[]>([]);
  public readonly tierCoverageMaxRender = 5;
  public readonly favoritesOnly = signal(false);
  public readonly hideFavorites = signal(false);
  /**
   * Which filter the reader just changed, or null when the list is settled.
   *
   * Deliberately NOT `loading()`: that signal is bound to `[disabled]` on
   * eleven filter controls because during the initial load there is genuinely
   * no data to filter. Here the data is all present, and greying the whole
   * panel out for a moment is the "page is stuck" feeling this state exists to
   * remove.
   */
  public readonly resultsPendingReason = signal<CaptainCoveragePendingReason | null>(null);
  public readonly resultsPending = computed(() => this.resultsPendingReason() !== null);
  /**
   * A determinate 0..1, moved only at real milestones - never interpolated.
   * `0.35` means "the loader is on screen and the filter has been applied";
   * `1` means "the new result set exists". Indeterminate is not an option
   * here: Ionic 8 animates its indeterminate bar on inner elements that expose
   * no `::part()`, so it cannot be gated behind prefers-reduced-motion, which
   * is why `app.component.ts` hardcodes determinate too.
   */
  public readonly resultsPendingProgress = signal(0);
  public readonly availableCharacterTags = signal<string[]>([]);
  /**
   * Flat mirror of the tag-set selection, kept only as the legacy surface other
   * call sites read. The selection below is authoritative for filtering; this
   * is re-derived from it on every save so the two can never disagree.
   */
  public readonly selectedCharacterTags = signal<string[]>([]);
  public readonly characterTagSetPickerOpen = signal(false);
  public readonly characterTagSetSelection = signal<CharacterTagSetSelection>(
    createEmptyCharacterTagSetSelection(),
  );
  public readonly abilityTagSetPickerOpen = signal(false);
  public readonly tagSetSelection = signal<AbilityFilterTagSetSelection>(
    createEmptyAbilityFilterTagSetSelection(),
  );
  public readonly favoriteIds;
  public readonly characterBoxes;
  public readonly selectedCharacterBoxId = signal<string | null>(null);

  public readonly selectedCharacterBox = computed<CharacterBox | null>(() =>
    this.resolveCharacterBoxById(this.selectedCharacterBoxId()),
  );
  public readonly selectedCharacterBoxIds = computed(
    () => this.selectedCharacterBox()?.characterIds ?? [],
  );
  public readonly availableTypes = computed(() =>
    this.normalizeOptions(this.summary()?.availableTypes ?? []),
  );
  public readonly availableClasses = computed(() =>
    this.normalizeOptions(this.summary()?.availableClasses ?? []),
  );
  /**
   * How many catalog characters match THIS facet alone. The page already holds
   * the whole catalog (it slurps every character up front and filters client
   * side), so the count is free — and it is what lets the control tell a
   * satisfiable-but-empty `all` pair apart from an arity-impossible one.
   */
  public readonly typeFacetMatchCount = computed(() =>
    countCharacterFacetMatches('type', this.allCharacters(), this.typeFacet()),
  );
  public readonly classFacetMatchCount = computed(() =>
    countCharacterFacetMatches('class', this.allCharacters(), this.classFacet()),
  );
  public readonly hasSelectedCharacterTags = computed(
    () => countPopulatedCharacterTagSets(this.characterTagSetSelection()) > 0,
  );
  /**
   * The filters narrowing the list right now, by the names their controls carry (869exmktc). The
   * empty state used to blame "team slots, cost budget, search, favorites, and ability filters" -
   * the first two stopped filtering in f4a446c4 - and never named the box, type, class, tags,
   * Super Tandem, Super Types/Classes or the Tier chips, which do.
   */
  public readonly activeFilterLabels = computed<string[]>(() => {
    const labels: string[] = [];
    const searchTerm = this.searchTerm().trim();
    const costRange = this.coverageCostRange();

    if (searchTerm) {
      labels.push(this.t('empty.noResults.filters.search', { term: searchTerm }));
    }

    if (this.selectedCharacterBox()) {
      labels.push(this.t('filters.characterBox.label'));
    }

    if (this.typeFacet().values.length > 0) {
      labels.push(this.t('filters.type.label'));
    }

    if (this.classFacet().values.length > 0) {
      labels.push(this.t('filters.class.label'));
    }

    if (costRange.min !== null || costRange.max !== null) {
      labels.push(this.t('empty.noResults.filters.cost'));
    }

    if (this.favoritesOnly()) {
      labels.push(this.t('filters.favoritesOnly'));
    }

    if (this.hideFavorites()) {
      labels.push(this.t('filters.hideFavorites'));
    }

    if (this.hasSelectedCharacterTags()) {
      labels.push(this.t('filters.characterTags.label'));
    }

    if (this.tagSetMatchingCharacterIds() !== undefined) {
      labels.push(this.t('filters.abilityTagSets.label'));
    }

    if (this.requireSuperTandemPresence()) {
      labels.push(this.t('filters.superTandemPresence.toggle'));
    }

    if (this.requireSuperTypesClassesPresence()) {
      labels.push(this.t('filters.superTypesClassesPresence.toggle'));
    }

    if (this.captainCoverageFilterState().requiredTiers.length > 0) {
      labels.push(this.t('filters.tierCoverage.toggle'));
    }

    return labels;
  });
  public readonly emptyResultsCopy = computed(() => {
    const labels = this.activeFilterLabels();

    return labels.length > 0
      ? this.t('empty.noResults.copy', { filters: labels.join(', ') })
      : this.t('empty.noResults.noFilters');
  });
  public readonly characterTagFilterTriggerLabel = computed(() => {
    const selection = this.characterTagSetSelection();
    const groups = countPopulatedCharacterTagSets(selection);

    return groups
      ? this.t('filters.characterTags.trigger.active', {
          tags: countCharacterTagSetTags(selection),
          groups,
        })
      : this.t('filters.characterTags.trigger.empty');
  });
  public readonly characterTagFilterSupportText = computed(() => {
    if (countPopulatedCharacterTagSets(this.characterTagSetSelection()) < 2) {
      return this.t('filters.characterTags.support.empty');
    }

    return this.t(`filters.characterTags.support.${this.characterTagSetSelection().operator}`);
  });
  /**
   * `tag -> character ids carrying it`, so the picker can preview real match
   * counts instead of hiding every tally. Keys are lower-cased for lookup while
   * the catalog keeps the cased values the user actually sees.
   */
  public readonly characterTagMatchIndex = computed<CharacterTagMatchIndex>(() =>
    buildCharacterTagMatchIndex(this.allCharacterDetailsById().values()),
  );
  public readonly allowedCaptainIds = computed(() =>
    this.allCaptains().map((captain) => captain.id),
  );
  /**
   * Set form of the same ids. `resultCards` tests every character against it,
   * so an array scan here would turn one render into millions of comparisons.
   */
  private readonly allowedCaptainIdSet = computed(() => new Set(this.allowedCaptainIds()));
  /**
   * The two leader seats, as the crown alert offers them.
   *
   * Both are always offered. In the game the Friend Captain is borrowed from
   * another player's crew, so the same character may hold both seats, and
   * neither seat is ever blocked by the name-derived party-conflict rule that
   * governs the four sub slots. Only the Captain seat can be refused, and only
   * by the cost budget - the Friend Captain's cost is not counted at all.
   */
  public leaderSlotOptions(character: CharacterListItem): CaptainCoverageLeaderSlotOption[] {
    const slots = this.selectedTeamSlots();

    return ([0, 1] as const).map((index) => {
      const occupant = slots[index] ?? null;
      const fitsBudget = this.canAssignTeamSlotCharacter(index, character);

      return {
        index,
        label: this.t(
          index === 0 ? 'team.actions.setAsCaptain' : 'team.actions.setAsFriendCaptain',
        ),
        occupantName: occupant?.name ?? null,
        isSameCharacter: occupant?.id === character.id,
        disabled: !fitsBudget,
        disabledReason: fitsBudget ? null : this.t('team.actions.leaderOverBudget'),
      };
    });
  }

  /**
   * Stable-identity view of the whole catalog. `getCatalogAbilityIndex` caches by
   * array identity, so rebuilding this per keystroke would silently turn its O(1)
   * lookups into repeated full-catalog scans.
   */
  public readonly allCatalogItems = computed<AutoBuildAbilityCatalogItem[]>(
    () => this.abilityCatalog()?.abilities ?? [],
  );
  public readonly availableCaptainAbilityCatalogItems = computed(() =>
    getCaptainAbilityCatalogItems(this.allCatalogItems()),
  );
  public readonly availableSpecialAbilityCatalogItems = computed(() =>
    getAbilityCatalogItemsByCategory(this.allCatalogItems(), 'special'),
  );
  public readonly availableCrewmateAbilityCatalogItems = computed(() =>
    getAbilityCatalogItemsByCategory(this.allCatalogItems(), 'crewmate'),
  );
  public readonly availablePotentialAbilityCatalogItems = computed(() =>
    getAbilityCatalogItemsByCategory(this.allCatalogItems(), 'potential'),
  );
  public readonly availableSupportAbilityCatalogItems = computed(() =>
    getAbilityCatalogItemsByCategory(this.allCatalogItems(), 'support'),
  );
  public readonly abilityTagSetPickerSections = computed<CaptainCoverageAbilityTagSetSection[]>(
    () => [
      {
        category: CAPTAIN_ABILITY_FILTER_CATEGORY,
        label: this.t('filters.captainAbilityEyebrow'),
        description: this.t('filters.abilityTagSets.sections.captainAbility'),
        items: this.availableCaptainAbilityCatalogItems(),
        captainAbility: true,
      },
      {
        category: 'special',
        label: this.t('filters.specialEyebrow'),
        description: this.t('filters.abilityTagSets.sections.special'),
        items: this.availableSpecialAbilityCatalogItems(),
      },
      {
        category: 'crewmate',
        label: this.t('filters.crewmateEyebrow'),
        description: this.t('filters.abilityTagSets.sections.crewmate'),
        items: this.availableCrewmateAbilityCatalogItems(),
      },
      {
        category: 'potential',
        label: this.t('filters.potentialEyebrow'),
        description: this.t('filters.abilityTagSets.sections.potential'),
        items: this.availablePotentialAbilityCatalogItems(),
      },
      {
        category: 'support',
        label: this.t('filters.supportEyebrow'),
        description: this.t('filters.abilityTagSets.sections.support'),
        items: this.availableSupportAbilityCatalogItems(),
      },
    ],
  );
  /** Every ability kind lives in the one modal, so one empty section is fine. */
  public readonly hasAbilityFilterSections = computed(() =>
    this.abilityTagSetPickerSections().some((section) => section.items.length > 0),
  );
  public readonly populatedAbilityTagSets = computed(() =>
    this.tagSetSelection().sets.filter((set) => set.requirements.length > 0),
  );
  public readonly hasSelectedAbilityTags = computed(
    () => this.populatedAbilityTagSets().length > 0,
  );
  public readonly abilityFilterTriggerLabel = computed(() => {
    const groups = this.populatedAbilityTagSets().length;

    return groups
      ? this.t('filters.abilityTagSets.trigger.active', {
          tags: countTagSetRequirements(this.tagSetSelection()),
          groups,
        })
      : this.t('filters.abilityTagSets.trigger.empty');
  });
  public readonly abilityFilterSupportText = computed(() =>
    this.populatedAbilityTagSets().length
      ? this.t('filters.abilityTagSets.support.active')
      : this.t('filters.abilityTagSets.support.empty'),
  );
  private readonly tagSetRequirements = computed<AutoBuildAbilityRequirement[]>(() =>
    flattenTagSetsToRequirements(this.tagSetSelection()),
  );
  /** Non-captain requirements, kept apart so badges never cross source scopes. */
  public readonly selectedAbilityRequirements = computed<AutoBuildAbilityRequirement[]>(() =>
    this.tagSetRequirements().filter((requirement) => !isCaptainAbilityRequirement(requirement)),
  );
  public readonly captainAbilityRequirements = computed<AutoBuildAbilityRequirement[]>(() =>
    this.tagSetRequirements().filter((requirement) => isCaptainAbilityRequirement(requirement)),
  );
  public readonly selectedAbilityRequirementCount = computed(() =>
    countTagSetRequirements(this.tagSetSelection()),
  );
  public readonly tagSetMatchingCharacterIds = computed<number[] | undefined>(() =>
    resolveTagSetSelectionMatchingCharacterIds(this.tagSetSelection(), this.allCatalogItems()),
  );
  public readonly availableTierNumbers = computed<number[]>(() =>
    getCaptainCoverageAvailableTierNumbers(this.selectedCaptainDetail()),
  );
  public readonly captainTierBreakdown = computed(() =>
    getCaptainCoverageTiers(this.selectedCaptainDetail()).map(buildCaptainCoverageTierView),
  );
  /**
   * Tier number of the chip whose help popover is open, or null. Only one is
   * ever open: the popover is absolutely positioned above its chip, so two of
   * them would overlap each other rather than tile.
   */
  public readonly openTierHelp = signal<number | null>(null);
  /**
   * Character id whose cost hint is showing. The card prints the bare number,
   * which is all a reader who knows the game needs; pressing it says what the
   * number is, for a reader who does not.
   */
  public readonly openResultCostHint = signal<number | null>(null);
  private readonly tierBreakdownByTier = computed(
    () => new Map(this.captainTierBreakdown().map((view) => [view.tier, view])),
  );
  public readonly tierCoverageOptions = computed<number[]>(() => {
    const slots = Math.max(this.tierCoverageMaxRender, this.availableTierNumbers().length);
    return Array.from({ length: slots }, (_, index) => index + 1);
  });
  public readonly captainCoverageFilterState = computed<CaptainCoverageFilterState>(() => {
    const availableTiers = this.availableTierNumbers();
    const requestedTiers = this.requiredTierNumbers().filter((tier) =>
      availableTiers.includes(tier),
    );
    const abilityMatchingCharacterIds = this.tagSetMatchingCharacterIds();

    return createCaptainCoverageFilterState({
      // One resolved id index feeds both this per-character path and the page
      // level filter below, so the two can never disagree about a character.
      requiredAbilityCharacterIds: abilityMatchingCharacterIds
        ? new Set(abilityMatchingCharacterIds)
        : null,
      requireSuperTandem: this.requireSuperTandemPresence(),
      requireSuperTypesClasses: this.requireSuperTypesClassesPresence(),
      // Deliberately off: picking a Captain must not hide anybody. The page
      // reports coverage per card instead, so only the filters the user picks
      // ever shrink the list (issue #268). The shared model keeps the flag, so
      // other callers can still require coverage.
      requireCaptainCoverage: false,
      requireFullCoverage: false,
      requiredTiers: requestedTiers,
    });
  });
  /**
   * The cards show HP and ATK only once a tier is pressed.
   *
   * Until then the page makes no claim about who a Captain boosts: printing
   * `HP:1.5 ATK:1.5` on some cards and `HP:- ATK:-` on others separated them by
   * something the reader had not asked about yet. A pressed tier narrows the
   * list to the characters that qualify, and that is when the numbers mean
   * something.
   */
  public readonly showCaptainBoosts = computed(
    () => this.captainCoverageFilterState().requiredTiers.length > 0,
  );
  public readonly characterBoxFilterOptions = computed<CharacterFilterOption[]>(() => [
    {
      value: '',
      label: this.t('filters.characterBox.options.all'),
      supportText: this.buildCharacterBoxSupportText(null),
    },
    ...this.characterBoxes().map((box) => ({
      value: box.id,
      label: `${box.name} (${box.characterIds.length})`,
      supportText: this.buildCharacterBoxSupportText(box),
    })),
  ]);
  public readonly sortFilterOptions = computed<CharacterFilterOption[]>(() => [
    { value: 'catalog', label: this.t('sort.options.catalog') },
    { value: 'captainAverageBoost', label: this.t('sort.options.captainAverageBoost') },
    { value: 'captainAtkBoost', label: this.t('sort.options.captainAtkBoost') },
    { value: 'captainHpBoost', label: this.t('sort.options.captainHpBoost') },
    { value: 'nameAsc', label: this.t('sort.options.nameAsc') },
    { value: 'nameDesc', label: this.t('sort.options.nameDesc') },
  ]);
  public readonly idOrderFilterOptions = computed<CharacterFilterOption[]>(() => [
    { value: 'newest', label: this.t('idOrder.options.newest') },
    { value: 'oldest', label: this.t('idOrder.options.oldest') },
  ]);
  /**
   * The catalog as the filter pass needs it: list items plus the three-field
   * projection of each detail record.
   *
   * A `computed`, so it is rebuilt only when the catalog itself changes - which
   * is also what lets the runner use reference equality to decide whether the
   * worker already holds this dataset.
   */
  private readonly resultPassDataset = computed(() =>
    buildCaptainCoverageResultPassDataset(this.allCharacters(), this.allCharacterDetailsById()),
  );
  private readonly allCharactersById = computed<ReadonlyMap<number, CharacterListItem>>(
    () => new Map(this.allCharacters().map((character) => [character.id, character])),
  );
  /**
   * What the last completed pass returned: every matching id in final order,
   * and how many of them the Captain boosts.
   *
   * This is STATE now rather than a derived value. The pass may run in a Worker,
   * so it cannot be a `computed` - and making it state is what lets a team write
   * read the current ids without triggering a recomputation.
   */
  private readonly resultPassOutcome = signal<CaptainCoverageResultPassOutcome>({
    ids: [],
    boostedCount: 0,
  });
  /**
   * Guards against a stale reply landing after a newer one. Every pass takes the
   * next number and discards its own result if the number has moved on.
   */
  private resultPassGeneration = 0;

  public readonly resultCardIds = computed<readonly number[]>(() => this.resultPassOutcome().ids);
  public readonly totalMatchingCharacters = computed(() => this.resultCardIds().length);
  /*
   * How many of the MATCHING characters can lead, not how many the catalog
   * holds. The deleted intro card printed the catalog-wide figure next to a
   * catalog-wide character count, which never moved as the reader filtered;
   * this one answers "and how many of these could be my Captain?".
   */
  public readonly matchingCaptainCount = computed(() => {
    const allowedCaptainIdSet = this.allowedCaptainIdSet();

    return this.resultCardIds().filter((id) => allowedCaptainIdSet.has(id)).length;
  });
  private readonly visibleResultCount = computed(() => {
    const state = this.loadMoreState();

    return state && isSameResultSequence(state.sourceIds, this.resultCardIds())
      ? state.count
      : RESULT_PAGE_SIZE;
  });
  /**
   * The painted slice, and the ONLY place a card view model is built.
   *
   * Hydrating just this slice is why the pass can return ids: a card carries
   * badge labels that need the i18n service and a sub-slot assignment that
   * depends on the current team, so building all 4614 of them would cost more
   * than the filtering did - and none of them would be looked at.
   */
  public readonly visibleResultCards = computed<CaptainCoverageCardView[]>(() =>
    this.hydrateResultCards(this.resultCardIds().slice(0, this.visibleResultCount())),
  );
  public readonly hasMoreResults = computed(
    () => this.resultCardIds().length > this.visibleResultCount(),
  );
  public readonly remainingResultCount = computed(() =>
    Math.max(0, this.resultCardIds().length - this.visibleResultCount()),
  );
  /** How many of the matching characters the selected Captain actually boosts. */
  public readonly boostedMatchingCharacters = computed(
    () => this.resultPassOutcome().boostedCount,
  );
  /** The coverage count only means something once a Captain is in slot 1. */
  public readonly showsCoverageCount = computed(() => Boolean(this.selectedCaptainDetail()));
  public readonly filledTeamSlotCount = computed(
    () => this.selectedTeamSlots().filter(Boolean).length,
  );
  public readonly saveDisabled = computed(
    () => this.saveUiLocked() || this.filledTeamSlotCount() === 0,
  );
  public readonly saveButtonLabel = computed(() =>
    this.saveUiLocked() ? this.t('team.save.savingLabel') : this.t('team.save.action'),
  );
  public readonly teamBudgetCost = computed(() =>
    this.selectedTeamSlots().reduce(
      (total, character, index) => (index === 1 ? total : total + (character?.cost ?? 0)),
      0,
    ),
  );
  public readonly teamRemainingCost = computed(() => {
    const maxTotalCost = this.maxTotalCost();

    return maxTotalCost === null ? 0 : Math.max(0, maxTotalCost - this.teamBudgetCost());
  });
  public readonly teamBudgetLabel = computed(() =>
    this.maxTotalCost() === null
      ? this.t('team.cost.default')
      : this.t('team.cost.active', {
          used: this.teamBudgetCost(),
          remaining: this.teamRemainingCost(),
          max: this.maxTotalCost() ?? 0,
        }),
  );
  public readonly teamBudgetErrorLabel = computed(() =>
    this.maxTotalCost() !== null && this.teamBudgetCost() > this.maxTotalCost()!
      ? this.t('team.cost.overBudget', {
          used: this.teamBudgetCost(),
          max: this.maxTotalCost()!,
        })
      : '',
  );
  public readonly teamConditionStatus = computed<CaptainTeamConditionStatus | null>(() => {
    const captain = this.selectedCaptainDetail();

    if (!captain) {
      return null;
    }

    const slots = this.resolveSelectedTeamSlotDetails();
    const friendCaptain = this.selectedFriendCaptainDetail();

    return resolveCaptainTeamConditionStatus({
      expectedSlotCount: CAPTAIN_COVERAGE_TEAM_SLOT_COUNT,
      // Seat 2 is the Friend Captain: a team needs none (owner, 2026-09-08).
      optionalSlotIndexes: [1],
      coverageMode: 'simpleBoostScope',
      leaders: [
        {
          role: 'captain',
          label: this.t('team.slots.captain'),
          character: captain,
        },
        ...(friendCaptain
          ? [
              {
                role: 'friendCaptain' as const,
                label: this.t('team.slots.friendCaptain'),
                character: friendCaptain,
              },
            ]
          : []),
      ],
      slotLabels: Array.from({ length: CAPTAIN_COVERAGE_TEAM_SLOT_COUNT }, (_value, index) =>
        this.teamSlotLabel(index),
      ),
      slots,
    });
  });

  @ViewChild('resultsPanel')
  private readonly resultsPanel?: ElementRef<HTMLElement>;

  public readonly checkIcon = checkmarkCircleOutline;
  public readonly errorIcon = alertCircleOutline;
  public readonly saveIcon = saveOutline;
  public readonly searchIcon = searchOutline;
  public readonly characterTagFilterIcon = funnelOutline;
  /** The crown on a result card: "make this one a leader".  */
  public readonly leaderIcon = ribbon;
  /*
   * The second overlay on a result card: "put this one in a free sub slot".
   * A person-with-a-plus rather than a bare plus, so the two circles read as
   * two different actions at a glance and not as one control repeated.
   */
  public readonly addToTeamIcon = personAdd;

  public constructor(
    private readonly repository: OptcRepositoryService,
    private readonly characterCatalogCache: CharacterCatalogCacheService,
    private readonly userState: UserStateService,
    private readonly i18n: AppI18nService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly filterRunner: CaptainCoverageFilterRunnerService,
  ) {
    this.favoriteIds = this.userState.favoriteCharacterIds;
    this.characterBoxes = this.userState.characterBoxes;
    this.teamName.set(this.i18n.translate('common.defaults.newCrew'));
  }

  public async ngOnInit(): Promise<void> {
    this.loading.set(true);

    try {
      const [, , summary, abilityCatalog, records, , availableCharacterTags] = await Promise.all([
        this.userState.readyFavoriteCharacterIds(),
        this.userState.readyCharacterBoxes(),
        this.repository.getDatasetManifest(),
        this.repository.getAutoBuilderAbilityCatalog().catch(() => null),
        this.repository.searchDetailedCharacters({
          searchTerm: '',
          selectedTypes: [],
          selectedTypesMatchMode: 'any',
          selectedClasses: [],
          selectedClassesMatchMode: 'any',
          sortMode: 'catalog',
          idOrder: 'newest',
          limit: MAX_CAPTAIN_LOOKUP_COUNT,
          offset: 0,
        }),
        this.characterCatalogCache.ensureLoaded(),
        this.loadAvailableCharacterTags(),
        this.i18n.preloadScope('ability-tag-sets'),
        this.i18n.preloadScope('character-tag-sets'),
      ]);

      this.summary.set(summary);
      this.abilityCatalog.set(abilityCatalog);
      this.availableCharacterTags.set(availableCharacterTags);
      this.seedCharacterTagSetSelection();
      this.allCharacters.set(this.characterCatalogCache.catalog());
      this.allCharacterDetailsById.set(new Map(records.map((record) => [record.id, record])));
      this.allCaptains.set(
        records.filter(
          (record) =>
            typeof record.detail.captainAbility === 'string' &&
            record.detail.captainAbility.trim().length > 0,
        ),
      );
      this.clearMissingSelectedCharacterBox();
      await this.applyCaptainFromRoute();
      await this.applySavedTeamFromRoute();
      this.restoreTeamDraft();
      // Again, after the restore: a parked box id can name a box deleted since, and filtering
      // against a box that no longer exists would return nothing with no control showing why.
      this.clearMissingSelectedCharacterBox();
      await this.runResultPass(null);
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Re-runs the pass on every entry, not only when something here changed.
   *
   * Favorites and character boxes are edited on OTHER screens, so when the pass
   * was a `computed` it picked those up by itself. It cannot now, and a stale
   * list after favouriting a character elsewhere is exactly the kind of bug an
   * explicit-trigger design invites.
   */
  public async ionViewWillEnter(): Promise<void> {
    if (this.loading()) {
      return;
    }

    this.clearMissingSelectedCharacterBox();
    await this.applyCaptainFromRoute();
    await this.applySavedTeamFromRoute();
    await this.runResultPass(null);
  }

  /**
   * Team slots no longer open a picker modal. Characters come from the result
   * list only, so tapping a slot moves the user to that list instead of
   * doing nothing at all.
   */
  public scrollToResults(): void {
    this.resultsPanel?.nativeElement?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  /**
   * The crown. One control for both leader seats: it asks which one rather than
   * guessing, which is also what makes replacing an occupied seat possible
   * without clearing it first.
   */
  public async openLeaderSlotPicker(card: CaptainCoverageCardView): Promise<void> {
    if (!card.canBeLeader) {
      return;
    }

    const options = this.leaderSlotOptions(card.character);
    const firstEnabled = options.find((option) => !option.disabled);

    if (!firstEnabled) {
      return;
    }

    const alert = await this.alertController.create({
      header: card.character.name,
      message: this.t('team.actions.leaderSlotPicker.message'),
      inputs: options.map((option) => ({
        type: 'radio' as const,
        label: this.leaderSlotOptionLabel(option),
        value: option.index,
        disabled: option.disabled,
        checked: option.index === firstEnabled.index,
      })),
      buttons: [
        { text: this.i18n.translate('common.actions.cancel'), role: 'cancel' },
        {
          text: this.i18n.translate('common.actions.confirm'),
          handler: (slotIndex: 0 | 1 | undefined) => {
            if (slotIndex === undefined) {
              return;
            }

            void this.assignLeaderFromResult(card, slotIndex);
          },
        },
      ],
    });

    await alert.present();
  }

  /** "Captain - replaces Nami", "Friend Captain - over the cost budget". */
  public leaderSlotOptionLabel(option: CaptainCoverageLeaderSlotOption): string {
    if (option.disabledReason) {
      return `${option.label} - ${option.disabledReason}`;
    }

    if (option.isSameCharacter) {
      return `${option.label} - ${this.t('team.actions.leaderSlotPicker.alreadyHere')}`;
    }

    if (option.occupantName) {
      return `${option.label} - ${this.t('team.actions.leaderSlotPicker.replaces', {
        name: option.occupantName,
      })}`;
    }

    return `${option.label} - ${this.t('team.actions.leaderSlotPicker.empty')}`;
  }

  public async assignLeaderFromResult(
    card: CaptainCoverageCardView,
    slotIndex: 0 | 1,
  ): Promise<void> {
    if (!card.canBeLeader) {
      return;
    }

    await this.setTeamSlotCharacter(slotIndex, card.character);
  }

  /**
   * The single write path for every team slot. Both result-card buttons land
   * here, so their guards can never disagree.
   */
  public async setTeamSlotCharacter(index: number, character: CharacterListItem): Promise<void> {
    if (index < 0 || index >= CAPTAIN_COVERAGE_TEAM_SLOT_COUNT) {
      return;
    }

    // 869f6td4p. No seat takes a Support-only character; the card already says so.
    if (this.isSupportOnlyTeamCharacter(character)) {
      return;
    }

    if (!this.canAssignTeamSlotCharacter(index, character)) {
      return;
    }

    if ((index === 0 || index === 1) && !this.allowedCaptainIds().includes(character.id)) {
      return;
    }

    const pagedCount = this.visibleResultCount();

    this.selectedTeamSlots.update((slots) =>
      slots.map((slot, slotIndex) => (slotIndex === index ? character : slot)),
    );
    this.clearSavedTeamDraftState();
    this.persistTeamDraft();

    if (index === 0) {
      // The search box is the user's own filter: picking a Captain from a
      // search result must not wipe what they typed (issue #268).
      this.selectedCaptainDetail.set(null);
      this.selectedCaptainDetail.set(await this.repository.getCharacterById(character.id));
      // The Captain is a pass input; the other five seats are not, so only this
      // one re-filters. The Friend Captain changes the printed multiplier and
      // the subs change their own buttons, and both are hydration-side.
      await this.runResultPass(null);
    }

    this.keepPagePositionAfterTeamChange(pagedCount);
  }

  public assignCharacterFromResult(card: CaptainCoverageCardView): void {
    const slotIndex = card.assignableSlotIndex;

    if (
      slotIndex === null ||
      this.isSupportOnlyTeamCharacter(card.character) ||
      !this.canAssignTeamSlotCharacter(slotIndex, card.character)
    ) {
      return;
    }

    const pagedCount = this.visibleResultCount();

    this.selectedTeamSlots.update((slots) =>
      slots.map((slot, index) => (index === slotIndex ? card.character : slot)),
    );
    this.clearSavedTeamDraftState();
    this.persistTeamDraft();
    this.keepPagePositionAfterTeamChange(pagedCount);
  }

  public async clearTeamSlot(index: number, event?: Event): Promise<void> {
    event?.stopPropagation();

    if (index < 0 || index >= CAPTAIN_COVERAGE_TEAM_SLOT_COUNT) {
      return;
    }

    const pagedCount = this.visibleResultCount();

    this.selectedTeamSlots.update((slots) =>
      slots.map((slot, slotIndex) => (slotIndex === index ? null : slot)),
    );
    this.clearSavedTeamDraftState();
    this.persistTeamDraft();

    if (index === 0) {
      this.selectedCaptainDetail.set(null);
      await this.runResultPass(null);
    }

    this.keepPagePositionAfterTeamChange(pagedCount);
  }

  public onTeamNameChange(event: CustomEvent<{ value?: string | null }>): void {
    this.teamName.set((event.detail.value ?? '').trimStart());
    this.persistTeamDraft();
  }

  public async saveTeam(): Promise<void> {
    if (this.saveDisabled()) {
      return;
    }

    this.saveUiLocked.set(true);
    this.saveFeedbackError.set('');

    try {
      const teamId = this.currentTeamId();
      /*
       * 869f6td2b. This page has no notes and no ship, so it never changes them - and a second Save
       * must not write them either. It used to send '' and null every time, and the page stays alive
       * behind "View saved teams": notes and a ship added there between two saves were wiped by the
       * second one. `teamId` only ever holds the id this page's own save returned, so the saved
       * teams are already loaded when it is read.
       */
      const storedTeam = teamId ? this.userState.getSavedTeamById(teamId) : null;
      const saved = await this.userState.saveTeam({
        id: teamId ?? undefined,
        name: this.teamName(),
        notes: storedTeam?.notes ?? '',
        shipId: storedTeam?.shipId ?? null,
        slots: this.buildSavedTeamSlots(),
      });

      this.currentTeamId.set(saved.id);
    } catch (error) {
      console.error(error);
      this.saveFeedbackError.set(this.t('team.save.error'));
    } finally {
      this.saveUiLocked.set(false);
    }
  }

  public onMaxTotalCostChange(event: CustomEvent<{ value?: string | number | null }>): void {
    this.maxTotalCost.set(normalizeCostValue(event.detail.value));
    this.persistTeamDraft();
  }

  /**
   * Builds card view models for the given ids, in the given order.
   *
   * It does NOT filter and does NOT sort - the pass already did both. Its only
   * job is to turn ids into what the template renders, and it reads the team
   * slots and the i18n service to do it, which is exactly why this work stayed
   * on the main thread while the filtering left it.
   */
  private hydrateResultCards(ids: readonly number[]): CaptainCoverageCardView[] {
    if (!ids.length) {
      return [];
    }

    const captain = this.selectedCaptainDetail();
    const friendCaptain = this.selectedFriendCaptainDetail();
    const charactersById = this.allCharactersById();
    const characterDetailsById = this.allCharacterDetailsById();
    const captainCoverageFilterState = this.captainCoverageFilterState();
    const requiredTiers = captainCoverageFilterState.requiredTiers;
    const captainBonusTiers = getSelectedEventBonusTiers(captain, requiredTiers);
    const friendBoostedTiers = captainBonusTiers.length && friendCaptain && friendCaptain.id !== captain?.id
      ? getCaptainCoverageTiers(friendCaptain).filter(isBoostedAbilityCoverageTier)
      : [];
    const selectedAbilityRequirements = this.selectedAbilityRequirements();
    const captainAbilityRequirements = this.captainAbilityRequirements();
    const selectedAbilityRequirementCount = this.selectedAbilityRequirementCount();
    const allowedCaptainIdSet = this.allowedCaptainIdSet();
    const selectedConflictKeys = this.resolveSelectedTeamConflictKeys();
    const scopeCache = createCaptainBoostScopeCache();
    const resolveFriendCoverage = (target: CaptainCoverageFilterTarget) => friendCaptain
      ? resolveCaptainCoverageFilterResult(friendCaptain, target, captainCoverageFilterState, scopeCache).coverage
      : null;
    const classFacet = this.classFacet();
    const cards: CaptainCoverageCardView[] = [];

    for (const id of ids) {
      const character = charactersById.get(id);

      /*
       * An id the catalog no longer has. Only reachable if the dataset is
       * replaced between a pass and its hydration; skipping is right, because
       * the next pass will drop it anyway.
       */
      if (!character) {
        continue;
      }

      const characterDetail = characterDetailsById.get(id);
      const target = { character, detail: characterDetail };
      const filterResult = captain
        ? resolveCaptainCoverageFilterResult(
            captain,
            target,
            captainCoverageFilterState,
            scopeCache,
          )
        : null;
      const captainCoverage = filterResult?.coverage ?? null;
      const friendCoverage = friendCaptain?.id === captain?.id
        ? captainCoverage
        : resolveFriendCoverage(target);
      // The unfiltered coverage retains the chips that identify classes available after a swap.
      const leaderCoverages = [captainCoverage, friendCoverage].filter(
        (coverage): coverage is CaptainCoverageResult => coverage !== null,
      );
      let leaderBoosts: CaptainCoverageBoosts | null;
      let bonusForms: Array<string | null> | null = null;
      let formClassMatch = resolveFormOnlyClassMatch(character, classFacet);
      if (captain && captainBonusTiers.length) {
        const friendNormalByForm = new Map<CharacterListItem, CaptainCoverageResult | null>();
        const bonus = resolveSelectedEventCardBoosts(captain, captainBonusTiers, target, (state, captainTier) => {
          if (!friendCaptain) {
            return null;
          }
          if (friendCaptain.id === captain.id) {
            return readTierBoosts(captain, captainTier, state);
          }
          /*
           * 1amndjnucfk (owner, 2026-12-08: the same state). In the Boosted state the Friend
           * Captain gives its own Boosted Ability: its first Boosted tier that covers the card,
           * which by the build's order is the one without a condition of its own when it has one.
           * Otherwise it gives its normal ability. Tier numbers are never matched across two
           * Captains: #4034's Tier 4 is a Boosted tier, and #3445 has no Tier 4 at all.
           */
          if (friendBoostedTiers.length && isBoostedAbilityCoverageTier(captainTier)) {
            const friendTier = friendBoostedTiers.find((tier) => tierCoversCard(friendCaptain, tier, state));
            return friendTier ? readTierBoosts(friendCaptain, friendTier, state) : null;
          }
          // The normal friend boost does not depend on the Captain's tier: read it once per form.
          if (!friendNormalByForm.has(state.character)) {
            friendNormalByForm.set(
              state.character,
              state.character === character ? friendCoverage : resolveFriendCoverage(state),
            );
          }
          return friendNormalByForm.get(state.character)?.boosts ?? null;
        });
        leaderBoosts = bonus.boosts;
        bonusForms = bonus.forms;
      } else {
        formClassMatch = mergeFormOnlyClassMatches(
          formClassMatch,
          ...leaderCoverages.map((coverage) => resolveCaptainCoverageFormOnlyClasses(coverage)),
        );
        leaderBoosts = leaderCoverages.length
          ? combineLeaderCaptainCoverageBoosts(leaderCoverages.map((coverage) => coverage.boosts))
          : null;
      }
      const detailAbilities = characterDetail?.detail.builderAbilities ?? [];
      const abilities = detailAbilities.filter((ability) => ability.source !== 'captainAbility');
      const captainAbilities = detailAbilities.filter(
        (ability) => ability.source === 'captainAbility',
      );
      const subSlotAssignment = isSupportOnlyCharacter(characterDetail)
        ? { index: null, blockedReason: 'supportOnly' as const }
        : this.resolveSubSlotAssignment(character, selectedConflictKeys);

      cards.push({
        character,
        coverage: filterResult?.coverage ?? null,
        leaderBoosts,
        // Raw verdict, not the filter's `matches`: coverage no longer gates the
        // list, so the only honest source for the badge is the coverage result.
        captainBoosted: captain ? (filterResult?.coverage.matches ?? false) : null,
        canBeLeader: allowedCaptainIdSet.has(character.id),
        assignableSlotIndex: subSlotAssignment.index,
        subSlotBlockedReason: subSlotAssignment.blockedReason,
        abilityMatchCount:
          this.countMatchedAbilityRequirements(abilities, selectedAbilityRequirements) +
          this.countMatchedAbilityRequirements(captainAbilities, captainAbilityRequirements),
        selectedAbilityCount: selectedAbilityRequirementCount,
        matchedAbilityBadges: [
          ...this.buildMatchedAbilityBadges(abilities, selectedAbilityRequirements),
          ...this.buildMatchedAbilityBadges(captainAbilities, captainAbilityRequirements),
        ],
        detailLink: ['/characters', String(character.id)],
        formClassMatch,
        bonusForms,
      });
    }

    return cards;
  }

  /** Everything the pass reads, snapshotted so it can cross a postMessage. */
  private buildResultPassParams(): CaptainCoverageResultPassParams {
    return {
      captain: this.selectedCaptainDetail(),
      filterState: this.captainCoverageFilterState(),
      characterBoxIds: this.selectedCharacterBox() ? this.selectedCharacterBoxIds() : null,
      typeFacet: this.typeFacet(),
      classFacet: this.classFacet(),
      costRange: this.coverageCostRange(),
      favoritesOnly: this.favoritesOnly(),
      hideFavorites: this.hideFavorites(),
      favoriteIds: this.favoriteIds(),
      characterTagSetSelection: this.characterTagSetSelection(),
      requireSuperTandemPresence: this.requireSuperTandemPresence(),
      requireSuperTypesClassesPresence: this.requireSuperTypesClassesPresence(),
      searchTerm: this.searchTerm().trim().toLowerCase(),
      sortMode: this.selectedSortMode(),
      idOrder: this.selectedIdOrder(),
    };
  }

  /**
   * Re-runs the filter pass and publishes its result.
   *
   * The pass used to be a lazy `computed`, so it re-ran by itself whenever any
   * of its ~15 inputs changed. It cannot be one any more - it may be answered by
   * a Worker - so every writer that changes one of those inputs calls this, and
   * `ionViewWillEnter` calls it too, to catch inputs that changed while the
   * reader was on another page (favorites are the real case: they are toggled
   * from the character screens, never from this one).
   *
   * `reason` drives the loader. When it is null the pass runs quietly, which is
   * what the initial load and the tab-entry refresh want.
   *
   * The loader belongs to the NEWEST pass, not to the pass that raised it. It
   * used to be cleared behind the same `if (reason)` that raised it, and 16 of
   * the 17 call sites pass null: press a filter (loader on), then let any quiet
   * pass supersede it - `ionViewWillEnter`, or a favorite toggled on another
   * screen - and the loud pass returned at the generation check without
   * clearing, while the quiet one never entered the branch that clears. The
   * spinner then replaced the result list for the rest of the visit. So the
   * clear is unconditional and in a `finally`: whichever pass is still current
   * when the work ends owns the loader, and a throw out of `run()` puts the
   * list back instead of stranding the reader on a spinner.
   */
  private async runResultPass(reason: CaptainCoveragePendingReason | null): Promise<void> {
    // 869f127c9. Every filter handler on this page ends here, which makes this the one write path
    // for the filter half of the draft - the alternative was a persist call in each of a dozen
    // handlers, and the one that got forgotten would be the filter nobody could keep.
    this.persistTeamDraft();
    this.resultPassGeneration += 1;

    const generation = this.resultPassGeneration;

    if (reason) {
      this.resultsPendingReason.set(reason);
      this.resultsPendingProgress.set(0);
      // One frame, so the loader is on screen before the work starts. Without
      // it the reader sees the old list until the new one replaces it, which is
      // indistinguishable from a page that ignored the press.
      await this.yieldToPaint();

      // A newer pass started while we yielded; it owns the loader now.
      if (generation !== this.resultPassGeneration) {
        return;
      }

      this.resultsPendingProgress.set(0.35);
    }

    try {
      const outcome = await this.filterRunner.run(
        this.resultPassDataset(),
        this.buildResultPassParams(),
      );

      // A newer press has already started; its answer is the current one.
      if (generation !== this.resultPassGeneration) {
        return;
      }

      this.resultPassOutcome.set(outcome);
    } finally {
      if (generation === this.resultPassGeneration) {
        this.resultsPendingProgress.set(1);
        this.resultsPendingReason.set(null);
      }
    }
  }

  /**
   * Empties the result list, paints a loader, and only then applies the filter.
   *
   * Writing a filter signal used to run the entire pass inside the click
   * handler, with no chance for the browser to paint between the toggle
   * flipping and the new list being ready - which is why the page appeared
   * frozen for seconds with a large favorites list.
   */
  private async applyPendingFilterChange(
    reason: CaptainCoveragePendingReason,
    write: () => void,
  ): Promise<void> {
    write();
    await this.runResultPass(reason);
  }

  private async yieldToPaint(): Promise<void> {
    await new Promise<void>((resolve) => {
      if (typeof globalThis.requestAnimationFrame === 'function') {
        globalThis.requestAnimationFrame(() => globalThis.setTimeout(resolve, 0));
        return;
      }

      globalThis.setTimeout(resolve, 0);
    });
  }

  /*
   * No loader on search. The searchbar is already debounced 500 ms, and a
   * loader that appears between two keystrokes reads as a stutter rather than
   * as progress.
   */
  public async onSearchChange(event: CustomEvent<{ value?: string | null }>): Promise<void> {
    this.searchTerm.set((event.detail.value ?? '').trimStart());
    await this.runResultPass(null);
  }

  /**
   * The facet control owns its own Clear button, so these two handlers are the
   * page's write path for type/class — including the reset, which arrives as an
   * empty selection. The filter panel has no clear-all button, which was already
   * true before the multi-select control landed; the one clear-all is the empty
   * state's, `clearAllFilters()`.
   */
  public async onTypeFacetChange(selection: CharacterFacetSelection): Promise<void> {
    this.typeFacet.set(selection);
    await this.runResultPass(null);
  }

  public async onClassFacetChange(selection: CharacterFacetSelection): Promise<void> {
    this.classFacet.set(selection);
    await this.runResultPass(null);
  }

  /**
   * The way back from an empty list, offered only there (869exmktc). The filter panel deliberately
   * has no clear-all - each control owns its own Clear - but a reader looking at zero results should
   * not have to find and undo up to a dozen controls one by one to see anything again. Sort, id
   * order and the team are not filters and stay as they are.
   */
  public async clearAllFilters(): Promise<void> {
    this.searchTerm.set('');
    this.selectedCharacterBoxId.set(null);
    this.typeFacet.set(createEmptyCharacterFacetSelection());
    this.classFacet.set(createEmptyCharacterFacetSelection());
    this.coverageCostRange.set({ min: null, max: null });
    this.favoritesOnly.set(false);
    this.hideFavorites.set(false);
    this.applyCharacterTagSetSelection(createEmptyCharacterTagSetSelection());
    this.tagSetSelection.update((selection) => ({ ...selection, sets: [] }));
    this.requireSuperTandemPresence.set(false);
    this.requireSuperTypesClassesPresence.set(false);
    this.requiredTierNumbers.set([]);
    await this.runResultPass(null);
  }

  public openCharacterTagSetPicker(): void {
    if (!this.availableCharacterTags().length) {
      return;
    }

    this.characterTagSetPickerOpen.set(true);
  }

  public closeCharacterTagSetPicker(): void {
    this.characterTagSetPickerOpen.set(false);
  }

  /**
   * The modal closes FIRST, then the loader takes the results' place while the
   * selection is applied. Closing after the recompute meant the modal sat there
   * frozen with the reader's press unacknowledged.
   */
  public async saveCharacterTagSetSelection(selection: CharacterTagSetSelection): Promise<void> {
    this.characterTagSetPickerOpen.set(false);
    await this.applyPendingFilterChange('characterTags', () => {
      this.applyCharacterTagSetSelection(cloneCharacterTagSetSelection(selection));
    });
  }

  public async clearSelectedCharacterTags(): Promise<void> {
    this.applyCharacterTagSetSelection(createEmptyCharacterTagSetSelection());
    await this.runResultPass(null);
  }

  public async onCoverageCostRangeChange(
    bound: CharacterFilterCostBound,
    input: string | number | null | CustomEvent<{ value?: string | number | null }>,
  ): Promise<void> {
    this.coverageCostRange.update((currentRange) => ({
      ...currentRange,
      [bound]: normalizeCostValue(this.resolveCostInput(input)),
    }));
    await this.runResultPass(null);
  }

  public async onFavoritesOnlyFilterChange(checked: boolean): Promise<void> {
    await this.applyPendingFilterChange('favorites', () => {
      this.favoritesOnly.set(checked);

      if (checked) {
        this.hideFavorites.set(false);
      }
    });
  }

  public async onHideFavoritesFilterChange(checked: boolean): Promise<void> {
    await this.applyPendingFilterChange('favorites', () => {
      this.hideFavorites.set(checked);

      if (checked) {
        this.favoritesOnly.set(false);
      }
    });
  }

  public async onSortModeChange(
    input: string | CustomEvent<{ value?: string | null }>,
  ): Promise<void> {
    const value = this.resolveStringInput(input);

    if (isCaptainCoverageSortMode(value)) {
      this.selectedSortMode.set(value);
    }

    await this.runResultPass(null);
  }

  public async onIdOrderChange(
    input: string | CustomEvent<{ value?: string | null }>,
  ): Promise<void> {
    this.selectedIdOrder.set(normalizeCharacterIdOrder(this.resolveStringInput(input)));
    await this.runResultPass(null);
  }

  public async onRequireSuperTandemPresenceChange(
    event: CustomEvent<{ checked?: boolean | null }>,
  ): Promise<void> {
    this.requireSuperTandemPresence.set(Boolean(event.detail.checked));
    await this.runResultPass(null);
  }

  public isTierCoverageAvailable(tier: number): boolean {
    return this.availableTierNumbers().includes(tier);
  }

  /**
   * Three states, not two: with no Captain picked at all, "Selected Captain has
   * no Tier N" would name a Captain the user never chose.
   */
  public tierCoverageChipTitle(tier: number): string {
    if (!this.selectedCaptainDetail()) {
      return this.t('filters.tierCoverage.chipNoCaptain');
    }

    return this.isTierCoverageAvailable(tier)
      ? this.t('filters.tierCoverage.chipAvailable', { tier })
      : this.t('filters.tierCoverage.chipUnavailable', { tier });
  }

  /** The tier's own breakdown, or null when this Captain has no such tier. */
  public tierHelpView(tier: number): CaptainCoverageTierViewModel | null {
    return this.tierBreakdownByTier().get(tier) ?? null;
  }

  public closeResultCostHint(): void {
    this.openResultCostHint.set(null);
  }

  public toggleResultCostHint(characterId: number): void {
    this.openResultCostHint.update((open) => (open === characterId ? null : characterId));
  }

  public toggleTierHelp(tier: number): void {
    this.openTierHelp.update((open) => (open === tier ? null : tier));
  }

  /**
   * Bound to `(keydown.escape)` on the chip wrapper, not to a document-level
   * listener. The wrapper already contains the focused "?" trigger, so the key
   * bubbles to it for free - no global listener, no lifecycle to clean up, and
   * no capture-phase interception of every click on the page.
   */
  public closeTierHelp(): void {
    this.openTierHelp.set(null);
  }

  public isTierCoverageActive(tier: number): boolean {
    return this.isTierCoverageAvailable(tier) && this.requiredTierNumbers().includes(tier);
  }

  public async onTierCoverageToggle(tier: number, checked: boolean): Promise<void> {
    const current = new Set(this.requiredTierNumbers());
    if (checked) {
      current.add(tier);
    } else {
      current.delete(tier);
    }
    this.requiredTierNumbers.set([...current].sort((a, b) => a - b));
    await this.runResultPass(null);
  }

  public async onRequireSuperTypesClassesPresenceChange(
    event: CustomEvent<{ checked?: boolean | null }>,
  ): Promise<void> {
    this.requireSuperTypesClassesPresence.set(Boolean(event.detail.checked));
    await this.runResultPass(null);
  }

  public async onCharacterBoxChange(
    input: string | CustomEvent<{ value?: string | null }>,
  ): Promise<void> {
    this.selectedCharacterBoxId.set(this.normalizeCharacterBoxId(this.resolveStringInput(input)));
    await this.runResultPass(null);
  }

  /** One trigger, one modal: every ability kind is a section inside it. */
  public openAbilityTagSetPicker(): void {
    if (!this.hasAbilityFilterSections()) {
      return;
    }

    this.abilityTagSetPickerOpen.set(true);
  }

  public closeAbilityTagSetPicker(): void {
    this.abilityTagSetPickerOpen.set(false);
  }

  /** Same shape as `saveCharacterTagSetSelection`: close, then load. */
  public async saveAbilityTagSetSelection(selection: AbilityFilterTagSetSelection): Promise<void> {
    this.abilityTagSetPickerOpen.set(false);
    await this.applyPendingFilterChange('abilityTags', () => {
      this.tagSetSelection.set(cloneAbilityFilterTagSetSelection(selection));
    });
  }

  public async clearSelectedAbilityTags(): Promise<void> {
    this.tagSetSelection.update((selection) => ({ ...selection, sets: [] }));
    await this.runResultPass(null);
  }

  /**
   * Re-anchors the "show more" position to the list as it now stands.
   *
   * A team write rebuilds `resultCards` and genuinely changes which characters
   * are listed - the character just assigned drops out while a sub slot is
   * still free. Without this the paging key reads that as a new result set and
   * throws the user back to page one at the exact moment they acted on a card,
   * unmounting the card they touched. A filter change still resets the page,
   * because nothing re-anchors there.
   */
  private keepPagePositionAfterTeamChange(count: number): void {
    if (count <= RESULT_PAGE_SIZE) {
      this.loadMoreState.set(null);

      return;
    }

    this.loadMoreState.set({ sourceIds: this.resultCardIds(), count });
  }

  public loadMoreResults(): void {
    this.loadMoreState.set({
      sourceIds: this.resultCardIds(),
      count: this.visibleResultCount() + RESULT_PAGE_SIZE,
    });
  }

  /** The one-line "what is loading" sentence, or '' when nothing is pending. */
  public resultsPendingLabel(): string {
    const reason = this.resultsPendingReason();

    return reason ? this.t(`results.pending.${reason}`) : '';
  }

  public formatBonusForms(forms: readonly (string | null)[]): string {
    return forms.map((name) => name ?? this.t('results.combinedForm')).join(' / ');
  }

  /**
   * A leader boost, in the interface language.
   *
   * 869f13epu. This used to be `String(Number(value.toFixed(3)))`, which formats with
   * a `.` decimal separator in every language - so a Greek reader saw `ATK:2.5` where
   * they write `2,5`. It is the THIRD spelling of the defect 869f17h2x fixed for
   * `toLocaleString` and 869f13epb fixed for `Intl`, and it escaped both because the
   * guard reads those two names and this one is arithmetic plus `String`.
   *
   * `maximumFractionDigits: 3` reproduces the old `toFixed(3)` + `Number` exactly,
   * trailing zeros included: `2` stays `2`, not `2.000`. Grouping never applies -
   * a leader boost is a small multiplier, never a thousand.
   */
  public formatBoost(value: number): string {
    return value > 0
      ? value.toLocaleString(formattingLanguage(), { maximumFractionDigits: 3 })
      : '-';
  }

  public trackCharacter(_index: number, card: CaptainCoverageCardView): number {
    return card.character.id;
  }

  public trackTeamSlot(index: number): number {
    return index;
  }

  /**
   * The sentence the disabled "Add to team" button shows. The crown alert has
   * always explained its refusal (`team.actions.leaderOverBudget`); the sub
   * button was the one control that just went grey.
   */
  public addToTeamBlockedLabel(card: CaptainCoverageCardView): string {
    switch (card.subSlotBlockedReason) {
      case 'supportOnly':
        return this.t('team.actions.supportOnly');
      case 'conflict':
        return this.t('team.actions.subConflict');
      case 'budget':
        return this.t('team.actions.subOverBudget');
      case 'full':
        return this.t('team.actions.subSlotsFull');
      default:
        return this.t('team.actions.addToTeam');
    }
  }

  /**
   * Only the refused button carries a tooltip. An enabled one would otherwise
   * hover its own visible label back at the reader.
   */
  public addToTeamBlockedTitle(card: CaptainCoverageCardView): string | null {
    return card.subSlotBlockedReason === null ? null : this.addToTeamBlockedLabel(card);
  }

  /**
   * WCAG 2.5.3: the accessible name has to still contain the visible label, so
   * the refusal is appended to it rather than replacing it.
   */
  public addToTeamAccessibleLabel(card: CaptainCoverageCardView): string {
    const addToTeam = this.t('team.actions.addToTeam');

    return card.subSlotBlockedReason === null
      ? addToTeam
      : `${addToTeam} - ${this.addToTeamBlockedLabel(card)}`;
  }

  public teamSlotLabel(index: number): string {
    if (index === 0) {
      return this.t('team.slots.captain');
    }
    if (index === 1) {
      return this.t('team.slots.friendCaptain');
    }
    return this.t('team.slots.sub', { index: index - 1 });
  }

  public canAssignTeamSlotCharacter(
    index: number,
    character: Pick<CharacterListItem, 'cost'>,
  ): boolean {
    const maxTotalCost = this.maxTotalCost();

    if (maxTotalCost === null || index === 1) {
      return true;
    }

    const currentSlotCost = this.selectedTeamSlots()[index]?.cost ?? 0;

    return this.teamBudgetCost() - currentSlotCost + character.cost <= maxTotalCost;
  }

  /** Single write path, so the legacy flat mirror can never drift. */
  private applyCharacterTagSetSelection(selection: CharacterTagSetSelection): void {
    this.characterTagSetSelection.set(selection);
    this.selectedCharacterTags.set(flattenCharacterTagSets(selection));
  }

  /**
   * Migrates whatever flat tags the page already holds into one group.
   *
   * The legacy filter OR-ed the selected tags, so the faithful expansion is a
   * single `any` group — `requireAll` is false on purpose. Runs only while the
   * selection is still empty, so it never overwrites a user's own groups.
   */
  private seedCharacterTagSetSelection(): void {
    if (this.characterTagSetSelection().sets.length) {
      return;
    }

    this.applyCharacterTagSetSelection(
      expandCharacterTagsToSets(this.selectedCharacterTags(), false),
    );
  }

  /**
   * The one place this page still reads raw conflict keys, and deliberately: the key set is
   * resolved ONCE and tested against every candidate in the result list, where calling
   * `maySlotHoldCharacter` per candidate would re-walk the six slots each time. The set itself
   * comes from `resolveOccupiedPartyConflictKeys`, so the leader-seat rule is still owned in one
   * place - only the loop is here.
   */
  private hasPartyConflict(
    character: CharacterListItem,
    selectedConflictKeys: Set<string>,
  ): boolean {
    return resolveCharacterSameCharacterKeys(character).some((conflictKey) =>
      selectedConflictKeys.has(conflictKey),
    );
  }

  /**
   * What the four sub slots must not collide with: the Captain and the other subs.
   *
   * 869f127ej. The rule itself now lives in `character-party-conflict-keys.utils.ts` and is asked
   * for by name. This page kept its own wording of it - filter the Friend Captain out of the key
   * set - and was the outlier that 869eum54p had to fix, which is exactly what a rule with no
   * single owner does.
   *
   * `TEAM_FRIEND_CAPTAIN_SLOT_INDEX` is passed as the slot being filled so the borrowed seat
   * contributes nothing, which is what this set has always meant.
   */
  private resolveSelectedTeamConflictKeys(): Set<string> {
    return resolveOccupiedPartyConflictKeys(
      this.selectedTeamSlots(),
      TEAM_FRIEND_CAPTAIN_SLOT_INDEX,
    );
  }

  /**
   * The conflict rule moved here from the result filter: a conflicting
   * character keeps its card and loses only the sub button, so it stays
   * available for the two leader seats.
   */
  private resolveSubSlotAssignment(
    character: CharacterListItem,
    selectedConflictKeys: Set<string>,
  ): {
    index: number | null;
    blockedReason: CaptainCoverageSubSlotBlockedReason | null;
  } {
    if (this.hasPartyConflict(character, selectedConflictKeys)) {
      return { index: null, blockedReason: 'conflict' };
    }

    let sawFreeSlot = false;

    for (
      let index = CAPTAIN_COVERAGE_FIRST_SUB_SLOT_INDEX;
      index < CAPTAIN_COVERAGE_TEAM_SLOT_COUNT;
      index += 1
    ) {
      if (this.selectedTeamSlots()[index]) {
        continue;
      }

      sawFreeSlot = true;

      if (!this.canAssignTeamSlotCharacter(index, character)) {
        continue;
      }

      return { index, blockedReason: null };
    }

    // A free slot that refused the character can only have refused it on cost;
    // no free slot at all is the plain "team is full" case.
    return { index: null, blockedReason: sawFreeSlot ? 'budget' : 'full' };
  }

  /**
   * 869f6td4p. Whether a team seat holds - or would take - a Support-only character. The slots are
   * list items, which carry no detail, so the rule is read from the detail loaded for every id.
   *
   * A saved or restored team from before this rule can hold one: it is marked on its slot, never
   * removed, because the team is the reader's.
   */
  public isSupportOnlyTeamCharacter(character: Pick<CharacterListItem, 'id'> | null): boolean {
    return character
      ? isSupportOnlyCharacter(this.allCharacterDetailsById().get(character.id))
      : false;
  }

  private resolveSelectedTeamSlotDetails(): Array<CharacterDetailRecord | null> {
    const characterDetailsById = this.allCharacterDetailsById();

    return this.selectedTeamSlots().map((slot) =>
      slot ? (characterDetailsById.get(slot.id) ?? null) : null,
    );
  }

  private resolveCharacterBoxById(characterBoxId: string | null): CharacterBox | null {
    if (!characterBoxId) {
      return null;
    }

    return this.characterBoxes().find((box) => box.id === characterBoxId) ?? null;
  }

  private normalizeCharacterBoxId(value: string | null | undefined): string | null {
    const normalizedBoxId = typeof value === 'string' ? value.trim() : '';

    if (!normalizedBoxId) {
      return null;
    }

    return this.resolveCharacterBoxById(normalizedBoxId)?.id ?? null;
  }

  private clearMissingSelectedCharacterBox(): void {
    if (this.selectedCharacterBoxId() && !this.selectedCharacterBox()) {
      this.selectedCharacterBoxId.set(null);
    }
  }

  private buildCharacterBoxSupportText(box: CharacterBox | null): string {
    if (!this.characterBoxes().length) {
      return this.t('filters.characterBox.support.noBoxes');
    }

    /*
     * "All characters" carries no support line. It used to read "Use every
     * character in the local dataset.", which restated the option's own label
     * and cost a row of the filter panel to do it - reported by the owner as
     * meaningless (ClickUp 869exeh57). The other three branches stay: they each
     * say something the label does not.
     */
    if (!box) {
      return '';
    }

    if (this.favoritesOnly()) {
      return this.t('filters.characterBox.support.withFavorites', {
        count: this.countCharacterBoxFavorites(box),
        total: box.characterIds.length,
      });
    }

    return this.t('filters.characterBox.support.withCount', {
      count: box.characterIds.length,
    });
  }

  private countCharacterBoxFavorites(box: CharacterBox): number {
    const favoriteIdSet = new Set(this.favoriteIds());

    return box.characterIds.filter((characterId) => favoriteIdSet.has(characterId)).length;
  }

  /**
   * 869f13c5c. `?captain=<id>` is "See who this Captain boosts" on a character page: it starts a
   * fresh team with that character as Captain, the way `?teamId=` opens a saved one. It runs first,
   * so when both arrive the saved team loads over it - `?teamId=` always wins. An id that is not a
   * character with a Captain Ability is dropped, leaving whatever the reader had on screen.
   */
  private async applyCaptainFromRoute(): Promise<void> {
    const rawCaptainId = this.route.snapshot.queryParamMap.get('captain')?.trim() ?? '';

    if (!rawCaptainId.length) {
      return;
    }

    const captainId = /^\d+$/u.test(rawCaptainId) ? Number(rawCaptainId) : Number.NaN;
    const captain = this.allCaptains().find((record) => record.id === captainId) ?? null;

    if (captain) {
      this.selectedTeamSlots.set(
        Array.from({ length: CAPTAIN_COVERAGE_TEAM_SLOT_COUNT }, (_value, index) =>
          index === 0 ? captain : null,
        ),
      );
      this.teamName.set(this.i18n.translate('common.defaults.newCrew'));
      this.persistTeamDraft();
      this.currentTeamId.set(null);
      this.saveFeedbackError.set('');
      this.saveUiLocked.set(false);
      this.searchTerm.set('');
      this.selectedCaptainDetail.set(captain);
    }

    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { captain: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private async applySavedTeamFromRoute(): Promise<void> {
    const teamId = this.route.snapshot.queryParamMap.get('teamId')?.trim() ?? '';

    if (!teamId.length) {
      return;
    }

    await this.userState.readySavedTeams();
    const team = this.userState.getSavedTeamById(teamId);

    if (!team) {
      await this.clearSavedTeamQueryParam();
      return;
    }

    this.loadSavedTeamDraft(team);
    await this.clearSavedTeamQueryParam();
  }

  private loadSavedTeamDraft(team: SavedTeam): void {
    const characterDetailsById = this.allCharacterDetailsById();
    const sourceSlotIndexes = [0, 1, 2, 3, 4, 5];
    const selectedSlots = sourceSlotIndexes.map((slotIndex) => {
      const characterId = team.slots[slotIndex];

      return typeof characterId === 'number'
        ? (characterDetailsById.get(characterId) ?? null)
        : null;
    });
    const captain = selectedSlots[0] ?? null;

    this.selectedTeamSlots.set(selectedSlots);
    this.teamName.set(team.name);
    this.persistTeamDraft();
    this.currentTeamId.set(null);
    this.saveFeedbackError.set('');
    this.saveUiLocked.set(false);
    this.searchTerm.set('');
    this.selectedCaptainDetail.set(captain);
  }

  private async clearSavedTeamQueryParam(): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  /**
   * An EMPTY Friend Captain seat is recorded as empty, not as the Captain.
   *
   * This used to write `slots[1]?.id ?? captainId`, and on reload that is
   * indistinguishable from a reader who deliberately put the same character in
   * both leader seats - which is legal, and whose boost counts twice. So
   * `combineLeaderCaptainCoverageBoosts` folded the Captain's multiplier into
   * itself and a card that read `ATK:2` before saving read `ATK:4` after: the
   * same team, the same screen, a different number, with nothing on screen to
   * explain it.
   *
   * The game does not require a Friend Captain, so an empty seat contributes
   * x1. `SavedTeam.slots` is `Array<number | null>` and every reader already
   * handles a null seat, so `null` IS the explicit record - there is nothing to
   * infer and nothing to compare against `slots[0]`. Teams saved before this
   * keep their literal Captain id in seat 1, which now reads as the deliberate
   * same-character choice it is indistinguishable from; only new saves record
   * the empty seat.
   */
  private buildSavedTeamSlots(): Array<number | null> {
    const slots = this.selectedTeamSlots();

    return [
      slots[0]?.id ?? null,
      slots[1]?.id ?? null,
      slots[2]?.id ?? null,
      slots[3]?.id ?? null,
      slots[4]?.id ?? null,
      slots[5]?.id ?? null,
    ];
  }

  /**
   * Opening a character detail page leaves the tabs subtree entirely - the
   * route is root-level - so the half-built team would be gone on the way back.
   * It is parked in session storage instead, which lives exactly as long as the
   * tab does and never follows the reader into a new session.
   */
  private persistTeamDraft(): void {
    const slots = this.selectedTeamSlots().map((slot) => slot?.id ?? null);
    const maxTotalCost = this.maxTotalCost();
    const filterDraft = this.buildFilterDraft();

    try {
      // An empty team is only worth forgetting when there is no cap either. The
      // budget panel sits ABOVE the results, so typing a cap before picking
      // anyone is the natural order - and dropping the draft here was silently
      // throwing that cap away on the trip to a character's detail page.
      if (
        slots.every((id) => id === null) &&
        maxTotalCost === null &&
        isEmptyCharacterFilterDraft(filterDraft)
      ) {
        sessionStorage.removeItem(CAPTAIN_COVERAGE_TEAM_DRAFT_KEY);
        return;
      }

      sessionStorage.setItem(
        CAPTAIN_COVERAGE_TEAM_DRAFT_KEY,
        JSON.stringify({
          slots,
          teamName: this.teamName(),
          // The cap decides who fits a seat, so a draft that restores the team
          // without it restores a team whose slots start refusing characters
          // for a reason the reader can no longer see.
          maxTotalCost,
          // 869f127c9. In the same key as the team, not a second one: two keys
          // means two write paths and a state where the team comes back under
          // filters that did not, which reads as the page losing the team.
          filters: filterDraft,
        }),
      );
    } catch {
      // Private browsing and storage-blocked contexts throw here. A draft that
      // cannot be parked is not a reason to break the page.
    }
  }

  /** Every filter the page can restore, read once so the write path has one source. */
  private buildFilterDraft(): CharacterFilterDraft {
    return {
      searchTerm: this.searchTerm(),
      typeFacet: this.typeFacet(),
      classFacet: this.classFacet(),
      coverageCostRange: this.coverageCostRange(),
      sortMode: this.selectedSortMode(),
      idOrder: this.selectedIdOrder(),
      favoritesOnly: this.favoritesOnly(),
      hideFavorites: this.hideFavorites(),
      requireSuperTandemPresence: this.requireSuperTandemPresence(),
      requireSuperTypesClassesPresence: this.requireSuperTypesClassesPresence(),
      requiredTierNumbers: this.requiredTierNumbers(),
      characterTagSetSelection: this.characterTagSetSelection(),
      abilityTagSetSelection: this.tagSetSelection(),
      selectedCharacterBoxId: this.selectedCharacterBoxId(),
    };
  }

  /**
   * Applies exactly the fields the stored draft held a usable value for, leaving this build's own
   * defaults standing everywhere else. Runs BEFORE the first result pass, so the reader never sees
   * an unfiltered list flash into a filtered one.
   */
  private applyFilterDraft(value: unknown): void {
    const draft = parseCharacterFilterDraft(value);

    if (draft.searchTerm !== undefined) {
      this.searchTerm.set(draft.searchTerm);
    }

    if (draft.typeFacet) {
      this.typeFacet.set(draft.typeFacet);
    }

    if (draft.classFacet) {
      this.classFacet.set(draft.classFacet);
    }

    if (draft.coverageCostRange) {
      this.coverageCostRange.set(draft.coverageCostRange);
    }

    if (draft.sortMode) {
      this.selectedSortMode.set(draft.sortMode);
    }

    if (draft.idOrder) {
      this.selectedIdOrder.set(draft.idOrder);
    }

    if (draft.favoritesOnly !== undefined) {
      this.favoritesOnly.set(draft.favoritesOnly);
    }

    if (draft.hideFavorites !== undefined) {
      this.hideFavorites.set(draft.hideFavorites);
    }

    if (draft.requireSuperTandemPresence !== undefined) {
      this.requireSuperTandemPresence.set(draft.requireSuperTandemPresence);
    }

    if (draft.requireSuperTypesClassesPresence !== undefined) {
      this.requireSuperTypesClassesPresence.set(draft.requireSuperTypesClassesPresence);
    }

    if (draft.requiredTierNumbers) {
      this.requiredTierNumbers.set(draft.requiredTierNumbers);
    }

    if (draft.characterTagSetSelection) {
      // Through the apply path, not the signal: the flat `selectedCharacterTags` mirror is
      // re-derived there, and setting the signal alone would leave the two disagreeing.
      this.applyCharacterTagSetSelection(draft.characterTagSetSelection);
    }

    if (draft.abilityTagSetSelection) {
      this.tagSetSelection.set(draft.abilityTagSetSelection);
    }

    if (draft.selectedCharacterBoxId !== undefined) {
      this.selectedCharacterBoxId.set(draft.selectedCharacterBoxId);
    }
  }

  /** Only runs when nothing was loaded from `?teamId=`, which always wins. */
  private restoreTeamDraft(): void {
    let parsed: {
      slots?: Array<number | null>;
      teamName?: string;
      maxTotalCost?: number | null;
      filters?: unknown;
    } | null = null;

    try {
      const raw = sessionStorage.getItem(CAPTAIN_COVERAGE_TEAM_DRAFT_KEY);
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }

    if (!parsed) {
      return;
    }

    /*
     * 869f127c9. Filters are restored INDEPENDENTLY of the team, and before the team's own guards.
     * A reader who arrived with `?teamId=` - or who already has a half-built team on screen - kept
     * assembling the same expensive filter set, and every early return below would have thrown it
     * away while claiming to be about the team.
     */
    this.applyFilterDraft(parsed.filters);

    if (this.selectedTeamSlots().some(Boolean)) {
      return;
    }

    if (!Array.isArray(parsed.slots)) {
      return;
    }

    const charactersById = new Map(
      this.allCharacters().map((character) => [character.id, character]),
    );
    const slots = Array.from({ length: CAPTAIN_COVERAGE_TEAM_SLOT_COUNT }, (_value, index) => {
      const id = parsed?.slots?.[index];

      return typeof id === 'number' ? (charactersById.get(id) ?? null) : null;
    });

    // A cap with no team is still worth restoring - it is what the reader typed.
    if (typeof parsed.maxTotalCost === 'number') {
      this.maxTotalCost.set(parsed.maxTotalCost);
    }

    if (!slots.some(Boolean)) {
      return;
    }

    this.selectedTeamSlots.set(slots);

    if (typeof parsed.teamName === 'string' && parsed.teamName.length) {
      this.teamName.set(parsed.teamName);
    }


    const captain = slots[0];

    if (captain) {
      this.selectedCaptainDetail.set(this.allCharacterDetailsById().get(captain.id) ?? null);
    }
  }

  private clearSavedTeamDraftState(): void {
    this.currentTeamId.set(null);
    this.saveFeedbackError.set('');
  }

  private buildMatchedAbilityBadges(
    abilities: readonly NormalizedBuilderAbility[],
    requirements: readonly AutoBuildAbilityRequirement[],
  ): CaptainCoverageAbilityBadgeView[] {
    if (!requirements.length) {
      return [];
    }

    const badges: CaptainCoverageAbilityBadgeView[] = [];
    const seen = new Set<string>();
    const requirementList = [...requirements];

    for (const ability of abilities) {
      if (!matchesAnyAbilityRequirement(ability, requirementList)) {
        continue;
      }

      const key = [
        ability.key,
        ability.source,
        ability.minTurns ?? 'none',
        ability.slotTokens.join(','),
        ability.coverageMode ?? 'explicit',
      ].join('|');

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      badges.push({
        key,
        label: this.formatAbilityBadgeLabel(ability),
      });
    }

    return badges;
  }

  private countMatchedAbilityRequirements(
    abilities: readonly NormalizedBuilderAbility[],
    requirements: readonly AutoBuildAbilityRequirement[],
  ): number {
    if (!requirements.length || !abilities.length) {
      return 0;
    }

    const matchedRequirementIds = new Set<string>();

    for (const requirement of requirements) {
      if (!abilities.some((ability) => matchesAbilityRequirement(ability, requirement))) {
        continue;
      }

      matchedRequirementIds.add(buildAbilityRequirementIdentity(requirement));
    }

    return matchedRequirementIds.size;
  }

  private formatAbilityBadgeLabel(ability: NormalizedBuilderAbility): string {
    const metadata: string[] = [];

    if (ability.minTurns !== null) {
      metadata.push(
        this.i18n.translate('characterAbilityGroups.metadata.turns', {
          count: ability.minTurns,
        }),
      );
    }

    if (ability.slotTokens.length) {
      metadata.push(ability.slotTokens.join('/'));
    }

    const metadataSuffix = metadata.length ? ` (${metadata.join(', ')})` : '';

    return `${this.formatAbilitySourceLabel(ability.source)}: ${ability.label}${metadataSuffix}`;
  }

  private formatAbilitySourceLabel(source: AutoBuildAbilitySource): string {
    return this.i18n.translate(`characterAbilityGroups.sources.${source}`);
  }

  private normalizeOptions(values: string[]): string[] {
    return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort((left, right) =>
      left.localeCompare(right),
    );
  }

  private async loadAvailableCharacterTags(): Promise<string[]> {
    if (typeof this.repository.getAvailableCharacterTags !== 'function') {
      return [];
    }

    try {
      return await this.repository.getAvailableCharacterTags();
    } catch {
      return [];
    }
  }

  private resolveStringInput(input: string | CustomEvent<{ value?: string | null }>): string {
    return typeof input === 'string' ? input : (input.detail.value ?? '');
  }

  private resolveCostInput(
    input: string | number | null | CustomEvent<{ value?: string | number | null }>,
  ): string | number | null {
    return typeof input === 'object' && input !== null && 'detail' in input
      ? (input.detail.value ?? null)
      : input;
  }

    private t(key: string, params?: Record<string, string | number>): string {
    return this.i18n.translate(`captain-coverage.${key}`, params);
  }
}

/**
 * 1amndjnucfk. A Captain with a "Boosted Ability:" has distinct normal and Boosted numbers on its
 * tier chips, so its card shows the numbers of the tier you pressed. The build marks the Boosted
 * tiers; this replaced a list of four ids (#3370-#3372, #3418) that left the others out. #2919 and
 * #3300 hold theirs only in the combined form, which the chips do not read (`entries[0]` only).
 */
function getSelectedEventBonusTiers(
  leader: CharacterDetailRecord | null,
  requiredTiers: readonly number[],
): CharacterCaptainAbilityCoverageTier[] {
  if (!leader || !requiredTiers.length) {
    return [];
  }
  const tiers = getCaptainCoverageTiers(leader);
  if (!tiers.some(isBoostedAbilityCoverageTier)) {
    return [];
  }
  return tiers.filter(({ tier }) => requiredTiers.includes(tier));
}

function tierCoversCard(
  leader: CharacterDetailRecord,
  tier: CharacterCaptainAbilityCoverageTier,
  target: CaptainCoverageFilterTarget,
): boolean {
  return matchesCaptainCoverageRequiredTiers(
    leader,
    target.character,
    [tier.tier],
    target.detail?.detail.characterTags,
  );
}

/**
 * The numbers a tier gives a card it covers. 1amndjnucfk (owner, 2026-12-08): a number the tier
 * lacks comes from the tier of the same state (normal or Boosted) without a condition of its own,
 * when that tier covers the card. Since 1amndjnudcc the build writes the HP in the tier itself when
 * every character the tier boosts gets it (#4034 and #4075, Tiers 3 and 4). The page still lends the
 * HP that only some of them get, card by card, which a tier cannot hold.
 */
function readTierBoosts(
  leader: CharacterDetailRecord,
  tier: CharacterCaptainAbilityCoverageTier,
  target: CaptainCoverageFilterTarget,
): CaptainCoverageBoosts {
  if (tier.hpBoost !== undefined && tier.atkBoost !== undefined) {
    return { hp: tier.hpBoost, atk: tier.atkBoost };
  }
  const boosted = isBoostedAbilityCoverageTier(tier);
  const base = getCaptainCoverageTiers(leader).find((other) =>
    other !== tier &&
    isBoostedAbilityCoverageTier(other) === boosted &&
    !other.teamConditions.length &&
    !other.fieldConditions.length &&
    // A Boosted tier's one trigger is its state; any other trigger is a condition.
    other.triggerConditions.length === (boosted ? 1 : 0) &&
    tierCoversCard(leader, other, target));
  return { hp: tier.hpBoost ?? base?.hpBoost ?? 0, atk: tier.atkBoost ?? base?.atkBoost ?? 0 };
}

/** The card has one pair of numbers: the strongest ATK, and the higher HP on a tie. */
function isStrongerBoost(boosts: CaptainCoverageBoosts, best: CaptainCoverageBoosts | null): boolean {
  return !best || boosts.atk > best.atk || (boosts.atk === best.atk && boosts.hp > best.hp);
}

/**
 * The strongest pressed tier that covers the card, with the Friend Captain's boost for that tier
 * (owner rule, 2026-12-05). 1amndjnucfk: the highest tier number is not always the strongest -
 * #2996's Tier 2 is the Boosted ATK x5, its Tier 3 the normal x3 with a beneficial orb.
 */
function resolveSelectedEventCardBoosts(
  captain: CharacterDetailRecord,
  selectedTiers: readonly CharacterCaptainAbilityCoverageTier[],
  target: CaptainCoverageFilterTarget,
  friendBonusFor: (
    state: CaptainCoverageFilterTarget,
    captainTier: CharacterCaptainAbilityCoverageTier,
  ) => CaptainCoverageBoosts | null,
): { boosts: CaptainCoverageBoosts; forms: Array<string | null> } {
  let best: CaptainCoverageBoosts | null = null;
  let winningForms: Array<string | null> = [];
  const forms = target.character.forms ?? [];
  // A VS unit can use either side. Dual units can also play in their combined state.
  const onlyVsSides = forms.length > 0 && target.detail && hasOnlyVsCaptainAbilitySides(target.detail);
  const playableForms = onlyVsSides ? forms : [null, ...forms];
  for (const form of playableForms) {
    const character = projectCaptainCoverageForm(target.character, form, 'form');
    const state = { ...target, character, form };
    let formBest: CaptainCoverageBoosts | null = null;
    for (const tier of selectedTiers) {
      if (!tierCoversCard(captain, tier, state)) {
        continue;
      }
      const primary = readTierBoosts(captain, tier, state);
      const friend = friendBonusFor(state, tier);
      const total = friend ? combineLeaderCaptainCoverageBoosts([primary, friend]) : primary;
      if (isStrongerBoost(total, formBest)) {
        formBest = total;
      }
    }
    if (!formBest) {
      continue;
    }

    if (isStrongerBoost(formBest, best)) {
      best = formBest;
      winningForms = [form?.name ?? null];
    } else if (best && formBest.atk === best.atk && formBest.hp === best.hp) {
      winningForms.push(form?.name ?? null);
    }
  }
  return {
    boosts: best ?? { hp: 0, atk: 0 },
    forms: winningForms.length === playableForms.length ? [] : winningForms,
  };
}

function isCaptainCoverageSortMode(
  value: string | null | undefined,
): value is CaptainCoverageSortMode {
  return (
    value === 'catalog' ||
    value === 'captainAtkBoost' ||
    value === 'captainAverageBoost' ||
    value === 'captainHpBoost' ||
    value === 'nameAsc' ||
    value === 'nameDesc'
  );
}

function normalizeCharacterIdOrder(value: string | null | undefined): CharacterIdOrder {
  return value === 'oldest' ? 'oldest' : 'newest';
}

function createEmptyTeamSlots(): Array<CharacterListItem | null> {
  return Array.from({ length: CAPTAIN_COVERAGE_TEAM_SLOT_COUNT }, () => null);
}

function normalizeCostValue(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) && parsedValue >= 0 ? parsedValue : null;
}
