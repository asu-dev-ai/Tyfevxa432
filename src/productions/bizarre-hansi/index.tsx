import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Bizarre} from './Bizarre';
import {WORDS, STARTS, SCENES, TOTAL} from './data';
const Root:React.FC=()=>(<Composition id="BizarreHansiHI" component={()=><Bizarre words={WORDS} starts={STARTS} scenes={SCENES} kind="hansi"/>} durationInFrames={Math.ceil(TOTAL*60)} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
