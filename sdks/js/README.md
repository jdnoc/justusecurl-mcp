# justusecurl JavaScript / TypeScript SDK

Official zero-dependency ESM + TypeScript SDK for [api.justusecurl.com](https://justusecurl.com) (Node 20+, Edge runtimes, Bun, Deno).

```js
import { JustUseCurl } from 'justusecurl';

const client = new JustUseCurl({ apiKey: process.env.JUSTUSECURL_API_KEY });

// Universal URL-to-Markdown Web Reader ($1.00 / 1K pages)
const page = await client.fetch('https://example.com');
console.log(page.content, client.lastMeta);

// Free Historical Trends (zero auth)
const trends = await new JustUseCurl().trendsSeries('sold_homes', 'austin-sold-homes');
```
