# GLOBAL RULES — On Top Documentary production

User decisions, 2026-12-10. Read this file BEFORE building any film or Short.
These rules override any conflicting default in the skills or compositions.
Every build brief must include them; no render starts before the skills are read.

NOTE — YPP 2027 test Short verdict (2026-12-10): the test Short was built, uploaded and
went live at its scheduled slot. The user's verdict: mostly accurate, only a few things
missing — SFX and motion graphics were too few. The rules below are now IN FORCE as
working rules, with that correction: every next video needs DENSER SFX and motion
graphics than the YPP Short (section 18). The style is NOT yet "locked" as final — the
user has not explicitly said so — but these rules govern every build until he changes them.

## 1. Skills first
Before building any long film or Short, read the relevant skills:
- Long film / documentary: `~/workspace/custom-skills/faceless_documentary_production/SKILL.md`
- Shorts: `~/workspace/custom-skills/multi_clip_shorts_production/SKILL.md` and `~/workspace/custom-skills/batch_short_video_production/SKILL.md`

## 2. Style — the reference videos, not the Ambani style
Build in the style of the reference videos the user supplied (YPP 2027 Short, FTX Short,
MrBeast editor Short/long). Do NOT use the Ambani demo style — the user rejected it twice.

## 3. Backgrounds — React code only, scene-matched, topic-matched
- Backgrounds are built with React code only (gradients, dot patterns, shapes, animated layers).
  NEVER make a background with image-generation tools.
- Every scene, step and frame gets its own background matched to that moment's visual —
  colors, shapes and layout change per scene. Never repeat one background (or near-identical
  backgrounds) across scenes.
- Backgrounds must match the video's TOPIC — every video's backgrounds are designed for
  that video's story, not a generic look.
- Named subjects shown in cards/panels are still generated images on top of the code background.
- Before the new code-background approach becomes the global standard: build a 10-second
  demo first and show it to the user; apply it globally only after the user confirms.
- The Jensen Huang Short keeps its image backgrounds (it was already rendering).

## 4. Motion graphics — reuse the reference compositions
- Motion-graphics QUALITY is not a CPU issue. CPU affects render speed only; never use it
  as an excuse for poor motion design.
- The reference videos' dense motion graphics live in this project: the `ypp-short` and
  `ftx-short` productions under `src/productions/`. New videos must be built by ADAPTING
  those compositions (Counter, Stamp, Caption, KineticType, ChartLine, etc.), not by
  writing a new simple composition from scratch.
- Motion must be ADVANCED, dense and layered — alive in every second, no dead frames,
  never normal/basic (section 18). The YPP Short was judged to have too little motion.

## 5. Captions — 2-3 words at a time
- From the YPP 2027 Short onward: captions show only 2–3 words at a time — only the words
  actually being spoken at that moment. Key/important words in yellow highlights.
- Every spoken word gets a white badge highlight as it is spoken (word-by-word highlight).
- The Jensen Huang Short keeps its long multi-line captions (it was already half-rendered).

## 6. SFX — one matching sound per motion event
- Every motion graphic / transition gets its own matching SFX, synced to that exact event:
  slide, popup, click, turn, graph up, graph down, number up, number down, alert, error,
  done, success, failed — and any other transition or motion type.
- When multiple motion graphics run step by step (1, 2, 3, 4...), each one gets its own
  distinct SFX playing along with it, in sequence. If 2 follows 1, the two SFX are
  different and separate.
- SFX must be CLEARLY AUDIBLE at the reference videos' level — never silent, never
  buried under the VO. "Subtle" means not overpowering the VO, never inaudible.
  (The MrBeast demo v1 stem measured mean −64 dB — effectively silent under VO.
  That must never happen again.) Verify SFX energy throughout every scene and every
  motion window, not only at event starts. VO stays dominant; SFX are heard.
- NEVER reuse one SFX across different motion types. (The Jensen Short used one SFX in
  many places — do not repeat that.) Each motion type has its own distinct sound family;
  even the same type in a different scene gets a fresh variation, never a copy-paste.
