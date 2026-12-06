import math
import os
import json
import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone

import numpy as np
import pandas as pd
from sqlalchemy import inspect as sa_inspect, text
from flask import Flask, request, jsonify, session, send_from_directory, send_file
from werkzeug.security import check_password_hash
from flask_session import Session
import yfinance as yf
import uuid

from models import db, User, Watchlist, TradePlan, TradeEntry
from analytics import (
    sanitize, num, series_to_list, sma, compute_indicators, build_signals, build_score,
    probability_range, backtest_sma50, performance,
)

# No catch-all static folder: only the routes below serve files, so source code,
# the database file and .git are never downloadable.
app = Flask(__name__, static_folder=None)

# Configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'sharepulse-super-secret-key')

# Handle Render's postgres:// -> postgresql:// dialect issue
db_url = os.environ.get('DATABASE_URL', 'sqlite:///sharepulse.db')
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

app.config['SQLALCHEMY_DATABASE_URI'] = db_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Session configuration for simple filesystem sessions
app.config['SESSION_TYPE'] = 'filesystem'
Session(app)

db.init_app(app)

def run_migrations():
    """Idempotent column additions that db.create_all() can't do (works on SQLite and PostgreSQL)."""
    wanted = {'trade_plans': [('stop_loss', 'FLOAT')]}
    insp = sa_inspect(db.engine)
    tables = set(insp.get_table_names())
    for table, columns in wanted.items():
        if table not in tables:
            continue
        existing = {c['name'] for c in insp.get_columns(table)}
        for name, coltype in columns:
            if name in existing:
                continue
            try:
                with db.engine.begin() as conn:
                    conn.execute(text(f'ALTER TABLE {table} ADD COLUMN {name} {coltype}'))
                print(f"Migration: added {table}.{name}", flush=True)
            except Exception as e:
                # Another worker may have added it concurrently; re-check before failing.
                if name not in {c['name'] for c in sa_inspect(db.engine).get_columns(table)}:
                    raise
                print(f"Migration: {table}.{name} already present ({e})", flush=True)


# Create any missing tables (e.g. trade_plans) on startup, then add any missing columns.
with app.app_context():
    db.create_all()
    run_migrations()

# -------------------------------------------------------------------
# Static File Routes
# -------------------------------------------------------------------
@app.route('/')
def index():
    return send_file('index.html')

@app.route('/guide')
def user_guide():
    return send_file('guide/index.html')

@app.route('/guide/img/<path:path>')
def guide_img(path):
    return send_from_directory('guide/img', path)

@app.route('/css/<path:path>')
def send_css(path):
    return send_from_directory('css', path)

@app.route('/js/<path:path>')
def send_js(path):
    return send_from_directory('js', path)

# -------------------------------------------------------------------
# Authentication Routes
# -------------------------------------------------------------------
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()
    if user and user.check_password(password):
        session['user_id'] = user.id
        return jsonify({'success': True, 'message': 'Login successful'})
    return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'success': True, 'message': 'Logout successful'})

@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    if 'user_id' in session:
        user = User.query.get(session['user_id'])
        if user:
            return jsonify({'authenticated': True, 'username': user.username})
    return jsonify({'authenticated': False})

# -------------------------------------------------------------------
# Helper: Require Authentication
# -------------------------------------------------------------------
def login_required(f):
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

# -------------------------------------------------------------------
# Watchlists API
# -------------------------------------------------------------------
@app.route('/api/watchlists', methods=['GET'])
@login_required
def get_watchlists():
    user_id = session['user_id']
    watchlists = Watchlist.query.filter_by(user_id=user_id).all()
    return jsonify([w.to_dict() for w in watchlists])

@app.route('/api/watchlists', methods=['POST'])
@login_required
def create_watchlist():
    user_id = session['user_id']
    data = request.json
    
    new_id = "wl_" + str(uuid.uuid4())[:8]
    new_wl = Watchlist(
        id=new_id,
        user_id=user_id,
        name=data.get('name', 'New Watchlist'),
        region=data.get('region', 'All'),
        is_default=False
    )
    new_wl.set_symbols(data.get('symbols', []))
    
    db.session.add(new_wl)
    db.session.commit()
    
    return jsonify({'success': True, 'watchlist': new_wl.to_dict()})

@app.route('/api/watchlists/<watchlist_id>', methods=['PUT'])
@login_required
def update_watchlist(watchlist_id):
    user_id = session['user_id']
    wl = Watchlist.query.filter_by(id=watchlist_id, user_id=user_id).first()
    if not wl:
        return jsonify({'success': False, 'message': 'Watchlist not found'}), 404
        
    data = request.json
    if 'name' in data:
        wl.name = data['name']
    if 'symbols' in data:
        wl.set_symbols(data['symbols'])
        
    db.session.commit()
    return jsonify({'success': True, 'watchlist': wl.to_dict()})

@app.route('/api/watchlists/<watchlist_id>', methods=['DELETE'])
@login_required
def delete_watchlist(watchlist_id):
    user_id = session['user_id']
    wl = Watchlist.query.filter_by(id=watchlist_id, user_id=user_id).first()
    if not wl:
        return jsonify({'success': False, 'message': 'Watchlist not found'}), 404
        
    if wl.is_default:
        return jsonify({'success': False, 'message': 'Cannot delete default watchlist'}), 400
        
    db.session.delete(wl)
    db.session.commit()
    return jsonify({'success': True})

