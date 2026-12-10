import type { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription, IDataObject, IHttpRequestOptions } from 'n8n-workflow';

export class JustUseCurl implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'justusecurl',
    name: 'justUseCurl',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Fetch live structured web data (URL to Markdown, YouTube, Reddit, Real Estate, Jobs, E-Commerce, Social & Historical Trends) via api.justusecurl.com',
    defaults: { name: 'justusecurl' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'justUseCurlApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        default: 'webReader',
        options: [
          { name: 'Web Reader (URL to Markdown)', value: 'webReader' },
          { name: 'Bing & DuckDuckGo Search', value: 'webSearch' },
          { name: 'YouTube Video Transcript', value: 'youtubeVideo' },
          { name: 'Reddit Thread Extract', value: 'redditExtract' },
          { name: 'Amazon Product (ASIN)', value: 'amazonProduct' },
          { name: 'Target Search', value: 'targetSearch' },
          { name: 'Shopify Store Products', value: 'shopifyProducts' },
          { name: 'LinkedIn Jobs Search', value: 'linkedinJobs' },
          { name: 'Indeed Jobs Search', value: 'indeedJobs' },
          { name: 'Redfin Sold Home Comps', value: 'redfinSold' },
          { name: 'Zillow Listings Search', value: 'zillowSearch' },
          { name: 'Airbnb Nightly Stays', value: 'airbnbSearch' },
          { name: 'TikTok Profile Metrics', value: 'tiktokProfile' },
          { name: 'App Store Reviews', value: 'appstoreReviews' },
          { name: 'Historical Trends Series (Free)', value: 'trendsSeries' },
        ],
      },
      {
        displayName: 'Target (URL, Query, Location, ASIN, Domain, Handle, or ID)',
        name: 'target',
        type: 'string',
        default: '',
        required: true,
        description: 'Primary target for the selected operation (e.g. URL for Web Reader, city for Redfin/Zillow/Airbnb, domain for Shopify, handle for TikTok, video ID for YouTube).',
      },
      {
        displayName: 'Secondary Parameter (Location / Series / Store)',
        name: 'secondary',
        type: 'string',
        default: '',
        description: 'Optional secondary value: Location for LinkedIn/Indeed, Series slug for Historical Trends (e.g. sold_homes), format for Web Reader (markdown/text/html), or status for Zillow (for_sale/rentals/sold).',
      },
      {
        displayName: 'Limit / Max Results',
        name: 'limit',
        type: 'number',
        default: 20,
        typeOptions: { minValue: 1, maxValue: 100 },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const creds = await this.getCredentials('justUseCurlApi');
    const baseUrl = String(creds.baseUrl || 'https://api.justusecurl.com').replace(/\/+$/, '');
    const out: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      const op = this.getNodeParameter('operation', i) as string;
      const target = String(this.getNodeParameter('target', i) || '').trim();
      const secondary = String(this.getNodeParameter('secondary', i) || '').trim();
      const limit = Number(this.getNodeParameter('limit', i)) || 20;

      let req: IHttpRequestOptions;
      switch (op) {
        case 'webReader':
          req = { method: 'POST', url: `${baseUrl}/v1/fetch`, body: { url: target, format: secondary || 'markdown', mode: 'auto' }, json: true };
          break;
        case 'webSearch':
          req = { method: 'POST', url: `${baseUrl}/v1/search/queries`, body: { q: target, engines: ['bing', 'ddg'], max_results: limit }, json: true };
          break;
        case 'youtubeVideo':
          req = { method: 'GET', url: `${baseUrl}/v1/youtube/video`, qs: { id: target, lang: secondary || 'en' }, json: true };
          break;
        case 'redditExtract':
          req = { method: 'GET', url: `${baseUrl}/v1/reddit/extract`, qs: { url: target }, json: true };
          break;
        case 'amazonProduct':
          req = { method: 'POST', url: `${baseUrl}/v1/amazon/queries`, body: { source: 'amazon_product', query: target.toUpperCase(), domain: 'com', parse: true }, json: true };
          break;
        case 'targetSearch':
          req = { method: 'POST', url: `${baseUrl}/v1/target/search`, body: { query: target, limit, store_id: secondary || '3991' }, json: true };
          break;
        case 'shopifyProducts':
          req = { method: 'POST', url: `${baseUrl}/v1/shopify/products`, body: { store: target, collection: secondary, max_products: limit }, json: true };
          break;
        case 'linkedinJobs':
          req = { method: 'POST', url: `${baseUrl}/v1/linkedin/search`, body: { query: target, location: secondary || 'United States', max_results: limit }, json: true };
          break;
        case 'indeedJobs':
          req = { method: 'POST', url: `${baseUrl}/v1/indeed/search`, body: { q: target, l: secondary, country: 'us', max_results: limit }, json: true };
          break;
        case 'redfinSold':
          req = { method: 'POST', url: `${baseUrl}/v1/redfin/search`, body: { location: target, status: secondary || 'sold', sold_within_days: 90, limit }, json: true };
          break;
        case 'zillowSearch':
          req = { method: 'POST', url: `${baseUrl}/v1/zillow/search`, body: { location: target, status: secondary || 'for_sale', max_results: limit, max_pages: 1 }, json: true };
          break;
        case 'airbnbSearch':
          req = { method: 'POST', url: `${baseUrl}/v1/airbnb/search`, body: { location: target, adults: 2, max_results: limit, max_pages: 1, currency: 'USD' }, json: true };
          break;
        case 'tiktokProfile':
          req = { method: 'GET', url: `${baseUrl}/v1/tiktok/profile`, qs: { username: target.replace(/^@/, '') }, json: true };
          break;
        case 'appstoreReviews':
          req = { method: 'GET', url: `${baseUrl}/v1/appstore/reviews`, qs: { id: target, store: secondary || 'ios', country: 'us', limit }, json: true };
          break;
        case 'trendsSeries':
          req = { method: 'GET', url: `${baseUrl}/v1/trends/series`, qs: { series: secondary || 'sold_homes', entity: target, days: 90 }, json: true };
          break;
        default:
          throw new Error(`Unsupported operation: ${op}`);
      }

      const data = await this.helpers.httpRequestWithAuthentication.call(this, 'justUseCurlApi', req);
      out.push({ json: (data && typeof data === 'object' ? data : { result: data }) as IDataObject, pairedItem: { item: i } });
    }

    return [out];
  }
}
