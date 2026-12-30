import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {AbcdKids} from './AbcdKids';
const Root: React.FC = () => (
  <Composition id="AbcdKidsDemo" component={AbcdKids} durationInFrames={1800} fps={60} width={1080} height={1920}/>
);
registerRoot(Root);
