import React from 'react';

// BrandMarks — V4 FIX 2 (user order, 2026-12-06): recognizable depictions of
// the real products/brands, drawn as our own stylized SVG recreations (never
// downloaded logo files or screenshots), for use inside the film's animated
// cards. Shared by the chapter components.

// ---- Microsoft four-square mark ----
export const MsLogo: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 44, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <rect x={3} y={3} width={45} height={45} fill="#F25022" />
    <rect x={52} y={3} width={45} height={45} fill="#7FBA00" />
    <rect x={3} y={52} width={45} height={45} fill="#00A4EF" />
    <rect x={52} y={52} width={45} height={45} fill="#FFB900" />
  </svg>
);

// ---- Android robot mascot (green) ----
export const AndroidRobot: React.FC<{size?: number; color?: string}> = ({size = 80, color = '#3DDC84'}) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <g fill={color}>
      <rect x={28} y={42} width={64} height={52} rx={12} />
      <circle cx={60} cy={34} r={20} />
      <rect x={38} y={16} width={6} height={18} rx={3} transform="rotate(-24 41 25)" />
      <rect x={76} y={16} width={6} height={18} rx={3} transform="rotate(24 79 25)" />
      <circle cx={52} cy={32} r={3.4} fill="#0A0D13" />
      <circle cx={68} cy={32} r={3.4} fill="#0A0D13" />
      <rect x={16} y={48} width={10} height={34} rx={5} />
      <rect x={94} y={48} width={10} height={34} rx={5} />
      <rect x={40} y={94} width={11} height={20} rx={5} />
      <rect x={69} y={94} width={11} height={20} rx={5} />
    </g>
  </svg>
);

// ---- Windows Phone tile mark: four panes, slight flag tilt ----
export const WpMark: React.FC<{size?: number}> = ({size = 84}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g transform="skewY(-5)">
      <rect x={6} y={10} width={41} height={41} fill="#00ADEF" />
      <rect x={53} y={10} width={41} height={41} fill="#00ADEF" opacity={0.82} />
      <rect x={6} y={57} width={41} height={41} fill="#00ADEF" opacity={0.82} />
      <rect x={53} y={57} width={41} height={41} fill="#00ADEF" opacity={0.64} />
    </g>
  </svg>
);

// ---- NOKIA wordmark lockup (Nokia blue, wide-tracked bold caps) ----
export const NokiaWordmark: React.FC<{
  fontSize?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({fontSize = 54, color = '#6EA8FF', style}) => (
  <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize,
    letterSpacing: '0.16em', textIndent: '0.16em', color, lineHeight: 1.1, ...style}}>
    NOKIA
  </div>
);

