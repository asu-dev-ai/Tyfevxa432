#!/usr/bin/env node
// scan-script.mjs — suggest a visual for every narration beat of a documentary script.
//
// Reads a script in the house format (## CHAPTER headings, `VO:` narration lines, `VIS:` lines are
// ignored) — or any plain text, where each paragraph becomes a beat — and matches the narration
// against doctrine/visual-flow-map.json (keyword lists per category). For each
// beat it prints the winning category, its recipe, and the keywords that matched, plus runners-up,
// so the VIS: lines of the script can be written from evidence instead of taste. Beats with no
// match get the map's fallback (hold the previous subject, alive + kinetic type) — never an empty
// background.
//
// Usage:
//   node tools/visual-flow/scan-script.mjs <script.md> [--map <visual-flow-map.json>] [--json]
//   node tools/visual-flow/scan-script.mjs <script.md> --shorts --audio-dir <dir> [--out SHORTS_PLAN.md]
// Zero dependencies (Node 20+; --shorts also needs ffprobe on PATH). Exit code 0 even when beats
// fall back — a fallback is a finding, not a failure; the summary line says how many matched
// nothing. The FACT-GATE section (always printed) lists every line carrying a number, date or
// claim: each must be verified against a source and recorded in the script's FACT NOTES before
// any build (see references/visual-flow.md, "The fact-gate").

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const jsonOut = args.includes('--json');
const mapArg = args.includes('--map') ? args[args.indexOf('--map') + 1] : null;
if (!file || (args.includes('--map') && !mapArg)) {
  console.error('usage: node tools/visual-flow/scan-script.mjs <script.md> [--map <path>] [--json]');
  process.exit(2);
}
const mapPath = mapArg || join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'doctrine', 'visual-flow-map.json');
const map = JSON.parse(readFileSync(mapPath, 'utf8'));
const text = readFileSync(file, 'utf8');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const c of map.categories) {
  c.matchers = c.keywords.map((k) => ({ k, re: new RegExp(`\\b${esc(k)}\\b`, 'gi'), w: 1 + k.length / 14 }));
}

// Split into beats: VO: blocks under their chapter heading; plain paragraphs if no VO: exists.
const beats = [];
let chapter = '(no chapter)';
if (/^VO:/m.test(text)) {
  for (const line of text.split('\n')) {
    const h = /^#{1,4}\s+(.*)/.exec(line);
    if (h) chapter = h[1].trim();
    const vo = /^VO:\s*(.*)/.exec(line);
    if (vo && vo[1].trim()) beats.push({ chapter, text: vo[1].trim() });
  }
} else {
  for (const p of text.split(/\n\s*\n/)) {
    const t = p.replace(/^#{1,4}\s+.*$/gm, '').trim();
    if (t) beats.push({ chapter, text: t });
  }
}

// FACT-GATE flags: digits, spelled-out numbers, dates, currency, percentages, superlative claims.
const FACT_PATTERNS = [
  ['digit', /\d[\d,.]*\s?(?:million|billion|thousand|%|percent)?/gi],
  ['number-word', /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion)\b/gi],
  ['date', /\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/gi],
  ['currency', /(?:\$|€|£)\s?\d|\b(?:dollars?|euros?|pounds?|rupees?|yen)\b/gi],
  ['percent', /\b\d+(?:\.\d+)?\s?(?:%|percent|per cent)\b/gi],
  ['claim', /\b(?:biggest|largest|first|only|most|fastest|slowest|richest|poorest|worst|best|greatest|smallest|highest|lowest|record|never before|in history)\b/gi],
];
const factFlags = (t) => {
  const out = [];
  for (const [kind, re] of FACT_PATTERNS) for (const m of t.matchAll(re)) out.push(`${kind}: "${m[0]}"`);
  return [...new Set(out)];
};

const results = beats.map((b, i) => {
  const scored = [];
  for (const c of map.categories) {
    let score = 0; const hits = [];
    for (const m of c.matchers) {
      const n = (b.text.match(m.re) || []).length;
      if (n) { score += n * m.w; hits.push(m.k); }
    }
    if (score > 0) scored.push({ id: c.id, group: c.group, recipe: c.recipe, build: c.build, missing: c.missing || null, score: Math.round(score * 10) / 10, hits });
  }
  scored.sort((a, b2) => b2.score - a.score);
  return { beat: i + 1, chapter: b.chapter, text: b.text, best: scored[0] || null, also: scored.slice(1, 3), facts: factFlags(b.text) };
});

