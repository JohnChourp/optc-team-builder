# Maintainer Validation Guide

This guide is the first stop when choosing validation for OPTC Team Builder
changes. It groups the app's contract tests, browser performance harnesses,
release-detector checks, release-readiness reporting, and broad UI validation so
maintainers can pick the smallest useful path without rereading prior audits.
Use `docs/maintainer-operations.md` first when you need the broader
public-versus-private operations map before selecting a validation command.
Use `docs/github-linked-task-template.md` when drafting or closing a
ClickUp-backed task that should preserve rationale, GitHub links, verification,
and residual-risk notes.
Use `docs/cross-repo-architecture-map.md` when the change crosses data import,
generated assets, runtime matching, release detection, and brain audit evidence.
Use `docs/dependency-maintenance-policy.md` before reviewing dependency,
workflow, browser-test, performance, release-check, release-readiness, or native
tooling updates.
Use `docs/feature-coverage-map.md` when you need to find the owner and current
coverage assets for a specific product or operational flow before choosing one
of the validation paths below. Use `docs/fixture-ownership-guide.md` before
adding or moving fixtures across browser, contract, performance, release-check,
or release-readiness suites. Use `docs/review-ownership-policy.md` when a
change touches critical release, CI, fixture, data, evidence, or app-runtime
paths and you need the reviewer routing and cross-repo escalation rule.
Use `docs/post-merge-smoke-pack.md` after risky merges that need a short web
and release-adjacent confidence pass instead of a full release sign-off cycle.
Use `docs/copy-review-checklist.md` before changing user-facing copy, public
guide text, or release-maintenance wording so English and hybrid Greek terms
stay aligned.
Use `docs/docs-drift-map.json` when a feature/workflow path moves and you need
the required docs entry points that should move with it.
Use `docs/branch-lifecycle-policy.md` before retrying or documenting post-merge
branch cleanup, especially when GitHub returns GH013 for a merged branch.
Use `docs/ci-trigger-policy.md` before adding or restoring any workflow trigger:
GitHub Actions never runs on pull requests or main pushes, so `npm run
verify:local` is what proves a change, and `npm run actions:ci-triggers` fails
the moment a workflow tries to schedule itself off a PR or a main push again.
Use `npm run doctor:maintainer -- --profile=ci --brain-root
../optc-team-builder-brain` first when a local setup, sibling checkout, package
script, or workflow prerequisite looks suspect.

## Decision Table

