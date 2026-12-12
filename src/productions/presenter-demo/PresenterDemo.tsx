import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Word} from './wordsEn';

const KEY = new Set(['photo.','camera.','studio.','picture,','graphics,','captions,','sound.','screen.','card,','counter,','frame','presenter','system.','demo.','tasveer','camera','studio.','photo,','graphics,','captions','sound.','screen','card,','counter,','frame','presenter','system.','demo']);
const BGS = [
  'linear-gradient(160deg,#0b1026,#1b2a6b 55%,#0ea5e9)',
  'linear-gradient(160deg,#1a0b2e,#4c1d95 55%,#db2777)',
  'linear-gradient(160deg,#022c22,#065f46 55%,#84cc16)',
  'linear-gradient(160deg,#2e1065,#7c3aed 55%,#f59e0b)',
  'linear-gradient(160deg,#111827,#374151 55%,#f97316)',
  'linear-gradient(160deg,#082f49,#0369a1 55%,#22d3ee)',
  'linear-gradient(160deg,#3b0764,#86198f 55%,#facc15)',
];
const CARDS: Record<number,string[]> = {
  1:['1 PHOTO','NO SHOOT'],2:['NO CAMERA','NO STUDIO'],3:['MOTION GRAPHICS','CAPTIONS','SOUND'],
  4:['EVERY WORD','ON SCREEN'],5:['CARDS','COUNTERS','FRAME BY FRAME'],6:['PRESENTER','SYSTEM'],7:['ONLY','THE DEMO'],
};

export const PresenterDemo: React.FC<{words: Word[]; talking: boolean; talkingSrc?: string}> = ({words, talking, talkingSrc}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const t = frame / fps;
  const cur = words.find(w => t >= w.start && t < w.end) || words[words.length-1];
  const sent = cur.sent;
  const sentWords = words.filter(w => w.sent === sent);
  const idx = Math.max(0, sentWords.indexOf(cur));
  const chunkStart = Math.floor(idx/3)*3;
  const chunk = sentWords.slice(chunkStart, chunkStart+3);
  const sentStart = sentWords[0].start;
  const bob = Math.sin(t*2.2)*8;
  const enter = spring({frame, fps, config:{damping:14}});
  const counter = Math.round(interpolate(t, [sentStart, sentStart+1.2], [0, sent===5?60:1], {extrapolateLeft:'clamp',extrapolateRight:'clamp'}));
  return (
    <AbsoluteFill style={{background:BGS[(sent-1)%BGS.length], fontFamily:'Inter, Arial, sans-serif', overflow:'hidden'}}>
      {Array.from({length:70}).map((_,i)=>(
        <div key={i} style={{position:'absolute',left:(i*137)%1080,top:((i*211)+frame*(1+(i%3)))%1920,width:6,height:6,borderRadius:3,background:'rgba(255,255,255,0.35)'}}/>
      ))}
      <div style={{position:'absolute',top:70,left:0,right:0,textAlign:'center',color:'#fff',fontWeight:900,fontSize:44,letterSpacing:4}}>ON TOP DOCUMENTARY</div>
      <div style={{position:'absolute',top:150,left:60,right:60,display:'flex',gap:18,flexWrap:'wrap',justifyContent:'center'}}>
        {(CARDS[sent]||[]).map((c,i)=>{
          const s = spring({frame: frame - Math.round((sentStart+i*0.35)*fps), fps, config:{damping:12}});
          return <div key={c} style={{transform:`scale(${s}) rotate(${i%2?2:-2}deg)`,background:i%2?'#facc15':'#ffffff',color:'#111827',fontWeight:900,fontSize:52,padding:'20px 30px',borderRadius:22,boxShadow:'0 18px 40px rgba(0,0,0,.35)'}}>{c}</div>;
        })}
      </div>
      {sent===5 && <div style={{position:'absolute',top:520,left:0,right:0,textAlign:'center',color:'#fff',fontWeight:900,fontSize:120}}>{counter} FPS</div>}
      <div style={{position:'absolute',bottom:180,left:0,right:0,display:'flex',justifyContent:'center',transform:`translateY(${(1-enter)*300+bob}px)`}}>
        <Img src={staticFile('presenter/cutout.png')} style={{height:1250,filter:'drop-shadow(0 30px 50px rgba(0,0,0,.5))'}}/>
      </div>
      {talking && (
        <div style={{position:'absolute',bottom:927,left:129,width:380,height:380,borderRadius:190,overflow:'hidden',border:'8px solid #facc15',boxShadow:'0 20px 50px rgba(0,0,0,.5)'}}>
          <OffthreadVideo src={staticFile(talkingSrc || 'presenter/talking_en.mp4')} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/>
        </div>
      )}
      <div style={{position:'absolute',bottom:90,left:50,right:50,textAlign:'center'}}>
        {chunk.map(w=>(
          <span key={w.start} style={{display:'inline-block',margin:'0 8px',padding:'10px 18px',borderRadius:16,fontSize:64,fontWeight:900,
            background:w===cur?'#ffffff':'rgba(0,0,0,.55)',color:KEY.has(w.w.toLowerCase())?'#facc15':(w===cur?'#111827':'#ffffff')}}>{w.w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
