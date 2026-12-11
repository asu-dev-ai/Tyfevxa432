// Render MrBeastFullFilm to JPEG frames via renderFrames (no ffmpeg shared-memory
// pipe — that pipe dies under memory contention). Slices of 120 frames,
// per-slice retries, resume = skip slices fully on disk. Concurrency 1.
// Gate: refuses to start while another chrome/node render is active.
// TMPDIR=~/workspace/.tmp (set by caller).
// TOTAL comes from the composition's durationInFrames (set in index.tsx from
// MRBEAST_FULL_FRAMES — update that constant after the VO re-concatenation;
// do NOT hardcode a frame count here).
// DO NOT RUN until the demo v2 gate has passed (watchdog current.json shows
// "MrBeast Hook demo 10s v2" status done AND the fixed demo MP4 exists), the
// 3 VO passages are re-recorded, the SFX stems are rebuilt, and the bundle
// verifies (see ~/workspace/mrbeast_film/build/FULLFILM_BUILD.md).
// Register with the watchdog BEFORE starting (name "MrBeast full film").
// Expected render time is many hours (~30k frames) — normal on this machine;
// the watchdog restarts it on crash and reports every 15 min.
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
import path from 'node:path';

const OUT = '/home/hatch/workspace/mrbeast_film/frames_full';
mkdirSync(OUT, {recursive: true});
const SLICE = 120;
const fname = (f) => path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`);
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
for (let wait = 0; wait < 60; wait++) {
  const other = otherRenderRunning();
  if (!other) break;
  if (wait === 0) console.log('another render seems active, waiting...\n' + other);
  await new Promise((r) => setTimeout(r, 30000));
  if (wait === 59) {
    console.error('GATE TIMEOUT: other render still active after 30 min; exiting without rendering.');
    process.exit(3);
  }
}

console.log('bundling...');
const serveUrl = await bundle({
  entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/mrbeast-fullfilm/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'MrBeastFullFilm', inputProps: {}});
console.log('composition ok:', composition.id, composition.durationInFrames, composition.width + 'x' + composition.height);
const TOTAL = composition.durationInFrames;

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
