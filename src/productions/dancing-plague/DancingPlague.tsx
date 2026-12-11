import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame} from 'remotion';
import {Figure, Ground, Houses, INK, INK_FAINT, INK_SOFT, PaperBG, RED, RyeStalk, ShrineScene, Skyline, Stage, Stroke, hash} from './ink';
import {BEBAS, Captions, Chip, INTER, SlamText, Stamp, TOTAL_FRAMES, camAt, layerStyle, lerp, seg, useT} from './stage';

// THE DANCING PLAGUE OF 1518 — original ink-explainer Reel for Facebook.
// Silent composition: VO + SFX are mixed onto the rendered frames after
// (house pipeline). All scene sync below is in GLOBAL seconds; each scene
// adds its own start offset (g0) to its local clock.

export {TOTAL_FRAMES as DANCING_PLAGUE_FRAMES};

const Fade: React.FC<{dur: number; fin?: boolean; fout?: boolean; children: React.ReactNode}> = ({dur, fin = true, fout = true, children}) => {
  const {frame} = useT();
  const oIn = fin ? Math.min(1, frame / 8) : 1;
  const oOut = fout ? Math.min(1, (dur - frame) / 8) : 1;
  return <div style={{position: 'absolute', inset: 0, opacity: Math.max(0, Math.min(oIn, oOut))}}>{children}</div>;
};

const Full: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

// ── S1 · Hook + Frau Troffea (global 0 – 19.68) ───────────────────────────
const S1: React.FC = () => {
  const {t} = useT();
  const gt = t;
  const cam = camAt(
    [
      {t: 0, s: 1.03, x: 0, y: 0},
      {t: 6, s: 1.27, x: -34, y: 12},
      {t: 12, s: 1.19, x: -18, y: 6},
      {t: 19.68, s: 1.15, x: -12, y: 0},
    ],
    t
  );
  const fall = seg(gt, 15.9, 16.9) - seg(gt, 17.7, 18.7);
  const dancing = gt > 0.9;
  const husbandX = lerp(950, 665, seg(gt, 6.9, 9.4));
  const dusk = 0.17 * seg(gt, 13.5, 16.5) * (1 - seg(gt, 17.0, 18.4));
  const dawn = 0.11 * seg(gt, 17.4, 18.8);
  return (
    <>
      <div style={layerStyle(cam, 0.35)}>
        <Full>
          <Skyline opacity={0.45} />
        </Full>
      </div>
      <div style={layerStyle(cam, 0.65)}>
        <Full>
          <Houses y={1300} />
          <Ground y={1300} />
        </Full>
      </div>
      <div style={layerStyle(cam, 1)}>
        <Full>
          {/* onlookers gather */}
          {[
            {x: 175, at: 10.4, h: 305},
            {x: 855, at: 11.4, h: 320},
            {x: 965, at: 12.4, h: 290},
          ].map((o, i) => (
            <g key={i} opacity={seg(gt, o.at, o.at + 0.7)}>
              <Figure x={o.x} y={1305} h={o.h} pose="idle" seed={200 + i * 7} phase={i * 2.1} face={i === 1 ? 'worried' : null} />
            </g>
          ))}
          {/* the husband, begging her to stop */}
          <g opacity={seg(gt, 6.9, 7.7)}>
            <Figure x={husbandX} y={1305} h={345} pose={gt < 9.4 ? 'walk' : 'idle'} seed={210} face="worried" phase={1} />
          </g>
          {/* Frau Troffea */}
          <Figure
            x={430}
            y={1305}
            h={385}
            pose={dancing ? 'dance' : 'idle'}
            dress
            face="o"
            seed={220}
            fall={fall}
            speed={1.02}
          />
        </Full>
      </div>
      {dusk > 0 && <div style={{position: 'absolute', inset: 0, backgroundColor: '#2a3458', opacity: dusk}} />}
      {dawn > 0 && <div style={{position: 'absolute', inset: 0, backgroundColor: '#c97b2d', opacity: dawn}} />}
      <Chip at={0.35} top={185} hold={5.0}>
        A TRUE STORY · STRASBOURG
      </Chip>
      <SlamText at={2.95} top={330} size={118} hold={2.55}>
        SHE COULD NOT
        <br />
        <span style={{color: RED}}>STOP.</span>
      </SlamText>
      <SlamText at={5.85} top={255} size={66} hold={3.3}>
        THE DANCING PLAGUE
      </SlamText>
    </>
  );
};

