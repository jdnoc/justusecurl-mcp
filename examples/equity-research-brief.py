#!/usr/bin/env python3
"""Build a quick public equity snapshot combining Yahoo Finance quotes, SEC EDGAR, and Google News.

Usage:
  export JUSTUSECURL_API_KEY="juc_live_..."
  python3 examples/equity-research-brief.py NVDA
"""

import json
import os
import sys
import urllib.parse
import urllib.request

API_KEY = os.environ.get("JUSTUSECURL_API_KEY", "").strip()
if not API_KEY:
    raise SystemExit("Set JUSTUSECURL_API_KEY (free $0.50 trial at https://justusecurl.com/account/)")

symbol = (sys.argv[1] if len(sys.argv) > 1 else "NVDA").upper()


def get(path: str) -> dict:
    req = urllib.request.Request(
        f"https://api.justusecurl.com{path}",
        headers={"Authorization": f"Bearer {API_KEY}", "Accept": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


quote = get(f"/v1/yahoo/quote?symbols={urllib.parse.quote(symbol)}")
sec = get(f"/v1/sec/company?ticker={urllib.parse.quote(symbol)}")
news = get(f"/v1/google-news/search?q={urllib.parse.quote(symbol + ' stock')}&limit=5")

q_row = (quote.get("quotes") or [{}])[0]
print(f"=== {symbol}: {q_row.get('name') or sec.get('name', symbol)} ===")
print(f"Price: {q_row.get('price')} {q_row.get('currency', 'USD')} | Day change: {q_row.get('change_pct')}%")
print(f"SEC CIK: {sec.get('cik', 'n/a')} | Recent filings: {len(sec.get('recent_filings') or sec.get('filings') or [])}\n")
print("Latest headlines:")
for item in (news.get("articles") or news.get("items") or [])[:5]:
    print(f"- {item.get('title', '')} ({item.get('source', '')})")
