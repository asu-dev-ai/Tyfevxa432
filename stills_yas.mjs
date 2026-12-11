import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
// scene midpoints (frames @60fps): S1 ~2.0s, S2 ~6.8s, S3 ~12.5s, S4 ~17.8s, S5 ~23.5s, S6 ~30.3s, S7 ~37.5s
const FRAMES = {s1: 120, s2: 410, s3: 750, s4: 1070, s5: 1410, s6: 1820, s7: 2250};
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/youtube-agent-skill-short/index.tsx'), onProgress: () => {}});
const comp = await selectComposition({serveUrl, id: 'YoutubeAgentSkillShort', inputProps: {}});
for (const [k, f] of Object.entries(FRAMES)) {
  await renderStill({composition: comp, serveUrl, frame: f, output: `/home/hatch/workspace/youtube_agent_skill_short/qc/stills/pre_${k}.jpg`, imageFormat: 'jpeg', jpegQuality: 88});
  console.log('still', k, f);
}
console.log('ALL STILLS DONE');
