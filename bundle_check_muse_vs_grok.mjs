import {bundle} from '@remotion/bundler';
import {selectComposition} from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/muse-vs-grok-long/index.tsx'), onProgress: () => {}});
const c = await selectComposition({serveUrl, id: 'MuseVsGrokLong', inputProps: {}});
console.log('composition ok:', c.id, c.durationInFrames, c.width + 'x' + c.height, 'fps', c.fps);
