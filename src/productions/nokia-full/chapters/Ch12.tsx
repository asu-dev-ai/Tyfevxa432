import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutCubic, pathLength, prog} from '../../../components/lib';
import {C, BEBAS} from '../theme';

// CH 12 — THE SECOND LIFE (local 0–45.56 = 37.56 VO + 8s question tail).
// Port of the givemotion partD #ch12 timeline, beat-for-beat at the film's
// local times; the ≈ €20 BILLION chip value is rendered as a counter ending
// on the verified figure. After the film's beats, the V3 question tail
// (37.56–45.56) is added per PORT_SPEC: the VO is LOCKED, so the closing
// question is on-screen text only — nothing is added to the audio track.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const backOut = (p: number, s = 1.8) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Words: React.FC<{
  words: Array<{w: string; color?: string}>;
  at: number;
  stagger: number;
  dur?: number;
  rise?: number;
}> = ({words, at, stagger, dur = 0.4, rise = 44}) => {
  const {t} = useT();
  return (
    <>
      {words.map((k, i) => {
        const wp = P(t, at + i * stagger, dur);
        return (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : ''}
            <span style={{display: 'inline-block', opacity: wp,
              transform: `translateY(${rise * (1 - wp)}px)`,
              filter: `blur(${8 * (1 - wp)}px)`, color: k.color}}>{k.w}</span>
          </React.Fragment>
        );
      })}
    </>
  );
};

const CHIP: React.CSSProperties = {position: 'absolute', padding: '14px 30px', borderRadius: 999,
  fontWeight: 900, letterSpacing: '0.18em', fontSize: 26, background: 'rgba(10,13,19,.72)',
  border: '2px solid rgba(255,196,107,.55)', color: C.amber, whiteSpace: 'nowrap'};

// ---------- scene 1: the network (dot world + towers + signal arcs) ----------
const MAP_ROWS = [
  '..............................................',
  '......###......########.......................',
  '....#######....##########....##...............',
  '.....#####......########....####...##.........',
  '......##..........####.....######..###........',
  '...................##.......####....##........',
  '..................###........##...............',
  '.................####.........................',
  '..................##........##................',
  '..............................................',
];
const DOTS: Array<{x: number; y: number}> = [];
MAP_ROWS.forEach((row, ri) => {
  [...row].forEach((ch, ci) => {
    if (ch === '#') DOTS.push({x: 300 + ci * 30, y: 240 + ri * 62});
  });
});

const ARCS = [
  'M300,430 Q700,240 1130,400',
  'M1130,400 Q1400,300 1620,470',
  'M300,430 Q650,620 1080,640',
];
const TOWERS = [
  {left: 230, top: 330},
  {left: 1060, top: 300},
  {left: 1550, top: 370},
];

const Tower: React.FC<{left: number; top: number; idx: number}> = ({left, top, idx}) => {
  const {t} = useT();
  const inP = P(t, 3.0 + idx * 0.3, 0.5);
  // signal arcs above the mast keep pulsing while the scene is held
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 + idx * 2.1);
  return (
    <div style={{position: 'absolute', left, top, opacity: inP,
      transform: `translateY(${34 * (1 - inP)}px)`}}>
      <svg width={150} height={220} viewBox="0 0 150 220">
        <path d="M75,20 L45,200 M75,20 L105,200 M52,140 L98,140 M60,95 L90,95"
          stroke="#8FB4FF" strokeWidth={7} fill="none" />
        <path d="M45,42 Q75,18 105,42" fill="none" stroke="#FFC46B" strokeWidth={6} opacity={pulse} />
        <path d="M28,22 Q75,-16 122,22" fill="none" stroke="#FFC46B" strokeWidth={6} opacity={0.6 * pulse} />
      </svg>
    </div>
  );
};

