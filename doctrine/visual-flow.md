# Visual flow: every beat gets its visual — no empty frames

> **Remotion edition.** This doctrine was ported from the givemotion skill pack (2026-12-06) when Remotion became the production engine. The rules are unchanged; every engine mechanic named below is the Remotion form: components in `src/components/`, frame-pure functions of `useCurrentFrame()`, `interpolate()` + `Easing.*`, `spring()`. The givemotion failure classes that came from competing tween owners (clip windows, dash ownership, two-owner conflicts) cannot occur here — nothing animates except as a function of the current frame.

Purpose: read this BEFORE building any video. It maps what the narration says to what must be on
screen at that moment, so every frame is full, matched and moving. An agent that follows this file
does not need to invent its own system.

Contents
- The core rule
- Mark up the script first
- The mapping table
- Extended categories: weather & time · screens & UI · documents · reactions · comparisons · camera language
- The machine-readable map and the tools (scanner, empty-frame checker, scene templates)
- Layering order and timing
- Transitions between beats
- Cinematic motion (no static holds, no linear slides, cinematic camera, story-first)
- Pacing system
- Typography system
- The fact-gate (before any build)
- Asset index: search before you build
- Portrait (9:16) production
- Shorts from a finished film
- Analytics feedback loop (after publishing)
- Multi-language versions (optional)
- Verify: the empty-frame audit

## The core rule

**No empty frames.** Every narration beat gets a visual matched to what the words say:

- The text says "hi" → a waving-hand icon animates.
- The text names a plane, car, train, ship, mountain, map, factory, fire → **that subject appears**
  (2.5D vector depiction, a deck.gl layer, or a 3D model when the asset library lands).
- The text gives a number → the number counts; a price → money visuals; growth → a chart draws.

Text alone on an empty (or merely decorative) background is a **defect**, on the same level as a
wrong figure. A beautiful background does not excuse a missing subject: if the words are about a
train, the viewer must see a train. When a beat has no concrete subject, its visual is the previous
subject still alive (held, breathing, ambient motion) or the abstract visual for its beat type
(counter, chart, kinetic type) — never a bare title card holding still.

## Mark up the script first

The script's `VIS:` line for each beat names its visual from the table below, in this form:

```
VO:  "…and then the first plane crossed the Atlantic…"
VIS: subject: plane, 2.5D vector, crosses left→right on a route line; enters 0.3 s before "plane"
```

If you cannot fill in the subject for a `VIS:` line, the beat is not ready to build. One beat =
one hero subject; a beat that names two subjects gets the one the sentence is *about* as hero and
the other as a supporting layer (smaller, dimmer, later — the hierarchy rules in `README.md`).

## The mapping table

"Build with" is what exists today. "Missing" is honest: do not fake it, use the stated fallback.

### Vehicles

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| plane / flight / airport | 2.5D plane silhouette crossing a sky layer, contrail drawing behind it; a route arc when a route is named | Vector shapes + SVG path travel (frame function); deck.gl `ArcLayer` for map routes (`doctrine/2.5d-deckgl.md`) | Have it. A true 3D plane model: **missing** until the 3D asset library lands |
| car / drive / road trip | Car silhouette on a road strip, wheels turning, background layers parallaxing past | Vector environment, layered strips at different speeds | Have it |
| train / railway | Train moving along a track line across frame, stations as ticks it passes | Vector + path travel | Have it |
| ship / boat / ocean voyage | Ship on layered waves, wake trailing, slight bob | Vector + wave layers on clip time | Have it |
| rocket / launch / space | Rocket rising on a drawn path, flame + smoke particles, stars fading in | Vector + a particle burst component (sparks/dust, frame function) | Have it. 3D rocket: **missing**, same as plane |

