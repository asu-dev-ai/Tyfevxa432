import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FX} from '../ftx-short/theme';
import {Crown} from '../nokia-short/art';
import {Counter} from '../../components/Counter';
import {KineticType} from '../../components/KineticType';
import {ChartLine} from '../../components/ChartLine';
import {Stamp} from '../../components/Stamp';
import {Dots, Motes, Orb, clamp01, easeOutCubic, prog} from '../../components/lib';
import {WORDS} from './words';
import '../../fonts';

/* Oracle LONG — "Oracle's $300 Billion Bet: One Step From Junk".
 * 1920x1080, 60fps, English VO ronan, approved script exactly as written.
 * Adapts youtube-agent-skill-long / kodak-short reference patterns + shared
 * components (Counter, ChartLine, Stamp, KineticType) and Opus patterns
 * (number-counter, live-chart, stamp-slam). Backgrounds React code only, one
 * topic-matched environment per chapter (deep red/black/gold Oracle palette,
 * server-grid / database-row / vault / crack / dawn motifs). Subject images
 * (public/oracle/*.webp) only inside animated cards with Ken Burns push,
 * never static, never as backgrounds. Captions 2-3 words, white badge on the
 * spoken word, yellow keywords. Data lines stay y <= 900; captions bottom 40.
 * All beats anchored to measured VO sentence/word onsets (words.ts). */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
const pop = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.32);
  const s = t < 0.7 ? mix(0.6, 1.14, easeOutCubic(t / 0.7)) : mix(1.14, 1, (t - 0.7) / 0.3);
  return {opacity: t, transform: `scale(${s})`};
};
const rise = (f: number, fps: number, start: number, dist = 44, dur = 0.5) => {
  const t = easeOutCubic(clamp01((f / fps - start) / dur));
  return {opacity: t, transform: `translateY(${(1 - t) * dist}px)`};
};
const slideL = (f: number, fps: number, start: number, dist = 90) => {
  const t = easeOutCubic(clamp01((f / fps - start) / 0.55));
  return {opacity: t, transform: `translateX(${-(1 - t) * dist}px)`};
};
const slideR = (f: number, fps: number, start: number, dist = 90) => {
  const t = easeOutCubic(clamp01((f / fps - start) / 0.55));
  return {opacity: t, transform: `translateX(${(1 - t) * dist}px)`};
};
const slamFlat = (f: number, fps: number, start: number) => {
  const t = clamp01((f / fps - start) / 0.15);
  const settle = easeOutCubic(clamp01((f / fps - start) / 0.3));
  return {opacity: t, transform: `scale(${1.45 - 0.45 * settle}) rotate(${-5 * (1 - settle)}deg)`};
};
const flipIn = (f: number, fps: number, start: number) => {
  const t = easeOutCubic(clamp01((f / fps - start) / 0.5));
  return {opacity: t, transform: `perspective(900px) rotateY(${(1 - t) * 82}deg) scale(${0.85 + 0.15 * t})`};
};
const fadeIn = (t: number, at: number, dur = 0.45) => clamp01((t - at) / dur);
const fadeOut = (t: number, at: number, dur = 0.4) => 1 - clamp01((t - at) / dur);
const phase = (t: number, from: number, until: number) => fadeIn(t, from) * fadeOut(t, until);
const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';
const RED = '#E5484D';
const REDSOFT = '#FF8A80';
const GOLD = '#F5C518';
const GREEN = '#3ED97E';
const CYAN = '#35C4E8';

