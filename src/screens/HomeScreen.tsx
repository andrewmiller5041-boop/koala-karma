import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CATEGORY_STYLE, SHARE_ACTION, type KarmaAction } from '../actions';
import Celebration, { type CelebrationInfo } from '../components/Celebration';
import Koala from '../components/Koala';
import { colors } from '../theme';

/** The most recent log, for the +points pop, the koala's reaction and Undo. */
export type LastLog = { key: number; title: string; points: number; reaction: string };

type Props = {
  koalaName: string;
  outfit: string;
  /** Free tier after the trial: logging still works, everything built on the streak is hidden. */
  limited: boolean;
  todayPoints: number;
  goal: number;
  weekPoints: number;
  weeklyGoal: number;
  streaks: { days: number; weeks: number; months: number };
  badgeCount: number;
  idea: KarmaAction;
  lastLog: LastLog | null;
  celebration: CelebrationInfo | null;
  onLog: () => void;
  onLogIdea: () => void;
  onShuffleIdea: () => void;
  onUndo: () => void;
  onDismissLastLog: () => void;
  onHistory: () => void;
  onSettings: () => void;
  onBadges: () => void;
  onUnlock: () => void;
  onShare: () => void;
  onCelebrationEnd: () => void;
};

export default function HomeScreen(props: Props) {
  const { koalaName, limited, todayPoints, goal, weekPoints, weeklyGoal, streaks, idea, lastLog, celebration } = props;
  const progress = Math.min(todayPoints / goal, 1);
  const weekProgress = Math.min(weekPoints / weeklyGoal, 1);
  const ideaStyle = CATEGORY_STYLE[idea.category];

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        {limited ? (
          <View style={styles.topSpacer} />
        ) : (
          <Pressable onPress={props.onHistory} hitSlop={12} accessibilityRole="button">
            <Text style={styles.topLink}>History</Text>
          </Pressable>
        )}
        <Text style={styles.title}>Koala Karma</Text>
        <Pressable onPress={props.onSettings} hitSlop={12} accessibilityRole="button">
          <Text style={styles.topLink}>Settings</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ marginBottom: 8 }}>
          <Koala progress={progress} celebrate={celebration !== null} outfit={props.outfit} size={250} />
          {lastLog && !celebration && <Reaction key={lastLog.key} log={lastLog} name={koalaName} />}
        </View>

        {limited ? (
          <>
            <Text style={styles.points}>
              {todayPoints} karma today
            </Text>
            <Text style={styles.caption}>Every kind thing still counts, and {koalaName} still notices.</Text>
          </>
        ) : (
          <>
            <Text style={styles.points}>
              {todayPoints} / {goal} karma today
            </Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.caption}>
              {progress >= 1
                ? `Goal reached! ${koalaName} is glowing.`
                : `${goal - todayPoints} more to make ${koalaName} glow.`}
            </Text>
          </>
        )}

        {limited && <UnlockCard name={koalaName} onUnlock={props.onUnlock} />}

        {!limited && (
          <>
            <View style={styles.week}>
              <View style={styles.weekRow}>
                <Text style={styles.weekLabel}>This week</Text>
                <Text style={styles.weekLabel}>
                  {weekPoints} / {weeklyGoal} karma{weekProgress >= 1 ? ' ✓' : ''}
                </Text>
              </View>
              <View style={styles.weekTrack}>
                <View style={[styles.weekFill, { width: `${weekProgress * 100}%` }]} />
              </View>
            </View>

            <View style={styles.stats}>
              <Stat label="Day streak" value={streaks.days} />
              <Stat label="Weeks" value={streaks.weeks} />
              <Stat label="Months" value={streaks.months} />
              <Pressable onPress={props.onBadges} style={styles.stat} accessibilityRole="button" accessibilityLabel="Badges">
                <Text style={styles.statValue}>🏅 {props.badgeCount}</Text>
                <Text style={[styles.statLabel, { color: colors.accent, fontWeight: '700' }]}>Badges</Text>
              </Pressable>
            </View>
          </>
        )}

        <View style={styles.idea}>
          <View style={styles.ideaHeader}>
            <Text style={styles.ideaKicker}>Today&apos;s idea</Text>
            <Pressable onPress={props.onShuffleIdea} hitSlop={10} accessibilityRole="button" accessibilityLabel="Show another idea">
              <MaterialCommunityIcons name="shuffle-variant" size={20} color={colors.muted} />
            </Pressable>
          </View>
          <View style={styles.ideaBody}>
            <View style={[styles.ideaIcon, { backgroundColor: ideaStyle.color }]}>
              <MaterialCommunityIcons name={idea.icon} size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.ideaText}>{idea.title}</Text>
            <Pressable
              onPress={props.onLogIdea}
              style={[styles.ideaButton, { backgroundColor: ideaStyle.color }]}
              accessibilityRole="button"
              accessibilityLabel={`I did it: ${idea.title}`}
            >
              <Text style={styles.ideaButtonText}>I did it</Text>
            </Pressable>
          </View>
        </View>

        <Pressable style={styles.share} onPress={props.onShare} accessibilityRole="button">
          <View style={styles.shareIcon}>
            <MaterialCommunityIcons name={SHARE_ACTION.icon} size={24} color="#FFFFFF" />
          </View>
          <View style={styles.shareText}>
            <Text style={styles.shareTitle}>Share with a friend</Text>
            <Text style={styles.shareBody}>Spreading kindness counts too</Text>
          </View>
          <Text style={styles.sharePoints}>+{SHARE_ACTION.points}</Text>
        </Pressable>
      </ScrollView>

      <View style={styles.bottom}>
        {lastLog && <UndoBar key={lastLog.key} log={lastLog} onUndo={props.onUndo} onDone={props.onDismissLastLog} />}
        <Pressable style={styles.logButton} onPress={props.onLog} accessibilityRole="button">
          <Text style={styles.logText}>+ Log karma</Text>
        </Pressable>
      </View>

      {celebration && <Celebration info={celebration} onDone={props.onCelebrationEnd} />}
    </View>
  );
}

