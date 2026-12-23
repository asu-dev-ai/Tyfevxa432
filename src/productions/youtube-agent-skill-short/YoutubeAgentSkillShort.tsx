import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Crown} from '../nokia-short/art';
import {Counter} from '../../components/Counter';
import {KineticType} from '../../components/KineticType';
import {Dots, Motes, Orb, clamp01, easeOutCubic, fmtInt, lerp, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* YouTube Agent Skill Short — "11 Free AI Skills That Run a YouTube Channel".
 * 7 scenes, 1080x1920, 60 fps, English VO ronan. Motion graphics ADAPT the
 * ypp-short / ftx-short reference compositions (spring / pop / rise / slam
 * entrances, Push slow push-in, Counter (rolling digits), KineticType) with
 * Opus-motion patterns adapted in (number-counter, stamp-slam, speed-lines,
 * stage-curtain; card-fan deal stagger 0.08s + fan angles, mask-rise-title
 * masked rise, xray-scan beam — added via `mgl add card-fan xray-scan
 * mask-rise-title`; the Opus components are full landscape game-card scenes,
 * so their MOTION PATTERNS are adapted here, same as the OpenAI Short did).
 * Backgrounds are React code only, one environment per scene (GLOBAL_RULES §3).
 * Captions: 2–3 words at a time, current word in a white badge, key words
 * yellow. VO + SFX only, no music. Scene boundaries anchored to measured
 * VO sentence times (words.ts), so visuals follow the finished audio.
 * D28 LESSON (MrBeast film): captions live at the bottom; NO data line,
 * counter or label may sit in the caption zone — data lines stay at y <= 1560.
 * S5 TAIL NOTE: the VO tail "hooks scored, titles paired" was trimmed per the
 * build brief (VO ran over 40s); the two job chips now highlight on the final
 * two spoken skill names ("chapters", "audit") instead. */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/* fps-aware helpers — t is always local seconds inside the scene Sequence */
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
const spring = (f: number, fps: number, start: number, dur = 0.45) => easeOutCubic(clamp01((f / fps - start) / dur));
const pop = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.14, easeOutCubic(t / 0.7)) : mix(1.14, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};
const rise = (f: number, fps: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / fps - start) / dur));
  return {opacity: t, transform: `translateY(${(1 - t) * dist}px)`};
};
const slamFlat = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.15);
  const settle = easeOutCubic(clamp01((f / fps - start) / 0.3));
  return {opacity: t, transform: `scale(${1.45 - 0.45 * settle}) rotate(${-5 * (1 - settle)}deg)`};
};
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';

/* ---- VO-anchored timing (seconds, global) ---- */
const sentStart = (n: number) => {
  const w = WORDS.find((w) => w.sent === n);
  return w ? w.start : 0;
};
const sentEnd = (n: number) => {
  const w = [...WORDS].reverse().find((w) => w.sent === n);
  return w ? w.end : 0;
};
const wordStart = (sent: number, word: string, occ = 0) => {
  const clean = (s: string) => s.toLowerCase().replace(/[.,:!?—"']/g, '');
  const hits = WORDS.filter((w) => w.sent === sent && clean(w.w) === word.toLowerCase());
  return hits[occ] ? hits[occ].start : sentStart(sent);
};
const LAST_END = WORDS.length ? WORDS[WORDS.length - 1].end : 39.72;

/* scene spans (global seconds) — set from measured sentence times */
const SC = {
  s1: [sentStart(1), sentEnd(1)],
  s2: [sentStart(2), sentEnd(2)],
  s3: [sentStart(3), sentEnd(3)],
  s4: [sentStart(4), sentEnd(4)],
  s5: [sentStart(5), sentEnd(5)],
  s6: [sentStart(6), sentEnd(6)],
  s7: [sentStart(7), LAST_END + 0.28],
} as const;

/** Slow cinematic push-in — keeps every hold beat alive. */
const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.05, children}) => {
  const {f, fps} = useT();
  const t = f / fps;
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
const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; green?: boolean}> = ({children, gold, red, green}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.85)', border: `2px solid ${red ? FX.red : gold ? FX.gold : green ? FX.money : FX.panelEdge}`, borderRadius: 999, padding: '12px 26px', fontFamily: FF, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: red ? FX.redSoft : gold ? FX.gold : green ? FX.money : FX.ink, whiteSpace: 'nowrap'}}>{children}</div>
);

/** Path bar — the repo folder tree, deepening S2 → S5 (brief: the storyline IS the tree). */
const PathBar: React.FC<{parts: string[]}> = ({parts}) => (
  <div style={{position: 'absolute', top: 148, left: 90, right: 90, display: 'flex', alignItems: 'center', gap: 8, fontFamily: FF, fontWeight: 700, fontSize: 26, letterSpacing: 1, color: FX.dim, whiteSpace: 'nowrap', overflow: 'hidden'}}>
    {parts.map((p, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span style={{color: FX.gold}}>›</span>}
        <span style={i === parts.length - 1 ? {color: FX.gold, fontWeight: 900} : {}}>{p}</span>
      </React.Fragment>
    ))}
  </div>
);

