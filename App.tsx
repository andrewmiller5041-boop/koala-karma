import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, Modal, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { KarmaAction } from './src/actions';
import type { CelebrationInfo } from './src/components/Celebration';
import {
  MONTH_BONUS_POINTS,
  badgeName,
  dailyStreak,
  dayKey,
  goalFor,
  isBadgeMilestone,
  isMonthMilestone,
  periodStreak,
  pointsByDay,
  weekPoints,
  weeklyGoalFor,
  type LogEntry,
} from './src/engine';
import { refreshReminders, requestPermission } from './src/notifications';
import BadgesScreen from './src/screens/BadgesScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import HomeScreen from './src/screens/HomeScreen';
import LogScreen from './src/screens/LogScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {
  DEFAULT_SETTINGS,
  loadBadges,
  loadEntries,
  loadSettings,
  loadStartDate,
  saveBadges,
  saveEntries,
  saveSettings,
  saveStartDate,
  type EarnedBadge,
  type Settings,
} from './src/storage';
import { colors } from './src/theme';

type Screen = 'home' | 'history' | 'settings' | 'badges';

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [startKey, setStartKey] = useState(dayKey(new Date()));
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [screen, setScreen] = useState<Screen>('home');
  const [logOpen, setLogOpen] = useState(false);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [celebration, setCelebration] = useState<CelebrationInfo | null>(null);
  // Bumped when the app comes back to the foreground, so "today" stays current after midnight.
  const [now, setNow] = useState(() => new Date());

  // Load saved data on launch. On first launch, remember the start day and ask for notifications.
  useEffect(() => {
    (async () => {
      const [savedEntries, savedStart, savedSettings, savedBadges] = await Promise.all([
        loadEntries(),
        loadStartDate(),
        loadSettings(),
        loadBadges(),
      ]);
      setEntries(savedEntries);
      setBadges(savedBadges);
      setSettings(savedSettings);
      if (savedStart) {
        setStartKey(savedStart);
      } else {
        const today = dayKey(new Date());
        await saveStartDate(today);
        setStartKey(today);
        try {
          await requestPermission();
        } catch {
          // Reminders are optional; the app still works without them.
        }
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    return () => sub.remove();
  }, []);

  const todayKey = dayKey(now);
  const points = useMemo(() => pointsByDay(entries), [entries]);
  const todayPoints = points[todayKey] ?? 0;
  const goal = goalFor(todayKey, startKey, points);
  const weeklyGoal = weeklyGoalFor(todayKey, startKey);
  const thisWeekPoints = weekPoints(todayKey, points);
  const streaks = {
    days: dailyStreak(todayKey, points),
    weeks: periodStreak('week', todayKey, points),
    months: periodStreak('month', todayKey, points),
  };

  // Rebuild reminders whenever progress or settings change.
  useEffect(() => {
    if (!loaded) return;
    refreshReminders(todayPoints >= goal, settings).catch(() => {});
  }, [loaded, todayPoints, goal, settings]);

  const logAction = useCallback(
    (action: KarmaAction) => {
      const date = new Date().toISOString();
      const added: LogEntry[] = [
        { id: newId(), actionId: action.id, title: action.title, points: action.points, date },
      ];

      // Did this log extend the streak to a badge milestone?
      const streakBefore = dailyStreak(todayKey, points);
      const streakAfter = dailyStreak(todayKey, { ...points, [todayKey]: todayPoints + action.points });
      const newBadge =
        streakAfter > streakBefore && isBadgeMilestone(streakAfter) && !badges.some((b) => b.days === streakAfter)
          ? streakAfter
          : null;
      const monthMilestone = newBadge !== null && isMonthMilestone(newBadge);

      if (newBadge !== null) {
        const nextBadges = [...badges, { days: newBadge, earnedOn: todayKey }];
        setBadges(nextBadges);
        saveBadges(nextBadges);
      }
      if (monthMilestone) {
        added.push({
          id: newId(),
          actionId: 'streak-bonus',
          title: `Bonus: ${badgeName(newBadge)}`,
          points: MONTH_BONUS_POINTS,
          date,
        });
      }

      setEntries((prev) => {
        const next = [...prev, ...added];
        saveEntries(next);
        return next;
      });
      setNow(new Date());
      setLogOpen(false);

      // Pick the biggest celebration that applies to this log.
      const earned = added.reduce((sum, e) => sum + e.points, 0);
      const hitDailyGoal = todayPoints < goal && todayPoints + earned >= goal;
      let info: CelebrationInfo | null = null;
      if (monthMilestone) {
        info = {
          title: `${badgeName(newBadge)}!`,
          message: `Every day for ${newBadge} days. Here's +${MONTH_BONUS_POINTS} bonus karma!`,
          big: true,
          badgeDays: newBadge,
        };
      } else if (newBadge !== null) {
        info = {
          title: 'New badge: 1-week streak!',
          message: 'Seven days of karma in a row. Keep it going!',
          badgeDays: newBadge,
        };
      } else if (hitDailyGoal) {
        info = { title: 'Goal reached! 🎉', message: 'Your koala is so proud of you.' };
      }
      if (info) {
        setCelebration(info);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    },
    [todayKey, points, todayPoints, goal, badges],
  );

  const endCelebration = useCallback(() => setCelebration(null), []);

  const updateSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
  };

  if (!loaded) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="dark" />
        {screen === 'home' && (
          <HomeScreen
            todayPoints={todayPoints}
            goal={goal}
            weekPoints={thisWeekPoints}
            weeklyGoal={weeklyGoal}
            badgeCount={badges.length}
            onBadges={() => setScreen('badges')}
            streaks={streaks}
            onLog={() => setLogOpen(true)}
            onHistory={() => setScreen('history')}
            onSettings={() => setScreen('settings')}
            celebration={celebration}
            onCelebrationEnd={endCelebration}
          />
        )}
        {screen === 'badges' && (
          <BadgesScreen badges={badges} currentStreak={streaks.days} onBack={() => setScreen('home')} />
        )}
        {screen === 'history' && <HistoryScreen entries={entries} onBack={() => setScreen('home')} />}
        {screen === 'settings' && (
          <SettingsScreen settings={settings} onChange={updateSettings} onBack={() => setScreen('home')} />
        )}

        <Modal
          visible={logOpen}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setLogOpen(false)}
        >
          <LogScreen onLog={logAction} onClose={() => setLogOpen(false)} />
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
});
