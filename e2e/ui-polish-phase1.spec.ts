import { expect, test, type Page } from '@playwright/test';

import { SEEDED_SAVED_TEAMS, seedBrowserState, waitForAppAttached } from './regression-fixtures';
import RUMBLE_FIXTURE from './ui-polish-phase1.rumble-fixture.json';

/*
 * 1amndjnv1az. UI polish phase 1: what the phase-0 audit (1amndjnrypk) found broken on screen. Each
 * test measures one change-map point in the rendered page, at the widths the audit measured it, and
 * failed on v0.11.0 before its fix. Numbers are the audit's change-map numbers.
 */

const LOAD_TIMEOUT = 45_000;

type Box = { top: number; right: number; bottom: number; left: number; width: number; height: number };

async function box(page: Page, selector: string): Promise<Box> {
  const locator = page.locator(selector).first();
  await locator.waitFor({ state: 'attached', timeout: LOAD_TIMEOUT });

  return locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    };
  });
}

async function seedLanguage(page: Page, language: 'el' | 'en'): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem('CapacitorStorage.appLanguage', value);
    localStorage.setItem('CapacitorStorage.analyticsConsent', 'rejected');
  }, language);
}

async function open(page: Page, url: string, readySelector: string): Promise<void> {
  await page.goto(url);
  await waitForAppAttached(page);
  await page.locator(readySelector).first().waitFor({ state: 'visible', timeout: LOAD_TIMEOUT });
}

