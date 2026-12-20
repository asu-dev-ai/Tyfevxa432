import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {AvengersDoomsdayLong, TOTAL_FRAMES} from './AvengersDoomsdayLong';

const RemotionRoot: React.FC = () => (
  <Composition
    id="AvengersDoomsdayLong"
    component={AvengersDoomsdayLong}
    durationInFrames={TOTAL_FRAMES}
    fps={60}
    width={1920}
    height={1080}
    defaultProps={{}}
  />
);
registerRoot(RemotionRoot);
