import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
// chapter midpoints (frames @60fps) from measured VO spans:
// c0 0-11.4, c1 11.7-42.3, c2 42.6-82.0, c3 82.4-111.4, c4 111.7-173.3,
// c5 173.7-200.5, c6 200.8-235.8, c7 236.1-263.7, c8 264.1-288.0, c9 288.3-306.8
const FRAMES = {c1: 1620, c6b: 14000, c7: 15000};
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/youtube-agent-skill-long/index.tsx'), onProgress: () => {}});
const comp = await selectComposition({serveUrl, id: 'YoutubeAgentSkillLong', inputProps: {}});
for (const [k, f] of Object.entries(FRAMES)) {
  await renderStill({composition: comp, serveUrl, frame: f, output: `/home/hatch/workspace/youtube_agent_skill_short/qc/stills_long/pre_${k}.jpg`, imageFormat: 'jpeg', jpegQuality: 88});
  console.log('still', k, f);
}
console.log('ALL STILLS DONE');
