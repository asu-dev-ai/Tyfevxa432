# Porting notes — givemotion → Remotion (written during the pilot)

Scene ported: Netflix Short Scene 1 (VS split, $50M counter, REJECTED stamp, caption 1,
progress line). Verdicts: **CLEAN** = ported as-is / 1:1 · **ADAPTED** = same result, Remotion
idiom · **REBUILD** = must be re-implemented · **NO-PORT** = givemotion-only concern.

| # | givemotion element | Verdict | Notes |
|---|---|---|---|
| 1 | Scene layout (absolute px, gradients, borders, shadows) | CLEAN | React inline styles carry the CSS 1:1. Every design value (positions, sizes, colours) transferred verbatim. |
| 2 | Design tokens (palette, Bebas Neue / Inter) | CLEAN | Same fonts, same weights. Delivery mechanism adapted — see #19. |
| 3 | Counter (`gm.onFrame` formula) | CLEAN | The count is a pure function of time in both engines; the identical cubic formula reproduced givemotion's mid-animation values **digit-for-digit** ($18,513,120 @1.0 s, $49,854,227 @3.0 s). |
| 4 | Captions (plate fade, absolute timing) | CLEAN + 1 adaptation | Add `text-wrap: balance` explicitly or line breaks differ from givemotion's. Crossfades become plain `interpolate` ranges — givemotion's clip-window trap (tweens outside `data-*` windows are dead code) does not exist here. |
| 5 | Progress line + year labels | CLEAN | One interpolate over the film timeline. |
| 6 | Half entrances (GSAP `expo.out` slides) | ADAPTED | Critically-damped `spring()` (damping 200). Same settle feel, no named easings needed. |
| 7 | Counter entrance (`back.out(1.6)`) | ADAPTED | A spring's natural overshoot replaces the back easing; indistinguishable in stills. |
| 8 | Stamp fall + landing | ADAPTED (hybrid) | **Key finding:** a pure spring's landing frame is *emergent* — it cannot promise to land on the frame the SFX map demands (frame 150 / 5.00 s). Port = `interpolate` + `Easing.in(Easing.exp)` for the approach (landing exact by construction) + `spring()` for the settle (squash → overshoot → rest) + keyframed shake. One component, ~40 lines, replaces 6 chained tweens. |
| 9 | Impact ring | ADAPTED | **Trap:** an `interpolate` at progress 0 returns the FROM value — an ungated ring renders at opacity 0.9 from frame 0. Gate visibility before the start frame. (Caught in the first still pass, fixed, re-rendered.) |
| 10 | Scene shake (3 chained tweens) | CLEAN | One `interpolate` with a keyframe array [0, 9, −7, 0]. |
| 11 | Camera push-in | CLEAN | `interpolate` + `Easing.inOut(Easing.sin)` on a wrapper div; overlay stays unscaled, exactly like givemotion's separate `#overlay`. |
| 12 | Motes / orbs / light sweep | CLEAN | Sine functions of frame replace GSAP yoyo/repeat tweens. |
| 13 | Kinetic type (word stagger) | ADAPTED | Per-word spring components. Opacity builds a few frames slower than `expo.out` (words complete ~5 frames later); acceptable, tunable via spring config. |
| 14 | SFX pipeline (pack, planner, mixer, maps) | CLEAN — engine-independent, PROVEN | The pilot's audio is the givemotion-mixed V4 segment (0–6.2 s) muxed onto the Remotion render with ffmpeg. The stamp thud at 5.00 s aligns with the Remotion landing at frame 150; the frame-diff spike sits at f149–151 in both engines. No SFX code changed. |
| 15 | deck.gl block (`window.__deck25d.mount(el, spec)`, label declutter, `labelPlate`, tuned framing) | REBUILD | Stretch test proved the WebGL path renders in Remotion's Chrome (extruded geojson + arcs, one still). The block *contract* must be re-implemented as a React component driven by `useCurrentFrame`, and framing/arc heights/label placement re-tuned — the test still's framing is rough and two arcs leave the frame. Main risk item of a full port. |
| 16 | `givemotion check` + empty-frame checker | REBUILD (partial) | Frame-based checks (stills, freezedetect, diff curves) work on any engine's mp4 — used unchanged in this pilot. DOM-level checks (overlap warnings etc.) have no Remotion equivalent; a port would rebuild them on stills analysis or drop them. |
| 17 | Scene templates (5, HTML) | REBUILD | Straightforward React rewrites; the designs transfer, the code doesn't. |
| 18 | givemotion-only failure classes: draw-tween dash ownership, clip-window gating, two-owner property conflicts, per-clip tween scoping | NO-PORT | Frame-pure rendering makes these impossible by construction — nothing animates except as a function of the current frame, so there are no competing tween owners and no hidden windows. The engine-independent lessons were ported to `production-lessons.md`. |
| 19 | Fonts via `@remotion/google-fonts` | ADAPTED (environment) | This sandbox's headless Chrome cannot reach fonts.gstatic.com (`ERR_SSL_PROTOCOL_ERROR` → delayRender timeout). Fix: download the woff2 files once with curl, self-host in `public/fonts/`, load via FontFace + delayRender (`src/fonts.ts`). Inter is one variable file (wght 100–900). On an open network the standard package works unchanged. |
| 20 | Render pipeline | ADAPTED | Remotion CLI, `--concurrency=2` on this 1.5-core box. ~0.34–0.37 s/frame end-to-end vs givemotion's 0.56 s/frame — see the report for the comparison caveat. |

## Component inventory (the reuse test)

`src/components/` — VsSplit, Counter, Stamp (+ SaidNo), Caption, ProgressBar: five small
components, each a pure function of frame, each reusable in any other scene/film unchanged.
In givemotion the same elements were ~120 lines of interleaved timeline calls scoped to one
page. This is the strongest structural argument for the port.
