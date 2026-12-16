import { useEffect, useState } from 'react';
import { Animated, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';

const COLORS = ['#FF5A7A', '#3CC46B', '#1CA7EC', '#FFC800', '#F28C28', '#CE82FF'];
const PIECES = 48;

type Piece = { x: number; delay: number; spin: number; color: string; w: number; h: number; drift: number };

function makePieces(width: number): Piece[] {
  return Array.from({ length: PIECES }, (_, i) => ({
    x: Math.random() * width,
    delay: Math.random() * 500,
    spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
    color: COLORS[i % COLORS.length],
    w: 8 + Math.random() * 6,
    h: 12 + Math.random() * 8,
    drift: (Math.random() - 0.5) * 80,
  }));
}

/**
 * Confetti falling over the screen plus a "Goal reached" banner.
 * Ends by itself after about 3.5 seconds, or when tapped.
 */
export default function Celebration({ onDone }: { onDone: () => void }) {
  const { width, height } = Dimensions.get('window');
  const [pieces] = useState(() => makePieces(width));
  const [fall] = useState(() => pieces.map(() => new Animated.Value(0)));
  const [banner] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(banner, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    Animated.parallel(
      fall.map((v, i) =>
        Animated.timing(v, { toValue: 1, duration: 2600, delay: pieces[i].delay, useNativeDriver: true }),
      ),
    ).start();
    const timer = setTimeout(onDone, 3500);
    return () => clearTimeout(timer);
  }, [banner, fall, pieces, onDone]);

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={onDone} accessibilityLabel="Goal reached. Tap to close.">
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
        <Animated.View style={[styles.banner, { opacity: banner, transform: [{ scale: banner }] }]}>
          <Text style={styles.bannerTitle}>Goal reached! 🎉</Text>
          <Text style={styles.bannerText}>Your koala is so proud of you.</Text>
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
  bannerTitle: { fontSize: 24, fontWeight: '800', color: '#2B2B33' },
  bannerText: { marginTop: 4, fontSize: 15, color: '#7A7A85' },
});
