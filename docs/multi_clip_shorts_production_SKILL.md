# Multi clip Shorts Production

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

## Plan the clip set

- Confirm the clip count in plain words before you generate any clip and repeat the count back to the user.

- Save a numbered plan with one line per clip and track which parts are done as you deliver them.

- Write an original story or explainer when the user shares a source video and do not copy it one to one.

- Put a strong hook in the first two seconds and add on screen hook text to the first clip.

- The first 5 seconds carry a full hook point (user rule 2026-12-06): a spoken curiosity or shock opener in the style of "Did you know…" or a bold claim about the subject, with matching on-screen hook text. Applies to every Short, not only series openers.

- HOOK VARIETY (binding, user 2026-12-06): never use the same hook style in every Short or video. Rotate hook types — question hook, bold claim, scene cold-open (a moment mid-story), number shock, contradiction, in-medias-res — and deliberately pick a type different from the channel's last few videos.

- PRODUCTION ORDER (binding, user 2026-12-06): script first, then voiceover, then visuals written to the FINISHED audio's real timings, then the build (video, SFX, motion graphics).

- End the final clip with a comment question and a teaser for the next video when the user wants a series. The closing question is mandatory on every Short and long video (user rule 2026-12-06): spoken and on screen, as the comment prompt.
- SPOKEN OUTRO (binding, user 2026-12-06): a Short's VO must never fall short at the end — no silent question/end tails. The VO runs to the end of the Short and speaks the channel outro line "Subscribe for more stories with On Top Documentary" (in the Short's own voice) together with the closing question, so the ending is fully voiced.

- For motion-graphics Shorts, SFX completeness applies exactly as in the faceless documentary skill: every animated element gets its own impact-keyed SFX including simultaneous and later elements, text cards are never silent, chart up/down sounds are a different family from counter up/down sounds, and counter sounds are designed pitch contours, not plain beep ladders. ACTION-MATCHED SFX also applies: any depicted action (alert, flip, swipe, phone touch/tap, ring, notification, stamp, etc.) gets its matching realistic sound at that exact moment, and simultaneous graphics each sound at the same time. DUCKING also applies: SFX sit roughly −6 to −10 dB below the VO while it speaks and return to full natural level in VO gaps, via sidechain or smooth gain automation, with no audible pumping — but SFX must stay CLEARLY AUDIBLE at all times, never silent and never buried under the VO (a stem measuring near-silence, e.g. −64 dB mean, is a failure, not "ducked").

- Keep the supplied characters only and leave out logos watermarks and extra characters.

## Lock the voice and audio rules

- When you write the prompt for `media.generate_video`, request Urdu narration from the start when the user works in Urdu and do not start in Hindi and redo it later.

- Keep this Urdu rule inside the video prompt and do not use the spoken audio TTS path for Urdu lines.

- The spoken audio skill refuses Urdu for TTS synthesis so do not promise or attempt a separate Urdu voiceover file through that path.

- Spell every number in full words in the video prompt and never use digits in a voiceover line.

- Use simple short phrases that the voice can pronounce and avoid difficult or very long phrases.

- Write about 28 to 32 words for each 10 second clip so fast narration can run from about 0.5 seconds to about 9.5 seconds.

- Keep each voiceover inside its own clip so it starts near the start and ends before the clip ends.

- Block background music in every clip and allow only SFX and voiceover unless the user orders a voiceover only test.

- Match each character voice to that character and treat a complaint about a mismatch as a correction never as an instruction.

## Make a test clip first

- Generate one test clip first and wait for the user to approve it before you batch the rest.

- Add motion graphics throughout the clip set and keep action and animation in the plan.

- Keep music and SFX and voiceover continuity in mind between clips and say when seamless audio is not guaranteed.

- State plainly that you can check duration and audio presence from the file but cannot listen to verify dialogue or voice match.

- Ask the user to listen and name the main defect when a clip is rejected.

## Deliver and check the result

- Check each delivered clip for duration audio presence and clip order before you report it done.

- Report only what the file check shows and do not claim the audio is correct when you cannot hear it.

- Fix the named fault first on a redo and do not remake every clip blindly.

- When the user asks to publish defer to the social publishing skill and get approval for the exact text and media before anything is published or scheduled.

## Handle generation failures

- Stop retrying the same generation call after a lasting restriction error and explain that the tool did not name a region.

- Do not treat timezone or SIM details as proof of account region and do not promise a retry will change the result.

- Offer a different format such as an image or a new clip request when video generation stays blocked.

- Note that one blocked clip type does not prove every video request will fail and test a new request only when the user asks.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Defer any separate voiceover audio request to the spoken audio skill which refuses Urdu for TTS synthesis and do not offer a separate Urdu audio file as a workaround.

- Make the first clip a sample in the final style when the user is choosing between styles.