// ── S2 · The spread + counter (global 19.68 – 28.76) ─────────────────────
const CrowdFigure: React.FC<{x: number; y: number; h: number; at: number; seed: number; opacity?: number}> = ({x, y, h, at, seed, opacity = 1}) => {
  const {frame, fps, t} = useT();
  const gt = 19.4 + t;
  const s = spring({frame: frame - Math.round((at - 19.4) * fps), fps, config: {damping: 14, stiffness: 200, mass: 0.8}});
  if (s <= 0 || gt < at) return null;
  return (
    <Figure
      x={x}
      y={y}
      h={h * interpolate(s, [0, 1], [0.55, 1])}
      pose={seed % 2 ? 'dance' : 'dance2'}
      seed={seed}
      phase={hash(seed) * 9}
      speed={0.9 + hash(seed * 3) * 0.35}
      opacity={opacity * Math.min(1, s * 1.5)}
    />
  );
};

const S2: React.FC = () => {
  const {t} = useT();
  const gt = 19.4 + t;
  const cam = camAt(
    [
      {t: 0, s: 1.15, x: -12, y: 0},
      {t: 3.2, s: 1.03, x: 0, y: 0},
      {t: 9.36, s: 0.96, x: 0, y: 0},
    ],
    t
  );
  // counter: 1 → 36 (one week), hold, 36 → 400 (by August, accelerating)
  let count = 1;
  if (gt < 19.9) count = 1;
  else if (gt < 22.5) count = lerp(1, 36, 1 - Math.pow(1 - seg(gt, 19.9, 22.5), 3));
  else if (gt < 22.9) count = 36;
  else if (gt < 26.6) count = lerp(36, 400, Math.pow(seg(gt, 22.9, 26.6), 1.7));
  else count = 400;
  const moonP = seg(gt, 26.9, 27.8);
  const backRow = [70, 185, 300, 415, 640, 755, 870, 975];
  const midRow = [110, 235, 360, 480, 610, 725, 845, 950];
  const frontRow = [120, 290, 700, 850, 965];
  return (
    <>
      <div style={layerStyle(cam, 0.35)}>
        <Full>
          <Skyline opacity={0.45} />
        </Full>
      </div>
      <div style={layerStyle(cam, 0.65)}>
        <Full>
          <Houses y={1300} />
          <Ground y={1300} />
        </Full>
      </div>
      <div style={layerStyle(cam, 1)}>
        <Full>
          {backRow.map((x, i) => (
            <CrowdFigure key={`b${i}`} x={x} y={1175} h={200} at={20.0 + i * 0.22} seed={300 + i} opacity={0.6} />
          ))}
          {midRow.map((x, i) => (
            <CrowdFigure key={`m${i}`} x={x} y={1255} h={272} at={23.1 + i * 0.24} seed={330 + i} opacity={0.85} />
          ))}
          {frontRow.map((x, i) => (
            <CrowdFigure key={`f${i}`} x={x} y={1365} h={350} at={24.6 + i * 0.3} seed={360 + i} />
          ))}
          <Figure x={520} y={1385} h={395} pose="dance" dress face="o" seed={220} speed={1.05} />
          {/* sun → moon */}
          <g opacity={1 - moonP}>
            <circle cx={905} cy={300} r={44} fill="none" stroke={INK} strokeWidth={5} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1={905 + Math.cos((a * Math.PI) / 180) * 58} y1={300 + Math.sin((a * Math.PI) / 180) * 58} x2={905 + Math.cos((a * Math.PI) / 180) * 76} y2={300 + Math.sin((a * Math.PI) / 180) * 76} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            ))}
          </g>
          <g opacity={moonP}>
            <path d="M 938 258 A 52 52 0 1 0 938 342 A 40 40 0 1 1 938 258 Z" fill="none" stroke={INK} strokeWidth={5} />
          </g>
        </Full>
      </div>
      {moonP > 0 && <div style={{position: 'absolute', inset: 0, backgroundColor: '#2a3458', opacity: moonP * 0.07}} />}
      {/* the counter */}
      <div style={{position: 'absolute', top: 235, width: '100%', textAlign: 'center', zIndex: 30}}>
        <div style={{fontFamily: BEBAS, fontSize: 190, lineHeight: 0.95, color: INK, textShadow: `3px 3px 0 ${'#f5edd8'}, -2px -2px 0 ${'#f5edd8'}`}}>
          {Math.round(count)}
        </div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 7, color: RED}}>
          DANCERS
        </div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 27, letterSpacing: 3, color: INK, opacity: 0.75, marginTop: 6}}>
          {gt < 22.9 ? 'WITHIN ONE WEEK' : 'BY AUGUST 1518'}
        </div>
      </div>
    </>
  );
};

