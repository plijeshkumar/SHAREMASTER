"""
Market news from public RSS/Atom feeds (India-heavy plus global), and helpers to find
headlines that mention a given company.

Every feed below was tested on 2026-12-05 with a plain browser User-Agent and returned
parseable XML with recent items. Feeds that failed or were stale at that time are listed
in FEEDS_EXCLUDED for reference. Results are fetched concurrently with short timeouts;
a failing feed only shows up in the per-feed status list, it never breaks the page.
"""
import html
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import requests
from dateutil import parser as dateparser
from lxml import etree

USER_AGENT = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
              "(KHTML, like Gecko) Chrome/124.0 Safari/537.36")
TIMEOUT = 6            # seconds per feed
MAX_ITEMS_PER_FEED = 40
MAX_AGE_DAYS = 14      # ignore stale items (some publishers leave old feeds online)
SUMMARY_CHARS = 240

IST = timezone(timedelta(hours=5, minutes=30))


def _f(fid, name, url, region, kind):
    return {'id': fid, 'name': name, 'url': url, 'region': region, 'kind': kind}


FEEDS = [
    # ---- India ----
    _f('et_markets', 'Economic Times – Markets', 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms', 'India', 'markets'),
    _f('et_economy', 'Economic Times – Economy', 'https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms', 'India', 'economy'),
    _f('et_industry', 'Economic Times – Industry', 'https://economictimes.indiatimes.com/industry/rssfeeds/13352306.cms', 'India', 'companies'),
    _f('et_tech', 'Economic Times – Tech', 'https://economictimes.indiatimes.com/tech/rssfeeds/13357270.cms', 'India', 'tech'),
    _f('et_commodities', 'Economic Times – Commodities', 'https://economictimes.indiatimes.com/markets/commodities/rssfeeds/1808152121.cms', 'India', 'commodities'),
    _f('et_ipo', 'Economic Times – IPOs', 'https://economictimes.indiatimes.com/markets/ipos/fpos/rssfeeds/14655708.cms', 'India', 'markets'),
    _f('mint_markets', 'Mint – Markets', 'https://www.livemint.com/rss/markets', 'India', 'markets'),
    _f('mint_companies', 'Mint – Companies', 'https://www.livemint.com/rss/companies', 'India', 'companies'),
    _f('mint_economy', 'Mint – Economy', 'https://www.livemint.com/rss/economy', 'India', 'economy'),
    _f('mint_tech', 'Mint – Technology', 'https://www.livemint.com/rss/technology', 'India', 'tech'),
    _f('hbl_markets', 'BusinessLine – Markets', 'https://www.thehindubusinessline.com/markets/feeder/default.rss', 'India', 'markets'),
    _f('hbl_economy', 'BusinessLine – Economy', 'https://www.thehindubusinessline.com/economy/feeder/default.rss', 'India', 'economy'),
    _f('hbl_companies', 'BusinessLine – Companies', 'https://www.thehindubusinessline.com/companies/feeder/default.rss', 'India', 'companies'),
    _f('hbl_commodities', 'BusinessLine – Commodities', 'https://www.thehindubusinessline.com/markets/commodities/feeder/default.rss', 'India', 'commodities'),
    _f('hindu_markets', 'The Hindu – Markets', 'https://www.thehindu.com/business/markets/feeder/default.rss', 'India', 'markets'),
    _f('ndtv_profit', 'NDTV Profit', 'https://feeds.feedburner.com/ndtvprofit-latest', 'India', 'markets'),
    _f('cnbctv18_market', 'CNBC-TV18 – Market', 'https://www.cnbctv18.com/commonfeeds/v1/cne/rss/market.xml', 'India', 'markets'),
    _f('cnbctv18_economy', 'CNBC-TV18 – Economy', 'https://www.cnbctv18.com/commonfeeds/v1/cne/rss/economy.xml', 'India', 'economy'),
    _f('cnbctv18_business', 'CNBC-TV18 – Business', 'https://www.cnbctv18.com/commonfeeds/v1/cne/rss/business.xml', 'India', 'companies'),
    _f('ie_business', 'Indian Express – Business', 'https://indianexpress.com/section/business/feed/', 'India', 'economy'),
    _f('rbi_press', 'RBI – Press releases', 'https://www.rbi.org.in/pressreleases_rss.xml', 'India', 'economy'),
    _f('sebi', 'SEBI – Updates', 'https://www.sebi.gov.in/sebirss.xml', 'India', 'markets'),
    # ---- Global ----
    _f('cnbc_top', 'CNBC – Top news', 'https://www.cnbc.com/id/100003114/device/rss/rss.html', 'Global', 'markets'),
    _f('cnbc_investing', 'CNBC – Investing', 'https://www.cnbc.com/id/15839069/device/rss/rss.html', 'Global', 'markets'),
    _f('cnbc_economy', 'CNBC – Economy', 'https://www.cnbc.com/id/20910258/device/rss/rss.html', 'Global', 'economy'),
    _f('cnbc_tech', 'CNBC – Technology', 'https://www.cnbc.com/id/19854910/device/rss/rss.html', 'Global', 'tech'),
    _f('mw_top', 'MarketWatch – Top stories', 'https://feeds.content.dowjones.io/public/rss/mw_topstories', 'Global', 'markets'),
    _f('nasdaq_markets', 'Nasdaq – Markets', 'https://www.nasdaq.com/feed/rssoutbound?category=Markets', 'Global', 'markets'),
    _f('nasdaq_earnings', 'Nasdaq – Earnings', 'https://www.nasdaq.com/feed/rssoutbound?category=Earnings', 'Global', 'companies'),
    _f('fed_press', 'US Federal Reserve – Press', 'https://www.federalreserve.gov/feeds/press_all.xml', 'Global', 'economy'),
    _f('ecb_press', 'European Central Bank – Press', 'https://www.ecb.europa.eu/rss/press.html', 'Global', 'economy'),
    _f('investing_news', 'Investing.com – Latest', 'https://www.investing.com/rss/news.rss', 'Global', 'markets'),
    _f('investing_economy', 'Investing.com – Economy', 'https://www.investing.com/rss/news_14.rss', 'Global', 'economy'),
    _f('investing_commodities', 'Investing.com – Commodities', 'https://www.investing.com/rss/commodities.rss', 'Global', 'commodities'),
    _f('bbc_business', 'BBC – Business', 'https://feeds.bbci.co.uk/news/business/rss.xml', 'Global', 'economy'),
    _f('guardian_business', 'The Guardian – Business', 'https://www.theguardian.com/business/rss', 'Global', 'economy'),
    _f('ft_markets', 'Financial Times – Markets', 'https://www.ft.com/markets?format=rss', 'Global', 'markets'),
    _f('oilprice', 'OilPrice.com', 'https://oilprice.com/rss/main', 'Global', 'commodities'),
    _f('techcrunch', 'TechCrunch', 'https://techcrunch.com/feed/', 'Global', 'tech'),
    _f('seekingalpha_currents', 'Seeking Alpha – Market currents', 'https://seekingalpha.com/market_currents.xml', 'Global', 'markets'),
]

# Tested 2026-12-05 and left out (kept for reference / re-testing later).
FEEDS_EXCLUDED = {
    'Moneycontrol (business/latestnews/marketreports/MCtopnews)': 'feeds respond but newest items are from 2024 or older',
    'Moneycontrol economy / buzzingstocks': 'HTTP 502',
    'Business Standard (markets/economy/companies/latest)': 'HTTP 403 for non-browser clients',
    'Financial Express (market/economy/feed)': 'returns an HTML page (or HTTP 410), not RSS',
    'NDTV Profit (ndtvprofit.com/feed)': 'HTTP 403 (the Feedburner feed above works)',
    'Yahoo Finance (news/rssindex, rss/topstories)': 'HTTP 404 / 429',
    'Reuters markets': 'HTTP 401',
    'Zee Business': 'HTTP 403',
    'Business Today': 'connection timed out',
    'PIB': 'feed is served in Hindi regardless of the language parameter',
    'WSJ Markets (feeds.a.dj.com), MarketWatch marketpulse/realtimeheadlines': 'stale (newest items from 2025)',
    'Kitco News': 'HTTP 404',
}

_XML_PARSER = etree.XMLParser(recover=True, resolve_entities=False, no_network=True, huge_tree=False)
_TAG_RE = re.compile(r'<[^>]+>')
_WS_RE = re.compile(r'\s+')


def _local(tag):
    return tag.rsplit('}', 1)[-1].lower() if isinstance(tag, str) else ''


def plain_text(value, limit=None):
    """HTML/entity-laden text -> short plain text. The front end still escapes it."""
    if not value:
        return ''
    text = html.unescape(str(value))
    text = _TAG_RE.sub(' ', text)
    text = html.unescape(text)            # double-escaped feeds
    text = _WS_RE.sub(' ', text).strip()
    if limit and len(text) > limit:
        text = text[:limit].rsplit(' ', 1)[0].rstrip(',;:.') + '…'
    return text


def safe_link(url):
    url = (url or '').strip()
    return url if re.match(r'^https?://', url, re.I) else None


def _parse_date(value, default_tz):
    if not value:
        return None
    try:
        dt = dateparser.parse(value.strip(), fuzzy=True)
    except (ValueError, OverflowError, TypeError):
        return None
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=default_tz)
    return dt.astimezone(timezone.utc)


