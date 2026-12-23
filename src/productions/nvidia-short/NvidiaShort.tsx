import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { NV } from './theme';
import { ChipCard, Diner, Person, Gauge, Rack, RocketLine, GamepadIcon, FlaskIcon, DownTrend } from './art';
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
const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = NV.green }) => (
  <div style={{ display: 'inline-block', background: NV.panel, border: `2px solid ${color}`, color: NV.ink, fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 3, padding: '12px 26px', borderRadius: 999 }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = NV.dim, size = 34 }) => (
  <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: size, letterSpacing: 4, color, textAlign: 'center' }}>{children}</div>
);

/* ---------------- S1 HOOK 0-5.90 ---------------- */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = pop(f, 4.28);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 300, width: '100%', textAlign: 'center', ...rise(f, 0.3) }}>
        <Kicker color={NV.gold}>OCTOBER 2025 · A WORLD FIRST</Kicker>
      </div>
      <div style={{ position: 'absolute', top: 470, width: '100%', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 210, color: NV.ink, lineHeight: 1 }}>
          $<Counter bare to={5} startSec={0.15} durSec={1.5} />
        </div>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 120, color: NV.greenHi, letterSpacing: 6, marginTop: 6 }}>TRILLION</div>
        <div style={{ marginTop: 26 }}><Label>THE MOST VALUABLE COMPANY IN HISTORY</Label></div>
      </div>
      {[0, 1].map((i) => {
        const rp = clamp01((f / 30 - 1.6 - i * 0.5) / 1.1);
        return <div key={i} style={{ position: 'absolute', left: '50%', top: 640, width: 340 + rp * 560, height: 340 + rp * 560, marginLeft: -(170 + rp * 280), marginTop: -(170 + rp * 280), borderRadius: '50%', border: `3px solid rgba(183,224,74,${0.35 * (1 - rp)})` }} />;
      })}
      <div style={{ position: 'absolute', top: 1090, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...stamp, background: 'rgba(229,72,77,0.14)', border: `5px solid ${NV.red}`, color: NV.redSoft, fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 64, letterSpacing: 3, padding: '20px 40px', borderRadius: 16, transform: `${stamp.transform} rotate(-7deg)` }}>30 DAYS FROM DEATH</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S2 DINER 5.90-11.12 ---------------- */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const p = spring(f, -0.25, 0.9); // G6: diner already ~2/3 visible on the cut
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...rise(f, 0) }}>
        <Kicker>1993 · SAN JOSE, CALIFORNIA</Kicker>
      </div>
      <div style={{ position: 'absolute', top: 420, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Diner p={p} lampSwing={Math.sin(f / 30 * 1.6) * 0.03} />
      </div>
      <div style={{ position: 'absolute', top: 1100, width: '100%', textAlign: 'center', opacity: spring(f, 3.3, 0.15) }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 120, color: NV.ink }}>
          $<Counter bare to={40000} startSec={3.45} durSec={1.3} />
        </div>
        <div style={{ marginTop: 14 }}><Label>TO START THE COMPANY</Label></div>
      </div>
      <div style={{ position: 'absolute', top: 1400, width: '100%', textAlign: 'center', ...rise(f, 1.1) }}>
        <Label color={NV.greenHi} size={38}>PLANNED OVER BREAKFAST IN A DINER</Label>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3 FLOP 11.12-16.41 ---------------- */
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const crack = clamp01((f / 30 - 0.78) / 0.5);
  const shake = crack > 0 && crack < 1 ? Math.sin(f * 2.4) * 6 * (1 - crack) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 235, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateX(${shake}px)` }}>
        <div style={rise(f, -0.3)}><ChipCard label="NV1" sub="FIRST CHIP · 1995" color={crack > 0.4 ? NV.red : NV.green} crack={crack} /></div>
      </div>
      {/* G5 fill: falling trend line through the middle band + stacks of unsold
          chips along the bottom, so the scene never sits empty */}
      <div style={{ position: 'absolute', top: 648, left: '50%', marginLeft: -460, opacity: 0.9 }}>
        <DownTrend p={clamp01((f / 30 - 0.85) / 0.85)} />
      </div>
      <div style={{ position: 'absolute', top: 760, width: '100%', textAlign: 'center', ...rise(f, 0.85) }}>
        <Label color={NV.redSoft} size={40}>IT FLOPPED.</Label>
      </div>
      {/* Warehouse shelves of unsold stock (Nokia-style environment layer) fill
          the middle band; the SEGA lifeline panel lands in front of them. */}
      <div style={{ position: 'absolute', top: 1085, left: 70, width: 940, opacity: 0.6 }}>
        {[0, 1].map((row) => (
          <div key={row} style={{ marginTop: row === 0 ? 0 : 46, ...rise(f, 1.7 + row * 0.25, 24) }}>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'space-between' }}>
              {Array.from({ length: 7 }).map((_, k) => (
                <div key={k} style={{ width: 118, height: 82, background: '#0B120A', border: `3px solid ${NV.grey}`, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 + ((k * 7 + row * 3) % 3) * 0.13 }}>
                  <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 24, color: NV.grey, letterSpacing: 1 }}>NV1</span>
                </div>
              ))}
            </div>
            <div style={{ height: 10, background: NV.grey, opacity: 0.5, borderRadius: 5, marginTop: 8 }} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center', gap: 18 }}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} style={pop(f, 1.5 + (i >= 4 ? (i - 4) * 0.13 : i * 0.05))}>
            <Person size={84} off={i >= 4 && f / 30 > 1.62 + (i - 4) * 0.13} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 1030, width: '100%', textAlign: 'center', ...rise(f, 2.15) }}>
        <Label>HALF THE STAFF — FIRED</Label>
      </div>
      <div style={{ position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...rise(f, 3.05, 60), width: 800, background: NV.panel, border: `3px solid ${NV.teal}`, borderRadius: 22, padding: '30px 20px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 56, color: NV.ink, letterSpacing: 3 }}>SEGA</div>
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 74, color: NV.teal, marginTop: 8 }}>$5 MILLION</div>
          <div style={{ marginTop: 8 }}><Label size={30}>THE LIFELINE THAT SAVED IT</Label></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4 LAST CHIP 16.41-21.93 ---------------- */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const frac = mix(1, 0.07, easeOutCubic(clamp01((f / 30 - 0.2) / 1.4)));
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 260, width: '100%', textAlign: 'center' }}>
        <Label size={38}>PAYROLL MONEY LEFT</Label>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}><Gauge frac={frac} /></div>
        <div style={{ marginTop: 24, ...rise(f, 1.62) }}>
          <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 66, color: NV.redSoft, letterSpacing: 3 }}>1 MONTH</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={pop(f, 2.0)}><ChipCard label="RIVA 128" sub="THE LAST-CHANCE CHIP · 1997" w={640} h={330} /></div>
      </div>
      <div style={{ position: 'absolute', top: 1090, width: '100%', textAlign: 'center', opacity: spring(f, 2.05, 0.15) }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 118, color: NV.ink }}>
          <Counter bare to={1000000} startSec={2.2} durSec={2.1} />
        </div>
        <div style={{ marginTop: 12 }}><Label>UNITS SOLD</Label></div>
      </div>
      <div style={{ position: 'absolute', top: 1400, width: '100%', textAlign: 'center', ...pop(f, 4.5) }}>
        <Kicker color={NV.gold}>IN FOUR MONTHS</Kicker>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S5 THE BET 21.93-27.37 ---------------- */
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const flip = clamp01((f / 30 - 2.5) / 0.55);
  const rot = mix(0, 180, easeOutCubic(flip));
  const years = [2006, 2009, 2012, 2016, 2020, 2023];
  const yi = Math.min(years.length - 1, Math.floor(clamp01((f / 30 - 3.1) / 2.1) * years.length));
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 240, width: '100%', textAlign: 'center', ...rise(f, 0.4) }}>
        <Kicker color={NV.teal}>CUDA · 2006</Kicker>
        <div style={{ marginTop: 22 }}><Label>THE CRAZY BET</Label></div>
      </div>
      <div style={{ position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', perspective: 1200 }}>
        <div style={{ width: 700, height: 480, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateY(${rot}deg)` }}>
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: NV.panel, border: `3px solid ${NV.panelEdge}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
            <GamepadIcon />
            <Label color={NV.ink} size={40}>GAMING CHIPS</Label>
          </div>
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: NV.panel, border: `3px solid ${NV.teal}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
            <FlaskIcon />
            <Label color={NV.teal} size={40}>…DO SCIENCE</Label>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1180, width: '100%', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 96, color: NV.ink }}>{f / 30 > 3.05 ? years[yi] : 2006}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
          {years.map((y, i) => (
            <div key={y} style={{ width: 26, height: 26, borderRadius: 13, background: f / 30 > 3.05 && i <= yi ? NV.greenHi : NV.panelEdge }} />
          ))}
        </div>
        <div style={{ marginTop: 20 }}><Label>WALL STREET WASN'T WATCHING</Label></div>
      </div>
      <div style={{ position: 'absolute', top: 1520, width: '100%', textAlign: 'center', ...pop(f, 3.85) }}>
        <Kicker color={NV.gold}>YEARS BEFORE AI ARRIVED</Kicker>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S6 EXPLOSION 27.37-32.26 ---------------- */
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const ga = t + 27.37; // global seconds (scene starts at 27.37)
  const seg = (a: number, b: number, x: number, y: number) => mix(x, y, easeOutCubic(clamp01((ga - a) / (b - a))));
  const val = ga < 29.55 ? seg(28.3, 29.55, 0, 1) : ga < 31.29 ? seg(29.55, 31.29, 1, 4) : seg(31.29, 31.75, 4, 5);
  const valTxt = Math.abs(val - Math.round(val)) < 0.04 ? String(Math.round(val)) : val.toFixed(1);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 225, width: '100%', display: 'flex', justifyContent: 'center', gap: 22 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={rise(f, -0.3 + i * 0.16, 50)}>
            <Rack seed={i + 1} lit={clamp01((t + 0.25 - i * 0.16) / 0.9)} t={t} w={150} h={360} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 660, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <RocketLine p={clamp01((t - 0.93) / 3.6)} />
      </div>
      {/* Fix pass: the big number is milestone-stepped to the chart and the VO —
          $1T lands as the line passes its mark, $4T lands exactly as the dot
          reaches the JUL 2025 mark, $5T lands inside the spoken phrase
          "five trillion dollars" (30.69–31.90 global). Labels light up as
          their milestone lands. (Was: one late 0-to-5 counter that lagged both.) */}
      <div style={{ position: 'absolute', top: 990, left: 90, ...rise(f, 1.2) }}><Label size={30} color={ga >= 29.55 ? NV.greenHi : NV.dim}>$1T · 2023</Label></div>
      <div style={{ position: 'absolute', top: 745, left: 470, ...rise(f, 2.35) }}><Label size={30} color={ga >= 31.29 ? NV.greenHi : NV.dim}>$4T · JUL 2025</Label></div>
      <div style={{ position: 'absolute', top: 1160, width: '100%', textAlign: 'center', opacity: ga >= 28.2 ? spring(f, 0.83, 0.15) : 0 }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 170, color: NV.ink, lineHeight: 1 }}>
          ${valTxt}<span style={{ color: NV.greenHi, fontSize: 96, letterSpacing: 4 }}> TRILLION</span>
        </div>
        <div style={{ marginTop: 16 }}><Label>FIRST COMPANY IN HISTORY TO GET THERE</Label></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S7 OUTRO 32.26-39.60 ---------------- */
