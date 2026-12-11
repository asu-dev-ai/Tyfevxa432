// ============================================================================
// SOUND PRESETS — the central picker for the documentary system's SFX.
//
// Standing rule, absolute: audio is VOICEOVER + SFX ONLY. There is no music
// preset of any kind in this module and none may be added — a "success"
// sound here is an interface confirmation chime, never a musical sting
// (doctrine/sfx.md, rule 1).
//
// A preset is the parameter set a production's SFX map needs: the pack
// file(s), the default bus gain (from tools/sfx/plan-sfx.mjs RULES — the
// system's canonical defaults), layering, and the synthesis recipe that
// regenerates the file (tools/sfx/synth_sfx.py, synth_v6.py, synth_v3.py).
// Placement stays scene-driven: a sound is placed only where the finished
// picture implies it, at the exact frame of its event, and a scene event
// with an obvious sound does not stay silent. Restraint (the Nokia V5
// lesson): completeness means every MEANINGFUL event has its sound — not
// every element; one whoosh per genuine scene change; silence may breathe.
//
// Files are pack-relative (assets/sfx/): our own synthesis (CC0 by
// construction) or Kenney CC0. Gains are bus gains BEFORE ducking.
// ============================================================================

export type SfxPreset = {
  /** pack-relative file(s); index 0 is the primary, the rest are layers */
  files: string[];
  /** default bus gain before ducking (plan-sfx RULES) */
  gain: number;
  /** gain of the layered file(s), when the preset layers */
  layerGain?: number;
  /** ducked under the VO (default true — see DUCKING) */
  duck: boolean;
  /** the synthesis recipe / recorded source that produces the file */
  recipe: string;
  /** where this preset has shipped */
  usedIn: string[];
  note: string;
};

