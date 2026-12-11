// V3 SFX element registry types. THE COMPLETENESS CONTRACT (user, 2026-12-06):
// every animated story element in every chapter gets an entry in its chapter's
// beats_chNN.ts with its IMPACT time (chapter-local seconds — the frame the
// motion lands, never the tween start) and either its SFX event or an explicit
// silent reason. ACTION-MATCHED (user, 2026-12-06): wherever a scene shows a
// concrete action (alert, flip, swipe, phone tap, ring, notification, stamp,
// shutter, crack…), the cue must be the matching realistic sound for that
// action, at that exact frame. Simultaneous elements each get their OWN event.
// Ambience (motes, orb drift, breathe) is not a story element and is not listed.
//
// The mixer map is generated from these files (build_sfx_map.mjs in this
// folder) — if it is not here, it is not in the mix.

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
