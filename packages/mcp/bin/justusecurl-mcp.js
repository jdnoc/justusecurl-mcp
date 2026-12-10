#!/usr/bin/env node
import { startStdioBridge } from '../src/bridge.js';

const apiKey = (process.env.JUSTUSECURL_API_KEY || process.env.JUSTUSECURL_API_TOKEN || '').trim();
const endpoint = (process.env.JUSTUSECURL_MCP_URL || 'https://api.justusecurl.com/mcp').trim();

startStdioBridge({ apiKey, endpoint });