// ── S3 · The deaths (global 29.06 – 38.30) ───────────────────────────────
const S3: React.FC = () => {
  const {t} = useT();
  const gt = 28.8 + t;
  const cam = camAt(
    [
      {t: 0, s: 1.0, x: 0, y: 0},
      {t: 9.5, s: 1.17, x: -42, y: 12},
    ],
    t
  );
  const heroFall = seg(gt, 31.3, 32.4);
  const slumpFall = 0.55 * seg(gt, 34.6, 36.0);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#28222e', opacity: 0.05}} />
      <div style={layerStyle(cam, 0.35)}>
        <Full>
          <Skyline opacity={0.4} />
        </Full>
      </div>
      <div style={layerStyle(cam, 0.65)}>
        <Full>
          <Houses y={1300} />
          <Ground y={1300} />
        </Full>
      </div>
      <div style={layerStyle(cam, 1)}>
        <Full>
          <Figure x={215} y={1290} h={320} pose="dance2" seed={401} speed={0.8} opacity={0.85} />
          <Figure x={330} y={1320} h={345} pose="dance" seed={402} speed={0.78} opacity={0.9} />
          <Figure x={815} y={1305} h={350} pose="dance" seed={403} speed={0.82} fall={slumpFall} />
          <Figure x={935} y={1280} h={315} pose="dance2" seed={404} speed={0.75} opacity={0.85} />
          {/* the hero dancer's heart gives out */}
          <Figure x={520} y={1330} h={375} pose="dance" seed={405} speed={0.85} fall={heroFall} face="worried" />
        </Full>
      </div>
      <Chip at={32.5 - 28.8} top={235} size={30} hold={3.6}>
        ONE WRITER CLAIMED —
      </Chip>
      <SlamText at={32.75 - 28.8} top={330} size={158} color={RED} hold={3.3}>
        15 A DAY
      </SlamText>
      <Stamp at={36.35 - 28.8} text="TRUE NUMBER: UNKNOWN" top={580} size={52} rotate={-4} color={INK} />
    </>
  );
};

