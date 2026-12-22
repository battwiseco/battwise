# battwise — content playbook

Instagram **@battwise.co**: batteries & charging, explained simply. English, global audience (US/EU first).
Faceless. Every post is original: graphics drawn in code, charts redrawn from published data, sources on the last slide.
A battery engineer reviews each weekly batch.

## Weekly calendar (publish 18:30 Europe/Istanbul = `T18:30:00+03:00`)

| Day | Format | Pillar |
|---|---|---|
| Mon | Carousel | Myth or fact |
| Tue | Reel (15–35 s) | By the numbers |
| Wed | Reel | How it works (animated explainer) |
| Thu | Reel | Myth or fact |
| Fri | Carousel | Buying guide (once a month: news breakdown) |

From 21 Dec 2026: 3 Reels + 2 carousels a week. Reels are what reaches non-followers; carousels earn saves.

Pillars and goals: Myth or fact → shares (DM) · How it works → saves · Buying guide → saves (+ affiliate later) · By the numbers → watch time · News breakdown → trust.
Topics span phone, laptop, e-bike, EV, home storage, power stations. Never repeat a topic already in `posts/registry.csv`.

**How posts start on time.** GitHub's own schedule runs late (gaps of 3-9 hours were seen on 20-22 Dec 2026), so a `publish` run that starts up to 320 minutes before a post is due stays open and publishes at the exact time (`tools/wait_due.py`). As a backup, a scheduled task in the Claude project ("battwise 18:30 paylaşımını başlat", weekdays 18:13 TR) also starts `publish`. If the posting time or days change, change that task too.

## Growth rules (organic only; owner decision 2026-12-08: no ads)

- **Reels first 1.5 s:** a bold on-screen claim or question with a number in it, no logo intro. Example: "Your charger wastes 0.1 W. Here's why that's nothing."
- **Length 15–25 s** when the topic allows it (shorter means more people finish it). The last scene should loop cleanly back into the hook.
- **One share trigger per post:** a surprising number, a myth people still believe, or a "send this to…" line aimed at a specific person (e-bike rider, EV owner, frequent flyer). DM shares are what most expands reach.
- **Instagram search (SEO):** the caption's first line and the on-screen title use the words people actually search ("phone battery health", "e-bike battery", "EV range"). Write them naturally, never stuffed. 3–5 specific hashtags, no generic ones like #love or #instagood.
- **Timely hooks:** tie posts to the season (winter cold, holiday travel, Black Friday deals, summer heat) when it fits honestly.
- **Never:** buying followers, likes or views; engagement pods; follow/unfollow; automated likes, comments, follows or DMs. These break Instagram's terms, lower reach, and this account's Meta portfolio was already restricted once (2 Dec 2026) for "automation". Engaging with other accounts is done by hand, by the owner (see `growth/ENGAGEMENT.md`).

## Learning from results

`metrics` (Action, Saturday morning before the weekly batch) writes lifetime totals into `posts/registry.csv`: views, reach, saves, shares, follows (carousels only; Instagram has no follows figure for reels). The columns are filled automatically; leave them empty in new rows, and keep the header's column order (`views` sits before `reach`).

**Required step in every weekly batch, before choosing topics:** read these columns, apply the rules below, and say in the final message which results shaped the choice (or that the data is still too thin).


- Compare reels only with reels and carousels only with carousels, and skip posts less than 3 days old: their numbers are still growing.
- Judge by reach, shares ÷ reach (reels) and saves ÷ reach (carousels), not by raw views. With tiny numbers (reach under ~100) a ratio means little; treat it as noise.
- Aim for about 3 of the 5 weekly topics close to what worked (same device, question type or hook style, never the same topic) and 2 that try something new.
- Results pick topics and hooks. They never loosen the source, safety or honesty rules.

## Hard rules (check every post)

