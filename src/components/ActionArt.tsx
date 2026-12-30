import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Category, KarmaAction } from '../actions';

/**
 * A small illustrated scene for a karma action, drawn in a 100x100 space.
 *
 * The style is "soft dimensional": a gently shaded tile, one ground shadow, and
 * objects built from a few shapes with a highlight and a two-stop gradient. It
 * is drawn rather than photographed so it stays crisp at the 44px the Log karma
 * grid renders it at, costs nothing to license, and adds almost no bundle size.
 *
 * Every built-in action has a scene. Custom actions the user adds never can, so
 * anything unmapped falls back to its icon glyph tinted to match the tile.
 */

/** Tile background, one soft gradient per category. */
const TILE: Record<Category, [string, string]> = {
  Kindness: ['#FBEEEA', '#F0D7CE'],
  Health: ['#EFF4EA', '#DAE6D1'],
  Charity: ['#ECF2F7', '#D6E2EE'],
};

/** Glyph colour for the fallback, darker than the tile so it stays readable. */
const GLYPH: Record<Category, string> = {
  Kindness: '#A8685C',
  Health: '#5F7D50',
  Charity: '#55708A',
};

/** Shared object gradients, so every scene shades the same way. */
const PALETTE: [string, string, string][] = [
  ['light', '#FFFFFF', '#DCD6CE'],
  ['warm', '#D98C7A', '#B4655A'],
  ['cool', '#9CBBCF', '#6B87A3'],
  ['green', '#8FB07C', '#5F8050'],
  ['wood', '#C49A72', '#9E7752'],
  ['dark', '#5A6373', '#2F3542'],
  ['gold', '#EBC77E', '#C99E4A'],
  ['skin', '#B59A90', '#917B72'],
  ['red', '#D4645C', '#A8413C'],
];

/** Flat tones used next to the gradients. */
const FIG = '#4F5A4B';
const INK = '#4A4038';
const LINE = '#B9AD98';

function Shadow({ cx = 50, rx = 26, cy = 80 }: { cx?: number; rx?: number; cy?: number }) {
  return <Ellipse cx={cx} cy={cy} rx={rx} ry={4.5} fill="#5A4A3F" opacity={0.12} />;
}

/** A simple standing figure: head plus shoulders. */
function Person({
  cx,
  headY,
  r,
  top,
  bottom,
  w,
  fill,
}: {
  cx: number;
  headY: number;
  r: number;
  top: number;
  bottom: number;
  w: number;
  fill: string;
}) {
  return (
    <>
      <Circle cx={cx} cy={headY} r={r} fill={fill} />
      <Path d={`M ${cx - w} ${bottom} Q ${cx - w} ${top} ${cx} ${top} Q ${cx + w} ${top} ${cx + w} ${bottom} Z`} fill={fill} />
    </>
  );
}

function heart(cx: number, cy: number, s: number) {
  return (
    `M ${cx} ${cy + s * 0.3} C ${cx} ${cy - s * 0.4} ${cx - s} ${cy - s * 0.5} ${cx - s} ${cy - s * 0.05} ` +
    `C ${cx - s} ${cy + s * 0.45} ${cx} ${cy + s * 0.6} ${cx} ${cy + s} ` +
    `C ${cx} ${cy + s * 0.6} ${cx + s} ${cy + s * 0.45} ${cx + s} ${cy - s * 0.05} ` +
    `C ${cx + s} ${cy - s * 0.5} ${cx} ${cy - s * 0.4} ${cx} ${cy + s * 0.3} Z`
  );
}

type U = { u: (n: string) => string };

