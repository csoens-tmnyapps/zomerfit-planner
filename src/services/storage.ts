// Storage Service for ZomerFit Planner

import {
  AppState,
  AuthState,
  Session,
  User,
  Week,
  Day,
  DayItem,
} from '../types';
import {
  normalizeState,
  getAccountStateKey,
  getLegacyAccountStateKey,
  AUTH_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  LEGACY_AUTH_STORAGE_KEY,
  LEGACY_SESSION_STORAGE_KEY,
} from '../utils/helpers';

// ============================================
// Auth Storage
// ============================================

export function loadAuth(): AuthState {
  try {
    const storedAuth =
      localStorage.getItem(AUTH_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_AUTH_STORAGE_KEY);
    if (!storedAuth) return { users: [] };
    const parsed = JSON.parse(storedAuth);
    return {
      users: Array.isArray(parsed?.users) ? parsed.users : [],
    };
  } catch {
    return { users: [] };
  }
}

export function saveAuth(auth: AuthState): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

export function loadSessionUser(auth: AuthState): User | null {
  try {
    const storedSession =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_SESSION_STORAGE_KEY);
    if (!storedSession) return null;
    const session: Session = JSON.parse(storedSession);
    return auth.users.find((user) => user.id === session?.userId) || null;
  } catch {
    return null;
  }
}

export function startSession(user: User): void {
  localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({ userId: user.id })
  );
}

export function endSession(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

// ============================================
// State Storage
// ============================================

export function loadState(userId: string): AppState {
  try {
    const key = getAccountStateKey(userId);
    const legacyKey = getLegacyAccountStateKey(userId);
    const stored = localStorage.getItem(key) || localStorage.getItem(legacyKey);
    if (!stored) return normalizeState(null);
    return normalizeState(JSON.parse(stored));
  } catch {
    return normalizeState(null);
  }
}

export function saveState(userId: string, state: AppState): void {
  localStorage.setItem(getAccountStateKey(userId), JSON.stringify(state));
}

// ============================================
// Migration Helpers
// ============================================

export function initializeUserState(userId: string, importLegacy: boolean): void {
  const key = getAccountStateKey(userId);
  if (localStorage.getItem(key)) return;

  let initialState = normalizeState(null);
  const legacyAccountState = localStorage.getItem(getLegacyAccountStateKey(userId));
  
  if (legacyAccountState) {
    try {
      initialState = normalizeState(JSON.parse(legacyAccountState));
      localStorage.setItem(key, JSON.stringify(initialState));
      return;
    } catch {
      initialState = normalizeState(null);
    }
  }

  if (importLegacy) {
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || 'null');
      initialState = normalizeState(legacy);
    } catch {
      initialState = normalizeState(null);
    }
  }

  localStorage.setItem(key, JSON.stringify(initialState));
}

// ============================================
// Export/Import
// ============================================

export function exportData(state: AppState, user?: User): string {
  const data = {
    exportedAt: new Date().toISOString(),
    source: 'ZomerFit Planner',
    account: user
      ? {
          username: user.username,
          provider: user.provider,
        }
      : null,
    state,
  };
  return JSON.stringify(data, null, 2);
}

export function importData(jsonString: string): AppState | null {
  try {
    const data = JSON.parse(jsonString);
    if (data.state) {
      return normalizeState(data.state);
    }
    return normalizeState(data);
  } catch {
    return null;
  }
}
