import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { ACTIONS, CATEGORIES, CATEGORY_EMOJI, type KarmaAction } from '../actions';
import { colors } from '../theme';

const SECTIONS = CATEGORIES.map((category) => ({
  title: `${CATEGORY_EMOJI[category]}  ${category}`,
  data: ACTIONS.filter((a) => a.category === category),
}));

/** The action list. One tap logs an action and closes the sheet. */
export default function LogScreen({ onLog, onClose }: { onLog: (a: KarmaAction) => void; onClose: () => void }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Log kindness</Text>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
          <Text style={styles.close}>Close</Text>
        </Pressable>
      </View>
      <SectionList
        sections={SECTIONS}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            onPress={() => onLog(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item.points} ${item.points === 1 ? 'point' : 'points'}`}
          >
            <Text style={styles.rowText}>{item.title}</Text>
            <Text style={styles.rowPoints}>+{item.points}</Text>
          </Pressable>
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  close: { fontSize: 16, color: colors.accent, fontWeight: '600' },
  section: { fontSize: 15, fontWeight: '700', color: colors.muted, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6, backgroundColor: colors.background },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, marginHorizontal: 16, marginBottom: 6, padding: 16, borderRadius: 12 },
  rowText: { flex: 1, fontSize: 16, color: colors.text },
  rowPoints: { fontSize: 16, fontWeight: '700', color: colors.accent, marginLeft: 12 },
});
