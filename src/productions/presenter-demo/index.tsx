import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PresenterDemo} from './PresenterDemo';
import {PresenterTest} from './PresenterTest';
import {wordsEn} from './wordsEn';
import {wordsHi} from './wordsHi';
const Root:React.FC=()=>(<>
  <Composition id="PresenterDemoEn" component={PresenterDemo} durationInFrames={Math.ceil((wordsEn[wordsEn.length-1].end+0.4)*60)} fps={60} width={1080} height={1920} defaultProps={{words:wordsEn,talking:true,talkingSrc:'presenter/talking_en.mp4'}}/>
  <Composition id="PresenterDemoHi" component={PresenterDemo} durationInFrames={Math.ceil((wordsHi[wordsHi.length-1].end+0.4)*60)} fps={60} width={1080} height={1920} defaultProps={{words:wordsHi,talking:true,talkingSrc:'presenter/talking_hi.mp4'}}/>
  <Composition id="PresenterSadTest" component={PresenterTest} durationInFrames={744} fps={60} width={1080} height={1920} defaultProps={{talkingSrc:'presenter/talking_sad.mp4',label:'SADTALKER'}}/>
  <Composition id="PresenterMuseTest" component={PresenterTest} durationInFrames={744} fps={60} width={1080} height={1920} defaultProps={{talkingSrc:'presenter/talking_muse.mp4',label:'MUSETALK',fullFrame:true}}/>
</>);
registerRoot(Root);
