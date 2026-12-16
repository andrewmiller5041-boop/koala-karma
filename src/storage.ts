import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LogEntry } from './engine';

/** Everything is stored on the phone. No account or server needed. */
const KEYS = {
  entries: 'koala.entries',
  startDate: 'koala.startDate',
  settings: 'koala.settings',
  badges: 'koala.badges',
};

export type Settings = {
  nudgesOn: boolean; // 5 PM goal reminder
  promptsOn: boolean; // 11 AM kindness idea
};

export const DEFAULT_SETTINGS: Settings = { nudgesOn: true, promptsOn: true };

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadEntries = () => readJSON<LogEntry[]>(KEYS.entries, []);
export const saveEntries = (entries: LogEntry[]) =>
  AsyncStorage.setItem(KEYS.entries, JSON.stringify(entries));

export const loadSettings = () => readJSON<Settings>(KEYS.settings, DEFAULT_SETTINGS);
export const saveSettings = (settings: Settings) =>
  AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));

/** The day the user first opened the app ("YYYY-MM-DD"), or null on first launch. */
export const loadStartDate = () => AsyncStorage.getItem(KEYS.startDate);
export const saveStartDate = (key: string) => AsyncStorage.setItem(KEYS.startDate, key);

/** A streak badge the user has earned. */
export type EarnedBadge = { days: number; earnedOn: string };

export const loadBadges = () => readJSON<EarnedBadge[]>(KEYS.badges, []);
export const saveBadges = (badges: EarnedBadge[]) => AsyncStorage.setItem(KEYS.badges, JSON.stringify(badges));
