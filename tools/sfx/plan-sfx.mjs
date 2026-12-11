#!/usr/bin/env node
// plan-sfx.mjs — draft an SFX map for a production from its script + measured beat timings.
//
// The placement rule is scene-driven (references/sfx.md): a sound exists only where the finished
// picture implies it. This tool does the mechanical half — it reads the script's beats (house
// format: `VO:` / `VIS:` / `SFX:` lines under chapter or scene headings), scans the VIS/SFX text
// for audible events from the taxonomy, and drafts one event per mention, placed inside the
// beat's measured window in mention order. The producer's half stays human: read the draft,
// delete what the picture does not earn, retime to the exact frame, set gains. A draft with an
// event the scene does not justify is a bug in the draft, not a quota to fill.
//
// Inputs:
//   --script <script.md>     house-format script (VO:/VIS:/SFX: lines). Beats = one per VO line.
//   --timings <timings.json> [{ "beat": "S1", "start": 0.0, "duration": 5.83 }, ...] — measured
//                            VO windows, one per beat, in script order. Beat ids are matched to
//                            headings when the script uses `**S1 — …**`-style scene markers,
//                            otherwise beats are numbered in order.
//   --sfx-root <dir>         where the vendored pack lives (default: assets/sfx in this repo)
// Outputs:
//   --out <SFX_MAP.md>       human map (same table shape as a hand-written SFX_MAP.md)
//   --json <sfx-map.json>    machine map for tools/sfx/mix-sfx.mjs
// Zero dependencies (Node 20+). Exit 0 always unless inputs are unreadable — a sparse draft is a
// finding (the scenes may genuinely be quiet), not a failure.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const scriptPath = opt('--script');
const timingsPath = opt('--timings');
if (!scriptPath || !timingsPath) {
  console.error('usage: node tools/sfx/plan-sfx.mjs --script <script.md> --timings <timings.json> [--out SFX_MAP.md] [--json sfx-map.json] [--sfx-root <dir>]');
  process.exit(2);
}
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const sfxRoot = opt('--sfx-root') || join(repoRoot, 'assets', 'sfx');

