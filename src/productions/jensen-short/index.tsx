import {registerRoot, Composition} from 'remotion';
import React from 'react';
import {JensenShort, JENSEN_FRAMES, JENSEN_FPS} from './JensenShort';

const Root: React.FC = () => (
  <Composition
    id="JensenShort"
    component={JensenShort}
    durationInFrames={JENSEN_FRAMES}
    fps={JENSEN_FPS}
    width={1080}
    height={1920}
  />
);
registerRoot(Root);
