import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SoloRagnarok} from './SoloRagnarok';
const Root:React.FC=()=>(<Composition id="SoloRagnarokDemo" component={SoloRagnarok} durationInFrames={1800} fps={60} width={1920} height={1080}/>);
registerRoot(Root);
