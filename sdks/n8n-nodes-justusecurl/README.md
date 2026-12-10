# n8n-nodes-justusecurl

Official n8n community node for [justusecurl](https://justusecurl.com) — pull live URL-to-Markdown, YouTube transcripts, Reddit threads, Redfin/Zillow/Airbnb real estate data, LinkedIn/Indeed jobs, Amazon/Target/Shopify catalogs, TikTok profiles, App Store reviews, and free Historical Trends inside any n8n workflow.

## Installation

In n8n **Settings → Community Nodes → Install**, enter `n8n-nodes-justusecurl` (once published to npm), or connect any workflow directly using n8n's built-in **HTTP Request** or **MCP Client** node pointing at `https://api.justusecurl.com/mcp` with `Authorization: Bearer juc_live_YOUR_KEY`.
