# justusecurl Python SDK

Official zero-dependency Python client for [api.justusecurl.com](https://justusecurl.com) — covering all 16 structured web-data APIs (URL to Markdown, YouTube, Reddit, LinkedIn, Indeed, Zillow, Redfin, Airbnb, Amazon, Walmart, Target, Shopify, TikTok, App Store, Bing/DDG) plus free zero-auth Historical Trends.

## Quickstart

```python
from justusecurl import JustUseCurl

client = JustUseCurl("juc_live_YOUR_KEY")  # or set JUSTUSECURL_API_KEY

# Convert any URL to clean LLM-ready Markdown ($1.00 / 1K pages)
page = client.fetch("https://example.com")
print(page["content"], client.last_meta)

# Recently closed US home sales
comps = client.redfin_search("Austin, TX", status="sold", sold_within_days=90)

# Free historical trend series (no API key needed)
anon = JustUseCurl()
trend = anon.trends_series("sold_homes", "austin-sold-homes", days=90)
```
