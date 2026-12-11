# Animation System (on Remotion)

Remotion is the renderer; this is the studio. Everything in this folder is
plain TypeScript/React — a scene imports the pieces it needs and composes
them. Built 2026-12-08. Worked example: `src/productions/anim-demo/`
(rendered proof: `~/workspace/remotion_system/animation_system_demo.mp4`).

## The five pieces

### 1. Character rig — `rig.tsx` + `pose.ts`

`<CharacterRig spec pose detail height flip />` renders one character in a
200×420 local space (feet at y=420, facing +x in 3/4 profile). Every part is
an independent layer driven by the `Pose` object: legs (hip + knee), torso
(lean), arms (shoulder + elbow, near and far), head (tilt + turn) with
independent **eyes** (blink/scale), **eyebrows** (raise + angle) and
**mouth** (neutral / smile / frown / open / tight).

Cast characters from `CAST` in `pose.ts` — `huangYoung`, `worker`,
`shopper`, `seller` — or pass any `CharacterSpec` (skin, hair style, palette,
build: slim/regular/broad, glasses, apron, cap). `detail="low"` drops the
face for crowd figures. To make a new character, add a spec — never fork the
rig.

**Sign conventions (fixed 2026-12-09).** Pose space: hip + = forward,
knee − = backward, shoulder − = raised forward/up, elbow − = forearm
forward. SVG `rotate()` is clockwise in screen space, so a downward limb
rotates *backward* for positive angles: the rig therefore renders legs
with `rotate(−hip)` / `rotate(−knee)` and arms with the raw values. The
pre-fix rig used raw values everywhere, which inverted both leg joints —
thighs swung backward for "forward" poses and shins bent forward at the
knee (the Temu film's broken-leg/moonwalk verdict).

### 2. Character actions — `actions.ts`

Actions are pure functions `frame → Partial<Pose>`:

| Action | Use |
|---|---|
| `idle(phase)` | breathing, blinking, micro-sway — always running underneath |
| `walk({freq, stride, phase})` | foot-target IK gait; travel-locked (see below) |
| `sitPose(p)` | 0 = standing → 1 = seated (chair seat at ground −76 in rig units) |
| `type({rate})` | forearms on keys, fingers drumming — blend over `sitPose(1)` |
| `pointPose(p, far?)` | arm raises to a point |
| `raiseArmPose(p, far?)` | arm high — cheer / hail / wave base |
| `turnPose(amount)` | head/body turn, −1..+1 |
| `reactPose(emotion, p)` | `neutral / surprised / angry / worried / pleased` — brows, eyes, mouth, head |

Compose them with a **track**: `evalTrack(segments, frame)` blends segments
(`{start, end, pose, blendIn, blendOut, replace}`) over the idle base.
Sequential actions (walk → sit) use `replace: true` and animate their own
parameter inside the segment's pose function (e.g. `sitPose(EO(prog(f, …)))`);
reactions and emotions are plain segments blended over whatever the body is
doing.

**Joint limits (2026-12-09 fix).** `JOINT_LIMITS` + `sanitizePose` in
`pose.ts` clamp every pose before it renders (in `evalTrack`'s return and
inside `CharacterRig`): knees flex only backward (−125..0), elbows only
forward (−155..0), hips −60..+95, shoulders −175..+45. No scene can render
a hyperextended "broken" limb, however its segments stack. The rig also
**stabilises the head**: the rendered head tilt is `headTilt − 0.45 × lean`
clamped to −16..+20, around a lengthened neck whose base (101,150) sits in
a fixed neck socket drawn on the torso — the head counter-tilts against
the body instead of stacking tilt on lean and slumping.

**Walking (rebuilt 2026-12-09).** The old sine-wave walk is gone. `walk()`
is now a **foot-target gait solved with two-bone IK**
(`walkStateAtPhase(phase, stride)`): during stance the foot target sweeps
backward at a constant rate, during swing it arcs forward with lift, and
the IK knee (placed forward of the hip→sole line) can only fold backward.
Actions never move the character through the world — the scene translates
the rig's wrapper, and the gait phase MUST come from the **distance
travelled**, not the clock:

- `phase = walkPhaseForDistance(distancePx, rigHeight, stride)` — always
  feed it positive distance; mirror the rig (`flip` / wrapper `scaleX`)
  for leftward travel.
- Clock-driven form: `walk({freq})` is locked to ground speed
  `walkGroundSpeed(freq) = (2 × 27 × stride / π) × freq` px/frame at rig
  height 420 (freq 0.30 ⇒ ≈5.16 px/frame); convert with
  `walkFreqForSpeed(speedPxPerFrame, rigHeight, stride)`.
- Eased travel (ease-in/out wrapper motion) MUST integrate its per-frame
  speed into distance and derive the phase from that — a fixed `freq`
  against eased travel slides the feet.
- `rigFootPosition(leg, side, rootY)` is the exact forward kinematics of
  the rendered rig — QC measures planted feet with it (see
  `qc_character_fix.mjs` at the system root: 0.000 px contact drift,
  ≤0.02 px sole height error over the fix demo's travel plan).
Proof render: `src/productions/character-fix-demo/` →
`~/workspace/remotion_system/character_fix_demo.mp4`.

### 3. Environment animation — `props.tsx`

- `<ConveyorBelt x y w f speed parcels />` — slats + rollers + taped parcels
  riding and wrapping, each with its own bob/rotation phase.
- `<VehicleOnPath path f start dur kind />` — plane / ship / truck silhouette
  travelling a polyline path at its tangent angle (`pointOnPath` is exported
  for custom vehicles).
- `<SmokeEmitter x y f count scale rate />` — rising, expanding puffs.
- `<FlickerLight x y r f seed />` — warm/cool glow with organic flicker.
- `<GlowWindow x y w h lit f seed />` — a window that lights, glows, flickers.
- `<CrowdRow f width crowd />` — passers-by: rigs at low detail, each with
  its own speed/phase/direction, wrapping around the street.

Every prop takes the current frame `f` and its own phase parameters — stagger
them; identical phases are what makes motion look looped.

### 4. 2.5D camera — `camera.tsx`

```tsx
<Camera25D keys={[{frame: 0, x: 0, zoom: 1}, {frame: 170, x: 175, zoom: 1.05, ease: 'io'}]}>
  <Plane depth={0.35}>…background…</Plane>
  <Plane depth={0.65}>…midground…</Plane>
  <Plane depth={1}>…foreground + characters…</Plane>
</Camera25D>
```

A `Plane` scales by `zoom^depth` and translates by `−cam × depth`, so near
planes travel more than far ones. Keyframes ease between each other
(`io / out / in / linear`). Helpers `pushIn`, `panX`, `whip` return key lists
to spread into a track. A built-in **micro-drift** (per-plane sine offsets,
scaled by depth) keeps the camera alive on any track — it is never fully
still. Planes are oversized by a 7% bleed: draw art slightly past the frame,
and **never anchor scene content to a plane's bottom/right edges** — anchor
to `top/left`, or put screen-fixed overlays (labels, captions) outside the
camera, in the composition root.

### 5. Scene choreography — `choreography.tsx`

A scene is a list of shots:

```tsx
<ShotList shots={[
  {from: 0, to: 300, fadeIn: 0, fadeOut: 12, render: (local, f) => <ShotA local={local} />},
  {from: 288, to: 640, fadeIn: 12, fadeOut: 10, render: (local, f) => <ShotB local={local} />},
]} />
```

Shots overlap by their fade windows so the screen never empties and never
cuts dead. Crossfades live **inside** the overlap of the two windows: the
incoming shot ramps 0→1 over `[from, from+fadeIn]`, the outgoing ramps 1→0
over `[to−fadeOut, to]`, and nothing renders outside a shot's own window —
so a shot's climax is never polluted by the next shot fading in early
(learned on Temu Scene 3, where the phone ghosted over the sign-drop beat).
Inside a shot, action cues are keyed to **measured VO onsets**
(silencedetect on the locked VO — never ASR windows): build the shot's cue
table from the timing map, and drive rig tracks and prop events from it.

## The demo as a worked example

`src/productions/anim-demo/AnimDemo.tsx` (540 frames, no VO) runs one
`CAST.worker` rig through a single `evalTrack`:

1. **0–172** — `walk()` with the wrapper travelling 60→1000 px; a
   `ConveyorBelt` runs in the mid plane; the camera pans (keys 0→170).
2. **166–332** — a `replace` segment animates `sitPose(0→1)`; a `type()`
   segment blends over it from frame 204 (arms/head only — legs stay seated
   because the sit segment is still active underneath).
3. **344–428** — head `turnPose` sweep, then `pointPose` at a parcel that
   tips over in the mid plane at frame 350.
4. **420–540** — `reactPose('surprised')` with a small `rootY` hop segment,
   then `reactPose('angry')` plus an arms-down segment.

Three planes (0.35 / 0.65 / 1.0) carry the factory: silhouettes + flicker
light (BG), building with `GlowWindow`s, chimney with `SmokeEmitter`,
conveyor (MID), floor, chair, desk, laptop and the character (FG). Render
scripts: `render_anim_demo.mjs` (frames) and `render_anim_demo_stills.mjs`
(beat stills) in the remotion_system root, same sliced/resumable pattern as
the productions.

## Rules this system exists to enforce

- Characters act the narration; data lives on objects inside scenes.
- Independent motion everywhere — every prop/part has its own phase.
- No looping backgrounds, no text/image slideshow beats.
- Camera never fully still; transitions overlap; screen never empties.
- Captions and impacts land on measured speech onsets.
