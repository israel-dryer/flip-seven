import { computed, inject, Injectable, signal } from '@angular/core';
import { GameService } from "../game/game.service";
import { StatisticsService } from "../shared/statistics.service";
import { Game, RosterPlayer } from "../shared/types";
import { getPlayedRounds, getResult, isRoundComplete, isRoundEmpty, RoundResult } from "../shared/scoring";

@Injectable({
  providedIn: 'root'
})
export class PlayService {

  private readonly gameService = inject(GameService);
  private readonly statisticsService = inject(StatisticsService);

  readonly activeGame = signal<Game | undefined>(undefined);
  /** The round on screen, which can be an earlier one that is being corrected. */
  readonly roundIndex = signal(0);

  readonly round = computed(() => this.activeGame()?.rounds[this.roundIndex()]);
  readonly isLastRound = computed(() => this.roundIndex() === (this.activeGame()?.rounds.length ?? 1) - 1);
  readonly canFinishRound = computed(() => {
    const game = this.activeGame();
    const round = this.round();
    return !!game && !!round && isRoundComplete(round, game.playerIds);
  });

  constructor() {
    // Restore active game if screen is refreshed
    this.gameService.getActiveGame().then(game => {
      if (game?.status === 'in_progress' && !this.activeGame()) this.openGame(game);
    });
  }

  /** Continue a game, or reopen one that has ended. */
  async startGame(game: Game) {
    const wasEnded = game.status !== 'in_progress';
    const rounds = game.rounds.length > 0 ? game.rounds : [{ scores: {} }];
    this.openGame({ ...game, rounds });
    if (wasEnded) {
      await this.update({ status: 'in_progress', endedOn: undefined, winnerPlayerId: null });
      await this.statisticsService.updatePlayerStats(game.playerIds);
    }
  }

  /** Replace the active game after a sync, which may have changed its id or progress. */
  reloadActiveGame(game: Game | undefined) {
    if (game?.status === 'in_progress') {
      this.openGame(game);
    } else {
      this.closeGame();
    }
  }

  goToRound(index: number) {
    const count = this.activeGame()?.rounds.length ?? 0;
    if (index >= 0 && index < count) this.roundIndex.set(index);
  }

  async setScore(playerId: number, points: number | null) {
    const game = this.activeGame();
    if (!game) return;
    const rounds = game.rounds.map((round, i) => {
      if (i !== this.roundIndex()) return round;
      const scores = { ...round.scores };
      if (points === null) delete scores[playerId];
      else scores[playerId] = points;
      return { ...round, scores };
    });
    await this.update({ rounds });
  }

  /** Go to the next round, or end the game if someone has won. */
  async finishRound(): Promise<RoundResult> {
    const game = this.activeGame();
    if (!game || !this.canFinishRound()) return { type: 'continue' };

    // After correcting an earlier round, go back to the round that is being played
    const laterRounds = game.rounds.slice(this.roundIndex() + 1);
    if (!laterRounds.every(isRoundEmpty)) {
      this.roundIndex.set(game.rounds.length - 1);
      return { type: 'continue' };
    }

    const result = getResult(game);
    if (result.type === 'won') {
      await this.endGame(result.winner);
      return result;
    }
    if (laterRounds.length === 0) {
      await this.update({ rounds: [...game.rounds, { scores: {} }] });
    }
    this.roundIndex.set(this.activeGame()!.rounds.length - 1);
    return result;
  }

  /** End the game. Without a winner it is abandoned and doesn't count in the statistics. */
  async endGame(winner?: RosterPlayer) {
    const game = this.activeGame();
    if (!game) return;
    await this.update({
      status: winner ? 'finished' : 'abandoned',
      endedOn: Date.now(),
      winnerPlayerId: winner?.id ?? null,
      rounds: getPlayedRounds(game.rounds)
    });
    await this.statisticsService.updatePlayerStats(game.playerIds);
    this.closeGame();
  }

  private openGame(game: Game) {
    this.gameService.setActiveGame(game);
    this.activeGame.set(game);
    this.roundIndex.set(Math.max(0, game.rounds.length - 1));
  }

  private closeGame() {
    this.gameService.setActiveGame(undefined);
    this.activeGame.set(undefined);
    this.roundIndex.set(0);
  }

  private async update(changes: Partial<Game>) {
    const game: Game = { ...this.activeGame()!, ...changes, updatedOn: Date.now() };
    this.activeGame.set(game);
    await this.gameService.saveGame(game);
  }

}