const EndPlate: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const t = easeOutCubic(clamp01((f / 30 - start) / 0.6));
  return (
    <div style={{ position: 'absolute', top: 1080, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: t, transform: `translateY(${(1 - t) * 60}px)` }}>
      <div style={{ position: 'relative', width: 190, height: 190 }}>
        <svg width={190} height={190} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={45} fill="rgba(118,185,0,0.16)" stroke={NV.green} strokeWidth={2.5} />
          <path d="M 40 33 L 68 50 L 40 67 Z" fill={NV.ink} />
        </svg>
        <div style={{ position: 'absolute', top: -38, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}><Crown width={92} drawP={1} fillP={0.9} /></div>
      </div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 56, color: NV.ink, letterSpacing: 3, marginTop: 26 }}>ON TOP DOCUMENTARY</div>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 31, color: NV.greenHi, letterSpacing: 2, marginTop: 12 }}>SUBSCRIBE FOR MORE STORIES</div>
    </div>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 330, width: '100%', textAlign: 'center', padding: '0 70px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 88, color: NV.ink, lineHeight: 1.16 }}>
          <span style={{ display: 'block', ...rise(f, -0.25) }}>LUCK — OR THE</span>
          <span style={{ display: 'block', color: NV.greenHi, ...rise(f, 0.8) }}>GREATEST LONG GAME</span>
          <span style={{ display: 'block', ...rise(f, 1.35) }}>EVER PLAYED?</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 800, width: '100%', textAlign: 'center', ...pop(f, 3.12) }}>
        <Kicker color={NV.gold}>TELL US IN THE COMMENTS</Kicker>
      </div>
      <EndPlate start={3.95} />
    </AbsoluteFill>
  );
};

