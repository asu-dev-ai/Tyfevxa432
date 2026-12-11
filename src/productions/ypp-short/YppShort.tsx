import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FX} from '../ftx-short/theme';
import {AiChip, ClockIcon, CloneCard, PersonIcon, PlayBadge, Runner, ShieldCheck, ShortsGlyph, Toggle, FlagIcon} from './art';
import {Crown} from '../nokia-short/art';
import {Caption, B, R} from '../../components/Caption';
import {Counter} from '../../components/Counter';
import {Dots, Motes, Orb, clamp01, easeInOutQuad, easeOutCubic, fmtInt, lerp, prog} from '../../components/lib';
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
const slam = (f: number, start: number) => {
  const t = clamp01((f / 30 - start) / 0.15);
  return {opacity: t, transform: `scale(${1.45 - 0.45 * easeOutCubic(clamp01((f / 30 - start) / 0.3))}) rotate(-5deg)`};
};
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';

/** Slow cinematic push-in wrapper — keeps every hold beat alive (the FTX
 * card-hold lesson: a perfectly still card reads as a freeze). */
const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.05, children}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const s = 1 + prog(t, 0, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};

const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = FX.cyan}) => (
  <div style={{display: 'inline-block', background: FX.panel, border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 29, letterSpacing: 3, padding: '11px 24px', borderRadius: 999}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.dim, size = 33}) => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 3.5, color, textAlign: 'center'}}>{children}</div>
);
const Stamp: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.red, size = 62}) => (
  <div style={{display: 'inline-block', background: 'rgba(10,4,6,0.78)', border: `5px solid ${color}`, color: color === FX.red ? FX.redSoft : color, fontFamily: FF, fontWeight: 900, fontSize: size, letterSpacing: 3, padding: '12px 30px', borderRadius: 14, whiteSpace: 'nowrap'}}>{children}</div>
);
const CrossBadge: React.FC<{size?: number}> = ({size = 44}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: FX.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 900, fontSize: size * 0.58, lineHeight: 1, boxShadow: '0 8px 22px rgba(0,0,0,0.5)'}}>✕</div>
);