# -------------------------------------------------------------------
# Trade Plans API (buy price / target sell / next target buy per share)
# -------------------------------------------------------------------
def _parse_price(value):
    """Return a positive float, or None for blank/invalid input."""
    if value is None or value == '':
        return None
    try:
        v = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"Invalid number: {value}")
    if not math.isfinite(v):
        raise ValueError(f"Invalid number: {value}")
    if v < 0:
        raise ValueError("Values cannot be negative")
    return v

@app.route('/api/tradeplans', methods=['GET'])
@login_required
def get_tradeplans():
    plans = TradePlan.query.filter_by(user_id=session['user_id']).all()
    return jsonify({p.symbol: p.to_dict() for p in plans})

@app.route('/api/tradeplans/<symbol>', methods=['PUT'])
@login_required
def save_tradeplan(symbol):
    user_id = session['user_id']
    symbol = symbol.strip().upper()
    data = request.json or {}
    try:
        buy_price = _parse_price(data.get('buyPrice'))
        quantity = _parse_price(data.get('quantity'))
        sell_price = _parse_price(data.get('sellPrice'))
        next_buy_price = _parse_price(data.get('nextBuyPrice'))
        stop_loss = _parse_price(data.get('stopLoss'))
    except ValueError as e:
        return jsonify({'success': False, 'message': str(e)}), 400

    plan = TradePlan.query.filter_by(user_id=user_id, symbol=symbol).first()
    if not plan:
        plan = TradePlan(user_id=user_id, symbol=symbol)
        db.session.add(plan)
    plan.buy_price = buy_price
    plan.quantity = quantity
    plan.sell_price = sell_price
    plan.next_buy_price = next_buy_price
    plan.stop_loss = stop_loss
    plan.notes = (data.get('notes') or '').strip()[:1000]
    db.session.commit()
    return jsonify({'success': True, 'plan': plan.to_dict()})

@app.route('/api/tradeplans/<symbol>', methods=['DELETE'])
@login_required
def delete_tradeplan(symbol):
    plan = TradePlan.query.filter_by(user_id=session['user_id'], symbol=symbol.strip().upper()).first()
    if plan:
        db.session.delete(plan)
        db.session.commit()
    return jsonify({'success': True})

# -------------------------------------------------------------------
# Trade History API (past purchases and sales, one entry at a time)
# -------------------------------------------------------------------
MAX_TRADES_PER_SYMBOL = 500

def _trade_entries(user_id, symbol):
    return (TradeEntry.query.filter_by(user_id=user_id, symbol=symbol)
            .order_by(TradeEntry.trade_date.asc(), TradeEntry.id.asc()).all())

@app.route('/api/trades/<symbol>', methods=['GET'])
@login_required
def get_trades(symbol):
    symbol = symbol.strip().upper()
    return jsonify({'success': True, 'trades': [t.to_dict() for t in _trade_entries(session['user_id'], symbol)]})

@app.route('/api/trades/<symbol>', methods=['POST'])
@login_required
def add_trade(symbol):
    user_id = session['user_id']
    symbol = symbol.strip().upper()
    if not re.fullmatch(r'[A-Z0-9.\-&^=]{1,32}', symbol):
        return jsonify({'success': False, 'message': 'Invalid symbol'}), 400
    data = request.json or {}
    side = str(data.get('side') or '').strip().lower()
    if side not in ('buy', 'sell'):
        return jsonify({'success': False, 'message': 'Choose Buy or Sell'}), 400
    try:
        trade_date = date.fromisoformat(str(data.get('date') or ''))
    except ValueError:
        return jsonify({'success': False, 'message': 'Enter a valid date'}), 400
    # Allow one day of slack so "today" in any timezone is accepted.
    if trade_date > datetime.now(timezone.utc).date() + timedelta(days=1):
        return jsonify({'success': False, 'message': 'The date cannot be in the future'}), 400
    if trade_date.year < 1980:
        return jsonify({'success': False, 'message': 'Enter a valid date'}), 400
    try:
        price = _parse_price(data.get('price'))
        quantity = _parse_price(data.get('quantity'))
    except ValueError as e:
        return jsonify({'success': False, 'message': str(e)}), 400
    if not price or not quantity:
        return jsonify({'success': False, 'message': 'Price and quantity must be greater than zero'}), 400
    if TradeEntry.query.filter_by(user_id=user_id, symbol=symbol).count() >= MAX_TRADES_PER_SYMBOL:
        return jsonify({'success': False, 'message': f'Limit of {MAX_TRADES_PER_SYMBOL} entries per share reached'}), 400

    entry = TradeEntry(user_id=user_id, symbol=symbol, side=side, trade_date=trade_date,
                       price=price, quantity=quantity, notes=(data.get('notes') or '').strip()[:300])
    db.session.add(entry)
    db.session.commit()
    return jsonify({'success': True, 'trade': entry.to_dict(),
                    'trades': [t.to_dict() for t in _trade_entries(user_id, symbol)]})

@app.route('/api/trades/<symbol>/<int:trade_id>', methods=['DELETE'])
@login_required
def delete_trade(symbol, trade_id):
    user_id = session['user_id']
    symbol = symbol.strip().upper()
    entry = TradeEntry.query.filter_by(id=trade_id, user_id=user_id, symbol=symbol).first()
    if not entry:
        return jsonify({'success': False, 'message': 'Entry not found'}), 404
    db.session.delete(entry)
    db.session.commit()
    return jsonify({'success': True, 'trades': [t.to_dict() for t in _trade_entries(user_id, symbol)]})

