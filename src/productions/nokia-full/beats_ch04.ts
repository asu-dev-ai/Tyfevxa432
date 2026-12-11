import type {Beat} from './beats';

// CH4 — every animated story element, impact-keyed (chapter-local seconds).
// Reference timeline: givemotion partB t4. Bars use the CHART family
// (never the counter family, per spec); the belt phones move continuously
// (ambience-class, listed silent — the highlight pulse IS cued).
export const BEATS_CH04: Beat[] = [
  {t: 2.0, element: 'race scene fade-in lands', file: 'synth/whoosh.wav', gain: 0.35},
  {t: 2.1, element: 'MOTOROLA race bar grows (2.1–3.2)', file: 'synth/chart_up2.wav', gain: 0.45, atempo: 1.318, note: 'chart family; lands 3.2'},
  {t: 2.7, element: 'NOKIA race bar grows + passes Motorola (2.7–4.4)', file: 'synth/chart_up2.wav', gain: 0.55, atempo: 0.853, note: 'chart family; lands 4.4'},
  {t: 5.8, element: 'chip "OCTOBER 1998 · WORLD #1" landed', file: 'synth/card_in.wav', gain: 0.5, note: 'action:notification'},
  {t: 6.9, element: 'race scene exit (rise + fade)', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 7.2, element: 'production line scene fade-in lands', file: 'synth/whoosh.wav', gain: 0.35},
  {t: 7.2, element: 'odometer counter 0→100,000,000 phones (7.2–10.2)', file: 'synth/count_up2.wav', gain: 0.55, atempo: 0.533, note: 'lands 10.2'},
  {t: 7.2, element: 'conveyor belt phones streaming (continuous)', file: null, gain: 0, silentReason: 'ambience-class continuous belt motion, no discrete impact'},
  {t: 8.3, element: 'belt phone #4 highlight pulse (scales up on the belt)', file: 'kenney/notification_glass.ogg', gain: 0.4, note: 'action:highlight'},
  {t: 9.95, element: 'chip "DECEMBER 1998" landed', file: 'synth/card_in.wav', gain: 0.5, note: 'action:notification'},
  {t: 10.9, element: 'production line scene fade-out', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 11.25, element: 'Nokia Tune scene fade-in lands', file: 'synth/whoosh.wav', gain: 0.35},
  {t: 11.1, element: 'THE NOKIA TUNE plays — music note draws (11.1–12.2)', file: 'synth/ringtone.wav', gain: 0.5, note: 'action:ringtone'},
  {t: 11.6, element: 'tune waveform draws (11.6–13.8)', file: 'synth/chart_up2.wav', gain: 0.4, atempo: 0.659, note: 'waveform draw uses the chart family; lands 13.8'},
  {t: 16.35, element: 'Nokia Tune scene exit (rise + fade)', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 16.75, element: 'Finland scene fade-in lands', file: 'synth/whoosh.wav', gain: 0.35},
  {t: 19.2, element: 'Finland map fill completes (16.8–19.2)', file: 'synth/chart_up2.wav', gain: 0.4, atempo: 0.604, note: 'map fill is a chart-family rise; lands 19.2'},
  {t: 17.4, element: 'stat panel 1 (GDP) landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 17.2, element: 'counter 0→4% of GDP (17.2–18.8)', file: 'synth/count_up2.wav', gain: 0.5, atempo: 1.0, note: 'lands 18.8'},
  {t: 20.7, element: 'stat panel 2 (EXPORTS) landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 20.5, element: 'counter 0→21% of exports (20.5–22.1)', file: 'synth/count_up2.wav', gain: 0.5, atempo: 1.0, note: 'lands 22.1'},
  {t: 24.0, element: 'stat panel 3 (STOCK MARKET) landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 23.8, element: 'counter 0→70% of stock market (23.8–25.4)', file: 'synth/count_up2.wav', gain: 0.55, atempo: 1.0, note: 'lands 25.4'},
  {t: 28.6, element: 'Finland scene fade-out', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 28.92, element: 'kline word "NOKIA" landed (not-Finnish line)', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.01, element: 'kline word "WAS" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.1, element: 'kline word "NOT" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.19, element: 'kline word "A" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.28, element: 'kline word "FINNISH" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.37, element: 'kline word "COMPANY" landed', file: 'synth/card_in.wav', gain: 0.45},
  {t: 29.46, element: 'kline word "ANYMORE." landed', file: 'synth/card_in.wav', gain: 0.5},
  {t: 31.15, element: 'not-Finnish kline exit', file: 'synth/whoosh.wav', gain: 0.3},
  {t: 31.48, element: '"NOKIA WAS FINLAND." slam land', file: 'synth/impact_slam.wav', gain: 0.85},
  {t: 31.7, element: 'chapter exit push', file: 'synth/whoosh.wav', gain: 0.55},
];