| Change type | Lightweight validation | Deep validation | What it proves | Artifact location |
| --- | --- | --- | --- | --- |
| Captain ability parser or generated captain metadata | `npm run test:captain-contracts` plus `npm run test:ci -- --include src/app/core/services/auto-team-builder-ability-parser.spec.ts` | Lightweight parser/generated gates plus `npm run test:ci -- --include scripts/import-optc-data.spec.ts --include scripts/lib/captain-ability-coverage.spec.ts`; add full `npm run test:ci` when shared runtime code changed | The builder-ability parser, script-side import boosts, and generated coverage tiers stay aligned on the shared golden captain cases | Test output only |
| Runtime captain matching or ability requirement matching | `npm run test:ci -- --include src/app/core/services/captain-coverage.utils.spec.ts --include src/app/core/services/auto-team-builder-ability-match.utils.spec.ts` | Lightweight runtime specs plus `npm run test:captain-contracts`; add full `npm run test:ci` when shared utilities or page behavior changed | Angular runtime captain coverage and ability matching stay aligned with generated captain metadata | Test output only |
| Auto Team Builder recommendation quality or explanation trust benchmark | `npm run test:ci -- --include src/app/core/services/auto-team-builder.recommendation-benchmark.spec.ts` | Focused benchmark plus engine/service specs when scoring, filtering, fallback, or explanation reason logic changes | Representative team-building cases still pick sensible utility and leader-scope teams, explain fallback, and fail with structural coverage context instead of incidental UI ordering | Test output only |
| Manual-character overlays or dataset integrity checks | `npx vitest run scripts/lib/dataset-integrity.spec.ts scripts/lib/optc-dataset.spec.ts scripts/lib/manual-character-overlay.spec.ts scripts/lib/manual-character-apply.spec.ts scripts/upsert-manual-character.spec.ts` | Lightweight manual-character specs plus `npx vitest run scripts --reporter=dot`; add `npm run test:captain-contracts` when generated ability metadata is touched | Manual overlays, linked canonical ids, generated dataset integrity, and broad script sweeps stay trustworthy | Test output only |
| A Web Worker call site, a worker module, or how a service falls back when its worker fails | `npm run test:worker-bundling` | Same lane; it already builds. Add `npm run test:ci -- --include src/app/core/services/worker-fallback.utils.spec.ts` when the fallback reporting changes | Every `new Worker` call site still has the one form Angular rewrites, every worker is emitted and referenced, and a worker that cannot start or fails logs `optc:worker-fallback` instead of silently running on the main thread (869f138qj). Each of the three workers has a proven-red mutation in both phases: a copy of its real call site in another form, its module removed, and its chunk removed from a real build | Test output only |
| The importer, a hand-maintained file under `scripts/data/`, or the upstream file register | `npm run dataset:pipeline -- --check` | `npm run test:import-pipeline` runs the reader and register tests first, then the check. `npm run dataset:pipeline` rewrites the document; `npm run dataset:pipeline -- --refresh-upstream` re-lists upstream first, with network | `docs/import-pipeline.json` still lists the importer's stages, every file in `scripts/data/` is read by something or has a recorded reason why only a person reads it (869f138r4), and every file in upstream's `common/data` is read by the importer or classified in `scripts/lib/upstream-file-register.mjs`, with the importer and the register agreeing (869f63gtp) | Test output only |
| An offline image pack, the dataset manifest, or `ngsw-config.json` | `npm run packs:contract -- --check` | `npm run test:packs-contract` runs the reader tests first, then the check. `npm run packs:contract` rewrites the document | Every pack has a contract entry and still holds the number of files the manifest claims, and the recorded byte drift is what the manifest's cache-record total differs from the files by (869f138qw) | Test output only |
| A Web Worker's models file, or the protocol document | `npm run workers:protocols -- --check` | `npm run test:worker-protocols` runs the reader tests first, then the check. `npm run workers:protocols` rewrites the document | `docs/worker-protocols.json` still matches the three workers' models - 17 messages, each with a direction taken from its union name, and the correlation field each worker uses (869f138qx) | Test output only |
| Any app source, when it starts or stops importing something from `src/app/shared/` | `npm run shared:component-map -- --check` | `npm run test:component-map` runs the reader tests first, then the check. `npm run shared:component-map` rewrites the document | `docs/shared-component-map.json` still lists every shared component's hosts, inputs and outputs as the imports say - 17 components, 69 host relationships (869f138qz) - and every component has a constraint entry, even where none is established | Test output only |
| The seed, or anything that changes the database's tables or columns | `npm run dataset:schema -- --check` | `npm run test:dataset-schema` runs the reader tests first, then the check. `npm run dataset:schema` rewrites the document | `docs/dataset-schema.json` is still the schema the committed seed has - seven tables, their columns and types, which columns hold JSON, and that there are no indexes (869f138qt) | Test output only |
| A shared picker under `src/app/shared/`, or the component beside it | `npm run shared:picker-dismissal` | `npm run test:picker-dismissal` runs the finding tests first, then the check | Every shared picker still treats a backdrop or Escape close exactly as Cancel, and an explicit Save or Cancel exactly once. All six kept the contract when it was written; nothing protected it (869f138pv). The contract is in [shared-picker-behaviour.md](shared-picker-behaviour.md) | Test output only |
| The secret scanner, its rules or fixtures, the git hooks, `.gitignore`, or either build that ships files (`build:pages`, `scripts/release-and-tag.sh`) | `npm run secrets:scan` | `npm run test:secrets` runs the rule, hook and layer tests first, then the scan | No tracked file carries a value shaped like a credential - real or fake - and all five layers are still wired: pre-commit, pre-push, this lane, the published-site build and the APK build. GitHub secret scanning alert #1 was a fake Google API key in a test fixture; push protection never blocks that type (869f33bru) | Test output only |
| A page or component template that declares an `<ion-modal>`, or the handler it binds | `npm run a11y:modal-labels` | `npm run test:modal-labels` runs the finding tests first, then the check | Every modal carries a name a screen reader can read - an `aria-label` on the element, or a `(didPresent)` that reaches `applyIonicModalDialogLabel`. Before the guard, 10 of 22 had neither (869f138q3) | Test output only |
| A page or component template that shows a derived value on an Ionic control | `npm run a11y:accessible-names` | `npm run test:accessible-names` runs the rule tests first, then the check | No Ionic control hides a derived value behind a static `aria-label`, and none carries an `aria-describedby` - Ionic's `inheritAttributes` calls `removeAttribute`, so it MOVES that attribute into the shadow root where its IDREF cannot reach a light-DOM id and the description reaches nobody. Three filter triggers shipped announcing a static label while the screen read `3 filter(s) in 2 group(s)` (869f13gaw) | Test output only |
| Anything under `src/`, `public/` or `scripts/` when you are about to read something out of `dist/` | `npm run build:stamp:check` | `npm run test:build-stamp` runs the freshness tests | A built `dist/` states its provenance - commit, UTC build time, and **which generation steps ran** - and a stale one is detected rather than trusted. The step list is the part an mtime cannot give you: on 2026-09-12 a `dist/` newer than every source file still returned a 7-URL sitemap against a live 4,637, because `seo:pages` had not run (869f13gbb). The check is informational by default and only exits non-zero with `--require-fresh`, so a machine that has never built is not a failure | Test output only |
| The ability catalogue, the ability parser, or anything that rewrites the generated dataset | `npm run abilities:catalogue-check` | `npm run test:ability-catalogue` runs the finding tests first, then the check | The catalogue's character lists are still exactly the index of `character_details.builderAbilities` in the seed beside it, so a pair regenerated separately cannot drift silently (869f138qm) | Test output only |
| Dataset delivery: `ngsw-config.json`, the seed, the database builder, or the loader | `npm run test:dataset-delivery` | Same lane; it already builds. Add `npm run test:ci -- --include src/app/core/services/dataset-database-loader.utils.spec.ts` for loader changes | Nothing large is prefetched uncompressed, and the shipped `optc-seed.sqlite.gz` is exactly the database the seed builds | Test output only |
| Dataset-change digest schema, generated-data review summary, or PR digest workflow | `npm run test:dataset-digest` | Focused digest tests plus one real `npm run dataset:digest -- --base-ref origin/main --head-ref HEAD --output /tmp/dataset-change-digest.md --json-output /tmp/dataset-change-digest.json`; add captain/source-data gates for parser changes | Parser/import PRs get a scan-friendly summary of manifest counts, generated records, captain tiers, builder abilities, ability catalog deltas, and suspicious churn | GitHub Actions artifact `dataset-change-digest`; local paths passed to `--output` and `--json-output` |
| AND/OR tag-set filters (ability tags or `characterTags`) | `npm run test:ci -- --include src/app/core/services/ability-filter-tag-set.utils.spec.ts --include src/app/core/services/character-tag-set.utils.spec.ts`; add `--include src/app/shared/character-tag-filter/character-tag-filter.component.spec.ts --include src/app/shared/character-tag-filter/character-tag-filter.i18n.spec.ts` when the shared character-tag filter shell or its copy changes | Focused tag-set utils specs plus the picker component specs and every migrated host spec (`characters`, `character-boxes`, `rumble-characters`, `character-image-picker`, `captain-coverage`, `manual-team-builder`); add `npm run test:ci` in full when the shared resolver or the Auto Team Builder tag gate changes, `npm run i18n:validate` when `public/i18n/character-tag-filter/` changes, and `PERF_ASSERT=0 npm run perf:ability-filters` when the modal flow itself is touched | Multi-set AND/OR semantics stay lossless against the legacy flat filters (the golden replay asserts the expanded sets and the old resolver return identical id sets), empty groups stay skipped rather than blanking results, the character-tag selection reaches the query only through `allowedCharacterIds` (so an empty selection gates nothing and an empty match list genuinely returns nobody), and the Auto Team Builder engine actually rejects a team that covers none of an `any` group instead of only scoring it | Test output only; perf artifacts under `test-results/ability-filter-performance` |
| Saved Teams, Saved Enemies, Manual Team Builder, or ability-filter performance | `PERF_ASSERT=0 npm run perf:ability-filters`; use `npm run perf:mobile-pickers` for narrow picker/list responsiveness evidence | Run `npm run perf:ability-filters`, collect the companion explanation/import-share result, then run `npm run perf:budget-report -- --current-dir /path/to/current`; add `npm run perf:mobile-pickers` plus focused unit specs when the change targets mobile pickers, long saved collections, or modal filter lists | Deterministic desktop/mobile ability-filter timings are captured, mobile picker/list screenshots and soft warnings are recorded, and hard budgets are enforced by the budget report for the budgeted harnesses | `PERF_ARTIFACT_DIR` when set; otherwise `test-results/ability-filter-performance` or `test-results/mobile-picker-performance` |
| Auto Team Builder explanation detail, compare rendering, import/share hydration, or memory pressure | `PERF_ASSERT=0 npm run perf:explanation-compare`; use `npm run perf:memory-pressure` for low-end compare/import memory evidence | `npm run perf:explanation-compare` plus focused Auto Team Builder, Saved Teams, or Manual Team Builder specs; add `npm run perf:memory-pressure` when compare-session persistence, large imports, or low-end recovery behavior changes | Compare-panel rendering, imported compare apply, explanation expansion, heavy saved-team import, share-link hydration, and low-end compare/import memory recovery stay measurable; the memory harness records Chromium heap/DOM counters and session-storage sizes before import, restore, cleanup, and forced GC | `PERF_ARTIFACT_DIR` when set; otherwise local OPTC checkouts default to `../optc-team-builder-brain/live-artifacts/869dvr7x5` for explanation/compare and `../optc-team-builder-brain/live-artifacts/869dwcee1` for memory pressure |
| Saved-team transfer codec format, parser, or large-payload codec performance | `npm run test:saved-team-codecs` plus `PERF_ASSERT=0 npm run perf:saved-team-codecs` | Focused codec specs plus the Node codec benchmark, then include `saved-team-codecs` in the current artifact root before `npm run perf:budget-report -- --current-dir /path/to/current` when publishing budget evidence | Saved Teams export/import/share compatibility stays intact while repeated encode, decode, sanitize, and invalid-input validation costs remain measured against generated heavy fixtures | `PERF_ARTIFACT_DIR` when set; otherwise local OPTC checkouts default to `../optc-team-builder-brain/live-artifacts/869dwchtw` |
| Public guide, share-link landing, compare entry, Characters search, Saved Teams entry, Captain Coverage entry, or route bundle size performance | `PERF_ASSERT=0 npm run perf:route-load` | Collect all current budget harnesses (`perf:ability-filters`, `perf:explanation-compare`, `perf:saved-team-codecs`, and `perf:route-load`) into the same current artifact root before `npm run perf:budget-report -- --current-dir /path/to/current`; add public-entry synthetics when the deployed guide/share route is the risk | Production guide route load, deterministic Manual Team Builder share-link landing load, Auto Team Builder compare entry load, unit-search filtering load, Saved Teams list load, Captain Coverage dataset load, initial JS, selected route chunk sizes, and the service worker's prefetch payload (total cached and over the wire, the dataset database, the ability catalogue and the sql.js wasm - 869f138qh) stay inside pragmatic budgets without starving the consolidated report of companion harness inputs. **Bundle-byte budgets are HARD and fail the run; wall-clock timing budgets are ADVISORY and only report** (869f1vu91) - bytes reproduce to 0.01% across runs, while the shared runner's speed moves about ±35% day to day, so gating on ms would fail the build for the weather. A metric that produces no value at all gates regardless of which kind it is, because that is a broken measurement rather than a slow one | `PERF_ARTIFACT_DIR` when set; otherwise `test-results/route-load-performance` |
| Public guide and share-link visual baselines | `npm run test:public-entry-visual` | Focused visual gate plus the existing guide discoverability, public-entry synthetics, route-load, and browser smoke rows when route templates or shared shell styling change | Chromium desktop/mobile screenshots catch obvious public guide and share-link landing layout drift, missing hero content, and missing shared-team visual content without expanding noisy cross-browser pixel baselines | Playwright snapshot baselines under `e2e/public-entry-visual.spec.ts-snapshots/`; diff artifacts under `test-results/` on failure |
| Guided build, compare mode, saved-team sharing, the FAQ or Settings screens, import accessibility, or related copy | Focused page specs plus `npm run test:e2e:chromium -- --grep "@accessibility"`; for copy-only changes use `npm run i18n:validate`, `npm run test:i18n-regression` for critical help/error or public guide surfaces, and the [copy review checklist](copy-review-checklist.md) | Focused accessibility slice plus full `npm run test:e2e:chromium`, `npm run i18n:validate`, `npm run test:i18n-regression`, guide discoverability, and `npm run build` when route or guide copy changes | Guided toggles/submits, compare saved/imported/error/swap controls, saved-team share/import feedback, modal focus recovery, dialog names, live-region semantics, manual share hydration, and shared bilingual terms remain reachable, accurate, and consistent | Playwright reports and task-scoped live evidence under `../optc-team-builder-brain/live-artifacts/<task-id>/` |
| PWA installability, offline app-shell entry, service-worker cache config, stale-shell upgrade behavior, or guide/share cache freshness | `PWA_SHELL_TASK_ID=<task-id> PWA_SHELL_ARTIFACT_DIR=../optc-team-builder-brain/live-artifacts/<task-id>/pwa-shell npm run test:pwa-shell` | PWA shell check plus `npm run build`, browser e2e for touched routes, and docs integrity when recovery guidance changes | Manifest and icon prerequisites, Angular service-worker registration/control, offline entry for high-value routes, stale-shell upgrade recovery, and release A/B guide/share content freshness stay repeatable from production build output | `PWA_SHELL_ARTIFACT_DIR` when set; otherwise local OPTC checkouts use `../optc-team-builder-brain/live-artifacts/<task-id>/pwa-shell` when `PWA_SHELL_TASK_ID` is set or `../optc-team-builder-brain/live-artifacts/869dwc7wk/pwa-shell`, with CI/standalone checkouts using `test-results/pwa-shell` |
| Ionic overlay colours - any change to `src/theme/variables.scss`, `src/styles.scss`, or a stylesheet that darkens an alert, action sheet, toast or loading overlay | `npm run test:overlay-contrast` | The spec plus `npm run theme:overlay-contrast` against the real theme and the installed Ionic | Every overlay text part resolves to a theme token instead of Ionic's light-theme literal, clears 4.5:1 for text and 3:1 for borders on the overlay surface, and no overlay colour is scoped to a `cssClass` | None; the check reads the shipped stylesheets |
| Tag-set picker modal layout - any change under `src/app/shared/ability-tag-set-picker/` or `src/app/shared/character-tag-set-picker/` | `npm run test:tag-picker-scoping` | The spec plus `npm run styles:tag-picker-scoping` against the shipped panel stylesheets | Every selector naming one picker's modal class has a twin naming the other, because both pickers render the same style panels | None; the check reads the shipped stylesheets |
| The player-facing release history - any release, or a change to `src/app/core/data/whats-new.data.ts`, `src/app/core/data/whats-new-archive/` or the What's New modal | `npm run test:whats-new` | The spec plus `npm run whats-new:check` against the real data and `package.json` | The released version has an entry, entries are unique and newest-first, every entry speaks both languages, a release marked as carrying no visible change lists nothing, and a visible one lists something | None; the check reads the shipped data module |
| Player-facing FAQ - any change under `src/app/pages/faq/` or `public/i18n/faq/` | `npm run test:ci -- --include src/app/pages/faq/faq.data.spec.ts --include src/app/pages/faq/faq.page.spec.ts --include src/app/pages/public-primary-action.spec.ts` plus `npm run i18n:validate` | Those specs plus `npm run test:i18n-regression`, `npm run routes:sitemap-coverage`, and the [copy review checklist](copy-review-checklist.md); add `npm run pages:doc-coverage` when a page directory is added or removed | Every declared bullet, link, and quoted app label resolves non-empty in both English and Greek, the accordion renders each declared entry, the route stays in the generated sitemap, and a quoted label still matches the button the app actually shows in that language | Test output only |
| A page added to or removed from `src/app/pages/` | `npm run test:page-doc-coverage` | The spec plus `npm run pages:doc-coverage` against the real tree, then add the page's rows to the coverage map, the validation guide, and the smoke pack when it is player-visible | Every directory under `src/app/pages/` resolves to a `docs/docs-drift-map.json` entry or to a written exclusion, so the drift guard can fire for it; no drift-map feature path names a page directory that no longer exists | None; the check reads the shipped page tree and the drift map |
| A behavioural difference between the quest and Rumble builders - either engine's models, either worker protocol, or the divergence record itself | `npm run test:engine-divergences` | The spec plus `npm run engines:divergences` against the real sources | Every recorded difference still cites symbols that exist, so the record cannot outlive the code; a difference marked deliberate names the decision behind it; and a difference nobody has decided stays visible as an open question rather than becoming a silent divergence somebody later proposes merging away | None; the check reads the shipped models and the record |
| A milestone in the curated content ladder, or the module that reads a box against it | `npm run test:content-ladder` | The spec plus `npm run content:ladder` against the shipped dataset | Every milestone names a `(group, stage)` pair the dataset actually carries - one of 724 - so a stage renamed upstream turns this lane red instead of sitting in the ladder as a goal that no longer exists; every entry is dated and not in the future; every entry says where its requirement came from; and an entry whose numbers are a starting point rather than an established requirement has to say `provisional` in its own note, because the dataset supports what a box can FIELD and not what it can CLEAR - and the inverse, so a note left saying "provisional" after the owner confirms the number fails too, as does an entry claiming both states, a `confirmedOn` that is not a past date, or a confirmation older than the `curatedOn` it covers - which means somebody revised the numbers after the owner saw them | None; the check reads the seed and the ladder source |
| A team in the read-only published set, or the module that reads it | `npm run test:published-teams` | The spec plus `npm run teams:published` against the shipped dataset | Every character id still exists and every stage is one the dataset carries, so a published team the app cannot assemble never ships; every entry stays flagged as a worked example, because nothing here was submitted by a player and a set that stops saying so implies a record nobody wrote; and no sub repeats the Captain or another sub by the same-character rule the app enforces - upstream's families first, read through the one copy in `src/app/core/grammar/same-character-keys.ts` - while the Friend Captain seat is deliberately exempt: the same character in both leader seats is legal, and a guard that rejected it would reject a legal team | None; the check reads the seed, the override file and the data file |
| An i18n namespace added or removed under `public/i18n/`, or a `scope:` reference added or removed in `src/app/` | `npm run test:i18n-ownership` | The spec plus `npm run i18n:ownership` against the real tree; regenerate with `npm run i18n:ownership -- --write` when the map legitimately changes | Every namespace resolves to the page or component that owns it, derived from where the scope is actually referenced rather than declared; a namespace nothing renders fails instead of shipping to every reader; a scope with no translations behind it fails instead of rendering blank; and the committed map cannot drift from the source | The generated map at `docs/i18n-namespace-ownership.json` |
| The Settings stored-data block or the diagnostics export | `npm run test:ci -- --include src/app/pages/settings/storage-diagnostics.utils.spec.ts` | That spec plus `npm run test:ci -- --include src/app/pages/settings/settings.page.spec.ts` and `npm run i18n:validate` | The quota degrades honestly - no Storage Manager, a rejected estimate and a half-filled estimate are each reported as themselves rather than as 0%, because a reader who cannot tell "we do not know" from "there is room" will keep saving into a full store; and the diagnostics payload carries counts ONLY, asserted against the serialised shape so a later addition of "just the names" fails | The downloaded `optc-diagnostics-*.json`; test output otherwise |
| The Character Boxes handoff into Auto Team Builder - the `characterBoxId` query parameter or the box-side gate | `npm run test:ci -- --include src/app/pages/character-boxes/character-boxes.page.spec.ts --include src/app/pages/auto-team-builder/auto-team-builder.page.spec.ts` | Those specs plus `npm run i18n:validate` | A box offers the link only when it can actually fill a crew - five distinct characters, not six, because the Friend Captain may repeat the Captain; the pool is applied AFTER any saved-team or saved-enemy preset, since a preset restores filter state wholesale and would otherwise wipe it; and a link to a box that has since been deleted clears the parameter and leaves the pool alone rather than silently building from everything | Test output only |
| Saved Rumble opponents - the stored entity, its transfer payload, or loading one into a build | `npm run test:ci -- --include src/app/pages/auto-team-builder-rumble/saved-rumble-opponents-transfer.utils.spec.ts` | That spec plus `npm run test:storage-keys`, `npm run test:ci -- --include src/app/pages/settings/all-data-transfer.utils.spec.ts --include src/app/core/data/browser-storage-keys.data.spec.ts`, and `npm run i18n:validate` | An opponent round-trips with its EMPTY slots in place, because the id arrays are positional and dropping a null would move every later character into the wrong slot; a repeated id is dropped rather than forking the opponent; the storage key is registered as durable and names its export scope, which `npm run storage:keys` refuses to let it ship without; and a character the dataset no longer knows is reported as a count rather than silently missing | Test output only |
| The Crew Forge import review queue - its ordering, the confirm transition, or when the reviewed set is cleared | `npm run test:ci -- --include src/app/pages/crew-forge/crew-forge.page.spec.ts` | That spec plus `npm run i18n:validate`, and the confidence data spec when the ordering's treatment of `empty` slots changes | The least certain matches come first and slots with nothing in them come last - an `empty` slot scores 0 because nothing was compared, so a plain confidence sort would put the one slot needing no attention at the top; confirming a slot removes it from the pending count; correcting a slot counts as reviewing it; and the reviewed set is cleared on every new recognition, because a second screenshot reuses the same slot keys and carrying them over would mark a fresh import as already checked | Test output only |
| Crew Forge match confidence - the fingerprint comparison, the variance check, or `matchThreshold` | `npm run test:ci -- --include src/app/core/data/crew-forge-confidence.data.spec.ts` | That spec plus `npm run test:ci -- --include src/app/core/services/crew-forge-image-import.service.spec.ts --include src/app/pages/crew-forge/crew-forge.page.spec.ts` | Committed fingerprint fixtures pin each score to six decimal places, so a change to the matcher fails with the number it moved to rather than a vague band change; the declared bands stay the two the matcher really produces, so a "borderline" cut-off cannot be invented without the code growing one; and emptiness stays a variance question rather than a low confidence | None; the fixtures are fingerprints, not images, so no DOM or canvas is needed |
| A browser-storage key added, removed, renamed, or reclassified | `npm run test:storage-keys` | The spec plus `npm run storage:keys` against the real source, and `npm run test:ci -- --include src/app/core/data/browser-storage-keys.data.spec.ts` for the binding to the export scopes | Every `*_KEY` constant that reaches a storage API is registered with its backend and classification; every durable key names an export scope that exists, and every export scope is produced by some durable key; no credential or device preference claims a scope; a new key follows its backend's spelling convention while the legacy spellings are left alone, because renaming a key is silent data loss for readers who already have one | None; the check reads the shipped source and the registry |
| The bootstrap loader in `src/index.html` changed - its markup, its copy, or anything added to the critical path | `npm run perf:route-load` | That harness, which serves a local production build and drives Chromium, so it sits inside the Live Testing Gate; plus `npx ng build --configuration production` to see the built `index.html` size | First Contentful Paint is recorded per route and viewport beside `readyMs`. It is recorded rather than budgeted, because a budget here is set from history and this metric has none yet. What it cannot prove is what the paint CONTAINS - FCP was 9,308ms before 869f135rc purely because a CSS-only spinner is not contentful, and it would stay early if the text were wrong or absent, so the screenshots are the evidence and the timing is the regression guard | `optc-team-builder-brain/live-artifacts/869f135rc/` holds the before and after first-paint screenshots |
| A player-facing failure message added or changed - any `tone: 'error'` feedback raised inside a `catch`, or the failure vocabulary itself | `npm run test:failure-vocabulary` | That command plus `npm run i18n:validate` for key parity and `npm run test:i18n-greek-coverage` for the Greek | Every failure says the same three things in the same order - what happened, **whether the reader's data is safe**, and the one thing to try - so a reader can build a mental model of what this app does when things go wrong instead of reporting "it broke"; the data-safety sentence is the part that did not exist, and it is why "browser storage is full" was not enough on its own; every family carries both languages and a note saying why it is not a duplicate; and the `failures` scope is preloaded at start-up, without which the first failure a reader ever met would render raw i18n keys, because `translate()` resolves synchronously while the scope is still loading | None; the check reads the vocabulary, its copy and the page sources |
| An entry added to or removed from a hand-maintained overlay in `scripts/data/`, or either copy of the party-conflict overrides edited | `npm run test:overlay-register` | That command plus `npm run test:source-data` when the overlay feeds the importer; the register describes the overlay, the source-data suite validates its contents. A party-conflict override also decides the same-character rule (869f63grj), so add `npm run test:published-teams` and `npm run test:ci -- --include src/app/core/services/character-same-character-keys.spec.ts` | Every overlay says why it exists, what would remove it, and where 'upstream has caught up' is observable - and is classified as a correction, which can expire, or a definition, which cannot, a distinction that was written down nowhere; a ship thumbnail override the dataset has superseded is reported rather than sitting inert forever; an overlay that changed size without the register being refreshed fails, so growth and shrinkage land in a reviewable diff; and the two copies of `party-conflict-overrides.json` - one read by the importer, one by the app, neither generated - must agree, because a half-applied edit leaves them disagreeing about which characters conflict | None; the check reads the overlays, the register and the shipped seed |
| A translation value added or edited in `public/i18n/`, in either language | `npm run test:i18n-greek-coverage` | That command plus `npm run i18n:validate` for key parity and `npm run test:i18n-regression` for the named public routes; the three prove different things and none replaces another | Every Greek value either contains Greek script or is a phrase registered as deliberately English - the game's own vocabulary stays English on purpose, so identical is not automatically a defect - and every `{{placeholder}}` set matches between EN and EL in all 29 namespaces rather than only the routes the regression check names; the untranslated list may only shrink, so translating a value means deleting its phrase in the same commit | None; the check reads the shipped translation files and the register |
| A component stylesheet grown, shrunk, added or removed, or the `anyComponentStyle` budget changed in `angular.json` | `npm run test:component-style-budget` | That command alone; it runs the real production build under the `style-budget-probe` configuration, so nothing else needs running alongside it | Every component stylesheet over 1 kB is measured as Angular measures it - COMPILED, not source, which is the distinction that made 869f135rr read 86% for a file really at 35.8% - and the check fails at 70% of the warning rather than at Angular's own 100%, so a stylesheet approaching the budget is named while there is still room to decide; a size that moved more than 15% must be written back to the baseline in the same commit, which is what makes growth a reviewable diff rather than a surprise | None; the check reads Angular's own build output and the committed baseline |
| A public class member added or removed, or the last reader of one deleted - a template binding, a call site, or a spec | `npm run test:unused-members` | That command alone; it builds a real TypeScript program and reads every template, so nothing else has to be run alongside it | A public field or method with no reader is reported and must be answered, because `dead-code` sees only unused locals and parameters and ran green through both dead fields found on 2026-09-12; the finding is an open question and never an automatic delete, so `scripts/data/unused-public-members-register.json` records each known one with what would remove it, and the check fails both on a finding missing from the register and on an entry that no longer describes one, so the register can only shrink | None; the check reads the shipped source, its templates and the register |
| A scope added to or removed from the full-data export - `ALL_DATA_TRANSFER_SCOPES`, its cloner, the producer, or either import path | `npm run test:ci -- --include src/app/pages/settings/all-data-transfer.utils.spec.ts --include src/app/pages/crew-forge/crew-forge-profiles-transfer.utils.spec.ts` | Those specs plus `npm run test:ci -- --include src/app/core/services/user-data-transfer.service.spec.ts --include src/app/pages/settings/settings.page.spec.ts`, and `npm run i18n:validate` when the scope needs its own feedback copy | Every scope is named on a payload built from nothing, supplied by the service that builds the reader's real backup, and restored by the Settings import path - the three places (the Drive sync path, a fourth, was removed on 2026-11-18) a scope can silently go missing, only one of which the type system can guard | Test output only |
| A file added to, removed from, or edited in `public/` that the SEO generator also writes - `sitemap.xml`, `sitemap.html`, `robots.txt`, or the IndexNow key | `npm run test:public-asset-shadowing` | The spec plus `npm run seo:public-assets` against the real `public/` and generator; add `npm run build:pages` and `npm run seo:audit` when the generated output is in scope | Angular copies `public/` verbatim into the build output, so nothing there shadows a generated file: the sitemap has exactly one servable source, and the small mirrors (`robots.txt`, the IndexNow key) still match the generator's own constants | None; the check reads `public/` and the generator source |
| Router / public route registry - any change to `src/app/core/data/public-routes.data.ts`, `src/app/app.routes.ts`, or any script that reads the registry | `npm run test:route-sitemap-coverage` | The spec plus `npm run routes:sitemap-coverage` against the real router and generator; add `npm run build:pages` and `npm run seo:audit` when the generated output itself is in scope | Every route the router declares is in the generated sitemap, aliased, or excluded with a written reason; every published route also declares `data.seo`, without which the app writes `noindex,follow` and a home-page canonical once it hydrates; a title or description written in both files agrees; no exclusion names a route that no longer exists; no route is both generated and excluded; and the generator emits no path the router does not serve; a page in another language, or under a language-scoped path, names reciprocal `alternates` the registry carries, and the first one also needs `app.component.ts` to keep alternate links right across client-side navigation (869f13c6b) | None; the check reads the shipped router config and generator |
| Text on a tool or guide page - the four pages under `tools/` and the three under `guides/`, whose words live once, in `src/app/pages/seo-content/seo-content.data.ts`; their titles, descriptions and canonical paths stay in the route registry row above | `npm run test:discoverability` plus `npm run test:ci -- --include src/app/pages/seo-content/seo-content.page.spec.ts --include src/app/app.routes.spec.ts --include src/app/pages/public-primary-action.spec.ts` | Those plus `npm run test:i18n-regression` when a sentence it pins changes, and `npm run build:pages` then `npm run discoverability:verify` when the generated fallback itself is in scope | The page and the static fallback no-JavaScript crawlers read are built from the same record, so a sentence changed in that file reaches both; every tool and guide route has a record and every record has a route; the reader refuses a value that is not a literal rather than dropping it from the fallback; and no text rides back into the route table, where it would cost the entry script about 7 KB again (869f13c5t); and each page's first link is its one solid, primary action, so reordering `links` changes what the page asks a visitor to do (869f13c5p) | None; the checks read the source, and the generator run writes only to its output directory |
| A character page - the app page's actions, `?captain=` in Captain Coverage, or the generated crawlable copy of the 4,622 character pages (869f13c5c) | `npm run test:seo-pages` plus `npm run test:ci -- --include src/app/pages/character-detail/character-detail-bridge.utils.spec.ts --include src/app/pages/captain-coverage/captain-coverage-captain-handoff.spec.ts --include src/app/pages/public-primary-action.spec.ts` | Those plus a local generator run over the real seed and `npm run seo:audit` against it, measuring the character pages' total size before and after (every 100 B per page is about 460 KB per build) | One character of each shape - Captain Ability with and without Rumble data, Rumble data only, neither - leads with its bridge (Captain Coverage with itself as Captain, or Auto Team Builder), links no destination twice, and prints Rumble stats as stats; Captain Coverage takes `?captain=` only for a real Captain and lets `?teamId=` win; the app page keeps one solid action | None; the spec writes to a temporary directory |
| Release-candidate performance confidence | Manual `Performance Budgets` workflow dispatch | Scheduled/manual `Performance Budgets` workflow with an explicit `baseline_run_id`, then inspect the uploaded compact report and conditional visual-evidence artifact when warnings/failures exist | The ability-filter, explanation/compare, saved-team codec, and route-load harnesses all ran on GitHub Actions, hard-budget results were recorded, and baseline warnings were surfaced | GitHub Actions artifact `performance-budget-report`; `performance-budget-visual-evidence` only for warnings/failures |
| OPTC DB release-detector logic, upstream fetch timeout/retry/failure classification, source-contract checks, fixtures, workflow dispatch rules, duplicate-dispatch idempotency, historical backtests, upstream replay support, status/history artifact formatting, or post-release provenance verification | `npm run test:release-check` | Run `npm run data:backtest-release -- --json`, each successful bundled fixture, the live check, verify `node scripts/check-optc-release-needed.mjs --fixture=error --json` and `node scripts/check-optc-release-needed.mjs --fixture=source-contract-broken --json` exit nonzero, and generate local release-detector status/history/provenance JSON and Markdown from current or fixture reports | Missing upstream character IDs are the only release trigger, historical snapshots keep expected release/no-release decisions stable, fixture branches remain replayable, malformed fixture handling reports `upstream-malformed-data`, timeout/unavailable/partial upstream reads stay distinct from source-contract breakage, manual workflow dispatch defaults to report-only verification, overlapping/retried dispatch attempts are keyed and visibly blocked when a matching queued/in-progress/succeeded release already exists, the live upstream read still works, maintainers can scan the latest status, decision history, and `upstreamFetch` diagnostics without raw workflow logs, and release outputs can be traced back to detector/source/version/APK evidence | Command output; workflow artifacts `release-trigger-outcome`, `upstream-monitor-report`, `release-detector-status`, `release-decision-history`, and `release-provenance` after Actions runs |
| Release-readiness summary schema, report formatting, sign-off policy, or release evidence wiring | `npm run test:release-readiness` | `npm run test:release-readiness` plus `npm run release:readiness -- --source /path/to/source.json --output /path/to/summary.md --json-output /path/to/summary.json` using current evidence | Candidate status, tests, performance report, release-trigger report, blockers, and waivers produce the intended ready/blocked decision | Paths passed to `--output` and `--json-output` |
| Post-merge smoke pack for release-critical web and release-adjacent flows | `npm run test:post-merge-smoke` | Core smoke pack plus the deeper row for the changed surface; add Android live launch only for native, Capacitor, release, PWA shell, or device-specific risk | Public guide/help routes, guided/compare/share journeys, maintainer prerequisites, and release-check handoff stay healthy after merge without replacing full QA for broad release candidates | Playwright output and task-scoped evidence under `../optc-team-builder-brain/live-artifacts/<task-id>/` when needed |
| Public guide and share-link landing synthetics | `PUBLIC_ENTRY_BASE_URL=https://optcteambuilder.com npm run synthetic:public-entry` plus `npm run test:public-entry-synthetics` when the monitor changes | Scheduled/manual `Public Entry Synthetics` workflow, plus the dispatch sent by a successful `Deploy GitHub Pages` run on `main`; use the JSON report categories to route failures | The deployed guide route renders after Pages publish, required assets load, the deterministic redacted `teamShare` payload decodes, and Manual Team Builder renders the shared draft | GitHub Actions artifact `public-entry-synthetics-report`; local `PUBLIC_ENTRY_SYNTHETIC_ARTIFACT_DIR` when set |
| Release-note source, generated release-note Markdown, or release-note workflow routing | `node ../optc-team-builder-brain/scripts/generate-release-notes.mjs --source ../optc-team-builder-brain/audits/release-notes/<period>-source.json --evidence-index ../optc-team-builder-brain/audits/evidence-index.json --output docs/release-notes/<period>.md --check` with `<period>` replaced by the touched release period, plus docs integrity | Generator tests plus full app/brain docs integrity when changing source schema, generated Markdown, or release-note links | Release notes stay generated from workspace-scoped ClickUp evidence and brain audits instead of drifting into hand-edited summaries | Generated `docs/release-notes/<period>.md` and brain source JSON |
| Dependency maintenance policy, Dependabot cadence, or toolchain update review | `npm run doctor:maintainer -- --profile=ci --brain-root ../optc-team-builder-brain` plus the focused row for the changed surface | Follow `docs/dependency-maintenance-policy.md`: batch safe minor/patch updates, split focused-review updates, and add the package/workflow/browser/performance/release/native checks that match the update | Maintainers can tell which dependency and tooling updates are safe to batch, which require focused review, and how to roll out or roll back changes after merge | Brain task audit and default-branch workflow runs |
| Maintainer environment, sibling checkout, or validation prerequisite drift | `npm run doctor:maintainer -- --profile=ci --brain-root ../optc-team-builder-brain` | Doctor command plus `npm run test:maintainer-doctor`; add docs command and integrity checks when command examples or workflow references changed | Node/npm engines, app/brain layout, required workflow files, contract/performance/release-check scripts, release fixtures, brain evidence paths, and instruction parity are ready before deeper validation | Doctor output only |
| Branch lifecycle, post-merge branch cleanup, or GH013 deletion blockers | `npm run test:branch-cleanup` plus `npm run branch:cleanup-report -- --repo JohnChourp/optc-team-builder --format markdown` for current state | Focused cleanup tests plus docs integrity, docs commands, docs drift, and the brain task audit when policy or evidence changes | Merged routine branches are classified without deleting anything, active deletion rules are visible, and maintainers know when to keep, investigate, or request separate cleanup approval | Report output and task-scoped evidence under `../optc-team-builder-brain/live-artifacts/<task-id>/` when ClickUp-backed |
| Saved Enemies mechanic catalogue, the ability parser's matchers, the character model's names, or the absence conventions | `npm run test:enemy-vocabulary`, `npm run test:ability-tags`, `npm run test:field-naming` | Add `npm run dataset:enemy-vocabulary` and `npm run dataset:ability-tags` to regenerate when a mechanic, a matcher or a dataset release has legitimately moved the numbers | Every enemy mechanic has a declared meaning and a recorded engine behaviour - **15 of the 38 answer to no shipped ability, so ticking one constrains nothing and only the mechanic checklist can report it**; the checklist's own written-out count matches the catalogue (it did not when this landed); every ability tag resolves to its phrasings, its match count and one of three derivations, and a count that moves further than a data release could explain fails; no model name claims a fact about the game it does not measure, and `RegionAvailability` cannot return; absence stays distinguishable from zero per field family | Command output only; `docs/enemy-mechanic-vocabulary.json`, `docs/ability-tag-catalogue.json` |
| Content Security Policy in `src/index.html`, `app-config.js` handling, or the Google Tag Manager container | `npm run test:security-config` | `npm run security:csp` after `npm run build:pages`, because the browser half needs a real served build and cannot run in a fast lane | The meta policy declares every required directive, lists none that a meta policy silently ignores (`frame-ancestors` cannot be expressed on GitHub Pages, so clickjacking protection is genuinely unavailable and must not be claimed), keeps `'wasm-unsafe-eval'` for sql.js without `'unsafe-eval'`, serves four routes with zero `securitypolicyviolation` events, and the published `app-config.js` carries only allowlisted keys and no secret-shaped values. **A tag added to the GTM container is a script origin this repository has never heard of** - Microsoft Clarity was blocked on all four routes by the first version of the policy - so re-run the CSP check after any GTM change, not only after a policy change. Since 869f13c5m the container loads only after a reader accepts analytics, which a local build without a GA4 id never offers, so the browser half no longer sees its tags; the origin list in `scripts/check-csp-policy.mjs` is what keeps them asserted | Command output only |
| CI routing, dependency, workflow, workflow-budget, trigger-policy, or package changes | `npm run test:ci-routing`, `npm run test:workflow-budgets`, `npm run actions:workflow-budgets`, `npm run test:ci-triggers`, `npm run actions:ci-triggers`, plus a YAML parse of the touched workflow | `npm run verify:local` for the changed routing surface, plus `npm run actions:workflow-budgets -- --brain-root ../optc-team-builder-brain` when paired brain workflow budgets are in scope | The executable routing rules stay fail-closed, workflow timeout/concurrency policy remains explicit, no workflow re-acquires an automatic pull-request or main-push trigger, and every `android-actions/setup-android` step states its `packages` without the obsolete `tools` - whose dependency graph pulls a ~300MB Android Emulator into a job that never starts one, and which failed a release on a corrupt download (869f1ujj9) | Local `verify:local` summary; `ci-check-routing-summary` artifact when the manual `Test` workflow is dispatched |
| Broad app UI behavior, routing, saved-team/share flows, or regression-prone user journeys | Focused `npm run test:ci -- --include ...` for touched components/services | `npm run test:ci`, scoped `npm run test:e2e:*` browser runs, `npm run i18n:validate`, and `npm run build`; use all browser projects when browser-specific behavior changed | Angular units, deterministic cross-browser journeys, translation keys, and production build health remain intact; browser flakes follow the `e2e/README.md` quarantine workflow before any coverage is excluded from blocking CI | Compact Playwright summary artifacts for every browser leg; full Playwright debug reports only for failed browser legs |
| Docs drift map, docs guardrails, release runbook contract, runbook-only, or audit-only changes | `npm run docs:integrity -- --brain-root ../optc-team-builder-brain`, `npm run docs:commands -- --brain-root ../optc-team-builder-brain`, `npm run docs:release-runbook-drift -- --brain-root ../optc-team-builder-brain`, `npm run docs:drift -- --base-ref origin/main --head-ref HEAD --brain-root ../optc-team-builder-brain`, plus `git diff --check` | Add `npm run test:docs-drift` when the map or detector changes; add `npm run test:release-runbook-drift` when release runbook workflow/package/policy alignment changes; add targeted command validation when command examples or workflow references changed | Markdown links, explicit repo file references, OPTC public URLs, ClickUp task URLs, documented maintainer commands, release runbook workflow/package/policy alignment, mapped feature-to-doc ownership, and whitespace stay valid across app and brain docs | None |

