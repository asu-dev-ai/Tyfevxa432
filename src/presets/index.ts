// The preset picker — one import surface for the documentary system.
//
//   import {Counter, COUNTER_COUNT, SFX, DUCKING} from '../presets';
//
// Motion presets live in ./motion (components + the named parameter sets);
// sound presets in ./sound (pack files, gains, recipes, ducking, mix
// targets). The catalog with per-preset provenance is ./PRESETS.md; the
// visual picker is the PresetGallery composition (./PresetGallery).
//
// Standing rules travel with the library: VO + SFX only (no music), the
// camera never fully still, data inside the world. Palettes stay
// per-production in src/productions/*/theme.ts.
export * from './motion';
export * from './sound';
export {PresetGallery} from './PresetGallery';
