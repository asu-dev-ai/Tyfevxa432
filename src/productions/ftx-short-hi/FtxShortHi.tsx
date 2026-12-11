import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {VX} from './theme';
import {Bill, CoinDot, Dice, FallingMoney, PersonDot, PrisonBars, rnd} from '../ftx-short/art';
import {Crown} from '../nokia-short/art';
import {Caption, B} from '../../components/Caption';
import {Counter} from '../../components/Counter';
import {clamp01, easeOutCubic, prog} from '../../components/lib';
import '../../fonts';

// FTX SHORT — HINGLISH / VOX cut. Timing doctrine (from the English sync fix):
// every caption window and impact event is keyed to MEASURED speech onsets of
// the locked Hinglish VO (silencedetect −50 dB; word positions cross-checked
// with ASR word timestamps). See ~/workspace/ftx_story/short/hi/TIMING_HI.md.
// Scenes sit in Sequences that start 3 frames before their nominal boundary;
// each scene adds +3 to its frame so local t=0 is the true nominal start.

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
const slam = (f: number, at: number, from = 1.45) => ({
  opacity: clamp01((f / 30 - at) / 0.13),
  transform: `scale(${from - (from - 1) * easeOutCubic(clamp01((f / 30 - at) / 0.3))})`,
});
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';

const Kicker: React.FC<{children: React.ReactNode; bg?: string; color?: string}> = ({children, bg = VX.ink, color = VX.yellow}) => (
  <div style={{display: 'inline-block', background: bg, color, fontFamily: FF, fontWeight: 900, fontSize: 29, letterSpacing: 3, padding: '11px 26px', borderRadius: 8, boxShadow: VX.shadowSm}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = VX.dim, size = 33}) => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 3, color, textAlign: 'center'}}>{children}</div>
);
const Stamp: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = VX.red, size = 62}) => (
  <div style={{display: 'inline-block', background: '#FFFFFF', border: `6px solid ${color}`, color, fontFamily: FF, fontWeight: 900, fontSize: size, letterSpacing: 3, padding: '13px 32px', borderRadius: 10, boxShadow: VX.shadowSm}}>{children}</div>
);
const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 18, boxShadow: VX.shadow, overflow: 'hidden', ...style}}>{children}</div>
);

/** Ghost money — the money that is gone: faint bills keep drifting after the sink. */
const GhostMoney: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {Array.from({length: 7}, (_, i) => {
        const left = 30 + rnd(i, 21) * 920;
        const w = 100 + rnd(i, 22) * 80;
        const speed = 120 + rnd(i, 23) * 90;
        const cycle = (1920 + 320) / speed;
        const ph = rnd(i, 24) * cycle;
        const y = ((t + ph) % cycle) * speed - 220;
        const sway = Math.sin(t * 0.8 + i * 1.9) * 26;
        const rot = Math.sin(t * 0.7 + i * 2.1) * 30;
        return (
          <div key={i} style={{position: 'absolute', left, top: y, transform: `translateX(${sway}px) rotate(${rot}deg)`, opacity: 0.16}}>
            <Bill w={w} />
          </div>
        );
      })}
    </div>
  );
};

