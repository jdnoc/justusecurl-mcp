# @justusecurl/mcp — Official justusecurl MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-jdnoc-justusecurl-mcp-6853f49e/badge.svg)](https://www.tensorblock.co/mcp/servers/github-jdnoc-justusecurl-mcp-6853f49e)

Give Claude, ChatGPT, Antigravity, Cursor, Windsurf, Codex, VS Code, or any Model Context Protocol (MCP) agent live access to **103 structured web-data tools** (97 live metered endpoints + 6 free zero-auth Historical Trends & AI Benchmarks tools) behind one prepaid API key or OAuth 2.1 login — billed strictly per valid record (`$0.00` on errors or empty results).

## Remote Streamable HTTP (Recommended — Zero Local Install)

Connect directly to:

```text
https://api.justusecurl.com/mcp
```

- **OAuth 2.1 (PKCE + Dynamic Client Registration):** Supported natively for Claude Connectors and ChatGPT Apps — just add `https://api.justusecurl.com/mcp` and sign in with your justusecurl account.
- **Bearer API Key:** Pass `Authorization: Bearer juc_live_YOUR_KEY` (get a free `$0.50` trial key at https://justusecurl.com/account/?mode=signup).

## Local Stdio Setup (Claude Desktop / Cursor / Windsurf)

```json
{
  "mcpServers": {
    "justusecurl": {
      "command": "npx",
      "args": ["-y", "@justusecurl/mcp"],
      "env": {
        "JUSTUSECURL_API_KEY": "juc_live_YOUR_KEY"
      }
    }
  }
}
```

## Tool Families (103 Tools)

- **Prediction Markets, Sports Odds & Finance:** Kalshi, Polymarket, PredictIt, Manifold & Metaculus search/arbitrage/history; 12-league pro sports scoreboards, standings, multi-book odds & vig-free sportsbook-vs-prediction-market edge scanner; Yahoo Finance quotes, OHLCV charts & search; SEC EDGAR XBRL filings
- **Live Commerce, Resale & E-Commerce:** eBay Live streams, room catalogs & sold comps; Facebook Marketplace active & sold listings; Poshmark active & sold; OfferUp; Reverb active & sold music gear; TCGplayer live market prices; Amazon, Walmart products & sellers, Target, Shopify, Craigslist
- **Search, Keywords, News & Trends:** Google Search SERP, Google News, Google Flights, Bing & DuckDuckGo Search, Google Trends (interest over time + trending breakout), Multi-Surface Keyword Intelligence
- **Ad Intelligence & Lead Enrichment:** Meta Ad Library, Google Ads Transparency Center, LinkedIn Ad Library, Google Maps Places (+ contact enrichment), Website Contact/Email/Tech Extractor, DNS Email Verifier, Company ATS Career-Site Jobs, Multi-Page Site Crawler, Web Reader (URL to Markdown), PDF to Markdown
- **Social, Reviews, Travel & Public Datasets:** YouTube transcripts & comments; Instagram profiles, posts, reels, hashtags & comments; Facebook public pages, posts & comments; Threads; LinkedIn companies, profiles & jobs; TikTok profiles, videos & hashtags; Reddit; Bluesky; Pinterest; Spotify; Trustpilot; App Store & Google Play; Booking.com; Zillow; Redfin; Airbnb; Substack; Goodreads; Podcasts; FY2026 H-1B LCA Salaries & Top Sponsors; USDA FoodData Central Nutrition
- **Free Zero-Auth Tools (No Key Needed):** `trends_overview`, `trends_series`, `trends_movers`, `benchmarks_leaderboard`, `benchmarks_compare`, `benchmarks_model`

## Links

- Setup guide & live tool list: https://justusecurl.com/mcp/
- API docs: https://justusecurl.com/docs/
- OpenAPI 3.0.3 JSON spec: https://justusecurl.com/openapi/justusecurl.openapi.json
- Live status: https://justusecurl.com/status/
- Public MCP & plugins repo: https://github.com/jdnoc/justusecurl-mcp
