import { Component, type OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { type ViewWillEnter } from '@ionic/angular';
import { IonIcon, IonInput, IonModal, IonSearchbar, IonSelect, IonTextarea } from '@ionic/angular';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonMenuButton } from '@ionic/angular/ion-menu-button';
import { IonSelectOption } from '@ionic/angular/ion-select-option';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import {
  isEmptyCharacterFilterDraft,
  parseCharacterFilterDraft,
  type CharacterFilterDraft,
} from '../../core/services/character-filter-draft.utils';
import {
  alertCircleOutline,
  boatOutline,
  checkmarkCircleOutline,
  closeOutline,
  createOutline,
  funnelOutline,
  peopleOutline,
  trashOutline,
} from 'ionicons/icons';

import {
  type AbilityFilterTagSetSelection,
  type AutoBuildAbilityCatalog,
  type AutoBuildAbilityCatalogItem,
  type AutoBuildAbilityRequirement,
  type NormalizedBuilderAbility,
} from '../../core/models/auto-team-builder-ability.models';
import { type AutoBuildCaptainBranchMode } from '../../core/models/auto-team-builder.models';
import {
  type CharacterDetailRecord,
  type CharacterFacetSelection,
  type CharacterTagSetSelection,
  type DatasetManifest,
  type SavedTeam,
  type ShipRecord,
} from '../../core/models/optc.models';
import { AppI18nService } from '../../core/services/app-i18n.service';
import {
  cloneCharacterFacetSelection,
  createEmptyCharacterFacetSelection,
  isCharacterFacetSelectionEmpty,
  matchesCharacterFacet,
  toDetailedQueryFacetFields,
} from '../../core/services/character-facet-filter.utils';
import {
  resolveCaptainTeamConditionStatus,
  type CaptainTeamConditionStatus,
} from '../../core/services/captain-team-condition-status.utils';
import {
  isVsCaptainCoverageBranchCaptain,
  prefersCaptainCoverageSideByDefault,
  resolveCaptainCoverageBranchDisplay,
  resolveCaptainCoverageBranchOptions,
} from '../../core/services/captain-coverage.utils';
import { maySlotHoldCharacter } from '../../core/services/character-party-conflict-keys.utils';
import { isSupportOnlyCharacter } from '../../core/grammar/support-only-character';
import {
  matchesCharacterSearchTerm,
  toCharacterSearchTerm,
} from '../../core/grammar/character-search-text';
import {
  compareCharactersByPowerFirst,
  OptcRepositoryService,
} from '../../core/services/optc-repository.service';
import {
  cloneAbilityFilterTagSetSelection,
  countTagSetRequirements,
  createEmptyAbilityFilterTagSetSelection,
  resolveTagSetSelectionMatchingCharacterIds,
} from '../../core/services/ability-filter-tag-set.utils';
import {
  buildCharacterTagMatchIndex,
  cloneCharacterTagSetSelection,
  countCharacterTagSetTags,
  countPopulatedCharacterTagSets,
  createEmptyCharacterTagSetSelection,
  matchesCharacterTagSets,
} from '../../core/services/character-tag-set.utils';
import {
  getAbilityCatalogItemsByCategory,
  getCaptainAbilityCatalogItems,
  intersectAbilityMatchingCharacterIds,
  isCaptainAbilityRequirement,
} from '../../core/services/special-ability-filter.utils';
import { UserStateService } from '../../core/services/user-state.service';
import {
  resolveSavedTeamFromShareInput,
  resolveSavedTeamsImportDiagnostic,
  SAVED_TEAM_SHARE_QUERY_PARAM,
} from '../saved-teams/saved-teams-transfer.utils';
import {
  AbilityFilterRailComponent,
  type AbilityFilterRailCategory,
  type AbilityFilterRailItem,
} from '../../shared/ability-filter-rail/ability-filter-rail.component';
import {
  AbilityTagSetPickerComponent,
  type AbilityTagSetPickerSection,
} from '../../shared/ability-tag-set-picker/ability-tag-set-picker.component';
import { CaptainTeamConditionStatusComponent } from '../../shared/captain-team-condition-status/captain-team-condition-status.component';
import { CharacterFacetFilterComponent } from '../../shared/character-facet-filter/character-facet-filter.component';
import { FormClassMarkerComponent } from '../../shared/character-facet-filter/form-class-marker.component';
import {
  CharacterTagSetPickerComponent,
  type CharacterTagMatchIndex,
} from '../../shared/character-tag-set-picker/character-tag-set-picker.component';
import { resolveCrewSeatAbilities } from '../../core/services/captain-condition-abilities.utils';
import { TeamCoverageSummaryComponent } from '../../shared/team-coverage-summary/team-coverage-summary.component';
import { CharacterAbilityGroupsComponent } from '../../shared/character-ability-groups/character-ability-groups.component';
import { ShipPickerComponent } from '../../shared/ship-picker/ship-picker.component';
import {
  applyIonicModalDialogLabel,
  applyIonicModalDialogLabelToElement,
} from '../../shared/a11y/ionic-modal-dialog-label.utils';
import {
  ManualTeamBuilderPickerPanelComponent,
  ManualTeamBuilderWorkbenchPanelComponent,
} from './manual-team-builder-style-panels.component';
import { formattingLanguage } from '../../core/i18n/app-locale-format';

const MANUAL_TEAM_SLOT_COUNT = 6;
const MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX = 1;
const MANUAL_TEAM_FIRST_SUB_SLOT_INDEX = 2;
/** Captain, Sub 1-4, then the Friend Captain - optional, so last - the guided build's own order. */
const MANUAL_TEAM_NEXT_SLOT_ORDER: readonly number[] = [0, 2, 3, 4, 5, 1];

/** The first empty seat in fill order, or null when the team is full (869exmkad). */
export function resolveNextManualTeamSlotIndex(
  slots: readonly (CharacterDetailRecord | null)[],
): number | null {
  return MANUAL_TEAM_NEXT_SLOT_ORDER.find((index) => !slots[index]) ?? null;
}

/*
 * The candidate list is served by two interchangeable paths: the repository
 * query, and `loadTagFilteredCandidates` the moment a character-tag filter is
 * set. Both the sort and the cap live here, as one constant each, so the two
 * paths cannot answer the same filter with a different list. `sortMode:
 * 'powerFirst'` and `compareCharactersByPowerFirst` are the query-side and
 * in-memory halves of one ordering, owned by the repository.
 */
const MANUAL_TEAM_CANDIDATE_SORT_MODE = 'powerFirst' as const;

/**
 * 869f127c9. The picker's filters are as expensive to assemble as Captain Coverage's and were
 * thrown away just as completely - this page persisted nothing at all. Session-scoped for the same
 * reason: this is how the reader is looking at the candidate list right now.
 */
const MANUAL_TEAM_FILTER_DRAFT_KEY = 'optc.manualTeamBuilder.filterDraft';
const MANUAL_TEAM_CANDIDATE_LIMIT = 48;
type ManualTeamAbilityFilterCategory = AbilityFilterRailCategory;

/** Picker section narrowed to the rail categories this page exposes. */
interface ManualTeamAbilityTagSetSection extends AbilityTagSetPickerSection {
  category: ManualTeamAbilityFilterCategory;
}

interface ManualTeamCandidateCardView {
  character: CharacterDetailRecord;
  subtitle: string;
  isAssignedToActiveSlot: boolean;
  isAssignedToAnotherSlot: boolean;
  isAssignableToActiveSlot: boolean;
  /** Already in the crew, so the active sub slot refuses it; supportLabel says so. */
  repeatsCrewMember: boolean;
  /** 869f6td4p. Support-only, so no crew slot takes it at all; supportLabel says so. */
  supportOnly: boolean;
  actionLabel: string;
  supportLabel: string | null;
}

interface ManualTeamSummaryMetricView {
  key: string;
  label: string;
  value: string;
  support: string | null;
}

interface ManualTeamValidationMessageView {
  key: string;
  title: string;
  copy: string;
  tone: 'warning' | 'error';
}

interface ManualTeamCaptainBranchOptionView {
  mode: AutoBuildCaptainBranchMode;
  label: string;
  selected: boolean;
}

interface ManualTeamCaptainScopeChipView {
  key: string;
  label: string;
}

interface ManualTeamDragState {
  characterId: number;
  sourceSlotIndex: number | null;
}

function createEmptyManualTeamSlots(): Array<CharacterDetailRecord | null> {
  return Array.from({ length: MANUAL_TEAM_SLOT_COUNT }, () => null);
}

