import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('HomePage', () => {
  /*
   * 1amndjnv1az (7.2). `:host { display: contents }` removed the page box Ionic sizes for every routed
   * page, so Home's content ran past the window: the last 24 px of the workflow card and 3-5 tab stops
   * stayed under the footer.
   */
  it('keeps the page box Ionic gives every routed page', () => {
    const styles = readFileSync(resolve(process.cwd(), 'src/app/pages/home/home.page.scss'), 'utf8');

    expect(styles).not.toMatch(/:host\s*\{[^}]*display:\s*contents/u);
  });

  /*
   * 1amndjnv1az (7.3). "Your data" holds a title and a sentence. Cut to one line with an ellipsis,
   * the sentence (and in Greek at 375 px the title) could not be read in full anywhere on the page.
   */
  it('lets the Your data title and sentence wrap instead of cutting them', () => {
    const styles = readFileSync(
      resolve(process.cwd(), 'src/app/pages/home/home-account-panel.component.scss'),
      'utf8',
    );
    const textRules = [...styles.matchAll(/([^{}]*\.home-account__body (?:strong|small)[^{}]*)\{([^}]*)\}/gu)];

    expect(textRules.length).toBeGreaterThan(0);
    for (const [, , body] of textRules) {
      expect(body).not.toMatch(/white-space:\s*nowrap|text-overflow:\s*ellipsis/u);
    }
  });

  it('renders menu access, translated sections, and primary CTA routes', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/home/home.page.html'),
      'utf8',
    );

    expect(template).toContain(
      '<ion-menu-button menu="tabs-navigation-menu" autoHide="false"></ion-menu-button>',
    );
    expect(template).toContain("read: 'home'");
    expect(template).toContain("t('hero.title')");
    expect(template).toContain("t('features.title')");
    expect(template).toContain("t('workflow.title')");
    expect(template).toContain('class="home-account glass-card"');
    // 1amndjnq718. The account panel only points at Settings: there is no sign-in any more.
    expect(template).toContain('data-test="home-account-data"');
    expect(template).toContain("t('account.title')");
    expect(template).not.toContain('signInWithGoogle');
    expect(template).toContain('[routerLink]="[action.route]"');
    expect(template).toContain('[routerLink]="[feature.route]"');
    expect(template).not.toContain('accountRoute');
  });

  it('defines homepage actions, account access, and feature links for the main app pages', () => {
    const component = readFileSync(
      resolve(process.cwd(), 'src/app/pages/home/home.page.ts'),
      'utf8',
    );

    expect(component).toContain("route: '/tabs/characters'");
    expect(component).toContain("route: '/tabs/rumble-characters'");
    expect(component).toContain("route: '/tabs/auto-team-builder'");
    expect(component).toContain("route: '/tabs/captain-coverage'");
    expect(component).toContain("route: '/tabs/auto-team-builder-rumble'");
    expect(component).toContain("route: '/tabs/saved-rumble-teams'");
    expect(component).toContain("route: '/tabs/crew-forge'");
    expect(component).toContain("route: '/tabs/saved-teams'");
    expect(component).toContain("route: '/tabs/character-boxes'");
    expect(component).toContain("route: '/tabs/saved-enemies'");
    expect(component).not.toContain('accountRoute');
    expect(component).not.toContain('googleAccount');
    expect(component).not.toContain("route: '/tabs/drive-sync'");
    expect(component).not.toContain('features.driveSync.title');
    expect(component).toContain("route: '/tabs/settings'");
    expect(component).not.toContain("route: '/tabs/team-builder'");
  });

  it('keeps homepage hero images visible to audits with descriptive alt text', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/home/home.page.html'),
      'utf8',
    );
    const component = readFileSync(
      resolve(process.cwd(), 'src/app/pages/home/home.page.ts'),
      'utf8',
    );

    expect(template).not.toContain('class="home-hero__visual" aria-hidden="true"');
    expect(template).not.toContain('alt=""');
    expect(template).toContain('alt="OPTC Team Builder logo"');
    expect(template).toContain('[alt]="characterImage.alt"');
    expect(component).toContain('Portgas D. Ace - The Man Who Came for an Emperor of the Sea');
    expect(component).toContain('Dr. Vegapunk - Intense Worldwide Broadcast');
    expect(component).toContain('Burgess & Shiryu - Leading Might and Invisibility');
  });
});
