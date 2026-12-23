import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeInOutQuad, easeOutBack, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {ChartLine} from '../../../components/ChartLine';
import {C, BEBAS, INTER} from '../theme';

// CH 12 — THE GREAT CRASH (local 0–33.16). Port of the givemotion partD #ch12
// timeline, beat-for-beat. The subscriber line is the shared chart12
// (180/204/222/221M, draw 1.8 + 6.6s — it climbs, turns, and dips); the
// −$50 BILLION one-day counter runs 10.0–13.6 and lands with the 13.75 shake.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));

const RIVALS = [
  {label: 'DISNEY+', left: 660, top: 300, border: '#3E6FA8', at: 15.5},
  {label: 'HBO', left: 695, top: 432, border: '#8E9BB5', at: 16.3},
  {label: 'AMAZON', left: 730, top: 564, border: '#E8A33D', at: 17.1},
];
const PHOUSES = [
  {left: 92, top: 320, at: 18.7, winAt: 20.5},
  {left: 1628, top: 320, at: 18.88, winAt: 20.75},
  {left: 1628, top: 610, at: 19.06, winAt: 21.0},
];

export const Ch12: React.FC = () => {
  const {frame, fps, t} = useT();

  // market crash counter: box in 9.7, count 10.0–13.6, shake 13.75, out 15.0
  const mktIn = lerp(frame, [291, 306], [0, 1], EASE.expoOut);
  const mktOut = lerp(frame, [450, 462], [1, 0], EASE.power2In);
  const mktShake = t >= 13.75 && t <= 14.17 ? Math.sin((t - 13.75) / 0.42 * Math.PI * 5) * 10 * (1 - (t - 13.75) / 0.42) : 0;

  const chartOut = lerp(frame, [252, 264], [1, 0], EASE.power2In);

  // password box: in 18.6, typing dots 18.9 (+1 char / .17s, max 10), line 20.7, out 22.4
  const pwIn = lerp(frame, [558, 573], [0, 1], EASE.expoOut);
  const pwOut = lerp(frame, [671, 683], [1, 0], EASE.power2In);
  const dotCount = Math.max(0, Math.min(10, Math.floor((t - 18.9) / 0.17)));
  const pwLineP = lerp(frame, [621, 635], [0, 1], EASE.expoOut);

  // password-sharing houses + travelling dots (V3)
  const groupOut = lerp(frame, [671, 683], [1, 0], EASE.power2In);
  const travelDot = (start: [number, number], end: [number, number], at: number) => {
    const p = easeInOutQuad(prog(t, at, 1.0));
    if (t < at - 0.05) return null;
    return (
      <circle cx={start[0] + (end[0] - start[0]) * p} cy={start[1] + (end[1] - start[1]) * p}
        r={8} fill={C.amber} opacity={groupOut} />
    );
  };
  const linkOp = (at: number) => prog(t, at, 0.4) * 0.7 * groupOut;

  // obituaries: in 23.0 / 24.2 (back.out), burn glow 27.5, burn/fade 27.7–28.5
  const obit = (at: number) => spring01((frame - at * fps) / (0.5 * fps));
  const burn = prog(t, 27.7, 0.8);
  const burnGlow = prog(t, 27.5, 0.4);

  // NEVER COUNT IT OUT: slam 28.9–29.2, ring 29.2
  const nvP = prog(t, 28.9, 0.3);
  const nvEase = nvP * nvP * nvP * nvP;
  const nvShake = t >= 29.2 && t <= 29.62 ? Math.sin((t - 29.2) / 0.42 * Math.PI * 4) * 8 * (1 - (t - 29.2) / 0.42) : 0;
  const ringP = prog(t, 29.2, 1.0);

  return (
    <>
      {/* subscriber line turns and falls (chart12: 180→204→222→221M) */}
      <div style={{position: 'absolute', left: 360, top: 240, opacity: chartOut}}>
        <ChartLine d="M0,357 L400,205 L800,91 L1200,97" width={1200} height={420}
          drawStartSec={1.8} drawDurSec={6.6} stroke={C.red} strokeWidth={7}
          dotColor={C.loss} dotRadius={13} dotPulse
          fillD="M0,357 L400,205 L800,91 L1200,97 L1200,420 L0,420 Z" fillColor={C.red} fillMaxOpacity={0.15} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: INTER, fontSize: 25,
          fontWeight: 800, color: C.muted, marginTop: 8}}>
          <span>2019 · 180M</span><span>2020 · 204M</span><span>2021 · 222M</span><span style={{color: C.loss}}>2022 · 221M</span>
        </div>
      </div>

      {/* −$50 BILLION in one day */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: mktIn * mktOut, transform: `translate(${mktShake}px, ${40 * (1 - mktIn)}px)`, zIndex: 5}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>
          MARKET VALUE · ONE DAY
        </div>
        <div style={{fontFamily: BEBAS, fontSize: 200, lineHeight: 1.02, color: C.loss, marginTop: 12}}>
          <Counter bare from={0} to={-50} startSec={10.0} durSec={3.6}
            format={(v) => '−$' + Math.round(Math.abs(v)) + ' BILLION'} />
        </div>
      </div>

      {/* rivals stack in */}
      {RIVALS.map((r, i) => {
        const p = lerp(frame, [r.at * fps, (r.at + 0.45) * fps], [0, 1], EASE.expoOut);
        const out = lerp(frame, [546, 558], [1, 0], EASE.power2In);
        if (t < r.at) return null;
        const breathe = 1 + 0.008 * Math.sin(t * 2 + i);
        return (
          <div key={i} style={{position: 'absolute', left: r.left, top: r.top, width: 520,
            padding: '30px 0 34px', textAlign: 'center', background: C.card,
            border: `3px solid ${r.border}`, borderRadius: 18, fontFamily: BEBAS,
            fontSize: 58, letterSpacing: '0.06em', color: C.ink,
            boxShadow: '0 24px 60px rgba(0,0,0,.45)', opacity: p * out,
            transform: `translateX(${-90 * (1 - p) + 90 * (1 - out)}px) scale(${breathe})`}}>
            {r.label}
          </div>
        );
      })}

      {/* one password, many houses */}
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: 1920, height: 1080}}>
        <line x1={690} y1={450} x2={292} y2={385} stroke={C.muted} strokeWidth={3} strokeDasharray="9 9" opacity={linkOp(19.3)} />
        <line x1={1230} y1={450} x2={1628} y2={385} stroke={C.muted} strokeWidth={3} strokeDasharray="9 9" opacity={linkOp(19.55)} />
        <line x1={1230} y1={540} x2={1628} y2={675} stroke={C.muted} strokeWidth={3} strokeDasharray="9 9" opacity={linkOp(19.8)} />
        {travelDot([690, 450], [292, 385], 19.4)}
        {travelDot([1230, 450], [1628, 385], 19.65)}
        {travelDot([1230, 540], [1628, 675], 19.9)}
      </svg>
      {PHOUSES.map((h, i) => {
        const p = lerp(frame, [h.at * fps, (h.at + 0.5) * fps], [0, 1], EASE.expoOut);
        if (t < h.at) return null;
        const winP = prog(t, h.winAt, 0.35);
        return (
          <div key={i} style={{position: 'absolute', left: h.left, top: h.top, width: 200,
            opacity: p * groupOut, transform: `translateY(${24 * (1 - p)}px)`}}>
            <div style={{height: 38, background: '#22355E', clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}} />
            <div style={{height: 84, background: 'linear-gradient(180deg,#1B2947,#101A2E)',
              border: '2px solid #31456E', borderTop: 'none'}}>
              {[0, 1].map((j) => (
                <div key={j} style={{display: 'inline-block', width: 36, height: 40, margin: '20px 0 0 30px',
                  borderRadius: 4, background: winP > 0 ? C.amber : '#3A4A6B', opacity: 0.25 + 0.75 * winP}} />
              ))}
            </div>
          </div>
        );
      })}

      {/* 100 MILLION BORROWED PASSWORDS */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center',
        opacity: pwIn * pwOut, transform: `translateY(${40 * (1 - pwIn)}px)`, zIndex: 5}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 30, background: C.card,
          border: `3px solid ${C.line}`, borderRadius: 16, padding: '30px 44px',
          boxShadow: `0 0 ${18 * (0.5 + 0.5 * Math.sin(t * 3))}px rgba(229,9,20,.25)`}}>
          <span style={{fontFamily: INTER, fontSize: 36, fontWeight: 800, letterSpacing: '0.26em', color: C.muted}}>PASSWORD</span>
          <span style={{fontFamily: INTER, fontSize: 44, letterSpacing: '0.18em', color: C.ink,
            minWidth: 340, textAlign: 'left', fontVariantNumeric: 'tabular-nums'}}>
            {'•'.repeat(dotCount)}
            <span style={{opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 4))}}>|</span>
          </span>
        </div>
        <div style={{marginTop: 48, fontFamily: BEBAS, fontSize: 58, letterSpacing: 2, color: C.ink,
          opacity: pwLineP, transform: `translateY(${24 * (1 - pwLineP)}px)`}}>
          100 MILLION HOUSEHOLDS · <span style={{color: C.loss}}>PAYING NOTHING</span>
        </div>
      </div>

      {/* the obituaries — then they burn */}
      {[
        {head: 'THE DAILY PUNDIT', txt: 'THE END OF NETFLIX?', left: 430, top: 300, rot: -4, p: obit(23.0)},
        {head: 'MARKET WATCH', txt: 'STREAMING IS DEAD', left: 1010, top: 330, rot: 3, p: obit(24.2)},
      ].map((o, i) => (
        <div key={i} style={{position: 'absolute', left: o.left, top: o.top, width: 480,
          background: '#EDE6D6', color: '#1B1B24', borderRadius: 6, padding: '28px 34px 32px',
          boxSizing: 'border-box', opacity: (o.p <= 0 ? 0 : 1) * (1 - burn),
          transform: `rotate(${o.rot}deg) translateY(${60 * (1 - o.p) + 46 * burn}px) scale(${1 + 0.02 * Math.sin(t * 1.8 + i * 2)})`,
          filter: `brightness(${1 + 0.7 * burn}) sepia(${burn})`,
          boxShadow: `0 24px 60px rgba(0,0,0,.5), 0 0 ${80 * burnGlow}px rgba(255,140,40,${0.75 * burnGlow})`}}>
          <div style={{fontFamily: INTER, fontSize: 24, fontWeight: 900, letterSpacing: '0.3em',
            color: '#6B6B78', borderBottom: '3px solid #1B1B24', paddingBottom: 12}}>{o.head}</div>
          <div style={{fontFamily: BEBAS, marginTop: 18, fontSize: 46, lineHeight: 1.15}}>{o.txt}</div>
        </div>
      ))}

      {/* NEVER COUNT IT OUT. */}
      <div style={{position: 'absolute', left: '50%', top: 475, width: 640, height: 640,
        margin: '-320px 0 0 -320px', border: `5px solid ${C.red}`, borderRadius: '50%',
        opacity: ringP <= 0 || ringP >= 1 ? 0 : 0.9 * (1 - ringP),
        transform: `scale(${0.4 + 1.1 * ringP})`}} />
      <div style={{position: 'absolute', left: 0, width: 1920, top: 420, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 110, letterSpacing: 3, color: C.ink,
        opacity: nvP <= 0 ? 0 : 1,
        transform: `translateX(${nvShake}px) scale(${1.7 - 0.7 * nvEase})`,
        filter: `blur(${13 * (1 - nvEase)}px)`, textShadow: '0 0 50px rgba(229,9,20,.4)'}}>
        NEVER COUNT IT <span style={{color: C.red}}>OUT.</span>
      </div>
    </>
  );
};
