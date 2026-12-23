import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Caption, B, R} from '../../components/Caption';
import {ProgressTimeline} from '../../components/ProgressTimeline';
import {Scene1} from './Scene1';
import {Scene2} from './Scene2';
import {Scene3} from './Scene3';
import {Scene4} from './Scene4';
import {Scene5} from './Scene5';

// NETFLIX — 30s vertical Short, rebuilt on Remotion (proof production).
// Scene windows are the givemotion V4 composition's exact cuts (frames
// 0/175/370/513/701/930 at 30fps). Captions + progress live in the film-level
// overlay, outside the scene sequences, so caption crossfades survive the joins.
// Audio is NOT part of this composition: the silent render is muxed with the
// existing V4 final mix (VO+SFX) — see productions/netflix_short/PROOF_REPORT.md.

export const NetflixShort: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0B0F19'}}>
      <Sequence from={0} durationInFrames={175}>
        <Scene1 />
      </Sequence>
      <Sequence from={175} durationInFrames={195}>
        <Scene2 />
      </Sequence>
      <Sequence from={370} durationInFrames={143}>
        <Scene3 />
      </Sequence>
      <Sequence from={513} durationInFrames={188}>
        <Scene4 />
      </Sequence>
      <Sequence from={701} durationInFrames={229}>
        <Scene5 />
      </Sequence>

      {/* ---- overlay (never camera-moved) ---- */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60}}>
        <Caption startSec={0.1} endSec={5.73}>
          In the year <B>2000</B>, Blockbuster laughed at <B>fifty million dollars</B> —
          and said <R>no</R>.
        </Caption>
        <Caption startSec={5.83} endSec={12.24}>
          The company they rejected was <R>Netflix</R> — born in <B>1997</B>, from a{' '}
          <B>$40 late fee</B> and a red envelope.
        </Caption>
        <Caption startSec={12.34} endSec={17.0}>
          Blockbuster had <B>9,000 stores</B>. Netflix had a website — then{' '}
          <R>streaming</R>.
        </Caption>
        <Caption startSec={17.11} endSec={23.27}>
          It exploded: <B>190+ countries</B>, <B>302 million</B> members,{' '}
          <B>$39 billion</B> a year.
        </Caption>
        <Caption startSec={23.37} endSec={30.64}>
          Then the company nobody would buy announced an <B>$82.7 billion</B> deal — for{' '}
          <B>Warner Bros</B> itself.
        </Caption>
        <ProgressTimeline variant="short" startSec={0.2} endSec={30.8} />
      </div>
    </AbsoluteFill>
  );
};
