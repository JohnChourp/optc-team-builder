/**
 * 869f63guq. The one copy of the rules that read a Captain boost out of the ability text,
 * shared by the build that writes the dataset and by the app that reads it.
 *
 * Until this file those rules lived in several copies that had already drifted apart, and both
 * drifts reached the player:
 *
 *  - The cost and rarity scope ("Boosts ATK of Cost 20 or less characters by 3x") was taught to
 *    the build-time scope check in 869dc7dj5 and never to the runtime one, so Captain Coverage
 *    listed #458 Sengoku's 2,009 matching cards as "0 boosted" (869f63gqz).
 *  - The Character Edit override path re-derived boosts with an older copy of the dataset's
 *    parser, so a save that changed nothing moved 189 Captain boosts - #1044 Law ATK 4 -> 2
 *    (869f63gqd).
 *
 * The build is canonical. Every rule below was MOVED here from `scripts/lib/optc-dataset.mjs` and
 * `scripts/lib/captain-ability-coverage.mjs`, not rewritten, and the shipped dataset regenerates
 * unchanged from it. `scripts/lib/captain-grammar-parity.spec.ts`, in the `captain-contracts`
 * lane, checks over the whole shipped dataset that the build and the app still read every
 * Captain's boosts and cost or rarity scope the same way.
 *
 * Who reads what:
 *
 *  - `resolveCaptainBoosts` - the dataset's `captain_hp_boost` / `captain_atk_boost` /
 *    `captain_average_boost` (`resolveCharacterCaptainBoosts` in optc-dataset.mjs), a Local edit
 *    whose captain text changed (character-overrides.utils.ts), and a candidate's captain
 *    multipliers in the Auto Team Builder (auto-team-builder.utils.ts).
 *  - `hasCaptainCostOrRarityScope`, `readCaptainClauseRanges`, `captainValueInRange` - the cost
 *    and rarity scope of every generated tier (captain-ability-coverage.mjs), and who a cost- or
 *    rarity-scoped Captain actually boosts at runtime (captain-coverage.utils.ts and
 *    captain-coverage-filter.utils.ts).
 *  - `splitBoostedCaptainAbility` - the normal part for the boost columns above, the ability tags
 *    (auto-team-builder-ability-parser.mjs), the runtime coverage (captain-coverage.utils.ts) and
 *    the Auto Team Builder; the build turns the Boosted part into tiers of its own
 *    (captain-ability-coverage.mjs).
 *  - `rewriteBracketedCaptainConditions` - every reader of `normalizeCaptainBoostWordingVariants`,
 *    and the crew a Captain asks for (captain-tag-conditions.utils.ts): the team check, Captain
 *    Coverage and the Auto Team Builder.
 *
 * Three constraints keep it importable from both sides. Do not relax them:
 *
 *  1. IMPORT-FREE. Node loads this file by stripping its types, and then resolves imports the way
 *     it resolves JavaScript: an extensionless `./html-text.utils` does not load. That is why the
 *     HTML normalizer is passed in (`normalizeText`) rather than imported - each side hands over
 *     its own `normalizeHtmlToText`.
 *  2. ERASABLE SYNTAX ONLY - no `enum`, no `namespace`, no parameter properties. Type stripping
 *     deletes types; it does not compile anything.
 *  3. The `package.json` beside this file declares `"type": "module"`. Without it Node has to
 *     guess the format, re-parses the file as ESM and prints `MODULE_TYPELESS_PACKAGE_JSON` on
 *     every run of the importer - measured on Node 22.22.3, 24.15.0 and 26.0.0. Adding the field
 *     to the app's own package.json instead would turn every `.js` file in the repository into
 *     ESM.
 */

interface CaptainAbilityTextVariant {
  key?: string | null;
  text?: string | null;
}

/** The two fields the boost grammar reads. A dataset detail and a Local edit's detail both fit. */
export interface CaptainAbilityTextSource {
  captainAbility?: string | null;
  captainAbilityVariants?: readonly CaptainAbilityTextVariant[] | null;
}

export interface CaptainBoosts {
  captainHpBoost: number;
  captainAtkBoost: number;
  captainAverageBoost: number;
}

export interface CaptainValueRange {
  min?: number;
  max?: number;
  /** Exact values admitted besides min/max: "Cost 54 or 20 or less" is `{ max: 20, orValues: [54] }`. */
  orValues?: number[];
}

export interface CaptainClauseRanges {
  costRange?: CaptainValueRange;
  rarityRange?: CaptainValueRange;
}

const CAPTAIN_BRANCH_PATTERN =
  /\b(always active|standard captain|powered up captain|rampage captain)\s*:\s*/gi;
const CAPTAIN_EFFECT_CLAUSE_SEPARATOR =
  /,\s+(?=(?:and\s+)?(?:boosts?|reduces?|makes?|changes?|increases?|restores?|deals?|cuts?|lowers?|decreases?|sets?|adds?)\b)|\s+\band\s+(?=(?:boosts?|reduces?|makes?|changes?|increases?|restores?|deals?|cuts?|lowers?|decreases?|sets?|adds?)\b)/gi;
