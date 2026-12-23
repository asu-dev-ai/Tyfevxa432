import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BizarreEN} from './BizarreEN';
import {WORDS, STARTS, SCENES, TOTAL} from './data';
const Root: React.FC = () => (
  <Composition
    id="BizarreHansiEN"
    component={() => <BizarreEN words={WORDS} starts={STARTS} scenes={SCENES} />}
    durationInFrames={Math.ceil(TOTAL * 60)}
    fps={60}
    width={1080}
    height={1920}
  />
);
registerRoot(Root);