// ── S4 · The cure: MORE dancing (global 38.60 – 50.80) ───────────────────
const S4: React.FC = () => {
  const {frame, t} = useT();
  const gt = 38.33 + t;
  const cam = camAt(
    [
      {t: 0, s: 1.05, x: 0, y: 0},
      {t: 12.47, s: 1.09, x: 24, y: 0},
    ],
    t
  );
  const build = seg(gt, 44.3, 47.6);
  const pop = (at: number) =>
    spring({frame: frame - Math.round((at - 38.33) * 30), fps: 30, config: {damping: 14, stiffness: 200, mass: 0.8}});
  const m1 = pop(47.7);
  const m2 = pop(48.2);
  const d1 = pop(48.0);
  const d2 = pop(48.5);
  const sm = pop(48.8);
  return (
    <>
      <div style={layerStyle(cam, 0.35)}>
        <Full>
          <Skyline opacity={0.45} />
        </Full>
      </div>
      <div style={layerStyle(cam, 0.65)}>
        <Full>
          <Houses y={1300} />
          <Ground y={1300} />
        </Full>
      </div>
      <div style={layerStyle(cam, 1)}>
        <Full>
          <Stage build={build} y={1300} />
          {/* the doctors, scroll in hand */}
          <g opacity={seg(gt, 38.7, 39.4)}>
            <Figure x={105} y={1305} h={350} pose="point" seed={501} face="calm" />
            <Figure x={200} y={1305} h={335} pose="idle" seed={502} />
            <g transform="translate(218 1218) rotate(-6) scale(0.88)">
              <rect x={-52} y={-72} width={104} height={144} fill="#fbf6e9" stroke={INK} strokeWidth={4} rx={6} />
              {[-38, -12, 14, 40].map((ly, i) => (
                <line key={i} x1={-34} y1={ly} x2={34 - (i % 2) * 14} y2={ly} stroke={INK_SOFT} strokeWidth={5} strokeLinecap="round" />
              ))}
            </g>
          </g>
          {/* dancers the council is "treating" */}
          <Figure x={545} y={1305} h={365} pose="dance" seed={503} dress face="o" />
          {/* on the stage: musicians + dancers */}
          {m1 > 0 && <Figure x={300} y={1182} h={285 * interpolate(m1, [0, 1], [0.5, 1])} pose="musician" seed={505} opacity={Math.min(1, m1 * 1.6)} />}
          {m2 > 0 && <Figure x={740} y={1182} h={285 * interpolate(m2, [0, 1], [0.5, 1])} pose="musician" seed={506} phase={2.4} opacity={Math.min(1, m2 * 1.6)} />}
          {d1 > 0 && <Figure x={520} y={1182} h={300 * interpolate(d1, [0, 1], [0.5, 1])} pose="dance" seed={507} opacity={Math.min(1, d1 * 1.6)} />}
          {d2 > 0 && <Figure x={905} y={1182} h={300 * interpolate(d2, [0, 1], [0.5, 1])} pose="dance2" seed={508} opacity={Math.min(1, d2 * 1.6)} />}
          {/* strong men holding the dancers up */}
          {sm > 0 && (
            <g opacity={Math.min(1, sm * 1.6)}>
              <Figure x={408} y={1305} h={355} pose="hold" seed={509} />
              <Figure x={688} y={1305} h={355} pose="hold" seed={510} flip />
            </g>
          )}
        </Full>
      </div>
      <SlamText at={41.35 - 38.33} top={290} size={128} hold={2.3}>
        MORE DANCING<span style={{color: RED}}>?</span>
      </SlamText>
    </>
  );
};

// ── S5 · It backfired (global 51.10 – 57.22) ─────────────────────────────
const S5: React.FC = () => {
  const {t} = useT();
  const gt = 50.9 + t;
  const cam = camAt(
    [
      {t: 0, s: 1.02, x: 0, y: 0},
      {t: 6.32, s: 1.1, x: -16, y: 6},
    ],
    t
  );
  const watchers = [90, 245, 400, 690, 845, 985];
  return (
    <>
      <div style={layerStyle(cam, 0.35)}>
        <Full>
          <Skyline opacity={0.45} />
        </Full>
      </div>
      <div style={layerStyle(cam, 0.65)}>
        <Full>
          <Houses y={1300} />
          <Ground y={1300} />
        </Full>
      </div>
      <div style={layerStyle(cam, 1)}>
        <Full>
          <Stage build={1} y={1300} />
          <Figure x={300} y={1182} h={285} pose="musician" seed={505} />
          <Figure x={740} y={1182} h={285} pose="musician" seed={506} phase={2.4} />
          <Figure x={520} y={1182} h={300} pose="dance" seed={507} />
          <Figure x={905} y={1182} h={300} pose="dance2" seed={508} />
          <Figure x={545} y={1305} h={365} pose="dance" seed={503} dress face="o" />
          {/* the watching crowd — one by one, they begin to dance */}
          {watchers.map((x, i) => {
            const joinsAt = 54.7 + i * 0.36;
            const joined = gt >= joinsAt;
            return (
              <Figure
                key={i}
                x={x}
                y={1545}
                h={330}
                pose={joined ? (i % 2 ? 'dance' : 'dance2') : 'idle'}
                seed={520 + i}
                phase={i * 1.3}
                opacity={0.92}
              />
            );
          })}
        </Full>
      </div>
      <Stamp at={51.35 - 50.9} text="BACKFIRED" top={300} size={112} />
    </>
  );
};

