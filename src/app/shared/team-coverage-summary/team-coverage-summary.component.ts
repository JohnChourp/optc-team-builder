import { Component, Input, computed, signal } from '@angular/core';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';

import { type CharacterDetailRecord, type CharacterListItem } from '../../core/models/optc.models';
import {
  type TeamCoverageLeaderSeat,
  type TeamCoverageSummary,
  resolveTeamCoverageSummary,
} from '../../core/services/team-coverage-summary.utils';

@Component({
  selector: 'app-team-coverage-summary',
  standalone: true,
  imports: [TranslocoDirective, TranslocoPipe],
  templateUrl: './team-coverage-summary.component.html',
  styleUrl: './team-coverage-summary.component.scss',
})
export class TeamCoverageSummaryComponent {
  private readonly captainSignal = signal<CharacterDetailRecord | null>(null);
  private readonly friendCaptainSignal = signal<CharacterDetailRecord | null>(null);
  private readonly membersSignal = signal<ReadonlyArray<CharacterListItem | null>>([]);

  @Input() public set captain(value: CharacterDetailRecord | null | undefined) {
    this.captainSignal.set(value ?? null);
  }

  @Input() public set friendCaptain(value: CharacterDetailRecord | null | undefined) {
    this.friendCaptainSignal.set(value ?? null);
  }

  @Input() public set members(value: ReadonlyArray<CharacterListItem | null | undefined>) {
    this.membersSignal.set(value.map((member) => member ?? null));
  }

  public readonly summary = computed<TeamCoverageSummary>(() =>
    resolveTeamCoverageSummary({
      captain: this.captainSignal(),
      friendCaptain: this.friendCaptainSignal(),
      members: this.membersSignal(),
    }),
  );

  public readonly hasAnyTiers = computed(() => this.summary().leaders.length > 0);

  public statusKey(covered: boolean, seat: TeamCoverageLeaderSeat): string {
    if (!covered) {
      return 'tierStatus.none';
    }
    return seat === 'both' ? 'tierStatus.both' : 'tierStatus.covered';
  }
}