@Component({
  selector: 'app-manual-team-builder-page',
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonMenuButton,
    IonModal,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    AbilityFilterRailComponent,
    AbilityTagSetPickerComponent,
    CaptainTeamConditionStatusComponent,
    CharacterFacetFilterComponent,
    FormClassMarkerComponent,
    TeamCoverageSummaryComponent,
    CharacterAbilityGroupsComponent,
    CharacterTagSetPickerComponent,
    ManualTeamBuilderPickerPanelComponent,
    ManualTeamBuilderWorkbenchPanelComponent,
    RouterLink,
    ShipPickerComponent,
    TranslocoDirective,
    TranslocoPipe,
  ],
  templateUrl: './manual-team-builder.page.html',
  styleUrl: './manual-team-builder.page.scss',
})
export class ManualTeamBuilderPage implements OnInit, ViewWillEnter {
  public readonly loading = signal(true);
  public readonly slots = signal<Array<CharacterDetailRecord | null>>(createEmptyManualTeamSlots());
  /**
   * Each seat's abilities in this crew (869fhvfva): its own, plus a special effect that needs a
   * captain when the Captain or Friend Captain seat meets it - Cora's 20-turn Despair cure under a
   * Corazon captain.
   */
  public readonly slotAbilities = computed(() =>
    this.slots().map((_slot, index) => resolveCrewSeatAbilities(this.slots(), index)),
  );
  public readonly selectedSlotIndex = signal(0);
  public readonly searchTerm = signal('');
  public readonly candidates = signal<CharacterDetailRecord[]>([]);
  public readonly pickerModalOpen = signal(false);
  /** The presented picker, so its dialog name can follow the slot it moves to (869exmkad). */
  private characterPickerElement: HTMLElement | null = null;
  public readonly shipPickerOpen = signal(false);
  public readonly teamName = signal('');
  public readonly notes = signal('');
  public readonly currentTeamId = signal<string | null>(null);
  public readonly saveUiLocked = signal(false);
  public readonly saveFeedbackError = signal('');
  public readonly sharedTeamFeedbackError = signal('');
  public readonly sharedTeamFeedbackDetails = signal<string[]>([]);
  public readonly selectedShipId = signal<number | null>(null);
  public readonly maxTotalCost = signal<number | null>(null);
  public readonly ships = signal<ShipRecord[]>([]);
  public readonly summary = signal<DatasetManifest | null>(null);
  public readonly abilityCatalog = signal<AutoBuildAbilityCatalog | null>(null);
  public readonly availableCharacterTags = signal<string[]>([]);
  /**
   * Flat value list + one match mode, for both candidate paths. The page keeps
   * the facets in host state so `clearCandidateFilters()` and `resetPage()` can
   * clear them; the control mirrors a reset back through its `selection` input.
   */
  public readonly typeFacet = signal<CharacterFacetSelection>(createEmptyCharacterFacetSelection());
  public readonly classFacet = signal<CharacterFacetSelection>(
    createEmptyCharacterFacetSelection(),
  );
  public readonly characterTagSetSelection = signal<CharacterTagSetSelection>(
    createEmptyCharacterTagSetSelection(),
  );
  public readonly characterTagSetPickerOpen = signal(false);
  /** Lazily built `tag -> character ids`; `null` hides the picker's tallies. */
  public readonly characterTagMatchIndex = signal<CharacterTagMatchIndex | null>(null);
  public readonly candidateMinCost = signal<number | null>(null);
  public readonly candidateMaxCost = signal<number | null>(null);
  public readonly tagSetPickerOpen = signal(false);
  public readonly tagSetSelection = signal<AbilityFilterTagSetSelection>(
    createEmptyAbilityFilterTagSetSelection(),
  );
  public readonly candidatesLoading = signal(false);
  public readonly dragState = signal<ManualTeamDragState | null>(null);
  public readonly activeDropSlotIndex = signal<number | null>(null);
  public readonly invalidDropSlotIndex = signal<number | null>(null);
  public readonly dragFeedbackMessage = signal('');
  public readonly captainBranchModes = signal<Record<number, AutoBuildCaptainBranchMode | null>>({
    0: null,
    1: null,
  });
  public readonly favoriteShipIds;

