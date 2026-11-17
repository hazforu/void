import * as SQLite from 'expo-sqlite';

export interface StorageDriver {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

class NativeStorage implements StorageDriver {
  private db: SQLite.SQLiteDatabase | null = null;
  private memoryFallback: Map<string, string> = new Map();

  constructor() {
    try {
      this.db = SQLite.openDatabaseSync('void_app.db');
      this.db.execSync(`
        CREATE TABLE IF NOT EXISTS kv_store (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
    } catch (err) {
      this.db = null;
      console.warn('Native SQLite database failed to initialize, falling back to memory store:', err);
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
      } catch (err) {
        if (__DEV__) {
          console.warn('Native SQLite getItem error:', err);
        }
        return this.memoryFallback.get(key) ?? null;
      }
    }
    return this.memoryFallback.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.memoryFallback.set(key, value);
    if (this.db) {
      try {
        this.db.runSync(
          'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
          [key, value]
        );
      } catch (err) {
        if (__DEV__) {
          console.warn('Native SQLite setItem error:', err);
        }
      }
    }
  }

  removeItem(key: string): void {
    this.memoryFallback.delete(key);
    if (this.db) {
      try {
        this.db.runSync('DELETE FROM kv_store WHERE key = ?', [key]);
      } catch (err) {
        if (__DEV__) {
          console.warn('Native SQLite removeItem error:', err);
        }
      }
    }
  }
}

export const storage: StorageDriver = new NativeStorage();
