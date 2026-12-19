import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ShortsViewsV2, ShortsViewsV2Thumb} from './ShortsViewsV2';
import {WORDS} from './words';
const total=Math.ceil((WORDS[WORDS.length-1].end+0.45)*60);
const Root:React.FC=()=>(<>
 <Composition id="ShortsViewsV2HI" component={ShortsViewsV2} durationInFrames={total} fps={60} width={1080} height={1920}/>
 <Composition id="ShortsViewsV2Thumb" component={ShortsViewsV2Thumb} durationInFrames={1} fps={60} width={1280} height={720}/>
</>);
registerRoot(Root);
