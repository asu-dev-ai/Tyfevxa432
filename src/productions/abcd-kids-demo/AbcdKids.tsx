import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../fonts';

type Item = {letter: string; word: string; color: string; dark: string; sky: [string, string]; hill: string};
const ITEMS: Item[] = [
  {letter: 'A', word: 'Apple', color: '#FF4757', dark: '#C0392B', sky: ['#FFE8EC', '#FFF6E5'], hill: '#7ED957'},
  {letter: 'B', word: 'Ball', color: '#FF9F1A', dark: '#D35400', sky: ['#FFF3D6', '#E8FBFF'], hill: '#38C172'},
  {letter: 'C', word: 'Cat', color: '#A55EEA', dark: '#6C3483', sky: ['#F3E8FF', '#FFE8F4'], hill: '#2ECC71'},
  {letter: 'D', word: 'Dog', color: '#2E86DE', dark: '#1B4F72', sky: ['#E3F2FD', '#FFF8E1'], hill: '#58D68D'},
  {letter: 'E', word: 'Elephant', color: '#8395A7', dark: '#576574', sky: ['#EAF2F8', '#FDEDEC'], hill: '#45B39D'},
  {letter: 'F', word: 'Fish', color: '#00B8D4', dark: '#00838F', sky: ['#E0F7FA', '#E8F5E9'], hill: '#26A69A'},
  {letter: 'G', word: 'Grapes', color: '#8854D0', dark: '#5E35B1', sky: ['#EDE7F6', '#FFF3E0'], hill: '#66BB6A'},
];
const INTRO = 120, SEG = 210, OUTRO_START = INTRO + SEG * 7; // 1590, total 1800

const outline = (dark: string) => `-6px -6px 0 #fff, 6px -6px 0 #fff, -6px 6px 0 #fff, 6px 6px 0 #fff, 0 -8px 0 #fff, 0 8px 0 #fff, -8px 0 0 #fff, 8px 0 0 #fff, 0 16px 0 ${dark}, 0 30px 44px rgba(0,0,0,0.25)`;
const bounce = (f: number, period = 30, amp = 26) => -Math.abs(Math.sin((f / period) * Math.PI)) * amp;

const Face: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="-34" cy="0" r="13" fill="#fff"/><circle cx="34" cy="0" r="13" fill="#fff"/>
    <circle cx="-34" cy="2" r="7" fill="#222"/><circle cx="34" cy="2" r="7" fill="#222"/>
    <circle cx="-31" cy="-2" r="2.6" fill="#fff"/><circle cx="37" cy="-2" r="2.6" fill="#fff"/>
    <path d="M -26 30 Q 0 52 26 30" stroke="#222" strokeWidth="7" fill="none" strokeLinecap="round"/>
    <circle cx="-62" cy="26" r="13" fill="#FF9AA5" opacity="0.75"/>
    <circle cx="62" cy="26" r="13" fill="#FF9AA5" opacity="0.75"/>
  </g>
);

