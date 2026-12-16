import { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path, { resolve } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import {
  compareVersionsDescending,
  formatWhatsNewResult,
  inspectWhatsNew,
  parseEntries,
} from './check-whats-new.mjs';

let tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
  tempDirs = [];
});

function entry(overrides: Record<string, unknown> = {}) {
  return {
    version: '1.0.0',
    date: '2026-01-01',
    userVisible: true,
    headline: { en: 'A thing', el: 'Κάτι' },
    summaryEn: 'A sentence long enough to count as a real summary for a player.',
    summaryEl: 'Μια πρόταση αρκετά μεγάλη ώστε να μετράει ως πραγματική περίληψη.',
    added: [{ en: 'Added a thing to **Settings**', el: 'Προστέθηκε κάτι στις **Ρυθμίσεις**' }],
    improved: [],
    fixed: [],
    ...overrides,
  };
}

async function makeRoot(entries: unknown[], version = '1.0.0') {
  const root = await mkdtemp(path.join(os.tmpdir(), 'optc-whats-new-'));
  tempDirs.push(root);
  await mkdir(path.join(root, 'src/app/core/data'), { recursive: true });
  await writeFile(
    path.join(root, 'src/app/core/data/whats-new.data.ts'),
    `export const WHATS_NEW_ENTRIES: readonly WhatsNewEntry[] = ${JSON.stringify(entries, null, 2)};\n`,
  );
  await writeFile(path.join(root, 'package.json'), JSON.stringify({ version }));

  return root;
}

