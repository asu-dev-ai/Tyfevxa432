// Build the V6 mixer map (absolute film times) from the per-chapter Beat
// registries. Bundles beats.ts + beats_chNN.ts with the repo's esbuild into a
// single CJS file, loads it, offsets each beat by its chapter start, and
// writes the JSON the vendored mixer eats. Silent beats (file:null) are NOT
// emitted — they are counted for the completeness audit instead (printed +
// written to the audit file beside the map).
import {execFileSync} from 'node:child_process';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const tmp = mkdtempSync(join(tmpdir(), 'v6beats-'));

const names = [];
for (let n = 2; n <= 14; n++) names.push(`ch${String(n).padStart(2, '0')}`);
const entry = join(tmp, 'entry.ts');
writeFileSync(entry, [
  `import {BEATS} from ${JSON.stringify(join(here, 'beats.ts'))};`,
  ...names.map((k) => `import {BEATS_${k.toUpperCase()}} from ${JSON.stringify(join(here, `beats_${k}.ts`))};`),
  `export const ALL = {BEATS, ${names.map((k) => `BEATS_${k.toUpperCase()}`).join(', ')}};`,
].join('\n'));
const bundle = join(tmp, 'bundle.cjs');
execFileSync(join(root, 'node_modules', '.bin', 'esbuild'), [
  entry, '--bundle', '--platform=node', '--format=cjs', `--outfile=${bundle}`,
], {stdio: 'inherit'});
const {ALL} = createRequire(import.meta.url)(bundle);

const STARTS = {
  ch01: 0.0, ch02: 32.68, ch03: 65.64, ch04: 98.32, ch05: 134.56, ch06: 165.32,
  ch07: 199.08, ch08: 229.28, ch09: 267.32, ch10: 299.88, ch11: 329.12,
  ch12: 358.4, ch13: 391.56, ch14: 430.36,
};
const all = {...ALL.BEATS};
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
        duck: true, scene: key, event: b.element, note: b.note ?? '',
      });
    }
    audit.push({scene: key, tLocal: b.t, tAbs: abs, element: b.element, file: b.file, silentReason: b.silentReason ?? null});
  }
}
events.sort((a, b) => a.t - b.t);
const outDir = join(here, '..', '..', '..', '..', 'netflix_story', 'full', 'v6');
writeFileSync(join(outDir, 'sfx-map-v6.json'), JSON.stringify({events}, null, 1));
writeFileSync(join(outDir, 'sfx-audit-v6.json'), JSON.stringify(audit, null, 1));
const silent = audit.filter((a) => !a.file);
console.log(`events: ${events.length} | elements audited: ${audit.length} | silent: ${silent.length}`);
for (const s of silent) console.log(`  SILENT ${s.scene} @${s.tAbs}s — ${s.element} :: ${s.silentReason}`);
