import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { WHATS_NEW_ENTRIES } from '../whats-new.data';
import { WHATS_NEW_ARCHIVE_LOADERS, loadWhatsNewArchive } from './whats-new-archive';

function appSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);

    if (statSync(full).isDirectory()) {
      return appSourceFiles(full);
    }

    return full.endsWith('.ts') && !full.endsWith('.spec.ts') ? [full] : [];
  });
}

/*
 * 1amndjnwh9t. The archive is downloaded once only while it stays a chunk of its
 * own, and it stays one only while nothing imports it statically.
 */
describe('whats-new archive', () => {
  it('loads every archived entry, after the recent ones', async () => {
    const archive = await loadWhatsNewArchive();

    expect(WHATS_NEW_ARCHIVE_LOADERS.length).toBeGreaterThan(0);
    expect(archive.length).toBeGreaterThanOrEqual(221);
    expect(archive.at(-1)?.version).toBe('0.0.1');

    const recent = new Set(WHATS_NEW_ENTRIES.map((entry) => entry.version));

    expect(archive.filter((entry) => recent.has(entry.version))).toEqual([]);
  });

  it('is reached only through import(), never a static import', () => {
    const staticImports = appSourceFiles(resolve(process.cwd(), 'src')).filter((file) =>
      /from\s+'[^']*whats-new-archive-\d+\.data'/u.test(readFileSync(file, 'utf8')),
    );

    expect(staticImports).toEqual([]);
  });
});
