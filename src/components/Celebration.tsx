import { useEffect, useState } from 'react';
import { Animated, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import BadgeMedal from './BadgeMedal';

const COLORS = ['#FF5A7A', '#3CC46B', '#1CA7EC', '#FFC800', '#F28C28', '#CE82FF'];

type Piece = { x: number; delay: number; spin: number; color: string; w: number; h: number; drift: number };

function makePieces(width: number, count: number): Piece[] {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    delay: Math.random() * 500,
    spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
    color: COLORS[i % COLORS.length],
    w: 8 + Math.random() * 6,
    h: 12 + Math.random() * 8,
    drift: (Math.random() - 0.5) * 80,
  }));
}

export type CelebrationInfo = {
  title: string;
  message: string;
  /** Bigger celebration: more confetti, longer, for month streak milestones. */
  big?: boolean;
  /** Show this streak badge in the banner. */
  badgeDays?: number;
};

/**
 * Confetti falling over the screen plus a banner.
 * Ends by itself (3.5 seconds, or 6 for a big one), or when tapped.
 */
export default function Celebration({ info, onDone }: { info: CelebrationInfo; onDone: () => void }) {
  const { width, height } = Dimensions.get('window');
  const big = info.big ?? false;
  const [pieces] = useState(() => makePieces(width, big ? 140 : 48));
  const [fall] = useState(() => pieces.map(() => new Animated.Value(0)));
  const [banner] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(banner, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    Animated.parallel(
      fall.map((v, i) =>
        Animated.timing(v, {
          toValue: 1,
          duration: big ? 4200 : 2600,
          delay: pieces[i].delay * (big ? 3 : 1),
          useNativeDriver: true,
        }),
      ),
    ).start();
    const timer = setTimeout(onDone, big ? 6000 : 3500);
    return () => clearTimeout(timer);
  }, [banner, fall, pieces, onDone, big]);

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={onDone} accessibilityLabel={`${info.title}. Tap to close.`}>
      {pieces.map((piece, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: piece.x,
            top: -30,
            width: piece.w,
            height: piece.h,
            borderRadius: 3,
            backgroundColor: piece.color,
            transform: [
              { translateY: fall[i].interpolate({ inputRange: [0, 1], outputRange: [0, height + 60] }) },
              { translateX: fall[i].interpolate({ inputRange: [0, 1], outputRange: [0, piece.drift] }) },
              { rotate: fall[i].interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${piece.spin}deg`] }) },
            ],
          }}
        />
      ))}

      <View style={styles.bannerWrap} pointerEvents="none">
        <Animated.View
          style={[styles.banner, big && styles.bigBanner, { opacity: banner, transform: [{ scale: banner }] }]}
        >
          {info.badgeDays !== undefined && <BadgeMedal days={info.badgeDays} size={big ? 96 : 72} />}
          <Text style={[styles.bannerTitle, big && styles.bigTitle]}>{info.title}</Text>
          <Text style={styles.bannerText}>{info.message}</Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bannerWrap: { position: 'absolute', bottom: 130, left: 0, right: 0, alignItems: 'center' },
  banner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#FFC800',
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  bigBanner: { borderColor: '#FF5A7A', paddingVertical: 20, paddingHorizontal: 30 },
  bannerTitle: { fontSize: 24, fontWeight: '800', color: '#2B2B33', textAlign: 'center' },
  bigTitle: { fontSize: 28 },
  bannerText: { marginTop: 4, fontSize: 15, color: '#7A7A85', textAlign: 'center' },
});
