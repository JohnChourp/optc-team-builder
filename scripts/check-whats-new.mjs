#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

/**
 * The player-facing release history has to stay honest and complete.
 *
 * `src/app/core/data/whats-new.data.ts` backs the "What's new" modal in the side
 * menu. A release that forgets to add its entry leaves a hole in the version
 * list, which reads to a player as something withheld; an entry written in
 * developer language is worse than none, because it looks like an answer.
 *
 * So this checks four things:
 *
 *   A. the version in package.json has an entry;
 *   B. entries are unique and ordered newest-first, across the recent file and
 *      every frozen archive file (1amndjnwh9t), each archive listed once;
 *   C. every entry says something in BOTH languages;
 *   D. `userVisible: false` means all three lists are empty, and a visible
 *      release has at least one bullet - neither invented value nor silence.
 *
 * Run: npm run whats-new:check
 */

const REQUIRED_BULLET_LISTS = ['added', 'improved', 'fixed'];

/**
 * Words CLAUDE.md forbids in a What's New entry, verbatim from its list.
 *
 * The rule around them - "say WHERE it happened", naming the screen and the
 * place inside it - is NOT checked here and deliberately so. Three guard
 * variants were measured against all 110 visible entries and the best rejected
 * 44% of the English and 65% of the Greek, on prose a human had already
 * approved: an app-wide fix has no single screen to name, "each card" and "the
 * character portrait" are places no closed list contains, and Greek inflects
 * («οθόνες» is «οθόνη»). Worse, the variant permissive enough to pass those was
 * carried by the bare word "characters" on a third of its passes, so it
 * certified the two bullets nearest to breaking the rule. "Names a place the
 * reader can find" is semantic, and no substring test approximates it at a
 * usable error rate.
 *
 * THIS list is a different kind of claim: a closed set, written down, that must
 * never appear. It measured 2 hits and zero false positives across all 1,124
 * text units. "control" is excluded on the same evidence - 10 occurrences, all
 * legitimate player prose ("the new bulk controls let you add or remove...").
 *
 * Scoped to the released entry only. The past never changes, so the two
 * published v0.1.20 strings that say "dialog" stay as they were shipped.
 */
const FORBIDDEN_DEVELOPER_WORDS = ['modal', 'dialog', 'overlay', 'component', 'widget'];
const SOURCE_FILENAME_PATTERN = /\b[\w.-]+\.(?:ts|js|mjs|scss|css|html|json)\b/iu;

export function normalizePath(value) {
  return String(value ?? '')
    .replace(/\\/gu, '/')
    .replace(/^\.\/+/u, '')
    .trim();
}

/**
 * Reads the exported array by walking the TypeScript AST.
 *
 * The obvious shortcut - slice out the array literal and JSON.parse it - worked
 * only while the file happened to be JSON-shaped, with double-quoted keys. The
 * generator wrote it that way, but the repo's own Prettier config does not: one
 * `prettier --write` rewrites every key bare and every string single-quoted, and
 * the guard that is supposed to protect the release then dies on the release
 * that touched it. Parsing the source properly costs nothing and cannot care.
 */
export function parseEntries(source, exportName = 'WHATS_NEW_ENTRIES') {
  const file = ts.createSourceFile('whats-new.data.ts', source, ts.ScriptTarget.Latest, true);
  let literal = null;

  const visit = (node) => {
    if (literal) {
      return;
    }

    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === exportName
    ) {
      // `as const`, `satisfies`, and parentheses may wrap the literal.
      let value = node.initializer;

      while (
        value &&
        (ts.isAsExpression(value) ||
          ts.isSatisfiesExpression(value) ||
          ts.isParenthesizedExpression(value))
      ) {
        value = value.expression;
      }

      if (!value || !ts.isArrayLiteralExpression(value)) {
        throw new Error(`${exportName} is not an array literal.`);
      }

      literal = value;

      return;
    }

    ts.forEachChild(node, visit);
  };

  ts.forEachChild(file, visit);

  if (!literal) {
    throw new Error(`${exportName} is not exported from the data module.`);
  }

  return literal.elements.map((element) => readNode(element));
}

