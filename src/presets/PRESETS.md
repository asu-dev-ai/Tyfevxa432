# Preset Catalog — On Top Documentary

The central picker for the Remotion documentary system. Every preset below
already shipped in a film; this library names it, gathers it in one place,
and records where it came from. A new production imports presets — it does
not re-derive them.

- **Motion presets:** `src/presets/motion.ts` (named parameter sets + the
  shared components, re-exported from `src/components/`)
- **Sound presets:** `src/presets/sound.ts` (pack files, gains, synthesis
  recipes, ducking, mix targets)
- **Visual picker:** the `PresetGallery` composition (registered in
  `src/Root.tsx`) — open it in Remotion Studio to see each motion preset
  applied live, with its sound pair noted. Its bottom panel is the test
  scene: counter + chart + captions combined by import.
- **Palettes are NOT presets.** Each film's colours stay in its own
  `src/productions/*/theme.ts` — a film's palette is its identity; its
  motion and sound are the house's.

Standing rules that travel with every preset:

- **Audio is voiceover + SFX only. No music presets exist, and none may be
  added.**
- The camera is never fully still; no pure linear motion (the one
  exception is the progress bar, which *is* time).
- Data lives inside the world (screens, storefronts, scenes), not in
  floating panels, wherever the beat allows.
- SFX restraint (Nokia V5 lesson): every *meaningful* event gets its
  sound — not every element. When in doubt, leave it out.

---

## Motion presets

