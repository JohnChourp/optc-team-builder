#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

/**
 * The changelog grows forever, and every player pays for it on every release.
 *
 * 869f13gb7 asked one question first - is `whats-new.data.ts` in the initial bundle
 * or a lazy chunk - on the reasoning that the answer decides whether this is urgent
 * or merely worth watching. Measured on 2026-09-22 against v0.6.2's build, the
 * answer is BOTH, and neither half is what the question expected:
 *
 *   - It is NOT initial. `main-*.js` reaches it through two dynamic `import()`
 *     hops, so the initial graph - 21 files, 1,505,399 raw bytes - does not contain
 *     it. First paint does not pay for it at all.
 *   - It IS prefetched. `ngsw-config.json`'s `app` asset group takes `/*.js` at
 *     `installMode: prefetch`, so the service worker downloads the whole chunk on
 *     install and on every update, whether or not anybody opens What's new.
 *
 * So the cost is not first paint. It is that every active player re-downloads the
 * entire changelog every time it changes - and it changes on EVERY release, because
 * a release is what adds an entry.
 *
 * The arithmetic, measured rather than assumed:
 *
 *   entries                     201        (154 on 2026-09-12)
 *   source                  634,428 bytes  (~3,156 per entry)
 *   compiled chunk          598,248 bytes  (~2,976 per entry, 94% of source)
 *   releases in 14 days          66        = 4.7 per day, from `git for-each-ref`
 *   growth                  ~14.8 KB/day   -> ~5.3 MB/year
 *
 * That last row is why this is a budget and not a note. Nothing about the rate is
 * hypothetical: the nightly `check-optc-db-release` chain dispatches a release with
 * no human involved whenever upstream data moves, and it did so 66 times in a
 * fortnight.
 *
 * WHY A HARD FAILURE IS SAFE HERE. `scripts/release-and-tag.sh` does not run
 * `verify:local`; it runs `check-release-whats-new-ready.mjs`,
 * `check-dataset-spec-pins.mjs` and `check-secrets.mjs`. So this lane cannot break
 * the unattended chain - it fails for a human, in a pull request, which is the only
 * place the decision it forces can actually be taken.
 *
 * WHAT TO DO WHEN IT FIRES. Not raise the ceiling. The option already scoped in
 * 869f13gb7 is to split by era: recent entries compiled in, older ones behind their
 * own lazily-loaded chunk, which keeps the no-fetch property for the entries anyone
 * actually reads. The reason the data is a TypeScript constant rather than a fetched
 * asset is recorded and still correct - every prefetched asset here is unhashed, and
 * a mid-deploy window where `ngsw.json` is new while an asset body is old is what
 * breaks a service-worker install - so "just fetch it" is not the answer.
 *
 * THE RATE IS READ FROM THE DATA, NOT ASSUMED (1amndjnu1af). The runway used to
 * multiply by the fixed 4.7 releases/day of 2026-09-22. That cadence did not last:
 * 0 releases in October 2026, 4 in November, so on 2026-12-16 the report said "16
 * days" while the file was growing ~2.1-2.6 KB/day and the real runway was ~100-120
 * days. The rate is now the number of entries dated in the last RATE_WINDOW_DAYS
 * days before the newest entry, read from the changelog itself, so it needs no git
 * tags and a shallow clone gets the same answer. The budget and the hard failure
 * are unchanged: only the forecast moved.
 *
 * THE SPLIT IS DONE (1amndjnwh9t, 2026-12-16). Live, v0.12.2: the chunk was
 * 704,170 bytes, served gzip at 189,631, and every player downloaded it again on
 * every release. Now `whats-new.data.ts` keeps only the recent entries, and the
 * rest live in frozen archive files under `whats-new-archive/`, each behind its
 * own `import()`. Angular's service worker reuses a file whose hash did not
 * change (`ngsw-worker.js`, `maybeUpdate` -> `lookupResourceWithHash`), so an
 * archive is downloaded once. Three things keep that true. This lane checks the
 * first two; nothing checks the third:
 *
 *   - The budget is now for the RECENT file, the only part a release changes.
 *     When it fires, its entries below the newest few move into a NEW archive
 *     file (`whats-new-archive-<n+1>.data.ts`, loaded first in
 *     `whats-new-archive.ts`). Never grow an existing archive.
 *   - Every archive file's SHA-256 is pinned in `whats-new-archive.pins.json`. One changed byte, even a typo fix,
 *     gives its chunk a new hash and every player downloads all of it again.
 *   - The chunk's FILE NAME must not move either. Angular 22.1.8 ships rolldown
 *     1.2.0, whose name deduplication lowercased hash placeholders and appended
 *     a "2" to some chunks depending on the chunk count (fixed in rolldown 1.2.5,
 *     rolldown#10590): the same archive was `chunk--KEYBBlp2.js` in one build and
 *     `chunk--KEYBBlp.js` in the next. `package.json` therefore replaces a
 *     request for exactly rolldown 1.2.0 with 1.2.9. The override stops matching
 *     once `@angular/build` asks for another version, and can then be deleted.
 *
 * Run: npm run whats-new:growth
 */

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const CHANGELOG_FILE = 'src/app/core/data/whats-new.data.ts';

