import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import BadgeMedal from '../components/BadgeMedal';
import { badgeName, keyToDate, upcomingMilestones } from '../engine';
import type { EarnedBadge } from '../storage';
import { colors } from '../theme';

/** Earned streak badges, plus the next few to work toward. */
export default function BadgesScreen({
  badges,
  currentStreak,
  onBack,
}: {
  badges: EarnedBadge[];
  currentStreak: number;
  onBack: () => void;
}) {
  const earned = [...badges].sort((a, b) => a.days - b.days);
  const upcoming = upcomingMilestones(
    earned.map((b) => b.days),
    3,
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Badges</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.intro}>
          Log karma every day to build your streak. Badges unlock at 7 days, 1 month, 2 months, 3 months, then every
          month after. Month badges also earn bonus karma.
        </Text>

        <Text style={styles.section}>Earned</Text>
        {earned.length === 0 ? (
          <Text style={styles.empty}>No badges yet. Your first one is 7 days away!</Text>
        ) : (
          <View style={styles.grid}>
            {earned.map((b) => (
              <View key={b.days} style={styles.tile}>
                <BadgeMedal days={b.days} />
                <Text style={styles.name}>{badgeName(b.days)}</Text>
                <Text style={styles.sub}>
                  {keyToDate(b.earnedOn).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.section}>Up next</Text>
        <View style={styles.grid}>
          {upcoming.map((days) => (
            <View key={days} style={styles.tile}>
              <BadgeMedal days={days} locked />
              <Text style={styles.name}>{badgeName(days)}</Text>
              <Text style={styles.sub}>
                {Math.max(days - currentStreak, 0)} {days - currentStreak === 1 ? 'day' : 'days'} to go
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8 },
  back: { fontSize: 16, color: colors.accent, fontWeight: '600', width: 50 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  intro: { color: colors.muted, marginHorizontal: 20, marginTop: 8 },
  section: { fontSize: 15, fontWeight: '700', color: colors.muted, marginHorizontal: 20, marginTop: 20, marginBottom: 8 },
  empty: { color: colors.muted, marginHorizontal: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16 },
  tile: {
    width: '31%',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E5E5E5',
    borderRadius: 18,
  },
  name: { marginTop: 6, fontSize: 13, fontWeight: '700', color: colors.text, textAlign: 'center' },
  sub: { marginTop: 2, fontSize: 12, color: colors.muted },
});
