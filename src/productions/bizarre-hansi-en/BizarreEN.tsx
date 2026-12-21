import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Lottie} from '@remotion/lottie';
import '../../fonts';
// Ready-made animated characters:
// 1) Open Peeps (Pablo Stanley, CC0 artwork) via CeamKrier/react-peeps
//    (GitHub, MIT) — vendored pieces in ./peeps, rigged below: head, face and
//    body move independently; poses/faces swap so characters act.
// 2) Google Noto Animated Emoji Lottie files (CC BY 4.0) in ./lottie,
//    played with @remotion/lottie.
import {BantuKnots} from './peeps/BantuKnots';
import {Bun} from './peeps/Bun';
import {Buns} from './peeps/Buns';
import {LongCurly} from './peeps/LongCurly';
import {Afro} from './peeps/Afro';
import {CornRows} from './peeps/CornRows';
import {GrayBun} from './peeps/GrayBun';
import {ShortCurly} from './peeps/ShortCurly';
import {Twists} from './peeps/Twists';
import {MediumBangs} from './peeps/MediumBangs';
import {SmileLol} from './peeps/SmileLol';
import {EyesClosed} from './peeps/EyesClosed';
import {Concerned} from './peeps/Concerned';
import {Smile} from './peeps/Smile';
import {Calm} from './peeps/Calm';
import {Awe} from './peeps/Awe';
import {Tired} from './peeps/Tired';
import {Solemn} from './peeps/Solemn';
import {SmileBig} from './peeps/SmileBig';
import {Fear} from './peeps/Fear';
import {GlassRoundThick} from './peeps/GlassRoundThick';
import {WalkingWB} from './peeps/WalkingWB';
import {WalkingBW} from './peeps/WalkingBW';
import {RestingWB} from './peeps/RestingWB';
import {CrossedArmsWB} from './peeps/CrossedArmsWB';
import {PointingFingerWB} from './peeps/PointingFingerWB';
import {RoboDanceWB} from './peeps/RoboDanceWB';
import {Doc} from './peeps/Doc';
import {DocStethoscope} from './peeps/DocStethoscope';
import {PolkaDots} from './peeps/PolkaDots';
import {EasingWB} from './peeps/EasingWB';
import {ShirtWB} from './peeps/ShirtWB';
import {Dress} from './peeps/Dress';
import {Explaining} from './peeps/Explaining';
import {PointingUp} from './peeps/PointingUp';
import {Whatever} from './peeps/Whatever';
import {ArmsCrossed} from './peeps/ArmsCrossed';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const joy = require('./lottie/1f602.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const rofl = require('./lottie/1f923.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const loudCry = require('./lottie/1f62d.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const cry = require('./lottie/1f622.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const astonished = require('./lottie/1f632.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const thinking = require('./lottie/1f914.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const microbe = require('./lottie/1f9a0.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const sparkles = require('./lottie/2728.json');

const FF = 'Inter, sans-serif';
const FB = '"Bebas Neue", sans-serif';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const pop = (v: number) => {
  const p = clamp(v);
  return Math.max(0.01, 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2));
};
export type Word = {w: string; start: number; end: number; sent: number};
const KEY = new Set([
  '1962', 'laughter', 'school', 'january', '30,', 'three', 'kashasha', 'tanganyika',
  'laughing', 'crying.', 'joke.', '95', '159', 'teacher', 'students', 'lessons',
  'march', '18,', 'closed', 'villages', 'may,', '57', 'doctors', 'poison.',
  'nothing.', 'virus.', 'infection.', 'fourteen', '1,000', '18', 'months,',
  'psychogenic', 'stress', 'germ.', 'disease', 'comments.', 'subscribe',
]);
const Caption: React.FC<{words: Word[]}> = ({words}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sent = words.reduce<number | null>(
    (a, w) => (t >= w.start - 0.08 && t <= w.end + 0.35 ? w.sent : a),
    null
  );
  if (!sent) return null;
  const ws = words.filter((w) => w.sent === sent);
  let cur = ws.findIndex((w) => t >= w.start && t < w.end);
  if (cur < 0) {
    const sp = ws.map((w, i) => (t >= w.end ? i : -1)).filter((i) => i >= 0);
    cur = sp.length ? sp[sp.length - 1] : 0;
  }
  const chunk = Math.floor(cur / 3) * 3;
  const show = ws.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 56, width: 968, bottom: 64, display: 'flex', justifyContent: 'center', zIndex: 50}}>
      <div style={{background: 'rgba(8,8,12,.94)', borderRadius: 999, padding: '16px 32px', fontSize: 47, fontWeight: 650, fontFamily: FF, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 18px 44px rgba(0,0,0,.4)'}}>
        {show.map((w, i) => {
          const gi = chunk + i;
          const isCur = gi === cur;
          const spoken = t >= w.start;
          const key = KEY.has(w.w.toLowerCase());
          return (
            <span key={i} style={isCur ? {background: '#fff', color: '#0B0F19', fontWeight: 850, borderRadius: 11, padding: '3px 11px', margin: '0 5px'} : {color: key && spoken ? '#FFD60A' : spoken ? '#fff' : 'rgba(255,255,255,.45)', fontWeight: key && spoken ? 850 : 650, margin: '0 5px'}}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

type Piece = React.FC<{strokeColor?: string; backgroundColor?: string}>;
type Action = 'laugh' | 'cry' | 'walk' | 'calm' | 'react' | 'tired' | 'dance';
// Rigged Open Peeps character: body pose + independent head (tilt/bob) +
// face that swaps while acting, so the character visibly performs.
const PeepChar: React.FC<{
  x: number; y: number; s: number; pose: Piece; hair: Piece;
  face?: Piece; faceAlt?: Piece; skin?: string; cloth?: string;
  action?: Action; t: number; phase?: number; flip?: boolean; glasses?: boolean; bust?: boolean;
}> = ({x, y, s, pose: Pose, hair: Hair, face, faceAlt, skin = '#C68642', cloth = '#2E7D5B', action = 'laugh', t, phase = 0, flip, glasses, bust}) => {
  const ph = phase * 1.7;
  let bounce = 0, rock = 0, headTilt = 0, headBob = 0, squash = 1;
  if (action === 'laugh') {
    bounce = -Math.abs(Math.sin(t * 5.2 + ph)) * 26;
    rock = Math.sin(t * 5.2 + ph) * 3.2;
    headTilt = Math.sin(t * 5.2 + ph) * 9;
    headBob = Math.sin(t * 10.4 + ph) * 7;
    squash = 1 + Math.sin(t * 10.4 + ph) * 0.022;
  } else if (action === 'cry') {
    bounce = Math.sin(t * 7 + ph) * 7;
    rock = Math.sin(t * 3.4 + ph) * 2.4;
    headTilt = 7 + Math.sin(t * 3.4 + ph) * 5;
    headBob = Math.abs(Math.sin(t * 7 + ph)) * 9;
  } else if (action === 'walk') {
    bounce = -Math.abs(Math.sin(t * 6.4 + ph)) * 20;
    rock = Math.sin(t * 6.4 + ph) * 2.6;
    headTilt = Math.sin(t * 6.4 + ph) * 4;
    headBob = Math.sin(t * 12.8 + ph) * 5;
  } else if (action === 'dance') {
    bounce = -Math.abs(Math.sin(t * 4.6 + ph)) * 34;
    rock = Math.sin(t * 4.6 + ph) * 5;
    headTilt = Math.sin(t * 4.6 + ph) * 11;
    squash = 1 + Math.sin(t * 9.2 + ph) * 0.03;
  } else if (action === 'react') {
    bounce = Math.sin(t * 2.6 + ph) * 8;
    headTilt = Math.sin(t * 2.6 + ph) * 6;
    headBob = Math.sin(t * 5.2 + ph) * 6;
  } else if (action === 'tired') {
    bounce = Math.sin(t * 1.6 + ph) * 5;
    headTilt = 10 + Math.sin(t * 1.6 + ph) * 3;
    headBob = Math.sin(t * 1.6 + ph) * 8;
  } else {
    bounce = Math.sin(t * 1.9 + ph) * 6;
    headTilt = Math.sin(t * 1.9 + ph) * 2.5;
    headBob = Math.sin(t * 1.9 + ph) * 4;
  }
  const swap = faceAlt ? Math.floor(t * 2.4 + phase) % 2 === 0 : true;
  const Face = swap ? face : faceAlt;
  const w = (bust ? 840 : 1400) * s, h = (bust ? 1200 : 3000) * s;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h + (bust ? 230 : 90), width: w, height: h, transform: `translateY(${bounce}px) rotate(${rock}deg) scale(${flip ? -1 : 1}, ${squash})`, transformOrigin: '50% 100%'}}>
      <svg viewBox={bust ? "-20 40 840 1200" : "-300 40 1400 3000"} width={w} height={h}>
        <ellipse cx="425" cy={bust ? 1168 : 2960} rx={bust ? 265 : 430} ry={bust ? 30 : 52} fill="rgba(0,0,0,.30)" />
        <Pose strokeColor="#1A120B" backgroundColor={cloth} />
        <g transform={`translate(0 ${headBob}) rotate(${headTilt} 425 450)`}>
          <g transform="translate(225 0)">
            <Hair strokeColor="#1A120B" backgroundColor={skin} />
            {Face && (
              <g transform="translate(159 186)">
                <Face strokeColor="#1A120B" backgroundColor={skin} />
              </g>
            )}
            {glasses && (
              <g transform="translate(47 241)">
                <GlassRoundThick strokeColor="#1A120B" />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};

const LottieFace: React.FC<{data: unknown; x: number; y: number; size: number; t: number; phase?: number}> = ({data, x, y, size, t, phase = 0}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + Math.sin(t * 3 + phase) * 12, width: size, height: size, transform: `rotate(${Math.sin(t * 2.4 + phase) * 6}deg)`, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.35))'}}>
    <Lottie animationData={data as never} loop style={{width: size, height: size}} />
  </div>
);

const House: React.FC<{x: number; y: number; s: number; c: string; roof?: string}> = ({x, y, s, c, roof = '#7A3B2E'}) => (
  <svg width={360 * s} height={330 * s} viewBox="-180 -190 360 330" style={{position: 'absolute', left: x - 180 * s, top: y - 140 * s}}>
    <rect x="-120" y="-40" width="240" height="180" rx="10" fill={c} />
    <path d="M-148 -40 L0 -158 L148 -40Z" fill={roof} />
    <rect x="-34" y="42" width="68" height="98" fill="#4A2C1A" />
    <rect x="-96" y="6" width="46" height="46" fill="#FFE9A8" />
    <rect x="52" y="6" width="46" height="46" fill="#FFE9A8" />
  </svg>
);

const PALETTES: [string, string, string][] = [
  ['#0B3D2E', '#16A34A', '#7CFFB2'], ['#123B5C', '#0EA5E9', '#BAE6FD'],
  ['#3B1145', '#9333EA', '#E9D5FF'], ['#4A1408', '#EA580C', '#FED7AA'],
  ['#0F2A44', '#2563EB', '#BFDBFE'], ['#3A2A05', '#D97706', '#FDE68A'],
  ['#450A0A', '#DC2626', '#FECACA'], ['#052E2B', '#14B8A6', '#99F6E4'],
  ['#2E1065', '#7C3AED', '#DDD6FE'], ['#082F2E', '#059669', '#A7F3D0'],
  ['#3B0764', '#A855F7', '#F3E8FF'], ['#431407', '#F97316', '#FFEDD5'],
  ['#111827', '#475569', '#E2E8F0'], ['#500724', '#DB2777', '#FBCFE8'],
  ['#052E16', '#22C55E', '#BBF7D0'],
];
const CHIP: Record<string, string> = {
  hook: '1962', three: 'KASHASHA', cantstop: 'NO JOKE', counter95: '95 OF 159',
  teacher: 'TEACHERS FINE', class: 'LESSONS STOPPED', closed: 'MARCH 18',
  village: 'IT SPREAD', reopen: 'MAY · 57 MORE', doctor: 'NO POISON',
  novirus: 'NO VIRUS', schools14: '14 SCHOOLS', months18: '18 MONTHS',
  mind: 'STRESS, NOT GERMS', cta: 'YOUR TURN?',
};

export const BizarreEN: React.FC<{words: Word[]; starts: number[]; scenes: string[]}> = ({words, starts, scenes}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let idx = 0;
  starts.forEach((s, i) => { if (t >= s - 0.05) idx = i; });
  const lt = t - starts[idx];
  const scene = scenes[idx];
  const pal = PALETTES[idx % PALETTES.length];
  const enter = ease(lt / 0.45);
  const count = (target: number) => Math.round(target * ease(lt / 1.7));
  const walkIn = (from: number, to: number, delay = 0) =>
    from + (to - from) * ease((lt - delay) / 1.6);

  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 34%, ${pal[1]} 0%, ${pal[0]} 64%, #05070D 100%)`, fontFamily: FF, overflow: 'hidden'}}>
      {/* code background: sun disc, drifting dots, ground */}
      <div style={{position: 'absolute', left: 540 - 330 + Math.sin(t * 0.5) * 24, top: 300, width: 660, height: 660, borderRadius: '50%', background: pal[2], opacity: 0.20}} />
      {Array.from({length: 22}).map((_, i) => {
        const x = ((i * 173) % 980) + 50;
        const y = ((i * 291) % 1500) + 90 + Math.sin(t * 1.3 + i) * 14;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 7, height: 7, borderRadius: '50%', background: '#fff', opacity: 0.25 + 0.5 * Math.abs(Math.sin(t * 1.7 + i))}} />;
      })}
      <div style={{position: 'absolute', left: -160, right: -160, bottom: -330, height: 620, borderRadius: '50%', background: 'rgba(0,0,0,.34)'}} />

      <div style={{position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`}}>
        {scene === 'hook' && <>
          <PeepChar x={470} y={1330} s={0.405} pose={RoboDanceWB} hair={BantuKnots} face={SmileLol} faceAlt={EyesClosed} cloth="#16A34A" action="laugh" t={t} />
          <LottieFace data={joy} x={830} y={430} size={330} t={t} />
        </>}
        {scene === 'three' && <>
          <PeepChar x={walkIn(90, 265)} y={1300} s={0.317} pose={WalkingWB} hair={Buns} face={SmileLol} faceAlt={EyesClosed} cloth="#0EA5E9" action="walk" t={t} phase={1} />
          <PeepChar x={540} y={1350} s={0.37} pose={WalkingBW} hair={LongCurly} face={SmileLol} faceAlt={Concerned} skin="#8D5524" cloth="#F59E0B" action="laugh" t={t} />
          <PeepChar x={walkIn(990, 815, 0.25)} y={1300} s={0.317} pose={WalkingWB} hair={CornRows} face={Concerned} faceAlt={Tired} skin="#6B3F1D" cloth="#EC4899" action="cry" t={t} phase={2} flip />
        </>}
        {scene === 'cantstop' && <>
          <PeepChar x={450} y={1340} s={0.9} pose={Whatever} hair={Twists} face={SmileLol} faceAlt={Concerned} cloth="#9333EA" bust action="laugh" t={t} />
          <LottieFace data={loudCry} x={845} y={470} size={310} t={t} phase={1} />
        </>}
        {scene === 'counter95' && <>
          <PeepChar x={300} y={1310} s={0.334} pose={EasingWB} hair={Afro} face={SmileLol} faceAlt={EyesClosed} cloth="#EA580C" action="laugh" t={t} />
          <PeepChar x={780} y={1310} s={0.334} pose={PolkaDots} hair={MediumBangs} face={Concerned} faceAlt={SmileLol} skin="#8D5524" cloth="#0F766E" action="cry" t={t} phase={2} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 245, textAlign: 'center', fontFamily: FB, fontSize: 235, color: '#fff', letterSpacing: 2, textShadow: '0 10px 0 rgba(0,0,0,.35),0 26px 54px rgba(0,0,0,.55)', transform: `scale(${pop(lt / 0.5)})`}}>
            {count(95)}<span style={{fontSize: 120, color: pal[2]}}> / 159</span>
          </div>
        </>}
        {scene === 'teacher' && <>
          <PeepChar x={300} y={1310} s={0.334} pose={RoboDanceWB} hair={Buns} face={SmileLol} faceAlt={EyesClosed} cloth="#2563EB" action="laugh" t={t} />
          <PeepChar x={790} y={1330} s={0.37} pose={CrossedArmsWB} hair={GrayBun} face={Calm} skin="#E8B48C" cloth="#334155" action="calm" t={t} glasses />
          <LottieFace data={astonished} x={545} y={400} size={240} t={t} />
        </>}
        {scene === 'class' && <>
          <div style={{position: 'absolute', left: 130, top: 300, width: 820, height: 430, borderRadius: 28, background: '#14532D', border: '14px solid #7A5230', boxShadow: '0 30px 70px rgba(0,0,0,.45)'}}>
            <div style={{fontFamily: FB, fontSize: 92, color: 'rgba(255,255,255,.85)', textAlign: 'center', marginTop: 55, letterSpacing: 4, transform: `rotate(${Math.sin(t * 2) * 1.6}deg)`}}>HA HA HA!</div>
          </div>
          <PeepChar x={265} y={1360} s={0.68} pose={Dress} hair={BantuKnots} face={SmileLol} faceAlt={EyesClosed} cloth="#D97706" bust action="laugh" t={t} />
          <PeepChar x={545} y={1400} s={0.74} pose={Explaining} hair={LongCurly} face={Concerned} faceAlt={SmileLol} skin="#8D5524" cloth="#7C3AED" bust action="cry" t={t} phase={1} />
          <PeepChar x={820} y={1360} s={0.68} pose={Whatever} hair={CornRows} face={SmileBig} faceAlt={Tired} skin="#6B3F1D" cloth="#0891B2" bust action="laugh" t={t} phase={2} />
        </>}
        {scene === 'closed' && <>
          <House x={540} y={760} s={2.5} c="#FDE68A" />
          <PeepChar x={walkIn(300, 790, 0.4)} y={1400} s={0.308} pose={WalkingWB} hair={Twists} face={Tired} faceAlt={Concerned} cloth="#DC2626" action="walk" t={t} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', transform: `rotate(-8deg) scale(${pop((lt - 0.9) / 0.4)})`}}>
            <span style={{display: 'inline-block', border: '16px solid #EF4444', borderRadius: 22, padding: '2px 54px 0', fontFamily: FB, fontSize: 150, letterSpacing: 8, color: '#EF4444', background: 'rgba(0,0,0,.25)'}}>CLOSED</span>
          </div>
        </>}
        {scene === 'village' && <>
          <House x={255} y={830} s={1.5} c="#FDE68A" />
          <House x={560} y={720} s={1.75} c="#FBCFE8" roof="#5B3A8E" />
          <House x={850} y={840} s={1.45} c="#BFDBFE" roof="#14532D" />
          <PeepChar x={walkIn(120, 330)} y={1400} s={0.29} pose={WalkingBW} hair={Afro} face={SmileLol} faceAlt={EyesClosed} cloth="#14B8A6" action="walk" t={t} />
          <PeepChar x={720} y={1420} s={0.308} pose={EasingWB} hair={Buns} face={Concerned} faceAlt={SmileLol} skin="#8D5524" cloth="#F97316" action="laugh" t={t} phase={2} />
        </>}
        {scene === 'reopen' && <>
          <House x={540} y={700} s={2.2} c="#E0E7FF" roof="#3730A3" />
          <PeepChar x={300} y={1380} s={0.308} pose={WalkingWB} hair={LongCurly} face={SmileLol} faceAlt={EyesClosed} cloth="#7C3AED" action="walk" t={t} />
          <PeepChar x={780} y={1380} s={0.308} pose={WalkingBW} hair={BantuKnots} face={Concerned} faceAlt={Tired} skin="#6B3F1D" cloth="#DB2777" action="cry" t={t} phase={1} flip />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: FB, fontSize: 170, color: '#fff', textShadow: '0 8px 0 rgba(0,0,0,.35),0 22px 50px rgba(0,0,0,.55)', transform: `scale(${pop((lt - 0.6) / 0.5)})`}}>
            +{count(57)}
          </div>
        </>}
        {scene === 'doctor' && <>
          <PeepChar x={430} y={1340} s={0.387} pose={DocStethoscope} hair={ShortCurly} face={Solemn} faceAlt={Calm} skin="#8D5524" cloth="#F8FAFC" action="react" t={t} glasses />
          <PeepChar x={820} y={1300} s={0.299} pose={RestingWB} hair={Buns} face={Tired} faceAlt={Concerned} cloth="#059669" action="tired" t={t} phase={1} />
          <LottieFace data={thinking} x={880} y={350} size={235} t={t} />
        </>}
        {scene === 'novirus' && <>
          <PeepChar x={350} y={1320} s={0.352} pose={PointingFingerWB} hair={CornRows} face={SmileLol} faceAlt={EyesClosed} cloth="#A855F7" action="laugh" t={t} />
          <LottieFace data={microbe} x={770} y={640} size={430} t={t} />
          <svg width="470" height="470" viewBox="0 0 470 470" style={{position: 'absolute', left: 770 - 235, top: 640 - 235, transform: `scale(${pop((lt - 0.8) / 0.4)})`}}>
            <circle cx="235" cy="235" r="205" fill="none" stroke="#EF4444" strokeWidth="30" />
            <path d="M90 380 L380 90" stroke="#EF4444" strokeWidth="34" strokeLinecap="round" />
          </svg>
        </>}
        {scene === 'schools14' && <>
          <House x={245} y={800} s={1.55} c="#FDE68A" />
          <House x={545} y={690} s={1.8} c="#FBCFE8" roof="#7A3B2E" />
          <House x={845} y={810} s={1.5} c="#BFDBFE" roof="#14532D" />
          <PeepChar x={300} y={1410} s={0.282} pose={WalkingWB} hair={Twists} face={SmileLol} faceAlt={EyesClosed} cloth="#F97316" action="walk" t={t} />
          <PeepChar x={770} y={1410} s={0.282} pose={WalkingBW} hair={Afro} face={Concerned} faceAlt={SmileLol} skin="#6B3F1D" cloth="#0EA5E9" action="walk" t={t} phase={2} flip />
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FB, fontSize: 190, color: '#fff', textShadow: '0 8px 0 rgba(0,0,0,.35),0 22px 50px rgba(0,0,0,.55)', transform: `scale(${pop(lt / 0.5)})`}}>
            {count(14)} <span style={{fontSize: 110, color: pal[2]}}>SCHOOLS</span>
          </div>
        </>}
        {scene === 'months18' && <>
          <div style={{position: 'absolute', left: 540 - 250, top: 380, width: 500, height: 520, borderRadius: 34, background: '#FFF7E6', boxShadow: '0 34px 80px rgba(0,0,0,.5)', transform: `rotate(${Math.sin(t * 1.5) * 2.2}deg)`, overflow: 'hidden'}}>
            <div style={{height: 118, background: '#DC2626', fontFamily: FB, fontSize: 76, color: '#fff', textAlign: 'center', paddingTop: 14, letterSpacing: 3}}>MONTHS</div>
            <div style={{fontFamily: FB, fontSize: 300, color: '#1F2937', textAlign: 'center', lineHeight: 1.15}}>{count(18)}</div>
          </div>
          <PeepChar x={815} y={1450} s={0.317} pose={RestingWB} hair={MediumBangs} face={Tired} faceAlt={Calm} cloth="#475569" action="tired" t={t} />
        </>}
        {scene === 'mind' && <>
          <PeepChar x={380} y={1330} s={0.84} pose={Explaining} hair={LongCurly} face={Awe} faceAlt={Concerned} skin="#8D5524" cloth="#DB2777" bust action="react" t={t} />
          <LottieFace data={thinking} x={800} y={520} size={360} t={t} />
          <LottieFace data={sparkles} x={800} y={520} size={520} t={t} phase={2} />
        </>}
        {scene === 'cta' && <>
          <PeepChar x={430} y={1340} s={0.9} pose={PointingUp} hair={BantuKnots} face={SmileBig} faceAlt={SmileLol} cloth="#22C55E" bust action="dance" t={t} />
          <LottieFace data={rofl} x={835} y={460} size={330} t={t} />
          <LottieFace data={cry} x={180} y={430} size={210} t={t} phase={1} />
        </>}
      </div>

      {/* one keyword chip per scene */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center', zIndex: 40, transform: `scale(${pop(lt / 0.45)})`}}>
        <span style={{display: 'inline-block', background: pal[2], color: '#111827', fontFamily: FB, fontSize: 66, letterSpacing: 3, padding: '8px 42px 2px', borderRadius: 999, boxShadow: '0 16px 38px rgba(0,0,0,.4)'}}>
          {CHIP[scene]}
        </span>
      </div>
      <Caption words={words} />
    </AbsoluteFill>
  );
};
