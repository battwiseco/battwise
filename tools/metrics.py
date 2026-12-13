"""Weekly Instagram metrics -> posts/registry.csv (read-only on Instagram).

Fills views, reach, saves, shares, follows (lifetime totals so far) for every published post.
follows stays empty for reels: the API does not offer it for them.
A metric that can't be read keeps its previous value. Env: same as tools/publish.py.
"""
import csv, io, json, sys

from publish import EXPECT, POSTS, call, whoami

REGISTRY = POSTS / "registry.csv"
METRICS = {"views": "views", "reach": "reach", "saves": "saved", "shares": "shares", "follows": "follows"}


def shortcode(link):
    return link.rstrip("/").rsplit("/", 1)[-1] if link else ""


def head(caption):
    return (caption or "").strip()[:120]


def live_media(uid):
    """shortcode -> media id and caption start -> media id, for everything on the account."""
    out, after = {}, None
    while True:
        page = call("GET", f"{uid}/media", fields="id,permalink,caption", limit=50, **({"after": after} if after else {}))
        for m in page.get("data", []):
            out[shortcode(m.get("permalink"))] = m["id"]
            if head(m.get("caption")):
                out.setdefault(head(m["caption"]), m["id"])
        after = page.get("paging", {}).get("cursors", {}).get("after")
        if not after or not page.get("paging", {}).get("next"):
            return out


def read_metric(media_id, metric):
    data = call("GET", f"{media_id}/insights", metric=metric).get("data", [])
    if not data:
        return None
    if data[0].get("values"):
        return data[0]["values"][0].get("value")
    return data[0].get("total_value", {}).get("value")


def main():
    uid, username = whoami()
    if username != EXPECT:
        sys.exit(f"token belongs to @{username}, expected @{EXPECT}")
    rows = list(csv.DictReader(io.StringIO(REGISTRY.read_text(encoding="utf-8"))))
    fields = list(rows[0])
    if "views" not in fields:
        fields.insert(fields.index("reach"), "views")
    posts = {}
    for pj in POSTS.glob("*/post.json"):
        meta = json.loads(pj.read_text(encoding="utf-8"))
        if meta.get("status") == "published":
            meta["caption"] = (pj.parent / meta.get("caption_file", "caption.txt")).read_text(encoding="utf-8")
            posts[meta["id"]] = meta
    media, updated, problems = live_media(uid), 0, 0
    for row in rows:
        meta = posts.get(row["id"])
        if not meta:
            continue
        mid = media.get(shortcode(meta.get("permalink"))) or media.get(head(meta["caption"]))  # a duplicate may remain
        if not mid:
            print(f"{row['id']}: not on the account anymore ({meta.get('permalink')})"); problems += 1
            continue
        got = 0
        for col, metric in METRICS.items():
            if col == "follows" and meta["type"] == "reel":
                continue
            try:
                value = read_metric(mid, metric)
            except Exception as e:
                print(f"{row['id']} {col}: {str(e)[:200]}"); problems += 1
                continue
            if value is not None:
                row[col] = value
                got += 1
        updated += bool(got)
    if posts and not updated:
        sys.exit("no metrics could be read")
    buf = io.StringIO()
    w = csv.DictWriter(buf, fields, restval="", lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    REGISTRY.write_text(buf.getvalue(), encoding="utf-8", newline="\n")
    print(f"metrics updated for {updated}/{len(posts)} published posts, {problems} problem(s)")


if __name__ == "__main__":
    main()
