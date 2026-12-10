import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { IonIcon } from '@ionic/angular';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { chevronBackOutline } from 'ionicons/icons';

import { ToolbarBackNavigationService } from '../../core/services/toolbar-back-navigation.service';

@Component({
  selector: 'app-toolbar-back-button',
  standalone: true,
  imports: [IonButton, IonButtons, IonIcon, TranslocoPipe],
  templateUrl: './toolbar-back-button.component.html',
  styleUrl: './toolbar-back-button.component.scss',
  /*
   * 1amndjnv1az (7.14). `ion-toolbar` slots only its direct children, and this host is the child, not
   * the `ion-buttons` inside it. Unslotted, the host took the content row and pushed the title to a
   * second one: the legal pages' header was 73 px instead of 56, with the title under the button.
   */
  host: { slot: 'start' },
})
export class ToolbarBackButtonComponent {
  public readonly backIcon = chevronBackOutline;

  public constructor(private readonly toolbarBackNavigation: ToolbarBackNavigationService) {}

  public goBack(): void {
    void this.toolbarBackNavigation.goBackOrFallback();
  }
}
