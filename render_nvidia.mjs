// Render GtaShort to JPEG frames via renderFrames (no ffmpeg shared-memory
// pipe — that pipe dies under memory contention). Slices of 150 frames,
// per-slice retries, resume = skip slices fully on disk.
// Gate: refuses to start while another chrome/node render is active.
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
import path from 'node:path';

const OUT = '/home/hatch/workspace/nvidia_story/short/frames';
mkdirSync(OUT, {recursive: true});
const TOTAL = 1188;
const SLICE = 150;
const fname = (f) => path.join(OUT, `f${String(f).padStart(4, '0')}.jpg`);
const sliceDone = (a, b) => {
  for (let f = a; f <= b; f++) if (!existsSync(fname(f))) return false;
  return true;
};

// --- machine-sharing gate: wait until no other render is running ---
const otherRenderRunning = () => {
  // Signal = a chrome-headless-shell process. This gate runs BEFORE our own
  // bundling/browser starts, so any headless chrome present belongs to
  // another production's render. (Matching the word "remotion" false-positives
  // on shell command lines that merely contain the workspace path.)
  try {
    // NOTE: bracket trick — a plain pattern would match this check's own shell
    // command line (which contains the pattern text) and deadlock the gate.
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
  entryPoint: path.resolve('/home/hatch/workspace/remotion_system/src/productions/nvidia-short/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'NvidiaShort', inputProps: {}});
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