/**
 * The recent file's ceiling: what one release costs every player, at most.
 *
 * It was 1,000,000 bytes for the whole history until 1amndjnwh9t. Now only the
 * recent file changes per release, so the budget is for it: 100,000 bytes is
 * about 30 entries, roughly 26 KB gzip a release at worst, against 190 KB for
 * the whole history before the split. Small on purpose: every byte here is paid
 * by every player on every release.
 */
export const CHANGELOG_BYTE_BUDGET = 100_000;

/** Where the frozen archive files live; see `whats-new-archive.ts`. */
export const ARCHIVE_DIR = 'src/app/core/data/whats-new-archive';
const ARCHIVE_FILE_PATTERN = /^whats-new-archive-\d+\.data\.ts$/u;

/**
 * SHA-256 of every frozen archive file. A new archive adds its line in the same
 * commit that creates it; an existing line never changes. It sits beside the
 * archives, not in this script, so that commit touches only What's New files and
 * does not stop the nightly data release (`isNonAppPath`).
 */
export const ARCHIVE_PINS_FILE = `${ARCHIVE_DIR}/whats-new-archive.pins.json`;

export function readArchivePins(appRoot = projectRoot) {
  return JSON.parse(readFileSync(path.join(appRoot, ARCHIVE_PINS_FILE), 'utf8'));
}

/**
 * An archive that changed, or one with no pin, would be downloaded again by every
 * player; a pin with no file means history was dropped from the pop-up.
 */
export function checkArchivePins({ appRoot = projectRoot, pins = readArchivePins(appRoot) } = {}) {
  const errors = [];
  const dir = path.join(appRoot, ARCHIVE_DIR);
  const files = existsSync(dir) ? readdirSync(dir).filter((name) => ARCHIVE_FILE_PATTERN.test(name)) : [];

  for (const name of files) {
    const sha = createHash('sha256').update(readFileSync(path.join(dir, name))).digest('hex');

    if (!pins[name]) {
      errors.push(`${ARCHIVE_DIR}/${name} has no pinned SHA-256. Add it to ${ARCHIVE_PINS_FILE} in the commit that creates it.`);
    } else if (pins[name] !== sha) {
      errors.push(
        `${ARCHIVE_DIR}/${name} changed (SHA-256 ${sha}). Archive files are frozen: one changed byte makes every player download it all again. Undo the change.`,
      );
    }
  }

  for (const name of Object.keys(pins)) {
    if (!files.includes(name)) {
      errors.push(`${ARCHIVE_DIR}/${name} is pinned but missing: its releases are gone from What's new.`);
    }
  }

  return errors;
}

/** Measured 2026-09-22, v0.6.2. Both halves, because the ratio is the useful part. */
export const MEASURED = {
  date: '2026-09-22',
  version: '0.6.2',
  entries: 201,
  sourceBytes: 634_428,
  compiledChunkBytes: 598_248,
  releasesPerDay: 4.7,
};

