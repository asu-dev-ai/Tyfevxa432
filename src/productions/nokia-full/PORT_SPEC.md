# V3 CHAPTER PORT SPEC — read fully before writing code

You are porting chapter(s) of the Nokia long documentary ("The King Who Fell")
from the shipped givemotion film to Remotion, beat-for-beat, inside
`~/workspace/remotion_system/`, production folder `src/productions/nokia-full/`.
This is the "Netflix V6 treatment" for Nokia: same visuals as the shipped
film, rebuilt frame-pure in Remotion, with a complete impact-keyed SFX
registry (the shipped film had NO SFX at all).

## Inputs (read all of yours)
- Your chapter reference: `src/productions/nokia-full/reference/chNN_reference.html`
  — the part stylesheet (colours/geometry), your chapter's HTML (inline SVG
  art included), the shared JS helpers, and the part's GSAP timelines. Your
  chapter's timeline is `const tN = gm.timeline('#chN')` in LOCAL seconds.
  The timeline + HTML are the definitive beat list: same elements, same local
  times, same layout coordinates (1920×1080 stage).
- The exemplar: `src/productions/netflix-full/chapters/Ch01.tsx` (approved
  pattern) and `src/productions/nokia-full/chapters/Ch01.tsx` once it exists.
- `src/productions/nokia-full/theme.ts` (palette/fonts — the film's own CSS
  vars: bg #0A0D13, ink #F2F1EA, blue #3D7BFF, sky #8FB4FF, deepBlue #124191,
  amber #FFC46B, gold #F5C518, red #E5484D, loss #FF5B4A, muted #97A3B6,
  card #12161F, card2 #0E131C, line #2A3852), `beats.ts` (Beat type).
- The Nokia Short's art: `src/productions/nokia-short/art.tsx` — phone/tile/
  crown SVG art in this film's language (reuse idioms, landscape layout).
- Components in `src/components/`: lib (lerp/prog/EASE, Dots/Orb/Motes/Sweep),
  Counter, Stamp, KineticType, ChartLine, CrownFinale, ChapterCard,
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
   NEVER invent a figure, label or date that is not in the reference/script.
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
     rises: 'synth/whoosh_up.wav'; flips (pages/tiles/cards): 'synth/flip.wav'
     or 'kenney/paper_bookflip.ogg'; paper/envelopes: 'synth/paper_slide.wav'
     or 'kenney/paper_card_slide.ogg'; clicks/presses: 'kenney/click_mouse.ogg'
     or 'kenney/click_soft.ogg'; typing: 'synth/typing.wav';
     success/deal: 'synth/done_chime.wav'; sparkle/highlight:
     'synth/sparkle.wav' (+ optional 'kenney/notification_glass.ogg');
     risers before reveals: 'synth/riser.wav'.
   Gains: hero impacts 0.8–0.9, normal elements 0.4–0.6, small ticks/pops 0.35–0.5.
   Simultaneous elements each get their OWN event — never share one cue
   between two elements landing at different frames (that was V5's failure).
6. ACTION-MATCHED SFX (user rule, 2026-12-06 — binding): wherever the visual
   shows a CONCRETE ACTION, the cue must be the realistic sound OF THAT
   ACTION at that exact frame — not a generic whoosh/pop:
   - phone ring / ringtone moment → 'synth/phone_ring.wav' (ring burst) or
     'synth/ringtone.wav' (the classic tune arpeggio) — Ch1's ringtone beat
     MUST use one of these.
   - phone tap / touch / button press / touchscreen touch → 'synth/tap.wav'
     (or kenney click_soft for a physical key).
   - notification / alert appearing → 'kenney/notification_glass.ogg' or
     'kenney/notification_bong.ogg'; warning/error alert → 'synth/error.wav'.
   - card/tile flip → flip sound; swipe/slide across → whoosh; camera-style
     shutter → 'synth/shutter.wav'; coins/money → 'synth/coin.wav';
     crack/break → 'kenney/impact_wood.ogg' layered with 'synth/impact_soft.wav';
     fire/ignition (burning platform) → 'synth/fire_whoosh.wav' if present,
     else whoosh_big + error; door open → paper/impact class as fits.
   In your beats file, for every action beat add note: 'action:<kind>' so the
   audit can count action-matched coverage.
7. Layout: reuse the reference CSS coordinates/sizes/colours (palette in
   theme.ts). Fonts: Bebas Neue for display, Inter for labels (theme.ts
   BEBAS/INTER). The film's body font is Nunito — Inter is the house stand-in,
   same as the Netflix port.
8. Word-spacing trap: when rendering word-by-word spans, put the space
   BETWEEN spans as a sibling text node (Netflix Ch01's `line()` helper) — a
   trailing space inside an inline-block span collapses.
9. Stamps: use the Stamp component (fallStartFrame/landFrame in frames =
   round(sec*30)); if the stamp must exit later, wrap it in a fading div.
10. Do NOT edit Root.tsx, NokiaFull.tsx, beats.ts, ChapterShell.tsx, theme.ts,
    data/*, components/*, or any other chapter's files. Your outputs are
    exactly:
    - `src/productions/nokia-full/chapters/ChNN.tsx` (export const ChNN)
    - `src/productions/nokia-full/beats_chNN.ts` (export const BEATS_CHNN: Beat[])
11. Keep code self-contained per chapter (small local helpers are fine, copy
    the exemplar's idioms). No new npm dependencies. Maps: draw simplified
    shapes or dot-grids in the film palette — stylized recreations only.

## Per-chapter notes
- Ch01: ALSO add the on-screen HOOK overlay (VO is locked, so the hook is
  text, exactly like Netflix V6): in the scene-kicker slot, 1.75–5.05s —
  kicker '€303 BILLION → €5 BILLION' small, main line 'THE KING LOST 98% OF
  HIS VALUE' (number-shock hook — deliberately different from Netflix's
  bold-claim hook). Register its beats (card_in + pop). Do not disturb the
  chapter card (shell, 0–2.15s) — the hook sits in the scene layer beneath it
  and reads after the card wipes out; time the main line to land ~2.6s.
- Ch12: after the film's own beats end at 37.56s, ADD the 8s question tail
  (37.56–45.56s, your component owns it): fade the finale out by ~38.2;
  question card — kicker 'ONE QUESTION FOR YOU', KineticType question
  'WHAT WAS NOKIA'S BIGGEST MISTAKE — LAUGHING AT THE iPHONE, OR BETTING
  EVERYTHING ON WINDOWS PHONE?' (accent iPHONE sky, WINDOWS PHONE blue),
  subline 'Drop your answer in the comments.'; at ~43.4 an end plate:
  'ON TOP DOCUMENTARY' wordmark line + 'SUBSCRIBE FOR THE NEXT STORY' +
  a crown motif (draw it with SVG paths, gold stroke). Register tail beats
  too (whoosh, card_in, pops, done_chime, sparkle). VO is locked — the
  question is on-screen text only; note that in a code comment.