# -------------------------------------------------------------------
# Market data helpers: small in-memory TTL cache around yfinance
# -------------------------------------------------------------------
_cache = {}
_cache_lock = threading.Lock()
_CACHE_MAX = 2000

TTL_QUOTE = 60
TTL_INDEX = 300
TTL_HISTORY = 300
TTL_INFO = 300
TTL_ANALYSIS = 900
TTL_NEWS = 900
TTL_DAILY = 900

SYMBOL_RE = re.compile(r'^[A-Za-z0-9.\-^=&_]{1,24}$')

INDICES = [
    ('NIFTY 50', '^NSEI'),
    ('SENSEX', '^BSESN'),
    ('NIFTY BANK', '^NSEBANK'),
    ('NASDAQ', '^IXIC'),
    ('S&P 500', '^GSPC'),
]


def cached(key, ttl, fn):
    """Return fn() memoised for ttl seconds. None results are not cached."""
    now = time.time()
    with _cache_lock:
        hit = _cache.get(key)
        if hit and hit[0] > now:
            return hit[1]
    value = fn()
    if value is not None:
        with _cache_lock:
            if len(_cache) >= _CACHE_MAX:
                for k in [k for k, (exp, _) in _cache.items() if exp <= now]:
                    _cache.pop(k, None)
                if len(_cache) >= _CACHE_MAX:
                    _cache.clear()
            _cache[key] = (now + ttl, value)
    return value


def ok(data):
    return jsonify({'success': True, 'data': sanitize(data)})


def fail(message, status):
    return jsonify({'success': False, 'message': message}), status


def clean_symbol(symbol):
    symbol = (symbol or '').strip().upper()
    return symbol if SYMBOL_RE.match(symbol) else None


def region_for(symbol):
    return "India 🇮🇳" if symbol.endswith(".NS") or symbol.endswith(".BO") else "Global 🌐"


def get_info(symbol):
    def fetch():
        try:
            info = yf.Ticker(symbol).info
        except Exception as e:
            print(f"info fetch failed for {symbol}: {e}", flush=True)
            return None
        return info if isinstance(info, dict) and len(info) > 1 else None
    return cached(('info', symbol), TTL_INFO, fetch)


def _merge_live_close(symbol, df):
    """Yahoo's daily bars often lag the live quote: the current session is either missing or present
    with a NaN close. Fill/append that session from the real regularMarketPrice of the same date."""
    info = get_info(symbol) or {}
    live, ts = num(info.get('regularMarketPrice'), None), info.get('regularMarketTime')
    if not live or not ts:
        return df
    tz = df.index.tz or 'UTC'
    live_day = pd.Timestamp(int(ts), unit='s', tz='UTC').tz_convert(tz).normalize()
    last_day = df.index[-1].normalize()
    if live_day == last_day and pd.isna(df['Close'].iloc[-1]):
        for col in ('Close', 'Open', 'High', 'Low'):
            if col in df and pd.isna(df[col].iloc[-1]):
                df.iloc[-1, df.columns.get_loc(col)] = live
    elif live_day > last_day:
        row = {c: np.nan for c in df.columns}
        row.update({'Close': live, 'Open': num(info.get('regularMarketOpen'), None) or live,
                    'High': num(info.get('regularMarketDayHigh'), None) or live,
                    'Low': num(info.get('regularMarketDayLow'), None) or live,
                    'Volume': num(info.get('regularMarketVolume'), None)})
        extra = pd.DataFrame([{c: row.get(c, np.nan) for c in df.columns}], index=pd.DatetimeIndex([live_day]))
        df = pd.concat([df, extra])
    return df


def _price_and_change(info):
    """(price, change, changePercent) from Yahoo quote fields. regularMarketChange is preferred: for some
    Indian indices regularMarketPreviousClose lags a day while regularMarketChange is correct."""
    price = num(info.get('regularMarketPrice') or info.get('currentPrice'), None)
    if not price:
        return None, None, None
    change = num(info.get('regularMarketChange'), None)
    if change is None:
        prev = num(info.get('regularMarketPreviousClose') or info.get('previousClose'), None)
        change = price - prev if prev else None
    prev = price - change if change is not None else None
    pct = change / prev * 100 if prev else None
    return price, change, pct


def get_daily(symbol, period):
    """Daily OHLCV with NaN closes removed. Yahoo often returns the current session's daily row
    with a NaN close; if so we fill it with the live regularMarketPrice for that same date."""
    def fetch():
        try:
            df = yf.Ticker(symbol).history(period=period, interval='1d', auto_adjust=True)
        except Exception as e:
            print(f"history fetch failed for {symbol}: {e}", flush=True)
            return None
        if df is None or df.empty or 'Close' not in df:
            return None
        df = _merge_live_close(symbol, df)
        df = df[df['Close'].notna() & (df['Close'] > 0)]
        return df if not df.empty else None
    return cached(('daily', symbol, period), TTL_DAILY, fetch)