export const SFX: Record<string, SfxPreset> = {
  // ---- Counters -----------------------------------------------------------
  countUp: {
    files: ['synth/count_up.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py tick_train: 1.4s, 14 ticks, pitch climbs 950->2350 Hz, accelerating intervals (weights 0.55->1.45), final accent tick at the top pitch. Retime with atempo so the train spans the count exactly.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Counter rising. Superseded in the shipped long films by countUpV6 — kept for taxonomy parity.',
  },
  countDown: {
    files: ['synth/count_down.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py tick_train (mirror): 1.4s, 14 ticks, pitch falls 2350->950 Hz, decelerating intervals.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Counter falling. Superseded in the shipped long films by countDownV6.',
  },
  countUpV6: {
    files: ['synth/count_up2.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v6.py count_train(up): 26 ticks placed at equal VALUE steps of easeOutCubic (inverse p = 1-(1-v)^(1/3)) so ticks bunch where the number moves fast and thin out as it settles; tick pitch glides 640+1380*v Hz (no discrete beep steps); a continuous pitch ribbon (320+690*value, gain 0.16) runs underneath; lands with a soft THOCK (sine body 200->105 Hz + lowpassed noise tap) exactly at the end of the count.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'THE counter sound of the shipped films (20 events in the Netflix beat registry, 16 in Nokia\u2019s). Written after the user rejected the V1 train as a plain beep ladder. Pair with COUNTER_COUNT (presets/motion.ts) — the ticks follow the same easeOutCubic curve the number does.',
  },
  countDownV6: {
    files: ['synth/count_down2.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v6.py count_train(down): mirror of countUpV6; thock 170->90 Hz.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Counter falling, V6 contour family.',
  },

  // ---- Charts -------------------------------------------------------------
  chartUp: {
    files: ['synth/chart_up.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py gliss: 0.9s glissando 300->1750 Hz + highpassed-noise air layer.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Chart climbing — align the glissando to the draw. Superseded in the shipped long films by chartUpV6.',
  },
  chartDown: {
    files: ['synth/chart_down.wav'],
    gain: 0.5,
    duck: true,
    recipe: 'synth_sfx.py gliss: 0.9s glissando 1650->210 Hz.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Chart crashing only; a dip is trendDown.',
  },
  chartUpV6: {
    files: ['synth/chart_up2.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v6.py chart_gliss(up): 1.2s continuous harmonic glissando (partials 0.55/0.28/0.14/0.06, lowpass 4200) on a sine-inOut progress — the same easing ChartLine draws with — exponential glide 240->1560 Hz; a breathy air layer (filter bank at 400/800/1600/3200/6400 Hz) tracks the glide at f*2; ends in a muted pluck at the landing frequency. Timbrally unrelated to the counter ticks — charts have their own family.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Pair with CHART_DRAW (presets/motion.ts); stretch with atempo to the draw duration.',
  },
  chartDownV6: {
    files: ['synth/chart_down2.wav'],
    gain: 0.5,
    duck: true,
    recipe: 'synth_v6.py chart_gliss(down): mirror, 1560->220 Hz.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Chart crashing, V6 family.',
  },
  trendUp: {
    files: ['synth/trend_up.wav'],
    gain: 0.5,
    duck: true,
    recipe: 'synth_sfx.py gliss: 0.35s sweep 720->1480 Hz at 0.7 amplitude.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Short rising figure — arrows, sparklines, small figures landing.',
  },
  trendDown: {
    files: ['synth/trend_down.wav'],
    gain: 0.5,
    duck: true,
    recipe: 'synth_sfx.py gliss: 0.35s sweep 1480->720 Hz at 0.7 amplitude.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Short falling figure.',
  },

  // ---- Impacts / verdicts ---------------------------------------------------
  stamp: {
    files: ['synth/stamp_thud.wav', 'kenney/impact_soft_heavy.ogg'],
    gain: 0.9,
    layerGain: 0.35,
    duck: true,
    recipe:
      'synth_sfx.py: pitch_drop 130->44 Hz (0.4s) + lowpassed noise (900 Hz) burst + two faint room taps (55ms at 0.25, 120ms at 0.12) for weight; layered with the Kenney recorded body — synth transient + recorded body is the house layering technique.',
    usedIn: ['Netflix Short', 'Netflix (long film)', 'Nokia (long film)'],
    note: 'Place on the stamp\u2019s IMPACT frame exactly (see STAMP_IMPACT). Transient-led beats ride at the top of the gain band.',
  },
  impactSlam: {
    files: ['synth/impact_slam.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py: pitch_drop 95->32 Hz (0.6s) + lowpassed noise (600 Hz) burst.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Heavy slam where the picture earns more than the stamp thud.',
  },
  impactSoft: {
    files: ['synth/impact_soft.wav'],
    gain: 0.5,
    duck: true,
    recipe: 'synth_sfx.py: pitch_drop 220->90 Hz (0.25s) at 0.8.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Soft landing impact — one of the most-used files in both long films\u2019 registries.',
  },
  error: {
    files: ['synth/error.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py: two softened 156 Hz square pulses (0-0.11s and 0.16-0.34s), tanh-shaped, lowpass 900 Hz.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'The refusal/wrong beat — layer just after the stamp, never a harsh buzzer.',
  },

  // ---- Transitions ----------------------------------------------------------
  whoosh: {
    files: ['synth/whoosh.wav'],
    gain: 0.55,
    duck: true,
    recipe:
      'synth_sfx.py sweep_noise: 0.5s bandpassed noise, centre arching 500->2600 Hz (sin^1.5 arch), sin^1.6 envelope.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)', 'House taxonomy (plan-sfx)'],
    note: 'Neutral transition/movement whoosh — the most-used transition file in both long films. One per genuine scene change.',
  },
  whooshBig: {
    files: ['synth/whoosh_big.wav'],
    gain: 0.55,
    duck: true,
    recipe: 'synth_sfx.py sweep_noise: 0.9s, 300->1800 Hz arch, at 1.1.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'The big-move variant (chapter-scale transitions, camera whips).',
  },
  whooshUp: {
    files: ['synth/whoosh_up.wav'],
    gain: 0.55,
    duck: true,
    recipe: 'synth_sfx.py sweep_noise: 0.5s linear rise 600->3000 Hz.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Rising transition — direction matches the picture.',
  },
  sweepDown: {
    files: ['synth/sweep_down.wav'],
    gain: 0.55,
    duck: true,
    recipe: 'synth_sfx.py sweep_noise: 0.45s linear fall 2400->500 Hz.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Falling transition — exits, collapses, drops.',
  },
  riser: {
    files: ['synth/riser.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py: 1.6s exponential tone glide 180->2600 Hz (fundamental + half-weight octave) + highpassed noise swelling with (t/dur)^2, shaped by (0.15 + 0.85*(t/dur)^1.6). riser_short.wav is the 0.8s variant.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Build into a reveal — START it before the reveal lands.',
  },
  flip: {
    files: ['synth/flip.wav'],
    gain: 0.7,
    duck: true,
    recipe:
      'synth_sfx.py: fast band-swept noise burst 700->3400 Hz (0.2s) + a soft pitch-drop thump (300->120 Hz) landing at 0.13s.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Page / card / calendar flips.',
  },

  // ---- UI / elements --------------------------------------------------------
  pop: {
    files: ['synth/pop.wav'],
    gain: 0.6,
    duck: true,
    recipe: 'synth_sfx.py pitch_drop: 620->140 Hz, 0.1s.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Element pops in / value lands. The single most-used file in the Netflix registry (137 events).',
  },
  cardIn: {
    files: ['synth/card_in.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v6.py card_in: 0.45s — soft air swell (bandpass noise 500-2400 Hz, sin^2 swell over 0.3s) + a gentle pop (pitch sweep 320*exp decay + 90 Hz) at 0.16s, the settle moment.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'The text-card cue — the most-used file in the Nokia registry (125 events) and second in Netflix (91). One cue per card entrance.',
  },
  click: {
    files: ['kenney/click_mouse.ogg'],
    gain: 0.8,
    duck: true,
    recipe: 'Kenney CC0 recorded UI click (click_ui.ogg / click_soft.ogg are the in-pack alternates; synth/click.wav is the synthesized one: bandpass noise 1500-6000 Hz, 0.05s).',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'The click lands on the frame the cursor presses.',
  },
  tick: {
    files: ['synth/tick.wav'],
    gain: 0.5,
    duck: true,
    recipe: 'synth_sfx.py: 1900 Hz sine blip, 0.035s (tick_lo.wav: 1200 Hz).',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Single counter ticks under a counting number, low gain.',
  },
  typing: {
    files: ['synth/typing.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py: a 1.35s burst of synthesized keys — each key is bandpassed noise (random 1100-2900 -> 3800-5300 Hz) + a low body (300-450 Hz), spaced 85-160ms apart. key_single.wav is one key.',
    usedIn: ['Netflix (long film)'],
    note: 'Align the burst to the on-screen type-on duration.',
  },
  paper: {
    files: ['synth/paper_slide.wav'],
    gain: 0.55,
    duck: true,
    recipe:
      'synth_sfx.py: bandpass noise 900-4200 Hz, 0.38s, sin^1.3 envelope. Kenney paper files (paper_card_slide / paper_shuffle / paper_bookflip / paper_bookclose) are the recorded alternates.',
    usedIn: ['Netflix (long film)'],
    note: 'Envelope / document movement.',
  },
  shutter: {
    files: ['synth/shutter.wav'],
    gain: 0.6,
    duck: true,
    recipe:
      'synth_sfx.py: click (bandpass noise 2000-7000 Hz) at 0ms, clack (900-3000 Hz) at 75ms.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Camera shutter / photo beats.',
  },
  notification: {
    files: ['synth/notification.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_sfx.py: two soft sine blips — 1318.5 Hz then 1760 Hz at +0.11s (a UI sound, not a melody). Kenney notification_glass.ogg is the recorded layer used with sparkle.',
    usedIn: ['Nokia (long film)'],
    note: 'Notification / alert beats.',
  },
  sparkle: {
    files: ['synth/sparkle.wav', 'kenney/notification_glass.ogg'],
    gain: 0.45,
    layerGain: 0.3,
    duck: true,
    recipe:
      'synth_sfx.py: additive partials 1567.98 / 2093 / 2637 / 3135.96 / 4186 Hz staggered 0.07s apart with inharmonic shimmer (x2.76 partial at 0.4), layered with the recorded glass.',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Arrival shimmer — arcs landing, crowns, highlights.',
  },
  done: {
    files: ['synth/done_chime.wav'],
    gain: 0.65,
    duck: true,
    recipe:
      'synth_sfx.py: three-note interface chime — 1318.5 / 1567.98 / 2093 Hz staggered 0.075s, sine + 0.35 octave partial. An interface confirmation, NOT a musical sting (standing rule 1). success_blip.wav is the shorter two-blip variant (987.77 -> 1318.5 Hz).',
    usedIn: ['Netflix (long film)', 'Nokia (long film)'],
    note: 'Completion — deal closed, goal achieved.',
  },

  // ---- Action-matched (the depicted action gets the sound OF that action) ---
  phoneRing: {
    files: ['synth/phone_ring.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v3.py phone_ring: classic dual-tone 440+480 Hz ring burst, 1.2s, 20 Hz amplitude shimmer of an old exchange ringer.',
    usedIn: ['Nokia (long film)'],
    note: 'A phone ringing on screen rings with a phone\u2019s ring.',
  },
  ringtone: {
    files: ['synth/ringtone.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v3.py ringtone: the four-note-group ringtone arpeggio (Gran Vals, Tarrega 1902 — public domain), 13 notes in the tune\u2019s real dotted rhythm, bright chiptone (fundamental + 0.45 octave + 0.18 third partial), ~2.2s.',
    usedIn: ['Nokia (long film)'],
    note: 'Action-matched: the depicted handset plays its own famous ringtone. A depicted device sound — never a music bed.',
  },
  tap: {
    files: ['synth/tap.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v3.py tap: fingertip on glass — bandpass noise tick (1800-5200 Hz) + 320 Hz sine knuckle, 0.09s.',
    usedIn: ['Nokia (long film)'],
    note: 'Tap / touch beats, at the exact touch frame.',
  },
  coin: {
    files: ['synth/coin.wav'],
    gain: 0.5,
    duck: true,
    recipe:
      'synth_v3.py coin: two metallic pings (5200 Hz, then 6100 Hz at +55ms) with inharmonic partials (x1, x1.51, x2.32, x3.41), 0.4s.',
    usedIn: ['Nokia (long film)'],
    note: 'The "spare change" beat — coins sound like coins.',
  },
  fireWhoosh: {
    files: ['synth/fire_whoosh.wav'],
    gain: 0.55,
    duck: true,
    recipe:
      'synth_v3.py fire_whoosh: ignition — noise swelling through a rising bandpass (250-700 Hz band crossfading to 900-3200 Hz) with a low rumble body (lowpass 160 Hz), 0.9s.',
    usedIn: ['Nokia (long film)'],
    note: 'The burning-platform beat.',
  },
  roomTone: {
    files: ['synth/room_tone.wav'],
    gain: 0.35,
    duck: true,
    recipe:
      'synth_sfx.py: 4s of very low brown noise (lowpass 380 Hz) at 0.35, ends faded for looping.',
    usedIn: ['House taxonomy (plan-sfx)'],
    note: 'Under quiet interior beats only — a Short rarely earns it.',
  },
};

// ---------------------------------------------------------------------------
// Ducking — the VO is primary; a sound never fights a word. The standing
// rule is stated as −6..−10 dB under the VO; the mixer implements it as a
// sidechain (tools/sfx/mix-sfx.mjs — the values the Netflix Short shipped
// with). VO-free tails are NOT ducked (see QUESTION_TAIL).
// ---------------------------------------------------------------------------
export const DUCKING = {
  ruleDb: '-6..-10 dB under the VO',
  sidechain: {threshold: 0.02, ratio: 8, attackMs: 20, releaseMs: 350},
  implementation:
    'ffmpeg sidechaincompress on the SFX bus, keyed by the VO (mix-sfx.mjs). Per-event "duck": false opts out — only for a beat that must punch over a pause in the VO, and the map must say why.',
};

/** The closing-question tail: 8.0s of VO-free tail after the narration
 * ends (both long-form shells). Its events ride at full, natural level —
 * the Nokia map builder sets duck:false from the tail start (397.5s in
 * that film) onward. */
export const QUESTION_TAIL = {tailSec: 8.0, duck: false};

// ---------------------------------------------------------------------------
// Mix targets (tools/sfx/mix-sfx.mjs). The mix takes the SILENT render +
// the VO file; never re-encode a previously mixed file.
// ---------------------------------------------------------------------------
export const MIX_TARGETS = {
  shorts: {integratedLUFS: -14, truePeakDBTP: -1.0, lra: 11},
  long: {integratedLUFS: -16, truePeakDBTP: -1.0, lra: 13},
  codec: 'AAC 192 kbps, faststart',
};

/** Shipped gain band: transient-led beats (stamp, done) at the top;
 * counter ticks and trend cues at ~0.5, sitting at VO level while ducked.
 * When in doubt, lower — an SFX the viewer notices over the narration is
 * mixed too loud. (doctrine/sfx.md.) */
export const GAIN_BAND = {min: 0.35, max: 0.9, standard: 0.5};