describe('check-whats-new', () => {
  it('accepts a complete, newest-first history', async () => {
    const appRoot = await makeRoot(
      [entry({ version: '1.0.1' }), entry({ version: '1.0.0' })],
      '1.0.1',
    );

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.entryCount).toBe(2);
  });

  /* The failure this guard exists for: a release that forgot its entry. */
  it('rejects a released version with no entry', async () => {
    const appRoot = await makeRoot([entry({ version: '1.0.0' })], '1.0.1');

    const result = inspectWhatsNew({ appRoot });

    expect(result.ok).toBe(false);
    expect(result.findings[0]?.kind).toBe('missing-released-version');
  });

  it('rejects entries that are not newest-first', async () => {
    const appRoot = await makeRoot(
      [entry({ version: '1.0.0' }), entry({ version: '1.0.1' })],
      '1.0.1',
    );

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings.map((f) => f.kind)).toContain('out-of-order');
  });

  it('rejects an entry that speaks only one language', async () => {
    const appRoot = await makeRoot([entry({ summaryEl: '' })]);

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings.map((f) => f.kind)).toContain('missing-copy');
  });

  it('rejects a bullet missing its Greek or English half', async () => {
    const appRoot = await makeRoot([entry({ added: [{ en: 'Only English', el: '' }] })]);

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings.map((f) => f.kind)).toContain('missing-bullet-language');
  });

  it('rejects invented value on a release that changed nothing visible', async () => {
    const appRoot = await makeRoot([entry({ userVisible: false })]);

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings.map((f) => f.kind)).toContain('quiet-release-with-bullets');
  });

  it('rejects a visible release that lists nothing a player would notice', async () => {
    const appRoot = await makeRoot([entry({ added: [], improved: [], fixed: [] })]);

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings.map((f) => f.kind)).toContain('visible-release-without-bullets');
  });

  it('rejects our vocabulary in the newest entry', async () => {
    const appRoot = await makeRoot(
      [entry({ version: '1.0.1', added: [{ en: 'The export modal is faster', el: 'Κάτι' }] })],
      '1.0.1',
    );

    const result = inspectWhatsNew({ appRoot });

    expect(result.ok).toBe(false);
    expect(result.findings[0]?.kind).toBe('developer-vocabulary');
  });

  it('rejects a filename in the newest entry', async () => {
    const appRoot = await makeRoot(
      [entry({ version: '1.0.1', added: [{ en: 'Fixed captain-coverage.page.ts', el: 'Κάτι' }] })],
      '1.0.1',
    );

    const result = inspectWhatsNew({ appRoot });

    expect(result.ok).toBe(false);
    expect(result.findings[0]?.kind).toBe('developer-vocabulary');
  });

  it('accepts the word control, which is player prose', async () => {
    const appRoot = await makeRoot(
      [entry({ version: '1.0.1', added: [{ en: 'New bulk controls in the **filter bar**', el: 'Κάτι στη **μπάρα φίλτρων**' }] })],
      '1.0.1',
    );

    expect(inspectWhatsNew({ appRoot }).ok).toBe(true);
  });

  /*
   * The past never changes. An entry published before the rule existed keeps
   * its wording, so the guard must never reach below the top of the list - and
   * it must key on the NEWEST entry rather than the released one, because a new
   * entry is written before the version bump.
   */
  it('leaves published entries alone and still guards an unreleased newest entry', async () => {
    const appRoot = await makeRoot(
      [
        entry({ version: '1.0.2', added: [{ en: 'Opens the export modal', el: 'Κάτι' }] }),
        entry({ version: '1.0.1', added: [{ en: 'Old dialog wording', el: 'Κάτι' }] }),
      ],
      // package.json still names the PREVIOUS release: the bump has not run yet.
      '1.0.1',
    );

    const result = inspectWhatsNew({ appRoot });
    const vocabulary = result.findings.filter((finding) => finding.kind === 'developer-vocabulary');

    expect(vocabulary).toHaveLength(1);
    expect(vocabulary[0]?.version).toBe('1.0.2');
  });

  /*
   * 869f13gc3. Rule F is GLOBAL because it is measured as already universally true - 0 of 642
   * bullets across 203 entries - so it can only ever catch a new failure.
   */
  it('fails a bullet whose Greek is byte-identical to its English', async () => {
    const appRoot = await makeRoot(
      [entry({ added: [{ en: 'A thing in **Settings**', el: 'A thing in **Settings**' }] })],
      '1.0.0',
    );

    const kinds = inspectWhatsNew({ appRoot }).findings.map((finding) => finding.kind);

    expect(kinds).toContain('untranslated-bullet');
  });

  it('accepts Greek that keeps the game\'s own English terms, because it still differs', async () => {
    const appRoot = await makeRoot(
      [
        entry({
          added: [
            {
              en: 'The **Friend Captain** slot on **Captain Coverage** accepts a Super Tandem unit.',
              el: 'Η θέση **Friend Captain** στο **Captain Coverage** δέχεται unit με Super Tandem.',
            },
          ],
        }),
      ],
      '1.0.0',
    );

    const kinds = inspectWhatsNew({ appRoot }).findings.map((finding) => finding.kind);

    expect(kinds).not.toContain('untranslated-bullet');
  });

  /*
   * Rule G is NEWEST-ONLY and must stay that way: 556 of 642 published bullets predate the
   * place-naming rule, and published entries are never regenerated.
   */
  it('fails a newest-entry bullet that names no place in bold', async () => {
    const appRoot = await makeRoot(
      [entry({ added: [{ en: 'Something got better', el: 'Κάτι βελτιώθηκε' }] })],
      '1.0.0',
    );

    const kinds = inspectWhatsNew({ appRoot }).findings.map((finding) => finding.kind);

    expect(kinds).toContain('bullet-without-a-place');
  });

  it('leaves an OLDER unbolded bullet alone, because history could not follow the rule', async () => {
    const appRoot = await makeRoot(
      [
        entry({ version: '1.0.2', added: [{ en: 'A thing in **Settings**', el: 'Κάτι στις **Ρυθμίσεις**' }] }),
        entry({ version: '1.0.1', added: [{ en: 'Something got better', el: 'Κάτι βελτιώθηκε' }] }),
      ],
      '1.0.2',
    );

    const kinds = inspectWhatsNew({ appRoot }).findings.map((finding) => finding.kind);

    expect(kinds).not.toContain('bullet-without-a-place');
  });

  it('parses the array past its type annotation', () => {
    const source =
      'export const WHATS_NEW_ENTRIES: readonly WhatsNewEntry[] = [{"version":"1.0.0"}];\n';

    expect(parseEntries(source)).toEqual([{ version: '1.0.0' }]);
  });

  /*
   * The generator writes double-quoted keys; one `prettier --write` rewrites the
   * same file with bare keys and single quotes. Both are the same data, and the
   * guard must not care - it used to JSON.parse the slice and died on the second
   * shape, taking the release check down with it.
   */
  it('reads the file after Prettier has reformatted it', () => {
    const source = [
      'export const WHATS_NEW_ENTRIES: readonly WhatsNewEntry[] = [',
      '  {',
      "    version: '1.0.0',",
      '    userVisible: true,',
      "    headline: { en: \"What's new\", el: 'Τι νέο υπάρχει' },",
      '    added: [],',
      '  },',
      '];',
      '',
    ].join('\n');

    expect(parseEntries(source)).toEqual([
      {
        version: '1.0.0',
        userVisible: true,
        headline: { en: "What's new", el: 'Τι νέο υπάρχει' },
        added: [],
      },
    ]);
  });

  it('reads the real data file whichever way it happens to be formatted', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/core/data/whats-new.data.ts'),
      'utf8',
    );

    const entries = parseEntries(source);

    // The recent file holds only the newest entries since 1amndjnwh9t; the
    // frozen archive files hold the rest, and the whole history still parses.
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0]?.version).toMatch(/^\d+\.\d+\.\d+$/u);
    expect(inspectWhatsNew({ appRoot: process.cwd() }).entryCount).toBeGreaterThan(200);
  });

  it('orders versions numerically, not as strings', () => {
    expect(['0.1.9', '0.1.20', '0.1.10'].sort(compareVersionsDescending)).toEqual([
      '0.1.20',
      '0.1.10',
      '0.1.9',
    ]);
  });

  it('reports what it checked', async () => {
    const appRoot = await makeRoot([entry()]);

    expect(formatWhatsNewResult(inspectWhatsNew({ appRoot }))).toContain('Status: passed');
  });
});

