"""battwise publisher — official Instagram Graph API, stdlib only.

IG_API=unified (default): Instagram API with Unified Login, graph.facebook.com.
  IG_TOKEN = non-expiring system-user token generated for @battwise.co; IG_USER_ID = its IG account id.
IG_API=instagram: Instagram API with Instagram Login, graph.instagram.com (60-day tokens).

Runs in GitHub Actions on a schedule. Publishes every post whose post.json has
status "approved" and publish_at <= now, then marks it "published".

Env:
  IG_TOKEN          access token (GitHub secret)
  IG_USER_ID        Instagram account id (unified mode)
  MEDIA_BASE_URL    public base URL of the repo files, e.g. https://raw.githubusercontent.com/<owner>/<repo>/<sha>
  IG_EXPECT_USER    safety check, must match the account username (default battwise.co)
  GRAPH_VERSION     e.g. v24.0
  DRY_RUN=1         print what would happen, publish nothing

Retries: if Meta blocks the action (error subcode 2207051, "action blocked") or reports a
transient/processing error, the post stays "approved" with a retry_after time (RETRY_HOURS later)
instead of failing at once, up to MAX_ATTEMPTS tries. After a block, the run stops trying other
posts so we never hammer the API while the account is restricted.
A transient error BEFORE media_publish (e.g. a failed video upload) cannot have gone live, so it is
tried again within the same run (PREPARE_TRIES, PREPARE_WAIT seconds apart) and, if it still fails,
after PREPARE_RETRY_HOURS instead of RETRY_HOURS. Blocks never get the quick retry.
"""
import datetime as dt, json, os, pathlib, sys, time, urllib.parse, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTS = ROOT / "posts"
TOKEN = os.environ.get("IG_TOKEN", "")
BASE = os.environ.get("MEDIA_BASE_URL", "").rstrip("/")
EXPECT = os.environ.get("IG_EXPECT_USER", "battwise.co")
VER = os.environ.get("GRAPH_VERSION", "v27.0")
IG_USER_ID = os.environ.get("IG_USER_ID", "")
DRY = os.environ.get("DRY_RUN") == "1"
MODE = os.environ.get("IG_API", "unified")
MAX_ATTEMPTS = int(os.environ.get("MAX_ATTEMPTS", "3"))
RETRY_HOURS = float(os.environ.get("RETRY_HOURS", "4"))
PREPARE_TRIES = int(os.environ.get("PREPARE_TRIES", "3"))
PREPARE_WAIT = float(os.environ.get("PREPARE_WAIT", "60"))
PREPARE_RETRY_HOURS = float(os.environ.get("PREPARE_RETRY_HOURS", "1"))
BLOCK_MARKERS = ("2207051", "action blocked", "eylem engellendi")
TRANSIENT_MARKERS = ('"is_transient":true', "ProcessingFailedError", "-> 500", "-> 502", "-> 503", "timed out",
                     "status ERROR")
API = f"https://graph.{'instagram' if MODE == 'instagram' else 'facebook'}.com/{VER}"


class NotPublished(RuntimeError):
    """Failed before media_publish was called, so nothing can be live."""


def is_blocked(err):
    return any(m in err for m in BLOCK_MARKERS)


def is_transient(err):
    return not is_blocked(err) and any(m in err for m in TRANSIENT_MARKERS)


def call(method, path, **params):
    params["access_token"] = TOKEN
    data = urllib.parse.urlencode(params).encode()
    url = f"{API}/{path}"
    if method == "GET":
        req = urllib.request.Request(f"{url}?{data.decode()}")
    else:
        req = urllib.request.Request(url, data=data, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace").replace(TOKEN, "***")
        raise RuntimeError(f"{method} {path} -> {e.code}: {body}") from None


def wait_ready(container_id, timeout=600):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = call("GET", container_id, fields="status_code,status").get("status_code")
        if st == "FINISHED":
            return
        if st in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"container {container_id} status {st}")
        time.sleep(10)
    raise RuntimeError(f"container {container_id} not ready after {timeout}s")


