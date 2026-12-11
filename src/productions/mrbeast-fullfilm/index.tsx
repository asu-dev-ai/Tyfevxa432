import {registerRoot, Composition} from 'remotion';
import React from 'react';
import {MrBeastFullFilm, MRBEAST_FULL_FRAMES, MRBEAST_FULL_FPS} from './MrBeastFullFilm';

const Root: React.FC = () => (
  <Composition
    id="MrBeastFullFilm"
    component={MrBeastFullFilm}
    durationInFrames={MRBEAST_FULL_FRAMES}
    fps={MRBEAST_FULL_FPS}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
