import { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * A simple original koala drawn with shapes.
 * `progress` runs from 0 (no points today) to 1 (goal reached).
 * `celebrate` makes the koala put on a party hat and jump for joy.
 */
export default function Koala({
  progress,
  size = 280,
  celebrate = false,
}: {
  progress: number;
  size?: number;
  celebrate?: boolean;
}) {
  const p = Math.max(0, Math.min(1, progress));

  // Little bounce whenever progress changes.
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    scale.setValue(0.92);
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [p, scale]);

  // Celebration: three happy jumps with a little wiggle.
  const [jump] = useState(() => new Animated.Value(0));
  const [wiggle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!celebrate) return;
    const hop = Animated.sequence([
      Animated.timing(jump, { toValue: -36, duration: 220, useNativeDriver: true }),
      Animated.spring(jump, { toValue: 0, friction: 3, useNativeDriver: true }),
    ]);
    const shake = Animated.sequence([
      Animated.timing(wiggle, { toValue: 1, duration: 110, useNativeDriver: true }),
      Animated.timing(wiggle, { toValue: -1, duration: 220, useNativeDriver: true }),
      Animated.timing(wiggle, { toValue: 0, duration: 110, useNativeDriver: true }),
    ]);
    Animated.loop(Animated.parallel([hop, shake]), { iterations: 3 }).start();
  }, [celebrate, jump, wiggle]);
  const rotate = wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] });

  const fur = '#9EA6B3';
  const face = '#C7CCD6';
  const innerEar = '#F5CCD6';
  const dark = '#33333D';

  // Mouth: flat when calm, a big smile at the goal.
  const mouthWidth = 30 + 16 * p;
  const mouthDip = 4 + 20 * p;
  const mouth = `M ${150 - mouthWidth / 2} 196 Q 150 ${196 + mouthDip} ${150 + mouthWidth / 2} 196`;

  const label =
    celebrate ? 'Koala is celebrating' : p === 0 ? 'Koala is resting' : p < 0.5 ? 'Koala is smiling' : p < 1 ? 'Koala is happy' : 'Koala is beaming';

  return (
    <Animated.View style={{ transform: [{ translateY: jump }, { rotate }, { scale }] }} accessible accessibilityLabel={label}>
      <Svg width={size} height={size} viewBox="0 0 300 300">
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFD54A" stopOpacity={0.15 + 0.75 * p} />
            <Stop offset="1" stopColor="#FFD54A" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Glow behind the koala: brighter and bigger as progress grows */}
        <Circle cx={150} cy={150} r={110 + 40 * p} fill="url(#glow)" />

        {/* Ears */}
        <Circle cx={72} cy={95} r={40} fill={fur} />
        <Circle cx={72} cy={95} r={23} fill={innerEar} />
        <Circle cx={228} cy={95} r={40} fill={fur} />
        <Circle cx={228} cy={95} r={23} fill={innerEar} />

        {/* Head and face */}
        <Ellipse cx={150} cy={150} rx={85} ry={80} fill={fur} />
        <Ellipse cx={150} cy={168} rx={60} ry={50} fill={face} />

        {/* Eyes: closed and sleepy at zero points, open once kindness starts */}
        {p === 0 ? (
          <>
            <Rect x={115} y={136} width={16} height={4} rx={2} fill={dark} />
            <Rect x={169} y={136} width={16} height={4} rx={2} fill={dark} />
          </>
        ) : (
          <>
            <Circle cx={123} cy={138} r={7} fill={dark} />
            <Circle cx={177} cy={138} r={7} fill={dark} />
          </>
        )}

        {/* Blushing cheeks appear halfway to the goal */}
        {p >= 0.5 && (
          <>
            <Circle cx={104} cy={178} r={9} fill={innerEar} />
            <Circle cx={196} cy={178} r={9} fill={innerEar} />
          </>
        )}

        {/* Nose */}
        <Ellipse cx={150} cy={164} rx={20} ry={24} fill={dark} />

        {/* Mouth: an open, happy grin while celebrating */}
        {celebrate ? (
          <Path d={`M 128 194 Q 150 232 172 194 Z`} fill={dark} />
        ) : (
          <Path d={mouth} stroke={dark} strokeWidth={4} strokeLinecap="round" fill="none" />
        )}

        {/* Party hat while celebrating */}
        {celebrate && (
          <>
            <Polygon points="150,22 124,82 176,82" fill="#FF5A7A" />
            <Rect x={135} y={54} width={30} height={7} rx={3.5} fill="#FFC800" />
            <Circle cx={150} cy={20} r={9} fill="#1CA7EC" />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}
