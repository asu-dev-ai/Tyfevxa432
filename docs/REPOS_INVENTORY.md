# Cloned repos inventory (2026-12-23)

All shallow clones (`--depth 1`) under `~/workspace/repos/`, except Opus (see note).

## User-named exact repos
| Repo | Path | License | Ready-made |
|---|---|---|---|
| Remocn (Remocn/remocn) | remocn/ (133M) | MIT | ~790 registry items + 46 UI + 101 icons + 6 templates. Captions (31 styles: karaoke, handwrite, marker, stamp...), transitions, charts, counters, brush, ink-bloom, ink-arrow, ink-underline, raster-paint, marker-highlight, cursor/simulated-cursor, timeline, dot-map, smoke/grain/glitch shaders, kinetic text |
| RemotionUI (riaz37/remotion-ui) | remotion-ui/ (37M) | MIT | README: 206 copy-paste components, CLI + MCP search/install, registry, templates, AE import |
| Opus Motion Library (GovinduSasanka/opus-motion-library) | opus-motion-library/ (cloned OK on retry; also already at ~/workspace/remotion_project/vendor/opus-motion-library 153M) | MIT | 605 motions per project notes, catalog.json, recipes, transitions.json, CLI `mgl` |
| Remotion Bits (av/remotion-bits) | remotion-bits/ (3.6M) | MIT (package.json; no LICENSE file) | 46 catalog bits; AnimatedCounter, AnimatedText, TypeWriter, GradientTransition, MatrixRain, ParticleSystem, Scene3D, StaggeredMotion, ScrollingImages, CodeBlock; MCP + CLI |
| Onda (degueba/onda) | onda/ (12M) | MIT | 70 components (draw-on, highlight, underline, cursor, ken-burns, parallax, mask-reveal, grain-overlay, vignette, chapter-card, captions, timeline, charts, count-up) + 18 transitions (iris, clock-wipe, morph, chromatic-aberration...) |
| Remotion Handdraw (komplamoose/remotion-handdraw) | remotion-handdraw/ (4.6M) | MIT | Raster line-art hand-drawn reveal: HandDraw component, pen/hand overlay, ink-then-colour, region masks, preprocess pipeline. Complements @remotion/paths (vector) |
| CHRONOS (kevnoutsawo/remotion-experiments) | CHRONOS-remotion-experiments/ (27M) | NO LICENSE FILE — do not copy code commercially without permission; study only | 60s cinematic experiment: ParticleField, EvolvingPath, ShapeMorph, KenBurnsImage, DynamicText, Scene3D, LightStreak; scenes Void/Creation/World/Perception/Revelation/Finale |

## Earlier named / extras
| Repo | Path | License | Ready-made |
|---|---|---|---|
| OpenMontage (OpenMontageInc/OpenMontage) | OpenMontage/ (163M) | AGPL-3.0 — copyleft, careful | 13 pipelines incl documentary-montage, cinematic, animated-explainer; remotion-composer scene types |
| HandDraw-Skill (ToBeWin) | HandDraw-Skill/ | MIT | Whiteboard JSON DSL: draw/write/move/rotate/scale/fade/highlight, Edge TTS |
| remotion-video-toolkit (shreefentsar) | remotion-video-toolkit/ | NO LICENSE — study only | SKILL.md + 29 rules (animation, captions, charts, transitions) |
| rough (rough-stuff) | rough/ | MIT | Sketchy hand-drawn SVG/Canvas shapes, hachure fills |
| rough-notation | rough-notation/ | MIT | Hand-drawn annotations: underline, box, circle, highlight, strike-through, bracket (pointer/highlight ke liye) |
| perfect-freehand | perfect-freehand/ | MIT | Pressure-sensitive paint stroke outlines (brush/painting) |
| animation-styles (deenukhan) | animation-styles/ (73M) | MIT | 39 code-drawn styles: whiteboard, chalkboard, watercolour, ink, papercut... |
| remotion-captioneer | remotion-captioneer/ | MIT | 14 caption styles, word-level sync, presets, STT providers |

## Not cloned / failed
- digitalsamba/claude-code-video-toolkit ("React Video Toolkit" guess): clone timed out / disconnect. Retry needed.
- ruslanjurakulov/nightshift-ai-studio (wrong CHRONOS guess): private/not found (auth prompt). Correct CHRONOS is kevnoutsawo one above.
- @remotion/paths: not a separate repo; package inside remotion-dev/remotion monorepo, MIT per docs. Not yet in project package.json (only @remotion/noise present). Install: `npx remotion add @remotion/paths` (same for shapes/transitions/motion-blur/captions/light-leaks). Remotion core itself is NOT MIT (free tier <=3 employees).
- gnipbao/story-to-handdrawn-video: not attempted (time).
