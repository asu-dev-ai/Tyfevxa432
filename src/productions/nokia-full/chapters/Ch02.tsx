import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutBack, easeOutCubic, pathLength, prog} from '../../../components/lib';
import {C, BEBAS, INTER} from '../theme';

// CH 2 — A PAPER MILL BY A RIVER (local 0–30.24). Port of the givemotion
// partA #ch2 timeline (t2), beat-for-beat at the film's local times.
// Scenes: river/mill (wheel turns, river flows dash, slow viewBox pan),
// the five product pedestals, the trust kline, then the Mobira Senator
// car phone with the crown outline drawing above it.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));

const Chip: React.FC<{left: number; top: number; fontSize: number; children: React.ReactNode; opacity: number; y: number}> =
  ({left, top, fontSize, children, opacity, y}) => (
    <div style={{position: 'absolute', left, top, padding: '14px 30px', borderRadius: 999,
      fontWeight: 900, letterSpacing: '0.18em', background: 'rgba(10,13,19,.72)',
      border: '2px solid rgba(255,196,107,.55)', color: C.amber, whiteSpace: 'nowrap',
      fontFamily: INTER, opacity, transform: `translateY(${y}px)`, fontSize}}>{children}</div>
  );

// ---- river + mill -------------------------------------------------------
const River: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.2, 0.6);
  const dimP = prog(t, 8.3, 0.6);
  const outP = prog(t, 17.2, 0.5);
  const opacity = inP * (1 - 0.7 * dimP) * (1 - outP);
  if (opacity <= 0) return null;
  const panX = -45 + 90 * easeInOutQuad(prog(t, 1.2, 27.5));
  const sheetP = prog(t, 6.9, 1.3);
  const sheetOp = prog(t, 6.6, 0.3) * (1 - prog(t, 8.0, 0.4));
  const capIn = P(t, 2.7, 0.5);
  const capOut = prog(t, 8.1, 0.35);
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <svg width={1920} height={1080} viewBox={`${panX} 0 1920 1080`} style={{position: 'absolute', inset: 0}}>
        <path d="M-80,470 L60,420 L170,452 L300,408 L430,448 L560,415 L700,450 L830,412 L960,446 L1090,414 L1220,450 L1350,416 L1480,448 L1610,412 L1740,446 L1870,418 L2000,450 L2000,1080 L-80,1080 Z" fill="#0E1624" />
        <path d="M-80,560 L80,505 L220,540 L370,500 L520,545 L680,505 L830,542 L990,502 L1140,544 L1300,506 L1450,540 L1600,500 L1750,542 L1900,508 L2000,530 L2000,1080 L-80,1080 Z" fill="#121E33" />
        <g>
          <rect x={1150} y={440} width={310} height={215} fill="#1A2436" />
          <path d="M1128,442 L1305,348 L1482,442 Z" fill="#0C1320" />
          <rect x={1396} y={290} width={38} height={100} fill="#141C2C" />
          <rect x={1196} y={486} width={52} height={66} fill="#FFC46B" opacity={0.85} />
          <rect x={1330} y={486} width={52} height={66} fill="#FFC46B" opacity={0.6} />
          <rect x={1272} y={540} width={66} height={115} fill="#0C1320" />
          <g transform={`rotate(${t * 14} 1180 668)`}>
            <circle cx={1180} cy={668} r={56} fill="none" stroke="#8FB4FF" strokeWidth={9} />
            <path d="M1180,612 L1180,724 M1124,668 L1236,668 M1140,628 L1220,708 M1220,628 L1140,708" stroke="#8FB4FF" strokeWidth={7} />
          </g>
          <rect x={1452 + 260 * easeInOutQuad(sheetP)} y={560} width={86} height={112} fill="#F2F1EA" opacity={sheetOp} rx={4} />
        </g>
        <path d="M-80,700 Q400,650 960,700 T2000,690 L2000,1080 L-80,1080 Z" fill="#0D2B57" />
        {[
          {d: 'M-80,780 Q400,730 960,780 T2000,770', w: 5, o: 0.4, sp: 34},
          {d: 'M-80,900 Q500,850 1100,900 T2000,880', w: 5, o: 0.3, sp: 43},
          {d: 'M-80,1000 Q600,960 1200,1000 T2000,990', w: 4, o: 0.25, sp: 52},
        ].map((f, i) => (
          <path key={i} d={f.d} fill="none" stroke={i === 2 ? '#8FB4FF' : '#3D7BFF'} strokeWidth={f.w}
            strokeDasharray={i === 2 ? '24 40' : i === 1 ? '30 46' : '30 40'}
            strokeDashoffset={-t * f.sp} opacity={f.o} />
        ))}
      </svg>
      <Chip left={130} top={150} fontSize={34} opacity={capIn * (1 - capOut)} y={24 * (1 - capIn)}>
        1865 · FINLAND
      </Chip>
    </div>
  );
};