- SFX are built from the reference videos' actual audio analysis, not invented from scratch.

### CONFIRMED SFX PICKS (user-approved 2026-12-10 — do NOT re-propose alternatives)
These are the sounds the user heard and approved. Use exactly these; do not invent
or substitute others for the same motion. Any NEW motion type not listed here gets
its own new matching SFX, following the same rule (one distinct sound per motion,
clearly audible under VO).
- Slide in (card/panel) → bamboo_swish (earshot `fit/whoosh.short/bamboo_swish`)
- Whoosh (transitions) → whoosh.wav / whoosh_big.wav / whoosh_up.wav + earshot
  `pro_whoosh_big` / `pro_whoosh_long`, by context
- Swipe → sweep_down.wav
- Card appearing → pro_pop / chirp (earshot `pro_pop/chirp`)
- Layout appearing → success_blip.wav
- Card flip / turn → flip.wav
- Card land / stamp → stamp_thud.wav
- Click (button press) → click/soft (earshot)
- Chart up → chart_up.wav v1; Chart down → chart_down.wav v1 (see CHART RULE below)
- Number up / down (counters) → count_up.wav / count_down.wav originals
  (see COUNTING RULES below)
- Alert → notification.wav (short warning ping); Error → error.wav (low buzz);
  Done / success → done_chime.wav / success_blip.wav; Failed → muted negative thud;
  Caption word highlight → very soft tick; Data flow → soft pulse, each stream a
  distinct pitch; Lock-in → impact_soft.wav; Timeline drop → heavy drop;
  Snap → light snap; Token flow → soft token flow; Fill → subtle liquid-digital
  fill; Typing → typing.wav / light taps; Subscribe / bell → small bell chime.

### REJECTED SFX — never reuse or re-propose
- paper_slide (slide) — replaced by bamboo_swish
- pop / pop round (popup) — replaced by pro_pop/chirp
- click.wav original (click) — replaced by earshot click/soft
- chart_up/down v2 smooth glide, v3 stepped ticks, v4 line-draw sweep — all rejected
  2026-12-10; chart v1 is the approved sound.

### COUNTING RULES (number counters — user corrections 2026-12-10)
- Counting must be BRISK, never slow-dragging alongside the VO. A long slow count
  under VO sounds wrong; keep the pace fast and energetic.
- One continuous time-scaled sound per counter window, controlled by the counter's
  own timing — NEVER tile or loop the short count audio (it plays broken/repeating,
  "toot toot ke chalega"). Played once, stretched to the window's exact length.
- NEVER use a Shepard riser or any rising-tone bed under counting — it sounds like
  a police siren (rejected 2026-12-10). Counting is discrete ticks only
  (mechanical counter / cash-register style), no wailing tone, no pitch rise.
- Counter volume: stem RMS ~−30 dBFS (about 4 dB below the too-loud +3 dB build).
  Point-event SFX keep the raised level; VO still dominant.
- Verify counting SFX is actually heard through the WHOLE counter window, not just
  at its start. Measurement at one instant is not proof.

### CHART RULE (user-confirmed 2026-12-10 ~11:41 EST, audition reel
`~/workspace/sfx_audition_chart_updown.mp3` — segments 1 and 2 best)
- Chart up = chart_up.wav v1, chart down = chart_down.wav v1. These are the
  approved chart sounds.
- What sounded bad in the MrBeast film was TILING them across the chart draw,
  not the sounds themselves.
- Play each chart sound ONCE per chart event (at the draw start). NO tiling,
  NO looping, NO repetition across the draw.
- Chart SFX must be a different sound family from number-counting SFX — never
  reuse the counter sound for a chart.

## 7. Voice and audio
- Narrator voice is FIXED as `avocado_v2:ronan` (male). Never change or substitute.
  If ronan cannot be produced, stop and report.
- Audio is VO + SFX only. NO background music.

## 8. One render at a time
Never run two renders simultaneously. The machine is slow (1.5 shared CPU cores);
render one video at a time, sliced, concurrency 1.

