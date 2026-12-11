# Motion design: principles with numbers

> **Remotion edition.** Ported from the givemotion skill pack (2026-12-06). The principles and
> numbers are unchanged — they came from blind-judge rounds and shipped films, not from an
> engine. Every recipe below is the Remotion form: `interpolate()` + `Easing.*`, `spring()`,
> camera wrappers, and the components in `src/components/`. CSS transitions/animations are
> banned in compositions (they run on wall-clock time and break frame-exact rendering).

Purpose: how to make a video in this system feel like real motion design instead of slides;
concrete timings, easing, camera grammar, continuity, and the mistakes blind judges punished
in our test rounds.

Contents
1. What judges punished and rewarded
2. Timing and pacing numbers
3. Easing and movement principles (with recipes)
4. Camera grammar
5. Scene-to-scene continuity
6. Layout, type and hierarchy
7. Anti-patterns checklist

## 1. What judges punished and rewarded

Across nine rounds, fresh agents made videos from these docs and blind judges (senior motion
designer brief, 2 fps contact sheets) scored them. Counted over the round-8 notes:

| Punished (share of notes) | What it looked like |
|---|---|
| Near-still holds (2 of 3 notes) | End card or a "booked" state frozen 1.5–3.5 s; a counter sitting at 96 for a second before it counts |
| Small secondary text (2 of 3) | Taglines, card subtitles, axis labels, code in an editor, labels in the final wide shot |
| Text cut by the frame (1 of 2) | During or after camera pans; a neighbour's label half in frame while the shot is about something else |
| Empty space / unbalanced (2 of 5) | Small UI in a big empty frame; layouts crowding the top-left or the top half (vertical) |
| Ghosted text (1 of 5) | Crossfades where two scenes' text sit half-visible on top of each other |
| Slide/website feel | A flat centered screenshot that just scrolls; one centered card per benefit; every scene the same "big number top-left, graphic right" template |
| Weak first frame | Nearly empty opening, 0.5–1.5 s where nothing changes |
| Whiteboard-specific | Thin pale ink (3 px), tiny labels in the overview, the camera crossing empty paper, lines "too clean" |
| Effects over the hero (three-tool rounds) | A ring, sparks or shapes crossing the title's letters as it lands, so the first frames of the payoff read as clutter. Let the burst sit behind or around the hero and clear before it is read |
| Beats that replace each other (three-tool rounds) | Three good shots joined by whips, where another version kept one world on screen (the next beat's set already visible): judges preferred the continuous one |
| Lumpy or broken shape changes (three-tool rounds) | In-between shapes of a morph that look dented, or text showing backwards through a card that turned past 90° |

Rewarded: a camera that pushes into the subject (zoom into the code with numbered callouts,
dim the rest); one world with one camera route; a camera that follows a moving thing (the line
head of a chart, a package on a map); tight zooms that stay readable on a phone; varied kinetic
type; one strong hit (burst + shake + flash) at the key moment; things that move from frame one;
an element carried from one scene into the next; live counters tied to the visual; a clear payoff
at the end. Videos the judges preferred changed 26–40% of the picture per half second;
slide-like ones 12–22%.

## 2. Timing and pacing numbers

| What | Number |
|---|---|
| First frame | Something on screen at 0.0 s and moving by 0.3 s; first message readable by ~1 s |
| Rhythm | A new change (entrance, move, cut, emphasis) every 0.5–1.5 s |
| Scene length | One idea per scene, 2.5–5 s (shorter for social, up to 6–8 s for one camera world step) |
| Reading hold | After text lands: ~1 s + 0.25 s per word. A 4-word headline holds ~2 s; never under 1 s |
| Element life | Plan it per element in the shot list: **in** (its entrance), **hold** (≥ 1 s + 0.25 s per word, ≥ 1 s for an icon or a picture, counted from fully in until it starts to leave or is covered), **out** (an exit, the scene's transition, or a hand-over: morph, a carried element, the next element born from it). A card that lands on a word and is covered or cut a second later was never seen; something that blinks off with no exit cannot be transitioned out of |
| Holding is not freezing | During a hold keep a slow motion alive: camera push 1.04–1.08, a float, a counter, a drifting background |
| End card | 1.5–2 s, with motion (slow push, a shine, the last word landing late) |
| Small element entrance (icon, chip, label) | 0.25–0.45 s |
| Text entrance | 0.5–0.8 s (per piece with stagger) |
| Big panel or full-frame move | 0.7–1.2 s |
| Camera move between shots | 0.8–1.6 s (fast push on a hit: 0.4–0.6 s) |
| Transition | 0.4–0.8 s; whip 0.3–0.5 s; morph 0.7–1.0 s |
| Exit | ~60–70% of the entrance duration, ease-in; or let the camera/transition carry it out |
| Stagger | 40–90 ms per item; keep the whole group under ~0.6 s |
| Overlap | Start the next move 0.1–0.3 s before the previous one ends |
| Social / vertical | Faster: a change every 0.4–0.8 s, scenes 1.5–3 s |

## 3. Easing and movement principles (with recipes)

- **Ease-out on entrances, ease-in on exits.** Things arriving decelerate into place
  (`spring()` with high damping, or `Easing.out(Easing.exp)` / `Easing.out(Easing.cubic)`);
  things leaving accelerate away (`Easing.in(...)`). Moves from A to B on screen use in-out
  (`Easing.inOut(Easing.sin)` / `Easing.inOut(Easing.cubic)`). Linear only for constant
  drifts, tickers, rotations — and the progress bar, which *is* time.
- **Weight.** Big things move slower and overshoot less; small things are quick and can
  bounce. A full-frame panel: 0.9 s ease-out; a chip: 0.35 s with a spring overshoot.
- **Anticipation.** Before a big, fast move, a small move the other way (5–10% of the
  distance, 0.12–0.2 s, ease-in) — an `interpolate` with three stops does it:
  `interpolate(frame, [f0, f0+5, f0+23], [0, -30, 640], {easing})` per segment.
- **Overshoot and settle (follow-through).** Landings go slightly past and settle within
  ~0.3 s: a `spring()` with damping ~11–15, or `Easing.out(Easing.back(1.7))`. Use it on the
  hero, not on everything (a whole screen of bouncing items looks cheap). Where a landing
  must hit an exact frame (an SFX impact), drive the *approach* with `interpolate` +
  `Easing.in(Easing.exp)` (landing exact by construction) and let a spring run only the
  *settle* — see the `Stamp` component and the impact-frame rule in
  `doctrine/production-lessons.md`.
- **Overlapping action and secondary motion.** Parts of one thing do not stop together: the
  card lands, its icon arrives 60–120 ms later, its label 60–120 ms after that; a slight
  rotation (3–8°) that settles to 0; a shadow that grows as it lifts.
- **Arcs.** Natural movement curves: move x and y with different easings at the same time,
  or travel along an SVG path (the `EnvelopeRoute` pattern: position from
  `getPointAtLength(progress × L)`, rotation from the segment direction).
- **Start states hide completely.** Before its entrance frame an element renders at its
  gated start state (`opacity: 0`, `scale: 0`, or fully clipped). An `interpolate` at
  progress 0 returns its FROM value — an ungated effect (a ring, a glow) will sit visible
  from frame 0. Gate visibility explicitly (`frame < start ? 0 : …`). A half-clipped start
  (`inset(45%)`) leaves a sliver that reads as a glitch.
- **Stepped motion only on small things.** Frame-quantised motion is a fine brand language
  for a counter, a blinking caret or text typing, but on a window, a card or the camera
  (more than ~15% of the frame) at 30 fps viewers read it as dropped frames. Give big moves
  a smooth ease.
- **Squash and stretch, lightly.** A landing can flatten for 0.08–0.12 s (`scaleX 1.08,
  scaleY 0.92`) and recover; skip it for text and UI.
- **Contrast of speed.** Fast in, slow drift while it is read, fast out. Constant medium
  speed everywhere reads as software.
- **Emphasis.** To make a word or number matter: scale it 1.1–1.3, change its colour to the
  accent, add a mark, a flash or a small shake. One emphasis per beat.
- **Marking a thing on screen** (a highlight, a glow, an underline, a ring) to say "look here":
  - It arrives after its target has landed, and holds ≥ 1 s (as text: ≥ 1 s + 0.25 s per word it covers).
  - It stays on its target. If the target moves or the camera pushes, the mark is computed
    from the same frame values as the target — in a frame-pure component this is automatic
    *if the mark lives inside the target's subtree*; a mark positioned from constants
    measured once will float off.
  - It belongs to what it marks: put it inside the target's card or window, so it is clipped
    by that card and goes under whatever covers the card.
  - One mark per thing. Two marks stacked on one line read as one darker mark with a seam.
  - To mark the next thing, let this mark leave and the next one appear on its target. A mark
    that slides across the screen to the next target reads as a glitch (except along a list,
    row to row).
  - Pick one look for the whole video (a highlighter wash for text, a glow on a card's own
    edge, an underline, a drawn ring) and keep it. The look is taste; the rules above are not.
- **A big hit** (logo lock, peak number): at the same time, a burst of sparks, a ring that
  scales 0.6→1.6 while fading, a scene shake of 10–16 px for 0.3–0.4 s, a 0.1 s brightness
  flash. (No music in this system — hits land on SFX impacts, not music beats.)
- **Motion blur** does not exist in this renderer: every frame is sharp. Fast moves carry
  their own smear instead — the whip's scale-stretch ghost (see the Short's S3) — kept
  subtle and only at the fastest frames.

### What Remotion does NOT do for you

There is no engine default motion to lean on: if a value is not computed from the frame, it
does not move, and if it is computed linearly, it slides linearly. The discipline that
replaces engine defaults:

- Every animated property is an explicit function of `useCurrentFrame()` in exactly one
  component (one owner per property — by construction here, since there are no competing
  tween systems; keep it that way: never let a parent and a child both transform the same
  element for the same purpose).
- Entrances are springs or named easings, chosen per element weight (above) — not one curve
  for the whole film.
- Holds are designed, not defaulted: every hold gets its micro-motion (motes, breathing
  scale, a glow pulse, camera drift) in the shot list, or the freezedetect audit will find
  it (see `README.md`, verification).

To see how alive a render is: run the frame-diff curve + freezedetect pass described in
`README.md` (per-frame mean difference; spans under the motion floor get named and fixed) —
the same evidence the Netflix Short V4 was verified with.

## 4. Camera grammar

- **Every scene has a camera.** At least a slow push (scale 1.04–1.1 across the beat) or a
  drift, applied to a scene wrapper div — never to the caption/progress overlay. A locked-off
  frame with one element fading in is the slide look.
- **Shot order:** establish (wide, short, ≤ 1.5 s) → push in to the detail (zoom until text
  reads ≥ 32 px) → move to the next detail (short distance, through content, never across
  empty space) → wide recap at the very end, brief, with key labels scaled up.
- **Motivated moves.** The camera moves because something moves or matters: it follows the
  line head, the package, the cursor, or pushes in when a callout appears. Start a shot when
  the thing appears, not before.
- **Lead room.** A subject moving right sits in the left third with space ahead. A subject
  looking or pointing somewhere gets space on that side.
- **Frame cleanly.** Every label fully in or fully out of a held shot. Fit the subject
  together with its label. Camera moves crop edge-anchored elements — keep travellers and
  labels ≥ 4% inside the frame, or check a still at the move's most-cropped moment.
- **Land on time.** A shot's time is when the move starts; to land on a beat or on a scene's
  key moment, start it `duration` earlier, and finish before the scene's exit transition.
- **Depth.** Layers drift at different rates under the camera (parallax: background ~30% of
  the foreground's speed, opposite signs); a soft blur on far layers helps. 3D tilt
  (`rotateX`/`rotateY` with `transformPerspective`) for screenshots and cards beats a flat
  rectangle.
- **Impacts** use a short keyframed shake on the scene wrapper; a handheld feel suits
  documentary or energetic styles, not clean corporate ones.
- **A camera budget.** One deliberate move per shot (a push, a pan to the next detail, or a
  slow drift), then hold while it is read. Do not push in and fly straight back out (in and
  out within ~2 s), and do not chain big zooms (a scale change of 1.5× or more) one after
  another: the camera reads as hunting, and viewers tire. To show a new framing after a
  push, cut or dissolve to it instead of flying back. The longer the video, the calmer the
  camera: in videos over ~45 s, most shots are one move or a drift.

## 5. Scene-to-scene continuity

The standing transition set (named recipes — full definitions in `doctrine/visual-flow.md`,
"Cinematic motion"): **slow push-in**, **pull-back reveal**, **parallax dolly**, **whip-pan**
(outgoing panel accelerates out ≤ 0.45 s, incoming decelerates in, 0.1–0.15 s overlap, a
scale-stretch ghost at the fastest frame), **match cut** (cut on a shared shape/position),
**light-flash / light-leak** (0.25–0.4 s, peak ≤ ~0.3, at most once or twice per film), and
**micro-drift** on held shots. In Remotion these are all just frame functions spanning the
join: the outgoing scene's last frames and the incoming scene's first frames are authored
together, in their two components, against the same absolute frame numbers.

- **Carry something across.** Morph a logo, card, number or shape into the next scene, or
  end one scene's element where the next scene's element starts (match cut: same position,
  shape or colour).
- **Direction means something.** Keep a consistent direction for "next" (always whip-left,
  say); a push-through for going into detail; a light-flash for a chapter break.
- **Prefer one world.** Many of the best-scored videos were one big world (map, dashboard,
  chart) with one camera route instead of separate scenes.
- **Exit text before a crossfade**, or use a transition that moves the old scene out (push,
  whip, cover, wipe). A plain fade between two text scenes ghosts. (Captions are the
  deliberate exception: sentence plates crossfade across scene joins so there is never a
  caption-free gap — the plates are identical in style, so the crossfade reads as one plate
  changing its words.)
- **Mid-transition frames count.** Read the stills either side of every join: the middle
  frame must not be nearly empty or a muddy mix.
- **Keep one look.** Same palette, fonts, corner radius, stroke width and motion personality
  across scenes; change layout and camera, not the style.

## 6. Layout, type and hierarchy

- Sizes on screen (after camera zoom), 1920×1080: titles 96–160 px, kinetic lines 120–260 px,
  body ≥ 36 px, captions ≥ 56 px, secondary ≥ 32 px; ≥ 96 px from the edges; ~10 words on
  screen at most. Portrait numbers live in `doctrine/visual-flow.md` (typography system +
  portrait section) and override these where they differ.
- **Fill the frame.** The subject (or the group being shown) should cover roughly 40–70% of
  the frame. If a UI or code window looks small in empty space, scale it up; do not shrink
  the text.
- **Titles break evenly.** A title on two lines gets `text-wrap: balance` (or a manual break
  at the phrase break), so no single short word sits alone on the last line. Captions need
  `text-wrap: balance` too, or their line breaks differ from the reference design.
- **Balance, not centering everything.** Use the thirds: a hero on one third with its
  supporting text on the other; a big number with a graphic that fills the opposite side.
  Vary the layout per scene. In vertical video use the whole height, not just the top half.
- **One hero per moment.** Dim the rest (opacity 0.3–0.4 or blur) when zooming into a detail.
- **Contrast.** 4.5:1 for normal text, 3:1 for large; coloured type on a coloured background
  is the usual failure; add a backing plate, a shadow or change the colour.
- **Shapes, lines and icons** drawn in SVG make it look designed; drop shadows, glows and
  grain give depth; avoid a page of rounded cards.

**Kinetic type.** The standing pattern is the `KineticType` component: the whole line is
laid out from the start and each word springs into its final place, so layout never shifts
mid-line. (The centred-growth variant — words growing from zero width so the partial line
stays centred — was a CSS-animation pattern in the old system and is **not ported**; if a
brief needs it, it must be built as a measured frame function, not a CSS animation.)

**Sentence captions** are the `Caption` component: one sentence plate at a time in the
bottom strip, the whole unit (plate + words) fading as one value, crossfading into the next
plate across scene joins. Never two plates stacked, never words fading separately from
their plate (the stacked-plates lesson, `doctrine/production-lessons.md`).

## 7. Anti-patterns checklist

Before rendering, none of these should be true:
- [ ] A frame where nothing moves for > 1 s (check the frame-diff curve and neighbouring stills).
- [ ] The first frame is empty or only background.
- [ ] Any text under 32 px on screen that matters, or any text cut by the frame.
- [ ] A scene that is a centered title fading in and out.
- [ ] The same entrance or the same layout in every scene.
- [ ] A plain `fade` between every scene.
- [ ] The camera crosses empty space, or a wide shot holds for long with tiny labels.
- [ ] The camera pushes in and straight back out, or big zooms come one after another.
- [ ] A mark (highlight, glow, ring) that floats off its target, runs over a window covering its card, or sits on top of another mark.
- [ ] Particles, arrows or shapes crossing key text.
- [ ] The end card sits still for 2 s or more.
- [ ] Something that lands and is gone, covered or cut a second later; an element with no planned way out.
- [ ] A start state that leaves a sliver showing before the entrance; stepped motion on a big panel or the camera.
- [ ] The video drifts from the brief (a required part missing, a claim on screen that does not match what is shown, a dropped word from a required line).
