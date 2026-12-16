import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import type { Settings } from '../storage';
import { colors } from '../theme';

type Props = { settings: Settings; onChange: (s: Settings) => void; onBack: () => void };

export default function SettingsScreen({ settings, onChange, onBack }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>5 PM goal reminder</Text>
          <Switch
            value={settings.nudgesOn}
            onValueChange={(v) => onChange({ ...settings, nudgesOn: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Daily kindness idea (11 AM)</Text>
          <Switch
            value={settings.promptsOn}
            onValueChange={(v) => onChange({ ...settings, promptsOn: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>
      </View>
      <Text style={styles.footer}>{"The 5 PM reminder only appears when you're still under today's goal."}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8 },
  back: { fontSize: 16, color: colors.accent, fontWeight: '600', width: 50 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  card: { backgroundColor: colors.card, margin: 16, borderRadius: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  label: { fontSize: 16, color: colors.text, flex: 1, marginRight: 12 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 16 },
  footer: { color: colors.muted, marginHorizontal: 20 },
});