  public readonly availableTypes = computed(() => this.summary()?.availableTypes ?? []);
  public readonly availableClasses = computed(() => this.summary()?.availableClasses ?? []);
  public readonly characterTagFilterCount = computed(() =>
    countCharacterTagSetTags(this.characterTagSetSelection()),
  );
  public readonly characterTagFilterGroupCount = computed(() =>
    countPopulatedCharacterTagSets(this.characterTagSetSelection()),
  );
  /**
   * Trigger-button copy. A single tag is named outright — the whole filter fits
   * on the button — and anything larger degrades to counts, with the group
   * tally added only once the sets actually mean something.
   */
  public readonly characterTagFilterLabel = computed(() => {
    const tagCount = this.characterTagFilterCount();

    if (tagCount === 0) {
      return this.t('picker.filters.characterTags.any');
    }

    if (tagCount === 1) {
      return this.characterTagSetSelection().sets.find((set) => set.tags.length > 0)?.tags[0] ?? '';
    }

    const groupCount = this.characterTagFilterGroupCount();

    return groupCount > 1
      ? this.t('picker.filters.characterTags.groupSummary', {
          count: tagCount,
          groups: groupCount,
        })
      : this.t('picker.filters.characterTags.summary', { count: tagCount });
  });
  /** The search counts: a picker emptied by a search alone used to leave "Clear filters" disabled. */
  public readonly hasActiveCandidateFilters = computed(
    () =>
      this.searchTerm().length > 0 ||
      !isCharacterFacetSelectionEmpty(this.typeFacet()) ||
      !isCharacterFacetSelectionEmpty(this.classFacet()) ||
      this.characterTagFilterCount() > 0 ||
      this.candidateMinCost() !== null ||
      this.candidateMaxCost() !== null ||
      countTagSetRequirements(this.tagSetSelection()) > 0,
  );
  /**
   * Stable-identity view of the whole catalog. `getCatalogAbilityIndex` caches by
   * array identity, so rebuilding this per keystroke would turn every O(1) lookup
   * back into a full catalog scan.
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
  /** Rail order sections for the single tag-set modal every chip opens. */
  public readonly abilityTagSetSections = computed<ManualTeamAbilityTagSetSection[]>(() => [
    {
      category: 'captainAbility',
      label: this.t('picker.filters.captainAbility.eyebrow'),
      items: this.availableCaptainAbilityCatalogItems(),
      captainAbility: true,
    },
    {
      category: 'special',
      label: this.t('picker.filters.special.eyebrow'),
      items: this.availableSpecialAbilityCatalogItems(),
    },
    {
      category: 'crewmate',
      label: this.t('picker.filters.crewmate.eyebrow'),
      items: this.availableCrewmateAbilityCatalogItems(),
    },
    {
      category: 'potential',
      label: this.t('picker.filters.potential.eyebrow'),
      items: this.availablePotentialAbilityCatalogItems(),
    },
    {
      category: 'support',
      label: this.t('picker.filters.support.eyebrow'),
      items: this.availableSupportAbilityCatalogItems(),
    },
  ]);
  /** Catalog key to rail category, so a requirement can be counted and cleared per chip. */
  private readonly abilityFilterCategoryByKey = computed(() => {
    const categories = new Map<string, ManualTeamAbilityFilterCategory>();

    for (const section of this.abilityTagSetSections()) {
      if (section.category === 'captainAbility') {
        continue;
      }

      for (const item of section.items) {
        categories.set(item.key, section.category);
      }
    }

    return categories;
  });
  /** How many requirements of each category the selection holds, across every set. */
  public readonly abilityFilterCategoryCounts = computed<
    Record<ManualTeamAbilityFilterCategory, number>
  >(() => {
    const counts: Record<ManualTeamAbilityFilterCategory, number> = {
      captainAbility: 0,
      special: 0,
      crewmate: 0,
      potential: 0,
      support: 0,
    };

    for (const set of this.tagSetSelection().sets) {
      for (const requirement of set.requirements) {
        const category = this.resolveAbilityFilterCategory(requirement);

        if (category) {
          counts[category] += 1;
        }
      }
    }

    return counts;
  });
  public readonly abilityFilterCharacterIds = computed(() =>
    resolveTagSetSelectionMatchingCharacterIds(this.tagSetSelection(), this.allCatalogItems()),
  );
  public readonly abilityFilterRailItems = computed<AbilityFilterRailItem[]>(() => {
    const counts = this.abilityFilterCategoryCounts();

    return this.abilityTagSetSections().map((section) => ({
      category: section.category,
      label: section.label,
      count: counts[section.category],
      disabled: !section.items.length,
    }));
  });
  public readonly candidateFilterErrorLabel = computed(() => {
    const min = this.candidateMinCost();
    const max = this.candidateMaxCost();

    return min !== null && max !== null && min > max
      ? this.t('picker.filters.costError', { min, max })
      : '';
  });
  public readonly filledSlotCount = computed(() => this.slots().filter(Boolean).length);
  /**
   * One line under the builder header (869exmkr2): what is filled and what is missing, at the top.
   * The same facts sat only in the side panel, which drops below all six slots on narrower
   * screens. The Friend Captain reads "optional" - a team needs none (owner, 2026-09-08).
   */
  public readonly teamStatusLine = computed(() => {
    const slots = this.slots();
    const missingSubCount = slots
      .slice(MANUAL_TEAM_FIRST_SUB_SLOT_INDEX, MANUAL_TEAM_SLOT_COUNT)
      .filter((slot) => !slot).length;
    const maxTotalCost = this.maxTotalCost();

    return [
      this.t('statusLine.filled', {
        filled: this.filledSlotCount(),
        total: MANUAL_TEAM_SLOT_COUNT,
      }),
      slots[0] ? this.t('statusLine.captainSet') : this.t('statusLine.captainMissing'),
      ...(missingSubCount > 0
        ? [this.t('statusLine.subsMissing', { count: missingSubCount })]
        : []),
      slots[MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX]
        ? this.t('statusLine.friendCaptainSet')
        : this.t('statusLine.friendCaptainOptional'),
      maxTotalCost === null
        ? this.t('statusLine.cost', { used: this.budgetCost() })
        : this.t('statusLine.costWithMax', { used: this.budgetCost(), max: maxTotalCost }),
    ].join(' · ');
  });
  /**
   * The first-visit "How this page works" card (869exmkpw; owner, 2026-09-11: on both builders,
   * inline, shown until dismissed). A shared link or a saved team opened here already says what it
   * wants, so the card stays out of its way for that visit.
   */
  public readonly introOpenedFromHandoff = signal(false);
  private readonly introShownOnRequest = signal(false);
  public readonly introVisible = computed(() => !this.loading() && !this.introOpenedFromHandoff());
  /**
   * Quick start (869exmkam; owner, 2026-09-11): shortcuts into flows that already exist, offered
   * only on an empty team that no handoff brought in.
   */
  public readonly quickStartVisible = computed(
    () => !this.loading() && !this.introOpenedFromHandoff() && this.filledSlotCount() === 0,
  );
  public readonly introExpanded = computed(
    () => !this.userState.builderIntroDismissed().manualTeamBuilder || this.introShownOnRequest(),
  );
  public readonly saveDisabled = computed(
    () => this.saveUiLocked() || this.filledSlotCount() === 0,
  );
  public readonly selectedShip = computed(
    () => this.ships().find((ship) => ship.id === this.selectedShipId()) ?? null,
  );
  public readonly selectedShipLabel = computed(() => {
    const selectedShip = this.selectedShip();

    return selectedShip ? selectedShip.name : this.t('ship.none');
  });
  public readonly budgetCost = computed(() =>
    this.slots().reduce((total, character, index) => {
      if (!character || index === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX) {
        return total;
      }

      return total + character.cost;
    }, 0),
  );
  public readonly totalHp = computed(() => this.sumSlotStat('hp'));
  public readonly totalAtk = computed(() => this.sumSlotStat('atk'));
  public readonly totalRcv = computed(() => this.sumSlotStat('rcv'));
  public readonly remainingCost = computed(() => {
    const maxTotalCost = this.maxTotalCost();

    return maxTotalCost === null ? 0 : Math.max(0, maxTotalCost - this.budgetCost());
  });
  public readonly teamSummaryMetrics = computed<ManualTeamSummaryMetricView[]>(() => [
    {
      key: 'filled',
      label: this.t('summary.metrics.filled.label'),
      value: this.t('summary.metrics.filled.value', {
        filled: this.filledSlotCount(),
        total: MANUAL_TEAM_SLOT_COUNT,
      }),
      support: null,
    },
    {
      key: 'hp',
      label: this.t('summary.metrics.hp.label'),
      value: this.formatStatTotal('hp', this.totalHp()),
      support: this.t('summary.metrics.hp.support'),
    },
    {
      key: 'atk',
      label: this.t('summary.metrics.atk.label'),
      value: this.formatStatTotal('atk', this.totalAtk()),
      support: this.t('summary.metrics.atk.support'),
    },
    {
      key: 'rcv',
      label: this.t('summary.metrics.rcv.label'),
      value: this.formatStatTotal('rcv', this.totalRcv()),
      support: this.t('summary.metrics.rcv.support'),
    },
    {
      key: 'cost',
      label: this.t('summary.metrics.cost.label'),
      value:
        this.maxTotalCost() === null
          ? this.formatNumber(this.budgetCost())
          : this.t('summary.metrics.cost.valueWithMax', {
              used: this.budgetCost(),
              max: this.maxTotalCost() ?? 0,
            }),
      support:
        this.maxTotalCost() === null
          ? this.t('summary.metrics.cost.supportNoMax')
          : this.t('summary.metrics.cost.supportWithMax', { remaining: this.remainingCost() }),
    },
  ]);
  public readonly costBudgetSupportLabel = computed(() =>
    this.maxTotalCost() === null
      ? this.t('costBudget.support.default')
      : this.t('costBudget.support.active', {
          used: this.budgetCost(),
          remaining: this.remainingCost(),
          max: this.maxTotalCost() ?? 0,
        }),
  );
  public readonly costBudgetErrorLabel = computed(() =>
    this.maxTotalCost() !== null && this.budgetCost() > this.maxTotalCost()!
      ? this.t('costBudget.range.overBudget', {
          used: this.budgetCost(),
          max: this.maxTotalCost()!,
        })
      : '',
  );
  public readonly candidateCards = computed<ManualTeamCandidateCardView[]>(() => {
    const activeIndex = this.selectedSlotIndex();
    const slots = this.slots();

    return this.candidates().map((character) => {
      const assignedSlotIndex = slots.findIndex((slot) => slot?.id === character.id);
      const repeatsCrewMember = this.repeatsCrewMember(activeIndex, character, slots);
      const withinBudget = this.canAssignCharacterToSlot(activeIndex, character);
      // 869f6td4p. Marked, never hidden: the card stays in the list and says why it is refused.
      const supportOnly = isSupportOnlyCharacter(character);

      return {
        character,
        subtitle: this.buildCharacterSubtitle(character),
        isAssignedToActiveSlot: assignedSlotIndex === activeIndex,
        isAssignedToAnotherSlot: assignedSlotIndex !== -1 && assignedSlotIndex !== activeIndex,
        isAssignableToActiveSlot: withinBudget && !repeatsCrewMember && !supportOnly,
        repeatsCrewMember,
        supportOnly,
        actionLabel:
          assignedSlotIndex === activeIndex ? this.t('actions.assigned') : this.t('actions.assign'),
        supportLabel: supportOnly
          ? this.t('picker.supportOnly')
          : repeatsCrewMember
            ? this.t('picker.subConflict')
            : withinBudget
              ? null
              : this.t('picker.costBlocked', { max: this.maxTotalCost() ?? 0 }),
      };
    });
  });
  public readonly conditionStatus = computed<CaptainTeamConditionStatus>(() =>
    resolveCaptainTeamConditionStatus({
      expectedSlotCount: MANUAL_TEAM_SLOT_COUNT,
      // Seat 2 is the Friend Captain: a team needs none (owner, 2026-09-08).
      optionalSlotIndexes: [1],
      leaders: [
        {
          role: 'captain',
          label: this.t('condition.roles.captain'),
          character: this.slots()[0] ?? null,
          branchMode: this.captainBranchModes()[0] ?? null,
        },
        {
          role: 'friendCaptain',
          label: this.t('condition.roles.friendCaptain'),
          character: this.slots()[1] ?? null,
          branchMode: this.captainBranchModes()[1] ?? null,
        },
      ],
      slotLabels: this.slots().map((_slot, index) =>
        this.t('condition.slotLabel', { slot: index + 1 }),
      ),
      slots: this.slots(),
    }),
  );
  public readonly validationMessages = computed<ManualTeamValidationMessageView[]>(() => {
    const messages: ManualTeamValidationMessageView[] = [];
    const costError = this.costBudgetErrorLabel();

    if (costError) {
      messages.push({
        key: 'cost',
        title: this.t('validation.cost.title'),
        copy: costError,
        tone: 'error',
      });
    }

    // Assignment refuses a repeat, but a team can still arrive with one: a saved or shared team
    // from before this rule, or a Captain picked after a sub of the same character (a leader seat
    // is never refused). Name the sub instead of silently keeping an illegal crew.
    const repeatedSubLabels = this.slots().flatMap((slot, index) =>
      slot && this.repeatsCrewMember(index, slot)
        ? [this.t('condition.slotLabel', { slot: index + 1 })]
        : [],
    );

    if (repeatedSubLabels.length) {
      messages.push({
        key: 'subConflict',
        title: this.t('validation.subConflict.title'),
        copy: this.t('validation.subConflict.copy', { slots: repeatedSubLabels.join(', ') }),
        tone: 'error',
      });
    }

    // 869f6td4p. Assignment refuses a Support-only character, but a saved or shared team from
    // before this rule can still hold one. It is named here, never removed: the team is the reader's.
    const supportOnlySlotLabels = this.slots().flatMap((slot, index) =>
      isSupportOnlyCharacter(slot) ? [this.t('condition.slotLabel', { slot: index + 1 })] : [],
    );

    if (supportOnlySlotLabels.length) {
      messages.push({
        key: 'supportOnly',
        title: this.t('validation.supportOnly.title'),
        copy: this.t('validation.supportOnly.copy', { slots: supportOnlySlotLabels.join(', ') }),
        tone: 'error',
      });
    }

    for (const leaderStatus of this.conditionStatus().leaderStatuses) {
      if (!leaderStatus.characterId) {
        messages.push({
          key: `${leaderStatus.role}:missing`,
          title: this.t('validation.captain.missing.title', { role: leaderStatus.label }),
          copy: this.t('validation.captain.missing.copy'),
          tone: 'warning',
        });
        continue;
      }

      if (!leaderStatus.hasCaptainAbility) {
        messages.push({
          key: `${leaderStatus.role}:ability`,
          title: this.t('validation.captain.ability.title', { role: leaderStatus.label }),
          copy: this.t('validation.captain.ability.copy', {
            name: leaderStatus.characterName ?? leaderStatus.label,
          }),
          tone: 'warning',
        });
        continue;
      }

      if (leaderStatus.missingSlotLabels.length) {
        messages.push({
          key: `${leaderStatus.role}:coverage`,
          title: this.t('validation.captain.coverage.title', { role: leaderStatus.label }),
          copy: this.t('validation.captain.coverage.copy', {
            slots: leaderStatus.missingSlotLabels.join(', '),
          }),
          tone: 'error',
        });
      }

      if (!leaderStatus.tagConditionsSatisfied) {
        messages.push({
          key: `${leaderStatus.role}:tags`,
          title: this.t('validation.captain.tags.title', { role: leaderStatus.label }),
          copy: this.t('validation.captain.tags.copy'),
          tone: 'error',
        });
      }
    }

    return messages;
  });

