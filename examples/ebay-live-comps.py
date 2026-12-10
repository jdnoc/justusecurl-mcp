#!/usr/bin/env python3
"""Fetch recent eBay Live sold comps and compute quick price statistics.

Usage:
  export JUSTUSECURL_API_KEY="juc_live_..."
  python3 examples/ebay-live-comps.py "pokemon" 25
"""

import json
import os
import statistics
import sys
import urllib.parse
import urllib.request

API_KEY = os.environ.get("JUSTUSECURL_API_KEY", "").strip()
if not API_KEY:
    raise SystemExit("Set JUSTUSECURL_API_KEY (free $0.50 trial at https://justusecurl.com/account/)")

query = sys.argv[1] if len(sys.argv) > 1 else "pokemon"
limit = int(sys.argv[2]) if len(sys.argv) > 2 else 25
url = f"https://api.justusecurl.com/v1/ebay-live/sales?q={urllib.parse.quote(query)}&limit={limit}"

req = urllib.request.Request(url, headers={"Authorization": f"Bearer {API_KEY}", "Accept": "application/json"})
with urllib.request.urlopen(req, timeout=30) as resp:
    data = json.loads(resp.read().decode("utf-8"))
    cost = resp.headers.get("X-JustUseCurl-Cost-Usd", "0")

sales = data.get("sales") or []
prices = [float(s["price_amount"]) for s in sales if s.get("price_amount") is not None]
print(f"Query: {query!r} | Sales returned: {len(sales)} | Cost: ${cost}")
if prices:
    print(f"Min: ${min(prices):,.2f} | Median: ${statistics.median(prices):,.2f} | Max: ${max(prices):,.2f}\n")
for s in sales[:10]:
    print(f"- ${float(s.get('price_amount') or 0):>8,.2f}  [{s.get('sale_type', '')}]  {str(s.get('title', ''))[:72]}")
