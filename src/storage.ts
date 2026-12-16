import AsyncStorage from '@react-native-async-storage/async-storage';
import type { KarmaAction } from './actions';
import type { LogEntry } from './engine';

/** Everything is stored on the phone. No account or server needed. */
const KEYS = {
  entries: 'koala.entries',
  startDate: 'koala.startDate',
  settings: 'koala.settings',
  badges: 'koala.badges',
  customActions: 'koala.customActions',
  unlocked: 'koala.unlocked',
};

export type Settings = {
  onboarded: boolean;
  koalaName: string;
  dailyGoal: number; // chosen by the user, 3 to 10
  nudgesOn: boolean; // goal reminder
  nudgeHour: number; // 24-hour clock, default 17 (5 PM)
  promptsOn: boolean; // daily kindness idea
  promptHour: number; // default 11 (11 AM)
  outfit: string; // id from outfits.ts, or 'none'
};

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  koalaName: 'Kiki',
  dailyGoal: 5,
  nudgesOn: true,
  nudgeHour: 17,
  promptsOn: true,
  promptHour: 11,
  outfit: 'none',
};

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});

export const loadEntries = () => readJSON<LogEntry[]>(KEYS.entries, []);
export const saveEntries = (entries: LogEntry[]) => write(KEYS.entries, entries);

/** Older saved settings are filled in with defaults for any new fields. */
export const loadSettings = async (): Promise<Settings> => ({
  ...DEFAULT_SETTINGS,
  ...(await readJSON<Partial<Settings>>(KEYS.settings, {})),
});
export const saveSettings = (settings: Settings) => write(KEYS.settings, settings);

/** The day the user first opened the app ("YYYY-MM-DD"), or null on first launch. */
export const loadStartDate = () => AsyncStorage.getItem(KEYS.startDate);
export const saveStartDate = (key: string) => AsyncStorage.setItem(KEYS.startDate, key).catch(() => {});

/** A streak badge the user has earned. */
export type EarnedBadge = { days: number; earnedOn: string };
export const loadBadges = () => readJSON<EarnedBadge[]>(KEYS.badges, []);
export const saveBadges = (badges: EarnedBadge[]) => write(KEYS.badges, badges);

/** Actions the user added themselves. */
export const loadCustomActions = () => readJSON<KarmaAction[]>(KEYS.customActions, []);
export const saveCustomActions = (actions: KarmaAction[]) => write(KEYS.customActions, actions);

/** Whether the one-time unlock has been bought. */
export const loadUnlocked = () => readJSON<boolean>(KEYS.unlocked, false);
export const saveUnlocked = (value: boolean) => write(KEYS.unlocked, value);
