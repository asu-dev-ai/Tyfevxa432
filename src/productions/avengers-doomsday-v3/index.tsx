import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {AvengersDoomsdayV3,TOTAL_FRAMES} from './AvengersDoomsdayV3';
const RemotionRoot:React.FC=()=>(<Composition id="AvengersDoomsdayV3" component={AvengersDoomsdayV3} durationInFrames={TOTAL_FRAMES} fps={60} width={1920} height={1080} defaultProps={{}}/>);
registerRoot(RemotionRoot);
