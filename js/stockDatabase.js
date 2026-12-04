/**
 * SharePulse - Known share directory (metadata only).
 * Deliberately contains NO prices or ratios: every number shown in the app is
 * fetched live from the backend. Until a real quote loads, prices display as "—".
 */

const STOCK_DATABASE = [
  // --- Indian Stocks (NSE) ---
  { symbol: "RELIANCE.NS", name: "Reliance Industries Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "Energy / Retail / Telecom", currency: "INR", preset: true },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", region: "India 🇮🇳", exchange: "NSE", sector: "IT & Software Services", currency: "INR", preset: true },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "Banking & Financial Services", currency: "INR", preset: true },
  { symbol: "TMPV.NS", name: "Tata Motors Passenger Vehicles Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "Automotive / EV", currency: "INR", preset: true },
  { symbol: "INFY.NS", name: "Infosys Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "IT & Software Services", currency: "INR", preset: true },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "Banking & Financial Services", currency: "INR", preset: false },
  { symbol: "BHARTIARTL.NS", name: "Bharti Airtel Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "Telecommunications", currency: "INR", preset: false },
  { symbol: "TATASTEEL.NS", name: "Tata Steel Ltd", region: "India 🇮🇳", exchange: "NSE", sector: "Metals & Mining", currency: "INR", preset: false },

  // --- Global Stocks (US) ---
  { symbol: "NVDA", name: "NVIDIA Corporation", region: "Global 🌐", exchange: "NASDAQ", sector: "Semiconductors & Artificial Intelligence", currency: "USD", preset: true },
  { symbol: "AAPL", name: "Apple Inc.", region: "Global 🌐", exchange: "NASDAQ", sector: "Consumer Electronics & Tech", currency: "USD", preset: true },
  { symbol: "TSLA", name: "Tesla Inc.", region: "Global 🌐", exchange: "NASDAQ", sector: "Automotive / Clean Energy", currency: "USD", preset: true },
  { symbol: "MSFT", name: "Microsoft Corporation", region: "Global 🌐", exchange: "NASDAQ", sector: "Cloud & Software", currency: "USD", preset: false },
  { symbol: "AMZN", name: "Amazon.com Inc.", region: "Global 🌐", exchange: "NASDAQ", sector: "E-Commerce & Cloud (AWS)", currency: "USD", preset: false }
];

const BUILTIN_SYMBOLS = STOCK_DATABASE.map(s => s.symbol);

/** Metadata-only placeholder for a symbol we know nothing about yet (no prices). */
function makeStockStub(symbol, region) {
  const isIndia = region ? region.includes("India") : /\.(NS|BO)$/i.test(symbol);
  return {
    symbol,
    name: symbol,
    region: isIndia ? "India 🇮🇳" : "Global 🌐",
    exchange: isIndia ? (/\.BO$/i.test(symbol) ? "BSE" : "NSE") : "",
    sector: "",
    currency: isIndia ? "INR" : undefined,
    preset: false
  };
}
