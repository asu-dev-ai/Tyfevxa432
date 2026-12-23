import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ShortsViews, ShortsViewsThumb} from './ShortsViews';
import {WORDS} from './words';
const total=Math.ceil((WORDS[WORDS.length-1].end+0.45)*60);
const Root:React.FC=()=>(<>
 <Composition id="ShortsViewsHI" component={ShortsViews} durationInFrames={total} fps={60} width={1080} height={1920}/>
 <Composition id="ShortsViewsThumb" component={ShortsViewsThumb} durationInFrames={1} fps={60} width={1280} height={720}/>
</>);
registerRoot(Root);
