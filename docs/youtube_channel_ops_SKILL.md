# YouTube Channel Ops — topic research, hook check, packaging, retention, comments

## GLOBAL RULES — READ FIRST (user decisions 2026-12-10, updated 2026-12-10)
Full list: `~/workspace/remotion_project/GLOBAL_RULES.md`. Before any channel-ops
work, read that file AND the production skills. Key rules that bind this pipeline:
VO script exactly as the user gave it — hook scoring EVALUATES a hook, it NEVER
rewrites a user-supplied script (GLOBAL RULES 10); narrator voice fixed
`avocado_v2:ronan`; VO + SFX only, no music; metadata from REAL YouTube search
queries, natural, no stuffing (rule 19); a Short is NEVER a cut of a long film
(rule 20); uploads scheduled 7 PM / 7 AM PKT (Shorts) or 7 PM PKT (long), never
publish immediately off-slot (rule 21); delivered videos are NEVER re-rendered
without approval (rule 14); prep the next video while the current one renders,
low-CPU work only, never disturb the running render (rules 8–9).

## What this skill is
Channel operations AROUND the production system — research, hook evaluation,
packaging, retention reading, comments, audit. It does NOT build videos: that is
`faceless_documentary_production` (long films) and `multi_clip_shorts_production`
+ `batch_short_video_production` (Shorts). This skill runs BEFORE prep (topic
research), DURING prep (hook check, packaging), and AFTER publish (retention,
comments, audit). Every step ends in a draft the user approves. NOTHING here
publishes, uploads or posts — the user does that. Every output ends with the
question: ship it, or change it?

## Upstream scripts — audited and adopted (user approval 2026-12-11)
The upstream pack (`Jakeschincariol/youtube-agent-skill`, MIT) is vendored at
`~/workspace/remotion_project/vendor/youtube-agent-skill/`. Its Python scripts
were held back on 2026-12-10 pending user approval; the user approved
"check karke chala do" on 2026-12-11. Full code audit that day: all six
scripts are pure Python stdlib, read a local input file, print to stdout —
no network, no subprocess, no env/credential access, no file writes/deletes
(grep-verified across the vendor tree). Test-run on real channel material the
same day (scratch: `~/workspace/youtube_agent_skill_short/script_tests/`).
Adopted, run in place from the vendor path (do not copy them elsewhere):
- `yt-viral/swipe.py` — Step 1 outlier ranking. Matches hand ranking.
- `yt-script/hookscore.py` — Step 2 SECOND OPINION only. It keyword-counts;
  irony/contradiction hooks score WEAK (our 4 real hooks: 35–48 vs hand
  69–78). The hand semantic score stays primary; use the script as a floor
  check for filler/vague/no-number and brevity.
- `yt-package/title.py` — Step 3 lint. Caught a real 61-char title and a
  thumbnail/title word duplication. Mobile-cut flag fires on anything >40
  chars (noisy); its no-number flag ignores names — judge, don't obey.
- `yt-chapters/chapters.py` — Step 5 draft boundaries. On the Oracle film
  its 7 boundaries matched the script's real sections to the second.
  Draft titles are topic words — always retitle. (Imports only the SRT
  parser from `yt-edit/deadair.py`.)
- `yt-retention/retention.py` — Step 6, long videos only, when a Studio
  audience-retention CSV export exists (mechanics verified on a synthetic
  curve; we do not pull this export yet). Its 30-second hook-leak window
  misleads on Shorts.
Still excluded: `yt-edit/deadair.py` as a workflow (recorded-footage tool),
yt-shorts cutter, yt-plan — see "What is NOT in this pipeline" below.

## Channel voice profile
Read `voice.md` in this folder before any step. On Top Documentary: faceless
documentary channel, narrator `avocado_v2:ronan` (male, fixed), English VO,
Roman Hinglish/English in replies and chat. Topics are company stories told as
rise → hidden problem → reveal → fall/verdict. Claims are verified before
building (GLOBAL RULES 11); nothing unverifiable is stated as fact; controversy
stays allegation-labelled. No background music, VO + SFX only.

## Step 1 — Topic research (BEFORE script prep, during a render)
Method: rank by multiple over each channel's OWN median, not by raw views.
A 400k-view video on a 2M-sub channel is a normal Tuesday; the same views on a
channel whose median is 30k is the thing worth studying.
1. Collect public listings only — `yt-dlp --flat-playlist -J` on a channel URL,
   the public channel page, or a manual list. NEVER a logged-in session, never
   the user's credentials. At least 4 videos per channel, or the median means
   nothing — skip thin channels and say so.