const SCENES: Record<string, ((p: U) => ReactNode) | undefined> = {
  // ---------- Kindness ----------

  // A speech bubble with a heart in it.
  compliment: ({ u }) => (
    <>
      <Shadow rx={24} cy={84} />
      <Rect x={16} y={22} width={68} height={42} rx={13} fill={u('light')} />
      <Path d="M 34 61 L 33 78 L 51 62 Z" fill="#DED8D0" />
      <Path d={heart(50, 36, 11)} fill={u('warm')} />
    </>
  ),

  // A door held open, with light spilling out of the gap.
  'hold-door': ({ u }) => (
    <>
      <Path d="M 46 76 L 80 76 L 88 87 L 38 87 Z" fill="#F0CE8E" opacity={0.5} />
      <Rect x={42} y={10} width={40} height={68} rx={3} fill="#8A6744" />
      <Rect x={46} y={14} width={32} height={60} fill={u('gold')} />
      <Shadow cx={30} rx={16} cy={78} />
      <Path d="M 46 14 L 16 24 L 16 70 L 46 74 Z" fill={u('wood')} />
      <Path d="M 22 29 L 22 65" stroke="#8A6744" strokeWidth={2} opacity={0.4} />
      <Circle cx={25} cy={47} r={3.5} fill="#EFE2C8" />
    </>
  ),

  // A warm, smiling face.
  smile: ({ u }) => (
    <>
      <Shadow rx={24} />
      <Circle cx={50} cy={48} r={28} fill={u('gold')} />
      <Ellipse cx={40} cy={36} rx={9} ry={6} fill="#FFFFFF" opacity={0.25} />
      <Circle cx={40} cy={44} r={3.5} fill={INK} />
      <Circle cx={60} cy={44} r={3.5} fill={INK} />
      <Path d="M 38 57 Q 50 69 62 57" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" />
    </>
  ),

  // An envelope with a heart rising from it.
  'nice-messages': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Rect x={16} y={36} width={68} height={38} rx={5} fill={u('light')} />
      <Path d="M 16 39 L 50 60 L 84 39" stroke="#CFC7BD" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <Path d={heart(50, 22, 10)} fill={u('warm')} />
    </>
  ),

  // A broom.
  chore: ({ u }) => (
    <>
      <Shadow rx={22} cy={84} />
      <Rect x={47} y={12} width={6} height={42} rx={3} fill={u('wood')} />
      <Path d="M 34 54 L 66 54 L 70 82 L 30 82 Z" fill="#DCBC8C" />
      <Rect x={33} y={50} width={34} height={9} rx={3} fill="#A8763F" />
      <Path d="M 42 60 L 40 81" stroke="#BC9A66" strokeWidth={2} />
      <Path d="M 50 60 L 50 81" stroke="#BC9A66" strokeWidth={2} />
      <Path d="M 58 60 L 60 81" stroke="#BC9A66" strokeWidth={2} />
    </>
  ),

  // A hand raised in a wave.
  'thank-worker': ({ u }) => (
    <>
      <Shadow rx={20} />
      <Rect x={28} y={46} width={8} height={20} rx={4} fill="#A08A80" transform="rotate(-28 32 56)" />
      <Rect x={37} y={26} width={8} height={26} rx={4} fill={u('skin')} />
      <Rect x={46} y={21} width={8} height={31} rx={4} fill={u('skin')} />
      <Rect x={55} y={26} width={8} height={26} rx={4} fill={u('skin')} />
      <Rect x={35} y={44} width={30} height={34} rx={13} fill={u('skin')} />
      <Ellipse cx={44} cy={56} rx={5} ry={7} fill="#FFFFFF" opacity={0.18} />
    </>
  ),

  // Two people in a line, one waving the other ahead.
  'let-ahead': ({ u }) => (
    <>
      <Shadow rx={30} />
      <Person cx={70} headY={26} r={11} top={44} bottom={78} w={17} fill={u('skin')} />
      <Person cx={28} headY={32} r={10} top={50} bottom={78} w={15} fill="#9B877E" />
      <Path d="M 46 48 L 53 55 L 46 62" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),

  // Someone carrying a box.
  'help-carry': ({ u }) => (
    <>
      <Shadow rx={26} />
      <Circle cx={50} cy={20} r={10} fill={u('skin')} />
      <Path d="M 34 78 Q 34 42 50 42 Q 66 42 66 78 Z" fill={u('skin')} />
      <Rect x={31} y={46} width={38} height={26} rx={3} fill={u('wood')} />
      <Path d="M 50 46 L 50 72" stroke="#8A6744" strokeWidth={2} opacity={0.5} />
      <Rect x={24} y={44} width={9} height={22} rx={4.5} fill="#A08A80" />
      <Rect x={67} y={44} width={9} height={22} rx={4.5} fill="#A08A80" />
    </>
  ),

  // A head in profile with sound arriving at the ear. The nose and chin carry
  // the silhouette, which a plain circle could not do at 44px.
  listen: ({ u }) => (
    <>
      <Shadow cx={42} rx={26} cy={88} />
      <Path
        d="M 50 14 C 32 14 20 26 20 40 C 20 46 16 49 12 55 C 10 58 14 60 18 61 C 20 65 18 69 22 71 C 18 75 24 83 34 83 L 52 83 C 64 83 70 70 70 48 C 70 26 64 14 50 14 Z"
        fill={u('skin')}
      />
      <Ellipse cx={34} cy={30} rx={9} ry={6} fill="#FFFFFF" opacity={0.18} transform="rotate(-25 34 30)" />
      <Ellipse cx={58} cy={50} rx={7} ry={9} fill="#8E7870" />
      <Path d="M 58 45 C 54 47 55 53 58 55" stroke="#6F5B54" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <Path d="M 78 38 Q 86 50 78 62" stroke="#C4756B" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.85} />
      <Path d="M 87 30 Q 97 50 87 70" stroke="#C4756B" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.5} />
    </>
  ),

  // Two figures close together, for hugging a loved one.
  hug: ({ u }) => (
    <>
      <Shadow rx={28} />
      <Person cx={36} headY={34} r={12} top={50} bottom={76} w={18} fill="#A3867C" />
      <Person cx={63} headY={37} r={13} top={54} bottom={77} w={19} fill={u('warm')} />
      <Ellipse cx={58} cy={32} rx={4} ry={5} fill="#FFFFFF" opacity={0.22} />
    </>
  ),

  // A phone with a message on it.
  'check-in': ({ u }) => (
    <>
      <Shadow rx={20} />
      <Rect x={32} y={16} width={36} height={62} rx={8} fill={u('dark')} />
      <Rect x={35} y={22} width={30} height={50} rx={4} fill={u('light')} />
      <Path
        d="M 41 36 L 59 36 Q 62 36 62 39 L 62 46 Q 62 49 59 49 L 48 49 L 43 54 L 43 49 L 41 49 Q 38 49 38 46 L 38 39 Q 38 36 41 36 Z"
        fill="#C4756B"
      />
      <Rect x={44} y={18} width={12} height={2.5} rx={1.25} fill="#2F3842" />
    </>
  ),

  // A card with a pen resting on it.
  'thank-you-note': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Rect x={18} y={28} width={58} height={46} rx={5} fill={u('light')} transform="rotate(-6 47 51)" />
      <Path d="M 27 44 L 59 41" stroke="#BFB3A4" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 28 53 L 60 50" stroke="#BFB3A4" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 29 62 L 48 60" stroke="#BFB3A4" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 62 70 L 84 30" stroke="#C4756B" strokeWidth={7} strokeLinecap="round" />
      <Path d="M 62 70 L 66 63" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    </>
  ),

  // ---------- Health ----------

  // A glass of water.
  water: ({ u }) => (
    <>
      <Shadow rx={22} />
      <Path d="M 36 28 L 64 28 L 60 77 L 40 77 Z" fill={u('light')} />
      <Path d="M 38.6 48 L 61.4 48 L 60 77 L 40 77 Z" fill={u('cool')} />
      <Ellipse cx={50} cy={48} rx={11.4} ry={3} fill="#C3DAE8" />
      <Ellipse cx={50} cy={28} rx={14} ry={3.5} fill="#D7E3EB" />
      <Path d="M 43 35 Q 41 55 44 73" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.8} />
    </>
  ),

  // A figure walking past hills, under the sun.
  walk: ({ u }) => (
    <>
      <Circle cx={74} cy={26} r={9} fill="#F2C98A" />
      <Path d="M 14 72 Q 34 48 54 72 Z" fill="#AFC79F" />
      <Path d="M 44 72 Q 68 44 92 72 Z" fill={u('green')} />
      <Path d="M 12 73 L 88 73" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
      <Shadow cx={44} rx={11} cy={76} />
      <Person cx={44} headY={38} r={7} top={48} bottom={71} w={6} fill={FIG} />
    </>
  ),

  // A figure mid-stride.
  move: () => (
    <>
      <Shadow cx={48} rx={24} />
      <Path d="M 54 34 L 48 56" stroke={FIG} strokeWidth={14} strokeLinecap="round" />
      <Path d="M 48 56 L 34 76" stroke={FIG} strokeWidth={9} strokeLinecap="round" />
      <Path d="M 48 56 L 64 74" stroke={FIG} strokeWidth={9} strokeLinecap="round" />
      <Path d="M 53 39 L 36 44" stroke={FIG} strokeWidth={7} strokeLinecap="round" />
      <Path d="M 53 39 L 69 31" stroke={FIG} strokeWidth={7} strokeLinecap="round" />
      <Circle cx={57} cy={22} r={9} fill={FIG} />
    </>
  ),

  // An apple.
  'fruit-veg': ({ u }) => (
    <>
      <Shadow rx={24} cy={79} />
      <Path
        d="M 50 34 C 61 29 72 38 72 52 C 72 68 61 79 50 75 C 39 79 28 68 28 52 C 28 38 39 29 50 34 Z"
        fill={u('red')}
      />
      <Ellipse cx={40} cy={46} rx={5.5} ry={8} fill="#FFFFFF" opacity={0.3} transform="rotate(-25 40 46)" />
      <Path d="M 50 34 Q 51 26 54 21" stroke="#6B4A36" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Ellipse cx={61} cy={24} rx={8} ry={4} fill="#7E9B6E" transform="rotate(-22 61 24)" />
    </>
  ),

  // A pot on the stove.
  cook: ({ u }) => (
    <>
      <Shadow rx={30} cy={79} />
      <Path d="M 40 32 Q 35 24 40 16" stroke="#C3BAB0" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
      <Path d="M 60 32 Q 55 24 60 16" stroke="#C3BAB0" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.5} />
      <Path d="M 16 50 Q 11 52 16 56" stroke="#8D979E" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M 84 50 Q 89 52 84 56" stroke="#8D979E" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M 24 48 L 76 48 L 71 74 Q 50 79 29 74 Z" fill="#AAB3BA" />
      <Rect x={20} y={41} width={60} height={8} rx={4} fill="#C2C9CE" />
      <Circle cx={50} cy={37} r={3.5} fill="#8A6A52" />
      <Path d="M 33 55 Q 31 64 34 72" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.4} />
    </>
  ),

  // A tree, for spending time outside.
  outside: ({ u }) => (
    <>
      <Shadow rx={26} cy={79} />
      <Path d="M 46 76 L 46 48 L 54 48 L 54 76 Z" fill="#8A6A52" />
      <Circle cx={50} cy={40} r={24} fill={u('green')} />
      <Circle cx={34} cy={50} r={14} fill={u('green')} />
      <Circle cx={66} cy={50} r={14} fill={u('green')} />
      <Ellipse cx={42} cy={30} rx={8} ry={5} fill="#FFFFFF" opacity={0.22} transform="rotate(-20 42 30)" />
    </>
  ),

  // A lit candle. A figure reads as a dark blob at this size, so the calm is
  // carried by an object with a silhouette of its own.
  breathe: ({ u }) => (
    <>
      <Circle cx={50} cy={30} r={21} fill="#FFF0CE" opacity={0.65} />
      <Shadow rx={22} cy={84} />
      <Path d="M 38 44 L 62 44 L 60 80 Q 50 83 40 80 Z" fill={u('light')} />
      <Ellipse cx={50} cy={44} rx={12} ry={3.5} fill="#E6DED1" />
      <Path d="M 43 50 Q 41 64 44 78" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
      <Path d="M 50 43 L 50 37" stroke="#5A4436" strokeWidth={2} strokeLinecap="round" />
      <Path d="M 50 13 C 57 24 58 30 54 35 C 52 37.5 48 37.5 46 35 C 42 30 43 24 50 13 Z" fill={u('gold')} />
      <Path d="M 50 24 C 53 29 53 32 51 34 C 50 35.5 49 35.5 48 34 C 46 32 47 29 50 24 Z" fill="#FFF3D2" />
    </>
  ),

  // A dog on a leash.
  'walk-pet': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Path d="M 74 40 Q 62 20 44 18" stroke="#6B87A3" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M 32 56 Q 22 46 28 38" stroke="#A98257" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Ellipse cx={52} cy={58} rx={23} ry={14} fill={u('wood')} />
      <Rect x={38} y={66} width={7} height={14} rx={3.5} fill="#A98257" />
      <Rect x={58} y={66} width={7} height={14} rx={3.5} fill="#A98257" />
      <Circle cx={74} cy={46} r={12} fill={u('wood')} />
      <Ellipse cx={79} cy={36} rx={5} ry={8} fill="#8A6744" transform="rotate(20 79 36)" />
      <Circle cx={83} cy={49} r={3.5} fill="#5A4436" />
      <Circle cx={70} cy={43} r={2} fill={INK} />
    </>
  ),

  // A paw print.
  'play-pet': ({ u }) => (
    <>
      <Shadow rx={22} cy={84} />
      <Ellipse cx={31} cy={40} rx={7} ry={9} fill={u('warm')} transform="rotate(-20 31 40)" />
      <Ellipse cx={43} cy={30} rx={7} ry={9.5} fill={u('warm')} />
      <Ellipse cx={58} cy={30} rx={7} ry={9.5} fill={u('warm')} />
      <Ellipse cx={70} cy={40} rx={7} ry={9} fill={u('warm')} transform="rotate(20 70 40)" />
      <Path d="M 50 46 C 62 46 70 55 70 64 C 70 74 60 79 50 79 C 40 79 30 74 30 64 C 30 55 38 46 50 46 Z" fill={u('warm')} />
      <Ellipse cx={42} cy={58} rx={6} ry={4} fill="#FFFFFF" opacity={0.2} />
    </>
  ),

  // A phone set face down beside a plant.
  'screen-break': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Rect x={18} y={50} width={46} height={28} rx={7} fill={u('dark')} transform="rotate(-7 41 64)" />
      <Circle cx={28} cy={58} r={4} fill="#767F8E" transform="rotate(-7 41 64)" />
      <Ellipse cx={78} cy={44} rx={6} ry={10} fill="#8FB07C" transform="rotate(-25 78 44)" />
      <Ellipse cx={86} cy={50} rx={5} ry={9} fill="#6E9460" transform="rotate(20 86 50)" />
      <Path d="M 70 60 L 88 60 L 85 78 L 73 78 Z" fill={u('wood')} />
    </>
  ),

  // A painter's palette and brush.
  hobby: ({ u }) => (
    <>
      <Shadow rx={28} />
      <Path d="M 68 30 L 86 16" stroke={u('wood')} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M 64 34 L 70 28" stroke="#B4655A" strokeWidth={7} strokeLinecap="round" />
      <Ellipse cx={44} cy={56} rx={30} ry={23} fill={u('light')} />
      <Circle cx={57} cy={63} r={7} fill="#EFF4EA" />
      <Circle cx={32} cy={46} r={5} fill="#C4756B" />
      <Circle cx={45} cy={40} r={5} fill="#6B87A3" />
      <Circle cx={58} cy={46} r={5} fill="#7E9B6E" />
      <Circle cx={29} cy={61} r={5} fill="#D4A857" />
    </>
  ),

  // A bed under a moon.
  bedtime: ({ u }) => (
    <>
      <Circle cx={74} cy={24} r={9} fill="#F0DFA8" />
      <Circle cx={70} cy={21} r={8} fill="#EFF4EA" />
      <Shadow rx={28} cy={78} />
      <Path d="M 20 70 L 20 44 Q 20 40 24 40 L 30 40 Q 34 40 34 44 L 34 70 Z" fill="#9A7B63" />
      <Path d="M 22 56 L 82 56 Q 86 56 86 60 L 86 72 L 22 72 Z" fill={u('cool')} />
      <Path d="M 36 50 L 56 50 Q 60 50 60 54 L 60 57 L 32 57 L 32 54 Q 32 50 36 50 Z" fill="#F4F0E8" />
      <Path d="M 22 62 L 86 62" stroke="#FFFFFF" strokeWidth={2} opacity={0.3} />
    </>
  ),

  // An open book, for learning something new.
  learn: ({ u }) => (
    <>
      <Shadow rx={32} cy={84} />
      <Path d="M 15 69 Q 33 65 50 75 Q 67 65 85 69 L 85 74 Q 67 70 50 80 Q 33 70 15 74 Z" fill={u('wood')} />
      <Path d="M 50 34 Q 33 25 15 29 L 15 69 Q 33 65 50 75 Z" fill={u('light')} />
      <Path d="M 50 34 Q 67 25 85 29 L 85 69 Q 67 65 50 75 Z" fill="#EFEAE1" />
      <Path d="M 50 34 L 50 75" stroke="#BFB5A7" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 23 41 L 43 44" stroke="#C6BCAE" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 23 49 L 43 52" stroke="#C6BCAE" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 23 57 L 37 59" stroke="#C6BCAE" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 57 44 L 77 41" stroke="#C6BCAE" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 57 52 L 77 49" stroke="#C6BCAE" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 63 59 L 77 57" stroke="#C6BCAE" strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),

  // ---------- Charity ----------

  // An open hand with coins above it.
  'donate-money': ({ u }) => (
    <>
      <Shadow rx={26} />
      <Ellipse cx={50} cy={26} rx={14} ry={5} fill={u('gold')} />
      <Ellipse cx={50} cy={33} rx={14} ry={5} fill="#D9B262" />
      <Ellipse cx={50} cy={40} rx={14} ry={5} fill={u('gold')} />
      <Path d="M 24 60 Q 24 50 34 50 L 66 50 Q 76 50 76 60 Q 76 77 50 77 Q 24 77 24 60 Z" fill={u('skin')} />
      <Ellipse cx={38} cy={60} rx={7} ry={4} fill="#FFFFFF" opacity={0.18} />
    </>
  ),

  // A bowl of soup with a spoon.
  'vol-food': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Path d="M 42 28 Q 37 20 42 12" stroke="#C3BAB0" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
      <Path d="M 58 28 Q 53 20 58 12" stroke="#C3BAB0" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.5} />
      <Path d="M 80 34 L 72 62" stroke="#A9B2B9" strokeWidth={4} strokeLinecap="round" />
      <Ellipse cx={81} cy={32} rx={6} ry={8} fill="#BFC7CD" />
      <Path d="M 20 46 L 80 46 Q 76 76 50 76 Q 24 76 20 46 Z" fill={u('light')} />
      <Ellipse cx={50} cy={46} rx={30} ry={7} fill="#C99E4A" />
      <Ellipse cx={40} cy={45} rx={8} ry={2.5} fill="#E0B45E" />
      <Path d="M 30 56 Q 29 66 36 72" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.5} />
    </>
  ),

  // A stack of books with an apple on top.
  'vol-school': ({ u }) => (
    <>
      <Shadow rx={30} />
      <Rect x={20} y={64} width={60} height={13} rx={3} fill={u('warm')} />
      <Rect x={25} y={51} width={50} height={13} rx={3} fill={u('cool')} />
      <Rect x={22} y={38} width={56} height={13} rx={3} fill={u('green')} />
      <Path d="M 26 41 L 26 48" stroke="#FFFFFF" strokeWidth={2} opacity={0.4} />
      <Circle cx={54} cy={26} r={11} fill={u('red')} />
      <Ellipse cx={50} cy={22} rx={3} ry={4} fill="#FFFFFF" opacity={0.28} />
      <Path d="M 54 16 Q 55 11 58 9" stroke="#6B4A36" strokeWidth={2.5} strokeLinecap="round" fill="none" />
    </>
  ),

  // A house with a heart in it.
  'vol-homeless': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Path d="M 50 16 L 86 48 L 14 48 Z" fill={u('warm')} />
      <Rect x={24} y={48} width={52} height={30} rx={3} fill={u('light')} />
      <Path d={heart(50, 58, 10)} fill="#C4756B" />
    </>
  ),

  // A care building with a cross.
  'vol-hospital': ({ u }) => (
    <>
      <Shadow rx={28} />
      <Rect x={24} y={26} width={52} height={52} rx={4} fill={u('light')} />
      <Rect x={19} y={20} width={62} height={9} rx={4} fill={u('cool')} />
      <Rect x={45} y={38} width={10} height={28} rx={2.5} fill={u('warm')} />
      <Rect x={36} y={47} width={28} height={10} rx={2.5} fill={u('warm')} />
      <Rect x={28} y={68} width={9} height={10} rx={2} fill="#D7DEE4" />
      <Rect x={63} y={68} width={9} height={10} rx={2} fill="#D7DEE4" />
    </>
  ),

  // A shield sheltering a heart.
  'vol-womens': ({ u }) => (
    <>
      <Shadow rx={24} />
      <Path d="M 50 14 L 79 25 L 79 48 Q 79 69 50 82 Q 21 69 21 48 L 21 25 Z" fill={u('cool')} />
      <Path d="M 50 14 L 79 25 L 79 48 Q 79 58 70 66 L 50 66 Z" fill="#FFFFFF" opacity={0.12} />
      <Path d={heart(50, 42, 13)} fill="#F2E6E2" />
    </>
  ),

  // A drop, for giving blood.
  blood: ({ u }) => (
    <>
      <Shadow rx={20} cy={83} />
      <Path d="M 50 14 C 62 35 72 48 72 58 C 72 70 62 80 50 80 C 38 80 28 70 28 58 C 28 48 38 35 50 14 Z" fill={u('red')} />
      <Ellipse cx={39} cy={58} rx={5} ry={10} fill="#FFFFFF" opacity={0.25} transform="rotate(-18 39 58)" />
    </>
  ),

  // A cup of coffee, for paying for someone else's coffee or meal.
  'pay-meal': ({ u }) => (
    <>
      <Shadow rx={30} cy={79} />
      <Path d="M 43 36 Q 39 29 43 22" stroke="#B5A79C" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
      <Path d="M 57 36 Q 53 29 57 22" stroke="#B5A79C" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.5} />
      <Path d="M 69 52 Q 82 60 68 68" stroke="#EDE3D7" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M 31 44 L 69 44 L 64 74 Q 50 80 36 74 Z" fill={u('light')} />
      <Ellipse cx={50} cy={44} rx={19} ry={5} fill="#6B4A36" />
      <Ellipse cx={45} cy={43} rx={7} ry={2} fill="#8A6349" />
      <Path d="M 37 50 Q 35 62 39 72" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} />
    </>
  ),

  // A box of folded clothes.
  'donate-items': ({ u }) => (
    <>
      <Shadow rx={30} cy={79} />
      <Rect x={30} y={30} width={22} height={14} rx={3} fill="#D98C7A" />
      <Rect x={50} y={34} width={22} height={11} rx={3} fill="#7FA8C4" />
      <Path d="M 22 46 L 78 46 L 73 76 Q 50 80 27 76 Z" fill={u('wood')} />
      <Rect x={18} y={41} width={64} height={9} rx={3} fill="#D4AC84" />
      <Path d="M 50 50 L 50 78" stroke="#8A6744" strokeWidth={2} opacity={0.5} />
    </>
  ),

  // A basket of groceries, for a neighbour's errand.
  neighbor: ({ u }) => (
    <>
      <Shadow rx={28} />
      <Path d="M 34 50 Q 50 26 66 50" stroke="#A98257" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Circle cx={38} cy={44} r={10} fill={u('red')} />
      <Circle cx={56} cy={41} r={9} fill={u('green')} />
      <Path d="M 20 48 L 80 48 L 72 78 L 28 78 Z" fill={u('wood')} />
      <Path d="M 23 58 L 77 58" stroke="#8A6744" strokeWidth={2} opacity={0.45} />
      <Path d="M 40 49 L 37 77" stroke="#8A6744" strokeWidth={2} opacity={0.35} />
      <Path d="M 60 49 L 63 77" stroke="#8A6744" strokeWidth={2} opacity={0.35} />
    </>
  ),

  // A bin with a leaf dropping in.
  litter: ({ u }) => (
    <>
      <Shadow rx={24} />
      <Ellipse cx={66} cy={18} rx={8} ry={4} fill="#8FB07C" transform="rotate(-25 66 18)" />
      <Rect x={42} y={24} width={14} height={6} rx={3} fill="#5F8050" />
      <Path d="M 29 38 L 71 38 L 66 78 L 34 78 Z" fill={u('green')} />
      <Rect x={24} y={29} width={52} height={10} rx={4} fill="#6E9460" />
      <Path d="M 41 44 L 39 73" stroke="#4E6C41" strokeWidth={2} opacity={0.5} />
      <Path d="M 50 44 L 50 73" stroke="#4E6C41" strokeWidth={2} opacity={0.5} />
      <Path d="M 59 44 L 61 73" stroke="#4E6C41" strokeWidth={2} opacity={0.5} />
    </>
  ),

  // A bottle of water to hand to someone.
  snack: ({ u }) => (
    <>
      <Shadow rx={20} />
      <Rect x={44} y={14} width={12} height={10} rx={2} fill="#B4655A" />
      <Rect x={44} y={23} width={12} height={8} fill="#BBD6E6" />
      <Path d="M 36 34 Q 36 30 44 30 L 56 30 Q 64 30 64 34 L 62 76 Q 50 81 38 76 Z" fill={u('cool')} opacity={0.75} />
      <Rect x={35} y={48} width={30} height={16} rx={2} fill={u('light')} opacity={0.95} />
      <Path d="M 41 36 Q 39 56 42 72" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
    </>
  ),

  // ---------- Earned outside the action list ----------

  // Two friends side by side, for sharing the app.
  'share-app': ({ u }) => (
    <>
      <Shadow rx={30} />
      <Person cx={33} headY={36} r={11} top={53} bottom={77} w={17} fill="#A3918C" />
      <Person cx={65} headY={33} r={12} top={51} bottom={77} w={18} fill={u('warm')} />
      <Ellipse cx={60} cy={28} rx={4} ry={5} fill="#FFFFFF" opacity={0.25} />
    </>
  ),
};

