import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { ActivatedRoute, type Route, type Routes } from '@angular/router';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { routes } from '../../app.routes';
import { SEO_CONTENT_PAGES } from './seo-content.data';
import { SeoContentPage } from './seo-content.page';

vi.mock('@ionic/angular', () => ({
  IonIcon: class {},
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
vi.mock('@ionic/angular/ion-header', () => ({
  IonHeader: class {},
}));
vi.mock('@ionic/angular/ion-title', () => ({
  IonTitle: class {},
}));
vi.mock('@ionic/angular/ion-toolbar', () => ({
  IonToolbar: class {},
}));

const source = readFileSync(resolve(process.cwd(), 'src/app/pages/seo-content/seo-content.page.ts'), 'utf8');
const template = readFileSync(resolve(process.cwd(), 'src/app/pages/seo-content/seo-content.page.html'), 'utf8');
const styles = readFileSync(resolve(process.cwd(), 'src/app/pages/seo-content/seo-content.page.scss'), 'utf8');

/*
 * 869f13c6b. The tool and guide pages are English by decision (869dwcbb8), while the app sets
 * <html lang="el"> when a reader picks Greek - so this page's English copy was declared Greek. It
 * declares its own language now; these pin that, and the fact that makes the declaration true.
 */
describe('SeoContentPage language', () => {
  it('declares its content English whatever language the app is in', () => {
    expect(source).toMatch(/host:\s*\{\s*lang:\s*'en'\s*\}/u);
  });

  it('is still untranslated, which is what makes lang="en" true', () => {
    // Translating this page means removing the host declaration above, or it lies the other way.
    expect(template).not.toMatch(/transloco|\bt\(/u);
  });
});

/*
 * 1amndjnv1az (7.1). These pages load outside `TabsPage`, the only place with an `ion-menu`, so the
 * menu button they drew did nothing on direct entry and opened an invisible menu from inside the app.
 */
describe('SeoContentPage toolbar', () => {
  it('draws no menu button, since there is no menu on these pages', () => {
    expect(template).not.toContain('ion-menu-button');
  });

  it('offers a Home control that leads to the app', () => {
    const home = template.match(/<ion-button[^>]*data-testid="seo-content-home"[\s\S]*?<\/ion-button>/u)?.[0] ?? '';

    expect(home).toContain(`[routerLink]="['/']"`);
    expect(home).toMatch(/<ion-icon[^>]*\[icon\]="homeIcon"[^>]*aria-hidden="true"/u);
    expect(home).toMatch(/<span class="seo-content-home__label">Home<\/span>\s*<\/ion-button>/u);
  });

  it('keeps the page title whole on a phone: below 576 px the Home word is for screen readers only', () => {
    const phone = styles.match(/@media \(max-width: 575\.98px\) \{([\s\S]*?)\n\}/u)?.[1] ?? '';

    expect(phone).toContain('.seo-content-home__label');
    expect(phone).toContain('clip-path: inset(50%)');
    expect(phone).not.toMatch(/display:\s*none|visibility:\s*hidden/u);
  });
});

function createPage(routeConfig: Route | null): SeoContentPage {
  const injector = Injector.create({
    providers: [
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { routeConfig, data: routeConfig?.data ?? {} } },
      },
    ],
  });

  return runInInjectionContext(injector, () => new SeoContentPage());
}

function seoContentRoutes(table: Routes): Route[] {
  return table.flatMap((route) => [
    ...(route.path !== undefined && route.path in SEO_CONTENT_PAGES ? [route] : []),
    ...seoContentRoutes(route.children ?? []),
  ]);
}

/*
 * 869f13c5t. The page and the static fallback read the same record, keyed by the path the route is
 * served at. These build the page against the real route table, so a route and a record that stop
 * agreeing fail here rather than rendering the fallback text on a public page.
 */
describe('SeoContentPage content', () => {
  const served = seoContentRoutes(routes);

  it('is served at every path that has a record, once each', () => {
    expect(served.map((route) => route.path).sort()).toEqual(Object.keys(SEO_CONTENT_PAGES).sort());
  });

  it.each(Object.keys(SEO_CONTENT_PAGES))('renders the record for %s', (path) => {
    const route = served.find((candidate) => candidate.path === path) ?? null;

    expect(createPage(route).page).toBe(SEO_CONTENT_PAGES[path]);
  });

  it('gives the seven pages seven different records', () => {
    const pages = served.map((route) => createPage(route).page);

    expect(new Set(pages).size).toBe(served.length);
  });

  it('falls back to a generic page, never an empty one, for a path it has no record for', () => {
    const page = createPage({ path: 'tools/not-a-page' }).page;

    expect(Object.values(SEO_CONTENT_PAGES)).not.toContain(page);
    expect(page.title).toBe('OPTC Team Builder');
    expect(page.links.length).toBeGreaterThan(0);
    expect(createPage(null).page).toEqual(page);
  });
});

/*
 * 1amndjnxpvt. `/tools/optc-team-builder` is the page that presents the app: it shows the app's own
 * screens. A picture is only a name in the data file, so a renamed or missing file would leave an
 * empty frame on a public page with nothing else failing.
 */
describe('SeoContentPage pictures', () => {
  const folder = resolve(process.cwd(), 'public/brand/presentation');
  const pictures = Object.values(SEO_CONTENT_PAGES).flatMap((page) => [
    ...(page.heroPicture ? [page.heroPicture] : []),
    ...(page.shots ?? []),
  ]);

  it('belong to the page that presents the app, and to no other', () => {
    const pictured = Object.entries(SEO_CONTENT_PAGES)
      .filter(([, page]) => page.heroPicture || page.shots?.length)
      .map(([path]) => path);

    expect(pictured).toEqual(['tools/optc-team-builder']);
  });

  it('are exactly the files in the folder, in both sizes', () => {
    const expected = pictures.flatMap(({ image }) => [`${image}-360.webp`, `${image}-720.webp`]);

    expect(pictures.length).toBeGreaterThan(0);
    expect(readdirSync(folder).sort()).toEqual(expected.sort());
  });

  it('each say what they show, to someone who cannot see them', () => {
    for (const { image, alt } of pictures) {
      expect(alt.length, image).toBeGreaterThan(30);
    }

    expect(template.match(/<img\b/gu)).toHaveLength(template.match(/\[alt\]="/gu)?.length ?? 0);
  });

  it('are offered in the size the screen needs', () => {
    expect(createPage(null).pictureSet('characters')).toBe(
      'brand/presentation/characters-360.webp 360w, brand/presentation/characters-720.webp 720w',
    );
  });
});
