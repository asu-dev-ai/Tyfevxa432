import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, fmtInt, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {C, BEBAS, INTER} from '../theme';

// CH 5 — THE RED ENVELOPE EMPIRE (local 0–30.76). Port of the givemotion partB
// #ch5 timeline, beat-for-beat at the film's local times. The shell owns the
// chapter card, captions and timeline; this renders only the scenes.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));
const shakeX = (t: number, at: number, amp: number, dur = 0.3) =>
  t >= at && t <= at + dur
    ? Math.sin(((t - at) / dur) * Math.PI * 6) * amp * (1 - (t - at) / dur)
    : 0;

const word = (frame: number, fps: number, base: number, i: number, stag: number, dur: number, text: string, color?: string) => {
  const p = lerp(frame, [(base + i * stag) * fps, (base + i * stag + dur) * fps], [0, 1], EASE.expoOut);
  return (
    <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${52 * (1 - p)}px)`, color, filter: `blur(${8 * (1 - p)}px)`}}>
      {text}
    </span>
  );
};
const line = (frame: number, fps: number, base: number, stag: number, dur: number, words: Array<[string, string?]>) => (
  <>
    {words.map(([w, c], i) => (
      <React.Fragment key={i}>
        {word(frame, fps, base, i, stag, dur, w, c)}
        {i < words.length - 1 ? ' ' : ''}
      </React.Fragment>
    ))}
  </>
);

const LAB: React.CSSProperties = {fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted};
const NUM: React.CSSProperties = {fontFamily: BEBAS, fontVariantNumeric: 'tabular-nums', lineHeight: 1.02};

export const Ch05: React.FC = () => {
  const {frame, fps, t} = useT();

  // --- subscribers: in 1.7, ring burst 7.7, out 11.6 ---
  const subIn = lerp(frame, [1.7 * fps, 2.2 * fps], [0, 1], EASE.expoOut);
  const subOut = lerp(frame, [11.6 * fps, 12.05 * fps], [1, 0], EASE.power2In);
  const subOp = Math.min(subIn, subOut);
  const subBreathe = t > 7.6 ? 1 + 0.015 * Math.sin((t - 7.6) * 2.6) : 1;
  const ringP = prog(t, 7.7, 0.95);
  const ringOp = ringP <= 0 ? 0 : 0.9 * (1 - EASE.expoOut(ringP));
  const ringScale = 0.35 + 1.25 * EASE.expoOut(ringP);

  // --- profit flip: box in 8.3, value −13 → +6.5 over 8.6–10.8, out 11.6 ---
  const profIn = lerp(frame, [8.3 * fps, 8.8 * fps], [0, 1], EASE.expoOut);
  const profOp = Math.min(profIn, lerp(frame, [11.6 * fps, 12.0 * fps], [1, 0]));
  const profVal = -13 + 19.5 * easeOutCubic(prog(t, 8.6, 2.2));
  const profPos = profVal >= 0;
  const profText = (profVal < 0 ? '−$' : '+$') + Math.abs(profVal).toFixed(1) + 'M';

  // --- store pins: box in 12.1, pins stagger 12.3, dim 16.9, out 17.2 ---
  const pinsOp = Math.min(lerp(frame, [12.1 * fps, 12.4 * fps], [0, 1]),
    lerp(frame, [17.2 * fps, 17.65 * fps], [1, 0], EASE.power2In));
  const pinsY = -40 * (1 - lerp(frame, [17.2 * fps, 17.65 * fps], [0, 1], EASE.power2In));
  const pinDim = lerp(frame, [16.9 * fps, 17.4 * fps], [1, 0.3]);
  const pinsLabIn = lerp(frame, [13.9 * fps, 14.35 * fps], [0, 1], EASE.expoOut);
  const lateP = spring01((frame - 15.9 * fps) / (0.45 * fps));

  // --- billion DVDs: in 17.6, pulse 22.0, out 22.4 ---
  const bilIn = lerp(frame, [17.6 * fps, 18.15 * fps], [0, 1], EASE.expoOut);
  const bilOp = Math.min(bilIn, lerp(frame, [22.4 * fps, 22.8 * fps], [1, 0], EASE.power2In));
  const discRot = t > 17.6 ? ((t - 17.6) / 9) * 360 : 0;
  const pulseP = prog(t, 22.0, 0.46);
  const dvdPulse = pulseP <= 0 || pulseP >= 1 ? 1 : 1 + 0.07 * Math.sin(pulseP * Math.PI);

  // --- owned line: in 22.7, out 25.1 ---
  const ownedOp = Math.min(lerp(frame, [22.7 * fps, 22.9 * fps], [0, 1]),
    lerp(frame, [25.1 * fps, 25.4 * fps], [1, 0], EASE.power2In));

  // --- destroy freeze: group in 25.5, small 25.6, big slam 28.0, holds ---
  const destOp = lerp(frame, [25.5 * fps, 25.8 * fps], [0, 1]);
  const smallIn = lerp(frame, [25.6 * fps, 26.1 * fps], [0, 1], EASE.expoOut);
  const bigP = prog(t, 28.0, 0.3);
  const bigSlam = bigP * bigP * bigP; // power4.in accelerating slam
  const bigGlow = t > 28.3 ? 0.5 + 0.5 * Math.sin((t - 28.3) * 2.8) : 0;

  const wrapShake = shakeX(t, 28.3, 12);

  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${wrapShake}px)`}}>
      {/* subscribers */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 240, textAlign: 'center', opacity: subOp,
        transform: `translateY(${40 * (1 - subIn)}px) scale(${1 - 0.08 * (1 - subOut)})`}}>
        <div style={{...LAB, fontSize: 36}}>SUBSCRIBERS · 2003</div>
        <div style={{...NUM, fontSize: 210, color: C.red, transform: `scale(${subBreathe})`, textShadow: '0 0 54px rgba(229,9,20,.35)'}}>
          <Counter bare to={1000000} from={0} startSec={2.2} durSec={5.4} format={(v) => fmtInt(v)} />
        </div>
      </div>
      {ringP > 0 ? (
        <div style={{position: 'absolute', left: '50%', top: 384, width: 700, height: 700, margin: '-350px 0 0 -350px',
          border: `5px solid ${C.red}`, borderRadius: '50%', opacity: ringOp * subOut, transform: `scale(${ringScale})`}} />
      ) : null}

      {/* profit flip */}
      <div style={{position: 'absolute', left: 560, top: 620, width: 800, opacity: profOp,
        transform: `translateY(${50 * (1 - profIn)}px)`}}>
        <div style={{background: C.card, borderRadius: 20, padding: '30px 44px', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,.45)'}}>
          <div style={LAB}>REVENUE $272M · 2003</div>
          <div style={{...NUM, fontSize: 120, color: profPos ? C.green : C.loss, marginTop: 8}}>{profText}</div>
          <div style={{...LAB, marginTop: 8, color: profPos ? C.green : C.muted}}>
            {profPos ? 'FIRST PROFIT' : 'STILL IN THE RED'}
          </div>
        </div>
      </div>

      {/* store pins vs the envelopes' reach */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 200, textAlign: 'center', opacity: pinsOp, transform: `translateY(${pinsY}px)`}}>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 16, width: 1050, margin: '0 auto', justifyContent: 'center'}}>
          {Array.from({length: 24}, (_, i) => {
            const p = spring01((frame - (12.3 + i * 0.07) * fps) / (0.4 * fps));
            const shimmer = 1 + 0.03 * Math.sin(t * 2.2 + i * 0.9);
            return (
              <div key={i} style={{width: 58, height: 58, borderRadius: 12, boxSizing: 'border-box',
                background: 'linear-gradient(180deg,#FFC46B 0 15px,#22314F 15px 100%)',
                border: '2px solid #31456E', opacity: p <= 0 ? 0 : pinDim,
                transform: `scale(${(0.4 + 0.6 * p) * shimmer})`,
                boxShadow: '0 0 18px rgba(255,196,107,.35)'}} />
            );
          })}
        </div>
        <div style={{marginTop: 44, fontFamily: INTER, fontSize: 44, fontWeight: 900, letterSpacing: '0.18em',
          color: C.amber, opacity: pinsLabIn, transform: `translateY(${24 * (1 - pinsLabIn)}px)`}}>
          BLOCKBUSTER · 9,000 STORES
        </div>
        {lateP > 0 ? (
          <div style={{display: 'inline-block', marginTop: 36, padding: '16px 34px', borderRadius: 16, background: C.card,
            fontFamily: INTER, fontSize: 40, fontWeight: 900, color: C.ink, boxShadow: '0 18px 44px rgba(0,0,0,.4)',
            opacity: lateP, transform: `translateY(${26 * (1 - lateP)}px) scale(${0.7 + 0.3 * lateP})`}}>
            BLOCKBUSTER ONLINE ARRIVES… <span style={{color: C.loss}}>YEARS TOO LATE</span>
          </div>
        ) : null}
      </div>

      {/* one billion DVDs */}
      <div style={{position: 'absolute', left: 330, top: 330, display: 'flex', alignItems: 'center', gap: 70,
        opacity: bilOp, transform: `translateX(${-70 * (1 - bilIn)}px)`}}>
        <svg width={300} height={300} viewBox="0 0 430 430" style={{transform: `rotate(${discRot}deg)`}}>
          <circle cx="215" cy="215" r="205" fill="#9FB2CC" />
          <circle cx="215" cy="215" r="58" fill={C.bg} />
          <path d="M215,20 A195,195 0 0 1 380,120" fill="none" stroke={C.amber} strokeWidth="12" opacity=".6" strokeLinecap="round" />
        </svg>
        <div>
          <div style={{...NUM, fontSize: 150, color: C.ink, transform: `scale(${dvdPulse})`, transformOrigin: 'left center'}}>
            <Counter bare to={1000000000} from={0} startSec={17.9} durSec={4.0} format={(v) => fmtInt(v)} />
          </div>
          <div style={{...LAB, fontSize: 36, marginTop: 10}}>DVDs SHIPPED · FEB 2007</div>
        </div>
      </div>

      {/* IT OWNED THE MOVIE BUSINESS OF AMERICA. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 440, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 76, letterSpacing: 2, color: C.ink, opacity: ownedOp,
        transform: `translateY(${-34 * (1 - lerp(frame, [25.1 * fps, 25.4 * fps], [0, 1], EASE.power2In))}px)`}}>
        {t >= 22.7 ? line(frame, fps, 22.7, 0.07, 0.45, [['IT'], ['OWNED'], ['THE'], ['MOVIE', C.amber], ['BUSINESS', C.amber], ['OF'], ['AMERICA.']]) : null}
      </div>

      {/* DESTROY IT HIMSELF? — slam + freeze to the chapter end */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 380, textAlign: 'center', opacity: destOp}}>
        <div style={{fontFamily: INTER, fontSize: 48, fontWeight: 800, letterSpacing: '0.14em', color: C.muted,
          opacity: smallIn, transform: `translateY(${26 * (1 - smallIn)}px)`}}>
          AND THEN, REED HASTINGS DECIDED TO…
        </div>
        {bigP > 0 ? (
          <div style={{fontFamily: BEBAS, fontSize: 130, letterSpacing: 2, color: C.ink, marginTop: 30,
            opacity: bigP, transform: `scale(${1.65 - 0.65 * bigSlam})`,
            filter: `blur(${14 * (1 - bigSlam)}px)`,
            textShadow: `0 0 ${40 + 30 * bigGlow}px rgba(229,9,20,${0.3 + 0.25 * bigGlow})`}}>
            DESTROY IT <span style={{color: C.red}}>HIMSELF?</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
