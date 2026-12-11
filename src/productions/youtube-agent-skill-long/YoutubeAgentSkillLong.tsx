import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Crown} from '../nokia-short/art';
import {Counter} from '../../components/Counter';
import {KineticType} from '../../components/KineticType';
import {Dots, Motes, Orb, clamp01, easeOutCubic, fmtInt, lerp, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* YouTube Agent Skill LONG video — "11 Free AI Skills for YouTube — Every File Explained".
 * 10 chapters, 1920x1080, 60 fps, English VO ronan. Direct build, NO demo (user
 * decision 2026-12-10). Motion graphics ADAPT the ypp-short / ftx-short reference
 * compositions and the youtube-agent-skill Short's patterns (spring / pop / rise /
 * slam entrances, Push slow push-in, Counter, KineticType, ChartLine) with Opus-motion
 * patterns adapted in (number-counter, stamp-slam, speed-lines, stage-curtain,
 * card-fan, mask-rise-title, xray-scan beam). Backgrounds are React code only, one
 * environment per chapter (GLOBAL_RULES §3). Captions: 2–3 words at a time, current
 * word in a white badge, key words yellow. VO + SFX only, no music. Chapter
 * boundaries anchored to measured VO sentence times (words.ts), so visuals follow
 * the finished audio.
 * STYLE (user decision 2026-12-10 ~14:16 EST — STYLE_REF.md ADOPT): COPY ONLY the
 * benefit pill (white pill beside a skill row), the object card (file-list/repo
 * card), the detailing + structure display (folder tree with rows), and the repo
 * presentation — with the orange rounded-rectangle spotlight on the discussed row
 * (other rows dim grey). EVERYTHING ELSE IS OURS: own code backgrounds, own
 * captions, own dense motion, own SFX, own structure per LONG_VIDEO_OUTLINE.md.
 * D28 LESSON (MrBeast film): captions live at the bottom; NO data line, counter
 * or label may sit in the caption zone — data lines stay at y <= 880 (1080 high). */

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
const LAST_END = WORDS.length ? WORDS[WORDS.length - 1].end : 306.83;

/* chapter spans (global seconds) — sentence ranges per VO_LONG.md:
 * c0 hook sents 1–3; c1 repo 4–11; c2 install 12–18; c3 where+how 19–27;
 * c4 writers 28–40; c5 fixers 41–50; c6 readers 51–58; c7 planners 59–64;
 * c8 limits 65–76; c9 verdict 77–84. */
const SC = {
  c0: [sentStart(1), sentEnd(3)],
  c1: [sentStart(4), sentEnd(11)],
  c2: [sentStart(12), sentEnd(18)],
  c3: [sentStart(19), sentEnd(27)],
  c4: [sentStart(28), sentEnd(40)],
  c5: [sentStart(41), sentEnd(50)],
  c6: [sentStart(51), sentEnd(58)],
  c7: [sentStart(59), sentEnd(64)],
  c8: [sentStart(65), sentEnd(76)],
  c9: [sentStart(77), LAST_END + 0.3],
} as const;
const CH_KEYS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'] as const;
const CH_NAMES = ['HOOK', 'THE REPO', 'INSTALL IT', 'WHERE + HOW', 'THE WRITERS', 'THE FIXERS', 'THE READERS', 'THE PLANNERS', 'WHAT IT DOES NOT DO', 'VERDICT'];

/** Slow cinematic push-in — keeps every hold beat alive. */
const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.05, children}) => {
  const {f, fps} = useT();
  const t = f / fps;
  const s = 1 + prog(t, 0, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};

const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = FX.cyan}) => (
  <div style={{display: 'inline-block', background: FX.panel, border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, padding: '10px 22px', borderRadius: 999}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.dim, size = 30}) => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 3, color, textAlign: 'center'}}>{children}</div>
);
const Chip: React.FC<{children: React.ReactNode; gold?: boolean; red?: boolean; green?: boolean; cyan?: boolean}> = ({children, gold, red, green, cyan}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.85)', border: `2px solid ${red ? FX.red : gold ? FX.gold : green ? FX.money : cyan ? FX.cyan : FX.panelEdge}`, borderRadius: 999, padding: '11px 24px', fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: red ? FX.redSoft : gold ? FX.gold : green ? FX.money : cyan ? FX.cyan : FX.ink, whiteSpace: 'nowrap'}}>{children}</div>
);

/** Benefit pill — COPY from the reference Short: the white pill label beside a
 * skill row explaining its job (e.g. yt-script → "Idea -> hooks + script"). */
const BenefitPill: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{display: 'inline-block', background: '#FFFFFF', borderRadius: 999, padding: '8px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 0.5, color: '#0B0F19', whiteSpace: 'nowrap', boxShadow: '0 4px 18px rgba(0,0,0,0.45)'}}>{children}</div>
);

/** Skill row — the discussed row gets the orange rounded-rectangle spotlight,
 * other rows dim grey (COPY from the reference Short's card/pill system). */
const SkillRow: React.FC<{name: string; pill: string; active: boolean; dim?: boolean; color?: string}> = ({name, pill, active, dim, color = FX.gold}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', background: active ? 'rgba(245,197,24,0.10)' : FX.panel, border: `3px solid ${active ? FX.amber : FX.panelEdge}`, borderRadius: 16, padding: '16px 22px', opacity: dim && !active ? 0.45 : 1, boxShadow: active ? '0 0 34px rgba(240,161,60,0.45)' : 'none'}}>
    <svg width={34} height={27} viewBox="0 0 30 24" fill={active ? FX.gold : '#7A8699'}>
      <path d="M1 4a3 3 0 013-3h6l3 4h13a3 3 0 013 3v13a3 3 0 01-3 3H4a3 3 0 01-3-3V4z" />
    </svg>
    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 0.5, color: active ? FX.gold : FX.ink, whiteSpace: 'nowrap'}}>{name}</span>
    <BenefitPill>{pill}</BenefitPill>
  </div>
);

/** Path bar — the repo folder tree, deepening per chapter (the storyline IS the tree). */
const PathBar: React.FC<{parts: string[]}> = ({parts}) => (
  <div style={{position: 'absolute', top: 138, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 8, fontFamily: FF, fontWeight: 700, fontSize: 25, letterSpacing: 1, color: FX.dim, whiteSpace: 'nowrap', overflow: 'hidden'}}>
    {parts.map((p, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span style={{color: FX.gold}}>›</span>}
        <span style={i === parts.length - 1 ? {color: FX.gold, fontWeight: 900} : {}}>{p}</span>
      </React.Fragment>
    ))}
  </div>
);

/** Chapter rail — 10 segments, current chapter gold, done chapters green, upcoming dim. */
const ChapterRail: React.FC<{current: number}> = ({current}) => (
  <div style={{position: 'absolute', top: 96, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 10}}>
    {CH_NAMES.map((n, i) => (
      <div key={n} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5}}>
        <div style={{width: '100%', height: 6, borderRadius: 3, background: i < current ? FX.money : i === current ? FX.gold : '#22304A', boxShadow: i === current ? '0 0 12px rgba(245,197,24,0.7)' : 'none'}} />
        <span style={{fontFamily: FF, fontWeight: i === current ? 900 : 700, fontSize: 15, letterSpacing: 1, color: i < current ? FX.money : i === current ? FX.gold : FX.dim, whiteSpace: 'nowrap'}}>{i === current ? n : `${i + 1}`}</span>
      </div>
    ))}
  </div>
);

/** Clean ❌ cross mark (GLOBAL FIXES rule 3: failure marks = ❌, never scratch lines). */
const CrossMark: React.FC<{size?: number; color?: string}> = ({size = 44, color = FX.red}) => (
  <div style={{position: 'relative', width: size, height: size, flexShrink: 0}}>
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(45deg)', boxShadow: `0 0 12px ${color}`}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(-45deg)', boxShadow: `0 0 12px ${color}`}} />
  </div>
);

/* ---------------- captions — 2–3 words at a time ----------------
 * Current word in a WHITE badge, key words YELLOW. Compact centered pill
 * at the bottom (bottom: 40). Data lines never enter this zone (y <= 880). */
