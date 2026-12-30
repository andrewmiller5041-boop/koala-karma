import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Chips, { hourLabel } from '../components/Chips';
import Koala from '../components/Koala';
import { DAILY_GOAL_OPTIONS, TRIAL_DAYS } from '../engine';
import type { Settings } from '../storage';
import { colors } from '../theme';

/** First launch: meet the koala, name it, pick a daily goal and reminder time, start the free trial. */
export default function OnboardingScreen({
  initial,
  unlockPrice,
  onFinish,
}: {
  initial: Settings;
  /** The store's own localized price, or the fallback until it loads. */
  unlockPrice: string;
  onFinish: (s: Settings) => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(initial.dailyGoal);
  const [hour, setHour] = useState(initial.nudgeHour);
  const koalaName = name.trim() || initial.koalaName;

  const steps = [
    {
      title: 'Meet your karma koala',
      body: 'Every kind, healthy or generous thing you do makes your koala happier and brighter.',
      content: null,
      progress: 0.6,
    },
    {
      title: 'Give your koala a name',
      body: "You'll be seeing a lot of each other.",
      content: (
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={initial.koalaName}
          placeholderTextColor={colors.muted}
          style={styles.input}
          maxLength={20}
          returnKeyType="done"
          onSubmitEditing={() => setStep(2)}
        />
      ),
      progress: 0.8,
    },
    {
      title: 'Pick your daily goal',
      body: `How many karma points a day? Most actions are worth 1. Start small; you can change it anytime.`,
      content: <Chips options={DAILY_GOAL_OPTIONS} value={goal} onChange={setGoal} />,
      progress: 0.9,
    },
    {
      title: 'When should we remind you?',
      body: `If you're under your goal, ${koalaName} will send a cheerful nudge.`,
      content: <Chips options={[15, 16, 17, 18, 19, 20]} value={hour} label={hourLabel} onChange={setHour} />,
      progress: 1,
    },
    {
      title: `Your ${TRIAL_DAYS}-day free trial starts now`,
      body: `Try everything free for ${TRIAL_DAYS} days. After that you can keep logging karma for free, and unlock the rest forever for ${unlockPrice}, one time. No subscription.`,
      content: null,
      progress: 1,
    },
  ];
  const current = steps[step];
  const last = step === steps.length - 1;

  const next = () => {
    if (last) onFinish({ ...initial, onboarded: true, koalaName, dailyGoal: goal, nudgeHour: hour });
    else setStep(step + 1);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.dots}>
        {steps.map((_, i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotOn]} />
        ))}
      </View>

      <Koala progress={current.progress} size={240} celebrate={last} />
      <Text style={styles.title}>{current.title}</Text>
      <Text style={styles.body}>{current.body}</Text>
      {current.content && <View style={styles.content}>{current.content}</View>}

      <View style={{ flex: 1 }} />
      <Pressable style={styles.button} onPress={next} accessibilityRole="button">
        <Text style={styles.buttonText}>{last ? 'Start my free trial' : 'Continue'}</Text>
      </Pressable>
      {step > 0 && (
        <Pressable onPress={() => setStep(step - 1)} hitSlop={10} accessibilityRole="button" style={{ marginTop: 14 }}>
          <Text style={styles.back}>Back</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: 'center', padding: 24 },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotOn: { backgroundColor: colors.accent },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 8 },
  body: { fontSize: 16, color: colors.muted, textAlign: 'center', marginTop: 10, maxWidth: 340 },
  content: { marginTop: 22, width: '100%', alignItems: 'center' },
  input: {
    width: '100%',
    maxWidth: 320,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E5E5E5',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    textAlign: 'center',
    color: colors.text,
    backgroundColor: colors.card,
  },
  button: { width: '100%', backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 24 },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  back: { color: colors.muted, fontSize: 15, fontWeight: '700' },
});
