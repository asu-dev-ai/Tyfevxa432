import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../fonts';

/* Original blocky story demo (10s). Not copied from any existing video.
 * Sentences: s1 0-2.83, s2 3.01-3.97, s3 4.15-7.30, s4 7.48-9.52 */
const FF = 'Inter, sans-serif';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

type W = {w: string; start: number; end: number; sent: number; key?: boolean};
const mk = (sent: number, start: number, dur: number, text: string, keys: string[]): W[] => {
  const ws = text.split(' ');
  return ws.map((w, i) => ({w, sent, start: start + (dur * i) / ws.length, end: start + (dur * (i + 1)) / ws.length, key: keys.includes(w.toLowerCase().replace(/[.,]/g, ''))}));
};
const WORDS: W[] = [
  ...mk(1, 0.05, 2.7, 'In my town, every shadow points north.', ['shadow', 'north']),
  ...mk(2, 3.06, 0.85, 'Except mine.', ['except', 'mine']),
  ...mk(3, 4.2, 3.0, 'This morning, it pointed at the old blue door.', ['pointed', 'blue', 'door']),
  ...mk(4, 7.55, 1.9, 'And then... it waved at me.', ['waved', 'me']),
];

const Captions: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const cur = WORDS.findIndex((w) => t >= w.start && t < w.end);
  const idx = cur >= 0 ? cur : WORDS.filter((w) => t >= w.end).length - 1;
  if (idx < 0) return null;
  const sent = WORDS[idx].sent;
  const ws = WORDS.filter((w) => w.sent === sent);
  const local = ws.indexOf(WORDS[idx]);
  const chunk = Math.floor(local / 3) * 3;
  const show = ws.slice(chunk, chunk + 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center', zIndex: 40, padding: '0 40px'}}>
      <div style={{fontFamily: FF, fontWeight: 900, fontSize: 92, lineHeight: 1.12, textAlign: 'center', textTransform: 'uppercase', textShadow: '0 6px 0 rgba(0,0,0,0.85), 0 14px 44px rgba(0,0,0,0.7)'}}>
        {show.map((w, i) => {
          const isCur = chunk + i === local;
          return <span key={i} style={{color: isCur ? '#FFE600' : w.key ? '#FFD23F' : '#FFFFFF', margin: '0 12px', display: 'inline-block', transform: isCur ? 'scale(1.12)' : 'scale(1)'}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

const SceneImg: React.FC<{src: string; dur: number; zoomTo?: number; panX?: number; shakeAt?: number}> = ({src, dur, zoomTo = 1.18, panX = 0, shakeAt}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const p = ease(t / dur);
  const scale = 1.04 + p * (zoomTo - 1.04);
  const shake = shakeAt !== undefined && t >= shakeAt && t < shakeAt + 0.35 ? Math.sin((t - shakeAt) * 90) * 10 * (1 - (t - shakeAt) / 0.35) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#87CEEB'}}>
      <Img src={staticFile(src)} alt="" style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${panX * p + shake}px)`}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.18) 0%, transparent 30%, transparent 62%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

const PopText: React.FC<{text: string; at: number; color?: string; size?: number; top?: number; rotate?: number}> = ({text, at, color = '#FFE600', size = 110, top = 210, rotate = -3}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const p = clamp01((t - at) / 0.28);
  if (p <= 0) return null;
  const s = p < 0.7 ? 0.5 + ease(p / 0.7) * 0.68 : 1.18 - 0.18 * ((p - 0.7) / 0.3);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', zIndex: 35, transform: `scale(${s}) rotate(${rotate}deg)`, opacity: p}}>
      <span style={{fontFamily: FF, fontWeight: 900, fontSize: size, color, letterSpacing: 2, textTransform: 'uppercase', textShadow: '0 7px 0 rgba(0,0,0,0.9), 0 18px 50px rgba(0,0,0,0.65)', WebkitTextStroke: '3px rgba(0,0,0,0.85)'}}>{text}</span>
    </div>
  );
};

const Arrow: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const p = ease((t - at) / 0.4);
  if (p <= 0) return null;
  const bob = Math.sin(t * 7) * 14;
  return <div style={{position: 'absolute', top: 560 + bob, left: '50%', marginLeft: -70, zIndex: 34, opacity: p, transform: `scale(${0.6 + p * 0.4}) rotate(38deg)`, fontSize: 170, color: '#FF3B30', fontWeight: 900, textShadow: '0 8px 0 rgba(0,0,0,0.85)'}}>➜</div>;
};

export const BlockyDemo: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={0} durationInFrames={181}><SceneImg src="blocky-demo/scene1.webp" dur={3.02} zoomTo={1.16} /><PopText text="Every shadow" at={0.7} size={96} /><PopText text="points NORTH ↑" at={1.9} size={104} top={350} color="#7CFC00" rotate={2} /></Sequence>
      <Sequence from={181} durationInFrames={68}><SceneImg src="blocky-demo/scene2.webp" dur={1.14} zoomTo={1.3} shakeAt={0.08} /><PopText text="EXCEPT MINE!" at={0.12} size={128} color="#FF3B30" rotate={-5} /><Arrow at={0.45} /></Sequence>
      <Sequence from={249} durationInFrames={200}><SceneImg src="blocky-demo/scene3.webp" dur={3.34} zoomTo={1.22} panX={-36} /><PopText text="the old" at={1.5} size={92} color="#FFFFFF" /><PopText text="BLUE DOOR" at={2.15} size={126} top={345} color="#38B6FF" rotate={2} /></Sequence>
      <Sequence from={449} durationInFrames={151}><SceneImg src="blocky-demo/scene4.webp" dur={2.52} zoomTo={1.2} shakeAt={1.15} /><PopText text="it WAVED" at={1.2} size={132} color="#FFE600" rotate={-4} /><PopText text="at me..." at={1.75} size={96} top={380} color="#FFFFFF" rotate={2} />
        {t >= 9.55 ? <div style={{position: 'absolute', bottom: 430, left: 0, right: 0, textAlign: 'center', zIndex: 36, fontFamily: FF, fontWeight: 900, fontSize: 64, letterSpacing: 14, color: '#FFFFFF', textShadow: '0 5px 0 rgba(0,0,0,0.9)'}}>HUS&nbsp;&nbsp;HUS&nbsp;&nbsp;HUS</div> : null}
      </Sequence>
      <Captions />
    </AbsoluteFill>
  );
};