// ---- product pedestals ---------------------------------------------------
const PRODS: Array<{label: string; at: number; icon: React.ReactNode}> = [
  {label: 'PAPER', at: 8.6, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><path d="M34,16 L74,16 L88,32 L88,104 L34,104 Z" /><path d="M74,16 L74,32 L88,32" /><path d="M46,52 L76,52 M46,68 L76,68 M46,84 L66,84" /></g>)},
  {label: 'RUBBER BOOTS', at: 9.55, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5} strokeLinejoin="round"><path d="M40,14 L64,14 L64,58 L86,74 L86,100 L32,100 L32,72 L40,60 Z" /><path d="M32,88 L86,88" /></g>)},
  {label: 'CABLES', at: 10.5, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><circle cx={60} cy={60} r={42} /><circle cx={60} cy={60} r={27} /><circle cx={60} cy={60} r={12} /></g>)},
  {label: 'GAS MASKS', at: 11.45, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><circle cx={60} cy={52} r={32} /><circle cx={48} cy={48} r={8} /><circle cx={72} cy={48} r={8} /><circle cx={60} cy={86} r={13} /><path d="M32,36 L18,22 M88,36 L102,22" /></g>)},
  {label: 'TELEVISIONS', at: 12.4, icon: (<g fill="none" stroke="#8FB4FF" strokeWidth={5}><rect x={20} y={36} width={80} height={54} rx={7} /><path d="M42,36 L58,12 M78,36 L62,12 M44,90 L38,104 M76,90 L82,104" /></g>)},
];
const Products: React.FC = () => {
  const {t} = useT();
  const stageOut = prog(t, 14.25, 0.45);
  if (stageOut >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 110, top: 300, width: 1700, display: 'flex', gap: 36,
      justifyContent: 'center', opacity: 1 - stageOut, transform: `translateY(${-34 * stageOut}px)`}}>
      {PRODS.map((p, i) => {
        const ip = P(t, p.at, 0.5, (x) => easeOutBack(x, 1.7));
        // micro-motion: gentle bob once landed, each pedestal on its own phase
        const bob = ip >= 1 ? Math.sin(t * 1.3 + i * 1.1) * 4 : 0;
        return (
          <div key={i} style={{width: 300, textAlign: 'center', opacity: clamp01(ip * 2),
            transform: `translateY(${48 * (1 - ip) + bob}px)`}}>
            <div style={{height: 250, borderRadius: 20, background: 'linear-gradient(180deg,#141B2A,#0E131C)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 22px 50px rgba(0,0,0,.4)'}}>
              <svg width={130} height={130} viewBox="0 0 120 120">{p.icon}</svg>
            </div>
            <div style={{marginTop: 22, fontSize: 27, fontWeight: 900, letterSpacing: '0.22em', color: C.ink, fontFamily: INTER}}>{p.label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---- trust kline ---------------------------------------------------------
const Trust: React.FC = () => {
  const {t} = useT();
  const outP = prog(t, 16.95, 0.4);
  const words: Array<{w: string; sky?: boolean}> = [{w: 'FINLAND'}, {w: 'TRUSTED'}, {w: 'NOKIA', sky: true}];
  const subIn = P(t, 15.35, 0.45);
  return (
    <>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 760, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 58, opacity: 1 - outP, color: C.ink, fontFamily: INTER}}>
        {words.map((k, i) => {
          const wp = P(t, 14.55 + i * 0.12, 0.45);
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp, transform: `translateY(${50 * (1 - wp)}px)`,
                filter: `blur(${8 * (1 - wp)}px)`, color: k.sky ? C.sky : C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 850, textAlign: 'center',
        fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted,
        fontFamily: INTER, opacity: subIn * (1 - outP), transform: `translateY(${20 * (1 - subIn)}px)`}}>
        THE WAY YOU TRUST WEATHER
      </div>
    </>
  );
};

// ---- Mobira Senator + crown ----------------------------------------------
const CROWN_D = 'M24,148 L44,52 L116,108 L190,28 L264,108 L336,52 L356,148 Z M24,162 L356,162';
const Car: React.FC = () => {
  const {t} = useT();
  const wrapIn = prog(t, 17.45, 0.5);
  if (wrapIn <= 0) return null;
  const senIn = P(t, 18.1, 0.7);
  const senScale = (0.92 + 0.08 * senIn) * (1 + 0.05 * easeInOutQuad(prog(t, 18.85, 6.4)));
  const capIn = P(t, 21.7, 0.5);
  const crownLen = pathLength(CROWN_D);
  const crownP = prog(t, 25.6, 1.6);
  // crown glow pulse keyframes 27.4–29.4 (.55/.95 alternating every .5s)
  const pulse = t < 27.4 ? 0.95 : 0.75 + 0.2 * Math.cos(((t - 27.4) / 0.5) * Math.PI);
  const breathe = 1 + 0.005 * Math.sin(t * 1.2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: wrapIn}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <path d="M0,1080 L0,900 Q480,815 960,845 T1920,875 L1920,1080 Z" fill="#0C1220" />
        <path d="M120,880 L430,420 M1800,880 L1490,420" stroke="#26314A" strokeWidth={16} />
        <circle cx={370} cy={905} r={95} fill="none" stroke="#26314A" strokeWidth={15} />
        <circle cx={370} cy={905} r={26} fill="#26314A" />
        <path d="M370,810 L370,880 M282,945 L345,918 M458,945 L395,918" stroke="#26314A" strokeWidth={12} />
      </svg>
      <div style={{position: 'absolute', left: 1060, top: 300, opacity: clamp01(senIn * 2),
        transform: `translateY(${70 * (1 - senIn)}px) scale(${senScale * breathe})`, transformOrigin: '50% 100%'}}>
        <svg width={560} height={470} viewBox="0 0 560 470">
          <line x1={470} y1={190} x2={540} y2={16} stroke="#8FB4FF" strokeWidth={6} />
          <circle cx={542} cy={13} r={8} fill="#8FB4FF" />
          <rect x={52} y={176} width={452} height={248} rx={20} fill="#1B2436" stroke="#33456B" strokeWidth={4} />
          <rect x={76} y={92} width={308} height={78} rx={36} fill="#232F47" stroke="#33456B" strokeWidth={4} />
          <path d="M384,150 C440,190 420,240 452,268" fill="none" stroke="#33456B" strokeWidth={6} />
          <rect x={86} y={212} width={150} height={60} rx={8} fill="#A8BF97" opacity={0.8} />
          <g fill="#33456B">
            {[226, 276, 326].map((cy) => [330, 386, 442].map((cx) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={14} />
            )))}
          </g>
          <rect x={86} y={310} width={180} height={26} rx={6} fill="#0D1524" />
          <rect x={86} y={352} width={180} height={26} rx={6} fill="#0D1524" />
        </svg>
      </div>
      <Chip left={130} top={150} fontSize={32} opacity={capIn} y={22 * (1 - capIn)}>
        1982 · MOBIRA SENATOR
      </Chip>
      <svg width={380} height={180} viewBox="0 0 380 180" style={{position: 'absolute', left: 1150, top: 130, opacity: pulse}}>
        <path d={CROWN_D} fill="none" stroke="#FFC46B" strokeWidth={7} strokeLinejoin="round"
          strokeDasharray={crownLen} strokeDashoffset={crownLen * (1 - easeInOutQuad(crownP))} />
      </svg>
    </div>
  );
};

export const Ch02: React.FC = () => (
  <>
    <River />
    <Products />
    <Trust />
    <Car />
  </>
);
