import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FacebookRepostV2} from './FacebookRepostV2';
import {WORDS} from './words';
const total=Math.ceil((WORDS[WORDS.length-1].end+0.45)*60);
const Root:React.FC=()=>(<Composition id="FacebookRepostHIv2" component={FacebookRepostV2} durationInFrames={total} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
