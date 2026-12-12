# INSTALL — Remotion Documentary Production System (transfer package)

This zip contains ONLY the code and small references needed to build and render
videos on a fresh machine: project source, the 2D animation system built on top
of Remotion, presets, doctrine, SFX/QC tools, render-script patterns, and the
two production skills (in `docs/`). No `node_modules`, no rendered videos, no
frame dumps, no large image assets (see "Excluded assets" at the bottom).

Stack: Remotion 4.0.548, React 19, TypeScript, deck.gl (maps). Node 18+ and
ffmpeg/ffprobe on PATH are required.

## 1. Install

```bash
unzip remotion_project.zip
cd remotion_project
npm ci            # exact versions from package-lock.json (or: npm install)
```

Fonts are self-hosted in `public/fonts/` and loaded via `src/fonts.ts`
(FontFace API). Do NOT switch to `@remotion/google-fonts` — headless Chrome
in sandboxed environments often cannot reach Google Fonts and renders hang
on `delayRender` handles. See `doctrine/PORTING_NOTES.md`.

## 2. How compositions are registered

- Entry point: `src/index.ts` → `registerRoot(Root)`.
- `src/Root.tsx` registers the shared/gallery compositions and the long-form
  chapter compositions (Netflix, Nokia, GTA) with `<Composition id=... />`.
- Most scene/short productions ALSO ship their own entry file:
  `src/productions/<name>/index.tsx`. The render scripts bundle that file
  directly (see §3), so a scene can be rendered without touching `Root.tsx`.
  When you create a new production, copy an existing production folder
  (e.g. `src/productions/temu-scene17/`), keep its `index.tsx` shape, and add
  a render script from the pattern in §3.
- Key library folders:
  - `src/animation-system/` — the 2D animation system ON TOP of Remotion:
    character rig (`rig.tsx`, `pose.ts`), actions (`actions.ts`), environment
    props (`props.tsx`), 2.5D camera (`camera.tsx`), shot choreography
    (`choreography.tsx`). Read its `README.md` before building characters.
  - `src/presets/` — motion presets, 36 SFX presets (`sound.ts`), gallery.
  - `src/components/` — Caption, ChapterCard, ChartLine, Counter, Stamp,
    KineticType, ProgressTimeline, DeckMap, etc.
  - `HOUSE_STYLE_NOKIA_PROMPT.md` — the house style (rich layered 2.5D
    scenes, data embedded in scenes — NOT minimal typography).

## 3. How a scene render is run (sliced rendering — the standard pattern)

Long single-pass renders are fragile on small machines. The house pattern is
the `render_temu_s*.mjs` scripts in this package. Copy one and adapt it:

1. It calls `bundle()` on the production's `index.tsx`, then
   `selectComposition()` to verify id / duration / dimensions.
2. It renders JPEG frames with `renderFrames()` in SLICES of ~122 frames,
   `concurrency: 1`, writing `f0000.jpg, f0001.jpg, ...` to an output folder
   OUTSIDE the project (e.g. `~/workspace/<story>_story/sceneN_frames/`).
3. It is RESUMABLE: slices whose frames all exist are skipped; a failed slice
   retries up to 8 times. Re-running the script continues where it stopped.
4. It GATES on other renders: if a `chrome-headless-shell` process is already
   running, it waits — NEVER run two renders at the same time.
5. Adapt the hardcoded paths in the copied script (entry point, output
   folder, TOTAL frame count, composition id) to your machine/story.

TMPDIR RULE (important): the system `/tmp` is a small tmpfs on the original
machine and filling it kills renders. Always render with a workspace-local
temp dir and clear stale Remotion bundles from it between renders:

```bash
export TMPDIR=~/workspace/.tmp
mkdir -p "$TMPDIR"
node render_<scene>.mjs
```

Assemble frames to video with ffmpeg (30 fps house standard), then mix audio:

```bash
ffmpeg -framerate 30 -i sceneN_frames/f%04d.jpg -c:v libx264 -crf 14 \
  -pix_fmt yuv420p sceneN_video.mp4
# mix VO + SFX, loudness-normalise to ≈ −16 LUFS (long films) / −14 LUFS (Shorts)
ffmpeg -i sceneN_video.mp4 -i sceneN_mix.wav -c:v copy -c:a aac -b:a 192k \
  -shortest SCENE_N.mp4
```

Quick single renders for tests are fine via the CLI
(`npm run render -- <CompositionId> out.mp4`, `npm run still -- ...`), but
production scenes use the sliced pattern above.

## 4. Standing production rules (brief — full text in `docs/` and `doctrine/`)

1. **Fixed order:** script → finished VO → visuals written to the finished
   audio, timed to its real durations/pauses → build piece by piece, each
   piece checked before the next.
2. **Audio = VO + SFX only. NO background music, ever.** SFX are
   event-synced, impact-keyed, restrained, ducked −6…−10 dB under the VO
   (`tools/sfx/`, `src/presets/sound.ts`).
3. **Measured-onset sync:** time captions and impact events to MEASURED
   speech onsets from the actual VO file (silence/onset detection) — never
   to ASR/Whisper windows, which drift. Events land on the spoken word's
   frame.
4. **Subject-cards rule:** wherever the narration names a company, tool,
   product, website or person, SHOW it recognisably — our own stylised
   recreation (logo/wordmark, product, character) inside an animated card.
   No generic substitutes, no copied/pasted assets. If the narration says
   it, the viewer must SEE it. Audit narration subject-by-subject before
   delivery; a named subject with no visual is a defect.
5. **Verified data only — no claims:** every figure/date in a video must be
   verified from a reliable source and recorded in the story's FACTS file;
   estimates are labelled as estimates on screen or dropped. Never present
   someone's guess (even from an interview) as fact.
6. **Dense motion QC:** sparse still sampling misses freezes. Before
   delivery, run a DENSE per-second (ideally per-frame) motion analysis
   (frame-difference / ffmpeg `freezedetect`) across the whole scene/film;
   no near-zero-motion span while the VO speaks; also full decode check,
   loudness check, text safe-area audit (nothing clipped at frame edges),
   and framing comparison against the original when re-rendering a fix.
7. **Motion quality:** continuous micro-motion, eased moves only (no pure
   linear slides), cinematic camera (never fully still), transitions overlap
   (screen never empties), clean ❌ marks for failures, chart dot rides the
   line's drawing tip. Characters: walk cycles locked to ground speed (no
   moonwalking), natural joint bends, head anchored to the neck pivot —
   vehicles on paths mirror-flip beyond ±90°, never rotate upside down.
8. **Formats:** long films 8–15 min, 1920×1080, 30 fps, ≈ −16 LUFS; Shorts
   1080×1920, ≈ −14 LUFS. Every video opens with a full 5-second spoken +
   on-screen hook and ends with a viewer question. English Shorts speak the
   exact outro "Subscribe for more stories with On Top Documentary";
   Hinglish versions never carry the channel name (outro: "Follow for more
   stories").

## Excluded assets (left out for size — re-add only if you rebuild those stories)

- `public/coke/` (1.8 MB), `public/ftx/` (16 MB), `public/gta-ai/` (38 MB),
  `public/stickman/` (5.1 MB) — per-production portrait/scene images.
  `src` still references `public/coke/goizueta.png` and `public/ftx/*.png`
  via `staticFile()`; the Coke/FTX compositions need those files restored
  before they render. Fonts, map data (`public/data/`), and the small
  `public/gta-official/` stills ARE included.
- All rendered MP4s, frame dumps, logs, `node_modules` (6.4 GB) — regenerate
  with `npm ci` and the render pattern above.
