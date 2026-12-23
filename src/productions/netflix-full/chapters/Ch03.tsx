import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeInOutQuad, easeOutBack, easeOutCubic, fmtInt, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {C, BEBAS, INTER} from '../theme';

// CH 3 — DVDs IN RED ENVELOPES (local 0–32.68). Port of the givemotion partA
// #ch3 timeline, beat-for-beat at the film's local times. The shell owns the
// chapter card, captions and timeline; this renders only the scenes: the DVD
// and its traits, the April 1998 opening (30 employees / 925 titles), the
// calendar flip to September 1999, the price-tag strikethrough morph, the
// NO DUE DATES / NO LATE FEES / EVER slams, and the envelope route with the
// fulfilment stage chips.
// NOTE on the calendar: the reference HTML stacks its pages with SEPTEMBER
// 1999 painted on top, which would hide every flip; the pages are stacked
// here in the intended reading order (APRIL 1998 on top … final page at the
// back) so each flip actually reveals the next month, as the timeline's
// flip order (P1 → P2 → P3 → final pulse) dictates.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

const DiscSvg: React.FC<{size: number}> = ({size}) => (
  <svg viewBox="0 0 430 430" width={size} height={size}>
    <defs>
      <radialGradient id="dvdg3" cx="38%" cy="34%">
        <stop offset="0%" stopColor="#E8EDF7" /><stop offset="55%" stopColor="#9FB2CC" /><stop offset="100%" stopColor="#5E718F" />
      </radialGradient>
    </defs>
    <circle cx={215} cy={215} r={205} fill="url(#dvdg3)" />
    <circle cx={215} cy={215} r={205} fill="none" stroke="#D7E0F0" strokeWidth={3} opacity={0.6} />
    <circle cx={215} cy={215} r={58} fill="#0B0F19" />
    <circle cx={215} cy={215} r={58} fill="none" stroke="#D7E0F0" strokeWidth={3} opacity={0.5} />
    <path d="M215,20 A195,195 0 0 1 380,120" fill="none" stroke="#FFC46B" strokeWidth={10} opacity={0.55} strokeLinecap="round" />
  </svg>
);

const SmallEnv: React.FC = () => (
  <svg viewBox="0 0 120 84" width={120} height={84}>
    <rect x={4} y={6} width={112} height={72} rx={8} fill={C.red} />
    <path d="M4,14 L60,52 L116,14" fill="none" stroke={C.ink} strokeWidth={5} />
  </svg>
);

// one calendar page: flips away (rotateX → -88 + fade) at its flip second
const CalPage: React.FC<{label: string; flipAt: number | null; z: number; children?: React.ReactNode}> =
  ({label, flipAt, z, children}) => {
    const {t} = useT();
    const fp = flipAt === null ? 0 : prog(t, flipAt, 0.45);
    const rotX = -88 * fp * fp; // power2.in
    return (
      <div style={{position: 'absolute', inset: 0, background: C.card, border: `3px solid ${C.line}`,
        borderRadius: 20, display: 'grid', placeItems: 'center', fontFamily: BEBAS, fontSize: 64,
        letterSpacing: 3, color: C.ink, boxShadow: '0 24px 60px rgba(0,0,0,.45)', zIndex: z,
        transformOrigin: 'top center', transform: `perspective(900px) rotateX(${rotX}deg)`,
        opacity: 1 - fp}}>
        {children ?? <span>{label}</span>}
      </div>
    );
  };