// ---- the event rules: VIS/SFX wording -> taxonomy event -> pack file(s) + default gain ----
// `layer` files play at the same timestamp under the primary (the professional technique:
// synth transient + recorded body). Gains are bus gains before ducking; VO stays primary.
const RULES = [
  { id: 'count_up',    re: /\bcounts? up|counting up|counter (rises|rising|ticks up)|rolls? up\b/i, files: ['synth/count_up.wav'], gain: 0.5, note: 'counter rising — retime with atempo so the tick train spans the count' },
  { id: 'count_down',  re: /\bcounts? down|counting down|counter (falls|falling|drops)\b/i, files: ['synth/count_down.wav'], gain: 0.5, note: 'counter falling' },
  { id: 'chart_up',    re: /\b(chart|line|graph) (draws?|climbs?|rises?|grows?) up|growth line|rising chart\b/i, files: ['synth/chart_up.wav'], gain: 0.5, note: 'chart climbing — align the glissando to the draw' },
  { id: 'chart_down',  re: /\b(chart|line|graph) (crashes|falls|drops|dives)|crash(ing)? chart\b/i, files: ['synth/chart_down.wav'], gain: 0.5, note: 'chart crashing' },
  { id: 'trend_up',    re: /\b(counter|number|figure|total) (rises|lands|grows)\b|trend.?up/i, files: ['synth/trend_up.wav'], gain: 0.5, note: 'short rising figure' },
  { id: 'trend_down',  re: /\b(counter|number|figure|total) (falls|drops)\b|trend.?down/i, files: ['synth/trend_down.wav'], gain: 0.5, note: 'short falling figure' },
  { id: 'stamp',       re: /\bstamp(s|ed|ing)?\b|slams? (in|on|down)\b/i, files: ['synth/stamp_thud.wav', 'kenney/impact_soft_heavy.ogg'], gain: 0.9, layerGain: 0.35, note: 'stamp/impact — synth thud + recorded body, layered' },
  { id: 'error',       re: /\breject(ed|s)?\b|refus(al|ed|es)\b|said no\b|denied\b|wrong\b/i, files: ['synth/error.wav'], gain: 0.5, note: 'the refusal/wrong beat — layer just after the stamp, never a harsh buzzer' },
  { id: 'flip',        re: /\bflips?\b|calendar card|page turn|card turns?\b/i, files: ['synth/flip.wav'], gain: 0.7, note: 'page/card/calendar flip' },
  { id: 'typing',      re: /\btyp(es|ing|ed)\b|typewriter|keyboard\b/i, files: ['synth/typing.wav'], gain: 0.5, note: 'typing — align to the type-on duration' },
  { id: 'click',       re: /\bclicks?\b|cursor\b.*\bclick|presses? (the )?(button|play)\b/i, files: ['kenney/click_mouse.ogg'], gain: 0.8, note: 'UI click (Kenney CC0)' },
  { id: 'paper',       re: /\benvelope\b.*\b(travels?|rides?|flies|departs?|slides?)\b|paper (slide|slides)|receipt\b/i, files: ['synth/paper_slide.wav'], gain: 0.55, note: 'paper/envelope movement' },
  { id: 'pop',         re: /\bpops? (in|up|on)\b|pops?\b.*\blands?\b|lands? with a pop\b/i, files: ['synth/pop.wav'], gain: 0.6, note: 'element pops in / value lands' },
  { id: 'sparkle',     re: /\bsparkle|arcs? land|crown\b.*\b(draws?|completes?|finishes)\b|lights? up\b/i, files: ['synth/sparkle.wav', 'kenney/notification_glass.ogg'], gain: 0.45, layerGain: 0.3, note: 'arrival shimmer — synth bells + recorded glass, layered' },
  { id: 'riser',       re: /\briser|explodes?|reveals?|builds? (up|into)|swells?\b/i, files: ['synth/riser.wav'], gain: 0.5, note: 'build into a reveal — start it before the reveal lands' },
  { id: 'whoosh',      re: /\bwhoosh|whip|transition|cut (to|into)|flies (in|out|off)|slides? (in|out|off)\b/i, files: ['synth/whoosh.wav'], gain: 0.55, note: 'transition/movement whoosh — use whoosh_big/whoosh_up/sweep_down variants by direction' },
  { id: 'done',        re: /\bdone\b|deal (closes|closed|is done)|success|achieved|completes? the\b/i, files: ['synth/done_chime.wav'], gain: 0.65, note: 'completion — interface chime, NOT a musical sting' },
  { id: 'shutter',     re: /\bshutter|photo(graph)? (taken|flash)|camera flash\b/i, files: ['synth/shutter.wav'], gain: 0.6, note: 'camera shutter' },
  { id: 'notification',re: /\bnotification|alert|ding|message arrives\b/i, files: ['synth/notification.wav'], gain: 0.5, note: 'notification' },
];

