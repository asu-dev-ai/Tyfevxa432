// Resumable sliced frame renderer for DancingPlagueReel.
// Usage: node render_dp.mjs <framesDir> <totalFrames> [sliceSize]
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import {existsSync, mkdirSync, readdirSync} from 'node:fs';

const OUT = process.argv[2];
const TOTAL = Number(process.argv[3]);
const SLICE = Number(process.argv[4] || 150);
mkdirSync(OUT, {recursive: true});

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/index.ts'),
  onProgress: () => {},
});
const comp = await selectComposition({serveUrl, id: 'DancingPlagueReel', inputProps: {}});
console.log('composition:', comp.id, comp.durationInFrames, 'frames');

const onDisk = (a, b) => {
  for (let f = a; f <= b; f++) {
    if (!existsSync(path.join(OUT, `element-${String(f).padStart(6, '0')}.jpeg`))) return false;
  }
  return true;
};

for (let start = 0; start < TOTAL; start += SLICE) {
  const end = Math.min(start + SLICE - 1, TOTAL - 1);
  if (onDisk(start, end)) {
    console.log(`slice ${start}-${end} already complete, skipping`);
    continue;
  }
  console.log(`rendering slice ${start}-${end} ...`);
  await renderFrames({
    composition: comp,
    serveUrl,
    outputDir: OUT,
    inputProps: {},
    imageFormat: 'jpeg',
    scale: 1,
    everyNthFrame: 1,
    frameRange: [start, end],
    concurrency: 1,
    onBrowserLog: () => {},
    onStart: () => {},
    onFrameUpdate: () => {},
  });
  console.log(`slice ${start}-${end} done (${readdirSync(OUT).length} files)`);
}
console.log('ALL DONE');
