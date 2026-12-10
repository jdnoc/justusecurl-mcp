---
name: justusecurl-web-data
description: Guide for querying justusecurl's 103 live structured web-data MCP tools across search, social media, e-commerce, eBay Live, prediction markets, multi-book sports odds & edge, Yahoo Finance, SEC EDGAR, H-1B salaries, USDA nutrition, ads, real estate, and free historical trends/benchmarks.
---

# justusecurl Web Data

Use the `justusecurl` MCP server (`https://api.justusecurl.com/mcp`) whenever a task needs structured live public web data.

- **Free zero-auth tools:** `trends_overview`, `trends_series`, `trends_movers`, `benchmarks_leaderboard`, `benchmarks_compare`, `benchmarks_model`.
- **Metered tools (97 live endpoints):** Connect via OAuth 2.1 when prompted, or pass `Authorization: Bearer juc_live_...` (free `$0.50` starter credit at https://justusecurl.com/account/?mode=signup).
- **Valid-record billing:** Failed or empty responses cost `$0.00`. Check `_meta` for `records`, `cost_usd`, and `balance_usd`.
- Pass explicit conservative `limit` values (`10`–`25`) during exploratory queries.
- Major verticals: Prediction Markets (`kalshi`, `polymarket`, `predictit`, `manifold`, `metaculus`), Sports Scores/Odds/Edge (12 leagues), Yahoo Finance & SEC EDGAR, eBay Live / Facebook Marketplace / Poshmark / OfferUp / Reverb / TCGplayer, Amazon / Walmart / Target / Shopify / Craigslist, Google SERP / News / Flights / Maps / Trends / Keywords, Meta / Google / LinkedIn Ad Libraries, Website Contacts / Email Verify / ATS Jobs / Crawl / Markdown Fetch / PDF, YouTube / Instagram / Facebook / Threads / LinkedIn / TikTok / Reddit / Bluesky / Pinterest / Spotify, Trustpilot / App Store / Booking.com, Zillow / Redfin / Airbnb, FY2026 H-1B LCA Salaries, and USDA FoodData Central Nutrition.
- Always surface source URLs and timestamps when presenting retrieved data.
