import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {DeletedChannels} from './DeletedChannels';
import {TOTAL} from './words';
const Root:React.FC=()=>(<Composition id="DeletedChannelsHI" component={DeletedChannels} durationInFrames={Math.ceil((TOTAL+0.85)*60)} fps={60} width={1080} height={1920}/>);
registerRoot(Root);
