import {GameData, mergeGameData} from './merge';
import {DEFAULT_GAME_RULES, DEFAULT_PLAYER_STATS, Game, Player} from './types';

const player = (id: number, name: string, isUser: 0 | 1 = 0): Player =>
  ({id, name, isUser, isActive: 1, ...DEFAULT_PLAYER_STATS});

const game = (id: number, createdOn: number, roster: Player[], changes: Partial<Game> = {}): Game => ({
  id, createdOn, startedOn: createdOn, updatedOn: createdOn, status: 'in_progress', rules: DEFAULT_GAME_RULES,
  playerIds: roster.map(p => p.id!), roster: roster.map(p => ({id: p.id!, name: p.name})),
  rounds: [{scores: {}}], ...changes
});

describe('mergeGameData', () => {
  it('keeps games from both sides and remaps every id of the local game', () => {
    const [ann, bob] = [player(1, 'Ann', 1), player(2, 'Bob')];
    const [cat, localAnn] = [player(1, 'Cat'), player(2, 'ann ', 1)];
    const cloud: GameData = {players: [ann, bob], games: [game(1, 100, [ann, bob])]};
    const local: GameData = {
      players: [cat, localAnn],
      games: [game(1, 200, [cat, localAnn], {
        status: 'finished', winnerPlayerId: 1, rounds: [{scores: {1: 201, 2: 50}}]
      })]
    };

    const merged = mergeGameData(cloud, local);

    expect(merged.players.map(p => [p.id, p.name])).toEqual([[1, 'Ann'], [2, 'Bob'], [3, 'Cat']]);
    expect(merged.games.length).toBe(2);
    expect(merged.games[0]).toEqual(cloud.games[0]);
    const added = merged.games[1];
    expect(added.id).toBe(2);
    expect(added.playerIds).toEqual([3, 1]);
    expect(added.roster.map(p => p.id)).toEqual([3, 1]);
    expect(added.rounds).toEqual([{scores: {3: 201, 1: 50}}]);
    expect(added.winnerPlayerId).toBe(3);
    expect(merged.gameIds.get(1)).toBe(2);
    expect(merged.changedPlayerIds.sort()).toEqual([1, 3]);
  });

  it('changes nothing when both sides are the same', () => {
    const [ann, bob] = [player(1, 'Ann', 1), player(2, 'Bob')];
    const data: GameData = {players: [ann, bob], games: [game(1, 100, [ann, bob])]};
    const merged = mergeGameData(data, data);
    expect(merged.players).toEqual(data.players);
    expect(merged.games).toEqual(data.games);
    expect(merged.changedPlayerIds).toEqual([]);
  });

  it('keeps the version of a game that was changed last, even if it was reopened', () => {
    const players = [player(1, 'Ann', 1), player(2, 'Bob')];
    const finished: GameData = {players, games: [game(1, 100, players, {updatedOn: 150, status: 'finished', winnerPlayerId: 1})]};
    const reopened: GameData = {players, games: [game(1, 100, players, {updatedOn: 160})]};
    for (const merged of [mergeGameData(finished, reopened), mergeGameData(reopened, finished)]) {
      expect(merged.games.length).toBe(1);
      expect(merged.games[0].status).toBe('in_progress');
    }
  });
});
