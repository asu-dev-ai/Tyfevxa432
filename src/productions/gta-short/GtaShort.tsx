import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Caption} from '../../components/Caption';
import {Counter} from '../../components/Counter';
import {ChartLine} from '../../components/ChartLine';
import {KineticType} from '../../components/KineticType';
import {ProgressTimeline} from '../../components/ProgressTimeline';
import {Stamp} from '../../components/Stamp';
import {EASE, Leak, Motes, Orb, Sweep, clamp01, lerp, prog} from '../../components/lib';

// GTA 6 SHORT — "The Night the Trailer Leaked" (queue slot #2, 7 Dec 9 PM PKT).
// Vertical 1080x1920, 1170 frames / 39.00s, timed to the MEASURED VO
// (audio/vo_full.wav — see VISUAL_PLAN.md). Hook = midnight-leak scene cold-open.
// Palette: neon-night "Vice" — indigo night, magenta, cyan, sunset orange, gold.
// All subjects are original code-drawn stylized recreations. Audio is NOT in the
// composition: silent render -> tools/sfx/mix-sfx.mjs (VO + impact-keyed SFX).

const INK = '#0D0618';
const CREAM = '#F7F3E9';
const MAGENTA = '#FF2E88';
const CYAN = '#22D3EE';
const ORANGE = '#FF9E3D';
const GOLD = '#FFC93D';

// deterministic pseudo-random (module-stable across renders)
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const STARS = (() => {
  const r = rng(41);
  return Array.from({length: 70}, () => ({
    x: r() * 1080,
    y: r() * 900,
    s: 2 + r() * 3,
    p: r() * Math.PI * 2,
  }));
})();

const BUILDINGS_BACK = (() => {
  const r = rng(7);
  const out: Array<{x: number; w: number; h: number}> = [];
  let x = -20;
  while (x < 1100) {
    const w = 90 + r() * 110;
    out.push({x, w, h: 260 + r() * 260});
    x += w + 6;
  }
  return out;
})();

const BUILDINGS_FRONT = (() => {
  const r = rng(13);
  const out: Array<{x: number; w: number; h: number; wins: Array<{x: number; y: number; p: number; c: string}>}> = [];
  let x = -30;
  while (x < 1100) {
    const w = 120 + r() * 130;
    const h = 170 + r() * 240;
    const wins: Array<{x: number; y: number; p: number; c: string}> = [];
    const cols = Math.floor(w / 34);
    const rows = Math.floor(h / 44);
    for (let cx = 0; cx < cols; cx++) {
      for (let cy = 0; cy < rows; cy++) {
        if (r() > 0.42) {
          wins.push({
            x: 14 + cx * 34,
            y: 16 + cy * 44,
            p: r() * Math.PI * 2,
            c: r() > 0.72 ? MAGENTA : r() > 0.45 ? CYAN : '#FFD98A',
          });
        }
      }
    }
    out.push({x, w, h, wins});
    x += w + 10;
  }
  return out;
})();

const MOTES = [
  {size: 8, top: 260, left: 130},
  {size: 6, top: 560, left: 900},
  {size: 7, top: 900, left: 170},
  {size: 5, top: 1180, left: 930},
  {size: 8, top: 1460, left: 280},
  {size: 6, top: 380, left: 580},
];

/** Night sky + two parallax skyline layers; `driftPx` slides the front layer. */
const NightSky: React.FC<{driftPx?: number; horizon?: number}> = ({driftPx = 14, horizon = 1560}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 240) * driftPx;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg,#0D0618 0%,#170A2E 55%,#241040 100%)',
        }}
      />
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.s,
            height: s.s,
            borderRadius: '50%',
            background: '#FFF6E0',
            opacity: 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(frame * 0.06 + s.p)),
          }}
        />
      ))}
      {/* moon */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          right: 120,
          width: 92,
          height: 92,
          borderRadius: '50%',
          background: '#F7F3E9',
          boxShadow: '0 0 60px 18px rgba(247,243,233,0.28)',
          opacity: 0.92,
        }}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {BUILDINGS_BACK.map((b, i) => (
          <rect key={i} x={b.x} y={horizon - b.h} width={b.w} height={b.h} fill="#150A28" />
        ))}
        <g transform={`translate(${drift},0)`}>
          {BUILDINGS_FRONT.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={horizon - b.h} width={b.w} height={b.h} fill="#08040F" />
              {b.wins.map((w, j) => (
                <rect
                  key={j}
                  x={b.x + w.x}
                  y={horizon - b.h + w.y}
                  width={13}
                  height={18}
                  fill={w.c}
                  opacity={0.35 + 0.4 * (0.5 + 0.5 * Math.sin(frame * 0.09 + w.p))}
                />
              ))}
            </g>
          ))}
        </g>
        <rect x={0} y={horizon} width={1080} height={1920 - horizon} fill="#08040F" />
      </svg>
    </div>
  );
};

/** Stylized palm silhouette (original path), anchored bottom-left/right. */
const Palm: React.FC<{flip?: boolean; scale?: number; style?: React.CSSProperties}> = ({
  flip = false,
  scale = 1,
  style,
}) => (
  <svg
    width={300 * scale}
    height={390 * scale}
    viewBox="0 0 200 260"
    style={{transform: flip ? 'scaleX(-1)' : undefined, ...style}}
  >
    <path
      d="M96 260 C92 190 94 128 106 80 L120 80 C112 130 112 190 120 260 Z"
      fill="#06030C"
    />
    {[
      'M112 84 Q58 34 8 52 Q56 60 112 98 Z',
      'M112 84 Q96 22 52 6 Q92 44 118 88 Z',
      'M112 84 Q140 24 188 14 Q146 48 120 90 Z',
      'M112 84 Q168 44 204 66 Q152 66 118 96 Z',
      'M112 84 Q84 30 30 22 Q80 52 114 94 Z',
    ].map((d, i) => (
      <path key={i} d={d} fill="#06030C" />
    ))}
  </svg>
);