| Preset | What it does | Provenance | Apply it |
|---|---|---|---|
| `EASE` + easing helpers | The house easing set (sine/expo/power wrappers over Remotion's `Easing`) plus `easeOutCubic`, `easeInOutQuad`, `easeOutBack`, `prog`, `clamp01`, `lerp`, `yoyo` | All films (`components/lib.tsx`) | `import {EASE} from '../presets'` |
| `SPRING_ENTRANCE` `{15, 200, 1}` | Counter hero entrance: scale .6 → 1 + fade | Netflix Short (`components/Counter.tsx`) | `spring({config: SPRING_ENTRANCE})` |
| `SPRING_STANDARD` `{14, 220, 0.9}` | The Shorts' standard entrance spring | Coca-Cola Short, Nokia Short | `spring({config: SPRING_STANDARD})` |
| `SPRING_CARD` `{15, 170, 1.1}` | Heavier card entrance, enters on the cut | Coca-Cola Short (portrait card) | `spring({config: SPRING_CARD})` |
| `SPRING_STAMP_SETTLE` `{11, 300, 0.8}` | Stamp settle (the approach is not a spring) | Netflix Short (`components/Stamp.tsx`) | used by `Stamp` |
| `SPRING_PANEL` `{16, 120, 1}` | Slow panel/board entrance | GTA 6 Short | `spring({config: SPRING_PANEL})` |
| `SPRING_BADGE` `{12, 200, 0.9}` | Small badge/chip pop | GTA 6 Short, Coca-Cola Short | `spring({config: SPRING_BADGE})` |
| `COUNTER_COUNT` + `Counter` | The standing count: easeOutCubic over 0.6s → +2.8s, spring entrance at 0.55s, breathe to 1.045 after. Opacity is gated to the entrance (no "$0.0B" placeholder flash) | Every production; hero form in Netflix Short S1 | `import {Counter, COUNTER_COUNT} from '../presets'` |
| `CHART_DRAW` + `ChartLine` | Line reveals with sine.inOut; head dot rides the line's head exactly; area fill clipped to the drawn region; optional dot pulse after completion | Netflix (short + long), Nokia, Nvidia Short | `import {ChartLine, CHART_DRAW} from '../presets'` |
| `CAPTION_CROSSFADE` + `Caption` (`B`, `R`) | Caption plate fades in 0.22s *before* its sentence (0.34s, sine.out, +16px rise) and out across the join (0.30s, sine.in) — captions crossfade, no gap at joins. Rendered at film level, outside scene sequences | Netflix / Nokia / GTA 6 long-form shells | `import {Caption} from '../presets'` |
| `STAMP_IMPACT` + `Stamp` | Rubber-stamp verdict: expo.in approach so the landing frame is exact (SFX key to it), spring settle with 0.07 squash, impact ring, glow pulse. Defaults: fall 142 → land 150 | Netflix Short S1 | `import {Stamp, STAMP_IMPACT} from '../presets'` |
| `CHAPTER_CARD` + `ChapterCard` | Chapter title card in three variants (wipe / zoom / slide): ghost number, kicker, kinetic title words (rise 90px + blur, expo.out), rule, era, light streak; gone by 2.15s | Netflix / Nokia / GTA 6 long-form (GTA rotates variant per chapter) | `import {ChapterCard, CHAPTER_CARD} from '../presets'` |
| `KINETIC_WORDS` + `KineticType` | Words spring into a fixed layout (critically damped, 0.13s stagger, 60px rise); optional yoyo float | Netflix Short finale, chapter cards | `import {KineticType} from '../presets'` |
| `CAMERA_DRIFT` + `cameraDriftTransform()` | Shell camera: slow push-in + drift across the whole chapter (translate −10→10, 6→−6; scale →1.032; sine.inOut) | Netflix / Nokia long-form shells | `style={{transform: cameraDriftTransform(frame, durFrames)}}` |
| `CAMERA_DRIFT_GTA` | The GTA shell's drift variant (−9→9, 5→−5, scale →1.03) | GTA 6 (long film) | `cameraDriftTransform(frame, dur, CAMERA_DRIFT_GTA)` |
| `CHAPTER_EXITS` | Chapter exits: push (0.65s, power2.in, −140px), whip (0.5s, −420px, blur 8), shrink (0.65s, scale −0.1, blur 6) | Netflix / Nokia long-form shells | `import {CHAPTER_EXITS} from '../presets'` |
| `GTA_SHOT_CAMERAS` + `gtaShotCamera()` | Per-shot cameras rotating by shot index % 4: push-in / pan / pan-reverse / pull-back | GTA 6 (long film) | `style={{transform: gtaShotCamera(shotIndex, sp)}}` |
| `SHEEN_PASS` + `SheenPass` | A soft light band (560px, 14°) crosses the frame once per chapter; keeps holds alive | Netflix / Nokia shells (GTA at peak 0.05) | `<SheenPass durationInFrames={dur}/>` |
| `ATMOSPHERE` + `Dots` / `Orb` / `Motes` / `Sweep` / `Leak` | The always-alive layers: dot grid, blurred drifting orbs, rising dust motes, light sweep, light leak (peak capped ~0.3) | All films (`components/lib.tsx`) | `import {Dots, Orb, Motes} from '../presets'` |
| `shortSpring` / `shortPop` / `shortRise` | The Shorts' local entrance trio (easeOutCubic progress helpers — not Remotion springs): progress 0.45s, pop .6→1.12→1 in 0.32s, rise 44px in 0.5s | Claude Short, Nvidia Short (duplicated verbatim until now) | `import {shortPop} from '../presets'` |
| `HOOK_COUNTER_STAMP` | The 5-second hook shape: counter entering by 0.55s, stamp landing at frame 150 (5.0s) | Netflix Short S1 | `import {HOOK_COUNTER_STAMP} from '../presets'` |
| `QUESTION_TAIL_SEC` | The closing-question tail: 8.0s of VO-free tail in the last chapter | Netflix / Nokia / GTA 6 shells | pair with `QUESTION_TAIL` (sound) |
| `ProgressTimeline` | Film progress: `short` = linear fill (the sanctioned linear motion); `long` = chapter marks lighting as the head passes | Netflix Short, all long-form shells | `import {ProgressTimeline} from '../presets'` |

Supporting components shipped with the library (same import surface):
`TvChart` (data inside a TV screen; click ring on the press frame),
`CrownFinale`, `VsSplit`, `EnvelopeRoute`, `Storefront`, `DeckMap` — import
from `src/components/` as productions do today.

**Known quirk, recorded honestly:** the long-form shells name the whip
exit's easing `EASE.cubicIn`, but `lib`'s `EASE` has no `cubicIn` key — in
the shipped films the whip therefore runs on interpolate's default easing.
`CHAPTER_EXITS.whip` supplies the cubic-in curve the name denotes; adopting
the preset helper makes the whip cubic-in as designed.

---

## Sound presets (`SFX` in `src/presets/sound.ts`)

Each preset = pack file(s) + default bus gain (from
`tools/sfx/plan-sfx.mjs`) + the synthesis recipe that regenerates the file
(`tools/sfx/synth_sfx.py`, `synth_v6.py`, `synth_v3.py`). Files live in
`assets/sfx/` (own synthesis, CC0 by construction; or Kenney CC0).
Placement is scene-driven: a sound exists only where the picture implies
it, at the exact frame of its event.

| Preset | Sound | Provenance |
|---|---|---|
| `countUpV6` / `countDownV6` | **The shipped counter sound.** 26 ticks at equal *value* steps of easeOutCubic, pitch gliding 640→2020 Hz over a continuous ribbon, soft thock landing exactly at the count's end | Netflix + Nokia long films (written after the V1 train was rejected as a beep ladder) |
| `countUp` / `countDown` | V1 tick train: 14 ticks, pitch 950↔2350 Hz, accelerating/decelerating intervals | House taxonomy (`plan-sfx`) |
| `chartUpV6` / `chartDownV6` | Continuous harmonic glissando on sine.inOut progress (240↔1560 Hz) + breathy air layer; its own family, unrelated to counter ticks | Netflix + Nokia long films |
| `chartUp` / `chartDown` | V1 glissando (300→1750 / 1650→210 Hz, 0.9s) | House taxonomy |
| `trendUp` / `trendDown` | Short 0.35s figure sweeps (720↔1480 Hz) for arrows and small figures | Netflix + Nokia long films |
| `stamp` | Pitch-drop thud (130→44 Hz) + room taps, layered with Kenney recorded body; gain 0.9 | Netflix Short, Netflix + Nokia long films |
| `impactSlam` / `impactSoft` | Heavy (95→32 Hz) and soft (220→90 Hz) landing impacts | Netflix + Nokia long films |
| `error` | Two softened 156 Hz pulses — the refusal beat, never a buzzer | Netflix + Nokia long films |
| `whoosh` / `whooshBig` / `whooshUp` / `sweepDown` | Band-swept noise family; direction matches the picture (arch / big arch / rising / falling) | Netflix + Nokia long films; taxonomy |
| `riser` (+ `riser_short`) | 1.6s exponential build into a reveal — start it *before* the reveal lands | Netflix + Nokia long films |
| `flip` | Band-swept burst + soft thump for page/card/calendar flips | Netflix + Nokia long films |
| `pop` | 620→140 Hz pitch-drop pop; the most-used file in the Netflix registry | Netflix + Nokia long films |
| `cardIn` | Air swell + gentle settle pop — the text-card cue; most-used file in the Nokia registry | Netflix + Nokia long films |
| `click` | Kenney recorded UI click on the exact press frame | Netflix + Nokia long films |
| `tick` | Single 1900 Hz blip under a counting number | House taxonomy |
| `typing` | 1.35s synthesized key burst, aligned to the type-on | Netflix long film |
| `paper` | Paper slide (synth or Kenney recorded alternates) | Netflix long film |
| `shutter` | Click + clack at 75ms for photo beats | House taxonomy |
| `notification` | Two soft UI blips (1318.5 → 1760 Hz) | Nokia long film |
| `sparkle` | Additive-partial shimmer layered with recorded glass | Netflix + Nokia long films |
| `done` | Three-note interface confirmation chime — an interface sound, **not** a musical sting | Netflix + Nokia long films |
| `phoneRing` | Dual-tone 440+480 Hz exchange ring | Nokia (action-matched) |
| `ringtone` | The depicted handset's own famous ringtone (Gran Vals, 1902, public domain), chiptone | Nokia (action-matched) |
| `tap` | Fingertip on glass — band tick + knuckle | Nokia (action-matched) |
| `coin` | Two metallic pings with inharmonic partials | Nokia (action-matched) |
| `fireWhoosh` | Ignition swell + rumble body — the burning-platform beat | Nokia (action-matched) |
| `roomTone` | 4s low brown-noise bed for quiet interiors | House taxonomy |

### Ducking and mix

| Preset | Value |
|---|---|
| `DUCKING` | Rule: **−6..−10 dB under the VO**. Implemented as an ffmpeg sidechain on the SFX bus keyed by the VO (`threshold 0.02, ratio 8, attack 20ms, release 350ms` — `tools/sfx/mix-sfx.mjs`). `duck: false` only for a beat that must punch over a VO pause, with the reason in the map. |
| `QUESTION_TAIL` | The closing-question tail is VO-free, so its events are **not ducked** — they ride at full, natural level (the Nokia map sets `duck:false` from the tail start). |
| `MIX_TARGETS` | Shorts: −14 LUFS / −1.0 dBTP / LRA 11. Long-form: −16 LUFS / −1.0 dBTP / LRA 13. AAC 192 kbps, faststart. Mix the silent render + VO; never re-encode a mixed file. |
| `GAIN_BAND` | Shipped bus gains run 0.35–0.9; ~0.5 is standard. If the viewer notices an SFX over the narration, it is mixed too loud. |
