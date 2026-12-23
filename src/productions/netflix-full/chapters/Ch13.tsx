import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, easeOutBack, easeOutCubic, lerp, prog} from '../../../components/lib';
import {Counter} from '../../../components/Counter';
import {ChartLine} from '../../../components/ChartLine';
import {C, BEBAS, INTER} from '../theme';

// CH 13 — THE COMEBACK (local 0–38.80). Port of the givemotion partE #ch13
// timeline, beat-for-beat at the film's local times. The three hero counters
// (5B discs / 302M members / $39B revenue) are three SEPARATE count events at
// their own reference times — V5 merged their feel; V6 keeps them apart.

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const spring01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : easeOutBack(x, 1.8));

// word-by-word kinetic line (Ch01 idiom; space as sibling text node)
const useLine = () => {
  const {frame, fps} = useT();
  const word = (base: number, i: number, text: string, stagger: number, color?: string) => {
    const p = lerp(frame, [(base + i * stagger) * fps, (base + i * stagger + 0.45) * fps], [0, 1], EASE.expoOut);
    return (
      <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${56 * (1 - p)}px)`, color, filter: `blur(${8 * (1 - p)}px)`}}>
        {text}
      </span>
    );
  };
  const line = (base: number, stagger: number, words: Array<[string, string?]>) => (
    <>
      {words.map(([w, c], i) => (
        <React.Fragment key={i}>
          {word(base, i, w, stagger, c)}
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );
  return {line};
};

// sankey geometry copied from the reference SVG (viewBox -256 -38 1816 268)
const SK_BARS: Array<[number, number, number, number, string]> = [
  [30, 6, 26, 82, '#FFC46B'], [30, 96, 26, 59, '#9AA3B5'], [30, 163, 26, 23, '#FF8A5C'], [30, 194, 26, 21, '#7FB2F0'],
  [700, 6, 26, 186, '#F5EFE0'],
  [1030, 6, 26, 89, '#3ED598'], [1030, 95, 26, 97, '#FF6B4A'],
  [1330, 6, 26, 55, '#3ED598'], [1330, 75, 26, 34, '#FF6B4A'],
  [1500, 6, 26, 46, '#3ED598'], [1500, 60, 26, 10, '#FF6B4A'],
];
const SK_FLOWS: Array<[string, string]> = [
  ['M56,6 C 380,6 380,6 700,6 L700,88 C 380,88 380,88 56,88 Z', '#FFC46B'],
  ['M56,96 C 380,96 380,88 700,88 L700,147 C 380,147 380,155 56,155 Z', '#9AA3B5'],
  ['M56,163 C 380,163 380,147 700,147 L700,170 C 380,170 380,186 56,186 Z', '#FF8A5C'],
  ['M56,194 C 380,194 380,170 700,170 L700,191 C 380,191 380,215 56,215 Z', '#7FB2F0'],
  ['M726,6 C 880,6 880,6 1030,6 L1030,95 C 880,95 880,95 726,95 Z', '#3ED598'],
  ['M726,95 C 880,95 880,95 1030,95 L1030,192 C 880,192 880,192 726,192 Z', '#FF6B4A'],
  ['M1056,6 C 1190,6 1190,6 1330,6 L1330,61 C 1190,61 1190,61 1056,61 Z', '#3ED598'],
  ['M1056,61 C 1190,61 1190,75 1330,75 L1330,109 C 1190,109 1190,95 1056,95 Z', '#FF6B4A'],
  ['M1356,6 C 1420,6 1420,6 1500,6 L1500,52 C 1420,52 1420,52 1356,52 Z', '#3ED598'],
  ['M1356,52 C 1420,52 1420,60 1500,60 L1500,70 C 1420,70 1420,61 1356,61 Z', '#FF6B4A'],
];
const SK_LABS: Array<[number, number, string, string, number]> = [
  [-8, 52, 'end', 'N. AMERICA $4.3B', 27], [-8, 131, 'end', 'EMEA $3.1B', 27], [-8, 180, 'end', 'LATAM $1.2B', 27], [-8, 210, 'end', 'APAC $1.1B', 27],
  [713, -10, 'middle', 'REVENUE $9.8B', 26], [1043, -10, 'middle', 'GROSS PROFIT $4.7B', 26], [1043, 220, 'middle', 'COGS $5.1B', 26],
  [1308, -10, 'middle', 'OPERATING $2.9B', 26], [1343, 134, 'middle', 'COSTS $1.8B', 25],
  [1556, -10, 'end', 'NET $2.4B', 26], [1556, 94, 'end', 'TAX + OTHER $0.5B', 22],
];

export const Ch13: React.FC = () => {
  const {frame, fps, t} = useT();
  const {line} = useLine();

  // --- password block: in 1.6, X slam 2.0 (lands 2.24, wrap shake), out 7.7 ---
  const pwIn = prog(t, 1.6, 0.5);
  const pwOut = lerp(frame, [7.7 * fps, 8.1 * fps], [1, 0], EASE.power2In);
  const shake = t >= 2.24 && t <= 2.75 ? Math.sin((t - 2.24) / 0.51 * Math.PI * 4) * 8 * (1 - (t - 2.24) / 0.51) : 0;
  const pwX = prog(t, 2.0, 0.24);
  const paidP = spring01((frame - 3.3 * fps) / (0.45 * fps));
  const adsIn = prog(t, 5.3, 0.55);
  const adsBreathe = t > 5.85 ? 1 + 0.008 * Math.sin((t - 5.85) * 2.2) : 1;

  // --- disaster line 8.0, strike 8.95, out 9.25 ---
  const disOp = Math.min(prog(t, 8.0, 0.35), lerp(frame, [9.25 * fps, 9.6 * fps], [1, 0], EASE.power2In));
  const strike = prog(t, 8.95, 0.45);

  // --- growth roars back: kinetic line 9.45 + growth chart drawing up ---
  const roarOp = Math.min(1, lerp(frame, [10.35 * fps, 10.65 * fps], [1, 0], EASE.power2In));
  const chartOut = lerp(frame, [12.7 * fps, 13.05 * fps], [1, 0], EASE.power2In);

  // --- september 2023 line 10.5, out 13.1 ---
  const septOp = Math.min(1, lerp(frame, [13.1 * fps, 13.4 * fps], [1, 0], EASE.power2In));

  // --- last red envelope: in 10.7, body draw 10.8, flap 11.55, fill 12.35,
  //     postmark stamp 13.4, label 14.2, discs counter box 15.0, all out 19.5 ---
  const envIn = prog(t, 10.7, 0.25);
  const envBody = EASE.sineInOut(prog(t, 10.8, 1.0));
  const envFlap = EASE.sineInOut(prog(t, 11.55, 0.75));
  const envFill = prog(t, 12.35, 0.55);
  const envOut = lerp(frame, [19.5 * fps, 20.05 * fps], [1, 0], EASE.sineInOut);
  const envBreathe = t > 13 ? 1 + 0.015 * Math.sin((t - 13) * 1.8) : 1;
  const pmP = prog(t, 13.4, 0.24);
  const envLabIn = prog(t, 14.2, 0.5);
  const discIn = prog(t, 15.0, 0.5);

  // --- final numbers: in 20.1; members count 20.3–24.2, revenue 24.6–28.2
  //     (separate events); group shrinks/moves 28.5 to make room below ---
  const fnIn = prog(t, 20.1, 0.5);
  const fnMove = lerp(frame, [28.5 * fps, 29.2 * fps], [0, 1], EASE.cubicInOut);
  const fnBreathe = t > 24.2 && t < 28.5 ? 1 + 0.01 * Math.sin((t - 24.2) * 2.0) : 1;
  const finaleOut = lerp(frame, [35.6 * fps, 36.0 * fps], [1, 0], EASE.power2In);
  const floodIn = prog(t, 28.5, 0.7);

  // --- event cards + sankey (stadium floodlights frame the finale) ---
  const evNflP = spring01((frame - 28.7 * fps) / (0.5 * fps));
  const evWweP = spring01((frame - 30.6 * fps) / (0.5 * fps));
  const evGlow = 0.55 + 0.45 * Math.sin(t * 2.4);
  const skIn = prog(t, 28.6, 0.5);

  const biggerOp = 1; // words carry their own opacity via line()

  return (
    <>
      {/* ===== password sharing crackdown ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center',
        opacity: pwIn * pwOut, transform: `translate(${shake}px, ${40 * (1 - easeOutCubic(pwIn)) - 40 * (1 - pwOut)}px)`, zIndex: 4}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 30, background: C.card,
          border: `3px solid ${C.line}`, borderRadius: 16, padding: '30px 44px', position: 'relative'}}>
          <span style={{fontFamily: INTER, fontSize: 36, fontWeight: 800, letterSpacing: '0.26em', color: C.muted}}>PASSWORD</span>
          <span style={{fontFamily: INTER, fontSize: 44, letterSpacing: '0.18em', color: C.ink}}>••••••••</span>
          <span style={{fontFamily: INTER, fontSize: 120, fontWeight: 900, color: C.red, lineHeight: 0.8,
            textShadow: '0 0 40px rgba(229,9,20,0.6)', opacity: pwX <= 0 ? 0 : 1,
            transform: `scale(${2.3 - 1.3 * easeOutCubic(pwX)})`}}>✕</span>
        </div>
        <div>
          <div style={{display: 'inline-block', marginTop: 44, padding: '16px 34px', borderRadius: 16, background: C.card,
            fontFamily: INTER, fontSize: 44, fontWeight: 900, color: C.red, boxShadow: '0 18px 44px rgba(0,0,0,0.4)',
            opacity: paidP, transform: `translateY(${22 * (1 - paidP)}px) scale(${0.7 + 0.3 * paidP})`}}>
            PAID SHARING
          </div>
        </div>
      </div>
      {/* ads plan card slides in from the right at 5.3 */}
      <div style={{position: 'absolute', left: 460, top: 560, width: 1000, textAlign: 'center', borderRadius: 22,
        background: C.card, padding: '40px 50px', boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        border: '2px solid rgba(255,196,107,0.5)', boxSizing: 'border-box',
        opacity: adsIn * pwOut, transform: `translateX(${90 * (1 - easeOutCubic(adsIn))}px) scale(${adsBreathe})`, zIndex: 3}}>
        <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.amber}}>NEW · CHEAPER PLAN</div>
        <div style={{fontFamily: BEBAS, fontSize: 72, marginTop: 10, color: C.ink}}>NETFLIX <span style={{color: C.amber}}>WITH ADS</span></div>
      </div>

      {/* ===== disaster predicted — struck through ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 84, fontWeight: 900, color: C.muted, opacity: disOp,
        transform: `translateY(${-30 * (1 - disOp) * (t > 9.25 ? 1 : 0)}px)`}}>
        EVERYONE PREDICTED DISASTER.
        <div style={{position: 'absolute', left: '50%', top: '54%', width: 1240, height: 10, marginLeft: -620,
          background: C.loss, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${EASE.sineInOut(strike)})`}} />
      </div>

      {/* ===== growth roared back: line + growth chart drawing up ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 92, letterSpacing: 2, color: C.ink, opacity: roarOp,
        transform: `translateY(${-34 * (1 - roarOp) * (t > 10.35 ? 1 : 0)}px)`}}>
        {t >= 9.45 ? line(9.45, 0.1, [['GROWTH'], ['ROARED', C.green], ['BACK.', C.green]]) : null}
      </div>
      <div style={{position: 'absolute', left: 510, top: 580, opacity: chartOut}}>
        <ChartLine d="M0,235 L130,205 L260,222 L390,168 L520,150 L650,96 L780,58 L900,22"
          fillD="M0,235 L130,205 L260,222 L390,168 L520,150 L650,96 L780,58 L900,22 L900,260 L0,260 Z"
          fillColor={C.green} fillMaxOpacity={0.16}
          width={900} height={260} drawStartSec={9.55} drawDurSec={1.5}
          stroke={C.green} strokeWidth={7} dotColor={C.amber} dotRadius={13} dotPulse />
      </div>

      {/* ===== september 2023 ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 104, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 62, letterSpacing: 3, color: C.ink, opacity: septOp}}>
        {t >= 10.5 ? line(10.5, 0.09, [['SEPTEMBER'], ['·', C.amber], ['2023', C.amber]]) : null}
      </div>

      {/* ===== the last red envelope ===== */}
      <div style={{position: 'absolute', left: 650, top: 190, width: 620, height: 400,
        opacity: envIn * envOut, transform: `scale(${envBreathe})`, zIndex: 4}}>
        <svg width={620} height={400} viewBox="0 0 620 400">
          <path d="M16,84 L310,282 L604,84 L604,368 Q604,386 586,386 L34,386 Q16,386 16,368 Z" fill={C.red} opacity={envFill} />
          <rect x={16} y={70} width={588} height={316} rx={16} fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - envBody} />
          <path d="M16,84 L310,282 L604,84" fill="none" stroke={C.ink} strokeWidth={7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - envFlap} />
        </svg>
        {/* postmark stamp — slams at 13.4 */}
        <div style={{position: 'absolute', right: -30, top: 24, padding: '8px 22px 11px', border: `5px solid ${C.amber}`,
          borderRadius: 10, color: C.amber, fontFamily: INTER, fontSize: 36, fontWeight: 900,
          background: 'rgba(11,15,25,0.35)', opacity: pmP <= 0 ? 0 : 1,
          transform: `rotate(9deg) scale(${2.1 - 1.1 * easeOutCubic(pmP)})`}}>
          SEPT 29 · 2023
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: 612, textAlign: 'center', fontFamily: INTER,
        fontSize: 54, fontWeight: 900, letterSpacing: '0.14em', color: C.ink,
        opacity: envLabIn * envOut, transform: `translateY(${24 * (1 - easeOutCubic(envLabIn))}px)`}}>
        THE LAST RED ENVELOPE
      </div>
      {/* discs counter — count event 1 of 3: 15.2–18.6, 0 → 5.0 BILLION DISCS */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 678, textAlign: 'center', opacity: discIn * envOut,
        transform: `translateY(${30 * (1 - easeOutCubic(discIn))}px)`}}>
        <div style={{fontFamily: BEBAS, fontSize: 88, color: C.amber, lineHeight: 1.02}}>
          <Counter bare to={5} from={0} startSec={15.2} durSec={3.4} format={(v) => v.toFixed(1)} />
        </div>
        <div style={{fontFamily: INTER, fontSize: 36, fontWeight: 800, letterSpacing: '0.3em', color: C.muted, marginTop: 8}}>
          BILLION DISCS · 25 YEARS
        </div>
      </div>

      {/* ===== stadium floodlights (finale frame, in 28.5) ===== */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{position: 'absolute', left: 0, top: 0, opacity: floodIn * finaleOut, pointerEvents: 'none'}}>
        <polygon points="60,294 168,294 260,700 -30,700" fill="#FFC46B" opacity={0.07 + 0.02 * evGlow} />
        <rect x={106} y={300} width={8} height={360} fill="#22355E" />
        <rect x={60} y={268} width={108} height={26} rx={6} fill="#22355E" stroke="#31456E" strokeWidth={2} />
        {[78, 100, 122, 144].map((cx) => <circle key={cx} cx={cx} cy={281} r={6} fill="#FFC46B" opacity={0.6 + 0.4 * evGlow} />)}
        <polygon points="1752,294 1860,294 1950,700 1660,700" fill="#FFC46B" opacity={0.07 + 0.02 * evGlow} />
        <rect x={1806} y={300} width={8} height={360} fill="#22355E" />
        <rect x={1752} y={268} width={108} height={26} rx={6} fill="#22355E" stroke="#31456E" strokeWidth={2} />
        {[1770, 1792, 1814, 1836].map((cx) => <circle key={cx} cx={cx} cy={281} r={6} fill="#FFC46B" opacity={0.6 + 0.4 * evGlow} />)}
      </svg>

      {/* ===== final numbers — count events 2 and 3, kept separate ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 210, display: 'flex', justifyContent: 'center', gap: 210,
        opacity: fnIn * finaleOut, transform: `translateY(${40 * (1 - easeOutCubic(fnIn)) - 105 * fnMove}px) scale(${(0.84 + 0.16 * (1 - fnMove)) * fnBreathe})`, zIndex: 4}}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontFamily: BEBAS, fontSize: 140, color: C.red, lineHeight: 1.02}}>
            <Counter bare to={302} from={0} startSec={20.3} durSec={3.9} format={(v) => String(Math.round(v))} />
          </div>
          <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>MILLION MEMBERS</div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontFamily: BEBAS, fontSize: 140, color: C.green, lineHeight: 1.02}}>
            <Counter bare to={39} from={0} startSec={24.6} durSec={3.6} format={(v) => '$' + Math.round(v) + 'B'} />
          </div>
          <div style={{fontFamily: INTER, fontSize: 30, fontWeight: 800, letterSpacing: '0.3em', color: C.muted}}>REVENUE · 2024</div>
        </div>
      </div>

      {/* ===== live-event cards — each lands on its own cue ===== */}
      <div style={{position: 'absolute', left: 330, top: 296, width: 580, padding: '28px 0 32px', textAlign: 'center',
        background: C.card, border: `3px solid ${C.amber}`, borderRadius: 18, fontFamily: INTER, fontSize: 46,
        fontWeight: 900, letterSpacing: '0.05em', color: C.ink, boxShadow: `0 24px 60px rgba(0,0,0,0.45), 0 0 ${26 * evGlow}px rgba(255,196,107,0.25)`,
        opacity: evNflP * finaleOut, transform: `translateY(${56 * (1 - evNflP)}px) scale(${0.7 + 0.3 * evNflP})`, zIndex: 5}}>
        NFL · CHRISTMAS DAY
      </div>
      <div style={{position: 'absolute', left: 1010, top: 296, width: 580, padding: '28px 0 32px', textAlign: 'center',
        background: C.card, border: `3px solid ${C.amber}`, borderRadius: 18, fontFamily: INTER, fontSize: 46,
        fontWeight: 900, letterSpacing: '0.05em', color: C.ink, boxShadow: `0 24px 60px rgba(0,0,0,0.45), 0 0 ${26 * evGlow}px rgba(255,196,107,0.25)`,
        opacity: evWweP * finaleOut, transform: `translateY(${56 * (1 - evWweP)}px) scale(${0.7 + 0.3 * evWweP})`, zIndex: 5}}>
        WWE RAW · $5 BILLION
      </div>

      {/* ===== Q3 2024 sankey ===== */}
      <div style={{position: 'absolute', left: 180, top: 486, width: 1560, opacity: skIn * finaleOut,
        transform: `translateY(${36 * (1 - easeOutCubic(skIn))}px)`, zIndex: 3}}>
        <div style={{fontFamily: INTER, fontSize: 33, fontWeight: 900, letterSpacing: '0.22em', color: C.muted, marginBottom: 6}}>
          Q3 2024 · <span style={{color: C.ink}}>WHERE THE MONEY FLOWED</span>
        </div>
        <svg viewBox="-256 -38 1816 268" width={1560} height={268}>
          {SK_BARS.map(([x, y, w, h, fill], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill={fill} opacity={prog(t, 28.85 + i * 0.05, 0.4)} />
          ))}
          {SK_FLOWS.map(([d, fill], i) => (
            <path key={i} d={d} fill={fill} opacity={0.55 * prog(t, 29.15 + i * 0.08, 0.6)} />
          ))}
          {SK_LABS.map(([x, y, anchor, txt, size], i) => (
            <text key={i} x={x} y={y} textAnchor={anchor as 'end' | 'middle'} fontSize={size}
              fontFamily={INTER} fontWeight={800} fill={C.ink} opacity={prog(t, 29.7 + i * 0.05, 0.4)}>{txt}</text>
          ))}
        </svg>
      </div>

      {/* ===== closing line ===== */}
      <div style={{position: 'absolute', left: 0, width: 1920, top: 420, textAlign: 'center', fontFamily: BEBAS,
        fontSize: 100, letterSpacing: 2, color: C.ink, opacity: biggerOp}}>
        {t >= 36.05 ? line(36.05, 0.09, [['BIGGER'], ['THAN'], ['EVER.', C.red]]) : null}
      </div>
    </>
  );
};