## Lightweight vs Deep Runs

Use a lightweight run when the change is localized, the touched surface has a
single focused guardrail, and the change does not alter shared runtime behavior,
workflow control flow, or persisted formats.

Use a deep run when any of these are true:

- the change touches shared parser, catalog, filter, release, or report logic
- the change updates GitHub Actions behavior or maintainer release policy
- the change changes command examples that operators will copy during incidents
- a prior lightweight run fails or produces surprising output
- the PR is a release-candidate or post-merge recovery path

When a pinned GitHub Action's moving major tag advances upstream (e.g.
`actions/setup-node # v6` moving from v6.4.0 to v6.5.0 when upstream retags
`v6`), the strict `node scripts/check-github-actions-pins.mjs` gate fails with
"source tag comment must resolve to the pinned SHA". Fix it either way and
confirm the gate reports `Status: passed`:

- **Preferred (recurrence-proof, no version change):** change the trailing
  comment to the **exact immutable tag** the pinned SHA resolves to (e.g.
  `# v6.4.0`). Immutable patch tags never move, so later upstream retags of the
  major never re-break the gate, and the pinned action version is unchanged.
- **To adopt the newer version:** re-pin the `uses:` SHA to the commit the
  tagged major now points to
  (`git ls-remote https://github.com/<owner>/<action>.git`) and keep the `# vN`
  comment (this will re-break on the next upstream retag until re-pinned again).

