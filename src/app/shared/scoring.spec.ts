import {calculatePlayerStats, getPlayedRounds, getResult, getStandings, isRoundComplete, parseScore} from './scoring';
import {DEFAULT_PLAYER_STATS, Game} from './types';

const [ANN, BOB, CAT] = [1, 2, 3];

/** Each row is a round with the scores of Ann, Bob and Cat. */
const game = (rows: number[][], changes: Partial<Game> = {}): Game => ({
  id: 1, createdOn: 1, startedOn: 1, updatedOn: 1, status: 'in_progress', rules: {targetScore: 200},
  playerIds: [ANN, BOB, CAT],
  roster: [{id: ANN, name: 'Ann'}, {id: BOB, name: 'Bob'}, {id: CAT, name: 'Cat'}],
  rounds: rows.map(([a, b, c]) => ({scores: {[ANN]: a, [BOB]: b, [CAT]: c}})),
  ...changes
});

describe('getResult', () => {
  it('continues while nobody has reached the target', () => {
    expect(getResult(game([[100, 50, 0], [99, 20, 30]]))).toEqual({type: 'continue'});
  });

  it('lets the player with exactly the target win', () => {
    expect(getResult(game([[100, 50, 0], [100, 20, 30]]))).toEqual({type: 'won', winner: {id: ANN, name: 'Ann'}});
  });

  it('lets the highest total win when several players pass the target', () => {
    expect(getResult(game([[201, 215, 0]]))).toEqual({type: 'won', winner: {id: BOB, name: 'Bob'}});
  });

  it('plays on when the lead is tied, but not for a tie behind the leader', () => {
    expect(getResult(game([[210, 210, 205]]))).toEqual({type: 'tie', score: 210});
    expect(getResult(game([[205, 205, 210]])).type).toBe('won');
  });
});

describe('getStandings', () => {
  it('gives tied players the same rank', () => {
    expect(getStandings(game([[10, 30, 10]])).map(s => [s.player.name, s.total, s.rank]))
      .toEqual([['Bob', 30, 1], ['Ann', 10, 2], ['Cat', 10, 2]]);
  });
});

describe('rounds', () => {
  it('are complete when every player has a score, including a bust', () => {
    expect(isRoundComplete({scores: {[ANN]: 0, [BOB]: 5}}, [ANN, BOB])).toBeTrue();
    expect(isRoundComplete({scores: {[ANN]: 0}}, [ANN, BOB])).toBeFalse();
  });

  it('without scores at the end are not played rounds', () => {
    const rounds = [{scores: {}}, {scores: {[ANN]: 0}}, {scores: {}}];
    expect(getPlayedRounds(rounds)).toEqual(rounds.slice(0, 2));
  });
});

describe('parseScore', () => {
  it('keeps only digits and limits the size', () => {
    expect(parseScore('')).toBeNull();
    expect(parseScore('-')).toBeNull();
    expect(parseScore('0')).toBe(0);
    expect(parseScore('4x2')).toBe(42);
    expect(parseScore('5000')).toBe(999);
  });
});

describe('calculatePlayerStats', () => {
  const games = [
    game([[60, 10, 0], [150, 0, 5]], {status: 'finished', winnerPlayerId: ANN, endedOn: 10}),
    game([[0, 205, 5]], {status: 'finished', winnerPlayerId: BOB, endedOn: 20}),
    game([[171, 0, 0]], {status: 'abandoned', endedOn: 30}),
    game([[172, 0, 0]])
  ];

  it('counts finished games only', () => {
    expect(calculatePlayerStats(ANN, games)).toEqual({
      lastPlayed: 20, gamesPlayed: 2, gamesWon: 1, gamesLost: 1, roundsPlayed: 3,
      totalPoints: 210, highestRound: 150, highestGame: 210, busts: 1
    });
  });

  it('is empty for a player without finished games', () => {
    expect(calculatePlayerStats(99, games)).toEqual(DEFAULT_PLAYER_STATS);
  });
});
