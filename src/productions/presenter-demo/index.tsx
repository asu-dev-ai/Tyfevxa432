import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PresenterDemo} from './PresenterDemo';
import {wordsEn} from './wordsEn';
import {wordsHi} from './wordsHi';
const TALKING = false;
const Root: React.FC = () => (<>
  <Composition id="PresenterDemoEn" component={PresenterDemo} durationInFrames={Math.ceil((wordsEn[wordsEn.length-1].end+0.4)*60)} fps={60} width={1080} height={1920} defaultProps={{words:wordsEn, talking:TALKING}}/>
  <Composition id="PresenterDemoHi" component={PresenterDemo} durationInFrames={Math.ceil((wordsHi[wordsHi.length-1].end+0.4)*60)} fps={60} width={1080} height={1920} defaultProps={{words:wordsHi, talking:TALKING}}/>
</>);
registerRoot(Root);
