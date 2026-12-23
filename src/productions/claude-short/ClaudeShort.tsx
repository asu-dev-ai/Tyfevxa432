import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { CL } from './theme';
import { Doorway, Person, Shield, Cheque, ModelCard } from './art';
import { Crown } from '../nokia-short/art';
import { Caption, B } from '../../components/Caption';
import { Counter } from '../../components/Counter';
import { Dots, Motes, Orb, Sweep, clamp01, easeOutCubic, lerp, prog } from '../../components/lib';
import '../../fonts';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const MOTES = [
  { size: 5, top: 180, left: 120 }, { size: 4, top: 420, left: 880 }, { size: 6, top: 700, left: 240 },
  { size: 4, top: 950, left: 760 }, { size: 5, top: 1200, left: 150 }, { size: 4, top: 1450, left: 900 },
  { size: 6, top: 1620, left: 420 }, { size: 4, top: 300, left: 560 }, { size: 5, top: 1080, left: 980 },
  { size: 4, top: 1750, left: 700 }, { size: 5, top: 560, left: 60 }, { size: 4, top: 1330, left: 640 },
];
const spring = (f: number, start: number, dur = 0.45) => easeOutCubic(clamp01((f / 30 - start) / dur));
const pop = (f: number, start: number) => {
  const t = clamp01((f / 30 - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.12, easeOutCubic(t / 0.7)) : mix(1.12, 1, (t - 0.7) / 0.3);
  return { opacity: t, transform: `scale(${s})` };
};
const rise = (f: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / 30 - start) / dur));
  return { opacity: t, transform: `translateY(${(1 - t) * dist}px)` };
};
const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = CL.coral }) => (
  <div style={{ display: 'inline-block', background: CL.panel, border: `2px solid ${color}`, color: CL.ink, fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 3, padding: '12px 26px', borderRadius: 999 }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = CL.dim, size = 34 }) => (
  <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: size, letterSpacing: 4, color, textAlign: 'center' }}>{children}</div>
);