### Places

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| a country / the world / expansion | The map itself, regions lighting or rising | deck.gl extruded map (hero shots) or the vector dot-grid map for long scenes | Have it |
| mountains | Layered ridge silhouettes, parallax, snow caps catching light | Vector ridges (3+ layers). On a data map: deck.gl extrusion look | Have it as silhouettes. Real terrain: **missing** (needs elevation tiles) |
| road / highway / journey | Road strip unrolling, dashed centre line drawing on, the route line travelling | Vector draw-on (`fromTo draw 0→1`) | Have it |
| city | Skyline silhouette layers, windows lighting up one by one, traffic dots below | Vector environment | Have it |
| store / shop / retail | Storefront: awning, sign, door, shelves hinted inside, a customer silhouette | Vector environment (the Netflix store scene is the pattern) | Have it |
| office / company / meeting | Desk + chair silhouettes, window wall, chart on the wall when numbers come | Vector environment | Have it |

### Nature and elements

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| fire / burn / crash-and-burn | Flame shapes flickering (scale/skew from a noise function of frame), embers rising, warm glow pulse | Vector flames + particle-burst sparks | Have it |
| water / sea / rain | Layered waves sliding; rain = streaks falling on clip time; ripples where things land | Vector layers | Have it |
| air / wind | Curved streamlines travelling across frame, dust/leaves drifting with them | Paths + particles | Have it |
| lightning / storm | Bolt path drawing on in one fast stroke + a one-frame flash + dark cloud silhouettes | Vector draw-on | Have it |
| electricity / power | A glowing pulse travelling along a wire/line to its destination | dash offset as a function of frame | Have it |
| light / day / hope | Glow orb blooming, rays, a light sweep across the scene | Gradients + blur layers (techniques/light-and-depth) | Have it |
| darkness / night / blackout | Palette dims, moon/stars, lit windows going dark one by one | Vector + opacity choreography | Have it |
| gas / fuel / energy cost | Gauge needle swinging, pump icon, vapour wisps rising | Vector icons drawn as simple shapes | Have it (drawn icons; there is no icon font — never rely on emoji/unicode glyphs, they can render blank) |

### Machines and infrastructure

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| machinery / factory / industry | Gears rotating into each other, a conveyor line, factory silhouette with chimneys and drifting smoke | Vector SVG (rotation on clip time) | Have it |
| power lines / grid | Poles marching past, sagging wires, a pulse travelling the wire | Vector + stream pulse | Have it |
| traffic / routes / network | Routes as arcs/lines with moving dashes and travelling dots between hubs | deck.gl arcs for map scale; vector paths in a scene | Have it |
| lights / signals | Traffic light cycling red→amber→green, blinking beacons on towers/masts | Vector, timed to the beat | Have it |
| weapons / war / conflict | Iconic silhouettes only (a gun/tank outline as a flat icon), a flash burst if the beat needs impact | Vector silhouette | Have it as icons only — flat and symbolic, never graphic or photoreal |

### People (faceless — the rule stands)

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| a person / founder / crowd / customers | Faceless silhouettes: walking figures with articulated limb swing, crowd dot-fields, simple icon figures | Vector silhouettes | Have it **as silhouettes only**. No faces, no acted characters, no lip-sync — the engine has no character system (hard limit, `PRODUCTION_GUIDE.md`) |
| greeting / "hi" / welcome | A hand icon waving (rotate ±20° twice), a speech bubble popping in | Drawn vector icon | Have it |
| agreement / deal / partnership | Two silhouette figures + a handshake icon / two arrows converging into one | Vector icons | Have it |

### Abstract beats

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| a number / statistic | The number counting up, tabular numerals, a backing plate if it sits on a bright scene | the `Counter` component; verify a mid-count frame | Have it |
| money / revenue / price / cost | Counter + coin/bill icons stacking; a breakdown becomes a Sankey flow | Counters + the `ChartLine` component / hand-built SVG Sankey | Have it |
| growth / decline / change | Line or bar chart drawing itself, glowing head dot, arrow in the direction of the story | the `ChartLine` component | Have it |
| a word / name / letters | Kinetic type: per-word or per-char stagger, scramble settle, typewriter where it fits | `KineticType`, scramble settle, the typewriter pattern — all frame functions | Have it |
| time / a date / years passing | The progress timeline filling, a calendar card flipping, clock hands sweeping | Vector; the documentary timeline is the standing pattern | Have it |
| an idea / invention / insight | Lightbulb drawing on + rays bursting once | Vector draw-on + a particle burst | Have it |

