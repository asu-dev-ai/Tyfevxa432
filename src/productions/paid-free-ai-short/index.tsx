import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PaidFreeAI} from './PaidFreeAI';
import {WORDS} from './words';
const total=Math.ceil((WORDS[WORDS.length-1].end+0.35)*60);
const Root:React.FC=()=>(<Composition id="PaidFreeAIHI" component={PaidFreeAI} durationInFrames={total} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
