import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOutQuad, easeOutCubic, pathLength, prog} from '../../../components/lib';
import {C, BEBAS} from '../theme';

// CH 1 — THE KING OF THE WORLD (local 0–30.88). Port of the givemotion partA
// #ch1 timeline, beat-for-beat at the film's local times, plus the V3 hook
// overlay (user rule: first 5 seconds carry the hook; VO is locked so the
// hook is on-screen text — a number-shock hook: €303B → €5B, deliberately a
// different type from Netflix V6's bold-claim hook). The hook plate sits
// centre-frame over the tile wall; the chapter card (shell) covers 0–2.15s.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const P = (t: number, start: number, dur: number, ease: (x: number) => number = easeOutCubic) =>
  ease(clamp01((t - start) / dur));
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- phone tile wall (6 x 14), sweep lights ~52% of tiles left-to-right ----
const TileWall: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 1.7, 4.6);
  const scale = 1.14 - 0.14 * easeInOutQuad(inP);
  const outP = prog(t, 5.0, 0.45);
  const opacity = Math.min(1, inP * 4) * (1 - outP);
  const sweep = -80 + (1780 + 80) * easeOutCubic(prog(t, 2.3, 2.7));
  return (
    <div style={{position: 'absolute', left: 150, top: 210, width: 1620, height: 620,
      opacity, transform: `scale(${scale})`}}>
      {Array.from({length: 84}, (_, i) => {
        const r = Math.floor(i / 14), c = i % 14;
        const x = c * 115.7 + 29, y = r * 103.3 + 5;
        const lit = hash(i) < 0.52 && 150 + x + 28 < sweep;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 56, height: 92,
            borderRadius: 9, boxSizing: 'border-box',
            background: lit ? '#17356E' : '#131A29',
            border: `2px solid ${lit ? 'rgba(143,180,255,.75)' : 'rgba(143,180,255,.16)'}`,
            boxShadow: lit ? '0 0 18px rgba(61,123,255,.45)' : 'none'}}>
            <div style={{position: 'absolute', left: 9, right: 9, top: 10, height: 26, borderRadius: 3,
              background: lit ? 'rgba(180,205,255,.75)' : 'rgba(143,180,255,.14)'}} />
            <div style={{position: 'absolute', left: 9, right: 9, top: 46, bottom: 8, borderRadius: 3,
              background: 'repeating-linear-gradient(180deg, rgba(242,241,234,.13) 0 5px, transparent 5px 11px)'}} />
          </div>
        );
      })}
    </div>
  );
};

const WAVE_D = 'M420,300 L470,300 L495,210 L530,390 L560,260 L585,330 L620,300';
const Phone: React.FC = () => {
  const {t} = useT();
  const inP = P(t, 5.3, 0.55);
  const outP = prog(t, 8.95, 0.45);
  const opacity = inP * (1 - outP);
  const x = 60 * (1 - inP) - 60 * outP;
  const bob = t > 5.35 && t < 8.95 ? Math.sin(((t - 5.35) / 1.8) * Math.PI) * -10 * Math.min(1, (8.95 - t)) : 0;
  const waveLen = pathLength(WAVE_D);
  const waveP = prog(t, 5.8, 1.5);
  const ring = t < 5.8 ? 0 : t > 8.8 ? 1.8 : 1.8 * easeOutCubic(prog(t, 5.8, 3.0));
  return (
    <div style={{position: 'absolute', left: 210, top: 240, width: 1500, height: 560,
      opacity, transform: `translate(${x}px, ${bob}px)`}}>
      <svg width={620} height={560} viewBox="0 0 620 560" style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={60} y={40} width={330} height={480} rx={46} fill="#182136" stroke="#33456B" strokeWidth={4} />
        <rect x={100} y={86} width={250} height={120} rx={14} fill="#0D1524" />
        <g fill="#8FB4FF">
          {[116, 152, 188].map((cy) => [145, 190, 235, 280, 325].map((cx) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={9} />
          )))}
        </g>
        <rect x={100} y={250} width={250} height={86} rx={10} fill="#A8BF97" opacity={0.85} />
        <g fill="#33456B">
          {[386, 440, 494].map((cy) => [145, 225, 305].map((cx) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={17} />
          )))}
        </g>
        <path d={WAVE_D} fill="none" stroke="#FFC46B" strokeWidth={7} strokeLinecap="round"
          strokeLinejoin="round" transform="translate(-30,0) scale(1.02)"
          strokeDasharray={waveLen} strokeDashoffset={waveLen * (1 - waveP)} />
      </svg>
      <div style={{position: 'absolute', right: 30, top: 120, width: 760, textAlign: 'left'}}>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>THE NOKIA TUNE · HEARD</div>
        <div style={{fontSize: 104, fontWeight: 900, lineHeight: 1.02, color: C.amber, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
          {ring.toFixed(1)} BILLION
        </div>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.ink}}>TIMES A DAY</div>
      </div>
    </div>
  );
};

