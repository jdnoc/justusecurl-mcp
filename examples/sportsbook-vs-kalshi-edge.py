#!/usr/bin/env python3
"""Compare vig-free sportsbook consensus odds against Kalshi & Polymarket probabilities.

Usage:
  export JUSTUSECURL_API_KEY="juc_live_..."
  python3 examples/sportsbook-vs-kalshi-edge.py nba 1.0
"""

import json
import os
import sys
import urllib.parse
import urllib.request

API_KEY = os.environ.get("JUSTUSECURL_API_KEY", "").strip()
if not API_KEY:
    raise SystemExit("Set JUSTUSECURL_API_KEY (free $0.50 trial at https://justusecurl.com/account/)")

league = (sys.argv[1] if len(sys.argv) > 1 else "nba").lower()
min_edge = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
qs = urllib.parse.urlencode({"league": league, "min_edge_pct": min_edge, "limit": 20})
url = f"https://api.justusecurl.com/v1/sports/edge?{qs}"

req = urllib.request.Request(url, headers={"Authorization": f"Bearer {API_KEY}", "Accept": "application/json"})
with urllib.request.urlopen(req, timeout=40) as resp:
    data = json.loads(resp.read().decode("utf-8"))

print(
    f"League: {league.upper()} | Odds events: {data.get('odds_events_scanned', 0)} | "
    f"Prediction markets: {data.get('prediction_markets_scanned', 0)} | Matches: {data.get('count', 0)}\n"
)
for m in data.get("matches") or []:
    print(
        f"{m['edge_pct']:+5.2f}%  {m['direction']:<18}  "
        f"book={m['book_fair_prob_pct']:5.1f}% vs {m['exchange']}={m['exchange_prob_pct']:5.1f}%  "
        f"{m['team']} ({m['event']})"
    )
