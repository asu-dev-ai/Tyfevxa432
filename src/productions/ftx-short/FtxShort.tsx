import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FX} from './theme';
import {Bill, CoinDot, Dice, FallingMoney, PersonDot, PrisonBars, rnd} from './art';
import {Crown} from '../nokia-short/art';
import {Caption, B} from '../../components/Caption';
import {Counter} from '../../components/Counter';
import {Dots, Motes, Orb, clamp01, easeOutCubic, lerp, prog} from '../../components/lib';
import '../../fonts';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const spring = (f: number, start: number, dur = 0.45) => easeOutCubic(clamp01((f / 30 - start) / dur));
const pop = (f: number, start: number) => {
  const t = clamp01((f / 30 - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.14, easeOutCubic(t / 0.7)) : mix(1.14, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};
const rise = (f: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / 30 - start) / dur));
  return {opacity: t, transform: `translateY(${(1 - t) * dist}px)`};
};
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';

const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = FX.cyan}) => (
  <div style={{display: 'inline-block', background: FX.panel, border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 29, letterSpacing: 3, padding: '11px 24px', borderRadius: 999}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.dim, size = 33}) => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 3.5, color, textAlign: 'center'}}>{children}</div>
);
const Stamp: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = FX.red, size = 62, style}) => (
  <div style={{display: 'inline-block', background: 'rgba(10,4,6,0.72)', border: `5px solid ${color}`, color: color === FX.red ? FX.redSoft : color, fontFamily: FF, fontWeight: 900, fontSize: size, letterSpacing: 3, padding: '14px 34px', borderRadius: 14, ...style}}>{children}</div>
);

/* ================= S1 HOOK 0.00–8.57 ================= */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const goneP = spring(f, 0.15, 0.5);
  return (
    <AbsoluteFill>
      <FallingMoney count={15} sinkAt={7.35} />
      {/* hero counter — lands with "billion dollars!" (~1.45s) */}
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: FB, fontSize: 205, lineHeight: 1, color: FX.ink, textShadow: '0 14px 44px rgba(0,0,0,0.7)', opacity: 1 - spring(f, 5.4, 1.4) * 0.25}}>
          <span style={{color: FX.gold}}>$</span>
          <Counter bare to={32} startSec={0.25} durSec={1.2} />
          <span style={{fontSize: 96, letterSpacing: 4, color: FX.gold}}> BILLION</span>
        </div>
        <div style={{marginTop: 6, opacity: goneP}}>
          <Label size={30} color={FX.dim}>THIRTY-TWO BILLION DOLLARS</Label>
        </div>
      </div>
      {/* GONE — IN JUST NINE DAYS (spoken 1.34–3.84) */}
      <div style={{position: 'absolute', top: 620, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: FB, fontSize: 168, lineHeight: 1, color: FX.red, textShadow: '0 0 70px rgba(229,72,77,0.45)', ...pop(f, 1.45)}}>GONE</div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 54, letterSpacing: 5, color: FX.ink, marginTop: 16, ...rise(f, 2.35)}}>IN JUST NINE DAYS</div>
      </div>
      {/* negation chips (spoken 4.22 / 5.56) — clean ✕ marks */}
      <div style={{position: 'absolute', top: 1050, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 999, padding: '13px 30px', ...pop(f, 4.22)}}>
          <span style={{color: FX.red, fontWeight: 900, fontSize: 34}}>✕</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 33, letterSpacing: 2, color: FX.ink}}>NOT LOST IN A CRASH</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 999, padding: '13px 30px', ...pop(f, 5.56)}}>
          <span style={{color: FX.red, fontWeight: 900, fontSize: 34}}>✕</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 33, letterSpacing: 2, color: FX.ink}}>NOT STOLEN AT GUNPOINT</span>
        </div>
      </div>
      {/* final slam (spoken "Just… gone." 7.54–8.12) */}
      <div style={{position: 'absolute', top: 1330, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: FB, fontSize: 104, letterSpacing: 6, color: FX.ink, opacity: clamp01((t - 7.5) / 0.18), transform: `scale(${1.35 - 0.35 * easeOutCubic(clamp01((t - 7.5) / 0.3))})`}}>
          JUST… <span style={{color: FX.red}}>GONE.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S2 THE EMPIRE 8.47–23.37 ================= */
