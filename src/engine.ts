/**
 * All the rules for goals and streaks live here, so they are easy to change.
 * Days are keyed as "YYYY-MM-DD" in the phone's local time zone, so each day
 * ends at 11:59 PM wherever the user is.
 */

/** Daily goals the user can choose from. */
export const DAILY_GOAL_OPTIONS = [3, 4, 5, 6, 7, 8, 9, 10];

/** Length of the free trial before the one-time unlock is needed. */
export const TRIAL_DAYS = 7;

export type LogEntry = {
  id: string;
  actionId: string;
  title: string;
  points: number;
  date: string; // ISO timestamp
};

export type PointsByDay = Record<string, number>;

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const d = keyToDate(key);
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

export function pointsByDay(entries: LogEntry[]): PointsByDay {
  const result: PointsByDay = {};
  for (const e of entries) {
    const key = dayKey(new Date(e.date));
    result[key] = (result[key] ?? 0) + e.points;
  }
  return result;
}

/**
 * Streak rule: a streak only breaks on a day with zero points.
 * Today does not count against the streak until it is over.
 */
export function dailyStreak(todayKey: string, points: PointsByDay): number {
  let day = (points[todayKey] ?? 0) > 0 ? todayKey : addDays(todayKey, -1);
  let streak = 0;
  while ((points[day] ?? 0) > 0) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

/** Start of the week (Sunday) for a day key. */
function weekStart(key: string): string {
  const d = keyToDate(key);
  return addDays(key, -d.getDay());
}

/**
 * PLACEHOLDER RULE (still an open question in the spec):
 * consecutive weeks or months with at least one point logged.
 */
export function periodStreak(kind: 'week' | 'month', todayKey: string, points: PointsByDay): number {
  const periodOf = (key: string) => (kind === 'week' ? weekStart(key) : key.slice(0, 7));
  const previous = (period: string) => {
    if (kind === 'week') return addDays(period, -7);
    const [y, m] = period.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  };

  const active = new Set<string>();
  for (const [key, pts] of Object.entries(points)) {
    if (pts > 0) active.add(periodOf(key));
  }

  let period = periodOf(todayKey);
  if (!active.has(period)) period = previous(period);
  let streak = 0;
  while (active.has(period)) {
    streak += 1;
    period = previous(period);
  }
  return streak;
}

// MARK: Weekly goal (calendar weeks, Sunday to Saturday, counted in points)

export const WEEKLY_GOAL = 25;

/** Sunday that starts the week containing this day. */
export function weekStartKey(key: string): string {
  return addDays(key, -keyToDate(key).getDay());
}

/** Points earned so far this week (Sunday through today). */
export function weekPoints(todayKey: string, points: PointsByDay): number {
  let total = 0;
  let day = weekStartKey(todayKey);
  while (day <= todayKey) {
    total += points[day] ?? 0;
    day = addDays(day, 1);
  }
  return total;
}

// MARK: Streak badges

/** Bonus karma added when a streak reaches a month milestone (30, 60, 90...). */
export const MONTH_BONUS_POINTS = 10;

/** Badges at 7, 30, 60 and 90 days, then every 30 days after that. */
export function isBadgeMilestone(streakDays: number): boolean {
  return streakDays === 7 || (streakDays >= 30 && streakDays % 30 === 0);
}

export function isMonthMilestone(streakDays: number): boolean {
  return streakDays >= 30 && streakDays % 30 === 0;
}

/** The next `count` badge milestones above the ones already earned. */
export function upcomingMilestones(earned: number[], count: number): number[] {
  const result: number[] = [];
  for (let n = 7; result.length < count; n = n < 30 ? 30 : n + 30) {
    if (!earned.includes(n)) result.push(n);
  }
  return result;
}

export function badgeName(days: number): string {
  if (days === 7) return '1-week streak';
  if (days === 30) return '1-month streak';
  if (days % 30 === 0) return `${days / 30}-month streak`;
  return `${days}-day streak`;
}

// MARK: Free trial

/** Whole days from one day key to another. */
export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((keyToDate(toKey).getTime() - keyToDate(fromKey).getTime()) / 86400000);
}

/** Days left in the free trial (0 when it has ended). Day 1 is the start day. */
export function trialDaysLeft(startKey: string, todayKey: string): number {
  return Math.max(TRIAL_DAYS - daysBetween(startKey, todayKey), 0);
}

// MARK: Today's idea

/** Picks the same suggested action all day, changing each day. `shuffle` moves to the next one. */
export function ideaIndex(todayKey: string, count: number, shuffle: number): number {
  let hash = 0;
  for (const ch of todayKey) hash = (hash * 31 + ch.charCodeAt(0)) % 100003;
  return (hash + shuffle) % count;
}

// MARK: Rebuilding a streak after the free tier

/**
 * Every badge the logged history has already earned, in the order it was earned.
 *
 * Free users after the trial keep logging karma, but no streak is tracked and no
 * badge is awarded at the time. When they unlock, this walks their whole history
 * and hands back the badges those days really earned, so loyal free logging is
 * never thrown away. A milestone reached twice is still only one badge, dated
 * the first time it happened.
 */
export function badgesFromHistory(todayKey: string, points: PointsByDay): { days: number; earnedOn: string }[] {
  const logged = Object.keys(points)
    .filter((key) => (points[key] ?? 0) > 0)
    .sort();
  if (logged.length === 0) return [];

  const earned: { days: number; earnedOn: string }[] = [];
  let streak = 0;
  for (let day = logged[0]; day <= todayKey; day = addDays(day, 1)) {
    streak = (points[day] ?? 0) > 0 ? streak + 1 : 0;
    if (isBadgeMilestone(streak) && !earned.some((b) => b.days === streak)) {
      earned.push({ days: streak, earnedOn: day });
    }
  }
  return earned;
}
