# Faceless Documentary Production

## GLOBAL RULES — READ FIRST (user decisions 2026-12-10, updated 2026-12-10)
Full list: `~/workspace/remotion_project/GLOBAL_RULES.md`. Before any build, read the
skills AND that file. Key rules: backgrounds React code only (never image tools), every
scene its own topic-matched background; motion graphics ADVANCED, dense, layered —
denser SFX + motion than the YPP Short, no dead frames; captions 2–3 words with
word-by-word white highlight and yellow key words, never overlapping bottom data
lines; one matching SFX per motion event (step-by-step = separate SFX each),
CLEARLY AUDIBLE under VO, never silent; confirmed SFX picks only (slide =
bamboo_swish, card = pro_pop/chirp, click = click/soft, charts = chart_up/down.wav
v1 played ONCE per event, counters = count_up/down.wav, one continuous stretch,
no tiling, no riser); VO script exactly as the user gave it; narrator voice fixed
`avocado_v2:ronan`; VO + SFX only, no music; one render at a time; prep the next
video while the current one renders (low-CPU only); pick motions from the Opus Motion
Library FIRST (vendor/opus-motion-library, 605 motions — `mgl suggest` then
`mgl add <motion-id> --to src/opus`) before writing new motion code; pick SFX from
earshot FIRST; metadata from real YouTube search queries, natural, no stuffing;
uploads scheduled 7 PM / 7 AM PKT (Shorts) or 7 PM PKT (long); a Short is never a
cut of a long film; delivered videos are NEVER re-rendered without approval.
VO language is ENGLISH by default — never change it unless the user explicitly orders a
language change (script approval is NOT language approval; state the VO language when
presenting a script). No cut frames / no dead space: nothing cut off or awkwardly
cropped, no large empty space in any scene — inspect layout QC stills of every scene
before render. All work is in English; summaries/reports to the user are in
Roman Hinglish (Latin script, not English or Devanagari)
(GLOBAL_RULES section 24, user order/correction 2026-12-11).

## Plan the script and sample

- Write the full script first and keep the voiceover text and the visual plan in separate sections so each can be checked on its own.

- Measure the voiceover pace from the first finished chapter and state the expected total time as a measured figure or label it clearly as an estimate.

- Verify every date, figure and named claim from a reliable source before you build the sample and label anything you could not verify as an estimate.

- Build a short sample first and wait for the user to approve the style before you produce the full video.

- Keep the video faceless with counters charts timelines and kinetic text and add no characters when the user asks for the faceless format.

- Where the narration names a concrete subject such as the website or app interface the product the store or the device show that subject as a layered 2.5D depiction inside the motion graphics at the places where it is needed so the viewer can see what is being talked about and what is happening instead of leaving only abstract counters charts or ambient graphics. Build these as original stylized recreations in the film palette and never copy screenshots logos as images or anyone else's assets.
- GENERATED CHARACTER / ITEM IMAGES (binding, user 2026-12-06): for illustrated-style productions, the story's real characters are fixed as generated portraits in ONE consistent house style, and wherever the story needs a specific character or item, generate an image of it in that same style. NEVER paste a generated image into the film flat or static — every image enters through proper motion-graphics card animation (animated card/pin reveal, camera push or pan across it, parallax layers, stamps/marks over it), integrated with the film's own motion graphics, SFX and VO.

- Keep background music off and use voiceover only when the user has set that rule for the series.

## Verify each part before the next

- CHAPTER GATE (binding, user 2026-12-08): for every long film, complete ONE chapter fully (voiceover + visuals + checks), deliver it to the user, and wait for his explicit confirmation before building the next chapter. EXCEPTION: if the user is unreachable (no reply, internet off), do not stall — build all chapters, keep them as separate parts AND one combined film ready for his review; later fixes apply only to the specific chapter he flags.

- Build one part at a time and check it yourself before you start the next part.

- Compare frames from two different times inside the part and confirm the picture actually moves and changes instead of only checking that the design stays the same.

- Check that every counter and chart ends on its final verified value and never leave a zero placeholder or an invented intermediate number on screen.