  public readonly closeIcon = closeOutline;
  public readonly editIcon = createOutline;
  public readonly filterIcon = funnelOutline;
  public readonly pageIcon = peopleOutline;
  public readonly shipIcon = boatOutline;
  public readonly successIcon = checkmarkCircleOutline;
  public readonly errorIcon = alertCircleOutline;
  public readonly trashIcon = trashOutline;

  public constructor(
    private readonly userState: UserStateService,
    private readonly repository: OptcRepositoryService,
    private readonly i18n: AppI18nService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {
    this.favoriteShipIds = this.userState.favoriteShipIds;
    this.teamName.set(this.i18n.translate('common.defaults.newCrew'));
  }

  public async ngOnInit(): Promise<void> {
    await Promise.all([
      this.userState.readyFavoriteShipIds(),
      this.userState.readyBuilderIntroDismissed(),
      this.i18n.preloadScope('manual-team-builder'),
      this.i18n.preloadScope('saved-teams'),
      this.i18n.preloadScope('ship-picker'),
      this.i18n.preloadScope('ability-tag-sets'),
      this.i18n.preloadScope('character-tag-sets'),
    ]);
    const [ships, summary, abilityCatalog, availableCharacterTags] = await Promise.all([
      this.repository.getShips(),
      this.repository.getDatasetManifest(),
      this.repository.getAutoBuilderAbilityCatalog(),
      this.repository.getAvailableCharacterTags().catch(() => []),
    ]);

    this.ships.set(ships);
    this.summary.set(summary);
    this.abilityCatalog.set(abilityCatalog);
    this.availableCharacterTags.set(availableCharacterTags);
    // After the catalogue, before the picker's first pass: restoring earlier would apply a tag
    // filter against tags the page has not loaded yet.
    this.restoreFilterDraft();
    this.loading.set(false);
  }

  public async ionViewWillEnter(): Promise<void> {
    // Both handoffs clear their query parameter once applied, so read them before anything awaits.
    const routeParams = this.route.snapshot.queryParamMap;

    this.introOpenedFromHandoff.set(
      Boolean(
        routeParams.get('teamId')?.trim() || routeParams.get(SAVED_TEAM_SHARE_QUERY_PARAM)?.trim(),
      ),
    );
    // Ionic keeps the page alive between visits; Show reopens the card for one visit only.
    this.introShownOnRequest.set(false);

    await this.userState.readyFavoriteShipIds();

    if (!this.ships().length) {
      await this.refreshShips();
    }

    const appliedSharedTeam = await this.applySharedTeamFromRoute();

    if (!appliedSharedTeam) {
      await this.applySavedTeamFromRoute();
    }
  }

  public async dismissIntro(): Promise<void> {
    this.introShownOnRequest.set(false);
    await this.userState.setBuilderIntroDismissed('manualTeamBuilder', true);
  }

  public showIntro(): void {
    this.introShownOnRequest.set(true);
  }

  public async quickStartFromCaptain(): Promise<void> {
    await this.openCharacterPicker(0);
  }

  public onTeamNameChange(event: CustomEvent<{ value?: string | null }>): void {
    this.teamName.set((event.detail.value ?? '').trimStart());
  }

  public onNotesChange(event: CustomEvent<{ value?: string | null }>): void {
    this.notes.set((event.detail.value ?? '').toString());
  }

  public onMaxTotalCostChange(event: CustomEvent<{ value?: string | number | null }>): void {
    this.maxTotalCost.set(this.resolveCostBound(event.detail.value));
  }

  public async onSearchChange(event: CustomEvent<{ value?: string | null }>): Promise<void> {
    this.searchTerm.set((event.detail.value ?? '').trim());
    await this.refreshCandidates();
  }

  public async onTypeFacetChange(selection: CharacterFacetSelection): Promise<void> {
    this.typeFacet.set(cloneCharacterFacetSelection(selection));
    await this.refreshCandidates();
  }

  public async onClassFacetChange(selection: CharacterFacetSelection): Promise<void> {
    this.classFacet.set(cloneCharacterFacetSelection(selection));
    await this.refreshCandidates();
  }

  public async openCharacterTagSetPicker(): Promise<void> {
    await this.ensureCharacterTagMatchIndex();
    this.characterTagSetPickerOpen.set(true);
  }

  public closeCharacterTagSetPicker(): void {
    this.characterTagSetPickerOpen.set(false);
  }

  public async saveCharacterTagSetPicker(selection: CharacterTagSetSelection): Promise<void> {
    this.characterTagSetSelection.set(cloneCharacterTagSetSelection(selection));
    this.characterTagSetPickerOpen.set(false);
    await this.refreshCandidates();
  }

  public async onCandidateMinCostChange(
    event: CustomEvent<{ value?: string | number | null }>,
  ): Promise<void> {
    this.candidateMinCost.set(this.resolveCostBound(event.detail.value));
    await this.refreshCandidates();
  }

  public async onCandidateMaxCostChange(
    event: CustomEvent<{ value?: string | number | null }>,
  ): Promise<void> {
    this.candidateMaxCost.set(this.resolveCostBound(event.detail.value));
    await this.refreshCandidates();
  }

  public async clearCandidateFilters(): Promise<void> {
    // The search too (869exmktc): "Clear filters" used to leave it, so a list emptied by a search
    // plus a filter stayed empty after the one button that promised to bring it back.
    this.searchTerm.set('');
    this.typeFacet.set(createEmptyCharacterFacetSelection());
    this.classFacet.set(createEmptyCharacterFacetSelection());
    this.candidateMinCost.set(null);
    this.candidateMaxCost.set(null);
    this.clearAbilityTagSetFilters();
    this.clearCharacterTagSetFilters();
    await this.refreshCandidates();
  }

  /** "Assign Slot 3 · Sub 1": the picker's title, which is also its dialog name. */
  public characterPickerTitle(): string {
    return this.t('picker.titleWithRole', { label: this.slotRoleLabel(this.selectedSlotIndex()) });
  }

  public onCharacterPickerDidPresent(event: Event): void {
    this.characterPickerElement = event.target as HTMLElement | null;
    applyIonicModalDialogLabel(event, this.characterPickerTitle());
  }

  public async openCharacterPicker(index: number): Promise<void> {
    if (!this.isValidSlotIndex(index)) {
      return;
    }

    this.selectedSlotIndex.set(index);
    await this.refreshCandidates();
    this.pickerModalOpen.set(true);
  }

  public closeCharacterPicker(): void {
    this.pickerModalOpen.set(false);
    this.characterPickerElement = null;
  }

  /** Every rail chip opens the same modal; the category only gates an empty catalog. */
  public openAbilityFilterCategory(category: ManualTeamAbilityFilterCategory): void {
    const section = this.abilityTagSetSections().find((entry) => entry.category === category);

    if (!section?.items.length) {
      return;
    }

    this.tagSetPickerOpen.set(true);
  }

  public closeAbilityTagSetPicker(): void {
    this.tagSetPickerOpen.set(false);
  }

  public async saveAbilityTagSetPicker(selection: AbilityFilterTagSetSelection): Promise<void> {
    this.tagSetSelection.set(cloneAbilityFilterTagSetSelection(selection));
    this.tagSetPickerOpen.set(false);
    await this.refreshCandidates();
  }

  /**
   * Drops one chip's requirements from every set. Sets left empty are removed so a
   * cleared category never leaves a set that filters nothing behind.
   */
  public async clearAbilityFilterCategory(
    category: ManualTeamAbilityFilterCategory,
  ): Promise<void> {
    this.tagSetSelection.update((selection) => ({
      ...selection,
      sets: selection.sets
        .map((set) => ({
          ...set,
          requirements: set.requirements.filter(
            (requirement) => this.resolveAbilityFilterCategory(requirement) !== category,
          ),
        }))
        .filter((set) => set.requirements.length > 0),
    }));
    await this.refreshCandidates();
  }

  public selectSlot(index: number): void {
    if (!this.isValidSlotIndex(index)) {
      return;
    }

    this.selectedSlotIndex.set(index);
    // Picked from the rail inside the open picker: the dialog is now about another slot. Focus
    // stays on the rail button the player pressed.
    this.renameCharacterPickerDialog();
  }

  public openShipPicker(): void {
    this.shipPickerOpen.set(true);
  }

  public closeShipPicker(): void {
    this.shipPickerOpen.set(false);
  }

  public saveShipSelection(shipId: number | null): void {
    this.selectedShipId.set(shipId);
    this.closeShipPicker();
  }

  public async toggleShipFavorite(shipId: number): Promise<void> {
    await this.userState.toggleShipFavorite(shipId);
  }

  public async openSlotDetail(index: number): Promise<void> {
    if (!this.isValidSlotIndex(index)) {
      return;
    }

    const character = this.slots()[index];
    const detailLink = this.getCharacterDetailLink(character);

    if (!detailLink) {
      return;
    }

    await this.router.navigate(detailLink);
  }

  /**
   * Owner, 2026-09-11 (869exmkad): a pick into an empty slot keeps the picker open on the next empty
   * one - six open-and-close round trips become one, and the search and filters carry over. A pick
   * that replaced a filled slot, or filled the last empty one, closes it as before.
   */
  public assignCharacter(character: CharacterDetailRecord): void {
    const index = this.selectedSlotIndex();
    const slotWasEmpty = !this.slots()[index];

    if (!this.assignCharacterToSlot(index, character)) {
      return;
    }

    this.continueCharacterPickerAfterPick(slotWasEmpty);
  }

  /** "Slot 3 · Sub 1": each seat's number with its role, the Friend Captain marked optional. */
  public slotRoleLabel(index: number): string {
    const role =
      index === 0
        ? this.t('condition.roles.captain')
        : index === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX
          ? this.t('slots.roles.friendCaptainOptional')
          : this.t('slots.roles.sub', { index: index - MANUAL_TEAM_FIRST_SUB_SLOT_INDEX + 1 });

    return this.t('slots.roleLabel', { slot: index + 1, role });
  }

  public clearSlot(index: number, event?: Event): void {
    event?.stopPropagation();

    if (!this.isValidSlotIndex(index)) {
      return;
    }

    this.slots.update((currentSlots) =>
      currentSlots.map((slot, slotIndex) => (slotIndex === index ? null : slot)),
    );
    this.clearCaptainBranchMode(index);
    this.currentTeamId.set(null);
    this.saveFeedbackError.set('');
  }

  public onCaptainBranchModeChange(
    index: number,
    event: CustomEvent<{ value?: string | null }>,
  ): void {
    const mode = this.normalizeCaptainBranchMode(event.detail.value);

    if (!this.isValidSlotIndex(index) || !mode) {
      return;
    }

    this.setCaptainBranchMode(index, mode);
    this.currentTeamId.set(null);
  }

  public onCandidateDragStart(event: DragEvent, character: CharacterDetailRecord): void {
    this.dragState.set({ characterId: character.id, sourceSlotIndex: null });
    this.dragFeedbackMessage.set('');
    event.dataTransfer?.setData('text/plain', character.id.toString());
    event.dataTransfer?.setDragImage?.(event.currentTarget as Element, 24, 24);

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
    }
  }

