import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BlockyStory} from './BlockyStory';
const Root: React.FC = () => (
  <Composition id="BlockyStory" component={BlockyStory} durationInFrames={3990} fps={60} width={1080} height={1920} />
);
registerRoot(Root);
