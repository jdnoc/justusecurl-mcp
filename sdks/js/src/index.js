export class JustUseCurlError extends Error {
  constructor(status, message, body = null) {
    super(`HTTP ${status}: ${message}`);
    this.name = 'JustUseCurlError';
    this.status = status;
    this.body = body;
  }
}

export class JustUseCurl {
  constructor({
    apiKey = process.env.JUSTUSECURL_API_KEY || '',
    baseUrl = 'https://api.justusecurl.com',
    timeoutMs = 65_000,
    maxRetries = 2,
    fetchImpl = globalThis.fetch,
  } = {}) {
    this.apiKey = String(apiKey || '').trim();
    this.baseUrl = String(baseUrl || 'https://api.justusecurl.com').replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
    this.maxRetries = maxRetries;
    this.fetchImpl = fetchImpl;
    this.lastMeta = null;
  }

  async _request(method, path, { params, body, authRequired = true } = {}) {
    if (authRequired && !this.apiKey) {
      throw new JustUseCurlError(
        401,
        'Missing apiKey. Pass new JustUseCurl({ apiKey: "juc_live_..." }) or set JUSTUSECURL_API_KEY. Free $0.50 trial at https://justusecurl.com/account/'
      );
    }

    const url = new URL(path, `${this.baseUrl}/`);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }
    }

    const headers = {
      Accept: 'application/json',
      'User-Agent': 'justusecurl-js/1.0.0',
    };
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`;
    const init = { method, headers, signal: AbortSignal.timeout(this.timeoutMs) };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const res = await this.fetchImpl(url.toString(), init);
      const raw = await res.text();
      let parsed = null;
      try { parsed = raw ? JSON.parse(raw) : {}; } catch { parsed = raw; }

      if (res.ok) {
        const recs = res.headers?.get?.('x-justusecurl-records');
        this.lastMeta = {
          status: res.status,
          records: recs != null ? Number(recs) : null,
          costUsd: res.headers?.get?.('x-justusecurl-cost-usd') || null,
          balanceUsd: res.headers?.get?.('x-justusecurl-balance-usd') || null,
        };
        return parsed;
      }

      if ([429, 502, 503, 504].includes(res.status) && attempt < this.maxRetries) {
        const ra = Number(res.headers?.get?.('retry-after'));
        const delayMs = Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 15_000) : 1500 * (2 ** attempt);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      const msg = (parsed && typeof parsed === 'object' && parsed.error) ? parsed.error : String(parsed).slice(0, 300);
      throw new JustUseCurlError(res.status, msg, parsed);
    }
  }

  fetch(url, { format = 'markdown', mode = 'auto', selectors, maxBytes = 200_000 } = {}) {
    const body = { url, format, mode, max_bytes: maxBytes };
    if (selectors) body.selectors = selectors;
    return this._request('POST', '/v1/fetch', { body });
  }

  search(q, { engines = ['bing', 'ddg'], maxResults = 10, fetchContent = false } = {}) {
    return this._request('POST', '/v1/search/queries', { body: { q, engines, max_results: maxResults, fetch_content: fetchContent } });
  }

  youtubeVideo(id, { lang = 'en' } = {}) { return this._request('GET', '/v1/youtube/video', { params: { id, lang } }); }
  youtubeSearch(q, { limit = 15 } = {}) { return this._request('GET', '/v1/youtube/search', { params: { q, limit } }); }
  youtubePlaylist(id, { limit = 25 } = {}) { return this._request('GET', '/v1/youtube/playlist', { params: { id, limit } }); }
  youtubeChannel(id, { limit = 25 } = {}) { return this._request('GET', '/v1/youtube/channel', { params: { id, limit } }); }

  redditExtract(url) { return this._request('GET', '/v1/reddit/extract', { params: { url } }); }
  redditSearch(q, { subreddit = '', sort = 'relevance', limit = 25 } = {}) { return this._request('GET', '/v1/reddit/search', { params: { q, subreddit, sort, limit } }); }
  redditFeed(subreddit, { sort = 'hot', limit = 25 } = {}) { return this._request('GET', '/v1/reddit/feed', { params: { subreddit, sort, limit } }); }

  amazonProduct(asin) { return this._request('POST', '/v1/amazon/queries', { body: { source: 'amazon_product', query: String(asin).toUpperCase(), domain: 'com', parse: true } }); }
  amazonSearch(query, { pages = 1 } = {}) { return this._request('POST', '/v1/amazon/queries', { body: { source: 'amazon_search', query, domain: 'com', start_page: 1, pages, parse: true } }); }
  walmartRun(seedValue, { seedType = 'brand', maxItems = 25, sellerContact = false, wait = 45 } = {}) {
    return this._request('POST', '/v1/walmart/runs', {
      params: { wait },
      body: { seeds: [{ type: seedType, value: seedValue }], limits: { max_items: maxItems, max_pages: 1 }, fetch: { seller_contact: sellerContact } },
    });
  }
  targetSearch(query, { limit = 20, storeId = '3991', sort = 'relevance' } = {}) {
    return this._request('POST', '/v1/target/search', { body: { query, limit, store_id: storeId, sort } });
  }
  targetProduct(tcin, { storeId = '3991' } = {}) { return this._request('GET', '/v1/target/product', { params: { tcin, store_id: storeId } }); }
  shopifyProducts(store, { collection = '', maxProducts = 50, includeVariants = true } = {}) {
    return this._request('POST', '/v1/shopify/products', { body: { store, collection, max_products: maxProducts, include_variants: includeVariants } });
  }
  shopifyCollections(store, { limit = 50 } = {}) { return this._request('GET', '/v1/shopify/collections', { params: { store, limit } }); }

  linkedinJobs(query, { location = 'United States', workType = '', maxResults = 25, includeDetails = false } = {}) {
    return this._request('POST', '/v1/linkedin/search', { body: { query, location, work_type: workType, max_results: maxResults, include_details: includeDetails } });
  }
  indeedJobs(q, { l = '', country = 'us', remote = false, maxResults = 25 } = {}) {
    return this._request('POST', '/v1/indeed/search', { body: { q, l, country, remote, max_results: maxResults, expand_slices: false, fetch_descriptions: false } });
  }

  redfinSearch(location, { status = 'sold', soldWithinDays = 90, limit = 50 } = {}) {
    return this._request('POST', '/v1/redfin/search', { body: { location, status, sold_within_days: soldWithinDays, limit } });
  }
  zillowSearch(location, { status = 'for_sale', maxResults = 40, maxPages = 1 } = {}) {
    return this._request('POST', '/v1/zillow/search', { body: { location, status, max_results: maxResults, max_pages: maxPages, fetch_details: false } });
  }
  airbnbSearch(location, { adults = 2, maxResults = 36, currency = 'USD' } = {}) {
    return this._request('POST', '/v1/airbnb/search', { body: { location, adults, max_results: maxResults, max_pages: 1, currency, fetch_details: false } });
  }

  tiktokProfile(username) { return this._request('GET', '/v1/tiktok/profile', { params: { username: String(username).replace(/^@/, '') } }); }
  appstoreReviews(id, { store = 'ios', country = 'us', limit = 50 } = {}) { return this._request('GET', '/v1/appstore/reviews', { params: { id, store, country, limit } }); }
  appstoreSearch(q, { store = 'ios', country = 'us', limit = 20 } = {}) { return this._request('GET', '/v1/appstore/search', { params: { q, store, country, limit } }); }

  secCompany(ticker, { cik = '', form = '', limit = 20, includeFinancials = true } = {}) {
    return this._request('GET', '/v1/sec/company', { params: { ticker, cik, form, limit, include_financials: includeFinancials } });
  }
  secSearch(q, { form = '', startDate = '', endDate = '', limit = 20 } = {}) {
    return this._request('GET', '/v1/sec/search', { params: { q, form, start_date: startDate, end_date: endDate, limit } });
  }
  pdfToMarkdown(url, { pdfBase64 = '', filename = '', maxPages = 50 } = {}) {
    const body = { max_pages: maxPages };
    if (pdfBase64) { body.pdf_base64 = pdfBase64; if (filename) body.filename = filename; }
    else body.url = url;
    return this._request('POST', '/v1/pdf', { body });
  }

  substackPosts(publication, { sort = 'new', search = '', before = '', limit = 20 } = {}) {
    return this._request('GET', '/v1/substack/posts', { params: { publication, sort, search, before, limit } });
  }
  substackPost(urlOrPub, { slug = '' } = {}) {
    if (slug) return this._request('GET', '/v1/substack/post', { params: { publication: urlOrPub, slug } });
    return this._request('GET', '/v1/substack/post', { params: { url: urlOrPub } });
  }
  craigslistSearch(city, { category = 'sss', q = '', minPrice = '', maxPrice = '', hasImage = false, sort = '', limit = 30 } = {}) {
    return this._request('GET', '/v1/craigslist/search', {
      params: { city, category, q, min_price: minPrice, max_price: maxPrice, has_image: hasImage ? 'true' : '', sort, limit },
    });
  }
  goodreadsSearch(q, { limit = 20 } = {}) { return this._request('GET', '/v1/goodreads/search', { params: { q, limit } }); }
  goodreadsBook(idOrUrl) {
    const isUrl = /^https?:\/\//i.test(String(idOrUrl || ''));
    return this._request('GET', '/v1/goodreads/book', { params: isUrl ? { url: idOrUrl } : { id: idOrUrl } });
  }
  podcastsSearch(q, { country = 'us', limit = 15 } = {}) { return this._request('GET', '/v1/podcasts/search', { params: { q, country, limit } }); }
  podcastsEpisodes(idOrFeedUrl, { limit = 20, includeTranscript = false } = {}) {
    const isUrl = /^https?:\/\//i.test(String(idOrFeedUrl || ''));
    return this._request('GET', '/v1/podcasts/episodes', {
      params: { ...(isUrl ? { feed_url: idOrFeedUrl } : { id: idOrFeedUrl }), limit, include_transcript: includeTranscript ? 'true' : '' },
    });
  }

  // Free public Historical Trends & Status (no API key needed)
  trendsOverview() { return this._request('GET', '/v1/trends/overview', { authRequired: false }); }
  trendsSeries(series, entity, { metric = '', days = 90 } = {}) { return this._request('GET', '/v1/trends/series', { params: { series, entity, metric, days }, authRequired: false }); }
  trendsMovers(series, metric, { days = 30, limit = 20 } = {}) { return this._request('GET', '/v1/trends/movers', { params: { series, metric, days, limit }, authRequired: false }); }
  trendsItems(source, item, { days = 90 } = {}) { return this._request('GET', '/v1/trends/items', { params: { source, item, days }, authRequired: false }); }
  status() { return this._request('GET', '/v1/status', { authRequired: false }); }
}
