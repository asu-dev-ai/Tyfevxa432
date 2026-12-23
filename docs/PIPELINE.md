# Repos Use Pipeline — Documentary / Shorts Production (2026-12-23)

User order 2026-12-23: sab cloned repos ki pipeline banao use ke liye, push karo.
Clones: `~/workspace/repos/` (inventory: `INVENTORY.md` / `docs/REPOS_INVENTORY.md`).
Project repo public hai (`asu-dev-ai/Tyfevxa432`), lekin sach ye hai ke public
honay se license khatam nahi hota — neeche har repo ka license sach likha hai.
CHRONOS aur remotion-video-toolkit ka koi license nahi hai; un ka use user ka
faisla hai (2026-12-23: "hamara project konsa public hai"), risk user ne liya hai.
OpenMontage AGPL-3.0 hai (copyleft) — us ka code copy karne se derivative par
AGPL lag sakta hai; sirf pipeline ideas / study ke liye rakho, code copy ehtiyat se.

## Pipeline steps (har video, har scene)

1. **Scene type decide karo** VO line se (hook / evidence / number / map / timeline /
   comparison / character / environment / transition / caption).
2. **Neeche wali table se repo chuno** — ek scene = ek primary source, effect repeat
   nahi (user rule 2026-12-23: har scene alag effect, alag composition).
3. **License check** table mein; MIT = copy/adapt free, attribution rakho source file
   ke header comment mein. No-license/AGPL = sirf study/idea, code copy user order par hi.
4. **Import**: component ko `src/vendor/<repo>/` mein copy karo (poora repo project
   mein nahi ghusana), ya npm package ho to `package.json` mein add karo.
   Registry/CLI walay repos (Remocn, RemotionUI, Opus `mgl`) se sirf chuna hua
   component lao.
5. **Adapt**: words, colors (theme per video), timing (VO word-sync), size — sirf ye
   badlo; motion ka core na todo. Dark cinematic mystery mahaul, saaf composition,
   max 2–3 focal elements/frame.
6. **SFX**: har motion ki apni distinct SFX (Earshot pehle), VO dominant, BGM sirf
   user order par.
7. **Register**: naya reusable component `ASSET_LIBRARY.md` mein path + use ke saath.
8. **QC**: layout stills har scene, sync word-level, no cut frame, no overlap,
   phir GitHub render (dispatch-watch, commit "x", artifact+run delete).

## Repo → use → import → scene type

| Repo (path) | License | Kya use hoga | Kaise import | Kis scene type ke liye |
|---|---|---|---|---|
| Remocn (`remocn/`) | MIT | brush, ink-bloom, ink-arrow, ink-underline, raster-paint, marker-highlight, simulated-cursor, 31 caption styles (karaoke/handwrite/marker/stamp), charts, counters, timeline, dot-map, smoke/grain/glitch | Registry se component copy → `src/vendor/remocn/` | Painting/pointer/evidence scenes, headline highlight, cursor click, number/chart, map, atmosphere overlay |
| RemotionUI (`remotion-ui/`) | MIT | 206 copy-paste components, templates, AE import | CLI/MCP search+install, ya manual copy → `src/vendor/remotion-ui/` | UI/dashboard/phone simulation, cards, lower-thirds, generic motion jahan Remocn/Onda mein na mile |
| Opus Motion Library (`opus-motion-library/`, pehle se `remotion_project/vendor/`) | MIT | 605 motions, catalog + recipes | `mgl suggest "<brief>"` phir `mgl add <id> --to src/opus` | Pehla stop har motion ke liye: counters, stamps, kinetic type, chart lines, transitions |
| Remotion Bits (`remotion-bits/`) | MIT (package.json; LICENSE file nahi) | AnimatedCounter/Text, TypeWriter, GradientTransition, ParticleSystem, Scene3D, StaggeredMotion, CodeBlock | Copy bit → `src/vendor/remotion-bits/` | Number counter, typewriter headline, particle mahaul, code/terminal scene, staggered list |
| Onda (`onda/`) | MIT | 70 components: draw-on, highlight, underline, cursor, ken-burns, parallax, mask-reveal, grain, vignette, chapter-card, captions, timeline + 18 transitions (iris, clock-wipe, morph, chromatic) | Copy component → `src/vendor/onda/` | Chapter cards, mask reveal, parallax photo scene, transitions (har scene alag), grain/vignette finishing |
| Remotion Handdraw (`remotion-handdraw/`) | MIT | Raster line-art hand-drawn reveal, pen/hand overlay, ink-phir-colour, region masks, preprocess | Copy `HandDraw` + preprocess script; image pehle preprocess, phir component | Painting/drawing reveal, sketch-to-photo, line-art-to-colour — painter scenes ka primary |
| CHRONOS (`CHRONOS-remotion-experiments/`) | **NO LICENSE — sach: code copy ka haq nahi, use user ka faisla (2026-12-23)** | ParticleField, EvolvingPath, ShapeMorph, KenBurnsImage, DynamicText, Scene3D, LightStreak; 60s cinematic structure (Void/Creation/World/Perception/Revelation/Finale) | Study/idea; agar user order par code lena ho to `src/vendor/chronos/` mein copy + header mein source note | Cinematic dark mystery mahaul, particle/light scenes, morph transition, hook/finale structure |
| OpenMontage (`OpenMontage/`) | AGPL-3.0 (copyleft, ehtiyat) | 13 pipelines: documentary-montage, cinematic, animated-explainer; remotion-composer scene types | Sirf pipeline/idea study; code copy nahi (AGPL) bina user ke saaf order ke | Documentary structure, scene-type planning, montage rhythm |
| HandDraw-Skill (`HandDraw-Skill/`) | MIT | Whiteboard JSON DSL: draw/write/move/rotate/scale/fade/highlight | DSL JSON likho, renderer copy → `src/vendor/handdraw-skill/` | Whiteboard/explainer scene, handwritten notes, diagram banta hua |
| rough (`rough/`) | MIT | Sketchy hand-drawn SVG/Canvas shapes, hachure fills | npm `roughjs` ya copy → vendor | Hand-drawn boxes/circles/arrows, evidence-board sketch elements |
| rough-notation (`rough-notation/`) | MIT | Underline, box, circle, highlight, strike-through, bracket annotations | npm package / copy → vendor; Remotion mein frame-progress se chalao | Pointer/annotation: headline underline, circle highlight, marker box — evidence scenes |
| perfect-freehand (`perfect-freehand/`) | MIT | Pressure-sensitive paint stroke outlines | npm package; stroke points se SVG path banao | Brush painting reveal, paint stroke transition, signature/handwriting |
| animation-styles (`animation-styles/`) | MIT | 39 code-drawn styles: whiteboard, chalkboard, watercolour, ink, papercut | Style folder copy → `src/vendor/animation-styles/` | Poora scene style badalna ho to: watercolor/ink/chalk scene, har video alag look |
| remotion-captioneer (`remotion-captioneer/`) | MIT | 14 caption styles, word-level sync, presets | Copy → `src/vendor/captioneer/`; words.json timestamps do | Captions 2–3 words, keyword yellow, spoken word white badge (hamara rule) |
| remotion-video-toolkit (`remotion-video-toolkit/`) | NO LICENSE — study only | SKILL.md + 29 rules (animation, captions, charts, transitions) | Sirf parho, code nahi hai | Builder rules check, QC checklist |
| @remotion/paths (+ shapes/transitions/motion-blur/captions/light-leaks) | MIT per docs (Remotion core MIT nahi, free tier ≤3 employees) | Vector path drawing, evolvePath, shapes | `npx remotion add @remotion/paths` project mein | Dhaga pointer line, route line, hand-drawn arrow, circle highlight animation |

