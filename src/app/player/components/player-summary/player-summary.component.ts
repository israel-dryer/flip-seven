import {Component, computed, input} from '@angular/core';
import {IonInput, IonItem, IonLabel, IonList} from "@ionic/angular/standalone";
import {Player} from "../../../shared/types";

@Component({
  selector: 'app-player-summary',
  templateUrl: './player-summary.component.html',
  styleUrls: ['./player-summary.component.scss'],
  imports: [
    IonList,
    IonItem,
    IonInput,
    IonLabel,
  ]
})
export class PlayerSummaryComponent {

  player = input.required<Player>();

  lastPlayed = computed(() => this.formatLastPlayed(this.player()));
  gamesPlayed = computed(() => this.player().gamesPlayed.toLocaleString());
  gamesWon = computed(() => this.player().gamesWon.toLocaleString());
  gamesLost = computed(() => this.player().gamesLost.toLocaleString());
  winRate = computed(() => this.formatRate(this.player().gamesWon, this.player().gamesPlayed));
  highestRound = computed(() => this.player().highestRound.toLocaleString());
  highestGame = computed(() => this.player().highestGame.toLocaleString());
  avgRound = computed(() => this.formatAverage(this.player()));
  roundsPlayed = computed(() => this.player().roundsPlayed.toLocaleString());
  totalPoints = computed(() => this.player().totalPoints.toLocaleString());
  busts = computed(() => this.player().busts.toLocaleString());
  bustRate = computed(() => this.formatRate(this.player().busts, this.player().roundsPlayed));

  formatLastPlayed(player: Player): string {
    return player.lastPlayed === 0 ? 'Never' : new Date(player.lastPlayed).toLocaleString();
  }

  formatRate(count: number, total: number): string {
    return (total === 0 ? 0 : count / total).toLocaleString(undefined, {
      style: 'percent',
      maximumFractionDigits: 1
    });
  }

  formatAverage(player: Player): string {
    if (player.roundsPlayed === 0) return '0';
    return (player.totalPoints / player.roundsPlayed).toLocaleString(undefined, { maximumFractionDigits: 1 });
  }
}