/** Clean ❌ cross mark (GLOBAL FIXES rule 3: failure marks = ❌, never scratch lines).
 * Drawn with two rotated bars so it renders identically in headless Chrome. */
const CrossMark: React.FC<{size?: number; color?: string}> = ({size = 44, color = FX.red}) => (
  <div style={{position: 'relative', width: size, height: size, flexShrink: 0}}>
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(45deg)', boxShadow: `0 0 12px ${color}`}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(-45deg)', boxShadow: `0 0 12px ${color}`}} />
  </div>
);

/* ---------------- captions — 2–3 words at a time ----------------
 * Current word in a WHITE badge, key words YELLOW. Compact centered pill
 * at the bottom (bottom: 64). Data lines never enter this zone. */
const KEYWORDS = new Set([
  'eleven', 'six', 'zero', 'skills', 'tools', 'cost', 'free', 'command', 'github',
  'claude', 'code', 'codex', 'paid', 'plan', 'paste', 'skill', 'hook', 'title',
  'script', 'package', 'edit', 'comment', 'viral', 'retention', 'shorts', 'seo',
  'chapters', 'audit', 'publishes', 'uploads', 'edits', 'video', 'draws',
  'thumbnails', 'promises', 'virality', 'writes', 'upload', 'subscribe',
  'documentary', 'eleven', 'channel',
]);
const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sent = WORDS.reduce<{n: number; start: number; end: number} | null>((acc, w) => {
    if (t >= w.start - 0.1 && t <= w.end + 0.3) {
      if (!acc || w.sent !== acc.n) return {n: w.sent, start: w.start, end: w.end};
      return {n: acc.n, start: acc.start, end: w.end};
    }
    return acc;
  }, null);
  if (!sent) return null;
  const words = WORDS.filter((w) => w.sent === sent.n);
  let cur = words.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) {
    const spokenIdx = words.map((w, i) => (t >= w.end ? i : -1)).filter((i) => i >= 0);
    cur = spokenIdx.length ? spokenIdx[spokenIdx.length - 1] : words.findIndex((w) => t < w.start);
    if (cur < 0) cur = 0;
  }
  const chunk = Math.floor(cur / 3) * 3;
  const show = words.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center', zIndex: 30}}>
      <div style={{background: 'rgba(5,8,15,0.82)', borderRadius: 999, padding: '16px 30px', fontSize: 44, lineHeight: 1.2, fontWeight: 600, textAlign: 'center', fontFamily: FF, color: FX.ink}}>
        {show.map((w, i) => {
          const gi = chunk + i;
          const isCurrent = gi === cur;
          const spoken = t >= w.start;
          const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:]/g, ''));
          return (
            <span
              key={i}
              style={
                isCurrent
                  ? {background: '#FFFFFF', color: '#0B0F19', fontWeight: 800, borderRadius: 10, padding: '4px 12px', margin: '0 4px'}
                  : {color: key && spoken ? FX.gold : spoken ? FX.ink : 'rgba(244,241,232,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}
              }
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ================= SCENE 01 | HOOK: eleven skills, six tools, zero cost (sent 1) =================
 * GitHub-dark with a faint green star-field grid, slowly drifting. Three count
 * chips pop in sequence on the spoken numbers; star counter climbs 0 → 9,400
 * fast behind them (Counter, ends exactly 9,400). SEP 16, 2026 date chip. */
const Sc01: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s1[0];
  const chip1At = wordStart(1, 'eleven') - start;
  const chip2At = wordStart(1, 'six') - start;
  const chip3At = wordStart(1, 'zero') - start;
  const countAt = 0.15;
  const stars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({
    x: 60 + ((i * 173) % 960),
    y: 260 + ((i * 251) % 1150),
    s: 4 + (i % 3) * 2,
    ph: i * 1.1,
  }));
  return (
    <AbsoluteFill style={{background: '#0D1117', overflow: 'hidden'}}>
      <Push dur={SC.s1[1] - SC.s1[0]} amt={0.04}>
        <Dots />
        {/* drifting green star-field grid */}
        <div style={{position: 'absolute', inset: -40, transform: `translate(${Math.sin(t * 0.4) * 12}px, ${Math.cos(t * 0.3) * 10}px)`}}>
          {stars.map((st, i) => (
            <div key={i} style={{position: 'absolute', left: st.x, top: st.y, width: st.s, height: st.s, borderRadius: '50%', background: '#3ED97E', opacity: 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + st.ph)), boxShadow: '0 0 12px rgba(62,217,126,0.7)'}} />
          ))}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(ellipse at 50% 28%, rgba(62,217,126,0.10) 0%, transparent 60%)'}} />
        {/* speed lines on the first chip slam */}
        {[-26, -13, 0, 13, 26].map((deg, i) => (
          <div key={i} style={{position: 'absolute', left: '50%', top: '30%', width: 340, height: 4, background: 'rgba(62,217,126,0.5)', transform: `translate(-50%, 0) rotate(${deg}deg)`, transformOrigin: 'left center', opacity: t < 0.5 ? 0.5 * (1 - t / 0.5) : 0}} />
        ))}
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
          <Kicker color={FX.money}>FREE · OPEN SOURCE · MIT</Kicker>
        </div>
        {/* star counter — climbs 0 → 9,400 brisk, ends exactly 9,400 */}
        <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, fps, countAt)}}>
          <span style={{fontFamily: FB, fontSize: 200, color: FX.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
            <Counter bare to={9400} startSec={countAt} durSec={3.0} format={(v) => fmtInt(v)} prefix="★ " />
          </span>
          <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 4, color: FX.ink, marginTop: 8}}>GITHUB STARS</span>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.money, marginTop: 10}}>+812 THIS WEEK</span>
        </div>
        {/* three count chips — pop on the spoken numbers */}
        <div style={{position: 'absolute', top: 760, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <div style={{...pop(f, fps, chip1At)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 20, padding: '24px 54px', boxShadow: '0 0 40px rgba(62,217,126,0.3)'}}>
              <span style={{fontFamily: FB, fontSize: 84, color: FX.money, lineHeight: 1}}>11</span>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: FX.ink}}> FREE SKILLS</span>
            </div>
          </div>
          <div style={{...pop(f, fps, chip2At)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 20, padding: '24px 54px', boxShadow: '0 0 40px rgba(53,196,232,0.3)'}}>
              <span style={{fontFamily: FB, fontSize: 84, color: FX.cyan, lineHeight: 1}}>6</span>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: FX.ink}}> TOOLS</span>
            </div>
          </div>
          <div style={{...pop(f, fps, chip3At)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '24px 54px', boxShadow: '0 0 40px rgba(245,197,24,0.3)'}}>
              <span style={{fontFamily: FB, fontSize: 84, color: FX.gold, lineHeight: 1}}>0</span>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: FX.ink}}> COST</span>
            </div>
          </div>
        </div>
        {/* date chip */}
        <div style={{position: 'absolute', top: 1470, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 0.5, 30)}}>
          <Chip gold>SEP 16, 2026</Chip>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 02 | INSTALL: one command (sent 2) =================
 * Terminal theme — near-black with a green code-drawn cursor line and faint
 * command-prompt grid. Terminal card slides in; the plugin-install command
 * types itself, then the clone command types. FREE · MIT and ~10 MIN SETUP
 * badges pop. Path bar appears: youtube-agent-skill / */
