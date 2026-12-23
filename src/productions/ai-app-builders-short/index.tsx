import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {AiAppBuildersShort} from './AiAppBuildersShort';
import {WORDS as WORDS_EN} from './words-en';
import {WORDS as WORDS_HI} from './words-hi';

const total = (w: typeof WORDS_EN) => Math.ceil((w[w.length - 1].end + 0.28) * 60);
const Root: React.FC = () => (<>
  <Composition id="AiAppBuildersShortEN" component={AiAppBuildersShort} durationInFrames={total(WORDS_EN)} fps={60} width={1080} height={1920} defaultProps={{words: WORDS_EN}} />
  <Composition id="AiAppBuildersShortHI" component={AiAppBuildersShort} durationInFrames={total(WORDS_HI)} fps={60} width={1080} height={1920} defaultProps={{words: WORDS_HI}} />
</>);
registerRoot(Root);