When intentional recommendation scoring changes land, update
`src/app/core/services/auto-team-builder.recommendation-benchmark.spec.ts` in
the same PR as the scoring change. Keep each benchmark expectation tied to a
named scenario, prefer slot IDs and structural coverage/explanation reason
codes over UI text, and record why the new recommendation is more trustworthy
in the PR or linked audit. Do not loosen the benchmark only to preserve a new
ordering unless the new ordering is intentional and still satisfies the
scenario's coverage properties.

Ambiguous recommendation cases should stay explicit in that benchmark. Ties
must show the current tie-break reason instead of inventing requirement value;
near-ties must identify the material edge that separated otherwise comparable
candidates; fallback cases must preserve requested-vs-used input and explain
which strict filters were relaxed.

Docs-only edits do not need live serve or browser screenshots unless they change
a runnable command that must be proven through the UI. UI evidence, when needed
for an OPTC task, belongs in the brain repo under
`../optc-team-builder-brain/live-artifacts/<task-id>/`.

## Executable Check Routing

`scripts/ci-check-routing.mjs` is the source of truth for which check groups a
change needs. `npm run verify:local` runs those groups locally, and the
manual-dispatch `Test` workflow reuses the same router when it is given a
`base_ref` input, recording a `ci-check-routing-summary` artifact before running
the selected job groups. With no `base_ref` the manual run executes the full
plan.