const FINLAND_D = 'M60,470 L95,430 L70,330 L85,240 L110,170 L150,95 L210,30 L300,45 L345,90 L330,150 L310,230 L335,300 L300,390 L330,450 L240,505 L150,520 Z';
const CRK1 = 'M120,470 L560,420 L900,505 L1300,430 L1830,500';
const CRK2 = 'M900,505 L860,640 L940,790';
const Value: React.FC = () => {
  const {t} = useT();
  const inP = prog(t, 9.5, 0.4);
  const outP = prog(t, 24.75, 0.5);
  const opacity = inP * (1 - outP);
  const scale = 1 + 0.045 * Math.sin(Math.min(1, prog(t, 9.5, 6.3)) * Math.PI * 0.5);
  let v = 0;
  if (t >= 9.8 && t < 13.4) v = 303 * easeOutCubic(prog(t, 9.8, 3.6));
  else if (t >= 13.4 && t < 18.0) v = 303;
  else if (t >= 18.0 && t < 21.8) v = 303 + (5 - 303) * Math.pow(prog(t, 18.0, 3.8), 3);
  else if (t >= 21.8) v = 5;
  const red = t >= 17.9;
  const wmIn = P(t, 15.95, 0.3, (x) => Math.pow(x, 4));
  const wmOut = prog(t, 17.55, 0.35);
  const crk1Len = pathLength(CRK1), crk2Len = pathLength(CRK2);
  const fallIn = P(t, 21.95, 0.5);
  // held-composition micro-motion: the value block breathes after landing
  const breathe = 1 + 0.006 * Math.sin(t * 1.4);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, transform: `scale(${scale * breathe})`}}>
      <svg width={340} height={476} viewBox="0 0 400 560" style={{position: 'absolute', left: 790, top: 118, opacity: 0.4}}>
        <path d={FINLAND_D} fill="#124191" stroke="#3D7BFF" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 218, textAlign: 'center',
        fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted, opacity: 1 - prog(t, 17.6, 0.3)}}>
        PEAK MARKET VALUE · MAY 2000
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        fontSize: 215, fontWeight: 900, lineHeight: 1.02, fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap', color: red ? C.red : C.ink}}>
        €{Math.round(v)}<span style={{fontSize: 66}}> BILLION</span>
      </div>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" preserveAspectRatio="none"
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <path d={CRK1} fill="none" stroke="#F2F1EA" strokeWidth={5}
          strokeDasharray={crk1Len} strokeDashoffset={crk1Len * (1 - prog(t, 17.55, 0.35))} />
        <path d={CRK2} fill="none" stroke="#F2F1EA" strokeWidth={4}
          strokeDasharray={crk2Len} strokeDashoffset={crk2Len * (1 - prog(t, 17.75, 0.3))} />
      </svg>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 648, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 170, letterSpacing: '0.34em', textIndent: '0.34em',
        color: C.ink, opacity: wmIn * (1 - wmOut),
        transform: `scale(${1.7 - 0.7 * wmIn}) translateY(${-30 * wmOut}px)`,
        filter: `blur(${12 * (1 - wmIn)}px)`,
        textShadow: `0 0 ${26 + 14 * Math.sin(t * 2.2)}px rgba(61,123,255,0.35)`}}>
        NOKIA
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 596, textAlign: 'center',
        opacity: fallIn, transform: `translateY(${26 * (1 - fallIn)}px)`}}>
        <span style={{fontSize: 120, fontWeight: 900, lineHeight: 1.02, color: C.red}}>−98%</span>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.ink, marginTop: 10}}>
          FIVE YEARS AFTER THE PEAK · 2012
        </div>
      </div>
    </div>
  );
};

