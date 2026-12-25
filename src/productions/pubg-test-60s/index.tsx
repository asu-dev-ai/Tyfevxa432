import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Test60, TOTAL_FRAMES} from './Test60';
const Root:React.FC=()=>(<Composition id="PubgTest60" component={Test60} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080}/>);
registerRoot(Root);
