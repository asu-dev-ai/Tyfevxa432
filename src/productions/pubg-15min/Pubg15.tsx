// PUBG 15-min documentary engine — data-driven composition.
// SCENES (data.ts) -> resolveScenes (effect rotation, kabhi consecutive repeat
// nahi) -> har scene ArcScene (camera arc entry/exit) + effect renderer.
// ~200 scenes: Sequence sirf apne frame range mein render hota hai, is liye
// composition ka size scenes ke saath nahi phoolta. Transition overlap 18f:
// agli scene pichhli ke exit ke andar ghus kar aati hai.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '../../fonts';
import {AUDIO, CAPTIONS, EFFECTS, SCENES, CaptionCue, Composition, EffectId, SceneData} from './data';
import {EFFECT_RENDERERS, EFFECT_SFX, ResolvedScene} from './effects';
import {ACCENTS, ArcScene, GOLD, Grade, Grain, INK, UI, useArc} from './fx';

export const TRANSITION = 18;
const COMPOSITIONS: Composition[] = ['left', 'center', 'right', 'full'];

// Effect rotation system:
//  - data mein effect diya hai aur pichhle se alag hai -> wahi chalega
//  - effect repeat ho raha hai ya khaali hai -> EFFECTS mein aage se pehla
//    effect jo pichhle DO scenes se alag ho (deterministic, index-based)
//  - composition khaali ho to rotate; dir har scene alternate (arc left/right)
//  - accent khaali ho to palette rotate (har scene ka rang alag)
export function resolveScenes(scenes: SceneData[]): ResolvedScene[] {
  const out: ResolvedScene[] = [];
  let autoPick = 0;
  scenes.forEach((s, i) => {
    let effect: EffectId | undefined = s.effect;
    const prev = out[i - 1]?.effect;
    const prev2 = out[i - 2]?.effect;
    if (!effect || effect === prev) {
      const startAt = effect ? EFFECTS.indexOf(effect) + 1 : autoPick++ * 7 + 3; // 7 coprime hai 15 se: saare effects cycle hote hain
      for (let k = 0; k < EFFECTS.length; k++) {
        const cand = EFFECTS[(startAt + k) % EFFECTS.length];
        if (cand !== prev && cand !== prev2) { effect = cand; break; }
      }
    }
    out.push({
      ...s,
      effect: effect!,
      composition: s.composition ?? COMPOSITIONS[i % COMPOSITIONS.length],
      dir: i % 2 === 0 ? 1 : -1,
      accent: s.accent ?? ACCENTS[i % ACCENTS.length],
      dur: Math.max(1, s.end - s.start),
    });
  });
  return out;
}

// Data galtiyan pehle pakro — render ke baad nahi.
export function validateScenes(scenes: SceneData[]): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  scenes.forEach((s, i) => {
    if (ids.has(s.id)) issues.push(`${s.id}: duplicate id`);
    ids.add(s.id);
    if (s.end <= s.start) issues.push(`${s.id}: end <= start`);
    if (i > 0 && s.start < scenes[i - 1].end)
      issues.push(`${s.id}: pichhli scene se overlap (start ${s.start} < prev end ${scenes[i - 1].end})`);
    if (i > 0 && s.start > scenes[i - 1].end)
      issues.push(`${s.id}: gap ${s.start - scenes[i - 1].end}f (kaala frame aayega)`);
    if (!s.img && !s.doc && !(s.effect === 'chart' && (s.chart || s.stat)))
      issues.push(`${s.id}: img/doc dono khaali — subject missing`);
    if (s.effect && !EFFECTS.includes(s.effect)) issues.push(`${s.id}: unknown effect ${s.effect}`);
  });
  const resolved = resolveScenes(scenes);
  for (let i = 1; i < resolved.length; i++)
    if (resolved[i].effect === resolved[i - 1].effect)
      issues.push(`${resolved[i].id}: consecutive effect repeat (${resolved[i].effect})`);
  return issues;
}

const SceneView: React.FC<{s: ResolvedScene; first: boolean; last: boolean}> = ({s, first, last}) => {
  const dur = s.dur + (last ? 0 : TRANSITION);
  const arc = useArc(dur, s.dir);
  const Renderer = EFFECT_RENDERERS[s.effect];
  return (
    <ArcScene dur={dur} dir={s.dir} first={first} last={last}>
      <Renderer s={{...s, dur}} arc={arc}/>
    </ArcScene>
  );
};