## 9. Pipeline — prep the next video while the current one renders (never idle)
- When a video is being built and the user gives a plan/brief for the next video, do ALL
  the work that does not need rendering first (research, VO script, VO audio, visual
  script, captions, SFX, images, composition code) while the current render is running.
- This applies to the next video whatever it is — Short or long film. While one renders,
  prep the next Short AND the next long video as far as possible without rendering.
- Prep DURING a render is LOW-CPU work only — research, writing scripts, caption data,
  SFX maps, composition code. Anything that uses heavy local CPU (VO audio synthesis,
  image rendering, SFX synthesis, ffmpeg encodes/mixes) waits until the render finishes,
  or runs only if it does not slow the render. The running render is NEVER disturbed.
- Finish as much prep as possible during the render. As soon as the previous render
  finishes, start the next render immediately — no gap, no waiting. The machine must
  never sit idle between videos: render → prep → render.
- Prep never waits for a render to finish — it runs DURING the render. A render never
  waits for prep — it starts the moment the previous render finishes.

## 10. VO scripts — exactly as the user gave them
- Write the VO script EXACTLY as the user gave it — same words, same structure, same
  timings. Never paraphrase, rewrite or restructure the user's script.
- If the VO language differs from the given script, translate faithfully without changing
  the meaning, wording or structure.