const Sc02: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s2[0];
  const cmd1 = '/plugin install youtube-agent';
  const cmd2 = 'git clone github.com/Jakeschincariol/youtube-agent-skill';
  const type1 = prog(t, 0.25, 1.25);
  const shown1 = cmd1.slice(0, Math.floor(type1 * cmd1.length));
  const type2 = prog(t, 1.7, 2.5);
  const shown2 = cmd2.slice(0, Math.floor(type2 * cmd2.length));
  const cursorOn = Math.floor(t * 2) % 2 === 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070D 0%, #0A1410 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s2[1] - SC.s2[0]} amt={0.04}>
        <Dots />
        {/* faint prompt grid */}
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 47px, rgba(62,217,126,0.05) 47px, rgba(62,217,126,0.05) 48px)'}} />
        <PathBar parts={['youtube-agent-skill', '/']} />
        <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.money}>INSTALL — ONE COMMAND</Kicker>
        </div>
        {/* terminal card */}
        <div style={{position: 'absolute', left: 70, top: 400, width: 940, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * 80}px)`, opacity: spring(f, fps, 0.15, 0.5)}}>
          <div style={{background: '#0A0F0A', border: `3px solid ${FX.money}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(62,217,126,0.2)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '18px 24px', background: '#101410', borderBottom: '2px solid #1E2A1E'}}>
              <span style={{width: 18, height: 18, borderRadius: '50%', background: '#FF5F57'}} />
              <span style={{width: 18, height: 18, borderRadius: '50%', background: '#FEBC2E'}} />
              <span style={{width: 18, height: 18, borderRadius: '50%', background: '#28C840'}} />
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, marginLeft: 12}}>TERMINAL — CLAUDE CODE</span>
            </div>
            <div style={{padding: '30px 28px 34px', fontFamily: 'monospace', fontSize: 24, lineHeight: 1.6, color: '#E8F5E9', whiteSpace: 'nowrap', overflow: 'hidden'}}>
              <div>
                <span style={{color: FX.money, fontWeight: 800}}>$ </span>
                {shown1}
                {type1 < 1 && cursorOn && <span style={{color: FX.gold}}>▌</span>}
              </div>
              <div style={{marginTop: 22, opacity: type2 > 0 ? 1 : 0.25}}>
                <span style={{color: FX.money, fontWeight: 800}}>$ </span>
                {shown2}
                {type2 > 0 && type2 < 1 && cursorOn && <span style={{color: FX.gold}}>▌</span>}
              </div>
            </div>
          </div>
        </div>
        {/* repo files on screen (file-coverage: README.md, plugin.json, marketplace.json) */}
        <div style={{position: 'absolute', top: 720, width: '100%', display: 'flex', justifyContent: 'center', gap: 22, ...pop(f, fps, 0.9)}}>
          {['README.md', 'plugin.json', 'marketplace.json'].map((fn) => (
            <div key={fn} style={{background: FX.panel, border: `2px solid ${FX.panelEdge}`, borderRadius: 12, padding: '14px 22px'}}>
              <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 26, color: FX.ink}}>{fn}</span>
            </div>
          ))}
        </div>
        {/* badges */}
        <div style={{position: 'absolute', top: 900, width: '100%', display: 'flex', justifyContent: 'center', gap: 28}}>
          <div style={{...pop(f, fps, 1.6)}}><Chip green>FREE · MIT</Chip></div>
          <div style={{...pop(f, fps, 1.85)}}><Chip gold>~10 MIN SETUP</Chip></div>
        </div>
        <div style={{position: 'absolute', top: 1090, width: '100%', textAlign: 'center', ...rise(f, fps, 2.0, 30)}}>
          <Label color={FX.ink} size={30}>OR CLONE IT FROM GITHUB</Label>
        </div>
        <div style={{position: 'absolute', top: 1300, width: '100%', textAlign: 'center', ...rise(f, fps, 2.6, 30)}}>
          <Label color={FX.dim} size={26}>NO SIGNUP · NO API KEY · NOTHING TO CONNECT</Label>
        </div>
        {/* cursor line sweeping the terminal */}
        <div style={{position: 'absolute', left: 70, top: 400 + prog(t, 0.15, 4.0) * 220, width: 940, height: 3, background: 'rgba(62,217,126,0.35)', opacity: 0.5}} />
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 03 | WHERE: Claude Code or Codex, or paste (sent 3) =================
 * Split blue/violet — two app panels facing each other, animated dividing beam.
 * CLAUDE CODE and CODEX chips pop; chat card slides in; SKILL.md drops into it;
 * grey NO PYTHON TOOLS chip lands; templates/voice.md chip at the edge. */