### Weather and time

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| rain | Rain streaks falling over the held scene, ripples on the ground line | Vector streak layers on clip time | Have it |
| snow / winter | Snow dots drifting down with sway, ground whitening | Particles on clip time | Have it |
| storm / crisis weather | Dark clouds rolling in, wind streamlines, lightning beats | Layers + the lightning recipe | Have it |
| day → night / time passing | Sun arcs down, palette shifts, moon and lit windows rise | Gradient + palette choreography | Have it |
| a clock / deadline / waiting | Clock hands sweeping to the named time; a deadline gets a filling ring | Vector clock | Have it |
| a date / months or years later | Calendar pages flipping to the date; years = the progress timeline filling | Vector cards + timeline | Have it |
| a season | The held environment cross-fades through the season's palette and particles | Palette + particles | Have it |

### Screens and UI (essential for website/tool documentaries)

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| a phone / TV / computer | The device as a 2.5D object, screen glowing, content scrolling inside it | Vector device (phone block as a base) + inner UI layers | Have it |
| a website / app / tool / a click | A window mockup of the named product — **our own stylized recreation, never a copied screenshot** — cursor moves, clicks, the named feature lights up | browser-window / phone / cursor components + UI layers | Have it |
| typing / searching / signing up | Real text typing into the field, letter by letter, caret blinking | the typewriter pattern inside the mockup | Have it |
| streaming / pressing play | The play button pulses, the poster wall scrolls, a progress bar starts | Vector UI layers | Have it |

### Documents

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| news / an announcement | Newspaper front page slamming in, headline as kinetic type, small print blurred | Vector document card | Have it |
| a contract / signature / patent | The page, a signature drawing itself on the line, page slides into a folder | Draw-on path on a document card | Have it |
| rejected / approved / bankrupt / a verdict | The word as a rubber stamp slamming on with a tiny shake | Vector stamp (the standing documentary pattern) | Have it |
| an award / record / certificate | Certificate card rising, seal and ribbon, light sweep | Vector document card | Have it |
| files / letters / mail | A pile of files or envelopes stacking/fanning; one envelope travels for a single delivery | Vector cards, staggered | Have it |

### Emotion and reaction icons (drawn icons only — never unicode/emoji glyphs, they can render blank)

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| a question / mystery | A big ? icon bouncing in over the dimmed subject | Drawn vector icon | Have it |
| shock / surprise | Radiating burst lines, the key word/number slamming bigger, one sharp shake | Vector burst + kinetic type | Have it |
| an idea / realization | Lightbulb drawing on, rays bursting once | Draw-on + a particle burst | Have it |
| love / fans / devotion | Heart icon pulsing once, warm palette lift | Drawn vector icon | Have it |
| warning / risk / a mistake | Warning-sign icon, accent turning amber/red, slow pulse on the threatened element | Drawn vector icon | Have it |
| success / it worked | Check mark drawing on in a circle, subject brightening | Draw-on | Have it |
| failure / the end | The subject cracking/falling/dimming, an X drawing on, dust settling | Vector + particle-burst dust | Have it |

### Comparisons

| Beat says | Visual | Build with | Status |
|---|---|---|---|
| versus / a rival | VS split screen: both subjects alive at once, sizes and colours telling the story, a seam or crack between | Split composition | Have it |
| before / after | Wipe with the subject as the wipe edge, or the same scene re-dressed in the new era's palette | Wipe / morph | Have it |
| head-to-head numbers | Both sides' bars/counters growing side by side from one axis | Chart blocks, mirrored layout | Have it |

### Camera language (director's choice — pick per beat, it is not keyword-matched)

| Move | Use it for | Build with |
|---|---|---|
| Drone-style push-in | Arriving at a place, or closing on the one detail the next line reads | camera-wrapper push; `DeckMap` zoom lerp |
| Map journey | Any travel/expansion beat: the camera follows the route as it draws | deck.gl `view(t)` path, or camera following a vector route |
| Parallax drift | Holding a scene alive: layers shift at different rates | parallax layers (frame functions) |
| Slow orbit | A hero subject's big moment (a product, a building, the map) | `DeckMap` bearing drift; vector: rotating highlight + parallax |

## The machine-readable map and the tools