/* ================= S1 HOOK 0.00–11.35 ================= */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const push = 1 + prog(t, 0, 11.35) * 0.045;
  const slammed = prog(t, 2.78, 0.55); // target 4,000 -> 8,000: fill fraction 1 -> 0.5
  const fillFrac = t < 2.78 ? easeOutCubic(prog(t, 0.35, 2.25)) : mix(1, 0.5, easeInOutQuad(slammed));
  const shake = t > 2.78 && t < 3.2 ? Math.sin((t - 2.78) * 55) * 7 * (1 - (t - 2.78) / 0.42) : 0;
  const clockDeg = Math.max(0, t - 2.8) * 150;
  return (
    <AbsoluteFill>
      <Push dur={11.35} amt={0.03}>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker>YOUTUBE PARTNER PROGRAM</Kicker>
      </div>
      {/* recreated Studio monetization card */}
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', transform: `scale(${push}) translateX(${shake}px)`, boxSizing: 'border-box', ...rise(f, -0.02, 50)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '24px 34px 0'}}>
            <PlayBadge size={52} />
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 34, color: FX.ink, letterSpacing: 1}}>STUDIO · MONETIZATION</div>
            <div style={{marginLeft: 'auto', fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.dim, letterSpacing: 2}}>YOUR CHANNEL</div>
          </div>
          <div style={{padding: '26px 34px 34px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2.5, color: FX.dim}}>WATCH HOURS · 365 DAYS</span>
              <span style={{fontFamily: FB, fontSize: 74, color: FX.ink, fontVariantNumeric: 'tabular-nums'}}>
                <Counter bare to={4000} startSec={0.35} durSec={2.25} />
                <span style={{color: slammed > 0.5 ? FX.redSoft : FX.dim, fontSize: 52}}> / {slammed > 0.5 ? '8,000' : '4,000'}</span>
              </span>
            </div>
            <div style={{marginTop: 14, height: 40, borderRadius: 20, background: '#1B2740', overflow: 'hidden', position: 'relative'}}>
              <div style={{width: `${fillFrac * 100}%`, height: '100%', background: slammed > 0.5 ? FX.amber : FX.money, borderRadius: 20}} />
            </div>
            <div style={{marginTop: 22, display: 'flex', alignItems: 'center', gap: 16, minHeight: 62}}>
              {slammed <= 0.5 ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 12, ...pop(f, 2.55)}}>
                  <span style={{color: FX.money, fontWeight: 900, fontSize: 36}}>✓</span>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.money}}>ELIGIBLE — TARGET HIT</span>
                </div>
              ) : (
                <div style={{display: 'flex', alignItems: 'center', gap: 12, ...pop(f, 2.85)}}>
                  <span style={{color: FX.redSoft, fontWeight: 900, fontSize: 36}}>✕</span>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.redSoft}}>TARGET MOVED — HALFWAY THERE</span>
                </div>
              )}
              <div style={{marginLeft: 'auto', ...pop(f, 2.85)}}>
                <div style={{background: FX.red, color: '#fff', fontFamily: FB, fontSize: 54, padding: '2px 20px', borderRadius: 12, transform: 'rotate(4deg)'}}>×2</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* hook line */}
      <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 47, letterSpacing: 3, color: FX.ink, ...rise(f, 0.85)}}>GETTING MONETIZED JUST GOT</div>
        <div style={{fontFamily: FB, fontSize: 150, lineHeight: 1.05, color: FX.red, textShadow: '0 0 70px rgba(229,72,77,0.4)', ...pop(f, 2.82)}}>2× HARDER</div>
      </div>
      {/* calendar + finish line (spoken from 5.0) */}
      <div style={{position: 'absolute', top: 1130, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 36, alignItems: 'stretch'}}>
        <div style={{width: 400, background: FX.paper, borderRadius: 18, overflow: 'hidden', boxShadow: '0 26px 70px rgba(0,0,0,0.6)', ...rise(f, 5.0, 50)}}>
          <div style={{background: '#B02020', color: '#fff', fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 4, textAlign: 'center', padding: '12px 0'}}>FEBRUARY 2027</div>
          <div style={{textAlign: 'center', padding: '10px 0 4px', position: 'relative'}}>
            <span style={{fontFamily: FB, fontSize: 130, color: FX.paperInk, lineHeight: 1}}>1</span>
            <div style={{position: 'absolute', top: 6, left: '50%', marginLeft: -58, width: 116, height: 116, borderRadius: '50%', border: `6px solid ${FX.red}`, opacity: spring(f, 5.5, 0.3), transform: `scale(${1.25 - 0.25 * spring(f, 5.5, 0.3)})`}} />
          </div>
          <div style={{textAlign: 'center', paddingBottom: 16, fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.paperDim}}>NEW RULES BEGIN</div>
        </div>
        <div style={{width: 452, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, ...rise(f, 5.35, 40)}}>
            <ClockIcon size={58} handDeg={clockDeg} />
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 33, color: FX.ink, letterSpacing: 1}}>THE CLOCK IS RUNNING</span>
          </div>
          <div style={{...rise(f, 5.7, 40)}}>
            <div style={{display: 'flex', gap: 5}}>
              {Array.from({length: 12}, (_, i) => (
                <div key={i} style={{flex: 1, height: 26, background: i % 2 ? FX.ink : '#0A0D16', border: '2px solid #39445E', transform: `skewX(${-12 + Math.sin(t * 3 + i) * 3}deg)`}} />
              ))}
            </div>
            <div style={{marginTop: 12, fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2.5, color: FX.dim}}>THE FINISH LINE MOVES</div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1470, width: '100%', textAlign: 'center'}}>
        <div style={{display: 'inline-block', background: 'rgba(240,161,60,0.12)', border: `3px solid ${FX.amber}`, borderRadius: 999, padding: '14px 34px', ...pop(f, 8.65)}}>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 33, letterSpacing: 2, color: FX.amber}}>MOST CREATORS HAVE NO IDEA</span>
        </div>
      </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= S2 UPDATE 1 — THE BAR DOUBLES 11.27–35.46 ================= */
