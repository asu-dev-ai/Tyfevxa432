# Vendoring notes — tools/

The SFX and visual-flow tools were vendored from the givemotion repo
(`tools/sfx/`, `tools/visual-flow/`) on 2026-12-06, when Remotion became the production
engine. They are engine-independent (they operate on scripts, SFX maps and rendered MP4s),
so they were carried over with path/config wiring only:

- `tools/sfx/mix-sfx.mjs` — one line: the fallback SFX root now resolves to
  `../../assets/sfx` (was `../../blocks/assets/sfx`). Verified by smoke test: re-mixing the
  Netflix Short V4 map + silent video + VO with the vendored mixer and pack reproduced
  V4's measured loudness exactly (−14.63 LUFS / −0.86 dBTP).
- `tools/sfx/plan-sfx.mjs` — one line + one comment: default SFX root `assets/sfx`.
- `tools/sfx/synth_sfx.py` — byte-identical (verified with diff).
- `assets/sfx/` (the 51-file pack + LICENSES.md + per-pack license files) — byte-identical
  (verified with `diff -r`).
- `tools/visual-flow/scan-script.mjs` — default map path now `doctrine/visual-flow-map.json`.
- `tools/visual-flow/check-empty-frames.mjs` — byte-identical (operates on any MP4).
- `tools/visual-flow/build-asset-index.mjs` — genuinely adapted: it now scans THIS system
  (src/components, src/productions, assets, public, doctrine, productions) plus the film
  projects, and writes `doctrine/asset-index.json`.