/** Turns a literal AST node into the plain value it denotes. */
function readNode(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }

  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }

  if (node.kind === ts.SyntaxKind.TrueKeyword) {
    return true;
  }

  if (node.kind === ts.SyntaxKind.FalseKeyword) {
    return false;
  }

  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((element) => readNode(element));
  }

  if (ts.isObjectLiteralExpression(node)) {
    const value = {};

    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property)) {
        throw new Error('Only plain property assignments are supported in the entry data.');
      }

      const key = ts.isIdentifier(property.name)
        ? property.name.text
        : ts.isStringLiteral(property.name)
          ? property.name.text
          : null;

      if (key === null) {
        throw new Error('Computed property names are not supported in the entry data.');
      }

      value[key] = readNode(property.initializer);
    }

    return value;
  }

  throw new Error(`Unsupported node in the entry data: ${ts.SyntaxKind[node.kind]}`);
}

export const WHATS_NEW_ARCHIVE_DIR = 'src/app/core/data/whats-new-archive';
export const WHATS_NEW_ARCHIVE_INDEX = `${WHATS_NEW_ARCHIVE_DIR}/whats-new-archive.ts`;
export const WHATS_NEW_ARCHIVE_EXPORT = 'WHATS_NEW_ARCHIVE_ENTRIES';
const ARCHIVE_FILE_PATTERN = /^whats-new-archive-\d+\.data\.ts$/u;
const ARCHIVE_IMPORT_PATTERN = /import\('\.\/(whats-new-archive-\d+\.data)'\)/gu;

/**
 * The frozen archive files, in the order the app loads them (newest first), read
 * from the `import()` calls of the archive index. Files on disk that the index
 * does not load, and loads of files that do not exist, are both returned as
 * problems, because either one silently drops history from the pop-up.
 */
export function listArchiveFiles({ appRoot = process.cwd() } = {}) {
  const indexPath = path.join(appRoot, WHATS_NEW_ARCHIVE_INDEX);
  const dirPath = path.join(appRoot, WHATS_NEW_ARCHIVE_DIR);

  if (!existsSync(indexPath)) {
    return { files: [], problems: [] };
  }

  const listed = [...readFileSync(indexPath, 'utf8').matchAll(ARCHIVE_IMPORT_PATTERN)].map(
    (match) => `${WHATS_NEW_ARCHIVE_DIR}/${match[1]}.ts`,
  );
  const onDisk = readdirSync(dirPath)
    .filter((name) => ARCHIVE_FILE_PATTERN.test(name))
    .map((name) => `${WHATS_NEW_ARCHIVE_DIR}/${name}`);
  const problems = [
    ...onDisk
      .filter((file) => !listed.includes(file))
      .map((file) => `${file} exists but ${WHATS_NEW_ARCHIVE_INDEX} does not load it.`),
    ...listed
      .filter((file) => !onDisk.includes(file))
      .map((file) => `${WHATS_NEW_ARCHIVE_INDEX} loads ${file}, which does not exist.`),
    ...listed
      .filter((file, index) => listed.indexOf(file) !== index)
      .map((file) => `${WHATS_NEW_ARCHIVE_INDEX} loads ${file} twice.`),
  ];

  return { files: listed.filter((file) => onDisk.includes(file)), problems };
}

export function compareVersionsDescending(left, right) {
  const l = String(left).split('.').map(Number);
  const r = String(right).split('.').map(Number);

  return r[0] - l[0] || r[1] - l[1] || r[2] - l[2];
}