/** One per entry: the line that opens it. */
export const ENTRY_PATTERN = /^ {2}\{\n {4}version: '/gmu;

/** One per entry: its release date, as `generate-whats-new-entry.mjs` writes it. */
export const DATE_PATTERN = /^ {4}date: '(\d{4}-\d{2}-\d{2})'/gmu;

/** How far back the release rate is counted, ending at the newest entry's date. */
export const RATE_WINDOW_DAYS = 30;

const DAY_MS = 86_400_000;

/**
 * Releases a day over the RATE_WINDOW_DAYS days that end at the newest date, the
 * newest day included. Dates are the entries' `YYYY-MM-DD` strings.
 */
export function releasesPerDayFromDates(dates, windowDays = RATE_WINDOW_DAYS) {
  const days = dates.map((date) => Date.parse(`${date}T00:00:00Z`)).filter(Number.isFinite);
  if (days.length === 0) {
    return 0;
  }
  const newest = Math.max(...days);
  const recent = days.filter((day) => newest - day < windowDays * DAY_MS).length;
  return recent / windowDays;
}

export function checkChangelogGrowth({
  sourceBytes,
  entries,
  budget = CHANGELOG_BYTE_BUDGET,
  releasesPerDay = MEASURED.releasesPerDay,
}) {
  const errors = [];
  const bytesPerEntry = entries > 0 ? sourceBytes / entries : 0;
  const bytesPerDay = bytesPerEntry * releasesPerDay;
  const daysOfRunway = bytesPerDay > 0 ? Math.floor((budget - sourceBytes) / bytesPerDay) : Infinity;

  if (sourceBytes > budget) {
    errors.push(
      `${CHANGELOG_FILE} is ${sourceBytes.toLocaleString('en-US')} bytes, over its ${budget.toLocaleString('en-US')}-byte budget. ` +
        `Every player re-downloads this chunk on every release because ngsw-config.json prefetches /*.js. ` +
        `Do not raise the ceiling: move all but the newest few entries into a new archive file under ${ARCHIVE_DIR}, ` +
        `load it first in whats-new-archive.ts and pin its SHA-256 in whats-new-archive.pins.json (1amndjnwh9t).`,
    );
  }

  return { errors, bytesPerEntry, bytesPerDay, daysOfRunway };
}

function main() {
  const file = path.join(projectRoot, CHANGELOG_FILE);
  const sourceBytes = statSync(file).size;
  const source = readFileSync(file, 'utf8');
  const entries = (source.match(ENTRY_PATTERN) ?? []).length;
  // The rate counts every release, archived ones too: the recent file alone may
  // hold only a few days of them.
  const archiveDir = path.join(projectRoot, ARCHIVE_DIR);
  const pins = readArchivePins();
  const archiveSources = Object.keys(pins)
    .map((name) => path.join(archiveDir, name))
    .filter((file) => existsSync(file))
    .map((file) => readFileSync(file, 'utf8'));
  const dates = [source, ...archiveSources].flatMap((text) =>
    [...text.matchAll(DATE_PATTERN)].map((match) => match[1]),
  );
  const releasesPerDay = releasesPerDayFromDates(dates);
  const { errors, bytesPerEntry, bytesPerDay, daysOfRunway } = checkChangelogGrowth({
    sourceBytes,
    entries,
    releasesPerDay,
  });

  errors.push(...checkArchivePins({ pins }));

  if (errors.length) {
    console.error('changelog growth check failed:\n');
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  console.log(
    `[whats-new] recent file: ${entries} entries, ${sourceBytes.toLocaleString('en-US')} bytes ` +
      `(${Math.round(bytesPerEntry).toLocaleString('en-US')}/entry, ~${(bytesPerDay / 1024).toFixed(1)} KB/day at ${releasesPerDay.toFixed(2)} releases/day over the last ${RATE_WINDOW_DAYS} days). ` +
      `Budget ${CHANGELOG_BYTE_BUDGET.toLocaleString('en-US')}; about ${daysOfRunway} day(s) of runway. ` +
      `${Object.keys(pins).length} frozen archive file(s) unchanged.`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
