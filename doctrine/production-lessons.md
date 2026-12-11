# Production lessons — documentary builds on Remotion

> **Remotion edition.** These lessons were earned on the givemotion engine (a 15 s data-story,
> an 8-minute 14-chapter company history, the Netflix Short V1–V4) and verified again in the
> Remotion pilot. Each lesson is stated in its Remotion form. The failure *classes* that came
> from givemotion's tween engine (competing tween owners, clip windows, dash ownership) cannot
> occur in frame-pure rendering — but every lesson below has a Remotion shape, and the
> verification habits transfer unchanged. Read before building anything longer than ~30 s.

## Contents

- Workflow for long videos
- Pitfalls verified by rendered frames
- Remotion-specific lessons (from the pilot)
- Engine limits to respect

## Workflow for long videos

1. Script first: narration and visual direction as separate lines per chapter, plus fact
   notes. Spell numbers out in narration text ("fifty million dollars") so TTS reads them
   correctly. Every on-screen figure must trace to the fact notes; never invent statistics.
2. Voice-over before visuals: one audio file per chapter, measured with ffprobe. All timing
   derives from measured durations, never word-count guesses alone.
3. Build in parts of ~90–100 s (about 3 chapters) as separate compositions; join parts with
   ffmpeg stream-copy concat when codec parameters match (1920×1080, 30 fps, H.264 + AAC).
4. After every render: extract stills (≥2 per chapter, ≥1 mid-animation), read them, fix,
   re-render. A part is done only when its frames have been read.
5. Render cost on this machine (1.5 shared CPU / 6 GB): Remotion measured ~0.34–0.37 s/frame
   end-to-end for DOM scenes in the pilot (givemotion measured ~0.56 s/frame on the same
   material, ≈4.4× realtime at 1080p30). WebGL (deck.gl) scenes are far more expensive in
   both engines — budget them as hero shots (see `doctrine/2.5d-deckgl.md`). Render
   sequentially; never two renders at once on this box.

## Pitfalls verified by rendered frames

- **Stacked caption plates.** If only a caption's words fade, every backing plate stays
  visible at once. The `Caption` component computes ONE opacity for the whole unit
  (plate + words) — never animate words and plate separately.
- **Timing scope confusion.** All animation is a function of the frame a component sees.
  Inside a `<Sequence>`, `useCurrentFrame()` is *local* to the sequence; at film level it is
  absolute. Pick one convention per component, name props accordingly (`startFrame` is local
  unless documented otherwise), and never mix the two in one calculation — a caption timed
  in absolute frames inside a scene sequence shifts by the scene's offset, silently.
- **Draw-on paths visible from frame 0.** A path rendered with its final dash state shows in
  full before its draw starts. Draw-on components (`ChartLine`, `CrownFinale`, route paths)
  gate on progress: before the start frame the stroke is fully offset (invisible); the
  reveal is `strokeDashoffset = (1 − progress)` with `pathLength = 1`.
- **Edge seams on camera push-in.** A scene exactly frame-width clips glow layers at the
  edge, leaving a dark seam. Use a backdrop larger than the frame in the base colour; keep
  glow layers inside safe margins.
- **Silent text overflow.** Long wordmarks overflow cards without failing the render. Widen
  the card or reduce type first; treat any overlap seen in a still as real until a frame
  proves the layering intentional.
- **Shared vertical zones.** A persistent bottom timeline will strike through hero text
  staged in the same strip. Reserve the bottom strip for timeline + captions only.
- **Low-contrast overlays.** Bright numerals over bright graphics need a translucent
  backing plate.
