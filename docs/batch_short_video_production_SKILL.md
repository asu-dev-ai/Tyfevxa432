# Batch Short Video Production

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

## Lock the batch spec before generating

- Ask the user to confirm aspect ratio, resolution, clip length and count, character or style lock, and delivery format before you generate the first clip.

- Write the locked spec in the batch plan and repeat it in each generation request so no clip drifts to a different ratio or style.

- Confirm batch boundaries, such as how many clips per batch and whether to wait for approval between batches, before you start a multi batch run.

- Stop and ask when the user has not chosen between vertical and horizontal, or between a fixed character and a new character per clip.

## Test capability before claiming a block

- When a generation tool failed before or the user asks to retry, run one test generation with the locked spec before you say the capability is unavailable.

- Report a region, plan or account limit as the cause only after a test in the current session fails and the tool output supports that cause.

- Offer a still image or a script as a fallback only after you have tested video generation in the current session, or when the user asks for that fallback.

- If a test succeeds, continue with the batch and tell the user the earlier block no longer applies.

## Generate and verify each clip

- Generate clips with `media.generate_video` and stills with `media.generate_image`, and keep the same locked spec in each call.

- Generate one clip first and check its aspect ratio, resolution and subject match the locked spec before you generate the rest.

- Compare each new clip against the locked character, lighting and palette when the user asked for a consistent series.

- Regenerate only the clips that miss the spec, and keep the clips that already match so a batch does not mix formats.

- Record the tool name, call result and file dimensions for each clip so a failure can be traced to one clip instead of the whole batch.

## Deliver usable files

- Return each clip in a form the user can open in the current chat, and check that the link or file opens before you present it as ready.

- When a download link fails or the user declines an approval prompt, offer the joined file or the Library copy without asking for the same approval again.

- List clip order, duration and dimensions in the delivery message so the user can assemble the series without guessing.

- Say which clips are final, which need regeneration and what remains unresolved before you ask the user to publish or schedule.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Generate a single test clip first when the batch is large, so a spec error costs one clip instead of a full batch.

- Ask the user to lock one reference image or clip for character and style, then reuse it in every generation request.

- Deliver one joined preview file for a multi clip story, so the user can review the sequence before downloading separate clips.