2. Record per video: channel, title, views, URL, duration. Median views per
   channel, then multiple = views / median.
3. Outliers are videos at 2.0x their own channel's median or better (1.5x if
   the niche is thin). Hand back the top 5 with their multiples, the hook
   formula each title uses (see Step 2's formula list), and the ONE structural
   thing they share. Then the harder line: which of those the user could
   actually make this week, in this channel's voice, with what exists.
4. Caveats, always stated: the multiple ranks the TITLE/idea, not proof of why
   it worked; view counts are a snapshot at collection time. Also research
   TikTok, Facebook, Instagram, feed data and web search for the topic (the
   other-account workflow) — this method covers YouTube only.
When: during the current render (low-CPU prep, GLOBAL RULES 9), before the
next video's script is written.
Tool: `python3 ~/workspace/remotion_project/vendor/youtube-agent-skill/skills/yt-viral/swipe.py collected.json --min 2.0` where collected.json is a list of {"channel","title","views","url","duration"}. Its formula classification on titles is weak (often Unclassified) — use the multiples, judge the formula by hand.

## Step 2 — Hook check (EVALUATION ONLY, never a rewrite)
After a hook exists (user-supplied or agent-drafted), score it on five
properties, 0–100 each. Verdict = 60% mean + 40% weakest property — the
weakest link is deliberate: a hook with four strong properties and one dead
one leaks at the dead one. Bands: ≥72 STRONG, 55–71 WORKABLE, <55 WEAK.
- SPECIFICITY — concrete numbers, names, dates; vague adjectives
  (amazing, incredible, insane, huge, secret, ultimate) drag it down.
- ADDRESS — speaks to "you", ideally inside the first six words.
- STAKES — names what it costs the viewer to keep doing it the current way.
- CURIOSITY — opens a question it does not answer itself; a hook that
  resolves itself ("because…", "which means…") has no gap left.
- BREVITY — 9–24 spoken words (about 10 seconds at ~150 wpm).
A low score is a reason to look again; a high score is NOT a promise — the
panel is a heuristic, calibrated on 74 real short-form hooks: it separates
deliberately bad hooks from real ones well, and one creator's hits from their
own misses barely at all.
Hook formulas (reference for NEW hooks the agent drafts — 21 shapes: The
Statistic, Someone Else's Result, The Mistake, Contrarian Flip, The Reveal,
The Superlative, The Clock, I Tried It, The Question, Before and After, The
Teardown, The Stack, The Warning, The List, The Receipt, The Insider, The
Impossible Claim, The Comparison, The Origin, The Deadline, The Direct
Address). Full descriptions live in the vendored `hooks.json` — read, do not copy.
Tool (second opinion only): `python3 ~/workspace/remotion_project/vendor/youtube-agent-skill/skills/yt-script/hookscore.py --hook "..."` or a hooks.txt file, one per line. Report BOTH scores when they disagree and say why (keyword counting misses irony/contradiction).
HARD RULE: if the hook is part of a USER-SUPPLIED VO script, score it, report
the score and the weakest property, and STOP. Do NOT rewrite his script, do NOT
"fix" the hook, do NOT re-record. The user decides; a weak score is
information, not an instruction to edit.

## Step 3 — Title + thumbnail pairing (inside the metadata step)
The title and the thumbnail are ONE unit. This step LINTS the pairing — it
does NOT replace GLOBAL RULES 19 (metadata comes from real YouTube search
queries; the query picks the words, this step checks the pairing).
- Title ≤60 characters (desktop search cut) and the subject must survive the
  ~40-character mobile home-feed cut.
- Thumbnail ≤3 words, and it must NOT repeat words from the title — different
  words, same promise.
- A number, a name or a date beats every adjective.
- Two all-caps words is the ceiling before a title reads as spam.
- First three words must not all be filler — move the subject forward.
Tool: `python3 ~/workspace/remotion_project/vendor/youtube-agent-skill/skills/yt-package/title.py --title "..." --thumb "..."` (or titles.txt, one per line, ranked).
For the winner, write the thumbnail brief:
For the winner, write the thumbnail brief: expression, framing, the three
words, and what the background must do to hold contrast at feed size. (This
channel's thumbnails are generated images — the brief goes to the image step,
not to a screenshot.)

## Step 4 — Description + query test (inside the metadata step)
- First two description lines are the search snippet — they must contain the
  words of the queries the video should win. Write the three queries first,
  then check the title and first two lines contain those words. If they do
  not, the problem is the title, not the description.
- Then chapters (long films — see Step 5), then the long version: what is
  covered, who it is for, what it assumes.
- Tags are a weak signal: disambiguation only (spellings, tool names,
  abbreviations people actually type), 15 is plenty, never stuff — consistent
  with GLOBAL RULES 19. Hashtags 3–5, relevant, at the end of the description.

## Step 5 — Chapters (long films only, at publish prep)
Validate the chapter block before it is pasted into the description — a block
that breaks YouTube's rules silently does not become chapters at all:
- First entry must be 00:00. At least three entries. Each at least 10 seconds.
- Boundaries come from the script's own chapter structure (this channel's
  films already have chapters in the script — Hook + Chapters 1–5).
