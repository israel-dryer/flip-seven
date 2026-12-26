import { Component, computed, input } from '@angular/core';
import { Game } from "../../../shared/types";
import { getPlayedRounds, getTotal } from "../../../shared/scoring";

/** Table with the score of every player in every round. */
@Component({
  selector: 'app-score-sheet',
  templateUrl: './score-sheet.component.html',
  styleUrls: ['./score-sheet.component.scss']
})
export class ScoreSheetComponent {

  readonly game = input.required<Game>();
  readonly rounds = computed(() => getPlayedRounds(this.game().rounds));
  readonly totals = computed(() => this.game().roster.map(p => ({ id: p.id, total: getTotal(this.game(), p.id) })));

}
