import {registerRoot, Composition} from 'remotion';
import React from 'react';
import {MrBeastPart1, MRBEAST_FRAMES, MRBEAST_FPS} from './MrBeastPart1';

const Root: React.FC = () => (
  <Composition
    id="MrBeastPart1"
    component={MrBeastPart1}
    durationInFrames={MRBEAST_FRAMES}
    fps={MRBEAST_FPS}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
