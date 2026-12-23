# ASSET LIBRARY — reusable SFX, motion graphics, cards, transitions

User decision 2026-12-10. REUSE what is already made — do NOT remake an asset that
already exists here. When a new reusable asset is created, register it in this file
with its path and how/where it is used.

## RULES
1. Before making a new SFX / component / transition, CHECK this file first. If it
   exists, reuse it.
2. New reusable assets go into the canonical locations below and get a line here.
3. DO NOT stuff the same assets into every video everywhere. Reuse is for efficiency,
   not for copy-paste videos. Every video keeps its OWN backgrounds, story, motion
   choices and SFX combinations, so no two videos look identical — otherwise it reads
   as inauthentic / mass-produced / duplicate content.
4. Vary the combination per video: same library, different selection, timing and
   arrangement.

## 1. SFX — individual sounds (canonical raw library)
Location: `~/workspace/ambani_film/demo/audio/sfx_raw/`
Use: pick the single file that matches the motion; mix with `tools/sfx/mix-sfx.mjs`.
Do NOT re-synthesize these.

| File | Motion / use |
|---|---|
| tick.wav / tick_lo.wav | counting ticks, caption word highlight, cursor tick |
| count_up.wav / count_down.wav | number up / number down — CONFIRMED originals (user: 'Han yehi ha'). One continuous time-scaled stretch per counter window, brisk pace, NO tiling, NO Shepard riser, stem RMS ~−30 dBFS |
| chart_up.wav / chart_down.wav | graph up / graph down — APPROVED v1, CONFIRMED again 2026-12-10 (audition reel `~/workspace/sfx_audition_chart_updown.mp3` segments 1+2 best). Play ONCE per chart event, NO tiling/looping — tiling across the draw is what sounded bad in the MrBeast film |
| chart_up_v2.wav / chart_down_v2.wav | graph up / graph down — smooth sine glide versions (2026-12-10) — REJECTED by user, do not use |
| chart_up_v3.wav / chart_down_v3.wav | graph up / graph down — STEPPED ticks versions (2026-12-10) — sound like COUNTER ticks, REJECTED for chart lines, do not use for charts |
| chart_up_v4.wav / chart_down_v4.wav | graph up / graph down — LINE-DRAW sweep versions (2026-12-10) — REJECTED by user, do not use |
| trend_up.wav / trend_down.wav | trend line up / down |
| pop.wav | popup — REJECTED by user 2026-12-10, do not use; card appearing = earshot pro_pop/chirp |
| click.wav | click, button press — REJECTED original, do not use; click = earshot click/soft |
| flip.wav | turn / flip, card flip, page flip |
| paper_slide.wav | slide in, document slide — REJECTED by user 2026-12-10, do not use; slide = earshot bamboo_swish |
| whoosh.wav / whoosh_big.wav / whoosh_up.wav | slide, swipe, transition whoosh |
| sweep_down.wav | sweep down |
| stamp_thud.wav | stamp |
| impact_soft.wav / impact_slam.wav | lock-in impact / heavy impact |
| done_chime.wav | done / success |
| success_blip.wav | success blip |
| error.wav | error |
| notification.wav | alert, notification |
| key_single.wav | single key / type |
| typing.wav | typing |
| shutter.wav | snapshot / camera |
| sparkle.wav | sparkle reveal |
| riser.wav / riser_short.wav | build-up riser |
| room_tone.wav | room ambience (use sparingly, never as music) |

Other SFX (project-specific stems, reuse only for their own video):
- Jensen Short: `~/workspace/jensen_huang_short/build/sfx/sfx_stem.wav`, `bell.wav`, `tick.wav`
- YPP 2027 Short: `~/workspace/ypp_2027_short/build/sfx_stem.wav`, `sfx_stem_v1_12ticks.wav`, `thud.wav`
- Reference audio analysis (for matching SFX level): `~/workspace/jensen_huang_short/build/REF_SFX_ANALYSIS.md`, ref audio `~/workspace/jensen_huang_short/build/refaudio/ftx72.wav`, `ftx81.wav`, `ypp.wav`

SFX tools:
- `~/workspace/remotion_project/tools/sfx/synth_sfx.py` — synthesize a NEW SFX only when the library has no match
- `~/workspace/remotion_project/tools/sfx/plan-sfx.mjs` — plan the SFX map
- `~/workspace/remotion_project/tools/sfx/mix-sfx.mjs` — mix the SFX stem
- Doctrine: `~/workspace/remotion_project/doctrine/sfx.md`

## 2. Motion-graphics components (React, reuse — do not rewrite)
Location: `~/workspace/remotion_project/src/components/`
Use: import into a new production's composition and adapt (colors, timings, values)
to that video's story. Never write a new simple composition from scratch.

