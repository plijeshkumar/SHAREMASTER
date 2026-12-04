/**
 * SharePulse - Real market data client, formatters and exchange-hours helper.
 * Every number shown in the UI comes from these endpoints; when a value is null
 * or a request fails we show "—" / "Data unavailable" rather than inventing one.
 */
const MarketData = (function () {
  async function getJSON(url) {
    const res = await fetch(url, { credentials: "same-origin" });
    let body = null;
    try { body = await res.json(); } catch (e) { /* non-JSON */ }
    if (!res.ok || !body || body.success === false) {
      throw new Error((body && body.message) || `Request failed (HTTP ${res.status})`);
    }
    return body.data;
  }
  const enc = (s) => encodeURIComponent(s);

  return {
    stock: (sym) => getJSON(`/api/stock/${enc(sym)}`),
    quotes: (syms) => getJSON(`/api/quotes?symbols=${syms.map(enc).join(",")}`),
    indices: () => getJSON("/api/indices"),
    history: (sym, range) => getJSON(`/api/stock/${enc(sym)}/history?range=${enc(range)}`),
    analysis: (sym) => getJSON(`/api/stock/${enc(sym)}/analysis`),
    news: (sym) => getJSON(`/api/stock/${enc(sym)}/news`),
    compare: (sym, range) => getJSON(`/api/stock/${enc(sym)}/compare?range=${enc(range)}`)
  };
})();

const Fmt = (function () {
  const isNum = (v) => typeof v === "number" && isFinite(v);
  const DASH = "—";
  const SYMBOLS = { INR: "₹", USD: "$", EUR: "€", GBP: "£", JPY: "¥" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function currencyOf(stock) {
    if (stock && stock.currency) return stock.currency;
    if (stock && /\.(NS|BO)$/i.test(stock.symbol || "")) return "INR";
    if (stock && stock.region && stock.region.includes("India")) return "INR";
    return "USD";
  }
  function curSym(currency) {
    return SYMBOLS[currency] || (currency ? currency + " " : "");
  }
  function money(v, currency, digits = 2) {
    if (!isNum(v)) return DASH;
    const locale = currency === "INR" ? "en-IN" : "en-US";
    return `${v < 0 ? "-" : ""}${curSym(currency)}${Math.abs(v).toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  }
  function num(v, digits = 2) {
    return isNum(v) ? v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }) : DASH;
  }
  function pct(v, digits = 2, signed = true) {
    if (!isNum(v)) return DASH;
    return `${signed && v > 0 ? "+" : ""}${v.toFixed(digits)}%`;
  }
  function marketCap(v, currency) {
    if (!isNum(v) || v <= 0) return DASH;
    if (currency === "INR") {
      return `₹${Math.round(v / 1e7).toLocaleString("en-IN")} Cr`;
    }
    const s = curSym(currency);
    if (v >= 1e12) return `${s}${(v / 1e12).toFixed(2)}T`;
    if (v >= 1e9) return `${s}${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `${s}${(v / 1e6).toFixed(1)}M`;
    return `${s}${Math.round(v).toLocaleString("en-US")}`;
  }
  function relTime(iso, now = Date.now()) {
    const t = Date.parse(iso);
    if (!isFinite(t)) return "";
    const s = Math.max(0, Math.round((now - t) / 1000));
    if (s < 60) return "just now";
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
    const d = Math.round(h / 24);
    if (d < 30) return `${d} day${d > 1 ? "s" : ""} ago`;
    return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  function signCls(v) {
    return !isNum(v) ? "" : v > 0 ? "text-success" : v < 0 ? "text-danger" : "";
  }
  return { isNum, DASH, esc, currencyOf, curSym, money, num, pct, marketCap, relTime, signCls };
})();

/** Exchange trading hours (regular session, weekdays; public holidays not accounted for). */
const MarketHours = (function () {
  const EXCHANGES = {
    NSE: { key: "NSE", label: "NSE", tz: "Asia/Kolkata", open: 9 * 60 + 15, close: 15 * 60 + 30, hours: "09:15–15:30 IST" },
    US: { key: "US", label: "US", tz: "America/New_York", open: 9 * 60 + 30, close: 16 * 60, hours: "09:30–16:00 ET" }
  };

  function exchangeFor(stock) {
    if (!stock) return null;
    const sym = stock.symbol || "";
    if (/\.(NS|BO)$/i.test(sym) || stock.currency === "INR") return EXCHANGES.NSE;
    if (!sym.includes(".") && (stock.currency === "USD" || !stock.currency)) return EXCHANGES.US;
    return null;
  }

  function localParts(date, tz) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const get = (t) => (parts.find(p => p.type === t) || {}).value;
    return { weekday: get("weekday"), minutes: parseInt(get("hour"), 10) % 24 * 60 + parseInt(get("minute"), 10) };
  }

  function status(stock, now = new Date()) {
    const ex = exchangeFor(stock);
    if (!ex) return { known: false, open: false, text: "Market hours n/a", title: "Trading hours unknown for this exchange" };
    const { weekday, minutes } = localParts(now, ex.tz);
    const weekend = weekday === "Sat" || weekday === "Sun";
    const open = !weekend && minutes >= ex.open && minutes < ex.close;
    return {
      known: true, open, exchange: ex,
      text: `${ex.label} ${open ? "Open" : "Closed"}`,
      title: `${ex.label} regular hours ${ex.hours}, Mon–Fri. Exchange holidays are not accounted for.`
    };
  }
  return { EXCHANGES, exchangeFor, status };
})();

if (typeof module !== "undefined" && module.exports) module.exports = { Fmt, MarketHours };
