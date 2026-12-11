import {bundle} from '@remotion/bundler';
import {selectComposition} from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/youtube-agent-skill-short/index.tsx'), onProgress: () => {}});
const c = await selectComposition({serveUrl, id: 'YoutubeAgentSkillShort', inputProps: {}});
console.log('composition ok:', c.id, c.durationInFrames, c.width + 'x' + c.height, 'fps', c.fps);