const Net: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 1.8, 1.4, easeInOutQuad);
  const outP = prog(t, 19.0, 0.5);
  if (inP <= 0 || outP >= 1) return null;
  const tag = (at: number) => P(t, at, 0.4);
  const rev = t < 15.4 ? 0 : Math.round(20 * easeOutCubic(prog(t, 15.4, 1.5)));
  const arcOp = [0.65, 0.65, 0.5];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP * (1 - outP),
      transform: `scale(${1.1 - 0.1 * inP})`}}>
      {DOTS.map((d, i) => (
        <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: 13, height: 13,
          borderRadius: '50%',
          background: `rgba(143,180,255,${0.28 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.7 + hash(i) * 6.28))})`}} />
      ))}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {ARCS.map((d, i) => {
          const len = pathLength(d);
          const dp = easeInOutQuad(prog(t, 4.2 + i * 0.25, 1.6));
          return (
            <path key={i} d={d} fill="none" stroke="#3D7BFF" strokeWidth={3} opacity={arcOp[i]}
              strokeDasharray={len} strokeDashoffset={len * (1 - dp)} />
          );
        })}
      </svg>
      {TOWERS.map((tw, i) => <Tower key={i} left={tw.left} top={tw.top} idx={i} />)}
      <div style={{...CHIP, left: 120, top: 130, opacity: tag(7.6),
        transform: `translateY(${18 * (1 - tag(7.6))}px)`}}>
        FULL CONTROL OF ITS NETWORK VENTURE · 2013
      </div>
      <div style={{...CHIP, left: 1290, top: 130, opacity: tag(11.2),
        transform: `translateY(${18 * (1 - tag(11.2))}px)`,
        boxShadow: `0 0 ${14 + 10 * Math.sin(t * 2.0)}px rgba(255,196,107,.25)`}}>
        ALCATEL-LUCENT ACQUIRED
      </div>
      <div style={{...CHIP, left: 660, top: 820, opacity: tag(15.4),
        transform: `translateY(${18 * (1 - tag(15.4))}px)`, fontVariantNumeric: 'tabular-nums'}}>
        ≈ €{rev} BILLION A YEAR · NETWORKS
      </div>
    </div>
  );
};

// ---------- scene 2: the name returns, licensed to HMD ----------
const LIC: React.CSSProperties = {position: 'absolute', padding: '18px 30px', borderRadius: 14,
  background: C.card, fontWeight: 900, fontSize: 28, letterSpacing: '0.08em',
  boxShadow: '0 18px 44px rgba(0,0,0,.4)', whiteSpace: 'nowrap'};

const Hmd: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 19.35, 0.4);
  const outP = prog(t, 26.15, 0.45);
  if (inP <= 0 || outP >= 1) return null;
  const chipP = backOut(prog(t, 19.6, 0.35), 2);
  const l1 = P(t, 20.6, 0.4), l3 = P(t, 23.1, 0.4);
  const l2 = backOut(prog(t, 21.9, 0.35));
  const p1len = pathLength('M520,360 L800,790');
  const p2len = pathLength('M1010,790 L1430,380');
  const screenGlow = 0.5 + 0.5 * Math.sin(t * 1.8);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP * (1 - outP)}}>
      <div style={{position: 'absolute', left: 710, top: 170}}>
        <svg width={500} height={560} viewBox="0 0 500 560">
          <rect x={110} y={30} width={280} height={500} rx={36} fill="#141C2E" stroke="#2A3658" strokeWidth={4} />
          <rect x={140} y={90} width={220} height={330} rx={10} fill="#0D1420"
            stroke={`rgba(61,123,255,${0.12 + 0.2 * screenGlow})`} strokeWidth={2} />
          {/* V4 FIX 2: modern Android slab — punch-hole camera inside the
              screen, speaker slit in the bezel; the iPhone-style home
              circle below the screen is gone */}
          <rect x={228} y={56} width={44} height={6} rx={3} fill="#26314A" />
          <circle cx={250} cy={118} r={7} fill="#060A12" stroke="#3D7BFF" strokeWidth={2} />
        </svg>
        <div style={{position: 'absolute', left: 0, width: 500, top: 215, textAlign: 'center',
          fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 56, letterSpacing: '0.3em', textIndent: '0.3em', color: '#6EA8FF',
          textShadow: `0 0 ${16 + 10 * screenGlow}px rgba(143,180,255,.4)`}}>NOKIA</div>
      </div>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <path d="M520,360 L800,790" fill="none" stroke="#3D7BFF" strokeWidth={4}
          strokeDasharray={p1len} strokeDashoffset={p1len * (1 - easeInOutQuad(prog(t, 21.2, 0.6)))} />
        <path d="M1010,790 L1430,380" fill="none" stroke="#3D7BFF" strokeWidth={4}
          strokeDasharray={p2len} strokeDashoffset={p2len * (1 - easeInOutQuad(prog(t, 22.4, 0.6)))} />
      </svg>
      <div style={{...LIC, left: 180, top: 330, color: C.sky, opacity: l1,
        transform: `translateX(${-40 * (1 - l1)}px)`}}>NOKIA · THE BRAND</div>
      <div style={{...LIC, left: 800, top: 760, color: C.amber, opacity: Math.max(0, l2),
        transform: `scale(${0.8 + 0.2 * l2})`}}>LICENSE</div>
      <div style={{...LIC, left: 1420, top: 330, color: C.ink, opacity: l3,
        transform: `translateX(${40 * (1 - l3)}px)`}}>HMD GLOBAL</div>
      <div style={{...CHIP, left: 700, top: 90, opacity: Math.max(0, chipP),
        transform: `scale(${1.35 - 0.35 * chipP})`}}>
        BRAND LICENSED TO HMD · 2016
      </div>
    </div>
  );
};