const KEYWORDS = new Set([
  'eleven', 'six', 'zero', 'skills', 'tools', 'cost', 'free', 'command', 'github',
  'claude', 'code', 'codex', 'paid', 'plan', 'paste', 'skill', 'hook', 'title',
  'script', 'package', 'edit', 'comment', 'viral', 'retention', 'shorts', 'seo',
  'chapters', 'audit', 'publishes', 'uploads', 'edits', 'video', 'draws',
  'thumbnails', 'promises', 'virality', 'writes', 'upload', 'subscribe',
  'documentary', 'channel', 'repo', 'install', 'marketplace', 'plugin', 'clone',
  'voice', 'template', 'formulas', 'heuristic', 'predictor', 'description',
  'searches', 'tags', 'transcript', 'retention', 'curve', 'median', 'outlier',
  'fix', 'week', 'calendar', 'anchor', 'piles', 'bait', 'praise', 'corrections',
  'questions', 'limits', 'print', 'autopilot', 'assistant', 'prep', 'kill',
  'youtube', 'jakeschincariol', 'jake', 'schincariol', 'stars', 'forks',
  'commit', 'python', 'files', 'file', 'every', 'never', 'first', 'start',
  'comments', 'below', 'stories', 'top', 'sixty', 'forty', 'seventy-four',
  'five', 'three', 'twenty-one', 'ten', 'minutes',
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
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, display: 'flex', justifyContent: 'center', zIndex: 30}}>
      <div style={{background: 'rgba(5,8,15,0.82)', borderRadius: 999, padding: '14px 28px', fontSize: 40, lineHeight: 1.2, fontWeight: 600, textAlign: 'center', fontFamily: FF, color: FX.ink}}>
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

/* ================= SCENE c0 | HOOK: Did ChatGPT just kill YouTube? (sents 1–3) =================
 * GitHub-dark with a faint green star-field grid, slowly drifting. Kinetic
 * question slams in, a red FALSE tag lands on the claim, a big NO. stamp
 * slams, then the "11 FREE SKILLS" chip pops on "eleven" and the promise
 * line rises. Hook type: QUESTION + contradiction (different from the
 * Short's number-shock hook and the OpenAI Short's contradiction hook). */
const Sc00: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c0[0];
  const noAt = wordStart(2, 'no') - start;
  const chipAt = wordStart(3, 'eleven') - start;
  const promiseAt = wordStart(3, 'shows') - start;
  const stars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => ({
    x: 80 + ((i * 173) % 1760),
    y: 200 + ((i * 251) % 700),
    s: 4 + (i % 3) * 2,
    ph: i * 1.1,
  }));
  return (
    <AbsoluteFill style={{background: '#0D1117', overflow: 'hidden'}}>
      <Push dur={SC.c0[1] - SC.c0[0]} amt={0.04}>
        <Dots />
        <div style={{position: 'absolute', inset: -40, transform: `translate(${Math.sin(t * 0.4) * 12}px, ${Math.cos(t * 0.3) * 10}px)`}}>
          {stars.map((st, i) => (
            <div key={i} style={{position: 'absolute', left: st.x, top: st.y, width: st.s, height: st.s, borderRadius: '50%', background: '#3ED97E', opacity: 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + st.ph)), boxShadow: '0 0 12px rgba(62,217,126,0.7)'}} />
          ))}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(ellipse at 50% 30%, rgba(62,217,126,0.10) 0%, transparent 60%)'}} />
        <ChapterRail current={0} />
        <PathBar parts={['youtube-agent-skill', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.red}>THE VIRAL CLAIM</Kicker>
        </div>
        {/* kinetic question */}
        <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'DID', color: '#FFFFFF'}, {text: 'CHATGPT', color: FX.gold}, {text: 'JUST', color: '#FFFFFF'},
            ]}
            startSec={0.15} staggerSec={0.18} risePx={36} fontSize={118} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'KILL', color: FX.redSoft}, {text: 'YOUTUBE?', color: '#FFFFFF'},
            ]}
            startSec={0.55} staggerSec={0.18} risePx={36} fontSize={118} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        {/* FALSE tag on the claim */}
        <div style={{position: 'absolute', top: 300, right: 210, ...slamFlat(f, fps, 1.1)}}>
          <div style={{background: 'rgba(10,4,6,0.85)', border: `4px solid ${FX.red}`, color: FX.redSoft, fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 3, padding: '10px 26px', borderRadius: 12, transform: 'rotate(6deg)'}}>FALSE</div>
        </div>
        {/* NO. stamp slams on the spoken "No." */}
        <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', ...slamFlat(f, fps, Math.max(0, noAt))}}>
          <div style={{background: 'rgba(10,4,6,0.85)', border: `6px solid ${FX.money}`, color: FX.money, fontFamily: FB, fontSize: 130, letterSpacing: 6, padding: '6px 60px 0', borderRadius: 20, boxShadow: '0 0 60px rgba(62,217,126,0.4)'}}>NO.</div>
        </div>
        {/* 11 FREE SKILLS chip pops on "eleven" */}
        <div style={{position: 'absolute', top: 760, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, Math.max(0, chipAt))}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '20px 48px', boxShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <span style={{fontFamily: FB, fontSize: 64, color: FX.gold, lineHeight: 1}}>11</span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: FX.ink}}> FREE SKILLS</span>
          </div>
        </div>
        {/* promise line */}
        <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', ...rise(f, fps, Math.max(0, promiseAt), 30)}}>
          <Label color={FX.ink} size={28}>EVERY FILE · EVERY TOOL · EVERY LIMIT</Label>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c1 | THE REPO (sents 4–11) =================
 * Repo-blue theme with folder-tree lines. LEFT: the repo object card
 * (GitHub-style, code-built — never a screenshot): owner/name, FREE · MIT
 * badges, star counter 0 → 9,400 and forks counter 0 → 2,500 climbing on
 * the spoken numbers, "1 COMMIT" chip, SEP 16, 2026 date chip. RIGHT: the
 * author card — code-drawn stylized portrait (initials avatar, never a
 * pasted photo). BOTTOM: the folder-tree strip — four rows; the orange
 * spotlight moves down the rows as the VO names them (skills → tools →
 * hooks.json → voice.md), other rows dim grey. */
