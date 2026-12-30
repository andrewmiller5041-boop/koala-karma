import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Koala from '../components/Koala';
import { colors } from '../theme';

/**
 * The unlock screen, opened from the free tier or from Settings.
 *
 * Logging karma stays free forever after the trial, so this is never a wall.
 * It can always be closed, and it says plainly what the unlock adds.
 */
export default function PaywallScreen({
  koalaName,
  outfit,
  unlockPrice,
  message,
  onUnlock,
  onRestore,
  onClose,
}: {
  koalaName: string;
  outfit: string;
  /** The store's own localized price, or the fallback until it loads. */
  unlockPrice: string;
  message: string | null;
  onUnlock: () => void;
  onRestore: () => void;
  onClose: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Koala progress={0.95} outfit={outfit} size={220} />
        <Text style={styles.title}>{koalaName} has more to give</Text>
        <Text style={styles.body}>
          Keep logging karma for free, as much as you like. Unlock once to get the rest, forever. No subscription.
        </Text>
        <View style={styles.list}>
          {[
            'Daily and weekly goals, with a celebration when you hit them',
            'Your streak, counted day by day',
            'Badges at 1 week, 1 month and beyond, plus the outfits they unlock',
            'Your full karma history',
            'Cheerful reminders and a daily karma idea',
            'Every future update',
          ].map((line) => (
            <Text key={line} style={styles.item}>
              ✓ {line}
            </Text>
          ))}
        </View>
        <Text style={styles.note}>
          Everything you have logged is saved, so your streak and badges pick up right where your kindness left off.
        </Text>
        {message && <Text style={styles.message}>{message}</Text>}
      </ScrollView>

      <View style={styles.bottom}>
        <Pressable style={styles.button} onPress={onUnlock} accessibilityRole="button">
          <Text style={styles.buttonText}>Unlock for {unlockPrice}</Text>
        </Pressable>
        <Pressable onPress={onRestore} hitSlop={10} accessibilityRole="button" style={{ marginTop: 14 }}>
          <Text style={styles.link}>Restore purchase</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8 },
  back: { fontSize: 16, color: colors.accent, fontWeight: '600', width: 50 },
  scroll: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
  body: { fontSize: 16, color: colors.muted, textAlign: 'center', marginTop: 10 },
  list: { marginTop: 18, gap: 8, alignSelf: 'stretch' },
  item: { fontSize: 15, color: colors.text, fontWeight: '600' },
  note: { fontSize: 14, color: colors.muted, marginTop: 16, textAlign: 'center' },
  message: { marginTop: 14, color: '#E0405F', textAlign: 'center' },
  bottom: { paddingHorizontal: 24, paddingBottom: 16, alignItems: 'center' },
  button: { width: '100%', backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  link: { color: colors.accent, fontSize: 15, fontWeight: '700' },
});
