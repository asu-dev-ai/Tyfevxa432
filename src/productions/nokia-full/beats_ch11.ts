import type {Beat} from './beats';

// CH11 — every animated story element, impact-keyed (chapter-local seconds).
// Ambience (shell motes/orbs, the V2 towerBlock backdrop scene) is not a story
// element and is not listed (see beats.ts contract).
export const BEATS_CH11: Beat[] = [
  {t: 0.92, element: 'twist word "AND" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 1.02, element: 'twist word "THEN," landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 1.12, element: 'twist word "THE" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 1.22, element: 'twist word "TWIST." landed', file: 'synth/card_in.wav', gain: 0.6},
  {t: 4.9, element: 'twist line exit (rises/fades)', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 5.85, element: 'ledger card landed', file: 'synth/card_in.wav', gain: 0.55},
  {t: 6.0, element: 'PAID counter $0→$7.2 BILLION (6.0–7.6)', file: 'synth/count_up2.wav', gain: 0.5, atempo: 1.0, note: 'lands 7.6'},
  {t: 6.45, element: 'PAID row slide-in land', file: 'synth/pop.wav', gain: 0.4, note: 'action:slide'},
  {t: 9.3, element: 'WRITTEN OFF counter $0→$7.6 BILLION (9.3–10.9)', file: 'synth/count_up2.wav', gain: 0.55, atempo: 1.0, note: 'lands 10.9'},
  {t: 9.75, element: 'WRITTEN OFF row slide-in land', file: 'synth/pop.wav', gain: 0.4, note: 'action:slide'},
  {t: 12.2, element: '$7.6 BILLION grows/slams to 1.08× in red', file: 'synth/impact_slam.wav', gain: 0.75, note: 'action:slam — the write-off number lands harder than what was paid'},
  {t: 12.27, element: '$7.6 BILLION loss reaction', file: 'synth/error.wav', gain: 0.4},
  {t: 17.0, element: 'jobs block (10 figures + "7,800 JOBS CUT · JULY 2015") faded in', file: 'synth/card_in.wav', gain: 0.4},
  {t: 17.4, element: 'job figures tick DOWN 10→6 lit as figures dim (17.4–19.25)', file: 'synth/count_down2.wav', gain: 0.5, atempo: 0.865, note: 'lands 19.25 — the cut made visible figure by figure'},
  {t: 17.9, element: 'job figure 7 dims out', file: null, gain: 0, silentReason: 'same continuous tick-down event as the count_down2 cue started at 17.4 — no separate impact'},
  {t: 18.25, element: 'job figure 8 dims out', file: null, gain: 0, silentReason: 'same continuous tick-down event as the count_down2 cue started at 17.4 — no separate impact'},
  {t: 18.6, element: 'job figure 9 dims out', file: null, gain: 0, silentReason: 'same continuous tick-down event as the count_down2 cue started at 17.4 — no separate impact'},
  {t: 18.95, element: 'job figure 10 dims out', file: null, gain: 0, silentReason: 'same continuous tick-down event as the count_down2 cue started at 17.4 — no separate impact'},
  {t: 21.3, element: 'ledger card exit (zooms/fades)', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 22.1, element: 'giants composition faded in', file: 'synth/card_in.wav', gain: 0.35},
  {t: 22.35, element: 'NOKIA wordmark panel landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 22.6, element: 'MICROSOFT wordmark panel landed', file: 'synth/impact_soft.wav', gain: 0.5},
  {t: 23.4, element: 'NOKIA + MICROSOFT panels dim to 25%', file: 'synth/sweep_down.wav', gain: 0.35, note: 'action:dim — both giants fade together, one physical event'},
  {t: 25.85, element: 'iOS card pops in (stays lit)', file: 'synth/pop.wav', gain: 0.5},
  {t: 26.45, element: 'ANDROID card pops in (stays lit)', file: 'synth/pop.wav', gain: 0.5},
  {t: 29.1, element: 'kline word "THE" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.19, element: 'kline word "FUTURE" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.28, element: 'kline word "BELONGED" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.37, element: 'kline word "TO" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.46, element: 'kline word "TWO" landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 29.55, element: 'kline word "OTHERS." landed', file: 'synth/card_in.wav', gain: 0.55},
];
