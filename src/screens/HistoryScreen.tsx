import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { dayKey, keyToDate, type LogEntry } from '../engine';
import { colors } from '../theme';

/** Past days, newest first, with total points and what was logged. Entries can be removed. */
export default function HistoryScreen({
  entries,
  onBack,
  onRemove,
}: {
  entries: LogEntry[];
  onBack: () => void;
  onRemove: (id: string) => void;
}) {
  const byDay = new Map<string, LogEntry[]>();
  for (const e of entries) {
    const key = dayKey(new Date(e.date));
    byDay.set(key, [...(byDay.get(key) ?? []), e]);
  }
  const sections = [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([key, data]) => ({
      title: keyToDate(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      total: data.reduce((sum, e) => sum + e.points, 0),
      data,
    }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>History</Text>
        <View style={{ width: 50 }} />
      </View>
      {sections.length === 0 ? (
        <Text style={styles.empty}>Nothing logged yet. Your koala is ready when you are!</Text>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionRow}>
              <Text style={styles.section}>{section.title}</Text>
              <Text style={styles.section}>{section.total} pts</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.rowText}>{item.title}</Text>
              <Text style={styles.rowPoints}>+{item.points}</Text>
              <Pressable
                onPress={() => onRemove(item.id)}
                hitSlop={10}
                style={styles.remove}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.title}`}
              >
                <MaterialCommunityIcons name="delete-outline" size={20} color={colors.muted} />
              </Pressable>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8 },
  back: { fontSize: 16, color: colors.accent, fontWeight: '600', width: 50 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, paddingHorizontal: 30 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6, backgroundColor: colors.background },
  section: { fontSize: 15, fontWeight: '700', color: colors.muted },
  remove: { marginLeft: 12 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, marginHorizontal: 16, marginBottom: 6, padding: 14, borderRadius: 12 },
  rowText: { flex: 1, fontSize: 15, color: colors.text },
  rowPoints: { fontSize: 15, fontWeight: '700', color: colors.accent },
});
