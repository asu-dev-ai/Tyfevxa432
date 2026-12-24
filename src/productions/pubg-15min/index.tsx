import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Pubg15, Pubg15Qc, QC_TOTAL_FRAMES} from './Pubg15';
import {TOTAL_FRAMES} from './data';

// Standalone entry (pubg-test-v7 pattern) — GitHub sliced render isi se:
//   npx remotion render src/productions/pubg-15min/index.tsx Pubg15 out.mp4 --frames=0-899
// Asli 15-min data aane par TOTAL_FRAMES data.ts se khud badhega (27000f).
const Root: React.FC = () => (<>
  <Composition id="Pubg15" component={Pubg15} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080}/>
  <Composition id="Pubg15Qc" component={Pubg15Qc} durationInFrames={QC_TOTAL_FRAMES} fps={30} width={1920} height={1080}/>
</>);
registerRoot(Root);