const fallbackCount = results.filter((r) => !r.best).length;
const flagged = results.filter((r) => r.facts.length);
if (jsonOut) {
  console.log(JSON.stringify({ file, beats: results, fallback: map.fallback, fallbackCount, factGate: flagged.map((r) => ({ beat: r.beat, chapter: r.chapter, facts: r.facts })) }, null, 2));
} else {
  let lastChapter = null;
  for (const r of results) {
    if (r.chapter !== lastChapter) { console.log(`\n## ${r.chapter}`); lastChapter = r.chapter; }
    const head = r.text.length > 110 ? r.text.slice(0, 110) + '…' : r.text;
    console.log(`\n[${r.beat}] "${head}"`);
    if (r.best) {
      console.log(`    -> ${r.best.id} (${r.best.group}) [${r.best.hits.join(', ')}]`);
      console.log(`       visual: ${r.best.recipe}`);
      console.log(`       build:  ${r.best.build}${r.best.missing ? `  | MISSING: ${r.best.missing}` : ''}`);
      if (r.also.length) console.log(`       also:   ${r.also.map((a) => `${a.id} [${a.hits.join(', ')}]`).join(' · ')}`);
    } else {
      console.log(`    -> FALLBACK ${map.fallback.id}: ${map.fallback.recipe}`);
    }
  }
  console.log(`\n${results.length} beats · ${results.length - fallbackCount} matched · ${fallbackCount} fallback`);
  console.log(`\n## FACT-GATE — verify each of these against a source and record it in the script's FACT NOTES before any build`);
  if (!flagged.length) console.log('(no numbers, dates or claims detected)');
  for (const r of flagged) console.log(`[${r.beat}] ${r.chapter} — ${r.facts.join(' · ')}`);
}

// --shorts: propose 2-3 vertical Short moments from the beats + measured chapter audio.
if (args.includes('--shorts')) {
  const audioDir = args[args.indexOf('--audio-dir') + 1];
  if (!audioDir) { console.error('--shorts needs --audio-dir <dir with vo_chNN.mp3>'); process.exit(2); }
  const { readdirSync } = await import('node:fs');
  const files = readdirSync(audioDir).filter((f) => /^vo_ch\d+\.mp3$/i.test(f)).sort();
  const starts = []; let acc = 0;
  for (const f of files) {
    const p = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(audioDir, f)], { encoding: 'utf8' });
    const dur = parseFloat(p.stdout) || 0;
    starts.push({ file: f, start: acc, dur }); acc += dur;
  }
  const chaptersInOrder = [...new Set(results.map((r) => r.chapter))];
  const hookScore = (t) => {
    let s = 0;
    if (/\?/.test(t)) s += 3;
    s += 2 * (t.match(/\b(?:biggest|largest|first|only|never|record|in history)\b/gi) || []).length;
    s += 2 * (t.match(/\b(?:rejected|bankrupt|laughed|disaster|crash|destroy|killed)\b/gi) || []).length;
    s += 2 * (t.match(/\b(?:million|billion|dollars?)\b/gi) || []).length;
    s += 1 * (t.match(/\b(?:versus|vs|rival|against)\b/gi) || []).length;
    return s;
  };
  const picks = results.map((r, i) => {
    const ci = chaptersInOrder.indexOf(r.chapter);
    const sentences = r.text.split(/(?<=[.?!])\s+/).filter(Boolean);
    const hook = sentences.reduce((a, b) => (hookScore(b) > hookScore(a) ? b : a), sentences[0] || r.text);
    return { r, ci, start: starts[ci] ? starts[ci].start : 0, dur: starts[ci] ? starts[ci].dur : 0, score: hookScore(r.text), hook };
  }).sort((a, b) => b.score - a.score);
  const chosen = [];
  for (const p of picks) { if (!chosen.some((c) => c.ci === p.ci)) chosen.push(p); if (chosen.length === 3) break; }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const plan = [`# SHORTS PLAN — from ${file.split('/').pop()}`, '',
    'Proposed by scan-script.mjs --shorts. Timestamps are chapter-level estimates from the measured',
    'chapter audio — confirm the exact cut points by listening before rendering any Short.', ''];
  chosen.forEach((p, i) => {
    plan.push(`## Short ${i + 1} — ${p.r.chapter}`);
    plan.push(`- Source window: ~${mmss(p.start)}–${mmss(p.start + Math.min(p.dur, 50))} of the film (chapter start, up to ~50 s)`);
    plan.push(`- Hook line (open on this, on screen + spoken): "${p.hook}"`);
    plan.push(`- Suggested visual: ${p.r.best ? p.r.best.id + ' — ' + p.r.best.recipe : map.fallback.recipe}`);
    plan.push('- Reframe (9:16 vertical): keep the hero subject centre-frame, captions move to the middle band, drop the bottom progress timeline, hero number/text at top third.');
    plan.push('');
  });
  const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : join(dirname(file), 'SHORTS_PLAN.md');
  writeFileSync(out, plan.join('\n'));
  console.log(`\nSHORTS_PLAN written: ${out} (${chosen.length} moments)`);
}
