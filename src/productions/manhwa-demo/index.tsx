import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ManhwaDemo} from './ManhwaDemo';
const Root:React.FC=()=>(<Composition id="ManhwaDemo" component={ManhwaDemo} durationInFrames={600} fps={60} width={1920} height={1080}/>);
registerRoot(Root);
