import { Component, computed, input, output } from '@angular/core';
import { IonButton, IonIcon, IonModal } from '@ionic/angular/standalone';
import { addIcons } from "ionicons";
import { trophy } from "ionicons/icons";
import { Game } from "../../shared/types";
import { getStandings } from "../../shared/scoring";

/** Announces the winner while it has a game. */
@Component({
  selector: 'app-winner-dialog',
  templateUrl: './winner-dialog.component.html',
  styleUrls: ['./winner-dialog.component.scss'],
  imports: [IonModal, IonButton, IonIcon]
})
export class WinnerDialogComponent {

  readonly game = input<Game>();
  readonly done = output();
  readonly editScores = output();

  readonly standings = computed(() => {
    const game = this.game();
    return game ? getStandings(game) : [];
  });
  readonly winnerName = computed(() => {
    const game = this.game();
    return game?.roster.find(p => p.id === game.winnerPlayerId)?.name;
  });

  constructor() {
    addIcons({ trophy });
  }

  // The parent may leave the page, which would keep a dialog that is still open on the screen
  onDismissed(role?: string) {
    if (role === 'edit') this.editScores.emit();
    else this.done.emit();
  }

}
