import { Pressable, StyleSheet, Text, View } from 'react-native';
import Koala from '../components/Koala';
import { UNLOCK_PRICE } from '../purchases';
import { colors } from '../theme';

/** Shown when the free trial has ended and the app isn't unlocked yet. */
export default function PaywallScreen({
  koalaName,
  outfit,
  message,
  onUnlock,
  onRestore,
}: {
  koalaName: string;
  outfit: string;
  message: string | null;
  onUnlock: () => void;
  onRestore: () => void;
}) {
  return (
    <View style={styles.container}>
      <Koala progress={0.4} outfit={outfit} size={240} />
      <Text style={styles.title}>{koalaName} wants to keep going with you</Text>
      <Text style={styles.body}>
        Your free week is over. Unlock Koala Karma forever with a one-time purchase. No subscription.
      </Text>
      <View style={styles.list}>
        {['Your karma, streaks and badges are all saved', 'Daily reminders and karma ideas', 'Every future update'].map((line) => (
          <Text key={line} style={styles.item}>
            ✓ {line}
          </Text>
        ))}
      </View>
      {message && <Text style={styles.message}>{message}</Text>}
      <View style={{ flex: 1 }} />
      <Pressable style={styles.button} onPress={onUnlock} accessibilityRole="button">
        <Text style={styles.buttonText}>Unlock for {UNLOCK_PRICE}</Text>
      </Pressable>
      <Pressable onPress={onRestore} hitSlop={10} accessibilityRole="button" style={{ marginTop: 14 }}>
        <Text style={styles.link}>Restore purchase</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
  body: { fontSize: 16, color: colors.muted, textAlign: 'center', marginTop: 10 },
  list: { marginTop: 18, gap: 8, alignSelf: 'stretch', paddingHorizontal: 12 },
  item: { fontSize: 16, color: colors.text, fontWeight: '600' },
  message: { marginTop: 14, color: '#E0405F', textAlign: 'center' },
  button: { width: '100%', backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  link: { color: colors.accent, fontSize: 15, fontWeight: '700' },
});
