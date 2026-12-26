import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { PlayService } from "../play.service";
import { PlayerService } from "../../player/player.service";
import { DEFAULT_GAME_RULES, Player, RosterPlayer } from "../../shared/types";
import { liveQuery } from "dexie";
import { SettingsService } from "../../settings/settings.service";
import { GameService } from "../../game/game.service";
import { Router } from "@angular/router";
import { addIcons } from "ionicons";
import { informationCircle } from "ionicons/icons";

@Component({
  selector: 'app-setup',
  templateUrl: './setup.page.html',
  styleUrls: ['./setup.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,
    IonList, IonCheckbox, IonItem, IonButton, IonLabel,
    IonButtons, IonBackButton, IonNote, IonIcon, IonInput
  ]
})
export class SetupPage implements OnInit {

  readonly gameService = inject(GameService);
  readonly playService = inject(PlayService);
  readonly playerService = inject(PlayerService);
  readonly settingsService = inject(SettingsService);
  readonly router = inject(Router);
  players: Player[] = [];

  selectedRosterIds: number[] = [];
  targetScore: number | null = DEFAULT_GAME_RULES.targetScore;

  constructor() {
    addIcons({ informationCircle });
  }

  async ngOnInit() {
    const settings = await this.settingsService.getSettings();
    if (settings) {
      this.targetScore = settings.defaultRules.targetScore;
    }

    liveQuery(() => this.playerService.getActivePlayers())
      .subscribe(players => this.players = players.sort((a, b) => a.lastPlayed > b.lastPlayed ? -1 : 1));
  }

  handleSelectedPlayer(id: number) {
    if (this.selectedRosterIds.includes(id)) {
      this.selectedRosterIds = this.selectedRosterIds.filter(x => x !== id);
    } else {
      this.selectedRosterIds.push(id);
    }
  }

  get canStart(): boolean {
    return this.selectedRosterIds.length >= 2 && !!this.targetScore && this.targetScore > 0;
  }

  async startGame() {
    const roster: RosterPlayer[] = this.selectedRosterIds.map(id => ({
      id,
      name: this.players.find(p => p.id === id)!.name
    }));
    const game = await this.gameService.createGame(roster, { targetScore: Math.floor(this.targetScore!) });
    await this.playService.startGame(game);
    await this.router.navigate(['playground'], { replaceUrl: true });
  }
}