- Every technical claim has a **primary source** (manufacturer doc, peer-reviewed paper, government/agency data, Battery University). Open the source and verify the number before using it. List sources on the last slide and in `caption.md`.
- No logos, press photos, film/TV/sport footage, celebrity faces, screenshots of other posts. Brand names only as text.
- Charts are redrawn from data, never copied.
- No music. Reels carry an AI voiceover + code-made sound (see Reel audio below); caption ends with "🎙️ AI voiceover." before the hashtags. No health or investment claims. No build instructions for high-voltage packs. No employer or confidential data.
- No affiliate links, no #ad content until told otherwise.
- Caption: hook first line, 3–5 topical hashtags at the end, keywords written naturally for search. One call to action per post.
- Uncertain safety claim → leave it out and add a question to the engineer-review list.

## Visual identity

Dark navy background, teal→lime gradient accent, yellow bolt, off-white text. Fonts Space Grotesk (headings) + Inter (body), OFL.
Carousels: 1080×1350, `brand/battwise.css` + `brand/frame.js` (adds header, counter, footer). Copy the structure of `posts/003-lfp-vs-nmc/slides.html`.
Reels: 1080×1920, 30 fps, Remotion in `reels/src` using `brand.tsx` (`Frame`, `Stack`, `Tag`, `Hl`, `useIn`). Copy `reels/src/EvCold.tsx`. First 2 seconds = hook. Keep content between y 280 and y 1500.

## Reel audio

Every reel has a voiceover and sound design; never a silent reel.
1. Write `reels/voice/<composition>.json`: `{"voice": "af_heart", "speed": 1.1, "lines": {"<scene>": "spoken text", ...}}`. Spell numbers as words, short sentences, same facts as on screen.
2. `VIRTUAL_ENV=.venv-tts .venv-tts/Scripts/python tools/voice.py <composition>` → `reels/public/vo/<composition>/*.wav` + `durations.json` (local only; one-time setup is in the script header). Commit the wavs.
3. Build the root with `<Bed total={N} />` and one `<Scene comp line from dur>` per scene (brand.tsx). Each scene must be at least voice length + 0.7 s (≈ 21 frames); keep the reel ≤ 35 s. Add `<Sfx name="pop" at={..} />` on chart bars and `<Sfx name="stamp" />` on MYTH/FACT stamps.
4. `tools/render_reel.sh` keeps the mixed audio and normalises it to about −14 LUFS. Check the cover frame is not on a scene cut.

## Post folder layout

```
posts/<NNN>-<slug>/
  slides.html          (carousel)   or a Remotion composition registered in reels/src/index.tsx (reel)
  caption.txt          exact caption published
  caption.md           title, schedule, caption, sources (with URLs + what each supports), "## Engineer review (open)" with "- [ ] question" items, licenses
  post.json            {"id","type":"carousel"|"reel","publish_at","status":"draft","caption_file":"caption.txt","media":[...],"cover"?, "render"?}
```

Carousel `media`: `["out/01.jpg", ...]` one per slide. Reel: `"media": ["out/reel.mp4"], "cover": "out/cover.jpg", "render": {"composition": "<id>", "cover_frame": <frame showing the hook>}`.
Add a row to `posts/registry.csv` with status `draft`.

## Pipeline (automatic)

1. Push drafts to `main` → GitHub Action `render-review` renders JPEGs/MP4s and opens a **weekly-review** issue (for the owner's information).
2. Once the render commit lands, Claude sets the batch to `approved` and pushes (owner decision 2026-12-07: no approval needed; silence = publish). If the owner asks for a fix before `publish_at`, apply it (set back to `draft` if it can't be fixed in time).
3. `publish` (every 15 min) posts approved items at `publish_at` through the official Instagram API.
4. The same run uploads each reel to YouTube Shorts (`tools/youtube.py`, channel @battwise). The title is the first caption line; set `"youtube_title"` in `post.json` (max 100 characters) when that line doesn't work as a title. The script fills the `youtube` field itself; leave it alone.

Never touch secrets, workflows or published posts.