const Sc03: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s3[0];
  const chip1At = wordStart(3, 'claude') - start;
  const chip2At = wordStart(3, 'codex') - start;
  const chatAt = wordStart(3, 'paste') - start;
  const dropAt = wordStart(3, 'skill') - start;
  const greyAt = wordStart(3, 'without') - start;
  const beamPulse = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #0A1128 0%, #12103A 50%, #1A0F2E 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s3[1] - SC.s3[0]} amt={0.04}>
        <Dots />
        {/* dividing beam */}
        <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 6, marginLeft: -3, background: `linear-gradient(180deg, ${FX.cyan}, #fff, #A78BFA)`, opacity: 0.45 + 0.35 * beamPulse, boxShadow: `0 0 ${26 + 18 * beamPulse}px rgba(167,139,250,0.55)`}} />
        <PathBar parts={['youtube-agent-skill', 'skills', '/']} />
        <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>WHERE IT RUNS</Kicker>
        </div>
        {/* two choice chips */}
        <div style={{position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center', gap: 36}}>
          <div style={{...pop(f, fps, chip1At)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 20, padding: '26px 34px', textAlign: 'center', boxShadow: '0 0 34px rgba(53,196,232,0.3)'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: FX.cyan}}>CLAUDE CODE</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, marginTop: 6}}>PAID PLAN</div>
            </div>
          </div>
          <div style={{...pop(f, fps, chip2At)}}>
            <div style={{background: FX.panel, border: `3px solid #A78BFA`, borderRadius: 20, padding: '26px 34px', textAlign: 'center', boxShadow: '0 0 34px rgba(167,139,250,0.3)'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: '#C4B5FD'}}>CODEX</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim, marginTop: 6}}>CHATGPT APP</div>
            </div>
          </div>
        </div>
        {/* chat window card */}
        <div style={{position: 'absolute', left: 90, top: 700, width: 900, transform: `translateX(${(1 - spring(f, fps, Math.max(0, chatAt), 0.5)) * 80}px)`, opacity: spring(f, fps, Math.max(0, chatAt), 0.5)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            <div style={{background: '#101014', padding: '18px 28px', display: 'flex', alignItems: 'center', gap: 12}}>
              <span style={{width: 16, height: 16, borderRadius: '50%', background: FX.cyan, boxShadow: '0 0 14px rgba(53,196,232,0.8)'}} />
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: '#fff'}}>CHAT — PASTE A SKILL</span>
            </div>
            <div style={{padding: '28px 30px', display: 'flex', alignItems: 'center', gap: 22}}>
              {/* SKILL.md file dropping in */}
              <div style={{opacity: clamp01((t - dropAt) / 0.3), transform: `translateY(${(1 - clamp01((t - dropAt) / 0.3)) * -90}px) rotate(${(1 - clamp01((t - dropAt) / 0.3)) * 8}deg)`}}>
                <div style={{width: 150, height: 190, background: FX.paper, borderRadius: 12, padding: '16px 14px', boxSizing: 'border-box', boxShadow: '0 14px 34px rgba(0,0,0,0.5)'}}>
                  <div style={{fontFamily: FF, fontWeight: 900, fontSize: 22, color: FX.paperInk}}>SKILL.md</div>
                  <div style={{marginTop: 12, height: 6, background: '#C9C4B8', borderRadius: 3}} />
                  <div style={{marginTop: 8, height: 6, background: '#C9C4B8', borderRadius: 3, width: '80%'}} />
                  <div style={{marginTop: 8, height: 6, background: '#C9C4B8', borderRadius: 3, width: '65%'}} />
                  <div style={{marginTop: 8, height: 6, background: FX.gold, borderRadius: 3, width: '45%'}} />
                </div>
              </div>
              <div style={{flex: 1}}>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 30, lineHeight: 1.35, color: FX.ink}}>Drop one SKILL.md into any chat — it works as a mode.</div>
                <div style={{fontFamily: FF, fontWeight: 700, fontSize: 25, color: FX.dim, marginTop: 10}}>No install. No plugin. Just paste.</div>
              </div>
            </div>
          </div>
        </div>
        {/* grey chip — the paste path's cost, landing with the VO line */}
        <div style={{position: 'absolute', top: 1230, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, greyAt)}}>
          <div style={{background: 'rgba(90,94,104,0.25)', border: '2px solid #5A5E68', borderRadius: 999, padding: '14px 30px'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: '#C9CDD6'}}>NO PYTHON TOOLS</span>
          </div>
        </div>
        {/* voice template chip at the edge */}
        <div style={{position: 'absolute', top: 1420, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, 1.4, 30)}}>
          <Label color={FX.dim} size={26}>EVERY SKILL READS · templates/voice.md</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 04 | HOW: open a skill, say your idea (sent 4) =================
 * Ink-blue writer's-desk — dark blue with code-drawn paper sheets and a moving
 * pen-line. Skill card opens (skills/yt-script/); HOOK, TITLE, PLAN chips type
 * out in sequence; upload-arrow chip rises. */