Routing defaults are:

- docs-only changes run the docs script tests and skip Angular and browser jobs
- docs-drift map or detector changes run the docs drift script tests with the
  other docs script suites
- workflow-budget checker changes run the focused workflow-budget tests
- CI trigger policy checker changes run the focused trigger-policy tests
- maintainer doctor changes run the focused doctor script tests
- branch cleanup report changes run the focused branch cleanup suite
- dataset-change digest changes run the focused digest script tests
- release-detector changes run the release-check suite
- release-readiness changes run the release-readiness suite
- performance tooling changes run the performance-budget script tests, which include the parity check that the budget numbers in `perf-route-load.mjs` and `perf-explanation-compare.mjs` match the copies in `perf-budget-report.mjs` (869f1vu91)
- PWA shell changes run the PWA shell safety script tests
- app runtime changes run Angular unit tests and the blocking browser matrix
- public i18n or critical guide/help copy changes run the multilingual
  regression suite
- e2e, Playwright, or quarantine changes run the blocking and quarantine browser
  matrices plus the e2e triage script tests
- source-data changes under `scripts/data/` run source-data validation tests
- package, dependency, workflow, routing-script, missing-diff, or unclassified
  changes fail closed to the full plan

This keeps a docs or script change from paying for six browser runs that do not
cover those surfaces. Runtime changes still get the blocking cross-browser
matrix through `npm run verify:local:full`, and workflow/dependency changes keep
the full historical confidence path. When investigating a surprising route, run
`npm run test:ci-routing` and `node scripts/ci-check-routing.mjs --base
origin/main --head HEAD --format markdown` before changing the YAML.

Workflow budget changes also need `npm run test:workflow-budgets` and
`npm run actions:workflow-budgets`; include `-- --brain-root
../optc-team-builder-brain` when checking paired app/brain branches. Pull
request validation workflows favor freshness by canceling stale runs for the
same PR, while release, performance, monitor, and release-evidence workflows
preserve every in-progress run.

PWA-sensitive changes are selected for `ngsw-config.json`, app bootstrap,
`src/index.html`, the web manifest, PWA icons, and the PWA shell harness. The
PWA shell suite uses production build output rather than `ng serve` because
Angular only emits and activates the service worker for production builds.

## PR Traceability

Human-authored pull requests must keep the PR template fields filled before
review or merge:

- `ClickUp task:` must include the ClickUp task URL for ClickUp-backed work.
  Use `none - <reason>` only for human PRs that are intentionally not tied to
  ClickUp.
- `Evidence:` must point at durable evidence, usually a brain audit under
  `../optc-team-builder-brain/audits/`, a `live-artifacts/<task-id>/` path when
  live evidence exists, or a GitHub Actions artifact/run.
- `Verification:` must list concrete commands, CI checks, or review gates.

The `PR Traceability` workflow enforces those fields for human-authored PRs,
rejects placeholder evidence or verification, and only accepts workspace-scoped
ClickUp URLs for the OPTC workspace when a workspace segment is present. Short
ClickUp task URLs may use regular task IDs or ClickUp custom task IDs.
Bot-authored dependency or automation PRs are skipped so routine update PRs do
not fail only because no ClickUp task exists.

## Review Ownership

Critical app paths are routed through `.github/CODEOWNERS` and documented in
`docs/review-ownership-policy.md`. The current owner route is `@JohnChourp`
because the implementation audit found no other repository collaborators.

`CODEOWNERS` requests the right review, but required-review enforcement still
depends on GitHub branch protection or repository rulesets. Until that setting
is enabled, maintainers should treat the owner request and the PR traceability
fields as the review gate for release automation, CI, shared fixtures, evidence
docs, generated data, and major user-facing flows.

## Command Details

Fenced shell examples below include a command status. `CI-executable` commands
are part of the docs command verification allowlist; `manual/illustrative`
commands remain documented for maintainers but are not executed by that gate.

### Maintainer Environment Doctor

Run the doctor before deeper validation when local setup, sibling checkout
layout, package scripts, or workflow prerequisites might have drifted:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run doctor:maintainer -- --profile=ci --brain-root ../optc-team-builder-brain
```

Use the default local profile when checking a workstation before browser,
performance, or PWA work; it also reports missing `node_modules`, Playwright
package installation, and browser cache setup with concrete fix guidance.

### Captain Contracts

Run the focused contract gates before changing captain parser or generated
captain metadata logic:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:captain-contracts
```

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:ci -- --include src/app/core/services/auto-team-builder-ability-parser.spec.ts
```

These commands cover the script-side import/captain coverage specs and the
Angular builder-ability parser spec. Use the runtime row in the decision table
when the change crosses into captain matching services or page behavior.

To check the selected tier on a result card, open Captain Coverage with Nico
Robin (#3370) as the only leader and find her own card. Tier 1 should show HP
×1.2 and ATK ×3. Tier 2 should show HP ×1.3 and ATK ×5, including when both
tiers are selected. Add Usopp (#3371) as Friend Captain. Robin’s card should
now show HP ×1.44 and ATK ×9 on Tier 1, or HP ×1.69 and ATK ×25 on Tier 2.
With Bon Clay (#3418) as Captain and Robin as Friend Captain, check Master of
the Near Sea (#28). This Fighter stays listed on Tier 1 and receives only
Bon Clay’s HP ×1.2 and ATK ×3. With Robin and Arlong (#65), Luffy & Law
(#2533) should show HP ×1.2 and ATK ×3 on Tier 1. Only Luffy qualifies, and
Arlong boosts Slashers. On Tier 2 the card should show HP ×1.3 and ATK ×10.
For a dual character the card uses one eligible form’s HP and ATK together,
choosing the highest ATK and then the highest HP on a tie. The page spec also covers Franky (#3372).

On the Ace VS Akainu (#3253) Friend Captain card under Robin, Tier 1 should
show Ace with HP ×1.56 and ATK ×15. Tier 2 should show Akainu with HP ×1.95
and ATK ×25. With Caesar Clown (#837) as friend, Zoro & Sanji (#4062) should
show the combined form and Sanji for Tier 1 (ATK ×3), and Zoro for Tier 2
(ATK ×10). Selecting the Driven class filter adds a separate Zoro hint.

### Manual Character Dataset Integrity

Run the focused manual-character script gate before changing the manual overlay,
upsert, apply, or dataset-integrity contract:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npx vitest run scripts/lib/dataset-integrity.spec.ts scripts/lib/manual-character-overlay.spec.ts scripts/lib/manual-character-apply.spec.ts scripts/upsert-manual-character.spec.ts
```

Use the broad script sweep when the change affects shared script validation or
when a focused script failure was previously quarantined:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npx vitest run scripts --reporter=dot
```

Reserved manual ids (`>= 900000`) may keep a distinct existing canonical
`detail.characterId` for linked variants. Non-manual rows still require
`detail.characterId` to match the row id.

### Dataset Change Digests

Run the digest tests before changing the digest schema, renderer, or workflow:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run test:dataset-digest
```

Generate a local review digest from two git refs when checking a parser/import
branch before PR:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run dataset:digest -- --base-ref origin/main --head-ref HEAD --output /tmp/dataset-change-digest.md --json-output /tmp/dataset-change-digest.json
```

The PR workflow publishes the same Markdown and JSON as the
`dataset-change-digest` artifact and writes the Markdown to the GitHub step
summary. Trusted same-repo PRs also get one sticky bot comment; fork and
Dependabot PRs use the artifact/summary path only.

Routine parser/import changes should have small, explainable deltas tied to the
changed parser rule, source-data correction, or generated dataset update. Large
character movement, broad captain-tier churn, broad builder-ability churn,
ability catalog spikes, or generated character changes without a manifest
`sourceVersion` change should trigger a closer review against the focused parser
tests and raw generated SQL/JSON diff.

### Ability Detection Semantic Diff

For a targeted ability-parser rule or `scripts/data/builder-ability-corrections.json`
change, prove the effect is scoped before merging. Regenerate the dataset offline
with `npm run data:apply-manual` (no network, unlike `scripts/import-optc-data.mjs`,
which pulls unrelated upstream churn), then semantic-diff
`public/assets/data/optc-auto-builder-abilities.json` against `git HEAD` per ability
key. Compare each key's character-level id sets (`matchingCharacterIds`,
`captainAbilityMatchingCharacterIds`) **and** the structured fields on
already-matched characters (`captainAbilityEffectMatches`, `slotTokens`,
`minEffectValue`, `turnMatchingCharacterIds`), so a value-level change is not masked
by an unchanged id set. A clean targeted fix shows only the intended key(s) gaining
or losing characters with no collateral movement on sibling keys; investigate any
removal or value change you did not intend.

When a rule change both **adds and removes** matches for a key (common for the
crewmate `sailorAbilities` stat-boost families, where one grammar under- and
over-matches at once), the offline regen alone is not enough: `data:apply-manual`
*merges* the seed's stored `builderAbilities` with the freshly-derived ones, so
removed matches survive from `optc-seed.sql`. Purge the affected keys from every
`character_details.detail_json.builderAbilities` in the seed first (e.g. strip
`crewmate_*` for a crewmate audit), then regenerate, so the diff reflects the new
parser exactly. Confirm the regenerated catalog equals an independent per-key
wording oracle (0 miss / 0 false-positive) and that only the intended category's
keys moved — a crewmate audit must leave every non-crewmate key untouched.

### Character Tag Filters

`characterTags` (crew, family, and event tags) are filtered through the shared
`app-character-tag-filter` shell in
`src/app/shared/character-tag-filter/character-tag-filter.component.ts`. The
shell owns the trigger button, the removable group chips, the polite live
region, and the nested `app-character-tag-set-picker` modal; hosts only pass a
`selection` plus a `testIdPrefix` and react to one `filterChange` event.
Semantics are OR **inside** a tag group and AND/OR **across** groups, matching
`matchesCharacterTagSets` in
`src/app/core/services/character-tag-set.utils.ts`.

Run the focused specs before changing the shell, its copy, or a host wiring:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:ci -- --include src/app/shared/character-tag-filter/character-tag-filter.component.spec.ts --include src/app/shared/character-tag-filter/character-tag-filter.i18n.spec.ts --include src/app/core/services/character-tag-set.utils.spec.ts
```

Host wiring is only covered by the host page specs, and those specs assert the
template bindings as literal substrings — a new or renamed binding is invisible
to them until the "template contains" test is extended. Run the two Auto Team
Builder hosts when either page changes:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:ci -- --include src/app/pages/auto-team-builder/auto-team-builder.page.spec.ts --include src/app/pages/auto-team-builder-rumble/auto-team-builder-rumble.page.spec.ts
```

Run the i18n audit whenever `public/i18n/character-tag-filter/` changes, or when
a host adds its own filter copy (the Auto Team Builder pickers own their caption
and title strings in `public/i18n/auto-team-builder/`); the EN
and EL files must keep identical leaf keys and identical `{{placeholder}}` sets:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run i18n:validate
```

Two different routing mechanisms are in play, and a change to one does not
prove the other:

- **Query-backed hosts** (`/tabs/characters`, `/tabs/character-boxes`, the
  shared character image picker, and all three Auto Team Builder candidate
  pickers) convert the selection to matching character
  ids and pass them through the existing `allowedCharacterIds` channel,
  intersected with the ability tag-set filter and (on Characters) the favorites
  filter. An empty selection must send `allowedCharacterIds: undefined` so it
  gates nothing; an empty match list must genuinely return nobody.
- **In-memory hosts** (`/tabs/rumble-characters` and the
  `/tabs/auto-team-builder-rumble` manual slot picker) ignore the resolved ids
  and re-test each unit with `matchesCharacterTagSets` — in `matchesFilters`
  before the `visibleLimit()` slice on Rumble characters, and in
  `manualPickerResults` before the `.slice(0, 80)` cap in the Rumble manual
  picker — so the "load more" affordance and the 80-result cap stay truthful.