def _child_text(el, *names):
    for child in el:
        if _local(child.tag) in names:
            txt = ' '.join(child.itertext()).strip()
            if txt:
                return txt
    return None


def _entry_link(el):
    for child in el:
        if _local(child.tag) != 'link':
            continue
        href = child.get('href')
        if href and child.get('rel', 'alternate') == 'alternate':
            return href
        if (child.text or '').strip():
            return child.text.strip()
    return _child_text(el, 'guid', 'id')


def parse_feed(content, feed):
    """RSS 2.0 / RSS 1.0 (RDF) / Atom bytes -> list of normalised items."""
    root = etree.fromstring(content, _XML_PARSER)
    if root is None:
        raise ValueError('not XML')
    default_tz = IST if feed['region'] == 'India' else timezone.utc
    cutoff = datetime.now(timezone.utc) - timedelta(days=MAX_AGE_DAYS)
    items = []
    for el in root.iter():
        if _local(el.tag) not in ('item', 'entry'):
            continue
        title = plain_text(_child_text(el, 'title'), 300)
        link = safe_link(_entry_link(el))
        if not title or not link:
            continue
        published = _parse_date(_child_text(el, 'pubdate', 'published', 'updated', 'date', 'issued'), default_tz)
        if published and published < cutoff:
            continue
        if published and published > datetime.now(timezone.utc) + timedelta(hours=2):
            published = None      # obviously wrong timestamps
        items.append({
            'title': title,
            'link': link,
            'source': feed['name'],
            'feedId': feed['id'],
            'region': feed['region'],
            'kind': feed['kind'],
            'publishedAt': published.isoformat() if published else None,
            'summary': plain_text(_child_text(el, 'description', 'summary', 'content', 'encoded'), SUMMARY_CHARS),
        })
        if len(items) >= MAX_ITEMS_PER_FEED:
            break
    if not items and not any(_local(e.tag) in ('rss', 'feed', 'rdf', 'channel') for e in root.iter()):
        raise ValueError('not an RSS/Atom feed')
    return items