const ReqRow: React.FC<{icon: React.ReactNode; label: string; children: React.ReactNode; from: number}> = ({icon, label, children, from}) => {
  const f = useCurrentFrame();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '17px 0', ...rise(f, from, 36, 0.45)}}>
      <div style={{width: 62, display: 'flex', justifyContent: 'center'}}>{icon}</div>
      <div style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: FX.dim, width: 300}}>{label}</div>
      <div style={{marginLeft: 'auto', fontFamily: FB, fontSize: 84, color: FX.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{children}</div>
    </div>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const strike = prog(t, 13.35, 1.25);
  return (
    <AbsoluteFill>
      <Push dur={24.2} amt={0.05}>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, 0.2)}}>
        <Kicker color={FX.gold}>UPDATE 1 · THE BAR DOUBLES</Kicker>
      </div>
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', boxSizing: 'border-box', ...rise(f, 0.05, 50)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '22px 32px 4px'}}>
            <PlayBadge size={44} />
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 29, color: FX.ink, letterSpacing: 1}}>PARTNER PROGRAM — REQUIREMENTS</div>
            <div style={{marginLeft: 'auto', ...pop(f, 1.15)}}>
              <div style={{background: 'rgba(229,72,77,0.16)', border: `2px solid ${FX.red}`, color: FX.redSoft, fontFamily: FF, fontWeight: 900, fontSize: 22, letterSpacing: 2, padding: '7px 14px', borderRadius: 9}}>FROM 1 FEB 2027</div>
            </div>
          </div>
          <div style={{padding: '2px 32px 0', fontFamily: FF, fontWeight: 700, fontSize: 22, letterSpacing: 2.5, color: FX.dim, ...rise(f, 0.7, 24)}}>FOR ADS + PREMIUM REVENUE SHARING</div>
          <div style={{padding: '6px 32px 22px'}}>
            <ReqRow icon={<PersonIcon size={48} />} label="SUBSCRIBERS" from={1.3}>
              <Counter bare to={1000} startSec={4.68} durSec={1.5} />
            </ReqRow>
            <div style={{height: 2, background: '#22304A'}} />
            <ReqRow icon={<ClockIcon size={48} handDeg={prog(t, 7.05, 1.8) * 720 + t * 36} />} label="WATCH HOURS · 365 DAYS" from={6.9}>
              <Counter bare to={8000} startSec={7.05} durSec={1.8} />
            </ReqRow>
            <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '2px 0', opacity: spring(f, 9.25, 0.4)}}>
              <div style={{flex: 1, height: 2, background: '#22304A'}} />
              <span style={{fontFamily: FB, fontSize: 40, color: FX.gold, letterSpacing: 4}}>— OR —</span>
              <div style={{flex: 1, height: 2, background: '#22304A'}} />
            </div>
            <ReqRow icon={<ShortsGlyph size={48} />} label="SHORTS VIEWS · 90 DAYS" from={9.4}>
              <Counter bare to={20000000} startSec={9.45} durSec={2.5} format={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1).replace(/\.0$/, '')}M` : fmtInt(v))} />
            </ReqRow>
          </div>
        </div>
      </div>
      {/* today's bar — struck through and stamped */}
      <div style={{position: 'absolute', top: 1052, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, background: FX.panel2, border: `3px dashed #3A4763`, borderRadius: 18, padding: '20px 32px', boxSizing: 'border-box', filter: `grayscale(${strike * 0.7})`, opacity: 1 - strike * 0.25, ...rise(f, 12.55, 40)}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2.5, color: FX.dim}}>TODAY'S BAR</span>
            <span style={{position: 'relative', fontFamily: FB, fontSize: 58, color: FX.ink}}>
              4,000 HRS · 10M VIEWS
              <span style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 6, background: FX.red, borderRadius: 3, transform: `scaleX(${strike})`, transformOrigin: 'left center'}} />
            </span>
          </div>
          <div style={{position: 'absolute', top: -26, right: 36, ...slam(f, 13.3)}}>
            <Stamp size={44}>DOUBLED</Stamp>
          </div>
        </div>
      </div>
      {/* deadline calendar + already-in chip */}
      <div style={{position: 'absolute', top: 1230, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 36, alignItems: 'center'}}>
        <div style={{width: 400, background: FX.paper, borderRadius: 18, overflow: 'hidden', boxShadow: '0 26px 70px rgba(0,0,0,0.6)', ...rise(f, 16.95, 50)}}>
          <div style={{background: '#B02020', color: '#fff', fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 4, textAlign: 'center', padding: '12px 0'}}>JANUARY 2027</div>
          <div style={{textAlign: 'center', padding: '8px 0 2px', position: 'relative'}}>
            <span style={{fontFamily: FB, fontSize: 124, color: FX.paperInk, lineHeight: 1}}>31</span>
            <div style={{position: 'absolute', top: 2, left: '50%', marginLeft: -66, width: 132, height: 118, borderRadius: '50%', border: `6px solid ${FX.red}`, opacity: spring(f, 17.35, 0.3), transform: `scale(${1.22 - 0.22 * spring(f, 17.35, 0.3)}) rotate(-3deg)`}} />
          </div>
          <div style={{textAlign: 'center', paddingBottom: 14, fontFamily: FF, fontWeight: 800, fontSize: 21, letterSpacing: 2, color: FX.paperDim}}>APPLY BY THIS DATE — OLD RULES COUNT</div>
        </div>
        <div style={{width: 420, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start'}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 40, color: FX.ink, ...rise(f, 20.7, 34)}}>Already in?</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(62,217,126,0.10)', border: `3px solid ${FX.money}`, borderRadius: 16, padding: '16px 26px', ...pop(f, 21.65)}}>
            <ShieldCheck size={52} />
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 1.5, color: FX.money}}>STATUS SAFE</span>
          </div>
          <div style={{fontFamily: FF, fontWeight: 700, fontSize: 25, color: FX.dim, letterSpacing: 1, ...rise(f, 22.1, 30)}}>Channels already in the Partner Program keep their status.</div>
        </div>
      </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= S3 UPDATE 2 — THE SHORTS FLOOR 35.37–58.13 ================= */
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  // gauge: piecewise views value (millions) across the beat
  const gauge = (() => {
    if (t < 5.55) return 3.4 + prog(t, 0.3, 5.25) * 0.4;
    if (t < 9.15) return 3.8 + easeOutCubic(prog(t, 5.55, 3.6)) * 6.2;
    if (t < 11.3) return 10;
    if (t < 12.9) return 10 - easeInOutQuad(prog(t, 11.3, 1.6)) * 3.8;
    if (t < 16.05) return 6.2;
    if (t < 17.7) return 6.2 + easeOutCubic(prog(t, 16.05, 1.65)) * 4.2;
    return 10.4;
  })();
  const fillPct = Math.min(100, (gauge / 10) * 100);
  const below = gauge < 9.95 && t > 11.3;
  const payOn = t < 10.2 || t >= 16.3;
  const winX = prog(t, 0.3, 21.8) * 62; // sliding 90-day window, % of track — slides the whole scene
  const beltX = -((t * 240) % 92);
  return (
    <AbsoluteFill>
      <Push dur={22.75} amt={0.05}>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, 0.2)}}>
        <Kicker color={FX.amber}>UPDATE 2 · THE SHORTS FLOOR</Kicker>
      </div>
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', boxSizing: 'border-box', ...rise(f, 0.05, 50)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '22px 32px 0'}}>
            <ShortsGlyph size={44} color={FX.amber} />
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 29, color: FX.ink, letterSpacing: 1}}>SHORTS REVENUE — CREATOR POOL</div>
          </div>
          {/* the old promise, stamped out */}
          <div style={{padding: '20px 32px 0'}}>
            <div style={{position: 'relative', display: 'inline-block', background: FX.panel2, border: `2px solid ${FX.panelEdge}`, borderRadius: 12, padding: '13px 24px', ...rise(f, 1.95, 34)}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.dim}}>QUALIFY ONCE, EARN FOREVER</span>
              <div style={{position: 'absolute', top: -20, right: -14, ...pop(f, 4.55)}}>
                <CrossBadge size={52} />
              </div>
            </div>
          </div>
          {/* rolling-90-days gauge */}
          <div style={{padding: '26px 32px 0'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 2.5, color: FX.dim}}>SHORTS VIEWS — ROLLING 90 DAYS</span>
              <span style={{fontFamily: FB, fontSize: 66, color: below ? FX.redSoft : FX.ink, fontVariantNumeric: 'tabular-nums'}}>{gauge.toFixed(1)}M</span>
            </div>
            <div style={{position: 'relative', marginTop: 12, height: 44, borderRadius: 22, background: '#1B2740', overflow: 'visible'}}>
              <div style={{width: `${fillPct}%`, height: '100%', borderRadius: 22, background: below ? FX.red : FX.money, overflow: 'hidden', opacity: below ? 0.78 + 0.22 * Math.sin(t * 6) : 1}} />
              <div style={{position: 'absolute', top: -10, bottom: -10, right: 0, width: 5, background: FX.gold, borderRadius: 3}} />
              <div style={{position: 'absolute', top: -38, right: -6, fontFamily: FF, fontWeight: 900, fontSize: 23, color: FX.gold, letterSpacing: 1}}>10M FLOOR</div>
              {/* sliding window bracket */}
              <div style={{position: 'absolute', top: -16, height: 76, left: `${winX}%`, width: '34%', border: `3px solid ${FX.cyan}`, borderRadius: 12, opacity: 0.55}} />
            </div>
            <div style={{marginTop: 14, display: 'flex', justifyContent: 'space-between'}}>
              <span style={{fontFamily: FF, fontWeight: 700, fontSize: 22, color: FX.cyan, letterSpacing: 2}}>◂ THE 90-DAY WINDOW NEVER STOPS MOVING ▸</span>
              {below ? <span style={{fontFamily: FF, fontWeight: 900, fontSize: 22, color: FX.redSoft, letterSpacing: 2}}>BELOW THE FLOOR</span> : null}
            </div>
          </div>
          {/* pay toggle */}
          <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 32px 28px'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink}}>SHORTS PAY</span>
            <Toggle on={payOn} />
            {payOn ? (
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.money}}>ON</span>
            ) : (
              <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.redSoft}}>OFF</span>
                <span style={{...pop(f, 10.35)}}><Stamp size={30}>PAUSED</Stamp></span>
              </span>
            )}
            <span style={{marginLeft: 'auto', ...pop(f, 11.45)}}>
              {below && !payOn ? <span style={{background: 'rgba(229,72,77,0.14)', border: `2px solid ${FX.red}`, color: FX.redSoft, fontFamily: FF, fontWeight: 900, fontSize: 22, letterSpacing: 2, padding: '8px 14px', borderRadius: 9}}>ONE WEAK SEASON</span> : null}
            </span>
          </div>
        </div>
      </div>
      {/* split row: long videos safe / pay returns */}
      <div style={{position: 'absolute', top: 1046, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 28}}>
        <div style={{width: 446, background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 18, padding: '20px 24px', boxSizing: 'border-box', ...rise(f, 13.3, 40)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <PlayBadge size={40} />
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: FX.ink, letterSpacing: 1}}>LONG VIDEOS</span>
            <span style={{marginLeft: 'auto', ...pop(f, 13.55)}}><ShieldCheck size={44} /></span>
          </div>
          <div style={{marginTop: 10, fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.money}}>SAFE — PAY UNAFFECTED</div>
        </div>
        <div style={{width: 446, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 18, padding: '20px 24px', boxSizing: 'border-box', ...rise(f, 13.45, 40)}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: FX.ink, letterSpacing: 1}}>CROSS 10M AGAIN…</div>
          <div style={{marginTop: 10, display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{color: FX.money, fontWeight: 900, fontSize: 30, opacity: spring(f, 16.3, 0.3)}}>✓</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: spring(f, 16.3, 0.3) > 0.5 ? FX.money : FX.dim}}>…AND SHORTS PAY RETURNS</span>
          </div>
        </div>
      </div>
      {/* the treadmill */}
      <div style={{position: 'absolute', top: 1330, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...rise(f, 17.55, 44)}}>
        <div style={{position: 'relative', width: 920, height: 190}}>
          <div style={{position: 'absolute', bottom: 26, left: 90}}>
            <Runner size={128} phase={t * 1.9} color={FX.ink} />
          </div>
          <div style={{position: 'absolute', bottom: 0, left: 0, width: '100%', height: 34, borderRadius: 17, background: '#141D31', border: `3px solid ${FX.panelEdge}`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, #2C3A55 0 44px, transparent 44px 92px)', backgroundPosition: `${beltX}px 0`}} />
          </div>
        </div>
        <div style={{marginTop: 16}}>
          <Label size={30} color={FX.ink}>BUT THE TREADMILL NEVER STOPS</Label>
        </div>
      </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= S4 UPDATE 3 — INAUTHENTIC CONTENT 58.03–82.32 ================= */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const stackOut = prog(t, 10.25, 0.5); // clones leave as the grid arrives
  const gridIn = spring(f, 10.55, 0.5);
  const flagged = prog(t, 13.05, 0.35);
  const gridOut = prog(t, 20.3, 0.45);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <AbsoluteFill>
      <Push dur={24.3} amt={0.05}>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, 0.2)}}>
        <Kicker color={FX.red}>UPDATE 3 · INAUTHENTIC CONTENT</Kicker>
      </div>
      {/* the channel at risk */}
      <div style={{position: 'absolute', top: 296, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, background: FX.panel, border: `3px solid ${t > 1.8 && t < 4.4 ? FX.red : FX.panelEdge}`, borderRadius: 22, boxShadow: t > 1.8 && t < 4.4 ? `0 0 ${30 + pulse * 26}px rgba(229,72,77,0.45)` : '0 26px 70px rgba(0,0,0,0.6)', boxSizing: 'border-box', padding: '24px 32px', ...rise(f, 0.05, 46)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{width: 84, height: 84, borderRadius: '50%', background: 'linear-gradient(135deg, #35C4E8, #1B7F9E)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 44, color: '#fff'}}>YC</div>
            <div>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 34, color: FX.ink}}>YOUR CHANNEL</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 24, color: FX.dim, marginTop: 3}}>128 videos · one format, repeated</div>
            </div>
            <div style={{marginLeft: 'auto', transform: `translateX(${(1 - spring(f, 1.8, 0.4)) * 60}px)`, opacity: spring(f, 1.8, 0.4)}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(229,72,77,0.15)', border: `2px solid ${FX.red}`, borderRadius: 10, padding: '9px 16px'}}>
                <span style={{fontSize: 26}}>⚠</span>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 23, letterSpacing: 1.5, color: FX.redSoft}}>ONE FORMAT CAN END IT ALL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* the policy document — our own recreated card */}
      <div style={{position: 'absolute', top: 566, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, background: FX.paper, borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.65)', ...rise(f, 3.25, 50)}}>
          <div style={{background: '#101014', padding: '18px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <span style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <PlayBadge size={36} radius={10} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: '#fff', letterSpacing: 1}}>YOUTUBE · MONETIZATION POLICIES</span>
            </span>
            <span style={{fontFamily: FF, fontWeight: 700, fontSize: 21, color: FX.amber, letterSpacing: 3}}>OFFICIAL POLICY</span>
          </div>
          <div style={{padding: '24px 34px 28px'}}>
            <div style={{position: 'relative', display: 'inline-block'}}>
              <div style={{position: 'absolute', top: 6, bottom: 2, left: -8, width: `${prog(t, 4.6, 1.1) * 104}%`, background: 'rgba(245,197,24,0.5)', borderRadius: 6}} />
              <div style={{position: 'relative', fontFamily: FF, fontWeight: 900, fontSize: 56, letterSpacing: 1, color: FX.paperInk}}>
                <span style={{display: 'inline-block', ...rise(f, 4.15, 22, 0.35)}}>INAUTHENTIC</span>{' '}
                <span style={{display: 'inline-block', ...rise(f, 4.45, 22, 0.35)}}>CONTENT</span>
              </div>
            </div>
            <div style={{marginTop: 14, fontFamily: FF, fontWeight: 700, fontSize: 25, color: FX.paperDim, ...rise(f, 5.5, 26)}}>
              Renamed from “repetitious content” · 15 July 2025
            </div>
            <div style={{marginTop: 18}}>
              {[96, 100, 78].map((w, i) => (
                <div key={i} style={{height: 14, borderRadius: 7, width: `${w}%`, background: '#C9C4B8', marginBottom: 11, opacity: spring(f, 5.7 + i * 0.12, 0.3)}} />
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* template clones -> channel grid -> contrast cards (one shared zone) */}
      <div style={{position: 'absolute', top: 1006, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, height: 330}}>
          {/* clones */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', gap: 10, opacity: 1 - stackOut, transform: `translateY(${stackOut * 60}px)`}}>
            {[5.72, 7.72, 8.62].map((at, i) => (
              <div key={i} style={{...pop(f, at)}}>
                <CloneCard w={296} h={300} badge="SAME TEMPLATE" />
              </div>
            ))}
            <div style={{position: 'absolute', top: 96, left: '50%', marginLeft: -170, ...slam(f, 9.2)}}>
              <Stamp size={46}>COPY AFTER COPY</Stamp>
            </div>
          </div>
          {/* grid of the whole channel */}
          <div style={{position: 'absolute', inset: 0, opacity: gridIn * (1 - gridOut), transform: `translateY(${(1 - gridIn) * 50 - gridOut * 40}px)`}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14}}>
              {Array.from({length: 6}, (_, i) => {
                const off = clamp01((flagged - i * 0.06) / 0.2);
                return (
                  <div key={i} style={{position: 'relative', height: 156, borderRadius: 14, background: FX.panel2, border: `3px solid ${i === 0 && t < 13 ? FX.red : FX.panelEdge}`, overflow: 'hidden', filter: `grayscale(${off})`, opacity: 1 - off * 0.35}}>
                    <div style={{height: '62%', background: 'linear-gradient(135deg, #1B2740, #101623)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <svg width={30} height={30} viewBox="0 0 100 100"><path d="M 34 24 L 76 50 L 34 76 Z" fill={FX.ink} /></svg>
                    </div>
                    <div style={{padding: '10px 12px'}}>
                      <div style={{height: 13, borderRadius: 6, background: '#33456B', width: '88%'}} />
                      <div style={{height: 13, borderRadius: 6, background: '#26334F', width: '58%', marginTop: 8}} />
                    </div>
                    {i === 0 && t >= 10.95 && t < 13.2 ? (
                      <div style={{position: 'absolute', top: 8, right: 8, ...pop(f, 10.95)}}><FlagIcon size={40} /></div>
                    ) : null}
                    {off > 0.4 ? (
                      <div style={{position: 'absolute', top: 8, right: 8}}><CrossBadge size={38} /></div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <div style={{position: 'absolute', top: 108, left: '50%', marginLeft: -215, ...slam(f, 13.55)}}>
              <Stamp size={42}>MONETIZATION — OFF</Stamp>
            </div>
            <div style={{position: 'absolute', top: -52, left: 0, width: '100%', textAlign: 'center', ...rise(f, 15.9, 30)}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2.5, color: FX.redSoft}}>THE REVIEW JUDGES THE ENTIRE CHANNEL</span>
            </div>
          </div>
          {/* contrast cards */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', gap: 24, opacity: gridOut, transform: `translateY(${(1 - gridOut) * 50}px)`}}>
            <div style={{flex: 1, background: FX.panel2, border: `3px solid ${FX.panelEdge}`, borderRadius: 18, padding: '26px', filter: 'grayscale(0.8)', opacity: 0.75}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.dim, letterSpacing: 1}}>GENERIC TEMPLATE</span>
                <CrossBadge size={44} />
              </div>
              <div style={{marginTop: 18}}><CloneCard w={392} h={190} dim /></div>
            </div>
            <div style={{flex: 1, background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 18, padding: '26px', boxShadow: '0 0 44px rgba(62,217,126,0.15)'}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.ink, letterSpacing: 1}}>ORIGINAL</span>
                <span style={{color: FX.money, fontWeight: 900, fontSize: 44}}>✓</span>
              </div>
              <div style={{marginTop: 18, fontFamily: FF, fontWeight: 800, fontSize: 27, lineHeight: 1.45, color: FX.dim}}>Every video genuinely <span style={{color: FX.money}}>different</span> — made by a real creator, not stamped out.</div>
            </div>
          </div>
        </div>
      </div>
      {/* AI chip */}
      <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center'}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, background: 'rgba(62,217,126,0.10)', border: `3px solid ${FX.money}`, borderRadius: 999, padding: '14px 32px', ...pop(f, 18.85)}}>
          <AiChip size={40} />
          <span style={{color: FX.money, fontWeight: 900, fontSize: 34}}>✓</span>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: FX.money}}>AI IS NOT BANNED</span>
        </div>
      </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= S5 QUESTION + OUTRO 82.23–95.20 ================= */
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const plate = spring(f, 10.15, 0.6);
  const chips: Array<[string, string, number]> = [
    ['THE BAR', 'DOUBLED', 2.25],
    ['THE TREADMILL', 'RUNNING', 3.7],
    ['ONE WRONG FORMAT', 'CAN END IT ALL', 4.95],
  ];
  return (
    <AbsoluteFill>
      <Push dur={13} amt={0.04}>
      <div style={{position: 'absolute', top: 208, width: '100%', textAlign: 'center', ...rise(f, 0.2)}}>
        <Kicker color={FX.gold}>THE QUESTION</Kicker>
      </div>
      <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
        {chips.map(([a, b, at], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 16, padding: '16px 30px', ...pop(f, at)}}>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: FX.dim}}>{a}</span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: i === 2 ? FX.redSoft : FX.gold}}>{b}</span>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 62, letterSpacing: 2, color: FX.ink, ...rise(f, 6.05)}}>IS YOUR CHANNEL</div>
        <div style={{fontFamily: FB, fontSize: 168, lineHeight: 1.05, color: FX.ink, marginTop: 10, ...pop(f, 7.15)}}>
          READY FOR <span style={{color: FX.gold}}>2027?</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1080, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: plate, transform: `translateY(${(1 - plate) * 56 + Math.sin(t * 1.4) * 5 * plate}px)`}}>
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
        <div style={{marginTop: 12, opacity: spring(f, 10.6, 0.5)}}>
          <Label size={26}>SUBSCRIBE FOR MORE STORIES</Label>
        </div>
      </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= captions — windows = TRUE speech onsets/ends measured on the locked VO
   (silencedetect −45/−50 dB on YPP_SHORT_VO_ENGLISH.mp3 + per-part files, 2026-12-09) ================= */
const CAPS: Array<[number, number, React.ReactNode]> = [
  [0.0, 4.62, <>YouTube just <B>doubled the price</B> of getting monetized… and the clock is running.</>],
  [5.01, 11.0, <>From the <B>first of February, 2027</B>, the finish line moves — and most creators have no idea.</>],
  [11.46, 12.12, <><B>Update one.</B></>],
  [12.47, 17.5, <>To join the Partner Program and earn from ads, you will need <B>one thousand subscribers</B> —</>],
  [17.51, 20.32, <>plus <B>eight thousand watch hours</B> in a year…</>],
  [20.53, 23.45, <>or <B>twenty million Shorts views</B> in ninety days.</>],
  [23.78, 27.6, <><B>Double</B> today's bar of four thousand hours and ten million views.</>],
  [28.18, 31.75, <>Apply by the <B>thirty-first of January</B> — the old rules count.</>],
  [31.99, 35.05, <>Already in? Relax — <B>your status is safe.</B></>],
  [35.62, 37.05, <><B>Update two</B> is sneakier.</>],
  [37.26, 40.55, <>Shorts money is no longer <B>qualify once, earn forever.</B></>],
  [40.95, 44.65, <>From February, you must hold <B>ten million Shorts views</B> in every rolling ninety days…</>],
  [44.77, 46.3, <>or your <B>Shorts pay pauses.</B></>],
  [46.65, 48.32, <>One weak season, and <B>the money stops.</B></>],
  [48.67, 52.75, <>Long videos stay safe — pay returns the moment you <B>cross the line again.</B></>],
  [52.9, 57.4, <>But the <B>treadmill</B> never stops.</>],
  [58.23, 60.95, <>And <B>update three</B> can kill a whole channel.</>],
  [61.31, 63.5, <>YouTube calls it <B>“inauthentic content”</B>:</>],
  [63.73, 67.85, <>videos stamped from the same template, mass-produced, <B>copy after copy.</B></>],
  [68.3, 72.72, <>Get flagged, and you do not lose one video — you lose monetization on <B>everything.</B></>],
  [72.92, 76.2, <>The review judges your <B>entire channel.</B></>],
  [76.68, 81.85, <><B>AI is not banned…</B> but every video must be original, and genuinely different.</>],
  [82.42, 88.9, <>So here is the question: with the bar doubled, the treadmill running, and one wrong format able to end it all…</>],
  [89.35, 91.85, <>…is your channel <B>ready for twenty twenty-seven?</B></>],
  [92.33, 95.12, <>Subscribe for more stories with <B>On Top Documentary</B></>],
];

const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 880}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 760}, {size: 5, top: 1200, left: 150}, {size: 4, top: 1450, left: 900},
  {size: 6, top: 1620, left: 420}, {size: 4, top: 300, left: 560}, {size: 5, top: 1080, left: 980},
  {size: 4, top: 1750, left: 700}, {size: 5, top: 560, left: 60}, {size: 4, top: 1330, left: 640},
];

export const YppShort: React.FC = () => {
  const f = useCurrentFrame();
  const drift = prog(f, 0, 2856);
  return (
    <AbsoluteFill style={{background: FX.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`}}>
        <Dots />
        <Orb size={840} color="rgba(53,196,232,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.24} />
        <Orb size={720} color="rgba(240,161,60,0.4)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(53,196,232,0.5)" />
      </div>
      <Sequence from={0} durationInFrames={341}><S1 /></Sequence>
      <Sequence from={338} durationInFrames={726}><S2 /></Sequence>
      <Sequence from={1061} durationInFrames={683}><S3 /></Sequence>
      <Sequence from={1741} durationInFrames={729}><S4 /></Sequence>
      <Sequence from={2467} durationInFrames={389}><S5 /></Sequence>
      <div style={{position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>YPP · 2027</div>
      {CAPS.map(([a, b, el], i) => (
        <Caption key={i} startSec={a} endSec={b}>{el}</Caption>
      ))}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
