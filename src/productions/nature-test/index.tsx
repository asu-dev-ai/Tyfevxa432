import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {NatureTest} from './NatureTest';
const Root:React.FC=()=>(<Composition id="NatureTest" component={NatureTest} durationInFrames={1500} fps={60} width={1920} height={1080}/>);
registerRoot(Root);
