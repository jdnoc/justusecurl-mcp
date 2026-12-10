import test from 'node:test';
import assert from 'node:assert/strict';
import { JustUseCurl, JustUseCurlError } from '../src/index.js';

test('fetch sends Bearer key and captures billing metadata headers', async () => {
  let reqUrl;
  let reqHeaders;
  const client = new JustUseCurl({
    apiKey: 'juc_live_abc',
    fetchImpl: async (url, init) => {
      reqUrl = url;
      reqHeaders = init.headers;
      return new Response(JSON.stringify({ status: 200, content: '# Demo' }), {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'x-justusecurl-records': '1',
          'x-justusecurl-cost-usd': '0.001000',
          'x-justusecurl-balance-usd': '4.999000',
        },
      });
    },
  });

  const data = await client.fetch('https://example.com');
  assert.equal(reqUrl, 'https://api.justusecurl.com/v1/fetch');
  assert.equal(reqHeaders.Authorization, 'Bearer juc_live_abc');
  assert.equal(data.content, '# Demo');
  assert.equal(client.lastMeta.records, 1);
  assert.equal(client.lastMeta.costUsd, '0.001000');
});

test('trendsOverview works without an API key', async () => {
  const client = new JustUseCurl({
    apiKey: '',
    fetchImpl: async (_url, init) => {
      assert.equal(init.headers.Authorization, undefined);
      return new Response(JSON.stringify({ total_metric_rows: 1763 }), { status: 200 });
    },
  });
  const ov = await client.trendsOverview();
  assert.equal(ov.total_metric_rows, 1763);
});

test('paid method throws 401 without API key', async () => {
  const client = new JustUseCurl({ apiKey: '' });
  await assert.rejects(() => client.fetch('https://example.com'), (err) => err instanceof JustUseCurlError && err.status === 401);
});
