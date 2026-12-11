// Render YoutubeAgentSkillLong to JPEG frames via renderFrames (no ffmpeg shared-memory
// pipe — that pipe dies under memory contention). Slices of 120 frames,
// per-slice retries, resume = skip slices fully on disk. Concurrency 1.
// Gate: refuses to start while another chrome/node render is active.
// TMPDIR=~/workspace/.tmp (set by caller).
// Total frames read from ~/workspace/youtube_agent_skill_short/build/frames_total_long.txt
// (written by the VO agent after measuring the finished VO); default 18428.
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
import path from 'node:path';

const OUT = '/home/hatch/workspace/youtube_agent_skill_short/frames_long';
mkdirSync(OUT, {recursive: true});
let TOTAL = 18428;
try {
  TOTAL = parseInt(readFileSync('/home/hatch/workspace/youtube_agent_skill_short/build/frames_total_long.txt', 'utf8').trim(), 10);
} catch {
  console.log('frames_total_long.txt not found, defaulting to 18428');
}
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
  entryPoint: path.resolve('/home/hatch/workspace/remotion_project/src/productions/youtube-agent-skill-long/index.tsx'),
  onProgress: () => {},
});
const composition = await selectComposition({serveUrl, id: 'YoutubeAgentSkillLong', inputProps: {}});
console.log('composition ok:', composition.id, composition.durationInFrames, composition.width + 'x' + composition.height);
if (composition.durationInFrames !== TOTAL) {
  console.error(`MISMATCH: composition duration ${composition.durationInFrames} != TOTAL ${TOTAL}; abort`);
  process.exit(4);
}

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
