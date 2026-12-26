export type Bool = 0 | 1;

// ===== GAME RULES (immutable per game) =====

export interface GameRules {
  targetScore: number;
}

export const DEFAULT_GAME_RULES: GameRules = {
  targetScore: 200,
};

// ===== PLAYER =====

export interface RosterPlayer {
  id: number;
  name: string;
}

/** Statistics from finished games. Games without a winner don't count. */
export interface PlayerStats {
  lastPlayed: number;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  roundsPlayed: number;
  totalPoints: number;
  highestRound: number;
  highestGame: number;
  busts: number;
}

export interface Player extends PlayerStats {
  id?: number;
  name: string;
  isUser: Bool;
  isActive: Bool;
}

export const DEFAULT_PLAYER_STATS: PlayerStats = {
  lastPlayed: 0,
  gamesPlayed: 0,
  gamesWon: 0,
  gamesLost: 0,
  roundsPlayed: 0,
  totalPoints: 0,
  highestRound: 0,
  highestGame: 0,
  busts: 0,
};

// ===== GAME =====

export type GameStatus = 'in_progress' | 'finished' | 'abandoned';

export interface Round {
  /** playerId -> points. A player without a score yet has no entry, and a bust is 0. */
  scores: Partial<Record<number, number>>;
}

export interface Game {
  id?: number;
  createdOn: number;
  startedOn: number;
  endedOn?: number;
  /** Last change to the scores or the status. The newest version wins when two devices sync. */
  updatedOn: number;
  status: GameStatus;

  rules: GameRules;               // snapshot at game creation
  playerIds: number[];            // roster order
  roster: RosterPlayer[];         // player info for display
  winnerPlayerId?: number | null;

  rounds: Round[];
}

// ===== SETTINGS =====

export interface Settings {
  id?: number;
  defaultRules: GameRules;        // rules for new games
  soundEffects: boolean;
}

export const DEFAULT_SETTINGS: Omit<Settings, 'id'> = {
  defaultRules: DEFAULT_GAME_RULES,
  soundEffects: true,
};
