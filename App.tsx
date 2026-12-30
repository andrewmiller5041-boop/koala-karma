import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, Modal, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ACTIONS, SHARE_ACTION, type KarmaAction } from './src/actions';
import type { CelebrationInfo } from './src/components/Celebration';
import {
  MONTH_BONUS_POINTS,
  badgeName,
  badgesFromHistory,
  dailyStreak,
  dayKey,
  ideaIndex,
  isBadgeMilestone,
  isMonthMilestone,
  periodStreak,
  pointsByDay,
  trialDaysLeft,
  WEEKLY_GOAL,
  weekPoints,
  type LogEntry,
} from './src/engine';
import { cancelReminders, refreshReminders, requestPermission } from './src/notifications';
import { outfitForBadge } from './src/outfits';
import { UNLOCK_PRICE_FALLBACK, fetchUnlockPrice, purchaseUnlock, restorePurchases } from './src/purchases';
import { pickReaction } from './src/reactions';
import { shareApp } from './src/share';
import BadgesScreen from './src/screens/BadgesScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import HomeScreen, { type LastLog } from './src/screens/HomeScreen';
import LogScreen from './src/screens/LogScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import PaywallScreen from './src/screens/PaywallScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {
  DEFAULT_SETTINGS,
  loadBadges,
  loadCustomActions,
  loadEntries,
  loadSettings,
  loadStartDate,
  loadUnlocked,
  saveBadges,
  saveCustomActions,
  saveEntries,
  saveSettings,
  saveStartDate,
  saveUnlocked,
  type EarnedBadge,
  type Settings,
} from './src/storage';
import { colors } from './src/theme';

type Screen = 'home' | 'history' | 'settings' | 'badges' | 'paywall';

