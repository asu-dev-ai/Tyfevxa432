# V6 CHAPTER PORT SPEC — read fully before writing code

You are porting chapter(s) of the Netflix long documentary from the shipped
givemotion film to Remotion, beat-for-beat, inside `~/workspace/remotion_system/`.

## Inputs (read all of yours)
- Your chapter reference: `src/productions/netflix-full/reference/chNN_reference.html`
  — contains the part stylesheet (colours/geometry), the chapter's HTML, the
  shared JS helpers, and the chapter's GSAP timeline in LOCAL seconds. The
  timeline + HTML are the definitive beat list: same elements, same local
  times, same layout coordinates (1920×1080 stage).
- The exemplar: `src/productions/netflix-full/chapters/Ch01.tsx` (approved pattern).
- `src/productions/netflix-full/theme.ts` (palette/fonts), `beats.ts` (Beat type).
- Components in `src/components/`: lib (lerp/prog/EASE/easeOutCubic/easeOutBack,
  Dots/Orb/Motes/Sweep/Leak), Counter, Stamp, KineticType, ChartLine,
  EnvelopeRoute, Storefront, TvChart, CrownFinale, VsSplit, ChapterCard,
  ProgressTimeline, DeckMap. Read the ones you use.

## Hard rules
1. FRAME-PURE only: output is a function of useCurrentFrame(). No CSS
   animations/transitions, no clocks, no state. Easings via lib lerp/prog.
2. The shell (ChapterShell) already renders: background ambience, the chapter
   card (0–2.15s), ALL captions, the progress timeline, and the chapter-exit
   wrap motion. Your component renders ONLY the chapter's scenes. Do NOT
   render a chapter card, captions, or timeline.
3. Timings: use the reference timeline's local seconds for every beat
   (entrances, counters, stamps, exits of in-scene elements). Counters end on
   the script's verified values (they are in the reference counter() calls).
4. Every element that stays on screen >2.5s gets micro-motion (breathe scale,
   glow pulse, drifting highlight — frame-pure sin/prog functions). No dead
   holds: if the reference holds a composition still, add subtle life.
5. SFX registry: for EVERY animated story element, append a Beat to your
   beats file: {t: IMPACT second (when the motion LANDS, not when it starts),
   element, file, gain, atempo?, note?}. Silent only with file:null +
   silentReason (ambience-class or same-impact-as-another-cue only).
   Sound choices (pack in assets/sfx/, address as 'synth/x.wav' / 'kenney/x.ogg'):
   - counters: 'synth/count_up2.wav' / 'synth/count_down2.wav', atempo =
     1.6 / countDuration (the file is 1.6s incl. its landing thock; place t at
     the count START, note the land time).
   - charts/lines drawing up: 'synth/chart_up2.wav'; down/crash:
     'synth/chart_down2.wav' (atempo = 1.45/drawDuration, t at draw start).
     Small trend arrows/sparklines: 'synth/trend_up.wav' / 'trend_down.wav'.
   - stamps/slams: 'synth/stamp_thud.wav' (+ 'kenney/impact_soft_heavy.ogg'
     layer on hero stamps), big slams 'synth/impact_slam.wav', soft lands
     'synth/impact_soft.wav'; refusal/error beats 'synth/error.wav' at +0.07.
   - text cards / kinetic lines landing: 'synth/card_in.wav'; small pops:
     'synth/pop.wav'; slides: 'synth/whoosh.wav'; falls: 'synth/sweep_down.wav';
     rises: 'synth/whoosh_up.wav'; flips (pages/tiles): 'synth/flip.wav' or
     'kenney/paper_bookflip.ogg'; paper/envelopes: 'synth/paper_slide.wav' or
     'kenney/paper_card_slide.ogg'; clicks/presses: 'kenney/click_mouse.ogg';
     typing: 'synth/typing.wav'; success/deal: 'synth/done_chime.wav';
     sparkle/highlight: 'synth/sparkle.wav' (+ optional
     'kenney/notification_glass.ogg'); risers before reveals: 'synth/riser.wav'.
   Gains: hero impacts 0.8–0.9, normal elements 0.4–0.6, small ticks/pops 0.35–0.5.
   Simultaneous elements each get their OWN event — never share one cue
   between two elements landing at different frames (that was V5's failure).
6. Layout: reuse the reference CSS coordinates/sizes/colours (palette in
   theme.ts: bg #0B0F19, ink #F5EFE0, red #E50914, amber #FFC46B, gold #F5C518,
   loss #FF6B4A, green #3ED598, muted #9AA3B5, card #111A2C, line #2A3852).
   Fonts: Bebas Neue for display, Inter for labels (theme.ts BEBAS/INTER).
7. Word-spacing trap: when rendering word-by-word spans, put the space
   BETWEEN spans as a sibling text node (Ch01's `line()` helper) — a trailing
   space inside an inline-block span collapses.
8. Stamps: use the Stamp component (fallStartFrame/landFrame in frames =
   round(sec*30)); if the stamp must exit later, wrap it in a fading div
   (Ch01 does this).
9. Do NOT edit Root.tsx, NetflixFull.tsx, beats.ts, ChapterShell.tsx, or any
   other chapter's files. Your outputs are exactly:
   - `src/productions/netflix-full/chapters/ChNN.tsx` (export const ChNN)
   - `src/productions/netflix-full/beats_chNN.ts` (export const BEATS_CHNN: Beat[])
10. Keep code self-contained per chapter (small local helpers are fine, copy
    Ch01's idioms). No new npm dependencies. SVG maps: draw simplified
    continent/country shapes or dot-grids in the film palette — stylized
    recreations only.

## Per-chapter notes
- Ch10 world map: DeckMap is available (values/labels/arcs/camera props,
  deterministic) — the Short's Scene4 shows usage; landscape framing is fine.
  Fallback if DeckMap fights you: an SVG dot-grid world in palette colours
  with pulsing country highlights + the counter. Either must show 130+ then
  190+ countries lighting up and the city names (SEOUL · SÃO PAULO · MUMBAI · BERLIN).
- Ch14: after the film's own beats end at 47.6s, ADD the 8s question tail
  (47.6–55.6s, your component owns it): fade the finale out by ~48.2; question
  card — kicker 'ONE QUESTION FOR YOU', KineticType question 'WOULD YOU HAVE
  BOUGHT NETFLIX FOR $50 MILLION?' (accent $50 MILLION gold, NETFLIX red),
  subline 'Drop your answer in the comments.'; at ~53.4 an end plate:
  'ON TOP DOCUMENTARY' wordmark line + 'SUBSCRIBE FOR THE NEXT STORY' +
  a red-envelope motif (draw it with SVG paths). Register tail beats too
  (whoosh, card_in, pops, done_chime, sparkle). VO is locked — the question
  is on-screen text only; note that in a code comment.
