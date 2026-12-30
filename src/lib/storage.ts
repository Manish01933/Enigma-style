import type { PerformanceHistoryEntry } from '../engine/types';

const KEYS = {
  onboardingDone: 'enigma_onboarding_done_v1',
  favourites: 'enigma_favourites_v1',
  history: 'enigma_history_v1',
  practiceChecks: 'enigma_practice_checks_v1',
  preferences: 'enigma_preferences_v1',
};

export interface UserPreferences {
  stageName: string;
  reducedMotion: boolean;
  defaultVenue: string;
  showParticles: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  stageName: 'Guest Mentalist',
  reducedMotion: false,
  defaultVenue: 'Intimate Parlor',
  showParticles: true,
};

const SEED_HISTORY: PerformanceHistoryEntry[] = [
  {
    id: 'hist-seed-1',
    effectId: 'word-prediction',
    effectTitle: 'Word Prediction',
    category: 'Prediction',
    mode: 'standard',
    venueNote: 'Evening Salon Rehearsal',
    durationSeconds: 142,
    performedAt: '2026-12-27T21:15:00.000Z',
    revealPreview: 'AURORA',
  },
  {
    id: 'hist-seed-2',
    effectId: 'number-prediction',
    effectTitle: 'Number Prediction',
    category: 'Numerical',
    mode: 'invisible',
    venueNote: 'Table Side Run-Through',
    durationSeconds: 118,
    performedAt: '2026-12-28T19:40:00.000Z',
    revealPreview: '1089',
  },
  {
    id: 'hist-seed-3',
    effectId: 'symbol-prediction',
    effectTitle: 'Symbol Prediction',
    category: 'Perception',
    mode: 'practice',
    venueNote: 'Studio Rehearsal',
    durationSeconds: 95,
    performedAt: '2026-12-29T16:05:00.000Z',
    revealPreview: 'Star',
  },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function loadOnboardingDone(): boolean {
  return safeRead<boolean>(KEYS.onboardingDone, false);
}

export function saveOnboardingDone(done: boolean): void {
  safeWrite(KEYS.onboardingDone, done);
}

export function loadFavourites(): string[] {
  return safeRead<string[]>(KEYS.favourites, ['word-prediction', 'symbol-prediction']);
}

export function saveFavourites(ids: string[]): void {
  safeWrite(KEYS.favourites, ids);
}

export function loadHistory(): PerformanceHistoryEntry[] {
  const existing = safeRead<PerformanceHistoryEntry[] | null>(KEYS.history, null);
  if (existing === null) {
    safeWrite(KEYS.history, SEED_HISTORY);
    return SEED_HISTORY;
  }
  return existing;
}

export function saveHistory(entries: PerformanceHistoryEntry[]): void {
  safeWrite(KEYS.history, entries.slice(0, 100));
}

export function loadPracticeChecks(): Record<string, number[]> {
  return safeRead<Record<string, number[]>>(KEYS.practiceChecks, {});
}

export function savePracticeChecks(map: Record<string, number[]>): void {
  safeWrite(KEYS.practiceChecks, map);
}

export function loadPreferences(): UserPreferences {
  return { ...DEFAULT_PREFERENCES, ...safeRead<Partial<UserPreferences>>(KEYS.preferences, {}) };
}

export function savePreferences(prefs: UserPreferences): void {
  safeWrite(KEYS.preferences, prefs);
}

export function clearLocalPerformanceData(): void {
  safeWrite(KEYS.history, []);
  safeWrite(KEYS.practiceChecks, {});
}
