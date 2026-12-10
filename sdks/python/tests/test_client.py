import io
import json
import unittest
from email.message import Message

from justusecurl import JustUseCurl, JustUseCurlError


class FakeResponse:
    def __init__(self, body: dict, status: int = 200, headers: dict[str, str] | None = None) -> None:
        self._raw = json.dumps(body).encode("utf-8")
        self.status = status
        msg = Message()
        for k, v in (headers or {}).items():
            msg[k] = v
        self.headers = msg

    def read(self) -> bytes:
        return self._raw

    def __enter__(self) -> "FakeResponse":
        return self

    def __exit__(self, *args) -> None:
        return None


class TestJustUseCurlPythonSDK(unittest.TestCase):
    def test_fetch_sets_auth_and_parses_billing_headers(self) -> None:
        captured = {}

        def fake_opener(req, timeout=None):
            captured["url"] = req.full_url
            captured["auth"] = req.get_header("Authorization")
            captured["body"] = json.loads(req.data.decode("utf-8"))
            return FakeResponse(
                {"status": 200, "content": "# Hello"},
                headers={"X-JustUseCurl-Records": "1", "X-JustUseCurl-Cost-Usd": "0.001000", "X-JustUseCurl-Balance-Usd": "4.999000"},
            )

        client = JustUseCurl("juc_live_demo", opener=fake_opener)
        res = client.fetch("https://example.com")
        self.assertEqual(res["content"], "# Hello")
        self.assertEqual(captured["url"], "https://api.justusecurl.com/v1/fetch")
        self.assertEqual(captured["auth"], "Bearer juc_live_demo")
        self.assertEqual(client.last_meta.records, 1)
        self.assertEqual(client.last_meta.cost_usd, "0.001000")

    def test_free_trends_requires_no_key(self) -> None:
        def fake_opener(req, timeout=None):
            self.assertIsNone(req.get_header("Authorization"))
            return FakeResponse({"total_metric_rows": 1763})

        client = JustUseCurl("", opener=fake_opener)
        res = client.trends_overview()
        self.assertEqual(res["total_metric_rows"], 1763)

    def test_paid_call_without_key_raises(self) -> None:
        client = JustUseCurl("")
        with self.assertRaises(JustUseCurlError) as ctx:
            client.fetch("https://example.com")
        self.assertEqual(ctx.exception.status, 401)


if __name__ == "__main__":
    unittest.main()
