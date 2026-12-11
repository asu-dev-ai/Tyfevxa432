import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {YoutubeAgentSkillLong, SEQ} from './YoutubeAgentSkillLong';
import {WORDS} from './words';

/* YouTube Agent Skill LONG video — 1920x1080, 60 fps.
 * Duration from measured VO: last word ends 306.83s + 0.3s tail = 307.13s
 * -> 18,428 frames. SEQ() computes the 10 chapter Sequences (6-frame overlaps). */
const LAST_END = WORDS[WORDS.length - 1].end;
const TOTAL = Math.round((LAST_END + 0.3) * 60);

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="YoutubeAgentSkillLong"
      component={YoutubeAgentSkillLong}
      durationInFrames={TOTAL}
      fps={60}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  );
};
registerRoot(RemotionRoot);