const Obj: React.FC<{i: number}> = ({i}) => {
  switch (i) {
    case 0: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <path d="M200 96 C 236 58 300 66 330 122 C 368 196 322 322 262 344 C 232 355 214 342 200 342 C 186 342 168 355 138 344 C 78 322 32 196 70 122 C 100 66 164 58 200 96Z" fill="#FF4757"/>
      <path d="M200 92 C 198 62 210 40 232 26" stroke="#7B4B2A" strokeWidth="15" fill="none" strokeLinecap="round"/>
      <path d="M232 34 C 268 6 318 16 330 24 C 318 62 268 76 232 34Z" fill="#2ECC71"/>
      <ellipse cx="122" cy="158" rx="26" ry="46" fill="#fff" opacity="0.35" transform="rotate(-18 122 158)"/>
      <Face x={200} y={196}/></svg>);
    case 1: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <defs><clipPath id="ballclip"><circle cx="200" cy="200" r="152"/></clipPath></defs>
      <circle cx="200" cy="200" r="152" fill="#FFD32A"/>
      <g clipPath="url(#ballclip)">
        <path d="M48 200 Q200 110 352 200 L352 352 L48 352Z" fill="#2E86DE"/>
        <path d="M48 130 Q200 210 352 130 L352 60 L48 60Z" fill="#FF4757"/>
        <path d="M120 48 Q90 200 120 352 L190 352 Q160 200 190 48Z" fill="#2ECC71" opacity="0.9"/>
      </g>
      <circle cx="200" cy="200" r="152" fill="none" stroke="#fff" strokeWidth="10"/>
      <Face x={200} y={196}/></svg>);
    case 2: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <path d="M92 150 L70 44 L176 96Z" fill="#A55EEA"/><path d="M308 150 L330 44 L224 96Z" fill="#A55EEA"/>
      <path d="M104 132 L92 76 L150 104Z" fill="#FFC0D9"/><path d="M296 132 L308 76 L250 104Z" fill="#FFC0D9"/>
      <circle cx="200" cy="216" r="138" fill="#B983F0"/>
      <ellipse cx="200" cy="262" rx="66" ry="48" fill="#F3E8FF"/>
      <path d="M186 240 Q200 252 214 240 Q200 264 186 240Z" fill="#FF6B9D"/>
      <g stroke="#fff" strokeWidth="6" strokeLinecap="round">
        <path d="M36 232 L118 244"/><path d="M42 272 L118 262"/><path d="M364 232 L282 244"/><path d="M358 272 L282 262"/>
      </g>
      <Face x={200} y={186}/></svg>);
    case 3: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <ellipse cx="78" cy="190" rx="52" ry="112" fill="#8D5A2B" transform="rotate(14 78 190)"/>
      <ellipse cx="322" cy="190" rx="52" ry="112" fill="#8D5A2B" transform="rotate(-14 322 190)"/>
      <circle cx="200" cy="206" r="136" fill="#E8A856"/>
      <ellipse cx="200" cy="272" rx="74" ry="54" fill="#FFF3E0"/>
      <ellipse cx="200" cy="246" rx="26" ry="18" fill="#333"/>
      <path d="M200 264 L200 282 M200 282 Q176 302 154 286 M200 282 Q224 302 246 286" stroke="#333" strokeWidth="7" fill="none" strokeLinecap="round"/>
      <path d="M178 302 Q200 344 222 302 Q200 316 178 302Z" fill="#FF8FA3"/>
      <circle cx="272" cy="150" r="30" fill="#C97B3D" opacity="0.8"/>
      <Face x={200} y={176}/></svg>);
    case 4: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <ellipse cx="86" cy="196" rx="66" ry="104" fill="#95A5B8" transform="rotate(10 86 196)"/>
      <ellipse cx="314" cy="196" rx="66" ry="104" fill="#95A5B8" transform="rotate(-10 314 196)"/>
      <ellipse cx="92" cy="200" rx="38" ry="74" fill="#F8C8D8" transform="rotate(10 92 200)"/>
      <ellipse cx="308" cy="200" rx="38" ry="74" fill="#F8C8D8" transform="rotate(-10 308 200)"/>
      <circle cx="200" cy="196" r="122" fill="#AEBFD1"/>
      <path d="M172 268 C 166 330 182 366 208 368 C 234 366 240 338 226 322" fill="none" stroke="#AEBFD1" strokeWidth="52" strokeLinecap="round"/>
      <path d="M172 268 C 166 330 182 366 208 368" fill="none" stroke="#95A5B8" strokeWidth="6" strokeLinecap="round" opacity="0.5"/>
      <Face x={200} y={168}/></svg>);
    case 5: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <path d="M96 200 L24 118 C 44 178 44 222 24 282Z" fill="#FF9F1A"/>
      <path d="M84 200 C 140 96 268 78 338 158 C 366 190 366 210 338 242 C 268 322 140 304 84 200Z" fill="#00B8D4"/>
      <path d="M176 116 C 210 168 210 232 176 284" stroke="#FFD32A" strokeWidth="30" fill="none"/>
      <path d="M252 104 C 282 160 282 240 252 296" stroke="#FF6B9D" strokeWidth="26" fill="none"/>
      <path d="M196 292 C 224 330 268 334 292 316 C 262 292 226 284 196 292Z" fill="#FF9F1A"/>
      <circle cx="332" cy="92" r="17" fill="#B3E5FC" opacity="0.85"/><circle cx="362" cy="52" r="12" fill="#B3E5FC" opacity="0.85"/>
      <circle cx="306" cy="140" r="10" fill="#B3E5FC" opacity="0.85"/>
      <Face x={292} y={182} s={0.82}/></svg>);
    default: return (<svg viewBox="0 0 400 400" width="100%" height="100%">
      <path d="M200 84 C 200 56 214 38 236 28" stroke="#7B4B2A" strokeWidth="14" fill="none" strokeLinecap="round"/>
      <path d="M226 40 C 262 8 316 16 330 26 C 316 66 262 80 226 40Z" fill="#2ECC71"/>
      {[[140,118],[200,104],[260,118],[112,178],[172,168],[232,168],[290,178],[142,238],[202,232],[262,238],[172,298],[232,298],[202,352]].map(([cx,cy],k)=>(
        <g key={k}><circle cx={cx} cy={cy} r="42" fill={k%2? '#8854D0':'#9B6BDF'}/>
        <circle cx={cx-14} cy={cy-14} r="11" fill="#fff" opacity="0.4"/></g>))}
      <Face x={202} y={196} s={0.9}/></svg>);
  }
};