const SHARED_CAPTAIN_BOOST_MULTIPLIER_PATTERN =
  /\b(boosts?\s+(?:ATK|HP)\s+of\s+)((?:(?!\bby\s+\d).)+?)(\s+and\s+boosts?\s+(?:ATK|HP)\s+of\s+(?:(?!\bby\s+\d).)+?)(\s+by\s+(\d+(?:\.\d+)?)x)\b/gi;
const CONDITIONAL_CAPTAIN_BOOST_PREFIX_PATTERN =
  /^(?:(?:and|or|also|additionally|furthermore|then|otherwise)\b,?\s*)*(?:if|when)\b/i;
const INLINE_CAPTAIN_BOOST_CONDITION_PATTERN = /\b(?:if|when)\b/i;
const INLINE_CONDITIONAL_BOOST_RIDER_PATTERN =
  /,\s*(?:or\s+)?by\s+\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?\s+instead\b[^,.;]*/gi;
const TRAILING_CAPTAIN_BOOST_ALTERNATIVE_PATTERN =
  /(?:,\s*(?:(?:or|and)\s+)?|\s+and\s+)by\s+(\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?)(?:\s+instead)?\b((?:(?!(?:,\s*(?:(?:or|and)\s+)?|\s+and\s+)by\s+\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?\b)(?!\s+(?:and|but)\s+(?:boosts?|reduces?|makes?|changes?|increases?|restores?|deals?|cuts?|lowers?|decreases?|sets?|adds?)\b)[^,;])*)/gi;
const CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN = /\bby\s+\d+(?:\.\d+)?x(?:-\d+(?:\.\d+)?x)?\b/gi;
const DEFAULT_CAPTAIN_BRANCH_LABELS = new Set(['always active', 'standard captain']);
const PREFERRED_DEFAULT_CAPTAIN_VARIANT_KEYS = [
  'base',
  'captain',
  'description',
  'level0',
  'llbbase',
  'level1',
];

const COST_SUBSET_PATTERN =
  /\bcost\s+(?:\d+\s+or\s+(?:more|less|higher|lower)|\d+\s+or\s+\d+\s+or\s+(?:less|lower)|\d+\s*-\s*\d+|\d+)\s+characters?\b/i;
const COST_RANGE_PATTERN = /\bcost\s+(\d+)\s*-\s*(\d+)\s+characters?\b/i;
const COST_EXACT_PATTERN = /\bcost\s+(\d+)\s+characters?\b/i;
const COST_MIN_PATTERN = /\bcost\s+(\d+)\s+or\s+(?:more|higher)\s+characters?\b/i;
const COST_MAX_PATTERN = /\bcost\s+(\d+)\s+or\s+(?:less|lower)\s+characters?\b/i;
const RARITY_SUBSET_PATTERN =
  /\brarity\s+(?:\d+\s+or\s+(?:more|less|higher|lower|\d+\+))\s+characters?\b/i;
const RARITY_MIN_PATTERN = /\brarity\s+(\d+)\s+or\s+(?:more|higher)\s+characters?\b/i;
const RARITY_MAX_PATTERN = /\brarity\s+(\d+)\s+or\s+(?:less|lower)\s+characters?\b/i;
const RARITY_TIERED_PATTERN = /\brarity\s+(\d+)\s+or\s+\1\+\s+characters?\b/i;
// "Cost 54 or 20 or less characters": one exact cost besides a maximum (#459, #3399).
const COST_VALUE_OR_MAX_PATTERN =
  /\bcost\s+(\d+)\s+or\s+(\d+)\s+or\s+(?:less|lower)\s+characters?\b/i;

