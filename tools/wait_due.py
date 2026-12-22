"""Hold the run (at most MAX_WAIT_MIN) until the next approved post is due, so it goes out on time.

GitHub starts scheduled runs late and irregularly, sometimes hours apart. A run that starts before a
post is due would otherwise do nothing and leave the post to the next run, possibly hours later.
While waiting it pulls main every POLL_SEC, so a changed queue is noticed within minutes.
"""
import datetime as dt, json, os, pathlib, subprocess, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAX_WAIT_MIN = float(os.environ.get("MAX_WAIT_MIN", "320"))  # GitHub stops a job after 360 minutes
POLL_SEC = 300


def due_at(meta):
    times = [dt.datetime.fromisoformat(meta[k]) for k in ("publish_at", "retry_after") if meta.get(k)]
    return max(times)


def seconds_to_wait(posts, now, max_min=MAX_WAIT_MIN):
    """Seconds until the next approved post; 0 if one is due already or none is due within max_min."""
    left = min(((due_at(m) - now).total_seconds() for m in posts if m.get("status") == "approved"), default=0)
    return left if 0 < left <= max_min * 60 else 0


def main():
    start = time.monotonic()
    while True:
        posts = [json.loads(p.read_text(encoding="utf-8")) for p in ROOT.glob("posts/*/post.json")]
        left = seconds_to_wait(posts, dt.datetime.now(dt.timezone.utc), MAX_WAIT_MIN - (time.monotonic() - start) / 60)
        if not left:
            print("not waiting any longer: a post is due, or none is due soon", flush=True)
            return
        print(f"next post in {left / 60:.0f} min", flush=True)
        time.sleep(min(left + 2, POLL_SEC))
        subprocess.run(["git", "pull", "-q", "--ff-only"], cwd=ROOT)  # a failed pull is retried next round


if __name__ == "__main__":
    main()
