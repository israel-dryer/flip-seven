import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from "@angular/router";
import { liveQuery } from "dexie";
import { GameService } from "../game.service";
import { Game } from "../../shared/types";
import { getPlayedRounds, getStandings } from "../../shared/scoring";
import { StatisticsService } from "../../shared/statistics.service";
import { PlayService } from "../../play/play.service";
import { ScoreSheetComponent } from "../components/score-sheet/score-sheet.component";

const STATUS_LABELS = { in_progress: 'In progress', finished: 'Finished', abandoned: 'No winner' };

@Component({
  selector: 'app-game-detail',
  templateUrl: './game-detail.page.html',
  styleUrls: ['./game-detail.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonButtons, IonBackButton,
    IonLabel, IonIcon, IonInput, IonList, IonItem, IonItemDivider, IonText, IonFooter,
    IonSegment, IonSegmentButton, ScoreSheetComponent
  ]
})
export class GameDetailPage implements OnDestroy {

  private readonly alertController = inject(AlertController);
  private readonly router = inject(Router);
  private readonly gameService = inject(GameService);
  private readonly statisticsService = inject(StatisticsService);
  private readonly playService = inject(PlayService);

  private readonly gameId = parseInt(inject(ActivatedRoute).snapshot.queryParams['id'], 10);
  readonly tab = signal<'summary' | 'scores'>('summary');
  readonly game = signal<Game | undefined>(undefined);
  readonly standings = computed(() => {
    const game = this.game();
    return game ? getStandings(game) : [];
  });
  private readonly gameSub = liveQuery(async () => this.gameId ? this.gameService.getGame(this.gameId) : undefined)
    .subscribe(game => this.game.set(game));

  ngOnDestroy() {
    this.gameSub.unsubscribe();
  }

  async deleteGame() {
    const game = this.game();
    if (!game) return;
    const alert = await this.alertController.create({
      header: 'Delete Game?',
      message: 'Are you sure? This action cannot be undone!',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive' }
      ]
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;

    if (this.playService.activeGame()?.id === game.id) {
      this.playService.reloadActiveGame(undefined);
    }
    await this.gameService.deleteGame(game.id!);
    await this.statisticsService.updatePlayerStats(game.playerIds);
    await this.router.navigate(['/tabs/home']);
  }

  async continueGame() {
    const game = this.game();
    if (!game) return;
    await this.playService.startGame(game);
    await this.router.navigate(['/playground']);
  }

  getStatus(game: Game): string {
    return STATUS_LABELS[game.status];
  }

  getDate(game: Game): string {
    return new Date(game.createdOn).toLocaleDateString();
  }

  getRoundCount(game: Game): number {
    return getPlayedRounds(game.rounds).length;
  }

  getDuration(game: Game): string {
    const minutes = Math.floor(((game.endedOn || Date.now()) - game.startedOn) / 1000 / 60);
    const hours = Math.floor(minutes / 60);
    return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
  }

}
