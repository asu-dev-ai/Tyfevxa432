import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {EmuWar} from './EmuWar';
import {WORDS, STARTS, SCENES, TOTAL} from './data';
const Root:React.FC=()=>(<Composition id="BizarreEmuEN" component={()=><EmuWar words={WORDS} starts={STARTS} scenes={SCENES}/>} durationInFrames={Math.ceil(TOTAL*60)} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