/* ---------------- S1 HOOK 0-6.92 ---------------- */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const stamp = pop(f, 4.48);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 235, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${1 + Math.sin(t * 2.6) * 0.05})`, fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 300, color: CL.coral, lineHeight: 1, textShadow: '0 0 80px rgba(217,119,87,0.4)' }}>?</div>
      </div>
      <div style={{ position: 'absolute', top: 620, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 76, color: CL.ink, lineHeight: 1.2 }}>
          <span style={{ display: 'block', ...rise(f, 0.7) }}>WHY WOULD THE TEAM</span>
          <span style={{ display: 'block', ...rise(f, 1.35) }}>BUILDING THE WORLD'S</span>
          <span style={{ display: 'block', color: CL.coralHi, ...rise(f, 2.05) }}>MOST POWERFUL AI…</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1010, width: '100%', textAlign: 'center' }}>
        <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 104, color: CL.ink, letterSpacing: 2, ...rise(f, 2.8) }}>WALK OUT?</span>
      </div>
      <div style={{ position: 'absolute', top: 1230, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...stamp, background: 'rgba(217,119,87,0.13)', border: `5px solid ${CL.coral}`, color: CL.coralHi, fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 62, letterSpacing: 3, padding: '18px 38px', borderRadius: 16, transform: `${stamp.transform} rotate(-6deg)` }}>BECAUSE IT MOVED TOO FAST</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S2 THE SEVEN 6.92-13.54 ---------------- */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 240, width: '100%', textAlign: 'center', ...rise(f, -0.1) }}>
        <Kicker>2021 · THE WALKOUT</Kicker>
      </div>
      <div style={{ position: 'absolute', top: 480, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={rise(f, -0.2, 30)}>
          <Doorway open={0.35 + 0.3 * spring(f, 0.5, 1.2)} label="OPENAI" />
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1130, width: '100%', display: 'flex', justifyContent: 'center', gap: 18 }}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const w = spring(f, 0.7 + i * 0.22, 0.7);
          return (
            <div key={i} style={{ opacity: w, transform: `translateX(${(1 - w) * -160}px) translateY(${Math.abs(Math.sin(t * 7 + i * 1.3)) * -9 * w}px)` }}>
              <Person size={88} color={i < 2 ? CL.gold : CL.coralHi} />
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: 1300, width: '100%', textAlign: 'center' }}>
        <Label size={38}>SEVEN RESEARCHERS QUIT</Label>
      </div>
      <div style={{ position: 'absolute', top: 1420, width: '100%', display: 'flex', justifyContent: 'center', gap: 26 }}>
        <div style={{ ...pop(f, 4.3), background: CL.panel, border: `3px solid ${CL.gold}`, borderRadius: 16, padding: '18px 28px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 38, color: CL.ink }}>DARIO AMODEI</div>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 26, color: CL.gold, letterSpacing: 3, marginTop: 4 }}>CEO</div>
        </div>
        <div style={{ ...pop(f, 5.2), background: CL.panel, border: `3px solid ${CL.gold}`, borderRadius: 16, padding: '18px 28px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 38, color: CL.ink }}>DANIELA AMODEI</div>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 26, color: CL.gold, letterSpacing: 3, marginTop: 4 }}>PRESIDENT</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3 THE REFUSAL 13.54-19.03 ---------------- */
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const shieldP = spring(f, 2.6, 0.55);
  const stamp = pop(f, 2.85);
  const checks: Array<[string, number]> = [['SAFETY TESTS FIRST', 3.35], ['NO DANGEROUS RACE', 3.95], ['BUILT AS A PUBLIC BENEFIT COMPANY', 4.55]];
  return (
    <AbsoluteFill>
      {/* G5 fill: a slowly rotating test-ring and dim lab monitors give the
          refusal scene substance from the first frame (was: bare card until
          the shield landed) */}
      <div style={{ position: 'absolute', top: 295, left: '50%', marginLeft: -290, opacity: 0.5, transform: `rotate(${f * 0.35}deg)` }}>
        <svg width={580} height={580} viewBox="0 0 580 580">
          <circle cx={290} cy={290} r={272} fill="none" stroke={CL.teal} strokeWidth={3} strokeDasharray="14 22" opacity={0.55} />
          <circle cx={290} cy={290} r={228} fill="none" stroke={CL.coral} strokeWidth={2} strokeDasharray="4 16" opacity={0.4} />
        </svg>
      </div>
      {[0, 1].map((side) => (
        <div key={side} style={{ position: 'absolute', top: 430, [side === 0 ? 'left' : 'right']: 34, width: 168, background: CL.panel, border: `2px solid ${CL.panelEdge}`, borderRadius: 14, padding: '18px 16px', opacity: 0.75, ...rise(f, 0.35 + side * 0.2, 30) }}>
          {[86, 62, 74, 48].map((w, i) => (
            <div key={i} style={{ height: 12, borderRadius: 6, width: `${w}%`, background: i % 2 ? CL.teal : CL.coralHi, opacity: 0.5, marginBottom: i === 3 ? 0 : 14 }} />
          ))}
          <div style={{ marginTop: 16 }}><Label size={19} color={CL.dim}>SAFETY LAB</Label></div>
        </div>
      ))}
      <div style={{ position: 'absolute', top: 260, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={rise(f, -0.15)}>
          <ModelCard glow={0.5 + 0.3 * Math.sin(f / 30 * 2)}>
            <div style={{ marginTop: 14 }}><Kicker color={CL.gold}>FINISHED · 2022</Kicker></div>
          </ModelCard>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
        <Shield size={430} p={shieldP} />
      </div>
      <div style={{ position: 'absolute', top: 830, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...stamp, background: 'rgba(229,72,77,0.13)', border: `5px solid ${CL.red}`, color: '#FF8A80', fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 60, letterSpacing: 4, padding: '16px 36px', borderRadius: 14, transform: `${stamp.transform} rotate(-6deg)` }}>NOT YET.</div>
      </div>
      <div style={{ position: 'absolute', top: 1030, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        {checks.map(([txt, at]) => (
          <div key={txt} style={{ display: 'flex', alignItems: 'center', gap: 16, ...rise(f, at, 26) }}>
            <span style={{ width: 40, height: 40, borderRadius: 20, background: CL.teal, color: '#0C2721', fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>
            <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 36, letterSpacing: 2, color: CL.ink }}>{txt}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...rise(f, 1.1) }}>
        <Label>THEY REFUSED TO RELEASE IT</Label>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4 THE LAUNCH 19.03-23.65 ---------------- */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const shadow = spring(f, 2.55, 0.8);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: 560, height: 640 * shadow + 0, position: 'absolute', top: 130, background: '#0B0908', border: '3px solid #3A332E', borderRadius: 26, opacity: shadow * 0.95, transform: `scale(${0.9 + 0.1 * shadow})`, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 44 }}>
          <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 74, letterSpacing: 6, color: '#57493F' }}>CHATGPT</span>
        </div>
        <div style={{ position: 'relative', marginTop: 190, ...rise(f, 0.3, 70) }}>
          <ModelCard w={560} glow={0.85}>
            <div style={{ marginTop: 12 }}><Label size={28} color={CL.coralHi}>FINALLY RELEASED</Label></div>
          </ModelCard>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1150, width: '100%', textAlign: 'center', ...pop(f, 0.05) }}>
        <Kicker color={CL.gold}>MARCH 2023 · THE LAUNCH</Kicker>
      </div>
      <div style={{ position: 'absolute', top: 1300, width: '100%', textAlign: 'center', ...rise(f, 2.7) }}>
        <Label size={40} color={CL.ink}>…INTO A GIANT'S SHADOW</Label>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S5 THE CHEQUES 23.65-28.05 ---------------- */
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = pop(f, 3.55);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...rise(f, -0.1) }}>
        <Kicker>THE BELIEVERS</Kicker>
        <div style={{ marginTop: 22 }}><Label>INVESTORS CAME ANYWAY</Label></div>
      </div>
      <div style={{ position: 'absolute', top: 520, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={rise(f, 1.5, 66)}><Cheque name="AMAZON" /></div>
      </div>
      <div style={{ position: 'absolute', top: 830, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={rise(f, 2.5, 66)}><Cheque name="GOOGLE" /></div>
      </div>
      <div style={{ position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...stamp, background: 'rgba(232,179,75,0.12)', border: `5px solid ${CL.gold}`, color: CL.gold, fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 64, letterSpacing: 4, padding: '18px 40px', borderRadius: 16, transform: `${stamp.transform} rotate(-5deg)` }}>POURED IN BILLIONS</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S6 THE TOOL TODAY 28.11-33.81 (added 2026-12-06: complete-history rule;
   built Nokia-style per house directive: a workstation environment, subject
   imagery in animated cards, data embedded in the scene) ---------------- */
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const codeLines: Array<[number, number]> = [[0.55, 86], [0.8, 64], [1.05, 78], [1.3, 45], [1.55, 70]];
  const agent = clamp01((f / 30 - 1.7) / 1.7);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...rise(f, -0.1) }}>
        <Kicker color={CL.teal}>TODAY · WHAT CLAUDE DOES</Kicker>
      </div>
      {/* workstation: monitor with live code + an agent progress bar */}
      <div style={{ position: 'absolute', top: 415, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={rise(f, -0.05, 60)}>
          <div style={{ width: 790, background: '#0D0B0A', border: `3px solid ${CL.panelEdge}`, borderRadius: 22, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '15px 20px', borderBottom: `2px solid ${CL.panelEdge}` }}>
              <span style={{ width: 15, height: 15, borderRadius: 8, background: CL.coral }} />
              <span style={{ width: 15, height: 15, borderRadius: 8, background: CL.gold }} />
              <span style={{ width: 15, height: 15, borderRadius: 8, background: CL.teal }} />
              <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 24, color: CL.dim, letterSpacing: 2, marginLeft: 10 }}>CLAUDE — AT WORK</span>
            </div>
            <div style={{ padding: '24px 28px 26px' }}>
              {codeLines.map(([at, w], i) => (
                <div key={i} style={{ height: 17, borderRadius: 8, marginBottom: 13, width: `${w}%`, background: i % 2 ? CL.teal : CL.coralHi, opacity: spring(f, at, 0.3) * 0.85 }} />
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
                <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 22, color: CL.teal, letterSpacing: 2 }}>AGENT WORKING</span>
                <div style={{ flex: 1, height: 13, borderRadius: 7, background: '#241D19', overflow: 'hidden' }}>
                  <div style={{ width: `${agent * 100}%`, height: '100%', background: CL.teal, borderRadius: 7 }} />
                </div>
                <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 22, color: CL.teal }}>{Math.round(agent * 100)}%</span>
              </div>
            </div>
          </div>
          <div style={{ width: 190, height: 24, background: CL.panelEdge, margin: '0 auto' }} />
          <div style={{ width: 330, height: 15, background: CL.panelEdge, margin: '5px auto 0', borderRadius: 8 }} />
        </div>
      </div>
      {/* book stack — swallows whole books in one sitting */}
      <div style={{ position: 'absolute', top: 1130, left: 96, ...pop(f, 1.94) }}>
        <div style={{ position: 'relative', width: 300, height: 190 }}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ position: 'absolute', bottom: k * 56, left: k * 10, width: 268, height: 48, borderRadius: 9, background: [CL.coral, CL.gold, CL.teal][k], opacity: 0.85, transform: `rotate(${[-2.5, 1.5, -1][k]}deg)`, display: 'flex', alignItems: 'center' }}>
              <div style={{ width: 12, height: '100%', background: 'rgba(0,0,0,0.28)', borderRadius: '9px 0 0 9px' }} />
              <div style={{ flex: 1, height: 7, background: 'rgba(255,255,255,0.5)', borderRadius: 4, margin: '0 18px' }} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, textAlign: 'center' }}><Label size={26} color={CL.gold}>WHOLE BOOKS · ONE GO</Label></div>
      </div>
      {/* medal — tops the world's coding tests */}
      <div style={{ position: 'absolute', top: 1115, right: 110, textAlign: 'center', ...pop(f, 3.7) }}>
        <div style={{ width: 168, height: 168, borderRadius: 84, border: `6px solid ${CL.gold}`, background: 'rgba(232,179,75,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 42, color: CL.gold, lineHeight: 1 }}>80.9%</div>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 19, color: CL.dim, letterSpacing: 2, marginTop: 5 }}>SWE-BENCH</div>
        </div>
        <div style={{ marginTop: 12 }}><Label size={26} color={CL.teal}>TOP CODING TEST · NOV 2025</Label></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S7 THE CATCH 33.81-40.27 (added 2026-12-06: complete-history rule;
   Nokia-style: a chat-window environment where the failures happen in-scene) ---------------- */
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const badge = pop(f, 0.55);
  const drain = mix(80, 9, easeOutCubic(clamp01((f / 30 - 5.3) / 0.9)));
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...rise(f, -0.1) }}>
        <Kicker color={CL.red}>THE CATCH</Kicker>
      </div>
      {/* chat window: a confident answer — with one invented line */}
      <div style={{ position: 'absolute', top: 415, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', ...rise(f, -0.05, 60) }}>
          <div style={{ width: 790, background: '#0D0B0A', border: `3px solid ${CL.panelEdge}`, borderRadius: 22, padding: '26px 28px 30px', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
              <div style={{ width: '52%', background: '#2A2320', borderRadius: '16px 16px 4px 16px', padding: '15px 18px' }}>
                <div style={{ height: 13, borderRadius: 7, background: CL.dim, opacity: 0.65, width: '88%', marginBottom: 9 }} />
                <div style={{ height: 13, borderRadius: 7, background: CL.dim, opacity: 0.65, width: '55%' }} />
              </div>
            </div>
            <div style={{ width: '78%', background: CL.panel, border: `2px solid ${CL.coral}`, borderRadius: '16px 16px 16px 4px', padding: '17px 20px' }}>
              <div style={{ height: 13, borderRadius: 7, background: CL.coralHi, opacity: 0.8, width: '92%', marginBottom: 10 }} />
              <div style={{ height: 13, borderRadius: 7, background: CL.coralHi, opacity: 0.8, width: '70%', marginBottom: 10 }} />
              <div style={{ height: 13, borderRadius: 7, background: CL.red, opacity: 0.95, width: '82%' }} />
            </div>
            <div style={{ marginTop: 16 }}><Label size={25} color={CL.red}>ONE LINE INVENTED — CAN MAKE THINGS UP</Label></div>
          </div>
          {/* G3: failure marked with a clean cross badge, never scratch lines */}
          <div style={{ position: 'absolute', top: -30, right: -30, width: 112, height: 112, borderRadius: 56, background: 'rgba(12,4,4,0.92)', border: `5px solid ${CL.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...badge }}>
            <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 58, color: CL.red, lineHeight: 1 }}>✕</span>
          </div>
        </div>
      </div>
      {/* bottom row: refusal bubble + draining usage gauge */}
      <div style={{ position: 'absolute', top: 1055, width: '100%', display: 'flex', justifyContent: 'center', gap: 30 }}>
        <div style={{ width: 400, background: CL.panel, border: `3px solid ${CL.red}`, borderRadius: 18, padding: '22px 24px', boxSizing: 'border-box', ...pop(f, 4.69) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ width: 52, height: 52, borderRadius: 26, border: `4px solid ${CL.red}`, color: CL.red, fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</span>
            <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 30, color: CL.ink, lineHeight: 1.15 }}>CAN REFUSE AN ANSWER</span>
          </div>
        </div>
        <div style={{ width: 400, background: CL.panel, border: `3px solid ${CL.panelEdge}`, borderRadius: 18, padding: '22px 24px', boxSizing: 'border-box', ...rise(f, 5.54, 26) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 30, color: CL.ink }}>USAGE LIMIT</span>
            <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 30, color: CL.red }}>{Math.round(drain)}%</span>
          </div>
          <div style={{ height: 16, borderRadius: 8, background: '#241D19', overflow: 'hidden', marginTop: 14 }}>
            <div style={{ width: `${drain}%`, height: '100%', background: drain > 30 ? CL.teal : CL.red, borderRadius: 8 }} />
          </div>
          <div style={{ marginTop: 12 }}><Label size={24} color={CL.dim}>HITS ITS LIMIT MID-TASK</Label></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S8 THE VALUATION 40.27-46.39 (extended: $124M → $183B → $350B reported) ---------------- */
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const grow2 = easeOutCubic(clamp01((f / 30 - 1.2) / 1.4));
  const grow3 = easeOutCubic(clamp01((f / 30 - 4.6) / 1.15));
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...rise(f, -0.1) }}>
        <Kicker color={CL.teal}>THE VALUATION</Kicker>
      </div>
      <div style={{ position: 'absolute', top: 480, left: 0, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 62, height: 560 }}>
        <div style={{ textAlign: 'center', ...rise(f, 0) }}>
          <div style={{ width: 150, height: 90, background: CL.grey, borderRadius: '12px 12px 0 0', margin: '0 auto' }} />
          <div style={{ marginTop: 16 }}><Label size={26}>$124 MILLION</Label></div>
          <div><Label size={22}>FIRST RAISE · 2021</Label></div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 175, height: 90 + grow2 * 225, background: `linear-gradient(180deg, ${CL.gold}, #B9822E)`, borderRadius: '12px 12px 0 0', margin: '0 auto', opacity: f / 30 > 1.1 ? 1 : 0.25 }} />
          <div style={{ marginTop: 16 }}><Label size={26} color={CL.gold}>$183 BILLION</Label></div>
          <div><Label size={22}>SERIES F · SEP 2025</Label></div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 200, height: 90 + grow3 * 430, background: `linear-gradient(180deg, ${CL.coralHi}, ${CL.coral})`, borderRadius: '12px 12px 0 0', margin: '0 auto', opacity: f / 30 > 4.5 ? 1 : 0.25 }} />
          <div style={{ marginTop: 16 }}><Label size={26} color={CL.coralHi}>$350 BILLION</Label></div>
          <div><Label size={22}>NOV 2025 · REPORTED</Label></div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1180, width: '100%', textAlign: 'center', opacity: spring(f, 4.55, 0.15) }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 165, color: CL.ink, lineHeight: 1 }}>
          $<Counter bare to={350} startSec={4.75} durSec={1.0} /><span style={{ color: CL.coralHi, fontSize: 92, letterSpacing: 3 }}> BILLION</span>
        </div>
        <div style={{ marginTop: 18 }}><Label>IN UNDER FIVE YEARS</Label></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S9 OUTRO 46.39-53.33 ---------------- */
