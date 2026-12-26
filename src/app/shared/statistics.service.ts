import { Injectable } from '@angular/core';
import { db } from './database';
import { calculatePlayerStats } from './scoring';

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {

  async updatePlayerStats(playerIds: number[]): Promise<void> {
    const games = await db.games.toArray();
    for (const id of playerIds) {
      await db.players.update(id, calculatePlayerStats(id, games));
    }
  }

}