  public onSlotDragStart(event: DragEvent, index: number): void {
    const character = this.slots()[index];

    if (!character) {
      return;
    }

    this.dragState.set({ characterId: character.id, sourceSlotIndex: index });
    this.dragFeedbackMessage.set('');
    event.dataTransfer?.setData('text/plain', character.id.toString());

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  public onDragEnd(): void {
    this.dragState.set(null);
    this.activeDropSlotIndex.set(null);
    this.invalidDropSlotIndex.set(null);
  }

  public onSlotDragOver(event: DragEvent, index: number): void {
    const character = this.resolveDraggedCharacter();

    if (!character || !this.isValidSlotIndex(index)) {
      return;
    }

    event.preventDefault();
    const canDrop = this.canDropCharacterToSlot(
      index,
      character,
      this.dragState()?.sourceSlotIndex,
    );
    this.activeDropSlotIndex.set(index);
    this.invalidDropSlotIndex.set(canDrop ? null : index);

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = canDrop
        ? this.dragState()?.sourceSlotIndex === null
          ? 'copy'
          : 'move'
        : 'none';
    }
  }

  public onSlotDragLeave(index: number): void {
    if (this.activeDropSlotIndex() === index) {
      this.activeDropSlotIndex.set(null);
    }

    if (this.invalidDropSlotIndex() === index) {
      this.invalidDropSlotIndex.set(null);
    }
  }

  public onSlotDrop(event: DragEvent, index: number): void {
    event.preventDefault();
    const character = this.resolveDraggedCharacter();
    const dragState = this.dragState();

    if (!character || !dragState || !this.isValidSlotIndex(index)) {
      this.onDragEnd();
      return;
    }

    if (!this.canDropCharacterToSlot(index, character, dragState.sourceSlotIndex)) {
      const repeatedCharacter = this.resolveDropCrewRepeat(
        index,
        character,
        dragState.sourceSlotIndex,
      );
      this.dragFeedbackMessage.set(
        isSupportOnlyCharacter(character)
          ? this.t('drag.invalidSupportOnly', { name: character.name })
          : repeatedCharacter
            ? this.t('drag.invalidConflict', { name: repeatedCharacter.name })
            : this.t('drag.invalidCost', { max: this.maxTotalCost() ?? 0 }),
      );
      this.onDragEnd();
      return;
    }

    if (dragState.sourceSlotIndex === null) {
      // Dropped onto the empty slot the open picker is on: the same pick as Assign, so the picker
      // moves on too rather than leave the next Assign to replace it.
      const fillsPickerSlot =
        this.pickerModalOpen() && index === this.selectedSlotIndex() && !this.slots()[index];

      if (this.assignCharacterToSlot(index, character) && fillsPickerSlot) {
        this.continueCharacterPickerAfterPick(true);
      }
    } else {
      this.swapSlotCharacters(dragState.sourceSlotIndex, index);
    }

    this.onDragEnd();
  }