const Decor: React.FC<{item: Item; frame: number}> = ({item, frame}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${item.sky[0]} 0%, ${item.sky[1]} 62%, #FFFFFF 100%)`}}>
    {/* rainbow */}
    <svg width="1080" height="760" style={{position: 'absolute', top: 40, left: 0, opacity: 0.5}}>
      {['#FF6B6B','#FFA94D','#FFD93D','#6BCB77','#4D96FF','#9B5DE5'].map((c, k) => (
        <path key={c} d={`M ${-60 + k * 34} 760 A ${600 - k * 34} ${600 - k * 34} 0 0 1 ${1140 - k * 34} 760`} stroke={c} strokeWidth="30" fill="none"/>
      ))}
    </svg>
    {/* sun */}
    <div style={{position: 'absolute', top: 96, right: 84, width: 150, height: 150, borderRadius: '50%',
      background: 'radial-gradient(circle at 38% 36%, #FFF3B0, #FFD93D 65%, #FFB703)',
      boxShadow: '0 0 70px 26px rgba(255,209,61,0.55)', transform: `rotate(${frame * 0.4}deg)`}}/>
    {/* clouds */}
    {[0, 1, 2].map(k => {
      const x = ((frame * (0.7 + k * 0.35) + k * 420) % 1350) - 220;
      return <div key={k} style={{position: 'absolute', top: 150 + k * 130, left: x, width: 240, height: 74,
        background: '#fff', borderRadius: 60, opacity: 0.92,
        boxShadow: '52px -30px 0 -8px #fff, 118px -14px 0 -18px #fff'}}/>;
    })}
    {/* hills + grass */}
    <svg width="1080" height="520" style={{position: 'absolute', bottom: 0, left: 0}}>
      <ellipse cx="180" cy="560" rx="620" ry="300" fill={item.hill} opacity="0.55"/>
      <ellipse cx="920" cy="580" rx="640" ry="320" fill={item.hill} opacity="0.75"/>
      <rect x="0" y="392" width="1080" height="128" fill={item.hill}/>
      {Array.from({length: 26}).map((_, k) => (
        <circle key={k} cx={36 + k * 42} cy={428 + (k % 3) * 34} r={9 + (k % 4) * 2}
          fill={['#FF6B9D','#FFD93D','#fff','#FF9F1A'][k % 4]}/>
      ))}
    </svg>
    {/* falling stars/confetti */}
    {Array.from({length: 22}).map((_, k) => {
      const x = (k * 197) % 1020 + 30;
      const y = ((frame * (1.6 + (k % 5) * 0.5) + k * 173) % 1500) + 60;
      return <div key={k} style={{position: 'absolute', left: x, top: y, fontSize: 26 + (k % 3) * 10,
        color: ['#FFD93D','#FF6B9D','#4D96FF','#6BCB77'][k % 4], opacity: 0.85,
        transform: `rotate(${frame * 2 + k * 40}deg)`}}>★</div>;
    })}
  </AbsoluteFill>
);

const Progress: React.FC<{active: number}> = ({active}) => (
  <div style={{position: 'absolute', top: 54, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14}}>
    {ITEMS.map((it, k) => (
      <div key={it.letter} style={{width: 76, height: 76, borderRadius: '50%',
        background: k <= active ? it.color : 'rgba(255,255,255,0.75)',
        color: k <= active ? '#fff' : '#B8C4CE', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 42,
        border: '5px solid #fff', boxShadow: '0 6px 16px rgba(0,0,0,0.16)',
        transform: k === active ? 'scale(1.18)' : 'scale(1)'}}>{it.letter}</div>
    ))}
  </div>
);

const BigLetter: React.FC<{item: Item; local: number}> = ({item, local}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: local, fps, config: {damping: 9, stiffness: 160, mass: 0.9}});
  const scale = interpolate(pop, [0, 1], [0.2, 1]);
  const wiggle = Math.sin(local / 9) * 4;
  return (
    <div style={{position: 'absolute', left: 56, top: 500, width: 470, height: 560,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `translateY(${bounce(local, 30, 30)}px) rotate(${wiggle}deg) scale(${scale})`}}>
      <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 600, lineHeight: 1,
        color: item.color, textShadow: outline(item.dark)}}>{item.letter}</div>
    </div>
  );
};