/* ================= S1 HOOK 0.00–21.44 ================= */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const phaseB = spring(f, 7.0, 1.1); // hero block shrinks/fades as the empire line arrives
  const phaseC = spring(f, 10.6, 0.9); // collapse beat takes the stage
  const phaseD = spring(f, 16.9, 0.9); // question takes the stage
  return (
    <AbsoluteFill>
      <FallingMoney count={15} sinkAt={10.55} />
      <Sequence from={369} durationInFrames={274}>
        <GhostMoney />
      </Sequence>
      {/* hero counter — lands with "billion dollars" (0.00–1.71) */}
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', opacity: 1 - phaseB * 0.72 - phaseC * 0.2, transform: `scale(${1 - phaseB * 0.16}) translateY(${-phaseB * 60}px)`}}>
        <div style={{fontFamily: FB, fontSize: 200, lineHeight: 1, color: VX.ink}}>
          <span style={{color: VX.money}}>$</span>
          <Counter bare to={32} startSec={0.25} durSec={1.25} />
          <span style={{fontSize: 92, letterSpacing: 4, color: VX.money}}> BILLION</span>
        </div>
        <div style={{marginTop: 4, opacity: spring(f, 0.2, 0.5)}}>
          <Label size={29} color={VX.dim}>THIRTY-TWO BILLION DOLLARS</Label>
        </div>
      </div>
      {/* nine days + GAYAB (spoken 1.98–4.3) */}
      <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', opacity: 1 - phaseB * 0.85}}>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 56, letterSpacing: 5, color: VX.ink, ...rise(f, 2.3)}}>SIRF NAU DIN MEIN…</div>
        <div style={{fontFamily: FB, fontSize: 190, lineHeight: 1.02, color: VX.red, marginTop: 8, ...slam(f, 3.85, 1.5)}}>GAYAB!</div>
      </div>
      {/* negation chips (spoken ≈4.3–6.5) */}
      <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 1 - phaseB}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 999, padding: '13px 30px', boxShadow: VX.shadowSm, ...pop(f, 4.6)}}>
          <span style={{color: VX.red, fontWeight: 900, fontSize: 34}}>✕</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 33, letterSpacing: 2, color: VX.ink}}>CRASH NAHI HUA</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 999, padding: '13px 30px', boxShadow: VX.shadowSm, ...pop(f, 5.4)}}>
          <span style={{color: VX.red, fontWeight: 900, fontSize: 34}}>✕</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 33, letterSpacing: 2, color: VX.ink}}>CHORI NAHI HUI</span>
        </div>
        <div style={{fontFamily: FF, fontWeight: 800, fontSize: 36, letterSpacing: 3, color: VX.dim, marginTop: 8, ...rise(f, 5.95)}}>— BAS HAWA HO GAYE —</div>
      </div>
      {/* empire line (spoken 7.08–10.20) */}
      <div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', padding: '0 70px', boxSizing: 'border-box', opacity: (1 - phaseC) * spring(f, 7.5, 0.6)}}>
        <div style={{display: 'inline-block', background: VX.yellow, border: `3px solid ${VX.edge}`, borderRadius: 14, padding: '22px 34px', boxShadow: VX.shadow, transform: `translateY(${Math.sin(t * 1.1) * 6}px)`}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 42, lineHeight: 1.25, color: VX.ink}}>KAL TAK YE DUNIYA KI SABSE BADI<br />CRYPTO COMPANIES MEIN SE EK THI</div>
        </div>
      </div>
      {/* nine days — nine ticks flipping red while "sirf nau din" lands (2.3–6.4) */}
      <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', gap: 11, opacity: 1 - phaseB}}>
        {Array.from({length: 9}, (_, i) => {
          const p = clamp01((t - (2.35 + i * 0.42)) / 0.25);
          return (
            <div key={i} style={{width: 62, height: 62, borderRadius: 10, border: `3px solid ${VX.edge}`, background: p > 0.5 ? VX.red : VX.card, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + Math.sin(Math.min(1, p) * Math.PI) * 0.2})`, fontFamily: FB, fontSize: 34, color: p > 0.5 ? '#FFFFFF' : VX.dim, boxShadow: VX.shadowSm}}>
              {i + 1}
            </div>
          );
        })}
      </div>
      {/* collapse (spoken 10.75–16.47) */}
      <div style={{position: 'absolute', top: 620, width: '100%', textAlign: 'center', opacity: (1 - phaseD) * phaseC}}>
        <div style={{...pop(f, 11.0)}}>
          <Kicker bg={VX.red} color="#FFFFFF">NOVEMBER 2022</Kicker>
        </div>
        <div style={{fontFamily: FB, fontSize: 150, lineHeight: 1.05, color: VX.red, marginTop: 26, ...rise(f, 11.35, 40)}}>SAB KHATAM</div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 54, letterSpacing: 4, color: VX.ink, marginTop: 10, ...rise(f, 12.95, 34)}}>COMPANY DOOB GAYI</div>
        <div style={{fontFamily: FF, fontWeight: 700, fontSize: 34, letterSpacing: 2, color: VX.dim, marginTop: 16, ...rise(f, 14.3, 30)}}>AUR LAKHON LOGON KE PAISE USKE SAATH</div>
        {/* customers' money draining away with the company (spoken 14.3–16.6) */}
        <div style={{width: 800, margin: '46px auto 0', opacity: spring(f, 13.9, 0.5)}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: VX.dim}}>LOGON KE PAISE</span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, color: VX.red}}>▼ DOOB RAHE HAIN</span>
          </div>
          <div style={{height: 26, borderRadius: 13, background: '#E7E0CC', border: `3px solid ${VX.edge}`, overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${Math.max(3, (1 - easeOutCubic(prog(t, 14.2, 2.4))) * 100)}%`, background: VX.red, borderRadius: 10}} />
          </div>
        </div>
      </div>
      {/* the question (spoken 17.06–21.03) */}
      <div style={{position: 'absolute', top: 660, width: '100%', textAlign: 'center', opacity: phaseD}}>
        <div style={{fontFamily: FF, fontWeight: 800, fontSize: 44, letterSpacing: 3, color: VX.dim, ...rise(f, 17.3, 30)}}>SAWAL SIRF EK HAI —</div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 62, letterSpacing: 2, color: VX.ink, marginTop: 22, ...rise(f, 18.55, 36)}}>ITNE SAARE PAISE…</div>
        <div style={{display: 'inline-block', background: VX.ink, borderRadius: 14, padding: '18px 38px', marginTop: 26, boxShadow: VX.shadow, ...rise(f, 19.9, 40)}}>
          <span style={{fontFamily: FB, fontSize: 96, letterSpacing: 4, color: VX.yellow}}>AAKHIR KAHAN GAYE?</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S2 THE EMPIRE 21.44–41.73 ================= */
