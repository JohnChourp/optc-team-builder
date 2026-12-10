import { expect, test, type Page } from '@playwright/test';

const ROUTES = [
  { path: '/', titleFragment: 'OPTC Team Builder' },
  { path: '/tabs/characters', titleFragment: 'OPTC Characters' },
  { path: '/tabs/auto-team-builder', titleFragment: 'Auto Team Builder' },
  { path: '/tabs/manual-team-builder', titleFragment: 'Manual Team Builder' },
  { path: '/tabs/captain-coverage', titleFragment: 'Captain Coverage' },
  { path: '/tabs/auto-team-builder-rumble', titleFragment: 'Rumble' },
  { path: '/tabs/rumble-characters', titleFragment: 'Rumble' },
  { path: '/tabs/crew-forge', titleFragment: 'Crew Forge' },
  { path: '/tabs/saved-teams', titleFragment: 'OPTC' },
  { path: '/tabs/saved-enemies', titleFragment: 'OPTC' },
  { path: '/tabs/settings', titleFragment: 'OPTC' },
  { path: '/tabs/faq', titleFragment: 'FAQ' },
  // 1amndjnv1az (G6.15b). The Account page was removed on 2026-11-18; its old link opens Settings.
  { path: '/tabs/account', titleFragment: 'OPTC', landsOn: '/tabs/settings' },
  { path: '/tabs/privacy', titleFragment: 'Privacy' },
  { path: '/tabs/cookies', titleFragment: 'Cookie' },
  { path: '/tabs/terms', titleFragment: 'Terms' },
] as const;

const NETWORK_IDLE_TIMEOUT = 45_000;

/**
 * Local twin of `regression-fixtures.ts`'s helper, kept separate because it uses
 * Playwright's default attach timeout rather than the fixture's 45s. Named for
 * what it proves: the shell is attached, not that the app is idle.
 */
async function waitForAppAttached(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page.locator('ion-app').first().waitFor({ state: 'attached' });
}

function getPageContent(page: Page) {
  // Exclude the side menu's ion-content, which shares the document tree with the routed page.
  return page.locator('ion-content:not(.tabs-menu__content)').first();
}