const CAPS: Array<[number, number, React.ReactNode]> = [
  [6, 49, <>Five <B c={NV.greenHi}>TRILLION</B> dollars.</>],
  [59, 162, <>The first company ever worth that much — was once <B c={NV.redSoft}>THIRTY DAYS</B> from death.</>],
  [180, 322, <>It began in a <B>DINER</B> in 1993 — with <B c={NV.gold}>forty thousand dollars</B>.</>],
  [337, 482, <>Its first chip <B c={NV.redSoft}>FLOPPED</B>. Half the staff were fired. A lifeline from <B c={NV.teal}>SEGA</B> saved it.</>],
  [497, 646, <>With <B c={NV.redSoft}>ONE MONTH</B> of payroll left, its last chip sold a <B>MILLION</B> units in four months.</>],
  [661, 812, <>In 2006, it taught <B>GAMING</B> chips to do <B c={NV.teal}>SCIENCE</B> — years before AI arrived.</>],
  [828, 957, <>When AI exploded, Nvidia owned the tools. <B c={NV.greenHi}>FIVE TRILLION DOLLARS.</B></>],
  [974, 1047, <>Luck — or the greatest <B c={NV.greenHi}>LONG GAME</B> ever?</>],
  [1086, 1171, <>Subscribe for more stories with <B>On Top Documentary</B></>],
];

