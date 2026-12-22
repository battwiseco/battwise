"""Offline tests with a fake Instagram API: python -m unittest tools/test_publish.py"""
import datetime as dt, json, os, pathlib, sys, tempfile, unittest
from unittest import mock

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import publish, wait_due

UPLOAD_FAIL = 'video upload -> 400: {"debug_info":{"retriable":false,"type":"ProcessingFailedError"}}'
BLOCK = 'POST 1/media_publish -> 403: {"error":{"code":4,"error_subcode":2207051,"is_transient":false}}'
NOW = dt.datetime.now(dt.timezone.utc)


class Fake:
    def __init__(self, uploads=(), publish_error=None, live_on_error=False, list_error=False, live=()):
        self.uploads, self.publish_error, self.live_on_error = list(uploads), publish_error, live_on_error
        self.list_error, self.live, self.published, self.containers = list_error, list(live), 0, 0

    def call(self, method, path, **kw):
        if path == "1":
            return {"id": "1", "username": "battwise.co"}
        if path == "1/media" and method == "GET":
            if self.list_error:
                raise RuntimeError("GET 1/media -> 500: down")
            return {"data": self.live}
        if path == "1/media":
            self.containers += 1
            return {"id": f"c{self.containers}"}
        if path == "1/media_publish":
            self.published += 1
            if not self.publish_error or self.live_on_error:
                self.live.append({"id": "m1", "caption": "Hello", "permalink": "https://ig/m1"})
            if self.publish_error:
                raise RuntimeError(self.publish_error)
            return {"id": "m1"}
        return {"status_code": "FINISHED", "permalink": "https://ig/m1"}

    def upload(self, uri, path):
        err = self.uploads.pop(0) if self.uploads else None
        if err:
            raise RuntimeError(err)


class PublishTest(unittest.TestCase):
    def run_post(self, fake, **meta):
        with tempfile.TemporaryDirectory() as d:
            post = pathlib.Path(d) / "001-x"
            post.mkdir()
            (post / "caption.txt").write_text("Hello")
            pj = post / "post.json"
            pj.write_text(json.dumps({"type": "reel", "status": "approved", "media": ["r.mp4"],
                                      "publish_at": (NOW - dt.timedelta(minutes=1)).isoformat(), **meta}))
            with mock.patch.multiple(publish, POSTS=pathlib.Path(d), TOKEN="t", BASE="http://x", IG_USER_ID="1",
                                     call=fake.call, upload_video=fake.upload), \
                 mock.patch.object(publish.time, "sleep"), mock.patch.dict(os.environ, {"CHECK_ONLY": "0"}):
                try:
                    publish.main()
                except SystemExit:
                    pass
            return json.loads(pj.read_text())

    def retry_hours(self, meta):
        return (dt.datetime.fromisoformat(meta["retry_after"]) - NOW).total_seconds() / 3600

    def test_upload_failure_is_retried_in_the_same_run(self):  # what happened to 016
        f = Fake(uploads=[UPLOAD_FAIL])
        m = self.run_post(f)
        self.assertEqual((m["status"], f.published, f.containers), ("published", 1, 2))

    def test_repeated_upload_failure_waits_one_hour(self):
        f = Fake(uploads=[UPLOAD_FAIL] * 3)
        m = self.run_post(f)
        self.assertEqual((m["status"], f.published, m["attempts"]), ("approved", 0, 1))
        self.assertAlmostEqual(self.retry_hours(m), 1, delta=0.1)

    def test_block_is_tried_once_and_waits_four_hours(self):
        f = Fake(publish_error=BLOCK)
        m = self.run_post(f)
        self.assertEqual((m["status"], f.published, f.containers), ("approved", 1, 1))
        self.assertAlmostEqual(self.retry_hours(m), 4, delta=0.1)

    def test_block_during_upload_gets_no_quick_retry(self):
        f = Fake(uploads=[BLOCK])
        m = self.run_post(f)
        self.assertEqual((f.containers, f.published), (1, 0))
        self.assertAlmostEqual(self.retry_hours(m), 4, delta=0.1)

    def test_error_but_live_is_published_once(self):  # 013 and 017
        f = Fake(publish_error=BLOCK, live_on_error=True)
        m = self.run_post(f)
        self.assertEqual((m["status"], f.published), ("published", 1))

    def test_already_live_is_not_published_again(self):  # the status of an earlier run was lost
        f = Fake(live=[{"id": "m0", "caption": "Hello", "permalink": "https://ig/m0"}])
        m = self.run_post(f)
        self.assertEqual((m["status"], m["media_id"], f.published), ("published", "m0", 0))

    def test_retry_is_skipped_when_the_account_cannot_be_read(self):
        f = Fake(list_error=True)
        m = self.run_post(f, attempts=1)
        self.assertEqual((m["status"], f.containers), ("approved", 0))


class WaitTest(unittest.TestCase):
    def wait(self, *posts):
        return wait_due.seconds_to_wait(
            [{"status": s, "publish_at": (NOW + dt.timedelta(minutes=m)).isoformat(), **x} for s, m, x in posts], NOW)

    def test_waits_only_for_an_approved_post_due_soon(self):
        self.assertAlmostEqual(self.wait(("approved", 10, {}), ("approved", 1500, {})), 600, delta=1)
        self.assertEqual(self.wait(("approved", 321, {}), ("draft", 5, {}), ("published", 5, {})), 0)

    def test_waits_for_a_retry_time(self):
        retry = (NOW + dt.timedelta(minutes=60)).isoformat()
        self.assertAlmostEqual(self.wait(("approved", -5, {"retry_after": retry})), 3600, delta=1)

    def test_does_not_hold_up_a_due_post(self):
        self.assertEqual(self.wait(("approved", -5, {}), ("approved", 10, {})), 0)


if __name__ == "__main__":
    unittest.main()
