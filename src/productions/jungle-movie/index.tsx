import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {JungleMovie, TOTAL_SEC} from './JungleMovie';

/* The River That Went Silent — 5-minute 3D jungle animal movie.
 * 1920x1080, 60 fps, English narration (avocado_v2:ronan), 12 scenes.
 * Duration from measured VO (298.89s) + 2.5s title intro + 2.5s tail. */
const TOTAL = Math.round(TOTAL_SEC * 60); // 18234 frames

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="JungleMovie"
      component={JungleMovie}
      durationInFrames={TOTAL}
      fps={60}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