- Tool: build an SRT from the build's VO_TIMING.md sentence onsets, then `python3 ~/workspace/remotion_project/vendor/youtube-agent-skill/skills/yt-chapters/chapters.py transcript.srt --target 7`. Boundaries are a draft; the script's own chapter structure wins on disagreement.
- Retitle every line as the promise of that section, 3–5 words, in the
- Retitle every line as the promise of that section, 3–5 words, in the
  channel's voice. If a section cannot be named in five words, it is two
  sections or filler.

## Step 6 — Retention reading (AFTER publish, when the export exists)
Needs: Studio → video → Analytics → Engagement → audience-retention chart →
download ("Audience retention"), plus the VO script as the transcript. Three
different problems, three different fixes:
- HOOK LEAK — what is lost in the first 30 seconds. Under 25% is healthy.
  A leak here is always the first fifteen seconds of script, never the edit.
- CLIFFS — single steep drops. A cliff is a moment: a topic change with no
  signposting, a long setup. With the script, name what was being said there.
- SLIDE — the steady bleed across the middle. A flat slide is pacing; the fix
  is cutting, not rewriting.
Tool: `python3 ~/workspace/remotion_project/vendor/youtube-agent-skill/skills/yt-retention/retention.py retention.csv --transcript transcript.srt` (long videos only).
Hand back the SINGLE biggest leak and one change for it — not a list of five.
Hand back the SINGLE biggest leak and one change for it — not a list of five.
If the hook leak is healthy and the slide is flat, the video is fine and the
problem is packaging → back to Step 3.

## Step 7 — Comments (drafts only, user posts)
Triage pasted comments into four piles and say how many are in each before
writing anything: Questions (answer them — repeats are next video's topics),
Corrections (if they are right, say so plainly and thank them; never argue a
fact you cannot check), Praise (reply to a few, briefly, with something
specific from their comment — a wall of identical "thank you!" reads as
automated because it is), Bait (do not reply, say so, move on — never write a
comeback). Replies: under 30 words, answer the actual question in the first
sentence, one question back only when it is real, no emoji unless the
channel's own replies use them, never promise a video not agreed to make.
Say which ONE comment to pin and why — the question the most people also
have, not the nicest one.

## Step 8 — Channel audit (periodic, monthly — NOT per video)
In this order: (1) the last ten titles as a set — do they promise different
things? (2) thumbnails at feed size — what survives? If three are unreadable,
that is the fix. (3) the first fifteen seconds of the three most recent,
scored with Step 2. (4) upload rhythm — consistency, not frequency
(GLOBAL RULES 21 schedule). (5) retention shape, if exported (Step 6).
Hand back: the SINGLE biggest fix with what to do this week; three things
already working (specific, not "your energy is good"); what NOT to do yet,
and why. Never open with praise you do not mean, never end with twenty things.

## What is NOT in this pipeline (excluded, and why)
- yt-shorts cutter — EXCLUDED. It finds Shorts inside a long video. GLOBAL
  RULES 20: a Short cut from a long film is copy-paste; a Short needs its OWN
  story and visuals. Never propose a film-cut Short as the plan.
- yt-edit / deadair — EXCLUDED. Built for recorded footage: dead air, filler
  ("um", "basically"), retakes. This channel's VO is scripted TTS (ronan)
  rendered from an exact script — no filler, no retakes, no dead air by
  construction, and exact word timings already exist in the build
  (`words.ts` / `VO_TIMING.md`). It adds nothing here.
- yt-plan weekly shape — EXCLUDED. Its week is one anchor + one cheap one +
  three Shorts cut from the anchor. The three Shorts conflict with rule 20,
  and the schedule is already fixed by rule 21 (Shorts 7 PM / 7 AM PKT daily,
  long videos 7 PM PKT). The channel's calendar is the rule, not a plan.

## The gate
Nothing here publishes, uploads or posts. Every step ends in a draft the user
approves and a question: ship it, or change it?