/*
 * 1amndjnwh9t. Older entries live in frozen archive files that the app loads
 * after the recent ones, so the history is checked as one list across them.
 */
describe('check-whats-new with frozen archive files', () => {
  async function addArchive(appRoot: string, files: Record<string, unknown[]>, loads: string[]) {
    const dir = path.join(appRoot, 'src/app/core/data/whats-new-archive');

    await mkdir(dir, { recursive: true });

    for (const [name, entries] of Object.entries(files)) {
      await writeFile(
        path.join(dir, `${name}.ts`),
        `export const WHATS_NEW_ARCHIVE_ENTRIES: readonly WhatsNewEntry[] = ${JSON.stringify(entries, null, 2)};\n`,
      );
    }

    await writeFile(
      path.join(dir, 'whats-new-archive.ts'),
      `export const WHATS_NEW_ARCHIVE_LOADERS = [\n${loads
        .map((name) => `  () => import('./${name}').then((module) => module.WHATS_NEW_ARCHIVE_ENTRIES),`)
        .join('\n')}\n];\n`,
    );
  }

  it('reads the archive after the recent entries, in load order', async () => {
    const appRoot = await makeRoot([entry({ version: '1.0.2' })], '1.0.2');

    await addArchive(
      appRoot,
      {
        'whats-new-archive-1.data': [entry({ version: '1.0.0' })],
        'whats-new-archive-2.data': [entry({ version: '1.0.1' })],
      },
      ['whats-new-archive-2.data', 'whats-new-archive-1.data'],
    );

    const result = inspectWhatsNew({ appRoot });

    expect(result.findings).toEqual([]);
    expect(result.entryCount).toBe(3);
  });

  it('rejects an archive that breaks newest-first order or repeats a version', async () => {
    const appRoot = await makeRoot([entry({ version: '1.0.1' })], '1.0.1');

    await addArchive(
      appRoot,
      { 'whats-new-archive-1.data': [entry({ version: '1.0.1' }), entry({ version: '1.0.2' })] },
      ['whats-new-archive-1.data'],
    );

    const kinds = inspectWhatsNew({ appRoot }).findings.map((finding) => finding.kind);

    expect(kinds).toContain('duplicate-version');
    expect(kinds).toContain('out-of-order');
  });

  it('rejects an archive the app does not load, and a load with no file', async () => {
    const appRoot = await makeRoot([entry({ version: '1.0.1' })], '1.0.1');

    await addArchive(
      appRoot,
      { 'whats-new-archive-1.data': [entry({ version: '1.0.0' })] },
      ['whats-new-archive-2.data'],
    );

    const details = inspectWhatsNew({ appRoot })
      .findings.filter((finding) => finding.kind === 'archive-listing')
      .map((finding) => finding.detail);

    expect(details).toHaveLength(2);
    expect(details[0]).toContain('does not load it');
    expect(details[1]).toContain('does not exist');
  });
});
