// Bundle-only validation for YppShort2027: no chrome, no render. Exits 0 if the
// composition resolves with the expected duration/dimensions.
import {bundle} from '@remotion/bundler';
import {selectComposition} from '@remotion/renderer';
import path from 'node:path';

const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/ypp-short-2027/index.tsx'),
  onProgress: () => {},
});
const comp = await selectComposition({serveUrl, id: 'YppShort2027', inputProps: {}});
console.log('composition ok:', comp.id, comp.durationInFrames, comp.width + 'x' + comp.height, comp.fps + 'fps');
if (comp.durationInFrames !== 3300 || comp.width !== 1080 || comp.height !== 1920 || comp.fps !== 60) {
  console.error('MISMATCH — expected 3300 frames, 1080x1920, 60fps');
  process.exit(1);
}