def fetch_feed(feed):
    """-> (items, status). Never raises."""
    status = {'id': feed['id'], 'name': feed['name'], 'region': feed['region'], 'kind': feed['kind'],
              'ok': False, 'items': 0, 'error': None}
    try:
        r = requests.get(feed['url'], timeout=TIMEOUT, headers={
            'User-Agent': USER_AGENT,
            'Accept': 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5',
        })
        if r.status_code != 200:
            raise ValueError(f'HTTP {r.status_code}')
        items = parse_feed(r.content, feed)
        status.update(ok=True, items=len(items))
        return items, status
    except Exception as e:
        status['error'] = str(e)[:120]
        return [], status


def _norm_title(title):
    return re.sub(r'[^a-z0-9]+', '', title.lower())[:120]


def dedupe_sort(items):
    """Newest first; items without a date go last. Duplicate titles across feeds are dropped."""
    items = sorted(items, key=lambda i: i.get('publishedAt') or '', reverse=True)
    seen, out = set(), []
    for it in items:
        key = _norm_title(it['title'])
        if key and key not in seen:
            seen.add(key)
            out.append(it)
    return out


def fetch_all():
    """Fetch every feed concurrently -> {'items': [...deduped, newest first], 'feeds': [status...], 'fetchedAt'}."""
    with ThreadPoolExecutor(max_workers=12) as pool:
        results = list(pool.map(fetch_feed, FEEDS))
    items, statuses = [], []
    for its, st in results:
        items.extend(its)
        statuses.append(st)
    return {'items': dedupe_sort(items), 'feeds': statuses,
            'fetchedAt': datetime.now(timezone.utc).isoformat()}


# -------------------------------------------------------------------
# Company keyword matching
# -------------------------------------------------------------------
_SUFFIX_RE = re.compile(r'\b(limited|ltd|inc|incorporated|corp|corporation|plc|co|company|holdings?|group|'
                        r'the|n\.?v|s\.?a|ag|se|class [a-z]|common stock|ordinary shares)\b\.?', re.I)
