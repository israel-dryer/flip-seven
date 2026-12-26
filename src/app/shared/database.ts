import Dexie, { Table } from "dexie";
import { Game, Player, Settings, DEFAULT_SETTINGS } from "./types";

export class AppDb extends Dexie {

  games!: Table<Game, number>;
  players!: Table<Player, number>;
  settings!: Table<Settings, number>;
  isPersistent = false;

  constructor() {
    super('FlipSevenDb');
    this.persist().then(isPersistent => {
      this.isPersistent = isPersistent;
      console.log('Storage is persistent: ', this.isPersistent);
    });

    this.version(1).stores({
      games: '++id,createdOn,status',
      players: '++id,[isUser+isActive],isUser,isActive',
      settings: '++id'
    });

    this.on('populate', () => {
      this.settings.add({ ...DEFAULT_SETTINGS });
    });
  }

  async persist() {
    return navigator.storage && navigator.storage.persist && navigator.storage.persist();
  }
}

export const db = new AppDb();