  public onClearDropZoneDragOver(event: DragEvent): void {
    if (this.dragState()?.sourceSlotIndex === null || this.dragState() === null) {
      return;
    }

    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  public onClearDropZoneDrop(event: DragEvent): void {
    event.preventDefault();
    const sourceSlotIndex = this.dragState()?.sourceSlotIndex;

    if (sourceSlotIndex !== null && sourceSlotIndex !== undefined) {
      this.clearSlot(sourceSlotIndex);
    }

    this.onDragEnd();
  }

  public async saveTeam(): Promise<void> {
    if (this.saveDisabled()) {
      return;
    }

    this.saveUiLocked.set(true);
    this.saveFeedbackError.set('');
    this.sharedTeamFeedbackError.set('');
    this.sharedTeamFeedbackDetails.set([]);

    try {
      const saved = await this.userState.saveTeam({
        id: this.currentTeamId() ?? undefined,
        name: this.teamName(),
        notes: this.notes(),
        shipId: this.selectedShipId(),
        slots: this.slots().map((character) => character?.id ?? null),
      });

      this.currentTeamId.set(saved.id);
    } catch (error) {
      console.error(error);
      this.saveFeedbackError.set(this.t('save.error'));
    } finally {
      this.saveUiLocked.set(false);
    }
  }

  public resetPage(): void {
    this.closeCharacterPicker();
    this.closeShipPicker();
    this.slots.set(createEmptyManualTeamSlots());
    this.selectedSlotIndex.set(0);
    this.searchTerm.set('');
    this.candidates.set([]);
    this.typeFacet.set(createEmptyCharacterFacetSelection());
    this.classFacet.set(createEmptyCharacterFacetSelection());
    this.candidateMinCost.set(null);
    this.candidateMaxCost.set(null);
    this.clearAbilityTagSetFilters();
    this.clearCharacterTagSetFilters();
    this.selectedShipId.set(null);
    this.maxTotalCost.set(null);
    this.captainBranchModes.set({ 0: null, 1: null });
    this.onDragEnd();
    // onDragEnd() clears the drag state only. The message names the budget that was just reset
    // to none, so leaving it would describe a limit the page no longer has.
    this.dragFeedbackMessage.set('');
    this.teamName.set(this.i18n.translate('common.defaults.newCrew'));
    this.notes.set('');
    this.currentTeamId.set(null);
    this.saveFeedbackError.set('');
    this.sharedTeamFeedbackError.set('');
    this.sharedTeamFeedbackDetails.set([]);
    this.saveUiLocked.set(false);
  }

  public getCharacterDetailLink(
    character: Pick<CharacterDetailRecord, 'id'> | null | undefined,
  ): string[] | null {
    return character ? ['/characters', character.id.toString()] : null;
  }

  public slotIsDropTarget(index: number): boolean {
    return this.activeDropSlotIndex() === index;
  }

  public slotIsInvalidDropTarget(index: number): boolean {
    return this.invalidDropSlotIndex() === index;
  }

  public slotHasValidation(index: number): boolean {
    if (this.costBudgetErrorLabel() && index !== MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX) {
      return Boolean(this.slots()[index]);
    }

    const label = this.t('condition.slotLabel', { slot: index + 1 });

    return this.conditionStatus().leaderStatuses.some((status) =>
      status.missingSlotLabels.includes(label),
    );
  }

  public slotStatLabel(character: CharacterDetailRecord, stat: 'hp' | 'atk' | 'rcv'): string {
    const value = character.stats.max[stat];

    // "?" is what the Characters page shows for a stat the data does not have. "0" reads as a
    // real value, and the team total would then quietly agree with it.
    return value === null ? '?' : this.formatNumber(value);
  }

  public slotAbilityPreview(character: CharacterDetailRecord): string {
    return (
      character.detail.captainAbility ??
      character.detail.specialText ??
      character.detail.specialName ??
      this.t('slots.noAbilityPreview')
    );
  }

  public captainBranchOptions(index: number): ManualTeamCaptainBranchOptionView[] {
    const character = this.slots()[index];

    if (!this.isLeaderSlotIndex(index) || !character) {
      return [];
    }

    const branchOptions = resolveCaptainCoverageBranchOptions(character);

    if (branchOptions.length !== 2) {
      return [];
    }

    const modes: AutoBuildCaptainBranchMode[] = isVsCaptainCoverageBranchCaptain(character)
      ? ['character1', 'character2']
      : ['character1', 'character2', 'both'];
    const currentMode =
      this.captainBranchModes()[index] ?? this.resolveDefaultCaptainBranchMode(character);

    return modes.map((mode) => ({
      mode,
      label:
        mode === 'both'
          ? this.t('captainHelper.branches.both')
          : this.t('captainHelper.branches.side', {
              name: resolveCaptainCoverageBranchDisplay(character, mode).displayName,
            }),
      selected: currentMode === mode,
    }));
  }

  public captainScopeChips(index: number): ManualTeamCaptainScopeChipView[] {
    const character = this.slots()[index];

    if (!this.isLeaderSlotIndex(index) || !character) {
      return [];
    }

    const entries = character.detail.captainAbilityCoverage?.entries ?? [];

    if (entries.length) {
      const mode =
        this.captainBranchModes()[index] ?? this.resolveDefaultCaptainBranchMode(character);
      const filteredEntries =
        mode === 'character1' || mode === 'character2'
          ? entries.filter((entry) => entry.key === mode)
          : entries;
      const visibleEntries = filteredEntries.length ? filteredEntries : entries;

      return visibleEntries.flatMap((entry) =>
        entry.tiers.map((tier) => ({
          key: `${entry.key}:tier${tier.tier}`,
          label: this.t('captainHelper.tierScopeChip', {
            label: entry.label,
            tier: tier.tier,
            scope: this.t(`captainHelper.scopes.${tier.scope}`),
          }),
        })),
      );
    }

    return character.detail.captainAbility
      ? [
          {
            key: `${character.id}:raw`,
            label: this.t('captainHelper.rawScope'),
          },
        ]
      : [];
  }

  public highlightedRequirementsForCharacter(
    character: CharacterDetailRecord,
    abilities: readonly NormalizedBuilderAbility[] = character.detail.builderAbilities,
  ): AutoBuildAbilityRequirement[] {
    return abilities.map((ability) => ({
      abilityKey: ability.key,
      minTurns: ability.minTurns,
      requiredCharacterCount: 1,
      slotTokens: ability.slotTokens,
    }));
  }

  private async refreshShips(): Promise<void> {
    this.ships.set(await this.repository.getShips());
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

    await this.loadSavedTeam(team);
    await this.clearSavedTeamQueryParam();
  }

  private async applySharedTeamFromRoute(): Promise<boolean> {
    const shareInput =
      this.route.snapshot.queryParamMap.get(SAVED_TEAM_SHARE_QUERY_PARAM)?.trim() ?? '';

    if (!shareInput.length) {
      return false;
    }

    try {
      const team = resolveSavedTeamFromShareInput(shareInput, {
        untitledTeamName: this.i18n.translate('common.defaults.untitledCrew'),
      });

      await this.loadSavedTeam(team, { currentTeamId: null });
      this.sharedTeamFeedbackError.set('');
      this.sharedTeamFeedbackDetails.set([]);
    } catch (error) {
      const details = this.resolveSharedTeamImportErrorDetails(error);
      this.sharedTeamFeedbackError.set(details[0] ?? this.t('shareImport.error'));
      this.sharedTeamFeedbackDetails.set(details.slice(1));
    } finally {
      await this.clearSharedTeamQueryParam();
    }

    return true;
  }

  private async loadSavedTeam(
    team: SavedTeam,
    options: { currentTeamId?: string | null } = {},
  ): Promise<void> {
    const characterIds = [
      ...new Set(
        team.slots.filter((characterId): characterId is number => typeof characterId === 'number'),
      ),
    ];
    const availableCharacters = characterIds.length
      ? await this.repository.getDetailedCharactersByIds(characterIds)
      : [];
    const characterMap = new Map(
      availableCharacters.map((character) => [character.id, character] as const),
    );
    const availableShipIds = new Set(this.ships().map((ship) => ship.id));

    this.closeCharacterPicker();
    this.closeShipPicker();
    this.slots.set(
      Array.from({ length: MANUAL_TEAM_SLOT_COUNT }, (_value, index) => {
        const characterId = team.slots[index];

        return typeof characterId === 'number' ? (characterMap.get(characterId) ?? null) : null;
      }),
    );
    this.selectedSlotIndex.set(0);
    this.searchTerm.set('');
    this.candidates.set([]);
    this.captainBranchModes.set(this.resolveCaptainBranchModesForSlots(this.slots()));
    this.selectedShipId.set(
      typeof team.shipId === 'number' && availableShipIds.has(team.shipId) ? team.shipId : null,
    );
    this.maxTotalCost.set(null);
    // Same reason as resetPage(): the message describes the team and budget being replaced.
    this.dragFeedbackMessage.set('');
    this.teamName.set(team.name);
    this.notes.set(team.notes);
    this.currentTeamId.set(options.currentTeamId === undefined ? team.id : options.currentTeamId);
    this.saveFeedbackError.set('');
    this.sharedTeamFeedbackError.set('');
    this.sharedTeamFeedbackDetails.set([]);
    this.saveUiLocked.set(false);
  }

  private async clearSavedTeamQueryParam(): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { teamId: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private async clearSharedTeamQueryParam(): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [SAVED_TEAM_SHARE_QUERY_PARAM]: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  /**
   * The picker's filters, in the shared draft shape. The fields this page has no control for are
   * supplied at their defaults so the codec's emptiness check has a whole object to read; the
   * reader never writes a key back that this page cannot use.
   */
  private buildFilterDraft(): CharacterFilterDraft {
    return {
      searchTerm: this.searchTerm(),
      typeFacet: this.typeFacet(),
      classFacet: this.classFacet(),
      coverageCostRange: { min: this.candidateMinCost(), max: this.candidateMaxCost() },
      sortMode: 'catalog',
      idOrder: 'newest',
      favoritesOnly: false,
      hideFavorites: false,
      requireSuperTandemPresence: false,
      requireSuperTypesClassesPresence: false,
      requiredTierNumbers: [],
      characterTagSetSelection: this.characterTagSetSelection(),
      abilityTagSetSelection: this.tagSetSelection(),
      selectedCharacterBoxId: null,
    };
  }

  private persistFilterDraft(): void {
    const draft = this.buildFilterDraft();

    try {
      if (isEmptyCharacterFilterDraft(draft)) {
        sessionStorage.removeItem(MANUAL_TEAM_FILTER_DRAFT_KEY);
        return;
      }

      sessionStorage.setItem(MANUAL_TEAM_FILTER_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Private browsing and storage-blocked contexts throw here. A filter set that cannot be
      // parked is not a reason to break the picker.
    }
  }

  private restoreFilterDraft(): void {
    let parsed: unknown = null;

    try {
      const raw = sessionStorage.getItem(MANUAL_TEAM_FILTER_DRAFT_KEY);

      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }

    const draft = parseCharacterFilterDraft(parsed);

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
      this.candidateMinCost.set(draft.coverageCostRange.min);
      this.candidateMaxCost.set(draft.coverageCostRange.max);
    }

    if (draft.characterTagSetSelection) {
      this.characterTagSetSelection.set(draft.characterTagSetSelection);
    }

    if (draft.abilityTagSetSelection) {
      this.tagSetSelection.set(draft.abilityTagSetSelection);
    }
  }

  private async refreshCandidates(): Promise<void> {
    // Every filter handler on this page ends here, which makes this the one write path - the
    // alternative was a persist call in each of ten handlers, and the forgotten one would be the
    // filter nobody could keep.
    this.persistFilterDraft();

    if (this.candidateFilterErrorLabel()) {
      this.candidates.set([]);
      return;
    }

    this.candidatesLoading.set(true);

    try {
      const allowedCharacterIds = this.resolveAllowedCandidateCharacterIds();
      const candidates = this.characterTagFilterCount()
        ? await this.loadTagFilteredCandidates(allowedCharacterIds)
        : await this.repository.searchDetailedCharacters({
            searchTerm: this.searchTerm().trim(),
            ...toDetailedQueryFacetFields(this.typeFacet(), this.classFacet()),
            allowedCharacterIds,
            costRange: {
              min: this.candidateMinCost(),
              max: this.candidateMaxCost(),
            },
            sortMode: MANUAL_TEAM_CANDIDATE_SORT_MODE,
            limit: MANUAL_TEAM_CANDIDATE_LIMIT,
            offset: 0,
          });

      this.candidates.set(this.dedupeCharacterRecords(candidates));
    } finally {
      this.candidatesLoading.set(false);
    }
  }

  private canAssignCharacterToSlot(
    slotIndex: number,
    character: Pick<CharacterDetailRecord, 'cost'>,
  ): boolean {
    const maxTotalCost = this.maxTotalCost();

    if (maxTotalCost === null) {
      return true;
    }

    if (slotIndex === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX) {
      return true;
    }

    const currentSlot = this.slots()[slotIndex];
    const currentSlotCost = currentSlot?.cost ?? 0;

    return this.budgetCost() - currentSlotCost + character.cost <= maxTotalCost;
  }

  private assignCharacterToSlot(index: number, character: CharacterDetailRecord): boolean {
    if (!this.isValidSlotIndex(index)) {
      return false;
    }

    // 869f6td4p. Every seat refuses a Support-only character, the two leader seats included.
    if (isSupportOnlyCharacter(character)) {
      this.dragFeedbackMessage.set(this.t('drag.invalidSupportOnly', { name: character.name }));
      return false;
    }

    if (this.repeatsCrewMember(index, character)) {
      this.dragFeedbackMessage.set(this.t('drag.invalidConflict', { name: character.name }));
      return false;
    }

    if (!this.canAssignCharacterToSlot(index, character)) {
      this.dragFeedbackMessage.set(this.t('drag.invalidCost', { max: this.maxTotalCost() ?? 0 }));
      return false;
    }

    this.slots.update((currentSlots) =>
      currentSlots.map((slot, slotIndex) => (slotIndex === index ? character : slot)),
    );
    this.setDefaultCaptainBranchMode(index, character);
    this.currentTeamId.set(null);
    this.saveFeedbackError.set('');
    this.dragFeedbackMessage.set('');

    return true;
  }

  private swapSlotCharacters(sourceIndex: number, targetIndex: number): void {
    if (
      !this.isValidSlotIndex(sourceIndex) ||
      !this.isValidSlotIndex(targetIndex) ||
      sourceIndex === targetIndex
    ) {
      return;
    }

    const slots = [...this.slots()];
    const sourceCharacter = slots[sourceIndex] ?? null;
    const targetCharacter = slots[targetIndex] ?? null;
    slots[sourceIndex] = targetCharacter;
    slots[targetIndex] = sourceCharacter;
    this.slots.set(slots);
    this.captainBranchModes.set(this.resolveCaptainBranchModesForSlots(slots));
    this.currentTeamId.set(null);
    this.saveFeedbackError.set('');
    this.dragFeedbackMessage.set('');
  }

  private canDropCharacterToSlot(
    targetIndex: number,
    character: CharacterDetailRecord,
    sourceSlotIndex: number | null | undefined,
  ): boolean {
    if (!this.isValidSlotIndex(targetIndex) || isSupportOnlyCharacter(character)) {
      return false;
    }

    if (this.resolveDropCrewRepeat(targetIndex, character, sourceSlotIndex)) {
      return false;
    }

    const maxTotalCost = this.maxTotalCost();

    if (maxTotalCost === null) {
      return true;
    }

    const nextSlots = [...this.slots()];

    if (
      sourceSlotIndex !== null &&
      sourceSlotIndex !== undefined &&
      this.isValidSlotIndex(sourceSlotIndex)
    ) {
      const targetCharacter = nextSlots[targetIndex] ?? null;
      nextSlots[sourceSlotIndex] = targetCharacter;
    }

    nextSlots[targetIndex] = character;

    return this.resolveBudgetCost(nextSlots) <= maxTotalCost;
  }

  /**
   * Whether `character` would repeat someone already in the crew if it took sub slot
   * `slotIndex`. The crew is the Captain and the four subs. The Friend Captain is borrowed from
   * another player, so it constrains nothing on your side, and a leader seat is never refused -
   * the rule Captain Coverage and the Auto Team Builder engine already apply. The slot's own
   * occupant is left out, so swapping a character for another version of itself stays allowed.
   */
  /**
   * 869f127ej. The leader-seat exemption is asked for by name now, rather than re-derived here.
   * The early return below the first sub index and the Friend Captain exclusion from the key set
   * were this page's own copy of a rule three pages each wrote out separately.
   */
  private repeatsCrewMember(
    slotIndex: number,
    character: CharacterDetailRecord,
    slots: ReadonlyArray<CharacterDetailRecord | null> = this.slots(),
  ): boolean {
    return !maySlotHoldCharacter(slots, slotIndex, character);
  }

  /**
   * The character a drop would bring into a sub slot as a repeat, or null. A copy from the
   * candidate list joins the crew only through a sub slot. Among the crew seats a swap only
   * reorders the same characters, so the one sub-slot check that remains is the Friend Captain
   * - the seat outside the crew - trading places with a sub. A Captain/Friend Captain swap does
   * change the crew too, but it only fills leader seats, which are never refused; a repeat it
   * leaves behind is named by the validation panel instead.
   */
  private resolveDropCrewRepeat(
    targetIndex: number,
    character: CharacterDetailRecord,
    sourceSlotIndex: number | null | undefined,
  ): CharacterDetailRecord | null {
    const slots = this.slots();

    if (
      sourceSlotIndex === null ||
      sourceSlotIndex === undefined ||
      !this.isValidSlotIndex(sourceSlotIndex)
    ) {
      return this.repeatsCrewMember(targetIndex, character, slots) ? character : null;
    }

    const nextSlots = [...slots];
    nextSlots[sourceSlotIndex] = slots[targetIndex] ?? null;
    nextSlots[targetIndex] = character;

    if (sourceSlotIndex === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX) {
      return this.repeatsCrewMember(targetIndex, character, nextSlots) ? character : null;
    }

    const enteringCharacter = nextSlots[sourceSlotIndex];

    if (targetIndex === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX && enteringCharacter) {
      return this.repeatsCrewMember(sourceSlotIndex, enteringCharacter, nextSlots)
        ? enteringCharacter
        : null;
    }

    return null;
  }

  private resolveDraggedCharacter(): CharacterDetailRecord | null {
    const dragState = this.dragState();

    if (!dragState) {
      return null;
    }

    if (dragState.sourceSlotIndex !== null && this.isValidSlotIndex(dragState.sourceSlotIndex)) {
      return this.slots()[dragState.sourceSlotIndex] ?? null;
    }

    return this.candidates().find((candidate) => candidate.id === dragState.characterId) ?? null;
  }

  /**
   * Builds `tag -> character ids` once, on the first picker open, so the modal
   * can preview how many characters each tag and each group would match.
   *
   * The detailed catalog is cached by the repository and the tag filter path
   * loads it anyway, so this costs one extra pass over records already in
   * memory. If it fails the index stays `null` and the picker hides every
   * tally rather than showing a zero it cannot stand behind.
   */
  private async ensureCharacterTagMatchIndex(): Promise<void> {
    if (this.characterTagMatchIndex()) {
      return;
    }

    try {
      const records = await this.repository.getDetailedCharacterCatalog();

      this.characterTagMatchIndex.set(buildCharacterTagMatchIndex(records));
    } catch {
      this.characterTagMatchIndex.set(null);
    }
  }

  private async loadTagFilteredCandidates(
    allowedCharacterIds: number[] | undefined,
  ): Promise<CharacterDetailRecord[]> {
    // 869f63gkm. The repository's own search rule, words rather than punctuation.
    const searchTerm = toCharacterSearchTerm(this.searchTerm());
    /*
     * Same facets, same predicate, same order and same cap as the repository
     * path above. These two paths swap the moment a character-tag filter is set,
     * so any divergence here would make the identical filter give different
     * answers depending on whether a tag filter happens to be active.
     */
    const typeFacet = this.typeFacet();
    const classFacet = this.classFacet();
    const characterTagSelection = this.characterTagSetSelection();
    const minCost = this.candidateMinCost();
    const maxCost = this.candidateMaxCost();
    const allowedCharacterIdSet =
      allowedCharacterIds === undefined ? null : new Set(allowedCharacterIds);
    const records = await this.repository.getDetailedCharacterCatalog();

    return records
      .filter((character) => {
        if (allowedCharacterIdSet && !allowedCharacterIdSet.has(character.id)) {
          return false;
        }

        if (
          searchTerm &&
          !matchesCharacterSearchTerm(
            // 869f63gkm. With the names players use for the unit, read by the same rule.
            `${character.searchText ?? ''} ${character.searchAliases ?? ''} ${character.name} ${character.id}`,
            searchTerm,
          )
        ) {
          return false;
        }

        if (!matchesCharacterFacet('type', character, typeFacet)) {
          return false;
        }

        if (!matchesCharacterFacet('class', character, classFacet)) {
          return false;
        }

        // An empty selection matches everything, so no guard is needed here.
        if (!matchesCharacterTagSets(character.detail.characterTags ?? [], characterTagSelection)) {
          return false;
        }

        if (minCost !== null && character.cost < minCost) {
          return false;
        }

        if (maxCost !== null && character.cost > maxCost) {
          return false;
        }

        return true;
      })
      .sort(compareCharactersByPowerFirst)
      .slice(0, MANUAL_TEAM_CANDIDATE_LIMIT);
  }

  private resolveAllowedCandidateCharacterIds(): number[] | undefined {
    return intersectAbilityMatchingCharacterIds([this.abilityFilterCharacterIds()]);
  }

  /** Captain scope wins over the catalog category, matching how the picker tags requirements. */
  private resolveAbilityFilterCategory(
    requirement: AutoBuildAbilityRequirement,
  ): ManualTeamAbilityFilterCategory | undefined {
    return isCaptainAbilityRequirement(requirement)
      ? 'captainAbility'
      : this.abilityFilterCategoryByKey().get(requirement.abilityKey);
  }

  private clearAbilityTagSetFilters(): void {
    this.tagSetPickerOpen.set(false);
    this.tagSetSelection.set(createEmptyAbilityFilterTagSetSelection());
  }

  private clearCharacterTagSetFilters(): void {
    this.characterTagSetPickerOpen.set(false);
    this.characterTagSetSelection.set(createEmptyCharacterTagSetSelection());
  }

  private resolveBudgetCost(slots: readonly (CharacterDetailRecord | null)[]): number {
    return slots.reduce((total, character, index) => {
      if (!character || index === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX) {
        return total;
      }

      return total + character.cost;
    }, 0);
  }

  private sumSlotStat(stat: 'hp' | 'atk' | 'rcv'): number {
    return this.slots().reduce((total, character) => total + (character?.stats.max[stat] ?? 0), 0);
  }

  /** A total that left out an unknown stat says so, rather than passing for the whole team's. */
  private formatStatTotal(stat: 'hp' | 'atk' | 'rcv', total: number): string {
    const hasUnknownStat = this.slots().some(
      (character) => character !== null && character.stats.max[stat] === null,
    );

    return hasUnknownStat ? `${this.formatNumber(total)} + ?` : this.formatNumber(total);
  }

  private formatNumber(value: number): string {
    return Number.isFinite(value) ? value.toLocaleString(formattingLanguage()) : '0';
  }

  private setDefaultCaptainBranchMode(index: number, character: CharacterDetailRecord): void {
    if (!this.isLeaderSlotIndex(index)) {
      this.clearCaptainBranchMode(index);
      return;
    }

    this.setCaptainBranchMode(index, this.resolveDefaultCaptainBranchMode(character));
  }

  private setCaptainBranchMode(index: number, mode: AutoBuildCaptainBranchMode | null): void {
    this.captainBranchModes.update((currentModes) => ({
      ...currentModes,
      [index]: mode,
    }));
  }

  private clearCaptainBranchMode(index: number): void {
    this.setCaptainBranchMode(index, null);
  }

  private resolveCaptainBranchModesForSlots(
    slots: readonly (CharacterDetailRecord | null)[],
  ): Record<number, AutoBuildCaptainBranchMode | null> {
    return {
      0: slots[0] ? this.resolveDefaultCaptainBranchMode(slots[0]) : null,
      1: slots[1] ? this.resolveDefaultCaptainBranchMode(slots[1]) : null,
    };
  }

  private resolveDefaultCaptainBranchMode(
    character: CharacterDetailRecord,
  ): AutoBuildCaptainBranchMode | null {
    const branchOptions = resolveCaptainCoverageBranchOptions(character);

    if (branchOptions.length !== 2) {
      return null;
    }

    return prefersCaptainCoverageSideByDefault(character) ? 'character1' : 'both';
  }

  private normalizeCaptainBranchMode(
    value: string | null | undefined,
  ): AutoBuildCaptainBranchMode | null {
    return value === 'character1' || value === 'character2' || value === 'both' ? value : null;
  }

  private isLeaderSlotIndex(index: number): boolean {
    return index === 0 || index === MANUAL_TEAM_FRIEND_CAPTAIN_SLOT_INDEX;
  }

  private buildCharacterSubtitle(character: CharacterDetailRecord): string {
    const typeLabel = character.type
      .split(',')
      .map((value) => value.trim())
      .join(' / ');
    const classLabel = character.classes.join(' / ');

    return [typeLabel, classLabel].filter((value) => value.length).join(' - ');
  }

  private dedupeCharacterRecords(characters: CharacterDetailRecord[]): CharacterDetailRecord[] {
    const seen = new Set<number>();
    const records: CharacterDetailRecord[] = [];

    for (const character of characters) {
      if (seen.has(character.id)) {
        continue;
      }

      seen.add(character.id);
      records.push(character);
    }

    return records;
  }

  private resolveCostBound(value: string | number | null | undefined): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const nextValue = Number(value);

    return Number.isInteger(nextValue) && nextValue >= 0 ? nextValue : null;
  }

  /**
   * After a pick into the picker's own slot (869exmkad): a pick into an empty slot moves on to the
   * next empty one; a pick that replaced a filled slot, or filled the last empty one, closes it.
   */
  private continueCharacterPickerAfterPick(slotWasEmpty: boolean): void {
    const nextIndex = slotWasEmpty ? resolveNextManualTeamSlotIndex(this.slots()) : null;

    if (nextIndex === null) {
      this.closeCharacterPicker();
      return;
    }

    this.moveCharacterPickerTo(nextIndex);
  }

  /**
   * The open picker moves on to another slot. Its dialog keeps the name it opened with unless it is
   * renamed, and the Assign button that had focus is usually disabled now - the pick repeats the
   * crew for the next sub - so focus would drop out of the dialog. Once the title has re-rendered,
   * focus moves to it, and a screen reader says which slot the picker is on.
   */
  private moveCharacterPickerTo(index: number): void {
    this.selectedSlotIndex.set(index);
    this.renameCharacterPickerDialog();

    const picker = this.characterPickerElement;

    if (!picker) {
      return;
    }

    const focusTitle = (): void => {
      picker
        .querySelector<HTMLElement>('#manual-team-picker-title')
        ?.focus({ preventScroll: true });
    };

    if (typeof globalThis.requestAnimationFrame === 'function') {
      globalThis.requestAnimationFrame(focusTitle);
      return;
    }

    globalThis.setTimeout(focusTitle, 0);
  }

  private renameCharacterPickerDialog(): void {
    if (this.characterPickerElement) {
      applyIonicModalDialogLabelToElement(this.characterPickerElement, this.characterPickerTitle());
    }
  }

  private isValidSlotIndex(index: number): boolean {
    return index >= 0 && index < MANUAL_TEAM_SLOT_COUNT;
  }

  private t(key: string, params?: Record<string, string | number>): string {
    return this.i18n.translate(key, params, 'manual-team-builder');
  }

  private resolveSharedTeamImportErrorDetails(error: Error | unknown): string[] {
    const details = [this.t('shareImport.error')];
    const diagnostic = resolveSavedTeamsImportDiagnostic(error);

    if (diagnostic) {
      details.push(
        this.i18n.translate('import.diagnosticCode', { code: diagnostic.code }, 'saved-teams'),
        this.i18n.translate(diagnostic.recoveryKey, undefined, 'saved-teams'),
      );
    }

    return details;
  }
}