export function inspectWhatsNew({ appRoot = process.cwd() } = {}) {
  const dataPath = 'src/app/core/data/whats-new.data.ts';
  const full = path.join(appRoot, dataPath);
  const findings = [];

  if (!existsSync(full)) {
    return {
      ok: false,
      entryCount: 0,
      releasedVersion: null,
      findings: [{ kind: 'missing-data', detail: `${dataPath} does not exist.` }],
    };
  }

  const archive = listArchiveFiles({ appRoot });

  for (const problem of archive.problems) {
    findings.push({ kind: 'archive-listing', detail: problem });
  }

  // The recent file first, then each frozen archive: the order the pop-up shows.
  const entries = [
    ...parseEntries(readFileSync(full, 'utf8')),
    ...archive.files.flatMap((file) =>
      parseEntries(readFileSync(path.join(appRoot, file), 'utf8'), WHATS_NEW_ARCHIVE_EXPORT),
    ),
  ];
  const packageJsonPath = path.join(appRoot, 'package.json');
  const releasedVersion = existsSync(packageJsonPath)
    ? JSON.parse(readFileSync(packageJsonPath, 'utf8')).version
    : null;

  // A. the shipped version is described.
  if (releasedVersion && !entries.some((entry) => entry.version === releasedVersion)) {
    findings.push({
      kind: 'missing-released-version',
      version: releasedVersion,
      detail: `package.json is ${releasedVersion} but no What's New entry describes it. A release is not finished until it adds its entry at the top.`,
    });
  }

  // B. unique and newest-first.
  const versions = entries.map((entry) => entry.version);
  const duplicates = versions.filter((version, index) => versions.indexOf(version) !== index);

  for (const version of new Set(duplicates)) {
    findings.push({ kind: 'duplicate-version', version, detail: `${version} appears twice.` });
  }

  const ordered = [...versions].sort(compareVersionsDescending);

  if (JSON.stringify(versions) !== JSON.stringify(ordered)) {
    findings.push({
      kind: 'out-of-order',
      detail: 'Entries must be newest-first; a new release is prepended, never appended.',
    });
  }

  for (const entry of entries) {
    const where = entry.version ?? '(no version)';

    if (!/^\d+\.\d+\.\d+$/u.test(String(entry.version ?? ''))) {
      findings.push({ kind: 'bad-version', version: where, detail: `${where} is not X.Y.Z.` });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/u.test(String(entry.date ?? ''))) {
      findings.push({ kind: 'bad-date', version: where, detail: `${where} has no ISO date.` });
    }

    // C. both languages, always.
    for (const [field, value] of [
      ['headline.en', entry.headline?.en],
      ['headline.el', entry.headline?.el],
      ['summaryEn', entry.summaryEn],
      ['summaryEl', entry.summaryEl],
    ]) {
      if (!String(value ?? '').trim()) {
        findings.push({
          kind: 'missing-copy',
          version: where,
          detail: `${where} has no ${field}. Every release says something, in both languages.`,
        });
      }
    }

    const bullets = REQUIRED_BULLET_LISTS.flatMap((list) => entry[list] ?? []);

    for (const bullet of bullets) {
      if (!String(bullet?.en ?? '').trim() || !String(bullet?.el ?? '').trim()) {
        findings.push({
          kind: 'missing-bullet-language',
          version: where,
          detail: `${where} has a bullet missing its English or Greek text.`,
        });
      }
    }

    // D. quiet releases stay quiet; visible ones say what changed.
    if (entry.userVisible === false && bullets.length > 0) {
      findings.push({
        kind: 'quiet-release-with-bullets',
        version: where,
        detail: `${where} is marked as carrying no visible change but lists ${bullets.length} bullet(s).`,
      });
    }

    if (entry.userVisible === true && bullets.length === 0) {
      findings.push({
        kind: 'visible-release-without-bullets',
        version: where,
        detail: `${where} claims a visible change but lists nothing a player would notice.`,
      });
    }

    // F. a bullet's Greek is never byte-identical to its English.
    //
    // 869f13gc3. Checked on EVERY entry, not only the newest, because it is a true
    // invariant here: measured 2026-09-22, 0 of 642 bullets across 203 entries.
    // An identical pair means the Greek was never written - the translation was
    // skipped and the English pasted - and a player reading Greek meets English.
    // The game's own terms staying untranslated is a DIFFERENT thing: those sit
    // inside a Greek sentence, so the two strings still differ.
    for (const [index, bullet] of bullets.entries()) {
      if (bullet?.en !== undefined && bullet.en === bullet?.el) {
        findings.push({
          kind: 'untranslated-bullet',
          version: where,
          detail: `${where} bullet ${index + 1} has Greek byte-identical to its English. The Greek was not written.`,
        });
      }
    }

    // E. the NEWEST entry speaks the reader's language, not ours.
    //
    // Newest, not released: the entry is written before the version bump, so
    // keying this on `releasedVersion` would check the PREVIOUS release and let
    // the new entry through until the release itself ran. Everything below the
    // top is already published and never changes - which is also what keeps the
    // two v0.1.20 strings that say "dialog" exactly as they shipped.
    if (entry !== entries[0]) {
      continue;
    }

    const units = [
      ['headline.en', entry.headline?.en],
      ['headline.el', entry.headline?.el],
      ['summaryEn', entry.summaryEn],
      ['summaryEl', entry.summaryEl],
      ...bullets.flatMap((bullet, index) => [
        [`bullet ${index + 1} (en)`, bullet?.en],
        [`bullet ${index + 1} (el)`, bullet?.el],
      ]),
    ];

    for (const [field, value] of units) {
      const text = String(value ?? '');

      for (const word of FORBIDDEN_DEVELOPER_WORDS) {
        if (new RegExp(`\\b${word}s?\\b`, 'iu').test(text)) {
          findings.push({
            kind: 'developer-vocabulary',
            version: where,
            detail: `${where} ${field} says "${word}". Write what the reader calls it - a pop-up, the filter bar, the results list - never our word for it.`,
          });
        }
      }

      const filename = SOURCE_FILENAME_PATTERN.exec(text);

      if (filename) {
        findings.push({
          kind: 'developer-vocabulary',
          version: where,
          detail: `${where} ${field} names the file "${filename[0]}". Name the screen and the place inside it instead.`,
        });
      }
    }

    // G. every bullet on the newest entry names its place, in bold, in both languages.
    //
    // 869f13gc3. NEWEST only, and this one has to be: the rule arrived partway
    // through the project's life and 556 of 642 published bullets predate it.
    // They are readable - measured, 0 of 166 visible entries name a file, a
    // component or a refactor - and they are never regenerated, so a blanket
    // check would be red on history for a rule history could not have followed.
    for (const [index, bullet] of bullets.entries()) {
      for (const [language, value] of [['en', bullet?.en], ['el', bullet?.el]]) {
        if (value !== undefined && !String(value).includes('**')) {
          findings.push({
            kind: 'bullet-without-a-place',
            version: where,
            detail: `${where} bullet ${index + 1} (${language}) names no place in bold. Say WHERE it happened - the screen, and the pop-up or area inside it.`,
          });
        }
      }
    }
  }

  return { ok: findings.length === 0, entryCount: entries.length, releasedVersion, findings };
}