- **The map as data:** `doctrine/visual-flow-map.json` is this table in machine-readable form —
  every category with its keyword list (English + common synonyms), recipe, build route and honest
  status. When you add a row to the table above, add it to the JSON too (same `id`).
- **Script scanner:** `node tools/visual-flow/scan-script.mjs <script.md>` reads a script in the
  house format (`VO:` lines under chapter headings) and prints, per beat, the suggested category +
  recipe, the keywords that matched, and runners-up — write the script's `VIS:` lines from its
  output instead of from taste. Beats with no match get the fallback (hold the previous subject,
  alive + kinetic type); the summary line counts them. Its closing FACT-GATE section lists the
  lines carrying numbers/dates/claims to verify (see the fact-gate), and `--shorts --audio-dir
  <dir>` writes a `SHORTS_PLAN.md` (see Shorts from a finished film).
- **Empty-frame checker:** `node tools/visual-flow/check-empty-frames.mjs <video.mp4>` samples a
  rendered film and reports timestamped spans that look empty (background-colour dominance in the
  content area, captions/timeline band excluded). Run it on every finished part; each reported
  span gets a human/agent frame check — it flags candidates, it does not convict quiet beats.
- **Scene templates:** the five standing scenes — intro sting, chapter card, map scene
  (deck.gl), chart scene, quote scene — live as parameterized components in
  `src/components/` (see the component inventory in `README.md`). Compose the scene you need
  from the library and change its props; do not redesign these per film.

## Layering order and timing

Every frame is built in this order, back to front:

1. **Environment / background** — the place the beat happens in (sky, store, map, ridges), with its
   own slow ambient motion. Never a dead flat frame.
2. **Subject** — the hero from the mapping table, biggest and brightest, most motion.
3. **Data layer** — charts, counters, labels that belong to the subject (pinned to it, riding it:
   `data-anchor`), never floating unrelated in a corner.
4. **Captions / text** — bottom strip only, on their plate; hero text lives in the subject layer's
   space, out of the caption strip.

Timing: the visual arrives **with its word or up to ~0.3 s before it** — the eye should land on the
subject as the word is spoken, never seconds after (a visual that arrives late reads as a mistake)
and not long before (it spoils the line). The subject stays alive for the whole beat: ambient
motion, a hold with breathing scale, particles — a frozen subject is an empty frame with a picture
in it. Exits are shorter than entrances and hand over to the next beat's subject.

## Transitions between beats

So the viewer never gets bored and never gets lost:

- **Same place, new moment** → match cut or a short push: the subject carries across.
- **A journey A → B** → the camera follows the route line / vehicle; whip in the direction of
  travel, never against it.
- **Before / after, then / now** → a wipe, with the subject itself as the wipe edge when possible.
- **Contrast beats** (rich/poor, giant/startup) → split-screen slide: both subjects on screen,
  sizes telling the story.
- **Chapter change** → the established card + light streak; inside a chapter, never a chapter card.
- **Data beat after a scene beat** → the subject shrinks/flies to become the chart's anchor
  (a carried-element morph) instead of cutting to a bare chart.

## Cinematic motion (user rules, 2026-12-06 — binding on every production)

Four rules from the user's critique of the first Short. They override any "good enough"
instinct below them; the empty-frame audit at the end of this file now checks for them.

### 1. No static holds — everything on screen stays alive

Any element that sits on screen longer than ~1.5–2 s must have continuous life: drifting
position, breathing scale (a slow 1.00→1.03 `sine.inOut` loop), parallax layers moving at
different speeds, a light sweep crossing it, particle motes, a glow that pulses. This applies
to *held* shots most of all: a "hold" is a framing decision, never a frozen frame. The audit:
sample two frames ~1.5 s apart inside every hold — if a region is pixel-identical, it fails.
(The one deliberate exception: a progress/timeline bar filling linearly — it *is* time; and a
caption plate while it is being read — its words are the motion's focus, the scene behind it
still moves.)

### 2. No linear slides — movement is physical

Pure linear position movement is banned: it reads as robotic. Every move accelerates and
decelerates and carries **secondary motion**: follow-through sway, a few degrees of rotation,
a scale settle on arrival, a shadow/glow that reacts. The approved easing set:

