export interface StorageDriver {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

class WebStorage implements StorageDriver {
  private memoryFallback: Map<string, string> = new Map();

  getItem(key: string): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        return window.localStorage.getItem(key);
      } catch (err) {
        if (__DEV__) {
          console.warn('Web localStorage getItem error:', err);
        }
        return this.memoryFallback.get(key) ?? null;
      }
    }
    return this.memoryFallback.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.memoryFallback.set(key, value);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(key, value);
      } catch (err) {
        if (__DEV__) {
          console.warn('Web localStorage setItem error:', err);
        }
      }
    }
  }

  removeItem(key: string): void {
    this.memoryFallback.delete(key);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(key);
      } catch (err) {
        if (__DEV__) {
          console.warn('Web localStorage removeItem error:', err);
        }
      }
    }
  }
}

export const storage: StorageDriver = new WebStorage();