// ── S6 · The shrine of St Vitus (global 57.52 – 68.12) ───────────────────
const ShoesBadge: React.FC<{at: number; hide: number}> = ({at, hide}) => {
  const {frame, fps, t} = useT();
  const gt = 57.23 + t;
  const s = spring({frame: frame - Math.round((at - 57.23) * fps), fps, config: {damping: 13, stiffness: 190, mass: 0.9}});
  if (s <= 0 || gt > hide) return null;
  const fade = gt > hide - 0.5 ? Math.max(0, (hide - gt) / 0.5) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 660,
        top: 1150,
        width: 330,
        height: 330,
        zIndex: 28,
        opacity: Math.min(1, s * 1.6) * fade,
        transform: `scale(${interpolate(s, [0, 1], [0.4, 1])}) rotate(-5deg)`,
      }}
    >
      <svg width={330} height={330} viewBox="0 0 330 330">
        <circle cx={165} cy={165} r={152} fill="#fbf6e9" stroke={INK} strokeWidth={5} />
        {/* a pair of red shoes */}
        <g transform="translate(88 128)">
          <path d="M 6 78 L 6 30 Q 6 8 30 8 L 62 8 Q 96 8 118 44 L 138 74 Q 142 84 132 84 L 16 84 Q 6 84 6 78 Z" fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 44 22 L 44 52 M 29 37 L 59 37" stroke={RED} strokeWidth={5} strokeLinecap="round" />
        </g>
        <g transform="translate(150 178) scale(0.92)">
          <path d="M 6 78 L 6 30 Q 6 8 30 8 L 62 8 Q 96 8 118 44 L 138 74 Q 142 84 132 84 L 16 84 Q 6 84 6 78 Z" fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 44 22 L 44 52 M 29 37 L 59 37" stroke={RED} strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* holy-water droplets */}
        {[
          [92, 66],
          [150, 48],
          [212, 70],
        ].map(([dx, dy], i) => (
          <path key={i} d={`M ${dx} ${dy} q 9 14 0 22 q -9 -8 0 -22`} fill="none" stroke={INK} strokeWidth={4} transform={`translate(0 ${Math.sin(gt * 2.2 + i) * 3})`} />
        ))}
      </svg>
      <div style={{textAlign: 'center', fontFamily: INTER, fontWeight: 700, fontSize: 25, letterSpacing: 3, color: INK, marginTop: -16}}>
        RED SHOES · HOLY WATER
      </div>
    </div>
  );
};