The Auto Team Builder pickers are the paging-sensitive case. `/tabs/auto-team-builder`
hosts three separate filters — the requirement-source list
(`atb-requirement-source`), the manual-lock candidate list (`atb-manual`), and
the exclude candidate list (`atb-exclude`) — and each keeps its **own**
selection: narrowing the manual-lock list must not narrow the exclude list, and
none of them touches the page-level team-wide `characterTags` requirement, which
still lives in the filters panel. Because the ids go into
`searchDetailedCharacterPage(...)`, the gate is applied inside the SQL query
before `LIMIT`/`OFFSET`: a filter change must restart paging at offset 0, and
"load more" must keep carrying the same `allowedCharacterIds`. If a filter ever
appears to work on the first page and then leaks unfiltered rows on the second,
the id set was dropped from the load-more call.

Manual verification (no E2E covers these surfaces yet). Serve the app with
`npm start`, then for each of `/tabs/characters`, `/tabs/character-boxes`,
`/tabs/rumble-characters`, the three `/tabs/auto-team-builder` candidate
pickers, the `/tabs/auto-team-builder-rumble` manual slot picker, and any
character image picker (Crew Forge, Captain Coverage, Saved Enemies):

1. Open the trigger (`data-testid="<prefix>-character-tag-trigger"`, where
   `<prefix>` is `characters`, `character-boxes`, `rumble-characters`,
   `atb-requirement-source`, `atb-manual`, `atb-exclude`, `atb-rumble-manual`,
   or `character-image-picker`). While the tag catalog loads the trigger is
   disabled, shows a spinner, and reports `aria-busy="true"`.
2. Pick two tags in one group and save. The result count must shrink to
   characters carrying **either** tag, the trigger label must report the tag and
   group counts, and one removable chip must appear per group.
3. Add a second group and save. With the AND joiner the results must be the
   intersection of the two groups; switching the joiner to OR must widen them
   back to the union.
4. Remove a chip, then use the page's clear/reset control (the `Reset` button in
   the Characters and Pirate Rumble hero rows, the filter row's clear-filters
   action on Character Boxes, and simply reopening the modal for the image
   picker, which resets its own state). Chips, trigger label, and results
   must all return to the unfiltered state — a selection that survives a reset
   is the invisible-active-filter bug this control is most prone to.
   For the modal-scoped pickers the reset is on **close**, not on open: closing
   an Auto Team Builder picker (dismiss, header close, footer cancel, apply, or
   picking a character) clears that picker's selection, and the Auto Team
   Builder `Reset` button clears all three at once. Verify it by filtering the
   manual-lock picker, closing it, and reopening it for a *different* slot —
   the list must come back unfiltered. Same check for the Rumble manual slot
   picker.
5. On `/tabs/auto-team-builder`, scroll the filtered manual-lock or exclude list
   to the end and press "load more": every additional page must still respect
   the tag filter. Then confirm the team-wide `characterTags` requirement in the
   filters panel is untouched by any picker filter, and vice versa.
6. Confirm the polite live region announces the applied and cleared states, and
   that with `prefers-reduced-motion: reduce` the chip and modal transitions
   collapse instead of animating.
7. Switch the app language to Greek and repeat step 2: the joiner words must
   read `ή` / `και`, and no key must render as a raw dotted path.

If the dataset exposes no `characterTags` at all, the trigger stays disabled and
the support line reads the `support.unavailable` string; that is expected, not a
regression.

### Type and Class Facet Filters

Character type and class are filtered through the shared
`app-character-facet-filter` control in
`src/app/shared/character-facet-filter/character-facet-filter.component.ts`.
Unlike the tag-set filters above there is **no modal**: the control is a flat
list of values plus one match mode.

- `all` means the character holds **every** selected value; `any` means it holds
  at least one. An empty selection applies no filter at all.
- Type renders as chips (`presentation="chips"`, 5 values); class renders as an
  `ion-select[multiple]` with a removable chip row (`presentation="select"`,
  10 values).
- Hosts: `/tabs/characters`, `/tabs/character-boxes`, `/tabs/captain-coverage`,
  the `/tabs/manual-team-builder` candidate picker, and the shared character
  image picker. `testIdPrefix` values are `characters`, `character-boxes`,
  `captain-coverage`, `manual-team`, and `character-image-picker`; test ids are
  `${testIdPrefix}-${kind}-facet-*` (`-facet-mode-any`, `-facet-mode-all`,
  `-facet-clear`, `-facet-match-count`, `-facet-value-<slug>`).

**A character holds at most two types and at most two classes.** That single
dataset fact drives the whole design: `all` across three or more values can
never match anything. The control therefore refuses to enter `all` past two
selected values, and when an existing `all` selection grows past two it demotes
to `any` **loudly** — a visible hint, an `aria-live` announcement, and automatic
restoration of `all` when the selection drops back to two. A silently rewritten
filter is the failure mode to watch for; if you ever see the results widen with
no hint, that is a bug. Multi-set DNF selections such as
`(STR AND QCK) OR (INT AND PSY)` are an explicit **non-goal**, documented as such
in `src/app/core/models/optc.models.ts`.

**Dual-type characters are the correctness trap.** `characters.type` is one
comma-joined column (189 characters are dual-type, and the same pair is stored in
both orders), so an exact-string comparison on `type` is wrong. Every path —
the SQL query, the repository's in-memory override branch, the catalog cache,
Captain Coverage's client-side predicate, and the Manual Team Builder
tag-filtered path — goes through `matchesCharacterFacet` /
`buildCharacterFacetSqlClause` in
`src/app/core/services/character-facet-filter.utils.ts`. The SQL clause matches
on `',' || c.type || ','` with an `ESCAPE '\'`, and the exported
`CHARACTER_TYPE_LIKE_CLAUSE` / `CHARACTER_CLASS_LIKE_CLAUSE` constants are what
the repository spec's fake driver consumes, so the fake and the repository
cannot drift apart. Filtering always happens **before** any slice, limit, or
paging cap.

Run the focused specs before changing the control, its copy, the shared utils, or
a host wiring:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:ci -- --include src/app/core/services/character-facet-filter.utils.spec.ts --include src/app/shared/character-facet-filter/character-facet-filter.component.spec.ts --include src/app/shared/character-facet-filter/character-facet-filter.i18n.spec.ts
```

Then the five hosts, plus the two services that own the query paths:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:ci -- --include src/app/pages/characters/characters.page.spec.ts --include src/app/pages/character-boxes/character-boxes.page.spec.ts --include src/app/pages/captain-coverage/captain-coverage.page.spec.ts --include src/app/pages/manual-team-builder/manual-team-builder.page.spec.ts --include src/app/shared/character-image-picker/character-image-picker.component.spec.ts --include src/app/core/services/optc-repository.service.spec.ts --include src/app/core/services/character-catalog-cache.service.spec.ts
```

Two gaps make green misleading here, and both have bitten this work:

- **Host page specs do not use `TestBed`.** They `new` the page class with
  `as never` fakes and assert template bindings as literal substrings read with
  `readFileSync`. A new or renamed binding is invisible to them until the
  "template contains" test is extended.
- **`vitest run` and `tsconfig.app.json` do not typecheck spec files.** A wrong
  `CharacterFacetMatchMode` literal or a stale field name only surfaces under
  the spec project, which is what CI's `ng test` uses:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npx tsc -p tsconfig.spec.json --noEmit
```

Whenever `public/i18n/character-facet-filter/` changes, the EN and EL files must
keep identical leaf keys and identical `{{placeholder}}` sets. Per house style
the Greek copy keeps `Type` and `Class` as English loanwords, matching every
other shipped scope, and facet **values** (`STR`, `Free Spirit`, …) are never
translated in either locale:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run i18n:validate
```

Manual verification (no E2E covers these surfaces yet). Serve the app with
`npm start`, then for each host:

1. Select one type. Results narrow, one chip appears, and the match-mode row
   appears (Characters, Captain Coverage, and the image picker also show a live
   match count).
2. Select a second type and switch the mode to `All`. Results must become the
   **intersection**, not the union — on real data a two-type `All` selection is
   a small set, and a result list that stays large is the AND-silently-became-OR
   regression.
3. With `All` active, add a third value. The control must demote to `Any` with a
   visible hint and an announcement; removing the third value must restore
   `All`.
4. Pick a known dual-type character (its type reads e.g. `INT/PSY`) and confirm
   it is found by **either** of its types. The same pair is stored in both
   orders in the dataset, so check one character of each order.
5. Select two classes with `All` on `/tabs/character-boxes`, then use "select all
   filtered": the selected count must equal the visible filtered count. The
   bulk-select sweep and the page query share one builder; a mismatch means they
   diverged.
6. Clear: `/tabs/characters` clears through the page `Reset` button,
   `/tabs/character-boxes` through the filter row's clear-filters action,
   `/tabs/manual-team-builder` through the candidate filter reset, and the image
   picker resets itself on reopen. `/tabs/captain-coverage` has **no** clear-all
   — the per-facet `Clear` button inside each control is the only reset there,
   so confirm both are reachable.
7. The character image picker instance is shared across Captain Coverage, Crew
   Forge, and Saved Enemies. Open it from all three in one session and confirm a
   facet selected in one does not persist into the next.
8. On `/tabs/manual-team-builder`, apply a facet selection, then toggle a
   character-tag filter on and off. That toggle swaps the candidate list between
   the repository query and the in-memory tag-filtered path; membership **and**
   order must be identical either way (both ask for `powerFirst`, which is
   highest id first, and both cap at 48).
9. Switch the app language to Greek and repeat step 3: the demotion hint must
   read Greek copy with `type`/`class` as loanwords, and no key may render as a
   raw dotted path.

### Browser Performance

Ability-filter harness:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PERF_ARTIFACT_DIR=/path/to/artifacts PERF_RUN_LABEL=local-ability npm run perf:ability-filters
```

Explanation/compare/import-share harness:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PERF_ARTIFACT_DIR=/path/to/artifacts PERF_RUN_LABEL=local-explanation npm run perf:explanation-compare
```

Low-end memory-pressure harness:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PERF_ARTIFACT_DIR=/path/to/artifacts PERF_RUN_LABEL=local-memory npm run perf:memory-pressure
```

Route-load and bundle-size harness:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PERF_ARTIFACT_DIR=/path/to/artifacts PERF_RUN_LABEL=local-route-load PERF_ASSERT=0 npm run perf:route-load
```

Narrow mobile picker/list harness:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PERF_ARTIFACT_DIR=/path/to/artifacts PERF_RUN_LABEL=local-mobile npm run perf:mobile-pickers
```

`perf:mobile-pickers` records Pixel-width screenshots and soft-threshold
warnings for Saved Teams and Saved Enemies long lists, Manual Team Builder
candidate and ability picker paths, and the Saved Enemies character image
picker. It is report-only by design; use the warnings and screenshots to decide
whether a behavior-preserving UI performance fix is needed.

`perf:memory-pressure` records a constrained mobile Chromium profile for large
Auto Team Builder compare imports and Saved Teams imports. It captures
session-storage bytes, Chromium heap/DOM counters, screenshots, console/page
errors, reload restore behavior, source-cleanup behavior, and forced-GC state.
Memory thresholds are report-only warnings; crashes, page errors, missing
restore, or missing import feedback fail the harness.

`perf:ability-filters` records timings and screenshots but does not enforce hard
budgets by itself. To enforce ability-filter budgets locally, place the ability
result under a shared current directory, include explanation/compare,
saved-team codec, and route-load results, then run the budget report:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PERF_ARTIFACT_DIR=perf-artifacts/current/ability npm run perf:ability-filters
PERF_ARTIFACT_DIR=perf-artifacts/current/explanation PERF_ASSERT=0 npm run perf:explanation-compare
PERF_ARTIFACT_DIR=perf-artifacts/current/saved-team-codecs PERF_ASSERT=0 npm run perf:saved-team-codecs
PERF_ARTIFACT_DIR=perf-artifacts/current/route-load PERF_ASSERT=0 npm run perf:route-load
npm run perf:budget-report -- --current-dir perf-artifacts/current
```