test.describe('cross-browser smoke', () => {
  test.describe.configure({ mode: 'parallel' });

  for (const route of ROUTES) {
    test(`route ${route.path} renders without console errors`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        const text = msg.text();
        if (isIgnorableConsoleError(text)) return;
        consoleErrors.push(text);
      });
      page.on('pageerror', (err) => {
        if (isIgnorableConsoleError(err.message)) return;
        pageErrors.push(err.message);
      });

      const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' });
      expect(response, `no response for ${route.path}`).not.toBeNull();
      expect(response?.ok(), `non-OK status for ${route.path}: ${response?.status()}`).toBeTruthy();

      await waitForAppAttached(page);

      await expect(page).toHaveTitle(new RegExp(route.titleFragment, 'i'), {
        timeout: NETWORK_IDLE_TIMEOUT,
      });

      if ('landsOn' in route) {
        await expect(page).toHaveURL(new RegExp(`${route.landsOn}/?$`), {
          timeout: NETWORK_IDLE_TIMEOUT,
        });
      }

      const pageContent = getPageContent(page);
      await expect(pageContent).toBeVisible({ timeout: NETWORK_IDLE_TIMEOUT });

      expect(pageErrors, `uncaught errors on ${route.path}`).toEqual([]);
      expect(consoleErrors, `console errors on ${route.path}`).toEqual([]);
    });
  }

  test('home page can navigate to characters via top action', async ({ page }) => {
    await page.goto('/');
    await waitForAppAttached(page);

    const charactersLink = page.locator('a[href*="/tabs/characters"]').first();
    await charactersLink.waitFor({ state: 'visible', timeout: NETWORK_IDLE_TIMEOUT });
    await charactersLink.click();

    await expect(page).toHaveURL(/\/tabs\/characters/, { timeout: NETWORK_IDLE_TIMEOUT });
    await expect(getPageContent(page)).toBeVisible({ timeout: NETWORK_IDLE_TIMEOUT });
  });

  test('side menu opens and lists navigation items', async ({ page }) => {
    await page.goto('/tabs/characters');
    await waitForAppAttached(page);

    const menuButton = page.locator('ion-menu-button').first();
    await menuButton.waitFor({ state: 'visible', timeout: NETWORK_IDLE_TIMEOUT });
    await menuButton.click();

    const menu = page.locator('ion-menu[menu-id="tabs-navigation-menu"]');
    await expect(menu).toBeVisible({ timeout: NETWORK_IDLE_TIMEOUT });

    const navItems = menu.locator('ion-item.menu-item');
    await expect(navItems.first()).toBeVisible();
    const count = await navItems.count();
    expect(count, 'expected at least 3 nav items in side menu').toBeGreaterThanOrEqual(3);
  });

  test('public guide routes render release-critical help paths @post-merge-smoke', async ({ page }) => {
    const guideRoutes = [
      {
        path: '/guides/how-to-build-an-optc-team',
        heading: 'How to Build an OPTC Team',
      },
      {
        path: '/guides/guided-build-compare-team-sharing',
        heading: 'Guided Build, Compare Mode, and Team Sharing',
      },
    ];

    for (const route of guideRoutes) {
      await page.goto(route.path, { waitUntil: 'domcontentloaded' });
      await waitForAppAttached(page);

      await expect(page.getByRole('heading', { name: route.heading })).toBeVisible({
        timeout: NETWORK_IDLE_TIMEOUT,
      });
      await expect(getPageContent(page)).toBeVisible({ timeout: NETWORK_IDLE_TIMEOUT });
    }
  });

  /*
   * The Captain Coverage filter pass runs in a Web Worker, and the unit suite
   * cannot see that: it builds the page class in an environment with no
   * `Worker` at all, so every one of those tests exercises the in-thread
   * fallback. This is the only place the real worker executes.
   *
   * Be careful what that buys, though. The fallback runs the SAME function the
   * worker runs, deliberately, so these assertions pass IDENTICALLY whether the
   * worker ran or the page quietly answered in-thread. This test cannot tell
   * the difference and never could - the comment here used to claim it was "the
   * only place that can catch the worker failing to build", which is not true.
   *
   * What catches that is `npm run test:worker-bundling`, which asserts the
   * bundler still emits a chunk per call site. Measured: hoist one worker URL
   * to a const and `ng build` succeeds with no error and no warning while
   * emitting one chunk fewer.
   *
   * It asserts a NON-ZERO count rather than merely that the page rendered: a
   * pass whose replies never arrive leaves the heading reading "0 matching
   * characters", which looks like a rendered page.
   */
  /*
   * 869f12x57. A route can be in the sitemap and still tell crawlers to ignore
   * it, because indexability is decided at RUNTIME from each route's
   * `data.seo`: without it `AppComponent` falls back to `defaultSeo`, writes
   * `noindex,follow`, and rewrites the canonical to the home page.
   *
   * That is what `/faq` did in production for a release - static
   * `index,follow`, hydrated `noindex,follow` with the home page as its
   * canonical. `npm run routes:sitemap-coverage` now catches the source-level
   * cause; this catches the behaviour, which is what a crawler actually sees.
   *
   * The private route is not decoration. It proves the mechanism still works:
   * a test that only asserted "everything is indexable" would pass just as well
   * if the noindex path had been deleted outright.
   */
  test('published routes are indexable at runtime, private ones are not @post-merge-smoke', async ({
    page,
  }) => {
    const readHead = () =>
      page.evaluate(() => ({
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? 'ABSENT',
        canonical:
          document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? 'ABSENT',
      }));

    for (const { path, canonical } of [
      { path: '/tabs/faq', canonical: 'https://optcteambuilder.com/faq/' },
      { path: '/tabs/privacy', canonical: 'https://optcteambuilder.com/privacy/' },
    ]) {
      await page.goto(path);
      await waitForAppAttached(page);
      await expect.poll(async () => (await readHead()).robots).toBe('index,follow');
      expect((await readHead()).canonical, `${path} owns its canonical`).toBe(canonical);
    }

    await page.goto('/tabs/settings');
    await waitForAppAttached(page);
    await expect.poll(async () => (await readHead()).robots).toBe('noindex,follow');
  });

  test('captain coverage fills its results from the filter worker @post-merge-smoke', async ({
    page,
  }) => {
    await page.goto('/tabs/captain-coverage', { waitUntil: 'domcontentloaded' });
    await waitForAppAttached(page);

    const heading = page.locator('.results-toolbar__heading h2');

    await expect(heading).toBeVisible({ timeout: NETWORK_IDLE_TIMEOUT });
    await expect(heading).toHaveText(/[1-9][0-9]* matching characters/, {
      timeout: NETWORK_IDLE_TIMEOUT,
    });
    // And the cards the count promises are actually painted.
    await expect(page.locator('.captain-result').first()).toBeVisible({
      timeout: NETWORK_IDLE_TIMEOUT,
    });
  });
});

function isIgnorableConsoleError(text: string): boolean {
  // Known noisy errors that are not regressions:
  // - Google client / analytics scripts in environments without keys configured.
  // - Service worker pre-cache misses on freshly built dev server.
  // - HMR / dev-only warnings.
  const ignorable = [
    /Failed to load resource:.*app-config\.js/i,
    /accounts\.google\.com/i,
    /Google Identity Services/i,
    /google\.accounts/i,
    /ResizeObserver loop/i,
    /Manifest:.*manifest\.webmanifest/i,
    /favicon/i,
    /\[ng\] Application bundle generation/i,
    /\[webpack-dev-server\]/i,
  ];
  return ignorable.some((re) => re.test(text));
}
