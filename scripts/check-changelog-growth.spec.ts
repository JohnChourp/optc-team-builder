import { describe, expect, it } from 'vitest';
import { cpSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  CHANGELOG_BYTE_BUDGET,
  CHANGELOG_FILE,
  DATE_PATTERN,
  ENTRY_PATTERN,
  MEASURED,
  RATE_WINDOW_DAYS,
  checkArchivePins,
  checkChangelogGrowth,
  readArchivePins,
  releasesPerDayFromDates,
} from './check-changelog-growth.mjs';
import { WHATS_NEW_ARCHIVE_DIR } from './lib/whats-new-archive.mjs';

/**
 * 869f13gb7. The guard exists because the changelog is the only thing in this
 * repository that grows on a schedule no human controls: a release adds an entry,
 * and the nightly upstream-data chain released 66 times in the fortnight to
 * 2026-09-22.
 *
 * The cases below are the mutation test written down. A budget is exactly the kind
 * of check that can sit green forever over nothing - so one case proves it fires,
 * one proves it does not fire early, and one proves the file it names is real and
 * still parses, because a byte budget over a path that has moved is a lane that can
 * never go red.
 */
describe('changelog growth budget', () => {
  it('fires when the file passes its ceiling', () => {
    const { errors } = checkChangelogGrowth({
      sourceBytes: CHANGELOG_BYTE_BUDGET + 1,
      entries: MEASURED.entries,
    });

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('new archive file');
  });

  it('stays green one byte under', () => {
    expect(
      checkChangelogGrowth({ sourceBytes: CHANGELOG_BYTE_BUDGET, entries: MEASURED.entries }).errors,
    ).toEqual([]);
  });

  /*
   * The runway is the number the report quotes, so it is asserted rather than
   * printed and trusted. This case pins the arithmetic at the 2026-09-22 snapshot
   * and its 4.7 releases/day, which gave weeks of runway then. It says nothing
   * about today: since 1amndjnu1af the script reads the rate from the entries'
   * dates, and that cadence gave ~125 days on 2026-12-16.
   */
  it('reports a runway in days at the 2026-09-22 cadence', () => {
    const { bytesPerEntry, daysOfRunway } = checkChangelogGrowth({
      sourceBytes: MEASURED.sourceBytes,
      entries: MEASURED.entries,
      budget: 1_000_000,
    });

    expect(Math.round(bytesPerEntry)).toBe(3156);
    expect(daysOfRunway).toBeGreaterThan(0);
    expect(daysOfRunway).toBeLessThan(60);
  });

  /*
   * 1amndjnu1af. The fixed 4.7/day turned a ~120-day runway into "16 days" once
   * the release cadence slowed, so the rate is read from the entries' own dates.
   */
  it('counts releases a day over the window that ends at the newest date', () => {
    const dates = ['2026-12-16', '2026-12-14', '2026-11-17', '2026-11-16', '2026-09-22'];

    // 2026-11-17 is the 30th day of the window; 2026-11-16 falls just outside.
    expect(releasesPerDayFromDates(dates)).toBeCloseTo(3 / RATE_WINDOW_DAYS);
    expect(releasesPerDayFromDates([])).toBe(0);
  });

  it('forecasts the runway from the rate it is given', () => {
    const slow = checkChangelogGrowth({
      sourceBytes: 738_246,
      entries: 224,
      releasesPerDay: 19 / 30,
      budget: 1_000_000,
    });
    const fast = checkChangelogGrowth({
      sourceBytes: 738_246,
      entries: 224,
      releasesPerDay: 4.7,
      budget: 1_000_000,
    });

    expect(slow.daysOfRunway).toBe(125);
    expect(fast.daysOfRunway).toBe(16);
  });

  /*
   * A budget whose subject has moved is a lane that cannot discriminate. This is
   * the "prove the sample is non-empty" step: the path resolves, and the entry
   * and date patterns the script counts with still match the real file - one date
   * per entry, or the release rate drops to 0 and the runway reads Infinity.
   */
  it('points at a file that exists and still parses', () => {
    const bytes = statSync(CHANGELOG_FILE).size;
    const source = readFileSync(CHANGELOG_FILE, 'utf8');
    const entries = (source.match(ENTRY_PATTERN) ?? []).length;
    const dates = [...source.matchAll(DATE_PATTERN)].length;

    expect(bytes).toBeGreaterThan(0);
    expect(entries).toBeGreaterThan(0);
    expect(dates).toBe(entries);
  });
});

/*
 * 1amndjnwh9t. An archive is downloaded once only while its bytes never change,
 * so the pins are the guard. Each case runs on a copy of the real archive folder.
 */
describe('frozen archive pins', () => {
  function copyArchive(): string {
    const root = mkdtempSync(path.join(tmpdir(), 'whats-new-archive-'));

    cpSync(WHATS_NEW_ARCHIVE_DIR, path.join(root, WHATS_NEW_ARCHIVE_DIR), { recursive: true });

    return root;
  }

  it('match the archive files as committed', () => {
    expect(Object.keys(readArchivePins()).length).toBeGreaterThan(0);
    expect(checkArchivePins()).toEqual([]);
  });

  it('fail when one byte of an archive changes', () => {
    const root = copyArchive();
    const [name] = Object.keys(readArchivePins());
    const file = path.join(root, WHATS_NEW_ARCHIVE_DIR, name);

    writeFileSync(file, `${readFileSync(file, 'utf8')} `);

    try {
      const errors = checkArchivePins({ appRoot: root });

      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('frozen');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('fail for an archive with no pin, and for a pin with no archive', () => {
    const root = copyArchive();

    writeFileSync(path.join(root, WHATS_NEW_ARCHIVE_DIR, 'whats-new-archive-99.data.ts'), 'export {};\n');

    try {
      const errors = checkArchivePins({
        appRoot: root,
        pins: { ...readArchivePins(), 'whats-new-archive-98.data.ts': '0'.repeat(64) },
      });

      expect(errors).toHaveLength(2);
      expect(errors[0]).toContain('no pinned SHA-256');
      expect(errors[1]).toContain('missing');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