const TREE_ROWS = [
  {label: 'skills/', detail: '11 SKILL FOLDERS', word: 'eleven'},
  {label: '6 PYTHON TOOLS', detail: 'hookscore · title · deadair · chapters · retention · swipe', word: 'six'},
  {label: 'hooks.json', detail: '21 HOOK FORMULAS', word: 'twenty-one'},
  {label: 'templates/voice.md', detail: 'THE VOICE EVERY SKILL READS', word: 'voice'},
];
const Sc01: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c1[0];
  const starAt = wordStart(10, 'nine') - start;
  const forkAt = wordStart(10, 'two') - start;
  const activeRow = (() => {
    for (let i = TREE_ROWS.length - 1; i >= 0; i--) {
      const at = wordStart(11, TREE_ROWS[i].word) - start;
      if (t + start >= at + start && t >= at) return i;
    }
    return -1;
  })();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A1128 0%, #0D1838 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c1[1] - SC.c1[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 22% 30%, rgba(53,196,232,0.12) 0%, transparent 55%)'}} />
        <ChapterRail current={1} />
        <PathBar parts={['youtube-agent-skill', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>CHAPTER 1 — THE REPO</Kicker>
        </div>
        {/* repo object card — LEFT */}
        <div style={{position: 'absolute', left: 110, top: 260, width: 880, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * 80}px)`, opacity: spring(f, fps, 0.15, 0.5)}}>
          <div style={{background: '#0D1117', border: `3px solid ${FX.cyan}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(53,196,232,0.2)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '18px 28px', background: '#10141C', borderBottom: '2px solid #1E2A3A'}}>
              <span style={{width: 40, height: 40, borderRadius: '50%', background: FX.cyan, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 900, fontSize: 20, color: '#0B0F19'}}>GH</span>
              <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 28, color: FX.ink}}>Jakeschincariol / youtube-agent-skill</span>
            </div>
            <div style={{padding: '26px 28px 30px', display: 'flex', gap: 18, flexWrap: 'wrap'}}>
              <Chip green>FREE</Chip>
              <Chip cyan>MIT LICENCE</Chip>
              <Chip>NO SIGNUP</Chip>
              <Chip>NO API KEY</Chip>
              <Chip gold>1 COMMIT</Chip>
              <Chip>SEP 16, 2026</Chip>
            </div>
            <div style={{display: 'flex', gap: 40, padding: '0 28px 30px'}}>
              <div style={{...pop(f, fps, Math.max(0, starAt))}}>
                <div style={{fontFamily: FB, fontSize: 76, color: FX.gold, lineHeight: 1}}>
                  <Counter bare to={9400} startSec={Math.max(0, starAt)} durSec={2.6} format={(v) => fmtInt(v)} prefix="★ " />
                </div>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: FX.dim, marginTop: 6}}>GITHUB STARS</div>
              </div>
              <div style={{...pop(f, fps, Math.max(0, forkAt))}}>
                <div style={{fontFamily: FB, fontSize: 76, color: FX.cyan, lineHeight: 1}}>
                  <Counter bare to={2500} startSec={Math.max(0, forkAt)} durSec={2.2} format={(v) => fmtInt(v)} prefix="⑂ " />
                </div>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: FX.dim, marginTop: 6}}>FORKS</div>
              </div>
            </div>
          </div>
        </div>
        {/* author card — RIGHT (code-drawn stylized portrait, never a photo) */}
        <div style={{position: 'absolute', right: 110, top: 260, width: 560, transform: `translateX(${(1 - spring(f, fps, 0.4, 0.5)) * -80}px)`, opacity: spring(f, fps, 0.4, 0.5)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.panelEdge}`, borderRadius: 24, padding: '30px', textAlign: 'center', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            <div style={{width: 130, height: 130, borderRadius: '50%', margin: '0 auto', background: `linear-gradient(135deg, ${FX.cyan}, ${FX.gold})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 64, color: '#0B0F19', boxShadow: '0 0 40px rgba(53,196,232,0.4)'}}>JS</div>
            <div style={{fontFamily: FF, fontWeight: 900, fontSize: 34, color: FX.ink, marginTop: 18}}>Jake Schincariol</div>
            <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 22, color: FX.dim, marginTop: 8}}>github.com/Jakeschincariol</div>
            <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.money, marginTop: 14}}>REPO AUTHOR · SEP 16, 2026</div>
          </div>
        </div>
        {/* folder-tree strip — BOTTOM, visible from chapter start (dim);
            the orange spotlight walks the rows as the VO names them */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 690, display: 'flex', flexDirection: 'column', gap: 10}}>
          {TREE_ROWS.map((row, i) => {
            const active = i === activeRow;
            return (
              <div key={row.label}>
                <div style={{display: 'flex', alignItems: 'center', gap: 20, background: active ? 'rgba(240,161,60,0.12)' : FX.panel, border: `3px solid ${active ? FX.amber : FX.panelEdge}`, borderRadius: 14, padding: '10px 24px', boxShadow: active ? '0 0 30px rgba(240,161,60,0.4)' : 'none', opacity: active ? 1 : 0.55}}>
                  <svg width={30} height={24} viewBox="0 0 30 24" fill={active ? FX.gold : '#7A8699'}>
                    <path d="M1 4a3 3 0 013-3h6l3 4h13a3 3 0 013 3v13a3 3 0 01-3 3H4a3 3 0 01-3-3V4z" />
                  </svg>
                  <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 26, color: active ? FX.gold : FX.ink}}>{row.label}</span>
                  <span style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: active ? FX.ink : FX.dim}}>{row.detail}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c2 | INSTALL IT (sents 12–18) =================
 * Terminal theme — near-black with a green prompt grid. LEFT: terminal card
 * (object card, code-built) — the marketplace + install commands type
 * themselves, then the clone command. RIGHT: four step chips pop in
 * sequence (marketplace → install → clone → copy). BOTTOM: the voice.md
 * template card (the one file every skill reads) + the paid-plan warning
 * chip + the paste-path cost chip ("NO PYTHON TOOLS"). */
