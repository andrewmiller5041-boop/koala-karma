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

  const fur = '#AEB4BE';
  const furDark = '#959CA8';
  const face = '#C3C8D0';
  const innerEar = '#F6F7F9';
  const fluff = '#E9ECF0';
  const cheek = '#F5C6CF';
  const pad = '#F2C9A8';
  const leaf = '#78C043';
  const leafDark = '#5AA22E';
  const dark = '#2E3442';

  // Mouth: flat when calm, a big smile at the goal.
  const mouthWidth = 30 + 16 * p;
  const mouthDip = 4 + 20 * p;
  const mouth = `M ${150 - mouthWidth / 2} 206 Q 150 ${206 + mouthDip} ${150 + mouthWidth / 2} 206`;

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
      <Svg width={size} height={size} viewBox="-20 -10 340 340">
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFD54A" stopOpacity={0.15 + 0.75 * p} />
            <Stop offset="1" stopColor="#FFD54A" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Glow behind the koala: brighter and bigger as progress grows */}
        {glow && <Circle cx={150} cy={170} r={120 + 40 * p} fill="url(#glow)" />}

        {/* Sitting body and fluffy tummy */}
        <Ellipse cx={150} cy={262} rx={80} ry={62} fill={fur} />
        <Ellipse cx={150} cy={272} rx={52} ry={44} fill={fluff} />

        {/* Feet with paw pads */}
        {[108, 192].map((x) => (
          <G key={x}>
            <Ellipse cx={x} cy={310} rx={28} ry={20} fill={fur} />
            <Ellipse cx={x} cy={314} rx={17} ry={12} fill={pad} />
            {[-10, 0, 10].map((dx) => (
              <Circle key={dx} cx={x + dx} cy={298} r={4.5} fill={pad} />
            ))}
          </G>
        ))}

        {/* Eucalyptus sprig held across the tummy */}
        <Path d="M 96 300 Q 150 262 214 214" stroke="#8B6B4A" strokeWidth={5} strokeLinecap="round" fill="none" />
        {[
          { x: 124, y: 268, r: -60 },
          { x: 140, y: 286, r: 20 },
          { x: 160, y: 244, r: -70 },
          { x: 178, y: 260, r: 15 },
          { x: 198, y: 222, r: -75 },
          { x: 214, y: 236, r: 10 },
        ].map((l, i) => (
          <Ellipse
            key={i}
            cx={l.x}
            cy={l.y}
            rx={16}
            ry={7}
            fill={i % 2 ? leafDark : leaf}
            transform={`rotate(${l.r} ${l.x} ${l.y})`}
          />
        ))}

        {/* Arms reaching in, paws gripping the sprig */}
        <Ellipse cx={106} cy={258} rx={13} ry={24} fill={furDark} transform="rotate(-50 106 258)" />
        <Ellipse cx={196} cy={232} rx={13} ry={24} fill={furDark} transform="rotate(55 196 232)" />
        <Circle cx={124} cy={275} r={13} fill={furDark} />
        <Circle cx={180} cy={240} r={13} fill={furDark} />

        {/* Fluffy ears with tufted edges and soft white insides */}
        {[72, 228].map((cx) => {
          const side = cx < 150 ? -1 : 1;
          return (
            <G key={cx}>
              <Circle cx={cx} cy={95} r={44} fill={fur} />
              {[-150, -120, -90, -60, -30, 0, 30, 60].map((deg) => {
                const rad = ((side < 0 ? 180 - deg : deg) * Math.PI) / 180;
                return <Circle key={deg} cx={cx + 42 * Math.cos(rad)} cy={95 + 42 * Math.sin(rad)} r={11} fill={fur} />;
              })}
              <Circle cx={cx + side * 4} cy={98} r={26} fill={innerEar} />
              {[-30, 10, 50].map((deg) => {
                const rad = ((side < 0 ? 180 - deg : deg) * Math.PI) / 180;
                return (
                  <Circle key={deg} cx={cx + side * 4 + 24 * Math.cos(rad)} cy={98 + 24 * Math.sin(rad)} r={8} fill={innerEar} />
                );
              })}
            </G>
          );
        })}

        {/* Head with a lighter muzzle */}
        <Ellipse cx={150} cy={150} rx={86} ry={78} fill={fur} />
        <Ellipse cx={150} cy={176} rx={58} ry={44} fill={face} />

        {/* Eyes: closed and sleepy at zero points, big and shiny once kindness starts */}
        {p === 0 && !celebrate ? (
          <>
            <Path d="M 108 142 Q 120 150 132 142" stroke={dark} strokeWidth={4} strokeLinecap="round" fill="none" />
            <Path d="M 168 142 Q 180 150 192 142" stroke={dark} strokeWidth={4} strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <Circle cx={120} cy={140} r={10} fill={dark} />
            <Circle cx={124} cy={135} r={3.6} fill="#FFFFFF" />
            <Circle cx={116} cy={144} r={1.8} fill="#FFFFFF" />
            <Circle cx={180} cy={140} r={10} fill={dark} />
            <Circle cx={184} cy={135} r={3.6} fill="#FFFFFF" />
            <Circle cx={176} cy={144} r={1.8} fill="#FFFFFF" />
          </>
        )}

        {/* Blushing cheeks appear halfway to the goal */}
        {(p >= 0.5 || celebrate) && (
          <>
            <Ellipse cx={100} cy={172} rx={12} ry={8} fill={cheek} />
            <Ellipse cx={200} cy={172} rx={12} ry={8} fill={cheek} />
          </>
        )}

        {/* Big, soft nose */}
        <Path d="M 150 148 C 178 148 182 170 172 186 C 164 198 136 198 128 186 C 118 170 122 148 150 148 Z" fill={dark} />
        <Ellipse cx={140} cy={160} rx={7} ry={5} fill="#4A5163" />

        {/* Mouth: an open, happy grin while celebrating */}
        {celebrate ? (
          <Path d="M 132 204 Q 150 234 168 204 Z" fill={dark} />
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