## 11. Fact-check gate
- Verify every figure, date and named claim before building. Drop anything unverifiable.
- YPP 2027 Short specifics: do NOT add the doubled entry thresholds (already covered in
  the user's previous YPP Short). Corrections: not accepting terms stops feature earnings
  only (YPP status is NOT removed); Premium Lite 60% is a SHARED pool, not a direct 60%
  per creator. VO in English only.

## 12. Asset library — reuse, do not remake
- Full index: `~/workspace/remotion_project/ASSET_LIBRARY.md`. Before making a new SFX,
  component or transition, CHECK it first. If the asset exists, reuse it — do not
  re-synthesize or rewrite it.

## 13. Opus Motion Library — pick motions from here FIRST (installed 2026-12-10)
- Location: `~/workspace/remotion_project/vendor/opus-motion-library/` (605 motions, MIT).
  Injected into the project at `~/workspace/remotion_project/src/opus/opus-motion/`
  (verified: `number-counter` bundles clean).
- Before writing ANY new motion code, pick from Opus first:
  `node vendor/opus-motion-library/cli/mgl.mjs suggest "<brief>"` to rank motions,
  then `node vendor/opus-motion-library/cli/mgl.mjs add <motion-id> --to src/opus`
  to copy it into the project. Change only words, colors, timings and values.
- Categories: text (84), data (74), ui (65), fx (48), 3d (47), environment (47),
  shape (42), hud (35), image (34), game (29), music (23), product (18),
  character (17), document (16), map (11), mascot (11), camera (9).
- The Opus motions are building blocks, NOT the video itself: each video still gets
  its OWN backgrounds, story, motion selection and SFX combinations, so no two videos
  look identical (see rule 12 — no mass-produced / duplicate look).
- When a new reusable asset is created, register it in `ASSET_LIBRARY.md` with its exact
  path and where/how it is used.
- Canonical SFX raw library: `~/workspace/ambani_film/demo/audio/sfx_raw/` (26 sounds).
  Shared motion components: `~/workspace/remotion_project/src/components/` (Counter,
  Stamp, Caption, KineticType, ChartLine, etc.). Reference compositions to adapt:
  `src/productions/ypp-short/` and `src/productions/ftx-short/`.
- DO NOT stuff the same assets into every video everywhere. Reuse is for efficiency,
  not copy-paste videos. Every video keeps its OWN backgrounds, story, motion choices
  and SFX combinations, so no two videos look identical — otherwise it reads as
  inauthentic / mass-produced / duplicate content. Same library, different selection,
  timing and arrangement per video.

## 14. Delivered video is final — NEVER re-run it (incident 2026-12-10)
- Once a video is delivered to the user, its render / mix / encode must NEVER run
  again without the user's explicit approval — even if the agent thinks a correction
  is needed. Ask first, state exactly what changed, wait for approval.
- An agent MUST shut down after delivering its video. It must not stay alive for
  hours doing background re-renders or re-encodes of a delivered video.
- A delivered file must never be overwritten by a re-encode.
- Incident: a stale Jensen agent stayed alive 3+ hours after the Jensen Short was
  delivered and re-ran mix_jensen.sh, re-encoding the same already-delivered video
  (same frames/VO/SFX, no update) at 53–71% CPU, overwriting the delivered MP4 on
  disk and slowing the YPP render. Stopped only on the user's order. Never again.

## 15. Render watchdog — a stopped render restarts itself
- Every render is REGISTERED with the watchdog before it starts: the agent writes
  `~/workspace/.render_watchdog/current.json` (name, pattern, cmd, frames_dir,
  target_frames, status: active).
- Watchdog script: `~/workspace/tools/render_watchdog.py`, checked every 2 minutes
  by the render-watchdog cron. If the render process is gone for ANY reason
  (browser crash, server restart, OOM, manual kill) and the render is not complete,
  the watchdog restarts it automatically — render scripts resume from checkpoint,
  completed slices are never re-rendered.
- The watchdog NEVER restarts a render marked stopped/done, and NEVER starts a
  second render while one is running (pgrep check + the render script's own gate).
- After 3 failed restarts in a row it stops and flags NEEDS AGENT in
  `~/workspace/.render_watchdog/status.json` + watchdog.log. The agent reads that
  status file, analyzes, and starts the render itself if it did not start.
- When a render is cancelled by the user, the agent MUST set status=stopped in
  current.json so the watchdog never restarts it.
- Why renders stop: (1) server restarts — the platform replaces the VM on
  deployments/updates (often hourly); home directory survives, processes die.
  (2) browser crashes — headless Chrome dies under memory pressure (RAM was 97%
  full) and shared-CPU contention. Keep RAM free during renders; never run heavy
  work alongside a render.

## 16. Layout QC — check every frame before delivery (user feedback 2026-12-10)
- Cursor/pointer must land EXACTLY on the button it clicks — never floating beside
  it or on the wrong element.
- No text may be cut off, clipped, or overlapped by stamps, cards, or other
  overlays. Check headers and dates especially (e.g. the "January" white header
  text was cut by the JAN 31, 2027 stamp in the YPP Short).
- Cards and panels (YouTube Partner Program terms card, Studio Earn card, etc.)
  must have clean layout — no overlapping elements, no clipped text, proper
  margins and spacing.
- The YPP 2027 test Short was accepted AS-IS on 2026-12-10 despite these flaws
  (user: "is short ko ase hi ane do") — do NOT re-render it to fix them. Apply
  these checks from the NEXT video onward.
- Before delivering any video, the builder must QC stills from every scene for
  these three things: cursor position, cut/overlapped text, card layout.

## 17. Earshot SFX library — use these sounds FIRST (export complete 2026-12-10)
- 252 code-rendered SFX (44 categories, MIT, no samples) exported to
  `~/workspace/remotion_project/public/sfx/earshot/` — 252/252 WAV files, 67 MB,
  24-bit/48 kHz, verified 2026-12-10.
- Skill: `~/workspace/custom-skills/earshot-sfx-lite/SKILL.md`.
  List: `python3 -m sfxlite list`; render one: `python3 -m sfxlite render <id> -o out.wav`.
- For any new SFX, pick from earshot FIRST before synthesizing from scratch.
  One distinct SFX per motion type; clearly audible under VO, never silent
  (section 6). Subject to the user-confirmed picks in section 6.

## 18. Density — denser SFX + motion than the YPP Short (user verdict 2026-12-10)
- The YPP 2027 Short was mostly accurate, but SFX and motion graphics were TOO FEW.
  Every next video must have MORE of both: 3+ concurrent motions per scene, every
  motion graphic gets its own SFX, no dead frames, no sparse stretches.
- Motion graphics are ADVANCED, dense, layered, alive in every second — never
  normal/basic. The earlier "restraint" approach (few SFX events only) was wrong:
  the MrBeast film's first stems had only 8 point events in all of Part 1 and the
  stem measured −91 dB (silence) at 12s, 16s, 20s, 25s, 40s, 60s. Every motion
  gets its sound; every second gets motion.

## 19. Metadata — from real YouTube search queries (user instruction 2026-12-10)
- Title, description, hashtags and tags come from REAL YouTube search queries
  (autocomplete / Studio Research / top searches / competitor titles), written
  naturally — no keyword stuffing, no abuse, no spam, no misleading claims.
- Main query naturally once in the title (early, ~60–70 chars); main query in the
  first 1–2 description lines, then a real summary; 3–5 relevant hashtags at the
  end of the description; tags = main query + close variants, each a distinct
  concept, within YouTube's 500-character limit.
- No irrelevant trending queries, no misleading metadata.
- Every description delivery includes its keyword list alongside it (the real search queries the description and tags were built from), so the user can see and check them.
- CORRECTION (user, 2026-12-10 ~13:20 EST — "ye spam hai", "ghtya ai"): NO separate keyword list/dump — that IS spam. The search queries must be written as natural sentences INSIDE the description itself. Example: the line "How did MrBeast go viral on YouTube?" IS the description AND the keyword ("kaise viral howa"). Same for "How did MrBeast become the biggest YouTuber in the world?" and "How does MrBeast make money?" — query = description sentence.
- Every upload also gets YouTube CARDS (video / channel / poll) in Studio's Cards editor AND an End Screen (Subscribe + related video) — user instruction 2026-12-10 ~13:24 EST ("cards b lgaya karo YouTube pe upload karte waqt"). Cards are added before publish; for the MrBeast film they were added after scheduling (Netflix + Nokia video cards, channel card, poll "Which story should we tell next?").
- TIMEZONE RULE (user question 2026-12-10 ~13:24 EST): Studio's schedule time is read in the timezone selected in the Schedule dialog's timezone dropdown. "(GMT-0500) Local Time" = EST (New York). 4:00 PM PKT = 06:00 EST — entering 16:00 while the dialog is on EST would publish at 2:00 AM PKT the next day. The dropdown also lists PKT zones (e.g. GMT+05:00 Karachi/Islamabad) — selecting that lets the time be entered directly in PKT.

## 20. Delivery — scene-by-scene when asked; Shorts are never cut from films
- When the user asks for scene-by-scene delivery ("har scene banane ke baad send
  karo"): send each scene as a standalone MP4 with VO + SFX as soon as its frames
  are done. Do NOT wait for the full film to finish.
- A Short cut directly from a long film is COPY-PASTE. A Short needs its OWN story
  and visuals, not a direct cut of the long video (user rejected a MrBeast Short
  cut 2026-12-10: "Wo copy paste ho jayga"). Never propose a film-cut Short as the plan.

## 21. Upload schedule (user instruction 2026-12-10, long-video slot changed twice 2026-12-10)
- Shorts: TWO daily — 7:00 AM PKT and 7:00 PM PKT. Long videos: 8:30 PM PKT, ONE every 2nd day (user 2026-12-10 ~13:30 EST: "short 7 am 7pm long 8.30 pm pkt").
- Whenever the user says "upload" and the time does not match a slot, SCHEDULE it
  instead of publishing immediately. Never publish immediately off-slot.
- Metadata for every upload follows section 19.

## 22. MrBeast film verdict + D28 (2026-12-10)
- MrBeast full film ("How MrBeast Became #1 YouTuber in The World", 496.97s,
  1920x1080 60 fps, 29,818 frames) delivered 2026-12-10 ~10:26 EST. User verdict
  ~11:34 EST: overall OK. Only the chart up/down SFX was bad ("ghatiya") — fixed
  next time, in the next video, NOT in this film. The chart fix is the section 6
  CHART RULE (v1 sounds, played once per event, no tiling).
- Known D28 defect (Team Trees ~235.0–236.8s: caption word-badge partly covers the
  bottom data line "$20M" / "TREES PLANTED · $20M GOAL" for ~2s; the number
  24,000,000 is never covered) was ACCEPTED AS-IS by the user 2026-12-10 ~11:06 EST
  ("Aise hi theek hai"). Do NOT re-render, re-mix or fix D28. The film is final.
- Layout lesson from D28 (applies to every next video): a caption must NEVER overlap
  a bottom data line — keep captions and data lines in separate zones (see section 16).

## 23. YouTube channel ops pipeline (added 2026-12-10)
- Skill: `~/workspace/custom-skills/youtube-channel-ops/SKILL.md` (voice profile
  `voice.md`, notes `README.md`). Built from the trending
  `Jakeschincariol/youtube-agent-skill` repo, vendored for reference at
  `~/workspace/remotion_project/vendor/youtube-agent-skill/`.
- Pipeline: (1) topic research BEFORE script prep — rank by multiple over each
  channel's OWN median views, outliers ≥2.0x, public listings only; (2) hook
  check on 5 properties (specificity, address, stakes, curiosity, brevity) —
  EVALUATION ONLY, never rewrites a user-supplied script (rule 10);
  (3) title + thumbnail pairing lint inside the metadata step — complements
  rule 19, does not replace it; (4) description query test; (5) chapter
  validation for long films; (6) retention reading AFTER publish (hook leak /
  cliffs / slide); (7) comment triage + drafts (user posts); (8) monthly
  channel audit ending in ONE fix.
- NOT in the pipeline: yt-shorts cutter (rule 20 — copy-paste Shorts);
  yt-edit/deadair (recorded-footage tool; this channel's VO is scripted TTS
  with exact timings already in the build); yt-plan weekly shape (schedule
  already fixed by rule 21).
- SECURITY: the upstream content failed an execution-risk check on 2026-12-10.
  Its scripts were read, never run, never copied, never installed. The
  procedures in the skill are done by hand. Running or copying that content
  needs the user's explicit approval.
- Nothing in this pipeline publishes, uploads or posts. Every step ends in a
  draft the user approves.

## 24. VO language = English until user orders a change; no cut frames / no dead space (user order 2026-12-11)
- VO LANGUAGE IS ENGLISH BY DEFAULT for every video — Shorts and long films.
  Never change the VO language to Hinglish/Hindi/Urdu/anything else unless the
  user EXPLICITLY orders a language change ("jab tak main language change karne
  ka na bolun tab tak English mein voice over hona chahiye").
- Presenting a script in another language and getting "Start" is NOT language
  approval. Always state the VO language plainly when presenting a script.
- Incident: the Kodak Short was built with Hinglish VO on 2026-12-11 without the
  user ever asking for Hinglish ("hinglish me kisne bola tujy"); English redo
  approved and queued. Do not repeat.
- NO CUT FRAMES / NO DEAD SPACE (extends section 16): no frame, card, image,
  text or element may be cut off or awkwardly cropped in any scene ("na to koi
  frame kata ho"), and no scene may have large empty dead space. Every image
  card must be properly framed and labelled.
- Layout QC stills of EVERY scene must be inspected before render/delivery —
  specifically checking for cut/cropped elements and dead space, not just
  overlaps.
- Incident: Kodak "THE EMPIRE AT ITS PEAK" scene (user screenshot 2026-12-11) —
  huge empty middle between the counter block and the camera cards, film-strip
  card cropped with no label. User called it badly made; fix applied in the
  English redo. Do not repeat.
- ALL WORK IN ENGLISH; SUMMARIES IN ROMAN HINGLISH (user
  order/correction 2026-12-11): whatever work is done — video work or any
  other work, including scripts, VO, metadata and documents — is done in
  English; summaries/reports given to the user are in Roman Hinglish (Latin
  script), not English or Devanagari. The user explicitly corrected the
  summary language by spelling H-I-N-G-L-I-S-H and saying Roman Hinglish.

## 25. GitHub render pipeline + auto-retry (user decisions 2026-12-11)
- Heavy work (render + mix + QC) runs on GitHub Actions in the user's public
  repo; all prep (script, visual, VO, images, code, captions, SFX) is ready
  locally beforehand. After each run the video is downloaded to our server,
  saved, then DELETED from GitHub. VO/SFX inputs, motion graphics and
  reusable reference assets stay in the repo permanently. Social Watcher code
  must NEVER be pushed to GitHub or leave our server.
- Timings are recorded every run (video length/frames, render, mix, QC,
  total; Shorts and longs separately) in ~/workspace/github_render/TIMINGS.md.
- AUTO-RETRY (user order 2026-12-11): if a GitHub job fails, it restarts
  automatically, max 3 attempts total, identical inputs. After 3 failures
  the reason is reported to the user AND the issue is fixed and the job
  re-entered — never report-and-stop. QC-gate/SFX/graphics failures are
  NOT blind-retried (identical inputs would fail again) — fix them, then
  re-run. Rate-limit/403 stops everything. Implemented as
  `dispatch-watch` in ~/workspace/custom-connectors/custom.github/bin/gh.py.
- SLICED LONG VIDEOS (user order 2026-12-11): long videos render in
  slices on GitHub (render-sliced.yml: plan -> parallel slice matrix ->
  concat -> mix -> QC + seam check) so a failure re-renders only the
  failed slice. Sizing: roughly one slice per 2 minutes, min 4, max 12
  (slice_count=0 auto from total_frames/fps), cuts snapped to scene
  boundaries nearest equal length. GitHub Free: 20 concurrent jobs,
  matrix cap 256, public minutes unlimited, 4 vCPU/16 GB per runner;
  workflow max-parallel 12. Slice artifacts keep 7 days; after final
  download + verification ALL artifacts (slices + final) are deleted
  from GitHub. Frames must stay deterministic (no unseeded Math.random /
  Date.now in render paths). Per-slice + combine/mix/QC/total timings go
  in TIMINGS.md. Built + locally validated 2026-12-11; overlay ready to
  push at ~/workspace/github_render/sliced_overlay/, first real test is
  the next long video. This section's repo copy rides the next
  incremental commit.
- DELETE RUN HISTORY (user order 2026-12-11): after every GitHub render
  completes and the artifact is downloaded + verified + deleted, DELETE
  the workflow run itself (`gh.py delete-run <run_id>`), so no render
  history is visible to repo visitors. Workflow files stay (needed to
  render); run history does not. Timings/QC records stay local
  (TIMINGS.md). Never delete an in-progress run. First applied
  2026-12-11: Kodak + both Versus runs deleted, runs list verified
  empty. This section's repo copy rides the next incremental commit.

## Thumbnail template (user, 2026-12-14)
One clean thumbnail template like the Temu long thumbnail for ALL long videos: not crowded, one big subject, 2-3 words only, no title-word repeat. Change subject/color/words per video (branding, not duplicate). Apply to every long video after Temu and every future long.

## Dark cinematic documentary asset list (user order 2026-12-23)
Har is style ki video ke liye: official sites/newsroom, global news (BBC/Reuters/Forbes/IGN/Polygon/Dawn/Geo), social posts (Twitter/FB/Insta/YouTube/comments), documents (court/sarkari orders), numbers/charts, purana record/screenshots, shakhsiyat/interviews, muqabla, awam reaction/memes, esports, purane akhbaar, TV news, share graph, qanooni kagaz, bayan quotes, muqabla table, duniya map, timeline, purane ads, aaj ki haalat.
Video mein: kahani script chapters, har fact ka saboot screen par headline highlight, dark cinematic bare alfaaz cut-out, chapter cards rang, counters/graphs/timeline/map, stamp/headline zoom, choti screen clips filter mute apni VO, SFX har motion, captions highlight, aakhir sawal. Bekar filler nahi, har asset VO match. Poori list: ~/workspace/DOCUMENTARY_STYLE_LIST.md
