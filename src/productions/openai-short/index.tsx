import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {OpenAiShort, SEQ} from './OpenAiShort';
import {WORDS} from './words';

/* OpenAI Short — 1080x1920, 60 fps.
 * Duration from measured VO: last word ends 91.38s + 1.2s tail = 92.58s
 * -> 5,555 frames. SEQ() computes the 9 scene Sequences (6-frame overlaps). */
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.round((LAST_END + 1.2) * 60);

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="OpenAiShort"
      component={OpenAiShort}
      durationInFrames={TOTAL}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