const KLINE: Array<{w: string; red?: boolean}> = [{w: 'ROSE.'}, {w: 'LAUGHED.'}, {w: 'FELL.', red: true}];
const Finale: React.FC = () => {
  const {t} = useT();
  const on = t >= 25.2 ? 1 : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 420, textAlign: 'center',
        fontWeight: 900, letterSpacing: '0.02em', fontSize: 104, opacity: on, color: C.ink}}>
        {KLINE.map((k, i) => {
          const wp = P(t, 25.25 + i * 1.25, 0.45);
          const drop = i === 2 ? 30 * prog(t, 28.3, 0.5) : 0;
          return (
            <React.Fragment key={i}>
              {i > 0 ? ' ' : ''}
              <span style={{display: 'inline-block', opacity: wp,
                transform: `translateY(${56 * (1 - wp) + drop}px)`,
                filter: `blur(${8 * (1 - wp)}px)`, color: k.red ? C.red : C.ink}}>{k.w}</span>
            </React.Fragment>
          );
        })}
      </div>
      {[28.7, 29.35, 30.0].map((at, i) => {
        const rp = prog(t, at, 1.0);
        return (
          <div key={i} style={{position: 'absolute', left: '50%', top: 880, width: 60, height: 22,
            marginLeft: -30, borderRadius: '50%', border: '4px solid rgba(143,180,255,.7)',
            opacity: rp > 0 && rp < 1 ? 0.85 * (1 - rp) : 0,
            transform: `scale(${0.3 + 3.1 * rp})`}} />
        );
      })}
    </>
  );
};

// V3 hook overlay (on-screen text; VO locked). Number-shock type.
const Hook: React.FC = () => {
  const {t} = useT();
  const plateIn = P(t, 1.9, 0.4);
  const plateOut = prog(t, 4.85, 0.35);
  const opacity = plateIn * (1 - plateOut);
  if (opacity <= 0) return null;
  const kickP = P(t, 2.05, 0.4);
  const words = ['THE', 'KING', 'LOST', '98%', 'OF', 'HIS', 'VALUE'];
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top: 396, display: 'flex',
      justifyContent: 'center', opacity, transform: `translateY(${-20 * plateOut}px)`, zIndex: 20}}>
      <div style={{background: 'rgba(10,13,19,.8)', border: `2px solid ${C.line}`, borderRadius: 18,
        padding: '30px 48px 34px', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,.45)'}}>
        <div style={{fontFamily: BEBAS, fontSize: 42, letterSpacing: '0.3em', textIndent: '0.3em',
          color: C.amber, opacity: kickP, transform: `translateY(${14 * (1 - kickP)}px)`}}>
          €303 BILLION → €5 BILLION
        </div>
        <div style={{fontFamily: BEBAS, fontSize: 78, letterSpacing: '0.04em', color: C.ink, marginTop: 10}}>
          {words.map((w, i) => {
            const wp = P(t, 2.45 + i * 0.09, 0.35);
            return (
              <React.Fragment key={i}>
                {i > 0 ? ' ' : ''}
                <span style={{display: 'inline-block', opacity: wp,
                  transform: `translateY(${26 * (1 - wp)}px)`,
                  color: w === '98%' ? C.red : C.ink}}>{w}</span>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Ch01: React.FC = () => {
  const {t} = useT();
  const hlIn = P(t, 3.3, 0.5);
  const hlOut = prog(t, 4.95, 0.35);
  return (
    <>
      <TileWall />
      <div style={{position: 'absolute', left: 0, width: 1920, top: 96, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 92, letterSpacing: '0.06em', color: C.ink,
        opacity: hlIn * (1 - hlOut), transform: `translateY(${34 * (1 - hlIn) - 26 * hlOut}px)`}}>
        ALMOST <span style={{color: C.blue}}>1 IN 2</span> PHONES ON EARTH
      </div>
      <Hook />
      <Phone />
      <Value />
      <Finale />
    </>
  );
};