const PortraitCard: React.FC<{img: string; name: string; role: string; from: number; side: 1 | -1; bobPhase: number}> = ({img, name, role, from, side, bobPhase}) => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const p = easeOutCubic(clamp01((t - from) / 0.55));
  const bob = Math.sin(t * 1.6 + bobPhase) * 7;
  return (
    <div style={{width: 408, opacity: p, transform: `translateX(${(1 - p) * side * 130}px) translateY(${bob}px)`}}>
      <Card>
        <Img src={staticFile(img)} style={{width: '100%', height: 400, objectFit: 'cover', display: 'block'}} />
        <div style={{padding: '15px 10px 17px', textAlign: 'center'}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: VX.ink, letterSpacing: 0.5}}>{name}</div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, color: VX.blue, letterSpacing: 3, marginTop: 4}}>{role}</div>
        </div>
      </Card>
    </div>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const push = 1 + prog(t, 0, 20.3) * 0.09;
  const trustOut = spring(f, 17.15, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker>FTX · EK CRYPTO EXCHANGE</Kicker>
      </div>
      <div style={{position: 'absolute', top: 285, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, ...rise(f, -0.02, 50)}}>
          <Card>
            <div style={{overflow: 'hidden', height: 470}}>
              <Img src={staticFile('ftx/ftx_empire.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block', transform: `scale(${push})`}} />
            </div>
          </Card>
          {/* 2019 badge — spoken "saal do hazaar unnees" ≈ local 10.6–11.5 */}
          <div style={{position: 'absolute', top: -24, right: -18, background: VX.yellow, border: `3px solid ${VX.edge}`, borderRadius: 12, padding: '10px 22px', boxShadow: VX.shadowSm, ...pop(f, 10.85)}}>
            <span style={{fontFamily: FB, fontSize: 40, letterSpacing: 2, color: VX.ink}}>2019 MEIN BUNIYAD</span>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 788, width: '100%', textAlign: 'center', padding: '0 56px', boxSizing: 'border-box', ...rise(f, 2.6)}}>
        <div style={{fontFamily: FF, fontWeight: 700, fontSize: 27, letterSpacing: 2, color: VX.dim}}>JAWAB AB SAB KE SAAMNE HAI</div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 1, color: VX.ink, marginTop: 6}}>YE COMPANY THI <span style={{color: VX.blue}}>FTX</span></div>
      </div>
      <div style={{position: 'absolute', top: 880, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 34}}>
        <PortraitCard img="ftx/sbf.png" name="SAM BANKMAN-FRIED" role="FOUNDER" from={8.0} side={-1} bobPhase={0} />
        <PortraitCard img="ftx/gary_wang.png" name="GARY WANG" role="CO-FOUNDER" from={9.35} side={1} bobPhase={2.1} />
      </div>
      {/* trust beat (spoken 33.48–41.21 = local 12.04–19.77) */}
      <div style={{position: 'absolute', top: 1452, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - trustOut}}>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 26, ...rise(f, 12.35, 36)}}>
          <div style={{display: 'flex', gap: 7}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{transform: `translateY(${Math.abs(Math.sin(t * 2.2 + i * 1.1)) * -8}px)`}}>
                <PersonDot size={34} color={VX.blue} />
              </div>
            ))}
          </div>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: VX.ink}}>LAKHON LOGON KA BHAROSA</span>
          <div style={{display: 'flex', gap: 7}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{transform: `translateY(${Math.abs(Math.sin(t * 2.2 + i * 1.3 + 2)) * -8}px)`}}>
                <PersonDot size={34} color={VX.money} />
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* the peak (spoken "sabse mashhoor" ≈ local 17.2) */}
      <div style={{position: 'absolute', top: 1436, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{background: VX.yellow, border: `3px solid ${VX.edge}`, borderRadius: 16, padding: '16px 34px', boxShadow: VX.shadow, ...pop(f, 17.3)}}>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 37, color: VX.ink, letterSpacing: 1}}>DUNIYA KI SABSE MASHHOOR CRYPTO COMPANY</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S3 ALAMEDA 41.73–55.59 ================= */
