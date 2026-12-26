import {Game, Player} from './types';

export interface GameData {
  players: Player[];
  games: Game[];
}

export interface MergeResult extends GameData {
  /** Local game ids mapped to the ids in the merged data. */
  gameIds: Map<number, number>;
  /** Players whose statistics must be recalculated because games were added or updated. */
  changedPlayerIds: number[];
}

const maxId = (items: { id?: number }[]) => items.reduce((max, x) => Math.max(max, x.id ?? 0), 0);
const normalize = (name: string) => name.trim().toLowerCase();

/**
 * Combine cloud and local data without losing games from either side.
 *
 * Ids are auto-incremented per device, so the same id can mean different records. Cloud ids are
 * kept, and local records that are not in the cloud get new ids. Games are matched by `createdOn`,
 * and the version that was changed last is kept.
 */
export function mergeGameData(cloud: GameData, local: GameData): MergeResult {
  const players = [...cloud.players];
  const games = new Map(cloud.games.map(g => [g.id!, g]));
  const cloudGamesByDate = new Map(cloud.games.map(g => [g.createdOn, g]));
  const playerIds = matchPlayers(cloud, local, cloudGamesByDate);

  // add local players that are not in the cloud
  const cloudHasUser = cloud.players.some(p => p.isUser);
  let nextPlayerId = maxId(cloud.players);
  for (const player of local.players) {
    if (playerIds.has(player.id!)) continue;
    const id = ++nextPlayerId;
    playerIds.set(player.id!, id);
    players.push({...player, id, isUser: cloudHasUser ? 0 : player.isUser});
  }

  const gameIds = new Map<number, number>();
  const changedPlayerIds = new Set<number>();
  let nextGameId = maxId(cloud.games);

  const mapPlayerId = (id: number) => playerIds.get(id) ?? id;
  const mapPlayerKeys = <T>(record: Record<number, T>): Record<number, T> =>
    Object.fromEntries(Object.entries(record).map(([id, value]) => [mapPlayerId(Number(id)), value]));

  for (const game of local.games) {
    const twin = cloudGamesByDate.get(game.createdOn);
    const gameId = twin?.id ?? ++nextGameId;
    gameIds.set(game.id!, gameId);

    if (twin && twin.updatedOn >= game.updatedOn) continue;

    const merged: Game = {
      ...game,
      id: gameId,
      playerIds: game.playerIds.map(mapPlayerId),
      roster: game.roster.map(p => ({...p, id: mapPlayerId(p.id)})),
      rounds: game.rounds.map(round => ({...round, scores: mapPlayerKeys(round.scores)}))
    };
    if (game.winnerPlayerId) merged.winnerPlayerId = mapPlayerId(game.winnerPlayerId);
    games.set(gameId, merged);
    merged.playerIds.forEach(id => changedPlayerIds.add(id));
  }

  return {
    players,
    games: [...games.values()],
    gameIds,
    changedPlayerIds: [...changedPlayerIds]
  };
}

/** Map local player ids to cloud player ids. Each cloud player is matched at most once. */
function matchPlayers(cloud: GameData, local: GameData, cloudGamesByDate: Map<number, Game>) {
  const ids = new Map<number, number>();
  const used = new Set<number>();
  const match = (localId?: number, cloudId?: number) => {
    if (localId === undefined || cloudId === undefined || ids.has(localId) || used.has(cloudId)) return;
    ids.set(localId, cloudId);
    used.add(cloudId);
  };

  // players in the same seat of the same game
  for (const game of local.games) {
    const twin = cloudGamesByDate.get(game.createdOn);
    if (twin) game.roster.forEach((p, i) => match(p.id, twin.roster[i]?.id));
  }
  // same id and name
  for (const p of local.players) {
    match(p.id, cloud.players.find(c => c.id === p.id && normalize(c.name) === normalize(p.name))?.id);
  }
  // the account owner
  match(local.players.find(p => p.isUser)?.id, cloud.players.find(p => p.isUser)?.id);
  // same name
  for (const p of local.players) {
    match(p.id, cloud.players.find(c => !used.has(c.id!) && normalize(c.name) === normalize(p.name))?.id);
  }
  return ids;
}