- Check captions and chapter cards inside the part and fix any overlap or hidden text before you move on.

- Fix the fault you found and re-check the part before you continue.

## Join the parts and check the seams

- Join parts only after each part passes its own check.

- Check the frames on both sides of every seam after the join and confirm each transition is clean.

- Decode the full joined audio and confirm it plays without corruption before you report the video done.

- Check captions and chapter cards across every seam and confirm no caption runs a sentence early and no card is broken.

- Keep the original resolution frame rate duration and voiceover sync when you repair a finished video and change only the faulty sections.

## Sound design — SFX completeness (binding, user 2026-12-06)

- EVERY animated element gets its own SFX event keyed to its own impact frame — including elements that arrive simultaneously with, or immediately after, another element in the same scene. The known failure mode: in a multi-card or multi-graphic scene only the first element got a sound and the rest were silent. Audit the finished mix scene by scene against the scene's visual element list and list any element left silent in the report.
- Text cards and kinetic text get their own SFX (whoosh, pop or type-on cue at the card's impact frame). No silent cards.
- Charts have their OWN up/down SFX family, clearly different in timbre from counter/number sounds — never reuse the counter sound for a chart.
- Counter/number up/down SFX must be designed, not a plain boring beep ladder: shape the pitch contour to the count's acceleration and land on the final value with a soft tick or thock.
- Cover the standard motion vocabulary wherever the scene uses it: slide, whoosh, pop, stamp, flip, typing/click, transition whooshes, error, success. Placement stays scene-driven and impact-keyed (never keyed to tween starts).
- ACTION-MATCHED SFX (binding, user 2026-12-06): wherever a scene depicts a concrete action, the matching realistic sound plays at that exact moment — alert → alert sound, flip → flip sound, swipe → swipe sound, phone touch/tap → tap sound, phone ring → ring sound, notification → notification ping, and likewise for any other depicted action (stamp, shutter, coin drop, crack, door, keyboard). When several motion graphics animate at the same time, EACH carries its own SFX at that same time; simultaneous elements are never left silent behind the first one.
- DUCKING (binding, user 2026-12-06): SFX are mixed with a ducking system keyed to the voiceover — while the VO is speaking, SFX sit clearly under the narration (ducked roughly −6 to −10 dB from full level; felt, never competing with the words); in VO gaps/pauses, SFX return to their full natural level. Implement as sidechain compression (VO as key) or smooth gain automation; the ducking must never be audible as pumping. Report the measured VO-active vs VO-gap SFX levels in the build report.

## Hook and closing question (binding, user 2026-12-06)

- The first 5 seconds carry a full hook: a spoken curiosity or shock opener (in the style of "Did you know…" or a bold claim about the subject) with matching on-screen hook text. Applies to long videos and Shorts.
- HOOK VARIETY (binding, user 2026-12-06): never use the same hook style in every Short or video. Rotate hook types — question hook, bold claim, scene cold-open (a moment mid-story, e.g. a midnight leak), number shock, contradiction, in-medias-res. Before writing a hook, check the channel's recent videos and deliberately pick a different type from the last few.
- End every video with a closing question to the viewer — spoken and on screen — as the comment prompt, before or on the end card. Applies to long videos and Shorts.

## Production order (binding, user 2026-12-06)

1. Script first (with approval). 2. Voiceover generated from the approved script. 3. Visuals are written AFTER the audio exists — designed and timed to the finished audio's real durations and pauses, never to script estimates. 4. Then the build: video, SFX, motion graphics and everything else the video needs.

## Scene density and motion tuning (binding)

- No scene may sit empty or near-static: audit for dead spans (near-zero frame change) and fill them with a visual beat, micro-motion or a subject depiction, or trim the span. Continuous micro-motion and eased, non-linear movement everywhere; data lives inside environments, not floating panels, where the beat allows.

## Deliver and report honestly

- Report only what your frame and file checks actually showed and never claim you listened to the audio or watched the motion when you cannot.

- Ask the user to do the final listening and watching check on sound sync and visual sameness.

- Build thumbnails from frames taken out of the finished video and do not invent separate designs.

- Give your opinion on a reference when the user asks for one and do not copy the reference.

- List every defect you found and fixed with its time in the video so the user can spot check it.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Repair a finished video by inspection instead of rebuilding it when the fault is local and the voiceover sync is already good.

- Offer a smaller sample in a second style when the user is choosing between styles.

- Save a checkpoint file when production must pause and resume from the checkpoint instead of starting over.

## GLOBAL FIXES — user QC 2026-12-06 (binding for every long video AND Short)
1. CHART DOT = LINE TIP: in any chart draw animation, the dot must ride exactly on the line's drawing tip — same progress parameter (dot position = path point at progress × path length). Never lagging, sticking at a milestone, overshooting, or distorting into an ellipse. Verify with stills mid-draw.
2. TEXT SAFE-AREA: no text may touch or cross the frame edge — headers, labels, counters, question lines all sit inside safe margins, auto-shrunk or wrapped to fit. Audit every scene for edge clipping before delivery.
3. FAILURE MARKS = ❌: to mark failure/rejection on a card/chip, use a clean ❌ cross mark — never scratch/crack lines.

## GLOBAL WEAKNESS FIXES — user 2026-12-06 (binding)
4. NO EMPTY/DARK SCENES: no scene may sit unnecessarily empty or dark. Every scene carries visual substance (subject/product imagery, environment, layered elements) with continuous movement, and scene variety must stay high — never a bare background with one small element for seconds.
5. TRANSITIONS NEVER EMPTY THE SCREEN: during transitions the outgoing and incoming content overlap — at no frame may the screen be near-blank between scenes. Product imagery and scene movement must carry through transitions.

## HOUSE STYLE = NOKIA DOCUMENTARY — user 2026-12-06 (global, binding)
Production style for Shorts AND long videos follows the NOKIA DOCUMENTARY approach (the Nokia V3 build): rich scene/environment-based visuals, subject imagery inside animated cards, layered 2.5D compositions, data embedded in scenes. Do NOT ship minimal, typography-driven design (bare dotted backgrounds + giant text + counters alone). When building any production, use the Nokia production brief/doctrine as the style template.
NOTE (2026-12-06): the Nokia house style's literal source is the user-supplied frame-by-frame visual prompt at ~/workspace/nokia_story/VISUAL_PROMPT.md (user brought it from outside on 2026-12-05). Use it as the style template for new productions, adapted to the topic — its art direction, no-empty-cards rule, chart-labelling QA and period-accuracy rules are the standard.

## GLOBAL RULE — REAL SUBJECTS + COMPLETE STORY — user 2026-12-07 (binding, all productions)
Wherever the narration names a website, company, tool, product or person, the screen must show that subject RECOGNIZABLY — the Nokia V4 fix made global: (1) the story's real characters/humans (stylised depictions of the actual people), (2) the brand's logo/wordmark, (3) the actual products/tools of the era, (4) usage scenes showing the thing being used. All as OUR OWN stylized recreations inside animated 2.5D cards — never pasted screenshots, logos or lifted assets (model: Nokia V4's original iPhone vs N95, Microsoft four-square, Samsung lockup + Galaxy phone, Nokia 1011 brick, Windows Phone tiles, Android robot). NEVER generic substitutes (no wallet icons for phones, no placeholder glyphs, no abstract stand-ins for a named subject). The story must be COMPLETE: origins → rise → peak → fall/present, covering benefits AND losses — profit, revenue and loss figures as verified data embedded in scenes. If the narration says it, the viewer must be able to SEE it.

## SFX RESTRAINT REFINEMENT — user 2026-12-07 (binding; refines SFX completeness)
After viewing Nokia V4 the user ruled its ~409 SFX events (~1/second) OVERDONE: "jahan SFX nahi hona chahiye wahan SFX befazool hain." Completeness means every MEANINGFUL visible event has its sound — NOT every element. An SFX must earn its place by matching a real visible cause: concrete actions (tap/flip/stamp/ring/swipe), one whoosh per genuine scene change, ONE cue per major data moment (not per card/tick/element), hook + closing emphasis. REMOVE: decorative micro-element sounds, repeated ticks/ladders, duplicate simultaneous cues for one event, and ALL SFX under quiet/emotional/reflective beats — silence is allowed to breathe. When in doubt, leave it out. Density guide: roughly a third of the Nokia V4 map is the right order of magnitude for a ~7-minute film.

## TOPIC RESEARCH RULE — STUDIO OUTLIERS FIRST — user 2026-12-07 (binding, before planning ANY next video)
PLATFORM MATCH (user 2026-12-08, binding for ALL Remotion content — Shorts and long films): research the platform the video is FOR. YouTube content → YouTube search rankings/Studio data (what people search, what is popular, what is going viral). Facebook content → Facebook's own data (which stories/Reels are viral and in demand on FB). Pick the category and topic from that platform's evidence, never from guesswork, and always build the next story on the winning topic.
Before proposing a plan for the next video, the topic must be built from YouTube Studio's own Research data — never from the assistant's guess:
1. Go to YouTube Studio → Research ("Outliers in my niche" + "Recent uploads in my niche") and fetch the LATEST data (the user demonstrated this with his own Studio screenshots, 2026-12-07).
2. Find the STRONGEST cluster: the category/topic with the most high-multiplier outlier videos (e.g. the Nokia/failure-story cluster — "Who Killed Nokia?" 6.6M views, 42x). The outlier multiplier, not raw views, is the demand signal.
3. Take the top ~5–10 outlier videos in that cluster and learn what each one ACTUALLY covers — pull each video's transcript (link → transcript/captions) and read what topics/beats/facts it includes.
4. MIX the coverage of ALL of them into ONE combined topic — the new video's story must cover the union of what those videos covered, so nothing the audience demonstrably wants is missing. Never model on a single video.
5. Then: give the user the plan → write the VO script (our own original narration written from the mixed research — facts and coverage combined from 5–10 sources, never one source's wording) → generate the audio → give the user the audio's SCRIPT → the user provides the visual prompt (Nokia pattern) → build.
Visuals remain 100% our own regardless of sources, as always.

### Amendment — VISUAL NOTES + STRENGTHENING LATITUDE — user 2026-12-07 (part of the rule above)
While studying each outlier video (step 3), ALSO note its VISUAL treatment and keep those notes on file with the production: what is actually SHOWN alongside each stretch of voiceover, which effects are used, and how transitions are done. The user still provides the production's visual prompt himself — but he grants standing latitude: where his visual plan looks WEAK, the assistant may strengthen it from its own side using these noted techniques (extra scenes/effects/transition ideas), and must say in the build report what it added.

## RECREATIONS MUST BE ALIVE — user 2026-12-07 (binding, all productions)
An illustrated recreation is never a static drawing or a slideshow card. In every scene the depicted elements — characters, vehicles, crowds, buildings, objects — animate INDEPENDENTLY (own motion cycles/paths), inside layered environments, with deliberate camera choreography, and the visual storytelling stays synchronized with the narration beat by beat. A scene that reads as "still image with a slow zoom" is a FAILED scene: rebuild it with real independent motion. (User's biggest condition on the GTA VI production; stated as a general improvement to the documentary style.)

## EXPRESSIVE VO DIRECTION — user 2026-12-07 (binding, VO generation)
Narration must be performed, not read flat: the voice carries the emotion of the beat — excitement/josh where the story rises, anger/hardness at betrayals and villains, softness/warmth at human and emotional moments, weight/slowness at losses — so it sounds like a real person telling the story from the heart, as close to human delivery as the TTS allows. Hard limit from the user's own listening test (VO acting demo, 2026-12-07): quiet/whispered passages must NEVER drop so low that the words become hard to understand — expression yes, unintelligible no; keep every word clear at all times.

### Amendment — THUMBNAIL IDEA FROM THE SAME OUTLIERS — user 2026-12-07 (part of the rule above)
The video's thumbnail IDEA also comes from the same outlier set studied for the topic: note each studied video's thumbnail (text, composition, colours, subject treatment) in the research notes, and design our thumbnail from the winning patterns in that set. Execution stays ours: built from the finished film's actual frames/subjects in our house style — the outliers supply the proven idea, never a copied design.
