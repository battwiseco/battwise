"""battwise Shorts publisher: uploads due reels to YouTube (YouTube Data API v3, stdlib only).

Runs right after tools/publish.py in the publish Action. A reel goes to YouTube once when it is not a
draft, publish_at has passed and publish_at >= YT_SINCE (older reels are never uploaded in bulk).
The result is stored in post.json under "youtube". Opt a reel out with "youtube": {"skip": true}.
Optional "youtube_title" in post.json; otherwise the first caption line is the title.

Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (GitHub secrets, made by tools/youtube_auth.py)
     YT_CHANNEL_ID  the only channel this script may upload to
     YT_SINCE       ISO date-time
     DRY_RUN=1      print only; CHECK_ONLY=1 verify token and channel
     YT_TEST=<post folder>  upload that reel once as PRIVATE and store nothing
"""
import datetime as dt, json, os, pathlib, re, sys, urllib.error, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTS = ROOT / "posts"
API = "https://www.googleapis.com/youtube/v3"
UPLOAD = "https://www.googleapis.com/upload/youtube/v3/videos"
CHANNEL = os.environ.get("YT_CHANNEL_ID", "")
SINCE = os.environ.get("YT_SINCE", "")
MAX_ATTEMPTS = 3
RETRY_HOURS = 4


def http(req, timeout=60):
    """Return (headers, parsed JSON). Error text never contains request credentials."""
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read()
            return r.headers, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{req.get_method()} {req.full_url.split('?')[0]} -> {e.code}: "
                           f"{e.read().decode(errors='replace')[:400]}") from None


def access_token():
    data = urllib.parse.urlencode({
        "client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
        "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}).encode()
    return http(urllib.request.Request("https://oauth2.googleapis.com/token", data=data))[1]["access_token"]


def get(tok, path, **params):
    url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
    return http(urllib.request.Request(url, headers={"Authorization": f"Bearer {tok}"}))[1]


def my_channel(tok):
    items = get(tok, "channels", part="snippet,contentDetails", mine="true").get("items", [])
    if not items:
        raise RuntimeError("this Google account has no YouTube channel")
    c = items[0]
    return c["id"], c["snippet"]["title"], c["contentDetails"]["relatedPlaylists"]["uploads"]


def metadata(post_dir, meta):
    caption = (post_dir / meta.get("caption_file", "caption.txt")).read_text(encoding="utf-8").strip()
    clean = lambda s: s.replace("<", "").replace(">", "")  # YouTube rejects angle brackets
    title = clean(meta.get("youtube_title") or caption.splitlines()[0]).strip()
    if len(title) > 100:
        title = title[:99].rsplit(" ", 1)[0] + "…"
    return title, clean(caption)


def find_uploaded(tok, playlist, title):
    """A lost response can hide a successful upload, so look before trying again.
    Only public videos count: a private YT_TEST copy has the same title."""
    for it in get(tok, "playlistItems", part="snippet,status", playlistId=playlist, maxResults=25).get("items", []):
        if it["snippet"]["title"] == title and it["status"]["privacyStatus"] == "public":
            return it["snippet"]["resourceId"]["videoId"]
    return None


def upload(tok, video, title, description, privacy):
    data = video.read_bytes()
    body = json.dumps({
        "snippet": {"title": title, "description": description, "categoryId": "28",  # Science & Technology
                    "tags": re.findall(r"#(\w+)", description), "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}}).encode()
    headers, _ = http(urllib.request.Request(f"{UPLOAD}?uploadType=resumable&part=snippet,status", data=body, method="POST", headers={
        "Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(len(data))}))
    _, res = http(urllib.request.Request(headers["Location"], data=data, method="PUT", headers={
        "Authorization": f"Bearer {tok}", "Content-Type": "video/mp4"}), timeout=300)
    return res["id"], res.get("status", {}).get("privacyStatus", "?")


def due_reels(now):
    since = dt.datetime.fromisoformat(SINCE)
    for pj in sorted(POSTS.glob("*/post.json")):
        meta = json.loads(pj.read_text(encoding="utf-8"))
        yt = meta.get("youtube", {})
        when = dt.datetime.fromisoformat(meta["publish_at"])
        if (meta["type"] != "reel" or meta.get("status") == "draft" or not since <= when <= now
                or yt.get("id") or yt.get("skip") or yt.get("attempts", 0) >= MAX_ATTEMPTS):
            continue
        if yt.get("retry_after") and dt.datetime.fromisoformat(yt["retry_after"]) > now:
            continue
        yield pj, meta


def main():
    if not os.environ.get("YT_REFRESH_TOKEN"):
        print("youtube: not set up yet, skipped"); return
    if not CHANNEL or not SINCE:
        sys.exit("YT_CHANNEL_ID and YT_SINCE are required")
    now = dt.datetime.now(dt.timezone.utc)
    test, check = os.environ.get("YT_TEST"), os.environ.get("CHECK_ONLY") == "1"
    due = [] if test else list(due_reels(now))
    if not due and not test and not check:
        print("youtube: nothing due"); return
    tok = access_token()
    cid, name, playlist = my_channel(tok)
    if cid != CHANNEL:
        sys.exit(f"youtube: token belongs to channel {cid}, expected {CHANNEL}; refusing to upload")
    print(f"youtube: token ok, channel '{name}' ({cid}), {len(due)} reel(s) due")
    if check:
        return
    if test:
        d = POSTS / pathlib.Path(test).name
        meta = json.loads((d / "post.json").read_text(encoding="utf-8"))
        title, desc = metadata(d, meta)
        vid, privacy = upload(tok, d / meta["media"][0], title, desc, "private")
        print(f"  test upload ok: https://youtu.be/{vid} ({privacy})"); return
    failed = False
    for pj, meta in due:
        title, desc = metadata(pj.parent, meta)
        print(f"youtube: {pj.parent.name}: {title}")
        if os.environ.get("DRY_RUN") == "1":
            print("  dry run, skipped"); continue
        yt = meta.setdefault("youtube", {})
        try:
            vid = find_uploaded(tok, playlist, title) if yt.get("attempts") else None
            privacy = "already there"
            if not vid:
                vid, privacy = upload(tok, pj.parent / meta["media"][0], title, desc, "public")
            meta["youtube"] = {"id": vid, "url": f"https://www.youtube.com/shorts/{vid}", "uploaded_at": now.isoformat(timespec="seconds")}
            print(f"  ok {meta['youtube']['url']} ({privacy})")
        except Exception as e:  # one bad upload must not stop the others
            yt.update(attempts=yt.get("attempts", 0) + 1, error=str(e)[:400],
                      retry_after=(now + dt.timedelta(hours=RETRY_HOURS)).isoformat(timespec="seconds"))
            print(f"  FAILED (attempt {yt['attempts']}/{MAX_ATTEMPTS}): {e}")
            failed = True
        pj.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