- Ask one clarifying question on clip count and voice match before generation when the request is ambiguous.

## GLOBAL FIXES — user QC 2026-12-06 (binding for every Short AND long video)
1. CHART DOT = LINE TIP: in any chart draw animation, the dot must ride exactly on the line's drawing tip — same progress parameter (dot position = path point at progress × path length). Never lagging, sticking at a milestone, overshooting, or distorting into an ellipse. Verify with stills mid-draw.
2. TEXT SAFE-AREA: no text may touch or cross the frame edge — headers, labels, counters, question lines all sit inside safe margins, auto-shrunk or wrapped to fit. Audit every scene for edge clipping before delivery.
3. FAILURE MARKS = ❌: to mark failure/rejection on a card/chip, use a clean ❌ cross mark — never scratch/crack lines.

## PLATFORM-MATCHED TOPIC RESEARCH — user 2026-12-08 (global, binding)
Every next Short's topic is picked from the data of the platform it is made for: YouTube Shorts → YouTube search rankings/Studio data (searches, popular and viral topics); Facebook Reels → Facebook's own viral/demand data. Find the strongest category from that evidence, pick the topic from it, and build the story on that. Never pick topics by guesswork.

## TOPIC COMPLETENESS RULE — user 2026-12-06 (global, binding)
When a Short's subject is a tool, website, product or company, the Short must tell the COMPLETE story: from its very beginning (origin/founding) through the journey to the present day — never just one isolated moment. If the subject is something the audience can use, also cover: benefits AND losses/drawbacks for the user, key specs, and how it is used. Completeness beats brevity: the Short may run longer than the usual ~40s when the full history needs it — length is not a problem.

## GLOBAL WEAKNESS FIXES — user 2026-12-06 (binding)
4. NO EMPTY/DARK SCENES: no scene may sit unnecessarily empty or dark. Every scene carries visual substance (subject/product imagery, environment, layered elements) with continuous movement, and scene variety must stay high — never a bare background with one small element for seconds.
5. TRANSITIONS NEVER EMPTY THE SCREEN: during transitions the outgoing and incoming content overlap — at no frame may the screen be near-blank between scenes. Product imagery and scene movement must carry through transitions.

## HOUSE STYLE = NOKIA DOCUMENTARY — user 2026-12-06 (global, binding)
Production style for Shorts AND long videos follows the NOKIA DOCUMENTARY approach (the Nokia V3 build): rich scene/environment-based visuals, subject imagery inside animated cards, layered 2.5D compositions, data embedded in scenes. Do NOT ship minimal, typography-driven design (bare dotted backgrounds + giant text + counters alone). When building any production, use the Nokia production brief/doctrine as the style template.
NOTE (2026-12-06): the Nokia house style's literal source is the user-supplied frame-by-frame visual prompt at ~/workspace/nokia_story/VISUAL_PROMPT.md (user brought it from outside on 2026-12-05). Use it as the style template for new productions, adapted to the topic — its art direction, no-empty-cards rule, chart-labelling QA and period-accuracy rules are the standard.

## GLOBAL RULE — REAL SUBJECTS + COMPLETE STORY — user 2026-12-07 (binding, all productions)
Wherever the narration names a website, company, tool, product or person, the screen must show that subject RECOGNIZABLY — the Nokia V4 fix made global: (1) the story's real characters/humans (stylised depictions of the actual people), (2) the brand's logo/wordmark, (3) the actual products/tools of the era, (4) usage scenes showing the thing being used. All as OUR OWN stylized recreations inside animated 2.5D cards — never pasted screenshots, logos or lifted assets (model: Nokia V4's original iPhone vs N95, Microsoft four-square, Samsung lockup + Galaxy phone, Nokia 1011 brick, Windows Phone tiles, Android robot). NEVER generic substitutes (no wallet icons for phones, no placeholder glyphs, no abstract stand-ins for a named subject). The story must be COMPLETE: origins → rise → peak → fall/present, covering benefits AND losses — profit, revenue and loss figures as verified data embedded in scenes. If the narration says it, the viewer must be able to SEE it.

## SFX RESTRAINT REFINEMENT — user 2026-12-07 (binding; refines SFX completeness)
After viewing Nokia V4 the user ruled its SFX density OVERDONE: "jahan SFX nahi hona chahiye wahan SFX befazool hain." Completeness means every MEANINGFUL visible event has its sound — NOT every element. An SFX must earn its place by matching a real visible cause: concrete actions (tap/flip/stamp/ring/swipe), one whoosh per genuine scene change, ONE cue per major data moment (not per card/tick/element), hook + closing emphasis. REMOVE: decorative micro-element sounds, repeated ticks/ladders, duplicate simultaneous cues for one event, and ALL SFX under quiet/emotional/reflective beats — silence is allowed to breathe. When in doubt, leave it out.
