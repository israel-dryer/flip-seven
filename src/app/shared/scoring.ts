import {Game, PlayerStats, RosterPlayer, Round} from './types';

/** High enough for any round, low enough to catch most typing mistakes. */
export const MAX_ROUND_SCORE = 999;

export type RoundResult =
  | { type: 'continue' }
  | { type: 'tie'; score: number }
  | { type: 'won'; winner: RosterPlayer };

/** Read a score typed by the user. Returns null when there are no digits. */
export function parseScore(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits === '' ? null : Math.min(parseInt(digits, 10), MAX_ROUND_SCORE);
}

export function isRoundEmpty(round: Round): boolean {
  return Object.keys(round.scores).length === 0;
}

export function isRoundComplete(round: Round, playerIds: number[]): boolean {
  return playerIds.every(id => round.scores[id] !== undefined);
}

/** Rounds up to and including the last one with a score. */
export function getPlayedRounds(rounds: Round[]): Round[] {
  let length = rounds.length;
  while (length > 0 && isRoundEmpty(rounds[length - 1])) length--;
  return rounds.slice(0, length);
}

export function getTotal(game: Game, playerId: number): number {
  return game.rounds.reduce((sum, round) => sum + (round.scores[playerId] ?? 0), 0);
}

/** Players from the highest to the lowest total. Tied players have the same rank. */
export function getStandings(game: Game): { player: RosterPlayer; total: number; rank: number }[] {
  const totals = game.roster.map(player => ({player, total: getTotal(game, player.id)}));
  return totals
    .map(entry => ({...entry, rank: totals.filter(t => t.total > entry.total).length + 1}))
    .sort((a, b) => a.rank - b.rank);
}

/** The highest total wins once it reaches the target. Players tied for the lead play on. */
export function getResult(game: Game): RoundResult {
  const [first, second] = getStandings(game);
  if (!first || first.total < game.rules.targetScore) return {type: 'continue'};
  if (second?.total === first.total) return {type: 'tie', score: first.total};
  return {type: 'won', winner: first.player};
}

export function calculatePlayerStats(playerId: number, games: Game[]): PlayerStats {
  const finished = games.filter(g => g.status === 'finished' && g.playerIds.includes(playerId));
  const gamesWon = finished.filter(g => g.winnerPlayerId === playerId).length;
  const scores = finished
    .flatMap(g => g.rounds.map(round => round.scores[playerId]))
    .filter(score => score !== undefined);

  return {
    lastPlayed: Math.max(0, ...finished.map(g => g.endedOn ?? g.startedOn)),
    gamesPlayed: finished.length,
    gamesWon,
    gamesLost: finished.length - gamesWon,
    roundsPlayed: scores.length,
    totalPoints: scores.reduce((sum, score) => sum + score, 0),
    highestRound: Math.max(0, ...scores),
    highestGame: Math.max(0, ...finished.map(g => getTotal(g, playerId))),
    busts: scores.filter(score => score === 0).length
  };
}