// ---------- scene 3: the journey completes, then the film's own end card ----------
const JLINE = 'M60,360 L420,330 L760,300 L1100,240 L1540,90';
const Journ: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 29.0, 1.6, easeInOutQuad);
  const outP = prog(t, 34.2, 0.5);
  if (inP <= 0 || outP >= 1) return null;
  const len = pathLength(JLINE);
  const dp = easeInOutQuad(prog(t, 29.4, 2.2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP * (1 - outP),
      transform: `scale(${1.06 - 0.06 * inP})`}}>
      <svg width={1600} height={430} viewBox="0 0 1600 430"
        style={{position: 'absolute', left: 160, top: 280}}>
        <path d={JLINE} fill="none" stroke="#3D7BFF" strokeWidth={5}
          strokeDasharray={len} strokeDashoffset={len * (1 - dp)} />
        <g>
          <rect x={18} y={300} width={84} height={60} fill="#182238" />
          <path d="M10,300 L60,262 L110,300 Z" fill="#101A2E" />
          <circle cx={60} cy={392} r={24} fill="none" stroke="#8FB4FF" strokeWidth={6} />
        </g>
        <g stroke="#8FB4FF" strokeWidth={6} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 2.0)}>
          <path d="M1540,90 L1518,190 M1540,90 L1562,190 M1526,150 L1554,150" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 170, top: 730, fontSize: 26, fontWeight: 900,
        letterSpacing: '0.2em', color: C.muted}}>1865 · A PAPER MILL</div>
      <div style={{position: 'absolute', left: 1420, top: 730, fontSize: 26, fontWeight: 900,
        letterSpacing: '0.2em', color: C.sky}}>TODAY · A NETWORK GIANT</div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 34.6, 0.7, easeInOutQuad);
  // the V3 tail fades the film's finale out by ~38.2s
  const tailOut = prog(t, 37.56, 0.64);
  if (inP <= 0 || tailOut >= 1) return null;
  const subP = P(t, 35.8, 0.45);
  const glow = 0.5 + 0.5 * Math.sin(t * 1.6);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP * (1 - tailOut),
      transform: `scale(${1 - 0.02 * tailOut})`,
      background: 'radial-gradient(ellipse 70% 60% at 50% 45%, #0D1524 0%, #070A10 75%)'}}>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 120, letterSpacing: '0.06em', lineHeight: 1.12, color: C.ink,
        textShadow: `0 0 ${22 + 14 * glow}px rgba(61,123,255,${0.16 + 0.1 * glow})`}}>
        THE KING FELL.<br />
        <span style={{color: C.sky}}>THE COMPANY ENDURED.</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 640, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 56, letterSpacing: '0.34em', textIndent: '0.34em', color: C.muted}}>
        NOKIA
      </div>
      <div style={{...CHIP, left: 660, top: 760, opacity: subP,
        transform: `translateY(${20 * (1 - subP)}px)`}}>
        SUBSCRIBE FOR MORE STORIES
      </div>
    </div>
  );
};