`perf:explanation-compare` and `perf:saved-team-codecs` enforce their own
budgets unless `PERF_ASSERT=0` is set. Use `PERF_ASSERT=0` when collecting
timing evidence without failing the command on budget regressions. Leave
assertions enabled when the focused harness itself is the merge gate or
release-candidate confidence check.

`perf:route-load` builds the production app with `--stats-json`, serves the
generated browser output locally, and records route-ready timings plus initial
and route chunk sizes for public guide/share/compare entry points and
high-traffic planning routes such as Characters search, Saved Teams, and
Captain Coverage. Set `PERF_ROUTE_LOAD_BUILD=0` only when an existing
production build and `dist/optc-team-builder/stats.json` already match the code
under test.

It also records `datasetReadyMs`: from navigation to the `optc:dataset-ready`
mark the app sets when its database is usable, on `/tabs/characters` in a
fresh context (869f138qd). Unlike every other browser row, the mobile run
throttles the CPU 4x, because opening the database is CPU work; the row has its
own `datasetReady` measurement profile so the others keep meaning "no
throttling". A run whose mark says the database was built from the SQL seed
rather than opened from `optc-seed.sqlite.gz` fails, since a fast number from the
fallback would be a pass for the wrong reason.

### PWA Shell Safety

Use the PWA shell check before changing the Angular service-worker config,
manifest, install icons, app bootstrap providers, public guide/share cache
freshness, or stale-cache recovery guidance:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PWA_SHELL_TASK_ID=<task-id> PWA_SHELL_ARTIFACT_DIR=../optc-team-builder-brain/live-artifacts/<task-id>/pwa-shell npm run test:pwa-shell
```

The check builds its scratch releases in the OS temp directory, not under
`dist/`. A running `ng serve` rewrites `dist/` on every rebuild and used to race
the teardown: every assertion passed and the lane then failed on `ENOTEMPTY`.
Cleanup is also retried and, if it still cannot finish, warns instead of failing
a run whose checks already passed.


The check builds the production app, serves a local release, verifies manifest
and icon installability prerequisites, waits for Angular service-worker control,
and proves offline direct entry for the home page, Characters, Auto Team
Builder, Saved Teams, Settings, and the guided build/compare/share guide. It
also serves a second local release with a regenerated `ngsw.json` and verifies
that a stale shell can update to the new version. The cache-freshness phase
loads the guided/compare/share guide and a deterministic redacted
`/tabs/manual-team-builder?teamShare=...` route under release A service-worker
control, switches the local server to release B, confirms the old route-visible
guide/share content can remain before explicit update activation, then runs
`CHECK_FOR_UPDATES` and `ACTIVATE_UPDATE` and verifies the release B guide
bundle and Manual Team Builder i18n content are visible.

Every uncaught page error and console error fails the check - unless it came from a third-party
script (Google Tag Manager, Google Analytics, Cloudflare Web Analytics, Microsoft Clarity). Until
869f13c5m `index.html` loaded the first two, and Clarity through the container, on every page;
they now load only after a reader accepts analytics, and Cloudflare's beacon is added at the edge. Those are printed as "third-party ... not counted" and kept in
the report under `thirdPartyPageErrors` / `thirdPartyConsoleErrors` (869f138q7). The origin is read
from the error's top stack frame, or from a console message's location; an error from the app's own
code, or with no frame to read, still fails. Each page error in the report now carries that frame,
so a failure says whose code threw.
When `PWA_SHELL_ARTIFACT_DIR` is not set, local OPTC sibling checkouts write to
`../optc-team-builder-brain/live-artifacts/<PWA_SHELL_TASK_ID>/pwa-shell` when
`PWA_SHELL_TASK_ID` is set, otherwise
`../optc-team-builder-brain/live-artifacts/869dwc7wk/pwa-shell`; CI and
standalone app checkouts write to `test-results/pwa-shell`.

For reported PWA failures, first separate the failure class:

- App logic: the same route fails online with the service worker bypassed or
  after site storage is cleared.
- Stale assets: `/ngsw/state` shows an older version, reloads keep serving an
  older `index.html`, or the PWA shell check fails in the upgrade or
  cache-freshness phase. `route-bundle-content` points to the guide route
  bundle or `ngsw.json`; `i18n-assets` points to cached translation assets used
  by the Manual Team Builder share-link landing; `service-worker-update` points
  to update detection or activation.
- Install/update state: manifest or icon checks fail, no service worker
  controls the page after the ready timeout, or offline direct entry misses a
  required asset.

Recovery steps for user-facing incidents are: close all app tabs, reopen the
installed shortcut, refresh once online, then clear site storage/unregister the
service worker only if the app remains pinned to stale assets. Maintainers can
use browser DevTools Application > Service Workers to inspect/unregister the
worker and Application > Storage to clear site data during local diagnosis.

### Update Banner Download Progress

Use this when changing the update banner, `AppUpdateService`,
`SwDownloadProgressTracker`, or the `appUpdate` i18n keys.

Command status: manual.
<!-- docs-command: manual -->
```bash
npm run test:ci -- --include src/app/core/services/app-update.service.spec.ts --include src/app/core/services/sw-download-progress.tracker.spec.ts --include src/app/app.component.spec.ts
```

The banner appears on the service worker's `VERSION_DETECTED` event — while the
new version is still downloading — and carries an `ion-progress-bar` that stays
mounted at exactly `1` once `VERSION_READY` lands. Three properties are worth
re-checking by hand after any change, because each one is a behaviour a passing
build can still get wrong:

- **The number is a byte census, not an animation.** `SwDownloadProgressTracker`
  weighs the incoming version's `ngsw:<scope>:<hash>:assets:<group>:cache`
  entries against a URL → `content-length` map built once from the outgoing
  version. It is keyed by the *request* url, because ngsw stores a cache-busted
  or redirected response under the clean request it was asked for. Byte weighting
  is load-bearing, and the gap is one of COUNT against SIZE: measured 2026-09-20
  at v0.5.3, the i18n group is **60 files totalling 553,306 stored bytes** while
  `optc-seed.sqlite.gz` is **one file of about 2.3 MB**. So by file count the
  database is 1 of 61 - a ratio that races to 98% and then sits there for the
  whole database transfer - while by bytes it is about four fifths of the group.
  (This read "56 files totalling ~60 KB" until 2026-09-20; both figures had gone
  stale, and the conclusion they support did not change.)
- **What it measures is install progress, not wire bytes.** ngsw copies an
  unchanged asset out of the outgoing cache instead of re-fetching it, so a
  deploy that only changes the JS bundle races through the copied assets and then
  slows on the changed ones. That is the intended reading.
- **The modelled curve is a fallback, never a blend.** With no `CacheStorage`, no
  outgoing version, or responses without `content-length`, the bar eases over
  elapsed time instead and `measuredProgress()` reports `false`. A structural
  handover re-anchors the curve so the bar cannot teleport; a *transient* read
  failure holds the last measured value instead of degrading.
- **The census is per-asset, so it is interpolated across the asset in flight.**
  `PrefetchAssetGroup` commits one `cache.put` per URL, and live measurement put the
  raw `optc-seed.sql` at ~76% of this app's prefetch bytes (before
  [dataset-delivery.md](dataset-delivery.md) replaced it) — which left the bar frozen at
  18% for 24 s and then snapping to 100%. So a sample reports both the confirmed
  ratio and the byte share of the next asset expected to land, and the service eases
  across that share while the confirmed value is static. The bound is what makes it
  honest: the ceiling is `confirmed + share * 0.9`, so the bar can never claim the
  in-flight asset has landed, and the census takes over the instant it does. Never
  ease the free-running *modelled* curve on top of a measured reading — that is
  unbounded and the number stops meaning anything.

The banner's primary action is disabled only when there is genuinely nothing to
activate, which is not the same as "a download is running": ngsw advances
`latestHash` only after a successful install, so a version that already reported
`VERSION_READY` stays activatable while a newer one downloads behind it. Read
`updateActivatable()` for that, never the phase. The native action is never
disabled — it opens the release page, which is always safe.

A stalled download (2 min without measured progress) only changes the copy, and
deliberately does **not** probe `checkForUpdate()`: mid-install that probe makes
ngsw start a second concurrent install of the same manifest, and it cannot recover
a suppressed `VERSION_READY` anyway. The abandon watchdog (30 min) is recoverable
rather than destructive — the `versionUpdates` subscription stays live, so an
install that really was still running restores the banner as ready-at-100% when
its `VERSION_READY` lands.

Adding an `appUpdate` key means adding it to both `public/i18n/en.json` and
`public/i18n/el.json` and to the `root` scope entry in
`scripts/i18n-regression-check.mjs`, then running `npm run i18n:regression` and
`npm run i18n:validate`.

Live verification of the real `VERSION_DETECTED` → `VERSION_READY` sequence needs
two published releases, so it is gated behind an explicit `$optc-live-fix-loop`
invocation per the brain's Live Testing Gate. The nearest automated proxy is the
PWA shell check's upgrade and cache-freshness phases above.

### Performance Budgets

Use the `Performance Budgets` GitHub Actions workflow for recurring or release
candidate performance evidence. The workflow runs the ability-filter,
explanation/compare, saved-team codec, and route-load harnesses, combines them
with:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run perf:budget-report
```

and uploads `performance-budget-report`. The artifact includes the current JSON
report, current markdown summary, trend-history JSON, trend-history markdown,
and current harness JSON outputs. Raw current harness screenshots are uploaded
separately as `performance-budget-visual-evidence` only when the report has
hard-budget failures or baseline-delta warnings. Scheduled runs and default
manual dispatches are report-only: hard-budget failures mark the report as
failed but do not fail the workflow. Use the manual `fail_on_regression=true`
input when a release-candidate preflight should fail on hard-budget misses.
Baseline deltas remain warnings.

To rebuild the scheduled report locally from collected harness output:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run perf:budget-report -- --current-dir perf-artifacts/current --output perf-artifacts/performance-budget-report.json --summary perf-artifacts/performance-budget-summary.md --report-only
npm run perf:budget-history -- --current-report perf-artifacts/performance-budget-report.json --history-dir perf-artifacts/history --output perf-artifacts/performance-budget-history.json --summary perf-artifacts/performance-budget-history.md
```

### Release Detector

Use the focused test first:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:release-check
```

Backtest historical local/upstream snapshots before changing release-detector
logic:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run data:backtest-release -- --json
```

Replay bundled branches before changing release-detector logic or workflow
dispatch policy:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run data:check-release -- --fixture=no-change --json
npm run data:check-release -- --fixture=new-character --json
npm run data:check-release -- --fixture=active-release-running --json
npm run data:check-release -- --fixture=upstream-shape-drift --json
```

The `error` fixture is intentionally malformed and the
`source-contract-broken` fixture simulates upstream source-shape drift. Both
should exit nonzero. Keep them as expected-failure checks:

Command status: CI-executable; this command is expected to exit nonzero.
<!-- docs-command: ci-executable -->
```bash
node scripts/check-optc-release-needed.mjs --fixture=error --json
node scripts/check-optc-release-needed.mjs --fixture=source-contract-broken --json
```

`source-contract-broken` must produce `reason=source-contract-broken` instead
of a normal no-release result. Triage it as an upstream `dbVersion`,
`window.units`, or normalized canonical ID contract problem before considering
any release dispatch.

Use the live check when validating current upstream state:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run data:check-release -- --json
```

Manual `Check OPTC DB Release` workflow dispatches default to
`release_dispatch_mode=verify-only`, which writes the same report artifact but
blocks `Release Android` dispatch even when new upstream IDs exist. Use
`dispatch-if-needed` only when the manual run is intended to trigger a production
Android release if the detector finds new IDs.

After an auto-triggered Android release, inspect the `release-provenance`
artifact from the `Release Android` run. The report fails when the release tag,
version code, notes metadata, APK asset name/link/digest, detector verdict,
source version, released new IDs, or trigger-to-release ancestry do not align.
Manual Android releases without detector metadata keep the report useful by
recording the missing detector link as a warning.

After the release, provenance, and Pages deploy jobs succeed, inspect the
`post-dispatch-production-smoke` artifact from the same `Release Android` run.
It combines the release provenance verdict with production public-entry
synthetics for the guide route and redacted saved-team share-link landing. A
failed smoke artifact blocks release closeout until the provenance or production
rendering failure is triaged.

For captured upstream incident replay, pass both remote files together:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run data:check-release -- --json \
  --remote-version-path=/path/to/common/data/version.js \
  --remote-units-path=/path/to/common/data/units.js
```