export const NvidiaShort: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const drift = prog(f, 0, 1188);
  return (
    <AbsoluteFill style={{ background: NV.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)` }}>
        <Dots />
        <Orb size={820} color="rgba(118,185,0,0.55)" drift={{ x: 54, y: 26, durSec: 27 }} style={{ top: -300, left: -240 }} opacity={0.3} />
        <Orb size={700} color="rgba(57,208,196,0.4)" drift={{ x: -44, y: -30, durSec: 33 }} style={{ bottom: -280, right: -200 }} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(183,224,74,0.55)" />
      </div>
      <Sequence from={0} durationInFrames={177}><S1 /></Sequence>
      <Sequence from={177} durationInFrames={157}><S2 /></Sequence>
      <Sequence from={334} durationInFrames={158}><S3 /></Sequence>
      <Sequence from={492} durationInFrames={166}><S4 /></Sequence>
      <Sequence from={658} durationInFrames={163}><S5 /></Sequence>
      <Sequence from={821} durationInFrames={147}><S6 /></Sequence>
      <Sequence from={968} durationInFrames={220}><S7 /></Sequence>
      <div style={{ position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14 }}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 27, letterSpacing: 2, color: NV.ink }}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{ position: 'absolute', top: 58, right: 100, fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 25, letterSpacing: 3, color: NV.dim }}>NVIDIA</div>
      {CAPS.map(([a, b, el], i) => (
        <Caption key={i} startSec={a / 30} endSec={b / 30}>{el}</Caption>
      ))}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)' }} />
    </AbsoluteFill>
  );
};
