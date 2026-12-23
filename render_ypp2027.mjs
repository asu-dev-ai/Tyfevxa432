// Render YppShort2027 to JPEG frames via renderFrames (no ffmpeg shared-memory
// pipe — that pipe dies under memory contention). Slices of 120 frames,
// per-slice retries, resume = skip slices fully on disk. Concurrency 1.
// Gate: refuses to start while another chrome/node render is active.
// TMPDIR=~/workspace/.tmp (set by caller).
// NOTE: render_ypp.mjs is the OLD ypp-short (30 fps) script — do not touch it.
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
import path from 'node:path';

const OUT = '/home/hatch/workspace/ypp_2027_short/frames';
mkdirSync(OUT, {recursive: true});
const TOTAL = 3300;
const SLICE = 120;
const fname = (f) => path.join(OUT, `f${String(f).padStart(4, '0')}.jpg`);
const sliceDone = (a, b) => {
  for (let f = a; f <= b; f++) if (!existsSync(fname(f))) return false;
  return true;
};

const otherRenderRunning = () => {
  try {
    const out = execSync("pgrep -af 'chrome-headless[-]shell' || true", {encoding: 'utf8'}).trim();
    return out.length > 0 ? out.split('\n')[0] : null;
  } catch {
    return null;
  }
};
for (let wait = 0; wait < 240; wait++) {
  const other = otherRenderRunning();
  if (!other) break;
  if (wait === 0) console.log('another render seems active, waiting...\n' + other);
  await new Promise((r) => setTimeout(r, 30000));
  if (wait === 239) {
    console.error('GATE TIMEOUT: other render still active after 120 min; exiting without rendering.');
    process.exit(3);
  }
}

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/ypp-short-2027/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'YppShort2027', inputProps: {}});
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
