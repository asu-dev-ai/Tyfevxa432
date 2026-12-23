// V6 SFX element registry. THE COMPLETENESS CONTRACT (user, 2026-12-06):
// every animated story element in every chapter gets an entry here with its
// IMPACT time (chapter-local seconds — the frame the motion lands, never the
// tween start) and either its SFX event or an explicit silent reason.
// Ambience (motes, orb drift, breathe) is not a story element and is not listed.
//
// The mixer map is generated from this file (tools/build_v6_sfx_map.py in the
// production folder) — if it is not here, it is not in the mix.

export type Beat = {
  /** chapter-local impact time, seconds */
  t: number;
  /** the visual element this sound belongs to */
  element: string;
  /** pack-relative file, e.g. 'synth/count_up2.wav'; null = deliberately silent */
  file: string | null;
  gain: number;
  /** stretch the file so it spans the animation (counters/charts) */
  atempo?: number;
  /** required when file is null */
  silentReason?: string;
  note?: string;
};

export type ChapterBeats = Record<string, Beat[]>;

export const BEATS: ChapterBeats = {
  // ---- CH1 — every element of the ported scene, impact-keyed ----
  ch01: [
    {t: 0.05, element: 'chapter card plate wipe-in', file: 'synth/card_in.wav', gain: 0.5},
    {t: 0.92, element: 'chapter card title words landed', file: 'synth/pop.wav', gain: 0.35},
    {t: 1.58, element: 'chapter card wipe-out', file: 'synth/whoosh.wav', gain: 0.45},
    {t: 1.78, element: 'HOOK kicker "DID YOU KNOW?"', file: 'synth/card_in.wav', gain: 0.45},
    {t: 2.62, element: 'HOOK line landed', file: 'synth/pop.wav', gain: 0.4},
    {t: 2.12, element: 'skyline + boardroom set fade-in', file: 'synth/whoosh.wav', gain: 0.22, note: 'soft set bed; boardroom grouped under this cue'},
    {t: 2.58, element: 'Blockbuster card slide-in', file: 'synth/whoosh.wav', gain: 0.4},
    {t: 2.85, element: 'Blockbuster card squash-land', file: 'synth/impact_soft.wav', gain: 0.5},
    {t: 3.98, element: 'Netflix card slide-in', file: 'synth/whoosh.wav', gain: 0.4},
    {t: 4.25, element: 'Netflix card squash-land', file: 'synth/impact_soft.wav', gain: 0.5},
    {t: 5.3, element: 'THE OFFER block rise-land', file: 'synth/pop.wav', gain: 0.45},
    {t: 5.0, element: '$50M counter 5.0-7.4', file: 'synth/count_up2.wav', gain: 0.55, atempo: 0.667},
    {t: 5.23, element: 'deal-flow chip NETFLIX pop', file: 'synth/pop.wav', gain: 0.4},
    {t: 5.05, element: 'deal-flow line 1 draw', file: 'kenney/paper_card_slide.ogg', gain: 0.35},
    {t: 6.43, element: 'deal-flow chip $50M OFFER pop', file: 'synth/pop.wav', gain: 0.4},
    {t: 6.55, element: 'deal-flow line 2 draw', file: 'kenney/paper_card_slide.ogg', gain: 0.35},
    {t: 7.45, element: 'offer pulse on counter complete', file: 'synth/pop.wav', gain: 0.45},
    {t: 7.73, element: 'deal-flow chip BLOCKBUSTER pop', file: 'synth/pop.wav', gain: 0.45},
    {t: 14.84, element: 'deal-flow ✕ slam', file: 'synth/impact_soft.wav', gain: 0.5},
    {t: 14.86, element: 'REJECTED stamp land', file: 'synth/stamp_thud.wav', gain: 0.9},
    {t: 14.86, element: 'REJECTED stamp body layer', file: 'kenney/impact_soft_heavy.ogg', gain: 0.5},
    {t: 14.93, element: 'refusal reaction', file: 'synth/error.wav', gain: 0.5},
    {t: 14.9, element: 'Netflix card reaction shake', file: null, gain: 0, silentReason: 'reaction to the stamp impact 0.04s earlier — same physical event, stamp cue carries it'},
    {t: 17.32, element: 'boardroom + deal-flow exit', file: 'synth/whoosh.wav', gain: 0.3},
    {t: 17.62, element: 'Blockbuster card crack 1 draws', file: 'kenney/impact_wood.ogg', gain: 0.4},
    {t: 17.77, element: 'Blockbuster card crack 2 draws', file: 'kenney/impact_wood.ogg', gain: 0.35},
    {t: 17.6, element: '10 YEARS LATER zoom-in whoosh', file: 'synth/whoosh_up.wav', gain: 0.4},
    {t: 17.89, element: '10 YEARS LATER land', file: 'synth/impact_soft.wav', gain: 0.55},
    {t: 18.2, element: 'Blockbuster card falls away', file: 'synth/sweep_down.wav', gain: 0.5},
    {t: 18.4, element: 'Netflix card move to centre', file: 'synth/whoosh.wav', gain: 0.35},
    {t: 19.65, element: 'BANKRUPT · 2010 slam land', file: 'synth/impact_slam.wav', gain: 0.8},
    {t: 20.5, element: 'Netflix card breathe/glow hold', file: null, gain: 0, silentReason: 'continuous breathe motion, no impact frame — ambience class'},
    {t: 26.45, element: 'end line 1 "FROM A $40 LATE FEE…"', file: 'synth/card_in.wav', gain: 0.45},
    {t: 29.35, element: 'end line 2 "…TO AN $80 BILLION EMPIRE"', file: 'synth/card_in.wav', gain: 0.45},
    {t: 31.7, element: 'chapter exit push', file: 'synth/whoosh.wav', gain: 0.55},
  ],
};
