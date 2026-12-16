import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ACTIONS, CATEGORIES, CATEGORY_STYLE, type Category, type IconName, type KarmaAction } from '../actions';
import Chips from '../components/Chips';
import { colors } from '../theme';

/**
 * "Log karma": pick a category tile at the top, then tap an action tile below
 * to log it. Logging closes the sheet.
 */
export default function LogScreen({
  customActions,
  onLog,
  onAddCustom,
  onClose,
}: {
  customActions: KarmaAction[];
  onLog: (a: KarmaAction) => void;
  onAddCustom: (a: KarmaAction) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState<Category>('Kindness');
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPoints, setNewPoints] = useState(1);
  const { color } = CATEGORY_STYLE[category];
  const actions = [...ACTIONS, ...customActions].filter((a) => a.category === category);

  const saveCustom = () => {
    const title = newTitle.trim();
    if (!title) return;
    onAddCustom({ id: `custom-${Date.now()}`, title, category, points: newPoints, icon: 'star' });
    setNewTitle('');
    setNewPoints(1);
    setAdding(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Log karma</Text>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
          <Text style={styles.close}>Close</Text>
        </Pressable>
      </View>

      <View style={styles.categoryRow}>
        {CATEGORIES.map((c) => {
          const selected = c === category;
          const style = CATEGORY_STYLE[c];
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.tile, styles.categoryTile, selected && { borderColor: style.color, backgroundColor: `${style.color}14` }]}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
            >
              <IconBadge icon={style.icon} color={style.color} size={44} />
              <Text style={styles.categoryLabel}>{c}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {actions.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => onLog(action)}
            style={({ pressed }) => [styles.tile, styles.actionTile, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${action.title}, ${action.points} ${action.points === 1 ? 'point' : 'points'}`}
          >
            <IconBadge icon={action.icon} color={color} size={40} />
            <Text style={styles.actionLabel}>{action.title}</Text>
            <Text style={[styles.points, { color }]}>+{action.points}</Text>
          </Pressable>
        ))}

        {adding ? (
          <View style={[styles.tile, styles.addForm]}>
            <Text style={styles.addTitle}>Add your own {category.toLowerCase()} action</Text>
            <TextInput
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="For example: Bake cookies for a neighbor"
              placeholderTextColor={colors.muted}
              style={styles.input}
              maxLength={60}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={saveCustom}
            />
            <Text style={styles.addLabel}>Points</Text>
            <Chips options={[1, 2, 5]} value={newPoints} onChange={setNewPoints} color={color} />
            <View style={styles.addButtons}>
              <Pressable onPress={() => setAdding(false)} hitSlop={8} accessibilityRole="button">
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={saveCustom}
                style={[styles.save, { backgroundColor: newTitle.trim() ? color : '#D5D5D5' }]}
                accessibilityRole="button"
              >
                <Text style={styles.saveText}>Add</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={() => setAdding(true)}
            style={({ pressed }) => [styles.tile, styles.actionTile, styles.addTile, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="plus" size={32} color={color} />
            <Text style={[styles.actionLabel, { color }]}>Add your own</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

/** A coloured rounded tile with a white icon. */
function IconBadge({ icon, color, size }: { icon: IconName; color: string; size: number }) {
  return (
    <View style={[styles.badge, { width: size * 1.3, height: size, backgroundColor: color, borderRadius: size * 0.28 }]}>
      <MaterialCommunityIcons name={icon} size={size * 0.6} color="#FFFFFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  close: { fontSize: 16, color: colors.accent, fontWeight: '600' },

  // Shared tile look: white card, light border, thicker bottom edge.
  tile: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    alignItems: 'center',
  },

  categoryRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  categoryTile: { flex: 1, paddingVertical: 14 },
  categoryLabel: { marginTop: 10, fontSize: 15, fontWeight: '700', color: colors.text },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, padding: 16, paddingBottom: 40 },
  actionTile: { width: '48.5%', paddingVertical: 16, paddingHorizontal: 10 },
  actionLabel: { marginTop: 10, fontSize: 14, fontWeight: '700', color: colors.text, textAlign: 'center' },
  points: { marginTop: 4, fontSize: 14, fontWeight: '700' },
  pressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },

  badge: { alignItems: 'center', justifyContent: 'center' },

  addTile: { justifyContent: 'center', borderStyle: 'dashed', minHeight: 120 },
  addForm: { width: '100%', padding: 16, alignItems: 'stretch' },
  addTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  addLabel: { marginTop: 12, marginBottom: 8, fontSize: 13, fontWeight: '700', color: colors.muted },
  input: {
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  addButtons: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 16, marginTop: 14 },
  cancel: { fontSize: 15, fontWeight: '700', color: colors.muted },
  save: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 20 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
