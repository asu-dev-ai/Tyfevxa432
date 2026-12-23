import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {CharacterAiShort} from './CharacterAiShort';
import {WORDS} from './words';

/* Character.AI Short — "From a $2.7 Billion Google Deal to a $20 Million Bid".
 * 1080x1920, 60 fps, English VO ronan.
 * Duration from measured VO: last word end + 0.30s tail.
 * SEQ() in CharacterAiShort.tsx computes the 9 scene Sequences (6-frame overlaps). */
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.ceil((LAST_END + 0.30) * 60);

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CharacterAiShort"
      component={CharacterAiShort}
      durationInFrames={TOTAL}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
