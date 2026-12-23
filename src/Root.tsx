import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import {NetflixShort} from './productions/netflix-short/NetflixShort';
import {NokiaShort, NOKIA_SHORT_FRAMES} from './productions/nokia-short/NokiaShort';
import {StickmanSample} from './productions/stickman-sample/StickmanSample';
import {NFCh01, NFCh02, NFCh03, NFCh04, NFCh05, NFCh06, NFCh07, NFCh08, NFCh09, NFCh10, NFCh11, NFCh12, NFCh13, NFCh14} from './productions/netflix-full/NetflixFull';
import {NKCh01, NKCh02, NKCh03, NKCh04, NKCh05, NKCh06, NKCh07, NKCh08, NKCh09, NKCh10, NKCh11, NKCh12} from './productions/nokia-full/NokiaFull';
import {GTA_CHAPTER_COMPONENTS} from './productions/gta-complete/GtaComplete';
import {PresetGallery} from './presets/PresetGallery';
import {DancingPlague, DANCING_PLAGUE_FRAMES} from './productions/dancing-plague/DancingPlague';
import {Scene4} from './productions/netflix-short/Scene4';
import {ChapterCard} from './components/ChapterCard';
import {ProgressTimeline} from './components/ProgressTimeline';
import {ChartLine} from './components/ChartLine';
import {useCurrentFrame} from 'remotion';

// Gallery compositions exist to verify the library pieces the proof production
// does not exercise (ChapterCard, long ProgressTimeline, ChartLine fill) and to
// isolate the deck scene for stills/determinism checks.

const TimelineDemo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#0B0F19'}}>
      <ProgressTimeline
        variant="long"
        progress={Math.min(1, frame / 89)}
        yearFrom={1997}
        yearTo={2025}
        marks={[
          {at: 0.02, label: '1997'},
          {at: 0.35, label: '2007'},
          {at: 0.68, label: '2016'},
          {at: 0.97, label: '2025'},
        ]}
      />
    </div>
  );
};

const ChartFillDemo: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, backgroundColor: '#0B0F19'}}>
    <ChartLine
      d="M 60 900 C 300 860, 480 700, 660 480 C 820 290, 950 160, 1030 90"
      fillD="M 60 900 C 300 860, 480 700, 660 480 C 820 290, 950 160, 1030 90 L 1030 980 L 60 980 Z"
      width={1080}
      height={1080}
      drawStartSec={0.3}
      drawDurSec={2.0}
      style={{position: 'absolute', top: 300, left: 0}}
    />
  </div>
);

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="NokiaCh1Short"
        component={NokiaShort}
        durationInFrames={NOKIA_SHORT_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NetflixShort"
        component={NetflixShort}
        durationInFrames={930}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="StickmanSample"
        component={StickmanSample}
        durationInFrames={2490}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DancingPlagueReel"
        component={DancingPlague}
        durationInFrames={DANCING_PLAGUE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NFCh01"
        component={NFCh01}
        durationInFrames={980}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh02"
        component={NFCh02}
        durationInFrames={989}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh03"
        component={NFCh03}
        durationInFrames={981}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh04"
        component={NFCh04}
        durationInFrames={1087}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh05"
        component={NFCh05}
        durationInFrames={923}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh06"
        component={NFCh06}
        durationInFrames={1012}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh07"
        component={NFCh07}
        durationInFrames={906}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh08"
        component={NFCh08}
        durationInFrames={1142}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh09"
        component={NFCh09}
        durationInFrames={976}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh10"
        component={NFCh10}
        durationInFrames={878}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh11"
        component={NFCh11}
        durationInFrames={878}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh12"
        component={NFCh12}
        durationInFrames={995}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh13"
        component={NFCh13}
        durationInFrames={1164}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NFCh14"
        component={NFCh14}
        durationInFrames={1668}
        fps={30}
        width={1920}
        height={1080}
      />
      {GTA_CHAPTER_COMPONENTS.map((c) => (
        <Composition key={c.id} id={c.id} component={c.component} durationInFrames={c.frames} fps={30} width={1920} height={1080} />
      ))}
      <Composition id="NKCh01" component={NKCh01} durationInFrames={926} fps={30} width={1920} height={1080} />
      <Composition id="NKCh02" component={NKCh02} durationInFrames={908} fps={30} width={1920} height={1080} />
      <Composition id="NKCh03" component={NKCh03} durationInFrames={1032} fps={30} width={1920} height={1080} />
      <Composition id="NKCh04" component={NKCh04} durationInFrames={969} fps={30} width={1920} height={1080} />
      <Composition id="NKCh05" component={NKCh05} durationInFrames={1067} fps={30} width={1920} height={1080} />
      <Composition id="NKCh06" component={NKCh06} durationInFrames={1006} fps={30} width={1920} height={1080} />
      <Composition id="NKCh07" component={NKCh07} durationInFrames={1032} fps={30} width={1920} height={1080} />
      <Composition id="NKCh08" component={NKCh08} durationInFrames={915} fps={30} width={1920} height={1080} />
      <Composition id="NKCh09" component={NKCh09} durationInFrames={935} fps={30} width={1920} height={1080} />
      <Composition id="NKCh10" component={NKCh10} durationInFrames={1064} fps={30} width={1920} height={1080} />
      <Composition id="NKCh11" component={NKCh11} durationInFrames={946} fps={30} width={1920} height={1080} />
      <Composition id="NKCh12" component={NKCh12} durationInFrames={1367} fps={30} width={1920} height={1080} />
      <Composition
        id="DeckScene"
        component={Scene4}
        durationInFrames={188}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="GalleryChapterCard"
        component={() => (
          <div style={{position: 'absolute', inset: 0, backgroundColor: '#0B0F19'}}>
            <ChapterCard
              number="01"
              kick="CHAPTER 01 · THE HOOK"
              title={[
                {text: 'THE'},
                {text: 'MEETING'},
                {text: 'WHERE'},
                {text: 'THEY'},
                {text: 'LAUGHED', accent: true},
              ]}
              era="2000 · DALLAS"
              variant="wipe"
            />
          </div>
        )}
        durationInFrames={75}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GalleryTimeline"
        component={TimelineDemo}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GalleryChartFill"
        component={ChartFillDemo}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PresetGallery"
        component={PresetGallery}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
