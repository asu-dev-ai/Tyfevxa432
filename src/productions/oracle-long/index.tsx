import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {OracleLong} from './OracleLong';
import {WORDS} from './words';

/* Oracle Long — "Oracle's $300 Billion Bet: One Step From Junk".
 * 1920x1080, 60 fps, English VO ronan. Duration from measured VO:
 * last word end + 0.30s tail. */
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.round((LAST_END + 0.30) * 60);

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="OracleLong"
      component={OracleLong}
      durationInFrames={TOTAL}
      fps={60}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
