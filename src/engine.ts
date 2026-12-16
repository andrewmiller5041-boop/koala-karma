/**
 * All the rules for goals and streaks live here, so they are easy to change.
 * Days are keyed as "YYYY-MM-DD" in the phone's local time zone, so each day
 * ends at 11:59 PM wherever the user is.
 */

export const STARTING_GOAL = 3;
export const MAX_GOAL = 10;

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
 * Goal rule: start at 3. The goal goes up by 1 only after a day where the
 * goal was hit. A missed day keeps the same goal. Once 10, it stays 10.
 */
export function goalFor(todayKey: string, startKey: string, points: PointsByDay): number {
  let goal = STARTING_GOAL;
  let current = startKey;
  while (current < todayKey && goal < MAX_GOAL) {
    if ((points[current] ?? 0) >= goal) goal += 1;
    current = addDays(current, 1);
  }
  return goal;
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
