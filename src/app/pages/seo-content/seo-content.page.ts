import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { albumsOutline, flashOutline, gridOutline, homeOutline, shieldHalfOutline } from 'ionicons/icons';

import { SEO_CONTENT_PAGES, type SeoContentPageData } from './seo-content.data';

const defaultPage: SeoContentPageData = {
  eyebrow: 'Fan-made OPTC tools',
  title: 'OPTC Team Builder',
  summary:
    'Plan One Piece Treasure Cruise crews with searchable character data, automatic team-building tools, Pirate Rumble scoring, and screenshot import helpers.',
  sections: [
    {
      title: 'Built for planning',
      copy: 'Use the app to find characters, compare abilities, check captain coverage, and move from search to team planning without leaving the OPTC workspace.',
    },
  ],
  links: [
    { label: 'Browse OPTC characters', route: '/tabs/characters' },
    { label: 'Open Auto Team Builder', route: '/tabs/auto-team-builder' },
  ],
};

@Component({
  selector: 'app-seo-content-page',
  standalone: true,
  imports: [
    CommonModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
  templateUrl: './seo-content.page.html',
  styleUrl: './seo-content.page.scss',
  /*
   * 869f13c6b. The four tool pages and three guides are English by decision (869dwcbb8): their text
   * is written in `seo-content.data.ts`, not translated. With Greek selected the app sets <html lang="el">,
   * so without this the English copy was announced as Greek and a screen reader read it with Greek
   * pronunciation. Translate the page and this has to change with it.
   */
  host: { lang: 'en' },
})
export class SeoContentPage {
  private readonly route = inject(ActivatedRoute);

  /*
   * 869f13c5t. Keyed by the path this route is served at, which is also the key the static fallback
   * generator reads, so the page and its crawlable copy cannot pick different records.
   */
  public readonly page: SeoContentPageData =
    SEO_CONTENT_PAGES[this.route.snapshot.routeConfig?.path ?? ''] ?? defaultPage;
  public readonly primaryIcon = resolveIcon(this.route.snapshot.data['contentIcon']);
  public readonly homeIcon = homeOutline;

  public pictureSet(image: string): string {
    return `brand/presentation/${image}-360.webp 360w, brand/presentation/${image}-720.webp 720w`;
  }
}

function resolveIcon(value: unknown): string {
  switch (value) {
    case 'flash':
      return flashOutline;
    case 'rumble':
      return shieldHalfOutline;
    case 'catalog':
      return gridOutline;
    default:
      return albumsOutline;
  }
}