// ---------------------------------------------------------------- S1 · HOOK
// Midnight. A phone. The trailer leaks. (VO beat 1: 0.15–4.75)
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = lerp(frame, [0, 152], [1, 1.06], EASE.sineInOut);

  const phoneIn = spring({frame: frame - Math.round(0.2 * fps), fps, config: {damping: 16, stiffness: 130, mass: 1}});
  const phoneY = interpolate(phoneIn, [0, 1], [330, 0]);
  const phoneScale = interpolate(phoneIn, [0, 1], [0.86, 1]);

  const bannerP = spring({frame: frame - Math.round(1.05 * fps), fps, config: {damping: 17, stiffness: 170, mass: 1}});
  const bannerY = interpolate(bannerP, [0, 1], [-150, 0]);
  const chipP = spring({frame: frame - Math.round(0.95 * fps), fps, config: {damping: 13, stiffness: 220, mass: 0.9}});
  const chipScale = interpolate(chipP, [0, 1], [0.4, 1]);

  // glitch window 1.35–2.15: RGB-split jitter on the trailer card
  const glitch = t > 1.35 && t < 2.15 ? 1 : 0;
  const jx = glitch ? Math.sin(frame * 2.9) * 9 : 0;
  const jy = glitch ? Math.cos(frame * 3.7) * 5 : 0;

  const trailerCard = (dx: number, dy: number, tint: string | undefined, op: number) => (
    <div
      style={{
        position: 'absolute',
        left: 24 + dx,
        top: 218 + dy,
        width: 382,
        height: 250,
        borderRadius: 20,
        overflow: 'hidden',
        opacity: op,
        background: 'linear-gradient(160deg,#FF9E3D 0%,#FF2E88 55%,#7B2FF7 100%)',
        mixBlendMode: tint ? 'screen' : 'normal',
        filter: tint ? `hue-rotate(${tint === 'r' ? '-38deg' : '150deg'}) saturate(2.2)` : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 26,
          left: 150,
          width: 74,
          height: 74,
          borderRadius: '50%',
          background: 'rgba(255,246,214,0.95)',
        }}
      />
      <Palm scale={0.62} style={{position: 'absolute', bottom: -30, left: -34}} />
      <Palm flip scale={0.5} style={{position: 'absolute', bottom: -24, right: -30}} />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 0,
          height: 0,
          borderLeft: '34px solid rgba(255,255,255,0.95)',
          borderTop: '22px solid transparent',
          borderBottom: '22px solid transparent',
          filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.45))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          left: 18,
          fontFamily: 'Inter, sans-serif',
          fontWeight: 800,
          fontSize: 21,
          letterSpacing: 3,
          color: 'rgba(255,255,255,0.92)',
        }}
      >
        TRAILER 1
      </div>
    </div>
  );

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`}}>
        <NightSky />
        <Orb size={640} color="#5B1145" style={{top: -160, left: -180}} drift={{x: 50, y: 34, durSec: 5}} opacity={0.5} />
        <Orb size={560} color="#0E3A4A" style={{bottom: 120, right: -200}} drift={{x: 44, y: 30, durSec: 5}} opacity={0.5} />
        <Motes motes={MOTES} dx={30} dy={-130} durSec={2.8} />

        <KineticType
          words={[{text: 'LEAKED', color: MAGENTA}]}
          startSec={1.6}
          risePx={70}
          fontSize={124}
          letterSpacing={8}
          style={{
            position: 'absolute',
            top: 196,
            width: '100%',
            textAlign: 'center',
            zIndex: 6,
            textShadow: '0 0 34px rgba(255,46,136,0.55)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 348,
            width: '100%',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 7,
            color: CYAN,
            opacity: lerp(frame, [Math.round(1.75 * fps), Math.round(2.05 * fps)], [0, 1], EASE.sineOut),
            zIndex: 6,
          }}
        >
          IN THE MIDDLE OF THE NIGHT
        </div>

        {/* ---- the phone ---- */}
        <div
          style={{
            position: 'absolute',
            left: 325,
            top: 452,
            width: 430,
            height: 906,
            borderRadius: 56,
            background: '#120A24',
            border: '3px solid #3A2B5C',
            boxShadow: '0 34px 80px rgba(0,0,0,0.6), 0 0 70px rgba(123,47,247,0.25)',
            transform: `translateY(${phoneY}px) scale(${phoneScale})`,
            overflow: 'hidden',
            zIndex: 4,
          }}
        >
          {/* status row */}
          <div
            style={{
              position: 'absolute',
              top: 22,
              left: 0,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 40,
                letterSpacing: 4,
                color: CREAM,
                background: 'rgba(255,46,136,0.16)',
                border: '2px solid rgba(255,46,136,0.55)',
                borderRadius: 999,
                padding: '2px 26px 0',
                transform: `scale(${chipScale})`,
                opacity: chipP,
              }}
            >
              3:07 AM
            </div>
          </div>
          {/* leaked-notification banner */}
          <div
            style={{
              position: 'absolute',
              top: 96,
              left: 22,
              width: 386,
              borderRadius: 18,
              background: 'rgba(20,8,36,0.94)',
              border: '2px solid rgba(255,158,61,0.8)',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              transform: `translateY(${bannerY}px)`,
              opacity: bannerP,
              zIndex: 3,
            }}
          >
            <svg width={34} height={30} viewBox="0 0 34 30">
              <path d="M17 2 L33 28 L1 28 Z" fill={ORANGE} />
              <rect x={15.2} y={11} width={3.6} height={9} fill="#1B0B2E" />
              <rect x={15.2} y={22.4} width={3.6} height={3.6} fill="#1B0B2E" />
            </svg>
            <div>
              <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 23, color: ORANGE, letterSpacing: 1}}>
                TRAILER LEAKED
              </div>
              <div style={{fontFamily: 'Inter, sans-serif', fontSize: 19, color: 'rgba(247,243,233,0.75)'}}>
                Posted hours before the premiere
              </div>
            </div>
          </div>
          {/* trailer card + glitch copies */}
          {trailerCard(jx, jy, 'r', 0.55 * glitch)}
          {trailerCard(-jx, -jy, 'c', 0.55 * glitch)}
          {trailerCard(0, 0, undefined, 1)}
          {glitch ? (
            <>
              {[0.3, 0.55, 0.8].map((f, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 24,
                    top: 218 + 250 * f + Math.sin(frame * 4 + i * 2) * 7,
                    width: 382,
                    height: 7,
                    background: 'rgba(34,211,238,0.5)',
                    zIndex: 2,
                  }}
                />
              ))}
            </>
          ) : null}
          {/* phone caption rows */}
          <div style={{position: 'absolute', top: 520, left: 24, width: 382}}>
            <div style={{height: 20, borderRadius: 10, background: 'rgba(247,243,233,0.20)', width: '92%'}} />
            <div style={{height: 20, borderRadius: 10, background: 'rgba(247,243,233,0.13)', width: '70%', marginTop: 16}} />
            <div
              style={{
                marginTop: 30,
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: 22,
                color: CYAN,
                opacity: 0.5 + 0.3 * Math.sin(frame * 0.12),
              }}
            >
              ● REC · FAN UPLOAD
            </div>
          </div>
        </div>

        <Stamp
          text="NO CHOICE"
          fallStartFrame={Math.round(3.55 * fps)}
          landFrame={Math.round(3.85 * fps)}
          top={1470}
          width={560}
          fontSize={82}
          color={ORANGE}
          restRotation={-8}
        />
        <Sweep passes={[2.6]} durSec={1.1} />
      </div>
      <Palm scale={1.15} style={{position: 'absolute', bottom: -60, left: -56, zIndex: 5}} />
      <Palm flip scale={1.15} style={{position: 'absolute', bottom: -60, right: -56, zIndex: 5}} />
    </div>
  );
};

// ------------------------------------------------------- S2 · FORCED OPEN
// Dec 4 2023 — the date, the most-wanted poster, the plan destroyed.
// (VO beat 2: abs 5.05–14.17; local 0 = abs 5.07)
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = lerp(frame, [0, 282], [1, 1.05], EASE.sineInOut);

  const calP = spring({frame: frame - Math.round(0.25 * fps), fps, config: {damping: 15, stiffness: 120, mass: 1}});
  const calRot = interpolate(calP, [0, 1], [-68, 0]);
  const circleP = prog(t, 0.6, 0.5);

  const posterP = spring({frame: frame - Math.round(2.6 * fps), fps, config: {damping: 16, stiffness: 110, mass: 1}});
  const posterY = interpolate(posterP, [0, 1], [420, 0]);
  const starRot = frame * 0.7;

  const boardP = spring({frame: frame - Math.round(5.1 * fps), fps, config: {damping: 18, stiffness: 130, mass: 1}});
  const boardX = interpolate(boardP, [0, 1], [-1020, 0]);
  const crackAt = 6.4;
  const cracked = t >= crackAt;
  const crackPunch = cracked
    ? interpolate(frame, [Math.round(crackAt * fps), Math.round(crackAt * fps) + 3, Math.round(crackAt * fps) + 7], [0, -3.2, -2.2], {extrapolateRight: 'clamp'})
    : 0;
  const crackShake = (() => {
    const f0 = Math.round(crackAt * fps);
    if (frame < f0 || frame > f0 + 6) return 0;
    if (frame <= f0 + 2) return ((frame - f0) / 2) * 8;
    if (frame <= f0 + 4) return 8 - ((frame - f0 - 2) / 2) * 14;
    return -6 + ((frame - f0 - 4) / 2) * 6;
  })();

  const rows = ['TEASER POSTS', 'COUNTDOWN WEEK', 'PREMIERE NIGHT'];

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam}) translateX(${crackShake}px)`}}>
        <NightSky horizon={1700} />
        <Orb size={600} color="#123A5C" style={{top: -140, right: -180}} drift={{x: 46, y: 30, durSec: 9}} opacity={0.5} />
        <Orb size={560} color="#5B1145" style={{bottom: 40, left: -200}} drift={{x: 40, y: 26, durSec: 9}} opacity={0.45} />
        <Motes motes={MOTES} dx={28} dy={-120} durSec={3} />

        {/* calendar card */}
        <div
          style={{
            position: 'absolute',
            left: 190,
            top: 210,
            width: 700,
            height: 520,
            borderRadius: 30,
            background: CREAM,
            boxShadow: '0 30px 70px rgba(0,0,0,0.55)',
            transform: `perspective(1100px) rotateX(${calRot}deg)`,
            transformOrigin: '50% 0%',
            opacity: calP,
            overflow: 'hidden',
            zIndex: 4,
          }}
        >
          <div
            style={{
              height: 108,
              background: MAGENTA,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Bebas Neue", sans-serif',
              fontSize: 58,
              letterSpacing: 14,
              color: '#fff',
              paddingTop: 8,
            }}
          >
            DECEMBER
          </div>
          <div style={{position: 'relative', textAlign: 'center'}}>
            <div
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 300,
                lineHeight: 1.04,
                color: '#1B0B2E',
              }}
            >
              4
            </div>
            <svg width={300} height={300} style={{position: 'absolute', left: 200, top: 6}}>
              <ellipse
                cx={150}
                cy={140}
                rx={118}
                ry={126}
                fill="none"
                stroke="#E50914"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={760}
                strokeDashoffset={760 * (1 - circleP)}
                transform="rotate(-8 150 140)"
              />
            </svg>
            <div
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 64,
                letterSpacing: 22,
                color: '#5A4A72',
                marginTop: -16,
              }}
            >
              2023
            </div>
          </div>
        </div>

        {/* most-wanted poster */}
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 806,
            width: 800,
            height: 300,
            borderRadius: 26,
            background: 'rgba(18,8,36,0.92)',
            border: `3px solid ${CYAN}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 44px rgba(34,211,238,0.18)',
            transform: `translateY(${posterY}px)`,
            opacity: posterP,
            zIndex: 4,
            overflow: 'hidden',
          }}
        >
          <div style={{padding: '36px 44px'}}>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 24, letterSpacing: 6, color: CYAN}}>
              THE MOST WANTED GAME ON EARTH
            </div>
            <div style={{fontFamily: '"Bebas Neue", sans-serif', fontSize: 108, lineHeight: 1.05, color: CREAM, marginTop: 8}}>
              FORCED INTO <span style={{color: MAGENTA}}>THE OPEN</span>
            </div>
          </div>
          <svg width={120} height={120} viewBox="0 0 100 100" style={{position: 'absolute', right: 30, top: 26, transform: `rotate(${starRot}deg)`}}>
            <path
              d="M50 4 L61 36 L95 36 L67 56 L77 90 L50 69 L23 90 L33 56 L5 36 L39 36 Z"
              fill={GOLD}
              stroke="#B8860B"
              strokeWidth={2}
            />
          </svg>
        </div>

        {/* the plan board */}
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 1180,
            width: 900,
            height: 470,
            borderRadius: 26,
            background: '#17102B',
            border: '3px solid #3A2B5C',
            boxShadow: '0 26px 60px rgba(0,0,0,0.55)',
            transform: `translateX(${boardX}px) rotate(${crackPunch}deg)`,
            opacity: boardP,
            zIndex: 5,
            overflow: 'hidden',
          }}
        >
          <div style={{padding: '30px 42px'}}>
            <div style={{fontFamily: '"Bebas Neue", sans-serif', fontSize: 52, letterSpacing: 8, color: CREAM}}>
              THE PLAN <span style={{color: 'rgba(247,243,233,0.4)', fontSize: 34}}>· MONTHS OF WORK</span>
            </div>
            {rows.map((label, i) => (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 30}}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 10,
                    border: `3px solid ${cracked ? '#FF3B47' : CYAN}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 900,
                    fontSize: 30,
                    color: cracked ? '#FF3B47' : CYAN,
                  }}
                >
                  {cracked ? '✕' : '✓'}
                </div>
                <div
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: 34,
                    letterSpacing: 3,
                    color: cracked ? 'rgba(247,243,233,0.45)' : CREAM,
                    textDecoration: cracked ? 'line-through' : 'none',
                  }}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>
          {cracked ? (
            <svg width={900} height={470} style={{position: 'absolute', inset: 0}}>
              <polyline
                points="430,0 470,120 420,210 486,330 452,470"
                fill="none"
                stroke={MAGENTA}
                strokeWidth={6}
                strokeLinejoin="round"
                opacity={0.9}
              />
              <polyline points="462,205 580,250 700,238" fill="none" stroke={MAGENTA} strokeWidth={4} opacity={0.7} />
              <polyline points="448,322 330,368 210,360" fill="none" stroke={MAGENTA} strokeWidth={4} opacity={0.7} />
            </svg>
          ) : null}
          {cracked ? (
            <div
              style={{
                position: 'absolute',
                top: 178,
                left: 0,
                width: '100%',
                textAlign: 'center',
                transform: 'rotate(-6deg)',
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 84,
                letterSpacing: 6,
                color: '#FF3B47',
                textShadow: '0 6px 0 rgba(0,0,0,0.5)',
              }}
            >
              DESTROYED IN MINUTES
            </div>
          ) : null}
        </div>
        <Sweep passes={[3.4]} durSec={1.1} />
      </div>
    </div>
  );
};