## Scene type → pehla repo (quick pick)

- **Hook / big word slam**: Opus → Remotion Bits AnimatedText → Onda chapter-card
- **Painting / drawing reveal**: Remotion Handdraw → perfect-freehand → Remocn brush/raster-paint
- **Paint splash / ink**: Remocn ink-bloom → animation-styles ink/watercolour
- **Dhaga pointer / evidence board**: @remotion/paths evolvePath + rough-notation + Remocn ink-arrow/marker-highlight
- **Headline highlight line**: rough-notation underline / Remocn ink-underline (VO word-sync)
- **Cursor / click / UI**: Remocn simulated-cursor → RemotionUI → Onda cursor
- **Number / counter / chart**: Opus counter → Remotion Bits AnimatedCounter → Remocn charts
- **Map / route**: Remocn dot-map → @remotion/paths route line
- **Timeline**: Onda timeline → Remocn timeline
- **Photo parallax / cutout**: Onda parallax/mask-reveal → CHRONOS KenBurns (study)
- **Atmosphere (smoke/grain/vignette)**: Remocn smoke/grain → Onda grain/vignette → CHRONOS ParticleField/LightStreak (study)
- **Transition (har scene alag)**: Onda 18 transitions → Opus transitions → Bits GradientTransition
- **Captions**: remotion-captioneer → Remocn caption styles
- **Character / environment**: animation-styles + apna rig (blueprint); repos mein ready character rig nahi hai — sach
- **Whiteboard / handwritten**: HandDraw-Skill → rough shapes

## Rules jo pipeline ke saath bandhe hain

- Har scene alag effect/composition, ek hi effect repeat nahi (2026-12-23).
- Cinematic dark mystery mahaul documentary mein; saaf frame, clutter nahi.
- VO + SFX only, BGM sirf user order par, code-made/original.
- Sync word-level: visual event usi word par jis par VO bol raha hai.
- Component copy karte waqt source + license header comment lazmi.
- No-license repos (CHRONOS, remotion-video-toolkit) aur AGPL (OpenMontage):
  default study-only; code use sirf user ke saaf order par, aur wo order yahan note karo.
  CHRONOS use ka order: user, 2026-12-23 ("Chronos b clone kro hmara project
  konsa public ha") — clone verified `~/workspace/repos/CHRONOS-remotion-experiments/` (27M).
- Render GitHub par, commit "x", artifact + run delete, delivered video dobara nahi.
