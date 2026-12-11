#!/usr/bin/env node
// mix-sfx.mjs — mix a silent render + voiceover + an SFX map into the final film.
//
// The house mix (references/sfx.md): the voiceover is primary; every SFX sits on a bus that is
// sidechain-ducked by the VO, so a sound never fights a word; the finished mix is loudness-
// normalised to the format target. No background music, ever — this tool has no music input.
//
// Usage:
//   node tools/sfx/mix-sfx.mjs --video silent.mp4 --vo vo.mp3 --map sfx-map.json --out final.mp4
//                              [--target shorts|long] [--sfx-root <dir>] [--report]
//
// Targets: shorts = -14 LUFS / -1.0 dBTP (YouTube Shorts & social), long = -16 LUFS / -1.0 dBTP
// (long-form documentary; YouTube normalises playback either way — the long target keeps more
// dynamic range for quiet passages). Ducking: sidechaincompress threshold 0.02, ratio 8,
// attack 20 ms, release 350 ms (the values the Netflix Short shipped with).
//
// The map is the JSON written by tools/sfx/plan-sfx.mjs (or hand-written to the same shape):
//   { "events": [{ "t": 4.72, "file": "synth/stamp_thud.wav", "gain": 0.9,
//                  "atempo": 0.55 (optional), "duck": true (default), "event": "stamp" }] }
// File paths resolve: absolute → as-is; "synth/…" / "kenney/…" → under --sfx-root (or the map's
// own sfxRoot); anything else → relative to the map file's directory.
// Zero dependencies (Node 20+); needs ffmpeg on PATH. --report prints the measured integrated
// loudness + true peak of the result (ffmpeg loudnorm in analysis mode is not used; the numbers
// come from a volumedetect/ebur128 pass summarised by ffmpeg's loudnorm printout on a dry run).

import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const video = opt('--video'), vo = opt('--vo'), mapPath = opt('--map'), out = opt('--out');
const targetName = (opt('--target') || 'shorts').toLowerCase();
const TARGETS = { shorts: { I: -14, TP: -1.0, LRA: 11 }, long: { I: -16, TP: -1.0, LRA: 13 } };
const target = TARGETS[targetName];
if (!video || !vo || !mapPath || !out || !target) {
  console.error('usage: node tools/sfx/mix-sfx.mjs --video <silent.mp4> --vo <vo.mp3> --map <sfx-map.json> --out <final.mp4> [--target shorts|long] [--sfx-root <dir>] [--report]');
  process.exit(2);
}
const map = JSON.parse(readFileSync(mapPath, 'utf8'));
const mapDir = dirname(resolve(mapPath));
const sfxRoot = opt('--sfx-root') || map.sfxRoot || resolve(mapDir, '..', '..', 'assets', 'sfx');
const resolveFile = (f) => {
  if (isAbsolute(f)) return f;
  if (/^(synth|kenney)\//.test(f)) return join(sfxRoot, f);
  return join(mapDir, f);
};
const events = (map.events || []).map((e) => ({ ...e, path: resolveFile(e.file), duck: e.duck !== false }));
if (!events.length) { console.error('map has no events — nothing to mix (a silent SFX layer is a finding; check the map)'); process.exit(2); }

const inputs = ['-i', video, '-i', vo];
for (const e of events) inputs.push('-i', e.path);

const fc = ['[1:a]aresample=48000,asplit=2[vo][vosc]'];
const duckLabels = [], dryLabels = [];
events.forEach((e, i) => {
  let chain = `[${i + 2}:a]aresample=48000`;
  if (e.atempo) {
    // ffmpeg's atempo floor is 0.5 per stage: split into n equal stages of
    // atempo^(1/n) so EVERY stage is >= 0.5. (The old sqrt loop pushed a
    // sub-0.5 first stage whenever atempo < 0.25 — e.g. 0.216 -> stage 0.465 —
    // which ffmpeg rejects; fixed during the V6 mix, 2026-12-06.)
    if (e.atempo < 0.5) {
      const n = Math.ceil(Math.log(e.atempo) / Math.log(0.5));
      const s = Math.pow(e.atempo, 1 / n);
      chain += Array.from({length: n}, () => `,atempo=${s.toFixed(3)}`).join('');
    } else {
      chain += `,atempo=${e.atempo}`;
    }
  }
  const ms = Math.round(e.t * 1000);
  chain += `,volume=${e.gain ?? 0.5},adelay=${ms}|${ms}[s${i}]`;
  fc.push(chain);
  (e.duck ? duckLabels : dryLabels).push(`[s${i}]`);
});
const buses = ['[vo]'];
if (duckLabels.length) {
  fc.push(`${duckLabels.join('')}amix=inputs=${duckLabels.length}:normalize=0[sfxbus]`);
  fc.push('[sfxbus][vosc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=350[ducked]');
  buses.push('[ducked]');
}
if (dryLabels.length) {
  fc.push(`${dryLabels.join('')}amix=inputs=${dryLabels.length}:normalize=0[sfxdry]`);
  buses.push('[sfxdry]');
}
fc.push(`${buses.join('')}amix=inputs=${buses.length}:normalize=0,loudnorm=I=${target.I}:TP=${target.TP}:LRA=${target.LRA}[aout]`);

const cmd = ['ffmpeg', '-y', '-v', 'error', ...inputs,
  '-filter_complex', fc.join(';'),
  '-map', '0:v', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart', out];
console.log(`mix-sfx: ${events.length} events (${duckLabels.length} ducked, ${dryLabels.length} dry), target ${targetName} (${target.I} LUFS / ${target.TP} dBTP)`);
const r = spawnSync(cmd[0], cmd.slice(1), { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`mix-sfx: wrote ${out}`);

if (args.includes('--report')) {
  const p = spawnSync('ffmpeg', ['-i', out, '-map', '0:a', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = /\{[^}]*"input_i"[^}]*\}/s.exec(p.stderr || '');
  if (m) {
    const j = JSON.parse(m[0]);
    console.log(`measured: integrated ${j.input_i} LUFS, true peak ${j.input_tp} dBTP, LRA ${j.input_lra} LU`);
  } else console.log('measured: (loudnorm analysis unavailable)');
}