// ---- parse the script into beats ------------------------------------------------------------
const text = readFileSync(scriptPath, 'utf8');
const beats = [];
let heading = '(no heading)';
for (const line of text.split('\n')) {
  const h = /^\s*(?:#{1,4}\s+|\*\*)(.+?)(?:\*\*)?\s*$/.exec(line);
  if (h && !/^VO:|^VIS:|^SFX:/.test(line)) heading = h[1].trim();
  const vo = /^VO:\s*(.*)/.exec(line);
  if (vo && vo[1].trim()) beats.push({ heading, vo: vo[1].trim(), vis: '', sfx: '' });
  const vis = /^VIS:\s*(.*)/.exec(line);
  if (vis && beats.length) beats[beats.length - 1].vis += ' ' + vis[1].trim();
  const sfx = /^SFX:\s*(.*)/.exec(line);
  if (sfx && beats.length) beats[beats.length - 1].sfx += ' ' + sfx[1].trim();
}
if (!beats.length) { console.error('no VO: beats found in ' + scriptPath); process.exit(2); }

const timings = JSON.parse(readFileSync(timingsPath, 'utf8'));
if (timings.length !== beats.length) {
  console.error(`timings has ${timings.length} windows but the script has ${beats.length} beats — they must line up 1:1, in order`);
  process.exit(2);
}

// ---- draft the events ------------------------------------------------------------------------
const events = [];
const perBeat = [];
beats.forEach((b, i) => {
  const win = timings[i];
  const hay = `${b.vis} ${b.sfx}`;
  const found = [];
  for (const rule of RULES) {
    const m = rule.re.exec(hay);
    if (m) found.push({ rule, at: m.index });
  }
  found.sort((a, b2) => a.at - b2.at);
  const placed = found.map((f, j) => {
    // spread mentions across the window in order: first at +8%, then evenly; producer retimes.
    const t = win.start + win.duration * (found.length === 1 ? 0.35 : 0.08 + (0.8 * j) / Math.max(1, found.length - 1));
    const evs = f.rule.files.map((file, k) => ({
      t: Math.round(t * 100) / 100,
      event: f.rule.id + (k ? ':layer' : ''),
      file,
      gain: k ? (f.rule.layerGain ?? Math.round(f.rule.gain * 0.4 * 100) / 100) : f.rule.gain,
      duck: true,
      scene: win.beat || b.heading,
      note: f.rule.note,
    }));
    return evs;
  }).flat();
  perBeat.push({ beat: win.beat || `beat ${i + 1}`, heading: b.heading, start: win.start, duration: win.duration, events: placed });
  events.push(...placed);
});
events.sort((a, b) => a.t - b.t);

const licenseOf = (f) => (f.startsWith('kenney/') ? 'CC0 1.0 (Kenney)' : 'Own synthesis (CC0)');

// ---- outputs ----------------------------------------------------------------------------------
const json = { version: 1, source: scriptPath.split('/').pop(), sfxRoot, events };
const jsonPath = opt('--json');
if (jsonPath) writeFileSync(jsonPath, JSON.stringify(json, null, 2) + '\n');

const md = [
  `# SFX MAP (DRAFT) — from ${scriptPath.split('/').pop()}`,
  '',
  'Drafted by `tools/sfx/plan-sfx.mjs` from the script beats + measured timings. **Producer pass',
  'required:** retime each event to the exact frame of its scene event, delete anything the',
  'picture does not earn, and never place a sound with no scene event behind it (scene-driven',
  'rule, references/sfx.md). Direction matches direction: rising picture → rising sound.',
  '',
  '| # | Time (s) | Scene | Event | Sound file | Gain | Duck | License | Note |',
  '|---|---|---|---|---|---|---|---|---|',
  ...events.map((e, i) => `| ${i + 1} | ${e.t.toFixed(2)} | ${e.scene} | ${e.event} | \`${e.file}\` | ${e.gain} | ${e.duck ? 'yes' : 'no'} | ${licenseOf(e.file)} | ${e.note} |`),
  '',
  `${events.length} events across ${perBeat.length} beats. Beats with no drafted event: ${perBeat.filter((b) => !b.events.length).map((b) => b.beat).join(', ') || 'none'} — check each by eye; quiet is allowed, empty is not.`,
  '',
];
const outPath = opt('--out');
if (outPath) writeFileSync(outPath, md.join('\n'));
console.log(`plan-sfx: ${beats.length} beats, ${events.length} draft events${outPath ? ` -> ${outPath}` : ''}${jsonPath ? ` -> ${jsonPath}` : ''}`);
for (const b of perBeat) console.log(`  ${b.beat} @${b.start}s (${b.duration}s): ${b.events.length ? b.events.map((e) => e.event).join(', ') : '(none drafted)'}`);
