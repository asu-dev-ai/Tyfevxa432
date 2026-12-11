import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../fonts';
import {GtaShort} from './GtaShort';

// Standalone entry for the GTA 6 trailer Short — its own root so this build
// never touches the shared Root.tsx (a parallel production may be editing it).
const GtaRoot: React.FC = () => (
  <Composition
    id="GtaShort"
    component={GtaShort}
    durationInFrames={1170}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(GtaRoot);
