"""Wait (at most MAX_WAIT_MIN) if an approved post is due very soon, so it goes out on time.

GitHub starts scheduled runs late and irregularly. A run that starts just before a post is due
would otherwise do nothing and leave the post to the next run, possibly hours later.
"""
import datetime as dt, json, os, pathlib, time

POSTS = pathlib.Path(__file__).resolve().parent.parent / "posts"
MAX_WAIT_MIN = float(os.environ.get("MAX_WAIT_MIN", "30"))


def seconds_to_wait(posts, now):
    """Seconds until the next approved post if that is within MAX_WAIT_MIN, else 0."""
    waits = []
    for meta in posts:
        if meta.get("status") != "approved":
            continue
        left = (dt.datetime.fromisoformat(meta["publish_at"]) - now).total_seconds()
        if left <= 0:  # something is due already (or waiting for its retry time): do not hold it up
            if not meta.get("retry_after") or dt.datetime.fromisoformat(meta["retry_after"]) <= now:
                return 0
        elif left <= MAX_WAIT_MIN * 60:
            waits.append(left)
    return min(waits, default=0)


if __name__ == "__main__":
    s = seconds_to_wait([json.loads(p.read_text(encoding="utf-8")) for p in POSTS.glob("*/post.json")],
                        dt.datetime.now(dt.timezone.utc))
    print(f"waiting {s:.0f}s for the next post" if s else "no post due soon, not waiting")
    if s:
        time.sleep(s + 2)