- **Endpoint-only counter checks.** Counters can start and end correctly and still be
  broken mid-way. Capture one mid-animation frame and confirm an intermediate value. (The
  Remotion pilot's counter reproduced the reference mid-values digit-for-digit — that is
  the standard: check them, don't assume them.)
- **Still-window flags.** Deliberate hold beats get flagged as "still" while ambient motion
  runs through them. Verify in frames before fixing a non-problem.
- **Missing glyphs.** Arrows and decorative symbols may render blank in the bundled fonts.
  Prefer ASCII / en-dashes in on-screen text and check final frames for gaps.
- **One owner per property.** Frame-pure rendering removes competing *tween* owners, but a
  parent and a child can still both transform the same element. Camera wrapper + scene
  shake + element entrance writing `transform` on *nested* divs is fine — they compose; two
  components writing the SAME div's transform for different purposes is the trap: the inner
  render wins and the outer motion silently vanishes. Rule: each element's style is
  computed in exactly one component; compose motion by nesting, never by sharing.
- **Ghosted arrivals.** A travelling prop whose opacity is computed in a different place
  than its position can arrive semi-transparent. Standard: the component that moves a prop
  also computes its opacity in the same function, ending at exactly 1 with a small scale
  settle (`EnvelopeRoute` is the reference). Verify with a still ~0.3 s **after** the
  arrival, not only mid-travel.
- **Draw-on fill showing early.** An SVG shape with a fill (a crown, a blob, a badge) shows
  its fill from frame 0 while its stroke is still drawing on — the reveal is spoiled.
  Standard: tie the fill to the draw in the same component — `fillOpacity` follows the same
  progress value as the stroke reveal; add a soft glow/scale pulse after completion as
  follow-through (`CrownFinale` is the reference).
- **Entrances need a landing check.** Every entrance pattern above fails silently at its
  *end*, not its middle. For any hero entrance, capture one still at entrance-end + 0.3 s
  and confirm final opacity/scale/position.
- **Dash patterns are switched, never shared.** A path that draws on and then keeps a
  flowing dotted pattern afterwards (the mail route) must be ONE component switching its
  dash state on a frame threshold: draw-on state (pathLength-normalised reveal) until the
  draw completes, then the authored dash pattern with the offset animated in matching
  units. In givemotion a tween owned the dash and a hand-written offset in the wrong units
  made the route vanish for ~3 s while every check stayed green; here the equivalent bug
  is two components rendering the same path, or an offset computed in pathLength units
  against a user-unit pattern.
- **Full-frame flashes and leaks smear scene opens.** A light-flash or light-leak overlay
  at peak opacity ≳0.45 (a full-frame radial gradient) does not read as a transition — it
  fogs the incoming scene for its whole first second, compounding any fade-ins underneath
  (a finale that opened on a gold smear with only a "$0.0B" counter visible). Cap flash/leak
  peaks around 0.2–0.3 and keep them short (≤0.8 s); verify with a still ~0.2 s into the
  incoming scene, not only at the transition's midpoint. Also: a counter must never be
  visible before its count starts (the "$0.0B" placeholder) — gate its opacity to its
  entrance.
- **Sequences gate their children.** A `<Sequence>` mounts its children only inside its
  window — an animation that must cross a scene boundary (the caption crossfade across a
  join, a carried element) placed inside a scene sequence is cut at the boundary no matter
  what its frame math says. Anything that crosses a join lives in the film-level overlay,
  outside the scene sequences. (The givemotion form of this lesson was clip windows eating
  crossfades; the fix is the same shape.)
- **SFX key to the impact frame, not the animation start.** A sound placed at an
  animation's start time fires when the motion *begins*, but the viewer syncs it to the
  moment the motion *lands* — a stamp that falls for 0.28 s is heard as "wrong" when its
  thud plays at the fall's start, ~280 ms before impact. Verified by measurement on a
  Short: template correlation showed the mix itself was sample-exact (every event within
  4 ms of the SFX map, VO at 0 ms), yet the stamp/error cues sat 150–300 ms ahead of their
  visual impacts because the map had been authored from animation starts. Rule: when
  authoring an SFX map from a composition, use the impact/landing frame (start + duration
  for falls, slams, drops and settles; the completion frame for draw-ons), and verify sync
  by measuring both the audio onset (template correlation against the mix) and the visual
  onset (frame-diff spike) — stills alone cannot prove sync, and loudness in a window
  cannot either.
- **"Frozen video" is usually dead air, not duplicated frames.** A viewer reporting that a
  video "sticks" may be watching near-zero-motion holds, not a broken file: check for
  exact-duplicate frame runs first (there were none), then run freezedetect — long flags on
  dark, small-subject scenes mean the *design* holds still (a parked prop, a finished
  counter, a slow map drift), and the fix is continuous micro-motion in those spans
  (drifting motes, a travelling glow, a breathing plate, a gentle camera move), not a
  re-encode. A scene whose biggest change is a small counter's digits will flag as frozen
  no matter how correct the counter is; give the frame around it a life of its own.
- **Camera moves crop edge-anchored elements.** A scene-level push-in/pull-back scales
  around the frame centre, so anything parked within ~3% of an edge (a traveller at its
  path start, a map label at the frame edge) slides off-frame for as long as the move
  runs. Either start such elements ≥4% inside the frame, or verify a still at the move's
  most-cropped moment. The same applies to deck.gl map labels: the `DeckMap` declutter
  only resolves label-vs-label collisions — it does not guard frame edges or arcs crossing
  a label (use the `labelPlate` prop when arcs cross the label band, and anchor edge
  labels inward).

## Remotion-specific lessons (from the pilot, 2026-12-06)

- **An ungated `interpolate` shows its FROM value.** At progress 0 an interpolate returns
  the from-value, so an impact ring authored as `opacity: interpolate(p, [0,1], [0.9, 0])`
  renders at opacity 0.9 from frame 0. Gate every effect that must not exist before its
  moment: `frame < start ? 0 : …`. (Caught in the pilot's first still pass.)
- **A spring's landing frame is emergent.** `spring()` settles when physics says so; it
  cannot promise to land on the exact frame an SFX map demands. For SFX-locked landings
  use the hybrid: `interpolate` + `Easing.in(Easing.exp)` for the approach (landing exact
  by construction), `spring()` only for the settle/squash afterwards. The `Stamp`
  component is the reference implementation — its landing stayed on frame 150 and the
  givemotion-mixed audio stayed in sync untouched.
- **Captions need `text-wrap: balance` explicitly**, or their line breaks differ from the
  reference design (Chrome wraps differently once the plate is a React inline style).
- **Fonts are self-hosted in this sandbox.** Headless Chrome here cannot reach
  fonts.gstatic.com (`ERR_SSL_PROTOCOL_ERROR`), so `@remotion/google-fonts` times out on
  its delayRender handles. The system loads Bebas Neue + Inter from `public/fonts/` via
  FontFace + delayRender (`src/fonts.ts`). On an open network the standard package works;
  keep the self-hosted path anyway — renders must not depend on the network.
- **deck.gl updates go through an every-render effect.** Create the `Deck` once (mount
  effect), then in an effect that runs after EVERY render call
  `deck.setProps({viewState, layers})` + `deck.redraw(true)` (synchronous redraw, so the
  screenshot never races the GPU queue). Never animate deck.gl from `requestAnimationFrame`,
  wall-clock time or deck transitions — they are not seekable. Animated accessors still
  need `updateTriggers`. Full contract: `doctrine/2.5d-deckgl.md`.
- **GeoJSON is bundled, not fetched at frame time.** The world/US data files ship in
  `public/data/` and are imported into the bundle, so frame 0 never waits on the network;
  the only async step left is the deck.gl canvas itself, held with delayRender until its
  first frames settle.

## Engine limits to respect

- No character system: no ready-made characters, rigging or lip-sync. Hand-drawn SVG
  characters render static or drift off-design. Character-acted stories are out of scope;
  the system's strength is faceless motion graphics — data stories, company histories,
  timelines, charts, counters, kinetic type.
- The engine cannot listen to audio. Voice-over quality is a human check, not a frame check.
- Caption timing by sentence proportion (chapter duration × word share) is approximate
  sync, not word-timestamped; say so in delivery notes.