const EndPlate: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const t = easeOutCubic(clamp01((f / 30 - start) / 0.6));
  return (
    <div style={{ position: 'absolute', top: 1060, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: t, transform: `translateY(${(1 - t) * 60}px)` }}>
      <div style={{ position: 'relative', width: 190, height: 190 }}>
        <svg width={190} height={190} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={45} fill="rgba(217,119,87,0.16)" stroke={CL.coral} strokeWidth={2.5} />
          <path d="M 40 33 L 68 50 L 40 67 Z" fill={CL.ink} />
        </svg>
        <div style={{ position: 'absolute', top: -38, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}><Crown width={92} drawP={1} fillP={0.9} /></div>
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 56, color: CL.ink, letterSpacing: 3, marginTop: 26 }}>ON TOP DOCUMENTARY</div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 31, color: CL.coralHi, letterSpacing: 2, marginTop: 12 }}>SUBSCRIBE FOR MORE STORIES</div>
    </div>
  );
};
const S9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 330, width: '100%', textAlign: 'center', padding: '0 70px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 92, color: CL.ink, lineHeight: 1.16 }}>
          <span style={{ display: 'block', ...rise(f, -0.15) }}>THE BRAVEST WALKOUT</span>
          <span style={{ display: 'block', ...rise(f, 0.75) }}>IN TECH —</span>
          <span style={{ display: 'block', color: CL.coralHi, ...rise(f, 1.3) }}>OR THE SMARTEST?</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 830, width: '100%', textAlign: 'center', ...pop(f, 1.78) }}>
        <Kicker color={CL.gold}>TELL US IN THE COMMENTS</Kicker>
      </div>
      <EndPlate start={3.2} />
    </AbsoluteFill>
  );
};

