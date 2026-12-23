// Render CharacterFixDemo to JPEG frames via renderFrames, sliced, resumable.
// Same pattern as render_anim_demo.mjs.
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const OUT = '/home/hatch/workspace/remotion_system/character_fix_frames';
mkdirSync(OUT, {recursive: true});
const TOTAL = 810;
const SLICE = 135;
const fname = (f) => path.join(OUT, `f${String(f).padStart(4, '0')}.jpg`);
const sliceDone = (a, b) => {
  for (let f = a; f <= b; f++) if (!existsSync(fname(f))) return false;
  return true;
};

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/character-fix-demo/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'CharacterFixDemo', inputProps: {}});
console.log('composition ok:', composition.id, composition.durationInFrames, composition.width + 'x' + composition.height);

for (let a = 0; a < TOTAL; a += SLICE) {
  const b = Math.min(a + SLICE - 1, TOTAL - 1);
  if (sliceDone(a, b)) {
    console.log(`slice ${a}-${b} already complete, skip`);
    continue;
  }
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      await renderFrames({
        composition,
        serveUrl,
        frameRange: [a, b],
        imageFormat: 'jpeg',
        jpegQuality: 92,
        concurrency: 1,
        outputDir: null,
        inputProps: {},
        onStart: () => {},
        onFrameUpdate: () => {},
        onFrameBuffer: (buffer, frame) => {
          writeFileSync(fname(frame), buffer);
        },
      });
      break;
    } catch (e) {
      console.error(`slice ${a}-${b} attempt ${attempt} failed:`, e.message || e);
      if (attempt === 8) throw e;
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  console.log(`slice ${a}-${b} done`);
}
console.log('ALL FRAMES DONE');
