import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

/** A row of tappable choices, one selected. */
export default function Chips<T extends string | number>({
  options,
  value,
  onChange,
  label = (o) => String(o),
  color = colors.accent,
}: {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  label?: (option: T) => string;
  color?: string;
}) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={String(option)}
            onPress={() => onChange(option)}
            style={[styles.chip, selected && { backgroundColor: color, borderColor: color }]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{label(option)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const hourLabel = (hour: number) => `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? 'AM' : 'PM'}`;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minWidth: 48,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: '#E5E5E5',
    backgroundColor: colors.card,
    alignItems: 'center',
  },
  text: { fontSize: 15, fontWeight: '700', color: colors.text },
  selectedText: { color: '#FFFFFF' },
});
