import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular/standalone';
import { Router, RouterLink } from "@angular/router";
import { addIcons } from "ionicons";
import { chevronBack, chevronForward, flag, statsChart } from "ionicons/icons";
import { PlayService } from '../play.service';
import { WinnerDialogComponent } from "../winner-dialog/winner-dialog.component";
import { SoundService } from "../../shared/sound.service";
import { GameService } from "../../game/game.service";
import { Game, RosterPlayer } from "../../shared/types";
import { getTotal, parseScore } from "../../shared/scoring";

@Component({
  selector: 'app-playground',
  templateUrl: './playground.page.html',
  styleUrls: ['./playground.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonButtons,
    IonIcon, IonFooter, RouterLink, WinnerDialogComponent
  ]
})
export class PlaygroundPage implements OnDestroy {

  readonly playService = inject(PlayService);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly soundService = inject(SoundService);
  private readonly gameService = inject(GameService);
  private readonly router = inject(Router);

  readonly finishedGame = signal<Game | undefined>(undefined);
  readonly elapsed = signal('');
  private readonly timer = setInterval(() => this.updateElapsed(), 1000);

  readonly players = computed(() => {
    const game = this.playService.activeGame();
    const round = this.playService.round();
    if (!game || !round) return [];
    return game.roster.map(player => {
      const total = getTotal(game, player.id);
      return {
        ...player,
        total,
        score: round.scores[player.id] ?? null,
        progress: Math.min(100, total / game.rules.targetScore * 100)
      };
    });
  });

  constructor() {
    addIcons({ chevronBack, chevronForward, flag, statsChart });
    this.updateElapsed();
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  async onScoreInput(playerId: number, input: HTMLInputElement) {
    const score = parseScore(input.value);
    input.value = score === null ? '' : `${score}`;
    await this.playService.setScore(playerId, score);
  }

  async toggleBust(playerId: number, score: number | null) {
    await this.playService.setScore(playerId, score === 0 ? null : 0);
  }

  focusNext(input: HTMLInputElement) {
    const inputs = Array.from(document.querySelectorAll<HTMLInputElement>('app-playground .score-input'));
    const next = inputs[inputs.indexOf(input) + 1];
    if (next) next.focus();
    else input.blur();
  }

  async finishRound() {
    const gameId = this.playService.activeGame()?.id;
    const result = await this.playService.finishRound();
    if (result.type === 'won') {
      await this.announceWinner(gameId!);
      return;
    }
    this.soundService.playNextRound();
    if (result.type === 'tie') {
      const toast = await this.toastController.create({
        message: `Tied at ${result.score}. Play another round!`,
        duration: 4000,
        position: 'top',
        color: 'tertiary'
      });
      await toast.present();
    }
  }

  async showEndGameAlert() {
    const game = this.playService.activeGame();
    if (!game) return;

    const alert = await this.alertController.create({
      header: 'End Game',
      message: 'Select a winner, or end the game without one. A game without a winner does not count in the statistics.',
      inputs: [
        { label: 'No winner', type: 'radio', value: null, checked: true },
        ...game.roster.map(player => ({
          label: `${player.name} (${getTotal(game, player.id)})`,
          type: 'radio' as const,
          value: player.id,
        }))
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'End Game', role: 'submit' }
      ]
    });
    await alert.present();
    const { data, role } = await alert.onDidDismiss();
    if (role !== 'submit') return;

    const winner: RosterPlayer | undefined = game.roster.find(p => p.id === data.values);
    await this.playService.endGame(winner);
    if (winner) {
      await this.announceWinner(game.id!);
    } else {
      await this.goHome();
    }
  }

  async reopenGame() {
    const game = this.finishedGame();
    this.finishedGame.set(undefined);
    if (game) await this.playService.startGame(game);
  }

  async goHome() {
    this.finishedGame.set(undefined);
    await this.router.navigate(['/'], { replaceUrl: true });
  }

  private async announceWinner(gameId: number) {
    this.finishedGame.set(await this.gameService.getGame(gameId));
    await this.soundService.playWinner();
  }

  private updateElapsed() {
    const game = this.playService.activeGame();
    if (!game) return;
    const seconds = Math.floor((Date.now() - game.startedOn) / 1000);
    const pad = (value: number) => `${value}`.padStart(2, '0');
    const hours = Math.floor(seconds / 3600);
    const time = `${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
    this.elapsed.set(hours > 0 ? `${hours}:${time}` : time);
  }

}
