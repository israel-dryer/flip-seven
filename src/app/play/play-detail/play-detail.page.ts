import { Component, inject } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { PlayService } from "../play.service";
import { ScoreSheetComponent } from "../../game/components/score-sheet/score-sheet.component";

@Component({
  selector: 'app-play-detail',
  templateUrl: './play-detail.page.html',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, ScoreSheetComponent]
})
export class PlayDetailPage {

  readonly playService = inject(PlayService);

}
