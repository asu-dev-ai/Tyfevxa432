import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {MonetizationFacts} from './MonetizationFacts';
import {WORDS} from './words';
const total=Math.ceil((WORDS[WORDS.length-1].end+0.85)*60);
const Root:React.FC=()=>(<Composition id="MonetizationFactsHI" component={MonetizationFacts} durationInFrames={total} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