const Sc04: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s4[0];
  const hookAt = wordStart(4, 'hook') - start;
  const titleAt = wordStart(4, 'title') - start;
  const planAt = wordStart(4, 'plan') - start;
  /* upload arrow rises on "writes" — the plan chip lands last, so anchoring the
   * arrow to "plan" would leave it 0s of screen time before the scene ends. */
  const upAt = wordStart(4, 'writes') - start;
  const penX = prog(t, 0, SC.s4[1] - SC.s4[0]) * 900;
  const typeChip = (word: string, at: number) => {
    const p = prog(t, at, 0.5);
    return word.slice(0, Math.floor(p * word.length));
  };
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #050D1F 0%, #0A1B3D 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s4[1] - SC.s4[0]} amt={0.04}>
        <Dots />
        {/* paper sheets */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 90 + i * 30, top: 330 + i * 14, width: 900 - i * 60, height: 560, background: i === 2 ? FX.paper : 'rgba(237,234,226,0.16)', borderRadius: 20, transform: `rotate(${(i - 1) * 1.2}deg)`, opacity: i === 2 ? 1 : 0.5}} />
        ))}
        {/* moving pen-line across the top sheet */}
        <div style={{position: 'absolute', left: 120, top: 372, width: 840, height: 4, background: 'rgba(20,22,28,0.15)', borderRadius: 2}} />
        <div style={{position: 'absolute', left: 120 + penX, top: 360, width: 26, height: 26, borderRadius: '50%', background: FX.gold, opacity: 0.9, boxShadow: '0 0 18px rgba(245,197,24,0.8)'}} />
        <PathBar parts={['skills', 'yt-script', '/']} />
        <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.gold}>HOW YOU USE IT</Kicker>
        </div>
        {/* skill card */}
        <div style={{position: 'absolute', left: 140, top: 430, width: 800, ...pop(f, fps, 0.15)}}>
          <div style={{background: 'rgba(5,8,15,0.88)', border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '22px 28px', display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 0 40px rgba(245,197,24,0.25)'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: FX.gold}}>yt-script</span>
            <span style={{fontFamily: FF, fontWeight: 700, fontSize: 25, color: FX.dim}}>SKILL.md — OPEN</span>
          </div>
        </div>
        {/* output chips type out in sequence */}
        <div style={{position: 'absolute', top: 620, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
          <div style={{opacity: t >= hookAt ? 1 : 0, transform: `translateY(${t >= hookAt ? 0 : 20}px)`}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 999, padding: '18px 44px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: FX.cyan}}>HOOK — {typeChip('writes the hook', hookAt)}</span>
            </div>
          </div>
          <div style={{opacity: t >= titleAt ? 1 : 0, transform: `translateY(${t >= titleAt ? 0 : 20}px)`}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 999, padding: '18px 44px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: FX.gold}}>TITLE — {typeChip('writes the title', titleAt)}</span>
            </div>
          </div>
          <div style={{opacity: t >= planAt ? 1 : 0, transform: `translateY(${t >= planAt ? 0 : 20}px)`}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 999, padding: '18px 44px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: FX.money}}>PLAN — {typeChip('writes the plan', planAt)}</span>
            </div>
          </div>
        </div>
        {/* upload arrow rises */}
        <div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, upAt, 60, 0.5)}}>
          <div style={{background: FX.money, borderRadius: 999, padding: '20px 54px', boxShadow: '0 0 44px rgba(62,217,126,0.45)'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: '#0B0F19'}}>↑ YOU UPLOAD</span>
          </div>
        </div>
        <div style={{position: 'absolute', top: 1330, width: '100%', textAlign: 'center', ...rise(f, fps, upAt + 0.3, 30)}}>
          <Label color={FX.ink} size={30}>SAY YOUR IDEA — IT DOES THE PREP</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 05 | EVERY FEATURE: the rapid-fire fan (sent 5) =================
 * File-explorer theme — dark blue-grey with code-drawn folder-tree lines and a
 * glowing path beam that travels down the tree as the VO names the skills.
 * skills/ folder opens (xray-scan beam), all 11 skill cards fan out in a grid
 * (card-fan deal: 0.08s stagger, slight rotation), the six tool files fan out
 * below, a "21" badge glows on hooks.json, two job chips highlight on the
 * final two spoken names. All 11 skill names + all 6 tool filenames visible. */
const SKILLS = ['yt-script', 'yt-package', 'yt-edit', 'yt-comment', 'yt-plan', 'yt-viral', 'yt-retention', 'yt-shorts', 'yt-seo', 'yt-chapters', 'yt-audit'];
const SKILL_WORDS = ['script', 'package', 'edit', 'comment', 'plan', 'viral', 'retention', 'shorts', 'seo', 'chapters', 'audit'];
const TOOLS = ['hookscore.py', 'title.py', 'deadair.py', 'chapters.py', 'retention.py', 'swipe.py'];
const Sc05: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s5[0];
  const beamP = prog(t, 0.1, 1.2);
  const fanAt = 0.3;
  const toolsAt = 1.7;
  const glowAt = 2.6;
  const job1At = wordStart(5, 'chapters') - start;
  const job2At = wordStart(5, 'audit') - start;
  // which skill is being spoken right now (gold highlight, no SFX — one sound for the fan)
  const activeSkill = (() => {
    for (let i = 0; i < SKILL_WORDS.length; i++) {
      const ws = WORDS.filter((w) => w.sent === 5 && w.w.toLowerCase().replace(/[.,]/g, '') === SKILL_WORDS[i]);
      if (ws.length && t + start >= ws[0].start && t + start < ws[0].end + 0.1) return i;
    }
    return -1;
  })();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0F1C 0%, #121A2E 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s5[1] - SC.s5[0]} amt={0.03}>
        <Dots />
        {/* folder-tree lines: one vertical spine + top branch */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity: 0.5}}>
          <line x1={120} y1={360} x2={120} y2={1500} stroke="#22304A" strokeWidth={2} strokeDasharray="4 8" />
          <line x1={120} y1={360} x2={960} y2={360} stroke="#22304A" strokeWidth={2} strokeDasharray="4 8" />
          <line x1={120} y1={850} x2={960} y2={850} stroke="#22304A" strokeWidth={2} strokeDasharray="4 8" />
          <line x1={120} y1={1150} x2={960} y2={1150} stroke="#22304A" strokeWidth={2} strokeDasharray="4 8" />
        </svg>
        {/* glowing path beam travelling down the tree (xray-scan pattern) */}
        <div style={{position: 'absolute', left: 110, top: 360 + beamP * 1140, width: 20, height: 90, background: 'linear-gradient(180deg, transparent, rgba(245,197,24,0.7), transparent)', borderRadius: 10, opacity: 0.8}} />
        <PathBar parts={['skills', '/']} />
        <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.gold}>EVERY FEATURE — ALL ELEVEN</Kicker>
        </div>
        {/* 11 skill folder cards fan out (card-fan: 0.08s deal stagger, slight rotation) */}
        <div style={{position: 'absolute', left: 74, top: 330, width: 932}}>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 16}}>
            {SKILLS.map((s, i) => {
              const at = fanAt + i * 0.08;
              const p = easeOutCubic(clamp01((t - at) / 0.3));
              const rot = (i % 3 - 1) * 2.5 * (1 - p);
              const active = i === activeSkill;
              return (
                <div key={s} style={{width: 300, opacity: p, transform: `scale(${0.6 + 0.4 * p}) rotate(${rot}deg)`}}>
                  <div style={{background: active ? 'rgba(245,197,24,0.18)' : FX.panel, border: `3px solid ${active ? FX.gold : FX.panelEdge}`, borderRadius: 14, padding: '16px 14px', textAlign: 'center', boxShadow: active ? '0 0 30px rgba(245,197,24,0.5)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
                    <svg width={30} height={24} viewBox="0 0 30 24" fill={active ? FX.gold : '#7A8699'}>
                      <path d="M1 4a3 3 0 013-3h6l3 4h13a3 3 0 013 3v13a3 3 0 01-3 3H4a3 3 0 01-3-3V4z" />
                    </svg>
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 0.5, color: active ? FX.gold : FX.ink}}>{s}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* 6 python tools */}
        <div style={{position: 'absolute', left: 74, top: 850, width: 932, opacity: spring(f, fps, toolsAt, 0.4)}}>
          <div style={{textAlign: 'center', marginBottom: 14}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: FX.cyan}}>6 PYTHON TOOLS</span>
          </div>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 14}}>
            {TOOLS.map((tool, i) => {
              const at = toolsAt + 0.15 + i * 0.08;
              const p = easeOutCubic(clamp01((t - at) / 0.3));
              return (
                <div key={tool} style={{width: 300, opacity: p, transform: `scale(${0.6 + 0.4 * p})`}}>
                  <div style={{background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '12px 14px', textAlign: 'center'}}>
                    <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 24, color: FX.ink}}>{tool}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* hooks.json · 21 badge */}
        <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', opacity: clamp01((t - glowAt) / 0.4)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, background: FX.panel, border: `2px solid ${FX.gold}`, borderRadius: 999, padding: '12px 28px', boxShadow: `0 0 ${20 + 20 * Math.abs(Math.sin(t * 3))}px rgba(245,197,24,0.45)`}}>
            <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 26, color: FX.ink}}>hooks.json</span>
            <span style={{fontFamily: FB, fontSize: 34, color: '#0B0F19', background: FX.gold, borderRadius: 999, padding: '2px 16px'}}>21</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: FX.dim}}>HOOK FORMULAS</span>
          </div>
        </div>
        {/* two job chips highlight in sequence */}
        <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', justifyContent: 'center', gap: 28}}>
          <div style={{opacity: t >= job1At ? 1 : 0.25, transform: `scale(${t >= job1At ? 1 : 0.92})`}}>
            <div style={{background: t >= job1At ? 'rgba(62,217,126,0.2)' : FX.panel, border: `3px solid ${t >= job1At ? FX.money : FX.panelEdge}`, borderRadius: 999, padding: '16px 34px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: t >= job1At ? FX.money : FX.dim}}>✓ HOOKS SCORED</span>
            </div>
          </div>
          <div style={{opacity: t >= job2At ? 1 : 0.25, transform: `scale(${t >= job2At ? 1 : 0.92})`}}>
            <div style={{background: t >= job2At ? 'rgba(62,217,126,0.2)' : FX.panel, border: `3px solid ${t >= job2At ? FX.money : FX.panelEdge}`, borderRadius: 999, padding: '16px 34px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: t >= job2At ? FX.money : FX.dim}}>✓ TITLES PAIRED</span>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 06 | WHAT IT DOES NOT DO: the red wall (sent 6) =================
 * Red-charcoal warning theme — dark red with code-drawn hazard stripes at the
 * edges, pulsing slowly. Five ❌ cards slam in one by one (stamp-slam each,
 * distinct SFX per card). ❌ marks are clean CSS crosses, never scratch lines. */
const NO_CARDS = [
  {label: 'PUBLISH', word: 'publishes'},
  {label: 'UPLOAD', word: 'uploads'},
  {label: 'EDIT VIDEO', word: 'edits'},
  {label: 'DRAW THUMBNAIL', word: 'draws'},
  {label: 'PROMISE VIRALITY', word: 'promises'},
];
const Sc06: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s6[0];
  const stripePulse = 0.4 + 0.4 * Math.sin(t * 2.2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #1A0608 0%, #2A0A0C 55%, #0A0505 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s6[1] - SC.s6[0]} amt={0.03}>
        {/* hazard stripes at the edges */}
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 34, background: `repeating-linear-gradient(45deg, ${FX.red} 0px, ${FX.red} 14px, #1A0608 14px, #1A0608 28px)`, opacity: stripePulse}} />
        <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 34, background: `repeating-linear-gradient(-45deg, ${FX.red} 0px, ${FX.red} 14px, #1A0608 14px, #1A0608 28px)`, opacity: stripePulse}} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.red}>WHAT IT NEVER DOES</Kicker>
        </div>
        {/* five ❌ cards slam in sequence on the spoken verbs — flat settle, never tilted */}
        <div style={{position: 'absolute', left: 90, top: 330, width: 900, display: 'flex', flexDirection: 'column', gap: 30}}>
          {NO_CARDS.map((c, i) => {
            const at = wordStart(6, c.word) - start;
            return (
              <div key={c.label} style={{...slamFlat(f, fps, Math.max(0, at))}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 26, background: 'rgba(10,4,6,0.8)', border: `3px solid ${FX.red}`, borderRadius: 20, padding: '26px 32px', boxShadow: '0 0 34px rgba(229,72,77,0.3)'}}>
                  <CrossMark size={52} />
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: FX.redSoft}}>{c.label}</span>
                  <span style={{marginLeft: 'auto', fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: FX.dim}}>NEVER</span>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 1260, width: '100%', textAlign: 'center', ...rise(f, fps, 0.3, 30)}}>
          <Label color={FX.dim} size={28}>FIVE LIMITS — NO EXCEPTIONS</Label>
        </div>
        <div style={{position: 'absolute', top: 1440, width: '100%', textAlign: 'center', ...rise(f, fps, 5.2, 30)}}>
          <Label color={FX.ink} size={30}>IT WRITES. IT DOES NOT RUN YOUR CHANNEL.</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE 07 | VERDICT + CLOSE (sent 7) =================
 * Gold-on-dark verdict theme — dark with a gold spotlight center and rising
 * light. Kinetic line "IT WRITES. YOU UPLOAD." (mask-rise-title pattern);
 * closing question card rises; subscribe plate slides in with bell; end-card
 * line fades in. VO runs to the very end — no silent tail. */
