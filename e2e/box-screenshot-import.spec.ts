import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { seedBrowserState, waitForAppAttached } from './regression-fixtures';

/**
 * 1amndjnudtr. The screenshot import was refused by the page's own security policy for months, and
 * no check noticed, because none ran it. This one runs it whole: a drawn Character Box screen goes
 * in, named characters come out, and nothing is asked of another site.
 *
 * The screen is drawn from the app's own thumbnails, so it proves the path, not how well real
 * screenshots match. `docs/box-screenshot-import.md` holds the numbers on real ones.
 */
const THUMBNAILS = path.resolve('public/assets/offline-packs/thumbnails-glo');
const CHARACTER_IDS = [1990, 1894, 881, 2608, 1533, 737, 2640, 1903, 2421, 1801];

test('imports the characters of a Character Box screenshot by their portraits', async ({ page, baseURL }) => {
  test.setTimeout(180_000);
  await seedBrowserState(page, []);

  const origin = new URL(baseURL ?? '').origin;
  const scriptsFromElsewhere: string[] = [];

  page.on('request', (request) => {
    if (request.resourceType() === 'script' && !request.url().startsWith(origin) && !request.url().startsWith('blob:')) {
      scriptsFromElsewhere.push(request.url());
    }
  });

  await page.goto('/tabs/settings');
  await waitForAppAttached(page);

  const portraits = await Promise.all(
    CHARACTER_IDS.map(async (id) => {
      const name = String(id).padStart(4, '0');
      const file = path.join(THUMBNAILS, name[0]!, `${name[1]}00`, `${name}.png`);

      return `data:image/png;base64,${(await readFile(file)).toString('base64')}`;
    }),
  );
  const screenshot = await page.evaluate(async (sources) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;

    canvas.width = 1080;
    canvas.height = 2160;
    context.fillStyle = '#2a1c0c';
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (const [index, source] of sources.entries()) {
      const image = new Image();

      image.src = source;
      await image.decode();
      context.drawImage(image, 42 + (index % 5) * 189, 700 + Math.floor(index / 5) * 189, 186, 186);
    }

    return canvas.toDataURL('image/png').split(',')[1]!;
  }, portraits);

  await page
    .locator('app-settings-page input[type="file"][accept="image/*"]')
    .setInputFiles({ name: 'box.png', mimeType: 'image/png', buffer: Buffer.from(screenshot, 'base64') });

  const review = page.locator('.portrait-review li');

  await expect(review).toHaveCount(CHARACTER_IDS.length, { timeout: 150_000 });

  const names = await review.locator('label:has(input:checked) span').allTextContents();
  const selected = names.map((name) => Number(/\(#(\d+)\)$/.exec(name.trim())?.[1]));

  expect(selected).toEqual(CHARACTER_IDS);
  expect(scriptsFromElsewhere).toEqual([]);
});