// ------------------------------------------------- S3 · BROKE THE INTERNET
// (VO beat 3: abs 14.47–17.31; local 0 = abs 14.47)
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const impactAt = 1.45;
  const impacted = t >= impactAt;
  const shake = (() => {
    const f0 = Math.round(impactAt * fps);
    if (frame < f0 || frame > f0 + 7) return 0;
    if (frame <= f0 + 2) return ((frame - f0) / 2) * 11;
    if (frame <= f0 + 5) return 11 - ((frame - f0 - 2) / 3) * 18;
    return -7 + ((frame - f0 - 5) / 2) * 7;
  })();
  const globeScale = impacted
    ? interpolate(frame, [Math.round(impactAt * fps), Math.round(impactAt * fps) + 5, Math.round(impactAt * fps) + 12], [1, 1.07, 1.02], {extrapolateRight: 'clamp'})
    : 1;
  const ringP = prog(t, impactAt, 0.8);
  const flashOp = lerp(frame, [0, Math.round(0.7 * fps)], [0.34, 0], EASE.sineOut);

  // all nodes inside the globe disc (centre 420,420 · r 330, box coords)
  const nodes = [
    {x: 380, y: 560}, {x: 620, y: 470}, {x: 690, y: 590}, {x: 600, y: 690},
    {x: 300, y: 700}, {x: 250, y: 430}, {x: 540, y: 640}, {x: 430, y: 300},
  ];

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
        <NightSky horizon={1640} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 42%,rgba(255,46,136,.5),rgba(255,46,136,0) 62%)',
            opacity: flashOp,
            pointerEvents: 'none',
          }}
        />
        <Orb size={620} color="#0E3A4A" style={{top: 200, left: -220}} drift={{x: 40, y: 26, durSec: 3.1}} opacity={0.5} />
        <Motes motes={MOTES} dx={26} dy={-110} durSec={2.6} />

        {/* wireframe globe */}
        <div style={{position: 'absolute', left: 120, top: 330, transform: `scale(${globeScale})`}}>
          <svg width={840} height={840} viewBox="0 0 840 840">
            <circle cx={420} cy={420} r={330} fill="rgba(20,10,44,0.72)" stroke={CYAN} strokeWidth={5} />
            <ellipse cx={420} cy={420} rx={150} ry={330} fill="none" stroke={CYAN} strokeWidth={2.5} opacity={0.55} />
            <ellipse cx={420} cy={420} rx={262} ry={330} fill="none" stroke={CYAN} strokeWidth={2.5} opacity={0.4} />
            <ellipse cx={420} cy={420} rx={330} ry={130} fill="none" stroke={CYAN} strokeWidth={2.5} opacity={0.55} />
            <ellipse cx={420} cy={420} rx={330} ry={238} fill="none" stroke={CYAN} strokeWidth={2.5} opacity={0.4} />
            {nodes.map((n, i) =>
              nodes.slice(i + 1).map((m, j) => (
                <line key={`${i}-${j}`} x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke={MAGENTA} strokeWidth={2} opacity={0.16 + 0.1 * (0.5 + 0.5 * Math.sin(frame * 0.08 + i + j))} />
              )),
            )}
            {nodes.map((n, i) => (
              <circle key={i} cx={n.x} cy={n.y} r={11 + 3 * Math.sin(frame * 0.12 + i * 1.7)} fill={MAGENTA} />
            ))}
            {impacted ? (
              <>
                <polyline
                  points="300,120 380,300 330,470 430,640 390,760"
                  fill="none"
                  stroke="#FF3B47"
                  strokeWidth={7}
                  strokeLinejoin="round"
                />
                <polyline points="368,462 520,520 640,500" fill="none" stroke="#FF3B47" strokeWidth={5} />
                <polyline points="392,636 260,700 150,690" fill="none" stroke="#FF3B47" strokeWidth={5} />
              </>
            ) : null}
            {ringP > 0 && ringP < 1 ? (
              <circle cx={420} cy={420} r={330 + ringP * 190} fill="none" stroke={MAGENTA} strokeWidth={5} opacity={0.75 * (1 - ringP)} />
            ) : null}
          </svg>
        </div>

        <KineticType
          words={[{text: 'BROKE', color: MAGENTA}, {text: 'THE'}, {text: 'INTERNET', color: CYAN}]}
          startSec={1.5}
          staggerSec={0.12}
          risePx={64}
          fontSize={106}
          style={{position: 'absolute', top: 1300, width: '100%', textAlign: 'center', zIndex: 6, textShadow: '0 10px 0 rgba(0,0,0,0.5)'}}
        />
        <div
          style={{
            position: 'absolute',
            top: 1446,
            width: '100%',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 6,
            color: 'rgba(247,243,233,0.65)',
            opacity: lerp(frame, [Math.round(1.85 * fps), Math.round(2.15 * fps)], [0, 1], EASE.sineOut),
          }}
        >
          SERVERS DID NOT STAND A CHANCE
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------- S4 · 93 MILLION
// (VO beat 4: abs 17.61–22.89; local 0 = abs 17.61)
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = lerp(frame, [0, 168], [1, 1.045], EASE.sineInOut);

  const cardP = spring({frame: frame - Math.round(0.1 * fps), fps, config: {damping: 16, stiffness: 120, mass: 1}});
  const cardY = interpolate(cardP, [0, 1], [300, 0]);
  const clickDip = (() => {
    const f0 = Math.round(0.4 * fps);
    if (frame < f0 || frame > f0 + 8) return 1;
    if (frame <= f0 + 3) return 1 - ((frame - f0) / 3) * 0.16;
    return 0.84 + ((frame - f0 - 3) / 5) * 0.16;
  })();
  const playProg = prog(t, 0.4, 4.8);
  const badgeP = spring({frame: frame - Math.round(4.7 * fps), fps, config: {damping: 12, stiffness: 200, mass: 0.9}});
  const badgeScale = interpolate(badgeP, [0, 1], [0.3, 1]);
  const ringP = prog(t, 4.7, 0.7);

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`}}>
        <NightSky horizon={1700} />
        <Orb size={640} color="#5B1145" style={{top: -120, right: -200}} drift={{x: 44, y: 28, durSec: 5.5}} opacity={0.5} />
        <Orb size={520} color="#0E3A4A" style={{bottom: 60, left: -190}} drift={{x: 38, y: 24, durSec: 5.5}} opacity={0.45} />
        <Motes motes={MOTES} dx={28} dy={-120} durSec={2.9} />

        {/* player card */}
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 250,
            width: 900,
            height: 620,
            borderRadius: 30,
            background: '#150A28',
            border: '3px solid #34235C',
            boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
            transform: `translateY(${cardY}px)`,
            opacity: cardP,
            zIndex: 4,
          }}
        >
          {/* thumbnail */}
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: 24,
              width: 852,
              height: 360,
              borderRadius: 20,
              overflow: 'hidden',
              background: 'linear-gradient(165deg,#FF9E3D 0%,#FF2E88 52%,#7B2FF7 100%)',
            }}
          >
            <div style={{position: 'absolute', top: 30, left: 620, width: 92, height: 92, borderRadius: '50%', background: 'rgba(255,246,214,0.95)'}} />
            <Palm scale={0.85} style={{position: 'absolute', bottom: -44, left: -30}} />
            <Palm flip scale={0.7} style={{position: 'absolute', bottom: -36, right: -26}} />
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: `translate(-50%,-50%) scale(${clickDip})`,
                width: 118,
                height: 118,
                borderRadius: '50%',
                background: 'rgba(229,9,20,0.95)',
                boxShadow: '0 12px 34px rgba(0,0,0,0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: '38px solid #fff',
                  borderTop: '24px solid transparent',
                  borderBottom: '24px solid transparent',
                  marginLeft: 8,
                }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                left: 20,
                fontFamily: 'Inter, sans-serif',
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: 3,
                color: 'rgba(255,255,255,0.95)',
              }}
            >
              GRAND THEFT AUTO VI — TRAILER 1
            </div>
          </div>
          {/* progress bar */}
          <div style={{position: 'absolute', left: 24, top: 404, width: 852, height: 10, borderRadius: 5, background: 'rgba(247,243,233,0.15)'}}>
            <div style={{height: '100%', width: `${playProg * 100}%`, borderRadius: 5, background: MAGENTA}} />
          </div>
          {/* views row */}
          <div style={{position: 'absolute', left: 40, top: 448, display: 'flex', alignItems: 'center', gap: 20}}>
            <svg width={54} height={36} viewBox="0 0 54 36">
              <path d="M2 18 Q27 -6 52 18 Q27 42 2 18 Z" fill="none" stroke={CYAN} strokeWidth={4} />
              <circle cx={27} cy={18} r={8} fill={CYAN} />
            </svg>
            <div style={{fontFamily: '"Bebas Neue", sans-serif', fontSize: 76, color: CREAM, lineHeight: 1, paddingTop: 8}}>
              <Counter
                bare
                to={93000000}
                startSec={1.0}
                durSec={3.0}
                entranceAtSec={null}
                breathe={null}
                style={{fontFamily: '"Bebas Neue", sans-serif'}}
              />
              <span style={{fontSize: 34, color: CYAN, letterSpacing: 3}}> VIEWS</span>
            </div>
          </div>
          {/* 24 HOURS badge */}
          <div
            style={{
              position: 'absolute',
              right: 34,
              top: 452,
              transform: `scale(${badgeScale})`,
              opacity: badgeP,
            }}
          >
            <div
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 44,
                letterSpacing: 3,
                color: '#fff',
                background: MAGENTA,
                borderRadius: 999,
                padding: '6px 26px 2px',
                boxShadow: ringP > 0 && ringP < 1 ? `0 0 0 ${ringP * 26}px rgba(255,46,136,${0.35 * (1 - ringP)})` : undefined,
              }}
            >
              24 HOURS
            </div>
          </div>
        </div>

        {/* views chart (chart family) */}
        <div
          style={{
            position: 'absolute',
            top: 960,
            left: 0,
            width: '100%',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 27,
            letterSpacing: 6,
            color: CYAN,
            opacity: lerp(frame, [Math.round(1.2 * fps), Math.round(1.5 * fps)], [0, 1], EASE.sineOut),
          }}
        >
          VIEWS · FIRST 24 HOURS
        </div>
        <ChartLine
          d="M 40 330 C 260 312, 430 268, 590 196 C 750 124, 905 62, 1040 28"
          fillD="M 40 330 C 260 312, 430 268, 590 196 C 750 124, 905 62, 1040 28 L 1040 370 L 40 370 Z"
          width={1080}
          height={380}
          drawStartSec={1.0}
          drawDurSec={3.0}
          stroke={CYAN}
          dotColor={MAGENTA}
          dotPulse
          fillColor={CYAN}
          style={{position: 'absolute', top: 1030, left: 0}}
        />
        <Sweep passes={[4.35]} durSec={1.05} />
      </div>
    </div>
  );
};

// ----------------------------------------------------- S5 · WORLD RECORD
// (VO beat 5: abs 23.19–29.03; local 0 = abs 23.19)
const StrikeCard: React.FC<{
  top: number;
  landSec: number;
  label: string;
  sub: string;
  icon: 'note' | 'film';
  rot: number;
}> = ({top, landSec, label, sub, icon, rot}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = spring({frame: frame - Math.round(landSec * fps), fps, config: {damping: 15, stiffness: 150, mass: 1}});
  const y = interpolate(p, [0, 1], [-560, 0]);
  const xP = prog(t, landSec + 0.22, 0.3);
  return (
    <div
      style={{
        position: 'absolute',
        left: 140,
        top,
        width: 800,
        height: 290,
        borderRadius: 26,
        background: '#17102B',
        border: '3px solid #3A2B5C',
        boxShadow: '0 26px 60px rgba(0,0,0,0.55)',
        transform: `translateY(${y}px) rotate(${rot}deg)`,
        opacity: p,
        zIndex: 4,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 34, padding: '52px 48px'}}>
        {icon === 'note' ? (
          <svg width={92} height={110} viewBox="0 0 92 110">
            <rect x={58} y={4} width={8} height={76} fill={CYAN} />
            <path d="M58 4 Q84 10 88 34 Q76 22 66 20 L66 8 Z" fill={CYAN} />
            <ellipse cx={38} cy={86} rx={24} ry={17} fill={CYAN} transform="rotate(-16 38 86)" />
          </svg>
        ) : (
          <svg width={104} height={92} viewBox="0 0 104 92">
            <rect x={2} y={6} width={100} height={80} rx={8} fill="none" stroke={CYAN} strokeWidth={5} />
            {[16, 38, 60].map((x) => (
              <React.Fragment key={x}>
                <rect x={x} y={12} width={9} height={12} fill={CYAN} />
                <rect x={x} y={68} width={9} height={12} fill={CYAN} />
              </React.Fragment>
            ))}
            <path d="M44 32 L72 46 L44 60 Z" fill={CYAN} />
          </svg>
        )}
        <div>
          <div style={{fontFamily: '"Bebas Neue", sans-serif', fontSize: 88, lineHeight: 1, color: CREAM}}>{label}</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 25, letterSpacing: 4, color: 'rgba(247,243,233,0.55)', marginTop: 8}}>
            {sub}
          </div>
        </div>
      </div>
      {/* the strike-through X */}
      <svg width={800} height={290} style={{position: 'absolute', inset: 0}}>
        <line x1={60} y1={40} x2={740} y2={250} stroke="#FF3B47" strokeWidth={17} strokeLinecap="round" strokeDasharray={730} strokeDashoffset={730 * (1 - xP)} />
        <line x1={740} y1={40} x2={60} y2={250} stroke="#FF3B47" strokeWidth={17} strokeLinecap="round" strokeDasharray={730} strokeDashoffset={730 * (1 - Math.max(0, xP - 0.12) / 0.88)} />
      </svg>
    </div>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cam = lerp(frame, [0, 184], [1, 1.04], EASE.sineInOut);
  const sparkles = [
    {x: 150, y: 240, p: 0.4}, {x: 905, y: 300, p: 1.6}, {x: 210, y: 560, p: 2.4},
    {x: 860, y: 590, p: 3.1}, {x: 540, y: 180, p: 4.2},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`}}>
        <NightSky horizon={1700} />
        <Orb size={600} color="#4A3410" style={{top: -120, left: 260}} drift={{x: 36, y: 24, durSec: 6}} opacity={0.5} />
        <Motes motes={MOTES} dx={28} dy={-120} durSec={2.9} />
        {sparkles.map((s, i) => {
          const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.16 + s.p * 3));
          const sc = 0.7 + 0.4 * Math.sin(frame * 0.16 + s.p * 3);
          return (
            <svg key={i} width={44} height={44} viewBox="0 0 44 44" style={{position: 'absolute', left: s.x, top: s.y, opacity: tw, transform: `scale(${sc})`}}>
              <path d="M22 0 L26 18 L44 22 L26 26 L22 44 L18 26 L0 22 L18 18 Z" fill={GOLD} />
            </svg>
          );
        })}
        <Stamp
          text="WORLD RECORD"
          fallStartFrame={Math.round(0.12 * fps)}
          landFrame={Math.round(0.32 * fps)}
          top={300}
          width={800}
          fontSize={94}
          color={GOLD}
          restRotation={-7}
        />
        <StrikeCard top={730} landSec={1.26} label="MUSIC VIDEO" sub="NOT EVEN CLOSE" icon="note" rot={-2} />
        <StrikeCard top={1100} landSec={3.46} label="MOVIE" sub="NOT A SINGLE ONE" icon="film" rot={1.6} />
        <KineticType
          words={[
            {text: 'NOTHING', color: CYAN},
            {text: 'HAD'},
            {text: 'EVER'},
            {text: 'DEBUTED'},
            {text: 'LIKE'},
            {text: 'THIS', color: MAGENTA},
          ]}
          startSec={4.3}
          staggerSec={0.09}
          risePx={50}
          fontSize={60}
          style={{position: 'absolute', top: 1520, width: '100%', textAlign: 'center', zIndex: 6, textShadow: '0 8px 0 rgba(0,0,0,0.5)'}}
        />
      </div>
    </div>
  );
};