- Entrances: `expo.out`, `power3.out`; with weight: `back.out(1.4–1.7)` (overshoot = settle).
- Exits: `power2.in`, at 60–70 % of the entrance duration.
- Travel A→B (visible the whole way): `power2.inOut` / `sine.inOut`; travellers also rotate
  a few degrees along their heading and settle on arrival.
- Ambient drift: long `sine.inOut` loops only. `linear` is for loops that must not pulse
  (spins, tickers) and for the progress bar — never for a slide.
- In Remotion there are no hidden engine defaults to fall into: every value is computed in
  the component, so the trap is purely *authoring* — a raw `frame / duration` fraction used
  directly as a position IS a linear slide. Always pass the fraction through `Easing.*` or
  a `spring()` first. (CSS transitions/animations are banned in compositions for the same
  reason: they run on wall-clock time, not on the frame.)

### 3. Cinematic camera and transitions — named recipes

The camera is never fully still during a beat; even a held shot gets micro-drift. Reusable
recipes (name them in the shot list so the next agent builds the same move):

- **Slow push-in** — scale 1.00→1.04 (long scene: →1.06) across the whole beat, `sine.inOut`;
  push toward what the viewer reads next, never into empty space.
- **Pull-back reveal** — start at 1.06 and settle to 1.00 as the environment opens up.
- **Parallax dolly** — background layer drifts one way at ~30 % of the foreground's speed
  (orbs/backdrops vs subject), opposite signs; depth comes from the speed difference.
- **Whip-pan** — the outgoing panel accelerates out (`power2.in`, ≤0.45 s) while the incoming
  panel decelerates in (`power2.out`) with a 0.1–0.15 s overlap and a horizontal blur/stretch
  at the fastest frame (a scaled, blurred ghost of the subject sells the blur; keep it subtle).
- **Match cut** — cut on a shared shape/position: the envelope that lands in scene N is the
  envelope that opens scene N+1; a circle in one scene is the coin/chart-dot in the next.
- **Light-flash / light-leak** — a 0.25–0.4 s radial glow (white for a flash, brand-gold for
  a leak) sweeping or blooming across the cut point; covers a hard cut with energy. Use at
  most once or twice per film, on the biggest turns.
- **Micro-drift (held shots)** — ±6–10 px translation + ≤0.5 % scale over 4–8 s, `sine.inOut`
  yoyo; the shot breathes without going anywhere.

### 4. Story first — data lives inside the world

Beats play as *moments in an environment*, not as slides: foreground / midground / background
depth, a subject that acts, light that changes. Data is **embedded in the world** wherever the
beat allows: the chart is on the TV screen in the room, the counter is the number on the
receipt / billboard / storefront sign / phone screen, the map is the hero environment the
camera travels over. A floating infographic panel is the last resort: when a pure data beat is
unavoidable, surround it — environment behind it, an embedded frame or plate that belongs to
the world (a marquee, a screen bezel, a paper document), camera motion over it — so it still
reads as a scene. Test: mute the captions and ask "is this a place, or a slide?" If it is a
slide, it fails this rule.

## Pacing system

- **A new visual beat every 20–30 s at most.** A beat = a new subject, a chart arriving, a stamp,
  a map move — not a caption change. Ambient motion runs continuously underneath; beats are the
  punctuation. If a stretch of script has no beat for 30 s, split it or give the held subject a
  new move (a camera push, a data layer arriving, a prop changing state).
- **Hook inside the first 3 seconds.** Frame 0–3 s carries the film's strongest material: the
  biggest number, the impossible question, or the hero subject mid-action. No logos, no slow
  fade-ins, no "in this video we will…" — the hook IS the first beat.
- **Every chapter ends hanging.** The last beat of a chapter lands on an unresolved question, a
  counter stopped mid-rise, a door not yet opened — the next chapter's card answers it. Never end
  a chapter on a conclusion; conclusions are for the final chapter only.
- **Cut rhythm.** Entrances fast (0.4–0.8 s), reading holds ~1 s + 0.25 s per word, exits at
  60–70 % of the entrance length. Never two slow beats back to back; a quiet beat follows a loud
  one (contrast is what makes both read). Every ~60–90 s inside a chapter, a mini-hook: a stamp,
  a reversal, a big number — something that re-earns attention.