const S3: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const push = 1 + prog(t, 3.3, 10.5) * 0.07;
  const flowOn = spring(f, 6.85, 0.6);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker bg={VX.red} color="#FFFFFF">PARDE KE PEECHE</Kicker>
      </div>
      {/* the leak (spoken 41.73–44.71 = local 0–2.98): coins drop out of the FTX box and vanish */}
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, ...rise(f, 0.1, 36)}}>
          <div style={{background: VX.ink, borderRadius: 14, padding: '14px 30px', boxShadow: VX.shadowSm}}>
            <span style={{fontFamily: FB, fontSize: 44, letterSpacing: 3, color: '#FFFFFF'}}>FTX</span>
          </div>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: VX.red}}>ANDAR HI ANDAR PAISE GAYAB</span>
        </div>
        <div style={{position: 'relative', width: 340, height: 175, marginTop: 6}}>
          {[0, 1, 2, 3, 4].map((k) => {
            const cyc = (t * 1.35 + k / 5) % 1;
            return (
              <div key={k} style={{position: 'absolute', left: 30 + k * 62, top: cyc * 148, opacity: 1 - cyc, transform: `scale(${1 - cyc * 0.35})`}}>
                <CoinDot size={46} />
              </div>
            );
          })}
        </div>
      </div>
      {/* ghost bills drift through the empty mid-frame while the money vanishes (local 0–6.8, until the flow row arrives) */}
      <Sequence from={3} durationInFrames={204}>
        <GhostMoney />
      </Sequence>
      {/* Alameda card (name spoken local 5.40–6.39) */}
      <div style={{position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, ...rise(f, 3.3, 50)}}>
          <div style={{border: `3px solid ${VX.edge}`, borderRadius: 18, overflow: 'hidden', boxShadow: VX.shadow}}>
            <div style={{overflow: 'hidden', height: 420}}>
              <Img src={staticFile('ftx/alameda.png')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: `scale(${push})`}} />
            </div>
          </div>
          <div style={{position: 'absolute', bottom: -30, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <div style={{background: VX.ink, border: `3px solid ${VX.edge}`, borderRadius: 12, padding: '13px 30px', boxShadow: VX.shadowSm, ...pop(f, 5.55)}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, color: '#FFFFFF', letterSpacing: 1}}>ALAMEDA RESEARCH</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, color: VX.yellowSoft, letterSpacing: 2}}> · BEHEN COMPANY</span>
            </div>
          </div>
        </div>
      </div>
      {/* money flow: FTX customers -> Alameda (spoken from local 6.82) */}
      <div style={{position: 'absolute', top: 1140, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: flowOn}}>
        <div style={{width: 300, background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 16, padding: '18px 8px', textAlign: 'center', boxShadow: VX.shadowSm}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: VX.blue}}>FTX</div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, color: VX.dim, letterSpacing: 2, marginTop: 3}}>CUSTOMERS KE PAISE</div>
        </div>
        <div style={{position: 'relative', width: 240, height: 60}}>
          <svg width={240} height={60} style={{position: 'absolute', top: 0, left: 0}}>
            <line x1={6} y1={30} x2={222} y2={30} stroke={VX.ink} strokeWidth={4} strokeDasharray="10 9" opacity={0.7} />
            <path d="M222 18 L240 30 L222 42 Z" fill={VX.ink} />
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
        <div style={{width: 300, background: VX.ink, border: `3px solid ${VX.edge}`, borderRadius: 16, padding: '18px 8px', textAlign: 'center', boxShadow: VX.shadowSm}}>
          <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: VX.yellowSoft}}>ALAMEDA</div>
          <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, color: '#C9CDD6', letterSpacing: 2, marginTop: 3}}>CHUPKE SE</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 16, padding: '16px 30px', boxShadow: VX.shadow, ...pop(f, 12.35)}}>
          <Dice size={46} />
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, color: VX.ink, letterSpacing: 1}}>RISKY BETS MEIN LAGA DIYE</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S4 COINDESK REVEAL 55.59–68.83 ================= */
const S4: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const hl = spring(f, 6.95, 1.9); // highlight sweep (spoken FTT line ≈ local 7.1–8.6)
  const coinP = spring(f, 7.55, 0.6);
  const float = Math.sin(t * 1.15) * 5;
  const lines: Array<[string, number]> = [
    ['COINDESK REPORT:', 3.1],
    ['ALAMEDA KI DAULAT', 3.7],
    ['FTT TOKEN PAR TIKI THI', 4.3],
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker bg={VX.yellow} color={VX.ink}>KHULASA</Kicker>
      </div>
      {/* our own recreated news card — built in code, not a screenshot */}
      <div style={{position: 'absolute', top: 285, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, transform: `translateY(${float}px)`, ...rise(f, -0.02, 54)}}>
          <Card>
            <div style={{background: VX.ink, padding: '22px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 46, color: '#FFFFFF', letterSpacing: 0.5}}>CoinDesk</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 22, color: VX.yellow, letterSpacing: 3}}>CRYPTO NEWS</span>
            </div>
            <div style={{padding: '30px 38px 36px'}}>
              <div style={{display: 'inline-block', background: VX.ink, color: '#FFF', fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: '8px 18px', borderRadius: 8, ...pop(f, 1.05)}}>2 NOVEMBER 2022</div>
              <div style={{marginTop: 26}}>
                {lines.map(([txt, at], i) => (
                  <div key={i} style={{fontFamily: FF, fontWeight: 900, fontSize: 47, lineHeight: 1.22, color: VX.ink, ...rise(f, at, 30, 0.4)}}>{txt}</div>
                ))}
              </div>
              <div style={{marginTop: 30, position: 'relative'}}>
                {[92, 100, 84, 100, 68].map((w, i) => (
                  <div key={i} style={{height: 15, borderRadius: 7, width: `${w}%`, background: '#D9D2BE', marginBottom: 13, opacity: spring(f, 4.9 + i * 0.12, 0.3)}} />
                ))}
                <div style={{position: 'absolute', top: 54, left: -8, height: 41, width: `${hl * 88}%`, background: VX.highlight, borderRadius: 6}} />
                <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 12, marginTop: 2, opacity: spring(f, 4.85, 0.35)}}>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: VX.ink}}>…zyada tar hissa</span>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: VX.goldDark, background: VX.highlight, padding: '2px 12px', borderRadius: 6}}>FTT TOKENS</span>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: VX.ink}}>mein tha…</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
      {/* FTT coin card (spoken "FTT… token" ≈ local 7.1–8.6). After it lands the
          coin keeps tumbling/bobbing with a pulsing glow — the scene's tail
          (local ≈8.6–13.2) must never sit dead while the sentence finishes. */}
      <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 320, height: 320}}>
          <div style={{position: 'absolute', inset: -46, borderRadius: '50%', background: 'radial-gradient(circle, rgba(240,161,60,0.5) 0%, rgba(240,161,60,0) 68%)', opacity: coinP * (0.55 + 0.45 * Math.sin(t * 1.6)), transform: `scale(${1 + 0.07 * Math.sin(t * 1.6)})`}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `5px solid ${VX.edge}`, boxShadow: VX.shadow, opacity: coinP, transform: `translateY(${(1 - coinP) * 90 + Math.sin(t * 1.6) * 15}px) rotate(${Math.sin(t * 0.9) * 9}deg) scale(${(0.7 + 0.3 * coinP) * (1 + 0.02 * Math.sin(t * 1.6))})`}}>
            <Img src={staticFile('ftx/ftt_coin.png')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
          </div>
        </div>
        <div style={{marginTop: 20, opacity: coinP}}>
          <Label size={30} color={VX.goldDark}>FTT — FTX KA APNA BANAYA HUA TOKEN</Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S5 CZ · PANIC · THE RUN 68.83–85.65 ================= */
const S5: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  // FTT price line draws down local 5.30–7.20; dot rides the tip (G1)
  const pts: Array<[number, number]> = [[30, 46], [170, 60], [300, 42], [430, 78], [545, 130], [660, 205], [790, 268], [880, 292]];
  const path = 'M' + pts.map((p) => p.join(' ')).join(' L');
  const drawP = prog(t, 5.3, 1.9);
  const total = 8 - 1;
  const segFloat = drawP * total;
  const si = Math.min(total - 1, Math.floor(segFloat));
  const frac = segFloat - si;
  const dotX = mix(pts[si][0], pts[si + 1][0], frac);
  const dotY = mix(pts[si][1], pts[si + 1][1], frac);
  const drain = (i: number) => 1 - easeOutCubic(clamp01((t - (8.45 + i * 0.14)) / 0.9)) * 0.93;
  const walked = spring(f, 16.05, 0.4);
  const float = Math.sin(t * 1.05) * 5;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker>CHAAR DIN BAAD…</Kicker>
      </div>
      {/* our own recreated tweet-style card */}
      <div style={{position: 'absolute', top: 280, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, transform: `translateY(${float}px)`, ...rise(f, 1.15, 50)}}>
          <Card style={{padding: '28px 34px', boxSizing: 'border-box'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
              <div style={{width: 104, height: 104, borderRadius: '50%', overflow: 'hidden', border: `3px solid ${VX.edge}`, flexShrink: 0}}>
                <Img src={staticFile('ftx/cz.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%', display: 'block'}} />
              </div>
              <div>
                <div style={{fontFamily: FF, fontWeight: 900, fontSize: 37, color: VX.ink}}>Changpeng Zhao <span style={{color: VX.blue, fontSize: 28}}>◆</span></div>
                <div style={{fontFamily: FF, fontWeight: 600, fontSize: 27, color: VX.dim}}>@cz_binance · Binance CEO</div>
              </div>
            </div>
            <div style={{marginTop: 24, fontFamily: FF, fontWeight: 700, fontSize: 40, lineHeight: 1.35, color: VX.ink, ...rise(f, 2.85, 26)}}>
              Binance apna <span style={{background: VX.highlight, padding: '0 8px', borderRadius: 5}}>saara FTT</span> bech raha hai — saara ka saara.
            </div>
          </Card>
        </div>
      </div>
      {/* FTT price collapse chart */}
      <div style={{position: 'absolute', top: 680, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, ...rise(f, 4.3, 40)}}>
          <Card style={{padding: '22px 10px 12px', boxSizing: 'border-box', position: 'relative'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', padding: '0 26px 6px'}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 27, letterSpacing: 2, color: VX.dim}}>FTT PRICE</span>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, color: VX.red}}>▼ GIR RAHA HAI</span>
            </div>
            <svg width={900} height={320} viewBox="0 0 900 320">
              {[70, 150, 230, 300].map((y) => (
                <line key={y} x1={16} y1={y} x2={884} y2={y} stroke="#E3DCC8" strokeWidth={1.5} />
              ))}
              <path d={path} fill="none" stroke={VX.red} strokeWidth={6} strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={(1 - drawP) * 100} />
              {drawP > 0 && <circle cx={dotX} cy={dotY} r={13 + (drawP >= 1 ? Math.sin(t * 5) * 3.5 : 0)} fill={VX.red} stroke={VX.ink} strokeWidth={3.5} />}
            </svg>
            <div style={{position: 'absolute', top: 118, right: 44, transform: `scale(${1 + 0.045 * Math.sin(t * 2.2)}) rotate(${1.6 * Math.sin(t * 2.2)}deg)`}}>
              <div style={{transform: 'rotate(-7deg)', ...slam(f, 7.3, 1.4)}}>
                <Stamp size={58}>GHABRAHAT!</Stamp>
              </div>
            </div>
          </Card>
        </div>
      </div>
      {/* the run (spoken local 8.20–9.69) */}
      <div style={{position: 'absolute', top: 1100, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 920, ...rise(f, 8.2, 40)}}>
          <Card style={{padding: '24px 34px', boxSizing: 'border-box'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 31, color: VX.ink, letterSpacing: 1}}>LOG PAISE NIKALNE DAUD PARE</span>
              <div style={{display: 'flex', gap: 5}}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} style={{transform: `translateY(${Math.abs(Math.sin(t * 6.5 + i * 1.2)) * -12}px)`}}>
                    <PersonDot size={34} color={VX.blue} />
                  </div>
                ))}
              </div>
            </div>
            <div style={{marginTop: 18, display: 'flex', flexDirection: 'column', gap: 11}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{height: 17, borderRadius: 8, background: '#E7E0CC', overflow: 'hidden'}}>
                  <div style={{width: `${Math.max(4, drain(i) * 100)}%`, height: '100%', background: i === 2 ? VX.red : VX.blue, borderRadius: 8}} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      {/* rescue promised, then walked away (spoken ≈ local 11.7 / 15.4–16.4) */}
      <div style={{position: 'absolute', top: 1408, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${1 + 0.016 * Math.sin(t * 2.4)})`}}>
        <div style={{position: 'relative', ...pop(f, 11.95)}}>
          <div style={{background: VX.yellow, border: `3px solid ${VX.edge}`, borderRadius: 16, padding: '15px 32px', boxShadow: VX.shadowSm, opacity: 1 - walked * 0.94}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 35, color: VX.ink}}>BINANCE NE BACHANE KA WADA KIYA</span>
          </div>
          <div style={{position: 'absolute', inset: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: walked, transform: `scale(${0.7 + 0.3 * walked}) rotate(-4deg)`}}>
            <span style={{background: '#FFFFFF', border: `5px solid ${VX.red}`, color: VX.red, fontFamily: FF, fontWeight: 900, fontSize: 33, letterSpacing: 1, padding: '12px 26px', borderRadius: 12, whiteSpace: 'nowrap', boxShadow: VX.shadowSm}}>✕ EK DIN BAAD PEECHE HAT GAYA</span>
          </div>
        </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S6 BANKRUPTCY 85.65–93.48 ================= */
const S6: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const dark = prog(t, 0.3, 2.1); // tower lights die (spoken from local 0)
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker bg={VX.red} color="#FFFFFF">11 NOVEMBER 2022</Kicker>
      </div>
      <div style={{position: 'absolute', top: 280, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 920, ...rise(f, -0.02, 50)}}>
          <div style={{border: `3px solid ${VX.edge}`, borderRadius: 18, overflow: 'hidden', boxShadow: VX.shadow}}>
            <div style={{overflow: 'hidden', height: 430}}>
              <Img src={staticFile('ftx/ftx_empire.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block', filter: `grayscale(${dark * 0.85}) brightness(${1 - dark * 0.45})`, transform: `scale(${1 + prog(t, 0, 7.8) * 0.05})`}} />
            </div>
          </div>
          <div style={{position: 'absolute', top: 150, left: 0, width: '100%', textAlign: 'center', transform: 'rotate(-5deg)'}}>
            <div style={{display: 'inline-block', ...slam(f, 2.85, 1.45)}}>
              <Stamp size={72}>BANKRUPTCY</Stamp>
            </div>
          </div>
          <div style={{position: 'absolute', bottom: -28, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <div style={{background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 12, padding: '10px 26px', boxShadow: VX.shadowSm, ...pop(f, 0.9)}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: VX.dim}}>FTX NE BANKRUPTCY FILE KAR DI</span>
            </div>
          </div>
        </div>
      </div>
      {/* the missing money (spoken local 4.53–7.44) */}
      <div style={{position: 'absolute', top: 850, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 360, height: 360}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: VX.ink, border: `4px solid ${VX.edge}`, boxShadow: VX.shadow, transform: `scale(${spring(f, 4.55, 1.2)})`}} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: spring(f, 4.66, 0.4)}}>
            <div style={{fontFamily: FB, fontSize: 128, color: VX.yellow}}>
              $<Counter bare to={8} startSec={5.02} durSec={1.45} />
              <span style={{fontSize: 58}}>B</span>
            </div>
          </div>
        </div>
        <div style={{marginTop: 22, ...rise(f, 4.75, 30)}}>
          <Label size={31} color={VX.ink}>TAKREEBAN AATH BILLION DOLLARS</Label>
        </div>
        <div style={{marginTop: 8, ...rise(f, 6.55, 26)}}>
          <span style={{fontFamily: FB, fontSize: 64, letterSpacing: 5, color: VX.red}}>GAYAB THAY</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S7 THE FALL 93.48–105.30 ================= */
const S7: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const grey = prog(t, 3.1, 1.6); // colour drains after the arrest
  const barsP = easeOutCubic(clamp01((t - 9.5) / 0.55));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, -0.05)}}>
        <Kicker bg={VX.red} color="#FFFFFF">ANJAAM</Kicker>
      </div>
      {/* SBF card */}
      <div style={{position: 'absolute', top: 300, left: 56, width: 452, ...rise(f, -0.02, 50)}}>
        <Card>
          <Img src={staticFile('ftx/sbf.png')} style={{width: '100%', height: 470, objectFit: 'cover', display: 'block', filter: `grayscale(${grey * 0.9}) brightness(${1 - grey * 0.15})`}} />
          <div style={{padding: '15px 8px 17px', textAlign: 'center'}}>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 29, color: VX.ink}}>SAM BANKMAN-FRIED</div>
          </div>
        </Card>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 22}}>
          <div style={{background: VX.red, border: `3px solid ${VX.edge}`, borderRadius: 999, padding: '11px 26px', boxShadow: VX.shadowSm, ...pop(f, 3.0)}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 29, color: '#FFFFFF', letterSpacing: 1}}>GIRAFTAR · BAHAMAS</span>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: 12, opacity: spring(f, 3.25, 0.4)}}>
          <Label size={25}>DECEMBER 2022</Label>
        </div>
      </div>
      {/* right column: conviction, then the sentence */}
      <div style={{position: 'absolute', top: 300, left: 548, width: 476}}>
        <div style={{transform: 'rotate(-4deg)', textAlign: 'center', ...slam(f, 6.2, 1.4)}}>
          <Stamp size={44}>FRAUD SABIT</Stamp>
        </div>
        <div style={{textAlign: 'center', marginTop: 16, opacity: spring(f, 6.5, 0.4)}}>
          <Label size={25}>SAAL 2023 · SABHI CHARGES PAR</Label>
        </div>
        {/* cell panel with bars (text lands on "pachhees saal" = local 9.55) */}
        <div style={{position: 'relative', marginTop: 38, height: 560, borderRadius: 18, overflow: 'hidden', border: `3px solid ${VX.edge}`, background: VX.card, boxShadow: VX.shadow, ...rise(f, 4.6, 46)}}>
          <div style={{position: 'absolute', top: 185, width: '100%', textAlign: 'center', padding: '0 18px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: FB, fontSize: 138, lineHeight: 1, color: VX.ink, ...slam(f, 9.55, 1.3)}}>
              25 <span style={{fontSize: 64, color: VX.red}}>SAAL</span>
            </div>
            <div style={{marginTop: 16, opacity: spring(f, 9.9, 0.4), fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 2, color: VX.red}}>
              JAIL KI SAZA · MARCH 2024
            </div>
          </div>
          <PrisonBars w={476} h={560} p={barsP} sway={Math.sin(t * 0.9) * 3} />
        </div>
      </div>
      {/* the fall on one line */}
      <div style={{position: 'absolute', top: 1255, left: 0, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, ...rise(f, 6.9, 40)}}>
        {[['2019', 'BUNIYAD', VX.blue], ['JAN 2022', '$32B PEAK', VX.goldDark], ['NOV 2022', 'BANKRUPT', VX.red], ['2024', 'JAIL', VX.red]].map(([d, l, c], i) => (
          <React.Fragment key={i}>
            {i > 0 && <div style={{width: 26, height: 3, background: VX.ink, opacity: 0.4}} />}
            <div style={{textAlign: 'center', background: VX.card, border: `3px solid ${VX.edge}`, borderRadius: 12, padding: '10px 16px', boxShadow: VX.shadowSm, ...pop(f, 7.05 + i * 0.35)}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: c as string}}>{d}</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 19, color: VX.dim, letterSpacing: 1.5, marginTop: 2}}>{l}</div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ================= S8 THE QUESTION + OUTRO 105.30–115.07 ================= */
const S8: React.FC = () => {
  const f = useCurrentFrame() + 3;
  const t = f / 30;
  const plate = spring(f, 7.88, 0.6);
  return (
    <AbsoluteFill>
      {/* faded empire behind the question */}
      <div style={{position: 'absolute', top: 230, width: '100%', display: 'flex', justifyContent: 'center', opacity: 0.32}}>
        <div style={{width: 860, height: 460, borderRadius: 18, overflow: 'hidden', border: `3px solid ${VX.edge}`, transform: `translateY(${Math.sin(t * 0.7) * 8}px)`}}>
          <Img src={staticFile('ftx/ftx_empire.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', display: 'block', filter: 'grayscale(0.55)'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 770, width: '100%', textAlign: 'center', padding: '0 64px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 64, lineHeight: 1.2, color: VX.ink}}>
          <span style={{display: 'block', ...rise(f, 0.35)}}>AGAR ITNI BADI COMPANY</span>
          <span style={{display: 'block', ...rise(f, 2.85)}}>SIRF 9 DIN MEIN DOOB SAKTI HAI —</span>
          <span style={{display: 'block', marginTop: 14, ...rise(f, 6.3)}}>
            <span style={{background: VX.ink, color: VX.yellow, padding: '6px 22px', borderRadius: 10, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>TO AAP KE PAISE MEHFOOZ KAHAN HAIN?</span>
          </span>
        </div>
      </div>
      {/* nine days — nine ticks flipping red (spoken ≈ local 2.6–4.6) */}
      <div style={{position: 'absolute', top: 1170, width: '100%', display: 'flex', justifyContent: 'center', gap: 13}}>
        {Array.from({length: 9}, (_, i) => {
          const p = clamp01((t - (2.9 + i * 0.22)) / 0.2);
          return (
            <div key={i} style={{width: 74, height: 74, borderRadius: 12, border: `3px solid ${VX.edge}`, background: p > 0.5 ? VX.red : VX.card, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + Math.sin(Math.min(1, p) * Math.PI) * 0.22})`, fontFamily: FB, fontSize: 40, color: p > 0.5 ? '#FFFFFF' : VX.dim, boxShadow: VX.shadowSm}}>
              {i + 1}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1278, width: '100%', textAlign: 'center', opacity: spring(f, 5.35, 0.5)}}>
        <Label size={27} color={VX.ink}>SIRF NAU DIN — BAS ITNA HI WAQT LAGA</Label>
      </div>
      {/* end plate — rises WITH the spoken follow line (local 7.87). No channel
          name/logo: this Hinglish cut is NOT for On Top Documentary. */}
      <div style={{position: 'absolute', top: 1370, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: plate, transform: `translateY(${(1 - plate) * 56}px)`}}>
        <div style={{position: 'relative', width: 150, height: 150}}>
          <svg width={150} height={150} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={45} fill={VX.ink} />
            <path d="M 40 33 L 68 50 L 40 67 Z" fill={VX.yellow} />
          </svg>
        </div>
        <div style={{fontFamily: FF, fontWeight: 900, fontSize: 46, color: VX.ink, letterSpacing: 3, marginTop: 18}}>FOLLOW FOR MORE STORIES</div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= captions — windows = MEASURED speech onsets/ends on the locked Hinglish VO (silencedetect −50 dB; end = speech end + 0.12). Roman Hinglish, exactly as spoken. ================= */