test.describe('ui polish phase 1 (1amndjnv1az)', () => {
  test('8.14 ship rows take their content height up to 640 px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await seedLanguage(page, 'en');
    await open(page, '/tabs/manual-team-builder', 'ion-button:has-text("Choose ship")');
    await page.locator('ion-button:has-text("Choose ship")').first().click();
    await page.locator('.ship-picker-card').nth(4).waitFor({ state: 'visible', timeout: LOAD_TIMEOUT });

    const cards = await page.locator('.ship-picker-card').evaluateAll((elements) =>
      elements.slice(0, 5).map((element) => {
        const rect = element.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, height: rect.height };
      }),
    );

    for (const [index, card] of cards.entries()) {
      // v0.11.0: every row was 2 px tall and the cards overprinted 12-13 px apart.
      expect(card.height, `card ${index} height`).toBeGreaterThan(40);
      if (index > 0) {
        expect(card.top, `card ${index} starts below card ${index - 1}`).toBeGreaterThanOrEqual(cards[index - 1].bottom - 1);
      }
    }
  });

  for (const width of [1000, 1280]) {
    test(`4.1, 4.2, 4.6 Rumble Characters fits the window at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      // Greek, as the audit measured it: its longer title is what widened the page at 1280.
      await seedLanguage(page, 'el');
      await open(page, '/tabs/rumble-characters', '.rumble-character-card');

      const viewport = await page.evaluate(() => document.documentElement.clientWidth);
      const shell = await box(page, '.rumble-characters-shell');
      const reset = await box(page, '.catalog-summary__meta ion-button');
      const rightmostCard = await page
        .locator('.rumble-character-card')
        .evaluateAll((elements) => Math.max(...elements.map((element) => element.getBoundingClientRect().right)));

      // v0.11.0: the title's one-line width set the column, 1,447 px wide at 1280.
      expect(shell.right, 'page column').toBeLessThanOrEqual(viewport + 1);
      expect(reset.right, 'Reset button').toBeLessThanOrEqual(viewport + 1);
      expect(rightmostCard, 'card grid').toBeLessThanOrEqual(viewport + 1);
    });
  }

  for (const width of [375, 1280]) {
    test(`4.18, 4.19 Rumble slot edit and remove sit in their place at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((teams) => {
        localStorage.setItem('CapacitorStorage.appLanguage', 'en');
        localStorage.setItem('CapacitorStorage.analyticsConsent', 'rejected');
        localStorage.setItem('CapacitorStorage.savedRumbleTeams', teams);
      }, JSON.stringify(RUMBLE_FIXTURE.savedRumbleTeams));

      const slot = '.opponent-team-section article.rumble-slot-card';
      await open(
        page,
        `/tabs/auto-team-builder-rumble?savedRumbleTeamId=${RUMBLE_FIXTURE.savedRumbleTeams[0].id}`,
        `${slot} .slot-replace-button`,
      );

      const card = await box(page, slot);
      const edit = await box(page, `${slot} .slot-replace-button`);
      const remove = await box(page, `${slot} .slot-exclude-button`);

      if (width > 480) {
        // In the card's top-right corner, side by side. v0.11.0: edit on the portrait, remove below it.
        for (const [name, button] of [['edit', edit], ['remove', remove]] as const) {
          expect(button.top - card.top, `${name} from the card top`).toBeGreaterThanOrEqual(2);
          expect(button.top - card.top, `${name} from the card top`).toBeLessThanOrEqual(14);
          expect(card.right - button.right, `${name} from the card's right edge`).toBeGreaterThanOrEqual(2);
          expect(card.right - button.right, `${name} from the card's right edge`).toBeLessThanOrEqual(60);
        }
        expect(Math.abs(edit.top - remove.top), 'edit and remove on one row').toBeLessThanOrEqual(1);
      } else {
        // In the slot's flow, one under the other. v0.11.0: remove shifted 8 px left of edit.
        expect(Math.abs(edit.left - remove.left), 'edit and remove aligned').toBeLessThanOrEqual(1);
        expect(remove.top, 'remove below edit').toBeGreaterThanOrEqual(edit.bottom - 1);
      }
    });
  }

  test('5.1 Saved Teams names stay readable at 1024 px', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await seedBrowserState(page, SEEDED_SAVED_TEAMS);
    await open(page, '/tabs/saved-teams', '.saved-team-copy strong');

    const widths = await page
      .locator('.saved-team-copy strong')
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width));

    expect(widths.length).toBeGreaterThan(0);
    for (const width of widths) {
      // v0.11.0: 12-15 px, one letter per line, from 641 to about 1,440 px.
      expect(width).toBeGreaterThanOrEqual(150);
    }
  });

  test('7.1 SEO pages offer Home instead of a menu button with no menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await seedLanguage(page, 'en');
    await open(page, '/guides/how-to-build-an-optc-team', 'ion-title');

    await expect(page.locator('ion-menu-button')).toHaveCount(0);

    // On a phone the Home word is clipped for screen readers only, so the page title is not cut.
    const label = await page.locator('.seo-content-home__label').evaluate((element) => ({
      text: element.textContent?.trim(),
      width: element.getBoundingClientRect().width,
    }));
    expect(label).toEqual({ text: 'Home', width: 1 });
    const title = await page.locator('ion-title').first().evaluate((element) => {
      const text = element.shadowRoot?.querySelector('.toolbar-title') ?? element;
      return { scrollWidth: text.scrollWidth, clientWidth: text.clientWidth };
    });
    expect(title.scrollWidth, 'page title cut').toBeLessThanOrEqual(title.clientWidth);

    await page.locator('[data-testid="seo-content-home"]').click();
    await expect(page).toHaveURL(/\/$/u, { timeout: LOAD_TIMEOUT });
    await page.locator('app-home-page').first().waitFor({ state: 'visible', timeout: LOAD_TIMEOUT });
  });

  for (const width of [375, 1280]) {
    test(`7.2 Home ends above the footer at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await seedLanguage(page, 'el');
      await open(page, '/', 'app-home-page ion-content');

      const content = await box(page, 'app-home-page ion-content');
      const footer = await box(page, '.app-footer-meta');

      // v0.11.0: Home's content ran 56 px past the footer's top, so its last 24 px never showed.
      expect(content.bottom).toBeLessThanOrEqual(footer.top + 1);
    });
  }

  test('7.3 Home Your data text wraps instead of being cut at 375 px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await seedLanguage(page, 'el');
    await open(page, '/', '[data-test="home-account-data"] strong');

    const texts = await page
      .locator('[data-test="home-account-data"] strong, [data-test="home-account-data"] small')
      .evaluateAll((elements) =>
        elements.map((element) => ({
          text: element.textContent?.trim() ?? '',
          cut: element.scrollWidth > element.clientWidth + 1,
        })),
      );

    expect(texts).toHaveLength(2);
    for (const text of texts) {
      expect(text.cut, `"${text.text}" is cut`).toBe(false);
    }
  });

  for (const width of [375, 1280]) {
    test(`7.14 legal page title sits beside the back button at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await seedLanguage(page, 'el');
      await open(page, '/tabs/privacy', 'app-privacy-policy-page ion-title');

      const header = await box(page, 'app-privacy-policy-page ion-header');
      const back = await box(page, 'app-privacy-policy-page app-toolbar-back-button ion-button');
      const title = await box(page, 'app-privacy-policy-page ion-title');
      const titleMiddle = title.top + title.height / 2;

      // v0.11.0: 73 px, with the title on a second row under the button.
      expect(header.height).toBeLessThanOrEqual(57);
      expect(titleMiddle).toBeGreaterThanOrEqual(back.top);
      expect(titleMiddle).toBeLessThanOrEqual(back.bottom);
    });
  }
});