- **The narration sets the beat clock.** Derive beat times from the measured chapter audio, not
  from word counts (the production workflow in `README.md`).

## Typography system

The standing documentary system (from the shipped films — do not redesign per film):

- **Fonts.** Display: **Bebas Neue** (hero numbers, chapter titles, stamps, HUD counters).
  Body/captions/labels: **Inter**. Both are bundled with the system (`public/fonts/`); no other display font
  without a brief that says so.
- **Palette.** Background `#0B0F19` (deep navy/charcoal); text cream `#F5EFE0`; protagonist /
  growth red `#E50914`; money and milestones gold `#F5C518`; decline red-orange; profit/comeback
  green. Accent colours are roles, not decoration: one accent per line's key word.
- **Sizes at 1920×1080.** Hero numbers 120–200 px; chapter titles 96–140 px; headlines 64–96 px;
  body and chart labels ≥ 36 px; captions 40–44 px. Minor HUD labels may go to 22–28 px only when
  they carry no essential meaning — the stills audit warns under ~28 px, and it is right.
- **Captions.** Sentence-level, cream on a translucent dark plate, max 2 lines, in the **bottom
  strip only** — the bottom ~12 % of the frame is reserved for captions + the progress timeline,
  and hero content never enters it. Side margins ≥ 56 px everywhere.
- **Numbers.** Counters always tabular numerals (`font-variant-numeric: tabular-nums`) so digits
  do not jitter while counting; a number over a bright graphic gets a backing plate.
- **Contrast.** Light text only on dark plates/backgrounds; if a frame fails the stills audit's
  contrast check, the design is wrong, not the audit.

## The fact-gate (before any build)

A mandatory gate between script and build — it exists because a shipped film once contained two
invented counters. It never happens again:

1. **Flag.** Run the scanner (`scan-script.mjs`): its FACT-GATE section lists every narration
   line containing digits, spelled-out numbers, dates/months/years, currency, percentages,
   superlatives (biggest, first, only, most) or named claims.
2. **Verify.** Every flagged item that will appear on screen (in VO or VIS) must be checked
   against a reliable source and recorded in the script's FACT NOTES as `claim — value — source`.
   No source, no build: the line is rewritten or the figure is dropped.
3. **Label estimates.** Anything that is an analyst estimate or unconfirmed is labelled on
   screen as an estimate (the standing honesty rule), or omitted.
4. **No placeholders.** A counter may never show an invented intermediate or a `0` fallback;
   final values in frames are checked against the FACT NOTES in verification.

## Asset index: search before you build

`doctrine/asset-index.json` catalogues what already exists — givemotion examples and blocks,
the deck.gl research assets, and the finished films' scene/part files — each entry with `name`,
`tags`, `kind`, `path` and `thumbnail` where one exists. **Search it before building any scene,
icon or environment**: if a store, a map or a chart already exists, reuse or adapt it instead of
redrawing it. Regenerate after adding assets:

```
node tools/visual-flow/build-asset-index.mjs   # rewrites doctrine/asset-index.json
```

## Portrait (9:16) production

Learned building the Netflix 30 s Short (1080×1920, 30 fps, 31 s — 5 scenes, deck.gl hero,
25 SFX events). Landscape instincts fail in portrait; these are the working numbers:

- **Stack, don't spread.** One hero per band: HUD/title in the top band (~120–780 px), the
  subject in the middle band, counters below it, captions in the bottom band. A scene that
  works at 1920 wide by placing two subjects side by side must be re-staged vertically —
  the Short's S1 split the VS panels *horizontally* (Blockbuster top, Netflix bottom) for
  exactly this reason.
- **Safe zones.** Keep hero content inside x 44–1036 (44 px margins). Captions sit in a plate
  at `bottom: 120px` with the progress strip below them at `bottom: 56px` — nothing else may
  enter that bottom ~300 px. The top ~110 px stays clear for platform UI.
- **Type sizes to the width** (at 1080 wide): hero counters 118–170 px, headlines 88–120 px,
  caption text ~42 px with balanced wrapping, labels/HUD sub-lines ≥ 36 px. If it would be
  small at landscape, it is invisible in portrait — the deck labels lesson (below) is this rule.