const Sc07: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.s7[0];
  const qAt = wordStart(7, 'which') - start;
  const subAt = wordStart(7, 'subscribe') - start;
  const bellSwing = t >= subAt + 0.4 ? Math.sin((t - subAt - 0.4) * 7) * 10 * Math.max(0, 1 - (t - subAt - 0.4) / 1.8) : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0D0A06 0%, #1A1408 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.s7[1] - SC.s7[0]} amt={0.03}>
        {/* spotlight + rising light */}
        <div style={{position: 'absolute', left: '50%', top: -200, marginLeft: -420, width: 840, height: 900, background: 'radial-gradient(ellipse at center, rgba(245,197,24,0.22) 0%, transparent 65%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'radial-gradient(ellipse at center bottom, rgba(245,197,24,0.16) 0%, transparent 70%)', opacity: 0.5 + 0.5 * prog(t, 0, 5)}} />
        {/* kinetic headline — two lines so nothing touches the frame edge */}
        <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'IT', color: '#FFFFFF'}, {text: 'WRITES.', color: FX.gold},
            ]}
            startSec={0.15} staggerSec={0.22} risePx={36} fontSize={128} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        <div style={{position: 'absolute', top: 410, width: '100%', textAlign: 'center', padding: '0 36px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'YOU', color: '#FFFFFF'}, {text: 'UPLOAD.', color: FX.gold},
            ]}
            startSec={0.55} staggerSec={0.22} risePx={36} fontSize={128} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        {/* closing question card */}
        <div style={{position: 'absolute', top: 640, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, Math.max(0, qAt), 60, 0.5)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 24, padding: '30px 54px', boxShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 46, letterSpacing: 2, color: FX.ink}}>WHICH SKILL FIRST?</span>
          </div>
        </div>
        <div style={{position: 'absolute', top: 830, width: '100%', textAlign: 'center', ...rise(f, fps, Math.max(0, qAt + 0.4), 30)}}>
          <Label color={FX.dim} size={28}>TELL ME BELOW</Label>
        </div>
        {/* subscribe plate + bell */}
        <div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, ...pop(f, fps, Math.max(0, subAt))}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{background: FX.gold, borderRadius: 16, padding: '20px 54px', boxShadow: '0 0 40px rgba(245,197,24,0.4)'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: '#0B0F19'}}>SUBSCRIBE</span>
            </div>
            <svg width={58} height={58} viewBox="0 0 24 24" fill={FX.gold} style={{transform: `rotate(${bellSwing}deg)`, transformOrigin: 'top center'}}>
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </div>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: FX.dim}}>SUBSCRIBE FOR MORE STORIES WITH ON TOP DOCUMENTARY</span>
        </div>
        {/* end-card line */}
        <div style={{position: 'absolute', top: 1330, width: '100%', textAlign: 'center', opacity: clamp01((t - 4.2) / 0.5)}}>
          <Label color={FX.gold} size={28}>FULL DEEP DIVE — 4–6 MIN VIDEO COMING</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= main composition — 60 fps, 1080x1920 =================
 * Sequences overlap 6 frames so transitions never empty the screen.
 * Duration is set in index.tsx from the measured VO (LAST_END + 0.28s tail). */