/** The last log, plus what it added, so Undo can take it all back. */
type UndoableLog = LastLog & { entryIds: string[]; badgeDays: number | null };

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [startKey, setStartKey] = useState(dayKey(new Date()));
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [customActions, setCustomActions] = useState<KarmaAction[]>([]);
  const [unlocked, setUnlocked] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [logOpen, setLogOpen] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationInfo | null>(null);
  const [lastLog, setLastLog] = useState<UndoableLog | null>(null);
  const [ideaShuffle, setIdeaShuffle] = useState(0);
  const [purchaseMessage, setPurchaseMessage] = useState<string | null>(null);
  // Development only: pretend the trial has run out, so the free tier can be seen
  // without waiting a week. Never reachable in a release build.
  const [devTrialOver, setDevTrialOver] = useState(false);
  // The store's own localized price, so a buyer outside the US is not shown dollars.
  const [unlockPrice, setUnlockPrice] = useState(UNLOCK_PRICE_FALLBACK);
  // Bumped when the app comes back to the foreground, so "today" stays current after midnight.
  const [now, setNow] = useState(() => new Date());

  // Load saved data on launch. The free trial starts the first time the app opens.
  useEffect(() => {
    (async () => {
      const [savedEntries, savedStart, savedSettings, savedBadges, savedCustom, savedUnlocked] = await Promise.all([
        loadEntries(),
        loadStartDate(),
        loadSettings(),
        loadBadges(),
        loadCustomActions(),
        loadUnlocked(),
      ]);
      setEntries(savedEntries);
      setSettings(savedSettings);
      setBadges(savedBadges);
      setCustomActions(savedCustom);
      setUnlocked(savedUnlocked);
      if (savedStart) {
        setStartKey(savedStart);
      } else {
        const today = dayKey(new Date());
        await saveStartDate(today);
        setStartKey(today);
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    fetchUnlockPrice()
      .then((price) => {
        if (price) setUnlockPrice(price);
      })
      .catch(() => {});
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
  const goal = settings.dailyGoal;
  const weeklyGoal = WEEKLY_GOAL;
  const thisWeekPoints = weekPoints(todayKey, points);
  const streaks = {
    days: dailyStreak(todayKey, points),
    weeks: periodStreak('week', todayKey, points),
    months: periodStreak('month', todayKey, points),
  };
  const trialLeft = trialDaysLeft(startKey, todayKey);
  /**
   * Free tier: once the trial is over and the app isn't unlocked, logging karma stays
   * free forever. Everything built on the streak waits behind the one-time unlock.
   */
  const limited = !unlocked && (trialLeft === 0 || (__DEV__ && devTrialOver));
  // Nothing in the free tier should be left on screen if the trial runs out mid-session.
  const visibleScreen: Screen = limited && (screen === 'history' || screen === 'badges') ? 'home' : screen;

  const allActions = useMemo(() => [...ACTIONS, ...customActions], [customActions]);
  const idea = allActions[ideaIndex(todayKey, allActions.length, ideaShuffle)];

  // Rebuild reminders whenever progress or settings change.
  useEffect(() => {
    if (!loaded || !settings.onboarded) return;
    if (limited) {
      cancelReminders().catch(() => {});
      return;
    }
    refreshReminders(todayPoints >= goal, settings).catch(() => {});
  }, [loaded, limited, todayPoints, goal, settings]);

  const updateSettings = useCallback((next: Settings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const logAction = useCallback(
    (action: KarmaAction) => {
      const date = new Date().toISOString();
      const added: LogEntry[] = [{ id: newId(), actionId: action.id, title: action.title, points: action.points, date }];

      // Did this log extend the streak to a badge milestone? The free tier keeps no
      // streak, so it earns no badge now; unlocking rebuilds them from these same entries.
      const streakBefore = dailyStreak(todayKey, points);
      const streakAfter = dailyStreak(todayKey, { ...points, [todayKey]: todayPoints + action.points });
      const newBadge =
        !limited && streakAfter > streakBefore && isBadgeMilestone(streakAfter) && !badges.some((b) => b.days === streakAfter)
          ? streakAfter
          : null;
      const monthMilestone = newBadge !== null && isMonthMilestone(newBadge);

      if (newBadge !== null) {
        const nextBadges = [...badges, { days: newBadge, earnedOn: todayKey }];
        setBadges(nextBadges);
        saveBadges(nextBadges);
      }
      if (monthMilestone) {
        added.push({ id: newId(), actionId: 'streak-bonus', title: `Bonus: ${badgeName(newBadge)}`, points: MONTH_BONUS_POINTS, date });
      }

      setEntries((prev) => {
        const next = [...prev, ...added];
        saveEntries(next);
        return next;
      });
      setNow(new Date());
      setLogOpen(false);
      setLastLog({
        key: Date.now(),
        title: action.title,
        points: action.points,
        reaction: pickReaction(action.category),
        entryIds: added.map((e) => e.id),
        badgeDays: newBadge,
      });

      // Pick the biggest celebration that applies to this log.
      const earned = added.reduce((sum, e) => sum + e.points, 0);
      const hitDailyGoal = !limited && todayPoints < goal && todayPoints + earned >= goal;
      const outfit = newBadge !== null ? outfitForBadge(newBadge) : undefined;
      const outfitLine = outfit ? ` New outfit unlocked: ${outfit.name}!` : '';
      let info: CelebrationInfo | null = null;
      if (monthMilestone) {
        info = {
          title: `${badgeName(newBadge)}!`,
          message: `Every day for ${newBadge} days. Here's +${MONTH_BONUS_POINTS} bonus karma!${outfitLine}`,
          big: true,
          badgeDays: newBadge,
        };
      } else if (newBadge !== null) {
        info = {
          title: 'New badge: 1-week streak!',
          message: `Seven days of karma in a row.${outfitLine}`,
          badgeDays: newBadge,
        };
      } else if (hitDailyGoal) {
        info = { title: 'Goal reached! 🎉', message: `${settings.koalaName} is so proud of you.` };
      }

      if (info) {
        setCelebration(info);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [todayKey, points, todayPoints, goal, badges, limited, settings.koalaName],
  );

  /** Takes back the last log, including any bonus and badge it earned. */
  const undoLast = useCallback(() => {
    if (!lastLog) return;
    const ids = new Set(lastLog.entryIds);
    setEntries((prev) => {
      const next = prev.filter((e) => !ids.has(e.id));
      saveEntries(next);
      return next;
    });
    if (lastLog.badgeDays !== null) {
      const removed = lastLog.badgeDays;
      const nextBadges = badges.filter((b) => b.days !== removed);
      setBadges(nextBadges);
      saveBadges(nextBadges);
      if (outfitForBadge(removed)?.id === settings.outfit) updateSettings({ ...settings, outfit: 'none' });
    }
    setCelebration(null);
    setLastLog(null);
  }, [lastLog, badges, settings, updateSettings]);

  /**
   * Share the app with a friend. The karma is logged like any other action, but only
   * after the share sheet reports a real share, so dismissing it earns nothing.
   */
  const shareWithFriend = useCallback(async () => {
    try {
      if (await shareApp()) logAction(SHARE_ACTION);
    } catch {
      // No share sheet available (the web preview has none). Nothing to log.
    }
  }, [logAction]);

  const dismissLastLog = useCallback(() => setLastLog(null), []);
  const endCelebration = useCallback(() => setCelebration(null), []);

  const removeEntry = (id: string) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveEntries(next);
      return next;
    });
  };

  const addCustom = (action: KarmaAction) => {
    const next = [...customActions, action];
    setCustomActions(next);
    saveCustomActions(next);
  };

  const removeCustom = (id: string) => {
    const next = customActions.filter((a) => a.id !== id);
    setCustomActions(next);
    saveCustomActions(next);
  };

  const finishOnboarding = async (next: Settings) => {
    updateSettings(next);
    try {
      await requestPermission();
    } catch {
      // Reminders are optional; the app still works without them.
    }
  };

  /**
   * Hands back every badge the logged history already earned, which is how a long
   * stretch of free logging turns into a real streak the moment the user unlocks.
   * Badges are kept once earned, so this only ever adds. Past month bonuses are not
   * paid out retroactively, since that would rewrite points in weeks already counted.
   */
  const restoreEarnedBadges = useCallback(() => {
    const merged = [...badges];
    for (const badge of badgesFromHistory(todayKey, points)) {
      if (!merged.some((b) => b.days === badge.days)) merged.push(badge);
    }
    if (merged.length === badges.length) return;
    merged.sort((a, b) => a.days - b.days);
    setBadges(merged);
    saveBadges(merged);

    const streak = dailyStreak(todayKey, points);
    const best = merged[merged.length - 1];
    setCelebration({
      title: streak > 0 ? `Welcome back, ${streak} day streak!` : 'Your badges were waiting!',
      message: `${settings.koalaName} counted every kind thing you logged. ${badgeName(best.days)} unlocked!`,
      big: true,
      badgeDays: best.days,
    });
  }, [badges, points, todayKey, settings.koalaName]);

  const unlock = async () => {
    setPurchaseMessage(null);
    try {
      if (await purchaseUnlock()) {
        setUnlocked(true);
        saveUnlocked(true);
        setScreen('home');
        restoreEarnedBadges();
      }
    } catch {
      setPurchaseMessage("Purchases aren't available right now. Please try again later.");
    }
  };

  const restore = async () => {
    setPurchaseMessage(null);
    try {
      if (await restorePurchases()) {
        setUnlocked(true);
        saveUnlocked(true);
        setScreen('home');
        restoreEarnedBadges();
      } else {
        setPurchaseMessage('No previous purchase was found for this Apple ID.');
      }
    } catch {
      setPurchaseMessage("Purchases aren't available right now. Please try again later.");
    }
  };

  let content;
  if (!loaded) {
    content = (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (!settings.onboarded) {
    content = <OnboardingScreen initial={settings} unlockPrice={unlockPrice} onFinish={finishOnboarding} />;
  } else {
    content = (
      <>
        {visibleScreen === 'home' && (
          <HomeScreen
            koalaName={settings.koalaName}
            outfit={settings.outfit}
            limited={limited}
            todayPoints={todayPoints}
            goal={goal}
            weekPoints={thisWeekPoints}
            weeklyGoal={weeklyGoal}
            streaks={streaks}
            badgeCount={badges.length}
            idea={idea}
            lastLog={lastLog}
            celebration={celebration}
            onLog={() => setLogOpen(true)}
            onLogIdea={() => logAction(idea)}
            onShuffleIdea={() => setIdeaShuffle((n) => n + 1)}
            onUndo={undoLast}
            onDismissLastLog={dismissLastLog}
            onHistory={() => setScreen('history')}
            onSettings={() => setScreen('settings')}
            onBadges={() => setScreen('badges')}
            onUnlock={() => setScreen('paywall')}
            onShare={shareWithFriend}
            onCelebrationEnd={endCelebration}
          />
        )}
        {visibleScreen === 'paywall' && (
          <PaywallScreen
            koalaName={settings.koalaName}
            outfit={settings.outfit}
            unlockPrice={unlockPrice}
            message={purchaseMessage}
            onUnlock={unlock}
            onRestore={restore}
            onClose={() => setScreen('home')}
          />
        )}
        {visibleScreen === 'badges' && (
          <BadgesScreen
            badges={badges}
            currentStreak={streaks.days}
            outfit={settings.outfit}
            onSelectOutfit={(outfit) => updateSettings({ ...settings, outfit })}
            onBack={() => setScreen('home')}
          />
        )}
        {visibleScreen === 'history' && <HistoryScreen entries={entries} onRemove={removeEntry} onBack={() => setScreen('home')} />}
        {visibleScreen === 'settings' && (
          <SettingsScreen
            settings={settings}
            customActions={customActions}
            unlocked={unlocked}
            unlockPrice={unlockPrice}
            limited={limited}
            trialDaysLeft={trialLeft}
            message={purchaseMessage}
            onChange={updateSettings}
            onRemoveCustom={removeCustom}
            onShare={shareWithFriend}
            onUnlock={() => setScreen('paywall')}
            dev={
              __DEV__
                ? {
                    trialOver: devTrialOver,
                    onToggleTrialOver: () => setDevTrialOver((on) => !on),
                    onClearUnlock: () => {
                      setUnlocked(false);
                      saveUnlocked(false);
                      setBadges([]);
                      saveBadges([]);
                    },
                  }
                : null
            }
            onRestore={restore}
            onBack={() => setScreen('home')}
          />
        )}

        <Modal visible={logOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setLogOpen(false)}>
          <LogScreen
            customActions={customActions}
            onLog={logAction}
            onAddCustom={addCustom}
            onClose={() => setLogOpen(false)}
          />
        </Modal>
      </>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="dark" />
        {content}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
});
