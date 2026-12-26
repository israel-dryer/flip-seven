import { Component, computed, inject, model } from '@angular/core';
import { Game } from "../../../shared/types";
import { getPlayedRounds } from "../../../shared/scoring";
import { IonIcon, IonRippleEffect, IonText } from "@ionic/angular/standalone";
import { addIcons } from "ionicons";
import { calendarClear, ellipse, ellipseOutline, layers, timer } from "ionicons/icons";
import { DatePipe } from "@angular/common";
import { Router } from "@angular/router";
import { GameService } from "../../game.service";

@Component({
  selector: 'app-game-detail-card',
  templateUrl: './game-detail-card.component.html',
  styleUrls: ['./game-detail-card.component.scss'],
  imports: [
    IonIcon,
    IonText,
    DatePipe,
    IonRippleEffect
  ]
})
export class GameDetailCardComponent {

  game = model<Game>();

  roundCount = computed(() => this.formatRoundCount(this.game()));
  gameDuration = computed(() => this.formatGameDuration(this.game()));

  readonly gameService = inject(GameService);
  readonly router = inject(Router);

  constructor() {
    addIcons({ ellipse, ellipseOutline, calendarClear, layers, timer });
  }

  formatRoundCount(game?: Game) {
    const rounds = game ? getPlayedRounds(game.rounds).length : 0;
    return rounds + (rounds === 1 ? ' round' : ' rounds');
  }

  formatGameDuration(game?: Game) {
    if (!game) {
      return '0 mins';
    }
    const start = game.startedOn;
    const end = game.endedOn || Date.now();
    const minutes = Math.floor((end - start) / 1000 / 60);
    return minutes + ' mins';
  }

  async handleItemClicked() {
    const game = this.game();
    if (game) {
      await this.router.navigate(['game-detail'], { queryParams: { id: game.id } });
    }
  }

}