export const Ch03: React.FC = () => {
  const {frame, fps, t} = useT();

  // --- whole-wrap slow zoom (reference keyframes 1→1.035 over 16s, back over 16.6s)
  //     plus the three slam shakes at 25.84 / 26.94 / 28.03 ---
  const zoom = t < 16
    ? 1 + 0.035 * (0.5 - 0.5 * Math.cos(prog(t, 0, 16) * Math.PI))
    : 1 + 0.035 * (0.5 + 0.5 * Math.cos(prog(t, 16, 16.6) * Math.PI));
  let shakeX = 0;
  for (const [s, amp] of [[25.84, 6], [26.94, 6], [28.03, 12]] as Array<[number, number]>) {
    if (t >= s && t <= s + 0.45) shakeX += Math.sin((t - s) * 42) * amp * (1 - (t - s) / 0.45);
  }

  // --- DVD: in 1.5 (.85, scale .55 rot -40), spins from 2.4, shrinks 8.5, out 15.6 ---
  const dvdIn = lerp(frame, [1.5 * fps, 2.35 * fps], [0, 1], EASE.expoOut);
  const spin = t >= 2.4 ? ((t - 2.4) / 26) * 360 : 0;
  const dvdShrink = lerp(frame, [8.5 * fps, 9.5 * fps], [0, 1], EASE.cubicInOut);
  const dvdOp = Math.min(dvdIn, 1 - prog(t, 15.6, 0.5));
  const dvdScale = (0.55 + 0.45 * dvdIn) * (1 - 0.6 * dvdShrink);
  const dvdRot = -40 * (1 - dvdIn);

  // --- traits: pop at 3.7 / 5.3 / 6.9 (back.out), out together 8.5 ---
  const trait = (at: number) => {
    const p = prog(t, at, 0.3);
    const op = (p <= 0 ? 0 : 1) * (1 - prog(t, 8.5, 0.4));
    const sc = 1.7 - 0.7 * easeOutBack(p, 2.2);
    const y = -26 * prog(t, 8.5, 0.4);
    return {op, sc, y};
  };
  const tagStyle: React.CSSProperties = {position: 'absolute', padding: '16px 34px', borderRadius: 16,
    background: C.card, fontFamily: INTER, fontSize: 44, fontWeight: 900, color: C.ink,
    boxShadow: '0 18px 44px rgba(0,0,0,.4)', whiteSpace: 'nowrap'};

  // --- opening group: in 8.9, date chars 9.0, site 10.4, out 15.6 ---
  const openOp = Math.min(prog(t, 8.9, 0.3), 1 - prog(t, 15.6, 0.5));
  const openY = -60 * prog(t, 15.6, 0.5);
  const siteOp = lerp(frame, [10.4 * fps, 10.9 * fps], [0, 1], EASE.expoOut);
  const dateChars = 'APRIL 14 · 1998'.split('');

  // --- calendar: in 16.0, flips 16.9 / 17.6 / 18.3, final pulse 18.85, out 20.6 ---
  const calIn = prog(t, 16.0, 0.5);
  const calScale = (0.8 + 0.2 * easeOutBack(calIn, 1.6)) * (1 - 0.15 * prog(t, 20.6, 0.5));
  const calOp = Math.min(calIn <= 0 ? 0 : 1, 1 - prog(t, 20.6, 0.5));
  const finalPulseP = prog(t, 18.85, 0.48);
  const finalPulse = finalPulseP <= 0 ? 1 : finalPulseP < 0.375 ? 1 + 0.05 * (finalPulseP / 0.375) : 1 + 0.05 * (1 - (finalPulseP - 0.375) / 0.625);

  // --- price morph: group in 20.9, old 21.0, strike 21.5, dim 22.1, new 22.2, out 25.3 ---
  const priceOp = Math.min(prog(t, 20.9, 0.3), 1 - prog(t, 25.3, 0.45));
  const priceY = -50 * prog(t, 25.3, 0.45);
  const oldOp = lerp(frame, [21 * fps, 21.45 * fps], [0, 1], EASE.expoOut) * (1 - 0.55 * prog(t, 22.1, 0.4));
  const oldY = lerp(frame, [21 * fps, 21.45 * fps], [30, 0], EASE.expoOut);
  const strikeP = lerp(frame, [21.5 * fps, 22 * fps], [0, 1], EASE.cubicInOut);
  const newP = prog(t, 22.2, 0.4);
  const newScale = 1.5 - 0.5 * easeOutBack(newP, 1.8);

  // --- word helper (Ch01 idiom; spaces as sibling text nodes) ---
  const word = (base: number, stagger: number, y0: number, i: number, text: string, color?: string) => {
    const p = lerp(frame, [(base + i * stagger) * fps, (base + i * stagger + 0.45) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${y0 * (1 - p)}px)`,
        color, filter: `blur(${8 * (1 - p)}px)`}}>{text}</span>
    );
  };
  const payWords: Array<[string, string?]> = [['PAY'], ['ONCE'], ['A'], ['MONTH.', C.amber], ['KEEP'], ['THEM'], ['FOREVER.', C.amber]];
  const payOp = 1 - prog(t, 25.3, 0.3);
  const fearWords: Array<[string, string?]> = [['THE'], ['MOST'], ['FEARED', C.red], ['OBJECT'], ['IN'], ['THE'], ['VIDEO'], ['BUSINESS']];

  // --- slams: NO DUE 25.6, NO LATE 26.7 (power4.in from scale 2.2), EVER 27.75 ---
  const slam = (at: number, from: number) => {
    const p = prog(t, at, 0.24);
    return {op: p <= 0 ? 0 : 1, sc: from - (from - 1) * Math.pow(p, 4)};
  };
  const noDue = slam(25.6, 2.2);
  const noFee = slam(26.7, 2.2);
  const noOp = 1 - prog(t, 28.3, 0.35);
  const everP = prog(t, 27.75, 0.28);
  const everOp = (everP <= 0 ? 0 : 1) * (1 - prog(t, 28.55, 0.4));
  const everScale = (2.4 - 1.4 * Math.pow(everP, 4)) * (1 - 0.18 * prog(t, 28.55, 0.4));
  const everGlow = t > 28.03 && t < 28.55 ? 0.85 + 0.15 * Math.sin(t * 9) : 1;

  // --- route + flying envelopes: route draws 28.3 (scaleX), envs pop + fly ---
  const routeP = lerp(frame, [28.3 * fps, 29.3 * fps], [0, 1], EASE.power2InOut);
  const envFly = (popAt: number, flyAt: number | null, dx: number, dy: number, i: number) => {
    const p = prog(t, popAt, 0.35);
    const op = p <= 0 ? 0 : 1;
    const sc = 0.4 + 0.6 * easeOutBack(p, 2);
    const fp = flyAt === null ? 0 : prog(t, flyAt, 1.6);
    const fe = 0.5 - 0.5 * Math.cos(fp * Math.PI);
    const bob = flyAt === null && p >= 1 ? Math.sin(t * 2.4 + i * 1.7) * 6 : 0;
    return {op, transform: `translate(${dx * fe}px, ${dy * fe + bob}px) scale(${sc})`};
  };
  const e1 = envFly(28.7, 29.0, 250, -34, 0);
  const e2 = envFly(29.5, 29.8, 240, -26, 1);
  const e3 = envFly(30.2, null, 0, 0, 2);

  // --- fulfilment stages + hero envelope/disc: 28.35–32.15 ---
  const stOp = Math.min(lerp(frame, [28.35 * fps, 28.8 * fps], [0, 1], EASE.expoOut), 1 - prog(t, 32.15, 0.4));
  const stY = lerp(frame, [28.35 * fps, 28.8 * fps], [-18, 0], EASE.expoOut);
  const tokP = prog(t, 28.6, 3.2);
  const tokOp = Math.min(prog(t, 28.55, 0.25), 1 - prog(t, 31.85, 0.25));
  const chipLit = (at: number): React.CSSProperties => t >= at
    ? {border: `3px solid ${C.amber}`, color: C.ink, boxShadow: '0 0 34px rgba(255,196,107,.35)'}
    : {border: `3px solid ${C.line}`, color: C.muted};
  const heroOp = prog(t, 28.45, 0.25);
  const heroBody = lerp(frame, [28.5 * fps, 29.35 * fps], [0, 1], EASE.power2InOut);
  const heroFlap = lerp(frame, [29 * fps, 29.65 * fps], [0, 1], EASE.power2InOut);
  const heroFill = prog(t, 30.1, 0.45);
  const heroFly = prog(t, 30.7, 0.95);
  const heroFlyE = heroFly * heroFly; // power2.in
  const discIn = lerp(frame, [28.6 * fps, 29 * fps], [0, 1], EASE.expoOut);
  const discMove = lerp(frame, [29.35 * fps, 30.2 * fps], [0, 1], EASE.power2InOut);
  const discOp = Math.min(discIn, 1 - prog(t, 30.0, 0.3));

  const numBlock = (counter: React.ReactNode, label: string, breatheDelay: number) => (
    <div style={{transform: `scale(${t > breatheDelay ? 1 + 0.01 * Math.sin((t - breatheDelay) * 2.1) : 1})`}}>
      <div style={{fontFamily: BEBAS, fontSize: 120, lineHeight: 1}}>{counter}</div>
      <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', textIndent: '0.3em', color: C.muted, marginTop: 10}}>{label}</div>
    </div>
  );

  return (
    <div style={{position: 'absolute', inset: 0, color: C.ink, transform: `translateX(${shakeX}px) scale(${zoom})`}}>
      {/* DVD + traits */}
      <div style={{position: 'absolute', left: 745, top: 235, width: 430, textAlign: 'center',
        opacity: dvdOp, transform: `translate(${-710 * dvdShrink}px, ${-250 * dvdShrink}px) rotate(${dvdRot}deg) scale(${dvdScale})`}}>
        <div style={{transform: `rotate(${spin}deg)`}}><DiscSvg size={430} /></div>
        <div style={{marginTop: 18, fontFamily: INTER, fontSize: 40, fontWeight: 900, letterSpacing: '0.3em', textIndent: '0.3em', color: C.ink}}>THE DVD</div>
      </div>
      <div style={{...tagStyle, left: 270, top: 330, opacity: trait(3.7).op, transform: `translateY(${trait(3.7).y}px) scale(${trait(3.7).sc})`}}>LIGHT</div>
      <div style={{...tagStyle, left: 700, top: 560, opacity: trait(5.3).op, transform: `translateY(${trait(5.3).y}px) scale(${trait(5.3).sc})`}}>CHEAP TO MAIL</div>
      <div style={{...tagStyle, left: 1230, top: 330, opacity: trait(6.9).op, transform: `translateY(${trait(6.9).y}px) scale(${trait(6.9).sc})`}}>CANNOT BE REWOUND</div>

      {/* opening: April 14 1998 */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 0, textAlign: 'center', opacity: openOp, transform: `translateY(${openY}px)`}}>
        <div style={{marginTop: 150, fontFamily: BEBAS, fontSize: 104, lineHeight: 1, color: C.ink}}>
          {dateChars.map((ch, i) => {
            const p = lerp(frame, [(9.0 + i * 0.035) * fps, (9.0 + i * 0.035 + 0.5) * fps], [0, 1], EASE.expoOut);
            return (
              <span key={i} style={{display: 'inline-block', opacity: p, whiteSpace: 'pre',
                transform: `translateY(${100 * (1 - p)}px)`, filter: `blur(${10 * (1 - p)}px)`}}>{ch}</span>
            );
          })}
        </div>
        <div style={{marginTop: 26, fontFamily: INTER, fontSize: 44, fontWeight: 900, letterSpacing: '0.26em',
          textIndent: '0.26em', color: C.red, opacity: siteOp,
          transform: `translateY(${24 * (1 - siteOp)}px)`}}>NETFLIX.COM IS OPEN</div>
        <div style={{marginTop: 84, display: 'flex', justifyContent: 'center', gap: 190}}>
          {numBlock(<Counter bare to={30} from={0} startSec={10.6} durSec={1.6} format={(v) => fmtInt(v)} />, 'EMPLOYEES', 12.2)}
          <span style={{color: C.amber}}>
            {numBlock(<Counter bare to={925} from={0} startSec={11.2} durSec={3.4} format={(v) => fmtInt(v)} />, 'TITLES', 14.6)}
          </span>
        </div>
      </div>

      {/* calendar flip to September 1999 */}
      <div style={{position: 'absolute', left: 660, top: 300, width: 600, height: 420, opacity: calOp, transform: `scale(${calScale})`}}>
        <div style={{position: 'absolute', inset: 0, background: '#182540', border: `3px solid ${C.red}`,
          borderRadius: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 24px 60px rgba(0,0,0,.45)', zIndex: 1, transform: `scale(${finalPulse})`}}>
          <span style={{fontFamily: BEBAS, fontSize: 84, color: C.ink}}>SEPTEMBER</span>
          <span style={{fontFamily: BEBAS, fontSize: 120, color: C.red, lineHeight: 1}}>1999</span>
        </div>
        <CalPage label="MAY 1999" flipAt={18.3} z={2} />
        <CalPage label="JUNE 1998" flipAt={17.6} z={3} />
        <CalPage label="APRIL 1998" flipAt={16.9} z={4} />
      </div>

      {/* price-tag strikethrough morph */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center', opacity: priceOp, transform: `translateY(${priceY}px)`}}>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: BEBAS, fontSize: 84, color: C.muted,
          opacity: oldOp, transform: `translateY(${oldY}px)`}}>
          LATE FEE · $40
          <div style={{position: 'absolute', left: -14, top: '52%', width: 'calc(100% + 28px)', height: 9,
            background: C.loss, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${strikeP})`}} />
        </div>
        <div style={{marginTop: 56, fontFamily: BEBAS, fontSize: 96, color: C.ink,
          opacity: newP <= 0 ? 0 : 1, transform: `scale(${newScale})`, filter: `blur(${10 * (1 - easeOutCubic(newP))}px)`}}>
          ONE FLAT PRICE <span style={{color: C.amber}}>/ MONTH</span>
        </div>
      </div>

      {/* pay line */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 716, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 74, letterSpacing: 2, color: C.ink, whiteSpace: 'nowrap', opacity: payOp,
        transform: `translateY(${-34 * prog(t, 25.3, 0.3)}px)`}}>
        {payWords.map(([w, c], i) => (
          <React.Fragment key={i}>{word(23.0, 0.1, 54, i, w, c)}{i < payWords.length - 1 ? ' ' : ''}</React.Fragment>
        ))}
      </div>

      {/* slams */}
      <div style={{...tagStyle, left: 330, top: 520, fontSize: 56, border: `3px solid ${C.red}`,
        opacity: noDue.op * noOp, transform: `scale(${noDue.sc})`}}>NO DUE DATES</div>
      <div style={{...tagStyle, left: 1060, top: 520, fontSize: 56, border: `3px solid ${C.red}`,
        opacity: noFee.op * noOp, transform: `scale(${noFee.sc})`}}>NO LATE FEES</div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 380, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 210, color: C.red, opacity: everOp, transform: `scale(${everScale})`,
        filter: `blur(${14 * (1 - Math.pow(everP, 4))}px)`,
        textShadow: `0 0 ${70 * everGlow}px rgba(229,9,20,.5)`}}>EVER.</div>

      {/* envelope route */}
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="none"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: routeP,
          transformOrigin: 'left center', transform: `scaleX(${routeP})`}}>
        <path d="M-40,830 C400,700 700,920 1080,790 S1700,700 1980,810" fill="none" stroke={C.ink}
          strokeWidth={5} strokeDasharray="2 18" strokeLinecap="round" opacity={0.65} />
      </svg>
      <div style={{position: 'absolute', left: 130, top: 760, width: 120, opacity: e1.op, transform: e1.transform, filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.5))'}}><SmallEnv /></div>
      <div style={{position: 'absolute', left: 900, top: 800, width: 120, opacity: e2.op, transform: e2.transform, filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.5))'}}><SmallEnv /></div>
      <div style={{position: 'absolute', left: 1640, top: 730, width: 120, opacity: e3.op, transform: e3.transform, filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.5))'}}><SmallEnv /></div>

      {/* fear line */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 600, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 56, letterSpacing: 2, color: C.ink}}>
        {fearWords.map(([w, c], i) => (
          <React.Fragment key={i}>{word(30.5, 0.06, 46, i, w, c)}{i < fearWords.length - 1 ? ' ' : ''}</React.Fragment>
        ))}
      </div>

      {/* fulfilment stages */}
      <div style={{position: 'absolute', left: 210, top: 92, width: 1500, height: 88, opacity: stOp, transform: `translateY(${stY}px)`}}>
        <div style={{position: 'absolute', left: 150, top: 40, width: 1200, height: 5, borderRadius: 3, background: 'rgba(245,239,224,.22)'}} />
        {(['1 · DISC', '2 · ENVELOPE', '3 · SORTING', '4 · DELIVERY'] as const).map((label, i) => (
          <div key={label} style={{position: 'absolute', top: 6, left: 14 + i * 390, width: 272, padding: '13px 0 16px',
            textAlign: 'center', borderRadius: 14, background: C.card, fontFamily: INTER, fontSize: 29,
            fontWeight: 900, letterSpacing: '0.14em', ...chipLit([28.6, 29.5, 30.4, 31.3][i])}}>{label}</div>
        ))}
        <div style={{position: 'absolute', left: 120, top: 30, width: 34, height: 34, borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 34%, #E8EDF7, #5E718F)', opacity: tokOp,
          boxShadow: '0 8px 20px rgba(0,0,0,.5)', transform: `translateX(${1130 * easeInOutQuad(tokP)}px)`}} />
      </div>

      {/* hero envelope + disc travelling the stages */}
      <div style={{position: 'absolute', left: 650, top: 176, width: 620, height: 400,
        opacity: heroOp * (1 - heroFlyE),
        transform: `translate(${560 * heroFlyE}px, ${330 * heroFlyE}px) scale(${1 - 0.68 * heroFlyE})`}}>
        <svg width={620} height={400} viewBox="0 0 620 400">
          <path d="M16,84 L310,282 L604,84 L604,368 Q604,386 586,386 L34,386 Q16,386 16,368 Z" fill={C.red} opacity={heroFill} />
          <rect x={16} y={70} width={588} height={316} rx={16} fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - heroBody} />
          <path d="M16,84 L310,282 L604,84" fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - heroFlap} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 240, top: 300, width: 150, height: 150, opacity: discOp,
        transform: `translateX(${-60 * (1 - discIn) + 640 * discMove}px) scale(${1 - 0.5 * discMove})`,
        filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.5))'}}>
        <DiscSvg size={150} />
      </div>
    </div>
  );
};