/* ---- VO-anchored timing ---- */
const sentStart = (n: number) => {
  const w = WORDS.find((w) => w.sent === n);
  return w ? w.start : 0;
};
const sentEnd = (n: number) => {
  const w = [...WORDS].reverse().find((w) => w.sent === n);
  return w ? w.end : 0;
};
const wordStart = (sent: number, word: string, occ = 0) => {
  const clean = (s: string) => s.toLowerCase().replace(/[.,:!?—"'$%]/g, '');
  const hits = WORDS.filter((w) => w.sent === sent && clean(w.w) === word.toLowerCase());
  return hits[occ] ? hits[occ].start : sentStart(sent);
};
const LAST_END = WORDS.length ? WORDS[WORDS.length - 1].end : 392;

/* chapter spans: hook s1-5; ch1 s6-18; ch2 s19-30; ch3 s31-41;
 * ch4 s42-51; ch5 s52-61; verdict s62-70 */
const SC = {
  c0: [sentStart(1), sentEnd(5)],
  c1: [sentStart(6), sentEnd(18)],
  c2: [sentStart(19), sentEnd(30)],
  c3: [sentStart(31), sentEnd(41)],
  c4: [sentStart(42), sentEnd(51)],
  c5: [sentStart(52), sentEnd(61)],
  c6: [sentStart(62), LAST_END + 0.3],
} as const;
const CH_KEYS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'] as const;
const CH_NAMES = ['HOOK', 'DATABASE KING', 'THE BET', 'BORROWED MONEY', 'THE CRACKS', 'FIGHTS BACK', 'VERDICT'];

const Push: React.FC<{dur: number; amt?: number; children: React.ReactNode}> = ({dur, amt = 0.045, children}) => {
  const {f, fps} = useT();
  const s = 1 + prog(f / fps, 0, dur) * amt;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>{children}</div>;
};
const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = RED}) => (
  <div style={{display: 'inline-block', background: 'rgba(10,6,10,0.85)', border: `2px solid ${color}`, color: FX.ink, fontFamily: FF, fontWeight: 800, fontSize: 26, letterSpacing: 3, padding: '10px 24px', borderRadius: 999}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = FX.dim, size = 30}) => (
  <div style={{fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 3, color, textAlign: 'center'}}>{children}</div>
);
const Chip: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = GOLD, size = 27}) => (
  <div style={{display: 'inline-block', background: 'rgba(5,8,15,0.88)', border: `2px solid ${color}`, borderRadius: 999, padding: '11px 26px', fontFamily: FF, fontWeight: 800, fontSize: size, letterSpacing: 2, color, whiteSpace: 'nowrap'}}>{children}</div>
);
const ChapterRail: React.FC<{current: number}> = ({current}) => (
  <div style={{position: 'absolute', top: 92, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 10, zIndex: 15}}>
    {CH_NAMES.map((n, i) => (
      <div key={n} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5}}>
        <div style={{width: '100%', height: 6, borderRadius: 3, background: i < current ? GREEN : i === current ? GOLD : '#3A2430', boxShadow: i === current ? '0 0 12px rgba(245,197,24,0.7)' : 'none'}} />
        <span style={{fontFamily: FF, fontWeight: i === current ? 900 : 700, fontSize: 16, letterSpacing: 1, color: i < current ? GREEN : i === current ? GOLD : FX.dim, whiteSpace: 'nowrap'}}>{i === current ? n : `${i + 1}`}</span>
      </div>
    ))}
  </div>
);
/** Subject image card with slow Ken Burns push — never a static still. */
const ImgCard: React.FC<{src: string; w: number; h: number; label?: string; sub?: string; border?: string; style?: React.CSSProperties}> = ({src, w, h, label, sub, border = RED, style}) => {
  const {t} = useT();
  const zoom = 1.06 + 0.07 * clamp01(t / 14);
  return (
    <div style={{width: w, background: '#0B0F19', border: `3px solid ${border}`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.65)', ...style}}>
      <div style={{width: '100%', height: label || sub ? h - 84 : h, overflow: 'hidden'}}>
        <Img src={staticFile(src)} alt="" style={{display: 'block', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom}) translate(${Math.sin(t * 0.35) * 6}px, ${Math.cos(t * 0.28) * 4}px)`}} />
      </div>
      {label || sub ? (
        <div style={{padding: '18px 20px', display: 'flex', alignItems: 'baseline', gap: 10, height: 84, boxSizing: 'border-box', overflow: 'hidden'}}>
          {label ? <span style={{fontFamily: FF, fontWeight: 900, fontSize: 27, letterSpacing: 1, color: FX.ink, whiteSpace: 'nowrap'}}>{label}</span> : null}
          {sub ? <span style={{fontFamily: FF, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: FX.dim, whiteSpace: 'nowrap'}}>{sub}</span> : null}
        </div>
      ) : null}
    </div>
  );
};
const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties; border?: string}> = ({children, style, border = FX.panelEdge}) => (
  <div style={{background: 'rgba(10,10,18,0.88)', border: `3px solid ${border}`, borderRadius: 24, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', ...style}}>{children}</div>
);
const BigCounter: React.FC<{to: number; from?: number; start: number; dur: number; prefix?: string; suffix?: string; decimals?: number; size?: number; color?: string; format?: (v: number) => string}> = ({to, from = 0, start, dur, prefix = '', suffix = '', decimals = 0, size = 120, color = '#FFFFFF', format}) => (
  <div style={{fontFamily: FB, fontSize: size, lineHeight: 1, color, letterSpacing: 2, textAlign: 'center', textShadow: '0 6px 30px rgba(0,0,0,0.7)'}}>
    <Counter bare to={to} from={from} startSec={start} durSec={dur} prefix={prefix} suffix={suffix} decimals={decimals} format={format} />
  </div>
);
const Bar: React.FC<{w: number; h?: number; p: number; color: string; track?: string}> = ({w, h = 54, p, color, track = 'rgba(255,255,255,0.10)'}) => (
  <div style={{width: w, height: h, background: track, borderRadius: 12, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.18)'}}>
    <div style={{width: `${clamp01(p) * 100}%`, height: '100%', background: color, borderRadius: 10, boxShadow: `0 0 24px ${color}`}} />
  </div>
);
const CrossMark: React.FC<{size?: number; color?: string}> = ({size = 44, color = RED}) => (
  <div style={{position: 'relative', width: size, height: size, flexShrink: 0}}>
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(45deg)', boxShadow: `0 0 12px ${color}`}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: Math.max(6, size / 7), background: color, borderRadius: 4, transform: 'translate(-50%,-50%) rotate(-45deg)', boxShadow: `0 0 12px ${color}`}} />
  </div>
);

/* ---------------- captions — 2-3 words at a time ---------------- */
const KEYWORDS = new Set([
  'oracle', 'openai', '300', 'billion', '50', 'junk', 'december', 'crashed', '9.4',
  '97.52', 'record', 'debt', 'bet', 'database', '1977', 'larry', 'ellison', 'sql',
  'king', 'safe', 'rent', 'cloud', 'amazon', 'microsoft', 'google', 'peoplesoft',
  'siebel', 'sun', 'netsuite', 'machines', 'artificial', 'intelligence', 'raw',
  'computing', 'power', 'september', '2025', 'partnership', '4.5', 'gigawatts',
  'cities', '60', 'backlog', '664', 'half', 'customer', 'borrowed', 'heavily',
  '169', 'double', '288', 'leases', 'cash', '11.8', 'negative', '23.7', '28.5',
  '121', 'percent', '7.4', 'bonds', 'november', '7', '8.65', 'wall', 'street',
  'journal', 'reported', 'annualized', 'revenue', '750', 'commitments', 'fell',
  '384.87', 'basis', 'points', '38,500', 'bbb-minus', 'lowest', 'investment',
  'grade', 'notch', 'lawsuit', 'allegations', 'proven', 'panic', 'overblown',
  'funding', 'secured', 'targets', '2028', '2029', '30', 'landlord', 'stalls',
  '14th', 'guided', '34', '65', '71', 'bold', 'miss', 'dying', 'growing',
  'concentration', '49-year-old', 'balance', 'sheet', 'kodak', 'blockbuster',
  'everything', 'future', 'arrives', 'time', 'comments', 'smartest', 'overbet',
  'boom', 'subscribe', 'documentary',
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
      <div style={{background: 'rgba(5,8,15,0.84)', borderRadius: 999, padding: '14px 28px', fontSize: 40, lineHeight: 1.2, fontWeight: 600, textAlign: 'center', fontFamily: FF, color: FX.ink}}>
        {show.map((w, i) => {
          const gi = chunk + i;
          const isCurrent = gi === cur;
          const spoken = t >= w.start;
          const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,:]/g, ''));
          return (
            <span key={i} style={isCurrent
              ? {background: '#FFFFFF', color: '#0B0F19', fontWeight: 800, borderRadius: 10, padding: '4px 12px', margin: '0 4px'}
              : {color: key && spoken ? GOLD : spoken ? FX.ink : 'rgba(244,241,232,0.4)', fontWeight: key && spoken ? 800 : 600, margin: '0 4px'}}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ================= SCENE c0 | HOOK (s1-5) =================
 * Dark-red server-rack grid. $300B vs $50B face-off, ONE STEP FROM JUNK
 * stamp, Dec 4 crash chart to $97.52, record insurance chip, title beat. */
const Sc00: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c0[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s1 = sentStart(1) - st, s3 = sentStart(3) - st, s5 = sentStart(5) - st;
  const betAt = rel(1, '300'), custAt = rel(1, '50'), junkAt = rel(2, 'junk');
  const crashAt = rel(3, 'crashed'), closeAt = rel(3, '97.52'), recordAt = rel(4, 'record');
  const racks = Array.from({length: 12}, (_, i) => i);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#2A0508 0%,#160305 55%,#0A0203 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c0[1] - SC.c0[0]}>
        <div style={{position: 'absolute', inset: -60, display: 'flex', gap: 46, justifyContent: 'center', opacity: 0.5, transform: `translateX(${Math.sin(t * 0.3) * 14}px)`}}>
          {racks.map((i) => (
            <div key={i} style={{width: 92, height: 1200, background: 'linear-gradient(180deg,rgba(229,72,77,0.16),rgba(229,72,77,0.03))', border: '2px solid rgba(229,72,77,0.22)', borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 26, padding: '30px 14px'}}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => (
                <div key={j} style={{height: 10, borderRadius: 5, background: (i + j) % 3 === 0 ? GOLD : RED, opacity: 0.25 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 0.9 + j * 1.3))}} />
              ))}
            </div>
          ))}
        </div>
        <ChapterRail current={0} />
        {/* phase 1: the face-off */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s1, s3 - 0.15)}}>
          <div style={{position: 'absolute', top: 168, width: '100%', textAlign: 'center', ...rise(f, fps, 0.05)}}>
            <Kicker>WOULD YOU BET?</Kicker>
          </div>
          <div style={{position: 'absolute', top: 248, left: 130, ...slideL(f, fps, 0.15)}}>
            <ImgCard src="oracle/oracle_hq.webp" w={560} h={400} label="ORACLE" sub="THE BETTOR" border={RED} />
          </div>
          <div style={{position: 'absolute', top: 248, right: 130, ...slideR(f, fps, Math.max(0.2, custAt - 0.5))}}>
            <ImgCard src="oracle/openai_card.webp" w={560} h={400} label="OPENAI" sub="THE CUSTOMER" border={GOLD} />
          </div>
          <div style={{position: 'absolute', top: 372, left: '50%', marginLeft: -62, width: 124, height: 124, borderRadius: '50%', background: '#0B0F19', border: `5px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 58, color: GOLD, boxShadow: '0 0 50px rgba(245,197,24,0.45)', ...pop(f, fps, Math.max(0.3, custAt - 0.2))}}>VS</div>
          <div style={{position: 'absolute', top: 662, left: 130, width: 560, opacity: fadeIn(t, betAt)}}>
            <BigCounter to={300} start={betAt} dur={1.6} prefix="$" suffix=" BILLION" size={104} color={REDSOFT} />
            <Label size={25}>THE BET</Label>
          </div>
          <div style={{position: 'absolute', top: 662, right: 130, width: 560, opacity: fadeIn(t, custAt)}}>
            <BigCounter to={50} start={custAt} dur={1.4} prefix="$" suffix=" BILLION" size={104} color={GOLD} />
            <Label size={25}>CUSTOMER REVENUE / YEAR</Label>
          </div>
        </div>
        <div style={{opacity: fadeOut(t, s3 - 0.15)}}>
          <Stamp text="ONE STEP FROM JUNK" fallStartFrame={Math.round((junkAt - 0.14) * fps)} landFrame={Math.round(junkAt * fps)} top={826} width={840} fontSize={78} color={RED} restRotation={-4} />
        </div>
        {/* phase 2: Dec 4 crash */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s3, s5 - 0.15)}}>
          <div style={{position: 'absolute', top: 168, width: '100%', textAlign: 'center', ...rise(f, fps, s3)}}>
            <Kicker color={GOLD}>DECEMBER 4TH, 2026</Kicker>
          </div>
          <Panel border={RED} style={{position: 'absolute', top: 252, left: 130, width: 980, height: 500, padding: '34px 44px', ...slideL(f, fps, s3 + 0.1)}}>
            <Label color={REDSOFT} size={27}>ORACLE STOCK — SINGLE DAY</Label>
            <ChartLine d="M 20 70 L 220 96 L 420 82 L 610 150 L 780 268 L 872 356" width={892} height={400} drawStartSec={crashAt} drawDurSec={2.4} stroke={RED} strokeWidth={12} dotColor={GOLD} dotRadius={16} dotPulse fillD="M 20 70 L 220 96 L 420 82 L 610 150 L 780 268 L 872 356 L 872 400 L 20 400 Z" fillColor={RED} fillMaxOpacity={0.22} />
          </Panel>
          <div style={{position: 'absolute', top: 252, right: 130, ...slideR(f, fps, s3 + 0.25)}}>
            <ImgCard src="oracle/stock_crash.webp" w={520} h={500} label="THE CRASH" sub="-9.4% IN ONE DAY" border={RED} />
          </div>
          <div style={{position: 'absolute', top: 778, left: 130, width: 980, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, opacity: fadeIn(t, closeAt)}}>
            <BigCounter to={97.52} start={closeAt} dur={1.5} prefix="$" decimals={2} size={96} color="#FFFFFF" />
            <Chip color={REDSOFT}>FIRST CLOSE BELOW $100 SINCE MAY 2023</Chip>
          </div>
          <div style={{position: 'absolute', top: 782, right: 130, width: 520, textAlign: 'center', ...pop(f, fps, recordAt)}}>
            <Chip color={GOLD} size={26}>DEBT INSURANCE COST: RECORD HIGH</Chip>
          </div>
        </div>
        {/* phase 3: title beat */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s5)}}>
          <div style={{position: 'absolute', top: 196, width: '100%', textAlign: 'center', padding: '0 80px', boxSizing: 'border-box'}}>
            <KineticType words={[{text: 'THE', color: '#FFFFFF'}, {text: 'BIGGEST', color: GOLD}, {text: 'BET', color: REDSOFT}, {text: 'IN', color: '#FFFFFF'}, {text: 'THE', color: '#FFFFFF'}, {text: 'AI', color: GOLD}, {text: 'BOOM', color: '#FFFFFF'}]} startSec={s5 + 0.15} staggerSec={0.14} risePx={40} fontSize={116} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} />
          </div>
          <div style={{position: 'absolute', top: 368, left: '50%', marginLeft: -430, ...rise(f, fps, s5 + 0.7)}}>
            <ImgCard src="oracle/server_racks.webp" w={860} h={430} label="ONE CUSTOMER" sub="IT ALL DEPENDS ON THEM" border={GOLD} />
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c1 | THE DATABASE KING (s6-18) ================= */
const Sc01: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c1[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s6 = sentStart(6) - st, s9 = sentStart(9) - st, s12 = sentStart(12) - st;
  const s14 = sentStart(14) - st, s16 = sentStart(16) - st;
  const y1977 = rel(7, '1977'), sqlAt = rel(8, 'sql'), kingAt = rel(8, 'king');
  const cloudAt = rel(12, 'cloud'), giantsAt = rel(12, 'amazon');
  const acq: [string, number][] = [['PeopleSoft', rel(14, 'peoplesoft')], ['Siebel', rel(14, 'siebel')], ['Sun Microsystems', rel(14, 'sun')], ['NetSuite', rel(14, 'netsuite')]];
  const machinesAt = rel(17, 'machines'), rawAt = rel(18, 'raw');
  const rows = Array.from({length: 9}, (_, i) => i);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(165deg,#0A1626 0%,#07101E 55%,#04080F 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c1[1] - SC.c1[0]}>
        <div style={{position: 'absolute', inset: -40, opacity: 0.55, transform: `translateY(${-(t * 9) % 72}px)`}}>
          {rows.concat(rows).map((i, k) => (
            <div key={k} style={{height: 46, margin: '26px 90px', borderRadius: 8, background: i % 3 === 0 ? 'rgba(53,196,232,0.13)' : 'rgba(53,196,232,0.06)', border: '1px solid rgba(53,196,232,0.20)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px'}}>
              {[0, 1, 2, 3, 4].map((j) => (
                <div key={j} style={{width: 130 + ((i * 67 + j * 113) % 220), height: 12, borderRadius: 6, background: j === 0 ? GOLD : CYAN, opacity: 0.28 + 0.5 * Math.abs(Math.sin(t * 1.4 + i + j * 1.7))}} />
              ))}
            </div>
          ))}
        </div>
        <ChapterRail current={1} />
        {/* phase 1: founding */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s6, s9 - 0.15)}}>
          <div style={{position: 'absolute', top: 168, width: '100%', textAlign: 'center', ...rise(f, fps, s6)}}>
            <Kicker color={CYAN}>CHAPTER 1 — THE DATABASE KING</Kicker>
          </div>
          <div style={{position: 'absolute', top: 262, left: 130, ...slideL(f, fps, s6 + 0.2)}}>
            <ImgCard src="oracle/database_1977.webp" w={640} h={470} label="THE FIRST DATABASE" sub="SQL" border={CYAN} />
          </div>
          <div style={{position: 'absolute', top: 262, right: 130, ...slideR(f, fps, s6 + 0.35)}}>
            <ImgCard src="oracle/larry_ellison.webp" w={520} h={470} label="LARRY ELLISON" sub="CO-FOUNDER" border={GOLD} />
          </div>
          <div style={{position: 'absolute', top: 758, left: 130, width: 640, opacity: fadeIn(t, y1977)}}>
            <BigCounter to={1977} from={1900} start={y1977} dur={1.5} size={104} color={CYAN} format={(v) => String(Math.round(v))} />
          </div>
          <div style={{position: 'absolute', top: 782, right: 130, width: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
            <div style={{...pop(f, fps, rel(7, 'larry'))}}><Chip color={GOLD}>LARRY ELLISON · BOB MINER · ED OATES</Chip></div>
            <div style={{...pop(f, fps, sqlAt)}}><Chip color={CYAN}>FIRST COMMERCIAL SQL DATABASE</Chip></div>
          </div>
        </div>
        {/* phase 2: quiet king */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s9, s12 - 0.15)}}>
          <div style={{position: 'absolute', top: 196, width: '100%', textAlign: 'center'}}>
            <KineticType words={[{text: 'NEVER', color: '#FFFFFF'}, {text: 'EXCITING.', color: FX.dim}, {text: 'ALWAYS', color: '#FFFFFF'}, {text: 'SAFE.', color: GOLD}]} startSec={s9 + 0.1} staggerSec={0.22} risePx={40} fontSize={118} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} />
          </div>
          <div style={{position: 'absolute', top: 372, width: '100%', display: 'flex', justifyContent: 'center', gap: 26}}>
            {['BANKS', 'GOVERNMENTS', 'GIANT COMPANIES'].map((c, i) => (
              <div key={c} style={{...pop(f, fps, kingAt + 0.3 + i * 0.45)}}>
                <Panel border={CYAN} style={{padding: '30px 44px', textAlign: 'center'}}>
                  <div style={{fontFamily: FB, fontSize: 56, color: '#FFFFFF', lineHeight: 1}}>{c}</div>
                  <Label size={22}>RAN ON ORACLE</Label>
                </Panel>
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', top: 596, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, ...rise(f, fps, rel(11, 'rent'))}}>
            <Crown width={110} drawP={clamp01((t - rel(11, 'rent')) / 0.8)} fillP={0.9} />
            <div style={{fontFamily: FB, fontSize: 84, color: GOLD, lineHeight: 1}}>THE QUIET KING OF CORPORATE DATA</div>
            <Chip color={CYAN}>COLLECTING RENT FROM THE BUSINESS WORLD</Chip>
          </div>
        </div>
        {/* phase 3: cloud giants */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s12, s14 - 0.15)}}>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(53,196,232,0.16),transparent 55%)'}} />
          <div style={{position: 'absolute', top: 176, width: '100%', textAlign: 'center', ...rise(f, fps, cloudAt)}}>
            <Kicker color={CYAN}>THEN THE CLOUD ARRIVED</Kicker>
          </div>
          <div style={{position: 'absolute', top: 286, width: '100%', display: 'flex', justifyContent: 'center', gap: 34}}>
            {['AMAZON', 'MICROSOFT', 'GOOGLE'].map((c, i) => (
              <div key={c} style={{transform: `translateY(${Math.sin(t * 1.3 + i * 1.6) * 10}px)`}}>
                <div style={{...rise(f, fps, giantsAt + i * 0.5, 120, 0.7)}}>
                  <Panel border={CYAN} style={{width: 430, padding: '44px 0 36px', textAlign: 'center', boxShadow: '0 0 60px rgba(53,196,232,0.35)'}}>
                    <div style={{fontFamily: FB, fontSize: 78, color: '#FFFFFF', lineHeight: 1}}>{c}</div>
                    <Label color={CYAN} size={23}>KING OF COMPUTING</Label>
                  </Panel>
                </div>
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', top: 600, left: '50%', marginLeft: -320, width: 640, opacity: 0.75, transform: `scale(${1 - 0.12 * clamp01((t - giantsAt) / 2)})`, ...rise(f, fps, rel(13, 'oracle'))}}>
            <Panel border={RED} style={{padding: '30px 0 26px', textAlign: 'center'}}>
              <div style={{fontFamily: FB, fontSize: 72, color: REDSOFT, lineHeight: 1}}>ORACLE</div>
              <Label size={24}>YESTERDAY'S EMPIRE?</Label>
            </Panel>
          </div>
        </div>
        {/* phase 4: acquisitions */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s14, s16 - 0.15)}}>
          <div style={{position: 'absolute', top: 184, width: '100%', textAlign: 'center', ...rise(f, fps, s14)}}>
            <Kicker color={GOLD}>BUYING ITS WAY IN</Kicker>
          </div>
          <div style={{position: 'absolute', top: 310, width: '100%', display: 'flex', justifyContent: 'center', gap: 30}}>
            {acq.map(([name, at], i) => (
              <div key={name} style={{...flipIn(f, fps, at)}}>
                <Panel border={i % 2 ? CYAN : GOLD} style={{width: 390, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
                  <div style={{fontFamily: FB, fontSize: 58, color: '#FFFFFF', lineHeight: 1.02, textAlign: 'center', padding: '0 18px'}}>{name.toUpperCase()}</div>
                  <Chip color={i % 2 ? CYAN : GOLD} size={22}>ACQUIRED</Chip>
                </Panel>
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', ...rise(f, fps, rel(15, 'gravity'))}}>
            <div style={{fontFamily: FB, fontSize: 80, color: '#FFFFFF', lineHeight: 1}}>BUT THE CENTER OF GRAVITY HAD MOVED</div>
          </div>
        </div>
        {/* phase 5: machines, raw power */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s16)}}>
          <div style={{position: 'absolute', top: 210, left: 150, width: 680, textAlign: 'center', opacity: fadeIn(t, s16) * (1 - 0.45 * clamp01((t - machinesAt) / 1))}}>
            <Label size={26}>NOT IN OWNING</Label>
            <div style={{fontFamily: FB, fontSize: 104, color: FX.dim, lineHeight: 1}}>THE PROGRAM</div>
          </div>
          <div style={{position: 'absolute', top: 300, left: '50%', marginLeft: -70, fontFamily: FB, fontSize: 110, color: GOLD, opacity: fadeIn(t, machinesAt), transform: `translateX(${Math.sin(t * 3) * 10}px)`}}>→</div>
          <div style={{position: 'absolute', top: 210, right: 150, width: 680, textAlign: 'center', ...pop(f, fps, machinesAt)}}>
            <Label color={GOLD} size={26}>IN OWNING</Label>
            <div style={{fontFamily: FB, fontSize: 104, color: GOLD, lineHeight: 1}}>THE MACHINES</div>
          </div>
          <div style={{position: 'absolute', top: 440, left: '50%', marginLeft: -460, ...rise(f, fps, rawAt - 0.4)}}>
            <ImgCard src="oracle/server_racks.webp" w={920} h={360} label="RAW COMPUTING POWER" sub="DESPERATE TO BUY" border={RED} />
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c2 | THE $300 BILLION BET (s19-30) ================= */
const Sc02: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c2[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s19 = sentStart(19) - st, s20 = sentStart(20) - st, s21 = sentStart(21) - st;
  const s24 = sentStart(24) - st, s28 = sentStart(28) - st;
  const c300 = rel(19, '300'), gwAt = rel(20, '4.5'), avgAt = rel(21, '60');
  const backlogAt = rel(22, '664'), halfAt = rel(23, 'half');
  const paysFirst = rel(26, 'first'), paysTime = rel(27, 'time');
  const borrowedAt = rel(29, 'borrowed'), heavilyAt = rel(30, 'heavily');
  const lights = Array.from({length: 60}, (_, i) => i);
  const litP = clamp01((t - gwAt) / 3.2);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#1B0A14 0%,#10060E 55%,#07030A 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c2[1] - SC.c2[0]}>
        <Dots />
        <Orb size={760} color="rgba(229,72,77,0.45)" drift={{x: 48, y: 24, durSec: 26}} style={{top: -280, right: -200}} opacity={0.2} />
        <ChapterRail current={2} />
        {/* phase 1: the contract */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s19, s20 - 0.15)}}>
          <div style={{position: 'absolute', top: 168, width: '100%', textAlign: 'center', ...rise(f, fps, s19)}}>
            <Kicker>CHAPTER 2 — THE $300 BILLION BET</Kicker>
          </div>
          <Panel border={GOLD} style={{position: 'absolute', top: 262, left: '50%', marginLeft: -560, width: 1120, padding: '42px 60px 38px', textAlign: 'center', ...slideL(f, fps, s19 + 0.15)}}>
            <Label color={GOLD} size={26}>SEPTEMBER 2025 · THE PARTNERSHIP</Label>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, marginTop: 18}}>
              <span style={{fontFamily: FB, fontSize: 96, color: REDSOFT, lineHeight: 1}}>ORACLE</span>
              <span style={{fontFamily: FB, fontSize: 72, color: GOLD}}>×</span>
              <span style={{fontFamily: FB, fontSize: 96, color: '#FFFFFF', lineHeight: 1}}>OPENAI</span>
            </div>
            <div style={{marginTop: 22, opacity: fadeIn(t, c300)}}>
              <BigCounter to={300} start={c300} dur={2.0} prefix="MORE THAN $" suffix=" BILLION" size={118} color={GOLD} />
            </div>
            <div style={{marginTop: 20, ...pop(f, fps, rel(19, 'five'))}}><Chip color={CYAN}>OVER FIVE YEARS</Chip></div>
          </Panel>
        </div>
        {/* phase 2: 4.5 GW */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s20, s21 - 0.15)}}>
          <div style={{position: 'absolute', top: 240, left: 130, ...slideL(f, fps, s20)}}>
            <ImgCard src="oracle/city_power.webp" w={820} h={540} label="POWER OF ENTIRE CITIES" sub="DATA-CENTER CAPACITY" border={GOLD} />
          </div>
          <div style={{position: 'absolute', top: 262, right: 130, width: 620, textAlign: 'center'}}>
            <div style={{opacity: fadeIn(t, gwAt)}}>
              <BigCounter to={4.5} start={gwAt} dur={1.8} decimals={1} suffix=" GW" size={150} color={GOLD} />
              <Label size={26}>GIGAWATTS TO BUILD</Label>
            </div>
            <div style={{marginTop: 44, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 12, padding: '0 30px'}}>
              {lights.map((i) => (
                <div key={i} style={{height: 26, borderRadius: 6, background: i / 60 < litP ? GOLD : 'rgba(255,255,255,0.10)', boxShadow: i / 60 < litP ? '0 0 14px rgba(245,197,24,0.8)' : 'none', opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 0.7))}} />
              ))}
            </div>
            <div style={{marginTop: 36, ...pop(f, fps, rel(20, 'train'))}}><Chip color={CYAN}>TO TRAIN + RUN OPENAI MODELS</Chip></div>
          </div>
        </div>
        {/* phase 3: backlog mountain */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s21, s24 - 0.15)}}>
          <div style={{position: 'absolute', top: 176, width: '100%', textAlign: 'center', ...rise(f, fps, s21)}}>
            <Kicker color={CYAN}>THE BACKLOG MOUNTAIN</Kicker>
          </div>
          <div style={{position: 'absolute', top: 272, left: 180, width: 1560}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <Label size={26}>SIGNED CONTRACTS NOT YET DELIVERED</Label>
              <div style={{opacity: fadeIn(t, backlogAt)}}>
                <BigCounter to={664} start={backlogAt} dur={2.2} prefix="$" suffix=" BILLION" size={104} color="#FFFFFF" />
              </div>
            </div>
            <div style={{position: 'relative', marginTop: 26}}>
              <Bar w={1560} h={96} p={clamp01((t - backlogAt) / 2.2)} color={CYAN} />
              <div style={{position: 'absolute', top: 0, left: 0, width: `${50 * clamp01((t - halfAt) / 1.4)}%`, height: 96, background: RED, borderRadius: 12, boxShadow: '0 0 34px rgba(229,72,77,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: '#FFFFFF', whiteSpace: 'nowrap'}}>≈ HALF: OPENAI</span>
              </div>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 20}}>
              <div style={{...pop(f, fps, halfAt)}}><Chip color={REDSOFT}>ONE CUSTOMER — S&amp;P ESTIMATE</Chip></div>
              <div style={{...pop(f, fps, avgAt)}}><Chip color={GOLD}>CONTRACT AVERAGES ≈ $60B / YEAR</Chip></div>
            </div>
          </div>
          <div style={{position: 'absolute', top: 640, left: '50%', marginLeft: -430, ...rise(f, fps, rel(23, 'openai'))}}>
            <ImgCard src="oracle/openai_card.webp" w={860} h={240} label="OPENAI" sub="HALF THE MOUNTAIN" border={RED} />
          </div>
        </div>
        {/* phase 4: pays first */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s24, s28 - 0.15)}}>
          <div style={{position: 'absolute', top: 176, width: '100%', textAlign: 'center', ...slamFlat(f, fps, s24)}}>
            <div style={{fontFamily: FB, fontSize: 92, color: REDSOFT, lineHeight: 1}}>JUST ONE PROBLEM</div>
          </div>
          <div style={{position: 'absolute', top: 300, left: 130, ...slideL(f, fps, rel(25, 'built'))}}>
            <ImgCard src="oracle/datacenter_build.webp" w={760} h={470} label="BUILD FIRST" sub="BUILDINGS · POWER · CHIPS" border={GOLD} />
          </div>
          <div style={{position: 'absolute', top: 330, right: 130, width: 700, display: 'flex', flexDirection: 'column', gap: 34}}>
            <div style={{...pop(f, fps, paysFirst)}}>
              <Panel border={RED} style={{padding: '32px 40px', textAlign: 'center'}}>
                <div style={{fontFamily: FB, fontSize: 72, color: REDSOFT, lineHeight: 1}}>ORACLE PAYS FIRST</div>
              </Panel>
            </div>
            <div style={{textAlign: 'center', fontFamily: FB, fontSize: 64, color: GOLD, opacity: fadeIn(t, paysTime), transform: `translateY(${Math.sin(t * 3.2) * 8}px)`}}>↓</div>
            <div style={{...pop(f, fps, paysTime)}}>
              <Panel border={CYAN} style={{padding: '32px 40px', textAlign: 'center'}}>
                <div style={{fontFamily: FB, fontSize: 72, color: CYAN, lineHeight: 1}}>OPENAI PAYS OVER TIME</div>
              </Panel>
            </div>
          </div>
        </div>
        {/* phase 5: borrowed heavily */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s28)}}>
          <div style={{position: 'absolute', top: 226, left: '50%', marginLeft: -470, ...rise(f, fps, s28)}}>
            <ImgCard src="oracle/bank_vault_debt.webp" w={940} h={460} label="THE VAULT" sub="WHAT ORACLE ALMOST NEVER NEEDED" border={RED} />
          </div>
          <div style={{position: 'absolute', top: 724, width: '100%', textAlign: 'center', ...slamFlat(f, fps, borrowedAt)}}>
            <span style={{fontFamily: FB, fontSize: 110, color: '#FFFFFF', lineHeight: 1}}>IT BORROWED. </span>
            <span style={{fontFamily: FB, fontSize: 110, color: RED, lineHeight: 1, opacity: fadeIn(t, heavilyAt, 0.12)}}>HEAVILY.</span>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c3 | BORROWED MONEY, BURNING CASH (s31-41) ================= */