// Caption: SIRF ek jagah, neeche pill, BINA kisi effect ke (user order).
// Keyword gold, baaki safed. backdrop-filter nahi (perf) — solid pill.
const Captions: React.FC<{cues: CaptionCue[]}> = ({cues}) => {
  const fr = useCurrentFrame();
  const c = cues.find((c) => fr >= c.start && fr < c.end);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', bottom: 54, width: '100%', display: 'flex', justifyContent: 'center', zIndex: 30}}>
      <div style={{background: 'rgba(5,5,8,0.66)', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 14, padding: '10px 30px', fontFamily: UI, fontWeight: 700, fontSize: 47, color: '#fff'}}>
        {c.text.split(' ').map((w, i) => (
          <span key={i} style={{color: c.keyword && w.toLowerCase().replace(/[^a-z]/g, '') === c.keyword.toLowerCase() ? GOLD : '#fff'}}>
            {w}{i < c.text.split(' ').length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Pubg15: React.FC<{scenes?: SceneData[]; captions?: CaptionCue[]; audio?: boolean}> =
({scenes = SCENES, captions = CAPTIONS, audio = true}) => {
  const resolved = React.useMemo(() => resolveScenes(scenes), [scenes]);
  const total = scenes.length ? scenes[scenes.length - 1].end : 0;
  return (
    <AbsoluteFill style={{background: INK}}>
      {resolved.map((s, i) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.dur + (i === resolved.length - 1 ? 0 : TRANSITION)}>
          <SceneView s={s} first={i === 0} last={i === resolved.length - 1}/>
        </Sequence>
      ))}
      <Grade/><Grain/>
      <Captions cues={captions}/>
      {audio && AUDIO.vo && <Audio src={staticFile(AUDIO.vo)}/>}
      {audio && AUDIO.bg && (
        // BG music code-made, VO ke neeche ducked; 15s loop tukde
        Array.from({length: Math.ceil(total / 450)}, (_, i) => (
          <Sequence key={i} from={i * 450}>
            <Audio src={staticFile(AUDIO.bg!)} volume={AUDIO.bgVolume}/>
          </Sequence>
        ))
      )}
      {audio && resolved.map((s) => {
        const sfx = EFFECT_SFX[s.effect];
        if (!sfx) return null; // brush/painting par SFX nahi
        return (
          <Sequence key={`sfx-${s.id}`} from={s.start + sfx.at}>
            <Audio src={staticFile(sfx.src)} volume={sfx.volume}/>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// QC composition: saare 15 effects ek-ek scene, stills/contact-sheet ke liye.
// Dummy data.ts 12 scenes hai; timeline/phone-ui/document yahan verify hote hain.
const QC_ASSETS: Partial<Record<EffectId, Partial<SceneData>>> = {
  'timeline': {img: 'pubg-doc/12_pubg_esports_stage.jpg', head: 'SAAL DAR SAAL',
    timeline: [
      {year: '2017', label: 'EARLY ACCESS'}, {year: '2018', label: 'PEAK RECORD'},
      {year: '2020', label: 'BAN'}, {year: '2021', label: 'BGMI AAYA'},
      {year: '2023', label: 'WAPSI?'}]},
  'phone-ui': {img: 'pubg-doc/08_pubg_mobile_gameplay.jpg', head: 'PHONE PAR KHABAR',
    sub: 'APP BAND. SERVER BAND.',
    phone: {title: 'PUBG MOBILE', notes: ['Server band ho raha hai', 'App store se hata diya gaya', 'Lakhon khiladi pareshan']}},
  'document': {doc: 'pubg-doc/17_doc_bgmi_krafton.png', head: 'SABOOT SAAMNE HAI',
    sub: 'HEADLINE PARHO — LINE WAHIN HAI', docLineY: 0.3, lineAt: 30, lineDur: 44},
};
export const QC_SCENES: SceneData[] = EFFECTS.map((effect, i) => {
  const base = SCENES.find((s) => s.effect === effect);
  return {
    ...(base ?? {id: `qc-${effect}`, chapter: `QC — ${effect.toUpperCase()}`}),
    ...(QC_ASSETS[effect] ?? {}),
    id: `qc-${effect}`,
    effect,
    start: i * 150,
    end: (i + 1) * 150,
  } as SceneData;
});
export const Pubg15Qc: React.FC = () => <Pubg15 scenes={QC_SCENES} captions={[]} audio={false}/>;
export const QC_TOTAL_FRAMES = QC_SCENES.length * 150;
