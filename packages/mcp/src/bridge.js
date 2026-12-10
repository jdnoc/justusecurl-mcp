import readline from 'node:readline';

/**
 * Lightweight zero-dependency MCP stdio <-> Streamable HTTP bridge.
 * Forwards newline-delimited JSON-RPC 2.0 messages to https://api.justusecurl.com/mcp.
 */
export async function forwardJsonRpc(rawLine, {
  endpoint = 'https://api.justusecurl.com/mcp',
  apiKey = '',
  fetchImpl = globalThis.fetch,
  timeoutMs = 95_000,
} = {}) {
  const trimmed = String(rawLine || '').trim();
  if (!trimmed) return null;

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return JSON.stringify({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Invalid JSON received on stdio' },
    });
  }

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'User-Agent': 'justusecurl-mcp-stdio/1.0.0',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const isNotification = parsed.id === undefined || parsed.id === null && String(parsed.method || '').startsWith('notifications/');

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(parsed),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (res.status === 202 || res.status === 204) {
      return null;
    }
    const text = await res.text();
    if (!text.trim()) {
      return null;
    }
    if (!res.ok) {
      if (isNotification) return null;
      return JSON.stringify({
        jsonrpc: '2.0',
        id: parsed.id ?? null,
        error: {
          code: -32000,
          message: `MCP endpoint returned HTTP ${res.status}: ${text.slice(0, 300)}`,
        },
      });
    }
    return text.trim();
  } catch (err) {
    if (isNotification) return null;
    return JSON.stringify({
      jsonrpc: '2.0',
      id: parsed.id ?? null,
      error: {
        code: -32001,
        message: `Failed reaching ${endpoint}: ${err?.message || String(err)}`,
      },
    });
  }
}

export function startStdioBridge({
  endpoint = 'https://api.justusecurl.com/mcp',
  apiKey = '',
  input = process.stdin,
  output = process.stdout,
  fetchImpl = globalThis.fetch,
} = {}) {
  const rl = readline.createInterface({ input, crlfDelay: Infinity });
  const pending = new Set();

  rl.on('line', (line) => {
    const task = forwardJsonRpc(line, { endpoint, apiKey, fetchImpl })
      .then((reply) => {
        if (reply) output.write(`${reply}\n`);
      })
      .finally(() => pending.delete(task));
    pending.add(task);
  });

  rl.on('close', () => {
    Promise.allSettled([...pending]).then(() => process.exit(0));
  });
}
