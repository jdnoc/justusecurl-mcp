from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Any, Callable


class JustUseCurlError(Exception):
    """Raised when api.justusecurl.com returns a non-2xx HTTP status."""

    def __init__(self, status: int, message: str, body: Any = None) -> None:
        super().__init__(f"HTTP {status}: {message}")
        self.status = status
        self.message = message
        self.body = body


@dataclass
class ResponseMeta:
    status: int
    records: int | None = None
    cost_usd: str | None = None
    balance_usd: str | None = None


class JustUseCurl:
    """Zero-dependency client for all 22+ justusecurl web-data APIs + free Historical Trends."""

    def __init__(
        self,
        api_key: str | None = None,
        *,
        base_url: str = "https://api.justusecurl.com",
        timeout: float = 65.0,
        max_retries: int = 2,
        opener: Callable[..., Any] | None = None,
    ) -> None:
        self.api_key = (api_key if api_key is not None else os.environ.get("JUSTUSECURL_API_KEY", "")).strip()
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.max_retries = max_retries
        self._opener = opener or urllib.request.urlopen
        self.last_meta: ResponseMeta | None = None

    def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: dict[str, Any] | None = None,
        auth_required: bool = True,
    ) -> dict[str, Any]:
        if auth_required and not self.api_key:
            raise JustUseCurlError(
                401,
                "Missing api_key. Pass JustUseCurl('juc_live_...') or set JUSTUSECURL_API_KEY. Free $0.50 trial at https://justusecurl.com/account/",
            )

        url = f"{self.base_url}{path}"
        if params:
            clean = {k: str(v) for k, v in params.items() if v is not None and v != ""}
            if clean:
                url = f"{url}?{urllib.parse.urlencode(clean)}"

        headers = {
            "Accept": "application/json",
            "User-Agent": "justusecurl-python/1.0.0",
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        data: bytes | None = None
        if json_body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(json_body).encode("utf-8")

        for attempt in range(self.max_retries + 1):
            req = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with self._opener(req, timeout=self.timeout) as resp:
                    raw = resp.read().decode("utf-8")
                    hdrs = resp.headers
                    recs = hdrs.get("X-JustUseCurl-Records")
                    self.last_meta = ResponseMeta(
                        status=getattr(resp, "status", 200),
                        records=int(recs) if recs and recs.isdigit() else None,
                        cost_usd=hdrs.get("X-JustUseCurl-Cost-Usd"),
                        balance_usd=hdrs.get("X-JustUseCurl-Balance-Usd"),
                    )
                    return json.loads(raw) if raw.strip() else {}
            except urllib.error.HTTPError as e:
                raw_err = e.read().decode("utf-8", errors="replace")
                parsed_err: Any = None
                try:
                    parsed_err = json.loads(raw_err)
                except Exception:
                    parsed_err = raw_err[:300]
                if e.code in (429, 502, 503, 504) and attempt < self.max_retries:
                    retry_after = e.headers.get("Retry-After") if e.headers else None
                    delay = float(retry_after) if retry_after and retry_after.replace(".", "", 1).isdigit() else (1.5 * (2**attempt))
                    time.sleep(min(delay, 15.0))
                    continue
                msg = parsed_err.get("error") if isinstance(parsed_err, dict) and parsed_err.get("error") else str(parsed_err)
                raise JustUseCurlError(e.code, str(msg), parsed_err) from None

        raise JustUseCurlError(0, "Request failed after retries")

    # --- Universal Web Reader (URL to Markdown) ---
    def fetch(self, url: str, *, format: str = "markdown", mode: str = "auto", selectors: dict[str, str] | None = None, max_bytes: int = 200000) -> dict[str, Any]:
        body: dict[str, Any] = {"url": url, "format": format, "mode": mode, "max_bytes": max_bytes}
        if selectors:
            body["selectors"] = selectors
        return self._request("POST", "/v1/fetch", json_body=body)

    # --- Search ---
    def search(self, q: str, *, engines: list[str] | None = None, max_results: int = 10, fetch_content: bool = False) -> dict[str, Any]:
        return self._request("POST", "/v1/search/queries", json_body={"q": q, "engines": engines or ["bing", "ddg"], "max_results": max_results, "fetch_content": fetch_content})

    # --- YouTube ---
    def youtube_video(self, video_id: str, *, lang: str = "en") -> dict[str, Any]:
        return self._request("GET", "/v1/youtube/video", params={"id": video_id, "lang": lang})

    def youtube_search(self, q: str, *, limit: int = 15) -> dict[str, Any]:
        return self._request("GET", "/v1/youtube/search", params={"q": q, "limit": limit})

    def youtube_playlist(self, playlist_id: str, *, limit: int = 25) -> dict[str, Any]:
        return self._request("GET", "/v1/youtube/playlist", params={"id": playlist_id, "limit": limit})

    def youtube_channel(self, handle_or_id: str, *, limit: int = 25) -> dict[str, Any]:
        return self._request("GET", "/v1/youtube/channel", params={"id": handle_or_id, "limit": limit})

    # --- Reddit ---
    def reddit_extract(self, url: str) -> dict[str, Any]:
        return self._request("GET", "/v1/reddit/extract", params={"url": url})

    def reddit_search(self, q: str, *, subreddit: str = "", sort: str = "relevance", limit: int = 25) -> dict[str, Any]:
        return self._request("GET", "/v1/reddit/search", params={"q": q, "subreddit": subreddit, "sort": sort, "limit": limit})

    def reddit_feed(self, subreddit: str, *, sort: str = "hot", limit: int = 25) -> dict[str, Any]:
        return self._request("GET", "/v1/reddit/feed", params={"subreddit": subreddit, "sort": sort, "limit": limit})

    # --- E-Commerce ---
    def amazon_product(self, asin: str) -> dict[str, Any]:
        return self._request("POST", "/v1/amazon/queries", json_body={"source": "amazon_product", "query": asin.upper(), "domain": "com", "parse": True})

    def amazon_search(self, query: str, *, pages: int = 1) -> dict[str, Any]:
        return self._request("POST", "/v1/amazon/queries", json_body={"source": "amazon_search", "query": query, "domain": "com", "start_page": 1, "pages": pages, "parse": True})

    def walmart_run(self, seed_value: str, *, seed_type: str = "brand", max_items: int = 25, seller_contact: bool = False, wait: int = 45) -> dict[str, Any]:
        return self._request(
            "POST",
            "/v1/walmart/runs",
            params={"wait": wait},
            json_body={
                "seeds": [{"type": seed_type, "value": seed_value}],
                "limits": {"max_items": max_items, "max_pages": 1},
                "fetch": {"seller_contact": seller_contact},
            },
        )

    def target_search(self, query: str, *, limit: int = 20, store_id: str = "3991", sort: str = "relevance") -> dict[str, Any]:
        return self._request("POST", "/v1/target/search", json_body={"query": query, "limit": limit, "store_id": store_id, "sort": sort})

    def target_product(self, tcin: str, *, store_id: str = "3991") -> dict[str, Any]:
        return self._request("GET", "/v1/target/product", params={"tcin": tcin, "store_id": store_id})

    def shopify_products(self, store: str, *, collection: str = "", max_products: int = 50, include_variants: bool = True) -> dict[str, Any]:
        return self._request("POST", "/v1/shopify/products", json_body={"store": store, "collection": collection, "max_products": max_products, "include_variants": include_variants})

    def shopify_collections(self, store: str, *, limit: int = 50) -> dict[str, Any]:
        return self._request("GET", "/v1/shopify/collections", params={"store": store, "limit": limit})

    # --- Jobs ---
    def linkedin_jobs(self, query: str, *, location: str = "United States", work_type: str = "", max_results: int = 25, include_details: bool = False) -> dict[str, Any]:
        return self._request("POST", "/v1/linkedin/search", json_body={"query": query, "location": location, "work_type": work_type, "max_results": max_results, "include_details": include_details})

    def indeed_jobs(self, q: str, *, l: str = "", country: str = "us", remote: bool = False, max_results: int = 25) -> dict[str, Any]:
        return self._request("POST", "/v1/indeed/search", json_body={"q": q, "l": l, "country": country, "remote": remote, "max_results": max_results, "expand_slices": False, "fetch_descriptions": False})

    # --- Real Estate ---
    def redfin_search(self, location: str, *, status: str = "sold", sold_within_days: int = 90, limit: int = 50) -> dict[str, Any]:
        return self._request("POST", "/v1/redfin/search", json_body={"location": location, "status": status, "sold_within_days": sold_within_days, "limit": limit})

    def zillow_search(self, location: str, *, status: str = "for_sale", max_results: int = 40, max_pages: int = 1) -> dict[str, Any]:
        return self._request("POST", "/v1/zillow/search", json_body={"location": location, "status": status, "max_results": max_results, "max_pages": max_pages, "fetch_details": False})

    def airbnb_search(self, location: str, *, adults: int = 2, max_results: int = 36, currency: str = "USD") -> dict[str, Any]:
        return self._request("POST", "/v1/airbnb/search", json_body={"location": location, "adults": adults, "max_results": max_results, "max_pages": 1, "currency": currency, "fetch_details": False})

    # --- Social & Mobile ---
    def tiktok_profile(self, username: str) -> dict[str, Any]:
        return self._request("GET", "/v1/tiktok/profile", params={"username": username.lstrip("@")})

    def appstore_reviews(self, app_id: str, *, store: str = "ios", country: str = "us", limit: int = 50) -> dict[str, Any]:
        return self._request("GET", "/v1/appstore/reviews", params={"id": app_id, "store": store, "country": country, "limit": limit})

    def appstore_search(self, q: str, *, store: str = "ios", country: str = "us", limit: int = 20) -> dict[str, Any]:
        return self._request("GET", "/v1/appstore/search", params={"q": q, "store": store, "country": country, "limit": limit})

    # --- Finance & Documents ---
    def sec_company(self, ticker: str = "", *, cik: str = "", form: str = "", limit: int = 20, include_financials: bool = True) -> dict[str, Any]:
        return self._request(
            "GET",
            "/v1/sec/company",
            params={"ticker": ticker, "cik": cik, "form": form, "limit": limit, "include_financials": str(include_financials).lower()},
        )

    def sec_search(self, q: str, *, form: str = "", start_date: str = "", end_date: str = "", limit: int = 20) -> dict[str, Any]:
        return self._request("GET", "/v1/sec/search", params={"q": q, "form": form, "start_date": start_date, "end_date": end_date, "limit": limit})

    def pdf_to_markdown(self, url: str = "", *, pdf_base64: str = "", filename: str = "", max_pages: int = 50) -> dict[str, Any]:
        body: dict[str, Any] = {"max_pages": max_pages}
        if pdf_base64:
            body["pdf_base64"] = pdf_base64
            if filename:
                body["filename"] = filename
        else:
            body["url"] = url
        return self._request("POST", "/v1/pdf", json_body=body)

    # --- Media, Local Listings, Books & Podcasts ---
    def substack_posts(self, publication: str, *, sort: str = "new", search: str = "", before: str = "", limit: int = 20) -> dict[str, Any]:
        return self._request("GET", "/v1/substack/posts", params={"publication": publication, "sort": sort, "search": search, "before": before, "limit": limit})

    def substack_post(self, url_or_pub: str, *, slug: str = "") -> dict[str, Any]:
        if slug:
            return self._request("GET", "/v1/substack/post", params={"publication": url_or_pub, "slug": slug})
        return self._request("GET", "/v1/substack/post", params={"url": url_or_pub})

    def craigslist_search(
        self,
        city: str,
        *,
        category: str = "sss",
        q: str = "",
        min_price: int | None = None,
        max_price: int | None = None,
        has_image: bool = False,
        sort: str = "",
        limit: int = 30,
    ) -> dict[str, Any]:
        return self._request(
            "GET",
            "/v1/craigslist/search",
            params={
                "city": city,
                "category": category,
                "q": q,
                "min_price": min_price,
                "max_price": max_price,
                "has_image": "true" if has_image else "",
                "sort": sort,
                "limit": limit,
            },
        )

    def goodreads_search(self, q: str, *, limit: int = 20) -> dict[str, Any]:
        return self._request("GET", "/v1/goodreads/search", params={"q": q, "limit": limit})

    def goodreads_book(self, id_or_url: str) -> dict[str, Any]:
        key = "url" if id_or_url.lower().startswith(("http://", "https://")) else "id"
        return self._request("GET", "/v1/goodreads/book", params={key: id_or_url})

    def podcasts_search(self, q: str, *, country: str = "us", limit: int = 15) -> dict[str, Any]:
        return self._request("GET", "/v1/podcasts/search", params={"q": q, "country": country, "limit": limit})

    def podcasts_episodes(self, id_or_feed_url: str, *, limit: int = 20, include_transcript: bool = False) -> dict[str, Any]:
        key = "feed_url" if id_or_feed_url.lower().startswith(("http://", "https://")) else "id"
        return self._request(
            "GET",
            "/v1/podcasts/episodes",
            params={key: id_or_feed_url, "limit": limit, "include_transcript": "true" if include_transcript else ""},
        )

    # --- Free Public Historical Trends & Status (Zero Auth Required) ---
    def trends_overview(self) -> dict[str, Any]:
        return self._request("GET", "/v1/trends/overview", auth_required=False)

    def trends_series(self, series: str, entity: str, *, metric: str = "", days: int = 90) -> dict[str, Any]:
        return self._request("GET", "/v1/trends/series", params={"series": series, "entity": entity, "metric": metric, "days": days}, auth_required=False)

    def trends_movers(self, series: str, metric: str, *, days: int = 30, limit: int = 20) -> dict[str, Any]:
        return self._request("GET", "/v1/trends/movers", params={"series": series, "metric": metric, "days": days, "limit": limit}, auth_required=False)

    def trends_items(self, source: str, item: str, *, days: int = 90) -> dict[str, Any]:
        return self._request("GET", "/v1/trends/items", params={"source": source, "item": item, "days": days}, auth_required=False)

    def status(self) -> dict[str, Any]:
        return self._request("GET", "/v1/status", auth_required=False)
