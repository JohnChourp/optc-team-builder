import '@angular/compiler';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { ToolbarBackButtonComponent } from './toolbar-back-button.component';

vi.mock('@ionic/angular', () => ({
  IonIcon: class {},
}));
vi.mock('@ionic/angular/ion-button', () => ({
  IonButton: class {},
}));
vi.mock('@ionic/angular/ion-buttons', () => ({
  IonButtons: class {},
}));

vi.mock('@jsverse/transloco', () => ({
  TranslocoPipe: class {},
}));

describe('ToolbarBackButtonComponent', () => {
  it('renders a toolbar back button that delegates to the shared navigation helper', () => {
    const template = readFileSync(
      resolve(process.cwd(), 'src/app/shared/toolbar-back-button/toolbar-back-button.component.html'),
      'utf8',
    );

    expect(template).toContain("'common.actions.back' | transloco");
    expect(template).toContain('(click)="goBack()"');
    expect(template).toContain('[icon]="backIcon"');
  });

  /*
   * 1amndjnv1az (7.14). The toolbar slots its direct children only, which is this component's host.
   * With the slot on the inner `ion-buttons` the title fell to a second row on five pages.
   */
  it('puts its own host in the toolbar start slot', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/shared/toolbar-back-button/toolbar-back-button.component.ts'),
      'utf8',
    );

    expect(source).toMatch(/host:\s*\{\s*slot:\s*'start'\s*\}/u);
  });

  it('delegates back navigation through the shared toolbar service', () => {
    const toolbarBackNavigation = {
      goBackOrFallback: vi.fn().mockResolvedValue(undefined),
    };
    const component = new ToolbarBackButtonComponent(toolbarBackNavigation as never);

    component.goBack();

    expect(toolbarBackNavigation.goBackOrFallback).toHaveBeenCalledOnce();
  });
});