// ---- The original iPhone (2007): chrome bezel, black glass, earpiece slit,
// round home button with its square glyph, classic home-screen icon grid ----
export const IPhoneOriginal: React.FC<{w: number; h: number; gid: string}> = ({w, h, gid}) => (
  <svg width={w} height={h} viewBox="0 0 300 420">
    <defs>
      <linearGradient id={`${gid}c`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E8EBEF" />
        <stop offset="0.45" stopColor="#878D97" />
        <stop offset="0.55" stopColor="#C6CBD3" />
        <stop offset="1" stopColor="#767C87" />
      </linearGradient>
      <linearGradient id={`${gid}s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2B4A" />
        <stop offset="1" stopColor="#0A1224" />
      </linearGradient>
    </defs>
    <rect x={16} y={10} width={268} height={400} rx={42} fill={`url(#${gid}c)`} />
    <rect x={27} y={21} width={246} height={378} rx={34} fill="#0A0A0C" />
    <rect x={118} y={42} width={64} height={10} rx={5} fill="#2C2E33" />
    <rect x={48} y={70} width={204} height={256} rx={6} fill={`url(#${gid}s)`} />
    {/* home-screen icon grid — abstract colour tiles, classic 4x4 + dock */}
    <g>
      {[
        ['#59C135', '#F7D038', '#4FA3E3', '#9B59D0'],
        ['#E36588', '#3EC6B8', '#F08A2E', '#5B7FE3'],
        ['#8E9BB5', '#D94F4F', '#3ED598', '#4FA3E3'],
        ['#F7D038', '#E36588', '#7A8699', '#59C135'],
      ].map((row, r) => row.map((fill, c) => (
        <rect key={`${r}-${c}`} x={62 + c * 46} y={84 + r * 46} width={34} height={34} rx={8} fill={fill} opacity={0.92} />
      )))}
      <rect x={48} y={282} width={204} height={44} fill="#FFFFFF" opacity={0.14} />
      {['#59C135', '#4FA3E3', '#F7D038', '#E36588'].map((fill, c) => (
        <rect key={c} x={62 + c * 46} y={287} width={34} height={34} rx={8} fill={fill} />
      ))}
    </g>
    <polygon points="60,70 150,70 96,326 48,326" fill="#FFFFFF" opacity={0.05} />
    <circle cx={150} cy={362} r={20} fill="#101114" stroke="#9AA0A8" strokeWidth={3} />
    <rect x={141} y={353} width={18} height={18} rx={4} fill="none" stroke="#9AA0A8" strokeWidth={3} />
  </svg>
);

// ---- Nokia N95 (2007): two-way slider, shown slid OPEN — screen block up,
// keypad revealed below, D-pad cluster under the screen ----
export const NokiaN95: React.FC<{w?: number; h?: number}> = ({w = 250, h = 400}) => (
  <svg width={w} height={h} viewBox="0 0 250 400">
    <defs>
      <linearGradient id="n95f" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#39435C" />
        <stop offset="0.5" stopColor="#232B3F" />
        <stop offset="1" stopColor="#39435C" />
      </linearGradient>
    </defs>
    {/* revealed keypad block (lower, behind) */}
    <rect x={58} y={212} width={134} height={168} rx={16} fill="#171E2E" stroke="#46587E" strokeWidth={3} />
    <g fill="#0E141F" stroke="#3D4E73" strokeWidth={2}>
      {[248, 282, 316, 348].map((y) => [76, 112, 148].map((x) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={26} height={22} rx={8} />
      )))}
    </g>
    {/* slider rails */}
    <rect x={52} y={196} width={7} height={34} rx={3} fill="#5A6B8C" />
    <rect x={191} y={196} width={7} height={34} rx={3} fill="#5A6B8C" />
    {/* upper block */}
    <rect x={42} y={18} width={166} height={212} rx={18} fill="url(#n95f)" stroke="#8B99B5" strokeWidth={4} />
    <rect x={98} y={34} width={54} height={8} rx={4} fill="#0D1524" />
    <circle cx={182} cy={38} r={5} fill="#0D1524" stroke="#8FB4FF" strokeWidth={2} />
    <rect x={62} y={54} width={126} height={104} rx={7} fill="#8FA9C4" />
    <polygon points="70,54 118,54 84,158 62,158" fill="#FFFFFF" opacity={0.13} />
    {/* D-pad cluster */}
    <rect x={92} y={168} width={66} height={48} rx={10} fill="#141C2E" stroke="#5A6B8C" strokeWidth={3} />
    <circle cx={125} cy={192} r={13} fill="#232C42" stroke="#8FB4FF" strokeWidth={3} />
    <path d="M58,178 q10,10 2,22" fill="none" stroke="#3ED598" strokeWidth={5} strokeLinecap="round" />
    <path d="M192,178 q-10,10 -2,22" fill="none" stroke="#E5484D" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// ---- Galaxy-style smartphone (2012): edge-to-edge glossy screen, camera dot ----
export const GalaxyPhone: React.FC<{w?: number; h?: number; gid: string}> = ({w = 120, h = 210, gid}) => (
  <svg width={w} height={h} viewBox="0 0 200 350">
    <defs>
      <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3E6FB4" />
        <stop offset="0.55" stopColor="#16283F" />
        <stop offset="1" stopColor="#274b8f" />
      </linearGradient>
    </defs>
    <rect x={14} y={10} width={172} height={330} rx={30} fill="#0B0E14" stroke="#7C8AA0" strokeWidth={4} />
    <rect x={28} y={42} width={144} height={248} rx={8} fill={`url(#${gid})`} />
    <polygon points="40,42 96,42 58,290 28,290" fill="#FFFFFF" opacity={0.07} />
    <circle cx={100} cy={26} r={5} fill="#2C3648" stroke="#7C8AA0" strokeWidth={2} />
    <rect x={78} y={306} width={44} height={10} rx={5} fill="none" stroke="#7C8AA0" strokeWidth={3} />
  </svg>
);

// ---- Classic upright Nokia candybar (for the Ch10 handover cards) —
// replaces the landscape "wallet" shape the user flagged ----
export const ClassicHandset: React.FC<{w?: number; h?: number; grey?: boolean; opacity?: number}> = ({
  w = 150, h = 265, grey = false, opacity = 1,
}) => {
  const body = grey ? '#39415A' : '#232D45';
  const edge = grey ? '#59637A' : '#46587E';
  const key = grey ? '#454F63' : '#141C2E';
  const screen = grey ? '#6E7B8C' : '#A9BC8E';
  return (
    <svg width={w} height={h} viewBox="0 0 170 300" opacity={opacity}>
      <rect x={18} y={10} width={134} height={280} rx={30} fill={body} stroke={edge} strokeWidth={4} />
      <g fill={edge}>
        {[58, 76, 94, 112].map((cx) => <circle key={cx} cx={cx} cy={34} r={3.4} />)}
      </g>
      <text x={85} y={66} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900}
        fontSize={17} letterSpacing={3} fill={grey ? '#8A94A8' : '#8FB4FF'}>NOKIA</text>
      <rect x={38} y={78} width={94} height={58} rx={7} fill={screen} opacity={0.9} />
      <ellipse cx={85} cy={158} rx={26} ry={15} fill="none" stroke={edge} strokeWidth={4} />
      <circle cx={85} cy={158} r={6} fill={grey ? '#8A94A8' : '#8FB4FF'} />
      <g fill={key} stroke={edge} strokeWidth={2}>
        {[192, 222, 252].map((y) => [44, 76, 108].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={26} height={19} rx={8} />
        )))}
      </g>
    </svg>
  );
};

// ---- Mini 3310-style handset (Ch9 Nokia panel) ----
export const MiniHandset: React.FC<{h?: number}> = ({h = 150}) => (
  <svg width={h * 0.58} height={h} viewBox="0 0 170 300">
    <rect x={18} y={10} width={134} height={280} rx={42} fill="#2A3550" stroke="#46587E" strokeWidth={4} />
    <rect x={42} y={44} width={86} height={62} rx={10} fill="#A8BF97" opacity={0.9} />
    <ellipse cx={85} cy={140} rx={27} ry={17} fill="#1B2436" stroke="#46587E" strokeWidth={4} />
    <circle cx={85} cy={140} r={7} fill="#8FB4FF" />
    <g fill="#1B2436" stroke="#46587E" strokeWidth={3}>
      {[176, 208, 240].map((y) => [40, 72, 104].map((x) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={26} height={20} rx={9} />
      )))}
    </g>
  </svg>
);
