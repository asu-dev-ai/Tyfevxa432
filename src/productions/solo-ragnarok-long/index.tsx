import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SoloRagnarokLong, TOTAL_FRAMES} from './SoloRagnarokLong';

const RemotionRoot: React.FC = () => (
  <Composition
    id="SoloRagnarokLong"
    component={SoloRagnarokLong}
    durationInFrames={TOTAL_FRAMES}
    fps={60}
    width={1920}
    height={1080}
    defaultProps={{}}
  />
);
registerRoot(RemotionRoot);
