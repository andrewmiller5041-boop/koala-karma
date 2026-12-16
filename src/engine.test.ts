/**
 * Tests for the rules in engine.ts, which decide what a user's logging is worth:
 * their streak, their goals, their badges and what the one-time unlock gives back.
 *
 * Run with `npm test`. Node runs TypeScript directly, so this needs no test
 * framework, no transform and no extra dependency.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TRIAL_DAYS,
  WEEKLY_GOAL,
  addDays,
  badgeName,
  badgesFromHistory,
  dailyStreak,
  dayKey,
  daysBetween,
  ideaIndex,
  isBadgeMilestone,
  isMonthMilestone,
  periodStreak,
  pointsByDay,
  trialDaysLeft,
  upcomingMilestones,
  weekPoints,
  weekStartKey,
  type LogEntry,
  type PointsByDay,
} from './engine.ts';

/** Builds a points map from a start day, one number per day in order. */
function run(startKey: string, ...perDay: number[]): PointsByDay {
  const points: PointsByDay = {};
  let day = startKey;
  for (const pts of perDay) {
    points[day] = pts;
    day = addDays(day, 1);
  }
  return points;
}

/** A run of consecutive days worth 1 point each. */
function days(startKey: string, count: number): PointsByDay {
  return run(startKey, ...Array.from({ length: count }, () => 1));
}

test('dayKey uses local time, so a late-evening log still belongs to that day', () => {
  assert.equal(dayKey(new Date(2026, 11, 16, 23, 59)), '2026-12-16');
  assert.equal(dayKey(new Date(2026, 0, 1, 0, 0)), '2026-01-01');
});

test('addDays crosses months and years', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29', 'leap year');
});

test('pointsByDay totals every entry logged on the same day', () => {
  const entries: LogEntry[] = [
    { id: 'a', actionId: 'smile', title: 'Smile', points: 1, date: new Date(2026, 11, 16, 9).toISOString() },
    { id: 'b', actionId: 'blood', title: 'Give blood', points: 5, date: new Date(2026, 11, 16, 18).toISOString() },
    { id: 'c', actionId: 'walk', title: 'Walk', points: 1, date: new Date(2026, 11, 17, 8).toISOString() },
  ];
  assert.deepEqual(pointsByDay(entries), { '2026-12-16': 6, '2026-12-17': 1 });
});

// MARK: Daily streak

test('the daily streak breaks only on a day with zero points', () => {
  assert.equal(dailyStreak('2026-12-16', days('2026-12-10', 7)), 7);
  // A single point keeps it alive, even far below the daily goal.
  assert.equal(dailyStreak('2026-12-16', run('2026-12-14', 1, 1, 1)), 3);
  assert.equal(dailyStreak('2026-12-16', run('2026-12-14', 1, 0, 1)), 1);
});

test('a quiet today does not break the streak until the day is over', () => {
  const upToYesterday = days('2026-12-10', 6); // the 10th through the 15th
  assert.equal(dailyStreak('2026-12-16', upToYesterday), 6, 'today still blank');
  assert.equal(dailyStreak('2026-12-17', upToYesterday), 0, 'a whole blank day did break it');
});

test('the daily streak is zero with nothing logged', () => {
  assert.equal(dailyStreak('2026-12-16', {}), 0);
});

// MARK: Weeks and months, counted as periods with no zero-point day

test('a week counts once every day in it has points', () => {
  // 2026-12-06 is a Sunday, so this is one whole Sunday-to-Saturday week.
  assert.equal(periodStreak('week', '2026-12-12', days('2026-12-06', 7)), 1);
  // Two whole weeks ending on today, Saturday the 12th. Logging forward from the
  // 6th instead would put the second week in the future, where it counts for nothing.
  assert.equal(periodStreak('week', '2026-12-12', days('2026-11-29', 14)), 2);
  assert.equal(periodStreak('week', '2026-12-12', days('2026-12-06', 14)), 1, 'future days do not count');
});

test('one zero day breaks the week, but finished weeks behind it stand', () => {
  const missedSunday = { ...days('2026-12-06', 14), '2026-12-21': 1 }; // nothing on Sunday the 20th
  assert.equal(periodStreak('week', '2026-12-21', missedSunday), 2, 'the two clean weeks survive');
  const noMiss = { ...days('2026-12-06', 14), ...days('2026-12-20', 2) };
  assert.equal(periodStreak('week', '2026-12-21', noMiss), 3);
});

test('a week in progress is judged only on the days that have happened', () => {
  const sundayAndMonday = days('2026-12-13', 2);
  assert.equal(periodStreak('week', '2026-12-14', sundayAndMonday), 1, 'clean so far counts');
  assert.equal(periodStreak('week', '2026-12-16', sundayAndMonday), 0, 'Tuesday blank, week no longer clean');
});