const Sc02: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c2[0];
  const cmd1 = '/plugin marketplace add Jakeschincariol/youtube-agent-skill';
  const cmd2 = '/plugin install youtube-agent';
  const cmd3 = 'git clone github.com/Jakeschincariol/youtube-agent-skill';
  const t1 = prog(t, wordStart(13, 'marketplace') - start, 2.2);
  const shown1 = cmd1.slice(0, Math.floor(t1 * cmd1.length));
  const t2 = prog(t, wordStart(13, 'install', 1) - start, 1.6);
  const shown2 = cmd2.slice(0, Math.floor(t2 * cmd2.length));
  const t3 = prog(t, wordStart(14, 'clone') - start, 2.4);
  const shown3 = cmd3.slice(0, Math.floor(t3 * cmd3.length));
  const cursorOn = Math.floor(t * 2) % 2 === 0;
  const voiceAt = wordStart(15, 'voice') - start;
  const warnAt = wordStart(17, 'warning') - start;
  const loseAt = wordStart(18, 'lose') - start;
  const STEPS = [
    {n: '1', label: 'MARKETPLACE ADD', at: wordStart(13, 'marketplace') - start},
    {n: '2', label: 'PLUGIN INSTALL', at: wordStart(13, 'install', 1) - start},
    {n: '3', label: 'GIT CLONE', at: wordStart(14, 'clone') - start},
    {n: '4', label: 'COPY SKILLS', at: wordStart(14, 'copy') - start},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070D 0%, #0A1410 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c2[1] - SC.c2[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 47px, rgba(62,217,126,0.05) 47px, rgba(62,217,126,0.05) 48px)'}} />
        <ChapterRail current={2} />
        <PathBar parts={['youtube-agent-skill', '.claude-plugin', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.money}>CHAPTER 2 — INSTALL IT · ~10 MINUTES</Kicker>
        </div>
        {/* terminal card — LEFT */}
        <div style={{position: 'absolute', left: 110, top: 260, width: 1020, transform: `translateX(${(1 - spring(f, fps, 0.15, 0.5)) * 80}px)`, opacity: spring(f, fps, 0.15, 0.5)}}>
          <div style={{background: '#0A0F0A', border: `3px solid ${FX.money}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 44px rgba(62,217,126,0.2)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '16px 24px', background: '#101410', borderBottom: '2px solid #1E2A1E'}}>
              <span style={{width: 18, height: 18, borderRadius: '50%', background: '#FF5F57'}} />
              <span style={{width: 18, height: 18, borderRadius: '50%', background: '#FEBC2E'}} />
              <span style={{width: 18, height: 18, borderRadius: '50%', background: '#28C840'}} />
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 2, color: FX.dim, marginLeft: 12}}>TERMINAL — CLAUDE CODE</span>
            </div>
            <div style={{padding: '26px 28px 30px', fontFamily: 'monospace', fontSize: 23, lineHeight: 1.7, color: '#E8F5E9', whiteSpace: 'nowrap', overflow: 'hidden'}}>
              <div>
                <span style={{color: FX.money, fontWeight: 800}}>$ </span>
                {shown1}
                {t1 > 0 && t1 < 1 && cursorOn && <span style={{color: FX.gold}}>▌</span>}
              </div>
              <div style={{marginTop: 16, opacity: t2 > 0 ? 1 : 0.25}}>
                <span style={{color: FX.money, fontWeight: 800}}>$ </span>
                {shown2}
                {t2 > 0 && t2 < 1 && cursorOn && <span style={{color: FX.gold}}>▌</span>}
              </div>
              <div style={{marginTop: 16, opacity: t3 > 0 ? 1 : 0.25}}>
                <span style={{color: FX.money, fontWeight: 800}}>$ </span>
                {shown3}
                {t3 > 0 && t3 < 1 && cursorOn && <span style={{color: FX.gold}}>▌</span>}
              </div>
            </div>
          </div>
        </div>
        {/* four step chips — RIGHT */}
        <div style={{position: 'absolute', right: 110, top: 260, width: 480, display: 'flex', flexDirection: 'column', gap: 18}}>
          {STEPS.map((s) => (
            <div key={s.n} style={{...pop(f, fps, Math.max(0, s.at))}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 18, background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 16, padding: '16px 22px'}}>
                <span style={{fontFamily: FB, fontSize: 44, color: FX.money, lineHeight: 1}}>{s.n}</span>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 1, color: FX.ink}}>{s.label}</span>
              </div>
            </div>
          ))}
        </div>
        {/* voice.md template card — BOTTOM LEFT */}
        <div style={{position: 'absolute', left: 110, top: 660, width: 1020, opacity: clamp01((t - Math.max(0, voiceAt)) / 0.4), transform: `translateY(${(1 - clamp01((t - Math.max(0, voiceAt)) / 0.4)) * 24}px)`}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 20, padding: '22px 28px', boxShadow: '0 0 34px rgba(245,197,24,0.25)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 27, color: FX.gold}}>templates/voice.md</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 2, color: FX.dim}}>— THE ONE FILE EVERY SKILL READS</span>
            </div>
            <div style={{display: 'flex', gap: 14, marginTop: 16, flexWrap: 'wrap'}}>
              {['WHO YOU TALK TO', 'HOW YOU TALK', 'WORDS NEVER USED', 'CLAIMS YOU WILL NOT MAKE'].map((c) => (
                <span key={c} style={{background: 'rgba(245,197,24,0.12)', border: '2px solid rgba(245,197,24,0.5)', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.ink}}>{c}</span>
              ))}
            </div>
          </div>
        </div>
        {/* warning + paste-path cost — BOTTOM RIGHT */}
        <div style={{position: 'absolute', right: 110, top: 660, width: 480, display: 'flex', flexDirection: 'column', gap: 16}}>
          <div style={{...pop(f, fps, Math.max(0, warnAt))}}>
            <div style={{background: 'rgba(240,161,60,0.12)', border: `3px solid ${FX.amber}`, borderRadius: 16, padding: '16px 22px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: FX.amber}}>⚠ NEEDS PAID PLAN</span>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.ink, marginTop: 6}}>Claude Code or Codex — no free ride</div>
            </div>
          </div>
          <div style={{...pop(f, fps, Math.max(0, loseAt))}}>
            <div style={{background: 'rgba(90,94,104,0.22)', border: '2px solid #5A5E68', borderRadius: 16, padding: '16px 22px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: '#C9CDD6'}}>PASTE A SKILL → NO PYTHON TOOLS</span>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c3 | WHERE + HOW (sents 19–27) =================
 * Split blue/violet. THREE panels: CLAUDE CODE (skill + tool sit together —
 * the skill tells the tool what to run), CODEX (same idea, ChatGPT app),
 * PASTE-A-SKILL (one file at a time, no tools — grey). BOTTOM: the flow
 * OPEN SKILL → GIVE VIDEO → GET PLAN / SCORE / LIST → YOU UPLOAD, plus the
 * two NEVER chips landing on their VO lines. */
const Sc03: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c3[0];
  const FLOW = [
    {label: 'OPEN A SKILL', at: wordStart(24, 'open') - start},
    {label: 'GIVE IT YOUR VIDEO', at: wordStart(24, 'give') - start},
    {label: 'GET PLAN · SCORE · LIST', at: wordStart(24, 'hands') - start},
    {label: '↑ YOU UPLOAD', at: wordStart(27, 'upload') - start},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #0A1128 0%, #12103A 50%, #1A0F2E 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c3[1] - SC.c3[0]} amt={0.03}>
        <Dots />
        <ChapterRail current={3} />
        <PathBar parts={['youtube-agent-skill', 'where', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>CHAPTER 3 — WHERE + HOW</Kicker>
        </div>
        {/* three panels */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 260, display: 'flex', gap: 28}}>
          {/* Claude Code — skill + tool together */}
          <div style={{flex: 1, ...pop(f, fps, 0.15)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 22, padding: '26px', height: 330, boxSizing: 'border-box', boxShadow: '0 0 34px rgba(53,196,232,0.3)'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: FX.cyan}}>CLAUDE CODE</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.dim, marginTop: 6}}>skill + tool sit together</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 26}}>
                <div style={{flex: 1, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '14px', textAlign: 'center'}}>
                  <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: FX.ink}}>SKILL</div>
                  <div style={{fontFamily: FF, fontWeight: 700, fontSize: 20, color: FX.dim, marginTop: 4}}>tells the tool</div>
                </div>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.gold}}>→</span>
                <div style={{flex: 1, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '14px', textAlign: 'center'}}>
                  <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: FX.ink}}>TOOL</div>
                  <div style={{fontFamily: FF, fontWeight: 700, fontSize: 20, color: FX.dim, marginTop: 4}}>does the maths</div>
                </div>
              </div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.money, marginTop: 22}}>✓ ALL 6 PYTHON TOOLS</div>
            </div>
          </div>
          {/* Codex */}
          <div style={{flex: 1, ...pop(f, fps, 0.45)}}>
            <div style={{background: FX.panel, border: '3px solid #A78BFA', borderRadius: 22, padding: '26px', height: 330, boxSizing: 'border-box', boxShadow: '0 0 34px rgba(167,139,250,0.3)'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: '#C4B5FD'}}>CODEX</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.dim, marginTop: 6}}>the same idea — ChatGPT app</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 26}}>
                <div style={{flex: 1, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '14px', textAlign: 'center'}}>
                  <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: FX.ink}}>SKILL</div>
                  <div style={{fontFamily: FF, fontWeight: 700, fontSize: 20, color: FX.dim, marginTop: 4}}>same idea</div>
                </div>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, color: FX.gold}}>→</span>
                <div style={{flex: 1, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '14px', textAlign: 'center'}}>
                  <div style={{fontFamily: FF, fontWeight: 900, fontSize: 24, color: FX.ink}}>TOOL</div>
                  <div style={{fontFamily: FF, fontWeight: 700, fontSize: 20, color: FX.dim, marginTop: 4}}>same maths</div>
                </div>
              </div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.money, marginTop: 22}}>✓ ALL 6 PYTHON TOOLS</div>
            </div>
          </div>
          {/* Paste a skill */}
          <div style={{flex: 1, ...pop(f, fps, 0.75)}}>
            <div style={{background: FX.panel, border: '2px solid #5A5E68', borderRadius: 22, padding: '26px', height: 330, boxSizing: 'border-box', opacity: 0.9}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: '#C9CDD6'}}>PASTE A SKILL</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 23, color: FX.dim, marginTop: 6}}>any plain chat — one file at a time</div>
              <div style={{marginTop: 26, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '16px', textAlign: 'center'}}>
                <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 26, color: FX.ink}}>SKILL.md</div>
                <div style={{fontFamily: FF, fontWeight: 700, fontSize: 21, color: FX.dim, marginTop: 4}}>works as a mode</div>
              </div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: '#C9CDD6', marginTop: 22}}>✕ NO PYTHON TOOLS</div>
            </div>
          </div>
        </div>
        {/* flow — BOTTOM (arrows appear only with their chip, never floating alone) */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 620, textAlign: 'center', ...rise(f, fps, Math.max(0, wordStart(23, 'how') - start), 24)}}>
          <Label color={FX.dim} size={24}>HOW IT WORKS</Label>
        </div>
        <div style={{position: 'absolute', left: 110, right: 110, top: 660, display: 'flex', alignItems: 'center', gap: 16}}>
          {FLOW.map((s, i) => (
            <React.Fragment key={s.label}>
              {i > 0 && <span style={{fontFamily: FF, fontWeight: 900, fontSize: 34, color: FX.gold, opacity: clamp01((t - Math.max(0, s.at)) / 0.3)}}>→</span>}
              <div style={{flex: 1, ...pop(f, fps, Math.max(0, s.at))}}>
                <div style={{background: i === 3 ? FX.money : FX.panel, border: `3px solid ${i === 3 ? FX.money : FX.cyan}`, borderRadius: 16, padding: '18px 10px', textAlign: 'center'}}>
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: i === 3 ? '#0B0F19' : FX.ink}}>{s.label}</span>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
        {/* two NEVER chips */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 800, display: 'flex', justifyContent: 'center', gap: 28}}>
          <div style={{...pop(f, fps, Math.max(0, wordStart(25, 'touches') - start))}}>
            <div style={{background: 'rgba(90,94,104,0.22)', border: '2px solid #5A5E68', borderRadius: 999, padding: '12px 28px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 25, letterSpacing: 2, color: '#C9CDD6'}}>NEVER TOUCHES YOUR FOOTAGE</span>
            </div>
          </div>
          <div style={{...pop(f, fps, Math.max(0, wordStart(26, 'presses') - start))}}>
            <div style={{background: 'rgba(90,94,104,0.22)', border: '2px solid #5A5E68', borderRadius: 999, padding: '12px 28px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 25, letterSpacing: 2, color: '#C9CDD6'}}>NEVER PRESSES PUBLISH</span>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c4 | THE WRITERS (sents 28–40) =================
 * Ink-blue writer's desk. LEFT rail: three skill rows with benefit pills
 * (COPY from the reference Short) — the orange spotlight moves down the
 * rows as the VO walks them: yt-script (sents 29–34) → yt-package (35–38)
 * → yt-seo (39–40). RIGHT: the detail panel for the active skill.
 * yt-script detail: 5 named hook formulas + hookscore card (5 properties,
 * 60/40 verdict, 74 real hooks, HEURISTIC NOT A PREDICTOR). yt-package:
 * title/thumbnail pair card (≤60 chars, ≤3 words, never repeats, never
 * draws). yt-seo: description + 3 searches + TAGS BARELY MATTER. */
const WRITERS = [
  {name: 'yt-script', pill: 'Idea -> hooks + script', tool: 'hookscore.py'},
  {name: 'yt-package', pill: 'Title + thumbnail, one pair', tool: 'title.py'},
  {name: 'yt-seo', pill: 'Description + 3 searches', tool: '—'},
];
const Sc04: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c4[0];
  const active = t < sentStart(35) - start ? 0 : t < sentStart(39) - start ? 1 : 2;
  const penX = prog(t, 0, SC.c4[1] - SC.c4[0]) * 1500;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #050D1F 0%, #0A1B3D 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c4[1] - SC.c4[0]} amt={0.02}>
        <Dots />
        {/* paper sheets */}
        {[0, 1].map((i) => (
          <div key={i} style={{position: 'absolute', left: 110 + i * 26, top: 250 + i * 12, width: 1700 - i * 52, height: 600, background: i === 1 ? 'rgba(237,234,226,0.05)' : 'rgba(237,234,226,0.025)', borderRadius: 20, transform: `rotate(${(i - 0.5) * 0.6}deg)`}} />
        ))}
        {/* moving pen-line */}
        <div style={{position: 'absolute', left: 140, top: 278, width: 1640, height: 4, background: 'rgba(245,197,24,0.12)', borderRadius: 2}} />
        <div style={{position: 'absolute', left: 140 + penX, top: 266, width: 26, height: 26, borderRadius: '50%', background: FX.gold, opacity: 0.9, boxShadow: '0 0 18px rgba(245,197,24,0.8)'}} />
        <ChapterRail current={4} />
        <PathBar parts={['skills', 'the writers', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.gold}>CHAPTER 4 — THE WRITERS</Kicker>
        </div>
        {/* LEFT rail — skill rows with benefit pills */}
        <div style={{position: 'absolute', left: 110, top: 290, width: 640, display: 'flex', flexDirection: 'column', gap: 20}}>
          {WRITERS.map((w, i) => (
            <div key={w.name} style={{...pop(f, fps, 0.15 + i * 0.3)}}>
              <SkillRow name={w.name} pill={w.pill} active={i === active} dim />
              <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 23, color: FX.dim, marginTop: 10, marginLeft: 8}}>tool: {w.tool}</div>
            </div>
          ))}
          <div style={{...rise(f, fps, sentStart(33) - start, 24)}}>
            <div style={{background: 'rgba(245,197,24,0.10)', border: '2px solid rgba(245,197,24,0.5)', borderRadius: 14, padding: '14px 20px'}}>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: FX.gold}}>CALIBRATED ON 74 REAL HOOKS</span>
            </div>
          </div>
        </div>
        {/* RIGHT — detail panel for the active skill */}
        <div style={{position: 'absolute', right: 110, top: 290, width: 940, height: 560}}>
          {/* yt-script detail */}
          <div style={{opacity: active === 0 ? 1 : 0, transform: `translateX(${active === 0 ? 0 : 30}px)`}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 22, padding: '26px 30px', boxShadow: '0 0 40px rgba(245,197,24,0.25)'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 27, color: FX.gold}}>hooks.json</span>
                <span style={{fontFamily: FB, fontSize: 32, color: '#0B0F19', background: FX.gold, borderRadius: 999, padding: '2px 16px'}}>21</span>
                <span style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 2, color: FX.dim}}>HOOK FORMULAS</span>
              </div>
              <div style={{display: 'flex', gap: 12, marginTop: 18, flexWrap: 'wrap'}}>
                {['THE STATISTIC', 'THE MISTAKE', 'CONTRARIAN FLIP', 'THE QUESTION', 'THE DEADLINE'].map((c) => (
                  <span key={c} style={{background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.ink}}>{c}</span>
                ))}
                <span style={{background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, color: FX.dim}}>+ 16 MORE</span>
              </div>
              <div style={{marginTop: 22, borderTop: '2px solid #22304A', paddingTop: 20}}>
                <div style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 1, color: FX.ink}}>hookscore.py — SCORES EACH HOOK ON 5 THINGS</div>
                <div style={{display: 'flex', gap: 12, marginTop: 14, flexWrap: 'wrap'}}>
                  {['SPECIFICITY', 'ADDRESS', 'STAKES', 'CURIOSITY', 'BREVITY'].map((c) => (
                    <span key={c} style={{background: 'rgba(53,196,232,0.12)', border: '2px solid rgba(53,196,232,0.5)', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.cyan}}>{c}</span>
                  ))}
                </div>
                <div style={{display: 'flex', gap: 16, marginTop: 18}}>
                  <div style={{background: 'rgba(62,217,126,0.12)', border: '2px solid rgba(62,217,126,0.5)', borderRadius: 12, padding: '12px 20px'}}>
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 25, color: FX.money}}>VERDICT: 60% AVERAGE + 40% WEAKEST LINK</span>
                  </div>
                </div>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: FX.redSoft, marginTop: 16}}>HEURISTIC, NOT A PREDICTOR — THE README SAYS SO</div>
              </div>
            </div>
          </div>
          {/* yt-package detail */}
          <div style={{position: 'absolute', inset: 0, opacity: active === 1 ? 1 : 0, transform: `translateX(${active === 1 ? 0 : 30}px)`}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.cyan}`, borderRadius: 22, padding: '26px 30px', boxShadow: '0 0 40px rgba(53,196,232,0.25)'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 1, color: FX.ink}}>title.py — TITLE + THUMBNAIL, ONE PAIR</div>
              <div style={{display: 'flex', gap: 18, marginTop: 22}}>
                <div style={{flex: 1, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 16, padding: '20px', textAlign: 'center'}}>
                  <div style={{fontFamily: FB, fontSize: 64, color: FX.cyan, lineHeight: 1}}>≤ 60</div>
                  <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim, marginTop: 8}}>TITLE CHARACTERS</div>
                </div>
                <div style={{flex: 1, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 16, padding: '20px', textAlign: 'center'}}>
                  <div style={{fontFamily: FB, fontSize: 64, color: FX.gold, lineHeight: 1}}>≤ 3</div>
                  <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim, marginTop: 8}}>THUMBNAIL WORDS</div>
                </div>
              </div>
              <div style={{display: 'flex', gap: 14, marginTop: 22, flexWrap: 'wrap'}}>
                <span style={{background: 'rgba(62,217,126,0.12)', border: '2px solid rgba(62,217,126,0.5)', borderRadius: 999, padding: '10px 20px', fontFamily: FF, fontWeight: 800, fontSize: 23, color: FX.money}}>NEVER REPEATS THE TITLE'S WORDS</span>
                <span style={{background: 'rgba(62,217,126,0.12)', border: '2px solid rgba(62,217,126,0.5)', borderRadius: 999, padding: '10px 20px', fontFamily: FF, fontWeight: 800, fontSize: 23, color: FX.money}}>LINTS THE PAIRING</span>
                <span style={{background: 'rgba(90,94,104,0.22)', border: '2px solid #5A5E68', borderRadius: 999, padding: '10px 20px', fontFamily: FF, fontWeight: 800, fontSize: 23, color: '#C9CDD6'}}>NEVER DRAWS THE THUMBNAIL</span>
              </div>
            </div>
          </div>
          {/* yt-seo detail */}
          <div style={{position: 'absolute', inset: 0, opacity: active === 2 ? 1 : 0, transform: `translateX(${active === 2 ? 0 : 30}px)`}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 22, padding: '26px 30px', boxShadow: '0 0 40px rgba(62,217,126,0.25)'}}>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 1, color: FX.ink}}>yt-seo — WRITES THE DESCRIPTION</div>
              <div style={{fontFamily: FF, fontWeight: 700, fontSize: 24, color: FX.dim, marginTop: 10}}>…and names the three searches you should win:</div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20}}>
                {['SEARCH 1', 'SEARCH 2', 'SEARCH 3'].map((s, i) => (
                  <div key={s} style={{display: 'flex', alignItems: 'center', gap: 16, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '14px 20px'}}>
                    <span style={{fontFamily: FB, fontSize: 32, color: FX.money}}>{i + 1}</span>
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 25, letterSpacing: 1, color: FX.ink}}>{s} TO WIN</span>
                  </div>
                ))}
              </div>
              <div style={{marginTop: 22}}>
                <span style={{background: 'rgba(245,197,24,0.12)', border: '2px solid rgba(245,197,24,0.5)', borderRadius: 999, padding: '10px 20px', fontFamily: FF, fontWeight: 900, fontSize: 24, color: FX.gold}}>TAGS BARELY MATTER — IT SAYS SO PLAINLY</span>
              </div>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c5 | THE FIXERS (sents 41–50) =================
 * Slate edit-room. TWO columns: yt-edit + deadair (transcript with dead-air
 * gaps highlighted + CUT stamps + cut list) and yt-chapters + chapters
 * (chapter ruler: start 00:00, ≥3 chapters, each ≥10s). The orange
 * spotlight switches columns as the VO walks them. */