const WordCard: React.FC<{item: Item; local: number}> = ({item, local}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: local - 24, fps, config: {damping: 11, stiffness: 170}});
  const scale = interpolate(pop, [0, 1], [0.4, 1]);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 250, display: 'flex', justifyContent: 'center',
      transform: `scale(${scale}) translateY(${bounce(local + 15, 30, 10)}px)`}}>
      <div style={{background: '#fff', borderRadius: 70, padding: '30px 64px',
        boxShadow: '0 18px 40px rgba(0,0,0,0.20)', border: `8px solid ${item.color}`,
        fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 100, color: '#2D3436', whiteSpace: 'nowrap'}}>
        <span style={{color: item.color}}>{item.letter}</span>
        <span style={{fontSize: 64, color: '#636E72'}}> for </span>
        <span>{item.word}</span>
      </div>
    </div>
  );
};

export const AbcdKids: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  if (frame < INTRO) {
    const item = ITEMS[0];
    return (
      <AbsoluteFill>
        <Decor item={item} frame={frame}/>
        <Progress active={-1}/>
        <div style={{position: 'absolute', top: 460, left: 0, right: 0, textAlign: 'center',
          fontFamily: 'Inter, sans-serif', fontWeight: 900}}>
          <div style={{display: 'flex', justifyContent: 'center', gap: 8}}>
            {ITEMS.map((it, k) => {
              const p = spring({frame: frame - k * 7, fps, config: {damping: 8, stiffness: 170}});
              return <span key={it.letter} style={{fontSize: 190, color: it.color, textShadow: outline(it.dark), display: 'inline-block',
                transform: `translateY(${bounce(frame + k * 6, 26, 34)}px) scale(${interpolate(p, [0, 1], [0, 1])})`}}>{it.letter}</span>;
            })}
          </div>
          <div style={{fontSize: 150, color: '#FF6B9D', textShadow: outline('#C44569'), marginTop: 26,
            transform: `translateY(${bounce(frame + 12, 26, 22)}px)`}}>Song!</div>
          <div style={{fontSize: 56, color: '#2D3436', marginTop: 44}}>Sing and learn with me!</div>
        </div>
        <div style={{position: 'absolute', bottom: 300, left: 80, width: 340, height: 340,
          transform: `translateY(${bounce(frame, 30, 26)}px)`}}><Obj i={0}/></div>
        <div style={{position: 'absolute', bottom: 300, right: 80, width: 340, height: 340,
          transform: `translateY(${bounce(frame + 15, 30, 26)}px)`}}><Obj i={2}/></div>
      </AbsoluteFill>
    );
  }

  if (frame >= OUTRO_START) {
    const local = frame - OUTRO_START;
    const item = ITEMS[6];
    const p = spring({frame: local - 96, fps, config: {damping: 10, stiffness: 160}});
    return (
      <AbsoluteFill>
        <Decor item={item} frame={frame}/>
        <Progress active={6}/>
        <div style={{position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center',
          fontFamily: 'Inter, sans-serif', fontWeight: 900}}>
          <div style={{display: 'flex', justifyContent: 'center', gap: 8}}>
            {ITEMS.map((it, k) => {
              const sp = spring({frame: local - k * 12, fps, config: {damping: 8, stiffness: 170}});
              return <span key={it.letter} style={{fontSize: 190, color: it.color, textShadow: outline(it.dark), display: 'inline-block',
                transform: `translateY(${bounce(frame + k * 6, 26, 36)}px) scale(${interpolate(sp, [0, 1], [0, 1])})`}}>{it.letter}</span>;
            })}
          </div>
          <div style={{fontSize: 128, color: '#FF6B9D', textShadow: outline('#C44569'), marginTop: 40,
            transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) translateY(${bounce(frame, 26, 18)}px)`}}>Great Job!</div>
        </div>
        {[0, 1, 4, 6].map((oi, k) => (
          <div key={oi} style={{position: 'absolute', bottom: 310, left: 56 + k * 252, width: 236, height: 236,
            transform: `translateY(${bounce(frame + k * 8, 28, 30)}px)`}}><Obj i={oi}/></div>
        ))}
      </AbsoluteFill>
    );
  }

  const idx = Math.floor((frame - INTRO) / SEG);
  const local = frame - INTRO - idx * SEG;
  const item = ITEMS[idx];
  const objPop = spring({frame: local - 10, fps, config: {damping: 9, stiffness: 150}});
  return (
    <AbsoluteFill>
      <Decor item={item} frame={frame}/>
      <Progress active={idx}/>
      <BigLetter item={item} local={local}/>
      <div style={{position: 'absolute', right: 40, top: 600, width: 500, height: 500,
        transform: `translateY(${bounce(local + 15, 30, 34)}px) rotate(${Math.sin(local / 11) * 3}deg) scale(${interpolate(objPop, [0, 1], [0.2, 1])})`,
        filter: 'drop-shadow(0 22px 22px rgba(0,0,0,0.22))'}}>
        <Obj i={idx}/>
      </div>
      <WordCard item={item} local={local}/>
    </AbsoluteFill>
  );
};