// ---------------------------------------------------- S6 · TWO YEARS AWAY
// (VO beat 6: abs 29.33–31.93; local 0 = abs 29.33)
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = lerp(frame, [0, 87], [1, 1.05], EASE.sineInOut);
  const flicker = 0.82 + 0.18 * Math.sin(frame * 0.9) * Math.sin(frame * 0.23 + 1);

  const pageFlip = (startSec: number, label: string, sub: string, left: number, top: number, delayRot: number) => {
    const p = prog(t, startSec, 0.55);
    const x = p * 620;
    const y = -p * 260;
    const rot = delayRot + p * 130;
    return (
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: 168,
          height: 208,
          borderRadius: 14,
          background: CREAM,
          boxShadow: '0 16px 34px rgba(0,0,0,0.45)',
          transform: `translate(${x}px, ${y}px) rotate(${rot}deg)`,
          opacity: 1 - p * 0.9,
          zIndex: 5,
          overflow: 'hidden',
        }}
      >
        <div style={{height: 44, background: MAGENTA, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Bebas Neue", sans-serif', fontSize: 26, letterSpacing: 4, color: '#fff', paddingTop: 4}}>
          {label}
        </div>
        <div style={{textAlign: 'center', fontFamily: '"Bebas Neue", sans-serif', fontSize: 84, color: '#1B0B2E', lineHeight: 1.15}}>
          {sub}
        </div>
      </div>
    );
  };

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`}}>
        {/* sunset sky + ground */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg,#160A2A 0%,#3D0F3F 38%,#8E2A5C 56%,#FF7E47 66%,#12081F 66.4%,#12081F 100%)',
          }}
        />
        <div style={{position: 'absolute', top: 1080, left: 330, width: 420, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,158,61,0.5),rgba(255,158,61,0) 70%)'}} />
        {/* road */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <polygon points="428,1920 652,1920 558,1276 522,1276" fill="#0A0514" />
          <line x1={428} y1={1920} x2={522} y2={1276} stroke={MAGENTA} strokeWidth={6} opacity={0.85} />
          <line x1={652} y1={1920} x2={558} y2={1276} stroke={MAGENTA} strokeWidth={6} opacity={0.85} />
          <line
            x1={540}
            y1={1920}
            x2={540}
            y2={1276}
            stroke="#FFD98A"
            strokeWidth={9}
            strokeDasharray="30 40"
            strokeDashoffset={-frame * 5}
          />
        </svg>
        {/* horizon neon sign */}
        <div
          style={{
            position: 'absolute',
            top: 1090,
            width: '100%',
            textAlign: 'center',
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: 104,
            letterSpacing: 14,
            color: MAGENTA,
            opacity: flicker,
            textShadow: '0 0 22px rgba(255,46,136,0.9), 0 0 60px rgba(255,46,136,0.55)',
            zIndex: 3,
          }}
        >
          GTA VI
        </div>
        <div
          style={{
            position: 'absolute',
            top: 1214,
            width: '100%',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: 8,
            color: 'rgba(247,243,233,0.75)',
            opacity: flicker,
          }}
        >
          VICE CITY · STILL WAITING
        </div>

        {pageFlip(0.2, 'DEC', '2024', 96, 210, -8)}
        {pageFlip(0.75, 'NOV', '2025', 300, 150, 6)}

        <KineticType
          words={[{text: 'THE'}, {text: 'GAME'}, {text: 'WAS'}, {text: 'STILL'}]}
          startSec={0.3}
          staggerSec={0.1}
          risePx={44}
          fontSize={56}
          letterSpacing={4}
          style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', zIndex: 6, color: CREAM}}
        />
        <KineticType
          words={[{text: '2', color: GOLD}, {text: 'YEARS', color: GOLD}]}
          startSec={1.25}
          staggerSec={0.18}
          risePx={80}
          fontSize={196}
          style={{position: 'absolute', top: 570, width: '100%', textAlign: 'center', zIndex: 6, textShadow: '0 12px 0 rgba(0,0,0,0.5), 0 0 44px rgba(255,201,61,0.35)'}}
        />
        <KineticType
          words={[{text: 'AWAY', color: CYAN}]}
          startSec={1.95}
          risePx={44}
          fontSize={64}
          letterSpacing={10}
          style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', zIndex: 6}}
        />
        <Motes motes={MOTES} dx={24} dy={-100} durSec={2.7} color="rgba(255,217,138,0.6)" />
      </div>
      <Palm scale={1.3} style={{position: 'absolute', bottom: -70, left: -70, zIndex: 5}} />
      <Palm flip scale={1.3} style={{position: 'absolute', bottom: -70, right: -70, zIndex: 5}} />
    </div>
  );
};

// ------------------------------------------------- S7 · QUESTION + END PLATE
// (VO beat 7: abs 32.23–37.83, pause 34.50–35.04; local 0 = abs 32.23)
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = lerp(frame, [0, 203], [1, 1.05], EASE.sineInOut);
  const plateAt = 5.6;
  const plateP = spring({frame: frame - Math.round(plateAt * fps), fps, config: {damping: 16, stiffness: 120, mass: 1}});
  const qFade = lerp(frame, [Math.round(plateAt * fps), Math.round((plateAt + 0.45) * fps)], [1, 0.22], EASE.sineInOut);
  const qMarkP = spring({frame: frame - Math.round(4.55 * fps), fps, config: {damping: 11, stiffness: 170, mass: 0.9}});
  const qPulse = 1 + 0.05 * Math.sin(frame * 0.14);

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: INK}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`}}>
        <NightSky />
        <Orb size={640} color="#5B1145" style={{top: -140, left: -160}} drift={{x: 46, y: 30, durSec: 6.7}} opacity={0.5} />
        <Orb size={560} color="#0E3A4A" style={{bottom: 80, right: -190}} drift={{x: 40, y: 26, durSec: 6.7}} opacity={0.45} />
        <Motes motes={MOTES} dx={28} dy={-120} durSec={2.9} />

        <div style={{opacity: qFade}}>
          <KineticType
            words={[{text: 'ONE'}, {text: 'TRAILER'}, {text: 'BROKE', color: MAGENTA}, {text: 'THE'}, {text: 'INTERNET…'}]}
            startSec={0.3}
            staggerSec={0.09}
            risePx={44}
            fontSize={54}
            style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', zIndex: 6, color: CREAM}}
          />
          <KineticType
            words={[{text: 'WHAT'}, {text: 'HAPPENS', color: CYAN}]}
            startSec={2.85}
            staggerSec={0.1}
            risePx={70}
            fontSize={124}
            style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', zIndex: 6, textShadow: '0 10px 0 rgba(0,0,0,0.5)'}}
          />
          <KineticType
            words={[{text: 'WHEN'}, {text: 'THE'}, {text: 'GAME'}]}
            startSec={3.4}
            staggerSec={0.1}
            risePx={70}
            fontSize={124}
            style={{position: 'absolute', top: 716, width: '100%', textAlign: 'center', zIndex: 6, color: CREAM, textShadow: '0 10px 0 rgba(0,0,0,0.5)'}}
          />
          <KineticType
            words={[{text: 'ITSELF'}, {text: 'ARRIVES?', color: MAGENTA}]}
            startSec={3.95}
            staggerSec={0.1}
            risePx={70}
            fontSize={124}
            style={{position: 'absolute', top: 872, width: '100%', textAlign: 'center', zIndex: 6, textShadow: '0 10px 0 rgba(0,0,0,0.5), 0 0 40px rgba(255,46,136,0.4)'}}
          />
          <div
            style={{
              position: 'absolute',
              top: 1130,
              width: '100%',
              textAlign: 'center',
              fontFamily: '"Bebas Neue", sans-serif',
              fontSize: 300,
              color: MAGENTA,
              opacity: qMarkP * qFade,
              transform: `scale(${interpolate(qMarkP, [0, 1], [0.3, 1]) * qPulse})`,
              textShadow: '0 0 60px rgba(255,46,136,0.6)',
              zIndex: 6,
            }}
          >
            ?
          </div>
        </div>

        {/* end plate */}
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 1240,
            width: 800,
            height: 430,
            borderRadius: 30,
            background: 'rgba(10,5,22,0.92)',
            border: `3px solid ${GOLD}`,
            boxShadow: '0 30px 70px rgba(0,0,0,0.6), 0 0 50px rgba(255,201,61,0.2)',
            transform: `translateY(${interpolate(plateP, [0, 1], [190, 0])}px)`,
            opacity: plateP,
            zIndex: 7,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          <svg width={120} height={86} viewBox="0 0 120 86">
            <path d="M8 74 L2 22 L38 46 L60 12 L82 46 L118 22 L112 74 Z" fill={GOLD} stroke="#B8860B" strokeWidth={3} strokeLinejoin="round" />
            <rect x={8} y={76} width={104} height={8} rx={4} fill={GOLD} />
            <circle cx={60} cy={34} r={6} fill="#B8860B" />
          </svg>
          <div style={{fontFamily: '"Bebas Neue", sans-serif', fontSize: 76, letterSpacing: 6, color: CREAM, lineHeight: 1.05, textAlign: 'center'}}>
            ON TOP DOCUMENTARY
          </div>
          <div style={{width: 220, height: 3, background: GOLD, borderRadius: 2, opacity: 0.8}} />
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 25, letterSpacing: 5, color: GOLD}}>
            SUBSCRIBE FOR THE FULL STORY
          </div>
        </div>
        <Sweep passes={[5.75]} durSec={1.0} />
      </div>
      <Palm scale={1.15} style={{position: 'absolute', bottom: -60, left: -56, zIndex: 5}} />
      <Palm flip scale={1.15} style={{position: 'absolute', bottom: -60, right: -56, zIndex: 5}} />
    </div>
  );
};

