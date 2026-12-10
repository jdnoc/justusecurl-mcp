export interface ResponseMeta {
  status: number;
  records: number | null;
  costUsd: string | null;
  balanceUsd: string | null;
}

export interface JustUseCurlOptions {
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
  maxRetries?: number;
  fetchImpl?: typeof globalThis.fetch;
}

export class JustUseCurlError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown);
}

export class JustUseCurl {
  apiKey: string;
  baseUrl: string;
  lastMeta: ResponseMeta | null;
  constructor(options?: JustUseCurlOptions);

  fetch(url: string, opts?: { format?: 'markdown' | 'text' | 'html'; mode?: 'auto' | 'direct'; selectors?: Record<string, string>; maxBytes?: number }): Promise<any>;
  search(q: string, opts?: { engines?: Array<'bing' | 'ddg'>; maxResults?: number; fetchContent?: boolean }): Promise<any>;
  youtubeVideo(id: string, opts?: { lang?: string }): Promise<any>;
  youtubeSearch(q: string, opts?: { limit?: number }): Promise<any>;
  youtubePlaylist(id: string, opts?: { limit?: number }): Promise<any>;
  youtubeChannel(id: string, opts?: { limit?: number }): Promise<any>;
  redditExtract(url: string): Promise<any>;
  redditSearch(q: string, opts?: { subreddit?: string; sort?: string; limit?: number }): Promise<any>;
  redditFeed(subreddit: string, opts?: { sort?: string; limit?: number }): Promise<any>;
  amazonProduct(asin: string): Promise<any>;
  amazonSearch(query: string, opts?: { pages?: number }): Promise<any>;
  walmartRun(seedValue: string, opts?: { seedType?: 'brand' | 'seller' | 'url'; maxItems?: number; sellerContact?: boolean; wait?: number }): Promise<any>;
  targetSearch(query: string, opts?: { limit?: number; storeId?: string; sort?: string }): Promise<any>;
  targetProduct(tcin: string, opts?: { storeId?: string }): Promise<any>;
  shopifyProducts(store: string, opts?: { collection?: string; maxProducts?: number; includeVariants?: boolean }): Promise<any>;
  shopifyCollections(store: string, opts?: { limit?: number }): Promise<any>;
  linkedinJobs(query: string, opts?: { location?: string; workType?: string; maxResults?: number; includeDetails?: boolean }): Promise<any>;
  indeedJobs(q: string, opts?: { l?: string; country?: string; remote?: boolean; maxResults?: number }): Promise<any>;
  redfinSearch(location: string, opts?: { status?: 'sold' | 'for_sale' | 'coming_soon'; soldWithinDays?: number; limit?: number }): Promise<any>;
  zillowSearch(location: string, opts?: { status?: 'for_sale' | 'rentals' | 'sold'; maxResults?: number; maxPages?: number }): Promise<any>;
  airbnbSearch(location: string, opts?: { adults?: number; maxResults?: number; currency?: string }): Promise<any>;
  tiktokProfile(username: string): Promise<any>;
  appstoreReviews(id: string, opts?: { store?: 'ios' | 'android'; country?: string; limit?: number }): Promise<any>;
  appstoreSearch(q: string, opts?: { store?: 'ios' | 'android'; country?: string; limit?: number }): Promise<any>;
  secCompany(ticker: string, opts?: { cik?: string; form?: string; limit?: number; includeFinancials?: boolean }): Promise<any>;
  secSearch(q: string, opts?: { form?: string; startDate?: string; endDate?: string; limit?: number }): Promise<any>;
  pdfToMarkdown(url: string, opts?: { pdfBase64?: string; filename?: string; maxPages?: number }): Promise<any>;
  substackPosts(publication: string, opts?: { sort?: 'new' | 'top'; search?: string; before?: string; limit?: number }): Promise<any>;
  substackPost(urlOrPub: string, opts?: { slug?: string }): Promise<any>;
  craigslistSearch(city: string, opts?: { category?: string; q?: string; minPrice?: number; maxPrice?: number; hasImage?: boolean; sort?: string; limit?: number }): Promise<any>;
  goodreadsSearch(q: string, opts?: { limit?: number }): Promise<any>;
  goodreadsBook(idOrUrl: string): Promise<any>;
  podcastsSearch(q: string, opts?: { country?: string; limit?: number }): Promise<any>;
  podcastsEpisodes(idOrFeedUrl: string, opts?: { limit?: number; includeTranscript?: boolean }): Promise<any>;
  trendsOverview(): Promise<any>;
  trendsSeries(series: string, entity: string, opts?: { metric?: string; days?: number }): Promise<any>;
  trendsMovers(series: string, metric: string, opts?: { days?: number; limit?: number }): Promise<any>;
  trendsItems(source: string, item: string, opts?: { days?: number }): Promise<any>;
  status(): Promise<any>;
}
