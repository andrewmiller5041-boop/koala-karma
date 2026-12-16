import * as Notifications from 'expo-notifications';
import { ACTIONS } from './actions';
import type { Settings } from './storage';

/**
 * Local notifications only.
 *
 * The phone can't check "is the user under their goal?" at the moment a
 * notification fires, so the app schedules one goal nudge (5 PM by default) for each of the
 * next 7 days and leaves out today's once the goal is met. The schedule is
 * rebuilt every time the app opens and every time something is logged.
 */

const DAYS_AHEAD = 7;

const NUDGES = [
  "There's still time to spread some kindness today!",
  'A few more kind acts to go. You can do it!',
  "The day's not over yet. Let's make your koala glow!",
  "One small kind thing can brighten someone's day, including yours!",
];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermission(): Promise<boolean> {
  const status = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  });
  return status.granted;
}

function at(daysFromToday: number, hour: number): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysFromToday, hour, 0, 0);
}

async function scheduleAt(date: Date, title: string, body: string) {
  if (date.getTime() <= Date.now()) return; // already passed today
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
}

export async function refreshReminders(goalMetToday: boolean, settings: Settings) {
  // This app only schedules its own reminders, so clearing all is safe.
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    if (settings.nudgesOn && !(offset === 0 && goalMetToday)) {
      await scheduleAt(at(offset, settings.nudgeHour), `${settings.koalaName} is cheering for you!`, pick(NUDGES));
    }
    if (settings.promptsOn) {
      await scheduleAt(at(offset, settings.promptHour), "Today's karma idea", pick(ACTIONS).title);
    }
  }
}

/** Turns every reminder off. Used while the free tier is on, since reminders need the unlock. */
export async function cancelReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