const PortraitCard: React.FC<{img: string; name: string; role: string; from: number; side: 1 | -1; bobPhase: number}> = ({img, name, role, from, side, bobPhase}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const p = easeOutCubic(clamp01((t - from) / 0.55));
  const bob = Math.sin(t * 1.6 + bobPhase) * 7;
  return (
    <div style={{width: 408, opacity: p, transform: `translateX(${(1 - p) * side * 130}px) translateY(${bob}px)`}}>
      <div style={{borderRadius: 22, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', background: FX.panel}}>
        <Img src={staticFile(img)} style={{width: '100%', height: 408, objectFit: 'cover', display: 'block'}} />
        <div style={{padding: '16px 10px 18px', textAlign: 'center'}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 31, color: FX.ink, letterSpacing: 1}}>{name}</div>
          <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.cyan, letterSpacing: 3, marginTop: 4}}>{role}</div>
        </div>
      </div>
    </div>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const push = 1 + prog(t, 0, 14.9) * 0.08;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker>FTX · THE EMPIRE</Kicker>
      </div>
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, borderRadius: 24, overflow: 'hidden', border: `3px solid ${FX.cyanDim}`, boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(53,196,232,0.14)', ...rise(f, -0.02, 50)}}>
          <div style={{overflow: 'hidden', height: 500}}>
            <Img src={staticFile('ftx/ftx_empire.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block', transform: `scale(${push})`}} />
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 838, width: '100%', textAlign: 'center', ...rise(f, 0.75)}}>
        <Label size={31} color={FX.ink}>ONE OF THE BIGGEST CRYPTO EXCHANGES ON EARTH</Label>
      </div>
      <div style={{position: 'absolute', top: 930, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 34}}>
        <PortraitCard img="ftx/sbf.png" name="SAM BANKMAN-FRIED" role="FOUNDER" from={5.85} side={-1} bobPhase={0} />
        <PortraitCard img="ftx/gary_wang.png" name="GARY WANG" role="CO-FOUNDER" from={7.15} side={1} bobPhase={2.1} />
      </div>
      <div style={{position: 'absolute', top: 1470, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{background: 'rgba(245,197,24,0.10)', border: `3px solid ${FX.gold}`, borderRadius: 16, padding: '16px 34px', ...pop(f, 10.7)}}>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 38, color: FX.ink, letterSpacing: 1}}>$32 BILLION VALUATION</span>
          <span style={{fontFamily: FF, fontWeight: 700, fontSize: 28, color: FX.gold, letterSpacing: 2}}> · JAN 2022</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S3 ALAMEDA 23.27–35.87 ================= */
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const push = 1 + prog(t, 0, 12.6) * 0.07;
  const holeP = spring(f, 0.35, 2.2);
  const flowOn = spring(f, 6.4, 0.6);
  return (
    <AbsoluteFill>
      {/* the hole — a dark void growing behind the scene (spoken 23.56–25.58) */}
      <div style={{position: 'absolute', top: 830, left: '50%', width: 1050, height: 1050, marginLeft: -525, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,0,0,0.88) 30%, rgba(0,0,0,0) 68%)', transform: `scale(${holeP})`, opacity: holeP * 0.9}} />
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker color={FX.red}>BEHIND THE SCENES</Kicker>
      </div>
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, ...rise(f, -0.02, 50)}}>
          <div style={{borderRadius: 24, overflow: 'hidden', border: `3px solid #5A2430`, boxShadow: '0 30px 80px rgba(0,0,0,0.65)'}}>
            <div style={{overflow: 'hidden', height: 500}}>
              <Img src={staticFile('ftx/alameda.png')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: `scale(${push})`}} />
            </div>
          </div>
          <div style={{position: 'absolute', bottom: -30, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <div style={{background: '#160B10', border: `3px solid ${FX.red}`, borderRadius: 14, padding: '13px 30px', ...pop(f, 3.6)}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, color: FX.ink, letterSpacing: 1}}>ALAMEDA RESEARCH</span>
              <span style={{fontFamily: FF, fontWeight: 700, fontSize: 27, color: FX.redSoft, letterSpacing: 2}}> · THE SISTER COMPANY</span>
            </div>
          </div>
        </div>
      </div>
      {/* money flow: FTX customers -> Alameda (spoken from ~29.6) */}
      <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0, opacity: flowOn}}>
        <div style={{width: 300, background: FX.panel, border: `3px solid ${FX.cyanDim}`, borderRadius: 16, padding: '18px 8px', textAlign: 'center'}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.cyan}}>FTX</div>
          <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.dim, letterSpacing: 2, marginTop: 3}}>CUSTOMERS' MONEY</div>
        </div>
        <div style={{position: 'relative', width: 240, height: 60}}>
          <svg width={240} height={60} style={{position: 'absolute', top: 0, left: 0}}>
            <line x1={6} y1={30} x2={222} y2={30} stroke={FX.gold} strokeWidth={4} strokeDasharray="10 9" opacity={0.75} />
            <path d="M222 18 L240 30 L222 42 Z" fill={FX.gold} />
          </svg>
          {[0, 1, 2].map((k) => {
            const cyc = ((t * 0.55 + k / 3) % 1) * 205 + 8;
            return (
              <div key={k} style={{position: 'absolute', left: cyc, top: 13}}>
                <CoinDot size={34} />
              </div>
            );
          })}
        </div>
        <div style={{width: 300, background: '#160B10', border: `3px solid ${FX.red}`, borderRadius: 16, padding: '18px 8px', textAlign: 'center'}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.redSoft}}>ALAMEDA</div>
          <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.dim, letterSpacing: 2, marginTop: 3}}>SECRET ACCOUNT</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1210, width: '100%', textAlign: 'center', ...rise(f, 8.0)}}>
        <Label size={32} color={FX.ink}>CUSTOMER MONEY — MOVED IN SECRET</Label>
      </div>
      <div style={{position: 'absolute', top: 1330, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, background: FX.panel, border: `3px solid ${FX.amber}`, borderRadius: 16, padding: '16px 30px', ...pop(f, 9.6)}}>
          <Dice size={46} />
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, color: FX.ink, letterSpacing: 1}}>GAMBLED ON RISKY BETS</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S4 COINDESK REVEAL 35.77–45.77 ================= */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const hl = spring(f, 5.15, 1.9); // highlight sweep (spoken FTT line 40.86+)
  const coinP = spring(f, 6.85, 0.6);
  const lines: Array<[string, number]> = [
    ['LEAKED BALANCE SHEET:', 3.15],
    ["ALAMEDA'S FORTUNE RESTS", 3.75],
    ["ON FTT — FTX'S OWN TOKEN", 4.35],
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker color={FX.amber}>THE REVEAL</Kicker>
      </div>
      {/* our own recreated news card — built in code, not a screenshot */}
      <div style={{position: 'absolute', top: 310, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: FX.paper, borderRadius: 20, overflow: 'hidden', boxShadow: '0 34px 90px rgba(0,0,0,0.65)', ...rise(f, -0.02, 54)}}>
          <div style={{background: '#101014', padding: '22px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 46, color: '#FFFFFF', letterSpacing: 0.5}}>CoinDesk</span>
            <span style={{fontFamily: FF, fontWeight: 700, fontSize: 22, color: FX.amber, letterSpacing: 3}}>CRYPTO NEWS</span>
          </div>
          <div style={{padding: '30px 38px 36px'}}>
            <div style={{display: 'inline-block', background: '#101014', color: '#FFF', fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: '8px 18px', borderRadius: 8, ...pop(f, 1.1)}}>NOVEMBER 2, 2022</div>
            <div style={{marginTop: 26}}>
              {lines.map(([txt, at], i) => (
                <div key={i} style={{fontFamily: FF, fontWeight: 900, fontSize: 47, lineHeight: 1.22, color: FX.paperInk, ...rise(f, at, 30, 0.4)}}>{txt}</div>
              ))}
            </div>
            {/* article body: abstract lines, two highlighted */}
            <div style={{marginTop: 30, position: 'relative'}}>
              {[92, 100, 84, 100, 68].map((w, i) => (
                <div key={i} style={{height: 15, borderRadius: 7, width: `${w}%`, background: '#C9C4B8', marginBottom: 13, opacity: spring(f, 4.6 + i * 0.12, 0.3)}} />
              ))}
              <div style={{position: 'absolute', top: 54, left: -8, height: 41, width: `${hl * 88}%`, background: 'rgba(245,197,24,0.5)', borderRadius: 6}} />
              <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 12, marginTop: 2}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: FX.paperInk}}>…held mostly in</span>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: '#8A6508', background: 'rgba(245,197,24,0.55)', padding: '2px 12px', borderRadius: 6}}>FTT TOKENS</span>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: FX.paperInk}}>issued by FTX…</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* FTT coin card slides in over the article (spoken "FTT" 42.6) */}
      <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: 330, height: 330, borderRadius: '50%', overflow: 'hidden', border: `5px solid ${FX.gold}`, boxShadow: '0 26px 70px rgba(0,0,0,0.7), 0 0 54px rgba(245,197,24,0.25)', opacity: coinP, transform: `translateY(${(1 - coinP) * 90}px) rotate(${Math.sin(t * 1.3) * 4}deg) scale(${0.7 + 0.3 * coinP})`}}>
          <Img src={staticFile('ftx/ftt_coin.png')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
        </div>
        <div style={{marginTop: 18, opacity: coinP}}>
          <Label size={30} color={FX.gold}>FTT — A TOKEN FTX INVENTED ITSELF</Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S5 CZ · PANIC · THE RUN 45.67–59.67 ================= */
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  // FTT price line: polyline drawn downward 49.5–51.4 abs = local 3.85–5.75; dot rides the tip (G1)
  const pts: Array<[number, number]> = [[30, 46], [170, 60], [300, 42], [430, 78], [545, 130], [660, 205], [790, 268], [880, 292]];
  const path = 'M' + pts.map((p) => p.join(' ')).join(' L');
  const drawP = prog(t, 3.85, 1.9);
  const total = 8 - 1;
  const segFloat = drawP * total;
  const si = Math.min(total - 1, Math.floor(segFloat));
  const frac = segFloat - si;
  const dotX = mix(pts[si][0], pts[si + 1][0], frac);
  const dotY = mix(pts[si][1], pts[si + 1][1], frac);
  const drain = (i: number) => 1 - easeOutCubic(clamp01((t - (7.45 + i * 0.14)) / 0.85)) * 0.93;
  const walked = spring(f, 10.95, 0.4);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker color={FX.gold}>NOVEMBER 6, 2022</Kicker>
      </div>
      {/* our own recreated tweet-style card */}
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: '#0D1420', border: `3px solid ${FX.panelEdge}`, borderRadius: 22, padding: '28px 34px', boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', ...rise(f, -0.02, 50)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{width: 104, height: 104, borderRadius: '50%', overflow: 'hidden', border: `3px solid ${FX.gold}`, flexShrink: 0}}>
              <Img src={staticFile('ftx/cz.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%', display: 'block'}} />
            </div>
            <div>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 37, color: FX.ink}}>Changpeng Zhao <span style={{color: FX.cyan, fontSize: 28}}>◆</span></div>
              <div style={{fontFamily: FF, fontWeight: 600, fontSize: 27, color: FX.dim}}>@cz_binance · Binance CEO</div>
            </div>
          </div>
          <div style={{marginTop: 24, fontFamily: FF, fontWeight: 700, fontSize: 40, lineHeight: 1.35, color: FX.ink, ...rise(f, 0.65, 26)}}>
            Binance will liquidate its <span style={{color: FX.gold}}>entire FTT position</span> — all of it.
          </div>
        </div>
      </div>
      {/* FTT price collapse chart */}
      <div style={{position: 'absolute', top: 700, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 20, padding: '22px 10px 12px', boxSizing: 'border-box', ...rise(f, 3.4, 40)}}>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '0 26px 6px'}}>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 2, color: FX.dim}}>FTT PRICE</span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: FX.redSoft}}>▼ COLLAPSING</span>
          </div>
          <svg width={900} height={320} viewBox="0 0 900 320">
            {[70, 150, 230, 300].map((y) => (
              <line key={y} x1={16} y1={y} x2={884} y2={y} stroke="#22304A" strokeWidth={1.5} />
            ))}
            <path d={path} fill="none" stroke={FX.red} strokeWidth={6} strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={(1 - drawP) * 100} />
            {drawP > 0 && <circle cx={dotX} cy={dotY} r={13} fill={FX.redSoft} stroke="#fff" strokeWidth={3.5} />}
          </svg>
          <div style={{position: 'absolute', top: 118, right: 44, transform: 'rotate(-7deg)', opacity: clamp01((t - 6.05) / 0.15)}}>
            <div style={{transform: `scale(${1.4 - 0.4 * easeOutCubic(clamp01((t - 6.05) / 0.28))})`}}>
              <Stamp size={58}>PANIC!</Stamp>
            </div>
          </div>
        </div>
      </div>
      {/* the run: withdrawal bars drain (spoken 53.08–54.76 = local 7.4–9.1) */}
      <div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: FX.panel2, border: `3px solid ${FX.panelEdge}`, borderRadius: 20, padding: '24px 34px', boxSizing: 'border-box', ...rise(f, 7.3, 40)}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 31, color: FX.ink, letterSpacing: 1}}>CUSTOMERS RUSH TO WITHDRAW</span>
            <div style={{display: 'flex', gap: 5}}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{transform: `translateY(${Math.abs(Math.sin(t * 6.5 + i * 1.2)) * -7}px)`}}>
                  <PersonDot size={30} color={FX.cyan} />
                </div>
              ))}
            </div>
          </div>
          <div style={{marginTop: 18, display: 'flex', flexDirection: 'column', gap: 11}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{height: 17, borderRadius: 8, background: '#1B2740', overflow: 'hidden'}}>
                <div style={{width: `${Math.max(4, drain(i) * 100)}%`, height: '100%', background: i === 2 ? FX.red : FX.cyan, borderRadius: 8}} />
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* rescue promised, then walked away (spoken 54.84 / 56.62 = local 9.2 / 11.0) */}
      <div style={{position: 'absolute', top: 1408, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', ...pop(f, 9.25)}}>
          <div style={{background: 'rgba(245,197,24,0.10)', border: `3px solid ${FX.gold}`, borderRadius: 16, padding: '15px 32px', opacity: 1 - walked * 0.94}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 35, color: FX.ink}}>BINANCE PROMISES A RESCUE</span>
          </div>
          <div style={{position: 'absolute', inset: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: walked, transform: `scale(${0.7 + 0.3 * walked}) rotate(-4deg)`}}>
            <span style={{background: '#0D0508', border: `4px solid ${FX.red}`, color: FX.redSoft, fontFamily: FF, fontWeight: 900, fontSize: 33, letterSpacing: 1, padding: '12px 26px', borderRadius: 12, whiteSpace: 'nowrap'}}>✕ WALKED AWAY — A DAY LATER</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S6 BANKRUPTCY 59.57–66.87 ================= */
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const dark = prog(t, 0.45, 2.1); // tower lights die (spoken from 59.98)
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker color={FX.red}>NOVEMBER 11, 2022</Kicker>
      </div>
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, ...rise(f, -0.02, 50)}}>
          <div style={{borderRadius: 24, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`, boxShadow: '0 30px 80px rgba(0,0,0,0.65)'}}>
            <div style={{overflow: 'hidden', height: 520}}>
              <Img src={staticFile('ftx/ftx_empire.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block', filter: `grayscale(${dark * 0.85}) brightness(${1 - dark * 0.5})`, transform: `scale(${1 + prog(t, 0, 7.3) * 0.05})`}} />
            </div>
          </div>
          <div style={{position: 'absolute', top: 190, left: 0, width: '100%', textAlign: 'center', transform: 'rotate(-5deg)', opacity: clamp01((t - 2.8) / 0.15)}}>
            <div style={{display: 'inline-block', transform: `scale(${1.45 - 0.45 * easeOutCubic(clamp01((t - 2.8) / 0.3))})`}}>
              <Stamp size={76}>BANKRUPTCY</Stamp>
            </div>
          </div>
          <div style={{position: 'absolute', bottom: -28, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 12, padding: '10px 26px', ...pop(f, 0.85)}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: FX.dim}}>FILED FOR CHAPTER 11 · NOV 11, 2022</span>
            </div>
          </div>
        </div>
      </div>
      {/* the hole (spoken 63.62–66.42 = local 4.05–6.85) */}
      <div style={{position: 'absolute', top: 990, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 400, height: 400}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle, #000 52%, rgba(0,0,0,0.55) 74%, rgba(0,0,0,0) 100%)', transform: `scale(${spring(f, 4.0, 1.6)})`}} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontFamily: FB, fontSize: 118, color: FX.redSoft, textShadow: '0 8px 34px rgba(0,0,0,0.9)'}}>
              $<Counter bare to={8} startSec={4.15} durSec={2.1} />
              <span style={{fontSize: 54}}>B</span>
            </div>
          </div>
        </div>
        <div style={{marginTop: 6, ...rise(f, 4.05)}}>
          <Label size={32} color={FX.ink}>THE HOLE IN ITS ACCOUNTS</Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S7 ARREST → PRISON 66.77–78.57 ================= */
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const grey = prog(t, 2.6, 1.6); // colour drains after the arrest
  const barsP = easeOutCubic(clamp01((t - 9.15) / 0.55));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker color={FX.red}>THE FALL</Kicker>
      </div>
      {/* SBF card */}
      <div style={{position: 'absolute', top: 330, left: 56, width: 452, ...rise(f, -0.02, 50)}}>
        <div style={{borderRadius: 22, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`, boxShadow: '0 26px 70px rgba(0,0,0,0.6)', background: FX.panel}}>
          <Img src={staticFile('ftx/sbf.png')} style={{width: '100%', height: 470, objectFit: 'cover', display: 'block', filter: `grayscale(${grey * 0.9}) brightness(${1 - grey * 0.18})`}} />
          <div style={{padding: '15px 8px 17px', textAlign: 'center'}}>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 29, color: FX.ink}}>SAM BANKMAN-FRIED</div>
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 20}}>
          <div style={{background: '#160B10', border: `3px solid ${FX.red}`, borderRadius: 999, padding: '11px 26px', ...pop(f, 2.6)}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 29, color: FX.redSoft, letterSpacing: 1}}>ARRESTED · BAHAMAS</span>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: 12, opacity: spring(f, 2.75, 0.4)}}>
          <Label size={25}>DECEMBER 2022</Label>
        </div>
      </div>
      {/* right column: conviction, then the sentence */}
      <div style={{position: 'absolute', top: 330, left: 548, width: 476}}>
        <div style={{transform: 'rotate(-4deg)', textAlign: 'center', opacity: clamp01((t - 5.2) / 0.15)}}>
          <div style={{display: 'inline-block', transform: `scale(${1.4 - 0.4 * easeOutCubic(clamp01((t - 5.2) / 0.3))})`}}>
            <Stamp size={44}>CONVICTED OF FRAUD</Stamp>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: 14, opacity: spring(f, 5.45, 0.4)}}>
          <Label size={25}>NOVEMBER 2023 · ALL SEVEN COUNTS</Label>
        </div>
        {/* cell panel with bars (slam at "twenty-five years" 76.8 = local 10.05) */}
        <div style={{position: 'relative', marginTop: 36, height: 560, borderRadius: 22, overflow: 'hidden', border: `3px solid ${FX.panelEdge}`, background: 'linear-gradient(180deg, #0A0E18, #131A2C)', ...rise(f, 6.9, 46)}}>
          <div style={{position: 'absolute', inset: 0, opacity: 0.5, background: 'radial-gradient(ellipse at 50% 0%, rgba(53,196,232,0.13), rgba(0,0,0,0) 60%)'}} />
          <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', padding: '0 18px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: FB, fontSize: 116, lineHeight: 1, color: FX.ink, opacity: clamp01((t - 10.0) / 0.2), transform: `scale(${1.3 - 0.3 * easeOutCubic(clamp01((t - 10.0) / 0.32))})`}}>
              25 <span style={{fontSize: 58, color: FX.gold}}>YEARS</span>
            </div>
            <div style={{marginTop: 14, opacity: spring(f, 10.35, 0.4), fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 2, color: FX.redSoft}}>
              IN PRISON · MARCH 2024
            </div>
          </div>
          <PrisonBars w={476} h={560} p={barsP} sway={Math.sin(t * 0.9) * 3} />
        </div>
      </div>
      {/* the fall, on one line — fills the lower scene with the story's spine */}
      <div style={{position: 'absolute', top: 1255, left: 0, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, ...rise(f, 6.9, 40)}}>
        {[['2019', 'FOUNDED', FX.cyan], ['JAN 2022', '$32B PEAK', FX.gold], ['NOV 2022', 'BANKRUPT', FX.redSoft], ['2024', 'PRISON', FX.redSoft]].map(([d, l, c], i) => (
          <React.Fragment key={i}>
            {i > 0 && <div style={{width: 26, height: 3, background: FX.panelEdge}} />}
            <div style={{textAlign: 'center', background: FX.panel, border: `2px solid ${FX.panelEdge}`, borderRadius: 12, padding: '10px 16px', ...pop(f, 7.05 + i * 0.35)}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: c as string}}>{d}</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 19, color: FX.dim, letterSpacing: 1.5, marginTop: 2}}>{l}</div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ================= S8 THE QUESTION + OUTRO 78.47–89.0 ================= */
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const plate = spring(f, 7.25, 0.6);
  return (
    <AbsoluteFill>
      {/* dimmed empire behind the question */}
      <div style={{position: 'absolute', top: 240, width: '100%', display: 'flex', justifyContent: 'center', opacity: 0.34}}>
        <div style={{width: 860, height: 470, borderRadius: 24, overflow: 'hidden', transform: `translateY(${Math.sin(t * 0.7) * 8}px)`}}>
          <Img src={staticFile('ftx/ftx_empire.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', display: 'block', filter: 'grayscale(0.55) brightness(0.75)'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 790, width: '100%', textAlign: 'center', padding: '0 64px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 66, lineHeight: 1.18, color: FX.ink}}>
          <span style={{display: 'block', ...rise(f, 0.35)}}>IF A GIANT THIS BIG</span>
          <span style={{display: 'block', ...rise(f, 1.85)}}>CAN FALL IN NINE DAYS —</span>
          <span style={{display: 'block', color: FX.gold, ...rise(f, 5.25)}}>WHERE IS YOUR MONEY REALLY SAFE?</span>
        </div>
      </div>
      {/* nine days — nine ticks flipping red (spoken 80.28–83.24 = local 1.8–4.8) */}
      <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', gap: 13}}>
        {Array.from({length: 9}, (_, i) => {
          const p = clamp01((t - (1.85 + i * 0.32)) / 0.2);
          return (
            <div key={i} style={{width: 74, height: 74, borderRadius: 13, border: `3px solid ${p > 0.5 ? FX.red : FX.panelEdge}`, background: p > 0.5 ? 'rgba(229,72,77,0.16)' : FX.panel, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + Math.sin(Math.min(1, p) * Math.PI) * 0.22})`, fontFamily: FB, fontSize: 40, color: p > 0.5 ? FX.redSoft : FX.dim}}>
              {i + 1}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1258, width: '100%', textAlign: 'center', opacity: spring(f, 2.0, 0.5)}}>
        <Label size={27}>NINE DAYS — ALL IT TOOK</Label>
      </div>
      {/* end plate — rises WITH the spoken subscribe line (85.98); the caption
          carries the subscribe text, so the plate stays clear of the caption zone */}
      <div style={{position: 'absolute', top: 1368, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: plate, transform: `translateY(${(1 - plate) * 56}px)`}}>
        <div style={{position: 'relative', width: 150, height: 150}}>
          <svg width={150} height={150} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={45} fill="rgba(53,196,232,0.14)" stroke={FX.cyan} strokeWidth={2.5} />
            <path d="M 40 33 L 68 50 L 40 67 Z" fill={FX.ink} />
          </svg>
          <div style={{position: 'absolute', top: -30, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <Crown width={74} drawP={1} fillP={0.9} />
          </div>
        </div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 46, color: FX.ink, letterSpacing: 3, marginTop: 18}}>ON TOP DOCUMENTARY</div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= captions — sentence windows = TRUE speech onsets/ends measured on the locked VO file (silencedetect −50 dB, 2026-12-08 sync fix; the earlier ASR windows wandered −0.51…+0.14 s vs the actual speech) ================= */
const CAPS: Array<[number, number, React.ReactNode]> = [
  [0.0, 1.31, <>Thirty-two <B>BILLION</B> dollars!</>],
  [1.34, 3.69, <>Gone… in just <B>NINE DAYS</B>.</>],
  [4.02, 5.33, <>Not lost in a crash.</>],
  [5.48, 7.27, <>Not stolen at gunpoint.</>],
  [7.68, 8.26, <>Just… <B>GONE</B>.</>],
  [8.57, 12.3, <>This was <B>FTX</B> — one of the biggest crypto exchanges on Earth.</>],
  [12.66, 16.49, <>Founded in <B>2019</B> by <B>Sam Bankman-Fried</B> and <B>Gary Wang</B>,</>],
  [16.78, 18.55, <>it won the trust of millions.</>],
  [18.82, 23.23, <>By early <B>2022</B>, it was one of the most valuable companies in crypto.</>],
  [23.54, 25.39, <>But behind the scenes, there was a <B>HOLE</B>.</>],
  [25.92, 28.96, <>FTX had a sister company called <B>Alameda Research</B> —</>],
  [29.26, 33.65, <>and Alameda had secretly been taking money that belonged to <B>FTX customers</B> to gamble on risky bets.</>],
  [35.96, 40.41, <>On <B>November 2, 2022</B>, CoinDesk blew it open:</>],
  [40.65, 45.51, <>Alameda's fortune rested on <B>FTT</B> — a token FTX invented itself.</>],
  [46.04, 51.39, <>Four days later, Binance boss <B>Changpeng Zhao</B> announced he was dumping <B>ALL</B> of his FTT.</>],
  [51.68, 52.3, <><B>PANIC!</B></>],
  [52.57, 54.45, <>Customers rushed to pull their money out.</>],
  [54.75, 59.35, <>Binance promised a rescue — then <B>walked away</B> a day later, after seeing the books.</>],
  [59.86, 63.14, <>On <B>November 11</B>, FTX filed for <B>BANKRUPTCY</B>.</>],
  [63.44, 66.97, <>The hole in its accounts was around <B>EIGHT BILLION</B> dollars.</>],
  [67.27, 70.57, <>One month later, Bankman-Fried was <B>arrested</B> in the Bahamas.</>],
  [70.97, 73.32, <>A year later, he was convicted of <B>FRAUD</B>.</>],
  [73.73, 78.32, <>In <B>March 2024</B>, he was sentenced to <B>TWENTY-FIVE YEARS</B> in prison.</>],
  [78.62, 79.9, <>So here is the question:</>],
  [80.24, 85.48, <>If a giant this big can fall in nine days, <B>where is your money really safe?</B></>],
  [85.94, 88.55, <>Subscribe for more stories with <B>On Top Documentary</B></>],
];

const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 880}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 760}, {size: 5, top: 1200, left: 150}, {size: 4, top: 1450, left: 900},
  {size: 6, top: 1620, left: 420}, {size: 4, top: 300, left: 560}, {size: 5, top: 1080, left: 980},
  {size: 4, top: 1750, left: 700}, {size: 5, top: 560, left: 60}, {size: 4, top: 1330, left: 640},
];

export const FtxShort: React.FC = () => {
  const f = useCurrentFrame();
  const drift = prog(f, 0, 2670);
  return (
    <AbsoluteFill style={{background: FX.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`}}>
        <Dots />
        <Orb size={840} color="rgba(53,196,232,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.26} />
        <Orb size={720} color="rgba(229,72,77,0.35)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(53,196,232,0.5)" />
      </div>
      <Sequence from={0} durationInFrames={257}><S1 /></Sequence>
      <Sequence from={254} durationInFrames={447}><S2 /></Sequence>
      <Sequence from={698} durationInFrames={378}><S3 /></Sequence>
      <Sequence from={1073} durationInFrames={300}><S4 /></Sequence>
      <Sequence from={1370} durationInFrames={420}><S5 /></Sequence>
      <Sequence from={1787} durationInFrames={219}><S6 /></Sequence>
      <Sequence from={2003} durationInFrames={354}><S7 /></Sequence>
      <Sequence from={2354} durationInFrames={316}><S8 /></Sequence>
      <div style={{position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>FTX</div>
      {CAPS.map(([a, b, el], i) => (
        <Caption key={i} startSec={a} endSec={b}>{el}</Caption>
      ))}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
