import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const FRAMES = {s1c: 200, s2c: 560, s7c: 2250};
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/youtube-agent-skill-short/index.tsx'), onProgress: () => {}});
const comp = await selectComposition({serveUrl, id: 'YoutubeAgentSkillShort', inputProps: {}});
for (const [k, f] of Object.entries(FRAMES)) {
  await renderStill({composition: comp, serveUrl, frame: f, output: `/home/hatch/workspace/youtube_agent_skill_short/qc/stills/pre_${k}.jpg`, imageFormat: 'jpeg', jpegQuality: 88});
  console.log('still', k, f);
}
console.log('DONE');
