import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, fmtInt, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {ChartLine} from '../../../components/ChartLine';
import {C, BEBAS, INTER} from '../theme';

// CH 11 — THE PANDEMIC SURGE (local 0–29.28). Port of the givemotion partD
// #ch11 timeline, beat-for-beat. Door slam lands at 2.08 (the reference shake
// frame); the LOCKDOWN stamp lands at 2.94. The soaring subscriber line is
// the shared chart11 (values 139/167/193/204M, draw 5.6 + 8.5s).

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 2));

const House: React.FC<{left: number; idx: number}> = ({left, idx}) => {
  const {frame, fps, t} = useT();
  const at = 15.2 + idx * 0.14;
  const p = lerp(frame, [at * fps, (at + 0.55) * fps], [0, 1], EASE.expoOut);
  const out = lerp(frame, [582, 594], [1, 0], EASE.power2In);
  if (t < at) return null;
  const winAt = [15.7, 16.2, 16.7, 17.2][idx];
  const win = (j: number) => {
    const wp = prog(t, winAt + j * 0.25, 0.4);
    const glow = wp >= 1 ? 0.85 + 0.15 * Math.sin(frame / 37 + idx * 3 + j) : 1;
    return (
      <div key={j} style={{display: 'inline-block', width: 52, height: 58, margin: '26px 0 0 42px',
        borderRadius: 4, background: wp > 0 ? C.amber : '#3A4A6B', opacity: 0.25 + 0.75 * wp * glow}} />
    );
  };
  return (
    <div style={{position: 'absolute', left, top: 836, width: 300, opacity: p * out,
      transform: `translateY(${30 * (1 - p)}px)`}}>
      <div style={{height: 54, background: '#22355E', clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}} />
      <div style={{height: 116, background: 'linear-gradient(180deg,#1B2947,#101A2E)',
        border: '2px solid #31456E', borderTop: 'none'}}>
        {win(0)}{win(1)}
      </div>
    </div>
  );
};

