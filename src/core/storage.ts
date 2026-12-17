import { del, get, set } from 'idb-keyval';
import type { PersistedAppState } from '@/types/resume';
import { parsePersistedState } from '@/types/schema';

export const STORAGE_KEY = 'minimal-resume-creator:v1';

function canUseIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function canUseLocalStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export async function loadPersistedState(): Promise<PersistedAppState | null> {
  try {
    if (canUseIndexedDB()) {
      const raw = await get<unknown>(STORAGE_KEY);
      if (raw) {
        return parsePersistedState(raw);
      }
    }
  } catch {
    // IndexedDB unavailable in private/sandbox contexts; fall through to localStorage
  }

  try {
    if (canUseLocalStorage()) {
      const rawText = localStorage.getItem(STORAGE_KEY);
      if (rawText) {
        return parsePersistedState(JSON.parse(rawText));
      }
    }
  } catch {
    return null;
  }

  return null;
}

export async function savePersistedState(
  state: PersistedAppState,
): Promise<void> {
  try {
    if (canUseIndexedDB()) {
      await set(STORAGE_KEY, state);
      return;
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    if (canUseLocalStorage()) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore quota errors gracefully
  }
}

export async function clearPersistedState(): Promise<void> {
  try {
    if (canUseIndexedDB()) {
      await del(STORAGE_KEY);
    }
  } catch {
    // Ignore
  }

  try {
    if (canUseLocalStorage()) {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function createDebouncedSaver(delayMs = 400) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (state: PersistedAppState) => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      void savePersistedState(state);
    }, delayMs);
  };
}
