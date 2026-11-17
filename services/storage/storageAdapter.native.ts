import * as SQLite from 'expo-sqlite';

export interface StorageDriver {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

class NativeStorage implements StorageDriver {
  private db: SQLite.SQLiteDatabase | null = null;

  constructor() {
    try {
      this.db = SQLite.openDatabaseSync('void_app.db');
      this.db.execSync(`
        CREATE TABLE IF NOT EXISTS kv_store (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
    } catch {
      this.db = null;
    }
  }

  getItem(key: string): string | null {
    if (this.db) {
      try {
        const row = this.db.getFirstSync<{ value: string }>(
          'SELECT value FROM kv_store WHERE key = ?',
          [key]
        );
        return row ? row.value : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  setItem(key: string, value: string): void {
    if (this.db) {
      try {
        this.db.runSync(
          'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
          [key, value]
        );
      } catch {}
    }
  }

  removeItem(key: string): void {
    if (this.db) {
      try {
        this.db.runSync('DELETE FROM kv_store WHERE key = ?', [key]);
      } catch {}
    }
  }
}

export const storage: StorageDriver = new NativeStorage();
