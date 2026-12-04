import { DECISIONS } from '../fixtures/decisions';
import { STATE_VERSION, type AppState } from '../types';

/**
 * Versioned browser-local persistence with a safe in-memory fallback.
 * Nothing leaves the browser. There is no account and no database.
 */

export const STORAGE_KEY = `groundwork.state.v${STATE_VERSION}`;

export interface StorageAdapter {
  kind: 'local' | 'memory';
  read(): string | null;
  /** Returns false when the write did not persist. */
  write(value: string): boolean;
  clear(): void;
}

export function createMemoryStorage(): StorageAdapter {
  let value: string | null = null;
  return {
    kind: 'memory',
    read: () => value,
    write: (v) => {
      value = v;
      return true;
    },
    clear: () => {
      value = null;
    },
  };
}

/** Use localStorage when it works. Private modes and blocked storage fall back to memory. */
export function createStorage(): StorageAdapter {
  try {
    const store = globalThis.localStorage;
    const probe = `${STORAGE_KEY}.probe`;
    store.setItem(probe, '1');
    store.removeItem(probe);
    return {
      kind: 'local',
      read: () => {
        try {
          return store.getItem(STORAGE_KEY);
        } catch {
          return null;
        }
      },
      write: (v) => {
        try {
          store.setItem(STORAGE_KEY, v);
          return true;
        } catch {
          return false;
        }
      },
      clear: () => {
        try {
          store.removeItem(STORAGE_KEY);
        } catch {
          /* nothing to clear */
        }
      },
    };
  } catch {
    return createMemoryStorage();
  }
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state);
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

/** Structural check. A saved state that fails it is discarded, never patched up. */
export function isValidState(x: unknown): x is AppState {
  if (!isRecord(x) || x.version !== STATE_VERSION) return false;
  if (x.openedWorkstream !== null && typeof x.openedWorkstream !== 'string') return false;
  if (!Array.isArray(x.events) || typeof x.counter !== 'number') return false;
  if (!isRecord(x.choices)) return false;
  for (const decision of DECISIONS) {
    const chosen = x.choices[decision.id];
    if (chosen === null) continue;
    if (typeof chosen !== 'string' || !decision.options.some((o) => o.id === chosen)) return false;
  }
  return Object.keys(x.choices).length === DECISIONS.length;
}

export type LoadIssue = 'corrupt' | null;

export function loadState(storage: StorageAdapter): { state: AppState | null; issue: LoadIssue } {
  const raw = storage.read();
  if (raw === null) return { state: null, issue: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isValidState(parsed)) return { state: parsed, issue: null };
  } catch {
    /* fall through */
  }
  storage.clear();
  return { state: null, issue: 'corrupt' };
}