// The wording variants `normalizeCaptainBoostWordingVariants` rewrites.
const SINGULAR_POSSESSIVE_BOOST_PATTERN =
  /(\bboosts?\s+(?:(?!\bboosts?\b|\bby\b|\bthis\s+character\b)[^.;,])+?\s)character['’]s(\s+(?:ATK|HP|RCV)\b)/gi;
const MISSING_BY_BOOST_PATTERN =
  /(\bboosts?\s+(?:ATK|HP|RCV)(?:(?:,\s*|\s+and\s+)(?:ATK|HP|RCV))*\s+of\s+(?:(?!\bboosts?\b|\bby\b)[^.;])+?\s+characters)\s+(\d+(?:\.\d+)?x)\b/gi;
// 1amndjntg8d. "this character's" or "own" right before the stat, optionally before "ATK and"
// ("... HP by Nx"). Twin of the one in captain-coverage.utils.ts; change both together.
const SELF_ONLY_STAT_OWNER_LEAD_IN_PATTERN =
  /\b(?:this\s+character['’]s|own)(?:\s+(?:atk|hp)\s+and)?\s*$/i;
const SINGULAR_ALL_CHARACTER_PATTERN = /\ball\s+character\b(?!['’])/gi;
// 1amndjnucfk. "by approximately 5.25x" (#4034's Boosted Ability, #4139) reads as "by 5.25x".
const APPROXIMATE_MULTIPLIER_PATTERN = /\bby\s+approximately\s+(?=\d)/gi;
const RCV_THEN_THEIR_STAT_BOOST_PATTERN =
  /\b(boosts?)\s+RCV\s+of\s+((?:(?!\bboosts?\b|\bby\b)[^.;])+?\s+characters)\s+by\s+(\d+(?:\.\d+)?x)\s+and\s+their\s+(ATK|HP)\s+by\b/gi;
// 1amndjnudcf. "characters' ATK by 3.75x and HP by 1.25x" (#4116) hides whom a later "their ATK" means.
const POSSESSIVE_ATK_AND_HP_BOOST_PATTERN =
  /\b(boosts?)\s+((?:(?!\bboosts?\b|\bby\b|\b(?:ATK|HP|RCV)\b)[^.;])+?\s+characters)['’]\s+ATK\s+by\s+(\d+(?:\.\d+)?x)\s+and\s+HP\s+by\b/gi;
// 1amndjnxpr9. The wording upstream uses since 2026-12-25 (#4698 to #4709): four ways to write a boost.
// "ATK by 6x, HP by 1.65x" leaves out whose HP it is.
const ATK_THEN_BARE_HP_BOOST_PATTERN =
  /(\bATK\s+by\s+\d+(?:\.\d+)?x(?:\s+when\s+slots\s+match\s+\(\d+(?:\.\d+)?x\s+otherwise\))?),\s+HP(\s+and\s+RCV)?\s+by\b/gi;
const SLOTS_MATCH_BOOST_PATTERN =
  /\b(boosts?)\s+((?:(?!\bboosts?\b|\bby\b|\b(?:ATK|HP|RCV)\b)[^.;])+?\s+characters|crew)['’]s?\s+ATK\s+by\s+(\d+(?:\.\d+)?x)\s+when\s+slots\s+match\s+\((\d+(?:\.\d+)?x)\s+otherwise\)/gi;
const POSSESSIVE_ATK_THEN_THEIR_BOOST_PATTERN =
  /\b(boosts?)\s+((?:(?!\bboosts?\b|\bby\b|\b(?:ATK|HP|RCV)\b)[^.;])+?\s+characters|crew)['’]s?\s+ATK\s+by\s+(\d+(?:\.\d+)?x)(?=,\s+(?:and\s+)?boosts?\s+their\b)/gi;
const CHARGE_TIME_THEN_THEIR_ATK_BOOST_PATTERN =
  /(\breduces?\s+((?:(?!\bboosts?\b|\bby\b)[^.;])+?\s+characters|crew)['’]s?\s+Special\s+charge\s+time\b(?:(?!\bboosts?\b)[^.;])*?,\s+(?:and\s+)?boosts?)\s+their\s+ATK\s+by\b/gi;
// Its conditions stand in brackets, between two effects: "... by 10 turns [If 3 or more [Royalty]
// characters are on the crew] Boosts ...". An example in parentheses ("e.g. ...") would end the sentence.
const BRACKETED_CONDITION_PATTERN =
  /\s*[.;]?\s*\[(If|When)\s+((?:[^[\]]|\[[^[\]]*\])+)\]\s*([A-Z](?=[a-z]))?/g;
const EXAMPLE_IN_PARENTHESES_PATTERN = /\s*\(e\.g\.[^()]*\)/gi;
const CREW_COUNT_CONDITION_PATTERN =
  /\b(\d+(?:\s+or\s+more)?)\s+((?:(?!\bcharacters?\b)[^.;])+?)\s+characters?(?:\s+(?:are|is)\s+on\s+the\s+crew\b|(?=\s+(?:or|and)\s+\d))/gi;
// Not "a Captain or Friend/Helper Captain", nor a remark that may let the Friend Captain count.
const CAPTAIN_SEAT_CONDITION_PATTERN =
  /\bcharacter\s+is\s+a\s+Captain\b(?:\s+\(Friend\/Helper\s+Captain\s+does\s+not\s+count\))?(?!\s+or\b|\s*\()/gi;
const ACTION_SPECIAL_CONDITION_PATTERN = /\bfor\s+the\s+Action\s+Special\b/gi;
const QUOTED_TERRITORY_CONDITION_PATTERN =
  /["“”]Territory:\s*([^"“”]+?)(?:\s+(?:class|type))?["“”]/gi;
const HP_RIDER_BEFORE_ATK_ALTERNATIVES_PATTERN =
  /(\bboosts?\s+((?:(?!\bboosts?\b|\bby\b)[^.;,])+?)\s+characters['’]\s+ATK\s+by\s+\d+(?:\.\d+)?x)\s+and\s+their\s+HP\s+by\s+(\d+(?:\.\d+)?x)((?:,\s*by\s+\d+(?:\.\d+)?x\s+after\s+[^,.;]+)+)/gi;

/**
 * The HP, ATK and average boost a Captain gives, read from its default captain text: the
 * unconditional clauses of its "Always Active" / "Standard Captain" branch, or of the whole text
 * when it has no branches.
 *
 * `normalizeText` is the caller's own `normalizeHtmlToText` - see the header for why it is not
 * imported. The captain text is normalized once here, and a match is normalized again before the
 * self-only test, exactly as the build always did.
 */
export function resolveCaptainBoosts(
  detail: CaptainAbilityTextSource | null | undefined,
  normalizeText: (text: string) => string,
): CaptainBoosts {
  // 1amndjnucfk. The columns hold the normal ability, never the Boosted Ability after it.
  const captainText = splitBoostedCaptainAbility(resolveDefaultCaptainAbilityText(detail)).normal;
  const defaultCaptainText = extractDefaultCaptainBoostText(captainText, normalizeText);
  const captainHpBoost = extractHighestCaptainBoost(defaultCaptainText, 'hp', normalizeText);
  const captainAtkBoost = extractHighestCaptainBoost(defaultCaptainText, 'atk', normalizeText);

  return {
    captainHpBoost,
    captainAtkBoost,
    captainAverageBoost: (captainHpBoost + captainAtkBoost) / 2,
  };
}

/**
 * 1amndjnucfk. "Boosted Ability:" starts a second, stronger copy of the whole Captain ability:
 * "Boosts ATK of all characters by 3x and their HP by 1.2x. Boosted Ability: Boosts ATK of all
 * characters by 5x and their HP by 1.3x." (#3445). 49 characters carry it, each text once. No
 * reader knew the label, so each took the larger numbers of the two as the normal ability.
 *
 * The owner's rules: Tier 1 is the normal ability and the Boosted Ability is a tier of its own
 * (2026-12-05), and the boost columns, the Auto Team Builder and the coverage (2026-12-07) and the
 * ability tags (2026-12-24) read the normal ability only. The Boosted Ability is read like a
 * "Powered Up Captain:" branch.
 */
const BOOSTED_ABILITY_LABEL_PATTERN = /\bBoosted Ability\s*:/i;

/** The label the build gives the Boosted Ability tiers, as a `captain-branch-state` trigger. */
export const BOOSTED_ABILITY_BRANCH_LABEL = 'Boosted Ability';

export interface BoostedCaptainAbilityParts {
  /** The text before "Boosted Ability:", or the whole text when it has none. */
  normal: string;
  /** The text after the label; `null` when the text has no Boosted Ability. */
  boosted: string | null;
}

export function splitBoostedCaptainAbility(text: string | null | undefined): BoostedCaptainAbilityParts {
  const value = String(text ?? '');
  const label = BOOSTED_ABILITY_LABEL_PATTERN.exec(value);

  if (!label) {
    return { normal: value, boosted: null };
  }

  return {
    normal: value.slice(0, label.index).trim(),
    boosted: value.slice(label.index + label[0].length).trim(),
  };
}

/**
 * The captain text a boost is read from: the first preferred variant that has text, then any
 * variant with text, then `captainAbility`.
 */
function resolveDefaultCaptainAbilityText(
  detail: CaptainAbilityTextSource | null | undefined,
): string {
  const candidateVariants = detail?.captainAbilityVariants;
  const variants: readonly CaptainAbilityTextVariant[] = Array.isArray(candidateVariants)
    ? candidateVariants
    : [];
  const preferredVariant = PREFERRED_DEFAULT_CAPTAIN_VARIANT_KEYS.map((key) =>
    variants.find((variant) => String(variant?.key ?? '').toLowerCase() === key && variant?.text),
  ).find(Boolean);
  const fallbackVariant = variants.find((variant) => variant?.text);

  return String(
    preferredVariant?.text ?? fallbackVariant?.text ?? detail?.captainAbility ?? '',
  ).trim();
}

/** A clause scoped by cost ("Cost 20 or less characters") or rarity ("Rarity 4 or 4+ characters"). */
export function hasCaptainCostOrRarityScope(clause: string): boolean {
  return COST_SUBSET_PATTERN.test(clause) || RARITY_SUBSET_PATTERN.test(clause);
}

/**
 * The cost and rarity range one clause names, folded over the ranges already read from earlier
 * clauses of the same tier (`previous`).
 *
 * The fold is the build's: every match spreads the range read so far and then writes its own
 * bound, so the generated tiers keep the exact key order they have always had. A caller reading a
 * single clause passes nothing.
 */
export function readCaptainClauseRanges(
  clause: string,
  previous: CaptainClauseRanges = {},
): CaptainClauseRanges {
  let costRange = previous.costRange;
  let rarityRange = previous.rarityRange;

  // 1amndjnqk7g. The exact costs of an earlier "Cost 54 or 20 or less" clause belong to that
  // clause: a later clause that names a cost of its own does not inherit them.
  if (costRange?.orValues !== undefined && COST_SUBSET_PATTERN.test(clause)) {
    costRange = { ...costRange };
    delete costRange.orValues;
  }

  const costRangeMatch = clause.match(COST_RANGE_PATTERN);
  if (costRangeMatch !== null) {
    costRange = {
      ...(costRange ?? {}),
      min: Number(costRangeMatch[1]),
      max: Number(costRangeMatch[2]),
    };
  } else {
    // "Cost N characters" (exact, no qualifier) - equivalent to a closed range [N, N].
    // Only applied when no other cost qualifier already matched, to avoid double-counting
    // patterns like "Cost N or more" / "Cost A-B" which contain "Cost N" as a substring.
    const costExact = clause.match(COST_EXACT_PATTERN);
    const hasOtherCostMatch = COST_MIN_PATTERN.test(clause) || COST_MAX_PATTERN.test(clause);
    if (costExact !== null && !hasOtherCostMatch) {
      const exact = Number(costExact[1]);
      costRange = {
        ...(costRange ?? {}),
        min: exact,
        max: exact,
      };
    }
  }
  const costMin = clause.match(COST_MIN_PATTERN);
  const costMax = clause.match(COST_MAX_PATTERN);
  if (costMin !== null) {
    costRange = {
      ...(costRange ?? {}),
      min: Number(costMin[1]),
    };
  }
  if (costMax !== null) {
    costRange = {
      ...(costRange ?? {}),
      max: Number(costMax[1]),
    };
  }
  const costValueOrMax = clause.match(COST_VALUE_OR_MAX_PATTERN);
  if (costValueOrMax !== null) {
    costRange = {
      ...(costRange ?? {}),
      max: Number(costValueOrMax[2]),
      orValues: [Number(costValueOrMax[1])],
    };
  }

  const rarityTiered = clause.match(RARITY_TIERED_PATTERN);
  if (rarityTiered !== null) {
    // "Rarity N or N+ characters" - exact-tier (both base and trained Rarity N units).
    // The "+" suffix is OPTC's trained-rarity marker; the boost still scopes to that single
    // rarity level (a Rarity 5 unit does not get the Rarity 4 tier's boost).
    const exact = Number(rarityTiered[1]);
    rarityRange = {
      ...(rarityRange ?? {}),
      min: exact,
      max: exact,
    };
  } else {
    const rarityMin = clause.match(RARITY_MIN_PATTERN);
    const rarityMax = clause.match(RARITY_MAX_PATTERN);
    if (rarityMin !== null) {
      rarityRange = {
        ...(rarityRange ?? {}),
        min: Number(rarityMin[1]),
      };
    }
    if (rarityMax !== null) {
      rarityRange = {
        ...(rarityRange ?? {}),
        max: Number(rarityMax[1]),
      };
    }
  }

  return { costRange, rarityRange };
}

/**
 * Whether a cost or rarity value is inside a range; an absent range admits everything. A value
 * the range names in `orValues` ("Cost 54 or 20 or less") is admitted too.
 */
export function captainValueInRange(value: number, range: CaptainValueRange | undefined): boolean {
  return (
    range === undefined ||
    (range.orValues?.includes(value) ?? false) ||
    ((range.min === undefined || value >= range.min) &&
      (range.max === undefined || value <= range.max))
  );
}

/**
 * 1amndjnqk7g. The same Captain boost written a way the tier and coverage readers do not know,
 * rewritten into the wording they read. Each rewrite keeps the meaning and the multiplier:
 *
 *  - "Boosts Slasher and Driven character's ATK by 2.25x" -> "... characters' ATK by 2.25x"
 *    (#2001, #2096, #2097); "this character's ATK" stays self-only.
 *  - "Boosts ATK of [QCK], Slasher, and Free Spirit characters 3.25x" -> "... characters by 3.25x"
 *    (#4044).
 *  - "Boosts ATK of all character by 4x" -> "... all characters by 4x" (#4261).
 *  - "by approximately 5.25x" -> "by 5.25x" (#4034, #4139).
 *  - "Boosts RCV of Cerebral characters by 1.5x and their ATK by 1.5x" -> "... by 1.5x and boosts
 *    ATK of Cerebral characters by 1.5x" (#1366); "their HP" after RCV is read the same way.
 *  - "Boosts X characters' ATK by 2.75x and their HP by 1.2x, by 3x after 2 consecutive PERFECTs"
 *    -> "Boosts X characters' ATK by 2.75x, by 3x after 2 consecutive PERFECTs. Boosts HP of X
 *    characters by 1.2x" (#2097): the alternatives raise the ATK, and read after the HP rider
 *    they were taken for HP.
 *  - "Boosts X characters' ATK by 3.75x and HP by 1.25x" -> "Boosts ATK of X characters by 3.75x and
 *    their HP by 1.25x" (#4116), so a later "boosts their ATK by 4.5x when ..." finds its target.
 *
 * And the wording upstream uses since 2026-12-25 (1amndjnxpr9), with its bracketed conditions read
 * by `rewriteBracketedCaptainConditions`:
 *
 *  - "ATK by 6x, HP by 1.65x" -> "ATK by 6x and their HP by 1.65x" (#4047, #4698, #4702, #4703).
 *  - "Boosts crew's ATK by 5.75x when slots match (5.5x otherwise)" -> "Boosts ATK of crew by 5.75x
 *    when slots match, boosts ATK of crew by 5.5x" (#4698, #4703).
 *  - "Boosts X characters' ATK by 5.5x, boosts their ..." -> "Boosts ATK of X characters by 5.5x,
 *    boosts their ..." (#4709).
 *  - "Reduces X characters' Special charge time by 2 turns ..., boosts their ATK by 6x" -> "...,
 *    boosts ATK of X characters by 6x" (#4702). "crew's" may stand for "X characters'" in the last three.
 *
 * The build runs it before it writes the tiers and the app before it reads a Captain's coverage,
 * so both read one wording. `resolveCaptainBoosts` runs it too (1amndjnrqtv), so the dataset's
 * `captain_*_boost` columns, a Local edit and the Auto Team Builder read the same wording.
 */
const THEIR_STAT_RIDER_PATTERN =
  /^(?:and\s+)?boosts?\s+their\s+(ATK(?:\s+and\s+HP)?|HP(?:\s+and\s+ATK)?)\s+by\s+(.+)$/i;
const BOOST_TARGET_PATTERN =
  /\bboosts?\s+(?:ATK|HP)(?:\s+and\s+(?:ATK|HP))?\s+of\s+(.+?)\s+by\s+\d/i;
const SELF_ONLY_BOOST_TARGET_PATTERN = /^this\s+character$/i;
const SELF_ONLY_BOOST_THEIR_RIDER_PATTERN =
  /\bboosts?\s+(?:(?:ATK|HP)(?:\s+and\s+(?:ATK|HP))?\s+of\s+this\s+character|own\s+(?:attack|ATK))\s+by\s+\d+(?:\.\d+)?x(?:\s+instead)?(,\s+their\s+(ATK(?:\s+and\s+HP)?|HP(?:\s+and\s+ATK)?)\s+by\s+(\d+(?:\.\d+)?x))/i;

/**
 * 1amndjntmpc. Where a Captain's effect text breaks into clauses, for the build (stored tiers) and
 * the app (Captain Coverage, Auto Team Builder) alike. They kept two copies until 2026-12-03, and
 * only the app's broke before "but", so they read 5 Captain texts differently. One copy now for
 * those two. The boost columns keep their own CAPTAIN_EFFECT_CLAUSE_SEPARATOR above (1amndjntmpd
 * measured that it changes no boost). Global flag: use it with `.split()` only, never `.test()`.
 */
export const CAPTAIN_COVERAGE_CLAUSE_SEPARATOR =
  /,\s+(?=(?:(?:and|but)\s+)?(?:boosts?|reduces?|cuts?|makes?|changes?|increases?|decreases?|adds?|recovers?|heals?|sets?|guarantees?|restores?)\b)|\s+(?:and|but)\s+(?=(?:boosts?|reduces?|cuts?|makes?|changes?|increases?|decreases?|adds?|recovers?|heals?|sets?|guarantees?|restores?)\b)/gi;

/**
 * 1amndjnrqtw. "Boosts ATK of [INT] characters by 4.25x, boosts their HP by 1.4x": once the text
 * is split at ", boosts", the rider "boosts their HP by 1.4x" names nobody and every scope check
 * throws it away. Give it the target of the closest earlier boost among the clauses of one
 * sentence, so it reads "boosts HP of [INT] characters by 1.4x". A rider with no earlier boost
 * is left as it is. The build and the app both call this right after their clause split.
 */
export function resolveTheirStatRiders(clauses: readonly string[]): string[] {
  let lastTarget: string | null = null;
  const resolved: string[] = [];

  for (const clause of clauses) {
    for (const part of lastTarget ? splitSelfOnlyBoostTheirRider(clause) : [clause]) {
      const rider = THEIR_STAT_RIDER_PATTERN.exec(part.trim());
      if (rider) {
        resolved.push(lastTarget ? `boosts ${rider[1]} of ${lastTarget} by ${rider[2]}` : part);
        continue;
      }

      const target = BOOST_TARGET_PATTERN.exec(part)?.[1]?.trim();
      // 1amndjntmpc. "this character" is the Captain alone, never whom a later "their" means.
      if (target && !SELF_ONLY_BOOST_TARGET_PATTERN.test(target)) {
        lastTarget = target;
      }
      resolved.push(part);
    }
  }

  return resolved;
}

/**
 * 1amndjntmpc. "Boosts ATK of Shooter and Driven characters by 3.75x, but boosts ATK of this
 * character by 4.5x, their HP by 1.3x" (#3299, #3300): once the text is split at "but", the HP
 * rider is left inside the Captain's own boost, and the app dropped it with that clause. Split it
 * off as "boosts their HP by 1.3x", so it takes the target of the closest earlier boost that is
 * not the Captain alone, which is what the build read before it split at "but". Called only once
 * such a target exists: with none, the clause stays whole, as it was.
 */
function splitSelfOnlyBoostTheirRider(clause: string): string[] {
  const match = SELF_ONLY_BOOST_THEIR_RIDER_PATTERN.exec(clause);
  if (!match) {
    return [clause];
  }

  const [whole, rider = '', stat, multiplier] = match;
  const riderStart = match.index + whole.length - rider.length;
  return [clause.slice(0, riderStart), `boosts their ${stat} by ${multiplier}`];
}

export function normalizeCaptainBoostWordingVariants(text: string): string {
  if (!text) {
    return text;
  }

  return rewriteBracketedCaptainConditions(String(text))
    .replace(APPROXIMATE_MULTIPLIER_PATTERN, 'by ')
    .replace(SINGULAR_POSSESSIVE_BOOST_PATTERN, "$1characters'$2")
    .replace(MISSING_BY_BOOST_PATTERN, '$1 by $2')
    .replace(SINGULAR_ALL_CHARACTER_PATTERN, 'all characters')
    .replace(POSSESSIVE_ATK_AND_HP_BOOST_PATTERN, '$1 ATK of $2 by $3 and their HP by')
    .replace(ATK_THEN_BARE_HP_BOOST_PATTERN, '$1 and their HP$2 by')
    .replace(SLOTS_MATCH_BOOST_PATTERN, '$1 ATK of $2 by $3 when slots match, boosts ATK of $2 by $4')
    .replace(POSSESSIVE_ATK_THEN_THEIR_BOOST_PATTERN, '$1 ATK of $2 by $3')
    .replace(CHARGE_TIME_THEN_THEIR_ATK_BOOST_PATTERN, '$1 ATK of $2 by')
    .replace(
      RCV_THEN_THEIR_STAT_BOOST_PATTERN,
      (_match: string, boosts: string, target: string, multiplier: string, stat: string) =>
        `${boosts} RCV of ${target} by ${multiplier} and boosts ${stat} of ${target} by`,
    )
    .replace(
      HP_RIDER_BEFORE_ATK_ALTERNATIVES_PATTERN,
      (
        _match: string,
        atkClause: string,
        target: string,
        hpMultiplier: string,
        alternatives: string,
      ) => `${atkClause}${alternatives}. Boosts HP of ${target} characters by ${hpMultiplier}`,
    );
}

/**
 * 1amndjnxpr9. Since 2026-12-25 upstream writes a Captain's conditions in brackets: "[If 4 or more
 * [Giant] [Royalty] characters are on the crew] Boosts Striker characters' ATK by 1.25x" (#4698 to
 * #4709). Every reader knows the sentence "If your crew has 4 or more [Giant] [Royalty] characters,
 * boosts ...", and took the bracketed one for a boost that always holds. Rewritten into that
 * sentence, a condition nobody knows still reads as a condition.
 *
 * `normalizeCaptainBoostWordingVariants` runs it for the tiers, the coverage and the boost columns,
 * and `parseCaptainTagConditionBranches` for the crew a Captain asks for.
 */
export function rewriteBracketedCaptainConditions(text: string): string {
  return text
    .replace(EXAMPLE_IN_PARENTHESES_PATTERN, '')
    .replace(BRACKETED_CONDITION_PATTERN, (_match: string, word: string, condition: string, effectStart = '') => {
      const known = condition
        .replace(CREW_COUNT_CONDITION_PATTERN, 'your crew has $1 $2 characters')
        .replace(CAPTAIN_SEAT_CONDITION_PATTERN, 'this character is your Captain')
        .replace(ACTION_SPECIAL_CONDITION_PATTERN, 'with their Action Special')
        .replace(QUOTED_TERRITORY_CONDITION_PATTERN, 'Territory: $1');
      return `. ${word} ${known}, ${effectStart.toLowerCase()}`;
    });
}

function extractDefaultCaptainBoostText(
  text: string,
  normalizeText: (text: string) => string,
): string {
  // 1amndjnrqtv. The same wording rule the tiers read through, so the boost columns stop reading
  // #4044 as ATK 0 and #2097's PERFECT alternatives as HP.
  const normalizedText = normalizeSharedCaptainBoostMultipliers(
    normalizeCaptainBoostWordingVariants(normalizeText(text)),
  );
  const branches = extractCaptainBranches(normalizedText);

  if (!branches.length) {
    return normalizedText;
  }

  const defaultBranches = branches
    .filter((branch) => DEFAULT_CAPTAIN_BRANCH_LABELS.has(branch.label))
    .map((branch) => branch.text)
    .filter(Boolean);

  return defaultBranches.length
    ? defaultBranches.join('. ')
    : (branches[0]?.text ?? normalizedText);
}

// "boosts ATK of X and boosts HP of Y by Nx" -> "boosts ATK of X by Nx and boosts HP of Y by Nx"
// so each side carries its own multiplier through the clause splitter.
function normalizeSharedCaptainBoostMultipliers(text: string): string {
  if (!text) {
    return text;
  }

  return String(text).replace(
    SHARED_CAPTAIN_BOOST_MULTIPLIER_PATTERN,
    (
      _match: string,
      prefix: string,
      firstTarget: string,
      middle: string,
      byClause: string,
      multiplier: string,
    ) => `${prefix}${firstTarget.trimEnd()} by ${multiplier}x${middle}${byClause}`,
  );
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

function extractHighestCaptainBoost(
  text: string,
  stat: 'atk' | 'hp',
  normalizeText: (text: string) => string,
): number {
  const pattern = new RegExp(`\\b${stat}\\b[^.;]*?\\bby\\s+(\\d+(?:\\.\\d+)?)x`, 'gi');

  return extractDefaultCaptainBoostClauses(text).reduce((highest, clause) => {
    return [...clause.matchAll(pattern)].reduce((clauseHighest, match) => {
      if (
        isSelfOnlyCaptainBoostMatch(match[0], normalizeText) ||
        isSelfOnlyCaptainBoostLeadIn(clause.slice(0, match.index ?? 0), normalizeText)
      ) {
        return clauseHighest;
      }

      const value = Number(match[1]);
      return Number.isFinite(value) && value > clauseHighest ? value : clauseHighest;
    }, highest);
  }, 0);
}

function extractDefaultCaptainBoostClauses(text: string): string[] {
  return splitCaptainEffectClauses(text)
    .map(stripInlineConditionalBoostRiders)
    .filter(
      (clause) =>
        !isConditionGatedCaptainBoostClause(clause) &&
        /\bboosts?\b/i.test(clause) &&
        /\b(?:atk|hp)\b/i.test(clause) &&
        /\bby\s+\d+(?:\.\d+)?x\b/i.test(clause),
    );
}

function splitCaptainEffectClauses(text: string): string[] {
  return splitCaptainSentences(text)
    .flatMap((clause) =>
      isConditionalCaptainBoostClause(clause)
        ? [clause]
        : clause
            .split(CAPTAIN_EFFECT_CLAUSE_SEPARATOR)
            .flatMap(expandTrailingCaptainBoostAlternatives),
    )
    .map((clause) => clause.trim())
    .filter(Boolean);
}

function splitCaptainSentences(text: string): string[] {
  const clauses: string[] = [];
  let current = '';
  const value = String(text ?? '');

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    const previousCharacter = value[index - 1] ?? '';
    const nextCharacter = value[index + 1] ?? '';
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

function isConditionalCaptainBoostClause(clause: string): boolean {
  return CONDITIONAL_CAPTAIN_BOOST_PREFIX_PATTERN.test(clause.trim());
}

function stripInlineConditionalBoostRiders(clause: string): string {
  return normalizeCaptainBoostClause(clause.replace(INLINE_CONDITIONAL_BOOST_RIDER_PATTERN, ''));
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
    normalizeCaptainBoostClause(`${primaryClause}${trailingSharedSuffix}`),
    ...alternatives.map((alternative) =>
      normalizeCaptainBoostClause(
        `${sharedBoostPrefix} by ${alternative[1]}${alternative[2] ?? ''}${trailingSharedSuffix}`,
      ),
    ),
  ];
}

function resolvePrimaryMultiplierForTrailingAlternative(
  primaryClause: string,
): RegExpMatchArray | undefined {
  const primaryMultipliers = [...primaryClause.matchAll(CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN)];
  CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN.lastIndex = 0;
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

function normalizeCaptainBoostClause(clause: string): string {
  return String(clause ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim();
}

function isConditionGatedCaptainBoostClause(clause: string): boolean {
  const normalizedClause = clause.trim();

  if (isConditionalCaptainBoostClause(normalizedClause)) {
    return true;
  }

  const conditionIndex = findInlineConditionIndex(normalizedClause);
  const multiplierIndex = normalizedClause.search(/\bby\s+\d+(?:\.\d+)?x\b/i);

  return conditionIndex > multiplierIndex && multiplierIndex >= 0;
}

function findInlineConditionIndex(clause: string): number {
  const multiplierMatch = CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN.exec(clause);
  CAPTAIN_BOOST_MULTIPLIER_VALUE_PATTERN.lastIndex = 0;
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

function isSelfOnlyCaptainBoostMatch(
  matchText: string,
  normalizeText: (text: string) => string,
): boolean {
  const normalizedText = normalizeText(matchText);

  return (
    /\b(?:atk|hp)\b[^,.;]{0,80}\b(?:this character|self)\b/i.test(normalizedText) ||
    /\bown\s+(?:atk|hp)\b/i.test(normalizedText)
  );
}

// 1amndjntg8d. The stat pattern starts at "ATK"/"HP", so a self-only owner written before the stat
// ("Boosts this character's ATK by 2x", "... and own ATK by 2x") never reaches the test above.
function isSelfOnlyCaptainBoostLeadIn(
  leadIn: string,
  normalizeText: (text: string) => string,
): boolean {
  return SELF_ONLY_STAT_OWNER_LEAD_IN_PATTERN.test(normalizeText(leadIn));
}
