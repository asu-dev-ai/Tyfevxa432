import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BlockyDemo} from './BlockyDemo';
const Root: React.FC = () => (
  <Composition id="BlockyDemo" component={BlockyDemo} durationInFrames={600} fps={60} width={1080} height={1920} />
);
registerRoot(Root);
