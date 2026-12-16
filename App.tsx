import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, Modal, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { KarmaAction } from './src/actions';
import { dailyStreak, dayKey, goalFor, periodStreak, pointsByDay, type LogEntry } from './src/engine';
import { refreshReminders, requestPermission } from './src/notifications';
import HistoryScreen from './src/screens/HistoryScreen';
import HomeScreen from './src/screens/HomeScreen';
import LogScreen from './src/screens/LogScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {
  DEFAULT_SETTINGS,
  loadEntries,
  loadSettings,
  loadStartDate,
  saveEntries,
  saveSettings,
  saveStartDate,
  type Settings,
} from './src/storage';
import { colors } from './src/theme';

type Screen = 'home' | 'history' | 'settings';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [startKey, setStartKey] = useState(dayKey(new Date()));
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [screen, setScreen] = useState<Screen>('home');
  const [logOpen, setLogOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  // Bumped when the app comes back to the foreground, so "today" stays current after midnight.
  const [now, setNow] = useState(() => new Date());

  // Load saved data on launch. On first launch, remember the start day and ask for notifications.
  useEffect(() => {
    (async () => {
      const [savedEntries, savedStart, savedSettings] = await Promise.all([
        loadEntries(),
        loadStartDate(),
        loadSettings(),
      ]);
      setEntries(savedEntries);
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
      const entry: LogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        actionId: action.id,
        title: action.title,
        points: action.points,
        date: new Date().toISOString(),
      };
      setEntries((prev) => {
        const next = [...prev, entry];
        saveEntries(next);
        return next;
      });
      setNow(new Date());
      setLogOpen(false);

      // Celebrate the moment this log takes today's points to the goal.
      if (todayPoints < goal && todayPoints + action.points >= goal) {
        setCelebrating(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    },
    [todayPoints, goal],
  );

  const endCelebration = useCallback(() => setCelebrating(false), []);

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
            streaks={streaks}
            onLog={() => setLogOpen(true)}
            onHistory={() => setScreen('history')}
            onSettings={() => setScreen('settings')}
            celebrating={celebrating}
            onCelebrationEnd={endCelebration}
          />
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