const CAPS: Array<[number, number, React.ReactNode]> = [
  [6, 123, <>Why would the team building the world's most powerful AI <B c={CL.coralHi}>WALK OUT</B>?</>],
  [135, 197, <>Because they thought it was moving <B c={CL.coralHi}>TOO FAST</B>.</>],
  [211, 396, <>In 2021, seven of them quit <B>OPENAI</B> — led by brother and sister <B c={CL.gold}>Dario and Daniela Amodei</B>.</>],
  [410, 475, <>They finished <B>CLAUDE</B> in 2022 —</>],
  [486, 562, <>then <B c="#FF8A80">REFUSED</B> to release it until it was safer.</>],
  [576, 642, <>Claude launched in <B>MARCH 2023</B> —</>],
  [650, 699, <>into <B>CHATGPT's</B> shadow.</>],
  [714, 742, <>Investors came anyway —</>],
  [755, 833, <><B>AMAZON</B> and <B>GOOGLE</B> poured in billions.</>],
  [845, 944, <>Today <B>CLAUDE</B> writes code, swallows <B c={CL.gold}>whole books</B> in one sitting,</>],
  [953, 1006, <>and tops the world's <B c={CL.teal}>coding tests</B>.</>],
  [1017, 1047, <>It is <B c="#FF8A80">not perfect</B>.</>],
  [1057, 1145, <>Claude can still <B c="#FF8A80">make things up</B>,</>],
  [1154, 1200, <><B c="#FF8A80">refuse</B> an answer, or hit its <B c="#FF8A80">limit</B> mid-task.</>],
  [1211, 1308, <>By late 2025,</>],
  [1316, 1383, <>the walkout was valued at <B c={CL.coralHi}>350 BILLION dollars</B>.</>],
  [1398, 1437, <>Bravest walkout in tech — or <B c={CL.coralHi}>SMARTEST</B>?</>],
  [1488, 1590, <>Subscribe for more stories with <B>On Top Documentary</B></>],
];

export const ClaudeShort: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const drift = prog(f, 0, 1600);
  return (
    <AbsoluteFill style={{ background: CL.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)` }}>
        <Dots />
        <Orb size={820} color="rgba(217,119,87,0.55)" drift={{ x: 54, y: 26, durSec: 27 }} style={{ top: -300, left: -240 }} opacity={0.3} />
        <Orb size={700} color="rgba(94,200,180,0.4)" drift={{ x: -44, y: -30, durSec: 33 }} style={{ bottom: -280, right: -200 }} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(240,152,114,0.55)" />
      </div>
      <Sequence from={0} durationInFrames={208}><S1 /></Sequence>
      <Sequence from={208} durationInFrames={199}><S2 /></Sequence>
      <Sequence from={407} durationInFrames={165}><S3 /></Sequence>
      <Sequence from={572} durationInFrames={139}><S4 /></Sequence>
      <Sequence from={711} durationInFrames={132}><S5 /></Sequence>
      <Sequence from={843} durationInFrames={171}><S6 /></Sequence>
      <Sequence from={1014} durationInFrames={194}><S7 /></Sequence>
      <Sequence from={1208} durationInFrames={184}><S8 /></Sequence>
      <Sequence from={1392} durationInFrames={208}><S9 /></Sequence>
      <div style={{ position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14 }}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 27, letterSpacing: 2, color: CL.ink }}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{ position: 'absolute', top: 58, right: 100, fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 25, letterSpacing: 3, color: CL.dim }}>CLAUDE</div>
      {CAPS.map(([a, b, el], i) => (
        <Caption key={i} startSec={a / 30} endSec={b / 30}>{el}</Caption>
      ))}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)' }} />
    </AbsoluteFill>
  );
};
