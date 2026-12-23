import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SoloRagnarokV2} from './SoloRagnarokV2';
const Root:React.FC=()=>(<Composition id="SoloRagnarokV2" component={SoloRagnarokV2} durationInFrames={1800} fps={60} width={1920} height={1080}/>);
registerRoot(Root);
