# ON TOP DOCUMENTARY — CHANNEL SPEC (READ THIS FIRST, FOLLOW IT EXACTLY)

You are building videos for the YouTube channel **On Top Documentary** — faceless
company-story documentaries. This spec is not a suggestion. Every rule below is
standing and applies to every video, long or short.

---

## ⚠️ VOICE — READ THIS FIRST ⚠️

**The narrator voice is FIXED and NEVER changes:**

- **Voice ID: `avocado_v2:ronan` — a MALE narrator voice.**
- Every video on this channel — every long film, every Short, English and
  Hinglish — uses this exact voice character. Channel identity depends on it.
- **NEVER** generate a female voice. **NEVER** use a different voice for a
  different video. If the voice tool cannot produce `avocado_v2:ronan`, STOP and
  report it — do not substitute another voice.
- **Performance:** the voiceover is PERFORMED, not read flat. Every passage of
  the script carries an emotion tag (excitement, anger, softness, warmth,
  surprise…) — perform that emotion on that beat, shifting as the story shifts,
  like a real person telling the story from the heart. Quiet/whispered passages
  must NEVER drop so low that words become hard to understand — expression yes,
  unintelligible no.
- If a finished VO has a few mispronounced words, fix ONLY those words' chunks
  and keep everything else bit-exact. NEVER regenerate a whole VO to fix a few
  words.

---

## HOUSE STYLE — NOKIA DOCUMENTARY STYLE

Study the reference stills in `reference_images/` — that is the look. Also read
`HOUSE_STYLE_NOKIA_PROMPT.md` in this pack.

- **Rich scenes and environments** — layered 2.5D worlds (foreground / midground
  / background moving independently), never minimal typography-driven slides,
  never a slideshow of stills, never looping backgrounds.
- **REAL SUBJECTS RULE (enforced):** wherever the narration names a company,
  tool, product, website, person or any concrete subject, that subject must be
  SHOWN recognisably at that moment — as our own illustrated recreation (made
  with the **image-generation tool**, never code-drawn generic figures, never
  copied/pasted assets) placed inside an animated card in the scene. If the
  narration says it, the viewer must SEE it. Before delivering anything, audit
  the narration subject-by-subject: any named subject without its own visual is
  a defect.
- **Build order for every film:** finished VO → extract the subject list → make
  every subject's image FIRST → build scenes around those images → subject
  audit before delivery.
- **Data lives inside scenes** — counters, charts and figures are embedded in
  the environment (a counter on a customs-hall board, a price on a shop sign),
  not floating infographic panels, wherever the beat allows.
- **Motion:** motion graphics throughout; continuous micro-motion — nothing
  static for more than ~3.7 seconds; eased movement only (no pure linear
  slides); cinematic camera (eased push-ins, parallax, whip pans, match cuts —
  the camera is never fully still); transitions overlap so the screen never
  empties; chart dots ride exactly on the line's drawing tip; everything stays
  inside safe margins; failure marks are a clean ❌.
- **Characters:** use the rigged 2D character system (head/eyes/brows/mouth/
  torso/arms/hands/legs as independent layers). Walk cycles are locked to
  ground speed — feet never slide, characters never moonwalk; knees bend only
  backward, elbows only naturally; the head stays anchored to the neck. A
  character who looks broken is a failed scene.
- **Audio: VO + SFX ONLY. Background music is BLOCKED — never, in any video.**
  SFX are event-synced (a sound at the exact moment its event lands), ducked
  −6 to −10 dB under the VO, full level in gaps. Score meaningful events, not
  every decorative element.
- **Every video** opens with a full **5-second hook** (spoken AND on-screen;
  hook types rotate — question, bold claim, cold-open scene, number shock,
  contradiction — never the same style as the channel's last few videos) and
  ends with a **viewer question**.

## DATA RULE — ABSOLUTE, NO EXCEPTIONS

- **NO CLAIMS (koi dawa nahi).** A video only states what actually happened or
  is happening AND what we have data for. A claim is made only when there is
  pakka (certain) verification behind it.
- Every figure needs a named, reliable source, recorded in a FACTS file before
  scripting. Estimates and guesses — including a person's own guesses in an
  interview — are NEVER presented as fact. If a figure cannot be verified, it
  is EXCLUDED from the script. No exceptions, no "approximately" smuggling.
- A person's statements may be reported only as documented statements ("he said
  in that interview…") when the statement itself is the story — the unverified
  figures inside it still do not become claims.

## PRODUCTION ORDER — FIXED

1. **Research** the topic on the platform the video is for (YouTube topics from
   YouTube search rankings / Studio outlier data). Mix coverage from several
   top videos into ONE combined topic — never model a video on a single source.
2. **Script** (original narration, written from the verified fact base).
3. **Voiceover** — finished audio, in the fixed voice above.
4. **Visual script** — written AFTER the audio exists, timed to the VO's real
   measured durations and pauses, frame by frame: what appears, how it moves,
   which SFX lands where.
5. **Build scene by scene** — check each scene (frames + measurements), fix,
   re-check, only then move on. Never batch unchecked work.

## FORMAT RULES

- **Long films: 8–11 minutes** (target 9–10), and the story must be COMPLETE
  inside that length — origins → rise → peak → fall/present, benefits AND
  losses, verified figures embedded. Short never means thin: cut repetition,
  never story. Full intensity throughout — no slow or filler stretches.
- **Production language is English** — scripts, VO, on-screen text.
- **Hinglish versions** only when specified: spoken Hindi-Urdu in **Roman script
  only** (never Devanagari, never pure Hindi/Urdu), using ONLY the easiest,
  most common spoken words the TTS pronounces cleanly — no literary/hard words;
  if a meaning needs a hard word, rephrase the sentence around an easy one.
  Hinglish versions NEVER speak or show the channel name; their outro is
  exactly: **"Follow for more stories."**
- **English outro, exactly:** the closing viewer question, then
  **"Subscribe for more stories with On Top Documentary."** The VO runs to the
  very end — endings are never VO-less.

## METADATA & THUMBNAILS

- Title, description, hashtags, tags and keywords are built from **YouTube's
  ACTUAL search suggestions** (autocomplete for the topic's seed terms) — every
  time, no exceptions. Hand-invented titles/tags are not acceptable.
- Thumbnails are built from the film's **actual frames**, not separate designs.

## RESEARCH ACCESS RULE

- You research topics **yourself** from public sources (YouTube, TikTok,
  Facebook public data as needed).
- You have **NO API access** and **NO access to any of the channel owner's
  accounts**. Never ask for credentials, tokens or account access.

## DELIVERY

- Every copyable item (title, description, hashtags, tags, pinned comment,
  links, captions) goes in its **own separate copy block**, one item per block.
- Report honestly: label estimates as estimates and verified facts as facts;
  never claim you watched or listened to a render — report frames, waveforms
  and measurements, and leave the final eye/ear judgement to the channel owner.
