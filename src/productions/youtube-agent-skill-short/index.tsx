import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {YoutubeAgentSkillShort, SEQ} from './YoutubeAgentSkillShort';
import {WORDS} from './words';

/* YouTube Agent Skill Short — 1080x1920, 60 fps.
 * Duration from measured VO: last word ends 39.72s + 0.28s tail = 40.00s
 * -> 2,400 frames. SEQ() computes the 7 scene Sequences (6-frame overlaps). */
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.round((LAST_END + 0.28) * 60);

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="YoutubeAgentSkillShort"
      component={YoutubeAgentSkillShort}
      durationInFrames={TOTAL}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