// ---------- V3 question tail (37.56–45.56) ----------
// VO is LOCKED — the question is on-screen text only; nothing is added to
// the audio track. The question card and end plate carry their own
// micro-motion (glow pulse + a drifting highlight) so the tail never holds
// a dead frame.
const Q_LINES: Array<Array<{w: string; color?: string}>> = [
  [{w: "WHAT"}, {w: 'WAS'}, {w: "NOKIA'S"}, {w: 'BIGGEST'}, {w: 'MISTAKE'}, {w: '—'}],
  [{w: 'LAUGHING'}, {w: 'AT'}, {w: 'THE'}, {w: 'iPHONE,', color: C.sky}],
  [{w: 'OR'}, {w: 'BETTING'}, {w: 'EVERYTHING'}, {w: 'ON'}, {w: 'WINDOWS', color: C.blue}, {w: 'PHONE?', color: C.blue}],
];
const Tail: React.FC = () => {
  const {t} = useT();
  if (t < 37.56) return null;
  const qIn = P(t, 38.3, 0.45);
  const qOut = prog(t, 42.9, 0.4);
  const kickP = P(t, 38.5, 0.4);
  const subP = P(t, 40.6, 0.4);
  const sweepX = -420 + 840 * (0.5 + 0.5 * Math.sin(t * 0.9));
  const qGlow = 0.5 + 0.5 * Math.sin(t * 1.8);
  const eIn = P(t, 43.4, 0.5);
  const crownP = easeInOutQuad(prog(t, 43.5, 0.8));
  const crownLen = pathLength('M35,150 L20,55 L80,95 L120,30 L160,95 L220,55 L205,150 Z M35,168 L205,168');
  const wmP = P(t, 43.7, 0.45);
  const eSubP = P(t, 44.3, 0.4);
  const crownGlow = 0.5 + 0.5 * Math.sin(t * 2.0);
  return (
    <>
      {qOut < 1 && (
        <div style={{position: 'absolute', left: 0, width: 1920, top: 300, display: 'flex',
          justifyContent: 'center', opacity: qIn * (1 - qOut),
          transform: `translateY(${-18 * qOut}px)`}}>
          <div style={{position: 'relative', overflow: 'hidden', background: 'rgba(10,13,19,.85)',
            border: `2px solid ${C.line}`, borderRadius: 20, padding: '44px 64px 48px',
            textAlign: 'center', maxWidth: 1560,
            boxShadow: `0 24px 60px rgba(0,0,0,.45), 0 0 ${26 + 18 * qGlow}px rgba(245,197,24,${0.10 + 0.08 * qGlow})`}}>
            <div style={{position: 'absolute', top: 0, height: '100%', width: 300, left: sweepX,
              background: 'linear-gradient(100deg, transparent, rgba(242,241,234,.06), transparent)',
              transform: 'skewX(-14deg)', pointerEvents: 'none'}} />
            <div style={{fontFamily: BEBAS, fontSize: 40, letterSpacing: '0.32em', textIndent: '0.32em',
              color: C.amber, opacity: kickP, transform: `translateY(${12 * (1 - kickP)}px)`}}>
              ONE QUESTION FOR YOU
            </div>
            <div style={{fontFamily: BEBAS, fontSize: 74, letterSpacing: '0.03em', lineHeight: 1.18,
              color: C.ink, marginTop: 22}}>
              {Q_LINES.map((line, li) => (
                <div key={li}>
                  <Words words={line} at={38.9 + li * 0.28} stagger={0.07} dur={0.35} rise={24} />
                </div>
              ))}
            </div>
            <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.06em', color: C.muted,
              marginTop: 26, opacity: subP, transform: `translateY(${12 * (1 - subP)}px)`}}>
              Drop your answer in the comments.
            </div>
          </div>
        </div>
      )}
      {eIn > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: eIn}}>
          <svg width={240} height={190} viewBox="0 0 240 190"
            style={{position: 'absolute', left: 840, top: 268}}>
            <path d="M35,150 L20,55 L80,95 L120,30 L160,95 L220,55 L205,150 Z M35,168 L205,168"
              fill={`rgba(245,197,24,${0.14 * crownP})`} stroke={C.gold} strokeWidth={6}
              strokeLinejoin="round" strokeLinecap="round"
              strokeDasharray={crownLen} strokeDashoffset={crownLen * (1 - crownP)}
              style={{filter: `drop-shadow(0 0 ${10 + 8 * crownGlow}px rgba(245,197,24,${0.35 + 0.25 * crownGlow}))`}} />
            {[{cx: 20, cy: 48}, {cx: 120, cy: 22}, {cx: 220, cy: 48}].map((j, i) => {
              const jp = backOut(prog(t, 44.15 + i * 0.09, 0.3));
              return <circle key={i} cx={j.cx} cy={j.cy} r={9 * Math.max(0, jp)} fill={C.gold} />;
            })}
          </svg>
          <div style={{position: 'absolute', left: 0, width: 1920, top: 500, textAlign: 'center',
            fontFamily: BEBAS, fontSize: 96, letterSpacing: '0.14em', textIndent: '0.14em',
            color: C.ink, opacity: wmP, transform: `translateY(${20 * (1 - wmP)}px)`}}>
            ON TOP DOCUMENTARY
          </div>
          <div style={{position: 'absolute', left: 0, width: 1920, top: 640, textAlign: 'center',
            fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em',
            color: C.amber, opacity: eSubP, transform: `translateY(${12 * (1 - eSubP)}px)`}}>
            SUBSCRIBE FOR THE NEXT STORY
          </div>
        </div>
      )}
    </>
  );
};

export const Ch12: React.FC = () => {
  const {t} = useT();
  const klOut = prog(t, 28.7, 0.4);
  return (
    <>
      <Net />
      <Hmd />
      {t >= 26.5 && klOut < 1 && (
        <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center',
          fontWeight: 900, letterSpacing: '0.02em', fontSize: 64, color: C.ink,
          opacity: 1 - klOut, transform: `translateY(${-26 * klOut}px)`}}>
          <Words at={26.5} stagger={0.09}
            words={[{w: 'THE'}, {w: 'KING'}, {w: 'NEVER'}, {w: 'GOT'}, {w: 'HIS'}, {w: 'THRONE'}, {w: 'BACK.'}]} />
        </div>
      )}
      <Journ />
      <EndCard />
      <Tail />
    </>
  );
};