def fetch_quote(symbol):
    """{price, change, changePercent, name} from Yahoo's quote fields, or None."""
    info = get_info(symbol) or {}
    price, change, pct = _price_and_change(info)
    name = info.get('shortName') or info.get('longName')
    if not price:
        try:
            fi = yf.Ticker(symbol).fast_info
            price = num(fi.get('lastPrice'), None)
            prev = num(fi.get('regularMarketPreviousClose') or fi.get('previousClose'), None)
            change = price - prev if price and prev else None
            pct = change / prev * 100 if change is not None else None
        except Exception:
            price = None
    if not price:
        return None
    return {'price': num(price), 'change': num(change), 'changePercent': num(pct), 'name': name}


def quote_cached(symbol, ttl=TTL_QUOTE, prefix='quote'):
    return cached((prefix, symbol), ttl, lambda: fetch_quote(symbol))


# -------------------------------------------------------------------
# Stock Data Proxy via yfinance
# -------------------------------------------------------------------
@app.route('/api/stock/<symbol>', methods=['GET'])
@login_required
def get_stock_data(symbol):
    symbol = clean_symbol(symbol)
    if not symbol:
        return fail('Invalid symbol', 400)
    try:
        info = get_info(symbol) or {}
        price, change, pct = _price_and_change(info)
        if not price:
            daily = get_daily(symbol, '1mo')
            if daily is None:
                return fail('No data found for symbol', 404)
            price = float(daily['Close'].iloc[-1])
            prev = float(daily['Close'].iloc[-2]) if len(daily) > 1 else None
            change = price - prev if prev else None
            pct = change / prev * 100 if prev else None
        stock_data = {
            'symbol': symbol,
            'name': info.get('shortName') or info.get('longName') or symbol,
            'region': region_for(symbol),
            'exchange': info.get('fullExchangeName') or info.get('exchange'),
            'sector': info.get('sector'),
            'price': num(price),
            'change': num(change),
            'changePercent': num(pct),
            'marketCap': num(info.get('marketCap'), 0),
            'currency': info.get('currency'),
            'pe': num(info.get('trailingPE')),
            'high52': num(info.get('fiftyTwoWeekHigh')),
            'low52': num(info.get('fiftyTwoWeekLow')),
            # yfinance>=0.2.5x reports dividendYield already in percent (0.41 == 0.41%)
            'divYield': num(info.get('dividendYield')),
            'beta': num(info.get('beta')),
        }
        return ok(stock_data)
    except Exception as e:
        print(f"Error fetching data for {symbol}: {e}", flush=True)
        return fail(f'Market data unavailable: {e}', 502)


@app.route('/api/quotes', methods=['GET'])
@login_required
def get_quotes():
    raw = [s for s in (request.args.get('symbols') or '').split(',') if s.strip()]
    symbols = []
    for s in raw:
        cs = clean_symbol(s)
        if cs and cs not in symbols:
            symbols.append(cs)
    if not symbols:
        return fail('No valid symbols given', 400)
    if len(symbols) > 30:
        return fail('Too many symbols (max 30)', 400)
    with ThreadPoolExecutor(max_workers=min(8, len(symbols))) as pool:
        results = list(pool.map(lambda s: _safe(quote_cached, s), symbols))
    return ok(dict(zip(symbols, results)))