def upload_video(uri, path):
    """Resumable upload of a local video file straight to Meta (no public URL needed)."""
    data = path.read_bytes()
    req = urllib.request.Request(uri, data=data, method="POST", headers={
        "Authorization": f"OAuth {TOKEN}", "offset": "0", "file_size": str(len(data)),
    })
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            res = json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace").replace(TOKEN, "***")
        raise RuntimeError(f"video upload -> {e.code}: {body}") from None
    if not res.get("success", True):
        raise RuntimeError(f"video upload failed: {res}")


def url_for(post_dir, rel):
    return f"{BASE}/posts/{post_dir.name}/{rel}"


def prepare(post_dir, meta, uid):
    """Create the media container and wait until Meta has processed it. Publishes nothing."""
    caption = (post_dir / meta.get("caption_file", "caption.txt")).read_text(encoding="utf-8").strip()
    kind = meta["type"]
    media = meta["media"]
    if kind == "carousel":
        children = []
        for rel in media:
            c = call("POST", f"{uid}/media", image_url=url_for(post_dir, rel), is_carousel_item="true")
            children.append(c["id"])
        for c in children:
            wait_ready(c)
        parent = call("POST", f"{uid}/media", media_type="CAROUSEL", children=",".join(children), caption=caption)["id"]
    elif kind == "reel":
        params = dict(media_type="REELS", upload_type="resumable", caption=caption, share_to_feed="true")
        if meta.get("cover"):
            params["cover_url"] = url_for(post_dir, meta["cover"])
        c = call("POST", f"{uid}/media", **params)
        parent = c["id"]
        upload_video(c.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{VER}/{parent}", post_dir / media[0])
    elif kind == "story":
        rel = media[0]
        key = "video_url" if rel.endswith(".mp4") else "image_url"
        parent = call("POST", f"{uid}/media", media_type="STORIES", **{key: url_for(post_dir, rel)})["id"]
    elif kind == "image":
        parent = call("POST", f"{uid}/media", image_url=url_for(post_dir, media[0]), caption=caption)["id"]
    else:
        raise ValueError(f"unknown type {kind}")
    wait_ready(parent, timeout=900)
    return parent


def publish(post_dir, meta, uid):
    for n in range(1, PREPARE_TRIES + 1):
        try:
            parent = prepare(post_dir, meta, uid)
            break
        except Exception as e:
            if n == PREPARE_TRIES or not is_transient(str(e)):
                raise NotPublished(str(e)) from e
            print(f"  upload try {n}/{PREPARE_TRIES} failed, trying again in {PREPARE_WAIT:.0f}s: {e}")
            time.sleep(PREPARE_WAIT)
    pub = call("POST", f"{uid}/media_publish", creation_id=parent)
    info = call("GET", pub["id"], fields="permalink")
    return pub["id"], info.get("permalink", "")


def find_live(uid, caption):
    """Return (media_id, permalink) if a recent post on the account already has this caption.
    Meta sometimes returns an error from media_publish although the post went live.
    Raises if the account cannot be read: "unknown" must not be mistaken for "not live"."""
    items = call("GET", f"{uid}/media", fields="id,caption,permalink", limit=25).get("data", [])
    head = caption.strip()[:120]
    for it in items:
        if (it.get("caption") or "").strip()[:120] == head:
            return it["id"], it.get("permalink", "")
    return None


def whoami():
    if MODE == "unified":
        me = call("GET", IG_USER_ID, fields="id,username")
        return me.get("id"), me.get("username")
    if MODE == "facebook":  # token is a Page token: me = the Page
        ig = call("GET", "me", fields="instagram_business_account{id,username}").get("instagram_business_account") or {}
        return ig.get("id"), ig.get("username")
    me = call("GET", "me", fields="user_id,username")
    return me.get("user_id"), me.get("username")


def main():
    now = dt.datetime.now(dt.timezone.utc)
    due = []
    for pj in sorted(POSTS.glob("*/post.json")):
        meta = json.loads(pj.read_text(encoding="utf-8"))
        when = dt.datetime.fromisoformat(meta["publish_at"])
        retry = meta.get("retry_after")
        if retry and dt.datetime.fromisoformat(retry) > now:
            continue
        if meta.get("status") == "approved" and when <= now:
            due.append((pj, meta))
    if os.environ.get("CHECK_ONLY") == "1":
        uid, username = whoami()
        print(f"token ok: @{username} (ig id {uid}), {len(due)} post(s) due")
        for label, path, kw in [("token owner", "me", {"fields": "id,name"}),
                                ("token apps", "me/permissions", {})]:
            try:  # who issued the token (never prints the token itself)
                print(f"{label}: {json.dumps(call('GET', path, **kw))}")
            except Exception as e:
                print(f"{label} unavailable: {e}")
        return
    if not due:
        print("nothing due"); return
    if not TOKEN or not BASE:
        sys.exit("IG_TOKEN and MEDIA_BASE_URL are required")
    uid, username = whoami()
    if username != EXPECT:
        sys.exit(f"token belongs to @{username}, expected @{EXPECT}; refusing to publish")
    failed = False
    for pj, meta in due:
        print(f"publishing {pj.parent.name} ({meta['type']})")
        if DRY:
            print("  dry run, skipped"); continue
        caption = (pj.parent / meta.get("caption_file", "caption.txt")).read_text(encoding="utf-8").strip()
        try:  # an earlier try, or a run whose status was not saved, may already have put it live
            live = find_live(uid, caption)
        except Exception as e:
            live = None
            print(f"  could not list recent media: {e}")
            if meta.get("attempts"):
                print("  an earlier try may be live; skipped until the account can be read")
                failed = True
                continue
        if live:
            meta.update(status="published", media_id=live[0], permalink=live[1])
            meta.pop("retry_after", None)
            print("  already live", live[1])
            pj.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            continue
        try:
            mid, link = publish(pj.parent, meta, uid)
            meta.update(status="published", media_id=mid, permalink=link, published_at=now.isoformat(timespec="seconds"))
            for k in ("retry_after", "error"):
                meta.pop(k, None)
            print("  ok", link)
        except Exception as e:  # keep going with other posts, fail the run at the end
            err = str(e)
            live = None
            if not isinstance(e, NotPublished):
                time.sleep(20)  # give Meta a moment, then check whether it went live despite the error
                try:
                    live = find_live(uid, caption)
                except Exception as e2:  # checked again before the next try
                    print(f"  could not list recent media: {e2}")
            if live:
                meta.update(status="published", media_id=live[0], permalink=live[1],
                            published_at=now.isoformat(timespec="seconds"), api_error=err[:300])
                meta.pop("retry_after", None)
                print("  API returned an error but the post is live:", live[1])
                pj.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
                continue
            blocked = is_blocked(err)
            attempts = meta.get("attempts", 0) + 1
            meta["attempts"] = attempts
            meta["error"] = err[:500]
            if (blocked or is_transient(err)) and attempts < MAX_ATTEMPTS:
                quick = isinstance(e, NotPublished) and not blocked
                retry = now + dt.timedelta(hours=PREPARE_RETRY_HOURS if quick else RETRY_HOURS)
                meta["retry_after"] = retry.isoformat(timespec="seconds")
                print(f"  {'BLOCKED' if blocked else 'TRANSIENT'} (attempt {attempts}/{MAX_ATTEMPTS}), retry after {meta['retry_after']}: {e}")
            else:
                meta["status"] = "failed"
                meta.pop("retry_after", None)
                print("  FAILED", e)
            failed = True
            pj.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            if blocked:
                print("  account is blocked right now; not trying other posts in this run")
                break
            continue
        pj.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
