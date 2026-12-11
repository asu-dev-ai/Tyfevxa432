import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {KodakShort} from './KodakShort';
import {WORDS} from './words';

/* Kodak Short — "Kodak Invented the Digital Camera — Then Went Bankrupt".
 * 1080x1920, 60 fps, Roman Hinglish VO ronan.
 * Duration from measured VO: last word end + 0.30s tail, rounded to whole seconds.
 * SEQ() computes the 9 scene Sequences (6-frame overlaps). */
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.ceil((LAST_END + 0.30) * 60);

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KodakShort"
      component={KodakShort}
      durationInFrames={TOTAL}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