export const Ch11: React.FC = () => {
  const {frame, fps, t} = useT();

  // door: box fades in 1.6; panel slams in 1.7–2.08 (power4.in); out 4.7
  const doorIn = lerp(frame, [48, 54], [0, 1]);
  const slamP = prog(t, 1.7, 0.38);
  const slamEase = slamP * slamP * slamP * slamP; // power4.in
  const doorOut = lerp(frame, [141, 156], [1, 0], EASE.power2In);
  const doorShake = t >= 2.08 && t <= 2.5 ? Math.sin((t - 2.08) / 0.42 * Math.PI * 5) * 9 * (1 - (t - 2.08) / 0.42) : 0;
  // LOCKDOWN stamp on the door: 2.7, scale 2.1→1 over .24 (lands 2.94)
  const stP = prog(t, 2.7, 0.24);
  const stEase = stP * stP * stP * stP;

  // surge tag slam 10.6–10.86, out 14.3
  const surgeP = spring01((frame - 10.6 * fps) / (0.26 * fps));
  const surgeOut = lerp(frame, [429, 440], [1, 0], EASE.power2In);

  // odometer: in 15.0, count 150M→204M over 15.2–18.9, pulse 19.0, out 19.45
  const odoIn = lerp(frame, [450, 465], [0, 1], EASE.expoOut);
  const odoOut = lerp(frame, [584, 596], [1, 0], EASE.power2In);
  const odoPulse = t >= 19.0 && t <= 19.46 ? 1 + 0.06 * Math.sin(prog(t, 19.0, 0.46) * Math.PI) : 1;

  // tv line 19.7, out 22.5
  const tvOut = Math.min(1, lerp(frame, [675, 684], [1, 0], EASE.power2In));
  const tvWord = (i: number, text: string, color?: string) => {
    const p = lerp(frame, [(19.7 + i * 0.1) * fps, (19.7 + i * 0.1 + 0.45) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${54 * (1 - p)}px)`,
        color, filter: `blur(${8 * (1 - p)}px)`}}>{text}</span>
    );
  };

  // bill card: drops 23.1 (back.out, rotate 5→2), glow builds 24.6–25.4,
  // red crack flickers at its top from 24.6
  const billP = spring01((frame - 23.1 * fps) / (0.5 * fps));
  const billGlow = prog(t, 24.6, 0.8);
  const crackFlicker = t > 24.6 ? (0.35 + 0.65 * Math.abs(Math.sin(t * 27))) * Math.min(1, (29.28 - t) / 1.5 + 0.4) : 0;

  // bill line slam 26.7–27.0
  const blP = prog(t, 26.7, 0.3);
  const blEase = blP * blP * blP * blP;
  const blShake = t >= 26.98 && t <= 27.4 ? Math.sin((t - 26.98) / 0.42 * Math.PI * 4) * 7 * (1 - (t - 26.98) / 0.42) : 0;

  const chartOut = lerp(frame, [423, 435], [1, 0], EASE.power2In);
  // gate: the axis labels must not show before the draw starts (5.6) — they
  // were visible beside the door from t=0 (caught in the t3.0 still check)
  const chartIn = lerp(frame, [165, 177], [0, 1], EASE.sineOut);

  return (
    <>
      {/* soaring subscriber line (chart11: 139→167→193→204M) */}
      <div style={{position: 'absolute', left: 360, top: 250, opacity: chartIn * chartOut}}>
        <ChartLine d="M0,377 L400,244 L800,121 L1200,69" width={1200} height={420}
          drawStartSec={5.6} drawDurSec={8.5} stroke={C.green} strokeWidth={7}
          dotColor={C.amber} dotRadius={13} dotPulse
          fillD="M0,377 L400,244 L800,121 L1200,69 L1200,420 L0,420 Z" fillColor={C.green} fillMaxOpacity={0.16} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: INTER, fontSize: 25,
          fontWeight: 800, color: C.muted, marginTop: 8}}>
          <span>2018 · 139M</span><span>2019 · 167M</span><span>MID 2020 · 193M</span><span>END 2020 · 204M</span>
        </div>
      </div>

      {/* the door slams */}
      <div style={{position: 'absolute', left: 660, top: 130, width: 600, height: 800,
        opacity: doorIn * doorOut, transform: `translate(${doorShake}px, ${-70 * (1 - doorOut)}px)`}}>
        <div style={{position: 'absolute', inset: 0,
          background: 'linear-gradient(120deg,#1A2742,#111A2C)', border: `4px solid ${C.line}`,
          borderRadius: 14, boxShadow: '0 30px 80px rgba(0,0,0,.55)',
          transform: `translateX(${-780 * (1 - slamEase)}px) rotate(${-3 * (1 - slamEase)}deg)`}}>
          <div style={{position: 'absolute', right: 44, top: 400, width: 34, height: 34, borderRadius: '50%',
            background: C.amber, boxShadow: `0 0 ${14 + 6 * Math.sin(t * 2.6)}px rgba(255,196,107,.7)`}} />
          <div style={{position: 'absolute', left: 70, top: 300, padding: '12px 30px 16px',
            border: `6px solid ${C.loss}`, borderRadius: 12, color: C.loss, fontFamily: BEBAS,
            fontSize: 54, letterSpacing: '0.03em', transform: `rotate(-9deg) scale(${2.1 - 1.1 * stEase})`,
            opacity: stP <= 0 ? 0 : 1, background: 'rgba(11,15,25,.4)'}}>
            LOCKDOWN · 2020
          </div>
        </div>
      </div>

      {/* surge tag */}
      {t >= 10.6 && (
        <div style={{position: 'absolute', left: 560, top: 170, padding: '16px 34px', borderRadius: 16,
          background: C.card, border: '2px solid rgba(62,213,152,.55)', fontFamily: INTER,
          fontSize: 52, fontWeight: 900, color: C.green, boxShadow: '0 18px 44px rgba(0,0,0,.4)',
          opacity: surgeOut, transform: `scale(${2.1 - 1.1 * surgeP})`}}>
          +26 MILLION IN 6 MONTHS
        </div>
      )}

      {/* lockdown houses */}
      {[90, 560, 1030, 1500].map((left, i) => <House key={i} left={left} idx={i} />)}

      {/* odometer past 200M */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center',
        opacity: odoIn * odoOut, transform: `translateY(${40 * (1 - odoIn)}px) scale(${odoPulse})`, zIndex: 5}}>
        <div style={{fontFamily: BEBAS, fontSize: 190, lineHeight: 1.02, color: C.ink}}>
          <Counter bare from={150000000} to={204000000} startSec={15.2} durSec={3.7} format={(v) => fmtInt(v)} />
        </div>
        <div style={{fontFamily: INTER, fontSize: 38, fontWeight: 800, letterSpacing: '0.3em', color: C.muted, marginTop: 10}}>
          SUBSCRIBERS · END OF 2020
        </div>
      </div>

      {/* THE WORLD'S TELEVISION. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 440, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 84, letterSpacing: 3, color: C.ink,
        opacity: t >= 19.7 ? tvOut : 0, transform: `translateY(${-34 * (1 - tvOut)}px)`}}>
        {tvWord(0, 'THE')}{' '}{tvWord(1, "WORLD'S")}{' '}{tvWord(2, 'TELEVISION.', C.red)}
      </div>

      {/* the bill drops */}
      {t >= 23.1 && (
        <div style={{position: 'absolute', left: 690, top: 190, width: 540, boxSizing: 'border-box',
          background: C.ink, color: '#1B1B24', borderRadius: 10, padding: '38px 44px 30px',
          transform: `rotate(${5 - 3 * billP}deg) translateY(${-80 * (1 - billP)}px)`,
          opacity: billP <= 0 ? 0 : 1,
          boxShadow: `0 30px 80px rgba(0,0,0,.5), 0 0 ${90 * billGlow}px rgba(255,107,74,${0.5 * billGlow})`}}>
          <svg viewBox="0 0 452 40" style={{position: 'absolute', left: 44, top: 6, width: 452, height: 40, opacity: crackFlicker}}>
            <path d="M0,8 L70,22 L120,6 L185,26 L240,10 L310,28 L365,8 L452,20" fill="none" stroke={C.red} strokeWidth={4} />
            <path d="M185,26 L205,38 M310,28 L322,40" stroke={C.red} strokeWidth={3} />
          </svg>
          <div style={{textAlign: 'center', fontFamily: INTER, fontSize: 38, fontWeight: 900, letterSpacing: '0.2em', color: C.red}}>THE BILL</div>
          <div style={{borderTop: '3px dashed #B9B3A4', margin: '22px 0'}} />
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: INTER, fontSize: 28, fontWeight: 800, margin: '12px 0'}}>
            <span style={{color: '#6B6B78'}}>GROWTH BORROWED</span><span>2020</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: INTER, fontSize: 28, fontWeight: 800, margin: '12px 0'}}>
            <span style={{color: '#6B6B78'}}>STATUS</span><span style={{color: C.loss}}>DUE SOON</span>
          </div>
          <div style={{borderTop: '3px dashed #B9B3A4', margin: '22px 0'}} />
          <div style={{textAlign: 'center', fontFamily: INTER, fontSize: 20, fontWeight: 800, letterSpacing: '0.3em', color: '#6B6B78'}}>PAYMENT COMING</div>
        </div>
      )}

      {/* A BILL IS COMING. */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 800, textAlign: 'center',
        fontFamily: BEBAS, fontSize: 72, letterSpacing: 3, color: C.ink,
        opacity: blP <= 0 ? 0 : 1, transform: `translateX(${blShake}px) scale(${1.55 - 0.55 * blEase})`,
        filter: `blur(${10 * (1 - blEase)}px)`}}>
        A BILL IS <span style={{color: C.loss}}>COMING.</span>
      </div>
    </>
  );
};
