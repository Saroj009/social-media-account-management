# Think Like a CEO: daily content runbook

Two scheduled runs use this file. Each starts in a fresh session with nothing on disk.

- **VIDEO RUN** (twice daily, about 10:15 and 17:15 UK) makes **one** video per run, 1–2 hours before it posts: the 10:15 run makes today's 12:30 video, the 17:15 run makes today's 19:00 video. **Never make a video the evening before (owner's rule).** (Until 6 Dec 2026 the slots were 03:00 and 15:00, made at 01:15 and 13:15.)
- **NEWS RUN: stopped by the owner on 6 Dec 2026 (low reach). Make no news posters unless the owner turns it back on.** (Was: daily about 06:13 UK) makes **today's** 5 news posters and schedules them for 08:00, 11:00, 13:00, 18:00 and 21:00 UK.

The owner asked for this daily automation and for the posts to be scheduled without checking with them each day.
Never post anything outside this plan. If something is unclear or broken, do the safe part, skip the rest and say so in the final message.

## Fixed facts

| What | Value |
|---|---|
| Brand | Think Like a CEO |
| GitHub repo / branch | `Saroj009/social-media-account-management`, branch `videos` (never `main`) |
| Public media URL | `https://raw.githubusercontent.com/Saroj009/social-media-account-management/videos/media/<YYYY-MM-DD>/<file>` |
| Voice | ElevenLabs **BRITISH MAN SAROJ**, voice_id `j7EEVXzzmbKgeowZgs1t`, model `eleven_v4`, `generations_count: 1`. **No other voice, ever.** |
| Buffer organization | `6b12014eb881013c4406ac5a` ("My organization"), free plan: 3 channels, 10 queued posts per channel |
| Channels | TikTok `6b12f7548541f09ecb4673ca`, Instagram `6b12f6d48541f09ecb466d33`, YouTube `6b12f6f48541f09ecb466ebb`, Facebook `6b1204eb8541f09ecb39f4e4` (not connected in Buffer on 7 Dec). **Videos go to TikTok too (owner's rule from 7 Dec 2026), always with the AI label.** Call `list_channels` to confirm; skip any channel that isn't connected and say so in the final message. News posters: Facebook and Instagram only. |
| Time zone | Europe/London. Use `get_account` `currentTime` for the UTC offset (+00:00 in winter) |

## Currency (owner's rule, every video and poster)

All money is in **US dollars ($)**, the international standard. Never use £ or mix currencies inside one video.
Use US or international figures that are correct in dollars; don't just swap the symbol on UK numbers.
For UK-only ideas (VAT, HMRC rules), use the general term (sales tax, government) or the US equivalent.
**News posters (owner's rule):** UK amounts are written in **£** (e.g. a UK bank, UK prices, UK government figures). Every other amount is written in **$**. Don't convert between them.

## AI-content label (owner's rule, every post)

Every post made through Buffer must carry the AI-generated label wherever Buffer offers it:

- Instagram: `instagram.isAiGenerated: true`
- YouTube: `youtube.isAiGenerated: true`
- TikTok: `tiktok.isAiGenerated: true` (every video post)

Buffer has no AI-label field for Facebook. For Facebook, end the caption with the line `AI-assisted content`.

## 0. Set up (both runs)

1. `add_repo` owner `Saroj009`, repo `social-media-account-management`, access `push`.
   Then `git clone --depth 1 -b videos https://github.com/Saroj009/social-media-account-management /home/claude/repo` (10 min timeout).
2. Check `which ffmpeg node google-chrome` (or chromium). VIDEO RUN only: make sure `~/.faceless-shorts/venv/bin/python -c "import numpy, scipy"` works.
   If not, run the faceless-shorts skill's `scripts/setup.sh`. Its Kokoro and Whisper downloads are not needed and may fail; that's fine.
3. Commit as `-c user.name="Saroj009" -c user.email="sjha5791@gmail.com"` and push with `git -c push.negotiate=true push origin videos`.

## VIDEO RUN

1. **Pick ONE video.** In `pipeline/calendar.json`, take the single entry whose `date` is today (UK), whose `status` is `todo` and whose `time` is the next slot at or after now (UK), at most 4 hours away. Video slots are 12:30 and 19:00 (some days have only the 19:00 video); the entry's `time` is the slot. Paused 8–13 Dec 2026; remaining videos moved to start 14 Dec.
   If there is none, stop. Never make a video for another slot or another day, and never make two in one run.
2. **Check credits.** Call ElevenLabs `account_get_usage`. You need about 800 characters per video (`character_limit - character_count`).
   If there isn't enough, make only what fits and tell the owner in the final message.
3. **Write the script** (per video). Load the faceless-shorts skill and read the style's `STYLE.md`.
   - About **110–125 words** (≤ 750 characters), about 50 s. Conversational, with a hook question or surprising fact in the first line.
   - Use the entry's angle and format. Lines are cuts (1.5–3.5 s each).
   - **The last line is the entry's `cta`:** `Q:` means end with that question, plus "Comment below!"; `save` means "Save this for later."; `follow` means "Follow for part 2."
   - Check every fact with WebSearch against reliable sources (official stats, company filings, BBC/Reuters/FT) and list them in `script.json` `sources`.
     Current-figure topics (rates, tax rules) use this week's numbers, in US dollars. No invented quotes. Real people are named in narration only, never drawn. No brand logos.
   - Write numbers as spoken. Put the digit forms in `caps`.
   - **Make it viral (owner's rule, every video):**
     - **Hook in the first 2 seconds**, spoken AND as big on-screen text in frame 1: a shocking number, a bold claim, a "you've been fooled" moment or a "stop doing this" warning. Never open with "Today we'll talk about…" or a greeting.
     - **Stakes and curiosity:** say early what the viewer loses or gains ("this trick costs you $300 a year"), and open a loop ("the last one is the sneakiest") that is paid off just before the CTA.
     - **One surprising researched fact** most people don't know (filings, official stats, reputable press), checked with web search.
     - **Make it personal:** tie it to the viewer's own wallet or day ("next time you buy a coffee…"), say "you" a lot.
     - **Pace:** short spoken sentences, a new shot, prop or caption pop every 2–3 s, a pattern interrupt (camera whip, freeze, record-scratch beat or "wait…") around the middle so people don't swipe.
     - **Loop ending:** the last line should flow back into the first line or the opening image, so the video replays smoothly (rewatches push reach).
     - **Comment bait:** end with the entry's `cta`; when it is a question, make it easy and a little divisive (A or B, "would you…?") so people want to answer.
     - **Cover and title:** the cover frame carries a 3–5 word hook in big text; the title and first caption line are curiosity hooks, not summaries.
   - **Double-meaning line (owner's rule, every video):** add ONE cheeky double-meaning business pun or one-liner and give it a beat (a pause or reaction shot). Example for banks: "Your money gets around more than you do."
     Keep it cheeky but PG and safe for every platform: a wink is fine, nothing explicit or crude, never mocking real people or groups. The fact around it must still be true.
4. **Voice.** Make one `creative_generate_speech` call **per sentence**, with no retries.
   Then `creative_get_generations` gives `full_res_url`; download each with `curl -sSL -o sNN.mp3 "<url>"`.
   If the download is refused (403 or proxy), **stop the video part**: the owner must allow `elevenlabsusercontent.com` in Claude's network settings. Say so in the final message.
   Then run `~/.faceless-shorts/venv/bin/python pipeline/assemble_voice.py <project> s01.mp3 s02.mp3 …`. This writes `data/narration.wav`, `lines.json` and `words.json` with exact timing.
5. **Build.**
   - **Same animation pattern every video (owner's rule):** every video is **Tall Tale 3D**, built from `pipeline/kit` exactly like ep01 and ep02 (`media/2026-12-05/`): same flat 2D cartoon people in the sunny 3D world, same one-word pop captions, same badges/stamps/gauges, same camera pacing and transitions. Never use Deep Dive, Night File or any other style, whatever an entry says.
   - Copy `pipeline/kit` to `~/faceless-shorts/epNN/`. It already has the cart, `badges.js` (`badge`, `stampMark`, `gauge`, `rain`), lemonade/umbrella carts and weather. Use `example-shots-*.js` as patterns.
   - Only the story changes: new props, shop or set dressing and characters that fit the topic. Keep the look and the animation style the same so the page has one recognisable style.
   Then run `node tools/capture.mjs check`, then `cues`, then `~/.faceless-shorts/venv/bin/python tools/mix.py .`.
6. **QA.** Render `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' node tools/capture.mjs sheet review/all.jpg 1 8` and look at every frame. Check:
   - nothing covers a face
   - no foreground poles or people right against the camera
   - captions don't hit overlays
   - no mirrored text
   - the camera actually frames the action
   Fix and re-check.
7. **Render** in two halves, each in the foreground with a 600000 ms timeout: `FPS=24 … node tools/capture.mjs video renders/p1.mp4 0 <mid>`, then `<mid> <end>`.
   Join them with `ffmpeg -f concat … -i data/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest`.
   Make the upload copy with `-c:v libx264 -crf 25 -preset veryfast -c:a aac -b:a 128k -movflags +faststart` (aim for under 20 MB). Save a cover frame as JPG.
8. **Publish the files.** Copy to `media/<date>/epNN-<slug>.mp4` and `.jpg` in the repo, commit and push.
   Check the link with `curl -sI <raw url>`, which must return 200.
9. **Schedule in Buffer** on every connected channel: TikTok, Instagram, YouTube and Facebook. Use `create_post`, `schedulingType: automatic`, `mode: customScheduled`, `dueAt: <today>T<the entry's time>:00+00:00` (12:30 or 19:00). Pass the video as `assets: [{video: {url, metadata: {title}}}]`.
   If that time has passed, or is less than 5 minutes away, when the video is ready, use 10 minutes from now instead and say so in the final message.

   | Platform | Metadata | Text |
   |---|---|---|
   | TikTok | `tiktok: {title: <hook>, isAiGenerated: true}` | 1-2 line hook + the question or CTA + 5-6 hashtags (incl. #fyp) |
   | Facebook | `facebook: {type: reel}` | 2-line hook + the question + 4 hashtags + `AI-assisted content` |
   | Instagram | `instagram: {type: reel, shouldShareToFeed: true, isAiGenerated: true}` (no firstComment: Buffer's free plan refuses it) | caption + 8–10 hashtags |
   | YouTube | `youtube: {type: short, title: <≤60 chars>, categoryId: "27", madeForKids: false, privacy: public, isAiGenerated: true}` | description ends with `#shorts` |

10. **Record.** Set the entry's `status` to `scheduled` and add the Buffer post ids. Commit and push `pipeline/calendar.json`.

## NEWS RUN

1. **Find 5 stories from the last 24 h:** 3 UK, 2 world. Use WebSearch, and WebFetch the articles you use.
   Sources: BBC Business, Reuters, FT, Guardian, Sky News, City AM, Bank of England, ONS, plus major world outlets.
   Each story needs 2 sources, or 1 official one. Pick stories normal people feel (prices, jobs, rates, big brands). Avoid repeating yesterday's stories (see `pipeline/news-log.md`).
2. **Write `posters.json`** (format in `pipeline/news/render.py`), **all in your own words**.
   - headline ≤ 70 chars; summary ≤ 2 sentences; one "why it matters" line; source name and date
   - optional `stat` plus `statLabel` for one checked number
   - theme `uk` / `world` / `markets` / `tech`
   - Never copy a headline or sentence word for word. No photos, no logos.
3. Run `python3 pipeline/news/render.py posters.json out/`, then **open every JPG and look at it**. Shorten any text that crowds or overflows.
4. Push the posters to `media/<today>/news-<n>.jpg` and check each raw URL returns 200.
5. **Buffer.** Facebook: `facebook: {type: post}`. Instagram: `instagram: {type: post, shouldShareToFeed: true, isAiGenerated: true}`.
   Use the image asset with `altText` = the headline, at 08:00, 11:00, 13:00, 18:00, 21:00 today, skipping any time already past.
   Caption: 2-sentence summary, a question, "Source: <name>", 5 hashtags (Facebook: plus the line `AI-assisted content`) (#businessnews #uknews #economy #money #thinklikeaceo; swap 2 to fit the story).
   YouTube gets no posters.
6. Append the day's 5 headlines to `pipeline/news-log.md`, then commit and push.

## Final message (both runs)

Send one short summary: what was made, when each post goes out, and anything skipped and why (credits, blocked download, channel not connected, queue full).
