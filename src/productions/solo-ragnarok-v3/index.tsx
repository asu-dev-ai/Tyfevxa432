import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {SoloRagnarokV3,TOTAL_FRAMES} from './SoloRagnarokV3';
const Root:React.FC=()=>(<Composition id="SoloRagnarokV3" component={SoloRagnarokV3} durationInFrames={TOTAL_FRAMES} fps={60} width={1920} height={1080} defaultProps={{}}/>);
registerRoot(Root);