const Sc03: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c3[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s31 = sentStart(31) - st, s34 = sentStart(34) - st, s38 = sentStart(38) - st, s40 = sentStart(40) - st;
  const debtAt = rel(31, '169'), leaseAt = rel(33, '288');
  const fcfUp = rel(35, '11.8'), fcfDown = rel(36, '23.7'), capexAt = rel(37, '28.5');
  const ociAt = rel(38, '121'), bondAt = rel(40, 'bonds'), rateAt = rel(40, '8.65');
  return (
    <AbsoluteFill style={{background: 'linear-gradient(165deg,#141005 0%,#0E0A04 55%,#060402 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c3[1] - SC.c3[0]}>
        <Dots />
        <Orb size={700} color="rgba(245,197,24,0.4)" drift={{x: -40, y: 30, durSec: 30}} style={{bottom: -300, left: -220}} opacity={0.14} />
        <ChapterRail current={3} />
        {/* phase 1: debt + leases */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s31, s34 - 0.15)}}>
          <div style={{position: 'absolute', top: 168, width: '100%', textAlign: 'center', ...rise(f, fps, s31)}}>
            <Kicker color={GOLD}>CHAPTER 3 — BORROWED MONEY, BURNING CASH</Kicker>
          </div>
          <div style={{position: 'absolute', top: 262, left: 130, ...slideL(f, fps, s31 + 0.15)}}>
            <ImgCard src="oracle/bank_vault_debt.webp" w={680} h={470} label="TOTAL DEBT" sub="INCLUDING LEASES · AUG 2026" border={GOLD} />
          </div>
          <div style={{position: 'absolute', top: 286, right: 130, width: 760, textAlign: 'center'}}>
            <div style={{opacity: fadeIn(t, debtAt)}}>
              <BigCounter to={169} start={debtAt} dur={2.4} prefix="$" suffix=" BILLION" size={150} color={REDSOFT} />
              <Label size={26}>MORE THAN DOUBLE FOUR YEARS EARLIER</Label>
            </div>
            <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{...pop(f, fps, leaseAt + i * 0.4), transform: `rotate(${(i - 1) * 2.2}deg)`}}>
                  <Panel border={RED} style={{width: 620, padding: '13px 0', textAlign: 'center'}}>
                    <span style={{fontFamily: FB, fontSize: 46, color: '#FFFFFF'}}>DATA-CENTER LEASES SIGNED</span>
                  </Panel>
                </div>
              ))}
              <div style={{opacity: fadeIn(t, leaseAt)}}>
                <BigCounter to={288} start={leaseAt} dur={2.0} prefix="+$" suffix=" BILLION" size={84} color={GOLD} />
                <Label size={24}>NOT EVEN STARTED YET</Label>
              </div>
            </div>
          </div>
        </div>
        {/* phase 2: FCF swing + capex */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s34, s38 - 0.15)}}>
          <div style={{position: 'absolute', top: 176, width: '100%', textAlign: 'center', ...rise(f, fps, s34)}}>
            <Kicker>THE CASH TELLS THE REAL STORY</Kicker>
          </div>
          <Panel border={RED} style={{position: 'absolute', top: 272, left: 130, width: 1060, height: 500, padding: '32px 44px', ...slideL(f, fps, s34 + 0.1)}}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <Label color={GREEN} size={25}>FY2024 FCF +$11.8B</Label>
              <Label color={REDSOFT} size={25}>FY2026 FCF −$23.7B</Label>
            </div>
            <ChartLine d="M 20 80 L 260 66 L 500 150 L 740 268 L 952 372" width={972} height={420} drawStartSec={fcfDown} drawDurSec={2.6} stroke={RED} strokeWidth={12} dotColor={GOLD} dotRadius={16} dotPulse fillD="M 20 80 L 260 66 L 500 150 L 740 268 L 952 372 L 952 420 L 20 420 Z" fillColor={RED} fillMaxOpacity={0.2} />
          </Panel>
          <div style={{position: 'absolute', top: 286, right: 130, width: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
            <div style={{opacity: fadeIn(t, fcfUp), textAlign: 'center'}}>
              <BigCounter to={11.8} start={fcfUp} dur={1.6} prefix="+$" suffix="B" decimals={1} size={104} color={GREEN} />
              <Label size={24}>FREE CASH FLOW · FY2024</Label>
            </div>
            <div style={{opacity: fadeIn(t, fcfDown), textAlign: 'center'}}>
              <BigCounter to={-23.7} from={11.8} start={fcfDown} dur={2.2} size={104} color={REDSOFT} format={(v) => `${v < 0 ? '-$' : '$'}${Math.abs(v).toFixed(1)}B`} />
              <Label size={24}>FREE CASH FLOW · FY2026</Label>
            </div>
            <div style={{...pop(f, fps, capexAt), textAlign: 'center'}}>
              <Chip color={GOLD} size={28}>ONE QUARTER SPENT: $28.5B BUILDING</Chip>
            </div>
          </div>
        </div>
        {/* phase 3: growth counterweight */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s38, s40 - 0.15)}}>
          <div style={{position: 'absolute', top: 186, width: '100%', textAlign: 'center', ...rise(f, fps, s38)}}>
            <Kicker color={GREEN}>THE GROWTH IS REAL</Kicker>
          </div>
          <Panel border={GREEN} style={{position: 'absolute', top: 288, left: 150, width: 900, height: 460, padding: '32px 44px', ...slideL(f, fps, s38 + 0.1)}}>
            <Label color={GREEN} size={25}>CLOUD INFRASTRUCTURE REVENUE</Label>
            <ChartLine d="M 20 356 L 240 330 L 470 252 L 690 140 L 784 54" width={812} height={400} drawStartSec={ociAt} drawDurSec={2.4} stroke={GREEN} strokeWidth={12} dotColor={GOLD} dotRadius={16} dotPulse fillD="M 20 356 L 240 330 L 470 252 L 690 140 L 784 54 L 784 400 L 20 400 Z" fillColor={GREEN} fillMaxOpacity={0.18} />
          </Panel>
          <div style={{position: 'absolute', top: 320, right: 150, width: 600, textAlign: 'center'}}>
            <div style={{opacity: fadeIn(t, ociAt)}}>
              <BigCounter to={121} start={ociAt} dur={2.0} prefix="+" suffix="%" size={160} color={GREEN} />
              <Label size={26}>TO $7.4 BILLION IN ONE QUARTER</Label>
            </div>
            <div style={{marginTop: 52, ...rise(f, fps, rel(39, 'tomorrow'))}}>
              <div style={{fontFamily: FB, fontSize: 64, color: '#FFFFFF', lineHeight: 1.08}}>SPENDING TOMORROW'S MONEY TODAY</div>
              <div style={{marginTop: 18}}><Chip color={REDSOFT}>ON ONE CUSTOMER KEEPING GROWING</Chip></div>
            </div>
          </div>
        </div>
        {/* phase 4: bond rates */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s40)}}>
          <div style={{position: 'absolute', top: 196, width: '100%', textAlign: 'center', ...rise(f, fps, s40)}}>
            <Kicker>BORROWING WAS GETTING MORE EXPENSIVE</Kicker>
          </div>
          <div style={{position: 'absolute', top: 320, width: '100%', display: 'flex', justifyContent: 'center', gap: 36}}>
            <div style={{...flipIn(f, fps, bondAt)}}>
              <Panel border={GOLD} style={{width: 560, padding: '40px 0 34px', textAlign: 'center'}}>
                <div style={{fontFamily: FB, fontSize: 104, color: GOLD, lineHeight: 1}}>$10 BILLION</div>
                <Label size={25}>BONDS SOLD · NOVEMBER 2026</Label>
              </Panel>
            </div>
            <div style={{...flipIn(f, fps, rateAt)}}>
              <Panel border={RED} style={{width: 640, padding: '40px 0 34px', textAlign: 'center'}}>
                <BigCounter to={8.65} from={7} start={rateAt} dur={1.6} decimals={2} suffix="%" size={104} color={REDSOFT} />
                <Label size={25}>INTEREST RATES 7% – 8.65%</Label>
              </Panel>
            </div>
          </div>
          <div style={{position: 'absolute', top: 660, width: '100%', textAlign: 'center', ...slamFlat(f, fps, rel(41, 'heavier'))}}>
            <div style={{fontFamily: FB, fontSize: 88, color: '#FFFFFF', lineHeight: 1}}>EVERY NEW BUILDING, A HEAVIER BILL</div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c4 | THE CRACKS (s42-51) ================= */
