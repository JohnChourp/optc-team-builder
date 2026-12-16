/**
 * Where the frozen What's New archive files live, in one place (1amndjnwh9t).
 *
 * Three scripts need it: the shape check, the growth check that pins the files,
 * and the release generator that exempts the folder. One copy that missed a move
 * would silently stop covering the archive or block the nightly data release.
 */
export const WHATS_NEW_ARCHIVE_DIR = 'src/app/core/data/whats-new-archive';

/** A frozen data file, not the index, the pins or a spec. */
export const WHATS_NEW_ARCHIVE_FILE_PATTERN = /^whats-new-archive-\d+\.data\.ts$/u;
