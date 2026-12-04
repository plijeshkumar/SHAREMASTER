"""Indicator, scoring, probability-range and backtest math for SharePulse.

Everything here works on real daily closes (pandas Series). Functions return
None for anything that cannot be computed from the available data — nothing
is ever guessed or fabricated.
"""
import math

import numpy as np
import pandas as pd

TRADING_DAYS = 252


# -------------------------------------------------------------------
# Generic helpers
# -------------------------------------------------------------------
def num(value, digits=2):
    """Convert to a rounded float, or None for missing/NaN/Infinity."""
    if value is None:
        return None
    try:
        v = float(value)
    except (TypeError, ValueError):
        return None
    if math.isnan(v) or math.isinf(v):
        return None
    return round(v, digits) if digits is not None else v


def sanitize(obj):
    """Recursively replace NaN/Infinity (incl. numpy scalars) with None so jsonify emits valid JSON."""
    if isinstance(obj, dict):
        return {k: sanitize(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [sanitize(v) for v in obj]
    if isinstance(obj, (bool, np.bool_)):
        return bool(obj)
    if isinstance(obj, (int, np.integer)):
        return int(obj)
    if isinstance(obj, (float, np.floating)):
        v = float(obj)
        return None if (math.isnan(v) or math.isinf(v)) else v
    return obj


def series_to_list(series, digits=2):
    return [num(v, digits) for v in series.tolist()]


# -------------------------------------------------------------------
# Indicators
# -------------------------------------------------------------------
def sma(close, window):
    return close.rolling(window=window, min_periods=window).mean()


def ema(close, span):
    return close.ewm(span=span, adjust=False, min_periods=span).mean()


def rsi_wilder(close, period=14):
    """RSI with Wilder smoothing: seed with simple average of the first `period` moves, then
    avg = (prev_avg * (period-1) + current) / period."""
    values = close.to_numpy(dtype=float)
    out = np.full(len(values), np.nan)
    if len(values) <= period:
        return pd.Series(out, index=close.index)
    delta = np.diff(values)
    gains = np.where(delta > 0, delta, 0.0)
    losses = np.where(delta < 0, -delta, 0.0)
    avg_gain = gains[:period].mean()
    avg_loss = losses[:period].mean()

    def _rsi(g, l):
        if l == 0:
            return 100.0 if g > 0 else 50.0
        return 100.0 - 100.0 / (1.0 + g / l)

    out[period] = _rsi(avg_gain, avg_loss)
    for i in range(period, len(delta)):
        avg_gain = (avg_gain * (period - 1) + gains[i]) / period
        avg_loss = (avg_loss * (period - 1) + losses[i]) / period
        out[i + 1] = _rsi(avg_gain, avg_loss)
    return pd.Series(out, index=close.index)


def macd(close, fast=12, slow=26, signal=9):
    line = ema(close, fast) - ema(close, slow)
    sig = line.ewm(span=signal, adjust=False, min_periods=signal).mean()
    return line, sig, line - sig


def pct_return(close, lookback):
    if len(close) <= lookback:
        return None
    past = close.iloc[-1 - lookback]
    if not past:
        return None
    return (close.iloc[-1] / past - 1.0) * 100.0


def daily_log_returns(close, lookback=TRADING_DAYS):
    lr = np.log(close / close.shift(1)).dropna()
    return lr.iloc[-lookback:]


def last(series):
    s = series.dropna()
    return s.iloc[-1] if len(s) else None


def compute_indicators(df):
    """df: daily OHLCV DataFrame (Close/High/Low/Volume), NaN closes already dropped."""
    close = df['Close']
    lr = daily_log_returns(close)
    daily_vol = lr.std() if len(lr) >= 20 else None
    m_line, m_sig, m_hist = macd(close)
    window = df.iloc[-TRADING_DAYS:]
    high_col = window['High'] if 'High' in window else window['Close']
    low_col = window['Low'] if 'Low' in window else window['Close']
    volume = df['Volume'] if 'Volume' in df else None

    ind = {
        'rsi14': num(last(rsi_wilder(close)), 2),
        'sma20': num(last(sma(close, 20))),
        'sma50': num(last(sma(close, 50))),
        'sma200': num(last(sma(close, 200))),
        'ema12': num(last(ema(close, 12))),
        'ema26': num(last(ema(close, 26))),
        'macd': num(last(m_line), 3),
        'macdSignal': num(last(m_sig), 3),
        'macdHist': num(last(m_hist), 3),
        'volatilityAnnualPct': num(daily_vol * math.sqrt(TRADING_DAYS) * 100) if daily_vol is not None else None,
        'avgVolume20': num(volume.iloc[-20:].mean(), 0) if volume is not None and len(volume) >= 20 else None,
        'lastVolume': num(volume.iloc[-1], 0) if volume is not None and len(volume) else None,
        'high52': num(high_col.max()),
        'low52': num(low_col.min()),
        # Calendar-period returns, identical to performance.returns for consistency
        'return1M': period_returns(close)['1M'],
        'return6M': period_returns(close)['6M'],
        'return1Y': period_returns(close)['1Y'],
    }
    # Extra context used by signals (not part of the indicators payload)
    sma50_s, sma200_s = sma(close, 50), sma(close, 200)
    ctx = {
        'dailyVol': daily_vol,
        'prevClose': close.iloc[-2] if len(close) > 1 else None,
        'crossDaysAgo': _last_cross(sma50_s, sma200_s),
        'macdPrev': last(m_line.iloc[:-1]) if len(m_line) > 1 else None,
        'macdSigPrev': last(m_sig.iloc[:-1]) if len(m_sig) > 1 else None,
    }
    return ind, ctx


def _last_cross(fast, slow, lookback=60):
    """Return (kind, trading_days_ago) of the most recent 50/200 cross within lookback, else None."""
    diff = (fast - slow).dropna()
    if len(diff) < 2:
        return None
    sign = np.sign(diff.to_numpy())
    tail = sign[-(lookback + 1):]
    for i in range(len(tail) - 1, 0, -1):
        if tail[i] != tail[i - 1] and tail[i] != 0:
            return ('golden' if tail[i] > 0 else 'death', len(tail) - 1 - i)
    return None


# -------------------------------------------------------------------
# Signals + transparent score
# -------------------------------------------------------------------
def _fmt(v, digits=2):
    return f"{v:,.{digits}f}"


def build_signals(price, ind, ctx):
    signals = []

    def add(name, state, detail):
        signals.append({'name': name, 'state': state, 'detail': detail})

    for key, label in (('sma50', 'Price vs 50-day avg'), ('sma200', 'Price vs 200-day avg')):
        avg = ind[key]
        if avg is None:
            add(label, 'neutral', 'Not enough history to compute this average.')
        else:
            gap = (price / avg - 1) * 100
            add(label, 'bullish' if price > avg else 'bearish',
                f"Price {_fmt(price)} is {abs(gap):.1f}% {'above' if gap >= 0 else 'below'} the average ({_fmt(avg)}).")

    s50, s200 = ind['sma50'], ind['sma200']
    if s50 is None or s200 is None:
        add('Golden/Death cross', 'neutral', 'Not enough history (needs 200 trading days).')
    else:
        cross = ctx.get('crossDaysAgo')
        recent = ''
        if cross:
            recent = f" A {'golden' if cross[0] == 'golden' else 'death'} cross happened {cross[1]} trading day(s) ago."
        if s50 > s200:
            add('Golden/Death cross', 'bullish', f"50-day avg ({_fmt(s50)}) is above 200-day avg ({_fmt(s200)}) — long-term uptrend structure.{recent}")
        else:
            add('Golden/Death cross', 'bearish', f"50-day avg ({_fmt(s50)}) is below 200-day avg ({_fmt(s200)}) — long-term downtrend structure.{recent}")

    rsi = ind['rsi14']
    if rsi is None:
        add('RSI', 'neutral', 'Not enough data for 14-day RSI.')
    elif rsi >= 70:
        add('RSI', 'bearish', f"RSI {rsi:.1f} — overbought (≥70); pullbacks are more common from here.")
    elif rsi <= 30:
        add('RSI', 'bullish', f"RSI {rsi:.1f} — oversold (≤30); possible rebound, but the trend is weak.")
    elif rsi >= 50:
        add('RSI', 'bullish', f"RSI {rsi:.1f} — positive momentum without being overbought.")
    else:
        add('RSI', 'neutral', f"RSI {rsi:.1f} — momentum is soft (below 50).")

    m, s = ind['macd'], ind['macdSignal']
    if m is None or s is None:
        add('MACD', 'neutral', 'Not enough data for MACD.')
    else:
        crossed = ''
        mp, sp = ctx.get('macdPrev'), ctx.get('macdSigPrev')
        if mp is not None and sp is not None and (mp > sp) != (m > s):
            crossed = ' It crossed today.'
        if m > s:
            add('MACD', 'bullish', f"MACD ({m:.2f}) is above its signal line ({s:.2f}).{crossed}")
        else:
            add('MACD', 'bearish', f"MACD ({m:.2f}) is below its signal line ({s:.2f}).{crossed}")

    hi, lo = ind['high52'], ind['low52']
    if hi is None or lo is None or hi <= lo:
        add('52-week position', 'neutral', '52-week range unavailable.')
    else:
        pos = (price - lo) / (hi - lo) * 100
        state = 'bullish' if pos >= 66 else ('bearish' if pos <= 33 else 'neutral')
        add('52-week position', state,
            f"Price sits at {pos:.0f}% of its 52-week range ({_fmt(lo)} – {_fmt(hi)}); {(price / hi - 1) * 100:.1f}% from the high.")

    lv, av, prev = ind['lastVolume'], ind['avgVolume20'], ctx.get('prevClose')
    if not lv or not av:
        add('Volume', 'neutral', 'Volume data unavailable.')
    else:
        ratio = lv / av
        if ratio >= 1.5 and prev:
            up = price >= prev
            add('Volume', 'bullish' if up else 'bearish',
                f"Volume is {ratio:.1f}× the 20-day average on a {'rising' if up else 'falling'} day — strong conviction.")
        else:
            add('Volume', 'neutral', f"Volume is {ratio:.1f}× the 20-day average — no unusual activity.")
    return signals


def build_score(price, ind):
    comps = []

    def add(label, points, mx, reason):
        comps.append({'label': label, 'points': int(points), 'max': mx, 'reason': reason})

    for key, label in (('sma50', 'Price above 50-day avg'), ('sma200', 'Price above 200-day avg')):
        avg = ind[key]
        if avg is None:
            add(label, 7, 15, 'Insufficient history — scored neutral (half).')
        elif price > avg:
            add(label, 15, 15, f"Yes: {_fmt(price)} > {_fmt(avg)}.")
        else:
            add(label, 0, 15, f"No: {_fmt(price)} ≤ {_fmt(avg)}.")

    s50, s200 = ind['sma50'], ind['sma200']
    if s50 is None or s200 is None:
        add('50-day avg above 200-day avg (golden cross)', 7, 15, 'Insufficient history — scored neutral (half).')
    elif s50 > s200:
        add('50-day avg above 200-day avg (golden cross)', 15, 15, 'Long-term uptrend structure.')
    else:
        add('50-day avg above 200-day avg (golden cross)', 0, 15, 'Death-cross structure (50 below 200).')

    rsi = ind['rsi14']
    if rsi is None:
        add('RSI zone', 7, 15, 'RSI unavailable — scored neutral (half).')
    elif 50 <= rsi < 70:
        add('RSI zone', 15, 15, f"RSI {rsi:.1f}: healthy positive momentum (50–70).")
    elif 40 <= rsi < 50:
        add('RSI zone', 8, 15, f"RSI {rsi:.1f}: neutral-to-soft momentum (40–50).")
    elif rsi >= 70:
        add('RSI zone', 6, 15, f"RSI {rsi:.1f}: overbought (≥70), stretched.")
    elif rsi > 30:
        add('RSI zone', 3, 15, f"RSI {rsi:.1f}: weak momentum (30–40).")
    else:
        add('RSI zone', 5, 15, f"RSI {rsi:.1f}: oversold (≤30) — weak, but rebound possible.")

    m, s = ind['macd'], ind['macdSignal']
    if m is None or s is None:
        add('MACD', 7, 15, 'MACD unavailable — scored neutral (half).')
    elif m > s and m > 0:
        add('MACD', 15, 15, 'MACD above signal and above zero.')
    elif m > s:
        add('MACD', 10, 15, 'MACD above signal but below zero (improving).')
    elif m > 0:
        add('MACD', 5, 15, 'MACD below signal but above zero (fading).')
    else:
        add('MACD', 0, 15, 'MACD below signal and below zero.')

    mom_pts, parts = 0, []
    for key, label in (('return1M', '1M'), ('return6M', '6M'), ('return1Y', '1Y')):
        r = ind[key]
        if r is None:
            parts.append(f"{label} n/a")
        elif r > 0:
            mom_pts += 5
            parts.append(f"{label} {r:+.1f}%")
        else:
            parts.append(f"{label} {r:+.1f}%")
    add('Momentum (5 pts per positive 1M/6M/1Y return)', mom_pts, 15, ', '.join(parts) + '.')

    hi, lo = ind['high52'], ind['low52']
    if hi is None or lo is None or hi <= lo:
        add('Position in 52-week range', 5, 10, 'Range unavailable — scored neutral (half).')
    else:
        pos = min(max((price - lo) / (hi - lo), 0.0), 1.0)
        add('Position in 52-week range', round(pos * 10), 10, f"At {pos * 100:.0f}% of the 52-week range (nearer the high = stronger trend).")

    value = int(sum(c['points'] for c in comps))
    label = 'Bullish' if value >= 60 else ('Bearish' if value < 40 else 'Neutral')
    return {'value': value, 'label': label, 'components': comps}


# -------------------------------------------------------------------
# Probability range (lognormal, zero drift)
# -------------------------------------------------------------------
def probability_range(price, daily_vol, days=30):
    out = {'days': days, 'basis': 'historical volatility (lognormal), not a forecast',
           'low68': None, 'high68': None, 'low90': None, 'high90': None}
    if not price or daily_vol is None or not np.isfinite(daily_vol):
        return out
    s = daily_vol * math.sqrt(days)
    out.update({
        'low68': num(price * math.exp(-s)), 'high68': num(price * math.exp(s)),
        'low90': num(price * math.exp(-1.645 * s)), 'high90': num(price * math.exp(1.645 * s)),
    })
    return out


# -------------------------------------------------------------------
# Backtest: hold while close > SMA50
# -------------------------------------------------------------------
def _max_drawdown_pct(equity):
    if len(equity) == 0:
        return None
    peak = equity.cummax()
    return float(((equity / peak) - 1.0).min() * 100.0)


def backtest_sma50(close, years=5):
    """Signal known at close t (close_t > SMA50_t). We act at the NEXT day's close (t+1), so the
    position is first exposed to the return from close t+1 to close t+2. No lookahead."""
    result = {'strategy': 'Hold while price > 50-day average', 'years': None, 'startDate': None,
              'endDate': None, 'strategyReturnPct': None, 'buyHoldReturnPct': None, 'trades': None,
              'winRatePct': None, 'maxDrawdownPct': None, 'buyHoldMaxDrawdownPct': None}
    if years:
        cutoff = close.index[-1] - pd.DateOffset(years=years)
        close = close[close.index >= cutoff]
    avg = sma(close, 50)
    valid = avg.notna()
    if valid.sum() < 30:
        return result
    first = int(np.argmax(valid.to_numpy()))
    signal = (close > avg).astype(float).where(valid, 0.0)
    position = signal.shift(2).fillna(0.0)          # exposure for return ending at day t
    rets = close.pct_change().fillna(0.0)

    c = close.iloc[first:]
    pos = position.iloc[first:].copy()
    pos.iloc[0] = 0.0                                 # can't be holding before evaluation starts
    r = rets.iloc[first:].copy()
    r.iloc[0] = 0.0
    strat_eq = (1.0 + r * pos).cumprod()
    bh_eq = c / c.iloc[0]

    # Trades: contiguous runs of exposure
    trades = []
    in_trade, acc = False, 1.0
    for p, ret in zip(pos.to_numpy(), r.to_numpy()):
        if p > 0:
            if not in_trade:
                in_trade, acc = True, 1.0
            acc *= (1.0 + ret)
        elif in_trade:
            trades.append(acc - 1.0)
            in_trade = False
    if in_trade:
        trades.append(acc - 1.0)                      # open trade marked to market

    start, end = c.index[0], c.index[-1]
    result.update({
        'years': num((end - start).days / 365.25, 1),
        'startDate': start.date().isoformat(),
        'endDate': end.date().isoformat(),
        'strategyReturnPct': num((strat_eq.iloc[-1] - 1.0) * 100),
        'buyHoldReturnPct': num((bh_eq.iloc[-1] - 1.0) * 100),
        'trades': len(trades),
        'winRatePct': num(sum(1 for t in trades if t > 0) / len(trades) * 100, 1) if trades else None,
        'maxDrawdownPct': num(_max_drawdown_pct(strat_eq)),
        'buyHoldMaxDrawdownPct': num(_max_drawdown_pct(bh_eq)),
    })
    return result


# -------------------------------------------------------------------
# Performance (calendar-period returns, CAGR, benchmark comparison)
# -------------------------------------------------------------------
PERF_PERIODS = [
    ('1W', pd.DateOffset(weeks=1)),
    ('1M', pd.DateOffset(months=1)),
    ('3M', pd.DateOffset(months=3)),
    ('6M', pd.DateOffset(months=6)),
    ('1Y', pd.DateOffset(years=1)),
    ('3Y', pd.DateOffset(years=3)),
    ('5Y', pd.DateOffset(years=5)),
]
_START_TOLERANCE = pd.Timedelta(days=7)   # history may begin a few days after the exact target date


def _close_on_or_before(close, when):
    """Close on the last trading day at/before `when`; None if history doesn't reach back that far."""
    if close.empty or close.index[0] - _START_TOLERANCE > when:
        return None
    sub = close[close.index <= when]
    return float(sub.iloc[-1]) if len(sub) else float(close.iloc[0])


def period_returns(close):
    out = {}
    if close is None or close.empty:
        return {k: None for k, _ in PERF_PERIODS}
    end, last_px = close.index[-1], float(close.iloc[-1])
    for key, off in PERF_PERIODS:
        base = _close_on_or_before(close, end - off)
        out[key] = num((last_px / base - 1) * 100) if base else None
    return out


def _cagr(total_pct, years):
    if total_pct is None:
        return None
    return num(((1 + total_pct / 100.0) ** (1.0 / years) - 1) * 100)


def performance(close, bench_close, bench_symbol, bench_name):
    rets = period_returns(close)
    bench_rets = period_returns(bench_close) if bench_close is not None else {k: None for k, _ in PERF_PERIODS}
    outperf = {k: (num(rets[k] - bench_rets[k]) if rets[k] is not None and bench_rets[k] is not None else None)
               for k, _ in PERF_PERIODS}

    one_year = close[close.index >= close.index[-1] - pd.DateOffset(years=1)]
    have_1y = close.index[0] - _START_TOLERANCE <= close.index[-1] - pd.DateOffset(years=1)
    mdd = num(_max_drawdown_pct(one_year / one_year.iloc[0])) if have_1y and len(one_year) > 1 else None

    monthly = close.resample('ME').last().pct_change().dropna().iloc[-36:] * 100
    return {
        'returns': rets,
        'annualizedReturn3Y': _cagr(rets['3Y'], 3),
        'annualizedReturn5Y': _cagr(rets['5Y'], 5),
        'benchmark': {'symbol': bench_symbol, 'name': bench_name, 'returns': bench_rets},
        'outperformance': outperf,
        'maxDrawdown1YPct': mdd,
        'bestMonthPct': num(monthly.max()) if len(monthly) else None,
        'worstMonthPct': num(monthly.min()) if len(monthly) else None,
        'positiveMonthsPct': num((monthly > 0).mean() * 100, 1) if len(monthly) else None,
    }