const CAPS: Array<[number, number, React.ReactNode]> = [
  [0.0, 1.83, <>Thirty-two <B>BILLION</B> dollars!</>],
  [1.98, 4.35, <>Sirf nau din mein… <B>GAYAB</B>.</>],
  [4.35, 6.62, <>Na crash hua, na chori hui — bas <B>HAWA</B> ho gaye.</>],
  [7.08, 10.32, <>Kal tak ye duniya ki sabse badi <B>crypto companies</B> mein se ek thi.</>],
  [10.75, 16.59, <>November 2022 mein sab khatam — <B>company doob gayi</B>, aur lakhon logon ke paise uske saath.</>],
  [17.06, 21.15, <>Sawal sirf ek hai — itne saare paise… aakhir <B>KAHAN GAYE?</B></>],
  [21.44, 23.74, <>Jawab ab sab ke saamne hai.</>],
  [24.05, 27.2, <>Ye company thi <B>FTX</B> — ek crypto exchange.</>],
  [27.51, 33.21, <>Iske founders thay <B>Sam Bankman-Fried</B> aur <B>Gary Wang</B>, saal 2019 mein.</>],
  [33.48, 37.1, <>Lakhon logon ne apne paise yahan <B>bharose</B> se rakhe thay,</>],
  [37.22, 41.33, <>aur ye duniya ki sabse <B>mashhoor</B> crypto companies mein ginni jaane lagi thi.</>],
  [41.73, 44.83, <>Lekin andar hi andar paise <B>GAYAB</B> ho rahe thay.</>],
  [45.28, 48.24, <>FTX ki ek behen company thi — <B>Alameda Research</B>.</>],
  [48.55, 52.99, <>Aur Alameda, chupke se, FTX ke customers ke paise utha kar</>],
  [53.18, 55.26, <>unhe <B>risky bets</B> mein laga rahi thi.</>],
  [55.59, 61.42, <>Phir 2 November 2022 ko <B>CoinDesk</B> ki report ne poora khel khol diya:</>],
  [61.51, 68.27, <>Alameda ki daulat <B>FTT</B> naam ke ek token par tiki thi — wohi token jo FTX ne khud banaya tha.</>],
  [68.83, 74.93, <>Chaar din baad, rival <B>Binance</B> ke boss ne elaan kiya ke woh apna saara FTT bech raha hai.</>],
  [75.24, 76.65, <>Bas, <B>GHABRAHAT</B> phail gayi!</>],
  [77.03, 78.64, <>Log paise nikalne daud pare.</>],
  [79.07, 85.39, <>Binance ne pehle company ko bachane ka wada kiya… aur ek din baad, hisaab dekh kar, <B>peeche hat gaya</B>.</>],
  [85.65, 89.87, <>Gyarah November ko FTX ne <B>BANKRUPTCY</B> file kar di.</>],
  [90.18, 93.21, <>Takreeban <B>aath billion dollars</B> gayab thay.</>],
  [93.48, 97.18, <>Ek mahine baad, Bankman-Fried Bahamas se <B>GIRAFTAR</B> ho gaya.</>],
  [97.63, 100.09, <>2023 mein us par <B>FRAUD</B> sabit hua,</>],
  [100.36, 105.01, <>aur March 2024 mein use <B>PACHHEES SAAL</B> jail ki saza sunayi gayi.</>],
  [105.3, 110.1, <>To sawal ye hai — agar itni bari company sirf <B>nau din</B> mein doob sakti hai…</>],
  [110.42, 112.68, <>to aap ke paise asal mein <B>MEHFOOZ KAHAN HAIN?</B></>],
  [113.11, 114.68, <>Follow for more stories</>],
];