# Words too generic to identify a company on their own.
GENERIC = {
    'india', 'indian', 'bank', 'banks', 'finance', 'financial', 'motors', 'motor', 'industries', 'industry',
    'technologies', 'technology', 'tech', 'services', 'service', 'power', 'energy', 'steel', 'oil', 'gas',
    'international', 'national', 'global', 'american', 'united', 'general', 'first', 'new', 'state', 'capital',
    'investment', 'investments', 'enterprises', 'systems', 'solutions', 'software', 'pharma', 'pharmaceuticals',
    'life', 'insurance', 'housing', 'infrastructure', 'infra', 'railway', 'railways', 'corporation', 'and', 'of',
    'hindustan', 'bharat', 'consumer', 'products', 'foods', 'chemicals', 'cement', 'auto', 'ports', 'green',
    'platforms', 'communications', 'networks', 'electric', 'electronics', 'trust', 'fund', 'etf', 'index',
    'shares', 'market', 'markets', 'stock', 'stocks', 'nifty', 'sensex', 'meta', 'block', 'target', 'gap',
}
# Group names shared by many listed companies: never used alone.
CONGLOMERATES = {'tata', 'adani', 'hdfc', 'icici', 'bajaj', 'mahindra', 'birla', 'aditya', 'jsw', 'godrej',
                 'reliance power', 'vedanta', 'jindal', 'murugappa', 'hinduja', 'sbi', 'lic'}
# Well-known aliases that cannot be derived from the name.
ALIASES = {
    'TCS': ['TCS', 'Tata Consultancy'],
    'TATAMOTORS': ['Tata Motors', 'JLR', 'Jaguar Land Rover'],
    'TMPV': ['Tata Motors', 'JLR', 'Jaguar Land Rover'],
    'INFY': ['Infosys'],
    'IRFC': ['IRFC', 'Indian Railway Finance'],
    'RELIANCE': ['Reliance Industries', 'RIL', 'Reliance Jio', 'Reliance Retail'],
    'HDFCBANK': ['HDFC Bank'],
    'ICICIBANK': ['ICICI Bank'],
    'SBIN': ['SBI', 'State Bank of India'],
    'LT': ['L&T', 'Larsen'],
    'M&M': ['Mahindra & Mahindra', 'M&M'],
    'BHARTIARTL': ['Bharti Airtel', 'Airtel'],
    'HINDUNILVR': ['Hindustan Unilever', 'HUL'],
    'NVDA': ['Nvidia'],
    'AAPL': ['Apple', 'iPhone'],
    'TSLA': ['Tesla'],
    'MSFT': ['Microsoft'],
    'AMZN': ['Amazon', 'AWS'],
    'GOOGL': ['Alphabet', 'Google'],
    'GOOG': ['Alphabet', 'Google'],
    'META': ['Meta Platforms', 'Facebook', 'Instagram', 'Zuckerberg'],
    'NFLX': ['Netflix'],
}


def company_keywords(symbol, name):
    """Distinctive phrases for headline matching, built generically from the name and symbol."""
    root = symbol.split('.')[0].lstrip('^').upper()
    kws = list(ALIASES.get(root, []))
    clean = _SUFFIX_RE.sub(' ', name or '')
    clean = re.sub(r'[^A-Za-z0-9&\'\- ]+', ' ', clean)
    words = [w for w in _WS_RE.split(clean.strip()) if w]
    if words:
        def distinctive(ws):   # a phrase made only of generic words ("Indian Railway") is too broad
            return any(w.lower() not in GENERIC for w in ws)
        if len(words) >= 2:
            for n in (3, 2):
                if len(words) >= n and distinctive(words[:n]):
                    kws.append(' '.join(words[:n]))
        elif len(words[0]) >= 4 and words[0].lower() not in GENERIC | CONGLOMERATES:
            kws.append(words[0])
        first = words[0]
        if (len(first) >= 4 and first.lower() not in GENERIC and first.lower() not in CONGLOMERATES
                and not first.isdigit()):
            kws.append(first)
    # The symbol root itself (e.g. IRFC, CUPID, NVDA) when it is word-like and not generic.
    if 3 <= len(root) <= 12 and root.isalpha() and root.lower() not in GENERIC | CONGLOMERATES:
        kws.append(root)
    out, seen = [], set()
    for k in kws:
        k = k.strip()
        if len(k) >= 2 and k.lower() not in seen and k.lower() not in GENERIC:
            seen.add(k.lower())
            out.append(k)
    return out


def keyword_matcher(keywords):
    """Compile keywords to one regex. Short all-caps acronyms (TCS, JLR, IRFC) match case-sensitively."""
    if not keywords:
        return None
    pats = []
    for k in keywords:
        body = re.escape(k).replace(r'\ ', r'\s+')
        if k.isupper() and len(k) <= 5:
            pats.append(r'(?<![A-Za-z0-9])' + body + r'(?![A-Za-z0-9])')
        else:
            pats.append(r'(?i:(?<![A-Za-z0-9])' + body + r'(?![A-Za-z0-9]))')
    return re.compile('|'.join(pats))


def match_items(items, keywords, limit=8):
    rx = keyword_matcher(keywords)
    if rx is None:
        return []
    out = []
    for it in items:
        if rx.search(it['title']) or rx.search(it.get('summary') or ''):
            out.append(it)
            if len(out) >= limit:
                break
    return out
