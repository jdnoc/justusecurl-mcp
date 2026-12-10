# justusecurl MCP, SDKs & Official Plugins

Official Model Context Protocol (MCP) server, zero-dependency SDKs, Antigravity plugin, Claude Code plugin marketplace, and Python cookbooks for [justusecurl](https://justusecurl.com) — **103 structured live public web-data tools** (97 metered endpoints + 6 free zero-auth Historical Trends & AI Benchmarks tools) billed strictly per valid record (`$0.00` on errors or empty results).

## Connect Instantly (Remote Streamable HTTP + OAuth 2.1)

Point Claude, ChatGPT, Antigravity, Cursor, Windsurf, or any MCP client at:

```text
https://api.justusecurl.com/mcp
```

- **OAuth 2.1 (PKCE `S256` + Dynamic Client Registration):** Supported natively — connect and authorize with your justusecurl account.
- **API Key:** Or send `Authorization: Bearer juc_live_YOUR_KEY` (new verified accounts receive a `$0.50` free trial credit at https://justusecurl.com/account/?mode=signup).

## Claude Code Plugin

```text
/plugin marketplace add jdnoc/justusecurl-mcp
/plugin install justusecurl@justusecurl
```

## Local Stdio MCP (`@justusecurl/mcp`)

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

## Antigravity Plugin

Copy `plugins/antigravity/justusecurl/` into `~/.gemini/config/plugins/justusecurl/` and reload plugins. Includes `mcp_config.json`, `assets/logo.svg`, and the `justusecurl-web-data` skill.

## Repository Layout

| Path | Description |
| --- | --- |
| `packages/mcp/` | `@justusecurl/mcp` zero-dependency stdio bridge + `server.json` |
| `sdks/js/` | Official zero-dependency JavaScript/TypeScript SDK |
| `sdks/python/` | Official zero-dependency Python SDK |
| `sdks/n8n-nodes-justusecurl/` | Official n8n community node |
| `.claude-plugin/` + `.mcp.json` + `skills/` | Claude Code plugin & marketplace root |
| `plugins/antigravity/justusecurl/` | Antigravity plugin bundle |
| `examples/` | Runnable stdlib Python cookbooks (eBay Live comps, sportsbook vs. prediction-market edge, equity research brief, FY2026 H-1B sponsor scout) |

## Links

- Documentation: https://justusecurl.com/docs/
- MCP directory (103 tools): https://justusecurl.com/mcp/
- OpenAPI 3.0.3 JSON spec: https://justusecurl.com/openapi/justusecurl.openapi.json
- Pricing & free tools: https://justusecurl.com/pricing/
- Status: https://justusecurl.com/status/
