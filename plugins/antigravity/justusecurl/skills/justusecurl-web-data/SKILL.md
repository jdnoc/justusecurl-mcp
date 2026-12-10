---
name: justusecurl-web-data
description: Guide for querying justusecurl's 103 live structured web-data MCP tools across search, social media, e-commerce, eBay Live, prediction markets, multi-book sports odds & edge, Yahoo Finance, SEC EDGAR, H-1B salaries, USDA nutrition, ads, real estate, and free historical trends/benchmarks.
---

# justusecurl Web Data

Use the `justusecurl` MCP server (`https://api.justusecurl.com/mcp`) whenever a task calls for structured live public web data rather than scraping raw HTML manually.

## Authentication & Billing

- **Free zero-auth tools (no API key required):** `trends_overview`, `trends_series`, `trends_movers`, `benchmarks_leaderboard`, `benchmarks_compare`, `benchmarks_model`.
- **Metered tools (97 live endpoints):** Connect via OAuth 2.1 when prompted, or supply `Authorization: Bearer juc_live_...` (new verified accounts include a `$0.50` trial credit at https://justusecurl.com/account/?mode=signup).
- **Valid-record billing:** Failed requests and empty responses cost `$0.00`. Response `_meta` includes `records`, `cost_usd`, and `balance_usd`.
- Pass explicit conservative `limit` values (for example `10`–`25`) during exploratory calls so results stay fast and readable inside the context window.

## Choosing the Right Tool Family

- **Prediction markets:** Kalshi, Polymarket, PredictIt, Manifold & Metaculus — use the `markets_*` tools to filter open contracts by volume, scan cross-venue arbitrage spreads, or query historical probability curves.
- **Sports scores, odds & edge:** Use `sports_*` across 12 leagues (`nfl`, `nba`, `mlb`, `nhl`, `ncaaf`, `ncaab`, `epl`, `ucl`, `mls`, `ufc`, `f1`, `pga`) to fetch live scoreboards, standings, multi-book moneylines, and vig-free sportsbook-vs-prediction-market edges.
- **Equities & filings:** Combine `yahoo_*` (quotes, OHLCV charts, symbol search) with `sec_*` (SEC EDGAR company facts and filing search).
- **Live commerce & resale comps:** Combine `ebay_live_*` (active rooms, hydrated room catalogs, archived sold comps) with `facebook_marketplace_*`, `poshmark_*`, `offerup_*`, `reverb_*` (active & sold music gear), and `tcgplayer_*` (trading card market prices).
- **Retail e-commerce:** Use `amazon_*`, `walmart_*`, `target_*`, `shopify_*`, and `craigslist_*` for catalog pricing, ratings, and availability.
- **Search, news, travel & trends:** Use `google_search`, `bing`/`ddg` search, `google_news_*`, `google_flights_*`, `google_trends_*`, and `keywords_*` for SERP intelligence, autocomplete ideas, and historical trends.
- **Ad libraries & lead enrichment:** Use `ads_meta`, `ads_google`, `ads_linkedin`, `gmaps_search`, `contacts_extract`, `email_verify`, `ats_jobs`, `crawl`, `fetch` (URL to clean Markdown), and `pdf` (PDF to Markdown).
- **Social media & reviews:** Use `youtube_*`, `instagram_*`, `facebook_*`, `threads_*`, `linkedin_*`, `tiktok_*`, `reddit_*`, `bluesky_*`, `pinterest_*`, `spotify_*`, `trustpilot_*`, `appstore_*`, `booking_*`, `substack_*`, `goodreads_*`, and `podcasts_*`.
- **Real estate & public datasets:** Use `zillow_*`, `redfin_*`, `airbnb_*`, `h1b_*` (FY2026 DOL OFLC H-1B LCA salaries & top sponsors), and `food_*` (USDA FoodData Central nutrition records).

## Best Practices

1. Inspect `_meta.http_status` when a call returns `isError: true`. On `401`, direct the user to reconnect via OAuth or create a key at https://justusecurl.com/account/. On `402`, note that the prepaid wallet balance is low.
2. Prefer structured domain endpoints (such as `ebay_live_*`, `yahoo_*`, `sec_*`, `reverb_*`) over generic `fetch` whenever a dedicated tool exists.
3. Combine public data points into concise tables with timestamps and source URLs so users can verify figures directly.
