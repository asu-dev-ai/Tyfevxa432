// Render one Nokia V3 chapter composition to JPEG frames via renderFrames
// (no ffmpeg shared-memory pipe — that pipe dies under memory contention on
// this machine). Slices of 150 frames, per-slice retries, resume = skip
// slices fully on disk. NEVER run two of these at once.
// Usage: cd ~/workspace/remotion_system && TMPDIR=~/workspace/.tmp node \
//   ~/workspace/nokia_story/full/v3/render_chapter.mjs NKCh01 926
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const COMP = process.argv[2];
const TOTAL = parseInt(process.argv[3], 10);
if (!COMP || !TOTAL) { console.error('usage: render_chapter.mjs <compId> <totalFrames>'); process.exit(2); }
const OUT = `/home/hatch/workspace/nokia_story/full/v3/frames/${COMP}`;
mkdirSync(OUT, {recursive: true});
const SLICE = 150;
const fname = (f) => path.join(OUT, `f${String(f).padStart(4, '0')}.jpg`);
const sliceDone = (a, b) => {
  for (let f = a; f <= b; f++) if (!existsSync(fname(f))) return false;
  return true;
};

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/index.ts'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: COMP, inputProps: {}});
console.log('composition ok:', composition.id, composition.durationInFrames, composition.width, 'x', composition.height);
if (composition.durationInFrames !== TOTAL) {
  console.log(`WARNING: composition has ${composition.durationInFrames} frames, expected ${TOTAL}`);
}

for (let a = 0; a < TOTAL; a += SLICE) {
  const b = Math.min(a + SLICE - 1, TOTAL - 1);
  if (sliceDone(a, b)) { console.log(`slice ${a}-${b} already complete, skip`); continue; }
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      await renderFrames({
        composition, serveUrl, frameRange: [a, b],
        imageFormat: 'jpeg', jpegQuality: 92, concurrency: 1,
        outputDir: null, inputProps: {}, onStart: () => {}, onFrameUpdate: () => {},
        onFrameBuffer: (buffer, frame) => { writeFileSync(fname(frame), buffer); },
      });
    } catch (e) {
      console.log(`slice ${a}-${b} attempt ${attempt} error: ${String(e && e.message).slice(0, 160)}`);
    }
    if (sliceDone(a, b)) break;
    console.log(`slice ${a}-${b} attempt ${attempt} incomplete, retrying after pause`);
    await new Promise((r) => setTimeout(r, 8000));
  }
  let n = 0;
  for (let f = a; f <= b; f++) if (existsSync(fname(f))) n++;
  console.log(`slice ${a}-${b}: ${n}/${b - a + 1} frames on disk`);
}
console.log('ALL SLICES DONE');
