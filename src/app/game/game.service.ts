import { Injectable } from '@angular/core';
import { Game, GameRules, RosterPlayer } from "../shared/types";
import { db } from "../shared/database";

const ACTIVE_GAME_KEY = 'FlipSeven.activeGameId';

@Injectable({
  providedIn: 'root'
})
export class GameService {

  getGameCount() {
    return db.games.count();
  }

  async getActiveGame(): Promise<Game | undefined> {
    const id = localStorage.getItem(ACTIVE_GAME_KEY);
    return id ? this.getGame(parseInt(id, 10)) : undefined;
  }

  setActiveGame(game: Game | undefined) {
    if (game) {
      localStorage.setItem(ACTIVE_GAME_KEY, `${game.id}`);
    } else {
      localStorage.removeItem(ACTIVE_GAME_KEY);
    }
  }

  async createGame(roster: RosterPlayer[], rules: GameRules): Promise<Game> {
    const now = Date.now();
    const game: Game = {
      createdOn: now,
      startedOn: now,
      updatedOn: now,
      status: 'in_progress',
      rules: { ...rules },
      playerIds: roster.map(p => p.id),
      roster,
      rounds: [{ scores: {} }],
    };
    game.id = await db.games.add(game);
    return game;
  }

  async saveGame(game: Game): Promise<void> {
    await db.games.put(game);
  }

  async deleteGame(id: number): Promise<void> {
    await db.games.delete(id);
  }

  getGame(id: number): Promise<Game | undefined> {
    return db.games.get(id);
  }

  getGames(): Promise<Game[]> {
    return db.games.toArray();
  }

}
