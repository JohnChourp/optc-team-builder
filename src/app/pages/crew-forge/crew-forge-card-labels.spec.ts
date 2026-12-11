import '@angular/compiler';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { CrewForgePage } from './crew-forge.page';

vi.mock('@ionic/angular', () => ({
  IonIcon: class {},
  IonInput: class {},
  IonModal: class {},
  IonSearchbar: class {},
  IonSelect: class {},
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
vi.mock('@ionic/angular/ion-footer', () => ({
  IonFooter: class {},
}));
vi.mock('@ionic/angular/ion-header', () => ({
  IonHeader: class {},
}));
vi.mock('@ionic/angular/ion-menu-button', () => ({
  IonMenuButton: class {},
}));
vi.mock('@ionic/angular/ion-select-option', () => ({
  IonSelectOption: class {},
}));
vi.mock('@ionic/angular/ion-spinner', () => ({
  IonSpinner: class {},
}));
vi.mock('@ionic/angular/ion-title', () => ({
  IonTitle: class {},
}));
vi.mock('@ionic/angular/ion-toolbar', () => ({
  IonToolbar: class {},
}));

/*
 * 1amndjnugjr. The recognition and result cards printed the model's own keys, glued to the name:
 * "Sub 5sub • matched", "WeaponfriendCaptain". The words come from the translations now.
 */
describe('Crew Forge card labels', () => {
  const page = CrewForgePage.prototype;

  it.each([
    ['captain', 'Captain', 'Captain'],
    ['friendCaptain', 'Friend Captain', 'Friend Captain'],
    ['sub', 'Sub', 'Sub'],
  ] as const)('names the %s seat of a result in both languages', (role, english, greek) => {
    const key = page.resultSlotRoleLabelKey(role);

    expect(translation('en', key)).toBe(english);
    expect(translation('el', key)).toBe(greek);
  });

  it.each([
    ['matched', 'Matched', 'Ταίριαξε'],
    ['ambiguous', 'Uncertain match', 'Αβέβαιη αντιστοίχιση'],
    ['manual', 'Your pick', 'Δική σου επιλογή'],
    ['empty', 'Empty slot', 'Κενή θέση'],
    ['no_profile', 'No profile', 'Χωρίς προφίλ'],
  ] as const)('says what "%s" means in both languages', (status, english, greek) => {
    const key = page.recognitionStatusLabelKey(status);

    expect(translation('en', key)).toBe(english);
    expect(translation('el', key)).toBe(greek);
  });

  it('prints no role or status key, and no role beside a slot label that already says it', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/pages/crew-forge/crew-forge.page.html'),
      'utf8',
    );
    const printed = [...template.matchAll(/\{\{([\s\S]*?)\}\}/gu)].map((match) => match[1].trim());

    expect(printed.filter((expression) => /^[\w.]*\.(?:role|status)$/u.test(expression))).toEqual(
      [],
    );
    expect(printed).toContain('t(resultSlotRoleLabelKey(slot.role))');
    expect(printed).toContain('t(recognitionStatusLabelKey(item.slot.status))');
    expect(template).not.toContain('item.slot.role');
  });
});

function translation(language: 'en' | 'el', key: string): unknown {
  const bundle: unknown = JSON.parse(
    readFileSync(resolve(process.cwd(), `public/i18n/crew-forge/${language}.json`), 'utf8'),
  );

  return key
    .split('.')
    .reduce<unknown>(
      (value, segment) => (value as Record<string, unknown> | undefined)?.[segment],
      bundle,
    );
}
