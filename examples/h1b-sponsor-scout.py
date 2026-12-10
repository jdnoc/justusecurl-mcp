#!/usr/bin/env python3
"""Query FY2026 US DOL H-1B LCA salary disclosures and top sponsoring employers.

Usage:
  export JUSTUSECURL_API_KEY="juc_live_..."
  python3 examples/h1b-sponsor-scout.py "Software Engineer" "NY"
"""

import json
import os
import sys
import urllib.parse
import urllib.request

API_KEY = os.environ.get("JUSTUSECURL_API_KEY", "").strip()
if not API_KEY:
    raise SystemExit("Set JUSTUSECURL_API_KEY (free $0.50 trial at https://justusecurl.com/account/)")

title = sys.argv[1] if len(sys.argv) > 1 else "Software Engineer"
state = sys.argv[2] if len(sys.argv) > 2 else "NY"
qs = urllib.parse.urlencode({"title": title, "state": state, "limit": 10})
url = f"https://api.justusecurl.com/v1/h1b/search?{qs}"

req = urllib.request.Request(url, headers={"Authorization": f"Bearer {API_KEY}", "Accept": "application/json"})
with urllib.request.urlopen(req, timeout=30) as resp:
    data = json.loads(resp.read().decode("utf-8"))

summary = data.get("summary") or {}
print(f"Role: {title} ({state}) | Matched filings: {data.get('total', data.get('count', 0))}")
if summary:
    print(f"Median wage: ${summary.get('median_wage', 0):,.0f} | P75: ${summary.get('p75_wage', 0):,.0f}\n")
for row in (data.get("filings") or data.get("results") or [])[:10]:
    wage = row.get("annual_wage") or row.get("wage_annual") or row.get("wage") or 0
    print(f"- ${float(wage):>10,.0f}  {str(row.get('employer_name') or row.get('employer', ''))[:36]:<36}  {row.get('job_title', '')}")