// ------------------------------------------------------------------ FILM
const M: React.FC<{children: React.ReactNode}> = ({children}) => (
  <b style={{color: MAGENTA, fontWeight: 800}}>{children}</b>
);
const C: React.FC<{children: React.ReactNode}> = ({children}) => (
  <b style={{color: CYAN, fontWeight: 800}}>{children}</b>
);
const G: React.FC<{children: React.ReactNode}> = ({children}) => (
  <b style={{color: GOLD, fontWeight: 800}}>{children}</b>
);

export const GtaShort: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <Sequence from={0} durationInFrames={152}>
        <Scene1 />
      </Sequence>
      <Sequence from={152} durationInFrames={282}>
        <Scene2 />
      </Sequence>
      <Sequence from={434} durationInFrames={94}>
        <Scene3 />
      </Sequence>
      <Sequence from={528} durationInFrames={168}>
        <Scene4 />
      </Sequence>
      <Sequence from={696} durationInFrames={184}>
        <Scene5 />
      </Sequence>
      <Sequence from={880} durationInFrames={87}>
        <Scene6 />
      </Sequence>
      <Sequence from={967} durationInFrames={203}>
        <Scene7 />
      </Sequence>

      {/* ---- overlay (never camera-moved): captions + progress ---- */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        <Caption startSec={0.15} endSec={4.75}>
          A trailer <M>leaked</M> in the middle of the night… and Rockstar had <M>no choice</M>.
        </Caption>
        <Caption startSec={5.05} endSec={10.98}>
          On <C>December 4, 2023</C>, the most wanted game on Earth was forced into the open.
        </Caption>
        <Caption startSec={10.98} endSec={14.17}>
          Months of planning — <M>destroyed in minutes</M>.
        </Caption>
        <Caption startSec={14.47} endSec={17.31}>
          What happened next <M>broke the internet</M>.
        </Caption>
        <Caption startSec={17.61} endSec={22.89}>
          In just <C>24 hours</C>, <G>93 million</G> people watched it on YouTube.
        </Caption>
        <Caption startSec={23.19} endSec={26.28}>
          A <G>world record</G>. No music video.
        </Caption>
        <Caption startSec={26.59} endSec={29.03}>
          No movie. <C>Nothing</C> had ever debuted like this.
        </Caption>
        <Caption startSec={29.33} endSec={31.93}>
          And the game was still <G>two years away</G>.
        </Caption>
        <Caption startSec={32.23} endSec={34.5}>
          If one trailer could break the internet…
        </Caption>
        <Caption startSec={35.04} endSec={37.83}>
          What happens when <M>the game itself</M> arrives?
        </Caption>
        <ProgressTimeline variant="short" startSec={0.2} endSec={38.8} />
      </div>
    </AbsoluteFill>
  );
};