export function formatWhatsNewResult(result) {
  const lines = ["# What's New changelog check", ''];

  lines.push(
    `Checked ${result.entryCount} release entr${result.entryCount === 1 ? 'y' : 'ies'}; package.json is ${result.releasedVersion ?? 'unknown'}.`,
  );
  lines.push('');

  if (result.ok) {
    lines.push('Status: passed - every release is described, in both languages, newest first.');
    lines.push('');

    return lines.join('\n');
  }

  lines.push(`Status: failed - ${result.findings.length} finding(s).`);
  lines.push('');

  for (const finding of result.findings) {
    lines.push(`- [${finding.kind}] ${finding.version ?? ''}`.trimEnd());
    lines.push(`  ${finding.detail}`);
  }

  lines.push('');

  return lines.join('\n');
}

function parseArgs(argv) {
  const args = { appRoot: process.cwd(), json: false };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--app-root') {
      index += 1;
      args.appRoot = argv[index];
    } else if (arg.startsWith('--app-root=')) {
      args.appRoot = arg.slice('--app-root='.length);
    } else if (arg === '--json') {
      args.json = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const result = inspectWhatsNew({ appRoot: args.appRoot });

    if (args.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      process.stdout.write(formatWhatsNewResult(result));
    }

    if (!result.ok) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`[whats-new] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
