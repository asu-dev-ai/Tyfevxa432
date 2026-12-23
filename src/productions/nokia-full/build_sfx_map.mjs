// Build the V3 mixer map (absolute film times) from the per-chapter Beat
// registries. Bundles beats_chNN.ts with the repo's esbuild, offsets each beat
// by its chapter start, and writes the JSON the vendored mixer eats. Silent
// beats (file:null) are NOT emitted — they are counted for the completeness
// audit instead (printed + written to the audit file beside the map).
import {execFileSync} from 'node:child_process';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const tmp = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'v3beats-'));

const names = [];
for (let n = 1; n <= 12; n++) names.push(`ch${String(n).padStart(2, '0')}`);
const entry = join(tmp, 'entry.ts');
writeFileSync(entry, [
  ...names.map((k) => `import {BEATS_${k.toUpperCase()}} from ${JSON.stringify(join(here, `beats_${k}.ts`))};`),
  `export const ALL = {${names.map((k) => `BEATS_${k.toUpperCase()}`).join(', ')}};`,
].join('\n'));
const bundle = join(tmp, 'bundle.cjs');
execFileSync(join(root, 'node_modules', '.bin', 'esbuild'), [
  entry, '--bundle', '--platform=node', '--format=cjs', `--outfile=${bundle}`,
], {stdio: 'inherit'});
const {ALL} = createRequire(import.meta.url)(bundle);

const STARTS = {
  ch01: 0.0, ch02: 30.88, ch03: 61.12, ch04: 95.52, ch05: 127.84, ch06: 163.4,
  ch07: 196.92, ch08: 231.32, ch09: 261.84, ch10: 293.0, ch11: 328.48,
  ch12: 360.0,
};
const all = {};
for (const k of names) all[k] = ALL[`BEATS_${k.toUpperCase()}`];

const events = [];
const audit = [];
for (const [key, beats] of Object.entries(all)) {
  if (!beats) throw new Error(`missing beats for ${key}`);
  for (const b of beats) {
    const abs = +(STARTS[key] + b.t).toFixed(3);
    if (b.file) {
      events.push({
        t: abs, file: b.file, gain: b.gain,
        ...(b.atempo ? {atempo: b.atempo} : {}),
        // Ducking (user, 2026-12-06): the mixer sidechains the SFX bus under
        // the VO — except the closing-question tail (abs >= 397.5s), which is
        // VO-free and must ride at full, natural level.
        duck: abs < 397.5, scene: key, event: b.element, note: b.note ?? '',
      });
    }
    audit.push({scene: key, tLocal: b.t, tAbs: abs, element: b.element, file: b.file, silentReason: b.silentReason ?? null});
  }
}
events.sort((a, b) => a.t - b.t);
const outDir = join(here, '..', '..', '..', '..', 'nokia_story', 'full', 'v3');
writeFileSync(join(outDir, 'sfx-map-v3.json'), JSON.stringify({events}, null, 1));
writeFileSync(join(outDir, 'sfx-audit-v3.json'), JSON.stringify(audit, null, 1));
const silent = audit.filter((a) => !a.file);
console.log(`events: ${events.length} | elements audited: ${audit.length} | silent: ${silent.length}`);
for (const s of silent) console.log(`  SILENT ${s.scene} @${s.tAbs}s — ${s.element} :: ${s.silentReason}`);
