import type {Beat} from './beats';

// CH10 — every animated story element, impact-keyed (chapter-local seconds).
// Reference: givemotion partD t10 timeline + its onFrame people-slide and
// counter(). NOTE: the reference HTML renders the date as "SEPTEMBER 2013"
// (no day number) — ported as-is; the "September third" lives in the VO/captions.
export const BEATS_CH10: Beat[] = [
  {t: 1.95, element: 'sale scene fades in', file: 'synth/whoosh.wav', gain: 0.25},
  {t: 2.49, element: '"SEPTEMBER 2013" date chars finished landing (1.7–2.49)', file: 'synth/card_in.wav', gain: 0.5},
  {t: 3.2, element: 'NOKIA business panel slid in', file: 'synth/card_in.wav', gain: 0.5},
  {t: 4.0, element: 'DEVICES & SERVICES panel slid in', file: 'synth/card_in.wav', gain: 0.5},
  {t: 6.55, element: 'sale scene shrink-out', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 6.6, element: 'giant price tag swings in on its string (6.6–7.4)', file: 'synth/whoosh.wav', gain: 0.55, note: 'action:swing — the tag swings down into frame'},
  {t: 7.4, element: 'price tag bounce-lands', file: 'synth/impact_soft.wav', gain: 0.6},
  {t: 7.42, element: 'price tag money beat — €5.44 BILLION sale price', file: 'synth/coin.wav', gain: 0.5, note: 'action:money — the price of the deal lands'},
  {t: 7.42, element: 'frame shake on the tag landing', file: null, gain: 0, silentReason: 'same-impact reaction to the price tag landing at 7.4; the landing cues carry the impact'},
  {t: 9.4, element: '"≈ $7.2 BILLION" line landed', file: 'synth/card_in.wav', gain: 0.4},
  {t: 9.4, element: '$7.2 BILLION money beat', file: 'synth/coin.wav', gain: 0.4, note: 'action:money'},
  {t: 11.8, element: '"DEVICES & SERVICES + PATENT LICENSE" sub-line faded in', file: 'synth/card_in.wav', gain: 0.35},
  {t: 15.75, element: 'price scene fade-out', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 15.95, element: 'employees scene fades in (figures + NOKIA/MICROSOFT platforms)', file: 'synth/card_in.wav', gain: 0.35},
  {t: 16.2, element: 'people counter 0 → ~32,000 PEOPLE (16.2–19.4)', file: 'synth/count_up2.wav', gain: 0.55, atempo: 0.5, note: 'lands 19.4'},
  {t: 17.2, element: '32,000 people slide from NOKIA to MICROSOFT (17.2–20.1)', file: 'synth/whoosh.wav', gain: 0.4, note: 'action:slide — the workforce crosses to Microsoft'},
  {t: 20.1, element: 'people slide completes at the Microsoft platform', file: 'synth/impact_soft.wav', gain: 0.3},
  {t: 21.0, element: 'employees scene out / closing scene in', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 21.25, element: '"DEAL CLOSED · APRIL 2014" chip pops in', file: 'synth/pop.wav', gain: 0.5},
  {t: 21.25, element: 'deal-closed chime on the chip', file: 'synth/done_chime.wav', gain: 0.45, note: 'action:deal — the sale is done'},
  {t: 21.8, element: 'NOKIA handover card rose in (with the phone)', file: 'synth/card_in.wav', gain: 0.5},
  {t: 22.1, element: 'MICROSOFT handover card rose in (grey phone + grey crown)', file: 'synth/card_in.wav', gain: 0.5},
  {t: 26.0, element: 'phone icon greys out inside the Microsoft card (25.2–26.0)', file: 'synth/trend_down.wav', gain: 0.3, note: 'action:grey — the phone fades to grey'},
  {t: 27.2, element: 'crown fades grey inside the Microsoft card (26.4–27.2)', file: 'synth/sweep_down.wav', gain: 0.3, note: 'action:fade — the crown goes grey'},
  {t: 31.42, element: 'kline word "FINLAND\'S" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 31.52, element: 'kline word "CHAMPION" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 31.62, element: 'kline word "—" landed', file: 'synth/card_in.wav', gain: 0.4},
  {t: 31.72, element: 'kline word "SOMEONE" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 31.82, element: 'kline word "ELSE\'S" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 31.92, element: 'kline word "DIVISION." landed', file: 'synth/card_in.wav', gain: 0.55},
];
