import type {Beat} from './beats';

// CH5 SFX registry — every animated story element, impact-keyed (PORT_SPEC rule 5).
// The 24 store pins land one by one on the reference stagger (12.3 + i*0.07,
// 0.4s pop) — each pin gets its own pop event; none shares a cue.
const PIN_BEATS: Beat[] = Array.from({length: 24}, (_, i) => ({
  t: Math.round((12.3 + i * 0.07 + 0.4) * 100) / 100,
  element: `store pin ${i + 1} of 24 pop-land`,
  file: 'synth/pop.wav',
  gain: 0.3,
}));

export const BEATS_CH05: Beat[] = [
  {t: 2.2, element: 'subscribers box rise-land', file: 'synth/card_in.wav', gain: 0.5},
  {t: 2.2, element: 'subscribers counter 0→1,000,000 (2.2-7.6)', file: 'synth/count_up2.wav', gain: 0.6, atempo: 0.296, note: 't at count start; lands 7.6'},
  {t: 7.7, element: 'subscriber ring burst on count complete', file: 'synth/sparkle.wav', gain: 0.45},
  {t: 8.8, element: 'profit box rise-land', file: 'synth/card_in.wav', gain: 0.45},
  {t: 8.6, element: 'profit value count −$13M→+$6.5M (8.6-10.8)', file: 'synth/count_up2.wav', gain: 0.5, atempo: 0.727, note: 't at count start; crosses zero mid-count, lands 10.8'},
  {t: 10.8, element: '"FIRST PROFIT" flip lands (red→green)', file: 'synth/done_chime.wav', gain: 0.5},
  {t: 11.6, element: 'subscribers box exit', file: 'synth/whoosh.wav', gain: 0.28},
  {t: 11.6, element: 'profit box exit', file: 'synth/whoosh.wav', gain: 0.25},
  {t: 12.4, element: 'store pins box fade-in', file: 'synth/card_in.wav', gain: 0.4},
  ...PIN_BEATS,
  {t: 14.35, element: '"BLOCKBUSTER · 9,000 STORES" label land', file: 'synth/card_in.wav', gain: 0.4},
  {t: 16.35, element: '"BLOCKBUSTER ONLINE ARRIVES…" tag land', file: 'synth/pop.wav', gain: 0.5},
  {t: 16.42, element: '"…YEARS TOO LATE" reaction', file: 'synth/error.wav', gain: 0.35},
  {t: 16.9, element: 'store pins dim to 0.3', file: null, gain: 0, silentReason: 'opacity-only dim, the held breath before the pins-box exit at 17.2 whose whoosh carries the beat'},
  {t: 17.2, element: 'pins box exit', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 18.15, element: 'billion-DVD box slide-land', file: 'synth/whoosh.wav', gain: 0.4},
  {t: 17.6, element: 'DVD disc continuous spin', file: null, gain: 0, silentReason: 'continuous rotation, no impact frame — ambience class'},
  {t: 17.9, element: 'DVD counter 0→1,000,000,000 (17.9-21.9)', file: 'synth/count_up2.wav', gain: 0.6, atempo: 0.4, note: 't at count start; lands 21.9'},
  {t: 22.0, element: 'DVD counter complete pulse', file: 'synth/pop.wav', gain: 0.45},
  {t: 22.4, element: 'billion-DVD box exit', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 22.75, element: '"IT OWNED THE MOVIE BUSINESS OF AMERICA." line lands', file: 'synth/card_in.wav', gain: 0.45},
  {t: 26.1, element: '"AND THEN, REED HASTINGS DECIDED TO…" line land', file: 'synth/card_in.wav', gain: 0.4},
  {t: 28.3, element: '"DESTROY IT HIMSELF?" slam land + freeze', file: 'synth/impact_slam.wav', gain: 0.85},
  {t: 28.3, element: 'wrap shake on the DESTROY slam', file: null, gain: 0, silentReason: 'reaction to the slam at the same frame — same physical event, slam cue carries it'},
];
