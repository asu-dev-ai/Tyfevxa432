import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {AiChannel2027} from './AiChannel2027';
import {WORDS} from './words';
const total=Math.ceil((WORDS[WORDS.length-1].end+0.85)*60);
const Root:React.FC=()=>(<Composition id="AiChannel2027HI" component={AiChannel2027} durationInFrames={total} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