| Component | Use |
|---|---|
| Counter.tsx | count-up / count-down numbers |
| Stamp.tsx | stamp effect |
| Caption.tsx | captions (2–3 words, word highlight) |
| KineticType.tsx | kinetic typography |
| ChartLine.tsx | chart / graph lines |
| ChapterCard.tsx | chapter cards |
| ProgressTimeline.tsx | timeline / progress |
| TvChart.tsx | TV / chart panel |
| Storefront.tsx | storefront scene |
| EnvelopeRoute.tsx | route / envelope flow |
| DeckMap.tsx | map / deck |
| CrownFinale.tsx | crown finale |
| VsSplit.tsx | versus split |
| lib.tsx | shared helpers |

## 3. Reference compositions (adapt these — the dense motion patterns live here)
Location: `~/workspace/remotion_project/src/productions/`
- `ypp-short/` and `ftx-short/` — the reference Shorts' own compositions (primary templates)
- `netflix-short/`, `netflix-full/`, `nokia-short/`, `nokia-full/` — long-form patterns
- `ypp-brief-2027/`, `ypp-short-2027/` — YPP 2027 Short builds
- `jensen-short/` — Jensen Huang Short (image backgrounds; keep as-is)
- `mrbeast-part1/` — MrBeast film Chapter 1 build
- `mrbeast-fullfilm/` — MrBeast full film, Chapters 2–5 + full-film merge (29,818 frames, delivered 2026-12-10)
- `openai-short/` — OpenAI Short (9 scenes, 1080x1920 60 fps, 5,555 frames; chart SFX = v1 played once per event)

## 4. Backgrounds
- Built with React code only (gradients, dots, shapes, animated layers) — NEVER with
  image-generation tools. Every scene/step/frame gets its own background matched to
  that moment's visual and the video's topic. See `GLOBAL_RULES.md` section 3.
- Backgrounds are NOT shared across videos — each video designs its own.

## 5. Narrator voice
- Fixed: `avocado_v2:ronan` (male). Never change or substitute.

## 6. Opus Motion Library — pick motions from here FIRST
- Library: `~/workspace/remotion_project/vendor/opus-motion-library/` (605 motions, MIT).
  Injected at `~/workspace/remotion_project/src/opus/opus-motion/`.
- Before writing any new motion code: `node vendor/opus-motion-library/cli/mgl.mjs suggest "<brief>"`,
  then `node vendor/opus-motion-library/cli/mgl.mjs add <motion-id> --to src/opus`.
  Change only words, colors, timings and values.
- Categories: text (84), data (74), ui (65), fx (48), 3d (47), environment (47), shape (42),
  hud (35), image (34), game (29), music (23), product (18), character (17), document (16),
  map (11), mascot (11), camera (9).
- Opus motions are building blocks, not the video itself: each video still gets its OWN
  backgrounds, story, motion selection and SFX combinations — no two videos look identical.

## 7. Earshot SFX library — use these sounds FIRST for new SFX (export complete 2026-12-10)
- Exported sounds: `~/workspace/remotion_project/public/sfx/earshot/` — **252/252 WAV files, 67 MB**,
  24-bit/48 kHz, verified 2026-12-10 (spot-check `click__soft.wav`: pcm_s24le, 48 kHz, stereo).
  File names use `__` for `/` (e.g. `click__soft.wav` = `click/soft`).
- Source: `~/workspace/remotion_project/vendor/earshot-sfx-lite/` (MIT, 252 code-rendered SFX,
  44 categories, no samples — no Content ID risk).
- Skill: `~/workspace/custom-skills/earshot-sfx-lite/SKILL.md` (also in the vendor clone).
- Commands (run from the vendor dir): list `python3 -m sfxlite list`; one sound
  `python3 -m sfxlite render <id> -o out.wav`; whole pack `python3 -m sfxlite export sfx/`;
  audit `python3 -m sfxlite check my.wav`.
- Choosing: cuts/slides `whoosh_fast/*`, `swish/*`, `swipe/*`; reveals `riser/*` then
  `pro_impact/*` or `sub_drop/*`; buttons/UI `click/*`, `pro_click/*`, `toggle/*`,
  `hover_tick/*`, `ui_pop/*`, `pro_pop_in/*`; messages `notify/*`; typing `typing_key/*`, `fit/key/*`.
- RULE: for any new SFX, pick from earshot FIRST before synthesizing from scratch.
  One distinct SFX per motion type; clearly audible under VO, never silent (GLOBAL_RULES section 6).
  Confirmed earshot picks: slide = bamboo_swish (`fit/whoosh.short/bamboo_swish`),
  card appearing = pro_pop/chirp, click = click/soft.