const Sc04: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c4[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s42 = sentStart(42) - st, s45 = sentStart(45) - st, s48 = sentStart(48) - st, s50 = sentStart(50) - st;
  const wsjAt = rel(42, 'journal'), revAt = rel(42, '50'), mathAt = rel(43, '60'), commitAt = rel(44, '750');
  const fellAt = rel(46, '9.4'), downAt = rel(47, '50'), cdsAt = rel(48, '384.87'), bbbAt = rel(49, 'bbb-minus');
  const suitAt = rel(50, 'lawsuit'), allegAt = rel(51, 'allegations');
  const cracks = [0, 1, 2, 3, 4, 5];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(165deg,#1A0A0C 0%,#100608 55%,#060304 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c4[1] - SC.c4[0]}>
        <svg style={{position: 'absolute', inset: 0, opacity: 0.5}} width={1920} height={1080}>
          {cracks.map((i) => (
            <polyline key={i} points={`${240 + i * 300},0 ${300 + i * 280},${260 + (i % 3) * 90} ${250 + i * 300},${560 + (i % 2) * 120} ${330 + i * 270},1080`} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="14 18" strokeDashoffset={-t * 60} opacity={0.35 + 0.3 * Math.abs(Math.sin(t * 1.2 + i))} />
          ))}
        </svg>
        <ChapterRail current={4} />
        {/* phase 1: WSJ math */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s42, s45 - 0.15)}}>
          <div style={{position: 'absolute', top: 168, width: '100%', textAlign: 'center', ...rise(f, fps, s42)}}>
            <Kicker>CHAPTER 4 — THE CRACKS</Kicker>
          </div>
          <Panel border={FX.dim} style={{position: 'absolute', top: 262, left: 130, width: 700, padding: '36px 44px', ...slideL(f, fps, wsjAt)}}>
            <Label size={24}>DECEMBER 3RD · REPORTED</Label>
            <div style={{fontFamily: FB, fontSize: 76, color: '#FFFFFF', lineHeight: 1.04, textAlign: 'center', marginTop: 12}}>WALL STREET JOURNAL</div>
            <div style={{textAlign: 'center', marginTop: 16}}><Chip color={GOLD} size={24}>OPENAI ≈ $50B ANNUALIZED REVENUE</Chip></div>
            <div style={{textAlign: 'center', marginTop: 16}}><Chip color={REDSOFT} size={24}>FLAT 2 MONTHS · ≈20% BELOW TARGET</Chip></div>
          </Panel>
          <div style={{position: 'absolute', top: 282, right: 150, width: 760}}>
            <Label size={25}>REMEMBER THE MATH</Label>
            <div style={{marginTop: 26, opacity: fadeIn(t, revAt)}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><Label color={GOLD} size={24}>OPENAI REPORTED RUN RATE</Label><Label color={GOLD} size={24}>$50B</Label></div>
              <Bar w={760} h={62} p={clamp01((t - revAt) / 1.6) * (50 / 60)} color={GOLD} />
            </div>
            <div style={{marginTop: 34, opacity: fadeIn(t, mathAt)}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}><Label color={REDSOFT} size={24}>ORACLE CONTRACT AVERAGE / YEAR</Label><Label color={REDSOFT} size={24}>$60B</Label></div>
              <Bar w={760} h={62} p={clamp01((t - mathAt) / 1.6)} color={RED} />
            </div>
            <div style={{marginTop: 40, textAlign: 'center', ...pop(f, fps, commitAt)}}>
              <Chip color={REDSOFT} size={27}>≈ $750B TOTAL COMPUTING COMMITMENTS</Chip>
            </div>
          </div>
        </div>
        {/* phase 2: investors do the math */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s45, s48 - 0.15)}}>
          <div style={{position: 'absolute', top: 182, width: '100%', textAlign: 'center', ...rise(f, fps, s45)}}>
            <div style={{fontFamily: FB, fontSize: 84, color: '#FFFFFF', lineHeight: 1}}>INVESTORS DID THE SAME MATH</div>
          </div>
          <Panel border={RED} style={{position: 'absolute', top: 300, left: 130, width: 1020, height: 470, padding: '30px 44px', ...slideL(f, fps, s45 + 0.15)}}>
            <Label color={REDSOFT} size={25}>ORACLE — DECEMBER 4TH</Label>
            <ChartLine d="M 20 60 L 240 84 L 460 70 L 680 170 L 904 340" width={932} height={380} drawStartSec={fellAt} drawDurSec={2.2} stroke={RED} strokeWidth={12} dotColor={GOLD} dotRadius={16} dotPulse fillD="M 20 60 L 240 84 L 460 70 L 680 170 L 904 340 L 904 380 L 20 380 Z" fillColor={RED} fillMaxOpacity={0.22} />
          </Panel>
          <div style={{position: 'absolute', top: 320, right: 140, width: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36}}>
            <div style={{opacity: fadeIn(t, fellAt), textAlign: 'center'}}>
              <BigCounter to={-9.4} start={fellAt} dur={1.8} decimals={1} suffix="%" size={130} color={REDSOFT} />
              <Label size={25}>IN A SINGLE DAY</Label>
            </div>
            <div style={{opacity: fadeIn(t, downAt), textAlign: 'center'}}>
              <BigCounter to={-50} start={downAt} dur={2.0} suffix="%" size={130} color={RED} />
              <Label size={25}>ROUGHLY, FOR 2026</Label>
            </div>
          </div>
        </div>
        {/* phase 3: CDS + BBB- */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s48, s50 - 0.15)}}>
          <div style={{position: 'absolute', top: 182, width: '100%', textAlign: 'center', ...rise(f, fps, s48)}}>
            <Kicker color={GOLD}>COST OF INSURING ORACLE'S DEBT</Kicker>
          </div>
          <div style={{position: 'absolute', top: 300, left: 150, width: 900, textAlign: 'center'}}>
            <div style={{opacity: fadeIn(t, cdsAt)}}>
              <BigCounter to={384.87} start={cdsAt} dur={2.4} decimals={2} suffix=" BP" size={150} color={REDSOFT} />
              <Label size={26}>RECORD HIGH — BASIS POINTS</Label>
            </div>
            <div style={{marginTop: 36}}>
              <Bar w={900} h={56} p={clamp01((t - cdsAt) / 2.4)} color={RED} />
            </div>
            <div style={{marginTop: 32, ...pop(f, fps, rel(48, '38,500'))}}>
              <Chip color={GOLD} size={27}>≈ $38,500 / YEAR TO INSURE $1M OF DEBT</Chip>
            </div>
          </div>
          <div style={{position: 'absolute', top: 330, right: 150, width: 560, textAlign: 'center', ...slamFlat(f, fps, bbbAt)}}>
            <Panel border={RED} style={{padding: '38px 0 32px'}}>
              <div style={{fontFamily: FB, fontSize: 150, color: RED, lineHeight: 1}}>BBB−</div>
              <Label size={24}>S&amp;P RATING</Label>
            </Panel>
            <div style={{marginTop: 26}}><Chip color={REDSOFT} size={26}>LOWEST INVESTMENT GRADE</Chip></div>
          </div>
          <div style={{position: 'absolute', top: 780, width: '100%', textAlign: 'center', ...rise(f, fps, rel(49, 'notch'))}}>
            <div style={{fontFamily: FB, fontSize: 84, color: '#FFFFFF', lineHeight: 1}}>ONE NOTCH ABOVE JUNK</div>
          </div>
        </div>
        {/* phase 4: lawsuit allegations */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s50)}}>
          <div style={{position: 'absolute', top: 226, left: 130, ...slideL(f, fps, s50)}}>
            <ImgCard src="oracle/courtroom.webp" w={780} h={520} label="BONDHOLDER LAWSUIT" sub="JUDGE LET IT PROCEED" border={FX.dim} />
          </div>
          <div style={{position: 'absolute', top: 262, right: 130, width: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
            <div style={{...pop(f, fps, suitAt)}}>
              <Panel border={FX.dim} style={{padding: '30px 40px', textAlign: 'center'}}>
                <div style={{fontFamily: FF, fontWeight: 800, fontSize: 32, lineHeight: 1.35, color: FX.ink}}>Alleging Oracle hid its borrowing plans and its dependence on OpenAI</div>
              </Panel>
            </div>
            <div style={{...slamFlat(f, fps, allegAt)}}>
              <div style={{background: GOLD, borderRadius: 16, padding: '20px 44px', fontFamily: FF, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: '#0B0F19', boxShadow: '0 0 50px rgba(245,197,24,0.5)'}}>ALLEGATIONS — NOT PROVEN</div>
            </div>
            <div style={{...rise(f, fps, rel(51, 'market'))}}>
              <div style={{fontFamily: FB, fontSize: 62, color: REDSOFT, lineHeight: 1.08, textAlign: 'center'}}>THE MARKET WAS NO LONGER WAITING FOR PROOF</div>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c5 | ORACLE FIGHTS BACK (s52-61) ================= */
const Sc05: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c5[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s52 = sentStart(52) - st, s54 = sentStart(54) - st, s56 = sentStart(56) - st, s58 = sentStart(58) - st;
  const stockAt = rel(53, 'stock'), bondsAt = rel(53, 'bonds'), securedAt = rel(53, 'secured');
  const targetAt = rel(54, '30'), landlordAt = rel(56, 'landlord'), stallsAt = rel(57, 'stalls');
  const dec14At = rel(58, '14th'), guideAt = rel(59, '34'), cloudGuideAt = rel(59, '71');
  const hitAt = rel(60, 'hit'), missAt = rel(61, 'miss');
  return (
    <AbsoluteFill style={{background: 'linear-gradient(165deg,#0C1420 0%,#0A1018 50%,#140B06 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c5[1] - SC.c5[0]}>
        <Dots />
        <Orb size={820} color="rgba(245,197,24,0.45)" drift={{x: 36, y: -22, durSec: 28}} style={{bottom: -360, right: -240}} opacity={0.16} />
        <ChapterRail current={5} />
        {/* phase 1: funding secured */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s52, s54 - 0.15)}}>
          <div style={{position: 'absolute', top: 176, width: '100%', textAlign: 'center', ...rise(f, fps, s52)}}>
            <Kicker color={GREEN}>CHAPTER 5 — ORACLE FIGHTS BACK</Kicker>
          </div>
          <div style={{position: 'absolute', top: 268, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, ...pop(f, fps, rel(52, 'panic'))}}>
            <span style={{fontFamily: FB, fontSize: 84, color: FX.dim, lineHeight: 1, textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 8}}>THE PANIC</span>
            <CrossMark size={56} />
            <span style={{fontFamily: FB, fontSize: 84, color: GREEN, lineHeight: 1}}>OVERBLOWN — ORACLE</span>
          </div>
          <div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', justifyContent: 'center', gap: 40}}>
            <div style={{...flipIn(f, fps, stockAt)}}>
              <Panel border={CYAN} style={{width: 520, padding: '38px 0 32px', textAlign: 'center'}}>
                <div style={{fontFamily: FB, fontSize: 110, color: CYAN, lineHeight: 1}}>$10B</div>
                <Label size={25}>RAISED IN STOCK</Label>
              </Panel>
            </div>
            <div style={{alignSelf: 'center', fontFamily: FB, fontSize: 80, color: GOLD, opacity: fadeIn(t, bondsAt)}}>+</div>
            <div style={{...flipIn(f, fps, bondsAt)}}>
              <Panel border={GOLD} style={{width: 520, padding: '38px 0 32px', textAlign: 'center'}}>
                <div style={{fontFamily: FB, fontSize: 110, color: GOLD, lineHeight: 1}}>$10B</div>
                <Label size={25}>RAISED IN BONDS</Label>
              </Panel>
            </div>
          </div>
          <div style={{position: 'absolute', top: 730, width: '100%', textAlign: 'center', ...slamFlat(f, fps, securedAt)}}>
            <div style={{display: 'inline-block', border: `6px solid ${GREEN}`, borderRadius: 18, padding: '14px 52px', fontFamily: FB, fontSize: 76, letterSpacing: 4, color: GREEN, background: 'rgba(4,20,10,0.7)', boxShadow: '0 0 50px rgba(62,217,126,0.4)', transform: 'rotate(-3deg)'}}>FUNDING SECURED</div>
            <div style={{marginTop: 18}}><Label size={24}>ALL FUNDING NEEDED FOR THE OPENAI CONTRACT</Label></div>
          </div>
        </div>
        {/* phase 2: targets */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s54, s56 - 0.15)}}>
          <div style={{position: 'absolute', top: 182, width: '100%', textAlign: 'center', ...rise(f, fps, s54)}}>
            <Kicker color={GREEN}>THE TARGET PATH — COMPANY TARGET</Kicker>
          </div>
          <Panel border={GREEN} style={{position: 'absolute', top: 286, left: 150, width: 1020, height: 480, padding: '32px 44px', ...slideL(f, fps, s54 + 0.1)}}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <Label size={24}>FY2028 H2: FCF POSITIVE</Label>
              <Label color={GREEN} size={24}>FY2029: &gt;$30B FCF</Label>
            </div>
            <ChartLine d="M 20 352 L 280 330 L 540 236 L 800 110 L 904 52" width={932} height={400} drawStartSec={targetAt} drawDurSec={2.6} stroke={GREEN} strokeWidth={12} dotColor={GOLD} dotRadius={16} dotPulse fillD="M 20 352 L 280 330 L 540 236 L 800 110 L 904 52 L 904 400 L 20 400 Z" fillColor={GREEN} fillMaxOpacity={0.16} />
          </Panel>
          <div style={{position: 'absolute', top: 330, right: 150, width: 540, textAlign: 'center'}}>
            <div style={{opacity: fadeIn(t, targetAt)}}>
              <BigCounter to={30} start={targetAt} dur={2.0} prefix=">$" suffix="B" size={140} color={GREEN} />
              <Label size={25}>FREE CASH FLOW TARGET · FY2029</Label>
            </div>
            <div style={{marginTop: 48, ...pop(f, fps, rel(55, 'targets'))}}>
              <Chip color={GOLD} size={28}>TARGETS, NOT RESULTS</Chip>
            </div>
          </div>
        </div>
        {/* phase 3: two futures */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s56, s58 - 0.15)}}>
          <div style={{position: 'absolute', top: 190, left: 130, width: 800, opacity: fadeIn(t, s56) * (1 - 0.35 * clamp01((t - stallsAt) / 1))}}>
            <div style={{...slideL(f, fps, s56)}}>
              <ImgCard src="oracle/oracle_hq.webp" w={800} h={470} label="IF OPENAI KEEPS GROWING" sub="LANDLORD OF AI AGE" border={GREEN} />
            </div>
            <div style={{marginTop: 24, textAlign: 'center', ...pop(f, fps, landlordAt)}}>
              <Chip color={GREEN} size={27}>COLLECTING RENT ON EARTH'S BEST COMPUTE</Chip>
            </div>
          </div>
          <div style={{position: 'absolute', top: 430, left: '50%', marginLeft: -58, width: 116, height: 116, borderRadius: '50%', background: '#0B0F19', border: `5px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FB, fontSize: 54, color: GOLD, zIndex: 6, ...pop(f, fps, stallsAt - 0.3)}}>OR</div>
          <div style={{position: 'absolute', top: 190, right: 130, width: 800, opacity: fadeIn(t, stallsAt)}}>
            <div style={{...slideR(f, fps, stallsAt)}}>
              <ImgCard src="oracle/bank_vault_debt.webp" w={800} h={470} label="IF OPENAI STALLS" sub="BUILDINGS · LEASES · DEBT" border={RED} />
            </div>
            <div style={{marginTop: 24, textAlign: 'center', ...pop(f, fps, rel(57, 'debt'))}}>
              <Chip color={REDSOFT} size={27}>LEFT HOLDING THE DEBT</Chip>
            </div>
          </div>
        </div>
        {/* phase 4: Dec 14 guidance */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s58)}}>
          <div style={{position: 'absolute', top: 226, left: 130, ...slideL(f, fps, s58)}}>
            <ImgCard src="oracle/calendar_dec14.webp" w={700} h={520} label="DECEMBER 14TH" sub="QUARTERLY RESULTS" border={GOLD} />
          </div>
          <div style={{position: 'absolute', top: 252, right: 130, width: 820, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
            <div style={{...pop(f, fps, dec14At)}}><Chip color={GOLD} size={28}>WHY DECEMBER 14TH MATTERS</Chip></div>
            <div style={{display: 'flex', gap: 30}}>
              <div style={{...flipIn(f, fps, guideAt)}}>
                <Panel border={CYAN} style={{width: 380, padding: '30px 0 26px', textAlign: 'center'}}>
                  <div style={{fontFamily: FB, fontSize: 84, color: CYAN, lineHeight: 1}}>30–34%</div>
                  <Label size={23}>TOTAL REVENUE GROWTH</Label>
                </Panel>
              </div>
              <div style={{...flipIn(f, fps, cloudGuideAt)}}>
                <Panel border={GREEN} style={{width: 380, padding: '30px 0 26px', textAlign: 'center'}}>
                  <div style={{fontFamily: FB, fontSize: 84, color: GREEN, lineHeight: 1}}>65–71%</div>
                  <Label size={23}>CLOUD REVENUE UP</Label>
                </Panel>
              </div>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
              <div style={{...pop(f, fps, hitAt)}}><Chip color={GREEN} size={28}>HIT IT → THE BET LOOKS BOLD</Chip></div>
              <div style={{...pop(f, fps, missAt)}}><Chip color={REDSOFT} size={28}>MISS IT → DEBT QUESTIONS, LOUDER</Chip></div>
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= SCENE c6 | VERDICT + CLOSE (s62-70) ================= */
const Sc06: React.FC = () => {
  const {f, fps, t} = useT();
  const st = SC.c6[0];
  const rel = (s: number, w: string, occ = 0) => Math.max(0, wordStart(s, w, occ) - st);
  const s62 = sentStart(62) - st, s65 = sentStart(65) - st, s68 = sentStart(68) - st;
  const concAt = rel(64, 'concentration'), kodakAt = rel(65, 'kodak'), bbAt = rel(66, 'blockbuster');
  const oracleAt = rel(67, 'oracle'), everythingAt = rel(67, 'everything');
  const verdictAt = rel(68, '14th'), questionAt = rel(69, 'comments'), subAt = rel(70, 'subscribe');
  const bellSwing = t > subAt ? Math.sin((t - subAt) * 9) * 18 * Math.exp(-(t - subAt) * 0.9) : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(170deg,#1C0B06 0%,#140806 50%,#0A0508 100%)', overflow: 'hidden'}}>
      <Push dur={SC.c6[1] - SC.c6[0]} amt={0.035}>
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% ${88 - 30 * clamp01(t / 40)}%, rgba(245,197,24,0.28) 0%, transparent 55%)`}} />
        <Dots />
        <ChapterRail current={6} />
        {/* phase 1: concentration */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s62, s65 - 0.15)}}>
          <div style={{position: 'absolute', top: 196, width: '100%', textAlign: 'center'}}>
            <KineticType words={[{text: 'NOT', color: '#FFFFFF'}, {text: 'A', color: '#FFFFFF'}, {text: 'DYING', color: REDSOFT}, {text: 'COMPANY.', color: '#FFFFFF'}]} startSec={s62 + 0.1} staggerSec={0.18} risePx={40} fontSize={116} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} />
          </div>
          <div style={{position: 'absolute', top: 356, width: '100%', textAlign: 'center', ...rise(f, fps, rel(63, 'growing'))}}>
            <Chip color={GREEN} size={30}>GROWING FASTER THAN IT HAS IN YEARS</Chip>
          </div>
          <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', ...slamFlat(f, fps, concAt)}}>
            <div style={{fontFamily: FB, fontSize: 120, color: GOLD, lineHeight: 1}}>CONCENTRATION</div>
          </div>
          <div style={{position: 'absolute', top: 630, width: '100%', display: 'flex', justifyContent: 'center', gap: 26}}>
            {['49-YEAR-OLD DATABASE EMPIRE', 'BET ITS BALANCE SHEET', "ONE CUSTOMER'S FUTURE"].map((c, i) => (
              <div key={c} style={{...pop(f, fps, concAt + 0.5 + i * 0.55)}}>
                <Chip color={i === 2 ? REDSOFT : CYAN} size={26}>{c}</Chip>
              </div>
            ))}
          </div>
        </div>
        {/* phase 2: trio */}
        <div style={{position: 'absolute', inset: 0, opacity: phase(t, s65, s68 - 0.15)}}>
          <div style={{position: 'absolute', top: 216, left: 110, opacity: fadeIn(t, kodakAt) * (1 - 0.3 * clamp01((t - oracleAt) / 1))}}>
            <div style={{...slideL(f, fps, kodakAt)}}>
              <ImgCard src="oracle/brand_kodak.webp" w={520} h={430} label="KODAK" sub="BET AGAINST THE FUTURE" border={GOLD} />
            </div>
          </div>
          <div style={{position: 'absolute', top: 216, left: '50%', marginLeft: -260, opacity: fadeIn(t, bbAt) * (1 - 0.3 * clamp01((t - oracleAt) / 1))}}>
            <div style={{...rise(f, fps, bbAt, 90)}}>
              <ImgCard src="oracle/brand_blockbuster.webp" w={520} h={430} label="BLOCKBUSTER" sub="IGNORED IT" border={CYAN} />
            </div>
          </div>
          <div style={{position: 'absolute', top: 216, right: 110, opacity: fadeIn(t, oracleAt)}}>
            <div style={{...slideR(f, fps, oracleAt)}}>
              <ImgCard src="oracle/oracle_hq.webp" w={520} h={430} label="ORACLE" sub="DID THE OPPOSITE" border={RED} />
            </div>
          </div>
          <div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
            <KineticType words={[{text: 'BET', color: '#FFFFFF'}, {text: 'EVERYTHING', color: GOLD}, {text: 'THE', color: '#FFFFFF'}, {text: 'FUTURE', color: GOLD}, {text: 'ARRIVES', color: '#FFFFFF'}, {text: 'ON', color: '#FFFFFF'}, {text: 'TIME', color: REDSOFT}]} startSec={everythingAt - 0.2} staggerSec={0.16} risePx={36} fontSize={96} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.05}} />
          </div>
        </div>
        {/* phase 3: question + subscribe */}
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn(t, s68)}}>
          <div style={{position: 'absolute', top: 196, width: '100%', textAlign: 'center', ...pop(f, fps, verdictAt)}}>
            <Chip color={GOLD} size={30}>NEXT VERDICT: DECEMBER 14TH RESULTS</Chip>
          </div>
          <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', padding: '0 90px', boxSizing: 'border-box'}}>
            <KineticType words={[{text: 'SMARTEST', color: GREEN}, {text: 'LANDLORD', color: '#FFFFFF'}, {text: 'IN', color: '#FFFFFF'}, {text: 'AI', color: GOLD}, {text: '—', color: FX.dim}, {text: 'OR', color: '#FFFFFF'}, {text: 'BIGGEST', color: REDSOFT}, {text: 'OVERBET', color: RED}, {text: 'OF', color: '#FFFFFF'}, {text: 'THE', color: '#FFFFFF'}, {text: 'BOOM?', color: GOLD}]} startSec={questionAt} staggerSec={0.15} risePx={38} fontSize={104} letterSpacing={2} style={{fontFamily: FB, lineHeight: 1.12}} />
          </div>
          <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', ...rise(f, fps, questionAt + 0.4)}}>
            <Label color={FX.ink} size={30}>TELL ME IN THE COMMENTS</Label>
          </div>
          <div style={{position: 'absolute', top: 730, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, ...pop(f, fps, subAt)}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{background: GOLD, borderRadius: 16, padding: '18px 56px', boxShadow: '0 0 44px rgba(245,197,24,0.45)'}}>
                <span style={{fontFamily: FF, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: '#0B0F19'}}>SUBSCRIBE</span>
              </div>
              <svg width={58} height={58} viewBox="0 0 24 24" fill={GOLD} style={{transform: `rotate(${bellSwing}deg)`, transformOrigin: 'top center'}}>
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
              </svg>
            </div>
            <span style={{fontFamily: FF, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: FX.dim}}>ON TOP DOCUMENTARY — THE NEXT CHAPTER IS ABOUT TO BE WRITTEN</span>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