const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 880}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 760}, {size: 5, top: 1200, left: 150}, {size: 4, top: 1450, left: 900},
  {size: 6, top: 1620, left: 420}, {size: 4, top: 300, left: 560}, {size: 5, top: 1080, left: 980},
  {size: 4, top: 1750, left: 700}, {size: 5, top: 560, left: 60}, {size: 4, top: 1330, left: 640},
];

/** Scene Sequence table — computed from measured VO (60 fps, 6-frame overlap). */
export const SEQ = (fps: number) => {
  const keys = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'] as const;
  const out: {key: (typeof keys)[number]; from: number; dur: number}[] = [];
  let cursor = 0;
  for (const k of keys) {
    const [a, b] = SC[k];
    const from = Math.max(0, Math.round(a * fps) - (out.length ? 6 : 0));
    const endF = Math.round(b * fps);
    const dur = endF - from + 6;
    out.push({key: k, from, dur});
    cursor = from + dur;
  }
  return {seqs: out, total: cursor};
};

export const YoutubeAgentSkillShort: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = Math.round((LAST_END + 0.28) * fps);
  const drift = prog(f, 0, total);
  const SCENES: Record<string, React.FC> = {s1: Sc01, s2: Sc02, s3: Sc03, s4: Sc04, s5: Sc05, s6: Sc06, s7: Sc07};
  const {seqs} = SEQ(fps);
  return (
    <AbsoluteFill style={{background: FX.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`}}>
        <Dots />
        <Orb size={840} color="rgba(53,196,232,0.5)" drift={{x: 54, y: 26, durSec: 27}} style={{top: -300, left: -240}} opacity={0.24} />
        <Orb size={720} color="rgba(240,161,60,0.4)" drift={{x: -44, y: -30, durSec: 33}} style={{bottom: -280, right: -200}} opacity={0.1} />
        <Motes motes={MOTES} durSec={3.6} color="rgba(53,196,232,0.5)" />
      </div>
      {seqs.map(({key, from, dur}) => {
        const C = SCENES[key];
        return (
          <Sequence key={key} from={from} durationInFrames={dur}>
            <C />
          </Sequence>
        );
      })}
      <div style={{position: 'absolute', top: 54, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={58} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 58, right: 100, fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim, zIndex: 20}}>YOUTUBE AGENT SKILL</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
