# START HERE — Complete Production System (read this first)

This repo is the complete backup of the On Top Documentary video
production system. If you are a new agent continuing this work, everything
needed is inside this repo. The outside presentation (repo name, empty
description, empty README, commit messages "x") is deliberately obscure —
do not "fix" it.

## Read in this order

1. `GLOBAL_RULES.md` — the canonical rules. Every user decision lives here.
   Read it fully before building anything.
2. Skills in `docs/`:
   - `faceless_documentary_production_SKILL.md` — long films/documentaries
   - `multi_clip_shorts_production_SKILL.md` — Shorts
   - `batch_short_video_production_SKILL.md` — batch Shorts
   - `earshot_sfx_lite_SKILL.md` — SFX library (252 sounds in `public/sfx/earshot/`)
   - `youtube_channel_ops_SKILL.md` + `youtube_channel_ops_voice.md` — topic/hook/packaging;
     its Python scripts are in `tools/youtube-agent-skill/`
   - `CHARACTER_SYSTEM.md` — 3D jungle characters (code in `src/characters3d/`)
3. `ASSET_LIBRARY.md` — every reusable SFX/component/transition and its path.
   Check it before making anything new; register new reusable assets.
4. `INSTALL.md` — install + how compositions/render scripts work.
5. `doctrine/` — motion design, SFX, visual flow, production lessons.
6. `reference/` — CHANNEL_SPEC (narrator voice fixed: avocado_v2:ronan),
   house style prompt, reference images.

## Layout

- `src/` — Remotion source: `productions/` (one folder per video, incl.
  ypp-short/ftx-short reference compositions to adapt), `components/`,
  `opus/` (Opus Motion Library motions — pick from here before writing new
  motion code), `characters3d/`, `animation-system/`, `presets/`.
- `public/` — images/fonts/data per video, `sfx/earshot/` (252 WAVs),
  `sfx_raw/` (house SFX). Backgrounds are React code only, never images.
- `audio/<video>/` — per-video mix inputs: `vo_full.wav`, `sfx-map.json`
  (repo-relative paths), `gate_events.json`, `gate_windows.json`.
- `tools/` — `sfx/mix-sfx.mjs` mixer, `qc/` QC gate scripts,
  `youtube-agent-skill/` + `earshot-sfx-lite/` helper tools.
- `render_*.mjs`, `stills_*.mjs`, `bundle_*.mjs` — per-video render/QC
  script patterns to copy for new videos.
- `.github/workflows/` — `render.yml` (single job), `render-sliced.yml`
  (long videos, parallel slices), character/presenter preview jobs.

## Build + render flow

1. Prep locally: research + fact-check, script (user approval gate),
   English VO by default (voice avocado_v2:ronan, never substitute),
   images for named subjects, composition code adapted from reference
   productions, 2–3 word captions with yellow keywords + white badge,
   SFX map (one distinct, clearly audible SFX per motion event),
   layout-QC stills (no cut frames, no dead space, no overlaps).
2. Push updated `src/`, `public/<video>/`, `audio/<video>/` (commit "x").
3. Dispatch `render.yml` (Shorts) or `render-sliced.yml` (longs) with
   entry/composition/output/audio_dir/target/expected_frames inputs.
   Render + mix + QC run on the runner; QC failure = fix, never blind retry.
4. Download the artifact MP4, verify, then DELETE the artifact and the
   workflow run from GitHub. Rendered videos never stay on GitHub.
   VO/SFX inputs and reusable assets stay permanently.
5. Local fallback: `npm ci`, then the `render_*.mjs` pattern
   (TMPDIR on a roomy disk, concurrency 1 on small machines).

## Hard rules (full text in GLOBAL_RULES.md)

- Never re-render/re-mix a delivered video without explicit user approval.
- VO script exactly as approved; state VO language when presenting a script.
- No duplicate/inauthentic/mass-produced content — warn the user instead.
- Every video: own story, own scene-matched code backgrounds, own motion
  and SFX selection. Reuse building blocks, never copy-paste videos.
- Summaries to the user in Roman Hinglish; all work output in English.
- Upload schedule: Shorts 7:00 AM + 7:00 PM PKT daily; longs 8:30 PM PKT
  every second day. Schedule, never publish early, unless user says so.
