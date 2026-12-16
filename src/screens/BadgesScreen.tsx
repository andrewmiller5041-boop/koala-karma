import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import BadgeMedal from '../components/BadgeMedal';
import Koala from '../components/Koala';
import { badgeName, keyToDate, upcomingMilestones } from '../engine';
import { OUTFITS, isOutfitUnlocked } from '../outfits';
import type { EarnedBadge } from '../storage';
import { colors } from '../theme';

/** Earned streak badges, plus the next few to work toward. */
export default function BadgesScreen({
  badges,
  currentStreak,
  outfit,
  onSelectOutfit,
  onBack,
}: {
  badges: EarnedBadge[];
  currentStreak: number;
  outfit: string;
  onSelectOutfit: (id: string) => void;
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

        <Text style={styles.section}>Dress up your koala</Text>
        <Text style={styles.intro}>Each badge unlocks a new outfit.</Text>
        <View style={[styles.grid, { marginTop: 10 }]}>
          {[{ id: 'none', name: 'No outfit', unlockDays: 0 }, ...OUTFITS].map((o) => {
            const unlocked = o.id === 'none' || isOutfitUnlocked(o, earned.map((b) => b.days));
            const selected = outfit === o.id;
            return (
              <Pressable
                key={o.id}
                disabled={!unlocked}
                onPress={() => onSelectOutfit(o.id)}
                style={[styles.tile, selected && styles.selectedTile, !unlocked && { opacity: 0.55 }]}
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled: !unlocked }}
                accessibilityLabel={unlocked ? o.name : `${o.name}, locked`}
              >
                <Koala progress={0.8} outfit={o.id} size={78} glow={false} />
                <Text style={styles.name}>{o.name}</Text>
                {unlocked ? (
                  <Text style={styles.sub}>{selected ? 'Wearing' : 'Tap to wear'}</Text>
                ) : (
                  <View style={styles.lockRow}>
                    <MaterialCommunityIcons name="lock" size={12} color={colors.muted} />
                    <Text style={styles.sub}>{badgeName(o.unlockDays)}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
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
  selectedTile: { borderColor: colors.accent, backgroundColor: '#FFF4E6' },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  name: { marginTop: 6, fontSize: 13, fontWeight: '700', color: colors.text, textAlign: 'center' },
  sub: { marginTop: 2, fontSize: 12, color: colors.muted },
});