const TRANSCRIPT_LINES = [
  {text: '“…and then — uh — the repo…', mark: 'FILLER'},
  {text: '“…(2s silence)… eleven skills…', mark: 'DEAD AIR'},
  {text: '“…let me redo that part…', mark: 'RETAKE'},
];
const Sc05: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c5[0];
  const chaptersActive = t >= sentStart(47) - start;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #10131A 0%, #1A1F2E 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c5[1] - SC.c5[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, transparent 0px, transparent 119px, rgba(154,167,189,0.05) 119px, rgba(154,167,189,0.05) 120px)'}} />
        <ChapterRail current={5} />
        <PathBar parts={['skills', 'the fixers', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>CHAPTER 5 — THE FIXERS</Kicker>
        </div>
        {/* LEFT — yt-edit + deadair */}
        <div style={{position: 'absolute', left: 110, top: 260, width: 800}}>
          <div style={{...pop(f, fps, wordStart(42, 'edit') - start)}}>
            <SkillRow name="yt-edit" pill="Finds dead air + cut list" active={!chaptersActive} dim />
          </div>
          <div style={{marginTop: 22, background: FX.panel, border: `3px solid ${!chaptersActive ? FX.amber : FX.panelEdge}`, borderRadius: 20, padding: '24px 26px', boxShadow: !chaptersActive ? '0 0 30px rgba(240,161,60,0.35)' : 'none'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 26, color: FX.cyan}}>deadair.py</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim}}>PRINTS A CUT LIST</span>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20}}>
              {TRANSCRIPT_LINES.map((l, i) => (
                <div key={l.mark} style={{display: 'flex', alignItems: 'center', gap: 16, background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '13px 18px', opacity: clamp01((t - (wordStart(43, 'finds') - start) - i * 0.5) / 0.3)}}>
                  <span style={{fontFamily: 'monospace', fontSize: 23, color: FX.ink, flex: 1}}>{l.text}</span>
                  <span style={{background: FX.red, color: '#fff', fontFamily: FF, fontWeight: 900, fontSize: 20, letterSpacing: 1, borderRadius: 8, padding: '6px 14px'}}>✂ {l.mark}</span>
                </div>
              ))}
            </div>
            <div style={{display: 'flex', gap: 14, marginTop: 20}}>
              <span style={{background: 'rgba(62,217,126,0.12)', border: '2px solid rgba(62,217,126,0.5)', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, color: FX.money}}>YOU APPLY THE CUTS</span>
              <span style={{background: 'rgba(90,94,104,0.22)', border: '2px solid #5A5E68', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, color: '#C9CDD6'}}>NEVER TOUCHES YOUR FOOTAGE</span>
            </div>
          </div>
        </div>
        {/* RIGHT — yt-chapters + chapters */}
        <div style={{position: 'absolute', right: 110, top: 260, width: 800}}>
          <div style={{...pop(f, fps, Math.max(0, wordStart(47, 'chapters') - start))}}>
            <SkillRow name="yt-chapters" pill="Chapters by YouTube's rules" active={chaptersActive} dim />
          </div>
          <div style={{marginTop: 22, background: FX.panel, border: `3px solid ${chaptersActive ? FX.amber : FX.panelEdge}`, borderRadius: 20, padding: '24px 26px', boxShadow: chaptersActive ? '0 0 30px rgba(240,161,60,0.35)' : 'none'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 26, color: FX.cyan}}>chapters.py</span>
              <span style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: FX.dim}}>WRITES THE BLOCK</span>
            </div>
            {/* chapter ruler — 3 blocks, each ≥10s, starting 00:00 */}
            <div style={{marginTop: 22}}>
              <div style={{display: 'flex', height: 74, borderRadius: 12, overflow: 'hidden', border: '2px solid #2C3A55'}}>
                {[{w: 40, l: 'CH 1 · 00:00'}, {w: 32, l: 'CH 2'}, {w: 28, l: 'CH 3'}].map((c, i) => (
                  <div key={c.l} style={{width: `${c.w}%`, background: i === 0 ? FX.gold : i === 1 ? FX.cyan : FX.money, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: '#0B0F19'}}>{c.l}</span>
                  </div>
                ))}
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 10}}>
                <span style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 21, color: FX.dim}}>START 00:00</span>
                <span style={{fontFamily: FF, fontWeight: 800, fontSize: 21, letterSpacing: 1, color: FX.dim}}>≥ 3 CHAPTERS · EACH ≥ 10 SECONDS</span>
              </div>
            </div>
            <div style={{marginTop: 20}}>
              <span style={{background: 'rgba(53,196,232,0.12)', border: '2px solid rgba(53,196,232,0.5)', borderRadius: 999, padding: '9px 18px', fontFamily: FF, fontWeight: 800, fontSize: 22, color: FX.cyan}}>YOU PASTE IT INTO THE DESCRIPTION</span>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c6 | THE READERS (sents 51–58) =================
 * Deep teal data-room. THREE panels: yt-retention — the retention curve
 * (SVG path, the dot rides EXACTLY on the line tip — GLOBAL FIXES rule 1 —
 * with the drop marked "THE EXACT SECOND", never a fake timestamp);
 * yt-viral — median bars (0.6×, 1.0× median line, 2.0× OUTLIER) + public
 * listings chips; yt-audit — ONE FIX card. Spotlight switches panels. */