Use `--fixture-dir` as the alternative when replaying a full custom local
directory that contains `local-manifest.json`, `local-seed.sql`,
`remote-version.js`, and `remote-units.js`.

The historical corpus is `scripts/fixtures/release-check/history/corpus.json`.
It stores exact local and upstream character ID sets as compressed ranges plus
commit metadata. Use `--case=<id>` to reproduce one historical decision, and
mark `expected.mismatchClassification` as `policy-drift` only when a future
release-policy change intentionally invalidates the old expected outcome.

### Release Readiness

Use the report tests first:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:release-readiness
```

Render a real candidate summary from collected evidence:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run release:readiness -- \
  --source /path/to/release-readiness-source.json \
  --output /path/to/release-readiness-summary.md \
  --json-output /path/to/release-readiness-summary.json
```

`performanceBudgetReportPath` and `releaseTriggerReportPath` in the source JSON
must point at downloaded local JSON files, resolved relative to the source file.
Use links for auxiliary CI runs, QA notes, brain audits, and artifact pages
instead of copying all evidence inline.

### Saved-Team Import Diagnostics

Saved-team payload versioning, migration, and embedded backup rules are defined
in `docs/saved-team-schema-lifecycle.md`. Consult that contract before changing
Saved Teams import/export, share links/codes, Settings all-data embedding, Drive
backup behavior, or Auto Team Builder preset embedding.

When a user reports a saved-team import, share-link, Manual Team Builder route
share, or Auto Team Builder compare import failure, ask for the visible
diagnostic code or a screenshot of the failure banner. Do not ask for raw JSON,
share codes, full URLs, team names, notes, or decoded payload text unless a
separate privacy-reviewed support path is explicitly approved.

Classify the report by the code shown in the UI:

- `SAVED_TEAMS_EMPTY_INPUT`: have the user select a file or paste the full
  share link/code.
- `SAVED_TEAMS_INVALID_JSON`: have the user re-export the JSON and retry with
  the unedited file.
- `SAVED_TEAMS_INVALID_SHARE_CODE`: have the user copy the full share link/code
  again.
- `SAVED_TEAMS_INVALID_SHARE_JSON`: have the user generate a fresh share link
  from the source team.
- `SAVED_TEAMS_UNSUPPORTED_SCHEMA`: confirm the export came from the current
  app version or a supported v1 saved-team/share payload.
- `SAVED_TEAMS_INVALID_PAYLOAD`: have the user re-export from Saved Teams or
  Settings.
- `SAVED_TEAMS_INVALID_SHARE_PAYLOAD`: have the user generate a fresh share
  link instead of editing the encoded payload.
- `SAVED_TEAMS_NO_IMPORTABLE_TEAM`: have the user re-share or re-export a saved
  team that still has a stable id.

If the screenshot shows only a generic error without one of these codes, treat
that as a diagnostics regression in the import surface that produced it.

For share/copy reports where there is no saved-team diagnostic code, classify
the browser capability state instead:

- Native share unavailable, or failing for any reason other than a cancel: the
  app should fall back to clipboard copy without changing the share payload.
- Native share **cancelled** by the reader (`AbortError`): the app should do
  nothing at all - no clipboard write and no banner - because falling back would
  put the link on the clipboard the reader just declined and announce "Copied".
  A leftover success banner is cleared; a warning or manual-copy banner is left
  in place, because those carry information the reader still needs.
  Note that `AbortError` also covers "no share targets available", which is
  indistinguishable from a cancel. A reader in that state reaches the same link
  through **Copy share code** or **Export**.
- Clipboard API unavailable, insecure context, `NotAllowedError`, or
  `SecurityError`: share links and raw share codes should show the readonly
  manual-copy field; JSON copy actions should direct the user to Export.
- Unknown clipboard write failures: collect a screenshot of the feedback banner
  and browser/profile details, but do not ask for raw share links, share codes,
  JSON, team names, or notes.

### Docs Integrity

Use the shared docs checker before merging README, guide, runbook, or audit
changes:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run docs:integrity -- --brain-root ../optc-team-builder-brain
```

For the OPTC DB auto-release runbook, also verify that the marked runbook
contract matches the live workflow, package scripts, release policy, artifacts,
outputs, and source-file references:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run docs:release-runbook-drift -- --brain-root ../optc-team-builder-brain
```

The two repos do not have to be filesystem siblings. `--brain-root` / `--app-root`
(and `--brain` / `--app` on the brain's own checker) are honoured end to end, which
matters because brain changes are worked from a per-task clone rather than a
sibling checkout:

- `check-docs-commands.mjs` substitutes the resolved roots into the canonical
  `../optc-team-builder-brain` / `../optc-team-builder` paths before executing a
  documented command, so the flags reach the command itself and not just its
  working directory. Failure messages keep the canonical text, because that is what
  you have to find in the doc.
- `audit-docs-integrity.mjs` adds a root-remapped candidate for a link that walks
  out of its own repo into a sibling checkout. The filesystem-relative candidate is
  still tried first, so the canonical layout behaves exactly as before, and a link
  that stays *inside* its own repo is never remapped: from a file one directory deep
  in the brain, a single `../` step still lands inside the brain, so it is treated
  as an intra-repo link rather than a cross-repo one.

For untrusted pull requests that cannot receive the private brain checkout, CI
also exercises the app-only docs path:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run docs:integrity -- --app-only
```

The checker scans committed Markdown docs in both repos for broken Markdown
links and anchors, explicit repo file references, stale OPTC public URLs, and
ClickUp task URL shape. It syntax-checks `live-artifacts/<task-id>/...`
references without requiring ignored local screenshots to exist. For intentional
historical or generated references, place
`<!-- docs-integrity-ignore-next-line: <reason> -->` immediately before the
line.

Use `npm run docs:commands -- --brain-root ../optc-team-builder-brain` when a
PR adds, removes, or changes maintainer command examples. The docs-command gate
requires each fenced shell example in active maintainer docs to be labeled as
`CI-executable` or `manual/illustrative`; it executes only the allowlisted
CI-executable commands and leaves release, secret-dependent, live-network,
server, signing, and artifact-collection examples as manual guidance.

### Guide Discoverability

Use the multilingual regression checker when public help/guide anchors or
critical Saved Teams, Auto Team Builder, or Manual Team Builder help/error copy
changes. It verifies required English and Greek keys, interpolation placeholders,
Greek fallback text, and selected guide/help anchors in the public route registry
and in `src/app/pages/seo-content/seo-content.data.ts`, the one file that holds
the guide pages' text.

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run test:i18n-regression
```

Use the guide discoverability verifier when public guide routes, SEO page
generation, sitemap handling, README live-site links, or in-app help entry
points change. Build the Pages artifact first so the verifier can inspect the
generated sitemap, canonical metadata, fallback HTML, and structured data.

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run build:pages
npm run discoverability:verify
```

For script-only changes to the verifier, or to `scripts/lib/seo-content.mjs`,
which reads the page text for both the verifier and the generator, run the
focused specs:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run test:discoverability
```

### Public Entry Synthetics

Use the public entry synthetic monitor when the deployed guide or share-link
landing path needs live availability evidence. The monitor uses a deterministic
synthetic share payload and redacts the `teamShare` value from JSON reports, so
do not paste real user share links or codes into workflow inputs or issue
comments.

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
PUBLIC_ENTRY_BASE_URL=https://optcteambuilder.com npm run synthetic:public-entry
```

Run the focused unit tests after changing the monitor script or report
classification:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run test:public-entry-synthetics
```

Failures use four categories:

- `routing`: inspect Pages deploy status, route redirects, and Angular route
  registration.
- `asset-loading`: inspect missing hashed bundles, generated data assets, and
  deploy artifact contents.
- `decoding`: inspect saved-team share schema/codec changes and
  `teamShare` query handling.
- `rendering`: inspect Manual Team Builder or SEO guide rendering after the
  route and assets loaded.

The `Deploy GitHub Pages` workflow dispatches the synthetic workflow after
successful `main` deployments, which avoids checking the previous public site
before the new Pages artifact is live. The dispatch step passes the repository
explicitly to `gh workflow run` because the deploy job does not need a checkout
and therefore has no local `.git` context. Scheduled/manual runs use the same
workflow, which uploads `public-entry-synthetics-report` with the JSON report
and screenshots for the latest run.

The Pages deploy step allows an extended `actions/deploy-pages` polling budget
so normal `syncing_files` periods do not fail the `Deploy GitHub Pages` workflow
before GitHub Pages reports a terminal deployment state. If the deploy job still
fails after that budget, inspect the Pages deployment status before rerunning or
changing the artifact build.

### Public Entry Visual Baselines

Use the focused visual baseline gate when a PR can affect the first-viewport
layout of public guide pages or the Manual Team Builder share-link landing:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:public-entry-visual
```

The suite keeps Chromium-only baselines for desktop `1366x900` and mobile
`390x844` on the public team-building guide, the guided/compare/share guide,
and a deterministic shared-team landing URL. It intentionally does not add
Firefox, WebKit, macOS, or Windows pixel baselines; use the normal browser
smoke/regression rows for cross-browser behavior. The screenshot masks the app
footer before comparison so routine version-label changes do not force baseline
refreshes.

Refresh snapshots only after reviewing the diff and confirming the visual
change is intentional. When local rendering differs from CI, use the Linux
Chromium GitHub Actions actual image as the canonical committed baseline:

Command status: manual/illustrative.
<!-- docs-command: manual/illustrative -->
```bash
npm run test:public-entry-visual -- --update-snapshots
```

Investigate failures as real regressions when they show missing headings,
missing shared-team slot content, blank/overlapping hero content, collapsed
cards, route-shell spacing regressions, or asset-driven layout holes. Baseline
refreshes are appropriate only for intentional copy, spacing, typography,
component, or route-template changes that still pass the related functional
guide, share-link, and route-load checks. Keep the `maxDiffPixelRatio` stable;
do not loosen thresholds instead of committing reviewed CI baselines.

### Docs Drift

Use the docs drift guard before merging mapped feature/workflow changes:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run docs:drift -- --base-ref origin/main --head-ref HEAD --brain-root ../optc-team-builder-brain
```

For untrusted pull requests that cannot receive the private brain checkout, CI
also exercises the app-only drift path:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run docs:drift -- --base-ref origin/main --head-ref HEAD --app-only
```

Run the focused drift tests after changing the map or detector:

Command status: CI-executable.
<!-- docs-command: ci-executable -->
```bash
npm run test:docs-drift
```

The guard reads `docs/docs-drift-map.json`, compares mapped `featurePaths` to
changed files, and fails when a feature/workflow moves without a matching
`docsPaths` touch. If a refactor intentionally needs no docs change, fill the
PR body's `Docs drift acknowledgement:` field with a concrete reason; blank,
placeholder, or `none - ...` text does not count as an acknowledgement.
When the mapped docs update lives only in a paired brain PR, use the same field
to name the brain PR or audit. On `main` pushes, CI recovers the merged PR body
from GitHub for that same acknowledgement; the squash/merge commit message is a
fallback when the associated PR body cannot be read.

## Ownership Rule

When a PR adds, removes, renames, or materially changes a validation harness,
workflow, release report, artifact path, or maintainer command, update this
guide in the same PR. The owner of the changed harness or workflow owns keeping
the decision table, command examples, artifact locations, and lightweight/deep
guidance current.

When a PR adds, removes, renames, or materially changes a mapped product or
maintainer workflow, update `docs/docs-drift-map.json` and the mapped docs entry
points in the same PR, or record a concrete `Docs drift acknowledgement:` in
the PR body when the change is an internal refactor with no docs impact or the
mapped docs update is intentionally landing through the paired brain PR.

When a PR adds, removes, renames, or materially changes checked-in fixtures or
shared fixture builders, update `docs/fixture-ownership-guide.md` in the same
PR with the owner, consumers, and regeneration rule.
