import { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * A simple original koala drawn with shapes.
 * `progress` runs from 0 (no points today) to 1 (goal reached).
 * `celebrate` makes the koala put on a party hat and jump for joy.
 * `outfit` is an outfit id from outfits.ts, or 'none'.
 */
export default function Koala({
  progress,
  size = 280,
  celebrate = false,
  outfit = 'none',
  glow = true,
}: {
  progress: number;
  size?: number;
  celebrate?: boolean;
  outfit?: string;
  glow?: boolean;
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
  const furDark = '#8A93A1';
  const face = '#C7CCD6';
  const innerEar = '#F5CCD6';
  const fluff = '#E4E7EC';
  const dark = '#33333D';

  // Mouth: flat when calm, a big smile at the goal.
  const mouthWidth = 30 + 16 * p;
  const mouthDip = 4 + 20 * p;
  const mouth = `M ${150 - mouthWidth / 2} 196 Q 150 ${196 + mouthDip} ${150 + mouthWidth / 2} 196`;

  // A hat on top gives way to the party hat while celebrating.
  const showTopOutfit = !celebrate;

  const label = celebrate
    ? 'Koala is celebrating'
    : p === 0
      ? 'Koala is resting'
      : p < 0.5
        ? 'Koala is smiling'
        : p < 1
          ? 'Koala is happy'
          : 'Koala is beaming';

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
        {glow && <Circle cx={150} cy={150} r={110 + 40 * p} fill="url(#glow)" />}

        {/* Body, tummy and paws */}
        <Ellipse cx={150} cy={268} rx={74} ry={46} fill={fur} />
        <Ellipse cx={150} cy={276} rx={42} ry={28} fill={fluff} />
        <Circle cx={100} cy={256} r={17} fill={furDark} />
        <Circle cx={200} cy={256} r={17} fill={furDark} />

        {/* Fluffy ears */}
        <Circle cx={72} cy={95} r={42} fill={fur} />
        <Circle cx={72} cy={95} r={26} fill={innerEar} />
        <Circle cx={56} cy={84} r={9} fill={fluff} />
        <Circle cx={228} cy={95} r={42} fill={fur} />
        <Circle cx={228} cy={95} r={26} fill={innerEar} />
        <Circle cx={244} cy={84} r={9} fill={fluff} />

        {/* Head and face */}
        <Ellipse cx={150} cy={150} rx={85} ry={80} fill={fur} />
        <Ellipse cx={150} cy={168} rx={60} ry={50} fill={face} />

        {/* Eyes: closed and sleepy at zero points, open once kindness starts */}
        {p === 0 && !celebrate ? (
          <>
            <Rect x={115} y={136} width={16} height={4} rx={2} fill={dark} />
            <Rect x={169} y={136} width={16} height={4} rx={2} fill={dark} />
          </>
        ) : (
          <>
            <Circle cx={123} cy={138} r={7} fill={dark} />
            <Circle cx={126} cy={135} r={2.2} fill="#FFFFFF" />
            <Circle cx={177} cy={138} r={7} fill={dark} />
            <Circle cx={180} cy={135} r={2.2} fill="#FFFFFF" />
          </>
        )}

        {/* Blushing cheeks appear halfway to the goal */}
        {(p >= 0.5 || celebrate) && (
          <>
            <Circle cx={104} cy={178} r={9} fill={innerEar} />
            <Circle cx={196} cy={178} r={9} fill={innerEar} />
          </>
        )}

        {/* Nose */}
        <Ellipse cx={150} cy={164} rx={20} ry={24} fill={dark} />
        <Ellipse cx={143} cy={154} rx={5} ry={7} fill="#55555F" />

        {/* Mouth: an open, happy grin while celebrating */}
        {celebrate ? (
          <Path d="M 128 194 Q 150 232 172 194 Z" fill={dark} />
        ) : (
          <Path d={mouth} stroke={dark} strokeWidth={4} strokeLinecap="round" fill="none" />
        )}

        {/* Outfits */}
        {outfit === 'sunglasses' && (
          <G>
            <Rect x={100} y={124} width={44} height={28} rx={10} fill="#22222A" />
            <Rect x={156} y={124} width={44} height={28} rx={10} fill="#22222A" />
            <Rect x={142} y={132} width={16} height={5} rx={2} fill="#22222A" />
            <Rect x={108} y={129} width={12} height={5} rx={2.5} fill="#5A5A66" />
            <Rect x={164} y={129} width={12} height={5} rx={2.5} fill="#5A5A66" />
          </G>
        )}
        {outfit === 'bow' && (
          <G>
            <Polygon points="222,62 196,48 200,80" fill="#FF5A7A" />
            <Polygon points="222,62 248,48 244,80" fill="#FF5A7A" />
            <Circle cx={222} cy={63} r={8} fill="#E0405F" />
          </G>
        )}
        {outfit === 'flower' && (
          <G>
            {[0, 72, 144, 216, 288].map((deg) => (
              <Circle
                key={deg}
                cx={78 + 13 * Math.cos((deg * Math.PI) / 180)}
                cy={62 + 13 * Math.sin((deg * Math.PI) / 180)}
                r={10}
                fill="#FFFFFF"
              />
            ))}
            <Circle cx={78} cy={62} r={8} fill="#FFC800" />
          </G>
        )}
        {showTopOutfit && outfit === 'beanie' && (
          <G>
            <Path d="M 82 112 Q 150 8 218 112 Z" fill="#1CA7EC" />
            <Rect x={78} y={100} width={144} height={20} rx={10} fill="#1590CC" />
            <Circle cx={150} cy={44} r={14} fill="#FFFFFF" />
          </G>
        )}
        {showTopOutfit && outfit === 'crown' && (
          <G>
            <Polygon points="108,92 108,52 128,72 150,44 172,72 192,52 192,92" fill="#FFC800" />
            <Rect x={108} y={84} width={84} height={10} rx={3} fill="#E0A800" />
            <Circle cx={150} cy={70} r={5} fill="#FF5A7A" />
          </G>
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
