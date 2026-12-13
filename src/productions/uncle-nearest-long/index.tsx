import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {UncleNearestLong} from './UncleNearestLong';
import {WORDS} from './words';
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.round((LAST_END + 0.30) * 60);
const RemotionRoot: React.FC = () => (
  <Composition id="UncleNearestLong" component={UncleNearestLong} durationInFrames={TOTAL} fps={60} width={1920} height={1080} defaultProps={{}} />
);
registerRoot(RemotionRoot);
