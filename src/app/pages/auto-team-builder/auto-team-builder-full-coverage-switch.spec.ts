import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/*
 * 1amndjnw5nm. The page spec drives the switch through its handler, so this reads the template to
 * prove the switch on the screen is bound to that handler and to the combined coverage signal.
 */
const template = readFileSync(
  resolve(process.cwd(), 'src/app/pages/auto-team-builder/auto-team-builder.page.html'),
  'utf8',
);

describe('full Captain ability coverage switch template', () => {
  it('binds the switch to the combined signal and its handler, once', () => {
    const toggles = template.match(
      /<ion-toggle\s[^>]*data-testid="full-captain-ability-coverage-toggle"[^>]*>/gu,
    );

    expect(toggles).toHaveLength(1);
    const toggle = toggles?.[0] ?? '';
    expect(toggle).toContain('[checked]="fullCaptainAbilityCoverage()"');
    expect(toggle).toContain('(ionChange)="onFullCaptainAbilityCoverageToggle($event)"');
    expect(toggle).toContain('[disabled]="controlsDisabled()"');
    expect(toggle).toContain('[attr.aria-label]="fullCaptainAbilityCoverageToggleLabel()"');
  });
});