export const FtxShortHi: React.FC = () => {
  const f = useCurrentFrame();
  const drift = prog(f, 0, 3477);
  return (
    <AbsoluteFill style={{background: VX.paper, overflow: 'hidden'}}>
      {/* paper dot grid, slow drift */}
      <div
        style={{
          position: 'absolute',
          inset: -140,
          backgroundImage: 'radial-gradient(rgba(23,25,31,0.13) 2.2px, transparent 2.6px)',
          backgroundSize: '46px 46px',
          transform: `translate(${mix(-16, 16, drift)}px, ${mix(12, -14, drift)}px)`,
        }}
      />
      {/* soft colour washes */}
      <div style={{position: 'absolute', top: -320, left: -260, width: 820, height: 820, borderRadius: '50%', background: 'rgba(255,207,10,0.20)', transform: `translate(${drift * 60}px, ${drift * 30}px)`}} />
      <div style={{position: 'absolute', bottom: -300, right: -220, width: 740, height: 740, borderRadius: '50%', background: 'rgba(43,80,200,0.10)', transform: `translate(${-drift * 50}px, ${-drift * 26}px)`}} />
      <Sequence from={0} durationInFrames={646}><S1 /></Sequence>
      <Sequence from={640} durationInFrames={612}><S2 /></Sequence>
      <Sequence from={1249} durationInFrames={419}><S3 /></Sequence>
      <Sequence from={1665} durationInFrames={400}><S4 /></Sequence>
      <Sequence from={2062} durationInFrames={508}><S5 /></Sequence>
      <Sequence from={2566} durationInFrames={239}><S6 /></Sequence>
      <Sequence from={2801} durationInFrames={358}><S7 /></Sequence>
      <Sequence from={3156} durationInFrames={296}><S8 /></Sequence>
      <div style={{position: 'absolute', top: 56, right: 56, zIndex: 20, background: VX.yellow, border: `3px solid ${VX.edge}`, borderRadius: 10, padding: '7px 18px', boxShadow: VX.shadowSm}}>
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: VX.ink}}>FTX</span>
      </div>
      {CAPS.map(([a, b, el], i) => (
        <Caption key={i} startSec={a} endSec={b}>{el}</Caption>
      ))}
    </AbsoluteFill>
  );
};