## 8. Confirmed SFX picks + audition reels (user-approved 2026-12-10)
Full map: `GLOBAL_RULES.md` section 6 (CONFIRMED SFX PICKS, REJECTED SFX, COUNTING
RULES, CHART RULE). Summary: slide = bamboo_swish; whoosh = whoosh/whoosh_big/
whoosh_up + pro_whoosh_big/long; swipe = sweep_down; card = pro_pop/chirp;
layout = success_blip; flip = flip.wav; stamp = stamp_thud; click = click/soft;
chart up/down = chart_up/down.wav v1 (ONCE per event, no tiling);
counters = count_up/down.wav originals (one continuous stretch, brisk, no riser,
~−30 dBFS). Rejected: paper_slide, pop, pop round, original click.wav, chart
v2 glide, v3 stepped ticks, v4 line-draw sweep.
- Chart audition reel: `~/workspace/sfx_audition_chart_updown.mp3` (16s, 8 segments;
  1 = chart_up v1, 2 = chart_down v1 — user: "1 aur 2 best hai yehi rakho")
- Slide/whoosh/swipe/card audition reel 1: `~/workspace/sfx_audition_slide_whoosh_swipe_card.mp3`
- Replacement audition reel 2: `~/workspace/sfx_audition_replacements.mp3`
- Full SFX demo reel (32 sounds): `~/workspace/sfx_demo_reel.mp3`
- OpenAI Short SFX map (46 events, 8 counters): `~/workspace/openai_short/build/sfx-map.json`
- YPP 2027 Short SFX map: `~/workspace/ypp_2027_short/build_brief/SFX_MAP.md`
  Same library, different selection/timing per video — never the same sound everywhere.

## 9. YouTube channel ops pipeline — topic research, hook check, packaging, retention (added 2026-12-10)
Skill: `~/workspace/custom-skills/youtube-channel-ops/SKILL.md` (voice profile
`voice.md`, notes `README.md` in the same folder). Built from the trending
`Jakeschincariol/youtube-agent-skill` repo (11 skills + 6 stdlib scripts +
`hooks.json`, MIT, ~9.4k stars), vendored for REFERENCE ONLY at
`~/workspace/remotion_project/vendor/youtube-agent-skill/`.
- KEPT as hand procedures (no upstream code copied or run — the vendor content
  failed an execution-risk check 2026-12-10; running/copying it needs the
  user's explicit approval): topic research by multiple over own-channel median
  (outliers ≥2.0x); hook scoring on 5 properties (specificity, address,
  stakes, curiosity, brevity — evaluation only, NEVER rewrites a user script);
  title + thumbnail pairing lint (≤60 chars, ≤3 thumbnail words, no repeated
  words); description query test (3 queries the video should win); chapter
  validation for long films (00:00 start, ≥3, each ≥10s); retention reading
  post-publish (hook leak / cliffs / slide); comment triage + drafts; monthly
  channel audit (ONE biggest fix).
- EXCLUDED: yt-shorts cutter (GLOBAL RULES 20 — a Short cut from a film is
  copy-paste); yt-edit/deadair (recorded-footage tool; this channel's VO is
  scripted TTS with exact timings already in the build); yt-plan weekly shape
  (3 Shorts cut from the anchor + schedule already fixed by rule 21).
- Full kept/excluded list + verification: `custom-skills/youtube-channel-ops/README.md`.
- Rule pointer: `GLOBAL_RULES.md` section 23.

## Jungle 3D movie rigs (2026-12-11)
- `src/productions/jungle-movie/engine.ts` — deterministic low-poly 3D polygon engine (painter's algorithm, flat shading, articulated pivots; no three.js/WebGL, renders identically on GitHub).
- `src/productions/jungle-movie/characters.ts` — Milo elephant / Momo monkey / Kiki macaw / Tula turtle rigs (walk cycles, ears, trunk, tail, wings, blink, mouth). Reuse for future jungle stories; keep colors/markings.
- `src/productions/jungle-movie/environment.ts` — jungle sets (river, forest, dam, gorge helpers, splash/spray particles).
- Jungle SFX synth set: `audio/jungle-movie/sfx/` (birds, stream, leaves, splash, trumpet, chatter, squawk, thud, crack, rush, dig, snap).

## Code-built 3D character models (2026-12-12, replaces low-poly jungle rigs)
- User rule: characters are REAL 3D MODELS built from code, never from images; finalized one by one with user approval, then LOCKED forever — same model unchanged in every video. Backgrounds decided before each video.
- Tech: three.js via `@remotion/three` 4.0.548 + `three` 0.187.0 (smooth-shaded, MeshStandardMaterial, soft shadows). Old flat-shaded engine (`src/productions/jungle-movie/`) REJECTED by user — do not reuse its look.
- `src/characters3d/Milo.tsx` — Milo baby-elephant model + rig (walk/ears/trunk/head/blink/sit/tail pose API). AWAITING user approval; lock on approval.
- `src/characters3d/MiloShowcase.tsx` + `index.tsx` — approval stills/test entry (preview only).
- Full system doc: `~/workspace/jungle_movie/characters/CHARACTER_SYSTEM.md`.
