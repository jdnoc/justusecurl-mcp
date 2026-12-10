import test from 'node:test';
import assert from 'node:assert/strict';
import { forwardJsonRpc } from '../src/bridge.js';

test('forwardJsonRpc sends Authorization header and returns JSON-RPC reply', async () => {
  let captured;
  const fakeFetch = async (url, init) => {
    captured = { url, init };
    return new Response(
      JSON.stringify({ jsonrpc: '2.0', id: 1, result: { tools: [{ name: 'web_reader' }] } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const out = await forwardJsonRpc(
    JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    { apiKey: 'juc_live_test123', fetchImpl: fakeFetch }
  );

  assert.equal(captured.url, 'https://api.justusecurl.com/mcp');
  assert.equal(captured.init.headers.Authorization, 'Bearer juc_live_test123');
  const parsed = JSON.parse(out);
  assert.equal(parsed.result.tools[0].name, 'web_reader');
});

test('forwardJsonRpc suppresses response on 202 notifications', async () => {
  const fakeFetch = async () => new Response('', { status: 202 });
  const out = await forwardJsonRpc(
    JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    { fetchImpl: fakeFetch }
  );
  assert.equal(out, null);
});