/** The free tier's gentle invitation. Tapping it opens the full unlock screen. */
function UnlockCard({ name, onUnlock }: { name: string; onUnlock: () => void }) {
  return (
    <Pressable style={styles.unlockCard} onPress={onUnlock} accessibilityRole="button">
      <Text style={styles.unlockKicker}>Free forever</Text>
      <Text style={styles.unlockTitle}>Log all the karma you like</Text>
      <Text style={styles.unlockBody}>
        Streaks, badges, outfits, goals, history and reminders come with the one-time unlock. {name} is still counting
        every kind thing you log, so your streak will be there waiting.
      </Text>
      <Text style={styles.unlockLink}>See what you get ›</Text>
    </Pressable>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** "+1" floating up from the koala, and a speech bubble with the koala's reaction. */
function Reaction({ log, name }: { log: LastLog; name: string }) {
  const [rise] = useState(() => new Animated.Value(0));
  const [bubble] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(rise, { toValue: 1, duration: 1100, useNativeDriver: true }).start();
    Animated.sequence([
      Animated.spring(bubble, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.delay(2400),
      Animated.timing(bubble, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [rise, bubble]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.Text
        style={[
          styles.plus,
          {
            opacity: rise.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
            transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) }],
          },
        ]}
      >
        +{log.points}
      </Animated.Text>
      <Animated.View style={[styles.bubble, { opacity: bubble, transform: [{ scale: bubble }] }]}>
        <Text style={styles.bubbleName}>{name}</Text>
        <Text style={styles.bubbleText}>{log.reaction}</Text>
      </Animated.View>
    </View>
  );
}

/** Shows what was just logged with an Undo button, for a few seconds. */
function UndoBar({ log, onUndo, onDone }: { log: LastLog; onUndo: () => void; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 6000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <View style={styles.undoBar}>
      <Text style={styles.undoText} numberOfLines={1}>
        +{log.points} · {log.title}
      </Text>
      <Pressable onPress={onUndo} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Undo ${log.title}`}>
        <Text style={styles.undoButton}>Undo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  topLink: { fontSize: 16, color: colors.accent, fontWeight: '600' },
  scroll: { alignItems: 'center', paddingHorizontal: 20, paddingBottom: 24 },

  points: { fontSize: 24, fontWeight: '700', color: colors.text },
  barTrack: { width: '85%', height: 10, borderRadius: 5, backgroundColor: colors.border, marginTop: 10, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: colors.accent },
  caption: { marginTop: 8, color: colors.muted },

  week: { width: '85%', marginTop: 16 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekLabel: { fontSize: 14, fontWeight: '600', color: colors.muted },
  weekTrack: { height: 8, borderRadius: 4, backgroundColor: colors.border, marginTop: 6, overflow: 'hidden' },
  weekFill: { height: '100%', backgroundColor: '#3CC46B' },

  topSpacer: { width: 56 },

  unlockCard: {
    width: '100%',
    marginTop: 18,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.accent,
    borderRadius: 18,
    padding: 16,
  },
  unlockKicker: { fontSize: 13, fontWeight: '800', color: colors.accent },
  unlockTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 2 },
  unlockBody: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
  unlockLink: { fontSize: 15, fontWeight: '800', color: colors.accent, marginTop: 10 },

  stats: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 18 },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 24, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted },

  idea: {
    width: '100%',
    marginTop: 18,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 14,
  },
  ideaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ideaKicker: { fontSize: 13, fontWeight: '700', color: colors.muted },
  ideaBody: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 12 },
  ideaIcon: { width: 44, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ideaText: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
  ideaButton: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 },
  ideaButtonText: { color: '#FFFFFF', fontWeight: '800' },

  share: {
    width: '100%',
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 14,
  },
  shareIcon: { width: 44, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: CATEGORY_STYLE.Kindness.color },
  shareText: { flex: 1 },
  shareTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  shareBody: { fontSize: 13, color: colors.muted, marginTop: 2 },
  sharePoints: { fontSize: 18, fontWeight: '800', color: CATEGORY_STYLE.Kindness.color },

  bottom: { paddingHorizontal: 20, paddingBottom: 16, paddingTop: 8 },
  undoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2B2B33',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  undoText: { flex: 1, color: '#FFFFFF', fontSize: 15 },
  undoButton: { color: '#FFC800', fontSize: 15, fontWeight: '800', marginLeft: 12 },
  logButton: { backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  logText: { color: '#fff', fontSize: 20, fontWeight: '700' },

  plus: { position: 'absolute', top: 70, right: 30, fontSize: 30, fontWeight: '800', color: colors.accent },
  bubble: {
    position: 'absolute',
    top: 4,
    left: 0,
    maxWidth: 170,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  bubbleName: { fontSize: 12, fontWeight: '800', color: colors.accent },
  bubbleText: { fontSize: 14, fontWeight: '600', color: colors.text },
});
