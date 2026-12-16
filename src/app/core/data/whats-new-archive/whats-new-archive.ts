import { type WhatsNewEntry } from '../whats-new.data';

/**
 * The frozen part of the What's new history (1amndjnwh9t).
 *
 * `whats-new.data.ts` holds only the recent entries, because a release adds one
 * there and so that file changes every time. Everything older lives in archive
 * files that never change after they are made. Each one is reached only through
 * its own dynamic `import()`, so the build puts it in its own chunk with a stable
 * hash, and the service worker, which reuses any file whose hash did not change,
 * never downloads it again after the first time.
 *
 * Newest archive first. When the recent file grows past its budget
 * (`npm run whats-new:growth`), its older entries go into a NEW archive file
 * listed at the top here and pinned in `whats-new-archive.pins.json`; an existing
 * archive is never grown or edited. `docs/dataset-consumers.json` names the data
 * files, so regenerate it in the same commit.
 */
export const WHATS_NEW_ARCHIVE_LOADERS: readonly (() => Promise<readonly WhatsNewEntry[]>)[] = [
  () => import('./whats-new-archive-1.data').then((module) => module.WHATS_NEW_ARCHIVE_ENTRIES),
];

/** Every archived entry, newest first, to be shown after the recent ones. */
export async function loadWhatsNewArchive(): Promise<readonly WhatsNewEntry[]> {
  const parts = await Promise.all(WHATS_NEW_ARCHIVE_LOADERS.map((load) => load()));

  return parts.flat();
}
