import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PubgDoc} from './PubgDoc';
import {TOTAL} from './data';
const Root:React.FC=()=>(<Composition id="PubgDocHI" component={PubgDoc} durationInFrames={Math.ceil(TOTAL*60)} fps={60} width={1920} height={1080}/>);
registerRoot(Root);
