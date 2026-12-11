import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
} from 'remotion';
import '../../fonts';

// TEMU — SCENE 1 (HOOK) test build. 1223 frames @30fps = 40.76s, timed to the
// MEASURED speech onsets in vo_parts/part0.mp3 (silencedetect -35dB), not to
// word-proportional estimates. All art is procedural recreation (no assets).
// Beats: B1 journey 0.00-11.41 · B2 receipt 11.41-25.37 · B3 vault 25.37-34.74
// · B4 door/cliff 34.74-40.76. Transitions overlap; camera never still.

const ORANGE = '#FB7701';
const ORANGE_B = '#FF9A3D';
const LOSS = '#FF6B35';
const BG = '#0A0E17';
const PANEL = '#131C30';
const PAPER = '#F5EFE2';
const INK = '#191919';
const TEXT = '#F2F5FA';
const MUTED = '#9AA7BD';
const CASH = '#3E7C4F';
const CASH_L = '#57A773';

const F = (sec: number) => Math.round(sec * 30);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const EIO = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- shared bits ----------
const Stamp: React.FC<{
  t: number;
  at: number;
  x: number;
  y: number;
  label: string;
  color?: string;
  size?: number;
  rot?: number;
}> = ({t, at, x, y, label, color = ORANGE, size = 44, rot = -8}) => {
  const p = prog(t, at, at + 0.16);
  if (p <= 0) return null;
  const scale = lerp(2.4, 1, Easing.in(Easing.cubic)(p));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${scale})`,
        opacity: Math.min(1, p * 3),
        border: `5px solid ${color}`,
        borderRadius: 10,
        color,
        fontFamily: 'Bebas Neue',
        fontSize: size,
        letterSpacing: 3,
        padding: '6px 22px 2px',
        backgroundColor: 'rgba(10,14,23,0.25)',
      }}
    >
      {label}
    </div>
  );
};

// ---------- B1: the journey ----------
const Journey: React.FC<{t: number}> = ({t}) => {
  // flight along quadratic bezier P0(430,560) C(950,150) P1(1470,520)
  const fp = EIO(prog(t, 4.22, 9.4));
  const bx = (p: number) =>
    (1 - p) * (1 - p) * 430 + 2 * (1 - p) * p * 950 + p * p * 1470;
  const by = (p: number) =>
    (1 - p) * (1 - p) * 560 + 2 * (1 - p) * p * 150 + p * p * 520;
  const dx = 2 * (1 - fp) * (950 - 430) + 2 * fp * (1470 - 950);
  const dy = 2 * (1 - fp) * (150 - 560) + 2 * fp * (520 - 150);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const planeX = bx(fp);
  const planeY = by(fp) + Math.sin(t * 2.2) * 5;
  // parcel: packing (factory) -> attached to plane -> doorstep drop
  const packX = lerp(268, 430, EO(prog(t, 1.29, 3.95)));
  let parX = packX;
  let parY = 560;
  if (t >= 4.22 && t < 9.4) {
    parX = planeX;
    parY = planeY + 58;
  } else if (t >= 9.4) {
    const dp = prog(t, 9.4, 9.7);
    parX = 1470;
    parY = lerp(554, 742, Easing.in(Easing.quad)(dp));
    if (t >= 9.7) {
      const b = Math.abs(Math.sin((t - 9.7) * 9)) * Math.max(0, 1 - (t - 9.7) / 0.55) * 16;
      parY = 742 - b;
    }
  }
  const caseIn = prog(t, 2.2, 3.2); // phone case slides into the box
  const dist = Math.floor(10000 * fp).toLocaleString('en-US');
  const doorIn = EO(prog(t, 7.95, 8.65));
  const tagP = prog(t, 0.45, 0.75);
  const camScale = 1 + 0.06 * prog(t, 0, 11.4);
  const arcLen = fp * 1000;
  return (
    <AbsoluteFill style={{backgroundColor: BG, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camScale})`,
          transformOrigin: '50% 55%',
        }}
      >
        {/* dotted world suggestion */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <defs>
            <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="3.2" fill="#22334F" />
            </pattern>
          </defs>
          <path
            d="M120 300 L560 240 L760 330 L700 520 L520 640 L300 620 L150 480 Z"
            fill="url(#dots)"
            stroke="#2C425F"
            strokeWidth="2"
          />
          <path
            d="M1180 260 L1620 210 L1800 330 L1720 560 L1450 640 L1250 500 L1170 380 Z"
            fill="url(#dots)"
            stroke="#2C425F"
            strokeWidth="2"
          />
          {/* route arc */}
          <path
            d="M430 560 Q950 150 1470 520"
            fill="none"
            stroke={ORANGE}
            strokeWidth="4"
            pathLength={1000}
            strokeDasharray="1000"
            strokeDashoffset={1000 - arcLen}
            opacity="0.9"
          />
          <text x="880" y="712" fill="#5B7BA6" fontSize="24" letterSpacing="8" fontFamily="Inter" fontWeight="600" opacity="0.65">
            PACIFIC OCEAN
          </text>
          <text x="330" y="290" fill="#5B7BA6" fontSize="26" letterSpacing="6" fontFamily="Inter" fontWeight="700" opacity="0.8">
            CHINA
          </text>
          <text x="1420" y="290" fill="#5B7BA6" fontSize="26" letterSpacing="6" fontFamily="Inter" fontWeight="700" opacity="0.8">
            USA
          </text>
          {/* clouds (parallax drift) */}
          {[0, 1, 2, 3].map((i) => (
            <ellipse
              key={i}
              cx={300 + i * 420 - ((t * (14 + i * 5)) % 240)}
              cy={150 + i * 52}
              rx={120 + i * 26}
              ry={22}
              fill="#FFFFFF"
              opacity="0.05"
            />
          ))}
        </svg>
        {/* cargo ship crossing the sea lane below the arc (independent drift) */}
        {(() => {
          const shipP = EIO(prog(t, 2.2, 11.41));
          const shipX = lerp(520, 1210, shipP);
          const bob = Math.sin(t * 1.25) * 4;
          return (
            <div style={{position: 'absolute', left: shipX, top: 664 + bob, width: 264, height: 96, opacity: 0.92}}>
              <svg width="264" height="96" viewBox="0 0 264 96">
                <ellipse cx="30" cy="86" rx="52" ry="5" fill="#FFFFFF" opacity={0.10 + 0.05 * Math.sin(t * 2.1)} />
                <ellipse cx="86" cy="89" rx="34" ry="4" fill="#FFFFFF" opacity="0.07" />
                <path d="M28 58 L236 58 L218 84 L52 84 Z" fill="#1B2947" stroke="#33486B" strokeWidth="2" />
                <rect x="52" y="34" width="42" height="24" fill={ORANGE} />
                <rect x="98" y="34" width="42" height="24" fill="#2E5A87" />
                <rect x="144" y="34" width="42" height="24" fill="#3E7C4F" />
                <rect x="52" y="12" width="42" height="20" fill="#B34A2E" />
                <rect x="98" y="12" width="42" height="20" fill="#31435F" />
                <rect x="196" y="18" width="30" height="40" fill="#C7D3E6" />
                <rect x="202" y="24" width="18" height="10" fill="#22334F" />
                <rect x="206" y="4" width="6" height="16" fill="#8FA3BF" />
              </svg>
            </div>
          );
        })()}
        {/* factory card */}
        <div
          style={{
            position: 'absolute',
            left: 150,
            top: 470,
            width: 300,
            height: 210,
            backgroundColor: PANEL,
            borderRadius: 14,
            border: '2px solid #2C425F',
          }}
        >
          <div style={{position: 'absolute', left: 26, top: -64, width: 34, height: 64, backgroundColor: '#1B2947'}}>
            {[0, 1, 2, 3, 4].map((i) => {
              const ph = (t * 0.28 + i * 0.21) % 1;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 4 - ph * 14,
                    top: -14 - ph * 56,
                    width: 24 + ph * 26,
                    height: 24 + ph * 26,
                    borderRadius: '50%',
                    backgroundColor: '#8FA3BF',
                    opacity: 0.34 * (1 - ph),
                  }}
                />
              );
            })}
          </div>
          <div style={{display: 'flex', gap: 10, padding: '58px 22px 0'}}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  width: 52,
                  height: 44,
                  backgroundColor: i % 2 ? '#3A5070' : '#22334F',
                  borderRadius: 4,
                  opacity: i % 2 ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.9)) : 1,
                }}
              />
            ))}
          </div>
          {/* inner conveyor: small parcels ride the factory's own belt line */}
          <div style={{position: 'absolute', left: 16, right: 16, top: 190, height: 8, backgroundColor: '#22334F', borderRadius: 4}} />
          {[0, 1].map((i) => {
            const sp = [30, 47][i];
            const px = 20 + ((t * sp + i * 150) % 236);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: px,
                  top: 170,
                  width: 27,
                  height: 20,
                  backgroundColor: i ? '#E56A00' : ORANGE,
                  borderRadius: 3,
                }}
              >
                <div style={{position: 'absolute', left: '50%', top: 0, width: 4, height: '100%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
              </div>
            );
          })}
          <div
            style={{
              color: MUTED,
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: 3,
              padding: '16px 22px',
            }}
          >
            FACTORY · GUANGDONG
          </div>
        </div>
        {/* doorstep card */}
        <div
          style={{
            position: 'absolute',
            left: 1300,
            top: 400,
            width: 340,
            height: 420,
            backgroundColor: PANEL,
            borderRadius: 14,
            border: '2px solid #2C425F',
            opacity: doorIn,
            transform: `translateY(${lerp(46, 0, doorIn)}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 105,
              top: 60,
              width: 130,
              height: 250,
              backgroundColor: '#0D1526',
              borderRadius: '70px 70px 6px 6px',
              border: '3px solid #33486B',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 16,
                top: 128,
                width: 13,
                height: 13,
                borderRadius: '50%',
                backgroundColor: ORANGE_B,
              }}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              right: 34,
              top: 44,
              width: 16,
              height: 16,
              borderRadius: '50%',
              backgroundColor: '#FFD98A',
              boxShadow: '0 0 26px 8px rgba(255,217,138,0.5)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 85,
              top: 356,
              width: 170,
              height: 26,
              backgroundColor: '#1B2947',
              borderRadius: 6,
            }}
          />
          <div
            style={{
              color: MUTED,
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: 3,
              position: 'absolute',
              bottom: 12,
              left: 22,
            }}
          >
            DOORSTEP · OHIO
          </div>
        </div>
        {/* plane */}
        {t >= 4.22 && t < 9.55 && (
          <svg
            width="230"
            height="122"
            viewBox="0 0 150 80"
            style={{
              position: 'absolute',
              left: planeX - 115,
              top: planeY - 61,
              transform: `rotate(${ang + Math.sin(fp * Math.PI) * -8}deg)`,
              zIndex: 5,
            }}
          >
            <path
              d="M6 44 L60 40 L96 14 L110 14 L96 40 L144 38 L148 44 L148 48 L96 48 L108 68 L96 68 L78 48 L20 52 Z"
              fill="#C7D3E6"
            />
            <rect x="118" y="40" width="16" height="7" fill={ORANGE} />
          </svg>
        )}
        {/* parcel + case + price tag */}
        <div
          style={{
            position: 'absolute',
            left: parX - 37,
            top: parY - 28,
            width: 74,
            height: 56,
            // the parcel breathes on the belt / in the air — never dead weight
            transform: `translateY(${Math.sin(t * 1.6) * 1.6}px)`,
          }}
        >
          {caseIn < 1 && t < 4.22 && (
            <div
              style={{
                position: 'absolute',
                left: lerp(-128, 18, EO(caseIn)),
                top: 2,
                width: 38,
                height: 54,
                borderRadius: 7,
                backgroundColor: '#31435F',
                border: '2px solid #5B7BA6',
              }}
            >
              <div style={{width: 8, height: 8, borderRadius: '50%', backgroundColor: '#0A0E17', margin: '6px auto'}} />
            </div>
          )}
          {t < 4.22 && (
            <div
              style={{
                position: 'absolute',
                left: -150,
                top: 62,
                width: 330,
                height: 10,
                borderRadius: 5,
                background:
                  'repeating-linear-gradient(90deg, #2C425F 0 26px, #16203A 26px 52px)',
                backgroundPositionX: -t * 90,
                opacity: 0.9,
              }}
            />
          )}
          {/* parcels riding the packing belt at their own speeds, feeding the line */}
          {t < 4.22 &&
            [0, 1, 2].map((i) => {
              const sp = [52, 71, 93][i];
              const off = [0, 130, 235][i];
              const px = -182 + ((t * sp + off) % 322);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: px,
                    top: 36,
                    width: 34,
                    height: 26,
                    backgroundColor: i === 1 ? '#E56A00' : ORANGE,
                    borderRadius: 4,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.35)',
                  }}
                >
                  <div style={{position: 'absolute', left: '50%', top: 0, width: 5, height: '100%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
                </div>
              );
            })}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: ORANGE,
              borderRadius: 7,
              boxShadow: '0 8px 22px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{position: 'absolute', left: '50%', top: 0, width: 7, height: '100%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
            <div
              style={{
                color: '#FFF',
                fontFamily: 'Bebas Neue',
                fontSize: 17,
                letterSpacing: 1,
                textAlign: 'center',
                marginTop: 19,
              }}
            >
              TEMU
            </div>
          </div>
          {tagP > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 44,
                top: -34,
                transform: `rotate(${lerp(-32, 14, EO(tagP))}deg)`,
                transformOrigin: '0 100%',
                backgroundColor: PAPER,
                color: INK,
                fontFamily: 'Bebas Neue',
                fontSize: 34,
                padding: '3px 12px 0',
                borderRadius: 6,
                boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
              }}
            >
              $2.00
            </div>
          )}
        </div>
        {/* distance ticker */}
        {fp > 0 && fp < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 830,
              top: 640,
              color: TEXT,
              fontFamily: 'Inter',
              fontWeight: 800,
              fontSize: 30,
            }}
          >
            {dist} <span style={{color: MUTED, fontSize: 20, fontWeight: 600}}>km flown</span>
          </div>
        )}
        {/* light pulses travelling the drawn part of the route arc */}
        {fp > 0 &&
          [0, 1, 2].map((k) => {
            const pp = ((t * 0.13 + k / 3) % 1) * fp;
            return (
              <div
                key={k}
                style={{
                  position: 'absolute',
                  left: bx(pp) - 7,
                  top: by(pp) - 7,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: ORANGE_B,
                  boxShadow: '0 0 16px 5px rgba(255,154,61,0.55)',
                  opacity: 0.85,
                }}
              />
            );
          })}
        <Stamp t={t} at={10.3} x={1175} y={838} label="FREE SHIPPING" size={38} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- B2: the receipt ----------
const RLine: React.FC<{
  t: number;
  at: number;
  label: string;
  value?: string;
  bold?: boolean;
  small?: boolean;
}> = ({t, at, label, value, bold, small}) => {
  const p = EO(prog(t, at, at + 0.4));
  if (p <= 0) return null;
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        opacity: p,
        transform: `translateY(${lerp(8, 0, p)}px)`,
        fontFamily: 'Inter',
        fontWeight: bold ? 800 : 600,
        fontSize: small ? 21 : 27,
        color: INK,
        padding: '7px 0',
      }}
    >
      <span>{label}</span>
      {value && <span>{value}</span>}
    </div>
  );
};

// a cost line whose value COUNTS UP as the line lands — the audit's
// arithmetic builds step by step instead of arriving as one rolled total
const CLine: React.FC<{
  t: number;
  at: number;
  dur: number;
  label: string;
  amount: number;
}> = ({t, at, dur, label, amount}) => {
  const p = EO(prog(t, at, at + 0.4));
  if (p <= 0) return null;
  const v = amount * EO(prog(t, at, at + dur));
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        opacity: p,
        transform: `translateY(${lerp(8, 0, p)}px)`,
        fontFamily: 'Inter',
        fontWeight: 600,
        fontSize: 21,
        color: INK,
        padding: '7px 0',
      }}
    >
      <span>{label}</span>
      <span>${v.toFixed(2)}</span>
    </div>
  );
};

const Receipt: React.FC<{t: number}> = ({t}) => {
  const paperH = lerp(110, 850, EIO(prog(t, 11.8, 23.2)));
  // the true cost accumulates in three surges, one per cost line:
  // 31 (flight) -> 45 (+warehouse) -> 55 (+ads) — a calculation, not a roll
  const trueCost =
    31 * EO(prog(t, 18.8, 20.15)) +
    14 * EO(prog(t, 20.3, 21.65)) +
    10 * EO(prog(t, 21.8, 22.95));
  const activeLineY = (() => {
    const marks: Array<[number, number]> = [
      [14.3, 83], [15.9, 124], [18.8, 208], [20.3, 243], [21.8, 278], [22.95, 392],
    ];
    let y = 83;
    for (const [at, yy] of marks) if (t >= at) y = yy;
    return y;
  })();
  const hlOn = t >= 14.2 && t < 23.3;
  const lampDip = t > 13.1 && t < 13.5 ? 0.55 : 1;
  return (
    <AbsoluteFill style={{backgroundColor: '#0C1120', overflow: 'hidden'}}>
      {/* lamp cone */}
      <div
        style={{
          position: 'absolute',
          right: -100,
          top: -160,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,214,140,0.20) 0%, rgba(255,214,140,0) 62%)',
          opacity: lampDip,
        }}
      />
      {t < 14.2 && (
        <div
          style={{
            position: 'absolute',
            right: 130,
            top: 240,
            fontFamily: 'Bebas Neue',
            fontSize: 380,
            color: 'transparent',
            WebkitTextStroke: '3px #26365A',
            opacity: 0.8,
            transform: `scale(${1 + 0.045 * Math.sin(t * 2.4)}) rotate(${Math.sin(t * 1.7) * 1.6}deg)`,
          }}
        >
          ?
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${lerp(0, -46, prog(t, 11.4, 25.4))}px) scale(${1 + 0.055 * EIO(prog(t, 11.4, 25.4))})`,
        }}
      >
        {/* printer slot */}
        <div
          style={{
            position: 'absolute',
            left: 640,
            top: 66,
            width: 640,
            height: 40,
            backgroundColor: '#1B2947',
            borderRadius: 10,
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        />
        {/* paper */}
        <div
          style={{
            position: 'absolute',
            left: 660,
            top: 100,
            width: 600,
            height: paperH,
            backgroundColor: PAPER,
            borderRadius: '0 0 10px 10px',
            boxShadow: '0 24px 50px rgba(0,0,0,0.55)',
            transform: `rotate(${Math.sin(t * 0.8) * 0.35}deg)`,
            overflow: 'hidden',
            padding: '26px 38px',
            boxSizing: 'border-box',
          }}
        >
          {hlOn && (
            <div
              style={{
                position: 'absolute',
                left: 22,
                right: 22,
                top: activeLineY,
                height: 44,
                backgroundColor: 'rgba(251,119,1,0.30)',
                borderRadius: 6,
                transition: 'none',
              }}
            />
          )}
          <div style={{fontFamily: 'Bebas Neue', fontSize: 34, letterSpacing: 3, color: INK, textAlign: 'center'}}>
            TEMU · ORDER AUDIT
          </div>
          <div style={{borderTop: '3px dashed #9A917E', margin: '12px 0 6px'}} />
          <RLine t={t} at={14.3} label="PHONE CASE" value="$2.00" />
          <RLine t={t} at={15.9} label="SHIPPING" value="$0.00 · FREE" />
          <div style={{borderTop: '2px solid #C9C0AA', margin: '10px 0 2px', opacity: prog(t, 17.5, 17.9)}} />
          <RLine t={t} at={17.6} label="WHAT IT REALLY COST" small bold />
          <CLine t={t} at={18.8} dur={1.35} label="FLIGHT + SHIPPING" amount={31} />
          <CLine t={t} at={20.3} dur={1.35} label="WAREHOUSE + HANDLING" amount={14} />
          <CLine t={t} at={21.8} dur={1.15} label="ADS + DISCOUNTS" amount={10} />
          {t >= 18.8 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'Inter',
                fontWeight: 800,
                fontSize: 29,
                color: INK,
                padding: '10px 0 2px',
              }}
            >
              <span>TRUE COST</span>
              <span>≈ ${trueCost.toFixed(2)}</span>
            </div>
          )}
          <RLine t={t} at={22.6} label="CUSTOMER PAID" value="$25.00" bold />
          {t >= 22.95 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'Inter',
                fontWeight: 800,
                fontSize: 27,
                color: LOSS,
                padding: '8px 0 2px',
                opacity: prog(t, 22.95, 23.25),
              }}
            >
              <span>LEFT OVER</span>
              <span>−${(30 * EO(prog(t, 23.0, 23.3))).toFixed(2)}</span>
            </div>
          )}
          <div style={{height: 120}} />
        </div>
        <Stamp t={t} at={23.3} x={706} y={806} label="NET LOSS −$30.00" color={LOSS} size={52} rot={-6} />
        {t >= 23.55 && (
          <div
            style={{
              position: 'absolute',
              left: 762,
              top: 906,
              backgroundColor: '#1B2947',
              color: MUTED,
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: 2,
              padding: '6px 14px',
              borderRadius: 6,
              opacity: prog(t, 23.55, 23.85),
            }}
          >
            ANALYSTS' ESTIMATE
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- B3: the vault ----------
const CashStack: React.FC<{x: number; y: number; s: number; t: number; ph: number}> = ({x, y, s, t, ph}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${s}) translateY(${Math.sin(t * 0.85 + ph) * 2.4}px)`,
      transformOrigin: '0 0',
    }}
  >
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          width: 118,
          height: 34,
          backgroundColor: i % 2 ? CASH_L : CASH,
          borderRadius: 4,
          marginBottom: 5,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: 48, top: 0, width: 22, height: '100%', backgroundColor: '#D9C58A'}} />
        {/* light breathing across the band — every stack on its own phase */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.20), transparent 60%)',
            opacity: 0.10 + 0.09 * (0.5 + 0.5 * Math.sin(t * 0.5 + ph * 2 + i * 1.3)),
          }}
        />
      </div>
    ))}
  </div>
);

// gold-toned coin sack (visual script's B3 dressing), swaying on its own phase
const CoinSack: React.FC<{x: number; y: number; s: number; t: number; ph: number}> = ({x, y, s, t, ph}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${s}) translateY(${Math.sin(t * 0.8 + ph) * 2}px) rotate(${Math.sin(t * 0.6 + ph) * 1.1}deg)`,
      transformOrigin: '50% 100%',
    }}
  >
    <div style={{width: 88, height: 98, backgroundColor: '#8A6D2F', borderRadius: '40px 40px 26px 26px', position: 'relative'}}>
      <div style={{position: 'absolute', left: 29, top: -13, width: 30, height: 20, backgroundColor: '#6E5626', borderRadius: 6}} />
      <div style={{color: '#E9C46A', fontFamily: 'Bebas Neue', fontSize: 46, textAlign: 'center', marginTop: 24}}>$</div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '40px 40px 26px 26px',
          background: 'linear-gradient(120deg, rgba(255,255,255,0.16), transparent 55%)',
          opacity: 0.5 + 0.5 * Math.sin(t * 0.45 + ph * 1.7),
        }}
      />
    </div>
  </div>
);