const S6: React.FC = () => {
  const {frame, t} = useT();
  const gt = 57.23 + t;
  const cam = camAt(
    [
      {t: 0, s: 1.03, x: 0, y: 0},
      {t: 10.89, s: 1.1, x: -34, y: 8},
    ],
    t
  );
  const walkP = seg(gt, 58.2, 64.5);
  const walkerX = lerp(120, 445, walkP);
  const walkerY = lerp(1375, 1255, walkP);
  const settle = 0.4 * seg(gt, 66.2, 68.05);
  const prayIn = seg(gt, 66.1, 66.9);
  const tlP = seg(gt, 57.6, 68.0);
  return (
    <>
      <div style={layerStyle(cam, 0.7)}>
        <Full>
          <ShrineScene />
        </Full>
      </div>
      <div style={layerStyle(cam, 1)}>
        <Full>
          {/* a dancer still thrashing in the wagon bed */}
          <Figure x={215} y={1412} h={168} pose="dance" seed={601} speed={0.9} />
          {/* pilgrims walking the path to the shrine */}
          <Figure x={walkerX} y={walkerY} h={295} pose="walk" seed={602} />
          <Figure x={walkerX - 130} y={walkerY + 26} h={270} pose="walk" seed={603} phase={2.2} />
          {/* exhausted dancers, settling at last */}
          <g opacity={1 - prayIn}>
            <Figure x={585} y={1095} h={265} pose="dance" seed={604} speed={0.8} fall={settle} />
          </g>
          <g opacity={prayIn}>
            <Figure x={585} y={1095} h={265} pose="pray" seed={604} redShoes />
          </g>
          <Figure x={718} y={1118} h={248} pose="dance2" seed={605} speed={0.75} fall={settle} />
          {/* at the chapel door */}
          <g opacity={seg(gt, 61.5, 62.5)}>
            <Figure x={700} y={952} h={225} pose="pray" seed={606} redShoes />
          </g>
        </Full>
      </div>
      <ShoesBadge at={62.6} hide={66.3} />
      {/* timeline: JUL → SEP */}
      <div style={{position: 'absolute', top: 1705, left: 0, width: '100%', zIndex: 26}}>
        <svg width={1080} height={110}>
          <line x1={90} y1={30} x2={990} y2={30} stroke={INK_FAINT} strokeWidth={5} strokeLinecap="round" />
          <line x1={90} y1={30} x2={90 + 900 * tlP} y2={30} stroke={RED} strokeWidth={5} strokeLinecap="round" />
          <circle cx={90 + 900 * tlP} cy={30} r={11} fill={RED} />
          {[
            {x: 90, label: 'JUL 14', at: 0},
            {x: 520, label: 'AUG', at: 0.45},
            {x: 950, label: 'EARLY SEP', at: 0.96},
          ].map((tk, i) => (
            <g key={i} opacity={tlP >= tk.at ? 1 : 0.25}>
              <line x1={tk.x} y1={16} x2={tk.x} y2={44} stroke={INK} strokeWidth={4} />
              <text x={tk.x} y={82} textAnchor="middle" fontFamily={INTER} fontWeight={700} fontSize={27} letterSpacing={2} fill={INK}>
                {tk.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </>
  );
};

// ── S7 · The theories + closing question (global 68.42 – 87.60) ─────────
const TheoryCard: React.FC<{
  at: number;
  side: 1 | -1;
  no: string;
  title: string;
  body: string;
  foot: string;
  children: React.ReactNode;
}> = ({at, side, no, title, body, foot, children}) => {
  const {frame, fps, t} = useT();
  const gt = 68.13 + t;
  const s = spring({frame: frame - Math.round((at - 68.13) * fps), fps, config: {damping: 15, stiffness: 120, mass: 1}});
  if (s <= 0) return null;
  const lift = seg(gt, 81.56, 82.4);
  return (
    <div
      style={{
        position: 'absolute',
        top: 500 - lift * 185,
        left: side < 0 ? 45 : 565,
        width: 470,
        height: 660,
        zIndex: 24,
        opacity: Math.min(1, s * 1.8) * (1 - lift * 0.35),
        transform: `translateX(${interpolate(s, [0, 1], [side * -560, 0])}px) rotate(${interpolate(s, [0, 1], [side * 7, side * -1.6])}deg) scale(${1 - lift * 0.05}) translateY(${Math.sin(gt * 1.25 + (side < 0 ? 0 : 2.1)) * 4.5}px)`,
        background: '#fbf6e9',
        border: `4px solid ${INK}`,
        borderRadius: 18,
        boxShadow: '10px 12px 0 rgba(34,24,18,0.25)',
        padding: '30px 30px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span style={{fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: RED}}>{no}</span>
        <span style={{fontFamily: INTER, fontWeight: 700, fontSize: 19, letterSpacing: 3, color: INK, border: `2.5px solid ${INK}`, borderRadius: 6, padding: '3px 10px', transform: 'rotate(-3deg)'}}>
          THEORY
        </span>
      </div>
      <div style={{fontFamily: BEBAS, fontSize: 76, color: INK, lineHeight: 1, marginTop: 14, letterSpacing: 2}}>{title}</div>
      <div style={{height: 215, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
      <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 31, lineHeight: 1.35, color: INK}}>{body}</div>
      <div style={{fontFamily: INTER, fontStyle: 'italic', fontWeight: 500, fontSize: 25, lineHeight: 1.35, color: INK, opacity: 0.72, marginTop: 16}}>{foot}</div>
    </div>
  );
};

const S7: React.FC = () => {
  const {t} = useT();
  const gt = 68.13 + t;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, top: 1230, opacity: 0.16}}>
        <Full>
          <Skyline opacity={0.5} />
        </Full>
      </div>
      <SlamText at={68.7 - 68.13} top={215} size={215} hold={2.6}>
        WHY<span style={{color: RED}}>?</span>
      </SlamText>
      <Chip at={70.15 - 68.13} top={480} size={30} hold={1.5}>
        500 YEARS LATER — STILL UNSOLVED
      </Chip>
      <TheoryCard
        at={71.75}
        side={-1}
        no="THEORY 1"
        title="ERGOT"
        body="A poison fungus hiding in the rye bread — it can twist the body into convulsions."
        foot="But could the poisoned dance for days? Historians doubt it."
      >
        <svg width={200} height={215} viewBox="-100 -190 200 260">
          <RyeStalk x={0} y={30} s={1.05} />
        </svg>
      </TheoryCard>
      <TheoryCard
        at={76.35}
        side={1}
        no="THEORY 2"
        title="MASS HYSTERIA"
        body="Minds broken by famine, disease, and terror of a saint's curse — a whole city in a trance."
        foot="The explanation most historians back today."
      >
        <svg width={220} height={215} viewBox="-110 -110 220 220">
          <circle cx={0} cy={18} r={44} fill="#fbf6e9" stroke={INK} strokeWidth={5} />
          <circle cx={-15} cy={10} r={4} fill={INK} />
          <circle cx={15} cy={10} r={4} fill={INK} />
          <path d="M -13 36 Q 0 28 13 36" stroke={INK} strokeWidth={4.4} fill="none" strokeLinecap="round" />
          {/* stress rays */}
          {[[-70, -38], [-38, -72], [0, -84], [38, -72], [70, -38], [-82, 6], [82, 6]].map(([rx, ry], i) => (
            <path key={i} d={`M ${rx * 0.78} ${ry * 0.78} l ${rx * 0.3} ${ry * 0.3}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />
          ))}
          {/* storm cloud */}
          <path d="M -58 -66 a 20 20 0 0 1 12 -32 a 24 24 0 0 1 44 -6 a 19 19 0 0 1 16 38 z" fill="none" stroke={INK} strokeWidth={4.4} transform="translate(38 -34) scale(0.62)" />
        </svg>
      </TheoryCard>
      {/* the closing question */}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${Math.sin(Math.max(0, gt - 81.5) * 1.25) * 4}px)`}}>
      <SlamText at={81.75 - 68.13} top={1052} size={102}>
        POISONED BREAD
      </SlamText>
      <SlamText at={82.7 - 68.13} top={1187} size={54} color={INK_SOFT as unknown as string}>
        — or —
      </SlamText>
      <SlamText at={83.5 - 68.13} top={1292} size={112} color={RED}>
        A PLAGUE OF THE MIND?
      </SlamText>
      <div
        style={{
          position: 'absolute',
          top: 1760,
          width: '100%',
          textAlign: 'center',
          fontFamily: INTER,
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: 6,
          color: INK,
          opacity: 0.55 * seg(gt, 84.6, 85.6),
          zIndex: 25,
        }}
      >
        THE DANCING PLAGUE OF 1518
      </div>
      </div>
    </>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────
export const DancingPlague: React.FC = () => {
  return (
    <AbsoluteFill>
      <PaperBG />
      <Sequence from={0} durationInFrames={598}>
        <Fade dur={598} fin={false}>
          <S1 />
        </Fade>
      </Sequence>
      <Sequence from={582} durationInFrames={298}>
        <Fade dur={298}>
          <S2 />
        </Fade>
      </Sequence>
      <Sequence from={864} durationInFrames={302}>
        <Fade dur={302}>
          <S3 />
        </Fade>
      </Sequence>
      <Sequence from={1150} durationInFrames={391}>
        <Fade dur={391}>
          <S4 />
        </Fade>
      </Sequence>
      <Sequence from={1525} durationInFrames={209}>
        <Fade dur={209}>
          <S5 />
        </Fade>
      </Sequence>
      <Sequence from={1718} durationInFrames={343}>
        <Fade dur={343}>
          <S6 />
        </Fade>
      </Sequence>
      <Sequence from={2045} durationInFrames={583}>
        <Fade dur={583} fout={false}>
          <S7 />
        </Fade>
      </Sequence>
      <Captions />
    </AbsoluteFill>
  );
};
