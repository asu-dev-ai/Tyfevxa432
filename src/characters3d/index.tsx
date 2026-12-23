import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MiloStill, MiloTest} from './MiloShowcase';
import {MomoStill, MomoTest} from './MomoShowcase';

/* Code-built character approval renders (Milo first).
 * MiloStill: one pose per render via --props='{"shot":"front|walk|hero|face|sit|back"}'
 * MiloTest: 5s movement proof, 1920x1080 60fps. */
const Root: React.FC = () => (
  <>
    <Composition
      id="MiloStill"
      component={MiloStill}
      durationInFrames={1}
      fps={60}
      width={1600}
      height={1200}
      defaultProps={{shot: 'hero'}}
    />
    <Composition
      id="MiloTest"
      component={MiloTest}
      durationInFrames={360}
      fps={60}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
    <Composition
      id="MomoStill"
      component={MomoStill}
      durationInFrames={1}
      fps={60}
      width={1600}
      height={1200}
      defaultProps={{shot: 'hero'}}
    />
    <Composition
      id="MomoTest"
      component={MomoTest}
      durationInFrames={360}
      fps={60}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  </>
);
registerRoot(Root);