const Vault: React.FC<{t: number}> = ({t}) => {
  const roll = EO(prog(t, 25.8, 29.4));
  const cash = 67 * roll;
  const lockPulse = 1 + 0.05 * Math.max(0, 1 - Math.abs(t - 29.45) / 0.22);
  const crane = prog(t, 25.4, 34.7);
  const flutter = prog(t, 30.6, 31.8);
  const gleam = prog(t, 31.9, 33.4);
  return (
    <AbsoluteFill style={{backgroundColor: '#0A101F', overflow: 'hidden'}}>
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 210 + row * 240 + lerp(30, -34, crane) * (1 + row * 0.4),
            height: 130,
            borderBottom: '10px solid #22334F',
            // depth parallax: each shelf row drifts and scales at its own rate
            transform: `translateX(${lerp(0, -30 * (1 + row * 0.45), crane)}px) scale(${0.95 + row * 0.045})`,
            transformOrigin: '0 50%',
            opacity: row === 0 ? 0.88 : 1,
          }}
        >
          {Array.from({length: 7}).map((_, i) => {
            const isSack = (row === 0 && i === 3) || (row === 1 && i === 5) || (row === 2 && i === 1);
            const sx = 110 + i * 255 + row * 60;
            const ss = 0.92 + rnd(row * 10 + i) * 0.25;
            return isSack ? (
              <CoinSack key={i} x={sx + 12} y={-2} s={ss} t={t} ph={row * 3.1 + i * 1.37} />
            ) : (
              <CashStack key={i} x={sx} y={6} s={ss} t={t} ph={row * 3.1 + i * 1.37} />
            );
          })}
        </div>
      ))}
      {/* dust motes */}
      {Array.from({length: 22}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: rnd(i) * 1800 + Math.sin(t * 0.4 + i) * 22,
            top: rnd(i + 40) * 950 + Math.cos(t * 0.3 + i * 1.7) * 16,
            width: 5,
            height: 5,
            borderRadius: '50%',
            backgroundColor: '#FFE9B8',
            opacity: 0.28,
          }}
        />
      ))}
      {/* centre plate */}
      <div
        style={{
          position: 'absolute',
          left: 560,
          top: 400,
          width: 800,
          height: 250,
          borderRadius: 18,
          background: 'linear-gradient(145deg, #2A3852, #16203A 55%, #232F49)',
          border: '3px solid #3D5578',
          boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
          transform: `scale(${lockPulse})`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 190,
            left: lerp(-220, 860, gleam),
            background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.13), transparent)',
          }}
        />
        <div
          style={{
            color: MUTED,
            fontFamily: 'Inter',
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 5,
            textAlign: 'center',
            marginTop: 34,
          }}
        >
          CASH ON HAND · PDD HOLDINGS
        </div>
        <div
          style={{
            color: TEXT,
            fontFamily: 'Bebas Neue',
            fontSize: 118,
            textAlign: 'center',
            lineHeight: 1.05,
          }}
        >
          ${cash.toFixed(1)} BILLION
        </div>
      </div>
      {/* foreground parcel + fluttering receipt */}
      <div style={{position: 'absolute', left: 130, top: 880, width: 92, height: 68, backgroundColor: ORANGE, borderRadius: 8}}>
        <div style={{position: 'absolute', left: '50%', top: 0, width: 8, height: '100%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 118,
          top: 838,
          backgroundColor: PAPER,
          color: LOSS,
          fontFamily: 'Bebas Neue',
          fontSize: 26,
          padding: '3px 10px 0',
          borderRadius: 5,
          transform: 'rotate(-7deg)',
        }}
      >
        −$30
      </div>
      {flutter > 0 && (
        <div
          style={{
            position: 'absolute',
            left: lerp(1500, 236, EIO(flutter)),
            top: lerp(120, 852, Easing.in(Easing.quad)(flutter)),
            width: 64,
            height: 88,
            backgroundColor: PAPER,
            borderRadius: 4,
            transform: `rotate(${lerp(24, 380, flutter)}deg)`,
            opacity: 0.95,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// one engraved clause plate on the door — its highlight sweeps in sequence
// as the VO unfolds the loophole; both plates dim as the gap irises shut
const ClausePlate: React.FC<{t: number; at: number; text: string; closeP: number}> = ({t, at, text, closeP}) => {
  const hp = EO(prog(t, at, at + 0.5));
  return (
    <div
      style={{
        margin: '14px auto 0',
        width: 560,
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center',
        backgroundColor: '#1B2947',
        border: '2px solid #33486B',
        borderRadius: 6,
        padding: '8px 0',
        opacity: 1 - closeP * 0.5,
        fontFamily: 'Inter',
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: 3,
        color: hp > 0.4 ? '#FFE9B8' : '#8FA3BF',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(251,119,1,0.30)',
          transform: `scaleX(${hp})`,
          transformOrigin: '0 50%',
        }}
      />
      <span style={{position: 'relative'}}>{text}</span>
    </div>
  );
};

// ---------- B4: the door and the cliff ----------
const Door: React.FC<{t: number}> = ({t}) => {
  const closeP = prog(t, 38.3, 38.65);
  const gapH = lerp(46, 0, Easing.in(Easing.quad)(closeP));
  const glow = 0.55 + 0.45 * prog(t, 35.64, 36.2);
  const pull = EO(prog(t, 38.6, 40.76));
  const groupScale = lerp(1, 0.8, pull);
  const crackP = prog(t, 39.6, 40.45);
  const tip = Easing.in(Easing.quad)(prog(t, 39.5, 40.76)) * 8;
  const parcels = Array.from({length: 9}).map((_, i) => {
    const start = 34.85 + i * 0.42;
    const x = 1560 - (t - start) * 300;
    return {i, start, x};
  });
  return (
    <AbsoluteFill style={{backgroundColor: BG, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${lerp(0, -190, pull)}px) scale(${groupScale})`,
          transformOrigin: '50% 88%',
        }}
      >
        {/* door */}
        <div
          style={{
            position: 'absolute',
            left: 560,
            top: 70,
            width: 800,
            height: 830,
            background: 'linear-gradient(180deg, #232F49, #141E33)',
            border: '6px solid #3D5578',
            borderRadius: 12,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 110 + i * 190,
                top: 0,
                width: 3,
                height: '100%',
                backgroundColor: 'rgba(255,255,255,0.07)',
              }}
            />
          ))}
          {Array.from({length: 10}).map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: i % 2 ? 756 : 26,
                top: 60 + Math.floor(i / 2) * 190,
                width: 15,
                height: 15,
                borderRadius: '50%',
                backgroundColor: '#3D5578',
              }}
            />
          ))}
          <div
            style={{
              color: '#C7D3E6',
              fontFamily: 'Bebas Neue',
              fontSize: 74,
              letterSpacing: 10,
              textAlign: 'center',
              marginTop: 66,
            }}
          >
            DE MINIMIS
          </div>
          <div
            style={{
              margin: '18px auto 0',
              width: 520,
              textAlign: 'center',
              color: INK,
              backgroundColor: '#C8BFA9',
              fontFamily: 'Inter',
              fontWeight: 800,
              fontSize: 25,
              letterSpacing: 2,
              padding: '9px 0',
              borderRadius: 6,
            }}
          >
            PARCELS UNDER $800 — NO TAX
          </div>
          <ClausePlate t={t} at={35.05} text="§ 1321 — THE SMALL-PARCEL RULE" closeP={closeP} />
          <ClausePlate t={t} at={36.05} text="RAISED FROM $200 — BACK IN 2016" closeP={closeP} />
          <div
            style={{
              margin: '48px auto 0',
              width: 300,
              height: 300,
              borderRadius: '50%',
              border: '4px solid rgba(199,211,230,0.20)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(199,211,230,0.34)',
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: 4,
              textAlign: 'center',
              lineHeight: 1.5,
              transform: `rotate(${t * 1.15}deg)`,
            }}
          >
            SECTION
            <br />
            321
          </div>
          {/* the gap */}
          <div
            style={{
              position: 'absolute',
              left: 60,
              right: 60,
              bottom: 0,
              height: gapH,
              backgroundColor: '#FFF3D6',
              boxShadow: `0 0 ${44 * glow * (gapH / 46)}px ${18 * glow * (gapH / 46)}px rgba(255,190,90,${0.75 * glow * (gapH / 46)})`,
              opacity: gapH <= 0.5 ? 0 : 1,
              borderRadius: '8px 8px 0 0',
            }}
          />
        </div>
        {/* streaming parcels */}
        {parcels.map(({i, start, x}) => {
          if (t < start) return null;
          if (closeP > 0 && x < 1330) return null; // stream cut off at the door
          const y = 858 + Math.sin(t * 7 + i * 2.4) * 3;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 58,
                height: 42,
                backgroundColor: ORANGE,
                borderRadius: 6,
                opacity: x < 90 ? 0 : 1,
              }}
            >
              <div style={{position: 'absolute', left: '50%', top: 0, width: 6, height: '100%', backgroundColor: 'rgba(0,0,0,0.22)'}} />
            </div>
          );
        })}
        {/* piled parcels after closing */}
        {closeP > 0 &&
          [0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 1406 + (i % 2) * 40,
                top: 858 - Math.floor(i / 2) * 36,
                width: 46,
                height: 34,
                backgroundColor: ORANGE,
                borderRadius: 5,
                opacity: prog(t, 38.45 + i * 0.22, 38.65 + i * 0.22),
              }}
            />
          ))}
        {/* ground + cliff + crack + machine (revealed on pull-back) */}
        {pull > 0 && (
          <>
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} viewBox="0 0 1920 1080">
              <path d="M0 908 L1560 908 L1620 1080 L1920 1080 L1920 908" fill="none" />
              <line x1="0" y1="908" x2="1560" y2="908" stroke="#3D5578" strokeWidth="6" />
              <path d="M1560 908 L1606 1080" stroke="#3D5578" strokeWidth="6" />
              <path
                d="M1180 908 L1270 916 L1336 904 L1412 918 L1480 906 L1560 920"
                fill="none"
                stroke={ORANGE}
                strokeWidth="6"
                strokeDasharray="430"
                strokeDashoffset={430 - crackP * 430}
                strokeLinejoin="round"
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                left: 1390,
                top: 764,
                width: 204,
                height: 144,
                transform: `rotate(${tip}deg)`,
                transformOrigin: '100% 100%',
                opacity: pull,
              }}
            >
              <div style={{position: 'absolute', left: 0, bottom: 0, width: 74, height: 74, backgroundColor: '#22334F', borderRadius: 4}}>
                <div style={{position: 'absolute', left: 12, top: -26, width: 14, height: 26, backgroundColor: '#22334F'}} />
              </div>
              <div style={{position: 'absolute', right: 0, bottom: 0, width: 56, height: 40, backgroundColor: ORANGE, borderRadius: 5}} />
              <div style={{position: 'absolute', right: 66, bottom: 44, width: 44, height: 26, backgroundColor: ORANGE, borderRadius: 4, opacity: 0.85}} />
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- captions (measured onsets) ----------
type Cap = {from: number; to: number; segs: Array<[string, boolean]>};
const CAPS: Cap[] = [
  {from: 0.0, to: 0.93, segs: [['Two dollars.', true]]},
  {from: 1.29, to: 3.95, segs: [['That is what Temu charged for a ', false], ['phone case', true], [',', false]]},
  {from: 4.22, to: 5.79, segs: [['shipped from a ', false], ['factory in China', true], [',', false]]},
  {from: 6.19, to: 7.8, segs: [['flown ', false], ['halfway around the world', true], [',', false]]},
  {from: 8.1, to: 9.94, segs: [['and dropped on a doorstep in ', false], ['Ohio', true], ['.', false]]},
  {from: 10.21, to: 10.74, segs: [['Free shipping.', true]]},
  {from: 11.41, to: 13.6, segs: [['So here is the question nobody could answer.', false]]},
  {from: 14.13, to: 18.67, segs: [['Analysts estimated Temu was ', false], ['losing money', true], [' on almost every order it shipped —', false]]},
  {from: 19.25, to: 24.98, segs: [['at its worst, an estimated ', false], ['thirty dollars lost', true], [' on an average order of twenty-five.', false]]},
  {from: 25.37, to: 29.58, segs: [['And yet the company behind it sits on ', false], ['sixty-seven billion dollars', true], [' in cash.', false]]},
  {from: 30.31, to: 34.1, segs: [['How does losing money on everything you sell ', false], ['make you rich?', true]]},
  {from: 34.74, to: 36.37, segs: [['The answer is a ', false], ['loophole', true], ['.', false]]},
  {from: 36.91, to: 40.51, segs: [['And the day the loophole closed, the whole machine ', false], ['fell off a cliff', true], ['.', false]]},
];

const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = CAPS.find((c) => t >= c.from && t < c.to);
  if (!cap) return null;
  const fadeIn = clamp01((t - cap.from) / 0.1);
  const fadeOut = clamp01((cap.to - t) / 0.1);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 44,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div
        style={{
          maxWidth: 1420,
          backgroundColor: 'rgba(6,9,16,0.78)',
          borderRadius: 12,
          padding: '12px 26px',
          fontFamily: 'Inter',
          fontWeight: 700,
          fontSize: 33,
          lineHeight: 1.3,
          textAlign: 'center',
          color: TEXT,
        }}
      >
        {cap.segs.map(([s, hot], i) => (
          <span key={i} style={hot ? {color: ORANGE_B} : undefined}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- composition ----------
export const TEMU_S1_FRAMES = 1223;

export const TemuScene1: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  // transition envelopes
  const b2x = lerp(1500, 0, EO(prog(t, 10.9, 11.9))); // receipt slides over
  const b3x = lerp(1700, 0, EO(prog(t, 24.9, 25.6))); // vault whips in
  const b3out = lerp(0, -500, EO(prog(t, 24.9, 25.6)));
  const b4o = prog(t, 34.2, 34.9); // door fades/pushes in
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      {t < 12.3 && <Journey t={t} />}
      {t >= 10.9 && t < 25.9 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            // slow push-in across the audit beat: the crossfade pocket at
            // 11.7-13.1 (map gone, paper still a strip) never sits still
            transform: `translateX(${b2x + (t >= 24.9 ? b3out : 0)}px) scale(${1 + 0.028 * prog(t, 11.41, 25.37)})`,
            transformOrigin: '50% 42%',
          }}
        >
          <Receipt t={t} />
        </div>
      )}
      {t >= 24.9 && t < 35.2 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateX(${b3x}px) scale(${1 + 0.045 * prog(t, 25.4, 34.7)})`,
            transformOrigin: '50% 46%',
            opacity: 1 - b4o,
          }}
        >
          <Vault t={t} />
        </div>
      )}
      {t >= 34.2 && (
        <div style={{position: 'absolute', inset: 0, opacity: b4o}}>
          <Door t={t} />
        </div>
      )}
      {/* vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)',
          pointerEvents: 'none',
        }}
      />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
