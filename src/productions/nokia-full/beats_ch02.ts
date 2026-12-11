import type {Beat} from './beats';

// CH2 — every animated story element, impact-keyed (chapter-local seconds).
// Reference timeline: givemotion partA t2. The shipped film had NO SFX;
// this registry IS the V3 treatment. River wheel/flows and the viewBox pan
// are continuous ambience-class motion (no discrete impact) — listed silent.
export const BEATS_CH02: Beat[] = [
  {t: 1.8, element: 'river/mill scene fade-in lands', file: 'synth/whoosh.wav', gain: 0.35},
  {t: 1.2, element: 'mill waterwheel turning + river flow dashes (continuous)', file: null, gain: 0, silentReason: 'ambience-class continuous motion, no discrete impact'},
  {t: 1.2, element: 'river viewBox slow pan 1.2–28.7 (continuous)', file: null, gain: 0, silentReason: 'ambience-class continuous camera drift, no discrete impact'},
  {t: 3.2, element: 'chip "1865 · FINLAND" landed', file: 'synth/card_in.wav', gain: 0.5, note: 'action:notification'},
  {t: 6.9, element: 'paper sheet appears at mill door', file: 'synth/paper_slide.wav', gain: 0.4, note: 'action:paper'},
  {t: 8.2, element: 'paper sheet slides out of the mill (6.9–8.2)', file: 'synth/paper_slide.wav', gain: 0.45, note: 'action:paper'},
  {t: 8.45, element: 'chip "1865 · FINLAND" fade-out', file: 'synth/whoosh.wav', gain: 0.25},
  {t: 8.9, element: 'river scene dims to 0.3 behind products', file: 'synth/whoosh.wav', gain: 0.25},
  {t: 9.1, element: 'product pedestal PAPER landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 10.05, element: 'product pedestal RUBBER BOOTS landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 11.0, element: 'product pedestal CABLES landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 11.95, element: 'product pedestal GAS MASKS landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 12.9, element: 'product pedestal TELEVISIONS landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 14.7, element: 'product stage exit (rise + fade)', file: 'synth/whoosh_up.wav', gain: 0.35},
  {t: 15.0, element: 'trust kline word "FINLAND" landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 15.12, element: 'trust kline word "TRUSTED" landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 15.24, element: 'trust kline word "NOKIA" landed', file: 'synth/card_in.wav', gain: 0.55},
  {t: 15.8, element: 'trust subline "THE WAY YOU TRUST WEATHER" landed', file: 'synth/card_in.wav', gain: 0.4},
  {t: 17.35, element: 'trust kline + subline fade-out', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 17.7, element: 'river scene fade-out', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 17.95, element: 'car scene (road + wheel marks) fade-in', file: 'synth/whoosh.wav', gain: 0.35},
  {t: 18.8, element: 'Mobira Senator car phone landed', file: 'synth/impact_soft.wav', gain: 0.55},
  {t: 22.2, element: 'chip "1982 · MOBIRA SENATOR" landed', file: 'synth/card_in.wav', gain: 0.5, note: 'action:notification'},
  {t: 25.6, element: 'crown outline draw begins above the Senator', file: 'synth/riser.wav', gain: 0.35},
  {t: 27.2, element: 'crown outline draw complete', file: 'synth/sparkle.wav', gain: 0.5},
  {t: 27.9, element: 'crown glow pulse dip 1', file: 'synth/pop.wav', gain: 0.25},
  {t: 28.9, element: 'crown glow pulse dip 2', file: 'synth/pop.wav', gain: 0.25},
  {t: 29.55, element: 'chapter exit whip', file: 'synth/whoosh.wav', gain: 0.55},
];