/* ================= main composition ================= */
const MOTES = [
  {size: 5, top: 180, left: 120}, {size: 4, top: 420, left: 1700}, {size: 6, top: 700, left: 240},
  {size: 4, top: 950, left: 1500}, {size: 5, top: 300, left: 900}, {size: 4, top: 600, left: 1200},
  {size: 6, top: 900, left: 500}, {size: 4, top: 200, left: 1400}, {size: 5, top: 800, left: 100},
  {size: 4, top: 500, left: 1800}, {size: 5, top: 350, left: 700}, {size: 4, top: 950, left: 1000},
];
export const SEQ = (fps: number) => {
  const out: {key: (typeof CH_KEYS)[number]; from: number; dur: number}[] = [];
  for (const k of CH_KEYS) {
    const [a, b] = SC[k];
    const from = Math.max(0, Math.round(a * fps) - (out.length ? 6 : 0));
    const endF = Math.round(b * fps);
    out.push({key: k, from, dur: endF - from + 6});
  }
  return {seqs: out};
};
export const OracleLong: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = Math.round((LAST_END + 0.3) * fps);
  const drift = prog(f, 0, total);
  const SCENES: Record<string, React.FC> = {c0: Sc00, c1: Sc01, c2: Sc02, c3: Sc03, c4: Sc04, c5: Sc05, c6: Sc06};
  const {seqs} = SEQ(fps);
  return (
    <AbsoluteFill style={{background: '#0A0305', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${mix(-14, 14, drift)}px, ${mix(10, -12, drift)}px) scale(1.05)`, zIndex: 12, pointerEvents: 'none'}}>
        <Motes motes={MOTES} durSec={3.6} color="rgba(245,197,24,0.5)" />
      </div>
      {seqs.map(({key, from, dur}) => {
        const C = SCENES[key];
        return (
          <Sequence key={key} from={from} durationInFrames={dur}>
            <C />
          </Sequence>
        );
      })}
      <div style={{position: 'absolute', top: 32, left: 56, display: 'flex', alignItems: 'center', gap: 14, zIndex: 20}}>
        <Crown width={52} drawP={1} fillP={0.9} />
        <span style={{fontFamily: FF, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: FX.ink}}>ON TOP DOCUMENTARY</span>
      </div>
      <div style={{position: 'absolute', top: 38, right: 60, fontFamily: FF, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: FX.dim, zIndex: 20}}>ORACLE — THE $300B BET</div>
      <CaptionBar />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', zIndex: 25}} />
    </AbsoluteFill>
  );
};