/** The gradients every scene draws from, defined once per tile. */
function Palette({ k, from, to }: { k: string; from: string; to: string }) {
  return (
    <Defs>
      <LinearGradient id={`${k}-tile`} x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor={from} />
        <Stop offset="1" stopColor={to} />
      </LinearGradient>
      {PALETTE.map(([name, a, b]) => (
        <LinearGradient key={name} id={`${k}-${name}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor={a} />
          <Stop offset="1" stopColor={b} />
        </LinearGradient>
      ))}
    </Defs>
  );
}

export default function ActionArt({ action, size = 44 }: { action: KarmaAction; size?: number }) {
  const [from, to] = TILE[action.category];
  const scene = SCENES[action.id];
  const k = `aa-${action.id}`;
  const u = (n: string) => `url(#${k}-${n})`;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Palette k={k} from={from} to={to} />
        <Rect x={0} y={0} width={100} height={100} rx={24} fill={`url(#${k}-tile)`} />
        {scene ? <G>{scene({ u })}</G> : null}
      </Svg>
      {scene ? null : (
        <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name={action.icon} size={size * 0.5} color={GLYPH[action.category]} />
        </View>
      )}
    </View>
  );
}

const CATEGORY_SCENE: Record<Category, (p: U) => ReactNode> = {
  Kindness: ({ u }) => (
    <>
      <Path d={heart(50, 40, 26)} fill={u('warm')} />
      <Ellipse cx={36} cy={38} rx={7} ry={5} fill="#FFFFFF" opacity={0.25} transform="rotate(-30 36 38)" />
    </>
  ),
  Health: ({ u }) => (
    <>
      <Path d="M 76 20 Q 76 72 32 78 Q 20 44 50 28 Q 64 21 76 20 Z" fill={u('green')} />
      <Path d="M 70 26 Q 46 46 34 76" stroke="#E7F0E0" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} />
    </>
  ),
  Charity: ({ u }) => (
    <>
      <Path d={heart(50, 30, 17)} fill={u('warm')} />
      <Path d="M 22 60 Q 22 50 32 50 L 68 50 Q 78 50 78 60 Q 78 80 50 80 Q 22 80 22 60 Z" fill={u('skin')} />
      <Ellipse cx={36} cy={61} rx={7} ry={4} fill="#FFFFFF" opacity={0.18} />
    </>
  ),
};

/** The same tile treatment for the three category chips in Log karma. */
export function CategoryArt({ category, size = 44 }: { category: Category; size?: number }) {
  const [from, to] = TILE[category];
  const k = `ca-${category}`;
  const u = (n: string) => `url(#${k}-${n})`;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Palette k={k} from={from} to={to} />
        <Rect x={0} y={0} width={100} height={100} rx={24} fill={`url(#${k}-tile)`} />
        <G>{CATEGORY_SCENE[category]({ u })}</G>
      </Svg>
    </View>
  );
}
