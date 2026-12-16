import { Pressable, StyleSheet, Text, View } from 'react-native';
import Celebration, { type CelebrationInfo } from '../components/Celebration';
import Koala from '../components/Koala';
import { colors } from '../theme';

type Props = {
  todayPoints: number;
  goal: number;
  weekPoints: number;
  weeklyGoal: number;
  badgeCount: number;
  onBadges: () => void;
  streaks: { days: number; weeks: number; months: number };
  onLog: () => void;
  onHistory: () => void;
  onSettings: () => void;
  celebration: CelebrationInfo | null;
  onCelebrationEnd: () => void;
};

export default function HomeScreen({
  todayPoints,
  goal,
  weekPoints,
  weeklyGoal,
  badgeCount,
  onBadges,
  streaks,
  onLog,
  onHistory,
  onSettings,
  celebration,
  onCelebrationEnd,
}: Props) {
  const progress = Math.min(todayPoints / goal, 1);
  const weekProgress = Math.min(weekPoints / weeklyGoal, 1);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={onHistory} hitSlop={12} accessibilityRole="button">
          <Text style={styles.topLink}>History</Text>
        </Pressable>
        <Text style={styles.title}>Koala Karma</Text>
        <Pressable onPress={onSettings} hitSlop={12} accessibilityRole="button">
          <Text style={styles.topLink}>Settings</Text>
        </Pressable>
      </View>

      <Koala progress={progress} celebrate={celebration !== null} />

      <Text style={styles.points}>
        {todayPoints} / {goal} karma today
      </Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.caption}>
        {progress >= 1 ? 'Goal reached! Your koala is glowing.' : 'Every kind act makes your koala happier.'}
      </Text>

      <View style={styles.week}>
        <View style={styles.weekRow}>
          <Text style={styles.weekLabel}>This week</Text>
          <Text style={styles.weekLabel}>
            {weekPoints} / {weeklyGoal} karma{weekProgress >= 1 ? ' ✓' : ''}
          </Text>
        </View>
        <View style={styles.weekTrack}>
          <View style={[styles.weekFill, { width: `${weekProgress * 100}%` }]} />
        </View>
      </View>

      <View style={styles.streaks}>
        <Streak label="Days" value={streaks.days} />
        <Streak label="Weeks" value={streaks.weeks} />
        <Streak label="Months" value={streaks.months} />
      </View>

      <Pressable onPress={onBadges} style={styles.badgesButton} accessibilityRole="button">
        <Text style={styles.badgesText}>
          🏅 Badges{badgeCount > 0 ? ` (${badgeCount})` : ''}
        </Text>
      </Pressable>

      <View style={{ flex: 1 }} />

      <Pressable style={styles.logButton} onPress={onLog} accessibilityRole="button">
        <Text style={styles.logText}>+ Log karma</Text>
      </Pressable>

      {celebration && <Celebration info={celebration} onDone={onCelebrationEnd} />}
    </View>
  );
}

function Streak({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.streak}>
      <Text style={styles.streakValue}>{value}</Text>
      <Text style={styles.streakLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  topBar: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  topLink: { fontSize: 16, color: colors.accent, fontWeight: '600' },
  points: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: 4 },
  barTrack: { width: '80%', height: 10, borderRadius: 5, backgroundColor: colors.border, marginTop: 10, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: colors.accent },
  caption: { marginTop: 8, color: colors.muted },
  week: { width: '80%', marginTop: 18 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekLabel: { fontSize: 14, fontWeight: '600', color: colors.muted },
  weekTrack: { height: 8, borderRadius: 4, backgroundColor: colors.border, marginTop: 6, overflow: 'hidden' },
  weekFill: { height: '100%', backgroundColor: '#3CC46B' },
  streaks: { flexDirection: 'row', gap: 28, marginTop: 18 },
  badgesButton: { marginTop: 14, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#FFF1DC' },
  badgesText: { fontSize: 15, fontWeight: '700', color: colors.accent },
  streak: { alignItems: 'center', minWidth: 64 },
  streakValue: { fontSize: 28, fontWeight: '700', color: colors.text },
  streakLabel: { fontSize: 13, color: colors.muted },
  logButton: { width: '100%', backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  logText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
