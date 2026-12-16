import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { CATEGORY_STYLE, type KarmaAction } from '../actions';
import Chips, { hourLabel } from '../components/Chips';
import { DAILY_GOAL_OPTIONS } from '../engine';
import { UNLOCK_PRICE } from '../purchases';
import type { Settings } from '../storage';
import { colors } from '../theme';

type Props = {
  settings: Settings;
  customActions: KarmaAction[];
  unlocked: boolean;
  trialDaysLeft: number;
  onChange: (s: Settings) => void;
  onRemoveCustom: (id: string) => void;
  onRestore: () => void;
  onUnlock: () => void;
  onBack: () => void;
};

const NUDGE_HOURS = [15, 16, 17, 18, 19, 20];
const PROMPT_HOURS = [8, 9, 10, 11, 12];

export default function SettingsScreen(props: Props) {
  const { settings, onChange } = props;
  const [name, setName] = useState(settings.koalaName);
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={props.onBack} hitSlop={12} accessibilityRole="button">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.section}>Your koala</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onEndEditing={() => set({ koalaName: name.trim() || settings.koalaName })}
            onBlur={() => set({ koalaName: name.trim() || settings.koalaName })}
            style={styles.input}
            maxLength={20}
          />
        </View>

        <Text style={styles.section}>Daily goal</Text>
        <View style={styles.card}>
          <Chips options={DAILY_GOAL_OPTIONS} value={settings.dailyGoal} onChange={(dailyGoal) => set({ dailyGoal })} />
          <Text style={styles.hint}>Karma points per day. Pick what feels doable.</Text>
        </View>

        <Text style={styles.section}>Reminders</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Goal reminder</Text>
            <Switch value={settings.nudgesOn} onValueChange={(nudgesOn) => set({ nudgesOn })} trackColor={{ true: colors.accent }} />
          </View>
          {settings.nudgesOn && (
            <Chips options={NUDGE_HOURS} value={settings.nudgeHour} label={hourLabel} onChange={(nudgeHour) => set({ nudgeHour })} />
          )}
          <Text style={styles.hint}>Only sent when you&apos;re still under today&apos;s goal.</Text>

          <View style={[styles.row, { marginTop: 16 }]}>
            <Text style={styles.label}>Daily karma idea</Text>
            <Switch value={settings.promptsOn} onValueChange={(promptsOn) => set({ promptsOn })} trackColor={{ true: colors.accent }} />
          </View>
          {settings.promptsOn && (
            <Chips options={PROMPT_HOURS} value={settings.promptHour} label={hourLabel} onChange={(promptHour) => set({ promptHour })} />
          )}
        </View>

        <Text style={styles.section}>My actions</Text>
        <View style={styles.card}>
          {props.customActions.length === 0 ? (
            <Text style={styles.hint}>Add your own actions with &quot;Add your own&quot; on the Log karma screen.</Text>
          ) : (
            props.customActions.map((a) => (
              <View key={a.id} style={styles.actionRow}>
                <View style={[styles.dot, { backgroundColor: CATEGORY_STYLE[a.category].color }]} />
                <Text style={styles.actionText}>
                  {a.title} (+{a.points})
                </Text>
                <Pressable onPress={() => props.onRemoveCustom(a.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remove ${a.title}`}>
                  <MaterialCommunityIcons name="delete-outline" size={20} color={colors.muted} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        <Text style={styles.section}>Koala Karma</Text>
        <View style={styles.card}>
          {props.unlocked ? (
            <Text style={styles.label}>Unlocked. Thank you for your support!</Text>
          ) : (
            <>
              <Text style={styles.label}>
                Free trial: {props.trialDaysLeft} {props.trialDaysLeft === 1 ? 'day' : 'days'} left
              </Text>
              <Pressable onPress={props.onUnlock} style={styles.unlock} accessibilityRole="button">
                <Text style={styles.unlockText}>Unlock forever for {UNLOCK_PRICE}</Text>
              </Pressable>
            </>
          )}
          <Pressable onPress={props.onRestore} hitSlop={8} accessibilityRole="button" style={{ marginTop: 12 }}>
            <Text style={styles.link}>Restore purchase</Text>
          </Pressable>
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
  section: { fontSize: 15, fontWeight: '700', color: colors.muted, marginHorizontal: 20, marginTop: 18, marginBottom: 8 },
  card: { backgroundColor: colors.card, marginHorizontal: 16, borderRadius: 16, padding: 16, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
  hint: { fontSize: 13, color: colors.muted },
  input: { borderWidth: 2, borderColor: '#E5E5E5', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  actionText: { flex: 1, fontSize: 15, color: colors.text },
  unlock: { backgroundColor: colors.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  unlockText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  link: { color: colors.accent, fontSize: 15, fontWeight: '700' },
});