test('months follow the same rule and handle short months', () => {
  const february = days('2024-02-01', 29); // a leap February
  assert.equal(periodStreak('month', '2024-02-29', february), 1);
  assert.equal(periodStreak('month', '2024-03-01', february), 1, 'a blank March 1st does not undo a clean February');
  assert.equal(periodStreak('month', '2024-04-01', february), 0, 'but a whole blank March does');
  const janAndFeb = { ...days('2024-01-01', 31), ...february };
  assert.equal(periodStreak('month', '2024-02-29', janAndFeb), 2);
});

test('periods are zero with nothing logged', () => {
  assert.equal(periodStreak('week', '2026-12-16', {}), 0);
  assert.equal(periodStreak('month', '2026-12-16', {}), 0);
});

// MARK: Weekly goal

test('the week runs Sunday to Saturday', () => {
  assert.equal(weekStartKey('2026-12-16'), '2026-12-13', 'Wednesday belongs to Sunday the 13th');
  assert.equal(weekStartKey('2026-12-13'), '2026-12-13', 'Sunday starts its own week');
  assert.equal(weekStartKey('2026-12-19'), '2026-12-13', 'Saturday closes it');
});

test('weekPoints counts Sunday through today only', () => {
  const points = { ...run('2026-12-13', 5, 5, 5), '2026-12-12': 99 };
  assert.equal(weekPoints('2026-12-15', points), 15, 'last week is not counted');
  assert.equal(weekPoints('2026-12-14', points), 10, 'days after today are not counted');
  assert.equal(WEEKLY_GOAL, 25);
});

// MARK: Badges

test('badges land at 7 days, then every 30', () => {
  assert.ok(isBadgeMilestone(7));
  assert.ok(isBadgeMilestone(30));
  assert.ok(isBadgeMilestone(90));
  assert.ok(!isBadgeMilestone(14));
  assert.ok(!isBadgeMilestone(37));
  assert.ok(!isBadgeMilestone(0));
});

test('only the 30-day multiples are month milestones, so 7 days earns no bonus', () => {
  assert.ok(!isMonthMilestone(7));
  assert.ok(isMonthMilestone(60));
});

test('upcomingMilestones skips what is already earned', () => {
  assert.deepEqual(upcomingMilestones([], 3), [7, 30, 60]);
  assert.deepEqual(upcomingMilestones([7, 30], 2), [60, 90]);
});

test('badge names read the way a person would say them', () => {
  assert.equal(badgeName(7), '1-week streak');
  assert.equal(badgeName(30), '1-month streak');
  assert.equal(badgeName(90), '3-month streak');
});

// MARK: Rebuilding badges when a free user unlocks

test('unlocking gives back the badges the logged history earned', () => {
  const forty = days('2026-11-01', 40);
  assert.deepEqual(badgesFromHistory('2026-12-10', forty), [
    { days: 7, earnedOn: '2026-11-07' },
    { days: 30, earnedOn: '2026-11-30' },
  ]);
  assert.equal(dailyStreak('2026-12-10', forty), 40, 'and the streak itself comes back whole');
});

test('a milestone reached twice is still one badge, dated the first time', () => {
  const onOffOn = { ...days('2026-11-01', 8), ...days('2026-11-12', 8) };
  assert.deepEqual(badgesFromHistory('2026-11-19', onOffOn), [{ days: 7, earnedOn: '2026-11-07' }]);
});

test('six days of logging has not earned a badge yet', () => {
  assert.deepEqual(badgesFromHistory('2026-12-06', days('2026-12-01', 6)), []);
});

test('rebuilding finds nothing when nothing was logged', () => {
  assert.deepEqual(badgesFromHistory('2026-12-16', {}), []);
});

test('a zero-point day in the history stops the run', () => {
  const broken = run('2026-12-01', 1, 1, 1, 0, 1, 1, 1, 1);
  assert.deepEqual(badgesFromHistory('2026-12-08', broken), [], 'neither side reaches seven');
});

// MARK: Free trial

test('the trial counts whole days from the first launch', () => {
  assert.equal(daysBetween('2026-12-01', '2026-12-08'), 7);
  assert.equal(trialDaysLeft('2026-12-10', '2026-12-10'), TRIAL_DAYS, 'day one is the start day');
  assert.equal(trialDaysLeft('2026-12-10', '2026-12-16'), 1, 'last day of the trial');
  assert.equal(trialDaysLeft('2026-12-10', '2026-12-17'), 0, 'the free tier starts here');
  assert.equal(trialDaysLeft('2026-12-10', '2027-06-01'), 0, 'and never goes negative');
});

// MARK: Today's idea

test('the daily idea holds steady all day and moves on when shuffled', () => {
  const first = ideaIndex('2026-12-16', 36, 0);
  assert.equal(ideaIndex('2026-12-16', 36, 0), first, 'same day, same idea');
  assert.notEqual(ideaIndex('2026-12-17', 36, 0), first, 'a new day brings a new one');
  assert.equal(ideaIndex('2026-12-16', 36, 1), (first + 1) % 36, 'shuffle steps along');
});

test('the daily idea always lands inside the action list', () => {
  for (let i = 0; i < 400; i++) {
    const index = ideaIndex(addDays('2026-01-01', i), 36, i);
    assert.ok(index >= 0 && index < 36, `index ${index} out of range`);
  }
});
