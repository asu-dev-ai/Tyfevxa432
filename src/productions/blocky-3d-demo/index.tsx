import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Blocky3DDemo} from './Blocky3DDemo';
const Root: React.FC = () => (
  <Composition id="Blocky3DDemo" component={Blocky3DDemo} durationInFrames={600} fps={60} width={1080} height={1920} />
);
registerRoot(Root);