- **deck.gl maps in portrait:** zoom ~1.05–1.3 fills the width; Alaska and Russia's far east
  crop at the edges during drift (stylistic — every country is still valued). Labels: ≤ 8,
  spaced, `labelSize` 26–30, declutter on — the full rules live in `doctrine/2.5d-deckgl.md`
  (data rule 6). The HTML HUD carries the numbers; the map carries the geography.
- **Captions are sentence plates**, bottom band only, whole unit (plate + words) fading on the
  absolute timeline — the stacked-plates pitfall applies unchanged. Sync is sentence-level;
  say so in the build report.
- **Pacing compresses:** a new beat every ~3–6 s (not the long-form 20–30 s), hook inside the
  first beat, one idea per sentence. A Short is the pacing system at 4× density.
- **Render cost concentrates in the hero:** the givemotion build's 930 frames took ~504 s on this machine,
  and the 6.3 s deck scene was most of it (the Remotion rebuild is timed in the proof report). Keep WebGL heroes ≤ ~7 s of a 30 s Short.

## Shorts from a finished film

`scan-script.mjs <script.md> --shorts --audio-dir <dir-with-vo_chNN.mp3>` scores every beat for
Short-worthiness (hook questions, shock numbers, versus beats, stamps/reversals) and writes a
`SHORTS_PLAN.md` next to the script: the top 2–3 moments with chapter timestamps (from the
measured chapter audio), the hook line to open on, and a reframe note per moment (vertical 9:16:
keep the hero subject centre-frame, captions move to the middle band, the bottom timeline is
dropped). Timestamps are chapter-level estimates from the audio durations — confirm the exact
cut points by listening before rendering a Short.

## Analytics feedback loop (after publishing)

Documented procedure only — it needs real watch data, so nothing here is automated:

1. At **48 h, 7 d and 30 d** after publishing, record in the project folder's `ANALYTICS.md`:
   CTR, average view duration, retention at 30 s / 50 % / end, and the timestamps of the two
   biggest retention drop-offs.
2. Map each drop-off to the beat that was on screen (the script's beat times). Note the beat
   type from the mapping table.
3. When a beat type loses viewers in **two or more** films, amend this file: add a dated entry
   to the feedback log below saying what changed and which rule it altered (pacing, a mapping
   recipe, a typography minimum). Rules change from evidence, not from one video's noise.
4. Feedback log: _(no entries yet — the first published films have no watch data recorded.)_

## Multi-language versions (optional)

**Optional — only when the brief asks; never a default step.** Same visuals, same timing plan:
synthesize the VO per chapter in the target language (numbers spelled out in that language for
the TTS), re-time the captions sentence-proportionally from the new audio, and re-run the
empty-frame audit on the new cut. Honest caution from production: with the TTS voices used so
far, English narration pronounced reliably while Hindi/Urdu narration repeatedly mispronounced
words — a native-speaker listening check is mandatory before publishing a non-English version.

## Verify: the empty-frame audit

Per part, before it joins (with the `README.md` checklist):

1. Step through the part's frames beat by beat. For each beat, **name the visual its words got**.
   A beat you cannot name a subject for fails the part — rebuild that beat, do not ship it.
2. Check one frame mid-beat: the subject is present AND moving (compare two frames ~0.5 s apart).
3. Check the layer order: environment behind, subject hero, data pinned to the subject, captions
   in their strip and not struck through by anything.
4. Check the hand-overs: no frame where the old subject has left and the new one has not arrived.
5. **Cinematic-motion pass** (the four rules above): (a) for every hold longer than ~2 s,
   compare two frames ~1.5 s apart — every major region must differ (micro-motion present);
   (b) for every travelling element, sample its position at 25 % / 50 % / 75 % of the move —
   the spacing must be non-linear (eased), and the arrival frame must show its settle/sway;
   (c) for every scene change, look at the frames either side — a named camera/transition
   recipe must be visible (push, whip, match, light), not a bare cut onto a frozen layout;
   (d) ask of each data beat "a place, or a slide?" — a slide fails.