/* Retention curve — DECLINES over time (audience leaves); the sharp drop is
 * at ~60% across, marked "THE EXACT SECOND". Dot rides the line tip. */
const RET_POINTS: [number, number][] = [
  [0, 150], [60, 146], [120, 140], [180, 132], [240, 120], [300, 104], [360, 76],
  [420, 66], [480, 60], [540, 56], [600, 54],
];
const Sc06: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c6[0];
  const active = t < sentStart(55) - start ? 0 : t < sentStart(58) - start ? 1 : 2;
  const drawP = prog(t, wordStart(52, 'retention') - start, 3.2);
  const pathD = `M ${RET_POINTS.map(([x, y]) => `${x},${170 - y}`).join(' L ')}`;
  const dotIdx = Math.min(RET_POINTS.length - 2, Math.floor(drawP * (RET_POINTS.length - 1)));
  const dotFrac = drawP * (RET_POINTS.length - 1) - dotIdx;
  const dotX = mix(RET_POINTS[dotIdx][0], RET_POINTS[dotIdx + 1][0], dotFrac);
  const dotY = 170 - mix(RET_POINTS[dotIdx][1], RET_POINTS[dotIdx + 1][1], dotFrac);
  const BARS = [
    {h: 55, label: '0.6×', color: '#2C3A55'},
    {h: 95, label: '1.0×', color: FX.cyan},
    {h: 150, label: '2.0× OUTLIER', color: FX.gold},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #04141A 0%, #0A2430 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c6[1] - SC.c6[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 59px, rgba(53,196,232,0.05) 59px, rgba(53,196,232,0.05) 60px)'}} />
        <ChapterRail current={6} />
        <PathBar parts={['skills', 'the readers', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.cyan}>CHAPTER 6 — THE READERS</Kicker>
        </div>
        <div style={{position: 'absolute', left: 110, right: 110, top: 260, display: 'flex', gap: 28}}>
          {/* retention panel */}
          <div style={{flex: 1.15, ...pop(f, fps, 0.15)}}>
            <div style={{background: FX.panel, border: `3px solid ${active === 0 ? FX.amber : FX.panelEdge}`, borderRadius: 22, padding: '24px 26px', height: 480, boxSizing: 'border-box', boxShadow: active === 0 ? '0 0 34px rgba(240,161,60,0.4)' : 'none'}}>
              <SkillRow name="yt-retention" pill="The exact second they left" active={active === 0} dim />
              <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 22, color: FX.dim, marginTop: 8}}>tool: retention.py</div>
              <svg width={620} height={190} viewBox="0 0 620 190" style={{marginTop: 18, width: '100%'}}>
                <line x1={0} y1={170} x2={620} y2={170} stroke="#22304A" strokeWidth={2} />
                <line x1={0} y1={20} x2={620} y2={20} stroke="#22304A" strokeWidth={1} strokeDasharray="4 6" />
                <path d={pathD} fill="none" stroke={FX.cyan} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${drawP * 1200} 1200`} />
                {drawP > 0.02 && (
                  <circle cx={dotX} cy={dotY} r={11} fill={FX.gold} stroke="#0B0F19" strokeWidth={3} />
                )}
                {drawP > 0.55 && (
                  <g>
                    <line x1={360} y1={30} x2={360} y2={170} stroke={FX.red} strokeWidth={2} strokeDasharray="6 6" />
                    <text x={368} y={46} fill={FX.redSoft} fontSize={20} fontWeight={800} fontFamily={FF}>THE EXACT SECOND</text>
                  </g>
                )}
              </svg>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: FX.ink, marginTop: 10}}>NOT A FEELING — A TIMESTAMP</div>
            </div>
          </div>
          {/* viral panel */}
          <div style={{flex: 1, ...pop(f, fps, 0.45)}}>
            <div style={{background: FX.panel, border: `3px solid ${active === 1 ? FX.amber : FX.panelEdge}`, borderRadius: 22, padding: '24px 26px', height: 480, boxSizing: 'border-box', boxShadow: active === 1 ? '0 0 34px rgba(240,161,60,0.4)' : 'none'}}>
              <SkillRow name="yt-viral" pill="Trending in your niche" active={active === 1} dim />
              <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 22, color: FX.dim, marginTop: 8}}>tool: swipe.py</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: FX.dim, marginTop: 6}}>NEVER RANKS BY RAW VIEWS</div>
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 26, height: 190, marginTop: 20, padding: '0 10px', borderBottom: '2px solid #22304A', position: 'relative'}}>
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 95, borderTop: '2px dashed rgba(53,196,232,0.7)'}} />
                <span style={{position: 'absolute', right: 0, bottom: 102, fontFamily: FF, fontWeight: 800, fontSize: 19, color: FX.cyan}}>CHANNEL MEDIAN</span>
                {BARS.map((b, i) => (
                  <div key={b.label} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 21, color: i === 2 ? FX.gold : FX.ink, textAlign: 'center'}}>{b.label}</span>
                    <div style={{width: '100%', height: b.h * clamp01((t - (wordStart(56, 'swipe') - start) - i * 0.3) / 0.5), background: b.color, borderRadius: '10px 10px 0 0', boxShadow: i === 2 ? '0 0 26px rgba(245,197,24,0.5)' : 'none'}} />
                  </div>
                ))}
              </div>
              <div style={{display: 'flex', gap: 12, marginTop: 16}}>
                <span style={{background: 'rgba(62,217,126,0.12)', border: '2px solid rgba(62,217,126,0.5)', borderRadius: 999, padding: '8px 16px', fontFamily: FF, fontWeight: 800, fontSize: 21, color: FX.money}}>PUBLIC LISTINGS ONLY</span>
                <span style={{background: 'rgba(90,94,104,0.22)', border: '2px solid #5A5E68', borderRadius: 999, padding: '8px 16px', fontFamily: FF, fontWeight: 800, fontSize: 21, color: '#C9CDD6'}}>NEVER LOGS IN</span>
              </div>
            </div>
          </div>
          {/* audit panel */}
          <div style={{flex: 0.85, ...pop(f, fps, 0.75)}}>
            <div style={{background: FX.panel, border: `3px solid ${active === 2 ? FX.amber : FX.panelEdge}`, borderRadius: 22, padding: '24px 26px', height: 480, boxSizing: 'border-box', textAlign: 'center', boxShadow: active === 2 ? '0 0 34px rgba(240,161,60,0.4)' : 'none'}}>
              <SkillRow name="yt-audit" pill="One fix, not twenty" active={active === 2} dim />
              <div style={{fontFamily: FB, fontSize: 150, color: FX.gold, lineHeight: 1, marginTop: 26}}>1</div>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink}}>THING TO CHANGE</div>
              <div style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink}}>THIS WEEK</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.dim, marginTop: 18}}>NOT TWENTY — ONE</div>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c7 | THE PLANNERS (sents 59–64) =================
 * Warm amber planner theme. THREE panels: yt-plan — the week calendar
 * (anchor video gold, cheaper videos around it, a rhythm you can keep);
 * yt-comment — four piles (questions / corrections / praise / bait) +
 * drafts the replies; yt-shorts — the Shorts card + the channel's rule-20
 * chip: ON OUR CHANNEL WE NEVER CUT SHORTS FROM FILMS. */
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const PILES = ['QUESTIONS', 'CORRECTIONS', 'PRAISE', 'BAIT'];
const Sc07: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c7[0];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #171006 0%, #241A08 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c7[1] - SC.c7[0]} amt={0.03}>
        <Dots />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 20%, rgba(240,161,60,0.10) 0%, transparent 60%)'}} />
        <ChapterRail current={7} />
        <PathBar parts={['skills', 'the planners', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.amber}>CHAPTER 7 — THE PLANNERS</Kicker>
        </div>
        <div style={{position: 'absolute', left: 110, right: 110, top: 260, display: 'flex', gap: 28}}>
          {/* week calendar */}
          <div style={{flex: 1.2, ...pop(f, fps, 0.15)}}>
            <div style={{background: FX.panel, border: '3px solid #A78BFA', borderRadius: 22, padding: '24px 26px', height: 480, boxSizing: 'border-box'}}>
              <SkillRow name="yt-plan" pill="Your week, your hours" active={false} dim />
              <div style={{display: 'flex', gap: 10, marginTop: 22}}>
                {DAYS.map((d, i) => (
                  <div key={d} style={{flex: 1, background: i === 2 ? 'rgba(245,197,24,0.18)' : '#0C1220', border: `2px solid ${i === 2 ? FX.gold : '#2C3A55'}`, borderRadius: 12, padding: '14px 4px', textAlign: 'center', boxShadow: i === 2 ? '0 0 24px rgba(245,197,24,0.4)' : 'none'}}>
                    <div style={{fontFamily: FF, fontWeight: 900, fontSize: 20, letterSpacing: 1, color: i === 2 ? FX.gold : FX.dim}}>{d}</div>
                    <div style={{fontFamily: FF, fontWeight: 800, fontSize: 19, color: FX.ink, marginTop: 10, lineHeight: 1.3}}>{i === 2 ? '★ ANCHOR VIDEO' : 'cheaper video'}</div>
                  </div>
                ))}
              </div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: FX.ink, marginTop: 22, textAlign: 'center'}}>ONE ANCHOR VIDEO · CHEAPER VIDEOS AROUND IT</div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: FX.dim, marginTop: 10, textAlign: 'center'}}>A RHYTHM YOU CAN KEEP</div>
            </div>
          </div>
          {/* comment piles */}
          <div style={{flex: 1, ...pop(f, fps, 0.45)}}>
            <div style={{background: FX.panel, border: '3px solid #A78BFA', borderRadius: 22, padding: '24px 26px', height: 480, boxSizing: 'border-box'}}>
              <SkillRow name="yt-comment" pill="Sorts + drafts replies" active={false} dim />
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22}}>
                {PILES.map((p, i) => (
                  <div key={p} style={{width: '47%', background: '#0C1220', border: '2px solid #2C3A55', borderRadius: 12, padding: '16px 12px', textAlign: 'center', opacity: clamp01((t - (wordStart(61, 'comment') - start) - 0.3 - i * 0.25) / 0.3)}}>
                    <span style={{fontFamily: FF, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: FX.ink}}>{p}</span>
                  </div>
                ))}
              </div>
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: FX.money, marginTop: 22, textAlign: 'center'}}>✓ DRAFTS THE REPLIES — IN YOUR VOICE</div>
            </div>
          </div>
          {/* yt-shorts + channel rule */}
          <div style={{flex: 0.9, ...pop(f, fps, 0.75)}}>
            <div style={{background: FX.panel, border: `3px solid ${FX.amber}`, borderRadius: 22, padding: '24px 26px', height: 480, boxSizing: 'border-box', boxShadow: '0 0 34px rgba(240,161,60,0.3)'}}>
              <SkillRow name="yt-shorts" pill="Shorts inside a long video" active={false} dim />
              <div style={{fontFamily: FF, fontWeight: 800, fontSize: 24, lineHeight: 1.45, color: FX.ink, marginTop: 22}}>Finds the Shorts hiding inside your long video.</div>
              <div style={{marginTop: 26, background: 'rgba(240,161,60,0.12)', border: `3px solid ${FX.amber}`, borderRadius: 14, padding: '18px'}}>
                <div style={{fontFamily: FF, fontWeight: 900, fontSize: 23, letterSpacing: 1, color: FX.amber}}>ON OUR CHANNEL:</div>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 23, lineHeight: 1.4, color: FX.ink, marginTop: 8}}>WE NEVER CUT SHORTS FROM FILMS</div>
              </div>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c8 | WHAT IT DOES NOT DO (sents 65–76) =================
 * Red-charcoal warning theme with pulsing hazard stripes. SIX ❌ cards slam
 * in one by one on the spoken verbs (2 rows × 3). Then the tools-gone chip
 * and the README line. ❌ marks are clean crosses, never scratch lines. */
const NO_CARDS = [
  {label: 'PUBLISH', word: 'publish', sent: 67},
  {label: 'UPLOAD', word: 'upload', sent: 68},
  {label: 'EDIT VIDEO', word: 'edit', sent: 69},
  {label: 'DRAW THUMBNAIL', word: 'draw', sent: 70},
  {label: 'PROMISE VIRALITY', word: 'promise', sent: 71},
  {label: 'RUN YOUR CHANNEL WHILE YOU SLEEP', word: 'run', sent: 72},
];
const Sc08: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c8[0];
  const stripePulse = 0.4 + 0.4 * Math.sin(t * 2.2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #1A0608 0%, #2A0A0C 55%, #0A0505 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c8[1] - SC.c8[0]} amt={0.03}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 34, background: `repeating-linear-gradient(45deg, ${FX.red} 0px, ${FX.red} 14px, #1A0608 14px, #1A0608 28px)`, opacity: stripePulse}} />
        <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 34, background: `repeating-linear-gradient(-45deg, ${FX.red} 0px, ${FX.red} 14px, #1A0608 14px, #1A0608 28px)`, opacity: stripePulse}} />
        <ChapterRail current={8} />
        <PathBar parts={['skills', 'the limits', '/']} />
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', ...rise(f, fps, 0.1)}}>
          <Kicker color={FX.red}>CHAPTER 8 — WHAT IT DOES NOT DO</Kicker>
        </div>
        {/* six ❌ cards — 2 rows × 3 */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 260, display: 'flex', flexWrap: 'wrap', gap: 22}}>
          {NO_CARDS.map((c) => {
            const at = wordStart(c.sent, c.word) - start;
            return (
              <div key={c.label} style={{width: '31.5%', ...slamFlat(f, fps, Math.max(0, at))}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(10,4,6,0.8)', border: `3px solid ${FX.red}`, borderRadius: 20, padding: '24px 26px', boxShadow: '0 0 30px rgba(229,72,77,0.3)', minHeight: 108, boxSizing: 'border-box'}}>
                  <CrossMark size={48} />
                  <span style={{fontFamily: FF, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: FX.redSoft, lineHeight: 1.25}}>{c.label}</span>
                </div>
              </div>
            );
          })}
        </div>
        {/* tools-gone chip + README line */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <div style={{...pop(f, fps, Math.max(0, wordStart(73, 'without') - start))}}>
            <div style={{background: 'rgba(90,94,104,0.25)', border: '2px solid #5A5E68', borderRadius: 999, padding: '14px 32px'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: '#C9CDD6'}}>WITHOUT CLAUDE CODE OR CODEX — THE 6 PYTHON TOOLS ARE GONE</span>
            </div>
          </div>
          <div style={{...rise(f, fps, Math.max(0, wordStart(74, 'README') - start), 30)}}>
            <Label color={FX.ink} size={30}>THE README PRINTS ITS LIMITS — MOST REPOS HIDE THEM</Label>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c9 | VERDICT + CLOSE (sents 77–84) =================
 * Gold-on-dark verdict theme — dark with a gold spotlight center and rising
 * light. Kinetic line "IT WRITES. YOU UPLOAD." (mask-rise-title pattern);
 * "PREP ASSISTANT, NOT AUTOPILOT" chip; "START WITH YT-SCRIPT" card;
 * closing question card rises; subscribe plate slides in with bell. VO runs
 * to the very end — no silent tail. */
const Sc09: React.FC = () => {
  const {f, fps, t} = useT();
  const start = SC.c9[0];
  const qAt = wordStart(82, 'which') - start;
  const subAt = wordStart(84, 'subscribe') - start;
  const bellSwing = t >= subAt + 0.4 ? Math.sin((t - subAt - 0.4) * 7) * 10 * Math.max(0, 1 - (t - subAt - 0.4) / 1.8) : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0D0A06 0%, #1A1408 55%, #07090F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c9[1] - SC.c9[0]} amt={0.03}>
        <div style={{position: 'absolute', left: '50%', top: -200, marginLeft: -700, width: 1400, height: 900, background: 'radial-gradient(ellipse at center, rgba(245,197,24,0.22) 0%, transparent 65%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'radial-gradient(ellipse at center bottom, rgba(245,197,24,0.16) 0%, transparent 70%)', opacity: 0.5 + 0.5 * prog(t, 0, 5)}} />
        <ChapterRail current={9} />
        <PathBar parts={['youtube-agent-skill', 'verdict', '/']} />
        {/* kinetic headline */}
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
          <KineticType
            words={[
              {text: 'IT', color: '#FFFFFF'}, {text: 'WRITES.', color: FX.gold},
              {text: 'YOU', color: '#FFFFFF'}, {text: 'UPLOAD.', color: FX.gold},
            ]}
            startSec={0.15} staggerSec={0.2} risePx={36} fontSize={132} letterSpacing={2}
            style={{fontFamily: FB, lineHeight: 1.05}}
          />
        </div>
        {/* prep assistant chip */}
        <div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, wordStart(78, 'prep') - start, 30)}}>
          <div style={{background: FX.panel, border: `2px solid ${FX.gold}`, borderRadius: 999, padding: '12px 30px'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 2, color: FX.ink}}>A PREP ASSISTANT — NOT AN AUTOPILOT</span>
          </div>
        </div>
        {/* start with yt-script card */}
        <div style={{position: 'absolute', top: 600, width: '100%', display: 'flex', justifyContent: 'center', ...pop(f, fps, Math.max(0, wordStart(81, 'start') - start))}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.money}`, borderRadius: 20, padding: '20px 44px', boxShadow: '0 0 40px rgba(62,217,126,0.3)'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.ink}}>START WITH </span>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: FX.money}}>YT-SCRIPT</span>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 1, color: FX.dim}}> — THE HOOK SCORE WILL CHANGE HOW YOU OPEN</span>
          </div>
        </div>
        {/* closing question card */}
        <div style={{position: 'absolute', top: 710, width: '100%', display: 'flex', justifyContent: 'center', ...rise(f, fps, Math.max(0, qAt), 60, 0.5)}}>
          <div style={{background: FX.panel, border: `3px solid ${FX.gold}`, borderRadius: 24, padding: '20px 54px', boxShadow: '0 0 44px rgba(245,197,24,0.35)'}}>
            <span style={{fontFamily: FF, fontWeight: 900, fontSize: 42, letterSpacing: 2, color: FX.ink}}>WHICH OF THE ELEVEN WOULD YOU USE FIRST?</span>
          </div>
        </div>
        {/* subscribe plate + bell */}
        <div style={{position: 'absolute', top: 820, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, ...pop(f, fps, Math.max(0, subAt))}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{background: FX.gold, borderRadius: 16, padding: '18px 54px', boxShadow: '0 0 40px rgba(245,197,24,0.4)'}}>
              <span style={{fontFamily: FF, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: '#0B0F19'}}>SUBSCRIBE</span>
            </div>
            <svg width={54} height={54} viewBox="0 0 24 24" fill={FX.gold} style={{transform: `rotate(${bellSwing}deg)`, transformOrigin: 'top center'}}>
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </div>
          <span style={{fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim}}>SUBSCRIBE FOR MORE STORIES WITH ON TOP DOCUMENTARY</span>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= main composition — 60 fps, 1920x1080 =================
 * Sequences overlap 6 frames so transitions never empty the screen.
 * Duration is set in index.tsx from the measured VO (LAST_END + 0.3s tail). */
const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 1700}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 1500}, {size: 5, top: 300, left: 900}, {size: 4, top: 600, left: 1200},
  {size: 6, top: 900, left: 500}, {size: 4, top: 200, left: 1400}, {size: 5, top: 800, left: 100},
  {size: 4, top: 500, left: 1800}, {size: 5, top: 350, left: 700}, {size: 4, top: 950, left: 1000},
];

/** Scene Sequence table — computed from measured VO (60 fps, 6-frame overlap). */
export const SEQ = (fps: number) => {
  const out: {key: (typeof CH_KEYS)[number]; from: number; dur: number}[] = [];
  let cursor = 0;
  for (const k of CH_KEYS) {
    const [a, b] = SC[k];
    const from = Math.max(0, Math.round(a * fps) - (out.length ? 6 : 0));
    const endF = Math.round(b * fps);
    const dur = endF - from + 6;
    out.push({key: k, from, dur});
    cursor = from + dur;
  }
  return {seqs: out, total: cursor};
};

export const YoutubeAgentSkillLong: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = Math.round((LAST_END + 0.3) * fps);
  const drift = prog(f, 0, total);
  const SCENES: Record<string, React.FC> = {c0: Sc00, c1: Sc01, c2: Sc02, c3: Sc03, c4: Sc04, c5: Sc05, c6: Sc06, c7: Sc07, c8: Sc08, c9: Sc09};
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
      <div style={{position: 'absolute', top: 36, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={52} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 40, right: 60, fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim, zIndex: 20}}>YOUTUBE AGENT SKILL — LONG</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};
