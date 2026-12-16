import '@angular/compiler';
import { Injector, SimpleChange, runInInjectionContext, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { loadWhatsNewArchive } from '../../core/data/whats-new-archive/whats-new-archive';
import { WHATS_NEW_ENTRIES as RECENT_WHATS_NEW_ENTRIES, type WhatsNewEntry } from '../../core/data/whats-new.data';
import { type AppI18nService } from '../../core/services/app-i18n.service';
import { PreferencesAdapterService } from '../../core/services/preferences-adapter.service';
import { WHATS_NEW_ARCHIVE_LOADER, WhatsNewModalComponent } from './whats-new-modal.component';

/** The whole history: the recent file, then the frozen archive (1amndjnwh9t). */
const WHATS_NEW_ENTRIES = [...RECENT_WHATS_NEW_ENTRIES, ...(await loadWhatsNewArchive())];

vi.mock('@ionic/angular', () => ({
  IonIcon: class {},
  IonModal: class {},
}));
vi.mock('@ionic/angular/ion-button', () => ({
  IonButton: class {},
}));
vi.mock('@ionic/angular/ion-buttons', () => ({
  IonButtons: class {},
}));
vi.mock('@ionic/angular/ion-content', () => ({
  IonContent: class {},
}));

function readTabsTemplate(): string {
  return readFileSync(resolve(process.cwd(), 'src/app/layout/tabs.page.html'), 'utf8').replace(
    /\r\n/g,
    '\n',
  );
}

describe('whats-new', () => {
  it('carries one entry per shipped release, newest first', () => {
    expect(WHATS_NEW_ENTRIES.length).toBeGreaterThan(100);

    const versions = WHATS_NEW_ENTRIES.map((entry) => entry.version);

    expect(new Set(versions).size).toBe(versions.length);

    const ordered = [...versions].sort((left, right) => {
      const l = left.split('.').map(Number);
      const r = right.split('.').map(Number);

      return r[0]! - l[0]! || r[1]! - l[1]! || r[2]! - l[2]!;
    });

    expect(versions).toEqual(ordered);
  });

  it('says something in both languages for every release, including the quiet ones', () => {
    for (const entry of WHATS_NEW_ENTRIES) {
      expect(entry.version, 'version').toMatch(/^\d+\.\d+\.\d+$/u);
      expect(entry.date, `date for ${entry.version}`).toMatch(/^\d{4}-\d{2}-\d{2}$/u);

      // The point of the page: a player reads a sentence, not a commit subject.
      expect(entry.headline.en.length, `headline en ${entry.version}`).toBeGreaterThan(0);
      expect(entry.headline.el.length, `headline el ${entry.version}`).toBeGreaterThan(0);
      expect(entry.summaryEn.length, `summary en ${entry.version}`).toBeGreaterThan(20);
      expect(entry.summaryEl.length, `summary el ${entry.version}`).toBeGreaterThan(20);

      for (const bullet of [...entry.added, ...entry.improved, ...entry.fixed]) {
        expect(bullet.en.length, `bullet en ${entry.version}`).toBeGreaterThan(0);
        expect(bullet.el.length, `bullet el ${entry.version}`).toBeGreaterThan(0);
      }
    }
  });

  /*
   * A release that changed nothing a player can see is listed and marked, not
   * dropped. Dropping it would leave a hole in the version numbers and read as
   * something withheld.
   */
  it('marks releases with no visible change instead of hiding them', () => {
    const quiet = WHATS_NEW_ENTRIES.filter((entry) => !entry.userVisible);

    expect(quiet.length).toBeGreaterThan(0);

    for (const entry of quiet) {
      expect(entry.added, `added for ${entry.version}`).toEqual([]);
      expect(entry.improved, `improved for ${entry.version}`).toEqual([]);
      expect(entry.fixed, `fixed for ${entry.version}`).toEqual([]);
    }
  });

  it('never leaves a visible release with nothing to show', () => {
    const visible = WHATS_NEW_ENTRIES.filter((item) => item.userVisible);

    // Same floor as the sibling test above: an empty list would pass silently,
    // and "no release is user-visible" is exactly the state worth catching.
    expect(visible.length).toBeGreaterThan(0);

    for (const entry of visible) {
      const bullets = entry.added.length + entry.improved.length + entry.fixed.length;

      expect(bullets, `bullets for ${entry.version}`).toBeGreaterThan(0);
    }
  });

  it('opens from the menu, above Settings, and defers its chunk until asked', () => {
    const template = readTabsTemplate();
    const whatsNewIndex = template.indexOf('data-test="menu-whats-new"');
    const settingsIndex = template.indexOf('menu-item--settings');

    expect(whatsNewIndex).toBeGreaterThan(-1);
    // The owner asked for it directly above Settings in the menu footer.
    expect(whatsNewIndex).toBeLessThan(settingsIndex);
    expect(template).toContain('(click)="openWhatsNew()"');
    // 121 releases of history must not sit in the initial bundle.
    expect(template).toContain('@defer (when whatsNewRequested())');
    expect(template).toContain('<app-whats-new-modal');
  });
});

/*
 * 1amndjnwh9t. The older entries arrive after the pop-up opens, so each state of
 * that load is checked: still running, finished and failed.
 */
describe('whats-new pop-up while the archive loads', () => {
  const ARCHIVE = WHATS_NEW_ENTRIES.slice(RECENT_WHATS_NEW_ENTRIES.length);

  function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (reason: Error) => void;
    const promise = new Promise<T>((onResolve, onReject) => {
      resolve = onResolve;
      reject = onReject;
    });

    return { promise, resolve, reject };
  }

  function createModal(lastSeen: string | null) {
    let archive = deferred<readonly WhatsNewEntry[]>();
    const set = vi.fn().mockResolvedValue(undefined);
    const stored = deferred<{ value: string | null }>();
    const injector = Injector.create({
      providers: [
        { provide: PreferencesAdapterService, useValue: { get: () => stored.promise, set } },
        { provide: WHATS_NEW_ARCHIVE_LOADER, useValue: () => archive.promise },
      ],
    });
    const i18n = { activeLanguage: signal('en'), translate: (key: string) => key } as unknown as AppI18nService;
    const modal = runInInjectionContext(injector, () => new WhatsNewModalComponent(i18n));

    return {
      modal,
      set,
      archive,
      restore: () => stored.resolve({ value: lastSeen }),
      /** Opens the pop-up again, with a fresh answer for the next archive load. */
      reopen: () => {
        archive = deferred<readonly WhatsNewEntry[]>();
        modal.isOpen = true;
        modal.ngOnChanges({ isOpen: new SimpleChange(false, true, false) });

        return archive;
      },
    };
  }

  it.each([null, RECENT_WHATS_NEW_ENTRIES[0]!.version])(
    'shows the recent entries at once when the last version seen is %s',
    async (lastSeen) => {
      const { modal, restore } = createModal(lastSeen);

      restore();
      await vi.waitFor(() => expect(modal.historyReady()).toBe(true));

      expect(modal.archiveLoading()).toBe(true);
      expect(modal.recent().length).toBeGreaterThan(0);
    },
  );

  it('waits for the archive when the last version seen is in it, then counts across both', async () => {
    const { modal, archive, restore } = createModal(ARCHIVE[1]!.version);

    restore();
    await new Promise((resolveTimer) => setTimeout(resolveTimer, 0));
    expect(modal.historyReady()).toBe(false);

    archive.resolve(ARCHIVE);
    await vi.waitFor(() => expect(modal.historyReady()).toBe(true));

    expect(modal.unseen()).toHaveLength(RECENT_WHATS_NEW_ENTRIES.length + 1);
    expect([...modal.unseen(), ...modal.recent(), ...modal.older()]).toEqual(WHATS_NEW_ENTRIES);
  });

  it('waits for the stored version even when the archive is first', async () => {
    const { modal, archive, restore } = createModal(ARCHIVE[1]!.version);

    archive.resolve(ARCHIVE);
    await vi.waitFor(() => expect(modal.archiveLoading()).toBe(false));
    expect(modal.historyReady()).toBe(false);

    restore();
    await vi.waitFor(() => expect(modal.historyReady()).toBe(true));
  });

  it('marks the version as seen only once the list has been shown', async () => {
    const { modal, archive, restore, set } = createModal(ARCHIVE[1]!.version);

    restore();
    await new Promise((resolveTimer) => setTimeout(resolveTimer, 0));
    modal.onDismiss();
    expect(set).not.toHaveBeenCalled();

    archive.resolve(ARCHIVE);
    await vi.waitFor(() => expect(modal.historyReady()).toBe(true));
    modal.onDismiss();
    expect(set).toHaveBeenCalledTimes(1);
  });

  it('says so when the archive fails, keeps the recent entries and retries on the next open', async () => {
    const { modal, archive, restore, reopen } = createModal(ARCHIVE[1]!.version);

    restore();
    archive.reject(new Error('offline'));
    await vi.waitFor(() => expect(modal.historyReady()).toBe(true));

    expect(modal.archiveLoading()).toBe(false);
    expect(modal.entries()).toEqual(RECENT_WHATS_NEW_ENTRIES);
    expect(modal.archiveFailure()).toContain('what.loadFailed');
    expect(modal.archiveFailure()).toContain('whatsNew.olderMissing');

    const retry = reopen();

    expect(modal.archiveLoading()).toBe(true);
    expect(modal.historyReady()).toBe(true);

    retry.resolve(ARCHIVE);
    await vi.waitFor(() => expect(modal.archiveFailure()).toBeNull());
    expect(modal.entries()).toEqual(WHATS_NEW_ENTRIES);
  });

  it('does not load the archive again when it is already there', async () => {
    const { modal, archive, restore, reopen } = createModal(null);

    restore();
    archive.resolve(ARCHIVE);
    await vi.waitFor(() => expect(modal.archiveLoading()).toBe(false));

    reopen();
    expect(modal.archiveLoading()).toBe(false);
  });
});