def _safe(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except Exception as e:
        print(f"{fn.__name__}{args} failed: {e}", flush=True)
        return None


@app.route('/api/indices', methods=['GET'])
@login_required
def get_indices():
    def one(item):
        name, sym = item
        q = _safe(quote_cached, sym, TTL_INDEX, 'index')
        if not q:
            return None
        return {'name': name, 'symbol': sym, 'price': q['price'],
                'change': q['change'], 'changePercent': q['changePercent']}
    with ThreadPoolExecutor(max_workers=len(INDICES)) as pool:
        data = [r for r in pool.map(one, INDICES) if r]
    return ok(data)


HISTORY_RANGES = {
    # range: (fetch period, slice offset)
    '1M': ('2y', pd.DateOffset(months=1)),
    '6M': ('2y', pd.DateOffset(months=6)),
    '1Y': ('2y', pd.DateOffset(years=1)),
    '5Y': ('10y', pd.DateOffset(years=5)),
}


def build_history(symbol, rng):
    if rng in ('1D', '1W'):
        interval = '5m' if rng == '1D' else '30m'
        df = yf.Ticker(symbol).history(period='5d', interval=interval, auto_adjust=True)
        if df is None or df.empty:
            return None
        df = df[df['Close'].notna()]
        if df.empty:
            return None
        if rng == '1D':
            last_day = df.index[-1].date()
            df = df[[d.date() == last_day for d in df.index]]
        n = len(df)
        return {
            'symbol': symbol, 'range': rng, 'interval': interval,
            'labels': [ts.isoformat() for ts in df.index],
            'close': series_to_list(df['Close']),
            'volume': series_to_list(df['Volume'], 0) if 'Volume' in df else [None] * n,
            'sma50': [None] * n, 'sma200': [None] * n,
        }

    period, offset = HISTORY_RANGES[rng]
    daily = get_daily(symbol, period)
    if daily is None:
        return None
    df = pd.DataFrame({
        'Close': daily['Close'],
        'Volume': daily['Volume'] if 'Volume' in daily else np.nan,
        'sma50': sma(daily['Close'], 50),
        'sma200': sma(daily['Close'], 200),
    })
    df = df[df.index >= df.index[-1] - offset]
    interval = '1d'
    if rng == '5Y':
        df = df.assign(day=df.index)
        df = df.resample('W-FRI').agg({'Close': 'last', 'Volume': 'sum', 'sma50': 'last', 'sma200': 'last', 'day': 'last'})
        df = df[df['Close'].notna()].set_index('day')   # label each week by its last real trading day
        interval = '1wk'
    return {
        'symbol': symbol, 'range': rng, 'interval': interval,
        'labels': [ts.date().isoformat() for ts in df.index],
        'close': series_to_list(df['Close']),
        'volume': series_to_list(df['Volume'], 0),
        'sma50': series_to_list(df['sma50']),
        'sma200': series_to_list(df['sma200']),
    }


@app.route('/api/stock/<symbol>/history', methods=['GET'])
@login_required
def get_stock_history(symbol):
    symbol = clean_symbol(symbol)
    if not symbol:
        return fail('Invalid symbol', 400)
    rng = (request.args.get('range') or '1M').upper()
    if rng not in ('1D', '1W', '1M', '6M', '1Y', '5Y'):
        return fail('Invalid range (use 1D, 1W, 1M, 6M, 1Y or 5Y)', 400)
    try:
        data = cached(('history', symbol, rng), TTL_HISTORY, lambda: build_history(symbol, rng))
    except Exception as e:
        print(f"history error {symbol} {rng}: {e}", flush=True)
        return fail(f'Market data unavailable: {e}', 502)
    if not data:
        return fail('No price history found for symbol', 404)
    return ok(data)


def _pct(v):
    return num(v * 100) if v is not None else None


def build_fundamentals(info):
    info = info or {}
    dte = info.get('debtToEquity')
    return {
        'pe': num(info.get('trailingPE')),
        'forwardPe': num(info.get('forwardPE')),
        'pb': num(info.get('priceToBook')),
        'eps': num(info.get('trailingEps')),
        'earningsGrowthPct': _pct(num(info.get('earningsGrowth'), None)),
        'revenueGrowthPct': _pct(num(info.get('revenueGrowth'), None)),
        # Yahoo reports D/E as a percentage (e.g. 35.6 == 0.356x); returned here as a ratio.
        'debtToEquity': num(dte / 100.0) if num(dte) is not None else None,
        'roePct': _pct(num(info.get('returnOnEquity'), None)),
        'profitMarginPct': _pct(num(info.get('profitMargins'), None)),
        'dividendYieldPct': num(info.get('dividendYield')),
        'insiderHoldingPct': _pct(num(info.get('heldPercentInsiders'), None)),
        'sector': info.get('sector'),
        'industry': info.get('industry'),
        'marketCap': num(info.get('marketCap'), 0),
        'currency': info.get('currency'),
    }


def build_analysis(symbol):
    daily = get_daily(symbol, '5y')
    if daily is None or len(daily) < 30:
        return None
    price = float(daily['Close'].iloc[-1])
    indicators, ctx = compute_indicators(daily)
    return {
        'symbol': symbol,
        'price': num(price),
        'asOf': daily.index[-1].date().isoformat(),
        'indicators': indicators,
        'signals': build_signals(price, indicators, ctx),
        'score': build_score(price, indicators),
        'probabilityRange': probability_range(price, ctx['dailyVol'], 30),
        'backtest': backtest_sma50(daily['Close'], years=5),
        'fundamentals': build_fundamentals(get_info(symbol)),
        'performance': build_performance(symbol, daily['Close']),
    }


def build_performance(symbol, close):
    if region_for(symbol).startswith('India') or symbol in ('^NSEI', '^BSESN', '^NSEBANK'):
        bench_symbol, bench_name = '^NSEI', 'NIFTY 50'
    else:
        bench_symbol, bench_name = '^GSPC', 'S&P 500'
    bench = close if symbol == bench_symbol else None
    if bench is None:
        bench_df = _safe(get_daily, bench_symbol, '5y')   # cached TTL_DAILY (15 min)
        bench = bench_df['Close'] if bench_df is not None else None
    return performance(close, bench, bench_symbol, bench_name)


COMPARE_RANGES = {'1M': pd.DateOffset(months=1), '6M': pd.DateOffset(months=6), '1Y': pd.DateOffset(years=1),
                  '3Y': pd.DateOffset(years=3), '5Y': pd.DateOffset(years=5)}

def benchmark_for(symbol):
    if region_for(symbol).startswith('India') or symbol in ('^NSEI', '^BSESN', '^NSEBANK'):
        return '^NSEI', 'NIFTY 50'
    return '^GSPC', 'S&P 500'

def build_compare(symbol, rng):
    """Stock vs benchmark, both rebased to 100 at the start of the range ("growth of 100")."""
    df = get_daily(symbol, '5y')
    if df is None:
        return None
    stock = df['Close'].copy()
    stock.index = pd.to_datetime(stock.index.date)
    stock = stock.groupby(level=0).last()
    start = stock.index[-1] - COMPARE_RANGES[rng]
    stock = stock[stock.index >= start]
    if len(stock) < 2:
        return None

    bench_symbol, bench_name = benchmark_for(symbol)
    bench = None
    if bench_symbol != symbol:
        bdf = _safe(get_daily, bench_symbol, '5y')
        if bdf is not None:
            b = bdf['Close'].copy()
            b.index = pd.to_datetime(b.index.date)
            b = b.groupby(level=0).last()
            # Align to the stock's trading days; carry the last index close over market-holiday gaps.
            bench = b.reindex(b.index.union(stock.index)).ffill().reindex(stock.index)

    if rng in ('3Y', '5Y'):   # weekly points keep the payload small for long ranges
        keep = stock.groupby(stock.index.to_period('W')).tail(1).index
        stock = stock.loc[keep]
        bench = bench.loc[keep] if bench is not None else None

    def rebase(series):
        if series is None:
            return None
        first = series.dropna()
        if first.empty or first.iloc[0] <= 0:
            return None
        return [None if pd.isna(v) else round(float(v) / float(first.iloc[0]) * 100, 2) for v in series]

    stock_r = rebase(stock)
    bench_r = rebase(bench)
    return {
        'symbol': symbol, 'range': rng,
        'labels': [d.strftime('%Y-%m-%d') for d in stock.index],
        'stock': stock_r,
        'benchmark': {'symbol': bench_symbol, 'name': bench_name, 'values': bench_r},
        'stockEnd': stock_r[-1] if stock_r else None,
        'benchmarkEnd': next((v for v in reversed(bench_r or []) if v is not None), None),
    }

@app.route('/api/stock/<symbol>/compare', methods=['GET'])
@login_required
def get_stock_compare(symbol):
    symbol = clean_symbol(symbol)
    rng = (request.args.get('range') or '1Y').upper()
    if not symbol:
        return fail('Invalid symbol', 400)
    if rng not in COMPARE_RANGES:
        return fail('range must be one of ' + ', '.join(COMPARE_RANGES), 400)
    try:
        data = cached(('compare', symbol, rng), TTL_HISTORY, lambda: build_compare(symbol, rng))
    except Exception as e:
        print(f"compare error {symbol}: {e}", flush=True)
        return fail(f'Comparison failed: {e}', 502)
    if not data:
        return fail('Not enough price history for this range', 404)
    return ok(data)


@app.route('/api/stock/<symbol>/analysis', methods=['GET'])
@login_required
def get_stock_analysis(symbol):
    symbol = clean_symbol(symbol)
    if not symbol:
        return fail('Invalid symbol', 400)
    try:
        data = cached(('analysis', symbol), TTL_ANALYSIS, lambda: build_analysis(symbol))
    except Exception as e:
        print(f"analysis error {symbol}: {e}", flush=True)
        return fail(f'Analysis failed: {e}', 502)
    if not data:
        return fail('Not enough price history to analyse this symbol', 404)
    return ok(data)


def _iso_from_epoch(ts):
    try:
        return datetime.fromtimestamp(int(ts), tz=timezone.utc).isoformat()
    except Exception:
        return None


def _parse_news_item(item):
    if not isinstance(item, dict):
        return None
    content = item.get('content') if isinstance(item.get('content'), dict) else None
    if content:  # newer Yahoo format
        link = ((content.get('canonicalUrl') or {}).get('url')
                or (content.get('clickThroughUrl') or {}).get('url'))
        return {
            'title': content.get('title'),
            'publisher': (content.get('provider') or {}).get('displayName'),
            'link': link,
            'publishedAt': content.get('pubDate') or content.get('displayTime'),
        }
    return {
        'title': item.get('title'),
        'publisher': item.get('publisher'),
        'link': item.get('link'),
        'publishedAt': _iso_from_epoch(item.get('providerPublishTime')),
    }


def build_news(symbol):
    raw = []
    try:
        raw = yf.Ticker(symbol).get_news(count=10) or []
    except Exception as e:
        print(f"ticker news failed for {symbol}: {e}", flush=True)
    if not raw:
        # Yahoo search finds little for exchange-suffixed symbols (e.g. RELIANCE.NS), so fall back
        # to the company name ("Reliance Industries").
        info = get_info(symbol) or {}
        name = re.sub(r'[\s,]+(ltd|limited|inc|corp|corporation|plc|co)\.?$', '',
                      (info.get('longName') or info.get('shortName') or '').strip(), flags=re.I)
        for query in [symbol] + ([name] if name and name.upper() != symbol else []):
            try:
                raw = yf.Search(query, max_results=1, news_count=10).news or []
            except Exception as e:
                print(f"search news failed for {query}: {e}", flush=True)
                raw = []
            if raw:
                break
    items = []
    for it in raw:
        parsed = _parse_news_item(it)
        if parsed and parsed['title'] and parsed['link']:
            items.append(parsed)
        if len(items) >= 10:
            break
    return items


@app.route('/api/stock/<symbol>/news', methods=['GET'])
@login_required
def get_stock_news(symbol):
    symbol = clean_symbol(symbol)
    if not symbol:
        return fail('Invalid symbol', 400)
    # Empty results are not cached (cached() skips None), so a Yahoo hiccup is retried next time.
    data = cached(('news', symbol), TTL_NEWS, lambda: build_news(symbol) or None)
    return ok(data or [])

# -------------------------------------------------------------------
# AI explanation (Claude explains the REAL analysis in plain language)
# -------------------------------------------------------------------
import ai_explain

TTL_AI = 30 * 60

@app.route('/api/ai/status', methods=['GET'])
@login_required
def ai_status():
    return ok({'configured': ai_explain.is_configured(), 'model': ai_explain.MODEL})

@app.route('/api/stock/<symbol>/ai-explain', methods=['POST'])
@login_required
def ai_explain_stock(symbol):
    symbol = clean_symbol(symbol)
    if not symbol:
        return fail('Invalid symbol', 400)
    if not ai_explain.is_configured():
        return jsonify({'success': False, 'code': 'not_configured',
                        'message': 'AI explanation is not set up. Add ANTHROPIC_API_KEY to the server environment.'}), 503

    try:
        analysis = cached(('analysis', symbol), TTL_ANALYSIS, lambda: build_analysis(symbol))
    except Exception as e:
        return fail(f'Analysis failed: {e}', 502)
    if not analysis:
        return fail('Not enough price history to explain this symbol', 404)

    info = _safe(get_info, symbol) or {}
    stock = {'name': info.get('shortName') or info.get('longName'), 'currency': info.get('currency')}
    news = cached(('news', symbol), TTL_NEWS, lambda: build_news(symbol) or None) or []

    plan = None
    if (request.json or {}).get('includePlan'):
        p = TradePlan.query.filter_by(user_id=session['user_id'], symbol=symbol).first()
        if p:
            plan = {k: v for k, v in p.to_dict().items() if k not in ('symbol', 'updatedAt')}

    # Plan-specific explanations are cached per user+plan; plain ones are shared per symbol.
    key = ('ai', symbol, analysis.get('asOf'),
           json.dumps(plan, sort_keys=True) if plan else None,
           session['user_id'] if plan else None)
    try:
        result = cached(key, TTL_AI, lambda: ai_explain.explain(symbol, stock, analysis, news, plan))
    except ai_explain.NotConfigured:
        return jsonify({'success': False, 'code': 'not_configured', 'message': 'AI explanation is not set up.'}), 503
    except Exception as e:
        print(f"ai-explain error {symbol}: {e}", flush=True)
        return fail('The AI explanation could not be generated right now. Please try again later.', 502)

    return ok({**result, 'asOf': analysis.get('asOf'), 'includesPlan': plan is not None,
               'disclaimer': 'AI explanation of past data, not investment advice.'})

# -------------------------------------------------------------------
# Market News: public RSS headlines + per-watchlist share news and
# volatility-based scenario ranges (+ optional Claude outlook).
# Watchlists are read from the DB on every request, so any watchlist or
# share the user adds later is included automatically.
# -------------------------------------------------------------------
import news_feeds
from analytics import TRADING_DAYS

TTL_RSS = 12 * 60
MAX_NEWS_SYMBOLS = 30
_rss_lock = threading.Lock()

SCENARIO_HORIZONS = [('2W', '2 weeks', 10), ('1M', '1 month', 21), ('3M', '3 months', 63),
                     ('6M', '6 months', 126), ('1Y', '1 year', 252)]
SCENARIO_BASIS = ('Historical volatility, not a forecast: bear/bull are the ±1σ (about 68%) lognormal '
                  'bounds from the last year\'s daily moves, scaled by √(days/252). No drift assumed, '
                  'so the base case is today\'s price.')


def rss_snapshot():
    """All feeds, deduped and newest first. The lock stops parallel requests fetching twice."""
    with _rss_lock:
        return cached(('rss', 'all'), TTL_RSS, news_feeds.fetch_all)


def build_scenarios(analysis):
    """Bear/base/bull per horizon from the analysis' own price and annual volatility,
    using the same lognormal probability_range() as the 30-day likely range."""
    price = (analysis or {}).get('price')
    vol_pct = ((analysis or {}).get('indicators') or {}).get('volatilityAnnualPct')
    out = {'basis': SCENARIO_BASIS, 'volatilityAnnualPct': vol_pct, 'price': price, 'horizons': []}
    if not price or vol_pct is None:
        return out
    daily_vol = vol_pct / 100.0 / math.sqrt(TRADING_DAYS)
    for key, label, days in SCENARIO_HORIZONS:
        rng = probability_range(price, daily_vol, days)
        bear, bull = rng.get('low68'), rng.get('high68')
        out['horizons'].append({
            'key': key, 'label': label, 'tradingDays': days,
            'bear': bear, 'base': num(price), 'bull': bull,
            'bearPct': num((bear / price - 1) * 100) if bear else None,
            'bullPct': num((bull / price - 1) * 100) if bull else None,
        })
    return out


def _yahoo_headlines(symbol):
    raw = cached(('news', symbol), TTL_NEWS, lambda: build_news(symbol) or None) or []
    out = []
    for n in raw:
        link = news_feeds.safe_link(n.get('link'))
        if not link or not n.get('title'):
            continue
        out.append({'title': news_feeds.plain_text(n['title'], 300), 'link': link,
                    'source': n.get('publisher') or 'Yahoo Finance', 'publishedAt': n.get('publishedAt'),
                    'summary': '', 'via': 'yahoo'})
    return out


def build_share_news(symbol, rss_items):
    info = _safe(get_info, symbol) or {}
    name = info.get('longName') or info.get('shortName') or symbol
    try:
        analysis = cached(('analysis', symbol), TTL_ANALYSIS, lambda: build_analysis(symbol))
    except Exception as e:
        print(f"news analysis error {symbol}: {e}", flush=True)
        analysis = None
    keywords = news_feeds.company_keywords(symbol, info.get('longName') or info.get('shortName') or '')
    rss = [dict(it, via='rss') for it in news_feeds.match_items(rss_items, keywords, limit=12)]
    headlines = news_feeds.dedupe_sort((_safe(_yahoo_headlines, symbol) or []) + rss)[:10]
    return {
        'symbol': symbol,
        'name': name,
        'currency': info.get('currency') or (((analysis or {}).get('fundamentals') or {}).get('currency')),
        'region': region_for(symbol),
        'price': (analysis or {}).get('price'),
        'asOf': (analysis or {}).get('asOf'),
        'keywords': keywords,
        'headlines': headlines,
        'scenarios': build_scenarios(analysis),
        'score': {k: ((analysis or {}).get('score') or {}).get(k) for k in ('value', 'label')} if analysis else None,
        'analysisAvailable': analysis is not None,
        '_analysis': analysis,     # stripped before returning to the client
    }


def _user_watchlist_symbols(watchlist_id):
    """-> (watchlist, symbols, truncated) for the logged-in user, or (None, None, None)."""
    wl = Watchlist.query.filter_by(id=watchlist_id, user_id=session['user_id']).first()
    if not wl:
        return None, None, None
    symbols = []
    for s in wl.get_symbols() or []:
        cs = clean_symbol(s if isinstance(s, str) else '')
        if cs and cs not in symbols:
            symbols.append(cs)
    return wl, symbols[:MAX_NEWS_SYMBOLS], len(symbols) > MAX_NEWS_SYMBOLS


def build_watchlist_news(symbols):
    rss = _safe(rss_snapshot) or {'items': [], 'feeds': []}
    if not symbols:
        return [], rss
    with ThreadPoolExecutor(max_workers=min(8, len(symbols))) as pool:
        shares = list(pool.map(lambda s: _safe(build_share_news, s, rss['items']), symbols))
    return [sh or {'symbol': sym, 'name': sym, 'headlines': [], 'scenarios': {'basis': SCENARIO_BASIS, 'horizons': []},
                   'analysisAvailable': False, '_analysis': None}
            for sym, sh in zip(symbols, shares)], rss


def _feed_summary(rss):
    feeds = rss.get('feeds') or []
    return {'ok': sum(1 for f in feeds if f.get('ok')), 'total': len(feeds),
            'fetchedAt': rss.get('fetchedAt'), 'feeds': feeds}


def _market_headlines(items, region, limit):
    if region in ('India', 'Global'):
        return [i for i in items if i.get('region') == region][:limit]
    # "All": interleave so neither region crowds the other out.
    india = [i for i in items if i.get('region') == 'India']
    world = [i for i in items if i.get('region') == 'Global']
    merged = news_feeds.dedupe_sort(india[:(limit + 1) // 2] + world[:limit // 2])
    return merged[:limit]


@app.route('/api/news/market', methods=['GET'])
@login_required
def get_market_news():
    region = (request.args.get('region') or 'All').strip().title()
    if region not in ('All', 'India', 'Global'):
        return fail('region must be All, India or Global', 400)
    try:
        limit = max(1, min(int(request.args.get('limit') or 60), 200))
    except ValueError:
        return fail('limit must be a number', 400)
    rss = _safe(rss_snapshot)
    if not rss:
        return fail('News feeds are unavailable right now', 502)
    return ok({'region': region, 'headlines': _market_headlines(rss['items'], region, limit),
               'sources': _feed_summary(rss)})


@app.route('/api/news/watchlist/<watchlist_id>', methods=['GET'])
@login_required
def get_watchlist_news(watchlist_id):
    wl, symbols, truncated = _user_watchlist_symbols(watchlist_id)
    if wl is None:
        return fail('Watchlist not found', 404)
    shares, rss = build_watchlist_news(symbols)
    for sh in shares:
        sh.pop('_analysis', None)
    return ok({'watchlist': {'id': wl.id, 'name': wl.name}, 'symbols': symbols, 'truncated': truncated,
               'maxSymbols': MAX_NEWS_SYMBOLS, 'shares': shares, 'scenarioBasis': SCENARIO_BASIS,
               'sources': {k: v for k, v in _feed_summary(rss).items() if k != 'feeds'}})


@app.route('/api/news/watchlist/<watchlist_id>/outlook', methods=['POST'])
@login_required
def ai_watchlist_outlook(watchlist_id):
    wl, symbols, truncated = _user_watchlist_symbols(watchlist_id)
    if wl is None:
        return fail('Watchlist not found', 404)
    if not ai_explain.is_configured():
        return jsonify({'success': False, 'code': 'not_configured',
                        'message': 'AI outlook is not set up. Add ANTHROPIC_API_KEY to the server environment.'}), 503

    def generate():
        shares, rss = build_watchlist_news(symbols)
        market = _market_headlines(rss.get('items') or [], 'India', 15) + \
                 _market_headlines(rss.get('items') or [], 'Global', 15)
        return ai_explain.market_outlook(wl.name, market, shares)

    key = ('ai-outlook', session['user_id'], wl.id, tuple(sorted(symbols)))
    try:
        result = cached(key, TTL_AI, generate)
    except ai_explain.NotConfigured:
        return jsonify({'success': False, 'code': 'not_configured', 'message': 'AI outlook is not set up.'}), 503
    except Exception as e:
        print(f"ai-outlook error {watchlist_id}: {e}", flush=True)
        return fail('The AI outlook could not be generated right now. Please try again later.', 502)
    return ok({**result, 'watchlist': {'id': wl.id, 'name': wl.name}, 'symbols': symbols, 'truncated': truncated,
               'disclaimer': 'AI summary of news and historical-volatility ranges, not investment advice.'})


@app.route('/api/log_error', methods=['POST'])
def log_error():
    data = request.json
    print(f"FRONTEND ERROR: {data}", flush=True)
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
