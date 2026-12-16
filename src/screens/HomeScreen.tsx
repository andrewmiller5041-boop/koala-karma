import { Pressable, StyleSheet, Text, View } from 'react-native';
import Celebration from '../components/Celebration';
import Koala from '../components/Koala';
import { colors } from '../theme';

type Props = {
  todayPoints: number;
  goal: number;
  streaks: { days: number; weeks: number; months: number };
  onLog: () => void;
  onHistory: () => void;
  onSettings: () => void;
  celebrating: boolean;
  onCelebrationEnd: () => void;
};

export default function HomeScreen({
  todayPoints,
  goal,
  streaks,
  onLog,
  onHistory,
  onSettings,
  celebrating,
  onCelebrationEnd,
}: Props) {
  const progress = Math.min(todayPoints / goal, 1);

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

      <Koala progress={progress} celebrate={celebrating} />

      <Text style={styles.points}>
        {todayPoints} / {goal} karma today
      </Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.caption}>
        {progress >= 1 ? 'Goal reached! Your koala is glowing.' : 'Every kind act makes your koala happier.'}
      </Text>

      <View style={styles.streaks}>
        <Streak label="Days" value={streaks.days} />
        <Streak label="Weeks" value={streaks.weeks} />
        <Streak label="Months" value={streaks.months} />
      </View>

      <View style={{ flex: 1 }} />

      <Pressable style={styles.logButton} onPress={onLog} accessibilityRole="button">
        <Text style={styles.logText}>+ Log karma</Text>
      </Pressable>

      {celebrating && <Celebration onDone={onCelebrationEnd} />}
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
  streaks: { flexDirection: 'row', gap: 28, marginTop: 24 },
  streak: { alignItems: 'center', minWidth: 64 },
  streakValue: { fontSize: 28, fontWeight: '700', color: colors.text },
  streakLabel: { fontSize: 13, color: colors.muted },
  logButton: { width: '100%', backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  logText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
