# Jungle Character System — code-built 3D models

User rules (2026-12-12):
- Characters are **real 3D models built from code** — never made from images.
  Stills and test clips are only approval previews; the deliverable is the
  model itself.
- Characters are finalized **one by one with user approval**. Once the user
  finalizes a character, it is **LOCKED — never modify it afterwards**.
  The exact same model is reused unchanged in every future video.
- Backgrounds are decided with the user before each video is built.

## Tech choice

**three.js via `@remotion/three` 4.0.548 + `three` 0.187.0** (installed
2026-12-12, exact-pinned to the project's Remotion version).

Why: the previous jungle movie used a custom flat-shaded low-poly polygon
engine (`src/productions/jungle-movie/engine.ts`, low-segment ellipsoids,
painter's algorithm). The user rejected it: characters looked
broken/fragmented ("toote toote"), backgrounds poor, bird flew upside down.
Real WebGL three.js gives smooth-shaded high-segment geometry
(sphere 48×32, capsule), `MeshStandardMaterial` soft lighting, PCF soft
shadows, rim/fill lights — the smooth Pixar-like look the user asked for.

Verification: Milo stills + 5s test clip rendered locally in headless Chrome
(Remotion) with no WebGL errors — same headless-Chrome path GitHub Actions
uses. Before the first full GitHub movie render with these models, run one
short GitHub test dispatch of `MiloTest` to confirm the runner's GPU-less
WebGL (SwiftShader) path; if it fails there, fall back to improving the
custom engine with smooth shading. Local headless success is strong but not
final proof for GitHub.

Determinism: every pose value is a pure function of frame/time. No
`Math.random`, no `Date.now`, no physics simulation in render paths.

## Model structure (Milo, character #1 — awaiting user approval)

Code: `~/workspace/remotion_project/src/characters3d/`
- `Milo.tsx` — the model + rig (the locked asset once approved)
- `MiloShowcase.tsx` — approval stills + movement test (preview only)
- `index.tsx` — Remotion entry: `MiloStill` (1600×1200, `--props='{"shot":"front|walk|hero|face|sit|back"}'`), `MiloTest` (1920×1080, 300 frames @60fps)

Conventions for every character model:
- Forward = **+X**, up = **+Y**, ground **y = 0**, origin under body center.
- Built only from smooth primitives (sphere/capsule/torus), one
  `MeshStandardMaterial` per part, cast+receive shadow on every part.
- Named, articulated part groups with real pivots: legs pivot at hips,
  head pivots at neck, ears pivot at head sides, tail pivots at rump,
  trunk is a curve of tapering spheres (curl/raise recompute the curve).
- One exported component per character with a typed pose prop object.
  Scenes animate by passing pose values per frame — the model code itself
  is never edited per scene or per video.

### Milo pose API (`MiloPose`)
| Prop | Range | Meaning |
|---|---|---|
| `walkPhase` | radians | gait phase; advance ~2π×0.85/sec for a baby-elephant walk |
| `walkAmp` | 0..1 | 0 standing, 1 full walk (diagonal leg pairs, body bob+sway) |
| `earFlap` | -1..1 | ears fan out (+) / fold back (−) |
| `trunkCurl` | 0..1 | tip curls back/up toward mouth |
| `trunkRaise` | 0..1 | trunk raised high (trumpet/spray) |
| `headYaw` / `headPitch` | radians | head turn / nose up-down |
| `blink` | 0..1 | eyelids close (eye scale) |
| `smile` | 0..1 | mouth arc |
| `sit` | 0..1 | sitting on haunches, back legs folded |
| `bounce` | units | extra vertical bob |
| `tailWag` | -1..1 | tail side-to-side |

Milo design (locked on approval): chubby baby elephant, blue-grey
`#a3bde0` / darker `#8ba8d2`, light belly, big ears with pink inner
`#f6b8c9`, big brown eyes with highlights + lashes, pink blush, dark hair
tuft (3 spikes), cream toenails, tail with dark tuft.

## Adding the next characters

Same pattern, one file per character in `src/characters3d/`
(`Momo.tsx`, `Kiki.tsx`, `Tula.tsx`, `Sheru.tsx` — order per user):
typed pose API, +X forward, ground y=0, smooth primitives, articulated
pivots, approval stills (front/walk/hero/face/sit/back or species
equivalent) + 5s movement test, user approval, then LOCKED.
Species movement correctness is mandatory (e.g. bird wings flap down-up
with body pitch into flight direction — never upside down/backwards).

## Approval previews (Milo)

- Contact sheet: `~/workspace/jungle_movie/characters/milo_stills.png`
  (front, walk mid-stride, hero trunk-raised, face close-up, sitting, back)
- Individual stills: `milo_front.png`, `milo_walk.png`, `milo_hero.png`,
  `milo_face.png`, `milo_sit.png`, `milo_back.png`
- Movement test: `~/workspace/jungle_movie/characters/milo_test.mp4`
  (5s, 1080p60: walk + ear flap + trunk curl/raise + blink + tail wag)

Render-speed note (2026-12-12): local software WebGL is slow — MiloTest
300 frames took ~10 min locally (~30 frames/min at concurrency 2 on 1.5
CPUs). Full movies must render on GitHub (4 cores) with sliced parallel
jobs; expect three.js scenes to be several times slower per frame than
2D compositions. Optimize before a full film: shadow map 1024, sphere
segments 32×24 for background characters, cap pixel ratio at 1.

## Milo v2 (2026-12-12 — v1 REJECTED by user: design/movement/expressions)

User verdict on v1: "design hi ghatya hai, movement bhi, aur bohat kuch —
chalna, movement, expression." v2 rebuild, same code path
(`src/characters3d/Milo.tsx`), design target = the character-sheet image
(design reference only; deliverable is still the code model).

What changed vs v1:
- Proportions: much bigger head, shorter rounder body, shorter thicker legs.
- Ears: huge round fan ears (shaped extrude with bevel) + clear pink inners,
  replacing v1's small pointy ellipsoids.
- Eyes: big front-facing glossy brown eyes, two highlights, lashes, real
  eyelid shells that lower (blink/expressions), curved tube brows.
- Trunk: ONE smooth tapered tube along a curve (custom parallel-transport
  tube geometry) — v1's segmented sphere chain and ring scratches are gone.
  Curl / raise / sideways sway.
- Mouth: expression-driven open smile with tongue, frown, round O mouth,
  smile-crease arcs (v1's torus smile was invisible).
- Skin: `MeshPhysicalMaterial` sheen (soft subsurface feel), deeper blue,
  light belly/chin, blush cheeks.
- Walk: baby-elephant waddle — body roll + yaw + bob, weight shift, head
  bob, ears flap and trunk sways in gait rhythm; two-segment legs with knee
  bend during swing and foot pitch (toe-off), diagonal pairs.
  `miloWalkSpeed(freq, amp)` exported: translate Milo at that speed for
  zero foot sliding (test clip integrates it through start/stop ramps).
- EXPRESSIONS (new pose API): `expressions: {happy, surprised, sad,
  laughing, sleepy, determined}` weights 0..1, crossfade freely. Each drives
  brows (raise + inner-end angle), lids, eye size, mouth shape, ear
  spread/droop, trunk curl/raise, head pitch, blush.
- New pose props: `trunkSway`, `headTilt`, `expressions`.

Approval previews v2:
- Contact sheet: `milo_v2_stills.png` (front/walk/hero/face/sit/back +
  6 expression close-ups), individual `milo_v2_*.png`
- Movement test: `milo_v2_test.mp4` (8s, 1080p60: walk toward camera over
  ground stripes — no sliding — stop, happy trunk-raise + ear flap,
  surprised, laughing bounce)

Honest remaining weaknesses (v2): ears read a little disc-like from the
side; mouth is partly hidden behind the trunk in some expressions
(surprised O is small); faint seams where leg segments/foot meet; no skin
texture/wrinkle sculpting (code primitives) — stylized cute, not Pixar
detail. NOT locked — awaiting user approval; changes only before lock.

## Milo v3 (2026-12-12 — v2 face REJECTED by user: "Muh dekho iska")

User screenshot showed the v2 mouth reading as a red disc/wound under the
trunk, tongue slab sticking out, trunk tip buried in the mouth, blush a
floating dot on a protruding cheek ball. Face/mouth-only fix; v2 design,
walk and expression system kept.

What changed vs v2:
- Mouth rebuilt: soft plum-grey smile arc hugging the head sphere below
  the trunk (wider than the trunk, corners read from front, full smile
  from three-quarter); open mouth = muted-rose crescent embedded INTO the
  face (only a clean cap shows), small tongue inside it. No harsh red, no
  lip ring, no crease sticks. Frown = inverted arc; O = small embedded
  oval (surprised trunk raise increased so the O is uncovered).
- Trunk: shorter (0.88→0.80), tip upturn + inherent side curve, curl stays
  forward of the face — tip never intersects/covers the mouth in
  neutral/happy. Rounded tip cap added (tube was open-ended; nostril ball
  floated detached), nostril embedded underside. Trunk-root ball blends
  base into face. Happy/determined trunkCurlAdd reduced.
- Cheek balls and light chin plate removed; blush is now a wide soft
  ellipse directly on the head sphere, scaled by expression blushAmt.

Rendering: GitHub Actions per user order ("render wala kaam tu GitHub se
karwa") via new `milo-preview.yml` workflow (13 stills + 6s clip in one
run, ~4 min total vs ~13+ min local clip alone). **three.js/WebGL headless
rendering on GitHub runners VERIFIED working** (SwiftShader path, attempt 1
success, stills byte-size-identical to local single-frame checks). The
earlier "run one short GitHub test dispatch" caveat is resolved — full
movies with these models can render on GitHub. Artifacts + runs deleted
after download; timings in ~/workspace/github_render/TIMINGS.md.

Approval previews v3:
- Contact sheet: `milo_v3_stills.png` (front happy/neutral, three-quarter,
  side walk, face close-up + 6 expression close-ups), individual
  `milo_v3_*.png` (13 stills incl. sit/back)
- Movement test: `milo_v3_test.mp4` (6s, 1080p60, 360 frames: walk toward
  camera, stop happy smile + trunk raise, surprised, laughing bounce)

Honest remaining weaknesses (v3): from dead-front the mouth center is
naturally behind the trunk (smile corners + rose crescent read on both
sides; full smile from three-quarter/trunk-raised); sleepy/determined
mouths are small line bits behind the trunk (expressions read via
eyes/brows/ears); lashes float slightly when lids are low; ears disc-like
from the side (unchanged from v2). NOT locked — awaiting user approval.

## Milo v4 (2026-12-12 — v3 mouth REJECTED by user: "Uske muh ki niche kya hai")

The v3 pink crescent/tongue under the smile line read as a weird flap
under the chin. Mouth simplified drastically; rest of v3 unchanged.

- Neutral/happy/sad/determined: ONLY a clean curved plum-grey line
  hugging the face — no crescent, no tongue, nothing below the line.
  Happy preset mouthOpen lowered 0.75→0.2 so it never opens a cavity.
- Laughing (mouthOpen > 0.8): small dark-pink oval flush INSIDE the
  smile curve (bottom at/above the arc's low point), tiny tongue inside
  the oval's lower half only, never protruding below the chin.
- Surprised/sleepy O: small flush oval, smile line faded out.
- Jaw/chin below the mouth is clean smooth skin in all expressions.

Rendering: GitHub milo-preview workflow (run 48950516883, attempt 1
success, stills 67s + clip 139s, ~4m41s total); artifact + run deleted,
0 remain; timings in TIMINGS.md.

Approval previews v4:
- Contact sheet: `milo_v4_stills.png`, individual `milo_v4_*.png` (13)
- Movement test: `milo_v4_test.mp4` (6s, 1080p60, 360 frames,
  1,946,505 bytes, md5 5a41dd14d0e47859fb0f15c3207656f7)

Honest remaining weaknesses (v4): mouth center still naturally behind
the trunk from dead-front (smile corners read both sides; full smile
three-quarter/trunk-raised); laughing oval is small/subtle by design;
ears disc-like from the side; lashes float slightly when lids low.
NOT locked — awaiting user approval.

## Ready-made repo research (2026-12-12, user: "GitHub se ache characters ki bani bani repos utha lo")

Licenses verified at source before any use. Only CC0/CC-BY considered;
no ripped/unclear models.

| Source | License | Animals relevant to cast | Rig/animations | Verdict |
|---|---|---|---|---|
| Kenney Cube Pets 2.0 (kenney.nl/assets/cube-pets) | CC0 (page + License.txt in zip verified) | monkey, elephant, parrot, lion + 20 more (NO turtle) | GLB, node-animated, 8 clips (static/idle/walk/run/eat/dance/gesture±), external colormap.png | Legal + animated, but quadruped BOX bodies, no head/arms, no expressions — style clash with Milo, likely "toote toote" rejection again |
| Quaternius Ultimate Animated Animals (quaternius.com) | CC0 (pack page verified) | alpaca/bull/cow/deer/donkey/fox/horse/husky/shiba/pug/stag/wolf — NO monkey/elephant/parrot/turtle/lion | glTF/FBX, skinned, 12+ clips each | Best quality free rigged animals, but none of our cast species |
| Quaternius other packs (monsters/farm/fish) | CC0 per pack | no cast species | rigged | Background animals only |
| Poly Pizza monkeys (Poly by Google etc.) | CC-BY 3.0 per model (checked) | capuchin/baboon/gorilla/squirrel monkey, static | NO rig, NO animation | Static low-poly, attribution owed — not usable as character |
| Gobkit free animal packs (gobkit.com/api/free) | CC0 1.0 (manifest verified) | proboscis monkey, elephant, lion (vol.4/6); no parrot/turtle found | GLB skinned shared skeleton, idle/attack/dead/walk | Legal + rigged, but realistic quadruped low-poly, no expressions, style clash |
| vinish.dev monkeys & apes | CC BY 4.0 (page + embedded credit) | capuchin (cream face, curled tail), 12 apes | GLB node rig, idle/walk/run | Realistic quadruped, attribution in video description required, style clash |
| Khronos glTF samples / three.js examples | CC0/CC-BY per model | RobotExpressive (morph expressions), no jungle animals | rigged | Tech reference only |
| Vuena Cute Pets & Wildlife (itch.io) | PAID pack, own license | monkey/elephant/lion/turtle/macaw — big-headed glossy toy style, closest to cast look | GLB rigged, 13 clips, blinking/opening mouth | Best visual match but PAID + license terms need purchase decision by user — NOT bought |

Conclusion: no FREE ready-made monkey is better than our code model for
this cast (cute biped, expressions, Milo-consistent). Momo built in code.
If user wants ready-made route, options: (a) buy Vuena pack (check price/
license first), (b) accept Kenney cube style for whole cast (would mean
replacing Milo — only if user orders), (c) Gobkit/Quaternius quadrupeds
for background animals in scenes.

## Momo (character #2, monkey — awaiting user approval, NOT locked)

Code: `src/characters3d/Momo.tsx` + `MomoShowcase.tsx`
(compositions MomoStill/MomoTest in index.tsx).
Design: chubby biped baby monkey, warm brown fur `#9a6a44`, cream face
heart + muzzle + belly, round ears pink inner, big glossy brown eyes,
blush, hair tuft, long curling tail cream tip, hands with fingers,
cream toes. Pose API: walkPhase/walkAmp (biped waddle, arm swing,
`momoWalkSpeed` no-slide), armRaise (cheer), wave, earWiggle, tailCurl,
headYaw/Pitch/Tilt, blink, sit, bounce, expressions
{happy/surprised/sad/laughing/sleepy/determined} (same system as Milo).
Mouth = smile line only, oval only when laughing/O (Milo v4 lesson).

Previews (GitHub momo-preview run 48953814808, attempt 1 success,
stills 62s + clip 114s; artifact + run deleted):
- `momo_stills.png` contact sheet + individual `momo_*.png` (13)
- `momo_test.mp4` 6s 1080p60 (walk → wave happy → surprised → laughing),
  1,814,687 bytes, md5 8b48c1251ddfa973bc36a62dd727fc99
Frames inspected: walk stride/arm swing correct, expressions readable,
tail curls up behind, nothing inverted. Weaknesses: wave arm reads
sideways more than up; leg/arm segment seams faintly visible; belly
oval prominent; no fur texture (stylized cute, same family as Milo).

## Momo REALISTIC (2026-12-12 — cute code Momo REJECTED: "asli bandar jaisa banao", limbs looked broken)

Ready-made realistic model chosen after evaluating both researched options:
- **Chosen: vinish.dev "Capuchin Monkey"** — CC BY 4.0 (license verified on
  page + embedded in GLB asset.copyright). 22,348 tris, fur textures,
  node rig (Head/Tail/Leg_FL/FR/HL/HR + Shin lower parts = elbow/knee
  bends), clips **Idle / Walk / Run**. Attribution REQUIRED in video
  description: `"Capuchin Monkey" by vinish.dev
  (https://vinish.dev/free-3d-models/), CC BY 4.0`.
- Rejected: Gobkit proboscis monkey (CC0, idle/attack/dead/walk) —
  low-poly single-material atlas, less realistic than capuchin.

Integration: `src/characters3d/Momo.tsx` loads
`public/characters3d/momo-capuchin.glb` (630,928 bytes) via GLTFLoader;
license note `public/characters3d/MOMO_LICENSE.txt`. Props:
clip/time/scale/position/yaw/loaded. Animation deterministic
(mixer time = prop seconds, looped). Forward +X, ground y=0, default
scale 2.4 to share Milo scenes. IMPORTANT: load via `loadMomo()` in the
DOM tree with delayRender and pass `loaded` in (see MomoShowcase
useLoadedMomo) — loading inside the R3F canvas alone rendered empty.
Old cute code Momo preserved as `MomoCuteBackup.tsx.bak` (not imported).

Previews (GitHub momo-preview run 48955814062, attempt 1 success,
stills 28s + clip 69s; artifact + run deleted):
- `momo_real_stills.png` (front/walk/hero/face/sit-idle/back) +
  individual `momo_real_*.png` (6)
- `momo_real_test.mp4` 6s 1080p60 (Walk stripes → Idle → Run),
  2,223,670 bytes, md5 449d3ef40dab672d5914add97b5d7320
Limb check (top user concern): frames inspected large — elbows/knees
bend naturally in walk and run, hands/feet plant on ground, no
broken/dislocated limbs, nothing upside-down/backwards.
Style note: Momo is now realistic while Milo v4 is stylized cute —
visible style difference in shared scenes (user explicitly asked for
realistic monkey). No facial expressions (model has none); sit = Idle
pose (no sit clip). NOT locked — awaiting user approval.

## Momo CARTOON (2026-12-12 — realistic capuchin REJECTED: "jo actually cartoons mein chalta hai bachon wale, waisa banao, aur kisi ka name nahi likhna")

No third-party model, NO attribution anywhere: capuchin GLB +
MOMO_LICENSE.txt deleted locally and from the GitHub repo tree.
Re-checked CC0 options (Mint "Cartoon Monkey" CC0 but static/unrigged;
Kenney cube; Gobkit low-poly) — none animate as a kids'-cartoon monkey,
so Momo is code-built again, done right this time:

- Kids'-cartoon proportions: huge head, pear body, LONG monkey arms
  (hands reach knees), big hands with fingers + thumb, big feet/toes,
  cream heart face mask + muzzle, round glossy eyes, smile-line mouth
  (oval only laughing/O), round pink-inner ears, hair swirl, blush,
  long S-curl tail with cream tip.
- LIMBS = one continuous tapered tube through shoulder-elbow-wrist /
  hip-knee-ankle with joint bulges — no segments, no seams, bends
  cannot look broken. Walk: opposite arm swing, soft elbow bend, knee
  bend in swing, foot pitch, body bob/roll/yaw, tail sway,
  `momoWalkSpeed` no-slide. Wave (arm overhead, forearm oscillation),
  cheer both arms, sit, blink, 6 expressions (Milo system).
- Pose API: walkPhase/walkAmp, wave/wavePhase, armRaise, earWiggle,
  tailCurl, headYaw/Pitch/Tilt, blink, sit, bounce, expressions.

Previews (GitHub momo-preview run 48957310198, attempt 1 success,
stills 62s + clip 131s, job 257s; artifact + run deleted, 0 remain):
- `momo_cartoon_stills.png` contact sheet + individual
  `momo_cartoon_*.png` (13: front/walk/hero/face/sit/back/neutral +
  6 expressions)
- `momo_cartoon_test.mp4` 6s 1080p60, 360 frames, 2,393,747 bytes,
  md5 8eb4c42e61e3b232134ff2b37547707d (walk stripes → wave happy →
  surprised → laughing cheer)
Frames inspected large: limbs bend naturally in walk/wave/cheer,
feet plant, nothing broken/inverted, expressions readable, style
matches Milo v4 family. Weaknesses: shoulder balls faintly read as
spheres from some angles; belly oval prominent; brows float slightly
in close-up; sit legs partly hidden behind body. NOT locked —
awaiting user approval.

## Momo CARTOON v2 (2026-12-12 — user: "Isko improve kro")

Polish pass on cartoon Momo; Milo untouched, Momo NOT locked.
- Shoulders: sphere balls replaced by elongated deltoid forms sunk into
  torso, aligned with upper arm; hips likewise blended thigh forms.
- Belly: softer color (#f1dcba), follows torso curvature, less plate-like
  (first attempt too small/low — corrected after inspecting renders).
- Brows moved down onto the cream face-mask surface, thicker; eyelids
  darker fur, lashes shorter/cleaner; iris/pupil slightly larger.
- Sit: thighs forward, knees bent, legs spread, feet flat in front with
  toes/soles reading; sit camera lower/front.
- Face: cheek blend forms, wider smile with stronger corner upturn,
  softer blush, ears thinner with two-tone pink inner.
- Hands: flatter palm + palm pad, tapered varied fingers; feet: sole
  pad + 4 toe capsules. Tail thicker base tapering, bigger cream tip.
- Color zones: darker back/head-top/arms, lighter face/belly; hair
  swirl thicker + second curl. (Cheek tufts tried, looked like sticks/
  balls — removed.)
- Movement: walk bounce up, arm lag phase, head look-around while
  walking, wave wrist flop, cheer jump higher, laughing body shake
  (new pose prop `shake`), expression presets strengthened.
- Previews: `momo_cartoon_v2_stills.png` + individual
  `momo_cartoon_v2_*.png` (13), `momo_cartoon_v2_test.mp4` 6s 1080p60
  360 frames, 2,546,807 bytes, md5 59761238ed8150654a85c13d9a2c7c35.
  GitHub runs 48962612829/48963325001/48964025495 (3 iterations after
  inspecting frames), all attempt 1 SUCCESS, artifacts+runs deleted.
Weaknesses remaining: belly still reads as a soft egg patch from dead
front; arm silhouette flat-edged in face close-up crop; no fur texture;
hero cheer hands sit beside head rather than high overhead.
