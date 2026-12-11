import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MuseVsGrokLong, TOTAL_FRAMES} from './MuseVsGrokLong';

const RemotionRoot: React.FC = () => (
  <Composition id="MuseVsGrokLong" component={MuseVsGrokLong}
    durationInFrames={TOTAL_FRAMES} fps={60} width={1920} height={1080} defaultProps={{}} />
);
registerRoot(RemotionRoot);
