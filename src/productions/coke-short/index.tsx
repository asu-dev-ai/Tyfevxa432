import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../fonts';
import {CokeShort, COKE_SHORT_FRAMES} from './CokeShort';

// Standalone entry for the Coca-Cola Short — its own root so this build never
// touches the shared Root.tsx (other productions may be editing it).
const CokeRoot: React.FC = () => (
  <Composition
    id="CokeShort"
    component={CokeShort}
    durationInFrames={COKE_SHORT_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(CokeRoot);
