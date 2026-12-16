import Svg, { Circle, Polygon, Text as SvgText } from 'react-native-svg';

const TIERS = [
  { min: 365, ring: '#7C4DFF', fill: '#B39DFF' },
  { min: 180, ring: '#1CA7EC', fill: '#8FD6F8' },
  { min: 90, ring: '#E0A800', fill: '#FFD95A' },
  { min: 30, ring: '#9EA6B3', fill: '#DDE1E7' },
  { min: 0, ring: '#C77B3A', fill: '#F0B27A' },
];

/** A round medal with a ribbon, showing the streak length. Grey when locked. */
export default function BadgeMedal({ days, size = 84, locked = false }: { days: number; size?: number; locked?: boolean }) {
  const tier = TIERS.find((t) => days >= t.min) ?? TIERS[TIERS.length - 1];
  const ring = locked ? '#D5D5D5' : tier.ring;
  const fill = locked ? '#EFEFEF' : tier.fill;
  const ribbon = locked ? '#DADADA' : '#FF5A7A';
  const label = days % 30 === 0 ? `${days / 30}` : `${days}`;
  const unit = days % 30 === 0 ? (days === 30 ? 'MONTH' : 'MONTHS') : 'DAYS';

  return (
    <Svg width={size} height={size * 1.15} viewBox="0 0 100 115">
      <Polygon points="30,62 22,112 38,102 46,112 50,70" fill={ribbon} />
      <Polygon points="70,62 78,112 62,102 54,112 50,70" fill={ribbon} />
      <Circle cx={50} cy={48} r={44} fill={ring} />
      <Circle cx={50} cy={48} r={35} fill={fill} />
      <SvgText x={50} y={52} fontSize={30} fontWeight="800" fill={locked ? '#B0B0B0' : '#2B2B33'} textAnchor="middle">
        {label}
      </SvgText>
      <SvgText x={50} y={70} fontSize={11} fontWeight="700" fill={locked ? '#B0B0B0' : '#2B2B33'} textAnchor="middle">
        {unit}
      </SvgText>
    </Svg>
  );
}
